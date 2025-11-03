import { z } from 'zod';
import { AppointmentStatus } from '@prisma/client';

export const createAppointmentSchema = z.object({
  patientId: z.string().uuid('ID do paciente inválido'),
  doctorId: z.string().uuid('ID do médico inválido'),
  appointmentDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Data e hora inválidas',
  }),
  specialty: z.string().optional(),
  durationMinutes: z.number().int().min(15).max(180).optional(),
  notes: z.string().optional(),
});

export const updateAppointmentSchema = z.object({
  patientId: z.string().uuid().optional(),
  doctorId: z.string().uuid().optional(),
  appointmentDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Data e hora inválidas',
  }).optional(),
  specialty: z.string().optional(),
  durationMinutes: z.number().int().min(15).max(180).optional(),
  notes: z.string().optional(),
  status: z.nativeEnum(AppointmentStatus).optional(),
});

export const appointmentFiltersSchema = z.object({
  doctorId: z.string().uuid().optional(),
  patientId: z.string().uuid().optional(),
  specialty: z.string().optional(),
  status: z.nativeEnum(AppointmentStatus).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  page: z.string().transform(Number).optional(),
  limit: z.string().transform(Number).optional(),
});

export const availableSlotsSchema = z.object({
  doctorId: z.string().uuid('ID do médico inválido'),
  date: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Data inválida',
  }),
});

export const doctorScheduleSchema = z.object({
  doctorId: z.string().uuid('ID do médico inválido'),
  startDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Data inicial inválida',
  }),
  endDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Data final inválida',
  }),
});

export const cancelAppointmentSchema = z.object({
  reason: z.string().optional(),
});
