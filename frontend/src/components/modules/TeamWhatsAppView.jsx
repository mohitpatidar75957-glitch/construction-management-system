import React, { useState, useEffect } from 'react';
import { MessageSquare, Phone, Search, RefreshCw } from 'lucide-react';

export default function TeamWhatsAppView() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [quickMsg, setQuickMsg] = useState('Hello, please share today\'s site update.');

  const apiBase =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      ? 'http://localhost:5000/api'
      : 'https://construction-management-system-6gn3.onrender.com/api';

  const loadStaff = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const [staffRes, usersRes] = await Promise.all([
        fetch(`${apiBase}/staff-payroll/staff`, { headers }).then(r => r.ok ? r.json() : []).catch(() => []),
        fetch(`${apiBase}/users`, { headers }).then(r => r.ok ? r.json() : []).catch(() => [])
      ]);
      const staffList = Array.isArray(staffRes) ? staffRes : [];
      const userList = (Array.isArray(usersRes) ? usersRes : [])
        .filter(u => u.phone)
        .map(u => ({
          id: `user-${u.id}`,
          name: u.name,
          role: u.role_title || u.role || 'USER',
          project_name: u.site || u.company_name || 'All Sites',
          phone: u.phone
        }));
      const seen = new Set();
      const merged = [...staffList, ...userList].filter(item => {
        const key = `${(item.name || '').toLowerCase()}_${String(item.phone || '').replace(/\D/g, '')}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      setStaff(merged);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const filtered = staff.filter(s => {
    const q = search.toLowerCase();
    return (
      (s.name || '').toLowerCase().includes(q) ||
      (s.role || '').toLowerCase().includes(q) ||
      (s.project_name || '').toLowerCase().includes(q)
    );
  });

  const formatWaNumber = (phone) => {
    const digits = String(phone || '').replace(/\D/g, '');
    if (digits.length === 10) return `91${digits}`;
    return digits;
  };

  return (
    <div className="module-view-container animate-fade-in">
      <div className="module-header-row">
        <div>
          <h2 className="module-title">Team <span className="amp">&</span> Manager WhatsApp Connect</h2>
          <p className="module-subtitle">Direct 1-click WhatsApp & Call directory for Project Managers, Site Managers & Staff</p>
        </div>
        <button type="button" onClick={loadStaff} className="glass-pill" style={{ padding: '9px 16px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <RefreshCw size={14} /> Refresh Team
        </button>
      </div>

      <div className="glass-card" style={{ padding: '18px 22px', marginBottom: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', alignItems: 'center' }}>
        <div style={{ position: 'relative' }}>
          <Search size={15} color="#64748B" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search manager, role, or site..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', padding: '10px 14px 10px 36px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
          />
        </div>
        <div>
          <input
            type="text"
            placeholder="Pre-fill WhatsApp message..."
            value={quickMsg}
            onChange={e => setQuickMsg(e.target.value)}
            style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
          />
        </div>
      </div>

      <div className="dubai-card clear-table-card">
        <div className="dubai-table-wrap">
          <table className="dubai-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Assigned Site</th>
                <th>Phone</th>
                <th>Direct Contact</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#64748B' }}>Loading team directory...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#64748B' }}>No team members found.</td></tr>
              ) : (
                filtered.map(s => {
                  const waNum = formatWaNumber(s.phone);
                  const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(quickMsg)}`;
                  return (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 700, color: '#0F172A' }}>{s.name}</td>
                      <td>
                        <span className="trade-pill" style={{ fontSize: '11px', whiteSpace: 'nowrap' }}>
                          {(s.role || 'STAFF').replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td style={{ color: '#475569', fontSize: '12.5px' }}>{s.project_name || 'Headquarters'}</td>
                      <td style={{ fontWeight: 600, color: '#0F172A', whiteSpace: 'nowrap' }}>{(s.phone || '').replace(/^\+91\s*/, '') || '—'}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {waNum ? (
                            <>
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                  padding: '7px 14px', borderRadius: '10px',
                                  background: '#16A34A', color: '#FFFFFF',
                                  fontSize: '12px', fontWeight: 700, textDecoration: 'none',
                                  display: 'inline-flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap'
                                }}
                              >
                                <MessageSquare size={13} /> WhatsApp
                              </a>
                              <a
                                href={`tel:${s.phone}`}
                                style={{
                                  padding: '7px 12px', borderRadius: '10px',
                                  border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#0F172A',
                                  fontSize: '12px', fontWeight: 700, textDecoration: 'none',
                                  display: 'inline-flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap'
                                }}
                              >
                                <Phone size={13} /> Call
                              </a>
                            </>
                          ) : (
                            <span style={{ fontSize: '12px', color: '#94A3B8' }}>No Phone</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
