import { z } from 'zod';
import { cpfValido, soDigitos } from '../repository/curriculumSchema';

export const USER_ROLES = ['ADMIN', 'RH', 'DEFAULT'] as const;
export type UserRole = (typeof USER_ROLES)[number];

const baseUserSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(3, 'Digite o nome completo (mínimo 3 caracteres).')
    .max(120, 'O nome pode ter no máximo 120 caracteres.'),

  email: z
    .string()
    .trim()
    .max(254, 'E-mail muito longo.')
    .email('Informe um e-mail válido.'),

  role: z.enum(USER_ROLES, {
    message: 'Selecione o perfil de acesso.',
  }),

  cpf: z
    .string()
    .trim()
    .refine((val) => {
      const digits = soDigitos(val);
      return digits.length === 0 || cpfValido(digits);
    }, 'Informe um CPF válido ou deixe em branco.'),

  telefone: z
    .string()
    .trim()
    .refine((val) => {
      const digits = soDigitos(val);
      return digits.length === 0 || (digits.length >= 10 && digits.length <= 11);
    }, 'Informe um telefone válido com DDD ou deixe em branco.'),

  endereco: z
    .string()
    .trim()
    .max(200, 'O endereço pode ter no máximo 200 caracteres.')
    .optional(),
});

export const createUserSchema = baseUserSchema.extend({
  password: z
    .string()
    .min(6, 'A senha inicial deve ter no mínimo 6 caracteres.')
    .max(72, 'A senha pode ter no máximo 72 caracteres.'),
});

export const editUserSchema = baseUserSchema;

export type CreateUserFormData = z.infer<typeof createUserSchema>;
export type EditUserFormData = z.infer<typeof editUserSchema>;