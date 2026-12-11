const db = require('../config/db');

exports.getAllMaterials = async (req, res) => {
  try {
    const { projectId } = req.query;
    let query = `
      SELECT m.*, p.project_name 
      FROM materials m 
      LEFT JOIN projects p ON m.project_id = p.id
    `;
    const companyId = req.headers['x-company-id'] || req.query.company_id || null;
    const conditions = [];
    const params = [];
    if (companyId) {
      conditions.push('p.company_id = ?');
      params.push(Number(companyId));
    }
    if (projectId) {
      conditions.push('m.project_id = ?');
      params.push(projectId);
    }
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY m.id DESC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createMaterial = async (req, res) => {
  try {
    const { project_id, material_name, category, unit, current_stock, min_threshold, unit_price, supplier_name } = req.body;
    const [result] = await db.query(
      `INSERT INTO materials (project_id, material_name, category, unit, current_stock, min_threshold, unit_price, supplier_name) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [project_id, material_name, category, unit, current_stock || 0, min_threshold || 10, unit_price || 0, supplier_name]
    );
    res.status(201).json({ id: result.insertId, message: 'Material stock recorded successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateMaterialStock = async (req, res) => {
  try {
    const { current_stock, unit_price, min_threshold } = req.body;
    await db.query(
      `UPDATE materials SET current_stock=?, unit_price=?, min_threshold=? WHERE id=?`,
      [current_stock, unit_price, min_threshold, req.params.id]
    );
    res.json({ message: 'Stock updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.consumeMaterial = async (req, res) => {
  try {
    const { quantity, notes } = req.body;
    const qty = parseFloat(quantity) || 0;
    if (qty <= 0) {
      return res.status(400).json({ error: 'Consumption quantity must be greater than zero' });
    }
    const [rows] = await db.query('SELECT * FROM materials WHERE id = ?', [req.params.id]);
    if (!rows.length) {
      return res.status(404).json({ error: 'Material not found' });
    }
    const current = parseFloat(rows[0].current_stock) || 0;
    if (current < qty) {
      return res.status(400).json({ 
        error: `Insufficient stock! Requested: ${qty} ${rows[0].unit}, Available: ${current} ${rows[0].unit}` 
      });
    }
    const updatedStock = Math.max(0, current - qty);
    await db.query('UPDATE materials SET current_stock = ? WHERE id = ?', [updatedStock, req.params.id]);
    
    const isLowStock = updatedStock <= parseFloat(rows[0].min_threshold);
    
    res.json({ 
      success: true, 
      message: `Consumed ${qty} ${rows[0].unit} of ${rows[0].material_name}`,
      previous_stock: current,
      current_stock: updatedStock,
      is_low_stock: isLowStock
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteMaterial = async (req, res) => {
  try {
    await db.query('DELETE FROM materials WHERE id = ?', [req.params.id]);
    res.json({ message: 'Material deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

