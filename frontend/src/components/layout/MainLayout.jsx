import React from 'react';
import GlassBackground from './GlassBackground';
import GlassSidebar from './GlassSidebar';
import GlassTopbar from './GlassTopbar';
import GlassShell from '../common/GlassShell';

export default function MainLayout({ activeTab, setActiveTab, onRefresh, onOpenProfile, children }) {
  return (
    <div className="relative h-screen w-full flex items-center justify-center p-2 sm:p-3 md:p-4 bg-transparent overflow-hidden selection:bg-blue-500/20 selection:text-blue-900">
      {/* 1. Ambient Glass Refraction Background Blobs */}
      <GlassBackground />

      {/* 2. Master Outer Glass Shell (Holds entire dashboard exactly like reference screenshot) */}
      <GlassShell>
        <div className="dashboard-layout-row flex gap-4 md:gap-6 items-stretch h-full overflow-hidden">
          {/* Left: Ultra-narrow floating vertical glass pill sidebar (~56px wide) */}
          <GlassSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

          {/* Right: Main Dashboard Area */}
          <div className="dashboard-main-content flex-1 w-full min-w-0 h-full flex flex-col overflow-hidden">
            {/* Top Bar with Avatar, Search, and Action Pills */}
            <GlassTopbar 
              onRefresh={onRefresh} 
              onOpenProfile={onOpenProfile} 
              onNavigateNotifications={() => setActiveTab('notifications')}
              setActiveTab={setActiveTab}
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
