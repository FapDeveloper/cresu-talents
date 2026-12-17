import { z } from 'zod';

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB (mesmo limite da Edge Function)

export const UNIDADES = ['FAP', 'CONSEF', 'FAPLAB', 'CRESU ADM'] as const;
export type Unidade = (typeof UNIDADES)[number];

export const soDigitos = (texto: string) => texto.replace(/\D/g, '');

export function cpfValido(cpfBruto: string): boolean {
  const cpf = soDigitos(cpfBruto);
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;

  const digito = (base: string) => {
    let soma = 0;
    for (let i = 0; i < base.length; i++) {
      soma += Number(base[i]) * (base.length + 1 - i);
    }
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  const d1 = digito(cpf.slice(0, 9));
  const d2 = digito(cpf.slice(0, 9) + d1);
  return cpf.endsWith(`${d1}${d2}`);
}

const baseCurriculumSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(3, 'Digite o nome completo (mínimo 3 caracteres).')
    .max(120, 'O nome pode ter no máximo 120 caracteres.'),

  cpf: z
    .string()
    .optional()
    .refine(
      (val) => {
        const digits = soDigitos(val ?? '');
        if (digits.length === 0) return true; // vazio: permitido
        return cpfValido(digits);
      },
      { message: 'Informe um CPF válido.' }
    ),

  email: z
    .string()
    .trim()
    .max(254, 'E-mail muito longo.')
    .email('Informe um e-mail válido.'),

  telefone: z
    .string()
    .refine(
      (val) => {
        const digits = soDigitos(val);
        return digits.length >= 10 && digits.length <= 11;
      },
      'Informe um telefone válido com DDD.'
    ),

  unidades: z
    .array(z.enum(UNIDADES))
    .min(1, 'Selecione pelo menos uma unidade.'),

  area: z.string().min(1, 'Selecione uma área de atuação.'),

  cargo: z.string().min(1, 'Selecione o cargo pretendido.'),

  endereco: z
    .string()
    .trim()
    .optional(),
});

// Schema original de criação (PDF obrigatório)
export const curriculumSchema = baseCurriculumSchema.extend({
  arquivo: z
    .custom<FileList>(
      (val) => typeof FileList !== 'undefined' && val instanceof FileList && val.length > 0,
      'Anexe o currículo em PDF.'
    )
    .refine(
      (files) => files[0]?.size <= MAX_FILE_SIZE,
      'O arquivo ultrapassa o limite de 5 MB.'
    )
    .refine(
      (files) =>
        files[0]?.type === 'application/pdf' ||
        files[0]?.name.toLowerCase().endsWith('.pdf'),
      'Apenas arquivos no formato .PDF são permitidos.'
    ),

  blacklist: z.boolean().optional(),

  blacklist_motivo: z
    .string()
    .trim()
    .max(500, 'O motivo pode ter no máximo 500 caracteres.')
    .optional(),
});

// Schema de edição (mesmas regras, mas PDF opcional)
export const editCurriculumSchema = baseCurriculumSchema.extend({
  arquivo: z
    .custom<FileList | undefined>(
      (val) =>
        val === undefined ||
        val === null ||
        (typeof FileList !== 'undefined' && val instanceof FileList),
      'Arquivo inválido.'
    )
    .refine(
      (files) => !files || files.length === 0 || files[0]?.size <= MAX_FILE_SIZE,
      'O arquivo ultrapassa o limite de 5 MB.'
    )
    .refine(
      (files) =>
        !files ||
        files.length === 0 ||
        files[0]?.type === 'application/pdf' ||
        files[0]?.name.toLowerCase().endsWith('.pdf'),
      'Apenas arquivos no formato .PDF são permitidos.'
    )
    .optional(),
});

export type CurriculumFormData = z.infer<typeof curriculumSchema>;
export type EditCurriculumFormData = z.infer<typeof editCurriculumSchema>;