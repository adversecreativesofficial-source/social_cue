import { Navigate, Outlet } from 'react-router';
import { useAuthContext } from '@/auth/useAuthContext';

export function RequireAdmin() {
  const auth = useAuthContext();

  if (auth.status.state === 'loading') return null;
  if (auth.status.state !== 'authed') return <Navigate to="/login" replace />;
  if (auth.status.user.role !== 'admin') return <Navigate to="/" replace />;

  return <Outlet />;
}
