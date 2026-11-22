import { useEffect, useState } from 'react';
import { AddCurriculum } from './formAddCurriculum';

export const RepoPage = () => {
    const [showAddForm, setShowAddForm] = useState(false);

    // fecha o modal com a tecla Esc
    useEffect(() => {
        if (!showAddForm) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setShowAddForm(false);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [showAddForm]);

    return (
        <div className="mx-auto min-h-screen max-w-6xl space-y-6 px-6 py-10"/*Conteiner*/>
            <div className="header space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-2xl">
                <h1 className="text-4xl font-black tracking-tight text-fap-navy-900">Repositorio</h1>
                <div className="search flex flex-wrap items-center gap-3">
                    <input type="text" placeholder="Buscar..." className="min-w-64 flex-1 rounded-full border border-slate-300 bg-slate-50 px-5 py-3 text-fap-navy-900 placeholder:text-slate-400 outline-none transition focus:border-fap-yellow focus:ring-2 focus:ring-fap-yellow/30" />
                    <button className="cursor-pointer rounded-full border border-slate-300 bg-slate-100 px-6 py-3 font-semibold tracking-widest text-fap-navy-900 transition hover:bg-slate-200">Buscar</button>
                    <button className="cursor-pointer rounded-full border border-slate-300 bg-slate-100 px-6 py-3 font-semibold tracking-widest text-fap-navy-900 transition hover:bg-slate-200">Filtrar</button>
                    <button onClick={() => setShowAddForm(true)} className="cursor-pointer rounded-full bg-fap-yellow px-6 py-3 font-semibold tracking-widest text-fap-navy-900 shadow-lg shadow-fap-yellow/25 transition hover:bg-fap-yellow-dark">Adicionar</button> {/*deve abrir um modal para inserir um novo curriculo*/}
                </div>
            </div>
                <table className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white text-left text-sm text-slate-700 shadow-2xl">
                  aaaa
                </table>

            {showAddForm && (
                <div
                    onClick={() => setShowAddForm(false)} /* clicar fora fecha */
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                >
                    <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-lg">
                        <button
                            onClick={() => setShowAddForm(false)}
                            aria-label="Fechar"
                            className="absolute right-4 top-4 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-xl text-slate-500 transition hover:bg-slate-100 hover:text-fap-navy-900"
                        >
                            ×
                        </button>
                        <AddCurriculum />
                    </div>
                </div>
            )}
        </div>
    )
}