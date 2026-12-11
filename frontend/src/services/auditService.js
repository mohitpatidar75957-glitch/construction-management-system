import { authService } from './authService';

const getAuditStorageKey = () => {
  try {
    const u = authService.getCurrentUser();
    return u?.company_id ? `sitepilot_audit_logs_${u.company_id}` : 'sitepilot_audit_logs';
  } catch { return 'sitepilot_audit_logs'; }
};

export const DEFAULT_AUDIT_LOGS = [];

export const auditService = {
  getLogs: () => {
    try {
      const stored = localStorage.getItem(getAuditStorageKey());
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed reading audit logs from localStorage:', e);
    }
    localStorage.setItem(getAuditStorageKey(), JSON.stringify(DEFAULT_AUDIT_LOGS));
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
      localStorage.setItem(getAuditStorageKey(), JSON.stringify(updatedLogs));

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
    localStorage.setItem(getAuditStorageKey(), JSON.stringify(DEFAULT_AUDIT_LOGS));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sitepilot_audit_updated'));
    }
    return DEFAULT_AUDIT_LOGS;
  }
};
