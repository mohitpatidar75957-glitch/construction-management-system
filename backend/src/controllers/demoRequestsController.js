const pool = require('../config/db');

async function ensureDemoRequestsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS demo_requests (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50) NOT NULL,
      company_name VARCHAR(255) NULL,
      city VARCHAR(150) NULL,
      team_size VARCHAR(100) NULL,
      project_interest VARCHAR(255) NULL,
      preferred_date VARCHAR(100) NULL,
      message TEXT NULL,
      source VARCHAR(100) DEFAULT 'LANDING_PAGE',
      status VARCHAR(50) DEFAULT 'NEW',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

function validateDemoPayload(body = {}) {
  const errors = {};
  const name = String(body.name || body.full_name || body.fullName || '').trim();
  const email = String(body.email || body.work_email || '').trim();
  const phone = String(body.phone || body.mobile || body.phone_number || '').trim();

  if (!name || name.length < 2) {
    errors.name = 'Full name is required (minimum 2 characters).';
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'A valid email address is required.';
  }
  const digits = phone.replace(/\D/g, '');
  if (!phone || digits.length < 7 || digits.length > 15) {
    errors.phone = 'A valid phone number (7 to 15 digits) is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    cleaned: {
      name,
      email,
      phone,
      company_name: String(body.company_name || body.company || body.companyName || '').trim() || null,
      city: String(body.city || body.location || '').trim() || null,
      team_size: String(body.team_size || body.teamSize || body.employees || '').trim() || null,
      project_interest: String(body.project_interest || body.plan || body.interest || '').trim() || null,
      preferred_date: String(body.preferred_date || body.preferredDate || body.demo_date || '').trim() || null,
      message: String(body.message || body.notes || body.requirements || '').trim() || null,
      source: String(body.source || 'LANDING_PAGE').trim() || 'LANDING_PAGE'
    }
  };
}

exports.getDemoRequests = async (req, res, next) => {
  try {
    await ensureDemoRequestsTable();
    const { status } = req.query;
    let query = 'SELECT * FROM demo_requests';
    const params = [];
    if (status && status !== 'ALL') {
      query += ' WHERE status = ?';
      params.push(String(status).toUpperCase());
    }
    query += ' ORDER BY id DESC';
    const [rows] = await pool.query(query, params);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    next(err);
  }
};

exports.createDemoRequest = async (req, res, next) => {
  try {
    await ensureDemoRequestsTable();
    const { isValid, errors, cleaned } = validateDemoPayload(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        error: Object.values(errors)[0],
        errors
      });
    }

    const [result] = await pool.query(
      `INSERT INTO demo_requests
        (name, email, phone, company_name, city, team_size, project_interest, preferred_date, message, source, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NEW')`,
      [
        cleaned.name,
        cleaned.email,
        cleaned.phone,
        cleaned.company_name,
        cleaned.city,
        cleaned.team_size,
        cleaned.project_interest,
        cleaned.preferred_date,
        cleaned.message,
        cleaned.source
      ]
    );

    const [rows] = await pool.query('SELECT * FROM demo_requests WHERE id = ?', [result.insertId]);
    res.status(201).json({
      success: true,
      message: 'Demo request submitted successfully! Our team will contact you shortly.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
};

exports.updateDemoRequestStatus = async (req, res, next) => {
  try {
    await ensureDemoRequestsTable();
    const { id } = req.params;
    const status = String(req.body.status || '').trim().toUpperCase();
    const allowed = ['NEW', 'SCHEDULED', 'CONTACTED', 'COMPLETED', 'CANCELLED'];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Allowed values: ${allowed.join(', ')}`
      });
    }
    const [result] = await pool.query('UPDATE demo_requests SET status = ? WHERE id = ?', [status, id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Demo request not found.' });
    }
    const [rows] = await pool.query('SELECT * FROM demo_requests WHERE id = ?', [id]);
    res.json({ success: true, message: `Demo request marked as ${status}.`, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.deleteDemoRequest = async (req, res, next) => {
  try {
    await ensureDemoRequestsTable();
    const [result] = await pool.query('DELETE FROM demo_requests WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Demo request not found.' });
    }
    res.json({ success: true, message: 'Demo request deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
