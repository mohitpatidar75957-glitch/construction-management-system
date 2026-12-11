import React, { useState, useEffect } from "react";
import MainLayout from "./components/layout/MainLayout";
import AppRoutes from "./routes/AppRoutes";
import MasterAdminView from "./components/modules/MasterAdminView";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ProjectProvider } from "./context/ProjectContext";
import LoginPage from "./components/auth/LoginPage";
import UserProfileView from "./components/profile/UserProfileView";

function AppContent() {
  const { user, canAccess, logout } = useAuth();

  // Read initial active tab directly from URL pathname if present (e.g. /daily-activity or /projects)
  const getInitialTabFromUrl = () => {
    const path = window.location.pathname.replace(/^\/+/, '').replace(/-/g, '_');
    return path || 'overview';
  };

  const [activeTab, setActiveTab] = useState(getInitialTabFromUrl);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showProfileView, setShowProfileView] = useState(false);

  // Sync tab changes with Browser URL (pushState)
  const syncUrlWithTab = (tabId) => {
    const urlSlug = tabId === 'overview' ? '/' : `/${tabId.replace(/_/g, '-')}`;
    if (window.location.pathname !== urlSlug) {
      window.history.pushState({ tabId }, '', urlSlug);
    }
  };

  // Listen to browser Back / Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.replace(/^\/+/, '').replace(/-/g, '_');
      setActiveTab(path || 'overview');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync initial URL on mount
  useEffect(() => {
    if (user) {
      syncUrlWithTab(activeTab);
    }
  }, [user]);

  // Auto-redirect if current active tab is forbidden for logged in role
  useEffect(() => {
    if (user && !canAccess(activeTab)) {
      // Don't auto-redirect if user is SUPER_ADMIN
      if (user.role === 'SUPER_ADMIN') return;
      const fallback = user.role === 'CLIENT' ? 'customer_portal' : 'overview';
      setActiveTab(fallback);
      syncUrlWithTab(fallback);
    }
  }, [user, activeTab, canAccess]);

  useEffect(() => {
    if (!user || activeTab === 'master_admin') return;
    const apiBase = import.meta.env.VITE_API_URL
      ? `${import.meta.env.VITE_API_URL}/api`
      : (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
        ? 'http://localhost:5000/api'
        : 'https://construction-management-system-6gn3.onrender.com/api';
    const checkStatus = async () => {
      try {
        const cid = user.companyId || 0;
        const emailParam = user.email ? `&email=${encodeURIComponent(user.email)}` : '';
        const res = await fetch(`${apiBase}/companies/${cid}/status?t=${Date.now()}${emailParam}`);
        if (res.ok) {
          const data = await res.json();
          if (data.status && data.status !== 'ACTIVE') {
            logout();
          }
        }
      } catch (_) {}
    };
    checkStatus();
    const timer = setInterval(checkStatus, 15000);
    return () => clearInterval(timer);
  }, [user, activeTab, logout]);

  useEffect(() => {
    if (user?.email?.toLowerCase() === 'master@sitepilot.in' && activeTab !== 'master_admin') {
      setActiveTab('master_admin');
      syncUrlWithTab('master_admin');
    }
  }, [user, activeTab]);

  if (!user) {
    return <LoginPage />;
  }

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setShowProfileView(false);
    syncUrlWithTab(tabId);
  };

  if (activeTab === 'master_admin') {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #F8FAFC 100%)', padding: '16px 24px 16px 16px' }}>
        <MasterAdminView onBack={() => handleTabChange('overview')} />
      </div>
    );
  }

  return (
    <ProjectProvider>
      <MainLayout 
        activeTab={activeTab} 
        setActiveTab={handleTabChange} 
        onRefresh={() => setRefreshKey(k => k + 1)}
        onOpenProfile={() => setShowProfileView(true)}
      >
        {showProfileView ? (
          <UserProfileView 
            onBack={() => setShowProfileView(false)}
            onNavigateSettings={() => {
              setShowProfileView(false);
              setActiveTab('settings');
            }}
          />
        ) : (
          <div key={`${activeTab}-${refreshKey}`}>
            <AppRoutes activeTab={activeTab} setActiveTab={handleTabChange} />
          </div>
        )}
      </MainLayout>
    </ProjectProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
