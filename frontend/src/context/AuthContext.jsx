import React, { createContext, useContext, useState, useEffect } from 'react';
import authService, { ROLE_PERMISSIONS, DEMO_USERS } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const [usersList, setUsersList] = useState(() => authService.getAllUsers());

  const refreshUsers = async () => {
    const dbUsers = await authService.fetchUsersFromDb();
    if (Array.isArray(dbUsers)) {
      setUsersList(dbUsers);
    }
    return dbUsers;
  };

  // On mount, fetch fresh users from DB
  useEffect(() => {
    let mounted = true;
    authService.fetchUsersFromDb().then(dbUsers => {
      if (mounted && Array.isArray(dbUsers)) {
        setUsersList(dbUsers);
      }
    });
    return () => { mounted = false; };
  }, []);

  const login = async (email, password) => {
    const u = await authService.login(email, password);
    setUser(u);
    return u;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const addUser = async (userData) => {
    const created = await authService.saveUser(userData);
    setUsersList(authService.getAllUsers());
    return created;
  };

  const updatePermissions = async (userId, allowedTabs) => {
    const updated = await authService.updateUserPermissions(userId, allowedTabs);
    setUsersList(updated);
    setUser(authService.getCurrentUser());
    return updated;
  };

  const updateProfile = async (profileData) => {
    if (!user) return;
    const updated = await authService.updateUserProfile(user.id, profileData);
    setUser(updated);
    setUsersList(authService.getAllUsers());
    return updated;
  };

  const updateUser = async (userId, profileData) => {
    const updatedUser = await authService.updateUserProfile(userId, profileData);
    setUsersList(authService.getAllUsers());
    if (user && user.id === userId) {
      setUser(authService.getCurrentUser());
    }
    return updatedUser;
  };

  const deleteUser = async (userId) => {
    const updatedList = await authService.deleteUser(userId);
    setUsersList(updatedList);
    return updatedList;
  };

  const canAccess = (tabId) => {
    if (!user) return false;
    if (user.role === 'SUPER_ADMIN') return true;
    // 1. If user has custom assigned permissions by Super Admin, respect them
    if (user.customPermissions && Array.isArray(user.customPermissions)) {
      return user.customPermissions.includes(tabId);
    }
    // 2. Otherwise fallback to standard role permissions
    const permissions = ROLE_PERMISSIONS[user.role];
    if (!permissions) return false;
    return permissions.allowedTabs.includes(tabId);
  };

  const roleMeta = user ? (ROLE_PERMISSIONS[user.role] || ROLE_PERMISSIONS.SUPER_ADMIN) : null;

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      addUser,
      updatePermissions,
      updateProfile,
      updateUser,
      deleteUser,
      usersList,
      refreshUsers,
      canAccess,
      roleMeta,
      isSuperAdmin: user?.role === 'SUPER_ADMIN',
      allRoles: ROLE_PERMISSIONS,
      demoUsers: DEMO_USERS
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export default AuthContext;

