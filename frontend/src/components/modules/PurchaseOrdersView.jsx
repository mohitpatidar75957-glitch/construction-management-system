import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Plus, 
  CheckCircle2, 
  Clock, 
  Truck, 
  FileText, 
  IndianRupee, 
  Building2,
  ArrowLeft,
  ShieldCheck,
  Filter,
  Trash2,
  Eye,
  Calendar,
  AlertCircle,
  Search,
  ExternalLink,
  Printer,
  X
} from 'lucide-react';
import api from '../../services/api';
import FiveItemSelect from '../common/FiveItemSelect';

export default function PurchaseOrdersView() {
  const [orders, setOrders] = useState([]);
  const [projects, setProjects] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPoView, setSelectedPoView] = useState(null);
  const [deleteConfirmPo, setDeleteConfirmPo] = useState(null);

  // Toast feedback state
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const showFeedback = (msg, type = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setTimeout(() => setToastMsg(''), 3500);
  };

  // Form state
  const [form, setForm] = useState({
    project_id: '',
    vendor_id: '',
    items_summary: '',
    total_amount: '',
    delivery_date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  // Fetch POs, Projects, and Vendors from MySQL
  const loadData = async () => {
    setLoading(true);
    try {
      const [poRes, projRes, vendorRes] = await Promise.all([
        api.get('/modules/purchase-orders').catch(() => []),
        api.get('/projects').catch(() => []),
        api.get('/modules/vendors').catch(() => [])
      ]);

      const poData = Array.isArray(poRes) ? poRes : (poRes?.data || []);
      const projData = Array.isArray(projRes) ? projRes : (projRes?.data || []);
      const vendorData = Array.isArray(vendorRes) ? vendorRes : (vendorRes?.data || []);

      setOrders(poData);
      setProjects(projData);
      setVendors(vendorData);

      // Default first project & vendor in form if empty
      if (projData.length > 0 && !form.project_id) {
        setForm(prev => ({ ...prev, project_id: projData[0].id }));
      }
      if (vendorData.length > 0 && !form.vendor_id) {
        setForm(prev => ({ ...prev, vendor_id: vendorData[0].id }));
      }
    } catch (err) {
      console.error('Failed to load PO data:', err);
      showFeedback('Error loading data from database', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Create new Purchase Order in MySQL
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.project_id || !form.vendor_id || !form.items_summary || !form.total_amount) {
      showFeedback('Please fill in all mandatory fields', 'error');
      return;
    }

    try {
      const generatedPoNumber = `PO-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
      const payload = {
        po_number: generatedPoNumber,
        project_id: Number(form.project_id),
        vendor_id: Number(form.vendor_id),
        items_summary: form.items_summary,
        total_amount: parseFloat(form.total_amount) || 0,
        status: 'PENDING_APPROVAL',
        approval_by: 'Awaiting Owner Sign',
        delivery_date: form.delivery_date,
        notes: form.notes || ''
      };

      const res = await fetch('https://construction-management-system-6gn3.onrender.com/api/modules/purchase-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok || res.status === 201 || res.status === 200) {
        showFeedback(`Purchase Order ${generatedPoNumber} created successfully!`);
        setShowAdd(false);
        setForm({
          project_id: projects[0]?.id || '',
          vendor_id: vendors[0]?.id || '',
          items_summary: '',
          total_amount: '',
          delivery_date: new Date().toISOString().split('T')[0],
          notes: ''
        });
        loadData();
      }
    } catch (err) {
      console.error('Failed to create PO:', err);
      showFeedback('Failed to create purchase order in database', 'error');
    }
  };

  // 1-Click Approve PO
  const handleApprove = async (id, poNum) => {
    try {
      const res = await fetch(`https://construction-management-system-6gn3.onrender.com/api/modules/purchase-orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'APPROVED',
          approval_by: 'Mohit Patidar (Owner)'
        })
      });
      if (!res.ok) throw new Error('Failed to update PO approval status');
      showFeedback(`PO ${poNum} successfully approved by Owner!`);
      loadData();
    } catch (err) {
      console.error('Failed to approve PO:', err);
      showFeedback('Failed to update PO approval status', 'error');
    }
  };

  // 1-Click Mark Delivered
  const handleMarkDelivered = async (id, poNum) => {
    try {
      const res = await fetch(`https://construction-management-system-6gn3.onrender.com/api/modules/purchase-orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'DELIVERED',
          approval_by: 'Mohit Patidar (Owner)'
        })
      });
      if (!res.ok) throw new Error('Failed to update PO status');
      showFeedback(`PO ${poNum} verified & marked as Delivered!`);
      loadData();
    } catch (err) {
      console.error('Failed to mark delivered:', err);
      showFeedback('Failed to update PO status', 'error');
    }
  };

  // Delete PO from MySQL
  const handleDelete = (id, poNum) => {
    setDeleteConfirmPo({ id, poNum });
  };

  const confirmDeletePo = async () => {
    if (!deleteConfirmPo) return;
    const { id, poNum } = deleteConfirmPo;
    try {
      await api.delete(`/modules/purchase-orders/${id}`);
      setDeleteConfirmPo(null);
      showFeedback(`PO ${poNum} deleted successfully.`);
      loadData();
    } catch (err) {
      console.error('Failed to delete PO:', err);
      showFeedback('Failed to delete PO from database', 'error');
    }
  };

  // Filtered orders
  const filteredOrders = orders.filter(o => {
    const matchesStatus = filterStatus === 'ALL' || o.status === filterStatus;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || 
      (o.po_number && o.po_number.toLowerCase().includes(query)) ||
      (o.project_name && o.project_name.toLowerCase().includes(query)) ||
      (o.vendor_name && o.vendor_name.toLowerCase().includes(query)) ||
      (o.items_summary && o.items_summary.toLowerCase().includes(query));
    return matchesStatus && matchesSearch;
  });

  // KPI Calculations
  const totalPoValue = orders.reduce((sum, o) => sum + (parseFloat(o.total_amount) || 0), 0);
  const approvedCount = orders.filter(o => o.status === 'APPROVED' || o.status === 'DISPATCHED' || o.status === 'DELIVERED').length;
  const pendingCount = orders.filter(o => o.status === 'PENDING_APPROVAL').length;
  const uniqueVendorsCount = new Set(orders.map(o => o.vendor_id || o.vendor_name).filter(Boolean)).size;

  // Selected details for Add PO Preview
  const selectedProj = projects.find(p => String(p.id) === String(form.project_id));
  const selectedVend = vendors.find(v => String(v.id) === String(form.vendor_id));
  const amtNum = Number(form.total_amount) || 0;

  // Render Full-Screen Add PO View
  if (showAdd) {
    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%', minHeight: '85vh' }}>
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

        {/* Top Action Row */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          flexWrap: 'nowrap', 
          gap: '14px', 
          paddingBottom: '16px', 
          borderBottom: '1px solid rgba(203, 213, 225, 0.8)' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: '1 1 auto', minWidth: 0 }}>
            <button 
              type="button"
              onClick={() => setShowAdd(false)}
              className="glass-pill"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '9px 18px', fontSize: '12.5px', fontWeight: 700, color: '#0F172A', cursor: 'pointer', background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '9999px', flexShrink: 0 }}
            >
              <ArrowLeft size={16} />
              <span>Back to PO Directory</span>
            </button>
            <div>
              <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Create Official Purchase Order (PO)
              </h1>
              <p style={{ fontSize: '12.5px', color: '#64748B', fontWeight: 500, margin: '2px 0 0 0' }}>
                Requisition materials with contracted vendor rates, delivery schedule <span className="amp">&</span> owner approval workflow.
              </p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={() => setShowAdd(false)} 
            className="glass-pill" 
            style={{ padding: '8px 16px', fontSize: '12px', fontWeight: 600, color: '#64748B', cursor: 'pointer', background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '9999px', flexShrink: 0 }}
          >
            Cancel <span className="amp">&</span> Exit
          </button>
        </div>

        {/* 2-Column Balanced Layout */}
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '24px', alignItems: 'stretch' }}>
          {/* Left Form Column */}
          <div className="dubai-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '18px', background: '#FFFFFF', borderRadius: '20px', border: '1px solid rgba(226, 232, 240, 0.9)', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                  DELIVERY PROJECT SITE *
                </label>
                <FiveItemSelect 
                  value={form.project_id} 
                  onChange={val => setForm({ ...form, project_id: val })}
                  options={projects.map(p => ({
                    value: p.id,
                    label: `${p.project_name} (${p.site_location || 'Active Site'})`
                  }))}
                  placeholder="Select Project Site..."
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                  SUPPLIER / VENDOR *
                </label>
                <FiveItemSelect 
                  value={form.vendor_id} 
                  onChange={val => setForm({ ...form, vendor_id: val })}
                  options={vendors.map(v => ({
                    value: v.id,
                    label: `${v.vendor_name} (${v.category})`
                  }))}
                  placeholder="Select Vendor..."
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                MATERIALS, QUANTITY <span className="amp">&</span> TECHNICAL SPECIFICATIONS *
              </label>
              <input 
                type="text" 
                required 
                placeholder="e.g. 500 Bags OPC 53 Grade Cement + 15 Bundles Binding Wire" 
                value={form.items_summary} 
                onChange={e => setForm({ ...form, items_summary: e.target.value })} 
                style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13px', fontWeight: 600, color: '#0F172A' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                  ESTIMATED PO VALUE (₹ INR) *
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '12px', top: '10px', color: '#64748B', fontWeight: 700, fontSize: '13px' }}>₹</span>
                  <input 
                    type="number" 
                    required 
                    min="1"
                    placeholder="450000" 
                    value={form.total_amount} 
                    onChange={e => setForm({ ...form, total_amount: e.target.value })} 
                    style={{ width: '100%', padding: '10px 14px 10px 28px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13px', fontWeight: 700, color: '#0F172A' }}
                  />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                  REQUIRED SITE DELIVERY DATE *
                </label>
                <input 
                  type="date" 
                  required
                  value={form.delivery_date} 
                  onChange={e => setForm({ ...form, delivery_date: e.target.value })} 
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13px', fontWeight: 600, color: '#0F172A' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                PAYMENT TERMS <span className="amp">&</span> SPECIAL SITE INSTRUCTIONS
              </label>
              <textarea 
                rows="3" 
                placeholder="e.g. 50% advance on dispatch, balance upon weigh-bridge slip verification at site gate." 
                value={form.notes} 
                onChange={e => setForm({ ...form, notes: e.target.value })} 
                style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13px', fontWeight: 500, color: '#0F172A', resize: 'vertical' }}
              />
            </div>
          </div>

          {/* Right Live Voucher Preview Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="dubai-card" style={{ padding: '26px', background: 'linear-gradient(135deg, #FFFFFF, #F8FAFC)', borderRadius: '20px', border: '1.5px solid #BFDBFE', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 10px 30px rgba(37, 99, 235, 0.06)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '12px' }}>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Purchase Order Voucher</span>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>Official Requisition Slip</div>
                </div>
                <span className="glass-pill" style={{ padding: '4px 12px', fontSize: '11px', fontWeight: 800, color: '#2563EB', background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '9999px' }}>
                  PO-DRAFT-2026
                </span>
              </div>

              <div>
                <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>Total Order Liability</span>
                <div style={{ fontSize: '32px', fontWeight: 900, color: '#0F172A', letterSpacing: '-0.5px', marginTop: '2px' }}>
                  ₹{amtNum.toLocaleString('en-IN')}
                </div>
              </div>

              <div style={{ padding: '16px', borderRadius: '14px', background: '#F1F5F9', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Delivery Destination:</span>
                  <b style={{ color: '#0F172A' }}>{selectedProj?.project_name || '—'}</b>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Vendor / Supplier:</span>
                  <b style={{ color: '#0F172A' }}>{selectedVend?.vendor_name || '—'}</b>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Vendor Phone:</span>
                  <span style={{ fontWeight: 600, color: '#475569' }}>{selectedVend?.phone || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Target Delivery:</span>
                  <span style={{ fontWeight: 700, color: '#2563EB' }}>{form.delivery_date || '—'}</span>
                </div>
                <div style={{ borderTop: '1px dashed #CBD5E1', paddingTop: '8px', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Items Spec:</span>
                  <span style={{ maxWidth: '220px', textAlign: 'right', fontWeight: 600, color: '#0F172A' }}>{form.items_summary || '—'}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11.5px', color: '#059669', fontWeight: 600, background: '#ECFDF5', padding: '10px 14px', borderRadius: '10px', border: '1px solid #A7F3D0' }}>
                <ShieldCheck size={16} />
                <span>PO automatically queued for Mohit Patidar (Owner) signature authorization</span>
              </div>
            </div>

            <button 
              type="submit" 
              className="btn-dubai-gold"
              style={{ 
                width: '100%', 
                padding: '14px', 
                borderRadius: '9999px', 
                fontSize: '14px', 
                fontWeight: 800, 
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '8px' 
              }}
            >
              <Plus size={18} />
              <span>Create & Dispatch Purchase Order</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="module-view-container animate-fade-in" style={{ width: '100%' }}>
      {/* Toast Feedback */}
      {toastMsg && (
        <div style={{
          position: 'fixed',
          top: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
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
          <h2 className="module-title">Purchase Orders (PO) <span className="amp">&</span> Procurement Approvals</h2>
          <p className="module-subtitle">Official contractor purchase orders, supplier contracts, delivery terms <span className="amp">&</span> owner approvals</p>
        </div>
        <button 
          className="btn-dubai-gold" 
          onClick={() => setShowAdd(true)}
          style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
        >
          <Plus size={16} />
          <span>New Purchase Order</span>
        </button>
      </div>

      {/* 4 Financial & Telemetry KPI Cards */}
      <div className="financial-kpi-grid" style={{ marginBottom: '24px' }}>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Total PO Commitments</span>
            <span className="fin-icon-pill icon-gold"><IndianRupee size={18} /></span>
          </div>
          <div className="fin-val">₹{(totalPoValue / 100000).toFixed(2)} Lakhs</div>
          <div className="fin-sub">Active procurement contracts across all sites</div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Approved & Dispatched</span>
            <span className="fin-icon-pill icon-green"><CheckCircle2 size={18} /></span>
          </div>
          <div className="fin-val text-green">{approvedCount} Orders</div>
          <div className="fin-sub">Signed contracts verified or in-transit</div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Pending Owner Approval</span>
            <span className="fin-icon-pill icon-rose"><Clock size={18} /></span>
          </div>
          <div className="fin-val text-rose">{pendingCount} Pending</div>
          <div className="fin-sub">Site manager requisitions waiting signature</div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Active Suppliers</span>
            <span className="fin-icon-pill icon-amber"><Truck size={18} /></span>
          </div>
          <div className="fin-val text-amber">{uniqueVendorsCount} Vendors</div>
          <div className="fin-sub">Cement, TMT Steel, Aggregates & Hardware</div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="dubai-card clear-table-card">
        <div className="table-header-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', flexWrap: 'wrap', gap: '12px' }}>
          <div className="table-title-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingCart size={18} className="gold-text" />
            <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0, color: '#0F172A' }}>Purchase Orders Register</h3>
            <span style={{ fontSize: '11px', background: '#F1F5F9', color: '#475569', padding: '2px 8px', borderRadius: '9999px', fontWeight: 700 }}>
              {filteredOrders.length} {filteredOrders.length === 1 ? 'Order' : 'Orders'}
            </span>
          </div>

          <div className="table-actions-right" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Search Input */}
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#94A3B8' }} />
              <input 
                type="text"
                placeholder="Search PO#, Site, Vendor..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ padding: '6px 12px 6px 30px', fontSize: '12px', borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#0F172A', outline: 'none', width: '210px' }}
              />
            </div>

            {/* Status Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Filter size={14} color="#64748B" />
              <select 
                className="select-filter-dubai" 
                value={filterStatus} 
                onChange={e => setFilterStatus(e.target.value)}
                style={{ padding: '6px 12px', fontSize: '12px', fontWeight: 600, borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#334155', cursor: 'pointer' }}
              >
                <option value="ALL">All PO Statuses</option>
                <option value="PENDING_APPROVAL">Pending Owner Sign</option>
                <option value="APPROVED">Approved Orders</option>
                <option value="DELIVERED">Delivered at Site</option>
                <option value="REJECTED">Rejected Orders</option>
              </select>
            </div>
          </div>
        </div>

        <div className="dubai-table-wrap">
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748B', fontSize: '13px', fontWeight: 600 }}>
              Loading purchase orders from database...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#94A3B8', fontSize: '13px' }}>
              No purchase orders found matching your filters.
            </div>
          ) : (
            <table className="dubai-table">
              <thead>
                <tr>
                  <th>PO Number & Date</th>
                  <th>Site Location</th>
                  <th>Supplier / Vendor</th>
                  <th>Order Items</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Delivery Date</th>
                  <th>PO Value</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(o => {
                  const isPending = o.status === 'PENDING_APPROVAL';
                  const isApproved = o.status === 'APPROVED' || o.status === 'DISPATCHED';
                  const isDelivered = o.status === 'DELIVERED';
                  const isRejected = o.status === 'REJECTED';

                  let tagClass = 'tag-amber';
                  let tagBg = '#FEF3C7';
                  let tagColor = '#92400E';
                  let tagText = 'Pending Approval';

                  if (isDelivered) {
                    tagClass = 'tag-green';
                    tagBg = '#DCFCE7';
                    tagColor = '#15803D';
                    tagText = 'Delivered';
                  } else if (isApproved) {
                    tagClass = 'tag-blue';
                    tagBg = '#DBEAFE';
                    tagColor = '#1D4ED8';
                    tagText = o.status === 'DISPATCHED' ? 'In Transit' : 'Approved';
                  } else if (isRejected) {
                    tagClass = 'tag-rose';
                    tagBg = '#FEE2E2';
                    tagColor = '#B91C1C';
                    tagText = 'Rejected';
                  }

                  return (
                    <tr key={o.id}>
                      <td>
                        <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>{o.po_number}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{o.formatted_date || o.created_at || '—'}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '12.5px' }}>{o.project_name || 'Skyline Commercial Hub'}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{o.site_location || 'Bhopal'}</div>
                      </td>
                      <td>
                        <div style={{ color: '#0F172A', fontWeight: 700, fontSize: '12.5px' }}>{o.vendor_name || 'Direct Supplier'}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>
                          {o.vendor_category ? `${o.vendor_category} • ` : ''}{o.vendor_phone || ''}
                        </div>
                      </td>
                      <td style={{ color: '#334155', fontSize: '12px', maxWidth: '220px', lineHeight: '1.4' }}>
                        {o.items_summary}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
                          <Calendar size={13} color="#94A3B8" />
                          <span>{o.delivery_date || '—'}</span>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 800, color: '#0F172A', fontSize: '13.5px' }}>
                          ₹{Number(o.total_amount).toLocaleString('en-IN')}
                        </span>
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
                          background: tagBg,
                          color: tagColor
                        }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '9999px', background: tagColor }} />
                          {tagText}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          {/* 1-Click Approve Button for Owner */}
                          {isPending && (
                            <button 
                              type="button"
                              onClick={() => handleApprove(o.id, o.po_number)}
                              title="Sign & Approve PO as Owner"
                              style={{ 
                                padding: '5px 12px', 
                                borderRadius: '9999px', 
                                background: '#2563EB', 
                                color: '#fff', 
                                border: 'none', 
                                fontSize: '11px', 
                                fontWeight: 700, 
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              <CheckCircle2 size={12} />
                              <span>Approve</span>
                            </button>
                          )}

                          {/* 1-Click Mark Delivered */}
                          {isApproved && (
                            <button 
                              type="button"
                              onClick={() => handleMarkDelivered(o.id, o.po_number)}
                              title="Verify Delivery at Site Gate"
                              style={{ 
                                padding: '5px 12px', 
                                borderRadius: '9999px', 
                                background: '#10B981', 
                                color: '#fff', 
                                border: 'none', 
                                fontSize: '11px', 
                                fontWeight: 700, 
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              <Truck size={12} />
                              <span>Delivered</span>
                            </button>
                          )}

                          {/* View PO Voucher Modal */}
                          <button
                            type="button"
                            onClick={() => setSelectedPoView(o)}
                            title="View Official PO Voucher"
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

                          {/* Delete PO */}
                          <button
                            type="button"
                            onClick={() => handleDelete(o.id, o.po_number)}
                            title="Delete PO"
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

      {deleteConfirmPo && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: 'rgba(255, 255, 255, 0.72)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1.5px solid rgba(255, 255, 255, 0.85)', borderRadius: '24px', padding: '24px', maxWidth: '420px', width: '100%', boxShadow: '0 24px 50px rgba(15,23,42,0.22)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#FEF2F2', border: '1px solid #FECACA', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Trash2 size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>Delete Purchase Order?</h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>This action cannot be undone</p>
              </div>
            </div>
            <p style={{ fontSize: '13px', color: '#475569', marginBottom: '18px', lineHeight: 1.5 }}>Are you sure you want to delete Purchase Order <strong>{deleteConfirmPo.poNum}</strong>?</p>
            <div style={{ borderTop: '1px solid rgba(203, 213, 225, 0.6)', paddingTop: '14px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setDeleteConfirmPo(null)} style={{ padding: '8px 18px', borderRadius: '9999px', border: '1px solid rgba(203, 213, 225, 0.8)', background: 'rgba(255,255,255,0.8)', color: '#334155', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
              <button type="button" onClick={confirmDeletePo} style={{ padding: '8px 18px', borderRadius: '9999px', background: '#DC2626', color: '#fff', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>Delete PO</button>
            </div>
          </div>
        </div>
      )}

      {/* Official PO Voucher Modal */}
      {selectedPoView && (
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
          onClick={() => setSelectedPoView(null)}
        >
          <div 
            className="dubai-card animate-fade-in"
            style={{
              background: '#FFFFFF',
              borderRadius: '24px',
              padding: '32px',
              width: '100%',
              maxWidth: '620px',
              boxShadow: '0 25px 60px rgba(0,0,0,0.25)',
              border: '1.5px solid rgba(226, 232, 240, 0.9)'
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1.5px solid #F1F5F9', paddingBottom: '16px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ShoppingCart size={22} />
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: '#0F172A' }}>
                    Purchase Order Voucher
                  </h3>
                  <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
                    {selectedPoView.po_number} • Issued: {selectedPoView.formatted_date || selectedPoView.created_at || '—'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPoView(null)}
                style={{ width: '32px', height: '32px', borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#64748B', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Voucher Body Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '13px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', background: '#F8FAFC', padding: '16px', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Delivery Site</span>
                  <div style={{ fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>{selectedPoView.project_name || 'Skyline Commercial Hub'}</div>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>{selectedPoView.site_location || 'Main Site'}</div>
                </div>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Contracted Supplier</span>
                  <div style={{ fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>{selectedPoView.vendor_name || 'Direct Supplier'}</div>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>{selectedPoView.vendor_phone || '—'}</div>
                </div>
              </div>

              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Materials & Scope of Supply</span>
                <div style={{ background: '#FFFFFF', padding: '14px', borderRadius: '12px', border: '1px solid #CBD5E1', marginTop: '4px', fontWeight: 600, color: '#0F172A' }}>
                  {selectedPoView.items_summary}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ background: '#EFF6FF', padding: '14px', borderRadius: '12px', border: '1px solid #BFDBFE' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#1D4ED8', textTransform: 'uppercase' }}>Required Site Delivery</span>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: '#1E40AF', marginTop: '2px' }}>
                    {selectedPoView.delivery_date || '—'}
                  </div>
                </div>
                <div style={{ background: '#F0FDF4', padding: '14px', borderRadius: '12px', border: '1px solid #BBF7D0' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#15803D', textTransform: 'uppercase' }}>Total Approved Value</span>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: '#166534', marginTop: '2px' }}>
                    ₹{Number(selectedPoView.total_amount).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {selectedPoView.notes && (
                <div style={{ background: '#FFFBEB', padding: '12px 14px', borderRadius: '10px', border: '1px solid #FDE68A', fontSize: '12px', color: '#92400E' }}>
                  <b>Payment Terms: </b>{selectedPoView.notes}
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <div>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Digital Authorization:</span>
                  <div style={{ fontWeight: 800, color: '#0F172A' }}>{selectedPoView.approval_by || 'Mohit Patidar (Owner)'}</div>
                </div>
                <span className="glass-pill" style={{ padding: '4px 12px', fontSize: '11.5px', fontWeight: 800, color: '#10B981', background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: '9999px' }}>
                  Status: {selectedPoView.status}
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
                onClick={() => setSelectedPoView(null)}
                className="btn-dubai-gold"
                style={{ padding: '9px 20px', fontSize: '12px', fontWeight: 800, borderRadius: '9999px', cursor: 'pointer' }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
