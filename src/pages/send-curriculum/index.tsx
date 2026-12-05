import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { sendCurriculumSchema } from "./sendCurriculumSchema";
import { supabase } from "../../utils/supabase/supabase";

type SendCurriculumInput = z.input<typeof sendCurriculumSchema>;
type SendCurriculumOutput = z.output<typeof sendCurriculumSchema>;

type Mensagem = { tipo: "sucesso" | "erro" | "aviso"; texto: string } | null;

export const SendCurriculum = ({ onEnviado }: { onEnviado?: () => void }) => {
    const [progresso, setProgresso] = useState(0);
    const [mensagem, setMensagem] = useState<Mensagem>(null);

                               const {
        register,
        handleSubmit,
        watch,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<SendCurriculumInput, unknown, SendCurriculumOutput>({
        resolver: zodResolver(sendCurriculumSchema),
        defaultValues: {
            nome_candidato: "",
            area: "",
            cargo: "",
            blacklist: false,
            blacklist_motivo: "",
        },
    });

    const marcouBlacklist = watch("blacklist");

    const onSubmit = async (data: SendCurriculumOutput) => {
        setMensagem(null);
        setProgresso(0);

        // Os nomes dos campos precisam ser exatamente os que a Edge Function lê
        const formData = new FormData();
        formData.append("nome_candidato", data.nome_candidato);
        formData.append("area", data.area);
        formData.append("cargo", data.cargo);
        formData.append("curriculo", data.arquivo); // ← o PDF vai no campo "curriculo"
        formData.append("blacklist", data.blacklist ? "true" : "false");
        if (data.blacklist) formData.append("blacklist_motivo", data.blacklist_motivo);

        const { data:res, error } = await supabase.functions.invoke("smart-responder", { body: formData });
        if (error) {
            const corpo = await error.context?.json?.().catch(() => null);
            throw new Error(corpo?.erro ?? "Erro ao enviar");
        }
        console.log(res)
    };

    return (
        <div className="bg-blue-800 p-8 rounded shadow-md max-w-md mx-auto">
            <h1>Enviar currículo</h1>
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div>
                    <label htmlFor="nome_candidato">Nome do candidato</label>
                    <input id="nome_candidato" type="text" {...register("nome_candidato")} />
                    {errors.nome_candidato && <p>{errors.nome_candidato.message}</p>}
                </div>
                <div>
                    <label htmlFor="area">Área</label>
                    <input id="area" type="text" {...register("area")} />
                    {errors.area && <p>{errors.area.message}</p>}
                </div>
                <div>
                    <label htmlFor="cargo">Cargo</label>
                    <input id="cargo" type="text" {...register("cargo")} />
                    {errors.cargo && <p>{errors.cargo.message}</p>}
                </div>
                <div>
                    <label htmlFor="arquivo">Currículo (PDF, até 5 MB)</label>
                    <input id="arquivo" type="file" accept="application/pdf" {...register("arquivo")} />
                    {errors.arquivo && <p>{errors.arquivo.message}</p>}
                </div>
                <div>
                    <label>
                        <input type="checkbox" {...register("blacklist")} /> Incluir na blacklist
                    </label>
                </div>
                {marcouBlacklist && (
                    <div>
                        <label htmlFor="blacklist_motivo">Motivo da blacklist</label>
                        <textarea id="blacklist_motivo" rows={3} {...register("blacklist_motivo")} />
                        {errors.blacklist_motivo && <p>{errors.blacklist_motivo.message}</p>}
                    </div>
                )}

                {isSubmitting && progresso > 0 && (
                    <div>
                        <progress value={progresso} max={100} /> {progresso}%
                    </div>
                )}

                {mensagem && <p className={mensagem.tipo}>{mensagem.texto}</p>}

                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Enviando..." : "Enviar"}
                </button>
            </form>
        </div>
    );
};