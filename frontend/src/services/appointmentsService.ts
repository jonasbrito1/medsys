import api from './api';

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  appointmentDate: string;
  status: 'SCHEDULED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  specialty?: string;
  durationMinutes: number;
  notes?: string;
  cancelReason?: string;
  createdAt: string;
  updatedAt: string;
  patient?: {
    id: string;
    fullName: string;
    cpf?: string;
    phone?: string;
  };
  doctor?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

export interface AppointmentFilters {
  doctorId?: string;
  patientId?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  specialty?: string;
  page?: number;
  limit?: number;
}

export interface AppointmentListResponse {
  data: Appointment[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface TimeSlot {
  time: string;
  available: boolean;
  appointmentId?: string;
}

export interface DoctorScheduleItem {
  id: string;
  appointmentDate: string;
  status: string;
  durationMinutes: number;
  patient: {
    fullName: string;
  };
}

export interface AppointmentStatistics {
  total: number;
  scheduled: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  noShow: number;
  bySpecialty: Array<{
    specialty: string;
    count: number;
  }>;
}

export const appointmentsService = {
  async getAll(filters?: AppointmentFilters): Promise<AppointmentListResponse> {
    const response = await api.get('/appointments', { params: filters });
    return response.data;
  },

  async getById(id: string): Promise<Appointment> {
    const response = await api.get(`/appointments/${id}`);
    return response.data.data;
  },

  async create(data: {
    patientId: string;
    doctorId: string;
    appointmentDate: string;
    specialty?: string;
    durationMinutes?: number;
    notes?: string;
  }): Promise<Appointment> {
    const response = await api.post('/appointments', data);
    return response.data.data;
  },

  async update(
    id: string,
    data: {
      appointmentDate?: string;
      specialty?: string;
      durationMinutes?: number;
      notes?: string;
      status?: string;
    }
  ): Promise<Appointment> {
    const response = await api.put(`/appointments/${id}`, data);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/appointments/${id}`);
  },

  async confirm(id: string): Promise<Appointment> {
    const response = await api.patch(`/appointments/${id}/confirm`);
    return response.data.data;
  },

  async cancel(id: string, reason?: string): Promise<Appointment> {
    const response = await api.patch(`/appointments/${id}/cancel`, { reason });
    return response.data.data;
  },

  async getAvailableSlots(doctorId: string, date: string): Promise<TimeSlot[]> {
    const response = await api.get('/appointments/available-slots', {
      params: { doctorId, date },
    });
    return response.data.data;
  },

  async getDoctorSchedule(
    doctorId: string,
    startDate: string,
    endDate: string
  ): Promise<DoctorScheduleItem[]> {
    const response = await api.get('/appointments/doctor-schedule', {
      params: { doctorId, startDate, endDate },
    });
    return response.data.data;
  },

  async getStatistics(doctorId?: string): Promise<AppointmentStatistics> {
    const response = await api.get('/appointments/statistics', {
      params: { doctorId },
    });
    return response.data.data;
  },

  async getUpcoming(limit: number = 5): Promise<Appointment[]> {
    const response = await api.get('/appointments/upcoming', {
      params: { limit },
    });
    return response.data.data;
  },
};
