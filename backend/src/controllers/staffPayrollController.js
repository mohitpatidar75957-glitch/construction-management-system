const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// Get all staff members with assigned project
exports.getAllStaff = async (req, res, next) => {
  try {
    try { await pool.query('ALTER TABLE site_staff ADD COLUMN company_id INT NULL'); } catch (_) {}
    const companyId = req.headers['x-company-id'] || req.query.company_id || null;
    const whereClause = companyId ? 'WHERE s.company_id = ?' : '';
    const params = companyId ? [Number(companyId)] : [];
    const [rows] = await pool.query(`
      SELECT s.*, p.project_name 
      FROM site_staff s
      LEFT JOIN projects p ON s.project_id = p.id
      ${whereClause}
      ORDER BY s.id ASC
    `, params);
    res.json(rows);
  } catch (err) { next(err); }
};

// Add new staff / manager
exports.createStaff = async (req, res, next) => {
  try {
    const { name, role, project_id, phone, email, password, monthly_salary, bank_account_no, ifsc_code, pan_no, joining_date, status } = req.body;

    if (email) {
      const [existingStaff] = await pool.query('SELECT id FROM site_staff WHERE email = ?', [email]);
      const [existingUser] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
      if (existingStaff.length > 0 || existingUser.length > 0) {
        return res.status(400).json({ message: 'This email is already registered. Please use a different email.' });
      }
    }

    try { await pool.query('ALTER TABLE site_staff ADD COLUMN company_id INT NULL'); } catch (_) {}
    const companyId = req.headers['x-company-id'] || req.body.company_id || null;
    if (companyId) {
      try {
        const [compRows] = await pool.query('SELECT max_users, company_name FROM companies WHERE id = ?', [Number(companyId)]);
        if (compRows.length > 0 && compRows[0].max_users) {
          const [[countRow]] = await pool.query('SELECT COUNT(*) AS cnt FROM site_staff WHERE company_id = ?', [Number(companyId)]);
          if (countRow.cnt >= compRows[0].max_users) {
            return res.status(403).json({
              message: `Plan limit reached (${compRows[0].max_users} users max for ${compRows[0].company_name}). Contact Master Admin to upgrade.`
            });
          }
        }
      } catch (_) {}
    }
    const [result] = await pool.query(
      `INSERT INTO site_staff (name, role, project_id, phone, email, monthly_salary, bank_account_no, ifsc_code, pan_no, joining_date, status, company_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, role, project_id || null, phone, email, monthly_salary || 0, bank_account_no, ifsc_code, pan_no, joining_date || new Date(), status || 'ACTIVE', companyId ? Number(companyId) : null]
    );

    // If email and password are provided, also create/update user login account in users table
    if (email && password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await pool.query(
        `INSERT INTO users (name, email, password, role, role_title, phone, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name), password = VALUES(password), role = VALUES(role), role_title = VALUES(role_title), phone = VALUES(phone)`,
        [name, email, hashedPassword, role || 'SUPERVISOR', role || 'Staff', phone || null, status || 'ACTIVE']
      );
    }

    res.status(201).json({ id: result.insertId, ...req.body });
  } catch (err) { next(err); }
};

// Get monthly payroll summary & slips
exports.getPayroll = async (req, res, next) => {
  try {
    const cid = req.headers['x-company-id'] || req.query.company_id || null;
    let query = `
      SELECT sp.*, s.name as staff_name, s.role, s.phone, s.bank_account_no, s.ifsc_code, p.project_name
      FROM staff_payroll sp
      JOIN site_staff s ON sp.staff_id = s.id
      LEFT JOIN projects p ON s.project_id = p.id
    `;
    const params = [];
    if (cid) {
      query += ' WHERE s.company_id = ?';
      params.push(Number(cid));
    }
    query += ' ORDER BY sp.id DESC';
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) { next(err); }
};

// Create payroll disbursal slip
exports.createPayrollSlip = async (req, res, next) => {
  try {
    const { staff_id, salary_month, base_salary, site_allowance, overtime_bonus, deductions, payment_status, payment_mode, transaction_ref, notes } = req.body;
    const [result] = await pool.query(
      `INSERT INTO staff_payroll (staff_id, salary_month, base_salary, site_allowance, overtime_bonus, deductions, payment_status, payment_mode, transaction_ref, notes, disbursed_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [staff_id, salary_month || 'Nov 2026', base_salary || 0, site_allowance || 0, overtime_bonus || 0, deductions || 0, payment_status || 'PENDING', payment_mode || 'BANK_TRANSFER', transaction_ref || null, notes || '', payment_status === 'PAID' ? new Date() : null]
    );
    res.status(201).json({ id: result.insertId, ...req.body });
  } catch (err) { next(err); }
};

// Update payroll payment status (e.g. mark PAID with transaction ref)
exports.updatePayrollStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { payment_status, payment_mode, transaction_ref } = req.body;
    await pool.query(
      `UPDATE staff_payroll 
       SET payment_status = ?, payment_mode = COALESCE(?, payment_mode), transaction_ref = COALESCE(?, transaction_ref), disbursed_date = ?
       WHERE id = ?`,
      [payment_status, payment_mode, transaction_ref, payment_status === 'PAID' ? new Date() : null, id]
    );
    res.json({ success: true, message: 'Payroll status updated successfully' });
  } catch (err) { next(err); }
};

// --- Daily Staff Attendance APIs ---
exports.getStaffAttendanceByDate = async (req, res, next) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const [rows] = await pool.query(`
      SELECT s.id as staff_id, s.name, s.role, s.phone, s.project_id, p.project_name,
             COALESCE(a.id, 0) as attendance_id,
             COALESCE(a.status, 'NOT_MARKED') as status,
             a.check_in_time, a.check_out_time, a.remarks, a.attendance_date
      FROM site_staff s
      LEFT JOIN projects p ON s.project_id = p.id
      LEFT JOIN staff_attendance a ON s.id = a.staff_id AND a.attendance_date = ?
      WHERE s.status = 'ACTIVE'
      ORDER BY s.id ASC
    `, [date]);
    res.json({ date, records: rows });
  } catch (err) { next(err); }
};

exports.markStaffAttendance = async (req, res, next) => {
  try {
    const { staff_id, attendance_date, status, check_in_time, check_out_time, remarks, marked_by } = req.body;
    const attDate = attendance_date || new Date().toISOString().split('T')[0];
    
    // Check staff's project_id
    const [staffRows] = await pool.query('SELECT project_id FROM site_staff WHERE id = ?', [staff_id]);
    const projectId = staffRows.length > 0 ? staffRows[0].project_id : null;

    await pool.query(`
      INSERT INTO staff_attendance (staff_id, project_id, attendance_date, status, check_in_time, check_out_time, marked_by, remarks)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        status = VALUES(status),
        check_in_time = COALESCE(VALUES(check_in_time), check_in_time),
        check_out_time = COALESCE(VALUES(check_out_time), check_out_time),
        remarks = COALESCE(VALUES(remarks), remarks),
        marked_by = VALUES(marked_by)
    `, [
      staff_id, 
      projectId, 
      attDate, 
      status || 'PRESENT', 
      check_in_time || '09:00:00', 
      check_out_time || '18:00:00', 
      marked_by || 'Super Admin (Mohit Patidar)', 
      remarks || ''
    ]);

    res.json({ success: true, message: 'Staff attendance recorded successfully' });
  } catch (err) { next(err); }
};

// Get monthly attendance for a specific staff member or all staff
exports.getMonthlyStaffAttendance = async (req, res, next) => {
  try {
    const { staff_id, month } = req.query; // '2026-11'
    const targetMonth = month || new Date().toISOString().slice(0, 7);
    const [yearNum, monthNum] = targetMonth.split('-').map(Number);
    const lastDay = new Date(yearNum, monthNum, 0).getDate();
    const startDate = `${targetMonth}-01`;
    const endDate = `${targetMonth}-${String(lastDay).padStart(2, '0')}`;

    let query = `
      SELECT a.id, a.staff_id, a.project_id, 
             DATE_FORMAT(a.attendance_date, '%Y-%m-%d') as attendance_date,
             a.status, a.check_in_time, a.check_out_time, a.marked_by, a.remarks, a.created_at,
             s.name as staff_name, s.role, p.project_name
      FROM staff_attendance a
      JOIN site_staff s ON a.staff_id = s.id
      LEFT JOIN projects p ON a.project_id = p.id
      WHERE a.attendance_date BETWEEN ? AND ?
    `;
    const params = [startDate, endDate];

    if (staff_id) {
      query += ` AND a.staff_id = ?`;
      params.push(staff_id);
    }
    query += ` ORDER BY a.attendance_date ASC`;

    const [rows] = await pool.query(query, params);
    res.json({ month: targetMonth, staff_id: staff_id ? parseInt(staff_id) : null, records: rows });
  } catch (err) { next(err); }
};

// Super Admin Declares Holiday (for a single staff member or all site managers)
exports.declareHoliday = async (req, res, next) => {
  try {
    const { date, remarks, holiday_date, holiday_name, staff_id, marked_by, apply_to_all, applyToAll } = req.body;
    const holidayDate = holiday_date || date || req.body.holidayDate || new Date().toISOString().split('T')[0];
    const holidayRemarks = holiday_name || remarks || req.body.holidayRemarks || 'Official Site Holiday';
    const adminName = marked_by || 'Super Admin (Mohit Patidar)';
    const isApplyAll = (apply_to_all === true || applyToAll === true || (!staff_id && apply_to_all !== false));

    if (!isApplyAll && staff_id) {
      const [staff] = await pool.query('SELECT project_id FROM site_staff WHERE id = ?', [staff_id]);
      const projId = staff.length > 0 ? staff[0].project_id : null;
      await pool.query(`
        INSERT INTO staff_attendance (staff_id, project_id, attendance_date, status, check_in_time, check_out_time, marked_by, remarks)
        VALUES (?, ?, ?, 'HOLIDAY', '00:00:00', '00:00:00', ?, ?)
        ON DUPLICATE KEY UPDATE status = 'HOLIDAY', remarks = VALUES(remarks), marked_by = VALUES(marked_by)
      `, [staff_id, projId, holidayDate, adminName, holidayRemarks]);
    } else {
      const [allStaff] = await pool.query("SELECT id, project_id FROM site_staff WHERE status = 'ACTIVE'");
      for (const s of allStaff) {
        await pool.query(`
          INSERT INTO staff_attendance (staff_id, project_id, attendance_date, status, check_in_time, check_out_time, marked_by, remarks)
          VALUES (?, ?, ?, 'HOLIDAY', '00:00:00', '00:00:00', ?, ?)
          ON DUPLICATE KEY UPDATE status = 'HOLIDAY', remarks = VALUES(remarks), marked_by = VALUES(marked_by)
        `, [s.id, s.project_id, holidayDate, adminName, holidayRemarks]);
      }
    }
    res.json({ success: true, message: `Holiday successfully recorded for ${holidayDate}` });
  } catch (err) { next(err); }
};

// Ensure staff_leaves table exists
async function ensureLeaveTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS staff_leaves (
      id INT AUTO_INCREMENT PRIMARY KEY,
      staff_id INT NULL,
      user_email VARCHAR(255) NULL,
      applicant_name VARCHAR(255) NOT NULL,
      applicant_role VARCHAR(100) NULL,
      project_id INT NULL,
      leave_type VARCHAR(50) DEFAULT 'CASUAL',
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      total_days INT NOT NULL DEFAULT 1,
      reason TEXT,
      status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
      reviewed_by VARCHAR(255) NULL,
      review_remarks TEXT NULL,
      reviewed_at DATETIME NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

// Get all leave requests (optionally filtered by email or staff_id)
exports.getLeaves = async (req, res, next) => {
  try {
    await ensureLeaveTable();
    const { email, staff_id } = req.query;
    const cid = req.headers['x-company-id'] || req.query.company_id || null;
    let query = `
      SELECT l.*, p.project_name
      FROM staff_leaves l
      LEFT JOIN projects p ON l.project_id = p.id
    `;
    const conditions = [];
    const params = [];
    if (cid) {
      conditions.push('p.company_id = ?');
      params.push(Number(cid));
    }
    if (email) {
      conditions.push('l.user_email = ?');
      params.push(email);
    } else if (staff_id) {
      conditions.push('l.staff_id = ?');
      params.push(staff_id);
    }
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += " ORDER BY FIELD(l.status, 'PENDING', 'APPROVED', 'REJECTED'), l.created_at DESC";
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) { next(err); }
};

// Manager / Project User applies for leave (1, 2, 3+ days)
exports.applyLeave = async (req, res, next) => {
  try {
    await ensureLeaveTable();
    const {
      staff_id,
      user_email,
      applicant_name,
      applicant_role,
      project_id,
      leave_type,
      start_date,
      end_date,
      reason
    } = req.body;

    if (!start_date || !end_date || !applicant_name) {
      return res.status(400).json({ message: 'Applicant name, start date, and end date are required.' });
    }

    const start = new Date(start_date);
    const end = new Date(end_date);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return res.status(400).json({ message: 'End date must be on or after start date.' });
    }
    const total_days = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;

    let resolvedStaffId = staff_id || null;
    let resolvedProjectId = project_id || null;
    if (!resolvedStaffId && user_email) {
      const [staffRows] = await pool.query('SELECT id, project_id FROM site_staff WHERE email = ? LIMIT 1', [user_email]);
      if (staffRows.length > 0) {
        resolvedStaffId = staffRows[0].id;
        if (!resolvedProjectId) resolvedProjectId = staffRows[0].project_id;
      }
    }

    const [result] = await pool.query(
      `INSERT INTO staff_leaves
       (staff_id, user_email, applicant_name, applicant_role, project_id, leave_type, start_date, end_date, total_days, reason, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
      [
        resolvedStaffId,
        user_email || null,
        applicant_name,
        applicant_role || 'SITE_MANAGER',
        resolvedProjectId,
        leave_type || 'CASUAL',
        start_date,
        end_date,
        total_days,
        reason || ''
      ]
    );

    res.status(201).json({
      id: result.insertId,
      staff_id: resolvedStaffId,
      user_email,
      applicant_name,
      applicant_role: applicant_role || 'SITE_MANAGER',
      project_id: resolvedProjectId,
      leave_type: leave_type || 'CASUAL',
      start_date,
      end_date,
      total_days,
      reason: reason || '',
      status: 'PENDING'
    });
  } catch (err) { next(err); }
};

// Super Admin approves or rejects leave
exports.updateLeaveStatus = async (req, res, next) => {
  try {
    await ensureLeaveTable();
    const { id } = req.params;
    const { status, reviewed_by, review_remarks, reviewer_role } = req.body;
    const effectiveRole = req.user?.role || reviewer_role;

    if (effectiveRole !== 'SUPER_ADMIN') {
      return res.status(403).json({ message: 'Only Super Admin can accept or reject leave requests.' });
    }

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ message: 'Status must be APPROVED or REJECTED.' });
    }

    const [leaveRows] = await pool.query('SELECT * FROM staff_leaves WHERE id = ?', [id]);
    if (leaveRows.length === 0) {
      return res.status(404).json({ message: 'Leave request not found.' });
    }
    const leave = leaveRows[0];

    await pool.query(
      `UPDATE staff_leaves
       SET status = ?, reviewed_by = ?, review_remarks = ?, reviewed_at = NOW()
       WHERE id = ?`,
      [status, reviewed_by || 'Super Admin', review_remarks || null, id]
    );

    // If approved and linked to a staff_id, mark attendance as ON_LEAVE for each day
    if (status === 'APPROVED' && leave.staff_id) {
      const cur = new Date(leave.start_date);
      const end = new Date(leave.end_date);
      while (cur <= end) {
        const dateStr = cur.toISOString().split('T')[0];
        await pool.query(
          `INSERT INTO staff_attendance (staff_id, project_id, attendance_date, status, check_in_time, check_out_time, marked_by, remarks)
           VALUES (?, ?, ?, 'ON_LEAVE', '00:00:00', '00:00:00', ?, ?)
           ON DUPLICATE KEY UPDATE status = 'ON_LEAVE', remarks = VALUES(remarks), marked_by = VALUES(marked_by)`,
          [
            leave.staff_id,
            leave.project_id || null,
            dateStr,
            reviewed_by || 'Super Admin',
            `Approved Leave (${leave.leave_type}): ${leave.reason || 'N/A'}`
          ]
        );
        cur.setDate(cur.getDate() + 1);
      }
    }

    res.json({ success: true, id: Number(id), status });
  } catch (err) { next(err); }
};
