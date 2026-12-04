import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  curriculumSchema,
  type CurriculumFormData,
} from './curriculumSchema';

const AREAS_E_CARGOS: Record<string, string[]> = {
  'Técnico Administrativo (Geral)': [
    'Auxiliar de Administrativo',
    'Auxiliar de TI',
    'Assistente de TI',
    'Secretária Geral',
    'Secretária Acadêmica',
    'Psicólogo',
    'Gerente de Biblioteca',
    'Gerente de Manutenção',
    'Gerente de CX',
    'Analista de RH',
    'Analista de DP',
    'Controller',
    'Consultor Comercial',
    'Diretor Acadêmico',
    'Diretor de Operações',
  ],
  'Técnico Administrativo Acadêmico': [
    'Assessor de Curso',
    'Secretária de curso',
    'Coordenador de Curso',
    'Coordenador de Polo',
    'Coordenador de Núcleo',
    'Assistente de Laboratório',
  ],
  'Manutenção Predial': [
    'Auxiliar de Manutenção',
    'Porteiro',
    'Auxiliar de Limpeza',
    'Inspetor',
  ],
  'Docentes': [
    'Professor',
  ],
};

interface AddCurriculumProps {
  onSuccess?: (data: CurriculumFormData) => void;
}

export const AddCurriculum = ({ onSuccess }: AddCurriculumProps) => {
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
      email: '',
      telefone: '',
      area: '',
      cargo: '',
      endereco: '',
    },
  });

  const areaSelecionada = watch('area');
  const arquivoSelecionado = watch('arquivo')?.[0];
  const cargosDisponiveis = areaSelecionada
    ? AREAS_E_CARGOS[areaSelecionada] ?? []
    : [];

  const formatarTelefone = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  const onSubmit = async (data: CurriculumFormData) => {
    const formData = new FormData();
    formData.append('nome', data.nome);
    formData.append('email', data.email);
    formData.append('telefone', data.telefone);
    formData.append('area', data.area);
    formData.append('cargo', data.cargo);
    formData.append('endereco', data.endereco);
    formData.append('arquivo', data.arquivo[0]);

    // Substitua pela chamada real da sua API:
    // await api.post('/curriculos', formData);
 console.log(data);
    reset();
    onSuccess?.(data);
  };

  const getInputClass = (hasError?: boolean) =>
    `w-full rounded-xl border px-4 py-2.5 text-sm text-fap-navy-950 placeholder:text-fap-navy-900/45 outline-none transition ${
      hasError
        ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-4 focus:ring-red-500/15'
        : 'border-fap-navy-900/15 bg-fap-text/15 hover:border-fap-navy-900/30 focus:border-fap-yellow focus:bg-white focus:ring-4 focus:ring-fap-yellow/20'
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
        <span className="text-[11px] font-bold tracking-[0.2em] text-fap-yellow uppercase">
          Banco de Talentos · FAP
        </span>
        <h2 className="mt-1 text-2xl font-black tracking-tight text-white">
          Cadastrar{' '}
          <span className="font-script text-3xl font-bold text-fap-yellow">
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
        {/* Nome completo */}
        <div>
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

        {/* Área e Cargo pré-definidos */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="area" className={labelBaseClass}>
              Área de atuação
            </label>
            <div className="relative">
              <select
                id="area"
                {...register('area', {
                  onChange: () => {
                    setValue('cargo', '', { shouldValidate: false });
                  },
                })}
                className={`${getInputClass(!!errors.area)} cursor-pointer appearance-none pr-10`}
              >
                <option value="" disabled>
                  Selecione a área
                </option>
                {Object.keys(AREAS_E_CARGOS).map((itemArea) => (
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
                disabled={!areaSelecionada}
                {...register('cargo')}
                className={`${getInputClass(!!errors.cargo)} appearance-none pr-10 ${
                  !areaSelecionada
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
            Endereço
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
            className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed px-4 py-4 text-center transition ${
              errors.arquivo
                ? 'border-red-500 bg-red-50/40 hover:bg-red-50/60'
                : 'border-fap-navy-900/20 bg-fap-text/15 hover:border-fap-yellow hover:bg-fap-yellow/5'
            }`}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fap-navy-900 text-fap-yellow shadow-sm">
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
              Formato aceito: .PDF (máx. 10MB)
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

        {/* Botão de envio */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full cursor-pointer rounded-xl bg-fap-yellow py-3.5 text-sm font-bold tracking-widest text-fap-navy-950 shadow-lg shadow-fap-yellow/25 transition hover:bg-fap-yellow-dark active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'ENVIANDO...' : 'CADASTRAR CURRÍCULO'}
        </button>
      </form>
    </div>
  );
};