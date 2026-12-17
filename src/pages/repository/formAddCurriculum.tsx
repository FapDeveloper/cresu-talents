import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '../../utils/supabase/supabase'; // ajuste o caminho se necessário
import { useAuth } from '../../contexts/AuthContext'; // ajuste o caminho se necessário
import {
  curriculumSchema,
  UNIDADES,
  type CurriculumFormData,
  type Unidade,
} from './curriculumSchema';
import {
  buscarAreasECargos,
  enviarCurriculo,
  type AreasECargosMap,
} from '../../services/curriculoService';

interface AddCurriculumProps {
  onSuccess?: () => void;
  unidadeInicial?: Unidade;
}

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

export const AddCurriculum = ({ onSuccess, unidadeInicial}: AddCurriculumProps) => {
  const { session } = useAuth();

  const [areasECargos, setAreasECargos] = useState<AreasECargosMap>({});
  const [carregandoOpcoes, setCarregandoOpcoes] = useState(true);
  const [ehRh, setEhRh] = useState(false);
  const [cpfTravado, setCpfTravado] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitAviso, setSubmitAviso] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CurriculumFormData>({
    resolver: zodResolver(curriculumSchema),
    mode: 'onBlur',
    defaultValues: {
      nome: '',
      cpf: '',
      email: '',
      telefone: '',
      unidades: unidadeInicial ? [unidadeInicial] : [],
      area: '',
      cargo: '',
      endereco: '',
      blacklist: false,
      blacklist_motivo: '',
    },
  });

  const areaSelecionada = watch('area');
  const arquivoSelecionado = watch('arquivo')?.[0];
  const marcarBlacklist = watch('blacklist');
  const cargosDisponiveis = areaSelecionada
    ? areasECargos[areaSelecionada] ?? []
    : [];

  useEffect(() => {
    let ativo = true;

    async function inicializar() {
      setCarregandoOpcoes(true);
      setSubmitError(null);

      try {
        const [mapaAreas, resRh] = await Promise.all([
          buscarAreasECargos(),
          session ? supabase.rpc('eh_rh') : Promise.resolve({ data: false, error: null }),
        ]);

        if (!ativo) return;

        setAreasECargos(mapaAreas);
        const usuarioEhRh = resRh.data === true;
        setEhRh(usuarioEhRh);

        // Se for candidato logado, pré-preenche com os dados do próprio Profile
        if (session && !usuarioEhRh) {
          const { data: perfil } = await supabase
            .from('Profile')
            .select('Profile_Name, cpf, email, contato, endereco')
            .eq('user_id', session.user.id)
            .maybeSingle();

          if (!ativo || !perfil) return;

          if (perfil.Profile_Name) setValue('nome', perfil.Profile_Name);
          if (perfil.email || session.user.email) {
            setValue('email', perfil.email ?? session.user.email ?? '');
          }
          if (perfil.contato) setValue('telefone', formatarTelefone(String(perfil.contato)));
          if (perfil.endereco) setValue('endereco', perfil.endereco);
          if (perfil.cpf) {
            setValue('cpf', formatarCpf(String(perfil.cpf)));
            setCpfTravado(true);
          }
        }
      } catch (err) {
        if (!ativo) return;
        setSubmitError(
          err instanceof Error ? err.message : 'Erro ao carregar dados do formulário.'
        );
      } finally {
        if (ativo) setCarregandoOpcoes(false);
      }
    }

    inicializar();
    return () => {
      ativo = false;
    };
  }, [session, setValue]);

  const onSubmit = async (data: CurriculumFormData) => {
    setSubmitError(null);
    setSubmitAviso(null);

    if (!session) {
      setSubmitError('Sua sessão expirou. Faça login novamente para enviar.');
      return;
    }

    try {
      const resultado = await enviarCurriculo(data, ehRh);

      if (resultado.aviso) {
        setSubmitAviso(resultado.aviso);
      }

      if (ehRh) {
        reset();
      } else {
        // Para candidato, limpa apenas o arquivo após atualizar o próprio currículo
        setValue('arquivo', undefined as unknown as FileList);
      }

      onSuccess?.();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Erro inesperado ao cadastrar currículo.'
      );
    }
  };

  const getInputClass = (hasError?: boolean, readOnly?: boolean) =>
    `w-full rounded-xl border px-4 py-2.5 text-sm text-fap-navy-950 placeholder:text-fap-navy-900/45 outline-none transition ${readOnly
      ? 'cursor-not-allowed border-fap-navy-900/10 bg-fap-navy-900/5 text-fap-navy-900/60'
      : hasError
        ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-4 focus:ring-red-500/15'
        : 'border-fap-navy-900/15 bg-fap-text/15 hover:border-fap-navy-900/30 focus:border-fap-blue-200 focus:bg-white focus:ring-4 focus:ring-fap-blue-200/20'
    }`;

  const labelBaseClass =
    'mb-1.5 block text-xs font-bold tracking-wider text-fap-navy-900/80 uppercase';

  return (
    <div className="max-h-[90vh] w-full overflow-y-auto rounded-3xl border border-fap-navy-900/10 bg-white font-sans text-fap-navy-950 shadow-2xl shadow-fap-navy-950/30">
      {/* Cabeçalho institucional do modal */}
      <div className="relative overflow-hidden bg-linear-to-r from-fap-navy-950 via-fap-navy-900 to-fap-blue px-6 py-6 pr-14 sm:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-fap-yellow/15 blur-2xl"
        />
        <span className="text-[11px] font-bold tracking-[0.2em] text-fap-text uppercase">
          Banco de Talentos · CRESU
        </span>
        <h2 className="mt-1 text-2xl font-black tracking-tight text-white">
          Cadastrar{' '}
          <span className="font-script text-3xl font-bold text-fap-text">
            currículo
          </span>
        </h2>
        <p className="mt-1 text-xs text-fap-text/80">
          Preencha os dados do candidato e anexe o arquivo em PDF.
        </p>
      </div>

      {/* Formulário */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-4 p-6 sm:p-8"
      >
        {submitError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
          >
            {submitError}
          </div>
        )}

        {submitAviso && (
          <div
            role="status"
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800"
          >
            {submitAviso}
          </div>
        )}

        {/* Nome completo e CPF */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="nome" className={labelBaseClass}>
              Nome completo
            </label>
            <input
              id="nome"
              type="text"
              placeholder="Ex.: Maria Fernanda Silva"
              {...register('nome')}
              className={getInputClass(!!errors.nome)}
            />
            {errors.nome && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.nome.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="cpf" className={labelBaseClass}>
              CPF {!cpfTravado && <span className="font-normal text-fap-navy-900/50 normal-case">(opcional)</span>}
            </label>
            <input
              id="cpf"
              type="text"
              inputMode="numeric"
              readOnly={cpfTravado}
              placeholder="000.000.000-00"
              {...register('cpf', {
                onChange: (e) => {
                  e.target.value = formatarCpf(e.target.value);
                },
              })}
              className={getInputClass(!!errors.cpf, cpfTravado)}
            />
            {cpfTravado && (
              <p className="mt-1 text-[11px] text-fap-navy-900/55">
                CPF vinculado ao seu perfil.
              </p>
            )}
            {errors.cpf && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.cpf.message}
              </p>
            )}
          </div>
        </div>

        {/* E-mail e Telefone */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="email" className={labelBaseClass}>
              E-mail
            </label>
            <input
              id="email"
              type="email"
              placeholder="candidato@email.com"
              {...register('email')}
              className={getInputClass(!!errors.email)}
            />
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="telefone" className={labelBaseClass}>
              Telefone / WhatsApp
            </label>
            <input
              id="telefone"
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
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.telefone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <span className={labelBaseClass}>Unidades (selecione uma ou mais)</span>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {UNIDADES.map((itemUnidade) => {
              const selecionadas = watch('unidades') ?? [];
              const marcada = selecionadas.includes(itemUnidade);

              return (
                <label
                  key={itemUnidade}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition select-none ${marcada
                      ? 'border-fap-blue bg-fap-blue/10 text-fap-navy-950 ring-2 ring-fap-blue/20'
                      : 'border-fap-navy-900/15 bg-fap-text/15 text-fap-navy-900/75 hover:border-fap-navy-900/30'
                    }`}
                >
                  <input
                    type="checkbox"
                    checked={marcada}
                    onChange={(e) => {
                      const atual = watch('unidades') ?? [];
                      const proximas = e.target.checked
                        ? [...atual, itemUnidade]
                        : atual.filter((u) => u !== itemUnidade);
                      setValue('unidades', proximas, { shouldValidate: true });
                    }}
                    className="h-4 w-4 accent-fap-blue"
                  />
                  <span>{itemUnidade}</span>
                </label>
              );
            })}
          </div>
          {errors.unidades && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.unidades.message}</p>
          )}
        </div>

        {/* Área e Cargo carregados de area_cargos */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="area" className={labelBaseClass}>
              Área de atuação
            </label>
            <div className="relative">
              <select
                id="area"
                disabled={carregandoOpcoes}
                {...register('area', {
                  onChange: () => {
                    setValue('cargo', '', { shouldValidate: false });
                  },
                })}
                className={`${getInputClass(!!errors.area)} appearance-none pr-10 ${carregandoOpcoes ? 'cursor-wait opacity-60' : 'cursor-pointer'
                  }`}
              >
                <option value="" disabled>
                  {carregandoOpcoes ? 'Carregando áreas...' : 'Selecione a área'}
                </option>
                {Object.keys(areasECargos).map((itemArea) => (
                  <option key={itemArea} value={itemArea}>
                    {itemArea}
                  </option>
                ))}
              </select>
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-fap-navy-900/50"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
            {errors.area && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.area.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="cargo" className={labelBaseClass}>
              Cargo pretendido
            </label>
            <div className="relative">
              <select
                id="cargo"
                disabled={!areaSelecionada || carregandoOpcoes}
                {...register('cargo')}
                className={`${getInputClass(!!errors.cargo)} appearance-none pr-10 ${!areaSelecionada || carregandoOpcoes
                  ? 'cursor-not-allowed opacity-60'
                  : 'cursor-pointer'
                  }`}
              >
                <option value="" disabled>
                  {areaSelecionada
                    ? 'Selecione o cargo'
                    : 'Escolha uma área antes'}
                </option>
                {cargosDisponiveis.map((itemCargo) => (
                  <option key={itemCargo} value={itemCargo}>
                    {itemCargo}
                  </option>
                ))}
              </select>
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-fap-navy-900/50"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
            {errors.cargo && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.cargo.message}
              </p>
            )}
          </div>
        </div>

        {/* Endereço */}
        <div>
          <label htmlFor="endereco" className={labelBaseClass}>
            Endereço <span className="font-normal text-fap-navy-900/50 normal-case">(opcional)</span>
          </label>
          <input
            id="endereco"
            type="text"
            placeholder="Rua, número, bairro — Cidade/UF"
            {...register('endereco')}
            className={getInputClass(!!errors.endereco)}
          />
          {errors.endereco && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.endereco.message}
            </p>
          )}
        </div>

        {/* Upload de PDF */}
        <div>
          <label htmlFor="curriculo-pdf" className={labelBaseClass}>
            Currículo (PDF)
          </label>
          <label
            htmlFor="curriculo-pdf"
            className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed px-4 py-4 text-center transition ${errors.arquivo
              ? 'border-red-500 bg-red-50/40 hover:bg-red-50/60'
              : 'border-fap-navy-900/20 bg-fap-text/15 hover:border-fap-blue-200 hover:bg-fap-blue-200/5'
              }`}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fap-navy-900 text-fap-text shadow-sm">
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>

            {arquivoSelecionado ? (
              <p className="text-xs font-semibold text-fap-navy-950">
                {arquivoSelecionado.name}
              </p>
            ) : (
              <p className="text-xs font-medium text-fap-navy-900/75">
                <span className="font-bold text-fap-blue underline">
                  Clique para selecionar
                </span>{' '}
                o arquivo PDF do currículo
              </p>
            )}
            <span className="text-[11px] text-fap-navy-900/50">
              Formato aceito: .PDF (máx. 5MB)
            </span>

            <input
              id="curriculo-pdf"
              type="file"
              accept="application/pdf,.pdf"
              {...register('arquivo')}
              className="sr-only"
            />
          </label>
          {errors.arquivo && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.arquivo.message}
            </p>
          )}
        </div>

        {/* Opção de Blacklist (exclusiva do RH) */}
        {ehRh && (
          <div className="rounded-2xl border border-fap-navy-900/10 bg-fap-navy-900/[0.03] p-4">
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold tracking-wider text-fap-navy-900 uppercase">
              <input
                type="checkbox"
                {...register('blacklist')}
                className="h-4 w-4 accent-red-600"
              />
              Inserir candidato na lista negra
            </label>

            {marcarBlacklist && (
              <div className="mt-3">
                <label htmlFor="blacklist_motivo" className={labelBaseClass}>
                  Motivo (opcional)
                </label>
                <textarea
                  id="blacklist_motivo"
                  rows={2}
                  placeholder="Descreva brevemente o motivo..."
                  {...register('blacklist_motivo')}
                  className={getInputClass(!!errors.blacklist_motivo)}
                />
                {errors.blacklist_motivo && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.blacklist_motivo.message}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Botão de envio */}
        <button
          type="submit"
          disabled={isSubmitting || carregandoOpcoes}
          className="mt-2 w-full cursor-pointer rounded-xl bg-fap-blue-200 py-3.5 text-sm font-bold tracking-widest text-white shadow-lg shadow-fap-text/25 transition hover:bg-fap-blue active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'ENVIANDO...' : 'CADASTRAR CURRÍCULO'}
        </button>
      </form>
    </div>
  );
};