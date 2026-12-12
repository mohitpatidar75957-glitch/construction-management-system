const pool = require('../config/db');

// --- Vendors ---
exports.getVendors = async (req, res, next) => {
  try {
    try { await pool.query('ALTER TABLE vendors ADD COLUMN company_id INT NULL'); } catch (_) {}
    const cid = req.headers['x-company-id'] || req.query.company_id || null;
    const [rows] = cid
      ? await pool.query('SELECT * FROM vendors WHERE company_id = ? ORDER BY id DESC', [Number(cid)])
      : await pool.query('SELECT * FROM vendors ORDER BY id DESC');
    res.json(rows);
  } catch (err) { next(err); }
};

exports.createVendor = async (req, res, next) => {
  try {
    try { await pool.query('ALTER TABLE vendors ADD COLUMN company_id INT NULL'); } catch (_) {}
    const cid = req.headers['x-company-id'] || req.body.company_id || null;
    const { vendor_name, category, contact_person, phone, gst_number, city, rating, pending_dues } = req.body;
    const [result] = await pool.query(
      'INSERT INTO vendors (vendor_name, category, contact_person, phone, gst_number, city, rating, pending_dues, company_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [vendor_name, category || 'General Supplies', contact_person, phone, gst_number, city || 'Indore', rating || 4.5, pending_dues || 0, cid ? Number(cid) : null]
    );
    res.status(201).json({ id: result.insertId, ...req.body, company_id: cid ? Number(cid) : null });
  } catch (err) { next(err); }
};

// --- Purchase Orders ---
exports.getPurchaseOrders = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT po.id, po.po_number, po.project_id, po.vendor_id, po.items_summary,
             po.total_amount, po.status, po.approval_by,
             DATE_FORMAT(po.delivery_date, '%Y-%m-%d') as delivery_date,
             po.notes,
             DATE_FORMAT(po.created_at, '%d %b, %Y') as formatted_date,
             p.project_name, p.site_location,
             v.vendor_name, v.category as vendor_category, v.phone as vendor_phone, v.gst_number as vendor_gst
      FROM purchase_orders po
      LEFT JOIN projects p ON po.project_id = p.id
      LEFT JOIN vendors v ON po.vendor_id = v.id
      ${(req.headers['x-company-id'] || req.query.company_id) ? 'WHERE p.company_id = ?' : ''}
      ORDER BY po.id DESC
    `, (req.headers['x-company-id'] || req.query.company_id) ? [Number(req.headers['x-company-id'] || req.query.company_id)] : []);
    res.json(rows);
  } catch (err) { next(err); }
};

exports.createPurchaseOrder = async (req, res, next) => {
  try {
    const { po_number, project_id, vendor_id, items_summary, total_amount, status, approval_by, delivery_date, notes } = req.body;
    const genPo = po_number || `PO-2026-0${Math.floor(Math.random() * 900 + 100)}`;
    const [result] = await pool.query(
      'INSERT INTO purchase_orders (po_number, project_id, vendor_id, items_summary, total_amount, status, approval_by, delivery_date, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [genPo, project_id || 1, vendor_id || null, items_summary, total_amount || 0, status || 'PENDING_APPROVAL', approval_by || 'Mohit Patidar (Owner)', delivery_date || new Date(), notes || '']
    );
    res.status(201).json({ id: result.insertId, po_number: genPo, ...req.body });
  } catch (err) { next(err); }
};

exports.updatePurchaseOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, approval_by } = req.body;
    await pool.query('UPDATE purchase_orders SET status = ?, approval_by = COALESCE(?, approval_by) WHERE id = ?', [status, approval_by, id]);
    res.json({ success: true, message: 'Status updated' });
  } catch (err) { next(err); }
};

exports.deletePurchaseOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM purchase_orders WHERE id = ?', [id]);
    res.json({ success: true, message: 'Purchase Order deleted successfully' });
  } catch (err) { next(err); }
};

// --- Daily Site Activity (DSR) ---
exports.getDailySiteActivities = async (req, res, next) => {
  try {
    const { project_id } = req.query;
    let query = `
      SELECT dsa.*, 
             p.project_name, 
             p.site_location,
             DATE_FORMAT(dsa.activity_date, '%Y-%m-%d') AS activity_date,
             DATE_FORMAT(dsa.activity_date, '%d %b %Y') AS formatted_date
      FROM daily_site_activity dsa
      LEFT JOIN projects p ON dsa.project_id = p.id
    `;
    const conditions = [];
    const params = [];
    const cid = req.headers['x-company-id'] || req.query.company_id || null;
    if (cid) { conditions.push('p.company_id = ?'); params.push(Number(cid)); }
    if (project_id && project_id !== 'all' && project_id !== 'All Sites') {
      conditions.push('dsa.project_id = ?');
      params.push(project_id);
    }
    if (conditions.length > 0) query += ' WHERE ' + conditions.join(' AND ');
    query += ` ORDER BY dsa.activity_date DESC, dsa.id DESC `;
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) { next(err); }
};

exports.createDailySiteActivity = async (req, res, next) => {
  try {
    const { 
      project_id, 
      title, 
      activity_date, 
      shift, 
      work_area, 
      tasks_performed, 
      materials_consumed, 
      manpower_count, 
      engineer_incharge,
      weather,
      machinery_used,
      contractor_agency,
      status,
      notes 
    } = req.body;

    const [result] = await pool.query(
      `INSERT INTO daily_site_activity 
       (project_id, title, activity_date, shift, work_area, tasks_performed, materials_consumed, manpower_count, engineer_incharge, weather, machinery_used, contractor_agency, status, notes) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        project_id || 1, 
        title || 'Daily Site Progress Log', 
        activity_date || new Date(), 
        shift || 'DAY', 
        work_area || 'Main Site Zone', 
        tasks_performed || '', 
        materials_consumed || '', 
        manpower_count || 0, 
        engineer_incharge || 'Site Engineer',
        weather || 'Clear / Sunny',
        machinery_used || 'Standard Site Tools',
        contractor_agency || 'Site Core Team',
        status || 'Completed',
        notes || ''
      ]
    );

    const [created] = await pool.query(
      `SELECT dsa.*, p.project_name, p.site_location,
              DATE_FORMAT(dsa.activity_date, '%Y-%m-%d') AS activity_date,
              DATE_FORMAT(dsa.activity_date, '%d %b %Y') AS formatted_date
       FROM daily_site_activity dsa 
       LEFT JOIN projects p ON dsa.project_id = p.id 
       WHERE dsa.id = ?`,
      [result.insertId]
    );
    res.status(201).json(created[0] || { id: result.insertId, ...req.body });
  } catch (err) { next(err); }
};

exports.deleteDailySiteActivity = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM daily_site_activity WHERE id = ?', [id]);
    res.json({ success: true, message: 'Daily activity log deleted successfully' });
  } catch (err) { next(err); }
};

// --- Tasks / Gantt ---
exports.getProjectTasks = async (req, res, next) => {
  try {
    const { project_id } = req.query;
    let query = `
      SELECT pt.*, 
             p.project_name, 
             p.site_location,
             DATE_FORMAT(pt.start_date, '%Y-%m-%d') AS start_date,
             DATE_FORMAT(pt.end_date, '%Y-%m-%d') AS end_date,
             DATE_FORMAT(pt.start_date, '%d %b %Y') AS formatted_start,
             DATE_FORMAT(pt.end_date, '%d %b %Y') AS formatted_end
      FROM project_tasks pt
      LEFT JOIN projects p ON pt.project_id = p.id
    `;
    const conditions = [];
    const params = [];
    const cid = req.headers['x-company-id'] || req.query.company_id || null;
    if (cid) { conditions.push('p.company_id = ?'); params.push(Number(cid)); }
    if (project_id && project_id !== 'all' && project_id !== 'ALL_SITES') {
      conditions.push('pt.project_id = ?');
      params.push(project_id);
    }
    if (conditions.length > 0) query += ' WHERE ' + conditions.join(' AND ');
    query += ` ORDER BY pt.start_date ASC, pt.id ASC `;
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) { next(err); }
};

exports.createProjectTask = async (req, res, next) => {
  try {
    const { 
      project_id, 
      task_name, 
      phase, 
      start_date, 
      end_date, 
      progress_percent, 
      assigned_to, 
      weightage, 
      priority, 
      status, 
      billing_trigger 
    } = req.body;

    const prog = Math.min(100, Math.max(0, parseInt(progress_percent) || 0));
    let finalStatus = status || 'TODO';
    if (prog === 100) finalStatus = 'COMPLETED';
    else if (prog > 0 && finalStatus === 'TODO') finalStatus = 'IN_PROGRESS';

    const [result] = await pool.query(
      `INSERT INTO project_tasks 
       (project_id, task_name, phase, start_date, end_date, progress_percent, assigned_to, weightage, priority, status, billing_trigger) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        project_id || 1, 
        task_name, 
        phase || 'Superstructure', 
        start_date || new Date(), 
        end_date || new Date(), 
        prog, 
        assigned_to || 'Site Engineering Team', 
        parseInt(weightage) || 15, 
        priority || 'MEDIUM', 
        finalStatus, 
        billing_trigger || null
      ]
    );

    const [created] = await pool.query(
      `SELECT pt.*, p.project_name, p.site_location,
              DATE_FORMAT(pt.start_date, '%Y-%m-%d') AS start_date,
              DATE_FORMAT(pt.end_date, '%Y-%m-%d') AS end_date,
              DATE_FORMAT(pt.start_date, '%d %b %Y') AS formatted_start,
              DATE_FORMAT(pt.end_date, '%d %b %Y') AS formatted_end
       FROM project_tasks pt 
       LEFT JOIN projects p ON pt.project_id = p.id 
       WHERE pt.id = ?`,
      [result.insertId]
    );
    res.status(201).json(created[0] || { id: result.insertId, ...req.body });
  } catch (err) { next(err); }
};

exports.updateProjectTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { 
      task_name, 
      phase, 
      start_date, 
      end_date, 
      progress_percent, 
      assigned_to, 
      weightage, 
      priority, 
      status, 
      billing_trigger 
    } = req.body;

    let finalProg = progress_percent !== undefined ? Math.min(100, Math.max(0, parseInt(progress_percent) || 0)) : undefined;
    let finalStatus = status;
    if (finalProg !== undefined) {
      if (finalProg === 100) finalStatus = 'COMPLETED';
      else if (finalProg > 0 && (!status || status === 'TODO' || status === 'COMPLETED')) finalStatus = 'IN_PROGRESS';
    }

    await pool.query(
      `UPDATE project_tasks 
       SET task_name = COALESCE(?, task_name),
           phase = COALESCE(?, phase),
           start_date = COALESCE(?, start_date),
           end_date = COALESCE(?, end_date),
           progress_percent = COALESCE(?, progress_percent),
           assigned_to = COALESCE(?, assigned_to),
           weightage = COALESCE(?, weightage),
           priority = COALESCE(?, priority),
           status = COALESCE(?, status),
           billing_trigger = COALESCE(?, billing_trigger)
       WHERE id = ?`,
      [
        task_name || null, 
        phase || null, 
        start_date || null, 
        end_date || null, 
        finalProg !== undefined ? finalProg : null, 
        assigned_to || null, 
        weightage !== undefined ? parseInt(weightage) : null, 
        priority || null, 
        finalStatus || null, 
        billing_trigger || null, 
        id
      ]
    );

    const [updated] = await pool.query(
      `SELECT pt.*, p.project_name, p.site_location,
              DATE_FORMAT(pt.start_date, '%Y-%m-%d') AS start_date,
              DATE_FORMAT(pt.end_date, '%Y-%m-%d') AS end_date,
              DATE_FORMAT(pt.start_date, '%d %b %Y') AS formatted_start,
              DATE_FORMAT(pt.end_date, '%d %b %Y') AS formatted_end
       FROM project_tasks pt 
       LEFT JOIN projects p ON pt.project_id = p.id 
       WHERE pt.id = ?`,
      [id]
    );
    res.json(updated[0] || { id, ...req.body });
  } catch (err) { next(err); }
};

exports.deleteProjectTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM project_tasks WHERE id = ?', [id]);
    res.json({ success: true, message: 'Milestone task deleted successfully' });
  } catch (err) { next(err); }
};

// --- BOQ & Cost Estimates ---
exports.getBoqEstimates = async (req, res, next) => {
  try {
    const { project_id } = req.query;
    let query = `
      SELECT b.*, p.project_name, p.site_location 
      FROM boq_estimates b
      LEFT JOIN projects p ON b.project_id = p.id
    `;
    const conditions = [];
    const params = [];
    const cid = req.headers['x-company-id'] || req.query.company_id || null;
    if (cid) { conditions.push('p.company_id = ?'); params.push(Number(cid)); }
    if (project_id && project_id !== 'all' && project_id !== 'ALL_SITES') {
      conditions.push('b.project_id = ?');
      params.push(project_id);
    }
    if (conditions.length > 0) query += ' WHERE ' + conditions.join(' AND ');
    query += ` ORDER BY b.id ASC `;
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) { next(err); }
};

exports.createBoqEstimate = async (req, res, next) => {
  try {
    const { project_id, item_code, description, category, unit, estimated_qty, actual_qty, unit_rate } = req.body;
    
    // Auto-generate item code if missing
    const catCode = (category || 'GEN').substring(0, 3).toUpperCase();
    const genItemCode = item_code || `BOQ-${catCode}-${String(Math.floor(100 + Math.random() * 900))}`;
    
    const estQty = parseFloat(estimated_qty) || 0;
    const actQty = parseFloat(actual_qty) || 0;
    const uRate = parseFloat(unit_rate) || 0;

    let status = 'ON_TRACK';
    if (actQty > 0 && estQty > 0) {
      if (actQty > estQty) {
        status = 'OVER_BUDGET';
      } else if (actQty < estQty * 0.85) {
        status = 'UNDER_BUDGET';
      }
    }

    const [result] = await pool.query(
      'INSERT INTO boq_estimates (project_id, item_code, description, category, unit, estimated_qty, actual_qty, unit_rate, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [project_id || 1, genItemCode, description || 'General BOQ Item', category || 'General', unit || 'Nos', estQty, actQty, uRate, status]
    );

    const [created] = await pool.query(
      'SELECT b.*, p.project_name, p.site_location FROM boq_estimates b LEFT JOIN projects p ON b.project_id = p.id WHERE b.id = ?',
      [result.insertId]
    );
    res.status(201).json(created[0] || { id: result.insertId, ...req.body });
  } catch (err) { next(err); }
};

exports.updateBoqEstimate = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { item_code, description, category, unit, estimated_qty, actual_qty, unit_rate, status: manualStatus } = req.body;

    const estQty = parseFloat(estimated_qty) || 0;
    const actQty = parseFloat(actual_qty) || 0;
    const uRate = parseFloat(unit_rate) || 0;

    let status = manualStatus || 'ON_TRACK';
    if (!manualStatus && actQty > 0 && estQty > 0) {
      if (actQty > estQty) {
        status = 'OVER_BUDGET';
      } else if (actQty < estQty * 0.85) {
        status = 'UNDER_BUDGET';
      }
    }

    await pool.query(
      `UPDATE boq_estimates 
       SET item_code = COALESCE(?, item_code),
           description = COALESCE(?, description),
           category = COALESCE(?, category),
           unit = COALESCE(?, unit),
           estimated_qty = ?,
           actual_qty = ?,
           unit_rate = ?,
           status = ?
       WHERE id = ?`,
      [item_code || null, description || null, category || null, unit || null, estQty, actQty, uRate, status, id]
    );

    const [updated] = await pool.query(
      'SELECT b.*, p.project_name, p.site_location FROM boq_estimates b LEFT JOIN projects p ON b.project_id = p.id WHERE b.id = ?',
      [id]
    );
    res.json(updated[0] || { id, ...req.body });
  } catch (err) { next(err); }
};

exports.deleteBoqEstimate = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM boq_estimates WHERE id = ?', [id]);
    res.json({ success: true, message: 'BOQ Line item deleted successfully' });
  } catch (err) { next(err); }
};

// --- Cash Book ---
exports.getCashBook = async (req, res, next) => {
  try {
    const { project_id } = req.query;
    let query = `
      SELECT cb.*, 
             p.project_name, 
             p.site_location,
             DATE_FORMAT(cb.entry_date, '%Y-%m-%d') AS entry_date,
             DATE_FORMAT(cb.entry_date, '%d %b, %Y') AS formatted_date
      FROM cash_book cb
      LEFT JOIN projects p ON cb.project_id = p.id
    `;
    const conditions = [];
    const params = [];
    const cid = req.headers['x-company-id'] || req.query.company_id || null;
    if (cid) { conditions.push('p.company_id = ?'); params.push(Number(cid)); }
    if (project_id && project_id !== 'all') {
      conditions.push('cb.project_id = ?');
      params.push(project_id);
    }
    if (conditions.length > 0) query += ' WHERE ' + conditions.join(' AND ');
    query += ` ORDER BY cb.entry_date DESC, cb.id DESC `;
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) { next(err); }
};

exports.createCashBookEntry = async (req, res, next) => {
  try {
    const { project_id, entry_date, type, amount, category, recipient_payer, voucher_no, payment_mode, notes } = req.body;
    const genVoucher = voucher_no || `VOUCH-${type === 'INFLOW' ? 'IN' : 'EXP'}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const pMode = payment_mode || 'CASH';
    const [result] = await pool.query(
      'INSERT INTO cash_book (project_id, entry_date, type, amount, category, recipient_payer, voucher_no, payment_mode, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [project_id || 1, entry_date || new Date(), type || 'OUTFLOW', amount || 0, category || 'Miscellaneous', recipient_payer || 'Site Incharge', genVoucher, pMode, notes || '']
    );

    // If OUTFLOW, cross-sync to expenses table for site cost accounting
    if (type === 'OUTFLOW') {
      try {
        let expCat = 'MISC';
        const cUpper = (category || '').toUpperCase();
        if (cUpper.includes('MATERIAL') || cUpper.includes('HARDWARE')) expCat = 'MATERIAL';
        else if (cUpper.includes('LABOUR') || cUpper.includes('ADVANCE') || cUpper.includes('WELFARE')) expCat = 'LABOUR';
        else if (cUpper.includes('EQUIPMENT') || cUpper.includes('JCB') || cUpper.includes('FUEL')) expCat = 'EQUIPMENT';

        await pool.query(
          'INSERT INTO expenses (project_id, category, amount, payment_mode, invoice_no, vendor_payee, expense_date, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [project_id || 1, expCat, amount || 0, pMode, genVoucher, recipient_payer || 'Cash Payee', entry_date || new Date(), notes || category || 'Petty Cash Expense']
        );

        // Update project spent
        await pool.query('UPDATE projects SET spent = spent + ? WHERE id = ?', [amount || 0, project_id || 1]);
      } catch (expErr) {
        console.error('Expense cross-sync notice:', expErr.message);
      }
    }

    res.status(201).json({ id: result.insertId, voucher_no: genVoucher, ...req.body });
  } catch (err) { next(err); }
};

exports.deleteCashBookEntry = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM cash_book WHERE id = ?', [id]);
    res.json({ success: true, message: 'Cash book entry deleted successfully' });
  } catch (err) { next(err); }
};

// --- Safety & Inspections ---
exports.getSafetyInspections = async (req, res, next) => {
  try {
    const { audit_type, project_id } = req.query;
    let query = `
      SELECT s.*, 
             p.project_name,
             p.site_location,
             DATE_FORMAT(s.inspection_date, '%Y-%m-%d') AS inspection_date,
             DATE_FORMAT(s.inspection_date, '%d %b, %Y') AS formatted_date
      FROM safety_inspections s
      LEFT JOIN projects p ON s.project_id = p.id
    `;
    const params = [];
    const conditions = [];
    const cid = req.headers['x-company-id'] || req.query.company_id || null;
    if (cid) { conditions.push('p.company_id = ?'); params.push(Number(cid)); }

    if (audit_type && audit_type !== 'ALL') {
      conditions.push('s.audit_type = ?');
      params.push(audit_type);
    }
    if (project_id && project_id !== 'all' && project_id !== 'ALL_SITES') {
      conditions.push('s.project_id = ?');
      params.push(project_id);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')} `;
    }

    query += ` ORDER BY s.inspection_date DESC, s.id DESC `;
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) { next(err); }
};

exports.createSafetyInspection = async (req, res, next) => {
  try {
    const { 
      project_id, 
      audit_type, 
      inspection_date, 
      inspector_name, 
      category, 
      score, 
      status, 
      severity_priority, 
      findings, 
      location_area, 
      assigned_contractor, 
      corrective_action 
    } = req.body;

    const [result] = await pool.query(
      `INSERT INTO safety_inspections 
       (project_id, audit_type, inspection_date, inspector_name, category, score, status, severity_priority, findings, location_area, assigned_contractor, corrective_action) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        project_id || 1, 
        audit_type || 'SAFETY', 
        inspection_date || new Date(), 
        inspector_name || 'Safety Officer', 
        category || 'General Audit', 
        score !== undefined ? parseInt(score) : 95, 
        status || 'PASSED', 
        severity_priority || 'MEDIUM', 
        findings || '', 
        location_area || 'Site Area', 
        assigned_contractor || 'Internal Execution Team', 
        corrective_action || ''
      ]
    );

    const [created] = await pool.query(
      `SELECT s.*, p.project_name, p.site_location,
              DATE_FORMAT(s.inspection_date, '%Y-%m-%d') AS inspection_date,
              DATE_FORMAT(s.inspection_date, '%d %b, %Y') AS formatted_date
       FROM safety_inspections s
       LEFT JOIN projects p ON s.project_id = p.id
       WHERE s.id = ?`,
      [result.insertId]
    );

    res.status(201).json(created[0] || { id: result.insertId, ...req.body });
  } catch (err) { next(err); }
};

exports.updateSafetyInspection = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { 
      status, 
      score, 
      corrective_action, 
      findings, 
      severity_priority, 
      location_area, 
      assigned_contractor 
    } = req.body;

    await pool.query(
      `UPDATE safety_inspections
       SET status = COALESCE(?, status),
           score = COALESCE(?, score),
           corrective_action = COALESCE(?, corrective_action),
           findings = COALESCE(?, findings),
           severity_priority = COALESCE(?, severity_priority),
           location_area = COALESCE(?, location_area),
           assigned_contractor = COALESCE(?, assigned_contractor)
       WHERE id = ?`,
      [
        status || null, 
        score !== undefined ? parseInt(score) : null, 
        corrective_action || null, 
        findings || null, 
        severity_priority || null, 
        location_area || null, 
        assigned_contractor || null, 
        id
      ]
    );

    const [updated] = await pool.query(
      `SELECT s.*, p.project_name, p.site_location,
              DATE_FORMAT(s.inspection_date, '%Y-%m-%d') AS inspection_date,
              DATE_FORMAT(s.inspection_date, '%d %b, %Y') AS formatted_date
       FROM safety_inspections s
       LEFT JOIN projects p ON s.project_id = p.id
       WHERE s.id = ?`,
      [id]
    );

    res.json(updated[0] || { id, ...req.body });
  } catch (err) { next(err); }
};

exports.deleteSafetyInspection = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM safety_inspections WHERE id = ?', [id]);
    res.json({ success: true, message: 'Inspection record deleted successfully' });
  } catch (err) { next(err); }
};

// --- Documents ---
exports.getDocuments = async (req, res, next) => {
  try {
    const { project_id } = req.query;
    let query = `
      SELECT d.*, 
             p.project_name, 
             p.site_location,
             DATE_FORMAT(d.expiry_date, '%Y-%m-%d') AS expiry_date,
             DATE_FORMAT(d.created_at, '%Y-%m-%d') AS upload_date
      FROM documents d
      LEFT JOIN projects p ON d.project_id = p.id
    `;
    const conditions = [];
    const params = [];
    const cid = req.headers['x-company-id'] || req.query.company_id || null;
    if (cid) { conditions.push('p.company_id = ?'); params.push(Number(cid)); }
    if (project_id && project_id !== 'all') {
      conditions.push('d.project_id = ?');
      params.push(project_id);
    }
    if (conditions.length > 0) query += ' WHERE ' + conditions.join(' AND ');
    query += ` ORDER BY d.id DESC `;
    const [rows] = await pool.query(query, params);

    const mapped = rows.map(r => ({
      id: r.id,
      title: r.doc_title,
      category: r.doc_category,
      project_id: r.project_id,
      site: r.project_name || 'Construction Site',
      type: r.file_type || 'PDF / DWG',
      version: r.version || 'Rev 1.0',
      size: r.file_size || '5.2 MB',
      upload_date: r.upload_date,
      expiry_date: r.expiry_date || 'Perpetual',
      uploaded_by: r.uploaded_by,
      status: r.status,
      description: r.description,
      file_path: r.file_path,
      preview_url: r.doc_category === 'Blueprint' 
        ? 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800&auto=format&fit=crop&q=80'
    }));
    res.json(mapped);
  } catch (err) { next(err); }
};

exports.createDocument = async (req, res, next) => {
  try {
    const { 
      project_id, 
      title, 
      doc_title, 
      category, 
      doc_category, 
      file_path, 
      fileName, 
      version, 
      type, 
      file_type, 
      size, 
      file_size, 
      description, 
      uploaded_by, 
      status, 
      expiry_date 
    } = req.body;

    const finalTitle = title || doc_title || 'Untitled Document';
    const finalCat = category || doc_category || 'Blueprint';
    const finalFile = fileName || file_path || `${finalTitle.replace(/\s+/g, '_')}.pdf`;
    const finalVer = version || 'Rev 1.0';
    const finalType = type || file_type || 'PDF / DWG';
    const finalSize = size || file_size || '6.5 MB';
    const finalExp = expiry_date && expiry_date !== 'Perpetual' ? expiry_date : null;

    const [result] = await pool.query(
      `INSERT INTO documents 
       (project_id, doc_title, doc_category, file_path, version, file_type, file_size, description, uploaded_by, status, expiry_date) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        project_id || 1, 
        finalTitle, 
        finalCat, 
        finalFile, 
        finalVer, 
        finalType, 
        finalSize, 
        description || '', 
        uploaded_by || 'Mohit Patidar', 
        status || 'ACTIVE', 
        finalExp
      ]
    );

    const [created] = await pool.query(
      `SELECT d.*, p.project_name FROM documents d LEFT JOIN projects p ON d.project_id = p.id WHERE d.id = ?`,
      [result.insertId]
    );
    const r = created[0] || {};
    res.status(201).json({
      id: r.id,
      title: r.doc_title,
      category: r.doc_category,
      project_id: r.project_id,
      site: r.project_name || 'Construction Site',
      type: r.file_type || finalType,
      version: r.version || finalVer,
      size: r.file_size || finalSize,
      upload_date: new Date().toISOString().split('T')[0],
      expiry_date: r.expiry_date || 'Perpetual',
      uploaded_by: r.uploaded_by,
      status: r.status,
      description: r.description
    });
  } catch (err) { next(err); }
};

exports.updateDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { expiry_date, status, version } = req.body;
    await pool.query(
      `UPDATE documents 
       SET expiry_date = COALESCE(?, expiry_date),
           status = COALESCE(?, status),
           version = COALESCE(?, version)
       WHERE id = ?`,
      [expiry_date || null, status || null, version || null, id]
    );
    res.json({ success: true, message: 'Document updated successfully' });
  } catch (err) { next(err); }
};

exports.deleteDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM documents WHERE id = ?', [id]);
    res.json({ success: true, message: 'Document removed from vault successfully' });
  } catch (err) { next(err); }
};

// --- Multi-Level Approvals Workflow Engine ---
exports.getApprovals = async (req, res, next) => {
  try {
    const { status, project_id } = req.query;
    let query = `
      SELECT a.*, 
             p.project_name, 
             p.site_location,
             DATE_FORMAT(a.created_at, '%Y-%m-%d') AS request_date,
             DATE_FORMAT(a.created_at, '%d %b, %Y') AS formatted_date,
             DATE_FORMAT(a.action_at, '%d %b, %Y %h:%i %p') AS formatted_action_at
      FROM approvals a
      LEFT JOIN projects p ON a.project_id = p.id
    `;
    const params = [];
    const conditions = [];
    const cid = req.headers['x-company-id'] || req.query.company_id || null;
    if (cid) { conditions.push('p.company_id = ?'); params.push(Number(cid)); }

    if (status && status !== 'ALL') {
      conditions.push('a.status = ?');
      params.push(status);
    }
    if (project_id && project_id !== 'all' && project_id !== 'ALL_SITES') {
      conditions.push('a.project_id = ?');
      params.push(project_id);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')} `;
    }

    query += ` ORDER BY a.created_at DESC, a.id DESC `;
    const [rows] = await pool.query(query, params);

    const mapped = rows.map(r => ({
      id: r.req_code || `APP-${r.id}`,
      db_id: r.id,
      req_code: r.req_code || `APP-${r.id}`,
      type: r.request_type,
      title: r.title,
      project_id: r.project_id,
      site: r.project_name || 'Active Site',
      site_location: r.site_location || '',
      submittedBy: r.submitted_by,
      amount: parseFloat(r.amount) || 0,
      vendor: r.vendor_payee || 'Direct Vendor',
      purpose: r.purpose || '',
      priority: r.priority || 'MEDIUM',
      status: r.status,
      date: r.formatted_date,
      action_by: r.action_by,
      action_at: r.formatted_action_at,
      action_remarks: r.action_remarks,
      approvedAt: r.action_by ? `${r.formatted_action_at || 'Recently'} by ${r.action_by}` : null
    }));

    res.json(mapped);
  } catch (err) { next(err); }
};

exports.createApproval = async (req, res, next) => {
  try {
    const { 
      project_id, 
      request_type, 
      title, 
      submitted_by, 
      amount, 
      vendor_payee, 
      purpose, 
      priority 
    } = req.body;

    const [countResult] = await pool.query('SELECT COUNT(*) AS cnt FROM approvals');
    const nextCode = `APP-${105 + countResult[0].cnt}`;

    const [result] = await pool.query(
      `INSERT INTO approvals 
       (req_code, project_id, request_type, title, submitted_by, amount, vendor_payee, purpose, priority, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
      [
        nextCode,
        project_id || 1,
        request_type || 'Expense Requisition',
        title || 'Site Expense Requisition',
        submitted_by || 'Er. Rajesh Verma (Project Manager)',
        parseFloat(amount) || 0,
        vendor_payee || 'Authorized Payee',
        purpose || 'Emergency site expenditure clearance',
        priority || 'MEDIUM'
      ]
    );

    const [created] = await pool.query(
      `SELECT a.*, p.project_name, p.site_location,
              DATE_FORMAT(a.created_at, '%d %b, %Y') AS formatted_date
       FROM approvals a
       LEFT JOIN projects p ON a.project_id = p.id
       WHERE a.id = ?`,
      [result.insertId]
    );

    const r = created[0] || {};
    res.status(201).json({
      id: r.req_code || `APP-${r.id}`,
      db_id: r.id,
      req_code: r.req_code,
      type: r.request_type,
      title: r.title,
      project_id: r.project_id,
      site: r.project_name || 'Active Site',
      submittedBy: r.submitted_by,
      amount: parseFloat(r.amount) || 0,
      vendor: r.vendor_payee,
      purpose: r.purpose,
      priority: r.priority,
      status: r.status,
      date: r.formatted_date
    });
  } catch (err) { next(err); }
};

exports.actionApproval = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action, action_by, remarks, user_role } = req.body;

    if ((action === 'APPROVED' || action === 'REJECTED') && user_role && user_role !== 'SUPER_ADMIN' && user_role !== 'PROJECT_MANAGER') {
      return res.status(403).json({ error: 'Only Super Admin or Project Manager can approve or reject requisitions.' });
    }
    if (action === 'PAID' && user_role && user_role !== 'SUPER_ADMIN' && user_role !== 'ACCOUNTANT') {
      return res.status(403).json({ error: 'Only Accountant or Super Admin can mark requisitions as paid.' });
    }

    const newStatus = action === 'REJECTED' ? 'REJECTED' : action === 'PAID' ? 'PAID' : 'APPROVED';
    const finalActor = action_by || 'Mohit Patidar (Executive Owner)';
    const finalRemarks = remarks || (newStatus === 'PAID' ? 'Disbursed and marked as Paid by Accounts.' : newStatus === 'APPROVED' ? 'Digitally authorized and released for disbursement.' : 'Rejected by Executive Authority.');

    const isNum = !isNaN(Number(id));
    const [existing] = await pool.query(
      isNum ? 'SELECT * FROM approvals WHERE id = ?' : 'SELECT * FROM approvals WHERE req_code = ?',
      [id]
    );

    if (!existing || existing.length === 0) {
      return res.status(404).json({ error: 'Approval requisition not found' });
    }

    const appr = existing[0];
    await pool.query(
      `UPDATE approvals 
       SET status = ?,
           action_by = ?,
           action_at = NOW(),
           action_remarks = ?
       WHERE id = ?`,
      [newStatus, finalActor, finalRemarks, appr.id]
    );

    if (newStatus === 'APPROVED') {
      try {
        await pool.query(
          `INSERT INTO expenses (project_id, category, amount, payment_mode, invoice_no, vendor_payee, expense_date, description)
           VALUES (?, 'CONTRACTOR', ?, 'BANK_TRANSFER', ?, ?, CURDATE(), ?)`,
          [appr.project_id || 1, appr.amount || 0, appr.req_code, appr.vendor_payee || 'Authorized Payee', `[Approved ${appr.req_code}] ${appr.title}`]
        );
        await pool.query('UPDATE projects SET spent = spent + ? WHERE id = ?', [appr.amount || 0, appr.project_id || 1]);
      } catch (syncErr) {
        console.error('Expense approval cross-sync notice:', syncErr.message);
      }
    }

    const [updated] = await pool.query(
      `SELECT a.*, p.project_name, p.site_location,
              DATE_FORMAT(a.created_at, '%d %b, %Y') AS formatted_date,
              DATE_FORMAT(a.action_at, '%d %b, %Y %h:%i %p') AS formatted_action_at
       FROM approvals a
       LEFT JOIN projects p ON a.project_id = p.id
       WHERE a.id = ?`,
      [appr.id]
    );

    const u = updated[0];
    res.json({
      id: u.req_code || `APP-${u.id}`,
      db_id: u.id,
      req_code: u.req_code,
      type: u.request_type,
      title: u.title,
      project_id: u.project_id,
      site: u.project_name || 'Active Site',
      submittedBy: u.submitted_by,
      amount: parseFloat(u.amount) || 0,
      vendor: u.vendor_payee,
      purpose: u.purpose,
      priority: u.priority,
      status: u.status,
      date: u.formatted_date,
      action_by: u.action_by,
      action_at: u.formatted_action_at,
      action_remarks: u.action_remarks,
      approvedAt: `${u.formatted_action_at} by ${u.action_by}`
    });
  } catch (err) { next(err); }
};

exports.deleteApproval = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isNum = !isNaN(Number(id));
    await pool.query(
      isNum ? 'DELETE FROM approvals WHERE id = ?' : 'DELETE FROM approvals WHERE req_code = ?',
      [id]
    );
    res.json({ success: true, message: 'Approval requisition removed successfully' });
  } catch (err) { next(err); }
};
