import { createContext, useContext } from 'react';
import type { User } from '../types';

export interface AuthValue {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Record<string, string>) => Promise<void>;
  updatePhone: (phone: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthValue | undefined>(undefined);

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return value;
}
