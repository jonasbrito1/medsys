import { Request, Response } from 'express';
import { QueueService } from './queue.service';
import { AuthRequest } from '../../shared/middleware/auth';
import {
  createTicketSchema,
  updateTicketSchema,
  callNextSchema,
  queueFiltersSchema,
} from './queue.validation';
import { io } from '../../server';

const queueService = new QueueService();

export class QueueController {
  /**
   * Cria uma nova senha
   */
  async createTicket(req: AuthRequest, res: Response) {
    const data = createTicketSchema.parse(req.body);
    const ticket = await queueService.createTicket(data);

    // Emitir evento via WebSocket
    io.to('queue-room').emit('ticket-created', ticket);

    // Registrar auditoria
    if (req.prisma) {
      await req.prisma.auditLog.create({
        data: {
          userId: req.user!.id,
          action: 'CREATE_QUEUE_TICKET',
          entityType: 'QueueTicket',
          entityId: ticket.id,
          details: `Criou senha ${ticket.ticketNumber} para paciente ${ticket.patient?.fullName}`,
        },
      });
    }

    res.status(201).json({
      success: true,
      data: ticket,
    });
  }

  /**
   * Lista todas as senhas
   */
  async findAll(req: Request, res: Response) {
    const filters = queueFiltersSchema.parse({
      status: req.query.status,
      ticketType: req.query.ticketType,
      deskNumber: req.query.deskNumber ? Number(req.query.deskNumber) : undefined,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      page: req.query.page ? Number(req.query.page) : undefined,
      limit: req.query.limit ? Number(req.query.limit) : undefined,
    });

    const result = await queueService.findAll(filters);

    res.json({
      success: true,
      ...result,
    });
  }

  /**
   * Busca senha por ID
   */
  async findById(req: Request, res: Response) {
    const { id } = req.params;
    const ticket = await queueService.findById(id);

    res.json({
      success: true,
      data: ticket,
    });
  }

  /**
   * Obtém fila de espera
   */
  async getWaitingQueue(req: Request, res: Response) {
    const tickets = await queueService.getWaitingQueue();

    res.json({
      success: true,
      data: tickets,
    });
  }

  /**
   * Obtém senhas ativas (chamadas/em atendimento)
   */
  async getActiveTickets(req: Request, res: Response) {
    const tickets = await queueService.getActiveTickets();

    res.json({
      success: true,
      data: tickets,
    });
  }

  /**
   * Chama próxima senha
   */
  async callNext(req: AuthRequest, res: Response) {
    const data = callNextSchema.parse(req.body);
    const ticket = await queueService.callNext(data);

    // Emitir evento via WebSocket
    io.to('queue-room').emit('ticket-called', ticket);

    // Registrar auditoria
    if (req.prisma) {
      await req.prisma.auditLog.create({
        data: {
          userId: req.user!.id,
          action: 'CALL_QUEUE_TICKET',
          entityType: 'QueueTicket',
          entityId: ticket.id,
          details: `Chamou senha ${ticket.ticketNumber} para o guichê ${ticket.deskNumber}`,
        },
      });
    }

    res.json({
      success: true,
      data: ticket,
    });
  }

  /**
   * Inicia atendimento
   */
  async startService(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const ticket = await queueService.startService(id, req.user!.id);

    // Emitir evento via WebSocket
    io.to('queue-room').emit('ticket-service-started', ticket);

    // Registrar auditoria
    if (req.prisma) {
      await req.prisma.auditLog.create({
        data: {
          userId: req.user!.id,
          action: 'START_SERVICE_QUEUE_TICKET',
          entityType: 'QueueTicket',
          entityId: ticket.id,
          details: `Iniciou atendimento da senha ${ticket.ticketNumber}`,
        },
      });
    }

    res.json({
      success: true,
      data: ticket,
    });
  }

  /**
   * Completa atendimento
   */
  async completeService(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const ticket = await queueService.completeService(id);

    // Emitir evento via WebSocket
    io.to('queue-room').emit('ticket-completed', ticket);

    // Registrar auditoria
    if (req.prisma) {
      await req.prisma.auditLog.create({
        data: {
          userId: req.user!.id,
          action: 'COMPLETE_QUEUE_TICKET',
          entityType: 'QueueTicket',
          entityId: ticket.id,
          details: `Completou atendimento da senha ${ticket.ticketNumber}`,
        },
      });
    }

    res.json({
      success: true,
      data: ticket,
    });
  }

  /**
   * Cancela senha
   */
  async cancelTicket(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { observations } = req.body;
    const ticket = await queueService.cancelTicket(id, observations);

    // Emitir evento via WebSocket
    io.to('queue-room').emit('ticket-cancelled', ticket);

    // Registrar auditoria
    if (req.prisma) {
      await req.prisma.auditLog.create({
        data: {
          userId: req.user!.id,
          action: 'CANCEL_QUEUE_TICKET',
          entityType: 'QueueTicket',
          entityId: ticket.id,
          details: `Cancelou senha ${ticket.ticketNumber}`,
        },
      });
    }

    res.json({
      success: true,
      data: ticket,
    });
  }

  /**
   * Atualiza senha
   */
  async updateTicket(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const data = updateTicketSchema.parse(req.body);
    const ticket = await queueService.updateTicket(id, data);

    // Emitir evento via WebSocket
    io.to('queue-room').emit('ticket-updated', ticket);

    // Registrar auditoria
    if (req.prisma) {
      await req.prisma.auditLog.create({
        data: {
          userId: req.user!.id,
          action: 'UPDATE_QUEUE_TICKET',
          entityType: 'QueueTicket',
          entityId: ticket.id,
          details: `Atualizou senha ${ticket.ticketNumber}`,
        },
      });
    }

    res.json({
      success: true,
      data: ticket,
    });
  }

  /**
   * Obtém estatísticas
   */
  async getStatistics(req: Request, res: Response) {
    const { date } = req.query;
    const stats = await queueService.getStatistics(date as string);

    res.json({
      success: true,
      data: stats,
    });
  }

  /**
   * Remove senhas antigas
   */
  async cleanup(req: AuthRequest, res: Response) {
    const { days } = req.query;
    const result = await queueService.cleanup(days ? Number(days) : 30);

    // Registrar auditoria
    if (req.prisma) {
      await req.prisma.auditLog.create({
        data: {
          userId: req.user!.id,
          action: 'CLEANUP_QUEUE',
          entityType: 'QueueTicket',
          details: result.message,
        },
      });
    }

    res.json({
      success: true,
      data: result,
    });
  }
}
