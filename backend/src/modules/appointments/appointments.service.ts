import { prisma } from '../../shared/database/prisma';
import { AppError } from '../../shared/middleware/errorHandler';
import { AppointmentStatus } from '@prisma/client';
import { addDays, startOfDay, endOfDay, format, addMinutes } from 'date-fns';

export interface CreateAppointmentDTO {
  patientId: string;
  doctorId: string;
  appointmentDate: Date;
  specialty?: string;
  durationMinutes?: number;
  notes?: string;
}

export interface UpdateAppointmentDTO extends Partial<CreateAppointmentDTO> {
  status?: AppointmentStatus;
  reminderSent?: boolean;
}

export interface AppointmentFilters {
  doctorId?: string;
  patientId?: string;
  specialty?: string;
  status?: AppointmentStatus;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface TimeSlot {
  start: string;
  end: string;
  available: boolean;
  appointmentId?: string;
}

export class AppointmentsService {
  async create(data: CreateAppointmentDTO) {
    const { patientId, doctorId, appointmentDate, specialty, durationMinutes = 30, notes } = data;

    // Verificar se paciente existe
    const patient = await prisma.patient.findUnique({ where: { id: patientId } });
    if (!patient) {
      throw new AppError('Paciente não encontrado', 404);
    }

    // Verificar se médico existe
    const doctor = await prisma.user.findUnique({ where: { id: doctorId } });
    if (!doctor || doctor.role !== 'DOCTOR') {
      throw new AppError('Médico não encontrado', 404);
    }

    // Verificar disponibilidade do horário
    const isAvailable = await this.checkAvailability(doctorId, appointmentDate, durationMinutes);
    if (!isAvailable) {
      throw new AppError('Horário não disponível para este médico', 409);
    }

    const appointment = await prisma.appointment.create({
      data: {
        patientId,
        doctorId,
        appointmentDate,
        specialty,
        durationMinutes,
        notes,
        status: AppointmentStatus.SCHEDULED,
      },
      include: {
        patient: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            email: true,
          },
        },
        doctor: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return appointment;
  }

  async findAll(filters: AppointmentFilters = {}) {
    const {
      doctorId,
      patientId,
      specialty,
      status,
      startDate,
      endDate,
      page = 1,
      limit = 20,
    } = filters;

    const skip = (page - 1) * limit;

    const where: any = {};

    if (doctorId) where.doctorId = doctorId;
    if (patientId) where.patientId = patientId;
    if (specialty) where.specialty = { contains: specialty, mode: 'insensitive' };
    if (status) where.status = status;

    if (startDate || endDate) {
      where.appointmentDate = {};
      if (startDate) where.appointmentDate.gte = new Date(startDate);
      if (endDate) where.appointmentDate.lte = endOfDay(new Date(endDate));
    }

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { appointmentDate: 'asc' },
        include: {
          patient: {
            select: {
              id: true,
              fullName: true,
              phone: true,
              email: true,
              cpf: true,
            },
          },
          doctor: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.appointment.count({ where }),
    ]);

    return {
      data: appointments,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        medicalRecords: {
          include: {
            prescriptions: {
              include: {
                prescriptionItems: true,
              },
            },
          },
        },
      },
    });

    if (!appointment) {
      throw new AppError('Agendamento não encontrado', 404);
    }

    return appointment;
  }

  async update(id: string, data: UpdateAppointmentDTO) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new AppError('Agendamento não encontrado', 404);
    }

    // Se estiver alterando data/hora, verificar disponibilidade
    if (data.appointmentDate && data.appointmentDate.getTime() !== appointment.appointmentDate.getTime()) {
      const isAvailable = await this.checkAvailability(
        data.doctorId || appointment.doctorId,
        data.appointmentDate,
        data.durationMinutes || appointment.durationMinutes,
        id
      );

      if (!isAvailable) {
        throw new AppError('Novo horário não disponível', 409);
      }
    }

    const updatedAppointment = await prisma.appointment.update({
      where: { id },
      data,
      include: {
        patient: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            email: true,
          },
        },
        doctor: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return updatedAppointment;
  }

  async delete(id: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new AppError('Agendamento não encontrado', 404);
    }

    await prisma.appointment.delete({
      where: { id },
    });

    return { message: 'Agendamento deletado com sucesso' };
  }

  async cancel(id: string, reason?: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new AppError('Agendamento não encontrado', 404);
    }

    const updatedAppointment = await prisma.appointment.update({
      where: { id },
      data: {
        status: AppointmentStatus.CANCELLED,
        notes: reason ? `${appointment.notes || ''}\nMotivo do cancelamento: ${reason}` : appointment.notes,
      },
    });

    return updatedAppointment;
  }

  async confirm(id: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new AppError('Agendamento não encontrado', 404);
    }

    const updatedAppointment = await prisma.appointment.update({
      where: { id },
      data: {
        status: AppointmentStatus.CONFIRMED,
      },
    });

    return updatedAppointment;
  }

  async checkAvailability(
    doctorId: string,
    appointmentDate: Date,
    durationMinutes: number = 30,
    excludeAppointmentId?: string
  ): Promise<boolean> {
    const startTime = new Date(appointmentDate);
    const endTime = addMinutes(startTime, durationMinutes);

    const where: any = {
      doctorId,
      status: {
        notIn: [AppointmentStatus.CANCELLED, AppointmentStatus.COMPLETED],
      },
      OR: [
        {
          AND: [
            { appointmentDate: { lte: startTime } },
            { appointmentDate: { gte: startTime } },
          ],
        },
        {
          AND: [
            { appointmentDate: { lt: endTime } },
            { appointmentDate: { gt: startTime } },
          ],
        },
      ],
    };

    if (excludeAppointmentId) {
      where.id = { not: excludeAppointmentId };
    }

    const conflictingAppointment = await prisma.appointment.findFirst({
      where,
    });

    return !conflictingAppointment;
  }

  async getAvailableSlots(doctorId: string, date: string): Promise<TimeSlot[]> {
    const targetDate = new Date(date);
    const dayStart = startOfDay(targetDate);
    const dayEnd = endOfDay(targetDate);

    // Buscar todos os agendamentos do médico neste dia
    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId,
        appointmentDate: {
          gte: dayStart,
          lte: dayEnd,
        },
        status: {
          notIn: [AppointmentStatus.CANCELLED],
        },
      },
      orderBy: {
        appointmentDate: 'asc',
      },
    });

    // Gerar slots de 30 em 30 minutos (8h às 18h)
    const slots: TimeSlot[] = [];
    const workStart = new Date(targetDate);
    workStart.setHours(8, 0, 0, 0);
    const workEnd = new Date(targetDate);
    workEnd.setHours(18, 0, 0, 0);

    let currentTime = workStart;

    while (currentTime < workEnd) {
      const slotEnd = addMinutes(currentTime, 30);

      // Verificar se este slot conflita com algum agendamento
      const hasConflict = appointments.some((apt) => {
        const aptStart = new Date(apt.appointmentDate);
        const aptEnd = addMinutes(aptStart, apt.durationMinutes);

        return (
          (currentTime >= aptStart && currentTime < aptEnd) ||
          (slotEnd > aptStart && slotEnd <= aptEnd) ||
          (currentTime <= aptStart && slotEnd >= aptEnd)
        );
      });

      const conflictingAppointment = appointments.find((apt) => {
        const aptStart = new Date(apt.appointmentDate);
        const aptEnd = addMinutes(aptStart, apt.durationMinutes);

        return currentTime >= aptStart && currentTime < aptEnd;
      });

      slots.push({
        start: format(currentTime, "yyyy-MM-dd'T'HH:mm:ss"),
        end: format(slotEnd, "yyyy-MM-dd'T'HH:mm:ss"),
        available: !hasConflict,
        appointmentId: conflictingAppointment?.id,
      });

      currentTime = addMinutes(currentTime, 30);
    }

    return slots;
  }

  async getDoctorSchedule(doctorId: string, startDate: string, endDate: string) {
    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId,
        appointmentDate: {
          gte: new Date(startDate),
          lte: endOfDay(new Date(endDate)),
        },
      },
      include: {
        patient: {
          select: {
            id: true,
            fullName: true,
            phone: true,
          },
        },
      },
      orderBy: {
        appointmentDate: 'asc',
      },
    });

    return appointments;
  }

  async getStatistics(doctorId?: string) {
    const where: any = doctorId ? { doctorId } : {};

    const [
      total,
      scheduled,
      confirmed,
      completed,
      cancelled,
      today,
      thisWeek,
      thisMonth,
    ] = await Promise.all([
      prisma.appointment.count({ where }),
      prisma.appointment.count({ where: { ...where, status: AppointmentStatus.SCHEDULED } }),
      prisma.appointment.count({ where: { ...where, status: AppointmentStatus.CONFIRMED } }),
      prisma.appointment.count({ where: { ...where, status: AppointmentStatus.COMPLETED } }),
      prisma.appointment.count({ where: { ...where, status: AppointmentStatus.CANCELLED } }),
      prisma.appointment.count({
        where: {
          ...where,
          appointmentDate: {
            gte: startOfDay(new Date()),
            lte: endOfDay(new Date()),
          },
        },
      }),
      prisma.appointment.count({
        where: {
          ...where,
          appointmentDate: {
            gte: startOfDay(new Date()),
            lte: addDays(startOfDay(new Date()), 7),
          },
        },
      }),
      prisma.appointment.count({
        where: {
          ...where,
          appointmentDate: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),
    ]);

    return {
      total,
      byStatus: {
        scheduled,
        confirmed,
        completed,
        cancelled,
      },
      byPeriod: {
        today,
        thisWeek,
        thisMonth,
      },
    };
  }

  async getUpcoming(limit: number = 10) {
    const appointments = await prisma.appointment.findMany({
      where: {
        appointmentDate: {
          gte: new Date(),
        },
        status: {
          in: [AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED],
        },
      },
      take: limit,
      orderBy: {
        appointmentDate: 'asc',
      },
      include: {
        patient: {
          select: {
            id: true,
            fullName: true,
            phone: true,
          },
        },
        doctor: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return appointments;
  }
}
