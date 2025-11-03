import api from './api';

export interface QueueTicket {
  id: string;
  ticketNumber: string;
  ticketType: 'N' | 'P' | 'U';
  patientId: string;
  status: 'WAITING' | 'CALLED' | 'IN_SERVICE' | 'COMPLETED' | 'CANCELLED';
  priority: number;
  deskNumber?: number;
  attendedBy?: string;
  calledAt?: string;
  completedAt?: string;
  observations?: string;
  createdAt: string;
  patient?: {
    id: string;
    fullName: string;
    cpf: string;
  };
  attendee?: {
    id: string;
    name: string;
  };
}

export interface QueueStatistics {
  totalToday: number;
  waiting: number;
  called: number;
  inService: number;
  completed: number;
  cancelled: number;
  byType: Array<{ type: string; count: number }>;
  averageWaitTime?: number;
}

export interface QueueFilters {
  status?: string;
  ticketType?: string;
  date?: string;
  patientId?: number;
}

export interface TimeSlot {
  hour: number;
  count: number;
}

export const queueService = {
  async getAll(filters?: QueueFilters): Promise<{ data: QueueTicket[]; meta: any }> {
    const response = await api.get('/queue', { params: filters });
    return response.data;
  },

  async getWaitingQueue(): Promise<QueueTicket[]> {
    const response = await api.get('/queue/waiting', {
      _skipErrorToast: true,
    } as any);
    return response.data.data || response.data || [];
  },

  async getActiveTickets(): Promise<QueueTicket[]> {
    const response = await api.get('/queue/active', {
      _skipErrorToast: true,
    } as any);
    return response.data.data || response.data || [];
  },

  async getStatistics(): Promise<QueueStatistics> {
    const response = await api.get('/queue/statistics', {
      _skipErrorToast: true,
    } as any);
    return response.data.data || response.data;
  },

  async createTicket(data: {
    patientId: string;
    ticketType: 'N' | 'P' | 'U';
    observations?: string;
  }): Promise<QueueTicket> {
    const response = await api.post('/queue', data);
    return response.data.data || response.data;
  },

  async callNext(data: {
    deskNumber: number;
    attendedBy: string;
  }): Promise<QueueTicket> {
    const response = await api.post('/queue/call-next', data);
    return response.data.data || response.data;
  },

  async startService(id: string): Promise<QueueTicket> {
    const response = await api.patch(`/queue/${id}/start`);
    return response.data.data || response.data;
  },

  async completeService(id: string): Promise<QueueTicket> {
    const response = await api.patch(`/queue/${id}/complete`);
    return response.data.data || response.data;
  },

  async cancelTicket(id: string, observations?: string): Promise<QueueTicket> {
    const response = await api.patch(`/queue/${id}/cancel`, { observations });
    return response.data.data || response.data;
  },
};
