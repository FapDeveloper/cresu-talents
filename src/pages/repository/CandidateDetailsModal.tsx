import { useEffect, useState } from 'react';
import {
  adicionarNaBlacklist,
  atualizarMotivoBlacklist,
  obterUrlPdfDrive,
  removerDaBlacklist,
  type CurriculoItem,
} from '../../services/curriculoService';

interface CandidateDetailsModalProps {
  curriculo: CurriculoItem;
  onClose: () => void;
  onUpdated: (atualizado: CurriculoItem) => void;
}

function formatarCpf(cpf: string | null): string {
  if (!cpf) return 'Não informado';
  const digitos = cpf.replace(/\D/g, '');
  if (digitos.length !== 11) return cpf;
  return digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

function formatarTelefone(contato: string | null): string {
  if (!contato) return 'Não informado';
  const digitos = contato.replace(/\D/g, '');
  if (digitos.length === 11) {
    return digitos.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  }
  if (digitos.length === 10) {
    return digitos.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  }
  return contato;
}

function formatarTamanho(bytes: number): string {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const CandidateDetailsModal = ({
  curriculo,
  onClose,
  onUpdated,
}: CandidateDetailsModalProps) => {
  const [motivo, setMotivo] = useState(curriculo.blacklistMotivo ?? '');
  const [editandoMotivo, setEditandoMotivo] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    setMotivo(curriculo.blacklistMotivo ?? '');
    setEditandoMotivo(false);
    setErro(null);
  }, [curriculo]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleViewPdf = () => {
    window.open(obterUrlPdfDrive(curriculo.driveFileId), '_blank', 'noopener,noreferrer');
  };

  const handleAdicionarBlacklist = async () => {
    try {
      setSalvando(true);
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
      setSalvando(false);
    }
  };

  const handleSalvarMotivo = async () => {
    try {
      setSalvando(true);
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
      setSalvando(false);
    }
  };

  const handleRemoverBlacklist = async () => {
    try {
      setSalvando(true);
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
      setSalvando(false);
    }
  };

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-candidato-titulo"
      className="fixed inset-0 z-50 flex items-center justify-center bg-fap-navy-950/65 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-fap-navy-900/10 bg-white shadow-2xl"
      >
        {/* Cabeçalho */}
        <div className="relative bg-linear-to-r from-fap-navy-950 via-fap-navy-900 to-fap-blue px-6 py-6 text-white sm:px-8">
          <button
            type="button"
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

          <div className="pr-10">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="modal-candidato-titulo" className="text-xl font-bold tracking-tight sm:text-2xl">
                {curriculo.nome}
              </h2>
              {curriculo.blacklisted && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-300/40 bg-red-600 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-white uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  Lista Negra
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-fap-text/85">
              {curriculo.area} · {curriculo.cargo}
            </p>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="space-y-6 p-6 sm:p-8">
          {/* Dados do candidato */}
          <div>
            <h3 className="mb-3 text-xs font-bold tracking-wider text-fap-navy-900/60 uppercase">
              Informações do Candidato
            </h3>

            <dl className="grid grid-cols-1 gap-4 rounded-2xl border border-fap-navy-900/10 bg-fap-text/15 p-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold text-fap-navy-900/55">CPF</dt>
                <dd className="mt-0.5 text-sm font-medium text-fap-navy-950">
                  {formatarCpf(curriculo.cpf)}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold text-fap-navy-900/55">Data de cadastro</dt>
                <dd className="mt-0.5 text-sm font-medium text-fap-navy-950">{curriculo.data}</dd>
              </div>

              <div>
                <dt className="text-xs font-semibold text-fap-navy-900/55">E-mail</dt>
                <dd className="mt-0.5 text-sm font-medium break-all text-fap-navy-950">
                  {curriculo.email || 'Não informado'}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold text-fap-navy-900/55">Contato / Telefone</dt>
                <dd className="mt-0.5 text-sm font-medium text-fap-navy-950">
                  {formatarTelefone(curriculo.contato)}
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

            {erro && (
              <p className="mt-3 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-700">
                {erro}
              </p>
            )}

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
                        disabled={salvando}
                        onClick={() => setEditandoMotivo(true)}
                        className="cursor-pointer rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:border-red-400 hover:bg-red-50 disabled:opacity-50"
                      >
                        {curriculo.blacklistMotivo ? 'Editar motivo' : 'Acrescentar motivo'}
                      </button>

                      <button
                        type="button"
                        disabled={salvando}
                        onClick={handleRemoverBlacklist}
                        className="cursor-pointer rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                      >
                        {salvando ? 'Removendo...' : 'Remover da Lista Negra'}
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
                        value={motivo}
                        onChange={(e) => setMotivo(e.target.value)}
                        placeholder="Descreva o motivo..."
                        className="mt-1.5 w-full rounded-xl border border-red-200 bg-white p-3 text-sm text-fap-navy-950 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100"
                      />
                    </label>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={salvando}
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
                        disabled={salvando}
                        onClick={handleSalvarMotivo}
                        className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                      >
                        {salvando ? 'Salvando...' : 'Salvar motivo'}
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
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    placeholder="Informe o motivo para adicionar este candidato à Lista Negra..."
                    className="mt-1.5 w-full rounded-xl border border-fap-navy-900/15 bg-fap-text/10 p-3 text-sm text-fap-navy-950 placeholder:text-fap-navy-900/40 outline-none transition focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-100"
                  />
                </label>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={salvando}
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
                    {salvando ? 'Adicionando...' : 'Adicionar à Lista Negra'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};