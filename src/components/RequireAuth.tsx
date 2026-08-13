import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/auth';

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="auth-page">
        <div className="auth-loading-text">Loading…</div>
      </div>
    );
  }

  if (!user) {
    const sessionExpired = sessionStorage.getItem('lw_session_expired') === '1';
    sessionStorage.removeItem('lw_session_expired');
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname, sessionExpired }}
      />
    );
  }

  return <>{children}</>;
}
