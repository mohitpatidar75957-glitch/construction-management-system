const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Get all inquiries
router.get('/', async (req, res, next) => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS inquiries (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        email VARCHAR(255) NULL,
        project_interest VARCHAR(255) NULL,
        message TEXT NULL,
        status VARCHAR(50) DEFAULT 'NEW',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    const [rows] = await pool.query('SELECT * FROM inquiries ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// Create inquiry (from landing page or admin)
router.post('/', async (req, res, next) => {
  try {
    const { name, phone, email, project_interest, message } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ error: 'Name and phone are required' });
    }
    const [result] = await pool.query(
      `INSERT INTO inquiries (name, phone, email, project_interest, message, status)
       VALUES (?, ?, ?, ?, ?, 'NEW')`,
      [name, phone, email || null, project_interest || null, message || null]
    );
    const [rows] = await pool.query('SELECT * FROM inquiries WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// Update inquiry status
router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await pool.query('UPDATE inquiries SET status = ? WHERE id = ?', [status || 'CONTACTED', id]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// Delete inquiry
router.delete('/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM inquiries WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
