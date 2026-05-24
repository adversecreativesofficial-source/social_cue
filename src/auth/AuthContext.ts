import { createContext } from 'react';
import type { UseAuthResult } from '@/hooks/useAuth';

export const AuthContext = createContext<UseAuthResult | null>(null);
