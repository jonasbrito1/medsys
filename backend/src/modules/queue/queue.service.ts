import { prisma } from '../../shared/database/prisma';
import { AppError } from '../../shared/middleware/errorHandler';
import { QueueTicketType, QueueTicketStatus } from '@prisma/client';
import { startOfDay, endOfDay } from 'date-fns';

export interface CreateTicketDTO {
  patientId: string;
  ticketType: QueueTicketType;
  observations?: string;
}

export interface UpdateTicketDTO {
  status?: QueueTicketStatus;
  deskNumber?: number;
  observations?: string;
}

export interface CallNextDTO {
  deskNumber: number;
  attendedBy: string;
}

export interface QueueFilters {
  status?: QueueTicketStatus;
  ticketType?: QueueTicketType;
  deskNumber?: number;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export class QueueService {
  /**
   * Gera o número da senha com base no tipo e sequência do dia
   */
  private async generateTicketNumber(ticketType: QueueTicketType): Promise<string> {
    const today = startOfDay(new Date());

    // Contar senhas do mesmo tipo criadas hoje
    const count = await prisma.queueTicket.count({
      where: {
        ticketType,
        createdAt: {
          gte: today,
        },
      },
    });

    const sequence = (count + 1).toString().padStart(3, '0');
    return `${ticketType}${sequence}`;
  }

  /**
   * Calcula a prioridade da senha
   * U (Urgência) = 1000 + timestamp
   * P (Preferencial) = 500 + timestamp
   * N (Normal) = timestamp
   */
  private calculatePriority(ticketType: QueueTicketType): number {
    const timestamp = Date.now();

    switch (ticketType) {
      case QueueTicketType.U:
        return 1000000 + timestamp;
      case QueueTicketType.P:
        return 500000 + timestamp;
      case QueueTicketType.N:
      default:
        return timestamp;
    }
  }

  /**
   * Cria uma nova senha na fila
   */
  async createTicket(data: CreateTicketDTO) {
    const { patientId, ticketType, observations } = data;

    // Verificar se paciente existe
    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
    });

    if (!patient) {
      throw new AppError('Paciente não encontrado', 404);
    }

    // Verificar se paciente já tem senha em espera ou sendo chamado
    const existingTicket = await prisma.queueTicket.findFirst({
      where: {
        patientId,
        status: {
          in: [QueueTicketStatus.WAITING, QueueTicketStatus.CALLED, QueueTicketStatus.IN_SERVICE],
        },
      },
    });

    if (existingTicket) {
      throw new AppError(
        `Paciente já possui senha ${existingTicket.ticketNumber} na fila`,
        409
      );
    }

    // Gerar número da senha e calcular prioridade
    const ticketNumber = await this.generateTicketNumber(ticketType);
    const priority = this.calculatePriority(ticketType);

    const ticket = await prisma.queueTicket.create({
      data: {
        ticketNumber,
        ticketType,
        patientId,
        priority,
        observations,
        status: QueueTicketStatus.WAITING,
      },
      include: {
        patient: {
          select: {
            id: true,
            fullName: true,
            cpf: true,
          },
        },
      },
    });

    return ticket;
  }

  /**
   * Lista todas as senhas com filtros
   */
  async findAll(filters: QueueFilters = {}) {
    const {
      status,
      ticketType,
      deskNumber,
      startDate,
      endDate,
      page = 1,
      limit = 20,
    } = filters;

    const skip = (page - 1) * limit;
    const where: any = {};

    if (status) where.status = status;
    if (ticketType) where.ticketType = ticketType;
    if (deskNumber) where.deskNumber = deskNumber;

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = endOfDay(new Date(endDate));
    }

    const [tickets, total] = await Promise.all([
      prisma.queueTicket.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { status: 'asc' },
          { priority: 'desc' },
          { createdAt: 'asc' },
        ],
        include: {
          patient: {
            select: {
              id: true,
              fullName: true,
              cpf: true,
              phone: true,
            },
          },
          attendee: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.queueTicket.count({ where }),
    ]);

    return {
      data: tickets,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Busca senha por ID
   */
  async findById(id: string) {
    const ticket = await prisma.queueTicket.findUnique({
      where: { id },
      include: {
        patient: true,
        attendee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!ticket) {
      throw new AppError('Senha não encontrada', 404);
    }

    return ticket;
  }

  /**
   * Obtém senhas em espera ordenadas por prioridade
   */
  async getWaitingQueue() {
    const tickets = await prisma.queueTicket.findMany({
      where: {
        status: QueueTicketStatus.WAITING,
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'asc' },
      ],
      include: {
        patient: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
    });

    return tickets;
  }

  /**
   * Obtém senhas sendo chamadas ou em atendimento
   */
  async getActiveTickets() {
    const tickets = await prisma.queueTicket.findMany({
      where: {
        status: {
          in: [QueueTicketStatus.CALLED, QueueTicketStatus.IN_SERVICE],
        },
      },
      orderBy: {
        calledAt: 'desc',
      },
      include: {
        patient: {
          select: {
            id: true,
            fullName: true,
          },
        },
        attendee: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return tickets;
  }

  /**
   * Chama a próxima senha da fila
   */
  async callNext(data: CallNextDTO) {
    const { deskNumber, attendedBy } = data;

    // Verificar se atendente existe
    const attendee = await prisma.user.findUnique({
      where: { id: attendedBy },
    });

    if (!attendee) {
      throw new AppError('Atendente não encontrado', 404);
    }

    // Buscar próxima senha em espera (por prioridade)
    const nextTicket = await prisma.queueTicket.findFirst({
      where: {
        status: QueueTicketStatus.WAITING,
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'asc' },
      ],
      include: {
        patient: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
    });

    if (!nextTicket) {
      throw new AppError('Não há senhas em espera na fila', 404);
    }

    // Atualizar status da senha
    const calledTicket = await prisma.queueTicket.update({
      where: { id: nextTicket.id },
      data: {
        status: QueueTicketStatus.CALLED,
        deskNumber,
        attendedBy,
        calledAt: new Date(),
      },
      include: {
        patient: {
          select: {
            id: true,
            fullName: true,
          },
        },
        attendee: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return calledTicket;
  }

  /**
   * Inicia atendimento de uma senha
   */
  async startService(id: string, attendedBy: string) {
    const ticket = await this.findById(id);

    if (ticket.status !== QueueTicketStatus.CALLED) {
      throw new AppError('Senha não está no status CHAMADA', 400);
    }

    const updatedTicket = await prisma.queueTicket.update({
      where: { id },
      data: {
        status: QueueTicketStatus.IN_SERVICE,
        attendedBy,
      },
      include: {
        patient: true,
        attendee: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return updatedTicket;
  }

  /**
   * Completa o atendimento
   */
  async completeService(id: string) {
    const ticket = await this.findById(id);

    if (ticket.status !== QueueTicketStatus.IN_SERVICE) {
      throw new AppError('Senha não está em atendimento', 400);
    }

    const updatedTicket = await prisma.queueTicket.update({
      where: { id },
      data: {
        status: QueueTicketStatus.COMPLETED,
        completedAt: new Date(),
      },
      include: {
        patient: true,
        attendee: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return updatedTicket;
  }

  /**
   * Cancela uma senha
   */
  async cancelTicket(id: string, observations?: string) {
    const ticket = await this.findById(id);

    if (
      ticket.status === QueueTicketStatus.COMPLETED ||
      ticket.status === QueueTicketStatus.CANCELLED
    ) {
      throw new AppError('Senha já foi finalizada', 400);
    }

    const updatedTicket = await prisma.queueTicket.update({
      where: { id },
      data: {
        status: QueueTicketStatus.CANCELLED,
        observations: observations || ticket.observations,
        completedAt: new Date(),
      },
      include: {
        patient: true,
      },
    });

    return updatedTicket;
  }

  /**
   * Atualiza dados de uma senha
   */
  async updateTicket(id: string, data: UpdateTicketDTO) {
    await this.findById(id);

    const updatedTicket = await prisma.queueTicket.update({
      where: { id },
      data,
      include: {
        patient: true,
        attendee: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return updatedTicket;
  }

  /**
   * Obtém estatísticas da fila
   */
  async getStatistics(date?: string) {
    const targetDate = date ? new Date(date) : new Date();
    const startDate = startOfDay(targetDate);
    const endDate = endOfDay(targetDate);

    const [
      totalToday,
      waiting,
      called,
      inService,
      completed,
      cancelled,
      byType,
    ] = await Promise.all([
      prisma.queueTicket.count({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      }),
      prisma.queueTicket.count({
        where: { status: QueueTicketStatus.WAITING },
      }),
      prisma.queueTicket.count({
        where: { status: QueueTicketStatus.CALLED },
      }),
      prisma.queueTicket.count({
        where: { status: QueueTicketStatus.IN_SERVICE },
      }),
      prisma.queueTicket.count({
        where: {
          status: QueueTicketStatus.COMPLETED,
          completedAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      }),
      prisma.queueTicket.count({
        where: {
          status: QueueTicketStatus.CANCELLED,
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      }),
      prisma.queueTicket.groupBy({
        by: ['ticketType'],
        _count: true,
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      }),
    ]);

    return {
      totalToday,
      waiting,
      called,
      inService,
      completed,
      cancelled,
      byType: byType.map((item) => ({
        type: item.ticketType,
        count: item._count,
      })),
    };
  }

  /**
   * Remove senhas antigas (limpeza)
   */
  async cleanup(daysOld: number = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await prisma.queueTicket.deleteMany({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
        status: {
          in: [QueueTicketStatus.COMPLETED, QueueTicketStatus.CANCELLED],
        },
      },
    });

    return {
      deleted: result.count,
      message: `${result.count} senhas antigas removidas`,
    };
  }
}
