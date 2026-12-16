import { supabase } from '../utils/supabase/supabase';
import type { UserRole } from '../pages/admin/userSchema';

export interface SistemaUsuario {
  userId: string;
  profileId: string | null;
  nome: string;
  email: string;
  cpf: string | null;
  contato: string | null;
  endereco: string | null;
  role: UserRole;
  criadoEm: string;
  ultimoAcesso: string | null;
}

export interface CriarUsuarioPayload {
  nome: string;
  email: string;
  password: string;
  role: UserRole;
  cpf?: string;
  contato?: string;
  endereco?: string;
}

export interface EditarUsuarioPayload {
  userId: string;
  nome: string;
  email: string;
  role: UserRole;
  cpf?: string;
  contato?: string;
  endereco?: string;
}

async function invocarManageUsers<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('manage-users', {
    body,
  });

  if (error) {
    throw new Error(error.message || 'Erro ao comunicar com o servidor.');
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data as T;
}

export async function verificarEhAdmin(): Promise<boolean> {
  const { data, error } = await supabase.rpc('eh_admin');
  if (error) return false;
  return data === true;
}

export async function listarUsuarios(): Promise<SistemaUsuario[]> {
  const res = await invocarManageUsers<{ users: SistemaUsuario[] }>({ action: 'list' });
  return res.users;
}

export async function criarUsuario(payload: CriarUsuarioPayload): Promise<void> {
  await invocarManageUsers({
    action: 'create',
    ...payload,
  });
}

export async function editarUsuario(payload: EditarUsuarioPayload): Promise<void> {
  await invocarManageUsers({
    action: 'update',
    ...payload,
  });
}

export async function excluirUsuario(userId: string): Promise<void> {
  await invocarManageUsers({
    action: 'delete',
    userId,
  });
}