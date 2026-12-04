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

// Centralized error handler
app.use(errorMiddleware);

module.exports = app;

