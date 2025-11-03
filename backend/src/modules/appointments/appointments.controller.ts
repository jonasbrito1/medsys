import { Request, Response } from 'express';
import { AppointmentsService } from './appointments.service';
import {
  createAppointmentSchema,
  updateAppointmentSchema,
  appointmentFiltersSchema,
  availableSlotsSchema,
  doctorScheduleSchema,
  cancelAppointmentSchema,
} from './appointments.validation';
import { AuthRequest } from '../../shared/middleware/auth';

const appointmentsService = new AppointmentsService();

export class AppointmentsController {
  async create(req: AuthRequest, res: Response) {
    const validatedData = createAppointmentSchema.parse(req.body);

    const appointment = await appointmentsService.create({
      ...validatedData,
      appointmentDate: new Date(validatedData.appointmentDate),
    });

    // Audit log
    await req.prisma?.auditLog.create({
      data: {
        userId: req.user!.id,
        action: 'CREATE_APPOINTMENT',
        entityType: 'Appointment',
        entityId: appointment.id,
        details: `Agendamento criado para ${appointment.patient.fullName} com ${appointment.doctor.name}`,
      },
    });

    res.status(201).json({
      message: 'Agendamento criado com sucesso',
      data: appointment,
    });
  }

  async findAll(req: Request, res: Response) {
    const filters = appointmentFiltersSchema.parse(req.query);
    const result = await appointmentsService.findAll(filters);

    res.json(result);
  }

  async findById(req: Request, res: Response) {
    const { id } = req.params;
    const appointment = await appointmentsService.findById(id);

    res.json({ data: appointment });
  }

  async update(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const validatedData = updateAppointmentSchema.parse(req.body);

    const data: any = validatedData;
    if (validatedData.appointmentDate) {
      data.appointmentDate = new Date(validatedData.appointmentDate);
    }

    const appointment = await appointmentsService.update(id, data);

    // Audit log
    await req.prisma?.auditLog.create({
      data: {
        userId: req.user!.id,
        action: 'UPDATE_APPOINTMENT',
        entityType: 'Appointment',
        entityId: appointment.id,
        details: `Agendamento atualizado`,
      },
    });

    res.json({
      message: 'Agendamento atualizado com sucesso',
      data: appointment,
    });
  }

  async delete(req: AuthRequest, res: Response) {
    const { id } = req.params;
    await appointmentsService.delete(id);

    // Audit log
    await req.prisma?.auditLog.create({
      data: {
        userId: req.user!.id,
        action: 'DELETE_APPOINTMENT',
        entityType: 'Appointment',
        entityId: id,
        details: 'Agendamento deletado',
      },
    });

    res.json({ message: 'Agendamento deletado com sucesso' });
  }

  async cancel(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { reason } = cancelAppointmentSchema.parse(req.body);

    const appointment = await appointmentsService.cancel(id, reason);

    // Audit log
    await req.prisma?.auditLog.create({
      data: {
        userId: req.user!.id,
        action: 'CANCEL_APPOINTMENT',
        entityType: 'Appointment',
        entityId: id,
        details: reason ? `Cancelado: ${reason}` : 'Agendamento cancelado',
      },
    });

    res.json({
      message: 'Agendamento cancelado com sucesso',
      data: appointment,
    });
  }

  async confirm(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const appointment = await appointmentsService.confirm(id);

    // Audit log
    await req.prisma?.auditLog.create({
      data: {
        userId: req.user!.id,
        action: 'CONFIRM_APPOINTMENT',
        entityType: 'Appointment',
        entityId: id,
        details: 'Agendamento confirmado',
      },
    });

    res.json({
      message: 'Agendamento confirmado com sucesso',
      data: appointment,
    });
  }

  async getAvailableSlots(req: Request, res: Response) {
    const { doctorId, date } = req.query;
    const validatedData = availableSlotsSchema.parse({ doctorId, date });

    const slots = await appointmentsService.getAvailableSlots(
      validatedData.doctorId,
      validatedData.date
    );

    res.json({ data: slots });
  }

  async getDoctorSchedule(req: Request, res: Response) {
    const { doctorId, startDate, endDate } = req.query;
    const validatedData = doctorScheduleSchema.parse({ doctorId, startDate, endDate });

    const schedule = await appointmentsService.getDoctorSchedule(
      validatedData.doctorId,
      validatedData.startDate,
      validatedData.endDate
    );

    res.json({ data: schedule });
  }

  async getStatistics(req: Request, res: Response) {
    const { doctorId } = req.query;
    const stats = await appointmentsService.getStatistics(doctorId as string | undefined);

    res.json({ data: stats });
  }

  async getUpcoming(req: Request, res: Response) {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
    const appointments = await appointmentsService.getUpcoming(limit);

    res.json({ data: appointments });
  }
}
