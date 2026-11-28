import { authService } from './authService';

const AUDIT_STORAGE_KEY = 'sitepilot_audit_logs';

export const DEFAULT_AUDIT_LOGS = [
  { 
    id: 1, 
    user: 'Mohit Patidar (Super Admin)', 
    role: 'SUPER_ADMIN', 
    action: 'Approved Expense Requisition #APP-102 (₹3,20,000)', 
    ip: '103.21.58.12', 
    time: '13 Nov, 2026 12:45 PM' 
  },
  { 
    id: 2, 
    user: 'Er. Rajesh Verma (Project Manager)', 
    role: 'MANAGER', 
    action: 'Created Purchase Order PO-2026-081 for UltraTech', 
    ip: '103.21.58.14', 
    time: '13 Nov, 2026 11:30 AM' 
  },
  { 
    id: 3, 
    user: 'Suresh Patel (Site Supervisor)', 
    role: 'SUPERVISOR', 
    action: 'Marked 42 Workers Attendance at Skyline Hub', 
    ip: '49.36.128.4', 
    time: '13 Nov, 2026 08:15 AM' 
  },
  { 
    id: 4, 
    user: 'Vikas Gupta (Accounts & Billing)', 
    role: 'ACCOUNTANT', 
    action: 'Generated RA Bill #04 Client Tax Invoice', 
    ip: '103.21.58.20', 
    time: '12 Nov, 2026 05:20 PM' 
  },
];

export const auditService = {
  getLogs: () => {
    try {
      const stored = localStorage.getItem(AUDIT_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed reading audit logs from localStorage:', e);
    }
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(DEFAULT_AUDIT_LOGS));
    return DEFAULT_AUDIT_LOGS;
  },

  log: (action, customUser = null) => {
    try {
      const currentUser = customUser || authService.getCurrentUser() || {
        name: 'Mohit Patidar',
        role: 'SUPER_ADMIN',
        roleBadge: 'Super Admin'
      };

      const now = new Date();
      const formattedTime = now.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });

      const roleBadge = currentUser.roleBadge || currentUser.roleTitle || currentUser.role || 'Super Admin';
      const cleanRoleBadge = roleBadge
        .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
        .trim();

      const newLog = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        user: `${currentUser.name} (${cleanRoleBadge})`,
        role: currentUser.role || 'SUPER_ADMIN',
        action: action,
        ip: '103.21.58.12 (Active Session)',
        time: formattedTime
      };

      const existingLogs = auditService.getLogs();
      const updatedLogs = [newLog, ...existingLogs.slice(0, 99)];
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updatedLogs));

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('sitepilot_audit_updated', { detail: newLog }));
      }

      return newLog;
    } catch (err) {
      console.error('Audit log write error:', err);
      return null;
    }
  },

  clearLogs: () => {
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(DEFAULT_AUDIT_LOGS));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sitepilot_audit_updated'));
    }
    return DEFAULT_AUDIT_LOGS;
  }
};
