const db = require('../config/db');

exports.getAccountsOverview = async (req, res) => {
  try {
    const cid = req.headers['x-company-id'] || req.query.company_id || null;
    const projWhere = cid ? 'WHERE company_id = ?' : '';
    const projParams = cid ? [Number(cid)] : [];

    // 1. Projects financial aggregates
    const [[budgetStats]] = await db.query(`
      SELECT 
        COALESCE(SUM(budget), 0) AS total_contract_value,
        COALESCE(SUM(spent), 0) AS total_spent
      FROM projects
      ${projWhere}
    `, projParams);

    // 2. Customer payments received vs Expenses by Category
    const [expenseCategoryStats] = await db.query(`
      SELECT 
        e.category,
        COALESCE(SUM(e.amount), 0) AS total_amount,
        COUNT(*) AS transaction_count
      FROM expenses e
      LEFT JOIN projects p ON e.project_id = p.id
      ${cid ? 'WHERE p.company_id = ?' : ''}
      GROUP BY e.category
    `, projParams);

    let totalCustomerReceived = 0;
    let totalMaterialExpense = 0;
    let totalLabourExpense = 0;
    let totalContractorExpense = 0;
    let totalEquipmentExpense = 0;
    let totalMiscExpense = 0;

    expenseCategoryStats.forEach(row => {
      const amt = Number(row.total_amount);
      if (row.category === 'CUSTOMER_PAYMENT') {
        totalCustomerReceived += amt;
      } else if (row.category === 'MATERIAL') {
        totalMaterialExpense += amt;
      } else if (row.category === 'LABOUR') {
        totalLabourExpense += amt;
      } else if (row.category === 'CONTRACTOR') {
        totalContractorExpense += amt;
      } else if (row.category === 'EQUIPMENT') {
        totalEquipmentExpense += amt;
      } else {
        totalMiscExpense += amt;
      }
    });

    const totalActualExpenses = totalMaterialExpense + totalLabourExpense + totalContractorExpense + totalEquipmentExpense + totalMiscExpense;
    const totalContractValue = Number(budgetStats.total_contract_value);
    const pendingCustomerPayments = Math.max(0, totalContractValue - totalCustomerReceived);
    const netCashflow = totalCustomerReceived - totalActualExpenses;

    // 3. Site-wise Financial Breakdown (Site-wise P&L)
    const [siteFinancials] = await db.query(`
      SELECT 
        p.id,
        p.project_name,
        p.project_code,
        p.site_location,
        p.client_name,
        p.client_gstin,
        p.budget,
        p.spent,
        p.progress_percent,
        COALESCE(rec.customer_received, 0) AS customer_received,
        COALESCE(exp.site_expenses, 0) AS site_expenses
      FROM projects p
      LEFT JOIN (
        SELECT project_id, SUM(amount) AS customer_received 
        FROM expenses WHERE category = 'CUSTOMER_PAYMENT' GROUP BY project_id
      ) rec ON p.id = rec.project_id
      LEFT JOIN (
        SELECT project_id, SUM(amount) AS site_expenses 
        FROM expenses WHERE category != 'CUSTOMER_PAYMENT' GROUP BY project_id
      ) exp ON p.id = exp.project_id
      ${cid ? 'WHERE p.company_id = ?' : ''}
      ORDER BY p.id ASC
    `, projParams);

    const sitePL = siteFinancials.map(s => {
      const budget = Number(s.budget);
      const spent = Number(s.spent) || Number(s.site_expenses);
      const received = Number(s.customer_received);
      const estimatedProfit = budget - spent;
      const profitMarginPct = budget > 0 ? Math.round((estimatedProfit / budget) * 100) : 0;

      return {
        id: s.id,
        project_name: s.project_name,
        code: s.project_code,
        location: s.site_location,
        client_name: s.client_name,
        client_gstin: s.client_gstin,
        progress: s.progress_percent,
        budget,
        spent,
        customer_received: received,
        pending_customer: Math.max(0, budget - received),
        estimated_profit: estimatedProfit,
        profit_margin_pct: profitMarginPct,
        status: spent > budget ? 'BUDGET_EXCEEDED' : 'PROFITABLE'
      };
    });

    // 4. All Transactions Ledger (Recent Financial Entries)
    const [transactions] = await db.query(`
      SELECT 
        e.*,
        p.project_name
      FROM expenses e
      LEFT JOIN projects p ON e.project_id = p.id
      ${cid ? 'WHERE p.company_id = ?' : ''}
      ORDER BY e.expense_date DESC, e.id DESC
      LIMIT 500
    `, projParams);

    // 5. Monthly Cashflow (Jan-Dec in Crores) for Profit & Loss Chart
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyMap = months.map(m => ({ month: m, income: 0, expense: 0 }));
    transactions.forEach(t => {
      if (!t.expense_date) return;
      const d = new Date(t.expense_date);
      if (isNaN(d.getTime())) return;
      const mIdx = d.getMonth();
      const cr = Number(t.amount || 0) / 10000000;
      if (t.category === 'CUSTOMER_PAYMENT') {
        monthlyMap[mIdx].income = Number((monthlyMap[mIdx].income + cr).toFixed(2));
      } else {
        monthlyMap[mIdx].expense = Number((monthlyMap[mIdx].expense + cr).toFixed(2));
      }
    });

    res.json({
      summary: {
        totalContractValue,
        totalCustomerReceived,
        pendingCustomerPayments,
        totalActualExpenses,
        netCashflow,
        breakdown: {
          material: totalMaterialExpense,
          labour: totalLabourExpense,
          contractor: totalContractorExpense,
          equipment: totalEquipmentExpense,
          misc: totalMiscExpense
        }
      },
      sitePL,
      transactions,
      monthlyCashflow: monthlyMap
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getNextInvoiceNumber = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT invoice_no FROM expenses WHERE invoice_no IS NOT NULL');
    let maxSeq = 0;
    rows.forEach(r => {
      if (!r.invoice_no) return;
      // Match patterns like INV-006, INV-2026-006, INV-2026-6, etc.
      const match = r.invoice_no.match(/INV[^\d]*(\d+)/i) || r.invoice_no.match(/(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        // Exclude 4-digit years or outlier huge numbers
        if (num > maxSeq && num !== 2026 && num !== 2025 && num < 1000) {
          maxSeq = num;
        }
      }
    });
    // Fallback: if no 1-3 digit seq exists, count total expense rows
    if (maxSeq === 0) {
      const [[countRes]] = await db.query('SELECT COUNT(*) AS total FROM expenses');
      maxSeq = countRes.total || 0;
    }
    const nextSeq = maxSeq + 1;
    const nextInvoice = `INV-${String(nextSeq).padStart(3, '0')}`;
    res.json({ nextInvoice, nextSeq });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createTransaction = async (req, res) => {
  try {
    try { await db.query("ALTER TABLE expenses MODIFY COLUMN category VARCHAR(100) NOT NULL DEFAULT 'MISC'"); } catch (_) {}
    const { project_id, category, amount, payment_mode, invoice_no, vendor_payee, expense_date, description } = req.body;
    const [result] = await db.query(`
      INSERT INTO expenses (project_id, category, amount, payment_mode, invoice_no, vendor_payee, expense_date, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [project_id, category, amount, payment_mode || 'BANK_TRANSFER', invoice_no, vendor_payee, expense_date || new Date(), description]);

    // If it's an expense, update projects.spent
    if (category !== 'CUSTOMER_PAYMENT') {
      await db.query(`
        UPDATE projects SET spent = spent + ? WHERE id = ?
      `, [amount, project_id]);
    }

    res.status(201).json({ id: result.insertId, message: 'Transaction recorded successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ==========================================
// CLIENT INVOICES & TAX BILLING CONTROLLERS
// ==========================================

exports.getClientInvoices = async (req, res) => {
  try {
    const { project_id, status } = req.query;
    let query = `
      SELECT 
        ci.*,
        p.project_name,
        p.project_code,
        p.site_location
      FROM client_invoices ci
      LEFT JOIN projects p ON ci.project_id = p.id
      WHERE 1=1
    `;
    const params = [];
    const companyId = req.headers['x-company-id'] || req.query.company_id || null;
    if (companyId) {
      query += ` AND p.company_id = ?`;
      params.push(Number(companyId));
    }

    if (project_id) {
      query += ` AND ci.project_id = ?`;
      params.push(project_id);
    }
    if (status && status !== 'ALL') {
      query += ` AND ci.payment_status = ?`;
      params.push(status);
    }

    query += ` ORDER BY ci.invoice_date DESC, ci.id DESC`;

    const [invoices] = await db.query(query, params);

    // Aggregate summary statistics
    const cidInv = req.headers['x-company-id'] || req.query.company_id || null;
    const [[stats]] = await db.query(`
      SELECT 
        COUNT(*) AS total_invoices,
        COALESCE(SUM(ci.total_invoice_amount), 0) AS total_billed,
        COALESCE(SUM(ci.paid_amount), 0) AS total_collected,
        COALESCE(SUM(ci.total_invoice_amount - ci.paid_amount), 0) AS total_pending,
        COALESCE(SUM(ci.retention_amount), 0) AS total_retention_held,
        COALESCE(SUM(ci.tds_amount), 0) AS total_tds_deducted,
        COALESCE(SUM(ci.cgst_amount + ci.sgst_amount + ci.igst_amount), 0) AS total_gst_liability
      FROM client_invoices ci
      LEFT JOIN projects p ON ci.project_id = p.id
      ${cidInv ? 'WHERE p.company_id = ?' : ''}
    `, cidInv ? [Number(cidInv)] : []);

    res.json({
      invoices,
      stats: {
        total_invoices: Number(stats.total_invoices) || 0,
        total_billed: Number(stats.total_billed) || 0,
        total_collected: Number(stats.total_collected) || 0,
        total_pending: Number(stats.total_pending) || 0,
        total_retention_held: Number(stats.total_retention_held) || 0,
        total_tds_deducted: Number(stats.total_tds_deducted) || 0,
        total_gst_liability: Number(stats.total_gst_liability) || 0
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createClientInvoice = async (req, res) => {
  try {
    const {
      project_id,
      bill_type = 'RA_BILL',
      ra_bill_number,
      client_name,
      client_gstin = '23AAACH7409R1ZZ',
      billing_period_start,
      billing_period_end,
      invoice_date,
      due_date,
      gross_work_done,
      retention_percent = 5.0,
      tds_percent = 2.0,
      gst_rate = 18.0
    } = req.body;

    // Support both work_scope_summary, description, and other common aliases
    const work_scope_summary = (
      req.body.work_scope_summary ||
      req.body.description ||
      req.body.work_description ||
      req.body.work_scope ||
      req.body.scope ||
      req.body.milestone_description ||
      req.body.remarks ||
      ''
    ).trim();

    const gross = Number(gross_work_done) || 0;
    const retPct = Number(retention_percent) || 0;
    const tdsPct = Number(tds_percent) || 0;
    const gstPct = Number(gst_rate) || 18.0;

    const retention_amount = Math.round((gross * retPct) / 100);
    const tds_amount = Math.round((gross * tdsPct) / 100);
    const net_taxable_amount = gross - retention_amount - tds_amount;

    const gst_amount = Math.round((net_taxable_amount * gstPct) / 100);
    const cgst_amount = Math.round(gst_amount / 2);
    const sgst_amount = gst_amount - cgst_amount;
    const igst_amount = 0;
    const total_invoice_amount = net_taxable_amount + gst_amount;

    // Generate Invoice No if not supplied
    const yearMonth = new Date().toISOString().slice(0, 7).replace('-', '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const invoice_no = req.body.invoice_no || `RA/${yearMonth}/${randomSuffix}`;

    const [result] = await db.query(`
      INSERT INTO client_invoices (
        invoice_no, bill_type, ra_bill_number, project_id, client_name, client_gstin,
        billing_period_start, billing_period_end, invoice_date, due_date,
        gross_work_done, retention_percent, retention_amount, tds_percent, tds_amount,
        net_taxable_amount, gst_rate, cgst_amount, sgst_amount, igst_amount,
        total_invoice_amount, paid_amount, payment_status, work_scope_summary
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0.00, 'UNPAID', ?)
    `, [
      invoice_no, bill_type, ra_bill_number || 'RA-01', project_id, client_name, client_gstin,
      billing_period_start || invoice_date, billing_period_end || invoice_date, invoice_date || new Date(), due_date || null,
      gross, retPct, retention_amount, tdsPct, tds_amount,
      net_taxable_amount, gstPct, cgst_amount, sgst_amount, igst_amount,
      total_invoice_amount, work_scope_summary
    ]);

    res.status(201).json({
      id: result.insertId,
      invoice_no,
      total_invoice_amount,
      message: 'Client RA invoice generated and booked successfully'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.recordInvoicePayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_amount, payment_mode = 'BANK_TRANSFER', payment_date = new Date(), reference_note } = req.body;
    const amt = Number(payment_amount) || 0;

    const [[invoice]] = await db.query('SELECT * FROM client_invoices WHERE id = ?', [id]);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const currentPaid = Number(invoice.paid_amount) || 0;
    const newPaid = currentPaid + amt;
    const totalAmount = Number(invoice.total_invoice_amount);

    let status = 'PARTIALLY_PAID';
    if (newPaid >= totalAmount) {
      status = 'PAID';
    } else if (newPaid <= 0) {
      status = 'UNPAID';
    }

    await db.query(`
      UPDATE client_invoices
      SET paid_amount = ?, payment_status = ?
      WHERE id = ?
    `, [newPaid, status, id]);

    // Also auto-record into expenses table as CUSTOMER_PAYMENT to maintain unified ledger & cashflow
    await db.query(`
      INSERT INTO expenses (project_id, category, amount, payment_mode, invoice_no, vendor_payee, expense_date, description)
      VALUES (?, 'CUSTOMER_PAYMENT', ?, ?, ?, ?, ?, ?)
    `, [
      invoice.project_id,
      amt,
      payment_mode,
      invoice.invoice_no,
      invoice.client_name,
      payment_date,
      `Client payment received against ${invoice.bill_type} (${invoice.invoice_no}). ${reference_note || ''}`
    ]);

    res.json({
      message: 'Payment received and ledger posted successfully',
      paid_amount: newPaid,
      status
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteClientInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM client_invoices WHERE id = ?', [id]);
    res.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateClientInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      work_scope_summary,
      description,
      client_name,
      client_gstin
    } = req.body;

    const summary = (work_scope_summary !== undefined ? work_scope_summary : description !== undefined ? description : null);

    const updates = [];
    const params = [];
    const companyId = req.headers['x-company-id'] || req.query.company_id || null;
    if (companyId) {
      query += ` AND p.company_id = ?`;
      params.push(Number(companyId));
    }

    if (summary !== null) {
      updates.push('work_scope_summary = ?');
      params.push(summary.trim());
    }
    if (client_name !== undefined) {
      updates.push('client_name = ?');
      params.push(client_name);
    }
    if (client_gstin !== undefined) {
      updates.push('client_gstin = ?');
      params.push(client_gstin);
    }

    if (updates.length === 0) {
      return res.json({ message: 'No changes provided' });
    }

    params.push(id);
    await db.query(`UPDATE client_invoices SET ${updates.join(', ')} WHERE id = ?`, params);
    res.json({ message: 'Client invoice updated successfully', id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ==========================================
// RETENTION MONEY & SECURITY DEPOSITS (GROUP B POINT 3)
// ==========================================

exports.getRetentionDeposits = async (req, res) => {
  try {
    const { project_id, type, status } = req.query;
    let query = `
      SELECT 
        rd.*,
        p.project_name,
        p.project_code,
        p.site_location
      FROM retention_deposits rd
      LEFT JOIN projects p ON rd.project_id = p.id
      WHERE 1=1
    `;
    const params = [];
    const companyId = req.headers['x-company-id'] || req.query.company_id || null;
    if (companyId) {
      query += ` AND p.company_id = ?`;
      params.push(Number(companyId));
    }

    if (project_id) {
      query += ` AND rd.project_id = ?`;
      params.push(project_id);
    }
    if (type && type !== 'ALL') {
      query += ` AND rd.deposit_type = ?`;
      params.push(type);
    }
    if (status && status !== 'ALL') {
      query += ` AND rd.status = ?`;
      params.push(status);
    }

    query += ` ORDER BY rd.release_due_date ASC, rd.id DESC`;

    const [deposits] = await db.query(query, params);

    // Aggregate summary statistics
    const cidRet = req.headers['x-company-id'] || req.query.company_id || null;
    const [[stats]] = await db.query(`
      SELECT 
        COUNT(*) AS total_records,
        COALESCE(SUM(rd.amount_held), 0) AS total_amount_held,
        COALESCE(SUM(rd.released_amount), 0) AS total_amount_released,
        COALESCE(SUM(rd.amount_held - rd.released_amount), 0) AS total_active_escrow,
        COALESCE(SUM(CASE WHEN rd.deposit_type = 'CLIENT_RETENTION' THEN (rd.amount_held - rd.released_amount) ELSE 0 END), 0) AS client_retention_pending,
        COALESCE(SUM(CASE WHEN rd.deposit_type = 'CONTRACTOR_RETENTION' THEN (rd.amount_held - rd.released_amount) ELSE 0 END), 0) AS contractor_retention_held,
        COALESCE(SUM(CASE WHEN rd.deposit_type IN ('EMD_SECURITY_DEPOSIT', 'PERFORMANCE_BG') THEN (rd.amount_held - rd.released_amount) ELSE 0 END), 0) AS emd_bg_held
      FROM retention_deposits rd
      LEFT JOIN projects p ON rd.project_id = p.id
      ${cidRet ? 'WHERE p.company_id = ?' : ''}
    `, cidRet ? [Number(cidRet)] : []);

    res.json({
      deposits,
      stats: {
        total_records: Number(stats.total_records) || 0,
        total_amount_held: Number(stats.total_amount_held) || 0,
        total_amount_released: Number(stats.total_amount_released) || 0,
        total_active_escrow: Number(stats.total_active_escrow) || 0,
        client_retention_pending: Number(stats.client_retention_pending) || 0,
        contractor_retention_held: Number(stats.contractor_retention_held) || 0,
        emd_bg_held: Number(stats.emd_bg_held) || 0
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createRetentionDeposit = async (req, res) => {
  try {
    const {
      deposit_type = 'CLIENT_RETENTION',
      project_id,
      party_name,
      party_role = 'CLIENT_DEVELOPER',
      contract_reference,
      deduction_date,
      retention_rate_pct = 5.0,
      amount_held,
      dlp_months = 12,
      release_due_date,
      bank_name,
      bg_instrument_no,
      remarks
    } = req.body;

    const amt = Number(amount_held) || 0;
    const rate = Number(retention_rate_pct) || 5.0;
    const dlp = Number(dlp_months) || 12;

    // Auto-calculate release due date if not provided
    let dueDate = release_due_date;
    if (!dueDate) {
      const d = deduction_date ? new Date(deduction_date) : new Date();
      d.setMonth(d.getMonth() + dlp);
      dueDate = d.toISOString().split('T')[0];
    }

    // Auto-code
    const prefix = deposit_type.startsWith('CLIENT') ? 'RET' : (deposit_type.startsWith('CONTRACTOR') ? 'SEC' : 'EMD');
    const deposit_code = req.body.deposit_code || `${prefix}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const [result] = await db.query(`
      INSERT INTO retention_deposits (
        deposit_code, deposit_type, project_id, party_name, party_role,
        contract_reference, deduction_date, retention_rate_pct, amount_held,
        dlp_months, release_due_date, released_amount, status, bank_name, bg_instrument_no, remarks
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0.00, 'HELD_IN_ESCROW', ?, ?, ?)
    `, [
      deposit_code, deposit_type, project_id, party_name, party_role,
      contract_reference || '', deduction_date || new Date(), rate, amt,
      dlp, dueDate, bank_name || '', bg_instrument_no || '', remarks || ''
    ]);

    res.status(201).json({
      id: result.insertId,
      deposit_code,
      message: 'Retention deposit registered successfully'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.releaseRetentionDeposit = async (req, res) => {
  try {
    const { id } = req.params;
    const { release_amount, release_date = new Date(), payment_mode = 'BANK_TRANSFER', reference_note } = req.body;
    const amt = Number(release_amount) || 0;

    const [[deposit]] = await db.query('SELECT * FROM retention_deposits WHERE id = ?', [id]);
    if (!deposit) {
      return res.status(404).json({ error: 'Retention record not found' });
    }

    const currentReleased = Number(deposit.released_amount) || 0;
    const newReleased = currentReleased + amt;
    const totalHeld = Number(deposit.amount_held);

    let status = 'PARTIALLY_RELEASED';
    if (newReleased >= totalHeld) {
      status = 'FULLY_RELEASED';
    } else if (newReleased <= 0) {
      status = 'HELD_IN_ESCROW';
    }

    await db.query(`
      UPDATE retention_deposits
      SET released_amount = ?, status = ?
      WHERE id = ?
    `, [newReleased, status, id]);

    // If client retention is released back to contractor, post as CUSTOMER_PAYMENT inflow
    if (deposit.deposit_type === 'CLIENT_RETENTION') {
      await db.query(`
        INSERT INTO expenses (project_id, category, amount, payment_mode, invoice_no, vendor_payee, expense_date, description)
        VALUES (?, 'CUSTOMER_PAYMENT', ?, ?, ?, ?, ?, ?)
      `, [
        deposit.project_id,
        amt,
        payment_mode,
        deposit.deposit_code,
        deposit.party_name,
        release_date,
        `DLP Retention Money Release received (${deposit.deposit_code}). ${reference_note || ''}`
      ]);
    }

    res.json({
      message: 'Retention funds released and posted successfully',
      released_amount: newReleased,
      status
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteRetentionDeposit = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM retention_deposits WHERE id = ?', [id]);
    res.json({ message: 'Retention record deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ============================================================================
// SUBCONTRACTOR MEASUREMENT BOOK (MB) & RA WORK SLIPS (GROUP B POINT 5)
// ============================================================================

exports.getSubcontractorMeasurements = async (req, res) => {
  try {
    const { projectId, status } = req.query;
    let query = `
      SELECT sm.*, p.project_name
      FROM subcontractor_measurements sm
      LEFT JOIN projects p ON sm.project_id = p.id
      WHERE 1=1
    `;
    const params = [];
    const companyId = req.headers['x-company-id'] || req.query.company_id || null;
    if (companyId) {
      query += ` AND p.company_id = ?`;
      params.push(Number(companyId));
    }

    if (projectId) {
      query += ` AND sm.project_id = ?`;
      params.push(projectId);
    }
    if (status && status !== 'ALL') {
      query += ` AND sm.billing_status = ?`;
      params.push(status);
    }

    query += ` ORDER BY sm.measurement_date DESC, sm.id DESC`;
    const [measurements] = await db.query(query, params);

    // Compute stats
    let totalGross = 0;
    let totalNetPayable = 0;
    let totalSettled = 0;
    let pendingClearance = 0;
    let totalItems = measurements.length;

    measurements.forEach(m => {
      const gross = Number(m.gross_amount) || 0;
      const net = Number(m.net_payable_amount) || 0;
      const paid = Number(m.paid_amount) || 0;
      totalGross += gross;
      totalNetPayable += net;
      totalSettled += paid;
      if (m.billing_status !== 'SETTLED') {
        pendingClearance += (net - paid);
      }
    });

    res.json({
      measurements,
      stats: {
        total_sheets: totalItems,
        total_gross_measured: totalGross,
        total_net_payable: totalNetPayable,
        total_settled: totalSettled,
        pending_clearance: pendingClearance
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createSubcontractorMeasurement = async (req, res) => {
  try {
    const {
      project_id,
      subcontractor_name,
      trade_work_type,
      location_zone,
      measurement_date,
      number_of_items = 1,
      length_val = 0,
      breadth_val = 0,
      depth_height_val = 0,
      measured_quantity,
      unit_of_measure = 'sq.m',
      unit_rate,
      retention_pct = 5,
      tds_pct = 2,
      certified_by_engineer = 'Er. Rajesh Verma',
      verified_by_pm = 'Er. Mohit Patidar',
      remarks
    } = req.body;

    // Determine quantity
    let qty = Number(measured_quantity);
    if (!qty || isNaN(qty) || qty <= 0) {
      const n = Number(number_of_items) || 1;
      const l = Number(length_val) || 1;
      const b = Number(breadth_val) || 1;
      const d = Number(depth_height_val) || 1;
      qty = Number((n * l * b * d).toFixed(3));
    }

    const rate = Number(unit_rate) || 0;
    const gross = Number((qty * rate).toFixed(2));
    const retPct = Number(retention_pct) || 0;
    const tdsPct = Number(tds_pct) || 0;
    const retAmt = Number((gross * (retPct / 100)).toFixed(2));
    const tdsAmt = Number((gross * (tdsPct / 100)).toFixed(2));
    const net = Number((gross - retAmt - tdsAmt).toFixed(2));

    // Auto MB number & RA slip
    const [[countRow]] = await db.query('SELECT COUNT(*) as cnt FROM subcontractor_measurements');
    const seq = countRow.cnt + 1;
    const mb_number = `MB-2026-${String(seq).padStart(3, '0')}`;
    const ra_slip_number = `RA-SLIP-${String(seq).padStart(2, '0')}`;

    const [result] = await db.query(`
      INSERT INTO subcontractor_measurements (
        mb_number, ra_slip_number, project_id, subcontractor_name, trade_work_type,
        location_zone, measurement_date, number_of_items, length_val, breadth_val,
        depth_height_val, measured_quantity, unit_of_measure, unit_rate, gross_amount,
        retention_pct, tds_pct, net_payable_amount, paid_amount, certified_by_engineer,
        verified_by_pm, billing_status, remarks
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0.00, ?, ?, 'CERTIFIED', ?)
    `, [
      mb_number, ra_slip_number, project_id || 1, subcontractor_name, trade_work_type,
      location_zone, measurement_date || new Date().toISOString().split('T')[0],
      number_of_items, length_val, breadth_val, depth_height_val, qty, unit_of_measure,
      rate, gross, retPct, tdsPct, net, certified_by_engineer, verified_by_pm, remarks || ''
    ]);

    res.status(201).json({
      message: 'Subcontractor measurement sheet recorded and certified successfully',
      id: result.insertId,
      mb_number,
      ra_slip_number,
      measured_quantity: qty,
      gross_amount: gross,
      net_payable_amount: net
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.settleSubcontractorMeasurement = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_mode = 'BANK_TRANSFER', payment_date = new Date().toISOString().split('T')[0], reference_note = '' } = req.body;

    const [[measurement]] = await db.query('SELECT * FROM subcontractor_measurements WHERE id = ?', [id]);
    if (!measurement) {
      return res.status(404).json({ error: 'Measurement record not found' });
    }

    const netPayable = Number(measurement.net_payable_amount);

    await db.query(`
      UPDATE subcontractor_measurements
      SET billing_status = 'SETTLED', paid_amount = ?, payment_date = ?
      WHERE id = ?
    `, [netPayable, payment_date, id]);

    // Insert corresponding debit into expenses
    await db.query(`
      INSERT INTO expenses (project_id, category, amount, payment_mode, invoice_no, vendor_payee, expense_date, description)
      VALUES (?, 'SUBCONTRACTOR_PAYMENT', ?, ?, ?, ?, ?, ?)
    `, [
      measurement.project_id,
      netPayable,
      payment_mode,
      measurement.ra_slip_number || measurement.mb_number,
      measurement.subcontractor_name,
      payment_date,
      `Work Slip settlement for ${measurement.trade_work_type} (${measurement.mb_number}). ${reference_note}`
    ]);

    // Also auto-record the retention deduction into retention_deposits table if retention > 0!
    const retentionAmt = Number((Number(measurement.gross_amount) * (Number(measurement.retention_pct) / 100)).toFixed(2));
    if (retentionAmt > 0) {
      await db.query(`
        INSERT INTO retention_deposits (
          deposit_code, project_id, deposit_type, party_name, contract_ref,
          amount_held, released_amount, retention_percentage, deduction_date,
          dlp_period_months, maturity_date, status, remarks
        ) VALUES (?, ?, 'SUBCONTRACTOR_RETENTION', ?, ?, ?, 0.00, ?, ?, 12, DATE_ADD(?, INTERVAL 12 MONTH), 'HELD_IN_ESCROW', ?)
      `, [
        `RET-SUB-${measurement.mb_number}`,
        measurement.project_id,
        measurement.subcontractor_name,
        measurement.ra_slip_number || measurement.mb_number,
        retentionAmt,
        measurement.retention_pct,
        payment_date,
        payment_date,
        `5% Retention held from Subcontractor Work Slip ${measurement.mb_number}`
      ]);
    }

    res.json({
      message: 'Subcontractor work slip settled, expense logged, and retention held in escrow',
      id,
      settled_amount: netPayable,
      billing_status: 'SETTLED'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteSubcontractorMeasurement = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM subcontractor_measurements WHERE id = ?', [id]);
    res.json({ message: 'Subcontractor measurement sheet deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ==========================================
// GROUP B POINT 7: PETTY CASH IMPREST REGISTER & SITE VOUCHERS
// ==========================================

exports.getCashBookEntries = async (req, res) => {
  try {
    const { projectId, type, category } = req.query;
    let query = `
      SELECT cb.*, p.project_name
      FROM cash_book cb
      LEFT JOIN projects p ON cb.project_id = p.id
      WHERE 1=1
    `;
    const params = [];
    const companyId = req.headers['x-company-id'] || req.query.company_id || null;
    if (companyId) {
      query += ` AND p.company_id = ?`;
      params.push(Number(companyId));
    }
    if (projectId && projectId !== 'all') {
      query += ' AND cb.project_id = ?';
      params.push(projectId);
    }
    if (type && type !== 'ALL') {
      query += ' AND cb.type = ?';
      params.push(type);
    }
    if (category && category !== 'ALL') {
      query += ' AND cb.category = ?';
      params.push(category);
    }

    query += ' ORDER BY cb.entry_date DESC, cb.id DESC';
    const [entries] = await db.query(query, params);

    // Calculate Imprest and Cash Book KPI aggregates
    let totalInflow = 0;
    let totalOutflow = 0;
    let todaySpend = 0;
    const todayStr = new Date().toISOString().split('T')[0];

    entries.forEach(e => {
      const amt = Number(e.amount) || 0;
      if (e.type === 'INFLOW') {
        totalInflow += amt;
      } else {
        totalOutflow += amt;
        const entryDateStr = e.entry_date instanceof Date ? e.entry_date.toISOString().split('T')[0] : String(e.entry_date).split('T')[0];
        if (entryDateStr === todayStr) {
          todaySpend += amt;
        }
      }
    });

    const netBalance = totalInflow - totalOutflow;

    res.json({
      entries,
      stats: {
        total_inflow: totalInflow,
        total_outflow: totalOutflow,
        net_balance: netBalance,
        voucher_count: entries.length,
        today_spend: todaySpend
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createCashBookEntry = async (req, res) => {
  try {
    const {
      project_id,
      entry_date,
      type,
      amount,
      category,
      recipient_payer,
      incharge_name,
      voucher_no,
      bill_no,
      payment_mode,
      notes,
      sync_to_expenses
    } = req.body;

    const generatedVoucher = voucher_no || `${type === 'INFLOW' ? 'IMPREST' : 'PETTY'}-${Date.now().toString().slice(-6)}`;
    const parsedAmount = parseFloat(amount) || 0;

    const [result] = await db.query(`
      INSERT INTO cash_book (
        project_id, entry_date, type, amount, category, recipient_payer, incharge_name, voucher_no, bill_no, payment_mode, notes, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'VERIFIED')
    `, [
      project_id || null,
      entry_date || new Date().toISOString().split('T')[0],
      type || 'OUTFLOW',
      parsedAmount,
      category || 'Site General Petty Cash',
      recipient_payer || 'Vendor / Counterparty',
      incharge_name || 'Site Incharge',
      generatedVoucher,
      bill_no || null,
      payment_mode || 'CASH',
      notes || null
    ]);

    // If OUTFLOW and sync_to_expenses is true, post to expenses table
    if (type === 'OUTFLOW' && sync_to_expenses !== false) {
      await db.query(`
        INSERT INTO expenses (project_id, amount, category, description, expense_date)
        VALUES (?, ?, 'MISC', ?, ?)
      `, [
        project_id || 1,
        parsedAmount,
        `Petty Cash [${generatedVoucher}]: ${category} - ${recipient_payer} (${notes || 'Site voucher'})`,
        entry_date || new Date().toISOString().split('T')[0]
      ]);
    }

    res.status(201).json({
      message: 'Petty cash voucher recorded successfully',
      id: result.insertId,
      voucher_no: generatedVoucher
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.verifyCashBookEntry = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query("UPDATE cash_book SET status = 'VERIFIED' WHERE id = ?", [id]);
    res.json({ message: 'Voucher verified successfully', id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteCashBookEntry = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM cash_book WHERE id = ?', [id]);
    res.json({ message: 'Cash book entry deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

