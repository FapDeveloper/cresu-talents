import { z } from "zod";

export const TAMANHO_MAXIMO = 5 * 1024 * 1024; // 5 MB (mesmo limite da Edge Function)

export const sendCurriculumSchema = z
  .object({
    nome_candidato: z.string().trim().min(3, "Informe o nome do candidato (mínimo 3 letras)"),
    area: z.string().trim().min(1, "Informe a área"),
    cargo: z.string().trim().min(1, "Informe o cargo"),

    // O <input type="file"> entrega uma FileList; aqui validamos e transformamos em File
    arquivo: z
      .custom<FileList>((v) => v instanceof FileList, "Anexe o currículo em PDF")
      .refine((lista) => lista.length === 1, "Anexe o currículo em PDF")
      .refine((lista) => lista[0]?.type === "application/pdf", "O arquivo precisa ser PDF")
      .refine((lista) => (lista[0]?.size ?? 0) <= TAMANHO_MAXIMO, "O PDF deve ter no máximo 5 MB")
      .transform((lista) => lista[0]),

    blacklist: z.boolean(),
    blacklist_motivo: z.string().trim(),
  })
  // Motivo obrigatório quando marcar a blacklist
  .refine((d) => !d.blacklist || d.blacklist_motivo.length >= 5, {
    message: "Descreva o motivo da blacklist (mínimo 5 caracteres)",
    path: ["blacklist_motivo"],
  });