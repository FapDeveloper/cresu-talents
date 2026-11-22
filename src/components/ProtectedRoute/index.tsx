import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import type { Role } from '../../contexts/AuthContext';

type Props = { allowedRoles?: Role[] };

export function ProtectedRoute({ allowedRoles }: Props) {
  const { session, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-fap-text">
        Carregando...
      </div>
    );
  }

  // não logado
  if (!session) return <Navigate to="/" replace state={{ from: location }} />;

  // logado, mas sem a role exigida
  if (allowedRoles && (!role || !allowedRoles.includes(role))) {
    return <Navigate to="/register" replace />;
  }

  return <Outlet />;
}