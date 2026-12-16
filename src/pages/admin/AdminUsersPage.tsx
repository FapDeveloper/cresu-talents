import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm, type FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Navbar } from '../../components/navbar';
import { useAuth } from '../../contexts/AuthContext';
import {
  createUserSchema,
  editUserSchema,
  USER_ROLES,
  type CreateUserFormData,
  type EditUserFormData,
  type UserRole,
} from './userSchema';
import {
  criarUsuario,
  editarUsuario,
  excluirUsuario,
  listarUsuarios,
  type SistemaUsuario,
} from '../../services/userService';

const ROLE_LABELS: Record<
  UserRole,
  { nomeExibicao: string; titulo: string; badgeClass: string }
> = {
  ADMIN: {
    nomeExibicao: 'ADMIN',
    titulo: 'Administrador',
    badgeClass: 'border-amber-300 bg-amber-100 text-amber-900',
  },
  RH: {
    nomeExibicao: 'RH',
    titulo: 'Recursos Humanos',
    badgeClass: 'border-sky-300 bg-sky-100 text-sky-900',
  },
  DEFAULT: {
    nomeExibicao: 'CANDIDATO',
    titulo: 'Candidato',
    badgeClass: 'border-slate-200 bg-slate-100 text-slate-700',
  },
};

const formatarCpf = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
};

const formatarTelefone = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

export const AdminUsersPage = () => {
  const { session } = useAuth();
  const currentUserId = session?.user?.id ?? '';

  const [usuarios, setUsuarios] = useState<SistemaUsuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const [busca, setBusca] = useState('');
  const [filtroRole, setFiltroRole] = useState<'TODOS' | UserRole>('TODOS');

  const [modalAberto, setModalAberto] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<SistemaUsuario | null>(null);
  const [usuarioExcluindo, setUsuarioExcluindo] = useState<SistemaUsuario | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  const carregarUsuarios = useCallback(async () => {
    try {
      setLoading(true);
      setErro(null);
      const lista = await listarUsuarios();
      setUsuarios(lista);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar usuários.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregarUsuarios();
  }, [carregarUsuarios]);

  const usuariosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const termoDigitos = termo.replace(/\D/g, '');

    return usuarios.filter((u) => {
      if (filtroRole !== 'TODOS' && u.role !== filtroRole) return false;
      if (!termo) return true;

      return (
        u.nome.toLowerCase().includes(termo) ||
        u.email.toLowerCase().includes(termo) ||
        (termoDigitos.length > 0 && (u.cpf ?? '').includes(termoDigitos))
      );
    });
  }, [usuarios, busca, filtroRole]);

  useEffect(() => {
    if (!sucesso) return;

    const timer = setTimeout(() => {
      setSucesso(null);
    }, 5000);

    return () => clearTimeout(timer);
  }, [sucesso]);

  const abrirModalCriar = () => {
    setUsuarioEditando(null);
    setModalAberto(true);
  };

  const abrirModalEditar = (usuario: SistemaUsuario) => {
    setUsuarioEditando(usuario);
    setModalAberto(true);
  };

  const handleConfirmarExclusao = async () => {
    if (!usuarioExcluindo) return;
    try {
      setExcluindo(true);
      setErro(null);
      setSucesso(null);
      await excluirUsuario(usuarioExcluindo.userId);
      setUsuarios((prev) => prev.filter((u) => u.userId !== usuarioExcluindo.userId));
      setSucesso(`Usuário "${usuarioExcluindo.nome}" excluído com sucesso.`);
      setUsuarioExcluindo(null);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao excluir usuário.');
    } finally {
      setExcluindo(false);
    }
  };

  return (
    <div className="min-h-screen bg-fap-text/15 font-sans text-fap-navy-950">
      <Navbar />

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:py-10">
        {/* Cabeçalho institucional */}
        <section className="overflow-hidden rounded-3xl border border-fap-navy-900/10 bg-white shadow-xl shadow-fap-navy-950/5">
          <div className="relative overflow-hidden bg-linear-to-r from-fap-navy-950 via-fap-navy-900 to-fap-blue px-6 py-7 sm:px-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-fap-yellow/15 blur-3xl"
            />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="text-[11px] font-bold tracking-[0.2em] text-fap-text uppercase">
                  Administração · CRESU
                </span>
                <h1 className="mt-1 text-3xl font-black tracking-tight text-white sm:text-4xl">
                  Gerenciar{' '}
                  <span className="font-script text-4xl font-bold text-fap-text sm:text-5xl">
                    usuários
                  </span>
                </h1>
                <p className="mt-1.5 text-sm text-fap-text/80">
                  Cadastre, edite permissões (ADMIN, RH, Padrão) ou remova contas de acesso.
                </p>
              </div>

              <button
                type="button"
                onClick={abrirModalCriar}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold tracking-wider text-fap-navy-950 shadow-lg shadow-fap-blue/25 transition hover:bg-fap-text active:scale-[0.99]"
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
                NOVO USUÁRIO
              </button>
            </div>
          </div>

          {/* Barra de busca e filtros por perfil */}
          <div className="flex flex-col gap-3 bg-white p-5 lg:flex-row lg:items-center lg:px-8">
            <div className="relative flex-1">
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-fap-navy-900/45"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar por nome, e-mail ou CPF..."
                className="w-full rounded-xl border border-fap-navy-900/15 bg-fap-text/15 py-2.5 pr-4 pl-11 text-sm text-fap-navy-950 placeholder:text-fap-navy-900/45 outline-none transition hover:border-fap-navy-900/30 focus:border-fap-blue-200 focus:bg-white focus:ring-4 focus:ring-fap-yellow/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['TODOS', ...USER_ROLES] as const).map((papel) => {
                const ativo = filtroRole === papel;
                return (
                  <button
                    key={papel}
                    type="button"
                    onClick={() => setFiltroRole(papel)}
                    className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-bold tracking-wide uppercase transition ${ativo
                        ? 'border-fap-navy-950 bg-fap-navy-950 text-white'
                        : 'border-fap-navy-900/15 bg-white text-fap-navy-900 hover:bg-fap-text/20'
                      }`}
                  >
                    {papel === 'TODOS'
                      ? `Todos (${usuarios.length})`
                      : ROLE_LABELS[papel].nomeExibicao}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={carregarUsuarios}
                className="cursor-pointer rounded-xl bg-fap-navy-900 px-4 py-2 text-xs font-semibold tracking-wide text-white transition hover:bg-fap-blue"
              >
                Atualizar
              </button>
            </div>
          </div>
        </section>

        {erro && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm font-medium text-red-700"
          >
            {erro}
          </div>
        )}

        {sucesso && (
          <div
            role="status"
            className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-medium text-emerald-800"
          >
            {sucesso}
          </div>
        )}

        {/* Tabela de Usuários */}
        <section className="overflow-hidden rounded-3xl border border-fap-navy-900/10 bg-white shadow-xl shadow-fap-navy-950/5">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-fap-navy-900/10 bg-fap-text/20 text-xs font-bold tracking-wider text-fap-navy-900/75 uppercase">
                <tr>
                  <th className="px-6 py-4">Usuário</th>
                  <th className="px-6 py-4">CPF / Contato</th>
                  <th className="px-6 py-4">Perfil</th>
                  <th className="px-6 py-4">Último acesso</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fap-navy-900/10">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-fap-navy-900/60">
                      Carregando usuários...
                    </td>
                  </tr>
                ) : usuariosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-fap-navy-900/60">
                      Nenhum usuário encontrado.
                    </td>
                  </tr>
                ) : (
                  usuariosFiltrados.map((usuario) => {
                    const roleInfo = ROLE_LABELS[usuario.role];
                    const ehPropriaConta = usuario.userId === currentUserId;

                    return (
                      <tr key={usuario.userId} className="transition hover:bg-fap-text/15">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-fap-navy-950">{usuario.nome}</span>
                            {ehPropriaConta && (
                              <span className="rounded-full bg-fap-navy-950 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                                Você
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-fap-navy-900/65">{usuario.email}</div>
                        </td>

                        <td className="px-6 py-4 text-xs text-fap-navy-900/75">
                          <div>{usuario.cpf ? formatarCpf(usuario.cpf) : 'CPF não informado'}</div>
                          <div className="text-fap-navy-900/55">
                            {usuario.contato ? formatarTelefone(usuario.contato) : 'Sem telefone'}
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${roleInfo.badgeClass}`}
                          >
                            {usuario.role}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-xs text-fap-navy-900/70">
                          {usuario.ultimoAcesso
                            ? new Date(usuario.ultimoAcesso).toLocaleDateString('pt-BR')
                            : 'Nunca acessou'}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => abrirModalEditar(usuario)}
                              className="cursor-pointer rounded-lg border border-fap-blue/25 bg-fap-text/20 px-3 py-1.5 text-xs font-semibold text-fap-navy-900 transition hover:border-fap-blue hover:bg-fap-blue hover:text-white"
                            >
                              Editar
                            </button>

                            <button
                              type="button"
                              disabled={ehPropriaConta}
                              title={
                                ehPropriaConta
                                  ? 'Você não pode excluir sua própria conta'
                                  : 'Excluir usuário'
                              }
                              onClick={() => setUsuarioExcluindo(usuario)}
                              className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:border-red-600 hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Excluir
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Modal Criar / Editar Usuário */}
      {modalAberto && (
        <UserFormModal
          usuario={usuarioEditando}
          isSelf={usuarioEditando?.userId === currentUserId}
          onClose={() => setModalAberto(false)}
          onSaved={(msg) => {
            setModalAberto(false);
            setSucesso(msg);
            carregarUsuarios();
          }}
        />
      )}

      {/* Modal Confirmação de Exclusão */}
      {usuarioExcluindo && (
        <div
          onClick={() => !excluindo && setUsuarioExcluindo(null)}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-fap-navy-950/65 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-fap-navy-900/10 bg-white p-6 shadow-2xl"
          >
            <h2 className="text-lg font-bold text-fap-navy-950">Excluir usuário</h2>
            <p className="mt-2 text-sm text-fap-navy-900/75">
              Tem certeza que deseja excluir permanentemente a conta de{' '}
              <strong className="text-fap-navy-950">{usuarioExcluindo.nome}</strong> (
              {usuarioExcluindo.email})? Esta ação não pode ser desfeita.
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={excluindo}
                onClick={() => setUsuarioExcluindo(null)}
                className="cursor-pointer rounded-xl border border-fap-navy-900/15 bg-white px-4 py-2 text-xs font-semibold text-fap-navy-900 hover:bg-fap-text/20"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={excluindo}
                onClick={handleConfirmarExclusao}
                className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {excluindo ? 'Excluindo...' : 'Sim, excluir'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ================= Modal de Formulário =================
interface UserFormModalProps {
  usuario: SistemaUsuario | null;
  isSelf: boolean;
  onClose: () => void;
  onSaved: (mensagem: string) => void;
}

const UserFormModal = ({ usuario, isSelf, onClose, onSaved }: UserFormModalProps) => {
  const isEdit = Boolean(usuario);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserFormData | EditUserFormData>({
    resolver: zodResolver(isEdit ? editUserSchema : createUserSchema),
    mode: 'onBlur',
    defaultValues: {
      nome: usuario?.nome ?? '',
      email: usuario?.email ?? '',
      ...(isEdit ? {} : { password: '' }),
      role: usuario?.role ?? 'RH',
      cpf: usuario?.cpf ? formatarCpf(usuario.cpf) : '',
      telefone: usuario?.contato ? formatarTelefone(usuario.contato) : '',
      endereco: usuario?.endereco ?? '',
    },
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, isSubmitting]);

  const onSubmit = async (data: CreateUserFormData | EditUserFormData) => {
    setSubmitError(null);
    try {
      if (isEdit && usuario) {
        await editarUsuario({
          userId: usuario.userId,
          nome: data.nome.trim(),
          email: data.email.trim(),
          role: data.role,
          cpf: data.cpf.replace(/\D/g, '') || undefined,
          contato: data.telefone.replace(/\D/g, '') || undefined,
          endereco: data.endereco?.trim() || undefined,
        });
        onSaved(`Usuário "${data.nome.trim()}" atualizado com sucesso.`);
      } else {
        await criarUsuario({
          nome: data.nome.trim(),
          email: data.email.trim(),
          password: (data as CreateUserFormData).password,
          role: data.role,
          cpf: data.cpf.replace(/\D/g, '') || undefined,
          contato: data.telefone.replace(/\D/g, '') || undefined,
          endereco: data.endereco?.trim() || undefined,
        });
        onSaved(`Usuário "${data.nome.trim()}" criado com sucesso.`);
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Erro ao salvar usuário.');
    }
  };

  const passwordError = !isEdit
    ? (errors as FieldErrors<CreateUserFormData>).password
    : undefined;

  const getInputClass = (hasError?: boolean) =>
    `w-full rounded-xl border px-4 py-2.5 text-sm text-fap-navy-950 placeholder:text-fap-navy-900/45 outline-none transition ${hasError
      ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-4 focus:ring-red-500/15'
      : 'border-fap-navy-900/15 bg-fap-text/15 hover:border-fap-navy-900/30 focus:border-fap-blue-200 focus:bg-white focus:ring-4 focus:ring-fap-blue-200/20'
    }`;

  const labelBaseClass =
    'mb-1.5 block text-xs font-bold tracking-wider text-fap-navy-900/80 uppercase';

  return (
    <div
      onClick={() => !isSubmitting && onClose()}
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-fap-navy-950/65 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-fap-navy-900/10 bg-white shadow-2xl"
      >
        <div className="relative bg-linear-to-r from-fap-navy-950 via-fap-navy-900 to-fap-blue px-6 py-6 pr-14 text-white sm:px-8">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Fechar modal"
            className="absolute top-5 right-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white hover:text-fap-navy-950"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>

          <span className="text-[11px] font-bold tracking-[0.2em] text-fap-text uppercase">
            Controle de Acesso · CRESU
          </span>
          <h2 className="mt-1 text-2xl font-black tracking-tight">
            {isEdit ? 'Editar usuário' : 'Novo usuário'}
          </h2>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 p-6 sm:p-8">
          {submitError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              {submitError}
            </div>
          )}

          <div>
            <label htmlFor="user-nome" className={labelBaseClass}>
              Nome completo
            </label>
            <input
              id="user-nome"
              type="text"
              placeholder="Ex.: João Pedro Almeida"
              {...register('nome')}
              className={getInputClass(!!errors.nome)}
            />
            {errors.nome && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.nome.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="user-email" className={labelBaseClass}>
                E-mail de acesso
              </label>
              <input
                id="user-email"
                type="email"
                placeholder="usuario@instituicao.com.br"
                {...register('email')}
                className={getInputClass(!!errors.email)}
              />
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="user-role" className={labelBaseClass}>
                Perfil de acesso
              </label>
              <select
                id="user-role"
                disabled={isSelf}
                {...register('role')}
                className={`${getInputClass(!!errors.role)} ${isSelf ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                  }`}
              >
                {USER_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r} — {ROLE_LABELS[r].titulo}
                  </option>
                ))}
              </select>
              {errors.role && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.role.message}</p>
              )}
            </div>
          </div>

          {/* Senha inicial exibida APENAS na criação */}
          {!isEdit && (
            <div>
              <label htmlFor="user-password" className={labelBaseClass}>
                Senha inicial
              </label>
              <input
                id="user-password"
                type="password"
                placeholder="Mínimo 6 caracteres"
                {...register('password')}
                className={getInputClass(!!passwordError)}
              />
              {passwordError && (
                <p className="mt-1 text-xs font-medium text-red-600">{passwordError.message}</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="user-cpf" className={labelBaseClass}>
                CPF (opcional)
              </label>
              <input
                id="user-cpf"
                type="text"
                inputMode="numeric"
                placeholder="000.000.000-00"
                {...register('cpf', {
                  onChange: (e) => {
                    e.target.value = formatarCpf(e.target.value);
                  },
                })}
                className={getInputClass(!!errors.cpf)}
              />
              {errors.cpf && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.cpf.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="user-telefone" className={labelBaseClass}>
                Telefone (opcional)
              </label>
              <input
                id="user-telefone"
                type="tel"
                placeholder="(98) 99999-9999"
                {...register('telefone', {
                  onChange: (e) => {
                    e.target.value = formatarTelefone(e.target.value);
                  },
                })}
                className={getInputClass(!!errors.telefone)}
              />
              {errors.telefone && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.telefone.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="user-endereco" className={labelBaseClass}>
              Endereço (opcional)
            </label>
            <input
              id="user-endereco"
              type="text"
              placeholder="Rua, número, bairro — Cidade/UF"
              {...register('endereco')}
              className={getInputClass(!!errors.endereco)}
            />
            {errors.endereco && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.endereco.message}</p>
            )}
          </div>

          {/* Aviso exibido apenas na edição */}
          {isEdit && (
            <div className="rounded-xl border border-fap-blue/20 bg-fap-text/20 px-4 py-3 text-xs text-fap-navy-900/80">
              <strong>Alteração de senha:</strong> administradores não alteram senhas de usuários
              existentes. Caso o usuário precise redefinir a senha, ele deve utilizar a opção{' '}
              <span className="font-semibold text-fap-navy-950">"Esqueceu sua senha"</span> na
              tela de login.
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-fap-navy-900/15 bg-white px-4 py-2.5 text-xs font-semibold text-fap-navy-900 hover:bg-fap-text/20"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer rounded-xl bg-fap-blue-200 px-5 py-2.5 text-xs font-bold tracking-wider text-white shadow-md transition hover:bg-fap-blue disabled:opacity-60"
            >
              {isSubmitting ? 'SALVANDO...' : isEdit ? 'SALVAR ALTERAÇÕES' : 'CRIAR USUÁRIO'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};