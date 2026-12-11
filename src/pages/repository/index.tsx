import { useEffect, useState } from 'react';
import { AddCurriculum } from './formAddCurriculum';
import {Navbar} from '../../components/navbar';
import {Container, Header} from './style';

interface Curriculo {
  id: string;
  nome: string;
  curso: string;
  data: string;
  pdfUrl: string;
}

// Substitua pelos dados vindos da sua API/banco
const CURRICULOS_INICIAIS: Curriculo[] = [
  {
    id: '1',
    nome: 'Maria Silva',
    curso: 'Administração',
    data: '02/12/2026',
    pdfUrl: '/curriculos/maria-silva.pdf',
  },
  {
    id: '2',
    nome: 'Carlos Eduardo',
    curso: 'Direito',
    data: '10/12/2026',
    pdfUrl: '/curriculos/carlos-edudardo.pdf',
  },
  {
    id: '3',
    nome: 'Daniel Viana',
    curso: 'Fisioterapia',
    data: '10/12/2026',
    pdfUrl: '/curriculos/daniel-viana.pdf',
  },
];

export const RepoPage = () => {
    const [showAddForm, setShowAddForm] = useState(false); 
    const [blacklistedIds, setBlacklistedIds] = useState<string[]>([]);
    const [curriculos] = useState<Curriculo[]>(CURRICULOS_INICIAIS);

    // fecha o modal com a tecla Esc
    useEffect(() => {
        if (!showAddForm) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setShowAddForm(false);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [showAddForm]);

    const toggleBlacklist = (id: string) => {
        setBlacklistedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleViewPdf = (pdfUrl: string) => {
        window.open(pdfUrl, '_blank', 'noopener,noreferrer');
    };

    return (
        <div className={Container}>
            <Navbar/>

            <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:py-10">
                {/* Cabeçalho + barra de busca unificados */}
                <section className={Header}>
                    {/* Topo institucional */}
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
                                    Pesquise, filtre e gerencie os talentos cadastrados.
                                </p>
                            </div>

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

                    {/* Barra de busca e filtros */}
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
                                placeholder="Buscar por nome, curso ou habilidade..."
                                className="w-full rounded-xl border border-fap-navy-900/15 bg-fap-text/15 py-2.5 pr-4 pl-11 text-sm text-fap-navy-950 placeholder:text-fap-navy-900/45 outline-none transition hover:border-fap-navy-900/30 focus:border-fap-blue-200 focus:bg-white focus:ring-4 focus:ring-fap-yellow/20"
                            />
                        </div>

                        <div className="flex items-center gap-2.5">
                            <button
                                type="button"
                                className="flex-1 cursor-pointer rounded-xl bg-fap-navy-900 px-5 py-2.5 text-sm font-semibold tracking-wide text-white shadow-sm transition hover:bg-fap-blue active:scale-[0.99] sm:flex-none"
                            >
                                Buscar
                            </button>

                            <button
                                type="button"
                                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-fap-navy-900/15 bg-white px-4 py-2.5 text-sm font-semibold text-fap-navy-900 transition hover:border-fap-navy-900/30 hover:bg-fap-text/20 sm:flex-none"
                            >
                                <svg
                                    aria-hidden="true"
                                    className="h-4 w-4 text-fap-blue"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                                </svg>
                                Filtrar
                            </button>
                        </div>
                    </div>
                </section>

                {/* Container da tabela */}
                <section className="overflow-hidden rounded-3xl border border-fap-navy-900/10 bg-white shadow-xl shadow-fap-navy-950/5">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm">
                            <thead className="border-b border-fap-navy-900/10 bg-fap-text/20 text-xs font-bold tracking-wider text-fap-navy-900/75 uppercase">
                                <tr>
                                    <th className="px-6 py-4">Candidato</th>
                                    <th className="px-6 py-4">Área / Curso</th>
                                    <th className="px-6 py-4">Data</th>
                                    <th className="px-6 py-4 text-right">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-fap-navy-900/10 text-fap-navy-950">
                                {curriculos.map((curriculo) => {
                                    const isBlacklisted = blacklistedIds.includes(curriculo.id);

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

                                            <td className="px-6 py-4 text-fap-navy-900/70">{curriculo.curso}</td>
                                            <td className="px-6 py-4 text-fap-navy-900/70">{curriculo.data}</td>

                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleViewPdf(curriculo.pdfUrl)}
                                                        title="Visualizar currículo em PDF"
                                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-fap-blue/20 bg-fap-text/20 px-3 py-1.5 text-xs font-semibold text-fap-navy-900 transition hover:border-fap-blue hover:bg-fap-blue hover:text-white"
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
                                                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                            <polyline points="14 2 14 8 20 8" />
                                                            <line x1="16" y1="13" x2="8" y2="13" />
                                                            <line x1="16" y1="17" x2="8" y2="17" />
                                                        </svg>
                                                        Ver PDF
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => toggleBlacklist(curriculo.id)}
                                                        aria-pressed={isBlacklisted}
                                                        title={
                                                            isBlacklisted
                                                                ? 'Remover candidato da Lista Negra'
                                                                : 'Adicionar candidato à Lista Negra'
                                                        }
                                                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${isBlacklisted
                                                                ? 'border-red-600 bg-red-600 text-white shadow-sm hover:bg-red-700'
                                                                : 'border-red-200 bg-white text-red-700 hover:border-red-600 hover:bg-red-50'
                                                            }`}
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
                                                        {isBlacklisted ? 'Na Blacklist' : 'Blacklist'}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>

            {/* Modal para adicionar currículo */}
            {showAddForm && (
                <div
                    onClick={() => setShowAddForm(false)}
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-fap-navy-950/65 p-4 backdrop-blur-sm"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-lg"
                    >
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
                        <AddCurriculum />
                    </div>
                </div>
            )}
        </div>
    );
}