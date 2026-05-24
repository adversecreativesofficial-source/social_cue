import { useContext } from 'react';
import { AuthContext } from './AuthContext';
import type { UseAuthResult } from '@/hooks/useAuth';

export function useAuthContext(): UseAuthResult {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used inside <AuthProvider>');
  return ctx;
}
