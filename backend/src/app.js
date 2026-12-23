const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const projectRoutes = require('./routes/projectRoutes');
const materialRoutes = require('./routes/materialRoutes');
const labourRoutes = require('./routes/labourRoutes');
const equipmentRoutes = require('./routes/equipmentRoutes');
const reportRoutes = require('./routes/reportRoutes');
const accountsRoutes = require('./routes/accountsRoutes');
const modulesRoutes = require('./routes/modulesRoutes');
const staffRoutes = require('./routes/staffRoutes');
const usersRoutes = require('./routes/usersRoutes');
const clientPortalRoutes = require('./routes/clientPortalRoutes');
const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();

// Global Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static uploads serving
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'HEALTHY',
    system: 'SitePilot Construction Management System API',
    database: 'MySQL (construction_db)',
    timestamp: new Date().toISOString()
  });
});

// Domain Routes
app.use('/api/users', usersRoutes);
app.use('/api/client-portal', clientPortalRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/inquiries', require('./routes/inquiriesRoutes'));
app.use('/api/demo-requests', require('./routes/demoRequestsRoutes'));
app.use('/api/materials', materialRoutes);
app.use('/api/labour', labourRoutes);
app.use('/api/equipment', equipmentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/accounts', accountsRoutes);
app.use('/api/modules', modulesRoutes);
app.use('/api/documents', (req, res, next) => {
  req.url = '/documents' + (req.url === '/' ? '' : req.url);
  modulesRoutes(req, res, next);
});
app.use('/api/approvals', (req, res, next) => {
  req.url = '/approvals' + (req.url === '/' ? '' : req.url);
  modulesRoutes(req, res, next);
});
app.use('/api/staff-payroll', staffRoutes);
app.use('/api/companies', require('./routes/companiesRoutes'));

// Notifications endpoint
app.get('/api/notifications', async (req, res) => {
  try {
    const pool = require('./config/db');
    const [rows] = await pool.query('SELECT * FROM notifications ORDER BY id DESC LIMIT 50');
    res.json(rows);
  } catch (err) {
    res.json([]);
  }
});

// Vendors endpoint
app.get('/api/vendors', async (req, res) => {
  try {
    const pool = require('./config/db');
    const [rows] = await pool.query('SELECT * FROM vendors ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.json([]);
  }
});

// Quotations endpoints
app.get('/api/quotations', async (req, res) => {
  try {
    const pool = require('./config/db');
    await pool.query(`CREATE TABLE IF NOT EXISTS quotations (id SERIAL PRIMARY KEY, quote_code VARCHAR(50), client_name VARCHAR(150) NOT NULL, location VARCHAR(150), quote_date VARCHAR(30), package_name VARCHAR(150), rate_per_sqft NUMERIC(12,2) DEFAULT 1600, built_up_area NUMERIC(12,2) DEFAULT 1500, gst_percent NUMERIC(5,2) DEFAULT 18, timeline VARCHAR(80), status VARCHAR(30) DEFAULT 'SENT', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    const [rows] = await pool.query('SELECT * FROM quotations ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.json([]);
  }
});

app.post('/api/quotations', async (req, res) => {
  try {
    const pool = require('./config/db');
    const { quote_code, client_name, location, quote_date, package_name, rate_per_sqft, built_up_area, gst_percent, timeline, status } = req.body;
    const [result] = await pool.query(
      'INSERT INTO quotations (quote_code, client_name, location, quote_date, package_name, rate_per_sqft, built_up_area, gst_percent, timeline, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [quote_code, client_name, location, quote_date, package_name, rate_per_sqft, built_up_area, gst_percent || 18, timeline, status || 'SENT']
    );
    res.status(201).json({ id: result.insertId, quote_code, client_name, location, quote_date, package_name, rate_per_sqft, built_up_area, gst_percent: gst_percent || 18, timeline, status: status || 'SENT' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/quotations/:id', async (req, res) => {
  try {
    const pool = require('./config/db');
    const { client_name, location, package_name, rate_per_sqft, built_up_area, timeline, status } = req.body;
    await pool.query(
      'UPDATE quotations SET client_name = ?, location = ?, package_name = ?, rate_per_sqft = ?, built_up_area = ?, timeline = ?, status = ? WHERE id = ?',
      [client_name, location, package_name, rate_per_sqft, built_up_area, timeline, status || 'SENT', req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/quotations/:id', async (req, res) => {
  try {
    const pool = require('./config/db');
    await pool.query('DELETE FROM quotations WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Centralized error handler
app.use(errorMiddleware);

module.exports = app;

