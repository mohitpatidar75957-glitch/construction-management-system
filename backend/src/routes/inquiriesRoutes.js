const express = require('express');
const router = express.Router();
const pool = require('../config/db');

async function ensureInquiriesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      phone VARCHAR(50) NOT NULL,
      email VARCHAR(255) NULL,
      project_interest VARCHAR(255) NULL,
      message TEXT NULL,
      notes TEXT NULL,
      source VARCHAR(100) DEFAULT 'WEBSITE',
      status VARCHAR(50) DEFAULT 'NEW',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  try { await pool.query(`ALTER TABLE inquiries ADD COLUMN notes TEXT NULL`); } catch (_) {}
  try { await pool.query(`ALTER TABLE inquiries ADD COLUMN source VARCHAR(100) DEFAULT 'WEBSITE'`); } catch (_) {}
}

// Get all inquiries (with optional ?status= and ?search= filters)
router.get('/', async (req, res, next) => {
  try {
    await ensureInquiriesTable();
    const { status, search } = req.query;
    const conditions = [];
    const params = [];

    if (status && status !== 'ALL') {
      conditions.push('status = ?');
      params.push(String(status).toUpperCase());
    }
    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      conditions.push('(name LIKE ? OR phone LIKE ? OR email LIKE ? OR project_interest LIKE ?)');
      params.push(q, q, q, q);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(`SELECT * FROM inquiries ${where} ORDER BY id DESC`, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// Create inquiry (from landing page, website contact form, or admin)
router.post('/', async (req, res, next) => {
  try {
    await ensureInquiriesTable();
    const name = String(req.body.name || req.body.full_name || '').trim();
    const phone = String(req.body.phone || req.body.mobile || '').trim();
    const email = String(req.body.email || '').trim();
    const project_interest = String(req.body.project_interest || req.body.subject || '').trim() || null;
    const message = String(req.body.message || '').trim() || null;
    const source = String(req.body.source || 'WEBSITE').trim() || 'WEBSITE';

    if (!name || name.length < 2) {
      return res.status(400).json({ success: false, error: 'Name is required (minimum 2 characters).' });
    }
    const digits = phone.replace(/\D/g, '');
    if (!phone || digits.length < 7 || digits.length > 15) {
      return res.status(400).json({ success: false, error: 'A valid phone number (7 to 15 digits) is required.' });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Please provide a valid email address.' });
    }

    const [result] = await pool.query(
      `INSERT INTO inquiries (name, phone, email, project_interest, message, source, status)
       VALUES (?, ?, ?, ?, ?, ?, 'NEW')`,
      [name, phone, email || null, project_interest, message, source]
    );
    const [rows] = await pool.query('SELECT * FROM inquiries WHERE id = ?', [result.insertId]);
    res.status(201).json({
      success: true,
      message: 'Inquiry submitted successfully!',
      ...rows[0]
    });
  } catch (err) {
    next(err);
  }
});

// Update inquiry status / admin follow-up notes
router.patch('/:id', async (req, res, next) => {
  try {
    await ensureInquiriesTable();
    const { id } = req.params;
    const allowed = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'CLOSED'];
    const status = req.body.status ? String(req.body.status).trim().toUpperCase() : null;
    const notes = req.body.notes !== undefined ? String(req.body.notes || '').trim() : undefined;

    if (status && !allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Allowed values: ${allowed.join(', ')}`
      });
    }

    const updates = [];
    const params = [];
    if (status) { updates.push('status = ?'); params.push(status); }
    if (notes !== undefined) { updates.push('notes = ?'); params.push(notes || null); }
    if (updates.length === 0) {
      return res.status(400).json({ success: false, error: 'Provide status or notes to update.' });
    }

    params.push(id);
    const [result] = await pool.query(`UPDATE inquiries SET ${updates.join(', ')} WHERE id = ?`, params);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Inquiry not found.' });
    }
    const [rows] = await pool.query('SELECT * FROM inquiries WHERE id = ?', [id]);
    res.json({ success: true, message: 'Inquiry updated successfully.', data: rows[0] });
  } catch (err) {
    next(err);
  }
});

// Delete inquiry
router.delete('/:id', async (req, res, next) => {
  try {
    await ensureInquiriesTable();
    const [result] = await pool.query('DELETE FROM inquiries WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Inquiry not found.' });
    }
    res.json({ success: true, message: 'Inquiry deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
