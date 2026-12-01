import { Navigate, Outlet } from 'react-router-dom';
import { useUserAuth } from '../hooks/useUserAuth';

export default function RequireUser() {
  const { state } = useUserAuth();

  if (state.status === 'loading') {
    return (
      <p role="status" className="text-ink-muted">
        Checking your session...
      </p>
    );
  }
  if (state.status === 'error') {
    return (
      <p role="alert" className="text-crimson">
        The server could not be reached. Please reload.
      </p>
    );
  }
  if (state.status === 'anonymous') {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
