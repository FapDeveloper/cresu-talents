import { useEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { verificarEhAdmin } from '../services/userService';

export const AdminRoute = ({ children }: { children: ReactNode }) => {
  const { session, loading: authLoading } = useAuth();
  const [ehAdmin, setEhAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    let ativo = true;

    if (authLoading) return;
    if (!session) {
      setEhAdmin(false);
      return;
    }

    verificarEhAdmin().then((res) => {
      if (ativo) setEhAdmin(res);
    });

    return () => {
      ativo = false;
    };
  }, [session, authLoading]);

  if (authLoading || ehAdmin === null) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-fap-navy-900/70">
        Verificando permissões...
      </div>
    );
  }

  if (!session || !ehAdmin) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};