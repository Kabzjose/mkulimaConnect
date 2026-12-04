import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import api from '../services/api';
import type { User } from '../types';

interface AuthValue {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Record<string, string>) => Promise<void>;
  updatePhone: (phone: string) => Promise<void>;
  logout: () => void;
}
const AuthContext = createContext<AuthValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('mkuli-token'));
  const [user, setUser] = useState<User | null>(() => {
    const value = localStorage.getItem('mkuli-user');
    return value ? JSON.parse(value) as User : null;
  });
  const save = useCallback((data: { accessToken: string; user: User }) => {
    localStorage.setItem('mkuli-token', data.accessToken);
    localStorage.setItem('mkuli-user', JSON.stringify(data.user));
    setToken(data.accessToken); setUser(data.user);
  }, []);
  const login = useCallback(async (email: string, password: string) => { const { data } = await api.post('/auth/login', { email, password }); save(data); }, [save]);
  const register = useCallback(async (payload: Record<string, string>) => { const { data } = await api.post('/auth/register', payload); save(data); }, [save]);
  const updatePhone = useCallback(async (phone: string) => {
    if (!user) throw new Error('Sign in to update your phone number.');
    const { data } = await api.patch<{ phone: string }>('/users/me/phone', { phone });
    const updatedUser = { ...user, phone: data.phone };
    localStorage.setItem('mkuli-user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  }, [user]);
  const logout = useCallback(() => { localStorage.removeItem('mkuli-token'); localStorage.removeItem('mkuli-user'); setToken(null); setUser(null); }, []);
  const value = useMemo(() => ({ user, token, login, register, updatePhone, logout }), [user, token, login, register, updatePhone, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error('useAuth must be used inside AuthProvider'); return value; }
