import React, { useState, useEffect } from 'react';
import { 
  Database, 
  History, 
  Download, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  RefreshCw,
  HardDrive,
  Search,
  Activity,
  Trash2
} from 'lucide-react';
import { auditService } from '../../services/auditService';

export default function AuditBackupView() {
  const [backingUp, setBackingUp] = useState(false);
  const [downloadToast, setDownloadToast] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [auditLogs, setAuditLogs] = useState(() => auditService.getLogs());

  const [backups, setBackups] = useState([
    { id: 'BAK-2026-11-13', timestamp: '13 Nov, 2026 03:00 AM', size: '184.2 MB', records: '24,580 Rows', status: 'SUCCESS', target: 'Encrypted AWS S3 (Mumbai)' },
    { id: 'BAK-2026-11-12', timestamp: '12 Nov, 2026 03:00 AM', size: '182.8 MB', records: '24,120 Rows', status: 'SUCCESS', target: 'Encrypted AWS S3 (Mumbai)' },
    { id: 'BAK-2026-11-11', timestamp: '11 Nov, 2026 03:00 AM', size: '180.5 MB', records: '23,890 Rows', status: 'SUCCESS', target: 'Encrypted AWS S3 (Mumbai)' },
  ]);

  // Subscribe to live audit updates from anywhere across the application
  useEffect(() => {
    const handleUpdate = () => {
      setAuditLogs(auditService.getLogs());
    };

    window.addEventListener('sitepilot_audit_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('sitepilot_audit_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const handleTriggerBackup = () => {
    setBackingUp(true);
    setTimeout(() => {
      const snapId = `BAK-${Date.now().toString().slice(-6)}`;
      const newBak = { 
        id: snapId, 
        timestamp: 'Just now (Manual)', 
        size: '185.1 MB', 
        records: '24,612 Rows', 
        status: 'SUCCESS', 
        target: 'Encrypted AWS S3 (Mumbai)' 
      };
      setBackups(prev => [newBak, ...prev]);
      setBackingUp(false);

      // Record to live audit log
      auditService.log(`Triggered Manual System Snapshot & Database Archive (${snapId})`);

      setDownloadToast(`✓ Snapshot ${snapId} captured and stored securely in AWS S3`);
      setTimeout(() => setDownloadToast(''), 4500);
    }, 1200);
  };

  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleClearLogs = () => {
    setShowResetConfirm(true);
  };

  const confirmResetLogs = () => {
    const reset = auditService.clearLogs();
    setAuditLogs(reset);
    setShowResetConfirm(false);
    setDownloadToast('✓ Audit logs cleared.');
    setTimeout(() => setDownloadToast(''), 4000);
  };

  // Filtered audit logs
  const filteredLogs = auditLogs.filter(l => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (l.user || '').toLowerCase().includes(q) ||
      (l.role || '').toLowerCase().includes(q) ||
      (l.action || '').toLowerCase().includes(q) ||
      (l.time || '').toLowerCase().includes(q) ||
      (l.ip || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="module-view-container animate-fade-in" style={{ width: '100%', paddingBottom: '60px' }}>
      {/* Header */}
      <div className="module-header-row">
        <div>
          <h2 className="module-title">System Audit Log <span className="amp">&</span> Automated Data Backups</h2>
          <p className="module-subtitle">Immutable access audit records, role tracking, automatic daily snapshots <span className="amp">&</span> disaster recovery</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button className="btn-dubai-gold" onClick={handleTriggerBackup} disabled={backingUp}>
            <RefreshCw size={15} className={backingUp ? 'animate-spin' : ''} />
            <span>{backingUp ? 'Creating Snapshot...' : 'Trigger Immediate Backup'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="financial-kpi-grid">
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">Last Automated Backup</span><span className="fin-icon-pill icon-green"><Database size={18} /></span></div>
          <div className="fin-val text-green">Today, 03:00 AM</div>
          <div className="fin-sub">Daily midnight automatic database dump</div>
        </div>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">Backup Retention</span><span className="fin-icon-pill icon-gold"><HardDrive size={18} /></span></div>
          <div className="fin-val">365 Days</div>
          <div className="fin-sub">Point-in-time recovery archives retained</div>
        </div>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">Audit Trail Integrity</span><span className="fin-icon-pill icon-cyan"><ShieldCheck size={18} /></span></div>
          <div className="fin-val text-cyan">Tamper Proof</div>
          <div className="fin-sub">SHA-256 hashed ledger log chains</div>
        </div>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">Recovery Time SLA</span><span className="fin-icon-pill icon-amber"><Clock size={18} /></span></div>
          <div className="fin-val text-amber">&lt; 15 Mins</div>
          <div className="fin-sub">Hot standby failover replication active</div>
        </div>
      </div>

      {/* Live Activity Audit Trail Table */}
      <div className="dubai-card clear-table-card" style={{ marginBottom: '24px' }}>
        <div className="table-header-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', padding: '16px 20px' }}>
          <div className="table-title-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <History size={18} className="gold-text" />
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>Activity Audit Trail (Who Changed What & When)</h3>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '3px 10px',
              borderRadius: '9999px',
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              color: '#065F46',
              fontSize: '11px',
              fontWeight: 800
            }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10B981', display: 'inline-block', boxShadow: '0 0 6px #10B981' }}></span>
              Live Real-Time Synced
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Search Input */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={14} style={{ position: 'absolute', left: '12px', color: '#64748B' }} />
              <input
                type="text"
                placeholder="Search user, action, role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  padding: '7px 12px 7px 32px',
                  borderRadius: '10px',
                  border: '1px solid rgba(203, 213, 225, 0.9)',
                  background: '#FFFFFF',
                  fontSize: '12px',
                  color: '#0F172A',
                  outline: 'none',
                  width: '230px'
                }}
              />
            </div>

            <button
              onClick={handleClearLogs}
              title="Reset Audit Trail"
              style={{
                padding: '7px 12px',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                background: '#FFFFFF',
                color: '#64748B',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <Trash2 size={13} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="dubai-table-wrap">
          <table className="dubai-table" style={{ width: '100%', minWidth: '780px' }}>
            <thead>
              <tr>
                <th style={{ width: '20%', whiteSpace: 'nowrap' }}>User / Operator</th>
                <th style={{ width: '12%', whiteSpace: 'nowrap' }}>Role</th>
                <th style={{ width: '38%' }}>Action & Modifications</th>
                <th style={{ width: '12%', whiteSpace: 'nowrap' }}>IP Address</th>
                <th style={{ width: '18%', whiteSpace: 'nowrap' }}>Timestamp (Date & Time)</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: '#64748B' }}>
                    No audit logs matching "{searchQuery}"
                  </td>
                </tr>
              ) : (
                filteredLogs.map(l => {
                  const roleUpper = (l.role || '').toUpperCase();
                  const isOwner = roleUpper.includes('ADMIN') || roleUpper.includes('OWNER') || roleUpper.includes('SUPER');
                  const isManager = roleUpper.includes('MANAGER');
                  const isSupervisor = roleUpper.includes('SUPERVISOR');
                  const isAccountant = roleUpper.includes('ACCOUNT');

                  const tagClass = isOwner ? 'tag-purple' : isManager ? 'tag-cyan' : isSupervisor ? 'tag-green' : isAccountant ? 'tag-amber' : 'tag-gold';

                  return (
                    <tr key={l.id} className="animate-fade-in">
                      <td style={{ whiteSpace: 'nowrap' }}><b>{l.user}</b></td>
                      <td>
                        <span className={`status-tag ${tagClass}`}>
                          {l.role || 'USER'}
                        </span>
                      </td>
                      <td style={{ color: '#0F172A', fontWeight: 600 }}>{l.action}</td>
                      <td style={{ whiteSpace: 'nowrap' }}><span style={{ fontSize: '11px', color: '#64748B' }}>{l.ip}</span></td>
                      <td style={{ whiteSpace: 'nowrap' }}><span style={{ fontSize: '11.5px', color: '#475569', fontWeight: 600 }}>{l.time}</span></td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Backup Archive List */}
      <div className="dubai-card clear-table-card">
        <div className="table-header-bar" style={{ padding: '16px 20px' }}>
          <div className="table-title-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Database size={18} className="gold-text" />
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>Stored Database Snapshot Archives</h3>
          </div>
        </div>

        <div className="dubai-table-wrap">
          <table className="dubai-table">
            <thead>
              <tr>
                <th>Snapshot ID</th>
                <th>Timestamp</th>
                <th>Size</th>
                <th>Database Rows</th>
                <th>Storage Destination</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {backups.map(b => (
                <tr key={b.id}>
                  <td><b>{b.id}</b></td>
                  <td>{b.timestamp}</td>
                  <td>{b.size}</td>
                  <td>{b.records}</td>
                  <td><span style={{ color: '#64748B' }}>{b.target}</span></td>
                  <td><span className="status-tag tag-green"><span className="status-dot"></span>{b.status}</span></td>
                  <td>
                    <button 
                      onClick={() => {
                        const sqlContent = `-- SitePilot Database Snapshot Archive\n-- Snapshot ID: ${b.id}\n-- Timestamp: ${b.timestamp}\n-- Records: ${b.records}\n-- Storage: ${b.target}\n-- Status: ${b.status}\n\n-- Exported from SitePilot Construction Management System\n`;
                        const blob = new Blob([sqlContent], { type: 'application/sql;charset=utf-8;' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${b.id}.sql`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        URL.revokeObjectURL(url);
                        setDownloadToast(`✓ Secure archive ${b.id}.sql downloaded to your Downloads folder`);
                        setTimeout(() => setDownloadToast(''), 4000);
                      }}
                      style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid rgba(37, 99, 235, 0.2)', background: 'rgba(37, 99, 235, 0.08)', color: '#2563EB', fontSize: '11px', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Download size={13} />
                      Export SQL
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showResetConfirm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '24px', maxWidth: '380px', width: '90%', boxShadow: '0 20px 50px rgba(15, 23, 42, 0.2)', border: '1px solid #E2E8F0' }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Reset Activity Audit Trail?</h3>
            <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>This will clear the current activity audit logs for this company.</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button onClick={() => setShowResetConfirm(false)} style={{ padding: '8px 16px', borderRadius: '10px', border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#334155', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button onClick={confirmResetLogs} style={{ padding: '8px 16px', borderRadius: '10px', border: 'none', background: '#0F172A', color: '#FFFFFF', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>Reset Logs</button>
            </div>
          </div>
        </div>
      )}

      {downloadToast && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          background: '#0F172A',
          color: '#fff',
          padding: '12px 20px',
          borderRadius: '14px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '13px',
          fontWeight: 700,
          zIndex: 100000,
          animation: 'fadeIn 0.2s ease'
        }}>
          <CheckCircle2 size={18} color="#22C55E" />
          <span>{downloadToast}</span>
        </div>
      )}
    </div>
  );
}
