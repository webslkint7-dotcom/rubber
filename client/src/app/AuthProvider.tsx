import React, { createContext, useContext, useEffect, useState } from 'react';
import { httpClient } from '../services/httpClient';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: 'customer' | 'editor' | 'admin';
  approvalStatus?: 'approved' | 'pending' | 'rejected';
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    fullName: string,
    email: string,
    password: string,
    accountType?: 'customer' | 'writer'
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const res = await httpClient.get<{ success: true; data: { user: AuthUser } }>('/auth/me');
      setUser(res.data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refreshUser();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await httpClient.post<{ success: true; data: { user: AuthUser } }>('/auth/login', {
      email,
      password,
    });
    setUser(res.data.user);
  };

  const register = async (
    fullName: string,
    email: string,
    password: string,
    accountType: 'customer' | 'writer' = 'customer'
  ) => {
    const res = await httpClient.post<{ success: true; data: { user: AuthUser } }>(
      '/auth/register',
      {
        fullName,
        email,
        password,
        accountType,
      }
    );
    setUser(res.data.user);
  };

  const logout = async () => {
    await httpClient.post('/auth/logout');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
