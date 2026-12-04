import React, { useState, useEffect } from 'react';
import GlassBackground from './GlassBackground';
import GlassSidebar from './GlassSidebar';
import GlassTopbar from './GlassTopbar';
import GlassShell from '../common/GlassShell';

export default function MainLayout({ activeTab, setActiveTab, onRefresh, onOpenProfile, children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
