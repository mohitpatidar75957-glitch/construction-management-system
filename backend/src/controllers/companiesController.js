const pool = require('../config/db');
const bcrypt = require('bcryptjs');

async function ensureCompaniesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS companies (
      id INT AUTO_INCREMENT PRIMARY KEY,
      company_name VARCHAR(255) NOT NULL,
      owner_name VARCHAR(255) NOT NULL,
      owner_email VARCHAR(255) NOT NULL,
      owner_phone VARCHAR(50) NULL,
      plan_type ENUM('MONTHLY', 'YEARLY') DEFAULT 'MONTHLY',
      plan_amount DECIMAL(12, 2) DEFAULT 2999.00,
      max_projects INT DEFAULT 10,
      max_users INT DEFAULT 25,
      start_date DATE NOT NULL,
      expiry_date DATE NOT NULL,
      status ENUM('ACTIVE', 'EXPIRED', 'SUSPENDED') DEFAULT 'ACTIVE',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS company_payments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      company_id INT NOT NULL,
      company_name VARCHAR(255) NOT NULL,
      plan_type VARCHAR(20) NOT NULL,
      amount DECIMAL(12, 2) NOT NULL,
      payment_type VARCHAR(30) DEFAULT 'ONBOARDING',
      payment_mode VARCHAR(50) DEFAULT 'UPI',
      utr_no VARCHAR(100) NULL,
      payment_date DATE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  try { await pool.query('ALTER TABLE company_payments ADD COLUMN payment_mode VARCHAR(50) DEFAULT "UPI"'); } catch (_) {}
  try { await pool.query('ALTER TABLE company_payments ADD COLUMN utr_no VARCHAR(100) NULL'); } catch (_) {}
}

function addMonths(dateStr, months) {
  const d = new Date(dateStr || new Date().toISOString().split('T')[0]);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
}

exports.getAllCompanies = async (req, res, next) => {
  try {
    await ensureCompaniesTable();
    // Auto-mark expired companies if expiry_date < today and status is ACTIVE
    await pool.query(`
      UPDATE companies
      SET status = 'EXPIRED'
      WHERE status = 'ACTIVE' AND expiry_date < CURDATE()
    `);
    const [rows] = await pool.query(`
      SELECT c.*,
        (SELECT COUNT(*) FROM projects p WHERE p.company_id = c.id) AS project_count,
        (SELECT COUNT(*) FROM users u WHERE u.company_id = c.id) AS user_count
      FROM companies c
      ORDER BY c.id DESC
    `);
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

exports.createCompany = async (req, res, next) => {
  try {
    await ensureCompaniesTable();
    const {
      company_name,
      owner_name,
      owner_email,
      owner_phone,
      plan_type = 'MONTHLY',
      plan_amount,
      max_projects = 10,
      max_users = 25,
      start_date
    } = req.body;

    if (!company_name || !owner_name || !owner_email) {
      return res.status(400).json({ message: 'Company name, owner name, and owner email are required.' });
    }

    const startDate = start_date || new Date().toISOString().split('T')[0];
    const monthsToAdd = plan_type === 'YEARLY' ? 12 : 1;
    const expiryDate = addMonths(startDate, monthsToAdd);
    const amount = plan_amount !== undefined && plan_amount !== ''
      ? Number(plan_amount)
      : (plan_type === 'YEARLY' ? 29999 : 2999);

    const [result] = await pool.query(
      `INSERT INTO companies
       (company_name, owner_name, owner_email, owner_phone, plan_type, plan_amount, max_projects, max_users, start_date, expiry_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE')`,
      [company_name, owner_name, owner_email, owner_phone || null, plan_type, amount, Number(max_projects) || 10, Number(max_users) || 25, startDate, expiryDate]
    );

    // Ensure users.company_id column exists and auto-create owner login account
    try {
      await pool.query('ALTER TABLE users ADD COLUMN company_id INT NULL');
    } catch (_) {
      // Column already exists
    }
    try {
      const hashed = await bcrypt.hash(req.body.owner_password || 'Codervu', 10);
      await pool.query(
        `INSERT INTO users (name, email, password, password_hash, role, role_title, phone, company_name, company_id, status)
         VALUES (?, ?, '••••••••••••', ?, 'SUPER_ADMIN', 'Company Admin', ?, ?, ?, 'ACTIVE')
         ON DUPLICATE KEY UPDATE company_id = VALUES(company_id), company_name = VALUES(company_name)`,
        [owner_name, owner_email, hashed, owner_phone || null, company_name, result.insertId]
      );
    } catch (_) {
      // Non-fatal if users table schema differs
    }

    // Record onboarding payment
    try {
      const { payment_mode = 'UPI', utr_no = null } = req.body;
      await pool.query(
        `INSERT INTO company_payments (company_id, company_name, plan_type, amount, payment_type, payment_mode, utr_no, payment_date)
         VALUES (?, ?, ?, ?, 'ONBOARDING', ?, ?, ?)`,
        [result.insertId, company_name, plan_type, amount, payment_mode, utr_no || null, startDate]
      );
    } catch (_) {}

    const [rows] = await pool.query('SELECT * FROM companies WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.renewCompany = async (req, res, next) => {
  try {
    await ensureCompaniesTable();
    const { id } = req.params;
    const { duration = 'MONTHLY', plan_amount } = req.body; // 'MONTHLY' | 'YEARLY'

    const [rows] = await pool.query('SELECT * FROM companies WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Company not found' });

    const today = new Date().toISOString().split('T')[0];
    const months = duration === 'YEARLY' ? 12 : 1;
    const newExpiry = addMonths(today, months);
    const amount = plan_amount !== undefined ? Number(plan_amount) : (duration === 'YEARLY' ? 29999 : 2999);

    await pool.query(
      `UPDATE companies SET expiry_date = ?, plan_type = ?, plan_amount = ?, status = 'ACTIVE' WHERE id = ?`,
      [newExpiry, duration, amount, id]
    );

    try {
      const { payment_mode = 'UPI', utr_no = null } = req.body;
      await pool.query(
        `INSERT INTO company_payments (company_id, company_name, plan_type, amount, payment_type, payment_mode, utr_no, payment_date)
         VALUES (?, ?, ?, ?, 'RENEWAL', ?, ?, ?)`,
        [id, rows[0].company_name, duration, amount, payment_mode, utr_no || null, today]
      );
    } catch (_) {}

    const [updated] = await pool.query('SELECT * FROM companies WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    next(err);
  }
};

exports.updateCompany = async (req, res, next) => {
  try {
    await ensureCompaniesTable();
    const { id } = req.params;
    const { company_name, owner_name, owner_email, owner_phone, max_projects, max_users, plan_amount } = req.body;
    await pool.query(
      `UPDATE companies
       SET company_name = ?, owner_name = ?, owner_email = ?, owner_phone = ?, max_projects = ?, max_users = ?, plan_amount = ?
       WHERE id = ?`,
      [company_name, owner_name, owner_email, owner_phone || null, Number(max_projects) || 10, Number(max_users) || 25, Number(plan_amount) || 0, id]
    );
    const [updated] = await pool.query('SELECT * FROM companies WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    next(err);
  }
};

exports.deleteCompany = async (req, res, next) => {
  try {
    await ensureCompaniesTable();
    const { id } = req.params;
    await pool.query('DELETE FROM companies WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

exports.resetOwnerPassword = async (req, res, next) => {
  try {
    await ensureCompaniesTable();
    const { id } = req.params;
    const { new_password = 'Codervu' } = req.body;
    const [rows] = await pool.query('SELECT owner_email FROM companies WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Company not found' });
    const hashed = await bcrypt.hash(new_password, 10);
    await pool.query('UPDATE users SET password_hash = ? WHERE LOWER(email) = LOWER(?)', [hashed, rows[0].owner_email]);
    res.json({ success: true, message: `Password reset to "${new_password}" for ${rows[0].owner_email}` });
  } catch (err) {
    next(err);
  }
};

exports.getCompanyPayments = async (req, res) => {
  try {
    await ensureCompaniesTable();
    const [rows] = await pool.query('SELECT * FROM company_payments ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    try {
      const [rows] = await pool.query('SELECT * FROM company_payments ORDER BY id DESC');
      return res.json(rows);
    } catch (_) {
      return res.json([]);
    }
  }
};

exports.checkCompanyStatus = async (req, res, next) => {
  try {
    await ensureCompaniesTable();
    const { id } = req.params;
    const { email } = req.query;
    let rows = [];
    if (Number(id) > 0) {
      [rows] = await pool.query('SELECT status, expiry_date FROM companies WHERE id = ?', [id]);
    } else if (email) {
      [rows] = await pool.query(
        `SELECT c.status, c.expiry_date FROM companies c
         LEFT JOIN users u ON u.company_id = c.id
         WHERE LOWER(c.owner_email) = LOWER(?) OR LOWER(u.email) = LOWER(?)
         LIMIT 1`,
        [email, email]
      );
    }
    if (rows.length === 0) return res.json({ status: 'ACTIVE' });
    const c = rows[0];
    const today = new Date().toISOString().split('T')[0];
    const isExpired = String(c.expiry_date).slice(0, 10) < today;
    res.json({ status: isExpired ? 'EXPIRED' : c.status });
  } catch (err) {
    next(err);
  }
};

exports.impersonateCompany = async (req, res, next) => {
  try {
    await ensureCompaniesTable();
    const { id } = req.params;
    const [compRows] = await pool.query('SELECT * FROM companies WHERE id = ?', [id]);
    if (compRows.length === 0) return res.status(404).json({ error: 'Company not found' });
    const comp = compRows[0];

    const [userRows] = await pool.query(
      'SELECT * FROM users WHERE company_id = ? ORDER BY id ASC LIMIT 1',
      [id]
    );

    if (userRows.length > 0) {
      const u = userRows[0];
      return res.json({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        roleTitle: `${u.role_title || 'Admin'} (Support View)`,
        roleBadge: u.role_badge || 'ADMIN',
        site: u.site || 'All Sites',
        avatar: u.avatar || 'SA',
        phone: u.phone || comp.owner_phone || '',
        department: u.department || 'Management',
        empId: u.emp_id || '',
        companyName: comp.company_name,
        companyId: comp.id,
        company_id: comp.id,
        tenant_id: comp.tenant_id || comp.id,
        companyGstin: u.company_gstin || '',
        status: 'ACTIVE',
        customPermissions: typeof u.custom_permissions === 'string'
          ? JSON.parse(u.custom_permissions || '[]')
          : (u.custom_permissions || []),
        impersonatedByMaster: true
      });
    }

    res.json({
      id: -Number(comp.id),
      name: comp.owner_name || 'Company Admin',
      email: comp.owner_email || `admin@company${comp.id}.com`,
      role: 'SUPER_ADMIN',
      roleTitle: 'Company Owner (Support View)',
      roleBadge: 'ADMIN',
      site: 'All Sites',
      avatar: 'CA',
      phone: comp.owner_phone || '',
      department: 'Management',
      empId: '',
      companyName: comp.company_name,
      companyId: comp.id,
      company_id: comp.id,
      tenant_id: comp.tenant_id || comp.id,
      companyGstin: '',
      status: 'ACTIVE',
      customPermissions: [],
      impersonatedByMaster: true
    });
  } catch (err) {
    next(err);
  }
};

exports.updateCompanyStatus = async (req, res, next) => {
  try {
    await ensureCompaniesTable();
    const { id } = req.params;
    const { status } = req.body;
    if (!['ACTIVE', 'SUSPENDED', 'EXPIRED'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    await pool.query('UPDATE companies SET status = ? WHERE id = ?', [status, id]);
    const [updated] = await pool.query('SELECT * FROM companies WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    next(err);
  }
};

exports.updateCompany = async (req, res, next) => {
  try {
    await ensureCompaniesTable();
    const { id } = req.params;
    const { company_name, owner_name, owner_email, owner_phone, max_projects, max_users, plan_amount } = req.body;
    await pool.query(
      `UPDATE companies
       SET company_name = ?, owner_name = ?, owner_email = ?, owner_phone = ?, max_projects = ?, max_users = ?, plan_amount = ?
       WHERE id = ?`,
      [company_name, owner_name, owner_email, owner_phone || null, Number(max_projects) || 10, Number(max_users) || 25, Number(plan_amount) || 0, id]
    );
    const [updated] = await pool.query('SELECT * FROM companies WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    next(err);
  }
};

exports.deleteCompany = async (req, res, next) => {
  try {
    await ensureCompaniesTable();
    const { id } = req.params;
    await pool.query('DELETE FROM companies WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

exports.resetOwnerPassword = async (req, res, next) => {
  try {
    await ensureCompaniesTable();
    const { id } = req.params;
    const { new_password = 'Codervu' } = req.body;
    const [rows] = await pool.query('SELECT owner_email FROM companies WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Company not found' });
    const hashed = await bcrypt.hash(new_password, 10);
    await pool.query('UPDATE users SET password_hash = ? WHERE LOWER(email) = LOWER(?)', [hashed, rows[0].owner_email]);
    res.json({ success: true, message: `Password reset to "${new_password}" for ${rows[0].owner_email}` });
  } catch (err) {
    next(err);
  }
};

exports.getCompanyPayments = async (req, res) => {
  try {
    await ensureCompaniesTable();
    const [rows] = await pool.query('SELECT * FROM company_payments ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    try {
      const [rows] = await pool.query('SELECT * FROM company_payments ORDER BY id DESC');
      return res.json(rows);
    } catch (_) {
      return res.json([]);
    }
  }
};

exports.checkCompanyStatus = async (req, res, next) => {
  try {
    await ensureCompaniesTable();
    const { id } = req.params;
    const { email } = req.query;
    let rows = [];
    if (Number(id) > 0) {
      [rows] = await pool.query('SELECT status, expiry_date FROM companies WHERE id = ?', [id]);
    } else if (email) {
      [rows] = await pool.query(
        `SELECT c.status, c.expiry_date FROM companies c
         LEFT JOIN users u ON u.company_id = c.id
         WHERE LOWER(c.owner_email) = LOWER(?) OR LOWER(u.email) = LOWER(?)
         LIMIT 1`,
        [email, email]
      );
    }
    if (rows.length === 0) return res.json({ status: 'ACTIVE' });
    const c = rows[0];
    const today = new Date().toISOString().split('T')[0];
    const isExpired = String(c.expiry_date).slice(0, 10) < today;
    res.json({ status: isExpired ? 'EXPIRED' : c.status });
  } catch (err) {
    next(err);
  }
};

exports.impersonateCompany = async (req, res, next) => {
  try {
    await ensureCompaniesTable();
    const { id } = req.params;
    const [compRows] = await pool.query('SELECT * FROM companies WHERE id = ?', [id]);
    if (compRows.length === 0) return res.status(404).json({ error: 'Company not found' });
    const comp = compRows[0];

    const [userRows] = await pool.query(
      'SELECT * FROM users WHERE company_id = ? ORDER BY id ASC LIMIT 1',
      [id]
    );

    if (userRows.length > 0) {
      const u = userRows[0];
      return res.json({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        roleTitle: `${u.role_title || 'Admin'} (Support View)`,
        roleBadge: u.role_badge || 'ADMIN',
        site: u.site || 'All Sites',
        avatar: u.avatar || 'SA',
        phone: u.phone || comp.owner_phone || '',
        department: u.department || 'Management',
        empId: u.emp_id || '',
        companyName: comp.company_name,
        companyId: comp.id,
        company_id: comp.id,
        tenant_id: comp.tenant_id || comp.id,
        companyGstin: u.company_gstin || '',
        status: 'ACTIVE',
        customPermissions: typeof u.custom_permissions === 'string'
          ? JSON.parse(u.custom_permissions || '[]')
          : (u.custom_permissions || []),
        impersonatedByMaster: true
      });
    }

    res.json({
      id: -Number(comp.id),
      name: comp.owner_name || 'Company Admin',
      email: comp.owner_email || `admin@company${comp.id}.com`,
      role: 'SUPER_ADMIN',
      roleTitle: 'Company Owner (Support View)',
      roleBadge: 'ADMIN',
      site: 'All Sites',
      avatar: 'CA',
      phone: comp.owner_phone || '',
      department: 'Management',
      empId: '',
      companyName: comp.company_name,
      companyId: comp.id,
      company_id: comp.id,
      tenant_id: comp.tenant_id || comp.id,
      companyGstin: '',
      status: 'ACTIVE',
      customPermissions: [],
      impersonatedByMaster: true
    });
  } catch (err) {
    next(err);
  }
};
