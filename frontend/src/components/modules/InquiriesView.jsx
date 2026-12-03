import React, { useState, useEffect } from 'react';
import { Phone, Mail, MessageSquare, Trash2, CheckCircle2, Plus, RefreshCw } from 'lucide-react';

export default function InquiriesView() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', email: '', project_interest: '', message: '' });

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://construction-management-system-6gn3.onrender.com/api/inquiries');
      const data = await res.json();
      setInquiries(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await fetch(`https://construction-management-system-6gn3.onrender.com/api/inquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      setInquiries(prev => prev.map(item => (item.id === id ? { ...item, status } : item)));
      showToast(`Inquiry marked as ${status}`);
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const { id } = deleteTarget;
    setDeleteTarget(null);
    try {
      await fetch(`https://construction-management-system-6gn3.onrender.com/api/inquiries/${id}`, { method: 'DELETE' });
      setInquiries(prev => prev.filter(item => item.id !== id));
      showToast('Inquiry deleted.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('https://construction-management-system-6gn3.onrender.com/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        const created = await res.json();
        setInquiries(prev => [created, ...prev]);
        setShowAdd(false);
        setForm({ name: '', phone: '', email: '', project_interest: '', message: '' });
        showToast('New inquiry saved!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const newCount = inquiries.filter(i => i.status === 'NEW').length;
  const contactedCount = inquiries.filter(i => i.status === 'CONTACTED').length;

  return (
    <div className="module-view-container animate-fade-in">
      {toastMsg && (
        <div style={{
          position: 'fixed', top: '24px', left: '50%', transform: 'translateX(-50%)',
          zIndex: 9999, background: '#0F172A', color: '#FFFFFF',
          padding: '12px 20px', borderRadius: '12px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.18)', fontSize: '13px', fontWeight: 700
        }}>
          {toastMsg}
        </div>
      )}

      <div className="module-header-row">
        <div>
          <h2 className="module-title">Website <span className="amp">&</span> Landing Page Inquiries</h2>
          <p className="module-subtitle">Leads submitted from your website landing page — call, WhatsApp, or email directly</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="button" onClick={loadData} className="glass-pill" style={{ padding: '9px 14px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button type="button" onClick={() => setShowAdd(true)} className="btn-dubai-gold" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={15} /> Add Inquiry
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', width: '100%', marginBottom: '20px' }}>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">Total Inquiries</span></div>
          <div className="fin-val">{inquiries.length}</div>
          <div className="fin-sub">All leads from website</div>
        </div>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">New / Pending</span></div>
          <div className="fin-val text-rose">{newCount}</div>
          <div className="fin-sub">Awaiting first contact</div>
        </div>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">Contacted</span></div>
          <div className="fin-val text-green">{contactedCount}</div>
          <div className="fin-sub">Followed up by team</div>
        </div>
      </div>

      <div className="dubai-card clear-table-card">
        <div className="dubai-table-wrap">
          <table className="dubai-table">
            <thead>
              <tr>
                <th>Lead Name</th>
                <th>Contact</th>
                <th>Project Interest</th>
                <th>Message</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: '#64748B' }}>Loading inquiries...</td></tr>
              ) : inquiries.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>No website inquiries yet. Leads from your landing page will appear here.</td></tr>
              ) : (
                inquiries.map(item => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: '#0F172A' }}>{item.name}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{new Date(item.created_at).toLocaleDateString('en-IN')}</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
                        <a href={`tel:${item.phone}`} style={{ color: '#2563EB', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Phone size={12} /> {item.phone}
                        </a>
                        {item.email && (
                          <a href={`mailto:${item.email}`} style={{ color: '#475569', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Mail size={12} /> {item.email}
                          </a>
                        )}
                      </div>
                    </td>
                    <td>{item.project_interest || 'General Inquiry'}</td>
                    <td style={{ maxWidth: '260px', fontSize: '12px', color: '#475569' }}>{item.message || '—'}</td>
                    <td>
                      <span className={`status-tag ${item.status === 'CONTACTED' ? 'tag-green' : item.status === 'CLOSED' ? 'tag-cyan' : 'tag-amber'}`} style={{ whiteSpace: 'nowrap' }}>
                        <span className="status-dot"></span>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <a
                          href={`https://wa.me/${String(item.phone).replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ padding: '6px 10px', borderRadius: '8px', background: '#DCFCE7', color: '#15803D', fontSize: '11px', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <MessageSquare size={12} /> WhatsApp
                        </a>
                        {item.status === 'NEW' && (
                          <button type="button" onClick={() => handleStatusChange(item.id, 'CONTACTED')} style={{ padding: '6px 10px', borderRadius: '8px', border: 'none', background: '#0F172A', color: '#FFFFFF', fontSize: '11px', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle2 size={12} /> Contacted
                          </button>
                        )}
                        <button type="button" onClick={() => setDeleteTarget(item)} style={{ padding: '6px', borderRadius: '8px', border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', cursor: 'pointer' }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <form onSubmit={handleAdd} className="glass-card" style={{ width: '100%', maxWidth: '460px', padding: '24px', background: '#FFFFFF', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Add Website Inquiry</div>
            <input required placeholder="Full Name *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
            <input required placeholder="Phone Number *" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
            <input type="email" placeholder="Email (Optional)" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
            <input placeholder="Project Interest (e.g. IT Tower)" value={form.project_interest} onChange={e => setForm({ ...form, project_interest: e.target.value })} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
            <textarea rows="3" placeholder="Inquiry Message..." value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', resize: 'none' }} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
              <button type="button" onClick={() => setShowAdd(false)} style={{ padding: '9px 18px', borderRadius: '10px', border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#475569', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
              <button type="submit" style={{ padding: '9px 18px', borderRadius: '10px', border: 'none', background: '#0F172A', color: '#FFFFFF', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>Save Inquiry</button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '380px', padding: '24px', background: '#FFFFFF', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Delete Inquiry?</div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Are you sure you want to delete inquiry from <strong>{deleteTarget.name}</strong>?</div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setDeleteTarget(null)} style={{ padding: '9px 18px', borderRadius: '10px', border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#475569', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
              <button type="button" onClick={confirmDelete} style={{ padding: '9px 18px', borderRadius: '10px', border: 'none', background: '#E11D48', color: '#FFFFFF', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
