import { Request, Response } from 'express';
import { PatientsService } from './patients.service';
import {
  createPatientSchema,
  updatePatientSchema,
  patientFiltersSchema,
} from './patients.validation';
import { AuthRequest } from '../../shared/middleware/auth';

const patientsService = new PatientsService();

export class PatientsController {
  async create(req: AuthRequest, res: Response) {
    const validatedData = createPatientSchema.parse(req.body);

    const patient = await patientsService.create({
      ...validatedData,
      birthDate: new Date(validatedData.birthDate),
    });

    // Audit log
    await req.prisma?.auditLog.create({
      data: {
        userId: req.user!.id,
        action: 'CREATE_PATIENT',
        entityType: 'Patient',
        entityId: patient.id,
        details: `Created patient: ${patient.fullName}`,
      },
    });

    res.status(201).json({
      message: 'Paciente criado com sucesso',
      data: patient,
    });
  }

  async findAll(req: Request, res: Response) {
    const filters = patientFiltersSchema.parse(req.query);
    const result = await patientsService.findAll(filters);

    res.json(result);
  }

  async findById(req: Request, res: Response) {
    const { id } = req.params;
    const patient = await patientsService.findById(id);

    res.json({ data: patient });
  }

  async update(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const validatedData = updatePatientSchema.parse(req.body);

    const data: any = validatedData;
    if (validatedData.birthDate) {
      data.birthDate = new Date(validatedData.birthDate);
    }

    const patient = await patientsService.update(id, data);

    // Audit log
    await req.prisma?.auditLog.create({
      data: {
        userId: req.user!.id,
        action: 'UPDATE_PATIENT',
        entityType: 'Patient',
        entityId: patient.id,
        details: `Updated patient: ${patient.fullName}`,
      },
    });

    res.json({
      message: 'Paciente atualizado com sucesso',
      data: patient,
    });
  }

  async delete(req: AuthRequest, res: Response) {
    const { id } = req.params;
    await patientsService.delete(id);

    // Audit log
    await req.prisma?.auditLog.create({
      data: {
        userId: req.user!.id,
        action: 'DELETE_PATIENT',
        entityType: 'Patient',
        entityId: id,
        details: 'Deleted patient',
      },
    });

    res.json({ message: 'Paciente deletado com sucesso' });
  }

  async getStatistics(req: Request, res: Response) {
    const stats = await patientsService.getStatistics();
    res.json({ data: stats });
  }
}
