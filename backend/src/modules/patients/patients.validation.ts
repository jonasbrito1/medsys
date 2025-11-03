import { z } from 'zod';
import { Gender } from '@prisma/client';

export const createPatientSchema = z.object({
  fullName: z.string().min(3, 'Nome completo deve ter no mínimo 3 caracteres'),
  cpf: z
    .string()
    .length(11, 'CPF deve ter 11 dígitos')
    .regex(/^\d+$/, 'CPF deve conter apenas números')
    .optional(),
  rg: z.string().optional(),
  birthDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Data de nascimento inválida',
  }),
  gender: z.nativeEnum(Gender).optional(),
  phone: z.string().optional(),
  email: z.string().email('Email inválido').optional(),
  addressStreet: z.string().optional(),
  addressNumber: z.string().optional(),
  addressComplement: z.string().optional(),
  addressNeighborhood: z.string().optional(),
  addressCity: z.string().optional(),
  addressState: z.string().length(2, 'Estado deve ter 2 letras').optional(),
  addressZip: z
    .string()
    .regex(/^\d{8}$/, 'CEP deve ter 8 dígitos')
    .optional(),
  insurancePlan: z.string().optional(),
  insuranceNumber: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  allergies: z.string().optional(),
  chronicDiseases: z.string().optional(),
  observations: z.string().optional(),
});

export const updatePatientSchema = createPatientSchema.partial();

export const patientFiltersSchema = z.object({
  search: z.string().optional(),
  insurancePlan: z.string().optional(),
  city: z.string().optional(),
  page: z.string().transform(Number).optional(),
  limit: z.string().transform(Number).optional(),
});
