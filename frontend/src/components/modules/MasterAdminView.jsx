import React, { useState, useEffect } from 'react';
import { Building2, Plus, RefreshCw, ShieldCheck, AlertCircle, CheckCircle2, IndianRupee, Calendar, LogOut, Pencil, Trash2, CreditCard, LayoutDashboard, Bell } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useAuth } from '../../context/AuthContext';

export default function MasterAdminView({ onBack }) {
  const { user, isSuperAdmin, logout } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [payments, setPayments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [adminProfile, setAdminProfile] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('saas_admin_profile'));
      if (saved && saved.companyName) return saved;
    } catch {}
    return {
      companyName: 'SitePilot Construction ERP',
      ownerName: 'Master Admin',
      email: 'support@sitepilot.in',
      address: 'Indore, Madhya Pradesh',
      gstin: '23AAACS1234F1Z5'
    };
  });
  const [profileForm, setProfileForm] = useState(adminProfile);
  const [masterAuditLogs, setMasterAuditLogs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('master_admin_audit_logs') || '[]'); } catch { return []; }
  });
  const logMasterAction = (action, companyName) => {
    const entry = {
      id: Date.now(),
      action,
      company: companyName,
      admin: user?.email || 'master@sitepilot.in',
      time: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    };
    setMasterAuditLogs(prev => {
      const next = [entry, ...prev].slice(0, 100);
      try { localStorage.setItem('master_admin_audit_logs', JSON.stringify(next)); } catch {}
      return next;
    });
  };
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [adminSection, setAdminSection] = useState('DASHBOARD'); // 'DASHBOARD' | 'ALL' | 'ACTIVE' | 'EXPIRED' | 'PLANS' | 'ADD'
  const [monthlyPrice, setMonthlyPrice] = useState(() => Number(localStorage.getItem('saas_monthly_price')) || 2999);
  const [yearlyPrice, setYearlyPrice] = useState(() => Number(localStorage.getItem('saas_yearly_price')) || 29999);
  const [renewModal, setRenewModal] = useState(null);
  const [reminderSettings, setReminderSettings] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('saas_auto_reminder_settings'));
      return saved || { enable7Day: true, enable1Day: true, whatsappEnabled: true, emailEnabled: true };
    } catch {
      return { enable7Day: true, enable1Day: true, whatsappEnabled: true, emailEnabled: true };
    }
  });
  const [reminderLogs, setReminderLogs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('saas_auto_reminder_logs') || '[]'); } catch { return []; }
  });
  const [broadcastForm, setBroadcastForm] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('saas_broadcast_announcement'));
      return saved || { message: '', type: 'INFO', active: false };
    } catch {
      return { message: '', type: 'INFO', active: false };
    }
  });
  useEffect(() => {
    if (!Array.isArray(companies) || companies.length === 0) return;
    const todayStr = new Date().toISOString().split('T')[0];
    const todayMs = new Date(todayStr).getTime();
    let updatedLogs = [...reminderLogs];
    let changed = false;

    companies.forEach((c) => {
      if (c.status !== 'ACTIVE' || !c.expiry_date) return;
      const expStr = String(c.expiry_date).slice(0, 10);
      const daysLeft = Math.ceil((new Date(expStr).getTime() - todayMs) / (1000 * 60 * 60 * 24));
      const channels = [
        reminderSettings.whatsappEnabled ? 'WhatsApp' : null,
        reminderSettings.emailEnabled ? 'Email' : null
      ].filter(Boolean).join(' + ') || 'Alert';

      if (reminderSettings.enable7Day && daysLeft <= 7 && daysLeft > 1) {
        const key = `7D_${c.id}_${expStr}`;
        if (!updatedLogs.some(l => l.key === key)) {
          updatedLogs.unshift({
            key,
            company_id: c.id,
            company_name: c.company_name,
            owner_name: c.owner_name,
            type: '7-Day Before Expiry',
            channels,
            daysLeft,
            sentAt: new Date().toLocaleString('en-IN')
          });
          changed = true;
        }
      }
      if (reminderSettings.enable1Day && daysLeft <= 1 && daysLeft >= 0) {
        const key = `1D_${c.id}_${expStr}`;
        if (!updatedLogs.some(l => l.key === key)) {
          updatedLogs.unshift({
            key,
            company_id: c.id,
            company_name: c.company_name,
            owner_name: c.owner_name,
            type: '1-Day Urgent Expiry',
            channels,
            daysLeft,
            sentAt: new Date().toLocaleString('en-IN')
          });
          changed = true;
        }
      }
    });

    if (changed) {
      const trimmed = updatedLogs.slice(0, 50);
      setReminderLogs(trimmed);
      try { localStorage.setItem('saas_auto_reminder_logs', JSON.stringify(trimmed)); } catch {}
    }
  }, [companies, reminderSettings]);

  const toggleReminderSetting = (field) => {
    setReminderSettings(prev => {
      const next = { ...prev, [field]: !prev[field] };
      try { localStorage.setItem('saas_auto_reminder_settings', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const [modulesModal, setModulesModal] = useState(null);
  const [selectedModules, setSelectedModules] = useState([]);

  const ALL_ERP_MODULES = [
    { id: 'projects', label: 'Projects & Sites' },
    { id: 'daily_activity', label: 'Daily Site Activity / DPR' },
    { id: 'accounts', label: 'Accounts & Billing' },
    { id: 'staff_payroll', label: 'Staff & Payroll' },
    { id: 'labour', label: 'Labour Attendance' },
    { id: 'materials', label: 'Material Inventory' },
    { id: 'reports', label: 'Reports & Analytics' },
    { id: 'equipment', label: 'Equipment & Machinery' },
    { id: 'purchase_orders', label: 'Purchase Orders' },
    { id: 'vendors', label: 'Vendors & Suppliers' },
    { id: 'tasks_gantt', label: 'Tasks & Gantt' },
    { id: 'boq_estimates', label: 'BOQ & Estimates' },
    { id: 'quotations', label: 'Quotations & Proposals' },
    { id: 'approvals', label: 'Expense Approval Workflow' },
    { id: 'documents', label: 'Document Manager & NOCs' },
    { id: 'cashbook', label: 'Site Cash Book' },
    { id: 'daily_expenses', label: 'Daily Site Expenses' },
    { id: 'safety_quality', label: 'Safety Checklists & Snag List' },
    { id: 'customer_portal', label: 'Customer & Investor Portal' },
    { id: 'inquiries', label: 'Website Inquiries & Leads' },
    { id: 'team_whatsapp', label: 'Team WhatsApp Connect' },
    { id: 'notifications', label: 'Notifications (Alerts)' },
    { id: 'audit_backup', label: 'System Audit Log & Backups' }
  ];

  const openModulesModal = (company) => {
    setModulesModal(company);
    try {
      const saved = JSON.parse(localStorage.getItem(`saas_company_modules_${company.id}`));
      setSelectedModules(Array.isArray(saved) ? saved : ALL_ERP_MODULES.map(m => m.id));
    } catch {
      setSelectedModules(ALL_ERP_MODULES.map(m => m.id));
    }
  };
  const [editModal, setEditModal] = useState(null);
  const [resetPwdInput, setResetPwdInput] = useState('');
  const [deleteModal, setDeleteModal] = useState(null);
  const [receiptModal, setReceiptModal] = useState(null);
  const [toast, setToast] = useState({ msg: '', type: 'success' });

  const [form, setForm] = useState({
    company_name: '',
    owner_name: '',
    owner_email: '',
    owner_phone: '',
    owner_password: '',
    plan_type: 'MONTHLY',
    plan_amount: '2999',
    max_projects: '10',
    max_users: '25'
  });

  const apiBase = import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api`
    : (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'))
      ? 'http://localhost:5000/api'
      : 'https://construction-management-system-6gn3.onrender.com/api';

  const showFeedback = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: 'success' }), 4000);
  };

  const fetchCompanies = async (retries = 2) => {
    try {
      setLoading(true);
      const res = await fetch(`${apiBase}/companies`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setCompanies(data);
      }
      const payRes = await fetch(`${apiBase}/companies/payments`).catch(() => null);
      if (payRes && payRes.ok) {
        const payData = await payRes.json();
        if (Array.isArray(payData)) setPayments(payData);
      }
      setLoading(false);
    } catch (e) {
      if (retries > 0) {
        setTimeout(() => fetchCompanies(retries - 1), 1200);
        return;
      }
      setLoading(false);
      showFeedback('Failed to load companies: ' + e.message, 'error');
    }
  };

  useEffect(() => {
    fetchCompanies();
    const timer = setInterval(fetchCompanies, 30000);
    return () => clearInterval(timer);
  }, []);

  const handlePlanTypeChange = (plan) => {
    setForm({
      ...form,
      plan_type: plan,
      plan_amount: plan === 'YEARLY' ? String(yearlyPrice) : String(monthlyPrice)
    });
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await fetch(`${apiBase}/companies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add company');
      showFeedback(`${form.company_name} added with ${form.plan_type} plan!`);
      setAdminSection('ALL');
      setForm({
        company_name: '',
        owner_name: '',
        owner_email: '',
        owner_phone: '',
        plan_type: 'MONTHLY',
        plan_amount: '2999',
        max_projects: '10',
        max_users: '25'
      });
      fetchCompanies();
    } catch (err) {
      showFeedback(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleImpersonate = async (company) => {
    try {
      const currentMaster = localStorage.getItem('sitepilot_user');
      if (currentMaster) {
        localStorage.setItem('saas_master_backup_user', currentMaster);
      }
      let targetUser = null;
      try {
        const res = await fetch(`${apiBase}/companies/${company.id}/impersonate`, { method: 'POST' });
        if (res.ok) targetUser = await res.json();
      } catch {}
      if (!targetUser) {
        targetUser = {
          id: -Number(company.id),
          name: company.owner_name || 'Company Admin',
          email: company.owner_email || '',
          role: 'SUPER_ADMIN',
          roleTitle: 'Company Owner (Support View)',
          roleBadge: 'ADMIN',
          site: 'All Sites',
          avatar: 'CA',
          companyName: company.company_name,
          companyId: company.id,
          company_id: company.id,
          tenant_id: company.tenant_id || company.id,
          status: 'ACTIVE',
          customPermissions: [],
          impersonatedByMaster: true
        };
      }
      localStorage.setItem('sitepilot_user', JSON.stringify(targetUser));
      localStorage.setItem('company_id', String(company.id));
      if (company.tenant_id) localStorage.setItem('tenant_id', String(company.tenant_id));
      try {
        if (typeof addMasterAuditLog === 'function') {
          addMasterAuditLog('IMPERSONATE_COMPANY', company.company_name, `Logged in as ${targetUser.name}`);
        }
      } catch {}
      window.location.href = '/dashboard';
    } catch (err) {
      showFeedback('Impersonation failed: ' + err.message, 'error');
    }
  };

  const handleRenew = async (id, duration) => {
    try {
      const res = await fetch(`${apiBase}/companies/${id}/renew`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          duration,
          plan_amount: duration === 'YEARLY' ? yearlyPrice : monthlyPrice
        })
      });
      if (!res.ok) throw new Error('Renew failed');
      showFeedback(`Subscription renewed (${duration})!`);
      fetchCompanies();
    } catch (err) {
      showFeedback(err.message, 'error');
    }
  };

  const handleToggleStatus = async (company) => {
    const nextStatus = company.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      const res = await fetch(`${apiBase}/companies/${company.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (!res.ok) throw new Error('Status update failed');
      showFeedback(`${company.company_name} is now ${nextStatus}`);
      fetchCompanies();
    } catch (err) {
      showFeedback(err.message, 'error');
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editModal) return;
    try {
      const res = await fetch(`${apiBase}/companies/${editModal.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editModal)
      });
      if (!res.ok) throw new Error('Failed to update company');
      showFeedback(`${editModal.company_name} updated!`);
      setEditModal(null);
      fetchCompanies();
    } catch (err) {
      showFeedback(err.message, 'error');
    }
  };

  const handleResetPassword = async (id) => {
    if (!resetPwdInput.trim()) {
      showFeedback('Please enter a new password first.', 'error');
      return;
    }
    try {
      const res = await fetch(`${apiBase}/companies/${id}/reset-password`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ new_password: resetPwdInput.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Reset failed');
      setResetPwdInput('');
      showFeedback(data.message || 'Password updated successfully');
    } catch (err) {
      showFeedback(err.message, 'error');
    }
  };

  const handleDeleteCompany = async () => {
    if (!deleteModal) return;
    try {
      const res = await fetch(`${apiBase}/companies/${deleteModal.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      showFeedback(`${deleteModal.company_name} deleted`);
      setDeleteModal(null);
      fetchCompanies();
    } catch (err) {
      showFeedback(err.message, 'error');
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="module-view-container animate-fade-in" style={{ padding: '40px', textAlign: 'center' }}>
        <ShieldCheck size={48} color="#DC2626" style={{ margin: '0 auto 12px' }} />
        <h2 style={{ color: '#0F172A' }}>Access Restricted</h2>
        <p style={{ color: '#64748B' }}>Only Platform Super Admin can access the SaaS Master Admin Panel.</p>
      </div>
    );
  }

  const activeCount = companies.filter((c) => c.status === 'ACTIVE').length;
  const expiredOrSuspended = companies.filter((c) => c.status !== 'ACTIVE').length;
  const monthlyCompanies = companies.filter((c) => c.plan_type === 'MONTHLY');
  const yearlyCompanies = companies.filter((c) => c.plan_type === 'YEARLY');
  const monthlyRevenue = monthlyCompanies.reduce((sum, c) => sum + Number(c.plan_amount || 0), 0);
  const yearlyRevenue = yearlyCompanies.reduce((sum, c) => sum + Number(c.plan_amount || 0), 0);

  return (
    <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
      {/* Slim Icon-Only Glassmorphic Pill Sidebar (matches main website) */}
      <aside className="master-admin-sidebar" style={{
        width: '68px',
        height: 'calc(100vh - 32px)',
        position: 'fixed',
        top: '16px',
        left: '16px',
        zIndex: 40,
        flexShrink: 0,
        padding: '14px 10px',
        borderRadius: '9999px',
        background: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.7)',
        boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div
          title="SitePilot SaaS Master Admin"
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 14px rgba(37, 99, 235, 0.3)',
            marginBottom: '4px'
          }}
        >
          <ShieldCheck size={22} />
        </div>
        {[
          { id: 'DASHBOARD', label: 'SaaS Dashboard', Icon: LayoutDashboard },
          { id: 'ALL', label: 'All Companies', Icon: Building2 },
          { id: 'ACTIVE', label: 'Active Subscriptions', Icon: CheckCircle2 },
          { id: 'EXPIRED', label: 'Expired / Suspended', Icon: AlertCircle },
          { id: 'PLANS', label: 'Monthly & Yearly Plans', Icon: IndianRupee },
          { id: 'PAYMENTS', label: 'Billing & Payment History', Icon: CreditCard },
          { id: 'AUDIT', label: 'Master Admin Audit Log', Icon: ShieldCheck },
          { id: 'ADD', label: 'Add New Company', Icon: Plus }
        ].map((item) => {
          const IconComp = item.Icon;
          const isActive = adminSection === item.id;
          return (
            <button
              key={item.id}
              title={item.label}
              onClick={() => setAdminSection(item.id)}
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '14px',
                border: 'none',
                background: isActive ? '#EFF6FF' : 'transparent',
                color: isActive ? '#2563EB' : '#64748B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: isActive ? '0 4px 12px rgba(37, 99, 235, 0.12)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              <IconComp size={20} />
            </button>
          );
        })}
      </aside>

      <div className="module-view-container animate-fade-in master-admin-content" style={{ flex: 1, minWidth: 0, width: '100%', marginLeft: '84px', marginTop: '72px', height: 'calc(100vh - 88px)', overflowY: 'auto', paddingTop: '12px' }}>
      <style>{`
        @media (max-width: 640px) {
          .master-admin-sidebar { width: 54px !important; left: 8px !important; top: 8px !important; height: calc(100vh - 16px) !important; padding: 10px 6px !important; gap: 8px !important; overflow-y: auto !important; }
          .master-admin-topbar { left: 70px !important; right: 8px !important; top: 8px !important; flex-wrap: nowrap !important; justify-content: flex-end !important; border-radius: 9999px !important; padding: 7px 10px !important; gap: 6px !important; }
          .master-admin-topbar-brand { display: none !important; }
          .master-admin-content { margin-left: 66px !important; margin-top: 64px !important; height: calc(100vh - 72px) !important; padding: 8px !important; }
          .master-admin-content input, .master-admin-content select, .master-admin-content textarea { box-sizing: border-box !important; max-width: 100% !important; }
        }
      `}</style>
      {/* Glassmorphic Topbar (matches main website) */}
      <div className="master-admin-topbar" style={{
        position: 'fixed',
        top: '16px',
        left: '100px',
        right: '20px',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 18px',
        borderRadius: '9999px',
        background: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.7)',
        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
        marginBottom: '20px',
        gap: '12px',
        flexWrap: 'wrap'
      }}>
        <div className="master-admin-topbar-brand" style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#FFFFFF', padding: '6px 14px 6px 8px', borderRadius: '9999px', border: '1px solid #E2E8F0' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '9999px', background: '#0F172A', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 800 }}>
            MA
          </div>
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>Master Admin</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={fetchCompanies}
            title="Refresh"
            style={{ width: '36px', height: '36px', borderRadius: '9999px', border: '1px solid #E2E8F0', background: '#FFFFFF', color: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <RefreshCw size={15} />
          </button>
          {(() => {
            const expiryAlerts = companies.filter(c => {
              const daysLeft = c.expiry_date ? Math.ceil((new Date(c.expiry_date) - new Date()) / 86400000) : 999;
              const projLimitReached = Number(c.project_count || 0) >= Number(c.max_projects || 10);
              const userLimitReached = Number(c.user_count || 0) >= Number(c.max_users || 25);
              return daysLeft <= 7 || c.status === 'EXPIRED' || c.status === 'SUSPENDED' || projLimitReached || userLimitReached;
            });
            return (
              <button
                onClick={() => setAdminSection('EXPIRED')}
                title="Expiry Notifications"
                style={{ width: '36px', height: '36px', borderRadius: '9999px', border: '1px solid #E2E8F0', background: adminSection === 'EXPIRED' ? '#EFF6FF' : '#FFFFFF', color: adminSection === 'EXPIRED' ? '#2563EB' : '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative' }}
              >
                <Bell size={15} />
                {expiryAlerts.length > 0 && (
                  <span style={{ position: 'absolute', top: '-4px', right: '-4px', minWidth: '17px', height: '17px', borderRadius: '9999px', background: '#EF4444', color: '#FFFFFF', fontSize: '10px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', border: '2px solid #FFFFFF' }}>
                    {expiryAlerts.length}
                  </span>
                )}
              </button>
            );
          })()}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowProfileDropdown(prev => !prev)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '5px 12px 5px 6px',
                borderRadius: '9999px',
                border: '1px solid #E2E8F0',
                background: '#FFFFFF',
                color: '#0F172A',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              <span style={{ width: '26px', height: '26px', borderRadius: '9999px', background: '#0F172A', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 800 }}>
                {(adminProfile.ownerName || 'MA').slice(0, 2).toUpperCase()}
              </span>
              <span style={{ whiteSpace: 'nowrap' }}>{adminProfile.ownerName || 'Master Admin'}</span>
              <span style={{ fontSize: '10px', color: '#64748B' }}>▼</span>
            </button>
            {showProfileDropdown && (
              <div style={{ position: 'absolute', right: 0, top: '44px', width: '270px', background: '#FFFFFF', borderRadius: '18px', boxShadow: '0 20px 50px rgba(15,23,42,0.18)', border: '1px solid #E2E8F0', padding: '16px', zIndex: 9999 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '12px', borderBottom: '1px solid #F1F5F9', marginBottom: '12px' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '9999px', background: '#2563EB', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '15px' }}>
                    {(adminProfile.ownerName || 'MA').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>{adminProfile.ownerName}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748B' }}>{adminProfile.email}</div>
                    <span style={{ display: 'inline-block', marginTop: '4px', padding: '2px 8px', borderRadius: '6px', background: '#EFF6FF', color: '#2563EB', fontSize: '10.5px', fontWeight: 700 }}>Master Admin</span>
                  </div>
                </div>
                <button
                  onClick={() => { setProfileForm(adminProfile); setAdminSection('PROFILE'); setShowProfileDropdown(false); }}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '12px', border: '1px solid #BFDBFE', background: '#F8FAFC', color: '#2563EB', fontSize: '13px', fontWeight: 700, cursor: 'pointer', marginBottom: '8px', textAlign: 'left' }}
                >
                  👤 View Full Profile
                </button>
                <button
                  onClick={logout}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '12px', border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <LogOut size={14} />
                  <span>Sign Out / Lock Workspace</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Edit Company Modal */}
      {editModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px' }}>
          <div style={{ background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: '24px', padding: '24px 26px', maxWidth: '500px', width: '100%', boxShadow: '0 24px 60px rgba(15,23,42,0.22)' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '17px', fontWeight: 800, color: '#0F172A' }}>Edit Company & Limits</h3>
            <form onSubmit={handleSaveEdit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <input required placeholder="Company Name" value={editModal.company_name || ''} onChange={(e) => setEditModal({ ...editModal, company_name: e.target.value })} style={{ padding: '9px 10px', borderRadius: '10px', border: '1px solid #94A3B8', background: 'rgba(255,255,255,0.85)', fontSize: '13px' }} />
              <input required placeholder="Owner Name" value={editModal.owner_name || ''} onChange={(e) => setEditModal({ ...editModal, owner_name: e.target.value })} style={{ padding: '9px 10px', borderRadius: '10px', border: '1px solid #94A3B8', background: 'rgba(255,255,255,0.85)', fontSize: '13px' }} />
              <input required type="email" placeholder="Owner Email" value={editModal.owner_email || ''} onChange={(e) => setEditModal({ ...editModal, owner_email: e.target.value })} style={{ padding: '9px 10px', borderRadius: '10px', border: '1px solid #94A3B8', background: 'rgba(255,255,255,0.85)', fontSize: '13px' }} />
              <input placeholder="Phone" value={editModal.owner_phone || ''} onChange={(e) => setEditModal({ ...editModal, owner_phone: e.target.value })} style={{ padding: '9px 10px', borderRadius: '10px', border: '1px solid #94A3B8', background: 'rgba(255,255,255,0.85)', fontSize: '13px' }} />
              <input type="number" min="0" placeholder="Max Projects" value={editModal.max_projects ?? ''} onChange={(e) => setEditModal({ ...editModal, max_projects: e.target.value })} style={{ padding: '9px 10px', borderRadius: '10px', border: '1px solid #94A3B8', background: 'rgba(255,255,255,0.85)', fontSize: '13px' }} />
              <input type="number" min="0" placeholder="Max Users" value={editModal.max_users ?? ''} onChange={(e) => setEditModal({ ...editModal, max_users: e.target.value })} style={{ padding: '9px 10px', borderRadius: '10px', border: '1px solid #94A3B8', background: 'rgba(255,255,255,0.85)', fontSize: '13px' }} />
              <input
                type="text"
                placeholder="New password (for Reset Password)..."
                value={resetPwdInput}
                onChange={(e) => setResetPwdInput(e.target.value)}
                style={{ gridColumn: '1 / -1', padding: '9px 10px', borderRadius: '10px', border: '1px solid #94A3B8', background: 'rgba(255,255,255,0.85)', fontSize: '13px' }}
              />
              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', flexWrap: 'wrap', gap: '8px' }}>
                <button type="button" onClick={() => handleResetPassword(editModal.id)} style={{ padding: '8px 14px', borderRadius: '9999px', border: '1px solid #FDBA74', background: '#FFF7ED', color: '#C2410C', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>
                  Reset Password
                </button>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" onClick={() => setEditModal(null)} style={{ padding: '8px 16px', borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#FFF', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ padding: '8px 18px', borderRadius: '9999px', border: 'none', background: '#0F172A', color: '#FFF', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Save</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receipt / Invoice Modal */}
      {receiptModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px', overflowY: 'auto' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '20px', padding: '36px 40px', maxWidth: '760px', width: '100%', boxShadow: '0 25px 70px rgba(15,23,42,0.3)', border: '1px solid #E2E8F0' }}>
            {/* Top Brand & Invoice Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #0F172A', paddingBottom: '20px', marginBottom: '24px' }}>
              <div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#0F172A', letterSpacing: '-0.02em' }}>{adminProfile.companyName}</div>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>SaaS Subscription & Cloud Platform Billing</div>
                <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>{adminProfile.address} • {adminProfile.email} • GSTIN: {adminProfile.gstin}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ display: 'inline-block', padding: '5px 14px', borderRadius: '9999px', background: '#DCFCE7', color: '#15803D', fontWeight: 800, fontSize: '11.5px', letterSpacing: '0.04em' }}>PAID INVOICE</span>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', marginTop: '8px' }}>#SP-INV-{String(receiptModal.id).padStart(4, '0')}</div>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>Date: {String(receiptModal.payment_date).slice(0, 10)}</div>
              </div>
            </div>

            {/* Billed To & Payment Details */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px', background: '#F8FAFC', padding: '16px 20px', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Billed To</div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>{receiptModal.company_name}</div>
                <div style={{ fontSize: '12.5px', color: '#475569', marginTop: '2px' }}>Client Tenant Account</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Payment Info</div>
                <div style={{ fontSize: '13px', color: '#334155', fontWeight: 600 }}>Mode: <strong>{receiptModal.payment_mode || 'UPI'}</strong></div>
                {receiptModal.utr_no && <div style={{ fontSize: '12.5px', color: '#475569', marginTop: '2px' }}>UTR / Ref: <strong>{receiptModal.utr_no}</strong></div>}
              </div>
            </div>

            {/* Line Items Table */}
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '24px' }}>
              <thead>
                <tr style={{ background: '#F1F5F9', borderBottom: '1px solid #CBD5E1' }}>
                  <th style={{ textAlign: 'left', padding: '12px 14px', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Description</th>
                  <th style={{ textAlign: 'center', padding: '12px 14px', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Type</th>
                  <th style={{ textAlign: 'center', padding: '12px 14px', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Billing Cycle</th>
                  <th style={{ textAlign: 'right', padding: '12px 14px', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '14px', fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>SitePilot Construction ERP SaaS License</td>
                  <td style={{ padding: '14px', fontSize: '13px', color: '#334155', textAlign: 'center' }}>{receiptModal.payment_type}</td>
                  <td style={{ padding: '14px', fontSize: '13px', color: '#334155', textAlign: 'center' }}>{receiptModal.plan_type}</td>
                  <td style={{ padding: '14px', fontSize: '14px', fontWeight: 800, color: '#0F172A', textAlign: 'right' }}>₹{Number(receiptModal.amount || 0).toLocaleString('en-IN')}</td>
                </tr>
              </tbody>
            </table>

            {/* Total Summary */}
            {(() => {
              const baseAmt = Number(receiptModal.amount || 0);
              const gstAmt = Math.round(baseAmt * 0.18);
              const totalAmt = baseAmt + gstAmt;
              return (
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '26px' }}>
                  <div style={{ width: '290px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '14px 18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748B', marginBottom: '6px' }}>
                      <span>Base Amount</span>
                      <span>₹{baseAmt.toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: '#64748B', marginBottom: '8px' }}>
                      <span>GST (18%)</span>
                      <span>₹{gstAmt.toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #CBD5E1', paddingTop: '10px', fontSize: '16px', fontWeight: 900, color: '#0F172A' }}>
                      <span>Total Paid</span>
                      <span style={{ color: '#16A34A' }}>₹{totalAmt.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Footer & Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #E2E8F0', paddingTop: '16px' }}>
              <div style={{ fontSize: '11.5px', color: '#94A3B8' }}>Computer-generated SaaS tax receipt • No signature required</div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => window.print()} style={{ padding: '10px 22px', borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#FFF', color: '#0F172A', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>Print / Save PDF</button>
                <button onClick={() => setReceiptModal(null)} style={{ padding: '10px 24px', borderRadius: '9999px', border: 'none', background: '#0F172A', color: '#FFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Company Confirmation Modal */}
      {deleteModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px' }}>
          <div style={{ background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: '24px', padding: '24px 26px', maxWidth: '420px', width: '100%', boxShadow: '0 24px 60px rgba(15,23,42,0.22)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '9999px', background: '#FEE2E2', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Trash2 size={20} /></div>
              <div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Delete Company?</div>
                <div style={{ fontSize: '12.5px', color: '#64748B' }}>This action cannot be undone</div>
              </div>
            </div>
            <div style={{ fontSize: '13.5px', color: '#334155', marginBottom: '18px', paddingBottom: '14px', borderBottom: '1px solid #E2E8F0' }}>
              Are you sure you want to permanently delete <strong>{deleteModal.company_name}</strong>?
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button onClick={() => setDeleteModal(null)} style={{ padding: '9px 18px', borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#FFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleDeleteCompany} style={{ padding: '9px 18px', borderRadius: '9999px', border: 'none', background: '#EF4444', color: '#FFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>Delete Company</button>
            </div>
          </div>
        </div>
      )}

      {/* Renew Plan Selection Popup */}
      {modulesModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 130, background: 'rgba(15, 23, 42, 0.55)',
          backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}>
          <div style={{
            width: '100%', maxWidth: '620px', maxHeight: '88vh', overflowY: 'auto', background: '#FFFFFF',
            borderRadius: '20px', padding: '24px', boxShadow: '0 25px 50px rgba(15, 23, 42, 0.25)', border: '1px solid #E2E8F0'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0F172A' }}>Module Access Control</h3>
                <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748B' }}>{modulesModal.company_name} — Toggle ERP modules ON/OFF</p>
              </div>
              <button onClick={() => setModulesModal(null)} style={{ border: 'none', background: '#F1F5F9', borderRadius: '9999px', width: '32px', height: '32px', cursor: 'pointer', fontWeight: 700 }}>✕</button>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
              <button type="button" onClick={() => setSelectedModules(['projects', 'daily_activity', 'labour', 'daily_expenses', 'notifications'])} style={{ padding: '6px 12px', borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#F8FAFC', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}>Basic Plan (5)</button>
              <button type="button" onClick={() => setSelectedModules(['projects', 'daily_activity', 'accounts', 'staff_payroll', 'labour', 'materials', 'vendors', 'purchase_orders', 'daily_expenses', 'quotations', 'notifications'])} style={{ padding: '6px 12px', borderRadius: '9999px', border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1D4ED8', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}>Pro Plan (11)</button>
              <button type="button" onClick={() => setSelectedModules(ALL_ERP_MODULES.map(m => m.id))} style={{ padding: '6px 12px', borderRadius: '9999px', border: '1px solid #BBF7D0', background: '#F0FDF4', color: '#15803D', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}>Full ERP (All {ALL_ERP_MODULES.length})</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px', marginBottom: '18px' }}>
              {ALL_ERP_MODULES.map(mod => {
                const checked = selectedModules.includes(mod.id);
                return (
                  <label key={mod.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', borderRadius: '10px', border: checked ? '1px solid #93C5FD' : '1px solid #E2E8F0', background: checked ? '#EFF6FF' : '#F8FAFC', cursor: 'pointer', fontSize: '12.5px', fontWeight: 600, color: '#0F172A' }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => setSelectedModules(prev => checked ? prev.filter(id => id !== mod.id) : [...prev, mod.id])}
                    />
                    <span>{mod.label}</span>
                  </label>
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setModulesModal(null)} style={{ padding: '9px 18px', borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#FFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>Cancel</button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.setItem(`saas_company_modules_${modulesModal.id}`, JSON.stringify(selectedModules));
                    if (modulesModal.tenant_id) {
                      localStorage.setItem(`saas_company_modules_${modulesModal.tenant_id}`, JSON.stringify(selectedModules));
                    }
                  } catch {}
                  try {
                    if (typeof addMasterAuditLog === 'function') {
                      addMasterAuditLog('MODULES_UPDATED', modulesModal.company_name, `${selectedModules.length} modules enabled`);
                    }
                  } catch {}
                  showFeedback(`Saved ${selectedModules.length} modules for ${modulesModal.company_name}!`);
                  setModulesModal(null);
                }}
                style={{ padding: '9px 20px', borderRadius: '9999px', border: 'none', background: '#0F172A', color: '#FFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                Save Module Access ({selectedModules.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {renewModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '16px'
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.72)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255, 255, 255, 0.6)',
            borderRadius: '24px',
            padding: '24px 26px',
            maxWidth: '420px',
            width: '100%',
            boxShadow: '0 24px 60px rgba(15, 23, 42, 0.22)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '9999px',
                background: '#EFF6FF',
                color: '#2563EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <RefreshCw size={20} />
              </div>
              <div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Renew Subscription</div>
                <div style={{ fontSize: '12.5px', color: '#64748B', fontWeight: 500 }}>{renewModal.company_name}</div>
              </div>
            </div>
            <div style={{ fontSize: '13.5px', color: '#334155', fontWeight: 500, marginBottom: '18px', paddingBottom: '14px', borderBottom: '1px solid #E2E8F0' }}>
              Select renewal plan duration for this company:
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setRenewModal(null)}
                style={{ padding: '9px 18px', borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#334155', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const id = renewModal.id;
                  setRenewModal(null);
                  handleRenew(id, 'MONTHLY');
                }}
                style={{ padding: '9px 18px', borderRadius: '9999px', border: 'none', background: '#2563EB', color: '#FFFFFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                Monthly
              </button>
              <button
                onClick={() => {
                  const id = renewModal.id;
                  setRenewModal(null);
                  handleRenew(id, 'YEARLY');
                }}
                style={{ padding: '9px 18px', borderRadius: '9999px', border: 'none', background: '#16A34A', color: '#FFFFFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                Yearly
              </button>
            </div>
          </div>
        </div>
      )}

      {toast.msg && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '16px'
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.72)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255, 255, 255, 0.6)',
            borderRadius: '24px',
            padding: '24px 26px',
            maxWidth: '420px',
            width: '100%',
            boxShadow: '0 24px 60px rgba(15, 23, 42, 0.22)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '9999px',
                background: toast.type === 'error' ? '#FEE2E2' : '#DCFCE7',
                color: toast.type === 'error' ? '#EF4444' : '#16A34A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {toast.type === 'error' ? <AlertCircle size={22} /> : <CheckCircle2 size={22} />}
              </div>
              <div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
                  {toast.type === 'error' ? 'Action Failed' : 'Success'}
                </div>
                <div style={{ fontSize: '12.5px', color: '#64748B', fontWeight: 500 }}>
                  {toast.type === 'error' ? 'Please check and try again' : 'Operation completed'}
                </div>
              </div>
            </div>
            <div style={{ fontSize: '13.5px', color: '#334155', fontWeight: 500, lineHeight: 1.5, marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid #E2E8F0' }}>
              {toast.msg}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setToast({ msg: '', type: 'success' })}
                style={{
                  padding: '9px 24px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: toast.type === 'error' ? '#EF4444' : '#0F172A',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="module-header-row">
        <div>
          <h2 className="module-title">
            {{
              DASHBOARD: 'SaaS Master Admin Dashboard',
              ALL: 'All Registered Companies',
              ACTIVE: 'Active Subscriptions',
              EXPIRED: 'Expired & Suspended Companies',
              PLANS: 'Monthly & Yearly Plan Pricing',
              PAYMENTS: 'Billing & Payment History',
              ADD: 'Onboard New Company'
            }[adminSection] || 'SaaS Master Admin Panel'}
          </h2>
          <p className="module-subtitle">
            {{
              DASHBOARD: 'Real-time overview of client companies, monthly/yearly plans, and revenue',
              ALL: 'View and manage all construction companies using your platform',
              ACTIVE: 'Currently active client subscriptions and renewal controls',
              EXPIRED: 'Companies needing subscription renewal or currently suspended',
              PLANS: 'Adjust default Monthly and Yearly subscription pricing',
              PAYMENTS: 'All onboarding and subscription renewal payment records',
              ADD: 'Create a new client company account with Monthly or Yearly plan'
            }[adminSection] || 'Manage client companies, monthly/yearly subscriptions, limits, and access'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          {(adminSection === 'ALL' || adminSection === 'ACTIVE' || adminSection === 'EXPIRED') && (
            <input
              type="text"
              placeholder="Search company or owner..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ padding: '10px 18px', borderRadius: '9999px', border: '1px solid rgba(255,255,255,0.8)', background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(12px)', fontSize: '13px', width: '260px', outline: 'none', boxShadow: '0 4px 15px rgba(15,23,42,0.05)' }}
            />
          )}
          {adminSection === 'PROFILE' && (
            <button onClick={() => setAdminSection('DASHBOARD')} style={{ padding: '10px 18px', borderRadius: '9999px', border: '1px solid rgba(255,255,255,0.8)', background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(12px)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', color: '#0F172A' }}>← Back to Dashboard</button>
          )}
          {adminSection === 'ALL' && (
            <button
              onClick={() => setAdminSection('ADD')}
              style={{
                padding: '10px 18px',
                borderRadius: '9999px',
                border: 'none',
                background: '#0F172A',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)'
              }}
            >
              <Plus size={16} /> Add Company
            </button>
          )}
        </div>
      </div>

      {/* Expiry Reminder Banner (Dashboard Only) */}
      {adminSection === 'DASHBOARD' && (() => {
        const expiringList = companies.filter((c) => {
          const daysLeft = Math.ceil((new Date(String(c.expiry_date).slice(0, 10)) - new Date(new Date().toISOString().split('T')[0])) / (1000 * 60 * 60 * 24));
          return daysLeft <= 7 || c.status !== 'ACTIVE';
        });
        if (expiringList.length === 0) return null;
        return (
          <div className="dubai-card" style={{ padding: '16px 20px', borderRadius: '18px', marginBottom: '20px', background: 'rgba(254, 242, 242, 0.85)', border: '1px solid #FECACA', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <AlertCircle size={22} color="#DC2626" />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#991B1B' }}>
                  {expiringList.length} Company Subscription{expiringList.length > 1 ? 's' : ''} Expiring Soon / Expired
                </div>
                <div style={{ fontSize: '12px', color: '#B91C1C' }}>
                  {expiringList.map((c) => c.company_name).join(', ')}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {expiringList.slice(0, 2).map((c) => {
                const phone = String(c.owner_phone || '').replace(/\D/g, '');
                const msg = encodeURIComponent(`Hello ${c.owner_name}, your SitePilot subscription for ${c.company_name} (${c.plan_type}) is expiring on ${String(c.expiry_date).slice(0, 10)}. Please renew to continue uninterrupted access.`);
                const mailSubject = encodeURIComponent(`SitePilot Subscription Renewal Reminder - ${c.company_name}`);
                return (
                  <div key={c.id} style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <a
                      href={phone ? `https://wa.me/${phone}?text=${msg}` : `https://wa.me/?text=${msg}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ padding: '7px 14px', borderRadius: '9999px', background: '#16A34A', color: '#FFFFFF', fontWeight: 700, fontSize: '12px', textDecoration: 'none' }}
                    >
                      💬 WhatsApp {c.company_name}
                    </a>
                    {c.owner_email && (
                      <a
                        href={`mailto:${c.owner_email}?subject=${mailSubject}&body=${msg}`}
                        style={{ padding: '7px 14px', borderRadius: '9999px', background: '#2563EB', color: '#FFFFFF', fontWeight: 700, fontSize: '12px', textDecoration: 'none' }}
                      >
                        ✉️ Email
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* KPI Cards (Dashboard Only) */}
      {adminSection === 'DASHBOARD' && (
        <div className="financial-kpi-grid" style={{ marginBottom: '24px' }}>
        <div className="fin-stat-card" style={{
          background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
          color: '#FFFFFF',
          borderRadius: '20px',
          padding: '20px 22px',
          boxShadow: '0 10px 25px rgba(37, 99, 235, 0.25)'
        }}>
          <div className="fin-stat-label" style={{ color: 'rgba(255,255,255,0.9)' }}>Total Companies</div>
          <div className="fin-stat-value" style={{ color: '#FFFFFF' }}>{companies.length}</div>
          <div className="fin-stat-sub" style={{ color: 'rgba(255,255,255,0.85)' }}>{activeCount} Active • {expiredOrSuspended} Expired/Blocked</div>
        </div>
        <div className="dubai-card fin-stat-card">
          <div className="fin-stat-label">Monthly Plans ({monthlyCompanies.length})</div>
          <div className="fin-stat-value" style={{ color: '#1D4ED8' }}>₹{monthlyRevenue.toLocaleString('en-IN')}</div>
          <div className="fin-stat-sub">Plan: ₹{monthlyPrice.toLocaleString('en-IN')} / month</div>
        </div>
        <div className="dubai-card fin-stat-card">
          <div className="fin-stat-label">Yearly Plans ({yearlyCompanies.length})</div>
          <div className="fin-stat-value" style={{ color: '#16A34A' }}>₹{yearlyRevenue.toLocaleString('en-IN')}</div>
          <div className="fin-stat-sub">Plan: ₹{yearlyPrice.toLocaleString('en-IN')} / year</div>
        </div>
        <div className="dubai-card fin-stat-card">
          <div className="fin-stat-label">Total SaaS Revenue</div>
          <div className="fin-stat-value">₹{(monthlyRevenue + yearlyRevenue).toLocaleString('en-IN')}</div>
          <div className="fin-stat-sub">Combined Monthly + Yearly</div>
        </div>
      </div>
      )}

      {adminSection === 'DASHBOARD' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="dubai-card" style={{ padding: '24px', borderRadius: '20px' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>Plan Split & Renewal Alerts</h3>
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                <span>Monthly ({monthlyCompanies.length})</span>
                <span>Yearly ({yearlyCompanies.length})</span>
              </div>
              <div style={{ height: '10px', borderRadius: '9999px', background: '#E2E8F0', overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: `${companies.length ? (monthlyCompanies.length / companies.length) * 100 : 50}%`, background: '#2563EB' }} />
                <div style={{ width: `${companies.length ? (yearlyCompanies.length / companies.length) * 100 : 50}%`, background: '#16A34A' }} />
              </div>
            </div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', marginBottom: '8px' }}>Expiring Within 7 Days / Expired</div>
            {companies.filter((c) => {
              const daysLeft = Math.ceil((new Date(String(c.expiry_date).slice(0, 10)) - new Date(new Date().toISOString().split('T')[0])) / (1000 * 60 * 60 * 24));
              return daysLeft <= 7 || c.status !== 'ACTIVE';
            }).length === 0 ? (
              <div style={{ padding: '14px', borderRadius: '12px', background: '#F0FDF4', color: '#15803D', fontSize: '13px', fontWeight: 600 }}>
                All active subscriptions are healthy!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {companies.slice(0, 4).map((c) => (
                  <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: '12px', background: '#FEF2F2' }}>
                    <span style={{ fontWeight: 700, color: '#0F172A', fontSize: '13px' }}>{c.company_name}</span>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#DC2626' }}>{String(c.expiry_date).slice(0, 10)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dubai-card" style={{ padding: '24px', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>Recent Client Companies</h3>
              <button onClick={() => setAdminSection('ALL')} style={{ border: 'none', background: 'transparent', color: '#2563EB', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>View All →</button>
            </div>
            {companies.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                No companies onboarded yet. Click "+ Add Company" to get started.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {companies.slice(0, 4).map((c) => (
                  <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: '12px', background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '13px' }}>{c.company_name}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{c.plan_type} • ₹{Number(c.plan_amount || 0).toLocaleString('en-IN')}</div>
                    </div>
                    <span style={{ padding: '4px 10px', borderRadius: '9999px', background: c.status === 'ACTIVE' ? '#DCFCE7' : '#FEE2E2', color: c.status === 'ACTIVE' ? '#15803D' : '#B91C1C', fontWeight: 700, fontSize: '11px' }}>
                      {c.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="dubai-card" style={{ padding: '24px', borderRadius: '20px', background: 'rgba(255, 255, 255, 0.92)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>Revenue & MRR Analytics</h3>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748B' }}>Live Monthly Recurring Revenue (MRR), Annual Run Rate (ARR) & Plan Breakdown</p>
            </div>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ padding: '8px 14px', borderRadius: '12px', background: '#EFF6FF', border: '1px solid #BFDBFE' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#1D4ED8' }}>MRR (Monthly)</div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>₹{(monthlyRevenue + Math.round(yearlyRevenue / 12)).toLocaleString('en-IN')}</div>
              </div>
              <div style={{ padding: '8px 14px', borderRadius: '12px', background: '#F0FDF4', border: '1px solid #BBF7D0' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#15803D' }}>ARR (Annual)</div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>₹{((monthlyRevenue * 12) + yearlyRevenue).toLocaleString('en-IN')}</div>
              </div>
            </div>
          </div>
          <div style={{ width: '100%', height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Monthly Plans', amount: monthlyRevenue },
                { name: 'Yearly Plans', amount: yearlyRevenue },
                { name: 'Total Revenue', amount: monthlyRevenue + yearlyRevenue },
                { name: 'Collected (Txns)', amount: payments.reduce((s, p) => s + (Number(p.amount) || 0), 0) }
              ]} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#475569', fontWeight: 600 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip cursor={{ fill: 'rgba(37, 99, 235, 0.06)' }} formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']} />
                <Bar dataKey="amount" fill="#3B82F6" barSize={22} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        </div>
      )}

      {/* Monthly & Yearly Plan Pricing Editor */}
      {adminSection === 'PLANS' && (
        <>
        <div className="dubai-card" style={{ padding: '26px', marginBottom: '24px', borderRadius: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Calendar size={20} color="#2563EB" />
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>Subscription Plan Pricing</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div style={{ padding: '22px', borderRadius: '20px', background: 'rgba(239, 246, 255, 0.85)', border: '1.5px solid #BFDBFE' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '15px', fontWeight: 800, color: '#1D4ED8' }}>Monthly Plan</span>
                <span style={{ fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '9999px', background: '#DBEAFE', color: '#1E40AF' }}>30 Days</span>
              </div>
              <div style={{ fontSize: '12px', color: '#475569', marginBottom: '12px' }}>Billed every month • Full ERP access</div>
              <input
                type="number"
                value={monthlyPrice}
                onChange={(e) => setMonthlyPrice(Number(e.target.value) || 0)}
                style={{ width: '100%', padding: '12px 14px', borderRadius: '12px', border: '1px solid #93C5FD', fontSize: '18px', fontWeight: 800, background: '#FFFFFF', color: '#0F172A' }}
              />
            </div>
            <div style={{ padding: '22px', borderRadius: '20px', background: 'rgba(240, 253, 244, 0.85)', border: '1.5px solid #BBF7D0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '15px', fontWeight: 800, color: '#15803D' }}>Yearly Plan</span>
                <span style={{ fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '9999px', background: '#DCFCE7', color: '#166534' }}>365 Days</span>
              </div>
              <div style={{ fontSize: '12px', color: '#475569', marginBottom: '12px' }}>Billed annually • Best value for clients</div>
              <input
                type="number"
                value={yearlyPrice}
                onChange={(e) => setYearlyPrice(Number(e.target.value) || 0)}
                style={{ width: '100%', padding: '12px 14px', borderRadius: '12px', border: '1px solid #86EFAC', fontSize: '18px', fontWeight: 800, background: '#FFFFFF', color: '#0F172A' }}
              />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
            <button
              onClick={() => {
                localStorage.setItem('saas_monthly_price', String(monthlyPrice));
                localStorage.setItem('saas_yearly_price', String(yearlyPrice));
                setForm((prev) => ({
                  ...prev,
                  plan_amount: prev.plan_type === 'YEARLY' ? String(yearlyPrice) : String(monthlyPrice)
                }));
                showFeedback(`Plan pricing saved! Monthly: ₹${monthlyPrice.toLocaleString('en-IN')}, Yearly: ₹${yearlyPrice.toLocaleString('en-IN')}`);
              }}
              style={{
                padding: '11px 24px',
                borderRadius: '9999px',
                border: 'none',
                background: '#0F172A',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                boxShadow: '0 6px 16px rgba(15, 23, 42, 0.2)'
              }}
            >
              Save Plan Pricing
            </button>
          </div>
        </div>

        <div className="dubai-card" style={{ padding: '26px', marginBottom: '24px', borderRadius: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0F172A' }}>Auto-Reminder Before Expiry (WhatsApp & Email)</h3>
              <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748B' }}>Automatically trigger renewal reminders 7 days and 1 day before company expiry</p>
            </div>
            <span style={{ padding: '5px 12px', borderRadius: '9999px', background: '#DCFCE7', color: '#15803D', fontSize: '11.5px', fontWeight: 800 }}>
              Auto-Check Active
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px', marginBottom: '18px' }}>
            {[
              { key: 'enable7Day', title: '7 Days Before Expiry', desc: 'First renewal reminder' },
              { key: 'enable1Day', title: '1 Day Before Expiry', desc: 'Urgent final reminder' },
              { key: 'whatsappEnabled', title: 'WhatsApp Reminder', desc: 'Send to owner phone' },
              { key: 'emailEnabled', title: 'Email Reminder', desc: 'Send to owner email' }
            ].map(item => {
              const on = reminderSettings[item.key];
              return (
                <label key={item.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: '14px', border: on ? '1.5px solid #93C5FD' : '1px solid #E2E8F0', background: on ? '#EFF6FF' : '#F8FAFC', cursor: 'pointer' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>{item.title}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{item.desc}</div>
                  </div>
                  <input type="checkbox" checked={on} onChange={() => toggleReminderSetting(item.key)} />
                </label>
              );
            })}
          </div>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
            Recent Auto-Reminders Triggered ({reminderLogs.length})
          </div>
          {reminderLogs.length === 0 ? (
            <div style={{ padding: '14px', borderRadius: '12px', background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '12px', color: '#64748B' }}>
              No companies are within the 7-day or 1-day expiry window right now.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
              {reminderLogs.slice(0, 10).map((log) => (
                <div key={log.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: '12px', background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '12px' }}>
                  <div>
                    <strong style={{ color: '#0F172A' }}>{log.company_name}</strong> ({log.owner_name}) — <span style={{ color: '#B45309', fontWeight: 700 }}>{log.type}</span>
                  </div>
                  <div style={{ color: '#64748B', fontSize: '11px' }}>{log.channels} • {log.sentAt}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="dubai-card" style={{ padding: '26px', marginBottom: '24px', borderRadius: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0F172A' }}>Broadcast Announcement Banner</h3>
              <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748B' }}>Send a live top-banner announcement to all logged-in company dashboards (maintenance, updates, etc.)</p>
            </div>
            {broadcastForm.active && (
              <span style={{ padding: '5px 12px', borderRadius: '9999px', background: '#DBEAFE', color: '#1D4ED8', fontSize: '11.5px', fontWeight: 800 }}>
                Live on Client Dashboards
              </span>
            )}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
            <input
              type="text"
              value={broadcastForm.message}
              onChange={(e) => setBroadcastForm(prev => ({ ...prev, message: e.target.value }))}
              placeholder="e.g. Scheduled maintenance tonight 11 PM - 12 AM, or New Quotation WhatsApp feature live!"
              style={{ flex: '1 1 240px', minWidth: 0, width: '100%', padding: '11px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFF' }}
            />
            <select
              value={broadcastForm.type}
              onChange={(e) => setBroadcastForm(prev => ({ ...prev, type: e.target.value }))}
              style={{ flex: '0 1 180px', minWidth: '140px', width: '100%', padding: '11px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFF' }}
            >
              <option value="INFO">Info / Update</option>
              <option value="WARNING">Maintenance / Alert</option>
              <option value="SUCCESS">New Feature / Offer</option>
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
            {broadcastForm.active && (
              <button
                type="button"
                onClick={() => {
                  const cleared = { message: '', type: 'INFO', active: false };
                  setBroadcastForm(cleared);
                  try { localStorage.setItem('saas_broadcast_announcement', JSON.stringify(cleared)); } catch {}
                  showFeedback('Broadcast announcement banner cleared.');
                }}
                style={{ padding: '10px 18px', borderRadius: '9999px', border: '1px solid #FCA5A5', background: '#FEF2F2', color: '#B91C1C', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                Clear Banner
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (!broadcastForm.message.trim()) return showFeedback('Please enter an announcement message.', 'error');
                const payload = { message: broadcastForm.message.trim(), type: broadcastForm.type, active: true };
                setBroadcastForm(payload);
                try { localStorage.setItem('saas_broadcast_announcement', JSON.stringify(payload)); } catch {}
                showFeedback('Broadcast banner published to all logged-in companies!');
              }}
              style={{ padding: '10px 22px', borderRadius: '9999px', border: 'none', background: '#0F172A', color: '#FFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
            >
              📢 Publish Banner
            </button>
          </div>
        </div>
        </>
      )}

      {/* Add Company Form (Dedicated Page) */}
      {adminSection === 'ADD' && (
        <>
        <div style={{ padding: '20px', marginBottom: '0', borderRadius: '20px', background: 'rgba(255, 255, 255, 0.92)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.8)', boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
            Onboard New Construction Company
          </h3>
          <form id="create-company-form" onSubmit={handleCreateCompany} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Company Name *</label>
              <input required value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} placeholder="e.g. Skyline Infra Pvt Ltd" style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFFFFF' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Owner Name *</label>
              <input required value={form.owner_name} onChange={(e) => setForm({ ...form, owner_name: e.target.value })} placeholder="e.g. Rajesh Sharma" style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFFFFF' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Owner Email *</label>
              <input type="email" required value={form.owner_email} onChange={(e) => setForm({ ...form, owner_email: e.target.value })} placeholder="owner@company.com" style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFFFFF' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Phone</label>
              <input value={form.owner_phone} onChange={(e) => setForm({ ...form, owner_phone: e.target.value })} placeholder="+91 98260 00000" style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFFFFF' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Subscription Plan</label>
              <select value={form.plan_type} onChange={(e) => handlePlanTypeChange(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFFFFF', background: '#FFF' }}>
                <option value="MONTHLY">Monthly (₹{monthlyPrice.toLocaleString('en-IN')})</option>
                <option value="YEARLY">Yearly (₹{yearlyPrice.toLocaleString('en-IN')})</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Plan Amount (₹)</label>
              <input type="number" required value={form.plan_amount} onChange={(e) => setForm({ ...form, plan_amount: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFFFFF' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Max Projects</label>
              <input type="number" value={form.max_projects} onChange={(e) => setForm({ ...form, max_projects: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFFFFF' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Max Users</label>
              <input type="number" value={form.max_users} onChange={(e) => setForm({ ...form, max_users: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFFFFF' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Owner Password *</label>
              <input type="text" required value={form.owner_password} onChange={(e) => setForm({ ...form, owner_password: e.target.value })} placeholder="Set login password" style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFFFFF' }} />
            </div>
            <div style={{ gridColumn: '1 / -1' }} />
          </form>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '14px', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setShowAddForm(false)} style={{ padding: '11px 20px', borderRadius: '9999px', border: '1px solid rgba(255,255,255,0.7)', background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(12px)', color: '#334155', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>Cancel</button>
          <button type="submit" form="create-company-form" disabled={submitting} style={{ flex: '1 1 200px', padding: '11px 16px', borderRadius: '9999px', border: 'none', background: '#0F172A', color: '#FFFFFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.2)' }}>
            {submitting ? 'Creating...' : '+ Create Company & Activate'}
          </button>
        </div>
        </>
      )}

      {/* Master Admin Full Profile Page */}
      {adminSection === 'PROFILE' && (
        <div>
          <div className="dubai-card" style={{ padding: '28px', borderRadius: '20px', background: 'rgba(255, 255, 255, 0.92)' }}>
            <div style={{ marginBottom: '20px', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>Master Admin & SaaS Billing Profile</h3>
              <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: '#64748B' }}>Details saved here automatically appear on all SaaS Tax Invoices</p>
            </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAdminProfile(profileForm);
              try { localStorage.setItem('saas_admin_profile', JSON.stringify(profileForm)); } catch {}
              showFeedback('Master Admin profile & invoice details updated!');
            }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}
          >
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Company / Brand Name</label>
              <input required value={profileForm.companyName} onChange={(e) => setProfileForm({ ...profileForm, companyName: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFF' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Owner / Admin Name</label>
              <input required value={profileForm.ownerName} onChange={(e) => setProfileForm({ ...profileForm, ownerName: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFF' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Support / Billing Email</label>
              <input type="email" required value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFF' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>GSTIN Number</label>
              <input value={profileForm.gstin} onChange={(e) => setProfileForm({ ...profileForm, gstin: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFF' }} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Office Address</label>
              <input value={profileForm.address} onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFF' }} />
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
              <button type="submit" style={{ padding: '11px 26px', borderRadius: '9999px', border: 'none', background: '#0F172A', color: '#FFF', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>Save Profile & Invoice Details</button>
            </div>
          </form>
          </div>
        </div>
      )}

      {/* Master Admin Audit Log */}
      {adminSection === 'AUDIT' && (
        <div className="dubai-card" style={{ padding: '24px', borderRadius: '20px', background: 'rgba(255, 255, 255, 0.88)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <ShieldCheck size={20} color="#2563EB" />
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>Master Admin Activity Log</h3>
            </div>
            {masterAuditLogs.length > 0 && (
              <button onClick={() => { setMasterAuditLogs([]); localStorage.removeItem('master_admin_audit_logs'); }} style={{ padding: '6px 14px', borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#FFF', fontSize: '12px', fontWeight: 700, cursor: 'pointer', color: '#475569' }}>Clear Log</button>
            )}
          </div>
          {masterAuditLogs.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', color: '#64748B', fontSize: '13.5px' }}>No Master Admin actions recorded yet.</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left', fontSize: '11.5px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '10px 12px' }}>Action</th>
                  <th style={{ padding: '10px 12px' }}>Company</th>
                  <th style={{ padding: '10px 12px' }}>Admin</th>
                  <th style={{ padding: '10px 12px' }}>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {masterAuditLogs.map(log => (
                  <tr key={log.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '12px', fontWeight: 700, color: '#0F172A' }}>{log.action}</td>
                    <td style={{ padding: '12px', color: '#334155', fontWeight: 600 }}>{log.company}</td>
                    <td style={{ padding: '12px', color: '#64748B' }}>{log.admin}</td>
                    <td style={{ padding: '12px', color: '#64748B' }}>{log.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Billing & Payment History */}
      {adminSection === 'PAYMENTS' && (
        <div className="dubai-card" style={{ padding: '24px', borderRadius: '20px', background: 'rgba(255, 255, 255, 0.88)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <CreditCard size={20} color="#2563EB" />
            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>Subscription Payment History</h3>
          </div>
          {payments.length === 0 ? (
            <div style={{ padding: '30px', textAlign: 'center', color: '#64748B' }}>No payments recorded yet.</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left' }}>
                    <th style={{ padding: '12px 10px' }}>DATE</th>
                    <th style={{ padding: '12px 10px' }}>COMPANY</th>
                    <th style={{ padding: '12px 10px' }}>TYPE</th>
                    <th style={{ padding: '12px 10px' }}>PLAN</th>
                    <th style={{ padding: '12px 10px' }}>MODE / UTR</th>
                    <th style={{ padding: '12px 10px' }}>AMOUNT</th>
                    <th style={{ padding: '12px 10px' }}>STATUS</th>
                    <th style={{ padding: '12px 10px', textAlign: 'center' }}>RECEIPT</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '12px 10px', color: '#334155' }}>{String(p.payment_date).slice(0, 10)}</td>
                      <td style={{ padding: '12px 10px', fontWeight: 700, color: '#0F172A' }}>{p.company_name}</td>
                      <td style={{ padding: '12px 10px', color: '#475569', fontWeight: 600 }}>{p.payment_type}</td>
                      <td style={{ padding: '12px 10px', color: '#1D4ED8', fontWeight: 700 }}>{p.plan_type}</td>
                      <td style={{ padding: '12px 10px', color: '#475569', fontSize: '12px' }}>{p.payment_mode || 'UPI'}{p.utr_no ? ` • ${p.utr_no}` : ''}</td>
                      <td style={{ padding: '12px 10px', fontWeight: 700, color: '#0F172A' }}>₹{Number(p.amount || 0).toLocaleString('en-IN')}</td>
                      <td style={{ padding: '12px 10px' }}>
                        <span style={{ padding: '4px 10px', borderRadius: '9999px', background: '#DCFCE7', color: '#15803D', fontWeight: 700, fontSize: '11px' }}>PAID</span>
                      </td>
                      <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                        <button onClick={() => setReceiptModal(p)} style={{ padding: '5px 12px', borderRadius: '8px', border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1D4ED8', fontWeight: 700, fontSize: '11.5px', cursor: 'pointer' }}>
                          View Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Companies Table (Shown on ALL, ACTIVE, EXPIRED) */}
      {(adminSection === 'ALL' || adminSection === 'ACTIVE' || adminSection === 'EXPIRED') && (
      <div>
        <div className="dubai-card" style={{ padding: '24px', borderRadius: '20px', background: 'rgba(255, 255, 255, 0.88)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Building2 size={20} color="#2563EB" />
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>Registered Client Companies</h3>
            </div>
          </div>

        {loading && companies.length === 0 ? (
          <div style={{ padding: '30px', textAlign: 'center', color: '#64748B' }}>Loading companies...</div>
        ) : companies.length === 0 ? (
          <div style={{ padding: '30px', textAlign: 'center', color: '#64748B' }}>No companies added yet. Click "+ Add Company" to onboard your first client.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left' }}>
                  <th style={{ padding: '12px 10px' }}>COMPANY & OWNER</th>
                  <th style={{ padding: '12px 10px' }}>PLAN</th>
                  <th style={{ padding: '12px 10px' }}>LIMITS</th>
                  <th style={{ padding: '12px 10px' }}>VALIDITY</th>
                  <th style={{ padding: '12px 10px' }}>STATUS</th>
                  <th style={{ padding: '12px 10px', textAlign: 'center' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {companies
                  .filter((c) => {
                    if (adminSection === 'ACTIVE' && c.status !== 'ACTIVE') return false;
                    const projLimitReached = Number(c.project_count || 0) >= Number(c.max_projects || 10);
                    const userLimitReached = Number(c.user_count || 0) >= Number(c.max_users || 25);
                    if (adminSection === 'EXPIRED' && c.status === 'ACTIVE' && !projLimitReached && !userLimitReached) return false;
                    if (searchTerm.trim()) {
                      const q = searchTerm.toLowerCase();
                      return (
                        String(c.company_name || '').toLowerCase().includes(q) ||
                        String(c.owner_name || '').toLowerCase().includes(q) ||
                        String(c.owner_email || '').toLowerCase().includes(q)
                      );
                    }
                    return true;
                  })
                  .map((c) => {
                  const badgeMap = {
                    ACTIVE: { bg: '#DCFCE7', color: '#15803D' },
                    EXPIRED: { bg: '#FEF3C7', color: '#B45309' },
                    SUSPENDED: { bg: '#FEE2E2', color: '#B91C1C' }
                  };
                  const badge = badgeMap[c.status] || badgeMap.ACTIVE;
                  return (
                    <tr key={c.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '12px 10px' }}>
                        <div style={{ fontWeight: 700, color: '#0F172A' }}>{c.company_name}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{c.owner_name} • {c.owner_email}</div>
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        <span style={{ fontWeight: 700, color: '#1D4ED8' }}>{c.plan_type}</span>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>₹{Number(c.plan_amount || 0).toLocaleString('en-IN')}</div>
                      </td>
                      <td style={{ padding: '12px 10px', color: '#334155' }}>
                        <div>{c.project_count ?? 0}/{c.max_projects} Projects • {c.user_count ?? 0}/{c.max_users} Users</div>
                        {Number(c.project_count || 0) >= Number(c.max_projects || 10) && (
                          <div style={{ marginTop: '4px', display: 'inline-block', padding: '2px 8px', borderRadius: '9999px', background: '#FEE2E2', color: '#DC2626', fontSize: '10.5px', fontWeight: 800 }}>
                            Project Limit Reached
                          </div>
                        )}
                        {Number(c.user_count || 0) >= Number(c.max_users || 25) && (
                          <div style={{ marginTop: '4px', marginLeft: '4px', display: 'inline-block', padding: '2px 8px', borderRadius: '9999px', background: '#FEE2E2', color: '#DC2626', fontSize: '10.5px', fontWeight: 800 }}>
                            User Limit Reached
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '12px 10px', color: '#334155' }}>
                        <div>{String(c.start_date).slice(0, 10)} → <strong>{String(c.expiry_date).slice(0, 10)}</strong></div>
                        {(() => {
                          const daysLeft = Math.ceil((new Date(String(c.expiry_date).slice(0, 10)) - new Date(new Date().toISOString().split('T')[0])) / (1000 * 60 * 60 * 24));
                          return (
                            <div style={{ fontSize: '11px', fontWeight: 700, color: daysLeft < 0 ? '#DC2626' : daysLeft <= 7 ? '#D97706' : '#16A34A' }}>
                              {daysLeft < 0 ? `Expired ${Math.abs(daysLeft)}d ago` : `${daysLeft} days left`}
                            </div>
                          );
                        })()}
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        <span style={{ padding: '4px 10px', borderRadius: '9999px', background: badge.bg, color: badge.color, fontWeight: 700, fontSize: '11px' }}>
                          {c.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                          <button
                            onClick={() => handleImpersonate(c)}
                            title="Login as this company (Support / Debugging)"
                            style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #BAE6FD', background: '#E0F2FE', color: '#0369A1', fontWeight: 700, fontSize: '11.5px', cursor: 'pointer' }}
                          >
                            Login As
                          </button>
                          <button
                            onClick={() => setRenewModal(c)}
                            style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1D4ED8', fontWeight: 700, fontSize: '11.5px', cursor: 'pointer' }}
                          >
                            Renew
                          </button>
                          <button
                            onClick={() => openModulesModal(c)}
                            style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #DDD6FE', background: '#F5F3FF', color: '#6D28D9', fontWeight: 700, fontSize: '11.5px', cursor: 'pointer' }}
                          >
                            Modules
                          </button>
                          <button
                            onClick={() => handleToggleStatus(c)}
                            style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', background: c.status === 'ACTIVE' ? '#DC2626' : '#16A34A', color: '#FFF', fontWeight: 700, fontSize: '11.5px', cursor: 'pointer' }}
                          >
                            {c.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                          </button>
                          <button
                            title="Edit Company & Limits"
                            onClick={() => setEditModal({ ...c })}
                            style={{ padding: '6px 9px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            title="Delete Company"
                            onClick={() => setDeleteModal(c)}
                            style={{ padding: '6px 9px', borderRadius: '8px', border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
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
          </div>
        )}
      </div>
      </div>
      )}
      </div>
    </div>
  );
}
