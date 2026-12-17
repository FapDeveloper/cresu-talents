import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  editCurriculumSchema,
  UNIDADES,
  type EditCurriculumFormData,
  type Unidade,
} from './curriculumSchema';
import {
  adicionarNaBlacklist,
  atualizarMotivoBlacklist,
  buscarAreasECargos,
  editarCurriculo,
  excluirCurriculo,
  obterUrlPdfDrive,
  removerDaBlacklist,
  type AreasECargosMap,
  type CurriculoItem,
} from '../../services/curriculoService';

interface CandidateDetailsModalProps {
  curriculo: CurriculoItem;
  onClose: () => void;
  onUpdated: (atualizado: CurriculoItem) => void;
  onDeleted: (id: string) => void;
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

const formatarTamanho = (bytes: number) => {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const CandidateDetailsModal = ({
  curriculo,
  onClose,
  onUpdated,
  onDeleted,
}: CandidateDetailsModalProps) => {
  const [motivo, setMotivo] = useState(curriculo.blacklistMotivo ?? '');
  const [editandoMotivo, setEditandoMotivo] = useState(false);

  const [modoEdicao, setModoEdicao] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [areasECargos, setAreasECargos] = useState<AreasECargosMap>({});
  const [carregandoOpcoes, setCarregandoOpcoes] = useState(false);

  const [salvandoBlacklist, setSalvandoBlacklist] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditCurriculumFormData>({
    resolver: zodResolver(editCurriculumSchema),
    mode: 'onBlur',
    defaultValues: {
      nome: curriculo.nome,
      cpf: formatarCpf(curriculo.cpf ?? ''),
      email: curriculo.email ?? '',
      telefone: formatarTelefone(curriculo.contato ?? ''),
      unidades: curriculo.unidades,
      area: curriculo.area,
      cargo: curriculo.cargo,
      endereco: curriculo.endereco ?? '',
    },
  });

  const unidadesSelecionadas = watch('unidades') ?? [];
  const areaSelecionada = watch('area');
  const arquivoSelecionado = watch('arquivo')?.[0];

  const listaAreas = useMemo(() => {
    const chaves = Object.keys(areasECargos);
    if (
      curriculo.area &&
      !chaves.some((a) => a.toLowerCase() === curriculo.area.toLowerCase())
    ) {
      return [curriculo.area, ...chaves];
    }
    return chaves;
  }, [areasECargos, curriculo.area]);

  const cargosDisponiveis = useMemo(() => {
    if (!areaSelecionada) return [];

    const chaveExata = Object.keys(areasECargos).find(
      (a) => a.toLowerCase() === areaSelecionada.toLowerCase()
    );
    const lista = chaveExata ? [...(areasECargos[chaveExata] ?? [])] : [];

    if (
      curriculo.cargo &&
      areaSelecionada.toLowerCase() === curriculo.area.toLowerCase() &&
      !lista.some((c) => c.toLowerCase() === curriculo.cargo.toLowerCase())
    ) {
      lista.unshift(curriculo.cargo);
    }

    return lista;
  }, [areasECargos, areaSelecionada, curriculo.area, curriculo.cargo]);

  useEffect(() => {
    setMotivo(curriculo.blacklistMotivo ?? '');
    setEditandoMotivo(false);
    setModoEdicao(false);
    setConfirmandoExclusao(false);
    setErro(null);

    reset({
      nome: curriculo.nome,
      cpf: formatarCpf(curriculo.cpf ?? ''),
      email: curriculo.email ?? '',
      telefone: formatarTelefone(curriculo.contato ?? ''),
      unidades: curriculo.unidades,
      area: curriculo.area,
      cargo: curriculo.cargo,
      endereco: curriculo.endereco ?? '',
      arquivo: undefined,
    });
  }, [curriculo, reset]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting && !salvandoBlacklist && !excluindo) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, isSubmitting, salvandoBlacklist, excluindo]);

  useEffect(() => {
    let ativo = true;
    setCarregandoOpcoes(true);

    buscarAreasECargos()
      .then((mapa) => {
        if (!ativo) return;
        setAreasECargos(mapa);

        const areaAtual = getValues('area');
        const cargoAtual = getValues('cargo');

        const chaveArea = Object.keys(mapa).find(
          (a) => a.toLowerCase() === areaAtual.toLowerCase()
        );
        if (chaveArea) {
          if (chaveArea !== areaAtual) {
            setValue('area', chaveArea, { shouldValidate: false });
          }
          const cargoExato = (mapa[chaveArea] ?? []).find(
            (c) => c.toLowerCase() === cargoAtual.toLowerCase()
          );
          if (cargoExato && cargoExato !== cargoAtual) {
            setValue('cargo', cargoExato, { shouldValidate: false });
          }
        }
      })
      .catch((err) => {
        if (ativo) {
          setErro(err instanceof Error ? err.message : 'Erro ao carregar áreas e cargos.');
        }
      })
      .finally(() => {
        if (ativo) setCarregandoOpcoes(false);
      });

    return () => {
      ativo = false;
    };
  }, [curriculo.id, getValues, setValue]);

  const toggleUnidade = (unidade: Unidade, marcada: boolean) => {
    const atual = getValues('unidades') ?? [];
    const proximas = marcada
      ? Array.from(new Set([...atual, unidade]))
      : atual.filter((u) => u !== unidade);
    setValue('unidades', proximas, { shouldValidate: true });
  };

  const handleViewPdf = () => {
    window.open(obterUrlPdfDrive(curriculo.driveFileId), '_blank', 'noopener,noreferrer');
  };

  const onSubmitEdicao = async (data: EditCurriculumFormData) => {
    setErro(null);

    try {
      const novoPdf = data.arquivo?.[0] ?? null;
      const cpfLimpo = (data.cpf ?? '').replace(/\D/g, '') || null;
      const enderecoLimpo = (data.endereco ?? '').trim() || null;

      const res = await editarCurriculo({
        curriculoId: curriculo.id,
        nome: data.nome.trim(),
        cpf: cpfLimpo,
        email: data.email.trim(),
        contato: data.telefone.replace(/\D/g, ''),
        endereco: enderecoLimpo,
        unidades: data.unidades,
        area: data.area,
        cargo: data.cargo,
        arquivo: novoPdf,
      });

      onUpdated({
        ...curriculo,
        nome: data.nome.trim(),
        cpf: cpfLimpo,
        email: data.email.trim() || null,
        contato: data.telefone.replace(/\D/g, '') || null,
        endereco: enderecoLimpo,
        unidades: data.unidades,
        area: data.area,
        cargo: data.cargo,
        driveFileId: res.driveFileId,
        arquivoNome: res.arquivoNome,
        tamanhoBytes: res.tamanhoBytes,
      });

      setModoEdicao(false);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar alterações.');
    }
  };

  const handleConfirmarExclusao = async () => {
    try {
      setExcluindo(true);
      setErro(null);
      await excluirCurriculo(curriculo.id);
      onDeleted(curriculo.id);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao excluir currículo.');
      setExcluindo(false);
    }
  };

  const handleAdicionarBlacklist = async () => {
    try {
      setSalvandoBlacklist(true);
      setErro(null);
      const res = await adicionarNaBlacklist(curriculo.id, motivo);
      onUpdated({
        ...curriculo,
        blacklisted: true,
        blacklistMotivo: res.motivo,
        blacklistIncluidoEm: res.incluidoEm,
      });
      setEditandoMotivo(false);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao adicionar à Lista Negra.');
    } finally {
      setSalvandoBlacklist(false);
    }
  };

  const handleSalvarMotivo = async () => {
    try {
      setSalvandoBlacklist(true);
      setErro(null);
      const motivoSalvo = await atualizarMotivoBlacklist(curriculo.id, motivo);
      onUpdated({
        ...curriculo,
        blacklistMotivo: motivoSalvo,
      });
      setEditandoMotivo(false);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar motivo.');
    } finally {
      setSalvandoBlacklist(false);
    }
  };

  const handleRemoverBlacklist = async () => {
    try {
      setSalvandoBlacklist(true);
      setErro(null);
      await removerDaBlacklist(curriculo.id);
      onUpdated({
        ...curriculo,
        blacklisted: false,
        blacklistMotivo: null,
        blacklistIncluidoEm: null,
      });
      setMotivo('');
      setEditandoMotivo(false);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao remover da Lista Negra.');
    } finally {
      setSalvandoBlacklist(false);
    }
  };

  const getInputClass = (hasError?: boolean) =>
    `w-full rounded-xl border px-4 py-2.5 text-sm text-fap-navy-950 placeholder:text-fap-navy-900/45 outline-none transition ${
      hasError
        ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-4 focus:ring-red-500/15'
        : 'border-fap-navy-900/15 bg-fap-text/15 hover:border-fap-navy-900/30 focus:border-fap-blue-200 focus:bg-white focus:ring-4 focus:ring-fap-blue-200/20'
    }`;

  const labelBaseClass =
    'mb-1.5 block text-xs font-bold tracking-wider text-fap-navy-900/80 uppercase';

  const bloqueado = isSubmitting || salvandoBlacklist || excluindo;

  return (
    <div
      onClick={() => !bloqueado && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-candidato-titulo"
      className="fixed inset-0 z-50 flex items-center justify-center bg-fap-navy-950/65 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-fap-navy-900/10 bg-white font-sans text-fap-navy-950 shadow-2xl"
      >
        {/* Cabeçalho */}
        <div className="relative bg-linear-to-r from-fap-navy-950 via-fap-navy-900 to-fap-blue px-6 py-6 text-white sm:px-8">
          <button
            type="button"
            disabled={bloqueado}
            onClick={onClose}
            aria-label="Fechar modal"
            className="absolute top-5 right-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white hover:text-fap-navy-950 disabled:opacity-50"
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

          <div className="pr-10">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="modal-candidato-titulo"
                className="text-xl font-bold tracking-tight sm:text-2xl"
              >
                {modoEdicao ? 'Editar Currículo' : curriculo.nome}
              </h2>
              {!modoEdicao && curriculo.blacklisted && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-300/40 bg-red-600 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-white uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  Lista Negra
                </span>
              )}
            </div>

            <p className="mt-1 text-sm text-fap-text/85">
              {curriculo.unidades.join(' / ')} · {curriculo.area} · {curriculo.cargo}
            </p>

            {!modoEdicao && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmandoExclusao(false);
                    setErro(null);
                    setModoEdicao(true);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white hover:text-fap-navy-950"
                >
                  <svg
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                  </svg>
                  Editar
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmandoExclusao((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-300/35 bg-red-600/85 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-600"
                >
                  <svg
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 6h18" />
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                  </svg>
                  Excluir
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Conteúdo */}
        <div className="space-y-6 p-6 sm:p-8">
          {erro && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              {erro}
            </div>
          )}

          {confirmandoExclusao && !modoEdicao && (
            <div className="rounded-2xl border border-red-300 bg-red-50 p-4">
              <p className="text-sm font-bold text-red-950">
                Tem certeza que deseja excluir este currículo?
              </p>
              <p className="mt-1 text-xs text-red-800">
                Esta ação remove permanentemente o cadastro do banco de dados e envia o arquivo PDF
                salvo no Google Drive para a lixeira.
              </p>
              <div className="mt-3 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  disabled={excluindo}
                  onClick={() => setConfirmandoExclusao(false)}
                  className="cursor-pointer rounded-xl border border-fap-navy-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-fap-navy-900 hover:bg-fap-text/20"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={excluindo}
                  onClick={handleConfirmarExclusao}
                  className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  {excluindo ? 'Excluindo...' : 'Sim, excluir permanentemente'}
                </button>
              </div>
            </div>
          )}

          {modoEdicao ? (
            <form onSubmit={handleSubmit(onSubmitEdicao)} noValidate className="space-y-4">
              {/* Nome completo e CPF */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="edit-nome" className={labelBaseClass}>
                    Nome completo
                  </label>
                  <input
                    id="edit-nome"
                    type="text"
                    placeholder="Ex.: Maria Fernanda Silva"
                    {...register('nome')}
                    className={getInputClass(!!errors.nome)}
                  />
                  {errors.nome && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.nome.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="edit-cpf" className={labelBaseClass}>
                    CPF <span className="font-normal text-fap-navy-900/50 normal-case">(opcional)</span>
                  </label>
                  <input
                    id="edit-cpf"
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
              </div>

              {/* E-mail e Telefone */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-email" className={labelBaseClass}>
                    E-mail
                  </label>
                  <input
                    id="edit-email"
                    type="email"
                    placeholder="candidato@email.com"
                    {...register('email')}
                    className={getInputClass(!!errors.email)}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="edit-telefone" className={labelBaseClass}>
                    Telefone / WhatsApp
                  </label>
                  <input
                    id="edit-telefone"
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

              {/* Unidades (múltipla seleção) */}
              <div>
                <span className={labelBaseClass}>Unidades (selecione uma ou mais)</span>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {UNIDADES.map((itemUnidade) => {
                    const marcada = unidadesSelecionadas.includes(itemUnidade);
                    return (
                      <label
                        key={itemUnidade}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition select-none ${
                          marcada
                            ? 'border-fap-blue bg-fap-blue/10 text-fap-navy-950 ring-2 ring-fap-blue/20'
                            : 'border-fap-navy-900/15 bg-fap-text/15 text-fap-navy-900/75 hover:border-fap-navy-900/30'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={marcada}
                          onChange={(e) => toggleUnidade(itemUnidade, e.target.checked)}
                          className="h-4 w-4 accent-fap-blue"
                        />
                        <span>{itemUnidade}</span>
                      </label>
                    );
                  })}
                </div>
                {errors.unidades && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.unidades.message}
                  </p>
                )}
              </div>

              {/* Área e Cargo */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-area" className={labelBaseClass}>
                    Área de atuação
                  </label>
                  <div className="relative">
                    <Controller
                      name="area"
                      control={control}
                      render={({ field }) => (
                        <select
                          id="edit-area"
                          disabled={carregandoOpcoes}
                          value={field.value ?? ''}
                          onBlur={field.onBlur}
                          ref={field.ref}
                          onChange={(e) => {
                            field.onChange(e.target.value);
                            setValue('cargo', '', { shouldValidate: false });
                          }}
                          className={`${getInputClass(!!errors.area)} appearance-none pr-10 ${
                            carregandoOpcoes ? 'cursor-wait opacity-60' : 'cursor-pointer'
                          }`}
                        >
                          <option value="" disabled>
                            {carregandoOpcoes ? 'Carregando áreas...' : 'Selecione a área'}
                          </option>
                          {listaAreas.map((itemArea) => (
                            <option key={itemArea} value={itemArea}>
                              {itemArea}
                            </option>
                          ))}
                        </select>
                      )}
                    />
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
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.area.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="edit-cargo" className={labelBaseClass}>
                    Cargo pretendido
                  </label>
                  <div className="relative">
                    <Controller
                      name="cargo"
                      control={control}
                      render={({ field }) => (
                        <select
                          id="edit-cargo"
                          disabled={!areaSelecionada || carregandoOpcoes}
                          value={field.value ?? ''}
                          onBlur={field.onBlur}
                          ref={field.ref}
                          onChange={(e) => field.onChange(e.target.value)}
                          className={`${getInputClass(!!errors.cargo)} appearance-none pr-10 ${
                            !areaSelecionada || carregandoOpcoes
                              ? 'cursor-not-allowed opacity-60'
                              : 'cursor-pointer'
                          }`}
                        >
                          <option value="" disabled>
                            {areaSelecionada ? 'Selecione o cargo' : 'Escolha uma área antes'}
                          </option>
                          {cargosDisponiveis.map((itemCargo) => (
                            <option key={itemCargo} value={itemCargo}>
                              {itemCargo}
                            </option>
                          ))}
                        </select>
                      )}
                    />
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
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.cargo.message}</p>
                  )}
                </div>
              </div>

              {/* Endereço */}
              <div>
                <label htmlFor="edit-endereco" className={labelBaseClass}>
                  Endereço <span className="font-normal text-fap-navy-900/50 normal-case">(opcional)</span>
                </label>
                <input
                  id="edit-endereco"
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

              {/* Substituição opcional do PDF */}
              <div>
                <label htmlFor="edit-curriculo-pdf" className={labelBaseClass}>
                  Substituir Currículo (PDF opcional)
                </label>
                <label
                  htmlFor="edit-curriculo-pdf"
                  className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed px-4 py-4 text-center transition ${
                    errors.arquivo
                      ? 'border-red-500 bg-red-50/40 hover:bg-red-50/60'
                      : 'border-fap-navy-900/20 bg-fap-text/15 hover:border-fap-blue-200 hover:bg-fap-blue-200/5'
                  }`}
                >
                  {arquivoSelecionado ? (
                    <p className="text-xs font-semibold text-fap-navy-950">
                      Novo arquivo: {arquivoSelecionado.name}
                    </p>
                  ) : (
                    <p className="text-xs font-medium text-fap-navy-900/75">
                      <span className="font-bold text-fap-blue underline">
                        Clique para trocar o PDF
                      </span>{' '}
                      ou deixe vazio para manter{' '}
                      <span className="font-semibold text-fap-navy-950">
                        {curriculo.arquivoNome}
                      </span>
                    </p>
                  )}
                  <span className="text-[11px] text-fap-navy-900/50">
                    Formato aceito: .PDF (máx. 5MB)
                  </span>

                  <input
                    id="edit-curriculo-pdf"
                    type="file"
                    accept="application/pdf,.pdf"
                    {...register('arquivo')}
                    className="sr-only"
                  />
                </label>
                {errors.arquivo && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.arquivo.message}</p>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    reset({
                      nome: curriculo.nome,
                      cpf: formatarCpf(curriculo.cpf ?? ''),
                      email: curriculo.email ?? '',
                      telefone: formatarTelefone(curriculo.contato ?? ''),
                      unidades: curriculo.unidades,
                      area: curriculo.area,
                      cargo: curriculo.cargo,
                      endereco: curriculo.endereco ?? '',
                      arquivo: undefined,
                    });
                    setErro(null);
                    setModoEdicao(false);
                  }}
                  className="cursor-pointer rounded-xl border border-fap-navy-900/15 bg-white px-4 py-2.5 text-xs font-semibold text-fap-navy-900 hover:bg-fap-text/20"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || carregandoOpcoes}
                  className="cursor-pointer rounded-xl bg-fap-blue-200 px-5 py-2.5 text-xs font-bold tracking-wider text-white shadow-md transition hover:bg-fap-blue disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'SALVANDO...' : 'SALVAR ALTERAÇÕES'}
                </button>
              </div>
            </form>
          ) : (
            /* Modo Visualização */
            <>
              <div>
                <h3 className="mb-3 text-xs font-bold tracking-wider text-fap-navy-900/60 uppercase">
                  Informações do Candidato
                </h3>

                <dl className="grid grid-cols-1 gap-4 rounded-2xl border border-fap-navy-900/10 bg-fap-text/15 p-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold text-fap-navy-900/55">CPF</dt>
                    <dd className="mt-0.5 text-sm font-medium text-fap-navy-950">
                      {curriculo.cpf ? formatarCpf(curriculo.cpf) : 'Não informado'}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold text-fap-navy-900/55">Data de cadastro</dt>
                    <dd className="mt-0.5 text-sm font-medium text-fap-navy-950">{curriculo.data}</dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold text-fap-navy-900/55">Unidades</dt>
                    <dd className="mt-1 flex flex-wrap gap-1.5">
                      {curriculo.unidades.map((u) => (
                        <span
                          key={u}
                          className="rounded-lg border border-fap-blue/25 bg-white px-2.5 py-0.5 text-xs font-bold text-fap-navy-950"
                        >
                          {u}
                        </span>
                      ))}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold text-fap-navy-900/55">
                      Contato / Telefone
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-fap-navy-950">
                      {curriculo.contato ? formatarTelefone(curriculo.contato) : 'Não informado'}
                    </dd>
                  </div>

                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold text-fap-navy-900/55">E-mail</dt>
                    <dd className="mt-0.5 text-sm font-medium break-all text-fap-navy-950">
                      {curriculo.email || 'Não informado'}
                    </dd>
                  </div>

                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold text-fap-navy-900/55">Endereço</dt>
                    <dd className="mt-0.5 text-sm font-medium text-fap-navy-950">
                      {curriculo.endereco || 'Não informado'}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Currículo em PDF */}
              <div className="flex flex-col gap-3 rounded-2xl border border-fap-blue/20 bg-fap-text/20 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-bold tracking-wider text-fap-navy-900/60 uppercase">
                    Currículo anexado
                  </p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-fap-navy-950">
                    {curriculo.arquivoNome}
                  </p>
                  {curriculo.tamanhoBytes > 0 && (
                    <p className="text-xs text-fap-navy-900/60">
                      PDF · {formatarTamanho(curriculo.tamanhoBytes)}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleViewPdf}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-fap-navy-900 px-4 py-2.5 text-xs font-bold tracking-wide text-white shadow-sm transition hover:bg-fap-blue"
                >
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                  Ver PDF
                </button>
              </div>

              {/* Seção Lista Negra */}
              <div
                className={`rounded-2xl border p-4 ${
                  curriculo.blacklisted
                    ? 'border-red-200 bg-red-50/80'
                    : 'border-fap-navy-900/10 bg-white'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3
                    className={`text-xs font-bold tracking-wider uppercase ${
                      curriculo.blacklisted ? 'text-red-800' : 'text-fap-navy-900/65'
                    }`}
                  >
                    Lista Negra
                  </h3>

                  {curriculo.blacklisted && curriculo.blacklistIncluidoEm && (
                    <span className="text-xs font-medium text-red-700/80">
                      Incluído em {curriculo.blacklistIncluidoEm}
                    </span>
                  )}
                </div>

                {curriculo.blacklisted ? (
                  <div className="mt-3 space-y-3">
                    {!editandoMotivo ? (
                      <>
                        <div className="rounded-xl border border-red-200/80 bg-white px-3.5 py-2.5 text-sm text-red-950">
                          <span className="block text-[11px] font-bold tracking-wide text-red-700/80 uppercase">
                            Motivo registrado
                          </span>
                          <p className="mt-1 whitespace-pre-wrap">
                            {curriculo.blacklistMotivo || 'Nenhum motivo informado.'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={salvandoBlacklist}
                            onClick={() => setEditandoMotivo(true)}
                            className="cursor-pointer rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:border-red-400 hover:bg-red-50 disabled:opacity-50"
                          >
                            {curriculo.blacklistMotivo ? 'Editar motivo' : 'Acrescentar motivo'}
                          </button>

                          <button
                            type="button"
                            disabled={salvandoBlacklist}
                            onClick={handleRemoverBlacklist}
                            className="cursor-pointer rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                          >
                            {salvandoBlacklist ? 'Removendo...' : 'Remover da Lista Negra'}
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <label className="block">
                          <span className="text-xs font-semibold text-red-900">
                            Motivo da Lista Negra
                          </span>
                          <textarea
                            rows={3}
                            maxLength={500}
                            value={motivo}
                            onChange={(e) => setMotivo(e.target.value)}
                            placeholder="Descreva o motivo..."
                            className="mt-1.5 w-full rounded-xl border border-red-200 bg-white p-3 text-sm text-fap-navy-950 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100"
                          />
                        </label>

                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={salvandoBlacklist}
                            onClick={() => {
                              setMotivo(curriculo.blacklistMotivo ?? '');
                              setEditandoMotivo(false);
                            }}
                            className="cursor-pointer rounded-xl border border-fap-navy-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-fap-navy-900 hover:bg-fap-text/20"
                          >
                            Cancelar
                          </button>

                          <button
                            type="button"
                            disabled={salvandoBlacklist}
                            onClick={handleSalvarMotivo}
                            className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                          >
                            {salvandoBlacklist ? 'Salvando...' : 'Salvar motivo'}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 space-y-3">
                    <label className="block">
                      <span className="text-xs font-semibold text-fap-navy-900/75">
                        Motivo (opcional)
                      </span>
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={motivo}
                        onChange={(e) => setMotivo(e.target.value)}
                        placeholder="Informe o motivo para adicionar este candidato à Lista Negra..."
                        className="mt-1.5 w-full rounded-xl border border-fap-navy-900/15 bg-fap-text/10 p-3 text-sm text-fap-navy-950 placeholder:text-fap-navy-900/40 outline-none transition focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-100"
                      />
                    </label>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={salvandoBlacklist}
                        onClick={handleAdicionarBlacklist}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-700 transition hover:border-red-600 hover:bg-red-600 hover:text-white disabled:opacity-50"
                      >
                        <svg
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                        </svg>
                        {salvandoBlacklist ? 'Adicionando...' : 'Adicionar à Lista Negra'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};