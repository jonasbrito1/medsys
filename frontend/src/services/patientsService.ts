import api from './api';

export interface Patient {
  id: string;
  fullName: string;
  cpf?: string;
  rg?: string;
  birthDate: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  phone?: string;
  email?: string;
  addressStreet?: string;
  addressNumber?: string;
  addressComplement?: string;
  addressNeighborhood?: string;
  addressCity?: string;
  addressState?: string;
  addressZip?: string;
  insurancePlan?: string;
  insuranceNumber?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  allergies?: string;
  chronicDiseases?: string;
  observations?: string;
  createdAt: string;
}

export interface PatientFilters {
  search?: string;
  insurancePlan?: string;
  city?: string;
  page?: number;
  limit?: number;
}

export interface PatientListResponse {
  data: Patient[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const patientsService = {
  async getAll(filters?: PatientFilters): Promise<PatientListResponse> {
    const response = await api.get('/patients', { params: filters });
    return response.data;
  },

  async getById(id: string): Promise<Patient> {
    const response = await api.get(`/patients/${id}`);
    return response.data.data;
  },

  async create(data: Omit<Patient, 'id' | 'createdAt'>): Promise<Patient> {
    const response = await api.post('/patients', data);
    return response.data.data;
  },

  async update(id: string, data: Partial<Omit<Patient, 'id' | 'createdAt'>>): Promise<Patient> {
    const response = await api.put(`/patients/${id}`, data);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/patients/${id}`);
  },

  async getStatistics() {
    const response = await api.get('/patients/statistics');
    return response.data.data;
  },
};
