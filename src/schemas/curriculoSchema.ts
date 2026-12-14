import { z } from 'zod';

const MAX_PDF_MB = 5;
const MAX_PDF_BYTES = MAX_PDF_MB * 1024 * 1024;

export function validarCpf(cpf: string): boolean {
  const digitos = cpf.replace(/\D/g, '');
  if (digitos.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digitos)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += Number(digitos[i]) * (10 - i);
  }
  let resto = (soma * 10) % 11;
  if (resto === 10) resto = 0;
  if (resto !== Number(digitos[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += Number(digitos[i]) * (11 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10) resto = 0;
  return resto === Number(digitos[10]);
}

export const curriculoBaseSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(3, 'Informe o nome completo (mínimo 3 caracteres).'),

  cpf: z
    .string()
    .transform((val) => val.replace(/\D/g, ''))
    .refine((val) => val.length === 11, 'O CPF deve conter 11 dígitos.')
    .refine(validarCpf, 'CPF inválido.'),

  email: z
    .string()
    .trim()
    .min(1, 'Informe o e-mail.')
    .email('Informe um e-mail válido.'),

  contato: z
    .string()
    .transform((val) => val.replace(/\D/g, ''))
    .refine(
      (val) => val.length === 10 || val.length === 11,
      'Informe um telefone válido com DDD (10 ou 11 dígitos).'
    ),

  endereco: z
    .string()
    .trim()
    .min(5, 'Informe o endereço completo.'),

  area: z
    .string()
    .trim()
    .min(1, 'Selecione uma área.'),

  cargo: z
    .string()
    .trim()
    .min(1, 'Selecione um cargo.'),
});

const pdfFileSchema = z
  .instanceof(File, { message: 'Selecione um arquivo PDF.' })
  .refine(
    (file) => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'),
    'O arquivo deve estar no formato PDF.'
  )
  .refine(
    (file) => file.size <= MAX_PDF_BYTES,
    `O PDF deve ter no máximo ${MAX_PDF_MB} MB.`
  );

// Usado no AddCurriculum (arquivo obrigatório)
export const criarCurriculoSchema = curriculoBaseSchema.extend({
  arquivo: pdfFileSchema,
});

// Usado no CandidateDetailsModal (arquivo opcional — mantém o atual se vazio)
export const editarCurriculoSchema = curriculoBaseSchema.extend({
  arquivo: pdfFileSchema.nullable().optional(),
});

export type CriarCurriculoFormData = z.infer<typeof criarCurriculoSchema>;
export type EditarCurriculoFormData = z.infer<typeof editarCurriculoSchema>;