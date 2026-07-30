// frontend/src/contexts/AuthContext.tsx
'use client';

/**
 * Authentication Context
 * 
 * Provides global authentication state and functions for the application.
 * Handles JWT token management, user session, and role-based access.
 */
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import Cookies from 'js-cookie';
import { getCurrentUser, login as apiLogin, logout as apiLogout, User } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isBoss: boolean;
  isEmployee: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Computed values
  const isAuthenticated = !!user;
  const isBoss = user?.role === 'boss';
  const isEmployee = user?.role === 'employee';

  /**
   * Fetch current user data
   */
  const refreshUser = useCallback(async () => {
    try {
      const userData = await getCurrentUser();
      setUser(userData);
    } catch (error) {
      console.error('Failed to fetch user:', error);
      Cookies.remove('access_token');
      setUser(null);
    }
  }, []);

  /**
   * Check for existing session on mount
   */
  useEffect(() => {
    const token = Cookies.get('access_token');
    if (token) {
      refreshUser().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [refreshUser]);

  /**
   * Login user and store tokens securely
   */
  const login = useCallback(async (username: string, password: string) => {
    const tokens = await apiLogin(username, password);
    // Store access token in cookie with security flags
    // Note: HttpOnly cannot be set from JavaScript — this requires server-side cookie setting
    // For now, we use SameSite and Secure flags where possible
    Cookies.set('access_token', tokens.access, {
      expires: 1 / 96, // 15 minutes (matching backend token lifetime)
      sameSite: 'strict',
      secure: window.location.protocol === 'https:',
    });
    // Store refresh token in cookie for logout/blacklist
    Cookies.set('refresh_token', tokens.refresh, {
      expires: 7, // 7 days
      sameSite: 'strict',
      secure: window.location.protocol === 'https:',
    });
    
    const userData = await getCurrentUser();
    setUser(userData);
  }, []);

  /**
   * Logout user and blacklist refresh token
   */
  const logout = useCallback(async () => {
    const refreshToken = Cookies.get('refresh_token');
    
    if (refreshToken) {
      try {
        await apiLogout(refreshToken);
      } catch (error) {
        console.error('Logout API call failed:', error);
        // Continue with local cleanup even if API fails
      }
    }
    
    Cookies.remove('access_token');
    Cookies.remove('refresh_token');
    setUser(null);
    window.location.href = '/login';
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isBoss,
    isEmployee,
    login,
    logout,
    loading,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to use auth context
 * @throws Error if used outside AuthProvider
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

/**
 * Hook for boss-only access
 * Returns null if not a boss
 */
export const useBoss = () => {
  const { user, isBoss } = useAuth();
  return isBoss ? user : null;
};

/**
 * Hook for employee-only access
 * Returns null if not an employee
 */
export const useEmployee = () => {
  const { user, isEmployee } = useAuth();
  return isEmployee ? user : null;
};
