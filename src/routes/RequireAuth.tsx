import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuthContext } from '@/auth/useAuthContext';

export function RequireAuth() {
  const auth = useAuthContext();
  const location = useLocation();

  if (auth.status.state === 'loading') {
    return null;
  }
  if (auth.status.state !== 'authed') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}
