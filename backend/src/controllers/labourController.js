const db = require('../config/db');

exports.getLabourAttendance = async (req, res) => {
  try {
    const { projectId, date } = req.query;
    let query = `
      SELECT l.*, p.project_name 
      FROM labour_attendance l 
      LEFT JOIN projects p ON l.project_id = p.id
    `;
    const params = [];
    const conditions = [];

    const companyId = req.headers['x-company-id'] || req.query.company_id || null;
    if (companyId) {
      conditions.push('p.company_id = ?');
      params.push(Number(companyId));
    }
    if (projectId) {
      conditions.push('l.project_id = ?');
      params.push(projectId);
    }
    if (date) {
      conditions.push('l.work_date = ?');
      params.push(date);
    }
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY l.id ASC';

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.recordLabour = async (req, res) => {
  try {
    const { 
      project_id, 
      worker_name, 
      category, 
      contractor_agency, 
      daily_wage, 
      attendance_status, 
      work_date, 
      payment_status,
      phone,
      aadhaar_no,
      address,
      weekly_attendance
    } = req.body;

    const weeklyAttStr = weekly_attendance 
      ? (typeof weekly_attendance === 'string' ? weekly_attendance : JSON.stringify(weekly_attendance))
      : JSON.stringify({ mon: 'P', tue: 'P', wed: 'P', thu: 'P', fri: 'P', sat: 'P', sun: 'A' });

    const [result] = await db.query(
      `INSERT INTO labour_attendance 
       (project_id, worker_name, category, contractor_agency, daily_wage, attendance_status, work_date, payment_status, phone, aadhaar_no, address, weekly_attendance) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        project_id, 
        worker_name, 
        category || 'GENERAL_LABOUR', 
        contractor_agency, 
        daily_wage || 500, 
        attendance_status || 'PRESENT', 
        work_date || new Date(), 
        payment_status || 'PENDING',
        phone || null,
        aadhaar_no || null,
        address || null,
        weeklyAttStr
      ]
    );
    res.status(201).json({ id: result.insertId, message: 'Labour record saved' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updatePaymentStatus = async (req, res) => {
  try {
    const { 
      payment_status, 
      attendance_status,
      worker_name,
      daily_wage,
      category,
      project_id,
      contractor_agency,
      phone,
      aadhaar_no,
      address,
      weekly_attendance
    } = req.body;

    const weeklyAttStr = weekly_attendance !== undefined
      ? (typeof weekly_attendance === 'string' ? weekly_attendance : JSON.stringify(weekly_attendance))
      : null;

    await db.query(
      `UPDATE labour_attendance SET 
        payment_status = COALESCE(?, payment_status), 
        attendance_status = COALESCE(?, attendance_status),
        worker_name = COALESCE(?, worker_name),
        daily_wage = COALESCE(?, daily_wage),
        category = COALESCE(?, category),
        project_id = COALESCE(?, project_id),
        contractor_agency = COALESCE(?, contractor_agency),
        phone = COALESCE(?, phone),
        aadhaar_no = COALESCE(?, aadhaar_no),
        address = COALESCE(?, address),
        weekly_attendance = COALESCE(?, weekly_attendance)
       WHERE id = ?`,
      [
        payment_status, 
        attendance_status,
        worker_name,
        daily_wage,
        category,
        project_id,
        contractor_agency,
        phone,
        aadhaar_no,
        address,
        weeklyAttStr,
        req.params.id
      ]
    );
    res.json({ message: 'Labour record updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteLabour = async (req, res) => {
  try {
    await db.query('DELETE FROM labour_attendance WHERE id = ?', [req.params.id]);
    res.json({ message: 'Labour entry deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ==========================================
// LABOUR GANG REGISTER & MUSTER (GROUP B POINT 4)
// ==========================================

exports.getLabourGangs = async (req, res) => {
  try {
    const { projectId } = req.query;
    let query = `
      SELECT 
        lg.*,
        p.project_name,
        p.site_location
      FROM labour_gangs lg
      LEFT JOIN projects p ON lg.project_id = p.id
      WHERE 1=1
    `;
    const params = [];
    const companyId = req.headers['x-company-id'] || req.query.company_id || null;
    if (companyId) {
      conditions.push('p.company_id = ?');
      params.push(Number(companyId));
    }
    if (projectId) {
      query += ` AND lg.project_id = ?`;
      params.push(projectId);
    }
    query += ` ORDER BY lg.id ASC`;

    const [gangs] = await db.query(query, params);

    // Summary stats
    const [[stats]] = await db.query(`
      SELECT 
        COUNT(*) AS total_gangs,
        COALESCE(SUM(total_workers_strength), 0) AS total_gang_strength,
        COALESCE(SUM(masons_count), 0) AS total_masons,
        COALESCE(SUM(helpers_count), 0) AS total_helpers,
        COALESCE(SUM(bar_benders_count), 0) AS total_bar_benders,
        COALESCE(SUM(carpenters_count), 0) AS total_carpenters
      FROM labour_gangs
      WHERE status = 'ACTIVE_ON_SITE'
    `);

    // Today's Muster status
    const today = new Date().toISOString().split('T')[0];
    const [todayMuster] = await db.query(`
      SELECT 
        dgm.*,
        lg.gang_name,
        lg.contractor_agency,
        lg.lead_mukadam_name,
        p.project_name
      FROM daily_gang_muster dgm
      JOIN labour_gangs lg ON dgm.gang_id = lg.id
      JOIN projects p ON dgm.project_id = p.id
      WHERE dgm.muster_date = ?
      ORDER BY dgm.id DESC
    `, [today]);

    res.json({
      gangs,
      stats: {
        total_gangs: Number(stats.total_gangs) || 0,
        total_gang_strength: Number(stats.total_gang_strength) || 0,
        total_masons: Number(stats.total_masons) || 0,
        total_helpers: Number(stats.total_helpers) || 0,
        total_bar_benders: Number(stats.total_bar_benders) || 0,
        total_carpenters: Number(stats.total_carpenters) || 0
      },
      todayMuster
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createLabourGang = async (req, res) => {
  try {
    const {
      project_id,
      gang_name,
      contractor_agency,
      lead_mukadam_name,
      lead_mukadam_phone,
      trade_specialization = 'Civil & RCC',
      total_workers_strength = 10,
      masons_count = 2,
      helpers_count = 6,
      bar_benders_count = 1,
      carpenters_count = 1,
      default_wage_rate = 650.00
    } = req.body;

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const gang_code = req.body.gang_code || `GANG-${new Date().getFullYear()}-${randomSuffix}`;

    const [result] = await db.query(`
      INSERT INTO labour_gangs (
        gang_code, gang_name, contractor_agency, lead_mukadam_name, lead_mukadam_phone,
        project_id, trade_specialization, total_workers_strength, masons_count, helpers_count,
        bar_benders_count, carpenters_count, default_wage_rate, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE_ON_SITE')
    `, [
      gang_code, gang_name, contractor_agency, lead_mukadam_name, lead_mukadam_phone,
      project_id, trade_specialization, total_workers_strength, masons_count, helpers_count,
      bar_benders_count, carpenters_count, default_wage_rate
    ]);

    res.status(201).json({ id: result.insertId, gang_code, message: 'Labour gang registered successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.recordGangDailyMuster = async (req, res) => {
  try {
    const {
      gang_id,
      project_id,
      muster_date = new Date().toISOString().split('T')[0],
      shift_timing = 'DAY_SHIFT',
      present_count,
      absent_count = 0,
      half_day_count = 0,
      overtime_hours = 0,
      work_zone,
      supervisor_incharge,
      remarks
    } = req.body;

    const [[gang]] = await db.query('SELECT * FROM labour_gangs WHERE id = ?', [gang_id]);
    if (!gang) {
      return res.status(404).json({ error: 'Labour gang not found' });
    }

    const wageRate = Number(gang.default_wage_rate) || 650;
    const present = Number(present_count) || (gang.total_workers_strength - Number(absent_count));
    const halfDay = Number(half_day_count) || 0;
    const ot = Number(overtime_hours) || 0;

    // Wage calculation: (present * rate) + (halfDay * rate * 0.5) + (ot * rate / 8)
    const total_day_wage = Math.round((present * wageRate) + (halfDay * wageRate * 0.5) + (ot * (wageRate / 8)));

    const muster_code = `MUSTER-${muster_date.replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`;

    const [result] = await db.query(`
      INSERT INTO daily_gang_muster (
        muster_code, gang_id, project_id, muster_date, shift_timing,
        present_count, absent_count, half_day_count, overtime_hours,
        total_day_wage, payment_status, work_zone, supervisor_incharge, remarks
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?, ?)
    `, [
      muster_code, gang_id, project_id || gang.project_id, muster_date, shift_timing,
      present, absent_count, halfDay, ot,
      total_day_wage, work_zone || '', supervisor_incharge || '', remarks || ''
    ]);

    res.status(201).json({
      id: result.insertId,
      muster_code,
      total_day_wage,
      message: 'Daily gang muster recorded successfully'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.disburseGangMuster = async (req, res) => {
  try {
    const { id } = req.params;
    const [[muster]] = await db.query('SELECT * FROM daily_gang_muster WHERE id = ?', [id]);
    if (!muster) {
      return res.status(404).json({ error: 'Muster record not found' });
    }

    await db.query(`UPDATE daily_gang_muster SET payment_status = 'DISBURSED' WHERE id = ?`, [id]);

    // Also sync to expenses as LABOUR expense
    const [[gang]] = await db.query('SELECT * FROM labour_gangs WHERE id = ?', [muster.gang_id]);
    await db.query(`
      INSERT INTO expenses (project_id, category, amount, payment_mode, invoice_no, vendor_payee, expense_date, description)
      VALUES (?, 'LABOUR', ?, 'BANK_TRANSFER', ?, ?, ?, ?)
    `, [
      muster.project_id,
      muster.total_day_wage,
      muster.muster_code,
      gang ? `${gang.contractor_agency} (${gang.lead_mukadam_name})` : 'Labour Contractor Gang',
      muster.muster_date,
      `Daily Gang Wage Disbursement for ${gang?.gang_name || 'Gang'}. Present: ${muster.present_count} Workers.`
    ]);

    res.json({ message: 'Gang muster wages disbursed and synced to accounts ledger' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteLabourGang = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM daily_gang_muster WHERE gang_id = ?', [id]);
    await db.query('DELETE FROM labour_gangs WHERE id = ?', [id]);
    res.json({ message: 'Labour gang deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
