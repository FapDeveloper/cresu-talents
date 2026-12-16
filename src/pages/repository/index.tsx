import { useCallback, useEffect, useMemo, useState } from 'react';
import { AddCurriculum } from './formAddCurriculum';
import { CandidateDetailsModal } from './CandidateDetailsModal';
import { Navbar } from '../../components/navbar';
import { Container, Header } from './style';
import { UNIDADES, type Unidade } from './curriculumSchema';
import { listarCurriculos, type CurriculoItem } from '../../services/curriculoService';

interface UnidadeCardConfig {
  id: Unidade;
  nome: string;
  logoSrc: string; // ajuste para o caminho real das logos em public/ ou importe de src/assets/
}

const UNIDADES_CARDS: UnidadeCardConfig[] = [
  { id: 'FAP', nome: 'FAP', logoSrc: '/logos/fap.png' },
  { id: 'CONSEF', nome: 'CONSEF', logoSrc: '/logos/consef.png' },
  { id: 'FAPLAB', nome: 'FAPLAB', logoSrc: '/logos/faplab.png' },
  { id: 'CRESU ADM', nome: 'CRESU ADM', logoSrc: '/logos/cresu-adm.png' },
];

function lerUnidadeDaUrl(): Unidade | null {
  if (typeof window === 'undefined') return null;
  const param = new URLSearchParams(window.location.search).get('unidade');
  return UNIDADES.includes(param as Unidade) ? (param as Unidade) : null;
}

export const RepoPage = () => {
  const [unidadeSelecionada, setUnidadeSelecionada] = useState<Unidade | null>(() =>
    lerUnidadeDaUrl()
  );
  const [logosComErro, setLogosComErro] = useState<Record<string, boolean>>({});

  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedCurriculo, setSelectedCurriculo] = useState<CurriculoItem | null>(null);
  const [curriculos, setCurriculos] = useState<CurriculoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [somenteBlacklist, setSomenteBlacklist] = useState(false);

  // Sincroniza o botão Voltar/Avançar do navegador com a unidade selecionada
  useEffect(() => {
    const onPopState = () => {
      setUnidadeSelecionada(lerUnidadeDaUrl());
      setBusca('');
      setSomenteBlacklist(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const selecionarUnidade = (unidade: Unidade | null) => {
    const url = new URL(window.location.href);
    if (unidade) {
      url.searchParams.set('unidade', unidade);
    } else {
      url.searchParams.delete('unidade');
    }
    window.history.pushState({}, '', url.toString());
    setUnidadeSelecionada(unidade);
    setBusca('');
    setSomenteBlacklist(false);
    setErro(null);
  };

  const carregarCurriculos = useCallback(async () => {
    if (!unidadeSelecionada) return;
    try {
      setLoading(true);
      setErro(null);
      const dados = await listarCurriculos(unidadeSelecionada);
      setCurriculos(dados);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar currículos.');
    } finally {
      setLoading(false);
    }
  }, [unidadeSelecionada]);

  useEffect(() => {
    if (unidadeSelecionada) {
      carregarCurriculos();
    } else {
      setCurriculos([]);
    }
  }, [unidadeSelecionada, carregarCurriculos]);

  // Fecha o modal de cadastro com Esc
  useEffect(() => {
    if (!showAddForm) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setShowAddForm(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAddForm]);

  const totalBlacklist = useMemo(
    () => curriculos.filter((c) => c.blacklisted).length,
    [curriculos]
  );

  const curriculosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return curriculos.filter((c) => {
      if (somenteBlacklist !== c.blacklisted) return false;
      if (!termo) return true;

      const termoNumerico = termo.replace(/\D/g, '');
      return (
        c.nome.toLowerCase().includes(termo) ||
        c.area.toLowerCase().includes(termo) ||
        c.cargo.toLowerCase().includes(termo) ||
        (c.email ?? '').toLowerCase().includes(termo) ||
        (termoNumerico.length > 0 && (c.cpf ?? '').includes(termoNumerico))
      );
    });
  }, [curriculos, busca, somenteBlacklist]);

  const handleCurriculumCreated = () => {
    setShowAddForm(false);
    if (unidadeSelecionada) {
      carregarCurriculos();
    }
  };

  const handleCurriculoUpdated = (atualizado: CurriculoItem) => {
    // Se o RH trocou a unidade do candidato na edição, remove ele da lista da unidade atual
    if (unidadeSelecionada && !atualizado.unidades.includes(unidadeSelecionada)) {
      setCurriculos((prev) => prev.filter((item) => item.id !== atualizado.id));
      setSelectedCurriculo(null);
      return;
    }

    setCurriculos((prev) =>
      prev.map((item) => (item.id === atualizado.id ? atualizado : item))
    );
    setSelectedCurriculo(atualizado);
  };

  const handleCurriculoDeleted = (id: string) => {
    setCurriculos((prev) => prev.filter((item) => item.id !== id));
    setSelectedCurriculo(null);
  };

  return (
    <div className={Container}>
      <Navbar />

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:py-10">
        {/* Cabeçalho institucional */}
        <section className={Header}>
          <div className="relative overflow-hidden bg-linear-to-r from-fap-navy-950 via-fap-navy-900 to-fap-blue px-6 py-7 sm:px-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-fap-yellow/15 blur-3xl"
            />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="text-[11px] font-bold tracking-[0.2em] text-fap-text uppercase">
                  Banco de Talentos · CRESU
                </span>
                <h1 className="mt-1 text-3xl font-black tracking-tight text-white sm:text-4xl">
                  Repositório de{' '}
                  <span className="font-script text-4xl font-bold text-fap-text sm:text-5xl">
                    currículos
                  </span>
                </h1>
                <p className="mt-1.5 text-sm text-fap-text/80">
                  {unidadeSelecionada
                    ? `Unidade selecionada: ${unidadeSelecionada}`
                    : 'Escolha entre as unidades da instituição.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {unidadeSelecionada && (
                  <button
                    type="button"
                    onClick={() => selecionarUnidade(null)}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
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
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                    Unidades
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowAddForm(true)}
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
                  ADICIONAR
                </button>
              </div>
            </div>
          </div>

          {/* Barra de busca e filtros — exibida apenas dentro de uma unidade */}
          {unidadeSelecionada && (
            <div className="flex flex-col gap-3 bg-white p-5 sm:flex-row sm:items-center sm:px-8">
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
                  placeholder={`Buscar em ${unidadeSelecionada} por nome, área, cargo, e-mail ou CPF...`}
                  className="w-full rounded-xl border border-fap-navy-900/15 bg-fap-text/15 py-2.5 pr-4 pl-11 text-sm text-fap-navy-950 placeholder:text-fap-navy-900/45 outline-none transition hover:border-fap-navy-900/30 focus:border-fap-blue-200 focus:bg-white focus:ring-4 focus:ring-fap-yellow/20"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={carregarCurriculos}
                  className="flex-1 cursor-pointer rounded-xl bg-fap-navy-900 px-5 py-2.5 text-sm font-semibold tracking-wide text-white shadow-sm transition hover:bg-fap-blue active:scale-[0.99] sm:flex-none"
                >
                  Atualizar
                </button>

                <button
                  type="button"
                  onClick={() => setSomenteBlacklist((prev) => !prev)}
                  aria-pressed={somenteBlacklist}
                  className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition sm:flex-none ${somenteBlacklist
                      ? 'border-red-600 bg-red-600 text-white hover:bg-red-700'
                      : 'border-fap-navy-900/15 bg-white text-fap-navy-900 hover:border-fap-navy-900/30 hover:bg-fap-text/20'
                    }`}
                >
                  <svg
                    aria-hidden="true"
                    className={`h-4 w-4 ${somenteBlacklist ? 'text-white' : 'text-fap-blue'}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                  </svg>
                  {somenteBlacklist
                    ? `Mostrando Lista Negra (${totalBlacklist})`
                    : `Lista Negra (${totalBlacklist})`}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* VISÃO 1: Grid 2x2 com os cards das unidades (FAP, CONSEF, FAPLAB, CRESU ADM) */}
        {!unidadeSelecionada ? (
          <section
            aria-label="Unidades da instituição"
            className="mx-auto grid max-w-4xl grid-cols-1 gap-8 pt-2 sm:grid-cols-2"
          >
            {UNIDADES_CARDS.map((card) => {
              const semImagem = logosComErro[card.id];

              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => selecionarUnidade(card.id)}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border-2 border-fap-navy-950 bg-white text-center shadow-lg shadow-fap-navy-950/5 transition duration-200 hover:-translate-y-1 hover:border-fap-blue hover:shadow-xl hover:shadow-fap-blue/15 focus-visible:ring-4 focus-visible:ring-fap-yellow/40 focus-visible:outline-none"
                >
                  {/* Área superior da Logo */}
                  <div className="flex h-44 w-full items-center justify-center bg-white p-6 transition group-hover:bg-fap-text/10">
                    {!semImagem ? (
                      <img
                        src={card.logoSrc}
                        alt={`Logo ${card.nome}`}
                        onError={() =>
                          setLogosComErro((prev) => ({ ...prev, [card.id]: true }))
                        }
                        className="max-h-28 max-w-[300px] object-contain transition duration-200 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-fap-navy-950/5 text-lg font-black tracking-wider text-fap-navy-950">
                        {card.nome}
                      </div>
                    )}
                  </div>

                  {/* Linha divisória + Nome da unidade */}
                  <div className="w-full border-t-2 border-fap-navy-950 bg-white px-6 py-5 transition group-hover:border-fap-blue group-hover:bg-fap-navy-950">
                    <span className="text-lg font-extrabold tracking-wide text-fap-navy-950 uppercase transition group-hover:text-white">
                      {card.nome}
                    </span>
                  </div>
                </button>
              );
            })}
          </section>
        ) : (
          /* VISÃO 2: Tabela de currículos da unidade selecionada */
          <>
            {erro && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm font-medium text-red-700">
                {erro}
              </div>
            )}

            <section className="overflow-hidden rounded-3xl border border-fap-navy-900/10 bg-white shadow-xl shadow-fap-navy-950/5">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="border-b border-fap-navy-900/10 bg-fap-text/20 text-xs font-bold tracking-wider text-fap-navy-900/75 uppercase">
                    <tr>
                      <th className="px-6 py-4">Candidato</th>
                      <th className="px-6 py-4">Área / Cargo</th>
                      <th className="px-6 py-4">Data</th>
                      <th className="px-6 py-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-fap-navy-900/10 text-fap-navy-950">
                    {loading ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-10 text-center text-fap-navy-900/60">
                          Carregando currículos de {unidadeSelecionada}...
                        </td>
                      </tr>
                    ) : curriculosFiltrados.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-10 text-center text-fap-navy-900/60">
                          {somenteBlacklist
                            ? `Nenhum currículo na Lista Negra em ${unidadeSelecionada}.`
                            : `Nenhum currículo encontrado em ${unidadeSelecionada}.`}
                        </td>
                      </tr>
                    ) : (
                      curriculosFiltrados.map((curriculo) => {
                        const isBlacklisted = curriculo.blacklisted;

                        return (
                          <tr
                            key={curriculo.id}
                            className={`transition ${isBlacklisted
                                ? 'bg-red-50/80 hover:bg-red-100/70'
                                : 'hover:bg-fap-text/15'
                              }`}
                          >
                            <td
                              className={`border-l-4 px-6 py-4 ${isBlacklisted ? 'border-l-red-600' : 'border-l-transparent'
                                }`}
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`font-semibold ${isBlacklisted ? 'text-red-950' : 'text-fap-navy-950'
                                    }`}
                                >
                                  {curriculo.nome}
                                </span>

                                {isBlacklisted && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-100 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-red-700 uppercase">
                                    <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                                    Lista Negra
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="px-6 py-4 text-fap-navy-900/70">
                              <div className="font-medium text-fap-navy-950">{curriculo.area}</div>
                              <div className="text-xs text-fap-navy-900/60">{curriculo.cargo}</div>
                            </td>

                            <td className="px-6 py-4 text-fap-navy-900/70">{curriculo.data}</td>

                            <td className="px-6 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedCurriculo(curriculo)}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-fap-blue/25 bg-fap-text/20 px-3.5 py-1.5 text-xs font-semibold text-fap-navy-900 transition hover:border-fap-blue hover:bg-fap-blue hover:text-white"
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
                                  <line x1="12" y1="16" x2="12" y2="12" />
                                  <line x1="12" y1="8" x2="12.01" y2="8" />
                                </svg>
                                Ver informações
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>

      {/* Modal de informações do candidato */}
      {selectedCurriculo && (
        <CandidateDetailsModal
          curriculo={selectedCurriculo}
          onClose={() => setSelectedCurriculo(null)}
          onUpdated={handleCurriculoUpdated}
          onDeleted={handleCurriculoDeleted}
        />
      )}

      {/* Modal para adicionar currículo */}
      {showAddForm && (
        <div
          onClick={() => setShowAddForm(false)}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-fap-navy-950/65 p-4 backdrop-blur-sm"
        >
          <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-lg">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              aria-label="Fechar modal"
              className="absolute top-4 right-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white text-fap-navy-900 shadow-sm ring-1 ring-fap-navy-900/10 transition hover:bg-fap-text hover:text-fap-navy-950"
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
            <AddCurriculum
              unidadeInicial={unidadeSelecionada ?? undefined}
              onSuccess={handleCurriculumCreated}
            />
          </div>
        </div>
      )}
    </div>
  );
};