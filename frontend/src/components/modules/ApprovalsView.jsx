import React, { useState, useEffect } from 'react';
import { 
  CheckSquare, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  IndianRupee, 
  Building2, 
  User, 
  FileText,
  ShieldCheck,
  AlertCircle,
  Plus,
  Search,
  Filter,
  ArrowLeft,
  Trash2,
  Check,
  X,
  AlertTriangle,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import api from '../../services/api';
import FiveItemSelect from '../common/FiveItemSelect';
import { useAuth } from '../../context/AuthContext';
import { auditService } from '../../services/auditService';

const fallbackProjects = [
  { id: 1, project_name: 'Palm Residency (Phase 1)', site_location: 'Indore' },
  { id: 2, project_name: 'Metro Line 4 - Viaduct Pkg 2', site_location: 'Mumbai' },
  { id: 3, project_name: 'Highway Expansion NH-48', site_location: 'Pune - Kolhapur' },
  { id: 4, project_name: 'Smart City Commercial Complex', site_location: 'Bhopal' }
];

export default function ApprovalsView() {
  const { user } = useAuth();
  const canApprove = user?.role === 'SUPER_ADMIN' || user?.role === 'PROJECT_MANAGER';
  const canPay = user?.role === 'SUPER_ADMIN' || user?.role === 'ACCOUNTANT';
  const [requests, setRequests] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('PENDING'); // 'PENDING' | 'APPROVED' | 'ALL' | 'REJECTED'
  const [selectedSiteId, setSelectedSiteId] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [feedback, setFeedback] = useState({ show: false, message: '', type: 'success' });

  // Form State
  const [form, setForm] = useState({
    project_id: '',
    request_type: 'Contractor RA Bill',
    title: '',
    submitted_by: 'Er. Rajesh Verma (Project Manager)',
    amount: '',
    vendor_payee: '',
    purpose: '',
    priority: 'HIGH'
  });

  const showFeedback = (msg, type = 'success') => {
    setFeedback({ show: true, message: msg, type });
    setTimeout(() => setFeedback({ show: false, message: '', type: 'success' }), 3500);
  };

  // Load live approvals and projects from MySQL
  const loadData = async () => {
    setLoading(true);
    try {
      const [apprRes, projRes] = await Promise.all([
        api.get('/modules/approvals').catch(() => []),
        api.get('/projects').catch(() => [])
      ]);

      const apprData = Array.isArray(apprRes) ? apprRes : (apprRes?.data || []);
      const rawProj = Array.isArray(projRes) ? projRes : (projRes?.data || []);
      const projData = rawProj.length > 0 ? rawProj : fallbackProjects;

      setRequests(apprData);
      setProjects(projData);

      if (projData.length > 0 && !form.project_id) {
        setForm(prev => ({ ...prev, project_id: projData[0].id }));
      }
    } catch (err) {
      console.error('Failed to load approvals:', err);
      showFeedback('Error loading approvals from database', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // 1-Click Approve / Reject Handler
  const handleAction = async (id, newStatus) => {
    try {
      const fetchRes = await fetch(`https://construction-management-system-6gn3.onrender.com/api/modules/approvals/${id}/action`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: newStatus,
          action_by: `${user?.name || 'Mohit Patidar'} (${user?.role || 'SUPER_ADMIN'})`,
          user_role: user?.role || 'SUPER_ADMIN'
        })
      });
      if (!fetchRes.ok) throw new Error('Failed to update approval in database');
      const updated = await fetchRes.json();

      setRequests(prev => prev.map(r => r.id === id ? {
        ...r,
        status: newStatus,
        action_by: 'Mohit Patidar (Executive Owner)',
        action_at: updated.action_at || 'Just now',
        approvedAt: `${new Date().toLocaleDateString('en-IN')} by Mohit Patidar (Owner)`
      } : r));

      const targetReq = requests.find(r => r.id === id);
      auditService.log(
        `${newStatus === 'APPROVED' ? 'Authorized & Approved' : 'Rejected'} Requisition #${id} (${targetReq?.title || 'Expense Request'} - ₹${Number(targetReq?.amount || 0).toLocaleString('en-IN')})`
      );

      showFeedback(
        newStatus === 'APPROVED' 
          ? `Requisition ${id} authorized and released for disbursement!` 
          : `Requisition ${id} rejected.`
      );
    } catch (err) {
      console.error('Failed to update approval action:', err);
      showFeedback('Failed to update approval in database', 'error');
    }
  };

  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Delete Approval Requisition
  const handleDelete = (id) => {
    setDeleteTargetId(id);
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    const id = deleteTargetId;
    setDeleteTargetId(null);
    try {
      await api.delete(`/modules/approvals/${id}`);
      setRequests(prev => prev.filter(r => r.id !== id));
      auditService.log(`Removed & Deleted Approval Requisition #${id}`);
      showFeedback(`Requisition ${id} removed.`);
    } catch (err) {
      console.error('Failed to delete approval:', err);
      showFeedback('Failed to remove requisition', 'error');
    }
  };

  // Create New Requisition
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.amount || parseFloat(form.amount) <= 0) {
      showFeedback('Please enter a valid requested amount.', 'error');
      return;
    }

    try {
      const selectedProj = projects.find(p => String(p.id) === String(form.project_id));
      const payload = {
        project_id: form.project_id || (projects[0]?.id || 1),
        request_type: form.request_type,
        title: form.title || `${form.request_type} - ${form.vendor_payee || 'Site Team'}`,
        submitted_by: form.submitted_by,
        amount: parseFloat(form.amount),
        vendor_payee: form.vendor_payee || 'Direct Vendor',
        purpose: form.purpose || 'Site operations and execution clearance',
        priority: form.priority
      };

      const res = await api.post('/modules/approvals', payload);
      const created = res?.data || res;

      setRequests(prev => [created, ...prev]);
      auditService.log(
        `Submitted New Requisition #${created.id || 'NEW'} for ${payload.title} (₹${Number(payload.amount).toLocaleString('en-IN')})`
      );
      showFeedback(`Requisition ${created.id || 'created'} submitted for Executive Approval!`, 'success');
      setShowAddModal(false);

      // Reset form
      setForm({
        project_id: projects[0]?.id || '',
        request_type: 'Contractor RA Bill',
        title: '',
        submitted_by: 'Er. Rajesh Verma (Project Manager)',
        amount: '',
        vendor_payee: '',
        purpose: '',
        priority: 'HIGH'
      });
    } catch (err) {
      console.error('Failed to submit approval:', err);
      showFeedback('Failed to create requisition in database', 'error');
    }
  };

  // Filtering
  const filteredList = requests.filter(r => {
    const matchesSite = selectedSiteId === 'ALL' || String(r.project_id) === String(selectedSiteId);
    const matchesTab = activeTab === 'ALL' || r.status === activeTab;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q ||
      (r.id && r.id.toLowerCase().includes(q)) ||
      (r.title && r.title.toLowerCase().includes(q)) ||
      (r.vendor && r.vendor.toLowerCase().includes(q)) ||
      (r.site && r.site.toLowerCase().includes(q)) ||
      (r.type && r.type.toLowerCase().includes(q));

    return matchesSite && matchesTab && matchesSearch;
  });

  const pendingList = requests.filter(r => r.status === 'PENDING');
  const approvedList = requests.filter(r => r.status === 'APPROVED');
  const rejectedList = requests.filter(r => r.status === 'REJECTED');
  const totalPendingAmt = pendingList.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
  const totalApprovedAmt = approvedList.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);

  const selectedProjForm = projects.find(p => String(p.id) === String(form.project_id)) || projects[0];

  // Dedicated Full-Screen Requisition Submission View (2-Column Equal Height Format)
  if (showAddModal) {
    return (
      <div className="module-view-container animate-fade-in" style={{ paddingBottom: '60px' }}>
        {/* Top Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '24px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button 
              type="button"
              onClick={() => setShowAddModal(false)}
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
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Approvals Queue</span>
            </button>

            <div>
              <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Raise Expense Requisition <span className="amp">&</span> Bill Sign-Off
              </h1>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>
                Submit contractor RA bills, emergency fuel vouchers or subcontractor spot advances for Executive Owner authorization
              </span>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setShowAddModal(false)}
            className="glass-pill"
            style={{
              padding: '8px 18px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#64748B',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '9999px',
              cursor: 'pointer'
            }}
          >
            Cancel & Exit
          </button>
        </div>

        {/* 2-Column Side-by-Side Equal Height Layout */}
        <form onSubmit={handleCreate} style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 0.85fr)',
          gap: '24px',
          alignItems: 'stretch',
          width: '100%'
        }}>
          {/* Left Column: Requisition Form Controls */}
          <div className="dubai-card" style={{
            padding: '26px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            background: '#FFFFFF',
            borderRadius: '20px',
            border: '1px solid rgba(226, 232, 240, 0.9)',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
            height: '100%'
          }}>
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                REQUISITION TITLE / SUBJECT *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Contractor RA Bill #05 - 5th Floor Slab Concreting"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: '12px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#0F172A',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  CONSTRUCTION PROJECT SITE *
                </label>
                <FiveItemSelect
                  value={form.project_id}
                  onChange={(val) => setForm({ ...form, project_id: val })}
                  options={projects.map(p => ({
                    value: p.id,
                    label: `${p.project_name} (${p.site_location || 'Site'})`
                  }))}
                  placeholder="Select Project Site"
                  buttonStyle={{
                    height: '42px',
                    borderRadius: '12px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    padding: '0 14px'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  REQUISITION TYPE *
                </label>
                <FiveItemSelect
                  value={form.request_type}
                  onChange={(val) => setForm({ ...form, request_type: val })}
                  options={[
                    { value: 'Contractor RA Bill', label: 'Contractor Running Bill (RA)' },
                    { value: 'Emergency Site Fuel', label: 'Emergency Diesel / Fuel (JCB & Pump)' },
                    { value: 'Material Procurement', label: 'Bulk Material Procurement (PO)' },
                    { value: 'Subcontractor Advance', label: 'Subcontractor Spot Advance' },
                    { value: 'Machinery Repair', label: 'Plant & Machinery Urgent Repair' },
                    { value: 'Site Safety PPE', label: 'Emergency PPE & Safety Gear' }
                  ]}
                  placeholder="Select Type"
                  buttonStyle={{
                    height: '42px',
                    borderRadius: '12px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    padding: '0 14px'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  AMOUNT REQUESTED (₹ INR) *
                </label>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  borderRadius: '12px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    padding: '11px 14px',
                    background: '#F1F5F9',
                    borderRight: '1px solid #CBD5E1',
                    fontSize: '15px',
                    fontWeight: 800,
                    color: '#0F172A'
                  }}>
                    ₹
                  </div>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="850000"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    style={{
                      flex: 1,
                      border: 'none',
                      background: 'transparent',
                      padding: '11px 14px',
                      fontSize: '16px',
                      fontWeight: 800,
                      color: '#0F172A',
                      outline: 'none',
                      minWidth: 0
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  URGENCY / PRIORITY *
                </label>
                <FiveItemSelect
                  value={form.priority}
                  onChange={(val) => setForm({ ...form, priority: val })}
                  options={[
                    { value: 'LOW', label: 'Low Priority (Standard Cycle)' },
                    { value: 'MEDIUM', label: 'Medium Priority (Within 48h)' },
                    { value: 'HIGH', label: 'High Priority (Immediate Next Day)' },
                    { value: 'CRITICAL', label: 'Critical (Immediate Work Stop Risk)' }
                  ]}
                  placeholder="Select Priority"
                  buttonStyle={{
                    height: '42px',
                    borderRadius: '12px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    padding: '0 14px',
                    color: form.priority === 'CRITICAL' ? '#DC2626' : form.priority === 'HIGH' ? '#D97706' : '#2563EB'
                  }}
                />
              </div>
            </div>

            {/* Quick Amount Presets */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Quick Presets:</span>
              {[25000, 50000, 100000, 250000, 500000, 850000].map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setForm({ ...form, amount: String(val) })}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    background: '#F8FAFC',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#334155',
                    cursor: 'pointer'
                  }}
                >
                  ₹{val >= 100000 ? `${(val / 100000).toFixed(1)}L` : `${val / 1000}k`}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  VENDOR / PAYEE / SUBCONTRACTOR *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Civil Group"
                  value={form.vendor_payee}
                  onChange={(e) => setForm({ ...form, vendor_payee: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '12px',
                    border: '1.5px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#0F172A',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  SUBMITTING ENGINEER / INCHARGE *
                </label>
                <input
                  type="text"
                  required
                  value={form.submitted_by}
                  onChange={(e) => setForm({ ...form, submitted_by: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '12px',
                    border: '1.5px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: '12.5px',
                    color: '#0F172A',
                    fontWeight: 600,
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                PURPOSE, MILESTONE & EXECUTIVE JUSTIFICATION *
              </label>
              <textarea
                rows="3"
                required
                placeholder="Explain why this disbursement is necessary (e.g. 4th floor slab completion running bill with steel test certificate attached)..."
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: '12px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  fontSize: '12.5px',
                  color: '#0F172A',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
            </div>
          </div>

          {/* Right Column: Unified Equal-Height Preview Card */}
          <div className="dubai-card" style={{
            padding: '28px 30px',
            background: '#FFFFFF',
            borderRadius: '20px',
            border: '1px solid rgba(226, 232, 240, 0.9)',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '20px',
            height: '100%'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Live Requisition Dossier Preview
                </span>
                <span className="glass-pill" style={{
                  padding: '4px 12px',
                  fontSize: '11px',
                  fontWeight: 800,
                  borderRadius: '9999px',
                  background: '#FFFBEB',
                  color: '#D97706',
                  border: '1px solid #FDE68A'
                }}>
                  ⏳ PENDING SIGN-OFF
                </span>
              </div>

              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 6px 0' }}>
                  {form.title || 'Requisition Title Preview'}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B' }}>
                  <Building2 size={13} color="#2563EB" />
                  <span>{selectedProjForm?.project_name || 'Active Site'}</span>
                  <span>•</span>
                  <span>{form.request_type}</span>
                </div>
              </div>

              <div style={{
                padding: '18px 20px',
                borderRadius: '16px',
                background: '#F8FAFC',
                border: '1px solid rgba(226, 232, 240, 0.85)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div>
                  <span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                    REQUESTED DISBURSEMENT
                  </span>
                  <div style={{ fontSize: '28px', fontWeight: 900, color: '#0F172A', marginTop: '2px' }}>
                    ₹{(parseFloat(form.amount) || 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                    PRIORITY
                  </span>
                  <div style={{
                    fontSize: '13px',
                    fontWeight: 800,
                    color: form.priority === 'CRITICAL' ? '#DC2626' : form.priority === 'HIGH' ? '#D97706' : '#2563EB',
                    marginTop: '2px'
                  }}>
                    {form.priority}
                  </div>
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                padding: '14px',
                borderRadius: '14px',
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                fontSize: '12px'
              }}>
                <div>
                  <span style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 700 }}>PAYEE / VENDOR</span>
                  <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>{form.vendor_payee || 'Direct Vendor'}</div>
                </div>
                <div>
                  <span style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 700 }}>SUBMITTED BY</span>
                  <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>{form.submitted_by}</div>
                </div>
              </div>

              <div style={{
                padding: '14px',
                borderRadius: '14px',
                background: '#F1F5F9',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                fontSize: '11.5px',
                color: '#475569',
                lineHeight: 1.5
              }}>
                <ShieldCheck size={18} color="#2563EB" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong style={{ color: '#0F172A' }}>Executive Audit Rule:</strong>
                  <div>Approved requisitions immediately post to the site expenses ledger and disburse payment voucher tracking.</div>
                </div>
              </div>
            </div>

            {/* Action Buttons inside card at bottom */}
            <div style={{ display: 'flex', gap: '12px', marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid #F1F5F9' }}>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                style={{
                  flex: '0 0 110px',
                  padding: '13px 18px',
                  borderRadius: '12px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#475569',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  flex: 1,
                  padding: '13px 20px',
                  borderRadius: '12px',
                  border: 'none',
                  background: '#0F172A',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 14px rgba(15, 23, 42, 0.25)'
                }}
              >
                <CheckSquare size={16} />
                <span>Submit for Executive Approval</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // Standard Main View
  return (
    <div className="module-view-container animate-fade-in" style={{ paddingBottom: '60px' }}>
      {/* Toast Feedback */}
      {feedback.show && (
        <div style={{
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          background: feedback.type === 'success' ? '#10B981' : '#EF4444',
          color: '#FFFFFF',
          padding: '12px 20px',
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
          fontWeight: 700,
          fontSize: '13px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Header bar */}
      <div className="module-header-row" style={{ marginBottom: '22px' }}>
        <div>
          <h2 className="module-title" style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
            Expense Approval Workflow <span className="amp">&</span> Audit Sign-Off
          </h2>
          <p className="module-subtitle">
            Site manager requisitions, contractor bills <span className="amp">&</span> material vouchers waiting Executive Owner authorization
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Site Filter */}
          <div style={{ width: '230px' }}>
            <FiveItemSelect 
              value={selectedSiteId}
              onChange={val => setSelectedSiteId(val)}
              options={[
                { value: 'ALL', label: `All Active Sites (${projects.length})` },
                ...projects.map(p => ({ value: p.id, label: p.project_name }))
              ]}
              buttonStyle={{
                height: '38px',
                borderRadius: '12px',
                fontSize: '12.5px',
                fontWeight: 700,
                border: '1.5px solid #CBD5E1',
                padding: '0 14px'
              }}
            />
          </div>

          {/* New Requisition Button */}
          <button 
            onClick={() => setShowAddModal(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '9px 18px',
              borderRadius: '12px',
              border: 'none',
              background: '#0F172A',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: '12.5px',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(15, 23, 42, 0.25)'
            }}
          >
            <Plus size={16} />
            <span>Raise Requisition</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="financial-kpi-grid" style={{ marginBottom: '24px' }}>
        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', padding: '20px 22px', borderRadius: '18px', border: '1px solid #E2E8F0', boxShadow: '0 4px 14px rgba(0,0,0,0.02)' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B' }}>Pending Approval Queue</span>
            <span className="fin-icon-pill icon-rose" style={{ background: '#FEF2F2', color: '#EF4444', padding: '6px', borderRadius: '10px' }}><Clock size={18} /></span>
          </div>
          <div className="fin-val text-rose" style={{ fontSize: '24px', fontWeight: 900, color: '#EF4444', marginTop: '8px' }}>{pendingList.length} Requisitions</div>
          <div className="fin-sub" style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>Site bills requiring executive authorization</div>
        </div>

        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', padding: '20px 22px', borderRadius: '18px', border: '1px solid #E2E8F0', boxShadow: '0 4px 14px rgba(0,0,0,0.02)' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B' }}>Pending Disbursement</span>
            <span className="fin-icon-pill icon-amber" style={{ background: '#FFFBEB', color: '#D97706', padding: '6px', borderRadius: '10px' }}><IndianRupee size={18} /></span>
          </div>
          <div className="fin-val text-amber" style={{ fontSize: '24px', fontWeight: 900, color: '#D97706', marginTop: '8px' }}>
            ₹{(totalPendingAmt / 100000).toFixed(2)} Lakhs
          </div>
          <div className="fin-sub" style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>Disbursement on hold until owner sign-off</div>
        </div>

        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', padding: '20px 22px', borderRadius: '18px', border: '1px solid #E2E8F0', boxShadow: '0 4px 14px rgba(0,0,0,0.02)' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B' }}>Authorized & Released</span>
            <span className="fin-icon-pill icon-green" style={{ background: '#ECFDF5', color: '#10B981', padding: '6px', borderRadius: '10px' }}><CheckCircle2 size={18} /></span>
          </div>
          <div className="fin-val text-green" style={{ fontSize: '24px', fontWeight: 900, color: '#10B981', marginTop: '8px' }}>
            ₹{(totalApprovedAmt / 100000).toFixed(2)} Lakhs
          </div>
          <div className="fin-sub" style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>{approvedList.length} vouchers posted to site ledger</div>
        </div>

        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', padding: '20px 22px', borderRadius: '18px', border: '1px solid #E2E8F0', boxShadow: '0 4px 14px rgba(0,0,0,0.02)' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B' }}>Executive Authority</span>
            <span className="fin-icon-pill icon-gold" style={{ background: '#EFF6FF', color: '#2563EB', padding: '6px', borderRadius: '10px' }}><ShieldCheck size={18} /></span>
          </div>
          <div className="fin-val" style={{ fontSize: '20px', fontWeight: 900, color: '#0F172A', marginTop: '8px' }}>Owner PIN Active</div>
          <div className="fin-sub" style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>Biometric & digital signature audit enabled</div>
        </div>
      </div>

      {/* Tabs and Search Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '18px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        {/* Status Filter Tabs */}
        <div style={{ display: 'flex', gap: '6px', background: '#F1F5F9', padding: '4px', borderRadius: '12px' }}>
          <button 
            onClick={() => setActiveTab('PENDING')}
            style={{
              padding: '7px 16px',
              background: activeTab === 'PENDING' ? '#0F172A' : 'transparent',
              color: activeTab === 'PENDING' ? '#FFFFFF' : '#475569',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '12px',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            Pending Queue ({pendingList.length})
          </button>
          <button 
            onClick={() => setActiveTab('APPROVED')}
            style={{
              padding: '7px 16px',
              background: activeTab === 'APPROVED' ? '#0F172A' : 'transparent',
              color: activeTab === 'APPROVED' ? '#FFFFFF' : '#475569',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '12px',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            ✓ Approved Log ({approvedList.length})
          </button>
          <button 
            onClick={() => setActiveTab('REJECTED')}
            style={{
              padding: '7px 16px',
              background: activeTab === 'REJECTED' ? '#0F172A' : 'transparent',
              color: activeTab === 'REJECTED' ? '#FFFFFF' : '#475569',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '12px',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            ✕ Rejected ({rejectedList.length})
          </button>
          <button 
            onClick={() => setActiveTab('ALL')}
            style={{
              padding: '7px 16px',
              background: activeTab === 'ALL' ? '#0F172A' : 'transparent',
              color: activeTab === 'ALL' ? '#FFFFFF' : '#475569',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '12px',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            All Requisitions ({requests.length})
          </button>
        </div>

        {/* Search Input */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 14px',
          borderRadius: '12px',
          border: '1.5px solid #CBD5E1',
          background: '#FFFFFF'
        }}>
          <Search size={15} color="#64748B" />
          <input
            type="text"
            placeholder="Search by ID, payee, purpose..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              border: 'none',
              background: 'transparent',
              outline: 'none',
              fontSize: '12.5px',
              color: '#0F172A',
              width: '210px'
            }}
          />
        </div>
      </div>

      {/* Requisitions List Section */}
      <div className="dubai-card clear-table-card" style={{ background: '#FFFFFF', borderRadius: '20px', border: '1px solid #E2E8F0', padding: '24px' }}>
        <div className="table-header-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div className="table-title-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckSquare size={18} color="#2563EB" />
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              {activeTab === 'PENDING' && `Action Required: Site Manager Expense Requisitions (${filteredList.length})`}
              {activeTab === 'APPROVED' && `Authorized & Released Approvals Audit Log (${filteredList.length})`}
              {activeTab === 'REJECTED' && `Declined & Returned Requisitions (${filteredList.length})`}
              {activeTab === 'ALL' && `All Multi-Level Approval Requisitions (${filteredList.length})`}
            </h3>
          </div>
          <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
            Showing {filteredList.length} of {requests.length} records
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {filteredList.length === 0 ? (
            <div style={{ padding: '36px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
              No requisitions matching the selected criteria.
            </div>
          ) : (
            filteredList.map(req => (
              <div 
                key={req.id} 
                style={{ 
                  padding: '18px 22px', 
                  borderRadius: '16px', 
                  background: req.status === 'PENDING' ? '#FFFFFF' : req.status === 'APPROVED' ? '#F8FAFC' : '#FEF2F2', 
                  border: req.status === 'PENDING' ? '1.5px solid #CBD5E1' : req.status === 'APPROVED' ? '1px solid #E2E8F0' : '1px solid #FECACA',
                  boxShadow: req.status === 'PENDING' ? '0 4px 14px rgba(15, 23, 42, 0.04)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '16px',
                  boxSizing: 'border-box'
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: '1 1 300px', minWidth: '240px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span style={{ 
                      padding: '3px 10px', 
                      borderRadius: '8px', 
                      background: '#EFF6FF', 
                      color: '#2563EB', 
                      fontSize: '11px', 
                      fontWeight: 800 
                    }}>
                      {req.id}
                    </span>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '6px',
                      fontSize: '10.5px',
                      fontWeight: 800,
                      background: req.priority === 'CRITICAL' ? '#FEF2F2' : req.priority === 'HIGH' ? '#FFFBEB' : '#F1F5F9',
                      color: req.priority === 'CRITICAL' ? '#DC2626' : req.priority === 'HIGH' ? '#D97706' : '#475569'
                    }}>
                      {req.priority}
                    </span>
                    <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                      {req.title || req.type}
                    </h4>
                  </div>

                  <div style={{ fontSize: '12.5px', color: '#475569', fontWeight: 500 }}>
                    Site: <b>{req.site}</b> • Payee: <b>{req.vendor}</b> • Submitted by: <i>{req.submittedBy}</i>
                  </div>

                  <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.4 }}>
                    <b>Purpose:</b> {req.purpose} ({req.date})
                  </div>

                  {req.approvedAt && (
                    <div style={{ fontSize: '11.5px', color: req.status === 'APPROVED' ? '#059669' : '#DC2626', fontWeight: 700, marginTop: '2px' }}>
                      ✓ {req.status === 'APPROVED' ? 'Authorized' : 'Actioned'}: {req.approvedAt}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <span style={{ fontSize: '10px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Amount Requested</span>
                    <div style={{ fontSize: '18px', fontWeight: 900, color: '#0F172A', whiteSpace: 'nowrap' }}>
                      ₹{req.amount.toLocaleString('en-IN')}
                    </div>
                  </div>

                  {req.status === 'PENDING' && !canApprove ? (
                    <span style={{
                      padding: '6px 12px', borderRadius: '8px',
                      background: '#FEF3C7', color: '#B45309',
                      fontSize: '11.5px', fontWeight: 700, whiteSpace: 'nowrap'
                    }}>
                      Awaiting Manager Approval
                    </span>
                  ) : req.status === 'PENDING' ? (
                    <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexShrink: 0, whiteSpace: 'nowrap' }}>
                      <button 
                        onClick={() => handleAction(req.id, 'APPROVED')}
                        style={{
                          padding: '9px 16px',
                          borderRadius: '10px',
                          border: 'none',
                          background: '#0F172A',
                          color: '#FFFFFF',
                          fontSize: '12px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          boxShadow: '0 4px 14px rgba(15, 23, 42, 0.25)',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        <CheckCircle2 size={14} color="#10B981" />
                        <span>Approve & Release</span>
                      </button>

                      <button 
                        onClick={() => handleAction(req.id, 'REJECTED')}
                        style={{
                          padding: '9px 14px',
                          borderRadius: '10px',
                          border: '1.5px solid #FECACA',
                          background: '#FEF2F2',
                          color: '#DC2626',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{
                        padding: '4px 14px',
                        borderRadius: '9999px',
                        fontSize: '11.5px',
                        fontWeight: 800,
                        background: req.status === 'REJECTED' ? '#FEF2F2' : '#ECFDF5',
                        color: req.status === 'REJECTED' ? '#DC2626' : '#059669',
                        border: req.status === 'REJECTED' ? '1px solid #FECACA' : '1px solid #A7F3D0'
                      }}>
                        {req.status}
                      </span>
                      {req.status === 'APPROVED' && canPay && (
                        <button
                          type="button"
                          onClick={() => handleAction(req.id, 'PAID')}
                          style={{
                            padding: '6px 14px',
                            borderRadius: '9999px',
                            border: 'none',
                            background: '#059669',
                            color: '#FFFFFF',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          Mark Paid
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(req.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#94A3B8',
                          cursor: 'pointer',
                          padding: '4px'
                        }}
                        title="Remove Requisition"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {deleteTargetId && (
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
              Remove Requisition?
            </div>
            <div style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
              Are you sure you want to remove approval requisition <strong>{deleteTargetId}</strong>?
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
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
