'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Role, AccountStatus, EmployeeRole, DepartmentCode } from '@arohon/shared';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  jobRole?: EmployeeRole | null;
  accountStatus: AccountStatus;
  departmentId?: string | null;
  departmentCode?: DepartmentCode | null;
  avatarUrl?: string | null;
  phone?: string | null;
  jobTitle?: string | null;
  rejectionReason?: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, refreshToken: string, user: AuthUser) => void;
  updateUser: (updatedFields: Partial<AuthUser>) => void;
  logout: () => void;
  getRoleRedirect: (userData?: AuthUser | null) => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Read sessionStorage first (per-tab isolation), then localStorage
    const storedToken =
      typeof window !== 'undefined'
        ? sessionStorage.getItem('arohon_access_token') || localStorage.getItem('arohon_access_token')
        : null;
    const storedUser =
      typeof window !== 'undefined'
        ? sessionStorage.getItem('arohon_user') || localStorage.getItem('arohon_user')
        : null;

    if (storedToken && storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsed);
        sessionStorage.setItem('arohon_access_token', storedToken);
        sessionStorage.setItem('arohon_user', storedUser);
      } catch (e) {
        sessionStorage.removeItem('arohon_access_token');
        sessionStorage.removeItem('arohon_user');
        localStorage.removeItem('arohon_access_token');
        localStorage.removeItem('arohon_user');
      }
    }
    setIsLoading(false);
  }, []);

  const getRoleRedirect = (userData?: AuthUser | null) => {
    const targetUser = userData || user;
    if (!targetUser) return '/login';

    if (targetUser.accountStatus === AccountStatus.PENDING_ROLE_SELECTION) {
      return '/onboarding/select-role';
    }

    if (targetUser.accountStatus === AccountStatus.PENDING_APPROVAL) {
      return '/onboarding/pending-approval';
    }

    if (targetUser.accountStatus === AccountStatus.REJECTED) {
      return '/onboarding/rejected';
    }

    // ACTIVE Account
    switch (targetUser.role) {
      case Role.SUPER_ADMIN:
        return '/admin';
      case Role.MANAGER:
        return '/manager';
      case Role.EMPLOYEE:
      default:
        return '/my-tasks';
    }
  };

  const login = (accessToken: string, refreshToken: string, userData: AuthUser) => {
    // Save to sessionStorage for this tab
    sessionStorage.setItem('arohon_access_token', accessToken);
    sessionStorage.setItem('arohon_refresh_token', refreshToken);
    sessionStorage.setItem('arohon_user', JSON.stringify(userData));

    // Also update localStorage as fallback
    localStorage.setItem('arohon_access_token', accessToken);
    localStorage.setItem('arohon_refresh_token', refreshToken);
    localStorage.setItem('arohon_user', JSON.stringify(userData));

    setToken(accessToken);
    setUser(userData);
    router.push(getRoleRedirect(userData));
  };

  const updateUser = (updatedFields: Partial<AuthUser>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...updatedFields };
      const str = JSON.stringify(updated);
      sessionStorage.setItem('arohon_user', str);
      if (typeof window !== 'undefined' && localStorage.getItem('arohon_access_token') === token) {
        localStorage.setItem('arohon_user', str);
      }
      return updated;
    });
  };

  const logout = () => {
    const currentToken = token;
    sessionStorage.removeItem('arohon_access_token');
    sessionStorage.removeItem('arohon_refresh_token');
    sessionStorage.removeItem('arohon_user');
    if (typeof window !== 'undefined' && localStorage.getItem('arohon_access_token') === currentToken) {
      localStorage.removeItem('arohon_access_token');
      localStorage.removeItem('arohon_refresh_token');
      localStorage.removeItem('arohon_user');
    }
    setToken(null);
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, updateUser, logout, getRoleRedirect }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
