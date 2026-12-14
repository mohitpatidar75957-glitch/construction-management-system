import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Send, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  MessageSquare, 
  Mail, 
  Smartphone, 
  ShieldCheck,
  IndianRupee,
  Layers,
  Building2,
  PackageX,
  Search,
  Filter,
  Check,
  Trash2,
  Plus,
  ArrowRight,
  ArrowLeft,
  TrendingUp,
  X
} from 'lucide-react';
import { api, DEFAULT_NOTIFICATIONS, DEFAULT_PROJECTS } from '../../api/client';
import FiveItemSelect from '../common/FiveItemSelect';
import { auditService } from '../../services/auditService';

export default function NotificationsView() {
  const [notifications, setNotifications] = useState([]);
  const [projects, setProjects] = useState(DEFAULT_PROJECTS);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL', 'PAYMENT', 'PROJECT_UPDATE', 'MATERIAL_SHORTAGE'
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [showDispatchModal, setShowDispatchModal] = useState(false);

  // New Notification Dispatch Form
  const [dispatchForm, setDispatchForm] = useState({
    category: 'PAYMENT',
    title: '',
    message: '',
    site: 'Skyline Commercial Hub (Project A)',
    amount: '',
    current_stock: '',
    min_threshold: '',
    progress: '',
    channel: 'WHATSAPP & SMS',
    recipient: 'Er. Mohit Patidar (Director)'
  });

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4500);
  };

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await api.getNotifications();
      const baseList = Array.isArray(data) ? data : [];
      try {
        const storedUser = JSON.parse(localStorage.getItem('sitepilot_user') || 'null');
        const cid = storedUser?.company_id || 30001;
        if (cid) {
          const apiBase = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
            ? 'http://localhost:5000/api'
            : 'https://construction-management-system-6gn3.onrender.com/api';
          const compRes = await fetch(`${apiBase}/companies`).then(r => r.ok ? r.json() : []).catch(() => []);
          const myComp = Array.isArray(compRes) ? compRes.find(c => Number(c.id) === Number(cid)) : null;
          if (myComp) {
            if (Number(myComp.project_count || 0) >= Number(myComp.max_projects || 10)) {
              baseList.unshift({
                id: 'limit-projects',
                type: 'PROJECT_UPDATE',
                title: `Project Limit Reached (${myComp.project_count}/${myComp.max_projects})`,
                message: `Your company "${myComp.company_name}" has reached its maximum project limit (${myComp.max_projects}). Please contact Master Admin to upgrade your plan.`,
                project_name: myComp.company_name,
                time_ago: 'Live Alert',
                status: 'UNREAD'
              });
            }
            if (Number(myComp.user_count || 0) >= Number(myComp.max_users || 25)) {
              baseList.unshift({
                id: 'limit-users',
                type: 'PROJECT_UPDATE',
                title: `User Limit Reached (${myComp.user_count}/${myComp.max_users})`,
                message: `Your company "${myComp.company_name}" has reached its maximum user limit (${myComp.max_users}). Please contact Master Admin to upgrade your plan.`,
                project_name: myComp.company_name,
                time_ago: 'Live Alert',
                status: 'UNREAD'
              });
            }
          }
        }
      } catch (_) {}
      setNotifications(baseList);
    } catch (err) {
      console.error('Error loading notifications:', err);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
    api.getProjects().then(p => { if (Array.isArray(p) && p.length > 0) setProjects(p); }).catch(() => {});
  }, []);

  const handleMarkAsRead = async (id) => {
    await api.markNotificationRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    showToast('Notification marked as read.');
  };

  const handleMarkAllRead = async () => {
    await api.markAllNotificationsRead();
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    showToast('All notifications marked as read.');
  };

  const handleDelete = async (id) => {
    await api.deleteNotification(id);
    setNotifications(prev => prev.filter(n => n.id !== id));
    showToast('Notification removed from log.');
  };

  const handleDispatchSubmit = async (e) => {
    e.preventDefault();
    if (!dispatchForm.title || !dispatchForm.message) {
      alert('Please enter a title and message for the alert.');
      return;
    }

    let severity = 'INFO';
    if (dispatchForm.category === 'MATERIAL_SHORTAGE') severity = 'DANGER';
    if (dispatchForm.category === 'PAYMENT') severity = 'SUCCESS';
    if (dispatchForm.category === 'PROJECT_UPDATE') severity = 'INFO';

    const newAlert = {
      ...dispatchForm,
      severity
    };

    await api.createNotification(newAlert);
    await loadNotifications();
    auditService.log(`Dispatched Automated Broadcast: "${newAlert.title}" via ${newAlert.channel}`);
    setShowDispatchModal(false);
    showToast(`Instant alert transmitted via ${dispatchForm.channel}!`);

    // Reset Form
    setDispatchForm({
      category: 'PAYMENT',
      title: '',
      message: '',
      site: 'Skyline Commercial Hub (Project A)',
      amount: '',
      current_stock: '',
      min_threshold: '',
      progress: '',
      channel: 'WHATSAPP & SMS',
      recipient: 'Er. Mohit Patidar (Director)'
    });
  };

  // Quick Dispatch Helpers for standard events
  const triggerQuickShortageAlert = async () => {
    const alertData = {
      category: 'MATERIAL_SHORTAGE',
      type: 'STOCK_CRITICAL',
      severity: 'DANGER',
      title: 'URGENT: UltraTech 53G Cement Re-order Needed',
      message: 'Stock at Skyline Hub dropped below 300 Bags threshold (Current: 180 Bags). Pouring for 6th floor columns scheduled tomorrow at risk.',
      site: 'Skyline Commercial Hub (Project A)',
      current_stock: '180 Bags',
      min_threshold: '300 Bags',
      channel: 'WHATSAPP & APP PUSH',
      recipient: 'Er. Ankit Sharma & UltraTech Depot'
    };
    await api.createNotification(alertData);
    await loadNotifications();
    auditService.log(`Triggered Material Shortage Alert: "${alertData.title}"`);
    showToast('🚨 Cement shortage alert broadcasted to site incharge & supplier!');
  };

  const triggerQuickPaymentAlert = async () => {
    const alertData = {
      category: 'PAYMENT',
      type: 'PAYMENT_RECEIVED',
      severity: 'SUCCESS',
      title: 'Customer Payment Confirmed: ₹25,00,000 Received',
      message: 'Skyline Infra Corp credited ₹25 Lakhs via RTGS UTR #HDFC098218 towards 8th Floor Milestone RA Bill #05.',
      site: 'Skyline Commercial Hub (Project A)',
      amount: '₹25,00,000',
      channel: 'SMS & WHATSAPP',
      recipient: 'Accounts & Er. Mohit Patidar'
    };
    await api.createNotification(alertData);
    await loadNotifications();
    auditService.log(`Simulated Inward Payment Receipt Alert: ₹25,00,000 from Skyline Infra`);
    showToast('💰 Payment receipt alert recorded and sent via WhatsApp!');
  };

  const triggerQuickProjectAlert = async () => {
    const alertData = {
      category: 'PROJECT_UPDATE',
      type: 'MILESTONE_PROGRESS',
      severity: 'INFO',
      title: 'Project Milestone Achieved: Superstructure 70%',
      message: 'Grand Horizon Enclave completed external brick masonry on south elevation. Daily labor turnout recorded at 48 workers.',
      site: 'Grand Horizon Enclave (Project B)',
      progress: '70%',
      channel: 'SYSTEM & EMAIL',
      recipient: 'Client & Executive Management'
    };
    await api.createNotification(alertData);
    await loadNotifications();
    auditService.log(`Dispatched Milestone Update: Superstructure 70% at Grand Horizon`);
    showToast('🏗️ Milestone update notification dispatched!');
  };

  // Filtered Notifications
  const filteredNotifications = notifications.filter(n => {
    if (activeTab !== 'ALL' && n.category !== activeTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (n.title || '').toLowerCase().includes(q);
      const matchMsg = (n.message || '').toLowerCase().includes(q);
      const matchSite = (n.site || '').toLowerCase().includes(q);
      const matchRecipient = (n.recipient || '').toLowerCase().includes(q);
      if (!matchTitle && !matchMsg && !matchSite && !matchRecipient) return false;
    }
    return true;
  });

  // Calculate stats
  const unreadCount = notifications.filter(n => !n.read).length;
  const paymentCount = notifications.filter(n => n.category === 'PAYMENT').length;
  const projectCount = notifications.filter(n => n.category === 'PROJECT_UPDATE').length;
  const shortageCount = notifications.filter(n => n.category === 'MATERIAL_SHORTAGE').length;

  // Full-page view for Dispatch Broadcast Alert
  if (showDispatchModal) {
    return (
      <div className="module-view-container animate-fade-in" style={{ paddingBottom: '60px', width: '100%' }}>
        {/* Toast Notification */}
        {toastMsg && (
          <div style={{
            position: 'fixed',
            top: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 9999,
            background: 'linear-gradient(135deg, #0F172A, #1E293B)',
            color: '#FFFFFF',
            padding: '14px 24px',
            borderRadius: '16px',
            border: '1.5px solid rgba(255, 255, 255, 0.4)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.35)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '13px',
            fontWeight: 600,
            whiteSpace: 'nowrap'
          }}>
            <CheckCircle2 size={18} color="#10B981" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Top Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '14px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              type="button"
              onClick={() => setShowDispatchModal(false)}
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
                background: '#FFFFFF',
                border: '1.5px solid #CBD5E1',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Alerts & Notifications</span>
            </button>
            <div>
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Dispatch Automated Broadcast Alert
              </h2>
              <p style={{ fontSize: '12.5px', color: '#64748B', margin: '2px 0 0 0' }}>
                Transmit live event notifications via WhatsApp Cloud API, SMS Gateway & In-App Push
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowDispatchModal(false)}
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

        {/* 2-Column Full-Page Form & Live Broadcast Preview Grid */}
        <form onSubmit={handleDispatchSubmit} style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 0.8fr)',
          gap: '24px',
          alignItems: 'stretch',
          width: '100%'
        }}>
          {/* Left Column: Form Controls */}
          <div className="dubai-card" style={{
            padding: '26px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            background: '#FFFFFF',
            borderRadius: '20px',
            border: '1px solid rgba(226, 232, 240, 0.9)',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  NOTIFICATION CATEGORY *
                </label>
                <FiveItemSelect
                  value={dispatchForm.category}
                  onChange={(val) => setDispatchForm({ ...dispatchForm, category: val })}
                  options={[
                    { value: 'PAYMENT', label: 'Payment Alert (RA Bill / Payout / Deposit)' },
                    { value: 'PROJECT_UPDATE', label: 'Project Update (Milestone / DPR / Schedule)' },
                    { value: 'MATERIAL_SHORTAGE', label: 'Material Shortage (Low Inventory Warning)' }
                  ]}
                  placeholder="Select Category"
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
                  CONSTRUCTION PROJECT SITE *
                </label>
                <FiveItemSelect
                  value={dispatchForm.site}
                  onChange={(val) => setDispatchForm({ ...dispatchForm, site: val })}
                  options={projects.map(p => ({
                    value: p.project_name,
                    label: p.project_name
                  }))}
                  placeholder="Select Site"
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

            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                ALERT SUBJECT / HEADLINE *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. UltraTech Cement Re-order Needed Immediately"
                value={dispatchForm.title}
                onChange={(e) => setDispatchForm({ ...dispatchForm, title: e.target.value })}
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

            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                DETAILED BROADCAST MESSAGE *
              </label>
              <textarea
                rows="4"
                required
                placeholder="e.g. Stock at Skyline Hub dropped below 300 Bags threshold (Current: 180 Bags). Re-order approved."
                value={dispatchForm.message}
                onChange={(e) => setDispatchForm({ ...dispatchForm, message: e.target.value })}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: '12px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 500,
                  color: '#0F172A',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
            </div>

            {/* Dynamic Context Fields */}
            {dispatchForm.category === 'PAYMENT' && (
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  PAYMENT AMOUNT (₹ INR)
                </label>
                <input
                  type="text"
                  placeholder="e.g. ₹25,00,000"
                  value={dispatchForm.amount}
                  onChange={(e) => setDispatchForm({ ...dispatchForm, amount: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '12px',
                    border: '1.5px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#059669',
                    outline: 'none'
                  }}
                />
              </div>
            )}

            {dispatchForm.category === 'MATERIAL_SHORTAGE' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    CURRENT STOCK LEVEL
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 180 Bags"
                    value={dispatchForm.current_stock}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, current_stock: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#DC2626',
                      outline: 'none'
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    MINIMUM THRESHOLD
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 300 Bags"
                    value={dispatchForm.min_threshold}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, min_threshold: e.target.value })}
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
              </div>
            )}

            {dispatchForm.category === 'PROJECT_UPDATE' && (
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  COMPLETION / MILESTONE PROGRESS (%)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 70%"
                  value={dispatchForm.progress}
                  onChange={(e) => setDispatchForm({ ...dispatchForm, progress: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '12px',
                    border: '1.5px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#2563EB',
                    outline: 'none'
                  }}
                />
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  BROADCAST CHANNELS
                </label>
                <FiveItemSelect
                  value={dispatchForm.channel}
                  onChange={(val) => setDispatchForm({ ...dispatchForm, channel: val })}
                  options={[
                    { value: 'WHATSAPP & SMS', label: 'WhatsApp & SMS Direct Dispatch' },
                    { value: 'WHATSAPP ONLY', label: 'WhatsApp Cloud API Only' },
                    { value: 'SMS ONLY', label: 'SMS Gateway Only (DLT Route)' },
                    { value: 'SYSTEM & EMAIL', label: 'In-App Push & Email Digest' }
                  ]}
                  placeholder="Select Channel"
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
                  TARGET RECIPIENT
                </label>
                <input
                  type="text"
                  placeholder="e.g. Er. Mohit Patidar & Site Engineers"
                  value={dispatchForm.recipient}
                  onChange={(e) => setDispatchForm({ ...dispatchForm, recipient: e.target.value })}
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
            </div>
          </div>

          {/* Right Column: Live Broadcast Preview Card */}
          <div className="dubai-card" style={{
            padding: '26px 28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: '#FFFFFF',
            borderRadius: '20px',
            border: '1px solid rgba(226, 232, 240, 0.9)',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  LIVE BROADCAST TELEMETRY PREVIEW
                </span>
                <span style={{
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  background: dispatchForm.category === 'PAYMENT' ? '#DCFCE7' : dispatchForm.category === 'MATERIAL_SHORTAGE' ? '#FEE2E2' : '#DBEAFE',
                  color: dispatchForm.category === 'PAYMENT' ? '#15803D' : dispatchForm.category === 'MATERIAL_SHORTAGE' ? '#B91C1C' : '#1D4ED8',
                  fontSize: '11px',
                  fontWeight: 800
                }}>
                  {dispatchForm.category}
                </span>
              </div>

              <div style={{
                background: '#F8FAFC',
                border: '1.5px solid #E2E8F0',
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                marginBottom: '20px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Building2 size={15} color="#2563EB" />
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>
                    {dispatchForm.site}
                  </span>
                </div>

                <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                  {dispatchForm.title || 'Untitled Notification'}
                </h4>

                <p style={{ margin: 0, fontSize: '12.5px', color: '#475569', lineHeight: 1.5 }}>
                  {dispatchForm.message || 'Enter detailed broadcast message to preview output...'}
                </p>

                {dispatchForm.amount && (
                  <div style={{
                    padding: '8px 12px',
                    borderRadius: '10px',
                    background: '#ECFDF5',
                    color: '#065F46',
                    fontSize: '13px',
                    fontWeight: 800,
                    width: 'fit-content'
                  }}>
                    💰 Disbursed Amount: {dispatchForm.amount}
                  </div>
                )}

                {dispatchForm.current_stock && (
                  <div style={{
                    padding: '8px 12px',
                    borderRadius: '10px',
                    background: '#FEF2F2',
                    color: '#991B1B',
                    fontSize: '12.5px',
                    fontWeight: 800,
                    width: 'fit-content'
                  }}>
                    🚨 Current: {dispatchForm.current_stock} (Min: {dispatchForm.min_threshold || 'N/A'})
                  </div>
                )}

                {dispatchForm.progress && (
                  <div style={{
                    padding: '8px 12px',
                    borderRadius: '10px',
                    background: '#EFF6FF',
                    color: '#1E40AF',
                    fontSize: '12.5px',
                    fontWeight: 800,
                    width: 'fit-content'
                  }}>
                    📈 Milestone: {dispatchForm.progress} Completed
                  </div>
                )}

                <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
                  <span>Via: <b>{dispatchForm.channel}</b></span>
                  <span>To: <b>{dispatchForm.recipient}</b></span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => setShowDispatchModal(false)}
                style={{
                  flex: '0 0 110px',
                  padding: '13px 18px',
                  borderRadius: '12px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#475569',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                style={{
                  flex: 1,
                  padding: '13px 24px',
                  borderRadius: '12px',
                  border: 'none',
                  background: '#0F172A',
                  color: '#FFFFFF',
                  fontSize: '13.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 16px rgba(15, 23, 42, 0.25)'
                }}
              >
                <Send size={16} />
                <span>Transmit Live Broadcast</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="module-view-container animate-fade-in" style={{ width: '100%' }}>
      {/* Toast Notification */}
      {toastMsg && (
        <div style={{
          position: 'fixed',
          top: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          background: 'linear-gradient(135deg, #0F172A, #1E293B)',
          color: '#FFFFFF',
          padding: '14px 24px',
          borderRadius: '16px',
          border: '1.5px solid rgba(255, 255, 255, 0.4)',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.35)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '13px',
          fontWeight: 600,
          whiteSpace: 'nowrap'
        }}>
          <CheckCircle2 size={18} color="#10B981" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header Row */}
      <div className="module-header-row">
        <div>
          <h2 className="module-title">Automated Notifications <span className="amp">&</span> Alerts Engine</h2>
          <p className="module-subtitle">
            Real-time automated broadcasts for customer payments, project milestone progress <span className="amp">&</span> inventory material shortages
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {unreadCount > 0 && (
            <button 
              type="button" 
              onClick={handleMarkAllRead}
              className="glass-pill"
              style={{ 
                padding: '8px 16px', 
                fontSize: '12px', 
                fontWeight: 700, 
                color: '#2563EB', 
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <Check size={15} style={{ flexShrink: 0 }} />
              <span style={{ lineHeight: 1 }}>Mark All Read ({unreadCount})</span>
            </button>
          )}

          <button className="btn-dubai-gold" onClick={() => setShowDispatchModal(true)}>
            <Plus size={16} />
            <span>Dispatch Broadcast Alert</span>
          </button>
        </div>
      </div>

      {/* KPI Cards: The 3 Core Pillars (Payments, Project Updates, Material Shortages) */}
      <div className="financial-kpi-grid">
        {/* Pillar 1: Payment Notifications */}
        <div 
          onClick={() => setActiveTab(activeTab === 'PAYMENT' ? 'ALL' : 'PAYMENT')}
          className="dubai-card fin-stat-card"
          style={{ cursor: 'pointer', border: activeTab === 'PAYMENT' ? '2px solid #10B981' : undefined }}
        >
          <div className="fin-card-top">
            <span className="fin-label">Payment Alerts</span>
            <span className="fin-icon-pill icon-green"><IndianRupee size={18} /></span>
          </div>
          <div className="fin-val text-green">{paymentCount} Payout & RA Bills</div>
          <div className="fin-sub">Inward customer deposits & supplier advice</div>
        </div>

        {/* Pillar 2: Project Updates */}
        <div 
          onClick={() => setActiveTab(activeTab === 'PROJECT_UPDATE' ? 'ALL' : 'PROJECT_UPDATE')}
          className="dubai-card fin-stat-card"
          style={{ cursor: 'pointer', border: activeTab === 'PROJECT_UPDATE' ? '2px solid #2563EB' : undefined }}
        >
          <div className="fin-card-top">
            <span className="fin-label">Project Updates</span>
            <span className="fin-icon-pill icon-cyan"><TrendingUp size={18} /></span>
          </div>
          <div className="fin-val text-cyan">{projectCount} Milestone Logs</div>
          <div className="fin-sub">DPR verification & site completion telemetry</div>
        </div>

        {/* Pillar 3: Material Shortages */}
        <div 
          onClick={() => setActiveTab(activeTab === 'MATERIAL_SHORTAGE' ? 'ALL' : 'MATERIAL_SHORTAGE')}
          className="dubai-card fin-stat-card"
          style={{ cursor: 'pointer', border: activeTab === 'MATERIAL_SHORTAGE' ? '2px solid #EF4444' : undefined }}
        >
          <div className="fin-card-top">
            <span className="fin-label">Material Shortages</span>
            <span className="fin-icon-pill icon-red"><PackageX size={18} /></span>
          </div>
          <div className="fin-val text-rose">{shortageCount} Critical Shortages</div>
          <div className="fin-sub">Below min re-order stock threshold</div>
        </div>

        {/* Gateway Health */}
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Multi-Channel Gateway</span>
            <span className="fin-icon-pill icon-gold"><MessageSquare size={18} /></span>
          </div>
          <div className="fin-val">WhatsApp & SMS Live</div>
          <div className="fin-sub">Meta Cloud API & Telecom DLT Verified</div>
        </div>
      </div>

      {/* Quick Action Simulation Buttons */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.7)',
        padding: '14px 20px',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.9)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bell size={16} color="#2563EB" />
          <span>Broadcast Testing: Trigger Immediate Event Alerts:</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={triggerQuickPaymentAlert}
            style={{
              padding: '6px 14px',
              borderRadius: '9999px',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              background: '#ECFDF5',
              color: '#065F46',
              fontSize: '11.5px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <IndianRupee size={12} />
            <span>+ Simulate Payment Received</span>
          </button>

          <button
            type="button"
            onClick={triggerQuickProjectAlert}
            style={{
              padding: '6px 14px',
              borderRadius: '9999px',
              border: '1px solid rgba(37, 99, 235, 0.35)',
              background: '#EFF6FF',
              color: '#1D4ED8',
              fontSize: '11.5px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Building2 size={12} />
            <span>+ Simulate Project Update</span>
          </button>

          <button
            type="button"
            onClick={triggerQuickShortageAlert}
            style={{
              padding: '6px 14px',
              borderRadius: '9999px',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              background: '#FEF2F2',
              color: '#991B1B',
              fontSize: '11.5px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <PackageX size={12} />
            <span>+ Trigger Material Shortage</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '14px',
        flexWrap: 'wrap'
      }}>
        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            onClick={() => setActiveTab('ALL')}
            style={{
              padding: '8px 16px',
              borderRadius: '9999px',
              border: activeTab === 'ALL' ? '1.5px solid #2563EB' : '1px solid rgba(255, 255, 255, 0.7)',
              background: activeTab === 'ALL' ? '#0F172A' : 'rgba(255, 255, 255, 0.65)',
              color: activeTab === 'ALL' ? '#FFFFFF' : '#334155',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: activeTab === 'ALL' ? '0 4px 12px rgba(15, 23, 42, 0.15)' : 'none'
            }}
          >
            All Alerts ({notifications.length})
          </button>

          <button
            onClick={() => setActiveTab('PAYMENT')}
            style={{
              padding: '8px 16px',
              borderRadius: '9999px',
              border: activeTab === 'PAYMENT' ? '1.5px solid #10B981' : '1px solid rgba(255, 255, 255, 0.7)',
              background: activeTab === 'PAYMENT' ? '#065F46' : 'rgba(255, 255, 255, 0.65)',
              color: activeTab === 'PAYMENT' ? '#FFFFFF' : '#065F46',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: activeTab === 'PAYMENT' ? '0 4px 12px rgba(6, 95, 70, 0.2)' : 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>💰 Payment Alerts</span>
            <span style={{ background: 'rgba(255,255,255,0.25)', padding: '1px 6px', borderRadius: '9999px', fontSize: '10px' }}>
              {paymentCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('PROJECT_UPDATE')}
            style={{
              padding: '8px 16px',
              borderRadius: '9999px',
              border: activeTab === 'PROJECT_UPDATE' ? '1.5px solid #2563EB' : '1px solid rgba(255, 255, 255, 0.7)',
              background: activeTab === 'PROJECT_UPDATE' ? '#1E40AF' : 'rgba(255, 255, 255, 0.65)',
              color: activeTab === 'PROJECT_UPDATE' ? '#FFFFFF' : '#1E40AF',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: activeTab === 'PROJECT_UPDATE' ? '0 4px 12px rgba(30, 64, 175, 0.2)' : 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>🏗️ Project Updates</span>
            <span style={{ background: 'rgba(255,255,255,0.25)', padding: '1px 6px', borderRadius: '9999px', fontSize: '10px' }}>
              {projectCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('MATERIAL_SHORTAGE')}
            style={{
              padding: '8px 16px',
              borderRadius: '9999px',
              border: activeTab === 'MATERIAL_SHORTAGE' ? '1.5px solid #EF4444' : '1px solid rgba(239, 68, 68, 0.3)',
              background: activeTab === 'MATERIAL_SHORTAGE' ? '#991B1B' : '#FEF2F2',
              color: activeTab === 'MATERIAL_SHORTAGE' ? '#FFFFFF' : '#991B1B',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: activeTab === 'MATERIAL_SHORTAGE' ? '0 4px 12px rgba(153, 27, 27, 0.2)' : 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>🚨 Material Shortages</span>
            <span style={{ background: 'rgba(255,255,255,0.25)', padding: '1px 6px', borderRadius: '9999px', fontSize: '10px' }}>
              {shortageCount}
            </span>
          </button>
        </div>

        {/* Search Bar */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={14} style={{ position: 'absolute', left: '12px', color: '#64748B' }} />
          <input
            type="text"
            placeholder="Search payments, updates, materials..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              padding: '8px 14px 8px 34px',
              borderRadius: '12px',
              border: '1px solid rgba(203, 213, 225, 0.8)',
              background: 'rgba(255, 255, 255, 0.85)',
              fontSize: '12px',
              color: '#0F172A',
              outline: 'none',
              width: '260px'
            }}
          />
        </div>
      </div>

      {/* Main Notifications Feed */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {filteredNotifications.length === 0 ? (
          <div className="dubai-card" style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
            <Bell size={36} color="#94A3B8" style={{ margin: '0 auto 10px auto' }} />
            <div style={{ fontSize: '14px', fontWeight: 700 }}>No notifications found matching this category</div>
            <div style={{ fontSize: '12px', marginTop: '4px' }}>All construction sites and inventory levels are within normal limits.</div>
          </div>
        ) : (
          filteredNotifications.map(item => {
            const isPayment = item.category === 'PAYMENT';
            const isShortage = item.category === 'MATERIAL_SHORTAGE';
            const isProject = item.category === 'PROJECT_UPDATE';

            return (
              <div
                key={item.id}
                className="dubai-card animate-fade-in"
                style={{
                  padding: '18px 22px',
                  borderRadius: '18px',
                  background: item.read ? 'rgba(255, 255, 255, 0.72)' : 'rgba(255, 255, 255, 0.95)',
                  borderLeft: isShortage 
                    ? '4px solid #EF4444' 
                    : isPayment 
                      ? '4px solid #10B981' 
                      : '4px solid #2563EB',
                  boxShadow: item.read 
                    ? '0 6px 18px rgba(10, 25, 70, 0.04)' 
                    : '0 10px 28px rgba(10, 25, 70, 0.08)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '16px',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', flex: 1 }}>
                  {/* Category Leading Icon */}
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    background: isShortage 
                      ? '#FEE2E2' 
                      : isPayment 
                        ? '#DCFCE7' 
                        : '#DBEAFE',
                    color: isShortage 
                      ? '#DC2626' 
                      : isPayment 
                        ? '#16A34A' 
                        : '#2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.05)'
                  }}>
                    {isShortage && <PackageX size={22} />}
                    {isPayment && <IndianRupee size={22} />}
                    {isProject && <TrendingUp size={22} />}
                    {!isShortage && !isPayment && !isProject && <Bell size={22} />}
                  </div>

                  {/* Body Content */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span className={`status-tag ${
                        isShortage ? 'tag-red' : 
                        (isPayment && (item.type === 'PAYMENT_RECEIVED' || (item.title || '').toLowerCase().includes('received'))) ? 'tag-green' :
                        isPayment ? 'tag-amber' : 
                        'tag-cyan'
                      }`}>
                        {isShortage ? 'MATERIAL SHORTAGE' : 
                         (isPayment && (item.type === 'PAYMENT_RECEIVED' || (item.title || '').toLowerCase().includes('received'))) ? 'INWARD PAYMENT RECEIVED' :
                         isPayment ? 'OUTWARD VENDOR PAYOUT' : 
                         'PROJECT MILESTONE'}
                      </span>
                      
                      <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                        {item.site}
                      </span>

                      <span style={{ fontSize: '11px', color: '#94A3B8' }}>•</span>

                      <span style={{ fontSize: '11px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} /> {item.time}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '14.5px', fontWeight: 800, color: '#0F172A', margin: '6px 0 4px 0' }}>
                      {item.title}
                    </h3>

                    <p style={{ fontSize: '13px', color: '#334155', margin: 0, lineHeight: 1.5 }}>
                      {item.message}
                    </p>

                    {/* Metadata Pill Highlights */}
                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                      {item.amount && (
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '8px',
                          background: (item.type === 'PAYMENT_RECEIVED' || (item.title || '').toLowerCase().includes('received')) ? '#ECFDF5' : '#FFFBEB',
                          color: (item.type === 'PAYMENT_RECEIVED' || (item.title || '').toLowerCase().includes('received')) ? '#065F46' : '#92400E',
                          fontSize: '12px',
                          fontWeight: 800,
                          border: (item.type === 'PAYMENT_RECEIVED' || (item.title || '').toLowerCase().includes('received')) ? '1px solid #A7F3D0' : '1px solid #FDE68A'
                        }}>
                          {(item.type === 'PAYMENT_RECEIVED' || (item.title || '').toLowerCase().includes('received')) ? '💰 Received: ' : '💳 Payout: '}
                          {item.amount}
                        </span>
                      )}

                      {item.current_stock && (
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '8px',
                          background: '#FEF2F2',
                          color: '#991B1B',
                          fontSize: '12px',
                          fontWeight: 800,
                          border: '1px solid #FECACA'
                        }}>
                          🚨 Current Stock: {item.current_stock} (Min: {item.min_threshold})
                        </span>
                      )}

                      {item.progress && (
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '8px',
                          background: '#EFF6FF',
                          color: '#1E40AF',
                          fontSize: '12px',
                          fontWeight: 800,
                          border: '1px solid #BFDBFE'
                        }}>
                          📈 Milestone: {item.progress} Completed
                        </span>
                      )}

                      <span style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MessageSquare size={12} color="#2563EB" />
                        <span>Channel: <b>{item.channel}</b></span>
                      </span>

                      <span style={{ fontSize: '11px', color: '#64748B' }}>
                        Recipient: <b>{item.recipient}</b>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Action Buttons */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
                  {!item.read ? (
                    <button
                      type="button"
                      onClick={() => handleMarkAsRead(item.id)}
                      title="Mark as Read"
                      style={{
                        padding: '7px 12px',
                        borderRadius: '10px',
                        border: '1.5px solid #10B981',
                        background: '#ECFDF5',
                        color: '#059669',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        transition: 'all 0.15s ease',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      <CheckCircle2 size={13} color="#10B981" />
                      <span>Mark Read</span>
                    </button>
                  ) : (
                    <span
                      style={{
                        padding: '6px 10px',
                        borderRadius: '8px',
                        background: '#F1F5F9',
                        color: '#64748B',
                        fontSize: '11px',
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      <Check size={12} />
                      <span>Read</span>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    title="Dismiss Notification"
                    style={{
                      padding: '7px 9px',
                      borderRadius: '10px',
                      border: '1px solid #FECACA',
                      background: '#FEF2F2',
                      color: '#DC2626',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = '#DC2626';
                      e.currentTarget.style.color = '#FFFFFF';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = '#FEF2F2';
                      e.currentTarget.style.color = '#DC2626';
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
