import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Users, 
  ShieldCheck, 
  Languages, 
  Smartphone, 
  Wifi, 
  CheckCircle2, 
  Building2, 
  Key, 
  UserPlus, 
  Lock, 
  Sliders, 
  Check, 
  X,
  FileCheck,
  ShieldAlert,
  ArrowLeft,
  Briefcase,
  HardHat,
  Receipt,
  Boxes,
  Calendar,
  Layers,
  Sparkles,
  Eye,
  EyeOff,
  Hammer,
  KeyRound,
  Phone,
  Mail,
  UserCheck,
  Wrench,
  Edit2,
  Trash2,
  UserCog,
  Save,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import FiveItemSelect from '../common/FiveItemSelect';
import { auditService } from '../../services/auditService';

export default function SettingsRolesView() {
  const { user, usersList, refreshUsers, addUser, updatePermissions, updateUser, deleteUser, isSuperAdmin } = useAuth();

  useEffect(() => {
    if (refreshUsers) refreshUsers();
  }, []);
  const [language, setLanguage] = useState('EN');
  const [offlineSync, setOfflineSync] = useState(true);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState(null);

  // Selected user for Super Admin fine-grained permissions editing
  const [editingUser, setEditingUser] = useState(null);
  const [userPermsState, setUserPermsState] = useState([]);
  const [savedSuccessMsg, setSavedSuccessMsg] = useState('');

  // Selected user for Super Admin Profile View & Edit modal
  const [viewingProfileUser, setViewingProfileUser] = useState(null);
  const [editProfileForm, setEditProfileForm] = useState(null);
  const [profileActionSuccess, setProfileActionSuccess] = useState('');
  const [profileActionError, setProfileActionError] = useState('');

  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'SUPERVISOR',
    site: 'Skyline Commercial Hub',
    phone: '',
    department: '',
    agencyName: '',
    trade: 'Civil & Shuttering Works',
    gangSize: '25 Workers'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [userCreatedSuccess, setUserCreatedSuccess] = useState('');

  // Complete List of All Project Sites across the Organization
  const [projectSites, setProjectSites] = useState([
    { value: 'All Sites (Headquarters)', label: 'All Sites (Headquarters / Executive)' },
    { value: 'Skyline Commercial Hub', label: 'Skyline Commercial Hub (Indore)' },
    { value: 'Grand Horizon Enclave', label: 'Grand Horizon Enclave (Bhopal)' },
    { value: 'Mahakal Metro Package', label: 'Mahakal Metro Package (Ujjain)' },
    { value: 'Chamunda Industrial Park', label: 'Chamunda Industrial Park (Dewas)' },
    { value: 'Palm Residency', label: 'Palm Residency (Indore)' },
    { value: 'Skyline Tower', label: 'Skyline Tower (Indore)' },
    { value: 'Green Avenue Luxury Villas', label: 'Green Avenue Luxury Villas (Indore)' },
    { value: 'Marina Villas Waterfront', label: 'Marina Villas Waterfront (Bhopal)' },
    { value: 'Apex Corporate Park', label: 'Apex Corporate Park (Ujjain)' }
  ]);

  useEffect(() => {
    fetch('https://construction-management-system-6gn3.onrender.com/api/projects')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map(p => ({
            value: p.project_name ? p.project_name.split('(')[0].trim() : (p.name || 'Site'),
            label: p.project_name ? `${p.project_name} ${p.site_location ? `(${p.site_location})` : ''}`.trim() : (p.name || 'Site')
          }));
          setProjectSites(prev => {
            const existing = new Set(prev.map(s => s.value.toLowerCase()));
            const newOnes = mapped.filter(m => !existing.has(m.value.toLowerCase()));
            return [...prev, ...newOnes];
          });
        }
      })
      .catch(() => {});
  }, []);

  const roleOptions = [
    { value: 'SUPERVISOR', label: 'Site Supervisor' },
    { value: 'CONTRACTOR', label: 'Subcontractor / Labour Contractor' },
    { value: 'MANAGER', label: 'Project Manager (PM)' },
    { value: 'ACCOUNTANT', label: 'Accounts & Billing Officer' },
    { value: 'STOREKEEPER', label: 'Store & Material Incharge' },
    { value: 'SUPER_ADMIN', label: 'Super Admin / Director' },
    { value: 'CLIENT', label: 'Client / Investor Representative' }
  ];

  const tradeOptions = [
    { value: 'Civil & Shuttering Works', label: 'Civil & Shuttering Works' },
    { value: 'Steel & Rebar Bending', label: 'Steel & Rebar Bending' },
    { value: 'Masonry, Brickwork & Plaster', label: 'Masonry, Brickwork & Plaster' },
    { value: 'Tile, Granite & Flooring', label: 'Tile, Granite & Flooring' },
    { value: 'Electrical & Conduit Piping', label: 'Electrical & Conduit Piping' },
    { value: 'Plumbing & Sanitation', label: 'Plumbing & Sanitation' },
    { value: 'Painting, Putty & Finishing', label: 'Painting, Putty & Finishing' },
    { value: 'Fabrication & Steel Structure', label: 'Fabrication & Steel Structure' },
    { value: 'Excavation & Earthwork', label: 'Excavation & Earthwork' }
  ];

  const allSystemModules = [
    { id: 'overview', label: 'Dashboard Overview', desc: 'KPI cards, site cashflow & recent telemetry', category: 'Executive' },
    { id: 'projects', label: 'Sites & Projects', desc: 'Master projects, locations, codes & milestones', category: 'Operations' },
    { id: 'daily_activity', label: 'Daily Site Activity (DSR)', desc: 'Engineer muster logs, concrete pours & stage milestones', category: 'Field' },
    { id: 'accounts', label: 'Accounts & Billing (RA Bills)', desc: 'Client invoices, running-account bills & GST', category: 'Finance' },
    { id: 'labour', label: 'Labour Workforce Muster', desc: 'Daily attendance rolls, trade wages & contractor agency', category: 'Field' },
    { id: 'materials', label: 'Material & Inventory Assets', desc: 'Inward deliveries, batch pricing & safety reserves', category: 'Supply' },
    { id: 'reports', label: 'Daily Progress Reports (DPR)', desc: 'Milestone work logs, supervisor sign-off & concrete pours', category: 'Field' },
    { id: 'equipment', label: 'Machinery & Equipment Fleet', desc: 'JCB, cranes, transit mixers, daily fuel & rental', category: 'Assets' },
    { id: 'purchase_orders', label: 'Purchase Orders (PO)', desc: 'Official material orders, requisitions & approvals', category: 'Commercial' },
    { id: 'vendors', label: 'Vendor & Supplier Management', desc: 'Suppliers list, GSTIN, wholesale rates & payables', category: 'Commercial' },
    { id: 'tasks_gantt', label: 'Task & Gantt Schedule', desc: 'Timeline planning, critical path & delay tracking', category: 'Planning' },
    { id: 'boq_estimates', label: 'BOQ & Estimates vs Actuals', desc: 'Bill of quantities, cost variances & rates', category: 'Commercial' },
    { id: 'approvals', label: 'Expense Approval Workflow', desc: 'Manager vouchers & owner one-click signoff', category: 'Finance' },
    { id: 'documents', label: 'Document Vault & Compliance NOCs', desc: 'Drawings, municipal approvals & expiry alerts', category: 'Legal' },
    { id: 'cashbook', label: 'Site Cash Book & Petty Cash', desc: 'On-site petty float, emergency bills & slips', category: 'Finance' },
    { id: 'safety_quality', label: 'Safety & Snag Lists', desc: 'OSHA audit checklists, site hazards & finishing defects', category: 'Safety' },
    { id: 'customer_portal', label: 'Customer / Investor Portal', desc: 'Buyer unit progress, photo feed & demand letters', category: 'Client' },
    { id: 'notifications', label: 'WhatsApp / SMS Alert Dispatch', desc: 'Payment due reminders, delay pings & alerts', category: 'System' },
    { id: 'audit_backup', label: 'Audit Trail & Daily Backups', desc: 'Immutable activity logs & automated recovery', category: 'Admin' }
  ];

  const rolesList = [
    { 
      id: 'SUPER_ADMIN', 
      title: 'Super Admin / Director', 
      badge: 'Super Admin',
      desc: 'Complete portfolio oversight, billing approvals, financial P&L, system audit logs, and global user management.',
      scope: 'All 19 Modules (Admin + Write + Approve)' 
    },
    { 
      id: 'MANAGER', 
      title: 'Project Manager (PM)', 
      badge: 'Project Manager',
      desc: 'Site scheduling, Gantt milestones, material requisitions, contractor bills submission & daily progress.',
      scope: 'Sites, Gantt, Materials, Equipment, DPR, PO, Safety' 
    },
    { 
      id: 'SUPERVISOR', 
      title: 'Site Supervisor / Incharge', 
      badge: 'Site Supervisor',
      desc: 'Worker muster attendance, material inward deliveries, daily DPR logs, equipment hours & safety checklists.',
      scope: 'Attendance, DPR Logs, Site Stock Inward, Safety' 
    },
    { 
      id: 'CONTRACTOR', 
      title: 'Subcontractor / Labour Contractor', 
      badge: 'Subcontractor',
      desc: 'Labour muster roll attendance, gang wage statements, work task milestones & contractor bills.',
      scope: 'Labour Muster, Work Tasks, Site Docs' 
    },
    { 
      id: 'ACCOUNTANT', 
      title: 'Accounts & Billing Officer', 
      badge: 'Accounts & Billing',
      desc: 'GST tax invoices, contractor voucher payouts, cash book floats, vendor ledger reconciliation & RA bills.',
      scope: 'Accounts, RA Bills, Cash Book, PO, Vendors' 
    },
    { 
      id: 'STOREKEEPER', 
      title: 'Store & Material Incharge', 
      badge: 'Store Incharge',
      desc: 'Warehouse stock balances, cement/steel inward inspection, minimum safety reserves & plant machinery logs.',
      scope: 'Materials, Equipment, Stock Thresholds, Vendors' 
    },
    { 
      id: 'CLIENT', 
      title: 'Client / Investor', 
      badge: 'Client Portal',
      desc: 'External visibility into construction milestones, work completion % and payment demand notices.',
      scope: 'Customer Portal, Milestone Photos, Demand Letters' 
    }
  ];

  // Open Permissions Configuration for a specific user
  const handleOpenPermsModal = (targetUser) => {
    setEditingUser(targetUser);
    setUserPermsState(targetUser.customPermissions || []);
  };

  const handleToggleModulePerm = (moduleId) => {
    setUserPermsState(prev => {
      if (prev.includes(moduleId)) {
        return prev.filter(m => m !== moduleId);
      } else {
        return [...prev, moduleId];
      }
    });
  };

  const handleSelectAllPerms = () => {
    setUserPermsState(allSystemModules.map(m => m.id));
  };

  const handleSelectFieldOnly = () => {
    setUserPermsState(['overview', 'labour', 'reports', 'materials', 'equipment', 'safety_quality', 'documents', 'notifications', 'settings']);
  };

  const handleSelectFinanceOnly = () => {
    setUserPermsState(['overview', 'accounts', 'purchase_orders', 'vendors', 'approvals', 'cashbook', 'boq_estimates', 'documents', 'notifications', 'settings']);
  };

  const handleClearAllPerms = () => {
    setUserPermsState(['overview', 'settings']);
  };

  const handleSaveUserPermissions = (e) => {
    e.preventDefault();
    if (!editingUser) return;
    updatePermissions(editingUser.id, userPermsState);
    setSavedSuccessMsg(`Permissions updated successfully for ${editingUser.name}!`);
    setTimeout(() => {
      setSavedSuccessMsg('');
      setEditingUser(null);
    }, 1200);
  };

  // Open Profile View & Edit Modal for Super Admin
  const handleOpenUserProfile = (targetUser) => {
    setViewingProfileUser(targetUser);
    setEditProfileForm({
      name: targetUser.name || '',
      email: targetUser.email || '',
      phone: targetUser.phone || '',
      role: targetUser.role || 'SUPERVISOR',
      roleBadge: (targetUser.roleBadge || targetUser.role || '').replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '').replace(/👑|🏗️|👷|💼|📦|🏛️|🔨/g, '').trim(),
      site: targetUser.site || 'Skyline Commercial Hub',
      department: targetUser.department || '',
      password: targetUser.password || '',
      status: targetUser.status || 'ACTIVE'
    });
    setProfileActionSuccess('');
    setProfileActionError('');
  };

  const handleSaveUserProfile = (e) => {
    e.preventDefault();
    if (!viewingProfileUser || !editProfileForm) return;

    if (!editProfileForm.name.trim()) {
      setProfileActionError('Personnel name cannot be empty.');
      return;
    }
    if (!editProfileForm.email.trim()) {
      setProfileActionError('Email address cannot be empty.');
      return;
    }

    try {
      const updated = updateUser(viewingProfileUser.id, {
        name: editProfileForm.name.trim(),
        email: editProfileForm.email.trim(),
        phone: editProfileForm.phone.trim(),
        role: editProfileForm.role,
        roleBadge: editProfileForm.roleBadge,
        site: editProfileForm.site,
        department: editProfileForm.department.trim(),
        password: editProfileForm.password ? editProfileForm.password.trim() : viewingProfileUser.password,
        status: editProfileForm.status
      });

      auditService.log(`Super Admin updated profile for personnel "${editProfileForm.name}" (${editProfileForm.roleBadge})`);
      setViewingProfileUser(updated);
      setProfileActionSuccess(`Profile for ${editProfileForm.name} updated successfully!`);
      setTimeout(() => {
        setProfileActionSuccess('');
        setViewingProfileUser(null);
      }, 1200);
    } catch (err) {
      setProfileActionError(err.message || 'Failed to update user profile.');
    }
  };

  const handleDeleteUser = (targetUser) => {
    if (targetUser.role === 'SUPER_ADMIN') {
      alert('Super Admin root account cannot be deleted.');
      return;
    }
    setDeleteConfirmUser(targetUser);
  };

  const confirmDeleteUser = () => {
    if (!deleteConfirmUser) return;
    const targetUser = deleteConfirmUser;
    try {
      deleteUser(targetUser.id);
      auditService.log(`Super Admin permanently deleted user account "${targetUser.name}" (${targetUser.role})`);
      setViewingProfileUser(null);
      setDeleteConfirmUser(null);
      setSavedSuccessMsg(`User ${targetUser.name} removed successfully.`);
      setTimeout(() => setSavedSuccessMsg(''), 3000);
    } catch (err) {
      alert(err.message || 'Failed to delete user.');
    }
  };

  const handleCreateUser = (e) => {
    e.preventDefault();
    if (!newUserForm.name || !newUserForm.email) return;

    const matchedRole = rolesList.find(r => r.id === newUserForm.role);
    const assignedPassword = newUserForm.password || 'Site@2026';
    
    addUser({
      ...newUserForm,
      roleTitle: matchedRole?.title || newUserForm.role,
      roleBadge: matchedRole?.badge || newUserForm.role,
      password: assignedPassword
    });

    setUserCreatedSuccess(`Account issued for ${newUserForm.name} (${matchedRole?.badge || newUserForm.role})!`);
    
    setTimeout(() => {
      setUserCreatedSuccess('');
      setShowAddUserModal(false);
      setNewUserForm({
        name: '',
        email: '',
        password: '',
        role: 'SUPERVISOR',
        site: 'Skyline Commercial Hub',
        phone: '',
        department: '',
        agencyName: '',
        trade: 'Civil & Shuttering Works',
        gangSize: '25 Workers'
      });
    }, 1200);
  };

  // =========================================================================
  // 1. FULL-SCREEN / WIDESCREEN CONFIGURE ACCESS PAGE
  // =========================================================================
  if (editingUser) {
    const percentGranted = Math.round((userPermsState.length / allSystemModules.length) * 100);

    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%', paddingBottom: '40px' }}>
        {/* Sticky Top Header Bar */}
        <div 
          style={{
            position: 'sticky',
            top: '0px',
            zIndex: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 18px',
            marginBottom: '8px',
            gap: '16px',
            flexWrap: 'wrap',
            borderRadius: '18px',
            background: 'rgba(232, 242, 255, 0.85)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.85)',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button 
              type="button"
              onClick={() => setEditingUser(null)}
              className="glass-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#0F172A',
                cursor: 'pointer',
                background: 'rgba(255, 255, 255, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.9)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Settings</span>
            </button>

            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Configure Access Permissions for {editingUser.name}
              </h1>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setEditingUser(null)}
            className="glass-pill"
            style={{
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#64748B',
              background: 'rgba(255, 255, 255, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.7)',
              cursor: 'pointer'
            }}
          >
            Cancel & Exit
          </button>
        </div>

        {savedSuccessMsg && (
          <div style={{ 
            padding: '12px 18px', 
            borderRadius: '14px', 
            background: '#D1FAE5', 
            color: '#059669', 
            fontSize: '13px', 
            fontWeight: 700, 
            marginBottom: '20px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            boxShadow: '0 4px 12px rgba(5, 150, 105, 0.15)'
          }}>
            <CheckCircle2 size={18} />
            <span>{savedSuccessMsg}</span>
          </div>
        )}

        {/* Full-Page Permission Layout: Top Summary Bar + Full-Width Module Grid */}
        <form onSubmit={handleSaveUserPermissions} style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '20px', 
          width: '100%' 
        }}>
          {/* Top Full-Width User Identity, Progress Meter & Save Action Bar */}
          <div className="glass-card" style={{ 
            padding: '20px 26px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            flexWrap: 'wrap', 
            gap: '20px',
            width: '100%'
          }}>
            {/* User Info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: '240px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: '#0F172A',
                color: '#ffffff',
                fontWeight: 900,
                fontSize: '17px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 18px rgba(15, 23, 42, 0.2)',
                flexShrink: 0
              }}>
                {editingUser.avatar || 'U'}
              </div>
              <div>
                <div style={{ fontSize: '16.5px', fontWeight: 900, color: '#0F172A' }}>
                  {editingUser.name}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px', flexWrap: 'wrap' }}>
                  <span className="glass-pill" style={{ padding: '2px 8px', fontSize: '11px', fontWeight: 800 }}>
                    {(editingUser.roleBadge || editingUser.role || '').replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '').replace(/👑|🏗️|👷|💼|📦|🏛️|🔨/g, '').trim()}
                  </span>
                  <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>
                    {editingUser.site}
                  </span>
                </div>
              </div>
            </div>

            {/* Clearance Progress Meter */}
            <div style={{ flex: '1 1 280px', maxWidth: '420px', padding: '12px 16px', borderRadius: '14px', background: 'rgba(255, 255, 255, 0.78)', border: '1px solid rgba(226, 232, 240, 0.85)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#475569', letterSpacing: '0.4px' }}>CLEARANCE LEVEL</span>
                <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#2563EB' }}>
                  {userPermsState.length} / {allSystemModules.length} Modules ({percentGranted}%)
                </span>
              </div>
              <div style={{ width: '100%', height: '8px', borderRadius: '9999px', background: '#E2E8F0', overflow: 'hidden' }}>
                <div style={{
                  width: `${percentGranted}%`,
                  height: '100%',
                  borderRadius: '9999px',
                  background: 'linear-gradient(90deg, #2563EB, #60A5FA)',
                  transition: 'width 0.25s ease'
                }} />
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="submit"
                className="btn-solid-dark"
                style={{
                  padding: '12px 22px',
                  borderRadius: '12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                <FileCheck size={16} />
                <span>Save & Apply Access Permissions</span>
              </button>
            </div>
          </div>

          {/* Full-Page Width Module Clearances Card */}
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Select Module Clearances
                </h3>
                <span style={{ fontSize: '12px', color: '#64748B' }}>
                  Check the modules {editingUser.name.split(' ')[0]} is allowed to view and operate across the sidebar
                </span>
              </div>

              {/* Quick Preset Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <button 
                  type="button" 
                  onClick={handleSelectAllPerms}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(37, 99, 235, 0.3)',
                    background: 'rgba(37, 99, 235, 0.08)',
                    color: '#2563EB',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Grant All ({allSystemModules.length})
                </button>
                <button 
                  type="button" 
                  onClick={handleSelectFieldOnly}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(217, 119, 6, 0.3)',
                    background: 'rgba(217, 119, 6, 0.08)',
                    color: '#D97706',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Field Only
                </button>
                <button 
                  type="button" 
                  onClick={handleSelectFinanceOnly}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(5, 150, 105, 0.3)',
                    background: 'rgba(5, 150, 105, 0.08)',
                    color: '#059669',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Finance Only
                </button>
                <button 
                  type="button" 
                  onClick={handleClearAllPerms}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: '#ffffff',
                    color: '#64748B',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Full-Width Multi-Column Interactive Module Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))', gap: '12px' }}>
              {allSystemModules.map(mod => {
                const isChecked = userPermsState.includes(mod.id);
                return (
                  <div
                    key={mod.id}
                    onClick={() => handleToggleModulePerm(mod.id)}
                    style={{
                      padding: '14px 16px',
                      borderRadius: '14px',
                      background: isChecked ? 'rgba(37, 99, 235, 0.06)' : 'rgba(255, 255, 255, 0.85)',
                      border: isChecked ? '1.5px solid #2563EB' : '1px solid rgba(226, 232, 240, 0.85)',
                      boxShadow: isChecked ? '0 4px 12px rgba(37, 99, 235, 0.08)' : 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <input 
                      type="checkbox" 
                      checked={isChecked}
                      onChange={() => {}} // handled by parent div
                      style={{ marginTop: '3px', cursor: 'pointer', width: '16px', height: '16px', accentColor: '#2563EB', flexShrink: 0 }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                        <span style={{ fontSize: '12.5px', fontWeight: 800, color: isChecked ? '#0F172A' : '#64748B' }}>
                          {mod.label}
                        </span>
                        <span style={{ fontSize: '9.5px', fontWeight: 700, padding: '2px 6px', borderRadius: '4px', background: 'rgba(241, 245, 249, 0.9)', color: '#64748B', flexShrink: 0 }}>
                          {mod.category}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '4px', lineHeight: 1.35 }}>
                        {mod.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Security Footnote & Save Action Bar */}
            <div style={{ 
              borderTop: '1px solid rgba(226, 232, 240, 0.85)', 
              paddingTop: '16px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              flexWrap: 'wrap', 
              gap: '14px' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#64748B' }}>
                <ShieldCheck size={16} color="#10B981" style={{ flexShrink: 0 }} />
                <span>
                  Admin will enforce this access policy. Unchecked modules will be hidden from {editingUser.name.split(' ')[0]}'s sidebar immediately upon saving.
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="glass-pill"
                  style={{
                    padding: '10px 20px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: '#64748B',
                    cursor: 'pointer'
                  }}
                >
                  Cancel & Return
                </button>
                <button
                  type="submit"
                  className="btn-solid-dark"
                  style={{
                    padding: '11px 24px',
                    borderRadius: '12px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  <FileCheck size={16} />
                  <span>Save & Apply Access Permissions</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // 1.5 FULL-PAGE VIEW & EDIT PERSONNEL PROFILE
  // =========================================================================
  if (viewingProfileUser && editProfileForm) {
    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%', paddingBottom: '60px' }}>
        {/* Sticky Top Header Bar */}
        <div 
          style={{
            position: 'sticky',
            top: '0px',
            zIndex: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 18px',
            marginBottom: '16px',
            gap: '16px',
            flexWrap: 'wrap',
            borderRadius: '18px',
            background: 'rgba(232, 242, 255, 0.85)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.85)',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button 
              type="button"
              onClick={() => setViewingProfileUser(null)}
              className="glass-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#0F172A',
                cursor: 'pointer',
                background: 'rgba(255, 255, 255, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.9)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Settings</span>
            </button>

            <div>
              <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Personnel Profile & Account: {viewingProfileUser.name}
              </h1>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '2px 0 0 0' }}>
                Super Admin Account Oversight, Credentials Reset, Site Assignment & Governance
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button 
              type="button"
              onClick={() => setViewingProfileUser(null)}
              className="glass-pill"
              style={{
                padding: '8px 16px',
                fontSize: '12px',
                fontWeight: 600,
                color: '#64748B',
                background: 'rgba(255, 255, 255, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.7)',
                cursor: 'pointer'
              }}
            >
              Cancel & Exit
            </button>
          </div>
        </div>

        {profileActionSuccess && (
          <div style={{ 
            padding: '12px 18px', 
            borderRadius: '14px', 
            background: '#D1FAE5', 
            color: '#059669', 
            fontSize: '13px', 
            fontWeight: 700, 
            marginBottom: '16px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            boxShadow: '0 4px 12px rgba(5, 150, 105, 0.15)'
          }}>
            <CheckCircle2 size={18} />
            <span>{profileActionSuccess}</span>
          </div>
        )}

        {profileActionError && (
          <div style={{ 
            padding: '12px 18px', 
            borderRadius: '14px', 
            background: '#FEF2F2', 
            color: '#991B1B', 
            fontSize: '13px', 
            fontWeight: 700, 
            marginBottom: '16px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            boxShadow: '0 4px 12px rgba(220, 38, 38, 0.15)'
          }}>
            <AlertTriangle size={18} />
            <span>{profileActionError}</span>
          </div>
        )}

        {/* 2-Column Full-Page Layout matching SitePilot Theme */}
        <form onSubmit={handleSaveUserProfile} style={{ 
          display: 'grid', 
          gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 0.9fr)', 
          gap: '24px', 
          alignItems: 'stretch',
          width: '100%' 
        }}>
          {/* Left Column: Comprehensive Edit Form */}
          <div className="glass-card" style={{ padding: '28px 30px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '14px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Edit Personnel Information
                </h3>
                <span style={{ fontSize: '12px', color: '#64748B' }}>
                  Update contact credentials, security password, and construction project deployment
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    FULL NAME *
                  </label>
                  <input
                    type="text"
                    required
                    value={editProfileForm.name}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, name: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#0F172A',
                      outline: 'none',
                      background: '#FFFFFF'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    CORPORATE EMAIL *
                  </label>
                  <input
                    type="email"
                    required
                    value={editProfileForm.email}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, email: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none',
                      background: '#FFFFFF'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    PHONE NUMBER
                  </label>
                  <input
                    type="text"
                    placeholder="+91 98260 11223"
                    value={editProfileForm.phone}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, phone: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none',
                      background: '#FFFFFF'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    LOGIN PASSWORD
                  </label>
                  <input
                    type="text"
                    placeholder="Reset account password"
                    value={editProfileForm.password}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, password: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none',
                      background: '#FFFFFF'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    ASSIGNED CONSTRUCTION SITE
                  </label>
                  <FiveItemSelect
                    value={editProfileForm.site}
                    onChange={(val) => setEditProfileForm({ ...editProfileForm, site: val })}
                    options={projectSites}
                    placeholder="Select Assigned Site"
                    buttonStyle={{
                      height: '44px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      padding: '0 14px',
                      background: '#ffffff'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    DEPARTMENT / DISCIPLINE
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Civil Engineering, Site Operations"
                    value={editProfileForm.department}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, department: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none',
                      background: '#FFFFFF'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    ROLE BADGE / TITLE
                  </label>
                  <input
                    type="text"
                    value={editProfileForm.roleBadge}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, roleBadge: e.target.value })}
                    disabled={viewingProfileUser.role === 'SUPER_ADMIN'}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none',
                      background: viewingProfileUser.role === 'SUPER_ADMIN' ? '#F1F5F9' : '#FFFFFF'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    ACCOUNT STATUS
                  </label>
                  <FiveItemSelect
                    value={editProfileForm.status}
                    onChange={(val) => setEditProfileForm({ ...editProfileForm, status: val })}
                    options={[
                      { value: 'ACTIVE', label: 'Active Account (Access Allowed)' },
                      { value: 'SUSPENDED', label: 'Suspended (Access Temporarily Blocked)' }
                    ]}
                    placeholder="Select Status"
                    buttonStyle={{
                      height: '44px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      padding: '0 14px',
                      background: '#ffffff'
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(226, 232, 240, 0.8)' }}>
              <button
                type="button"
                onClick={() => setViewingProfileUser(null)}
                className="glass-pill"
                style={{
                  padding: '10px 22px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  color: '#64748B',
                  cursor: 'pointer'
                }}
              >
                Cancel & Return
              </button>

              <button
                type="submit"
                className="btn-solid-dark"
                style={{
                  padding: '12px 28px',
                  borderRadius: '12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(15, 23, 42, 0.25)'
                }}
              >
                <Save size={16} />
                <span>Save Profile Changes</span>
              </button>
            </div>
          </div>

          {/* Right Column: Live Identity Card & Quick Account Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%', justifyContent: 'space-between' }}>
            {/* Live Profile Telemetry Card */}
            <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '18px', flex: 1 }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', letterSpacing: '0.4px' }}>
                LIVE PREVIEW CARD
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '50%',
                  background: '#0F172A',
                  color: '#ffffff',
                  fontWeight: 900,
                  fontSize: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 6px 18px rgba(15, 23, 42, 0.2)',
                  flexShrink: 0
                }}>
                  {(editProfileForm.name || 'U').split(/\s+/).map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: '17px', fontWeight: 900, color: '#0F172A' }}>
                    {editProfileForm.name || 'Personnel Name'}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px', flexWrap: 'wrap' }}>
                    <span className="glass-pill" style={{ padding: '2px 8px', fontSize: '11px', fontWeight: 800 }}>
                      {editProfileForm.roleBadge || viewingProfileUser.role}
                    </span>
                    <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                      {editProfileForm.site}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ padding: '14px', borderRadius: '14px', background: 'rgba(255, 255, 255, 0.75)', border: '1px solid rgba(226, 232, 240, 0.85)', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                  <span>Email:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{editProfileForm.email}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                  <span>Phone:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{editProfileForm.phone || 'N/A'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                  <span>Department:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{editProfileForm.department || 'Not Assigned'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                  <span>Account Status:</span>
                  <span style={{
                    fontWeight: 800,
                    padding: '1px 8px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    background: editProfileForm.status === 'ACTIVE' ? '#DCFCE7' : '#FEE2E2',
                    color: editProfileForm.status === 'ACTIVE' ? '#15803D' : '#DC2626'
                  }}>
                    {editProfileForm.status}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '11.5px', color: '#64748B', lineHeight: 1.4 }}>
                <ShieldCheck size={16} color="#10B981" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  Super Admin credentials update takes immediate effect. User will use the updated password to login.
                </span>
              </div>
            </div>

            {/* Danger Zone: Account Deletion */}
            <div className="glass-card" style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '12px', border: '1px solid rgba(239, 68, 68, 0.25)', background: 'rgba(254, 242, 242, 0.55)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#DC2626', fontWeight: 800, fontSize: '13.5px' }}>
                <AlertTriangle size={16} />
                <span>Account Deletion & Removal</span>
              </div>
              <p style={{ fontSize: '11.5px', color: '#64748B', margin: 0, lineHeight: 1.4 }}>
                Permanently deletes this user profile from the database and revokes all construction site clearances.
              </p>
              {viewingProfileUser.role !== 'SUPER_ADMIN' ? (
                <button
                  type="button"
                  onClick={() => handleDeleteUser(viewingProfileUser)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '10px',
                    border: '1px solid #FECACA',
                    background: '#FFFFFF',
                    color: '#DC2626',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    boxShadow: '0 2px 6px rgba(220, 38, 38, 0.1)'
                  }}
                >
                  <Trash2 size={14} />
                  <span>Delete User Account</span>
                </button>
              ) : (
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                  Super Admin root account cannot be deleted.
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // 2. FULL-SCREEN / WIDESCREEN ADD STAFF & SUBCONTRACTOR PAGE
  // =========================================================================
  if (showAddUserModal) {
    const isContractor = newUserForm.role === 'CONTRACTOR';

    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%', paddingBottom: '40px' }}>
        {/* Sticky Top Header Bar */}
        <div 
          style={{
            position: 'sticky',
            top: '0px',
            zIndex: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 18px',
            marginBottom: '8px',
            gap: '16px',
            flexWrap: 'wrap',
            borderRadius: '18px',
            background: 'rgba(232, 242, 255, 0.85)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.85)',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button 
              type="button"
              onClick={() => setShowAddUserModal(false)}
              className="glass-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#0F172A',
                cursor: 'pointer',
                background: 'rgba(255, 255, 255, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.9)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Settings</span>
            </button>

            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                {isContractor 
                  ? 'Register Subcontractor / Contractor Account' 
                  : 'Add Authorized Staff Member'}
              </h1>
              <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
                Create corporate credentials, set initial login password, and assign site role clearance
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setShowAddUserModal(false)}
            className="glass-pill"
            style={{
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#64748B',
              background: 'rgba(255, 255, 255, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.7)',
              cursor: 'pointer'
            }}
          >
            Cancel & Exit
          </button>
        </div>

        {userCreatedSuccess && (
          <div style={{ 
            padding: '14px 20px', 
            borderRadius: '14px', 
            background: '#D1FAE5', 
            color: '#059669', 
            fontSize: '13.5px', 
            fontWeight: 700, 
            marginBottom: '20px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '10px',
            boxShadow: '0 4px 12px rgba(5, 150, 105, 0.15)'
          }}>
            <CheckCircle2 size={20} />
            <span>{userCreatedSuccess}</span>
          </div>
        )}

        {/* Full-Width Widescreen Form Container (Compact 2-Column Grid, Zero Vertical Scrolling) */}
        <form onSubmit={handleCreateUser} className="glass-card" style={{ width: '100%', padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '14px' }}>
            <div>
              <h3 style={{ fontSize: '16.5px', fontWeight: 800, color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UserCheck size={18} color="#2563EB" />
                <span>Account Credentials & Role Profile</span>
              </h3>
              <span style={{ fontSize: '12px', color: '#64748B' }}>
                Enter personnel profile details, initial login password and site workplace assignment
              </span>
            </div>
            <span className="glass-pill" style={{ padding: '3px 12px', fontSize: '11px', fontWeight: 700 }}>
              {isContractor ? 'Subcontractor Account' : 'Staff Account'}
            </span>
          </div>

          {/* 2-Column Balanced Grid across Wide Card */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 24px' }}>
            {/* Row 1: Full Name & Corporate Email */}
            <div className="form-group">
              <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '5px', letterSpacing: '0.02em' }}>
                FULL NAME *
              </label>
              <input 
                type="text" 
                required 
                placeholder="Enter personnel full name (e.g. Ramesh Patel)"
                value={newUserForm.name} 
                onChange={e => setNewUserForm({ ...newUserForm, name: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid rgba(203, 213, 225, 0.85)',
                  background: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#0F172A',
                  outline: 'none'
                }}
              />
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '5px', letterSpacing: '0.02em' }}>
                CORPORATE / LOGIN EMAIL
              </label>
              <input 
                type="email" 
                required 
                placeholder={isContractor ? "contractor@sitepilot.in" : "staff@sitepilot.in"}
                value={newUserForm.email} 
                onChange={e => setNewUserForm({ ...newUserForm, email: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid rgba(203, 213, 225, 0.85)',
                  background: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#0F172A',
                  outline: 'none'
                }}
              />
            </div>

            {/* Row 2: Initial Password & Contact Mobile */}
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', letterSpacing: '0.02em' }}>
                  INITIAL LOGIN PASSWORD
                </label>
                <button
                  type="button"
                  onClick={() => setNewUserForm({ ...newUserForm, password: 'Site#' + Math.floor(1000 + Math.random() * 9000) })}
                  style={{ border: 'none', background: 'transparent', color: '#2563EB', fontSize: '11px', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                >
                  Generate Strong
                </button>
              </div>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  required 
                  placeholder="Create login password"
                  value={newUserForm.password} 
                  onChange={e => setNewUserForm({ ...newUserForm, password: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 42px 10px 14px',
                    borderRadius: '10px',
                    border: '1px solid rgba(203, 213, 225, 0.85)',
                    background: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#0F172A',
                    outline: 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    color: '#64748B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px'
                  }}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '5px', letterSpacing: '0.02em' }}>
                CONTACT MOBILE NUMBER
              </label>
              <input 
                type="text" 
                placeholder="+91 98260 77889"
                value={newUserForm.phone} 
                onChange={e => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid rgba(203, 213, 225, 0.85)',
                  background: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#0F172A',
                  outline: 'none'
                }}
              />
            </div>

            {/* Row 3: Assigned Role & Assigned Construction Site */}
            <div className="form-group">
              <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '5px', letterSpacing: '0.02em' }}>
                ASSIGNED ROLE
              </label>
              <FiveItemSelect
                value={newUserForm.role}
                onChange={r => {
                  setNewUserForm({ 
                    ...newUserForm, 
                    role: r,
                    agencyName: r === 'CONTRACTOR' ? (newUserForm.agencyName || 'Devendra Labour & Shuttering Agency') : newUserForm.agencyName
                  });
                }}
                options={roleOptions}
                placeholder="Select Assigned Role"
              />
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '5px', letterSpacing: '0.02em' }}>
                ASSIGNED CONSTRUCTION SITE
              </label>
              <FiveItemSelect
                value={newUserForm.site}
                onChange={s => setNewUserForm({ ...newUserForm, site: s })}
                options={projectSites}
                placeholder="Select Construction Site"
              />
            </div>

            {/* Row 4: Department / Division */}
            <div className="form-group">
              <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '5px', letterSpacing: '0.02em' }}>
                DEPARTMENT / DIVISION
              </label>
              <input 
                type="text" 
                placeholder={isContractor ? "Labour & Subcontracting Wing" : "Field Operations & Engineering"}
                value={newUserForm.department} 
                onChange={e => setNewUserForm({ ...newUserForm, department: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid rgba(203, 213, 225, 0.85)',
                  background: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#0F172A',
                  outline: 'none'
                }}
              />
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '5px', letterSpacing: '0.02em' }}>
                AUTHORIZATION CLEARANCE
              </label>
              <div style={{
                padding: '10px 14px',
                borderRadius: '10px',
                background: 'rgba(241, 245, 249, 0.8)',
                border: '1px solid rgba(226, 232, 240, 0.8)',
                fontSize: '12px',
                fontWeight: 600,
                color: '#475569',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span>{rolesList.find(r => r.id === newUserForm.role)?.scope || 'Site Operations'}</span>
                <span style={{ fontSize: '10.5px', fontWeight: 800, color: '#10B981' }}>✓ Granular RBAC</span>
              </div>
            </div>
          </div>

          {/* Subcontractor Special Fields (when CONTRACTOR is selected) */}
          {isContractor && (
            <div style={{
              padding: '18px 22px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(217, 119, 6, 0.06), rgba(245, 158, 11, 0.04))',
              border: '1.5px solid rgba(217, 119, 6, 0.3)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Hammer size={16} color="#D97706" />
                <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 800, color: '#92400E' }}>
                  Subcontractor Agency Details
                </h4>
                <span style={{ fontSize: '11.5px', color: '#B45309' }}>
                  • Agency and trade assignment for site labour gang
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 24px' }}>
                <div className="form-group">
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#92400E', display: 'block', marginBottom: '5px' }}>
                    AGENCY / FIRM NAME
                  </label>
                  <input 
                    type="text" 
                    placeholder="Devendra Labour & Shuttering Agency"
                    value={newUserForm.agencyName} 
                    onChange={e => setNewUserForm({ ...newUserForm, agencyName: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid rgba(217, 119, 6, 0.35)',
                      background: '#ffffff',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#92400E', display: 'block', marginBottom: '5px' }}>
                    TRADE SPECIALIZATION
                  </label>
                  <FiveItemSelect
                    value={newUserForm.trade}
                    onChange={t => setNewUserForm({ ...newUserForm, trade: t })}
                    options={tradeOptions}
                    placeholder="Select Trade Specialization"
                    buttonStyle={{
                      border: '1px solid rgba(217, 119, 6, 0.35)',
                      color: '#92400E',
                      fontWeight: 700
                    }}
                  />
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#92400E', display: 'block', marginBottom: '5px' }}>
                    LABOUR GANG CAPACITY
                  </label>
                  <input 
                    type="text" 
                    placeholder="25 Workers (Mistri + Beldar + Mazdoor)"
                    value={newUserForm.gangSize} 
                    onChange={e => setNewUserForm({ ...newUserForm, gangSize: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid rgba(217, 119, 6, 0.35)',
                      background: '#ffffff',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#92400E', display: 'block', marginBottom: '5px' }}>
                    CONTRACTOR GSTIN / PAN (OPTIONAL)
                  </label>
                  <input 
                    type="text" 
                    placeholder="23AAACD1234F1Z5"
                    value={newUserForm.gstin || ''} 
                    onChange={e => setNewUserForm({ ...newUserForm, gstin: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid rgba(217, 119, 6, 0.35)',
                      background: '#ffffff',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Action Button Bar */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '14px', marginTop: '6px', paddingTop: '16px', borderTop: '1px solid rgba(226, 232, 240, 0.8)' }}>
            <button 
              type="button"
              onClick={() => setShowAddUserModal(false)}
              className="glass-pill"
              style={{
                padding: '11px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#64748B',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="btn-solid-dark"
              style={{
                padding: '11px 28px',
                borderRadius: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              <UserPlus size={16} />
              <span>
                {isContractor 
                  ? 'Register Subcontractor Account' 
                  : 'Issue Account Credentials'}
              </span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // 3. MAIN SETTINGS & ROLE DIRECTORY VIEW
  // =========================================================================
  return (
    <div className="module-view-container animate-fade-in">
      {/* Header Row */}
      <div className="module-header-row">
        <div>
          <h2 className="module-title">System Settings, Users <span className="amp">&</span> Role Permissions</h2>
          <p className="module-subtitle">Super Admin control center to manage staff access clearance, assign module permissions <span className="amp">&</span> field sync</p>
        </div>
        <button 
          onClick={() => setShowAddUserModal(true)}
          className="btn-dubai-gold"
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <UserPlus size={16} />
          <span>Add Staff User</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="financial-kpi-grid">
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">Active Staff Users</span><span className="fin-icon-pill icon-gold"><Users size={18} /></span></div>
          <div className="fin-val">{usersList.length} Active Personnel</div>
          <div className="fin-sub">Controlled by Super Admin</div>
        </div>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">Your Active Session</span><span className="fin-icon-pill icon-cyan"><ShieldCheck size={18} /></span></div>
          <div className="fin-val text-cyan" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={20} style={{ color: '#06B6D4' }} />
            <span>{user?.roleBadge ? user.roleBadge.replace(/👑\s*/g, '') : 'Super Admin'}</span>
          </div>
          <div className="fin-sub">{user?.name} ({user?.email})</div>
        </div>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">Language Mode</span><span className="fin-icon-pill icon-green"><Languages size={18} /></span></div>
          <div className="fin-val text-green">{language === 'EN' ? 'English (UK/IN)' : 'हिंदी (Hindi)'}</div>
          <div className="fin-sub">Supervisor Hindi UI toggled</div>
        </div>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">Offline Field Sync</span><span className="fin-icon-pill icon-amber"><Wifi size={18} /></span></div>
          <div className="fin-val text-amber">{offlineSync ? 'Auto-Sync On' : 'Sync Paused'}</div>
          <div className="fin-sub">IndexedDB Local Buffer for 4G dropouts</div>
        </div>
      </div>

      {deleteConfirmUser && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: 'rgba(255, 255, 255, 0.72)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1.5px solid rgba(255, 255, 255, 0.85)', borderRadius: '24px', padding: '24px', maxWidth: '420px', width: '100%', boxShadow: '0 24px 50px rgba(15,23,42,0.22)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#FEF2F2', border: '1px solid #FECACA', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Users size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>Delete User Account?</h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>This action cannot be undone</p>
              </div>
            </div>
            <p style={{ fontSize: '13px', color: '#475569', marginBottom: '18px', lineHeight: 1.5 }}>
              Are you sure you want to permanently delete user <strong>"{deleteConfirmUser.name}"</strong> ({deleteConfirmUser.email})?
            </p>
            <div style={{ borderTop: '1px solid rgba(203, 213, 225, 0.6)', paddingTop: '14px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setDeleteConfirmUser(null)} style={{ padding: '8px 18px', borderRadius: '9999px', border: '1px solid rgba(203, 213, 225, 0.8)', background: 'rgba(255,255,255,0.8)', color: '#334155', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
              <button type="button" onClick={confirmDeleteUser} style={{ padding: '8px 18px', borderRadius: '9999px', background: '#DC2626', color: '#fff', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>Delete User</button>
            </div>
          </div>
        </div>
      )}

      {/* Staff Users Directory with Admin Permissions Control */}
      <div className="dubai-card clear-table-card">
        <div className="table-header-bar">
          <div className="table-title-group">
            <Users size={18} className="gold-text" />
            <div>
              <h3 style={{ margin: 0 }}>Authorized Personnel & Access Control</h3>
              <span style={{ fontSize: '11px', color: '#64748B' }}>
                Admin ke hath me control: Click "Configure Access" to customize exactly which modules each user can open
              </span>
            </div>
          </div>
          <span className="glass-pill" style={{ padding: '3px 12px', fontSize: '11px', fontWeight: 700 }}>
            {usersList.length} Personnel
          </span>
        </div>

        <div className="dubai-table-wrap">
          <table className="dubai-table">
            <thead>
              <tr>
                <th style={{ width: '22%' }}>Personnel Name</th>
                <th style={{ width: '16%' }}>Role Identity</th>
                <th style={{ width: '18%' }}>Assigned Site</th>
                <th style={{ width: '18%', textAlign: 'center' }}>Module Clearance Scope</th>
                <th style={{ width: '26%', textAlign: 'center' }}>Access Control (Admin)</th>
              </tr>
            </thead>
            <tbody>
              {usersList.map(u => {
                const grantedCount = (u.customPermissions || []).length;
                return (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          background: '#0F172A',
                          color: '#ffffff',
                          fontWeight: 800,
                          fontSize: '11.5px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {u.avatar || 'U'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>{u.name}</div>
                          <div style={{ fontSize: '11px', color: '#64748B' }}>{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="glass-pill" style={{ padding: '4px 10px', fontSize: '11px', fontWeight: 800 }}>
                        {(u.roleBadge || u.role || '').replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '').replace(/👑|🏗️|👷|💼|📦|🏛️|🔨/g, '').trim()}
                      </span>
                    </td>
                    <td style={{ color: '#475569', fontWeight: 600, fontSize: '12px' }}>
                      {u.site || 'Site Assigned'}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{
                        padding: '3px 10px',
                        borderRadius: '9999px',
                        fontSize: '11px',
                        fontWeight: 800,
                        background: grantedCount >= 15 ? 'rgba(37, 99, 235, 0.1)' : 'rgba(5, 150, 105, 0.1)',
                        color: grantedCount >= 15 ? '#2563EB' : '#059669',
                        border: '1px solid rgba(203, 213, 225, 0.7)'
                      }}>
                        {grantedCount} / {allSystemModules.length} Modules Granted
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => handleOpenUserProfile(u)}
                          title="View & Edit Personnel Profile"
                          style={{
                            padding: '6px 12px',
                            borderRadius: '10px',
                            border: '1px solid rgba(15, 23, 42, 0.2)',
                            background: '#FFFFFF',
                            color: '#0F172A',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            transition: 'all 0.15s ease',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
                          }}
                        >
                          <UserCog size={13} color="#2563EB" />
                          <span>View Profile</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenPermsModal(u)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '10px',
                            border: '1px solid rgba(37, 99, 235, 0.3)',
                            background: 'rgba(37, 99, 235, 0.08)',
                            color: '#2563EB',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <Sliders size={13} />
                          <span>Configure Access</span>
                        </button>

                        {u.role !== 'SUPER_ADMIN' ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u)}
                            title="Delete User Account"
                            style={{
                              padding: '6px 9px',
                              borderRadius: '10px',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              background: 'rgba(239, 68, 68, 0.06)',
                              color: '#DC2626',
                              fontSize: '11px',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        ) : (
                          <div style={{ width: '31px', flexShrink: 0 }} />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role-Based Access Control (RBAC) Matrix Guide */}
      <div className="dubai-card clear-table-card">
        <div className="table-header-bar">
          <div className="table-title-group">
            <Key size={18} className="gold-text" />
            <h3>Default Construction Role Clearances</h3>
          </div>
        </div>

        <div className="dubai-table-wrap">
          <table className="dubai-table">
            <thead>
              <tr>
                <th>Role Level</th>
                <th>Role Description</th>
                <th>Standard Module Scope</th>
                <th>Authorization Type</th>
              </tr>
            </thead>
            <tbody>
              {rolesList.map(r => (
                <tr key={r.id}>
                  <td>
                    <span style={{ fontWeight: 800, fontSize: '12.5px', color: '#0F172A' }}>{r.badge}</span>
                  </td>
                  <td style={{ color: '#475569', fontSize: '12px', maxWidth: '300px', lineHeight: 1.4 }}>
                    {r.desc}
                  </td>
                  <td>
                    <span className="trade-pill">{r.scope}</span>
                  </td>
                  <td>
                    <span style={{ 
                      fontSize: '11px', 
                      fontWeight: 800, 
                      color: r.id === 'SUPER_ADMIN' ? '#2563EB' : r.id === 'CLIENT' ? '#DB2777' : '#059669' 
                    }}>
                      {r.id === 'SUPER_ADMIN' ? 'FULL SYSTEM ADMIN' : r.id === 'CLIENT' ? 'CLIENT VIEW ONLY' : 'ROLE RESTRICTED'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Language & Field Device Preferences */}
      <div className="dubai-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
          Language & Field Device Preferences
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          {/* Language Switcher */}
          <div style={{ padding: '16px', borderRadius: '16px', background: 'rgba(255, 255, 255, 0.6)', border: '1px solid rgba(255, 255, 255, 0.85)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>APPLICATION LANGUAGE (भाषा)</span>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => setLanguage('EN')}
                style={{
                  padding: '8px 18px',
                  borderRadius: '9999px',
                  border: language === 'EN' ? '1px solid #2563EB' : '1px solid rgba(203, 213, 225, 0.8)',
                  background: language === 'EN' ? '#0F172A' : '#ffffff',
                  color: language === 'EN' ? '#ffffff' : '#475569',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                English (Default)
              </button>
              <button 
                onClick={() => setLanguage('HI')}
                style={{
                  padding: '8px 18px',
                  borderRadius: '9999px',
                  border: language === 'HI' ? '1px solid #2563EB' : '1px solid rgba(203, 213, 225, 0.8)',
                  background: language === 'HI' ? '#2563EB' : '#ffffff',
                  color: language === 'HI' ? '#ffffff' : '#475569',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                हिंदी (Hindi for Site Incharges)
              </button>
            </div>
            <span style={{ fontSize: '11px', color: '#64748B' }}>
              {language === 'HI' ? 'साइट सुपरवाइजर के लिए हिंदी लेआउट सक्रिय है।' : 'Standard executive English terminology active.'}
            </span>
          </div>

          {/* Offline Sync Mode */}
          <div style={{ padding: '16px', borderRadius: '16px', background: 'rgba(255, 255, 255, 0.6)', border: '1px solid rgba(255, 255, 255, 0.85)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>OFFLINE FIELD CACHE & PWA SYNC</span>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                Save Offline on Low Network
              </span>
              <button 
                onClick={() => setOfflineSync(!offlineSync)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: offlineSync ? '#10B981' : '#94A3B8',
                  color: '#ffffff',
                  fontSize: '11px',
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
              >
                {offlineSync ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>
            <span style={{ fontSize: '11px', color: '#64748B' }}>
              Workers muster roll & material delivery receipts are stored on IndexedDB and auto-synced upon reconnection.
            </span>
          </div>
        </div>
      </div>

      {/* Super Admin Personnel Profile View & Edit Modal */}
      {viewingProfileUser && editProfileForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 99999,
          background: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div className="glass-card animate-fade-in" style={{
            width: '100%',
            maxWidth: '680px',
            maxHeight: '90vh',
            overflowY: 'auto',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.96), rgba(248, 250, 252, 0.98))',
            borderRadius: '24px',
            border: '1.5px solid rgba(255, 255, 255, 0.9)',
            boxShadow: '0 25px 60px rgba(15, 23, 42, 0.25)',
            padding: '28px 32px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  background: '#0F172A',
                  color: '#ffffff',
                  fontWeight: 900,
                  fontSize: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)',
                  flexShrink: 0
                }}>
                  {viewingProfileUser.avatar || 'U'}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>
                    {viewingProfileUser.name} — Profile & Account Management
                  </h3>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                    Super Admin Direct Edit: Update profile info, credentials, assigned site or delete account
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setViewingProfileUser(null)}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  border: '1px solid rgba(203, 213, 225, 0.8)',
                  background: '#ffffff',
                  color: '#64748B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={16} />
              </button>
            </div>

            {profileActionSuccess && (
              <div style={{
                padding: '10px 16px',
                borderRadius: '12px',
                background: '#ECFDF5',
                border: '1px solid #A7F3D0',
                color: '#065F46',
                fontSize: '12.5px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <CheckCircle2 size={16} />
                <span>{profileActionSuccess}</span>
              </div>
            )}

            {profileActionError && (
              <div style={{
                padding: '10px 16px',
                borderRadius: '12px',
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#991B1B',
                fontSize: '12.5px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertTriangle size={16} />
                <span>{profileActionError}</span>
              </div>
            )}

            {/* Profile Form */}
            <form onSubmit={handleSaveUserProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    FULL NAME *
                  </label>
                  <input
                    type="text"
                    required
                    value={editProfileForm.name}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, name: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    CORPORATE EMAIL *
                  </label>
                  <input
                    type="email"
                    required
                    value={editProfileForm.email}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, email: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    PHONE NUMBER
                  </label>
                  <input
                    type="text"
                    placeholder="+91 98260 11223"
                    value={editProfileForm.phone}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, phone: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    LOGIN PASSWORD
                  </label>
                  <input
                    type="text"
                    placeholder="Reset user password"
                    value={editProfileForm.password}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, password: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    ASSIGNED CONSTRUCTION SITE
                  </label>
                  <FiveItemSelect
                    value={editProfileForm.site}
                    onChange={(val) => setEditProfileForm({ ...editProfileForm, site: val })}
                    options={projectSites}
                    placeholder="Select Assigned Site"
                    buttonStyle={{
                      height: '42px',
                      borderRadius: '10px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      padding: '0 14px',
                      background: '#ffffff'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    DEPARTMENT / DISCIPLINE
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Civil Engineering, Site Operations"
                    value={editProfileForm.department}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, department: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    ROLE BADGE / TITLE
                  </label>
                  <input
                    type="text"
                    value={editProfileForm.roleBadge}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, roleBadge: e.target.value })}
                    disabled={viewingProfileUser.role === 'SUPER_ADMIN'}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none',
                      background: viewingProfileUser.role === 'SUPER_ADMIN' ? '#F1F5F9' : '#FFFFFF'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    ACCOUNT STATUS
                  </label>
                  <FiveItemSelect
                    value={editProfileForm.status}
                    onChange={(val) => setEditProfileForm({ ...editProfileForm, status: val })}
                    options={[
                      { value: 'ACTIVE', label: 'Active Account (Access Allowed)' },
                      { value: 'SUSPENDED', label: 'Suspended (Access Temporarily Blocked)' }
                    ]}
                    placeholder="Select Status"
                    buttonStyle={{
                      height: '42px',
                      borderRadius: '10px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      padding: '0 14px',
                      background: '#ffffff'
                    }}
                  />
                </div>
              </div>

              {/* Bottom Actions Bar in Modal */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                marginTop: '10px',
                borderTop: '1px solid rgba(226, 232, 240, 0.85)',
                paddingTop: '16px'
              }}>
                <div>
                  {viewingProfileUser.role !== 'SUPER_ADMIN' ? (
                    <button
                      type="button"
                      onClick={() => handleDeleteUser(viewingProfileUser)}
                      style={{
                        padding: '9px 16px',
                        borderRadius: '10px',
                        border: '1px solid #FECACA',
                        background: '#FEF2F2',
                        color: '#DC2626',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <Trash2 size={14} />
                      <span>Delete User Account</span>
                    </button>
                  ) : (
                    <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>
                      Super Admin root account is protected and cannot be deleted.
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setViewingProfileUser(null)}
                    className="glass-pill"
                    style={{
                      padding: '9px 18px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#64748B',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn-solid-dark"
                    style={{
                      padding: '10px 22px',
                      borderRadius: '10px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '12.5px',
                      fontWeight: 800,
                      cursor: 'pointer'
                    }}
                  >
                    <Save size={15} />
                    <span>Save Profile Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
