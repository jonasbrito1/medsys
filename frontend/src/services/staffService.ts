import api from './api';

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'DOCTOR' | 'NURSE' | 'RECEPTIONIST' | 'PHARMACIST' | 'LAB_TECH';
}

export const staffService = {
  async getDoctors(): Promise<StaffMember[]> {
    const response = await api.get('/staff/doctors');
    return response.data.data;
  },

  async getAllStaff(): Promise<StaffMember[]> {
    const response = await api.get('/staff');
    return response.data.data;
  },
};
