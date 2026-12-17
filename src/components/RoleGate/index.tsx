import { useAuth } from '../../contexts/AuthContext';
import type { Role } from '../../types/role';

export function RoleGate({ allow, children }: { allow: Role[]; children: React.ReactNode }) {
  const { role } = useAuth();
  return role && allow.includes(role) ? <>{children}</> : null;
}