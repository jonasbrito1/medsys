import { z } from 'zod';
import { QueueTicketType } from '@prisma/client';

export const createTicketSchema = z.object({
  patientId: z.string().uuid('ID do paciente inválido'),
  ticketType: z.nativeEnum(QueueTicketType, {
    errorMap: () => ({ message: 'Tipo de senha inválido. Use: N, P ou U' }),
  }),
  observations: z.string().optional(),
});

export const updateTicketSchema = z.object({
  status: z.enum(['WAITING', 'CALLED', 'IN_SERVICE', 'COMPLETED', 'CANCELLED']).optional(),
  deskNumber: z.number().int().min(1).max(99).optional(),
  observations: z.string().optional(),
});

export const callNextSchema = z.object({
  deskNumber: z.number().int().min(1).max(99, 'Número do guichê inválido'),
  attendedBy: z.string().uuid('ID do atendente inválido'),
});

export const queueFiltersSchema = z.object({
  status: z.enum(['WAITING', 'CALLED', 'IN_SERVICE', 'COMPLETED', 'CANCELLED']).optional(),
  ticketType: z.nativeEnum(QueueTicketType).optional(),
  deskNumber: z.number().int().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  page: z.number().int().min(1).optional().default(1),
  limit: z.number().int().min(1).max(100).optional().default(20),
});
