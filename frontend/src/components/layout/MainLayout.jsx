import React, { useState, useEffect } from 'react';
import GlassBackground from './GlassBackground';
import GlassSidebar from './GlassSidebar';
import GlassTopbar from './GlassTopbar';
import GlassShell from '../common/GlassShell';

export default function MainLayout({ activeTab, setActiveTab, onRefresh, onOpenProfile, children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [broadcast, setBroadcast] = useState(() => {
    try { return JSON.parse(localStorage.getItem('saas_broadcast_announcement')); } catch { return null; }
  });
  const [dismissedMsg, setDismissedMsg] = useState('');

  useEffect(() => {
    const syncBroadcast = () => {
      try {
        setBroadcast(JSON.parse(localStorage.getItem('saas_broadcast_announcement')));
      } catch {
        setBroadcast(null);
      }
    };
    window.addEventListener('storage', syncBroadcast);
    const id = setInterval(syncBroadcast, 3000);
    return () => {
      window.removeEventListener('storage', syncBroadcast);
      clearInterval(id);
    };
  }, []);

  // Close mobile drawer on ESC key & lock body scroll while open
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <div className="relative h-dvh w-full flex items-center justify-center p-1.5 sm:p-3 md:p-4 bg-transparent overflow-hidden selection:bg-blue-500/20 selection:text-blue-900">
      {/* 1. Ambient Glass Refraction Background Blobs */}
      <GlassBackground />

      {/* 2. Master Outer Glass Shell */}
      <GlassShell>
        <div className="dashboard-layout-row flex gap-3 md:gap-6 items-stretch h-full overflow-hidden">
          {/* Left: Desktop/Tablet Sidebar + Mobile Off-Canvas Drawer */}
          <GlassSidebar
            activeTab={activeTab}
            setActiveTab={(tab) => {
              setActiveTab(tab);
              setMobileMenuOpen(false);
            }}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />

          {/* Right: Main Dashboard Area */}
          <div className="dashboard-main-content flex-1 w-full min-w-0 h-full flex flex-col overflow-hidden">
            {/* Top Bar with Hamburger (mobile), Avatar, Search, and Action Pills */}
            <GlassTopbar 
              onRefresh={onRefresh} 
              onOpenProfile={onOpenProfile} 
              onNavigateNotifications={() => setActiveTab('notifications')}
              setActiveTab={setActiveTab}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
            />

            {localStorage.getItem('saas_master_backup_user') && (
              <div style={{
                margin: '0 0 10px',
                padding: '9px 16px',
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                fontSize: '12.5px',
                fontWeight: 700,
                background: 'linear-gradient(90deg, #0F172A 0%, #1E293B 100%)',
                color: '#FFFFFF',
                boxShadow: '0 6px 18px rgba(15, 23, 42, 0.18)'
              }}>
                <span>🛠️ Support Mode: Viewing Company ERP ({(() => { try { return JSON.parse(localStorage.getItem('sitepilot_user') || '{}').companyName || 'Client'; } catch { return 'Client'; } })()})</span>
                <button
                  type="button"
                  onClick={() => {
                    const backup = localStorage.getItem('saas_master_backup_user');
                    if (backup) {
                      localStorage.setItem('sitepilot_user', backup);
                      localStorage.removeItem('saas_master_backup_user');
                    }
                    window.location.href = '/master-admin';
                  }}
                  style={{
                    padding: '5px 14px',
                    borderRadius: '9999px',
                    border: 'none',
                    background: '#38BDF8',
                    color: '#0F172A',
                    fontWeight: 800,
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  Exit & Return to Master Admin
                </button>
              </div>
            )}

            {broadcast?.active && broadcast?.message && dismissedMsg !== broadcast.message && (
              <div style={{
                margin: '0 0 12px',
                padding: '10px 16px',
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                fontSize: '13px',
                fontWeight: 700,
                background: broadcast.type === 'WARNING' ? 'rgba(254, 243, 199, 0.95)' : broadcast.type === 'SUCCESS' ? 'rgba(220, 252, 231, 0.95)' : 'rgba(219, 234, 254, 0.95)',
                color: broadcast.type === 'WARNING' ? '#92400E' : broadcast.type === 'SUCCESS' ? '#166534' : '#1E40AF',
                border: broadcast.type === 'WARNING' ? '1px solid #FCD34D' : broadcast.type === 'SUCCESS' ? '1px solid #86EFAC' : '1px solid #93C5FD',
                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)'
              }}>
                <span>📢 {broadcast.message}</span>
                <button
                  type="button"
                  onClick={() => setDismissedMsg(broadcast.message)}
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: 800, color: 'inherit', fontSize: '14px' }}
                  title="Dismiss"
                >
                  ✕
                </button>
              </div>
            )}

            {/* View Content: Only this inner container scrolls! */}
            <main className="dashboard-view-scroll-container flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden">
              {children}
            </main>
          </div>
        </div>
      </GlassShell>
    </div>
  );
}
