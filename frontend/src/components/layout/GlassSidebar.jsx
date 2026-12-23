import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, HardHat, Receipt } from 'lucide-react';
import { 
  HiOutlineBuildingOffice2,
  HiOutlineClipboardDocumentCheck,
  HiOutlineBanknotes,
  HiOutlineCube,
  HiOutlineChartBar,
  HiOutlineTruck,
  HiOutlineClipboardDocumentList,
  HiOutlineBuildingStorefront,
  HiOutlineCalendarDays,
  HiOutlineCalculator,
  HiOutlineDocumentText,
  HiOutlineCheckBadge,
  HiOutlineFolderArrowDown,
  HiOutlineCreditCard,
  HiOutlineShieldCheck,
  HiOutlineGlobeAlt,
  HiOutlineBellAlert,
  HiOutlineChatBubbleLeftRight,
  HiOutlinePhone,
  HiOutlineCircleStack,
  HiOutlineCog6Tooth,
  HiChevronUp,
  HiChevronDown,
  HiXMark
} from 'react-icons/hi2';

export default function GlassSidebar({ activeTab, setActiveTab, mobileOpen = false, onCloseMobile }) {
  const { user, canAccess, logout } = useAuth();
  const asideRef = useRef(null);
  const navRef = useRef(null);
  const rafRef = useRef(null);

  const [isHovered, setIsHovered] = useState(false);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const updateScrollState = useCallback(() => {
    if (!navRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = navRef.current;
    setCanScrollUp(scrollTop > 6);
    setCanScrollDown(scrollTop + clientHeight < scrollHeight - 6);
  }, []);

  // Update scroll capability on mount and on window resize
  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [updateScrollState]);

  // Handle scroll events with requestAnimationFrame to prevent render lag
  const handleScroll = () => {
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      updateScrollState();
    });
  };

  // Passive wheel handler on the aside capsule:
  // When cursor is over navEl, native 120fps browser scrolling works automatically.
  // When cursor is over brand icon or padding, forward wheel events to navEl smoothly.
  useEffect(() => {
    const asideEl = asideRef.current;
    const navEl = navRef.current;
    if (!asideEl || !navEl) return;

    const onWheel = (e) => {
      if (navEl.contains(e.target)) return; // Native scrolling takes over
      navEl.scrollTop += e.deltaY;
    };

    asideEl.addEventListener('wheel', onWheel, { passive: true });
    return () => asideEl.removeEventListener('wheel', onWheel);
  }, []);

  const scrollUp = (e) => {
    e.stopPropagation();
    if (navRef.current) {
      navRef.current.scrollBy({ top: -140, behavior: 'smooth' });
    }
  };

  const scrollDown = (e) => {
    e.stopPropagation();
    if (navRef.current) {
      navRef.current.scrollBy({ top: 140, behavior: 'smooth' });
    }
  };

  const menuItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'projects', label: 'Sites & Projects', icon: HiOutlineBuildingOffice2 },
    { id: 'daily_activity', label: 'Daily Site Activity (DSR)', icon: HiOutlineClipboardDocumentCheck },
    { id: 'accounts', label: 'Accounts & Billing (RA Bills)', icon: HiOutlineBanknotes },
    { id: 'staff_payroll', label: 'Staff & Managers Payroll', icon: HiOutlineCreditCard },
    { id: 'labour', label: 'Labour & Workforce Muster', icon: HardHat },
    { id: 'materials', label: 'Material & Inventory Assets', icon: HiOutlineCube },
    { id: 'reports', label: 'Daily Progress (DPR) & Reports', icon: HiOutlineChartBar },
    { id: 'equipment', label: 'Machinery & Equipment Tracking', icon: HiOutlineTruck },
    { id: 'purchase_orders', label: 'Purchase Orders (PO) Approvals', icon: HiOutlineClipboardDocumentList },
    { id: 'vendors', label: 'Vendor & Supplier Management', icon: HiOutlineBuildingStorefront },
    { id: 'tasks_gantt', label: 'Task Scheduling & Gantt Timeline', icon: HiOutlineCalendarDays },
    { id: 'boq_estimates', label: 'BOQ & Cost Estimates vs Actuals', icon: HiOutlineCalculator },
    { id: 'quotations', label: 'Client Quotations & BOQ Proposals', icon: HiOutlineDocumentText },
    { id: 'approvals', label: 'Expense Approval Workflow', icon: HiOutlineCheckBadge },
    { id: 'documents', label: 'Document Manager & Compliance NOCs', icon: HiOutlineFolderArrowDown },
    { id: 'cashbook', label: 'Site Cash Book & Petty Cash Float', icon: HiOutlineCreditCard },
    { id: 'daily_expenses', label: 'Daily Site Expenses', icon: Receipt },
    { id: 'safety_quality', label: 'Safety Checklists & Snag List', icon: HiOutlineShieldCheck },
    { id: 'customer_portal', label: 'Customer & Investor Portal', icon: HiOutlineGlobeAlt },
    { id: 'inquiries', label: 'Website Inquiries & Leads', icon: HiOutlineChatBubbleLeftRight },
    { id: 'team_whatsapp', label: 'Team WhatsApp Connect', icon: HiOutlinePhone },
    { id: 'notifications', label: 'Notifications (WhatsApp / SMS Alerts)', icon: HiOutlineBellAlert },
    { id: 'audit_backup', label: 'System Audit Log & Daily Backups', icon: HiOutlineCircleStack },
  ];

  // RBAC: Filter items according to the logged-in user's role permissions
  const [, setModuleTick] = React.useState(0);
  React.useEffect(() => {
    const sync = () => {
      setModuleTick(t => t + 1);
      if (activeTab && activeTab !== 'overview' && activeTab !== 'dashboard') {
        const cid = user?.tenant_id || user?.company_id || localStorage.getItem('tenant_id') || localStorage.getItem('company_id') || '1';
        try {
          const raw = localStorage.getItem(`saas_company_modules_${cid}`);
          if (raw) {
            const enabled = JSON.parse(raw);
            if (Array.isArray(enabled) && !enabled.includes(activeTab) && setActiveTab) {
              setActiveTab('overview');
            }
          }
        } catch {}
      }
    };
    sync();
    window.addEventListener('storage', sync);
    const id = setInterval(sync, 3000);
    return () => {
      window.removeEventListener('storage', sync);
      clearInterval(id);
    };
  }, [activeTab, user?.company_id, setActiveTab]);

  const visibleItems = menuItems.filter(item => {
    if (!canAccess(item.id)) return false;
    if (item.id === 'overview' || item.id === 'dashboard') return true;
    const cid = user?.tenant_id || user?.company_id || localStorage.getItem('tenant_id') || localStorage.getItem('company_id') || '1';
    try {
      const raw = localStorage.getItem(`saas_company_modules_${cid}`);
      if (!raw) return true;
      const enabled = JSON.parse(raw);
      return Array.isArray(enabled) ? enabled.some(m => m === item.id || String(m).replace(/-/g, '_') === item.id) : true;
    } catch {
      return true;
    }
  });
  // Items that scroll (all except 'overview' which is permanently pinned at the top)
  const scrollableItems = visibleItems.filter(item => item.id !== 'overview');

  return (
    <>
      {/* Mobile Off-Canvas Drawer (< 768px) */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[90] bg-slate-900/50 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <div
        className={`fixed top-0 left-0 h-dvh w-72 max-w-[85vw] z-[100] bg-white/95 backdrop-blur-xl shadow-2xl border-r border-slate-200/80 flex flex-col transition-transform duration-300 ease-out md:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
        }`}
        aria-label="Mobile Navigation"
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-sm">SP</div>
            <span className="font-extrabold text-slate-900 text-base tracking-tight">SitePilot OS</span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100"
          >
            <HiXMark size={22} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon size={20} className="shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-slate-200/80">
          <button
            type="button"
            onClick={() => {
              if (onCloseMobile) onCloseMobile();
              logout();
            }}
            className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-red-50 text-red-600 font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-100"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Desktop & Tablet Floating Vertical Pill Sidebar (>= 768px) */}
      <aside 
        ref={asideRef}
        className="glass-sidebar-capsule hidden md:flex"
      onMouseEnter={() => {
        setIsHovered(true);
        updateScrollState();
      }}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Top Fixed Area: Brand Logo + Dashboard Overview (Fixed & Non-scrolling) */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', marginBottom: '8px', flexShrink: 0 }}>
        {/* Brand Icon Button - Option 5 Skyline Landmark Tower & Spire */}
        <div 
          onClick={() => setActiveTab('overview')}
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '13px',
            background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 18px rgba(37, 99, 235, 0.4)',
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'transform 0.15s ease'
          }}
          title="SitePilot - Construction Management OS"
        >
          {/* Option 5: Pure Vector Skyline Landmark Spire */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            {/* Ground Baseline */}
            <path d="M2 21h20" strokeWidth="2.4"/>
            {/* Left Tower */}
            <path d="M4 21V11l4-2v12"/>
            <path d="M6 14h.01M6 17h.01"/>
            {/* Center Spire Landmark Tower */}
            <path d="M8 21V5l8 3v13"/>
            <path d="M12 2v3" strokeWidth="2.3"/>
            <path d="M10 10h.01M14 11h.01M10 14h.01M14 15h.01M10 18h.01M14 18h.01"/>
            {/* Right Tower */}
            <path d="M16 21V12l4 2v7"/>
            <path d="M18 16h.01"/>
          </svg>
        </div>

        {/* Dashboard Overview Icon Button (Fixed at top, does NOT scroll away) */}
        {canAccess('overview') && (
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            style={{
              width: '38px',
              height: '38px',
              minHeight: '38px',
              borderRadius: '13px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              background: activeTab === 'overview' ? '#ffffff' : 'transparent',
              color: activeTab === 'overview' ? '#2563EB' : '#475569',
              boxShadow: activeTab === 'overview' ? '0 6px 18px rgba(10, 25, 70, 0.12)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.18s ease',
              padding: 0,
              flexShrink: 0
            }}
            aria-label="Dashboard Overview"
            title="Dashboard Overview"
          >
            <LayoutDashboard size={20} strokeWidth={activeTab === 'overview' ? 2.4 : 1.9} />
          </button>
        )}
      </div>

      {/* Middle Scrollable Section: All other module icons scroll smoothly with NO scrollbar line */}
      <div className="sidebar-nav-wrapper">
        {/* Subtle Up Chevron Arrow (Visible on hover when scrolled down) */}
        {isHovered && canScrollUp && (
          <button 
            type="button"
            className="sidebar-scroll-arrow-btn top"
            onClick={scrollUp}
            title="Scroll up"
            aria-label="Scroll up"
          >
            <HiChevronUp size={14} strokeWidth={2.5} />
          </button>
        )}

        {/* Navigation Icons Scrollable Up & Down with NO Scrollbar Line */}
        <nav 
          ref={navRef}
          className="sidebar-nav-list"
          onScroll={handleScroll}
        >
          {scrollableItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  width: '38px',
                  height: '38px',
                  minHeight: '38px',
                  borderRadius: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: 'none',
                  background: isActive ? '#ffffff' : 'transparent',
                  color: isActive ? '#2563EB' : '#475569',
                  boxShadow: isActive ? '0 6px 18px rgba(10, 25, 70, 0.12)' : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.18s ease',
                  padding: 0,
                  flexShrink: 0,
                  position: 'relative'
                }}
                aria-label={item.label}
                title={item.label}
              >
                <Icon size={20} strokeWidth={isActive ? 2.4 : 1.9} />
              </button>
            );
          })}
        </nav>

        {/* Subtle Down Chevron Arrow (Visible on hover when more items exist below) */}
        {isHovered && canScrollDown && (
          <button 
            type="button"
            className="sidebar-scroll-arrow-btn bottom"
            onClick={scrollDown}
            title="Scroll down"
            aria-label="Scroll down"
          >
            <HiChevronDown size={14} strokeWidth={2.5} />
          </button>
        )}
      </div>

      {/* Bottom Settings Button (ALWAYS Pinned cleanly at bottom curve of capsule) */}
      <div style={{ marginTop: 'auto', paddingTop: '8px', flexShrink: 0 }}>
        <button
          onClick={() => setActiveTab('settings')}
          style={{
            width: '38px',
            height: '38px',
            minHeight: '38px',
            borderRadius: '13px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            background: activeTab === 'settings' ? '#ffffff' : 'transparent',
            color: activeTab === 'settings' ? '#2563EB' : '#475569',
            boxShadow: activeTab === 'settings' ? '0 6px 18px rgba(10, 25, 70, 0.12)' : 'none',
            cursor: 'pointer',
            padding: 0,
            flexShrink: 0
          }}
          title="Settings, Roles, Language (Hindi) & PWA"
          aria-label="Settings"
        >
          <HiOutlineCog6Tooth size={20} strokeWidth={activeTab === 'settings' ? 2.4 : 1.9} />
        </button>
      </div>
    </aside>
    </>
  );
}
