import { prisma } from '../../shared/database/prisma';
import { AppError } from '../../shared/middleware/errorHandler';
import { Prisma, Gender } from '@prisma/client';

export interface CreatePatientDTO {
  fullName: string;
  cpf?: string;
  rg?: string;
  birthDate: Date;
  gender?: Gender;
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
}

export interface UpdatePatientDTO extends Partial<CreatePatientDTO> {}

export interface PatientFilters {
  search?: string;
  insurancePlan?: string;
  city?: string;
  page?: number;
  limit?: number;
}

export class PatientsService {
  async create(data: CreatePatientDTO) {
    // Verificar se CPF já existe
    if (data.cpf) {
      const existingPatient = await prisma.patient.findUnique({
        where: { cpf: data.cpf },
      });

      if (existingPatient) {
        throw new AppError('CPF já cadastrado', 409);
      }
    }

    const patient = await prisma.patient.create({
      data,
    });

    return patient;
  }

  async findAll(filters: PatientFilters = {}) {
    const {
      search,
      insurancePlan,
      city,
      page = 1,
      limit = 10,
    } = filters;

    const skip = (page - 1) * limit;

    const where: Prisma.PatientWhereInput = {
      AND: [
        search
          ? {
              OR: [
                { fullName: { contains: search, mode: 'insensitive' } },
                { cpf: { contains: search } },
                { email: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search } },
              ],
            }
          : {},
        insurancePlan
          ? { insurancePlan: { contains: insurancePlan, mode: 'insensitive' } }
          : {},
        city
          ? { addressCity: { contains: city, mode: 'insensitive' } }
          : {},
      ],
    };

    const [patients, total] = await Promise.all([
      prisma.patient.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          cpf: true,
          birthDate: true,
          gender: true,
          phone: true,
          email: true,
          addressCity: true,
          addressState: true,
          insurancePlan: true,
          createdAt: true,
        },
      }),
      prisma.patient.count({ where }),
    ]);

    return {
      data: patients,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const patient = await prisma.patient.findUnique({
      where: { id },
      include: {
        appointments: {
          orderBy: { appointmentDate: 'desc' },
          take: 5,
          include: {
            doctor: {
              select: { name: true },
            },
          },
        },
        queueTickets: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
        medicalRecords: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            doctor: {
              select: { name: true },
            },
          },
        },
      },
    });

    if (!patient) {
      throw new AppError('Paciente não encontrado', 404);
    }

    return patient;
  }

  async update(id: string, data: UpdatePatientDTO) {
    const patient = await prisma.patient.findUnique({
      where: { id },
    });

    if (!patient) {
      throw new AppError('Paciente não encontrado', 404);
    }

    // Verificar CPF duplicado se estiver sendo alterado
    if (data.cpf && data.cpf !== patient.cpf) {
      const existingPatient = await prisma.patient.findUnique({
        where: { cpf: data.cpf },
      });

      if (existingPatient) {
        throw new AppError('CPF já cadastrado para outro paciente', 409);
      }
    }

    const updatedPatient = await prisma.patient.update({
      where: { id },
      data,
    });

    return updatedPatient;
  }

  async delete(id: string) {
    const patient = await prisma.patient.findUnique({
      where: { id },
    });

    if (!patient) {
      throw new AppError('Paciente não encontrado', 404);
    }

    // Soft delete - poderia ser implementado com um campo isDeleted
    // Por enquanto, apenas deletar (cascade irá deletar relacionamentos)
    await prisma.patient.delete({
      where: { id },
    });

    return { message: 'Paciente deletado com sucesso' };
  }

  async getStatistics() {
    const [total, newThisMonth, byGender, byInsurance] = await Promise.all([
      // Total de pacientes
      prisma.patient.count(),

      // Novos pacientes este mês
      prisma.patient.count({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),

      // Por gênero
      prisma.patient.groupBy({
        by: ['gender'],
        _count: true,
      }),

      // Por convênio
      prisma.patient.groupBy({
        by: ['insurancePlan'],
        _count: true,
        orderBy: {
          _count: {
            insurancePlan: 'desc',
          },
        },
        take: 5,
      }),
    ]);

    return {
      total,
      newThisMonth,
      byGender,
      topInsurances: byInsurance.filter((i) => i.insurancePlan),
    };
  }
}
