const db = require('../config/db');

exports.getNextProjectCode = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT project_code FROM projects');
    let maxSeq = 0;
    rows.forEach(r => {
      if (!r.project_code) return;
      const match = r.project_code.match(/(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxSeq) maxSeq = num;
      }
    });
    const nextSeq = maxSeq + 1;
    const nextCode = `PRJ-${String(nextSeq).padStart(3, '0')}`;
    res.json({ nextCode, nextSeq });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllProjects = async (req, res) => {
  try {
    const query = `
      SELECT 
        p.*,
        COALESCE(inv.total_invoiced, 0) AS total_invoiced,
        COALESCE(inv.total_received, 0) AS customer_received,
        (COALESCE(exp.actual_spent, p.spent, 0) + COALESCE(mat.material_spent, 0)) AS actual_spent
      FROM projects p
      LEFT JOIN (
        SELECT 
          project_id, 
          SUM(total_invoice_amount) AS total_invoiced, 
          SUM(paid_amount) AS total_received
        FROM client_invoices 
        GROUP BY project_id
      ) inv ON p.id = inv.project_id
      LEFT JOIN (
        SELECT 
          project_id, 
          SUM(amount) AS actual_spent 
        FROM expenses 
        WHERE category != 'CUSTOMER_PAYMENT' 
        GROUP BY project_id
      ) exp ON p.id = exp.project_id
      LEFT JOIN (
        SELECT
          project_id,
          SUM(COALESCE(current_stock, 0) * COALESCE(unit_price, 0)) AS material_spent
        FROM materials
        GROUP BY project_id
      ) mat ON p.id = mat.project_id
      ORDER BY p.id ASC
    `;
    const [rows] = await db.query(query);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const query = `
      SELECT 
        p.*,
        COALESCE(inv.total_invoiced, 0) AS total_invoiced,
        COALESCE(inv.total_received, 0) AS customer_received,
        (COALESCE(exp.actual_spent, p.spent, 0) + COALESCE(mat.material_spent, 0)) AS actual_spent
      FROM projects p
      LEFT JOIN (
        SELECT 
          project_id, 
          SUM(total_invoice_amount) AS total_invoiced, 
          SUM(paid_amount) AS total_received
        FROM client_invoices 
        WHERE project_id = ?
        GROUP BY project_id
      ) inv ON p.id = inv.project_id
      LEFT JOIN (
        SELECT 
          project_id, 
          SUM(amount) AS actual_spent 
        FROM expenses 
        WHERE project_id = ? AND category != 'CUSTOMER_PAYMENT' 
        GROUP BY project_id
      ) exp ON p.id = exp.project_id
      WHERE p.id = ?
    `;
    const [rows] = await db.query(query, [req.params.id, req.params.id, req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Project not found' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createProject = async (req, res) => {
  try {
    const { project_name, project_code, site_location, client_name, client_gstin, contractor_name, budget, start_date, completion_date, status, progress_percent } = req.body;
    const [result] = await db.query(
      `INSERT INTO projects (project_name, project_code, site_location, client_name, client_gstin, contractor_name, budget, start_date, completion_date, status, progress_percent) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [project_name, project_code, site_location, client_name, client_gstin || null, contractor_name, budget || 0, start_date, completion_date, status || 'IN_PROGRESS', progress_percent || 0]
    );
    res.status(201).json({ id: result.insertId, message: 'Project created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const { project_name, site_location, client_name, client_gstin, contractor_name, budget, spent, start_date, completion_date, status, progress_percent } = req.body;
    await db.query(
      `UPDATE projects SET project_name=?, site_location=?, client_name=?, client_gstin=?, contractor_name=?, budget=?, spent=?, start_date=?, completion_date=?, status=?, progress_percent=? 
       WHERE id=?`,
      [project_name, site_location, client_name, client_gstin || null, contractor_name, budget, spent, start_date, completion_date, status, progress_percent, req.params.id]
    );
    res.json({ message: 'Project updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    await db.query('DELETE FROM projects WHERE id = ?', [req.params.id]);
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

