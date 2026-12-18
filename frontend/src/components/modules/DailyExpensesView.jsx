import React, { useState, useEffect } from 'react';
import { Receipt, Plus, Calendar, Building2, Filter, CheckCircle2, X } from 'lucide-react';
import { api } from '../../api/client';
import FiveItemSelect from '../common/FiveItemSelect';

const CATEGORIES = [
  { id: 'LABOUR', label: 'Labour' },
  { id: 'MATERIAL', label: 'Materials' },
  { id: 'EQUIPMENT', label: 'Equipment' },
  { id: 'TRANSPORT', label: 'Transport / Freight' },
  { id: 'TEA_SNACKS', label: 'Tea & Snacks' },
  { id: 'MISC', label: 'Other Small Site Expenses' }
];

export default function DailyExpensesView() {
  const [projects, setProjects] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState('ALL');
  const [filterProject, setFilterProject] = useState('ALL');
  const [selectedDate, setSelectedDate] = useState(null);
  const [customCategory, setCustomCategory] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({
    project_id: '',
    category: 'TEA_SNACKS',
    amount: '',
    payment_mode: 'CASH',
    vendor_payee: '',
    paid_by: '',
    expense_date: new Date().toISOString().slice(0, 10),
    description: ''
  });

  const apiBase =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      ? 'http://localhost:5000/api'
      : 'https://construction-management-system-6gn3.onrender.com/api';

  const loadData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
      const [projList, staffArr, accRes] = await Promise.all([
        api.getProjects().catch(() => []),
        fetch(`${apiBase}/staff-payroll/staff`, { headers: authHeaders }).then(r => r.ok ? r.json() : []).catch(() => []),
        fetch(`${apiBase}/accounts/overview`, { headers: authHeaders }).then(r => r.ok ? r.json() : null).catch(() => null)
      ]);
      const pArr = Array.isArray(projList) ? projList : [];
      setProjects(pArr);
      setStaffList(Array.isArray(staffArr) ? staffArr : []);
      if (pArr.length > 0 && !form.project_id) {
        setForm(prev => ({ ...prev, project_id: String(pArr[0].id) }));
      }
      const txns = Array.isArray(accRes?.transactions) ? accRes.transactions : [];
      setExpenses(txns.filter(t => t.category !== 'CUSTOMER_PAYMENT'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.project_id || !form.amount) return;
    try {
      setSubmitting(true);
      const finalCategory = form.category === 'CUSTOM'
        ? (customCategory.trim().toUpperCase().replace(/\s+/g, '_') || 'MISC')
        : form.category;
      const token = localStorage.getItem('token');
      const res = await fetch(`${apiBase}/accounts/transactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          project_id: Number(form.project_id),
          category: finalCategory,
          amount: Number(form.amount),
          payment_mode: form.payment_mode,
          vendor_payee: form.vendor_payee || 'Site Petty Expense',
          expense_date: form.expense_date,
          description: `${form.paid_by.trim() ? `[Paid By: ${form.paid_by.trim()}] ` : ''}${form.description || `${finalCategory} daily site expense`}`
        })
      });
      if (!res.ok) throw new Error('Failed to save expense');
      setShowModal(false);
      setCustomCategory('');
      setForm(prev => ({ ...prev, amount: '', vendor_payee: '', paid_by: '', description: '' }));
      setToast('Expense added & project budget updated!');
      setTimeout(() => setToast(''), 3500);
      loadData();
    } catch (err) {
      setToast('Error: ' + err.message);
      setTimeout(() => setToast(''), 3500);
    } finally {
      setSubmitting(false);
    }
  };

  const projectFiltered = filterProject === 'ALL'
    ? expenses
    : expenses.filter(e => String(e.project_id) === String(filterProject));
  const filtered = filterCat === 'ALL' ? projectFiltered : projectFiltered.filter(e => e.category === filterCat);
  const totalAmount = filtered.reduce((s, e) => s + Number(e.amount || 0), 0);
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayAmount = projectFiltered
    .filter(e => String(e.expense_date || '').slice(0, 10) === todayStr)
    .reduce((s, e) => s + Number(e.amount || 0), 0);

  const selectedProject = projects.find(p => String(p.id) === String(form.project_id));
  const selectedCatLabel = CATEGORIES.find(c => c.id === form.category)?.label || form.category;

  if (showModal) {
    return (
      <div className="module-view-container animate-fade-in">
        <div className="module-header-row" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              style={{ padding: '8px 16px', borderRadius: '9999px', border: '1px solid rgba(255,255,255,0.8)', background: 'rgba(255,255,255,0.9)', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer', color: '#0F172A' }}
            >
              ← Back to Expenses
            </button>
            <h2 className="module-title" style={{ margin: 0 }}>Record Daily Site Expense</h2>
          </div>
          <button
            type="button"
            onClick={() => setShowModal(false)}
            style={{ padding: '8px 16px', borderRadius: '9999px', border: '1px solid rgba(255,255,255,0.8)', background: 'rgba(255,255,255,0.9)', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer', color: '#475569' }}
          >
            Cancel & Exit
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', alignItems: 'start' }}>
          {/* Left Card: Form */}
          <div className="dubai-card" style={{ padding: '24px', borderRadius: '20px', background: 'rgba(255,255,255,0.92)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>Construction Site *</label>
              <FiveItemSelect
                value={String(form.project_id)}
                onChange={val => setForm({ ...form, project_id: val })}
                options={projects.map(p => ({ value: String(p.id), label: p.project_name }))}
                placeholder="Select Construction Site..."
                buttonStyle={{ width: '100%', padding: '11px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13.5px', background: '#FFF' }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>Expense Date</label>
                <input type="date" value={form.expense_date} onChange={e => setForm({ ...form, expense_date: e.target.value })} style={{ width: '100%', padding: '11px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13.5px', background: '#FFF' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>Category *</label>
                <FiveItemSelect
                  value={form.category}
                  onChange={val => setForm({ ...form, category: val })}
                  options={[
                    ...CATEGORIES.map(c => ({ value: c.id, label: c.label })),
                    { value: 'CUSTOM', label: '+ Custom Category' }
                  ]}
                  placeholder="Select Category..."
                  buttonStyle={{ width: '100%', padding: '11px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13.5px', background: '#FFF' }}
                />
              </div>
            </div>
            {form.category === 'CUSTOM' && (
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>Custom Category Name *</label>
                <input
                  required
                  value={customCategory}
                  onChange={e => setCustomCategory(e.target.value)}
                  placeholder="Enter custom category (e.g. Water Tanker)"
                  style={{ width: '100%', padding: '11px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13.5px', background: '#FFF' }}
                />
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>Amount (₹) *</label>
                <input type="number" required min="1" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="e.g. 450" style={{ width: '100%', padding: '11px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13.5px', background: '#FFF' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>Payment Mode</label>
                <FiveItemSelect
                  value={form.payment_mode}
                  onChange={val => setForm({ ...form, payment_mode: val })}
                  options={[
                    { value: 'CASH', label: 'Cash' },
                    { value: 'UPI', label: 'UPI' },
                    { value: 'BANK_TRANSFER', label: 'Bank Transfer' }
                  ]}
                  placeholder="Select Payment Mode..."
                  buttonStyle={{ width: '100%', padding: '11px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13.5px', background: '#FFF' }}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>Payee / Vendor Name</label>
                <input value={form.vendor_payee} onChange={e => setForm({ ...form, vendor_payee: e.target.value })} placeholder="e.g. Ramesh Tea Stall, Local Tempo, etc." style={{ width: '100%', padding: '11px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13.5px', background: '#FFF' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>Paid By (Site Manager / Staff)</label>
                {(() => {
                  const projectStaff = staffList.filter(s => String(s.project_id || s.assigned_project_id || '') === String(form.project_id));
                  const list = projectStaff.length > 0 ? projectStaff : staffList;
                  const projMgr = selectedProject?.project_manager;
                  const opts = [
                    ...(projMgr ? [{ value: `${projMgr} (Project Manager)`, label: `${projMgr} (Project Manager)` }] : []),
                    ...list.map(s => ({ value: `${s.name}${s.role ? ` (${s.role})` : ''}`, label: `${s.name}${s.role ? ` (${s.role})` : ''}` })),
                    { value: 'Admin / Office', label: 'Admin / Office' }
                  ];
                  return (
                    <FiveItemSelect
                      value={form.paid_by}
                      onChange={val => setForm({ ...form, paid_by: val })}
                      options={opts}
                      placeholder="Select Site Manager / Staff..."
                      buttonStyle={{ width: '100%', padding: '11px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13.5px', background: '#FFF' }}
                    />
                  );
                })()}
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>Detailed Expense Note</label>
              <textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Details of labour, material, transport, tea & snacks, or small site expense..." style={{ width: '100%', padding: '11px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13.5px', background: '#FFF', resize: 'vertical' }} />
            </div>
          </div>

          {/* Right Card: Live Summary Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="dubai-card" style={{ padding: '24px', borderRadius: '20px', background: 'rgba(255,255,255,0.92)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Live Expense Summary Preview</span>
                <span style={{ padding: '4px 10px', borderRadius: '9999px', background: '#EFF6FF', color: '#2563EB', fontSize: '11.5px', fontWeight: 700 }}>{form.expense_date}</span>
              </div>
              <div style={{ fontSize: '19px', fontWeight: 800, color: '#0F172A' }}>{selectedCatLabel}</div>
              <div style={{ fontSize: '12.5px', color: '#64748B', marginTop: '4px', marginBottom: '16px' }}>{selectedProject?.project_name || 'Select a project'}</div>
              <div style={{ background: '#F8FAFC', borderRadius: '14px', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748B' }}>Amount:</span><strong style={{ color: '#0F172A', fontSize: '15px' }}>₹{Number(form.amount || 0).toLocaleString('en-IN')}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748B' }}>Payment Mode:</span><strong>{form.payment_mode}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748B' }}>Payee:</span><strong>{form.vendor_payee || 'Site Petty Expense'}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748B' }}>Paid By:</span><strong>{form.paid_by || 'Site Manager / Admin'}</strong></div>
              </div>
              <div style={{ marginTop: '14px', fontSize: '12px', color: '#16A34A', fontWeight: 600 }}>✓ Automatically adds to project spent budget</div>
            </div>
            <button type="submit" disabled={submitting || projects.length === 0} style={{ width: '100%', padding: '13px', borderRadius: '9999px', border: 'none', background: '#0F172A', color: '#FFF', fontWeight: 700, fontSize: '14px', cursor: 'pointer', boxShadow: '0 10px 25px rgba(15,23,42,0.2)' }}>
              {submitting ? 'Saving...' : '✓ Save Expense & Update Budget'}
            </button>
            <button type="button" onClick={() => setShowModal(false)} style={{ width: '100%', padding: '12px', borderRadius: '9999px', border: '1px solid rgba(255,255,255,0.8)', background: 'rgba(255,255,255,0.85)', color: '#334155', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>
              Cancel & Return
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="module-view-container animate-fade-in">
      <div className="module-header-row" style={{ marginBottom: '20px' }}>
        <div>
          <h2 className="module-title">Daily Site Expenses & Project Budget</h2>
          <p className="module-subtitle">Record labour, materials, equipment, transport, tea & snacks, and small site expenses (auto-adds to project spent)</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          style={{ padding: '10px 20px', borderRadius: '9999px', border: 'none', background: '#0F172A', color: '#FFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Plus size={16} />
          <span>Add Daily Expense</span>
        </button>
      </div>

      {toast && (
        <div style={{ marginBottom: '16px', padding: '12px 18px', borderRadius: '14px', background: '#DCFCE7', color: '#15803D', fontWeight: 700, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '20px' }}>
        <div className="dubai-card" style={{ padding: '20px', borderRadius: '18px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>Total Recorded Expenses</div>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#0F172A', marginTop: '6px' }}>₹{totalAmount.toLocaleString('en-IN')}</div>
        </div>
        <div className="dubai-card" style={{ padding: '20px', borderRadius: '18px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>Today's Site Expenses</div>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#2563EB', marginTop: '6px' }}>₹{todayAmount.toLocaleString('en-IN')}</div>
        </div>
        <div className="dubai-card" style={{ padding: '20px', borderRadius: '18px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>Total Expense Entries</div>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#0F172A', marginTop: '6px' }}>{filtered.length}</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'nowrap', marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', flex: 1 }}>
          <button
            onClick={() => setFilterCat('ALL')}
            style={{ padding: '7px 14px', borderRadius: '9999px', border: 'none', background: filterCat === 'ALL' ? '#0F172A' : 'rgba(255,255,255,0.85)', color: filterCat === 'ALL' ? '#FFF' : '#334155', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
          >
            All Expenses
          </button>
          {CATEGORIES.map(c => (
            <button
              key={c.id}
              onClick={() => setFilterCat(c.id)}
              style={{ padding: '7px 14px', borderRadius: '9999px', border: 'none', background: filterCat === c.id ? '#0F172A' : 'rgba(255,255,255,0.85)', color: filterCat === c.id ? '#FFF' : '#334155', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div style={{ width: '320px', flexShrink: 0 }}>
          <FiveItemSelect
            value={filterProject}
            onChange={val => { setFilterProject(val); setSelectedDate(null); }}
            options={[
              { value: 'ALL', label: `All Projects (${projects.length})` },
              ...projects.map(p => ({ value: String(p.id), label: p.project_name }))
            ]}
            placeholder={`All Projects (${projects.length})`}
            buttonStyle={{
              padding: '8px 14px',
              borderRadius: '9999px',
              border: '1px solid rgba(255,255,255,0.8)',
              background: 'rgba(255,255,255,0.9)',
              fontSize: '12.5px',
              fontWeight: 700,
              color: '#0F172A'
            }}
          />
        </div>
      </div>

      <div className="dubai-card" style={{ padding: '22px', borderRadius: '20px', background: 'rgba(255,255,255,0.9)' }}>
        {loading ? (
          <div style={{ padding: '30px', textAlign: 'center', color: '#64748B' }}>Loading daily expenses...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '36px', textAlign: 'center', color: '#64748B', fontSize: '13.5px' }}>No daily expenses recorded yet. Click "+ Add Daily Expense" to add one.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left', fontSize: '11.5px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '10px 12px' }}>Date</th>
                  <th style={{ padding: '10px 12px' }}>Project / Site</th>
                  <th style={{ padding: '10px 12px' }}>Category</th>
                  <th style={{ padding: '10px 12px' }}>Payee / Description</th>
                  <th style={{ padding: '10px 12px' }}>Mode</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '12px', color: '#475569' }}>{String(item.expense_date || '').slice(0, 10)}</td>
                    <td style={{ padding: '12px', fontWeight: 700, color: '#0F172A' }}>{item.project_name || 'Site'}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: '9999px', background: '#EFF6FF', color: '#2563EB', fontSize: '11px', fontWeight: 700 }}>{item.category}</span>
                    </td>
                    <td style={{ padding: '12px', color: '#334155' }}>{item.vendor_payee} {item.description ? `• ${item.description}` : ''}</td>
                    <td style={{ padding: '12px', color: '#64748B' }}>{item.payment_mode}</td>
                    <td style={{ padding: '12px', textAlign: 'right', fontWeight: 800, color: '#0F172A' }}>₹{Number(item.amount || 0).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px' }}>
          <div style={{ background: '#FFF', borderRadius: '22px', padding: '26px', maxWidth: '480px', width: '100%', boxShadow: '0 24px 60px rgba(15,23,42,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0F172A' }}>Add Daily Site Expense</h3>
              <button onClick={() => setShowModal(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Project / Site *</label>
                <select required value={form.project_id} onChange={e => setForm({ ...form, project_id: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }}>
                  {projects.length === 0 && <option value="">No projects found — create a project first</option>}
                  {projects.map(p => <option key={p.id} value={p.id}>{p.project_name}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Category *</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }}>
                    {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Amount (₹) *</label>
                  <input type="number" required min="1" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="e.g. 450" style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Date</label>
                  <input type="date" value={form.expense_date} onChange={e => setForm({ ...form, expense_date: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Payment Mode</label>
                  <select value={form.payment_mode} onChange={e => setForm({ ...form, payment_mode: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }}>
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Payee / Note</label>
                <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="e.g. Site tea & snacks, auto freight, etc." style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              </div>
              <button type="submit" disabled={submitting || projects.length === 0} style={{ marginTop: '6px', padding: '12px', borderRadius: '9999px', border: 'none', background: '#0F172A', color: '#FFF', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>
                {submitting ? 'Saving...' : 'Save Expense & Update Budget'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
