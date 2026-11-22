import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export function ProtectedRoute() {
  const { session, loading } = useAuth();
  const location = useLocation();

  // espera o getSession() terminar, senão redireciona antes da hora
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-fap-text">
        Carregando...
      </div>
    );
  }

  if (!session) {
    // guarda de onde o usuário veio para voltar depois do login
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  return <Outlet />;
}