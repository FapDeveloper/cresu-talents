import { z } from 'zod';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const curriculumSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(3, 'Digite o nome completo (mínimo 3 caracteres).'),

  email: z
    .string()
    .trim()
    .email('Informe um e-mail válido.'),

  telefone: z
    .string()
    .regex(/^\(\d{2}\)\s\d{4,5}-\d{4}$/, 'Informe um telefone válido com DDD.'),

  area: z
    .string()
    .min(1, 'Selecione uma área de atuação.'),

  cargo: z
    .string()
    .min(1, 'Selecione o cargo pretendido.'),

  endereco: z
    .string()
    .trim()
    .min(5, 'Informe o endereço completo.'),

  arquivo: z
    .custom<FileList>(
      (val) => typeof FileList !== 'undefined' && val instanceof FileList && val.length > 0,
      'Anexe o currículo em PDF.'
    )
    .refine(
      (files) => files[0]?.size <= MAX_FILE_SIZE,
      'O arquivo ultrapassa o limite de 10MB.'
    )
    .refine(
      (files) => files[0]?.type === 'application/pdf',
      'Apenas arquivos no formato .PDF são permitidos.'
    ),
});

export type CurriculumFormData = z.infer<typeof curriculumSchema>;