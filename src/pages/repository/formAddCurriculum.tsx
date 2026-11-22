export const AddCurriculum = () => {
    return (
        <div className="container mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-2xl">
            <form action="" className="flex flex-col gap-4">
                <input type="text" placeholder="Nome do candidato" className="w-full rounded-full border border-slate-300 bg-slate-50 px-5 py-3 text-fap-navy-900 placeholder:text-slate-400 outline-none transition focus:border-fap-yellow focus:ring-2 focus:ring-fap-yellow/30" />
                <input type="text" placeholder="Área" className="w-full rounded-full border border-slate-300 bg-slate-50 px-5 py-3 text-fap-navy-900 placeholder:text-slate-400 outline-none transition focus:border-fap-yellow focus:ring-2 focus:ring-fap-yellow/30" />
                <input type="text" placeholder="Cargo" className="w-full rounded-full border border-slate-300 bg-slate-50 px-5 py-3 text-fap-navy-900 placeholder:text-slate-400 outline-none transition focus:border-fap-yellow focus:ring-2 focus:ring-fap-yellow/30" />
                <input type="file" placeholder="Arquivo" className="block w-full cursor-pointer rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-4 text-sm text-slate-500 transition hover:border-fap-yellow file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-fap-navy-900 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-fap-blue" />
                <button type="submit" className="mt-2 w-full cursor-pointer rounded-full bg-fap-yellow py-3 font-semibold tracking-widest text-fap-navy-900 shadow-lg shadow-fap-yellow/25 transition hover:bg-fap-yellow-dark">Enviar</button>
            </form>
        </div>
    )
}
