import React, { useState, useEffect } from 'react';
import { 
  Coins, 
  IndianRupee, 
  Plus, 
  ArrowUpRight, 
  ArrowDownRight, 
  Wallet, 
  Building2, 
  FileText,
  ShieldCheck,
  Filter,
  ArrowLeft,
  CheckCircle2,
  Receipt,
  User,
  Calendar,
  Sparkles,
  AlertCircle,
  Tag,
  Hash,
  X,
  Trash2,
  Eye,
  Printer,
  Search,
  CreditCard
} from 'lucide-react';
import api from '../../services/api';
import FiveItemSelect from '../common/FiveItemSelect';
import { auditService } from '../../services/auditService';

export default function CashBookView() {
  const [entries, setEntries] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSiteId, setSelectedSiteId] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState(null);

  // Toast feedback
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const showFeedback = (msg, type = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setTimeout(() => setToastMsg(''), 3500);
  };

  // Form state
  const [form, setForm] = useState({
    type: 'OUTFLOW',
    project_id: '',
    category: 'Hardware & Consumables',
    amount: '',
    payment_mode: 'CASH',
    recipient_payer: '',
    payee_phone: '',
    authorized_by: 'Er. Rajesh Verma (Project Manager)',
    voucher_no: '',
    bill_number: '',
    entry_date: new Date().toISOString().split('T')[0],
    notes: '',
    hasGst: false,
    vendorGstin: '',
    taxInvoiceNumber: ''
  });

  // Load live Cash Book entries and Projects from MySQL
  const loadData = async () => {
    setLoading(true);
    try {
      const [cbRes, projRes] = await Promise.all([
        api.get('/modules/cashbook').catch(() => []),
        api.get('/projects').catch(() => [])
      ]);

      const cbData = Array.isArray(cbRes) ? cbRes : (cbRes?.data || []);
      const rawProj = Array.isArray(projRes) ? projRes : (projRes?.data || []);
      const fallbackProjects = [
        { id: 1, project_name: 'Palm Residency (Phase 1)', site_location: 'Indore' },
        { id: 2, project_name: 'Metro Line 4 - Viaduct Pkg 2', site_location: 'Mumbai' },
        { id: 3, project_name: 'Highway Expansion NH-48', site_location: 'Pune - Kolhapur' },
        { id: 4, project_name: 'Smart City Commercial Complex', site_location: 'Bhopal' }
      ];
      const projData = rawProj.length > 0 ? rawProj : fallbackProjects;

      setEntries(cbData);
      setProjects(projData);

      if (projData.length > 0 && !form.project_id) {
        setForm(prev => ({ ...prev, project_id: projData[0].id }));
      }
    } catch (err) {
      console.error('Failed to load cashbook data:', err);
      showFeedback('Error loading cash book from database', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute Running Closing Balances in chronological order
  // Sort oldest to newest, compute cumulative balance, then reverse back to newest first
  const sortedChronological = [...entries].sort((a, b) => {
    const dA = new Date(a.entry_date || a.created_at || 0).getTime();
    const dB = new Date(b.entry_date || b.created_at || 0).getTime();
    return dA - dB || (a.id - b.id);
  });

  let running = 0;
  const entriesWithBalanceMap = new Map();
  sortedChronological.forEach(e => {
    const amt = parseFloat(e.amount) || 0;
    if (e.type === 'INFLOW') {
      running += amt;
    } else {
      running -= amt;
    }
    entriesWithBalanceMap.set(e.id, running);
  });

  const enrichedEntries = entries.map(e => ({
    ...e,
    closing_balance: entriesWithBalanceMap.get(e.id) ?? 0
  }));

  // Calculations for KPI Cards
  const totalInflow = entries.filter(e => e.type === 'INFLOW').reduce((s, e) => s + (parseFloat(e.amount) || 0), 0);
  const totalOutflow = entries.filter(e => e.type === 'OUTFLOW').reduce((s, e) => s + (parseFloat(e.amount) || 0), 0);
  const currentSafeBalance = totalInflow - totalOutflow;

  const todayStr = new Date().toISOString().split('T')[0];
  const todayOutflow = entries
    .filter(e => e.type === 'OUTFLOW' && e.entry_date === todayStr)
    .reduce((s, e) => s + (parseFloat(e.amount) || 0), 0);

  // Filter entries
  const filteredEntries = enrichedEntries.filter(e => {
    const matchesSite = selectedSiteId === 'ALL' || String(e.project_id) === String(selectedSiteId);
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q ||
      (e.voucher_no && e.voucher_no.toLowerCase().includes(q)) ||
      (e.recipient_payer && e.recipient_payer.toLowerCase().includes(q)) ||
      (e.category && e.category.toLowerCase().includes(q)) ||
      (e.notes && e.notes.toLowerCase().includes(q)) ||
      (e.project_name && e.project_name.toLowerCase().includes(q));
    return matchesSite && matchesSearch;
  });

  // Handle Create Cash Voucher
  const handleCreate = async (e) => {
    e.preventDefault();
    const amt = parseFloat(form.amount) || 0;
    if (amt <= 0) {
      showFeedback('Please enter a valid amount', 'error');
      return;
    }

    try {
      const generatedVoucher = form.voucher_no.trim() || `VOUCH-${form.type === 'INFLOW' ? 'IN' : 'EXP'}-${String(Math.floor(1000 + Math.random() * 9000))}`;
      
      const payload = {
        project_id: Number(form.project_id) || (projects[0]?.id || 1),
        entry_date: form.entry_date || todayStr,
        type: form.type,
        amount: amt,
        category: form.category,
        recipient_payer: form.recipient_payer || (form.type === 'INFLOW' ? 'Head Office Transfer' : 'Site Supervisor'),
        voucher_no: generatedVoucher,
        payment_mode: form.payment_mode || 'CASH',
        notes: form.payee_phone ? `Phone: ${form.payee_phone}` : form.notes
      };

      const res = await fetch('https://construction-management-system-6gn3.onrender.com/api/modules/cashbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok || res.status === 201 || res.status === 200) {
        auditService.log(
          `Recorded Site Cash Voucher #${generatedVoucher} (${payload.type === 'INFLOW' ? 'Cash Inflow' : 'Expense Outflow'} ₹${amt.toLocaleString('en-IN')} - ${payload.recipient_payer})`
        );
        showFeedback(`Cash Voucher ${generatedVoucher} for ₹${amt.toLocaleString('en-IN')} recorded successfully!`);
        setShowAdd(false);
        setForm({
          type: 'OUTFLOW',
          project_id: projects[0]?.id || '',
          category: 'Hardware & Consumables',
          amount: '',
          payment_mode: 'CASH',
          recipient_payer: '',
          payee_phone: '',
          authorized_by: 'Er. Rajesh Verma (Project Manager)',
          voucher_no: '',
          bill_number: '',
          entry_date: todayStr,
          notes: '',
          hasGst: false,
          vendorGstin: '',
          taxInvoiceNumber: ''
        });
        loadData();
      }
    } catch (err) {
      console.error('Failed to create cashbook entry:', err);
      showFeedback('Failed to record cash voucher in database', 'error');
    }
  };

  const [deleteVoucherTarget, setDeleteVoucherTarget] = useState(null);

  // Handle Delete Cash Voucher
  const handleDelete = (id, voucherNo) => {
    setDeleteVoucherTarget({ id, voucherNo: voucherNo || id });
  };

  const confirmDelete = async () => {
    if (!deleteVoucherTarget) return;
    const { id, voucherNo } = deleteVoucherTarget;
    setDeleteVoucherTarget(null);
    try {
      await api.delete(`/modules/cashbook/${id}`);
      auditService.log(`Deleted Site Cash Voucher #${voucherNo}`);
      showFeedback(`Voucher ${voucherNo} deleted successfully.`);
      loadData();
    } catch (err) {
      console.error('Failed to delete cashbook entry:', err);
      showFeedback('Failed to delete voucher from database', 'error');
    }
  };

  // Full-Screen Add Cash Voucher Form
  if (showAdd) {
    const enteredAmount = parseFloat(form.amount) || 0;
    const projectedBalance = form.type === 'INFLOW' 
      ? currentSafeBalance + enteredAmount 
      : currentSafeBalance - enteredAmount;

    const selectedProj = projects.find(p => String(p.id) === String(form.project_id));

    return (
      <div className="module-view-container animate-fade-in" style={{ paddingBottom: '60px', width: '100%' }}>
        {/* Toast Feedback */}
        {toastMsg && (
          <div style={{
            position: 'fixed',
            top: '24px',
            right: '24px',
            zIndex: 9999,
            background: toastType === 'error' ? '#EF4444' : '#10B981',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: '12px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: 700,
            fontSize: '13px'
          }}>
            {toastType === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Top Navigation Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '24px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
          flexWrap: 'nowrap'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: '1 1 auto', minWidth: 0 }}>
            <button 
              type="button"
              onClick={() => setShowAdd(false)}
              className="glass-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                borderRadius: '12px',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#0F172A',
                cursor: 'pointer',
                background: '#FFFFFF',
                border: '1px solid #CBD5E1',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
                flexShrink: 0
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Cash Book</span>
            </button>

            <div>
              <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Record Site Petty Cash Voucher
              </h1>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>
                Issue physical cash slip, reconcile imprest float balance <span className="amp">&</span> track spot site expenditures
              </span>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setShowAdd(false)}
            className="glass-pill"
            style={{
              padding: '8px 18px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#64748B',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '9999px',
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            Cancel <span className="amp">&</span> Exit
          </button>
        </div>

        {/* 2-Column Side-by-Side Layout (Left & Right Always Side-by-Side, Never Stacking) */}
        <form onSubmit={handleCreate} style={{ 
          display: 'grid', 
          gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 0.85fr)', 
          gap: '24px', 
          alignItems: 'stretch',
          width: '100%'
        }}>
          
          {/* Left Column: Form Controls */}
          <div className="dubai-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '18px', background: '#FFFFFF', borderRadius: '20px', border: '1px solid rgba(226, 232, 240, 0.9)', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)', height: '100%' }}>
            
            {/* Step 1: Transaction Type */}
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '8px' }}>
                TRANSACTION TYPE *
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, type: 'OUTFLOW' })}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '12px',
                    border: form.type === 'OUTFLOW' ? '2px solid #EF4444' : '1px solid #CBD5E1',
                    background: form.type === 'OUTFLOW' ? '#FEF2F2' : '#FFFFFF',
                    color: form.type === 'OUTFLOW' ? '#B91C1C' : '#64748B',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <ArrowDownRight size={16} />
                  <span>Cash Outflow (Expense)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, type: 'INFLOW' })}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '12px',
                    border: form.type === 'INFLOW' ? '2px solid #10B981' : '1px solid #CBD5E1',
                    background: form.type === 'INFLOW' ? '#ECFDF5' : '#FFFFFF',
                    color: form.type === 'INFLOW' ? '#047857' : '#64748B',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <ArrowUpRight size={16} />
                  <span>Imprest Cash (Inflow)</span>
                </button>
              </div>
            </div>

            {/* Step 2: Site & Payment Mode */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  CONSTRUCTION PROJECT SITE *
                </label>
                <FiveItemSelect
                  value={form.project_id}
                  onChange={val => setForm({ ...form, project_id: val })}
                  options={[
                    { value: '', label: 'Select Project Site...' },
                    ...projects.map(p => ({
                      value: p.id,
                      label: `${p.project_name} (${p.site_location || 'Active Site'})`
                    }))
                  ]}
                  placeholder="Select Project Site..."
                  buttonStyle={{
                    height: '42px',
                    borderRadius: '10px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    padding: '0 14px'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  PAYMENT MODE *
                </label>
                <FiveItemSelect
                  value={form.payment_mode}
                  onChange={val => setForm({ ...form, payment_mode: val })}
                  options={[
                    { value: 'CASH', label: 'Cash (Physical Safe)' },
                    { value: 'UPI', label: 'UPI / QR Scan' },
                    { value: 'CHEQUE', label: 'Cheque' },
                    { value: 'BANK_TRANSFER', label: 'Bank Transfer / NEFT' }
                  ]}
                  placeholder="Select Payment Mode"
                  buttonStyle={{
                    height: '42px',
                    borderRadius: '10px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: '#1D4ED8',
                    padding: '0 14px'
                  }}
                />
              </div>
            </div>

            {/* Step 3: Category & Amount */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  EXPENSE CATEGORY *
                </label>
                <FiveItemSelect
                  value={form.category}
                  onChange={val => setForm({ ...form, category: val })}
                  options={[
                    { value: 'Hardware & Consumables', label: 'Hardware & Consumables' },
                    { value: 'Labour Welfare & Water', label: 'Labour Welfare & Water Tanker' },
                    { value: 'Plant & Equipment', label: 'Plant & Equipment / JCB Diesel' },
                    { value: 'Safety Gears (PPE)', label: 'Emergency Site PPE & Safety' },
                    { value: 'Labour Spot Advance', label: 'Subcontractor Spot Advance' },
                    { value: 'Freight & Courier', label: 'Courier & Site Cartage' },
                    { value: 'HO Imprest Transfer', label: 'HO Imprest Cash Top-up' },
                    { value: 'Miscellaneous Site Expense', label: 'Miscellaneous Site Expense' }
                  ]}
                  placeholder="Select Category"
                  buttonStyle={{
                    height: '42px',
                    borderRadius: '10px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    padding: '0 14px'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  VOUCHER AMOUNT (₹ INR) *
                </label>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  borderRadius: '10px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    padding: '10px 14px',
                    background: '#F1F5F9',
                    borderRight: '1px solid #CBD5E1',
                    fontSize: '15px',
                    fontWeight: 800,
                    color: form.type === 'INFLOW' ? '#10B981' : '#EF4444'
                  }}>
                    ₹
                  </div>
                  <input 
                    type="number" 
                    required
                    min="1"
                    placeholder="3500"
                    value={form.amount} 
                    onChange={e => setForm({ ...form, amount: e.target.value })}
                    style={{
                      flex: 1,
                      border: 'none',
                      background: 'transparent',
                      padding: '10px 14px',
                      fontSize: '17px',
                      fontWeight: 800,
                      color: '#0F172A',
                      outline: 'none',
                      minWidth: 0
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Quick Presets */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Quick Presets:</span>
              {[500, 1000, 2500, 5000, 10000, 25000].map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setForm({ ...form, amount: String(val) })}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    background: '#F8FAFC',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    color: '#334155',
                    cursor: 'pointer'
                  }}
                >
                  ₹{val.toLocaleString('en-IN')}
                </button>
              ))}
            </div>

            {/* Step 4: Handed To & Phone */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  {form.type === 'INFLOW' ? 'RECEIVED FROM / HO SENDER *' : 'HANDED TO / BENEFICIARY *'}
                </label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Rameshwar Patel"
                  value={form.recipient_payer} 
                  onChange={e => setForm({ ...form, recipient_payer: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1.5px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: '12.5px',
                    color: '#0F172A',
                    fontWeight: 600
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  BENEFICIARY PHONE
                </label>
                <input 
                  type="tel" 
                  placeholder="+91 98260 12345"
                  value={form.payee_phone} 
                  onChange={e => setForm({ ...form, payee_phone: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1.5px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: '12.5px',
                    color: '#0F172A'
                  }}
                />
              </div>
            </div>

            {/* Step 5: Authorized Incharge & Voucher Date */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  AUTHORIZED INCHARGE *
                </label>
                <input 
                  type="text" 
                  required
                  value={form.authorized_by} 
                  onChange={e => setForm({ ...form, authorized_by: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1.5px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: '12.5px',
                    color: '#0F172A',
                    fontWeight: 600
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  VOUCHER DATE *
                </label>
                <input 
                  type="date" 
                  required
                  value={form.entry_date} 
                  onChange={e => setForm({ ...form, entry_date: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1.5px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: '12.5px',
                    color: '#0F172A',
                    fontWeight: 600
                  }}
                />
              </div>
            </div>

            {/* Step 6: Receipt / Cash Memo # */}
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                RECEIPT / CASH MEMO # (OPTIONAL)
              </label>
              <input 
                type="text" 
                placeholder="e.g. BILL-4910 / Cash Slip #12"
                value={form.bill_number} 
                onChange={e => setForm({ ...form, bill_number: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  fontSize: '12.5px',
                  color: '#0F172A'
                }}
              />
            </div>

            {/* Step 7: Expense Description */}
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                EXPENSE DESCRIPTION <span className="amp">&</span> JUSTIFICATION *
              </label>
              <textarea 
                rows="3"
                required
                placeholder="Detail what was purchased or why cash was disbursed (e.g. 5 boxes steel binding wire nails, 2 cutting discs and water tanker for site team)..."
                value={form.notes} 
                onChange={e => setForm({ ...form, notes: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  fontSize: '12.5px',
                  color: '#0F172A',
                  resize: 'vertical'
                }}
              />
            </div>
          </div>

          {/* Right Column: Unified Equal-Height Card matching Left Card */}
          <div className="dubai-card" style={{ 
            padding: '26px 28px', 
            background: '#FFFFFF', 
            borderRadius: '20px', 
            border: '1px solid rgba(226, 232, 240, 0.9)', 
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)', 
            height: '100%', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'space-between',
            gap: '18px' 
          }}>
            {/* Upper preview & widgets container */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Live Cash Voucher Preview
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '11px', fontWeight: 800, color: form.type === 'INFLOW' ? '#059669' : '#DC2626', background: form.type === 'INFLOW' ? '#ECFDF5' : '#FEF2F2', border: form.type === 'INFLOW' ? '1px solid #A7F3D0' : '1px solid #FECACA', borderRadius: '9999px' }}>
                  {form.type === 'INFLOW' ? '✓ Imprest Inflow' : '✓ Cash Outflow'}
                </span>
              </div>

              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  {form.type === 'INFLOW' ? 'Site Safe Imprest Receipt' : 'Spot Expense Cash Voucher'}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                  <Building2 size={13} color="#2563EB" />
                  <span>{selectedProj?.project_name || 'Active Construction Site'}</span>
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                padding: '16px',
                borderRadius: '16px',
                background: '#F8FAFC',
                border: '1px solid rgba(226, 232, 240, 0.85)'
              }}>
                <div>
                  <div style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 800, textTransform: 'uppercase' }}>Category</div>
                  <div style={{ fontSize: '12.5px', color: '#0F172A', fontWeight: 700, marginTop: '2px' }}>{form.category}</div>
                </div>
                <div>
                  <div style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 800, textTransform: 'uppercase' }}>Payment Mode</div>
                  <div style={{ fontSize: '12.5px', color: '#2563EB', fontWeight: 700, marginTop: '2px' }}>{form.payment_mode}</div>
                </div>
                <div>
                  <div style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 800, textTransform: 'uppercase' }}>Beneficiary / Payee</div>
                  <div style={{ fontSize: '12px', color: '#0F172A', fontWeight: 600, marginTop: '2px' }}>{form.recipient_payer || 'N/A'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 800, textTransform: 'uppercase' }}>Phone / Memo</div>
                  <div style={{ fontSize: '12px', color: '#0F172A', fontWeight: 600, marginTop: '2px' }}>{form.payee_phone || form.bill_number || 'Cash Memo'}</div>
                </div>
              </div>

              {/* Disbursed Amount Box */}
              <div style={{ padding: '14px 18px', borderRadius: '14px', background: form.type === 'INFLOW' ? '#ECFDF5' : '#F1F5F9', border: form.type === 'INFLOW' ? '1px solid #A7F3D0' : '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: '#475569', fontWeight: 700 }}>Voucher Liability Amount</span>
                <span style={{ fontSize: '24px', fontWeight: 900, color: form.type === 'INFLOW' ? '#15803D' : '#0F172A', whiteSpace: 'nowrap' }}>
                  {form.type === 'INFLOW' ? '+' : '−'} ₹{enteredAmount.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Safe Float Reconciliation Widget */}
              <div style={{
                padding: '16px 18px',
                background: '#F8FAFC',
                borderRadius: '14px',
                border: '1px solid rgba(226, 232, 240, 0.9)',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#0F172A' }}>
                    Safe Imprest Float Reconciliation
                  </span>
                  <span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 600 }}>
                    Live Balance Impact
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto 1fr auto 1fr',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px',
                  borderRadius: '12px',
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  textAlign: 'center'
                }}>
                  <div>
                    <div style={{ fontSize: '9.5px', color: '#64748B', fontWeight: 700 }}>CURRENT SAFE</div>
                    <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A' }}>₹{currentSafeBalance.toLocaleString('en-IN')}</div>
                  </div>

                  <div style={{ fontSize: '13px', fontWeight: 800, color: form.type === 'INFLOW' ? '#10B981' : '#EF4444' }}>
                    {form.type === 'INFLOW' ? '+' : '−'}
                  </div>

                  <div>
                    <div style={{ fontSize: '9.5px', color: '#64748B', fontWeight: 700 }}>VOUCHER</div>
                    <div style={{ fontSize: '12.5px', fontWeight: 800, color: form.type === 'INFLOW' ? '#10B981' : '#EF4444' }}>
                      ₹{enteredAmount.toLocaleString('en-IN')}
                    </div>
                  </div>

                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#64748B' }}>=</div>

                  <div>
                    <div style={{ fontSize: '9.5px', color: '#64748B', fontWeight: 700 }}>PROJECTED SAFE</div>
                    <div style={{ fontSize: '13.5px', fontWeight: 900, color: projectedBalance < 5000 ? '#EF4444' : '#2563EB' }}>
                      ₹{projectedBalance.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {projectedBalance < 5000 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#DC2626', fontWeight: 600, background: '#FEF2F2', padding: '6px 10px', borderRadius: '8px' }}>
                    <AlertCircle size={13} />
                    <span>Warning: Projected safe balance is below minimum threshold (₹5,000).</span>
                  </div>
                )}
              </div>

              <div style={{
                padding: '12px 14px',
                borderRadius: '12px',
                background: 'rgba(241, 245, 249, 0.85)',
                border: '1px solid rgba(226, 232, 240, 0.8)',
                fontSize: '11.5px',
                color: '#475569',
                lineHeight: 1.5,
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px'
              }}>
                <ShieldCheck size={16} color="#10B981" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>On-site cash voucher automatically reconciles with safe imprest float and posts to site project cost accounting.</span>
              </div>
            </div>

            {/* Action Buttons Inside the Unified Card at the bottom */}
            <div style={{ 
              display: 'flex', 
              gap: '12px', 
              paddingTop: '18px', 
              borderTop: '1px solid rgba(226, 232, 240, 0.8)',
              marginTop: 'auto' 
            }}>
              <button 
                type="button" 
                onClick={() => setShowAdd(false)}
                className="glass-pill"
                style={{
                  padding: '12px 24px',
                  borderRadius: '9999px',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#475569',
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>

              <button 
                type="submit" 
                style={{
                  flex: 1,
                  padding: '13px 26px',
                  borderRadius: '9999px',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  background: '#0F172A',
                  color: '#FFFFFF',
                  border: 'none',
                  boxShadow: '0 4px 14px rgba(15, 23, 42, 0.25)'
                }}
              >
                <CheckCircle2 size={16} />
                <span>Authorize & Disburse Voucher</span>
              </button>
            </div>
          </div>

        </form>
      </div>
    );
  }

  // Standard Cash Book Ledger View
  return (
    <div className="module-view-container animate-fade-in" style={{ width: '100%' }}>
      {/* Toast Feedback */}
      {toastMsg && (
        <div style={{
          position: 'fixed',
          top: '24px',
          right: '24px',
          zIndex: 9999,
          background: toastType === 'error' ? '#EF4444' : '#10B981',
          color: '#FFFFFF',
          padding: '12px 20px',
          borderRadius: '12px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontWeight: 700,
          fontSize: '13px'
        }}>
          {toastType === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Banner Header */}
      <div className="module-header-row" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        marginBottom: '22px', 
        flexWrap: 'nowrap', 
        gap: '16px', 
        width: '100%' 
      }}>
        <div style={{ flex: '1 1 auto', minWidth: 0 }}>
          <h2 className="module-title">Site Cash Book <span className="amp">&</span> Petty Cash Float</h2>
          <p className="module-subtitle">Daily on-site petty cash ledger, spot purchases, hardware, refreshments <span className="amp">&</span> imprest balance</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <button 
            className="btn-dubai-gold" 
            onClick={() => {
              const nextBillNum = `BILL-${String((entries?.length || 0) + 1).padStart(3, '0')}`;
              setForm(prev => ({ ...prev, bill_number: nextBillNum }));
              setShowAdd(true);
            }}
            style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
          >
            <Plus size={16} />
            <span>Record Cash Voucher</span>
          </button>
        </div>
      </div>

      {/* 4 Financial & Imprest Float KPI Cards */}
      <div className="financial-kpi-grid" style={{ marginBottom: '24px' }}>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Current Cash in Hand</span>
            <span className="fin-icon-pill icon-gold"><Wallet size={18} /></span>
          </div>
          <div className="fin-val">₹{currentSafeBalance.toLocaleString('en-IN')}</div>
          <div className="fin-sub">On-site cash safe balance across active projects</div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Today's Cash Spent</span>
            <span className="fin-icon-pill icon-rose"><ArrowDownRight size={18} /></span>
          </div>
          <div className="fin-val text-rose">₹{todayOutflow.toLocaleString('en-IN')}</div>
          <div className="fin-sub">Hardware, water tanker, fuel & spot advances</div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Total Cash Inflow</span>
            <span className="fin-icon-pill icon-green"><ArrowUpRight size={18} /></span>
          </div>
          <div className="fin-val text-green">₹{totalInflow.toLocaleString('en-IN')}</div>
          <div className="fin-sub">Head office imprest replenishment disbursements</div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Total Cash Outflow</span>
            <span className="fin-icon-pill icon-amber"><IndianRupee size={18} /></span>
          </div>
          <div className="fin-val text-amber">₹{totalOutflow.toLocaleString('en-IN')}</div>
          <div className="fin-sub">Verified site vouchers & cash memo receipts</div>
        </div>
      </div>

      {/* Cash Ledger Table */}
      <div className="dubai-card clear-table-card">
        <div className="table-header-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', flexWrap: 'wrap', gap: '12px' }}>
          <div className="table-title-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Coins size={18} className="gold-text" />
            <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0, color: '#0F172A' }}>
              Site Petty Cash Ledger <span className="amp">&</span> Slip Audit
            </h3>
            <span style={{ fontSize: '11px', background: '#F1F5F9', color: '#475569', padding: '2px 8px', borderRadius: '9999px', fontWeight: 700 }}>
              {filteredEntries.length} {filteredEntries.length === 1 ? 'Voucher' : 'Vouchers'}
            </span>
          </div>

          <div className="table-actions-right" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Search Input */}
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#94A3B8' }} />
              <input 
                type="text"
                placeholder="Search voucher, payee, item..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ padding: '6px 12px 6px 30px', fontSize: '12px', borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#0F172A', outline: 'none', width: '210px' }}
              />
            </div>

            {/* Site Filter */}
            <div style={{ width: '210px' }}>
              <FiveItemSelect
                value={selectedSiteId}
                onChange={val => setSelectedSiteId(val)}
                icon={<Filter size={13} color="#64748B" />}
                options={[
                  { value: 'ALL', label: 'All Active Sites' },
                  ...projects.map(p => ({ value: p.id, label: p.project_name }))
                ]}
                placeholder="All Active Sites"
                buttonStyle={{
                  height: '34px',
                  borderRadius: '9999px',
                  border: '1px solid #CBD5E1',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#334155',
                  padding: '0 12px'
                }}
              />
            </div>
          </div>
        </div>

        <div className="dubai-table-wrap">
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748B', fontSize: '13px', fontWeight: 600 }}>
              Loading petty cash vouchers from database...
            </div>
          ) : filteredEntries.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#94A3B8', fontSize: '13px' }}>
              No cash vouchers found for the selected filter.
            </div>
          ) : (
            <table className="dubai-table">
              <thead>
                <tr>
                  <th>Voucher # & Date</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Payment Mode</th>
                  <th>Expense Description</th>
                  <th>Site Project</th>
                  <th>Beneficiary / Payee</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Amount</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Closing Balance</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.map(e => {
                  const isInflow = e.type === 'INFLOW';

                  return (
                    <tr key={e.id}>
                      <td>
                        <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px', whiteSpace: 'nowrap' }}>{e.voucher_no || `CB-${e.id}`}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{e.formatted_date || e.entry_date || '—'}</div>
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '4px 10px',
                          borderRadius: '9999px',
                          fontSize: '11px',
                          fontWeight: 700,
                          background: isInflow ? '#DCFCE7' : '#FEE2E2',
                          color: isInflow ? '#15803D' : '#B91C1C'
                        }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '9999px', background: isInflow ? '#15803D' : '#B91C1C' }} />
                          {e.type}
                        </span>
                      </td>
                      <td>
                        <span style={{ 
                          fontSize: '11px', 
                          fontWeight: 600, 
                          color: '#475569',
                          background: '#F1F5F9',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          border: '1px solid #E2E8F0',
                          whiteSpace: 'nowrap'
                        }}>
                          {e.category || 'General Expense'}
                        </span>
                      </td>
                      <td>
                        <span style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          color: '#1D4ED8',
                          background: '#EFF6FF',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          border: '1px solid #BFDBFE'
                        }}>
                          {e.payment_mode || 'CASH'}
                        </span>
                      </td>
                      <td>
                        <div style={{ color: '#0F172A', fontWeight: 600, fontSize: '12px', maxWidth: '200px' }}>
                          {e.notes && e.notes.includes('Phone:')
                            ? e.notes.replace(/.*?(Phone:\s*\S+).*/, '$1')
                            : (e.notes || 'Site spot expense')}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '12px' }}>
                          {e.project_name || 'Skyline Commercial Hub'}
                        </div>
                        <div style={{ fontSize: '10.5px', color: '#64748B' }}>{e.site_location || ''}</div>
                      </td>
                      <td>
                        <span style={{ color: '#334155', fontWeight: 600, fontSize: '12px' }}>
                          {e.recipient_payer || '—'}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span style={{ 
                          fontWeight: 800, 
                          color: isInflow ? '#15803D' : '#0F172A',
                          fontSize: '13px',
                          whiteSpace: 'nowrap',
                          display: 'inline-flex',
                          alignItems: 'center'
                        }}>
                          {isInflow ? '+ ' : '− '}₹{Number(e.amount).toLocaleString('en-IN')}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <b style={{ color: '#2563EB', fontSize: '13px', whiteSpace: 'nowrap' }}>
                          ₹{Number(e.closing_balance).toLocaleString('en-IN')}
                        </b>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          {/* View Voucher Slip Modal */}
                          <button
                            type="button"
                            onClick={() => setSelectedVoucher(e)}
                            title="View Physical Cash Voucher Slip"
                            style={{
                              padding: '5px 9px',
                              borderRadius: '8px',
                              background: '#F1F5F9',
                              border: '1px solid #CBD5E1',
                              color: '#334155',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center'
                            }}
                          >
                            <Eye size={13} />
                          </button>

                          {/* Delete Voucher */}
                          <button
                            type="button"
                            onClick={() => handleDelete(e.id, e.voucher_no)}
                            title="Delete Voucher"
                            style={{
                              padding: '5px 9px',
                              borderRadius: '8px',
                              background: '#FEE2E2',
                              border: '1px solid #FECACA',
                              color: '#DC2626',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center'
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Physical Cash Voucher Slip Detail Modal */}
      {selectedVoucher && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(10px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setSelectedVoucher(null)}
        >
          <div 
            className="dubai-card animate-fade-in"
            style={{
              background: '#FFFFFF',
              borderRadius: '24px',
              padding: '30px',
              width: '100%',
              maxWidth: '560px',
              boxShadow: '0 25px 60px rgba(0,0,0,0.25)',
              border: '1.5px solid rgba(226, 232, 240, 0.9)'
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1.5px solid #F1F5F9', paddingBottom: '16px', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: selectedVoucher.type === 'INFLOW' ? 'linear-gradient(135deg, #10B981, #059669)' : 'linear-gradient(135deg, #EF4444, #DC2626)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {selectedVoucher.type === 'INFLOW' ? <ArrowUpRight size={22} /> : <ArrowDownRight size={22} />}
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: '#0F172A' }}>
                    Site Cash Voucher Slip
                  </h3>
                  <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
                    {selectedVoucher.voucher_no || `CB-${selectedVoucher.id}`} • Date: {selectedVoucher.formatted_date || selectedVoucher.entry_date || '—'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVoucher(null)}
                style={{ width: '32px', height: '32px', borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#64748B', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Voucher Slip Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', background: '#F8FAFC', padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Project Site</span>
                  <div style={{ fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>{selectedVoucher.project_name || 'Skyline Commercial Hub'}</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>{selectedVoucher.site_location || ''}</div>
                </div>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Payment Mode</span>
                  <div style={{ fontWeight: 800, color: '#1D4ED8', marginTop: '2px' }}>{selectedVoucher.payment_mode || 'CASH'}</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Category: {selectedVoucher.category || 'General'}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div style={{ background: '#F1F5F9', padding: '12px', borderRadius: '10px' }}>
                  <span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 600 }}>BENEFICIARY / PAYEE</span>
                  <div style={{ fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>{selectedVoucher.recipient_payer || '—'}</div>
                </div>
                <div style={{ background: selectedVoucher.type === 'INFLOW' ? '#ECFDF5' : '#FEF2F2', padding: '12px', borderRadius: '10px', border: selectedVoucher.type === 'INFLOW' ? '1px solid #A7F3D0' : '1px solid #FECACA' }}>
                  <span style={{ fontSize: '10.5px', color: selectedVoucher.type === 'INFLOW' ? '#047857' : '#B91C1C', fontWeight: 700 }}>
                    DISBURSED AMOUNT
                  </span>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: selectedVoucher.type === 'INFLOW' ? '#15803D' : '#0F172A', marginTop: '2px' }}>
                    {selectedVoucher.type === 'INFLOW' ? '+ ' : '− '} ₹{Number(selectedVoucher.amount).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Description & Purpose</span>
                <div style={{ background: '#FFFFFF', padding: '12px', borderRadius: '10px', border: '1px solid #CBD5E1', marginTop: '4px', fontWeight: 600, color: '#0F172A', fontSize: '12.5px' }}>
                  {selectedVoucher.notes || 'Spot expense for ongoing site operations'}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Safe Closing Balance:</span>
                  <div style={{ fontWeight: 900, color: '#2563EB', fontSize: '15px' }}>
                    ₹{Number(selectedVoucher.closing_balance).toLocaleString('en-IN')}
                  </div>
                </div>
                <span className="glass-pill" style={{ padding: '4px 12px', fontSize: '11px', fontWeight: 800, color: '#059669', background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: '9999px' }}>
                  Verified & Balanced
                </span>
              </div>
            </div>

            {/* Modal Actions */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', marginTop: '22px' }}>
              <button
                type="button"
                onClick={() => window.print()}
                className="glass-pill"
                style={{ padding: '9px 16px', fontSize: '12px', fontWeight: 700, color: '#334155', background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: '9999px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Printer size={14} />
                <span>Print Voucher</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedVoucher(null)}
                className="btn-dubai-gold"
                style={{ padding: '9px 20px', fontSize: '12px', fontWeight: 800, borderRadius: '9999px', cursor: 'pointer' }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteVoucherTarget && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}>
          <div className="glass-card" style={{
            width: '100%', maxWidth: '400px', padding: '24px',
            background: '#FFFFFF', borderRadius: '20px',
            boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
            display: 'flex', flexDirection: 'column', gap: '14px'
          }}>
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
              Delete Cash Voucher?
            </div>
            <div style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
              Are you sure you want to delete Voucher <strong>{deleteVoucherTarget.voucherNo}</strong>? This will reverse its balance impact.
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
              <button
                type="button"
                onClick={() => setDeleteVoucherTarget(null)}
                style={{
                  padding: '9px 18px', borderRadius: '10px',
                  border: '1px solid #CBD5E1', background: '#F8FAFC',
                  color: '#475569', fontSize: '13px', fontWeight: 700, cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                style={{
                  padding: '9px 18px', borderRadius: '10px',
                  border: 'none', background: '#E11D48',
                  color: '#FFFFFF', fontSize: '13px', fontWeight: 700, cursor: 'pointer'
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
