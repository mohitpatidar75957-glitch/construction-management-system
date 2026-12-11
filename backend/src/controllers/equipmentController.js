const db = require('../config/db');

exports.getAllEquipment = async (req, res) => {
  try {
    const { projectId } = req.query;
    let query = `
      SELECT e.*, p.project_name 
      FROM equipment e 
      LEFT JOIN projects p ON e.project_id = p.id
    `;
    const companyId = req.headers['x-company-id'] || req.query.company_id || null;
    const conditions = [];
    const params = [];
    if (companyId) {
      conditions.push('p.company_id = ?');
      params.push(Number(companyId));
    }
    if (projectId) {
      conditions.push('e.project_id = ?');
      params.push(projectId);
    }
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY e.id DESC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.addEquipment = async (req, res) => {
  try {
    const {
      project_id, equipment_name, model_no, ownership,
      daily_rental_cost, hourly_rental_cost, rental_days, rental_hours,
      fuel_litres_per_day, status, operator_name, last_service_date, payment_mode
    } = req.body;

    const dailyRate = Number(daily_rental_cost || 0);
    const hourlyRate = Number(hourly_rental_cost || 0);
    const days = Number(rental_days || 0);
    const hours = Number(rental_hours || 0);
    const totalRentalCost = (days > 0 || hours > 0)
      ? (dailyRate * days) + (hourlyRate * hours)
      : (dailyRate > 0 ? dailyRate : hourlyRate);

    const [result] = await db.query(
      `INSERT INTO equipment (project_id, equipment_name, model_no, ownership, daily_rental_cost, hourly_rental_cost, rental_days, rental_hours, total_rental_cost, fuel_litres_per_day, status, operator_name, last_service_date) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [project_id, equipment_name, model_no, ownership || 'OWNED', dailyRate, hourlyRate, days, hours, totalRentalCost, fuel_litres_per_day || 0, status || 'OPERATIONAL', operator_name, last_service_date]
    );

    // Sync machinery rental cost to project expenses so it appears in Project Details & SPENT
    if (project_id && totalRentalCost > 0) {
      const desc = `Machinery Rental: ${equipment_name}${model_no ? ` (${model_no})` : ''} - ${days}d / ${hours}h`;
      await db.query(
        `INSERT INTO expenses (project_id, category, description, amount, expense_date, payment_mode)
         VALUES (?, 'EQUIPMENT', ?, ?, CURDATE(), ?)`,
        [project_id, desc, totalRentalCost, payment_mode || 'BANK_TRANSFER']
      );
    }

    res.status(201).json({ id: result.insertId, total_rental_cost: totalRentalCost, message: 'Equipment added successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateEquipmentStatus = async (req, res) => {
  try {
    const { status, operator_name, fuel_litres_per_day, last_service_date } = req.body;
    await db.query(
      `UPDATE equipment SET status = COALESCE(?, status), operator_name = COALESCE(?, operator_name), fuel_litres_per_day = COALESCE(?, fuel_litres_per_day), last_service_date = COALESCE(?, last_service_date) WHERE id = ?`,
      [status, operator_name, fuel_litres_per_day, last_service_date, req.params.id]
    );
    res.json({ message: 'Equipment status updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteEquipment = async (req, res) => {
  try {
    const { id } = req.params;
    try { await db.query('DELETE FROM equipment_diesel_logs WHERE equipment_id = ?', [id]); } catch (e) {}
    try { await db.query('DELETE FROM equipment_breakdown_logs WHERE equipment_id = ?', [id]); } catch (e) {}
    await db.query('DELETE FROM equipment WHERE id = ?', [id]);
    res.json({ message: 'Equipment deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ============================================================================
// DIESEL ISSUE & HOUR METER TRACKER (GROUP B POINT 6)
// ============================================================================

exports.getDieselLogs = async (req, res) => {
  try {
    const { projectId, equipmentId } = req.query;
    let query = `
      SELECT dl.*, e.equipment_name, e.model_no, e.operator_name, p.project_name
      FROM equipment_diesel_logs dl
      LEFT JOIN equipment e ON dl.equipment_id = e.id
      LEFT JOIN projects p ON dl.project_id = p.id
      WHERE 1=1
    `;
    const params = [];
    const cid = req.headers['x-company-id'] || req.query.company_id || null;
    if (cid) { query += ' AND p.company_id = ?'; params.push(Number(cid)); }

    if (projectId) {
      query += ` AND dl.project_id = ?`;
      params.push(projectId);
    }
    if (equipmentId) {
      query += ` AND dl.equipment_id = ?`;
      params.push(equipmentId);
    }

    query += ` ORDER BY dl.issue_date DESC, dl.id DESC`;
    const [rows] = await db.query(query, params);

    // Compute metrics
    let totalLitres = 0;
    let totalCost = 0;
    let totalHoursOperated = 0;

    rows.forEach(r => {
      totalLitres += Number(r.fuel_quantity_litres) || 0;
      totalCost += Number(r.total_fuel_cost) || 0;
      totalHoursOperated += Number(r.hours_operated) || 0;
    });

    const avgEconomy = totalHoursOperated > 0 ? Number((totalLitres / totalHoursOperated).toFixed(2)) : 0;

    res.json({
      logs: rows,
      stats: {
        total_slips: rows.length,
        total_diesel_litres: totalLitres,
        total_fuel_cost: totalCost,
        total_hours_operated: totalHoursOperated,
        avg_economy_ltr_per_hr: avgEconomy
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createDieselLog = async (req, res) => {
  try {
    const {
      equipment_id,
      project_id,
      issue_date,
      fuel_quantity_litres,
      fuel_rate_per_litre = 92.50,
      hour_meter_reading,
      previous_hour_meter = 0,
      dispenser_incharge = 'Er. Manoj Verma',
      tanker_vendor = 'Indian Oil Bowzer #4',
      remarks
    } = req.body;

    const litres = Number(fuel_quantity_litres) || 0;
    const rate = Number(fuel_rate_per_litre) || 92.50;
    const totalCost = Number((litres * rate).toFixed(2));
    const currMeter = Number(hour_meter_reading) || 0;
    const prevMeter = Number(previous_hour_meter) || 0;
    const hoursOperated = Math.max(0, currMeter - prevMeter);
    const economy = hoursOperated > 0 ? Number((litres / hoursOperated).toFixed(2)) : 0;

    // Auto slip number
    const [[countRow]] = await db.query('SELECT COUNT(*) as cnt FROM equipment_diesel_logs');
    const slip_no = `DSL-2026-${String(countRow.cnt + 1).padStart(3, '0')}`;

    const [result] = await db.query(`
      INSERT INTO equipment_diesel_logs (
        slip_no, equipment_id, project_id, issue_date, fuel_quantity_litres,
        fuel_rate_per_litre, total_fuel_cost, hour_meter_reading, previous_hour_meter,
        hours_operated, fuel_economy, dispenser_incharge, tanker_vendor, remarks
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      slip_no, equipment_id, project_id || 1, issue_date || new Date().toISOString().split('T')[0],
      litres, rate, totalCost, currMeter, prevMeter, hoursOperated, economy,
      dispenser_incharge, tanker_vendor, remarks || ''
    ]);

    // Also auto-post expense into expenses table
    await db.query(`
      INSERT INTO expenses (project_id, category, amount, payment_mode, invoice_no, vendor_payee, expense_date, description)
      VALUES (?, 'EQUIPMENT', ?, 'BANK_TRANSFER', ?, ?, ?, ?)
    `, [
      project_id || 1,
      totalCost,
      slip_no,
      tanker_vendor,
      issue_date || new Date().toISOString().split('T')[0],
      `Diesel Fuel Issue (${litres}L @ ₹${rate}/L for Equipment ID #${equipment_id}). Hour Meter: ${currMeter} hrs.`
    ]);

    res.status(201).json({
      message: 'Diesel issue log recorded and expensed successfully',
      id: result.insertId,
      slip_no,
      total_fuel_cost: totalCost,
      hours_operated: hoursOperated
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteDieselLog = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM equipment_diesel_logs WHERE id = ?', [id]);
    res.json({ message: 'Diesel log slip deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ============================================================================
// MACHINERY BREAKDOWN & DOWNTIME TRACKER (GROUP B POINT 6)
// ============================================================================

exports.getBreakdownLogs = async (req, res) => {
  try {
    const { projectId, status } = req.query;
    let query = `
      SELECT bl.*, e.equipment_name, e.model_no, e.operator_name, p.project_name
      FROM equipment_breakdown_logs bl
      LEFT JOIN equipment e ON bl.equipment_id = e.id
      LEFT JOIN projects p ON bl.project_id = p.id
      WHERE 1=1
    `;
    const params = [];
    const cid = req.headers['x-company-id'] || req.query.company_id || null;
    if (cid) { query += ' AND p.company_id = ?'; params.push(Number(cid)); }

    if (projectId) {
      query += ` AND bl.project_id = ?`;
      params.push(projectId);
    }
    if (status && status !== 'ALL') {
      query += ` AND bl.repair_status = ?`;
      params.push(status);
    }

    query += ` ORDER BY bl.breakdown_date DESC, bl.id DESC`;
    const [rows] = await db.query(query, params);

    // Compute stats
    let totalDowntime = 0;
    let totalRepairCost = 0;
    let underRepairCount = 0;
    let resolvedCount = 0;

    rows.forEach(r => {
      totalDowntime += Number(r.downtime_hours) || 0;
      totalRepairCost += Number(r.repair_cost) || 0;
      if (r.repair_status === 'UNDER_REPAIR' || r.repair_status === 'REPORTED' || r.repair_status === 'WAITING_SPARES') {
        underRepairCount++;
      } else if (r.repair_status === 'RESOLVED_OPERATIONAL') {
        resolvedCount++;
      }
    });

    res.json({
      breakdowns: rows,
      stats: {
        total_tickets: rows.length,
        active_under_repair: underRepairCount,
        resolved_operational: resolvedCount,
        total_downtime_hours: totalDowntime,
        total_repair_cost: totalRepairCost
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createBreakdownLog = async (req, res) => {
  try {
    const {
      equipment_id,
      project_id,
      breakdown_date,
      breakdown_time = '10:30 AM',
      issue_category,
      severity_level = 'CRITICAL_STOPPAGE',
      downtime_hours = 0,
      mechanic_incharge,
      spares_replaced,
      repair_cost = 0,
      root_cause_remarks
    } = req.body;

    // Auto ticket number
    const [[countRow]] = await db.query('SELECT COUNT(*) as cnt FROM equipment_breakdown_logs');
    const ticket_no = `BD-2026-${String(countRow.cnt + 1).padStart(3, '0')}`;

    const [result] = await db.query(`
      INSERT INTO equipment_breakdown_logs (
        ticket_no, equipment_id, project_id, breakdown_date, breakdown_time,
        issue_category, severity_level, downtime_hours, repair_status,
        mechanic_incharge, spares_replaced, repair_cost, root_cause_remarks
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'UNDER_REPAIR', ?, ?, ?, ?)
    `, [
      ticket_no, equipment_id, project_id || 1, breakdown_date || new Date().toISOString().split('T')[0],
      breakdown_time, issue_category, severity_level, Number(downtime_hours) || 0,
      mechanic_incharge || 'Field Mechanic Team', spares_replaced || '', Number(repair_cost) || 0, root_cause_remarks || ''
    ]);

    // Mark equipment as MAINTENANCE
    await db.query(`UPDATE equipment SET status = 'MAINTENANCE' WHERE id = ?`, [equipment_id]);

    res.status(201).json({
      message: 'Machinery breakdown ticket registered & machine status marked MAINTENANCE',
      id: result.insertId,
      ticket_no
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.resolveBreakdownLog = async (req, res) => {
  try {
    const { id } = req.params;
    const { repair_cost, spares_replaced, downtime_hours, resolved_date = new Date().toISOString().split('T')[0], mechanic_remarks = '' } = req.body;

    const [[ticket]] = await db.query('SELECT * FROM equipment_breakdown_logs WHERE id = ?', [id]);
    if (!ticket) {
      return res.status(404).json({ error: 'Breakdown ticket not found' });
    }

    const cost = Number(repair_cost) || Number(ticket.repair_cost) || 0;
    const hours = Number(downtime_hours) || Number(ticket.downtime_hours) || 0;

    await db.query(`
      UPDATE equipment_breakdown_logs
      SET repair_status = 'RESOLVED_OPERATIONAL', resolved_date = ?,
          repair_cost = ?, downtime_hours = ?,
          spares_replaced = COALESCE(?, spares_replaced),
          root_cause_remarks = CONCAT(COALESCE(root_cause_remarks, ''), ' [Resolved: ', ?, ']')
      WHERE id = ?
    `, [resolved_date, cost, hours, spares_replaced || null, mechanic_remarks || 'Restored', id]);

    // Mark equipment back to OPERATIONAL
    await db.query(`UPDATE equipment SET status = 'OPERATIONAL' WHERE id = ?`, [ticket.equipment_id]);

    // If cost > 0, post to expenses
    if (cost > 0) {
      await db.query(`
        INSERT INTO expenses (project_id, category, amount, payment_mode, invoice_no, vendor_payee, expense_date, description)
        VALUES (?, 'EQUIPMENT', ?, 'BANK_TRANSFER', ?, ?, ?, ?)
      `, [
        ticket.project_id,
        cost,
        ticket.ticket_no,
        ticket.mechanic_incharge,
        resolved_date,
        `Machinery repair & spare parts settlement (${ticket.ticket_no} - ${ticket.issue_category})`
      ]);
    }

    res.json({
      message: 'Breakdown resolved, machine restored to OPERATIONAL, and expenses logged',
      id,
      repair_status: 'RESOLVED_OPERATIONAL'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteBreakdownLog = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM equipment_breakdown_logs WHERE id = ?', [id]);
    res.json({ message: 'Breakdown ticket deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

