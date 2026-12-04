// Instância do axios para chamar as Edge Functions do Supabase (versão TypeScript).
// Ajuste o import do client e os nomes das variáveis de ambiente se forem outros.
import axios, { AxiosError } from "axios";
import { supabase } from "../../utils/supabase/supabase";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
// Chave pública do projeto (anon ou publishable): a mesma que você passa para o createClient
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

export const api = axios.create({
    baseURL: `${SUPABASE_URL}/functions/v1`,
    timeout: 60_000, // upload de PDF pode demorar um pouco
});

// Antes de cada chamada: coloca o token do usuário logado
api.interceptors.request.use(async (config) => {
    const {
        data: { session },
    } = await supabase.auth.getSession();

    if (session?.access_token) {
        config.headers.Authorization = `Bearer ${session.access_token}`;
    }
    config.headers.apikey = SUPABASE_KEY;
    return config;
});

export class ApiError extends Error {
    status?: number;

    constructor(message: string, status?: number) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

// Em erro: transforma { erro: "..." } da função numa mensagem legível
api.interceptors.response.use(
    (resposta) => resposta,
    async (error: AxiosError) => {
        let corpo: unknown = error.response?.data;

        // Downloads (responseType 'blob') também devolvem o erro como Blob
        if (corpo instanceof Blob) {
            try {
                corpo = JSON.parse(await corpo.text());
            } catch {
                corpo = null;
            }
        }

        const c = corpo as { erro?: string; message?: string } | null;
        const mensagem =
            c?.erro ??
            c?.message ??
            (error.code === "ECONNABORTED" ? "A requisição demorou demais. Tente de novo." : null) ??
            "Erro de comunicação com o servidor";

        return Promise.reject(new ApiError(mensagem, error.response?.status));
    },
);