import { Router } from 'express';
import { AppointmentsController } from './appointments.controller';
import { authenticate, authorize } from '../../shared/middleware/auth';
import { UserRole } from '@prisma/client';

const router = Router();
const appointmentsController = new AppointmentsController();

// Todas as rotas requerem autenticação
router.use(authenticate);

/**
 * @swagger
 * /api/appointments:
 *   get:
 *     summary: Listar agendamentos
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: doctorId
 *         schema:
 *           type: string
 *       - in: query
 *         name: patientId
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lista de agendamentos
 */
router.get('/', (req, res) => appointmentsController.findAll(req, res));

/**
 * @swagger
 * /api/appointments/statistics:
 *   get:
 *     summary: Estatísticas de agendamentos
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estatísticas
 */
router.get('/statistics', (req, res) => appointmentsController.getStatistics(req, res));

/**
 * @swagger
 * /api/appointments/upcoming:
 *   get:
 *     summary: Próximos agendamentos
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de próximos agendamentos
 */
router.get('/upcoming', (req, res) => appointmentsController.getUpcoming(req, res));

/**
 * @swagger
 * /api/appointments/available-slots:
 *   get:
 *     summary: Verificar horários disponíveis
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: doctorId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Horários disponíveis
 */
router.get('/available-slots', (req, res) =>
  appointmentsController.getAvailableSlots(req, res)
);

/**
 * @swagger
 * /api/appointments/doctor-schedule:
 *   get:
 *     summary: Agenda do médico
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: doctorId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: startDate
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: endDate
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Agenda do médico
 */
router.get('/doctor-schedule', (req, res) =>
  appointmentsController.getDoctorSchedule(req, res)
);

/**
 * @swagger
 * /api/appointments/{id}:
 *   get:
 *     summary: Obter agendamento por ID
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Dados do agendamento
 */
router.get('/:id', (req, res) => appointmentsController.findById(req, res));

/**
 * @swagger
 * /api/appointments:
 *   post:
 *     summary: Criar novo agendamento
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - patientId
 *               - doctorId
 *               - appointmentDate
 *             properties:
 *               patientId:
 *                 type: string
 *               doctorId:
 *                 type: string
 *               appointmentDate:
 *                 type: string
 *               specialty:
 *                 type: string
 *               durationMinutes:
 *                 type: number
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Agendamento criado
 */
router.post(
  '/',
  authorize([UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.NURSE, UserRole.DOCTOR]),
  (req, res) => appointmentsController.create(req, res)
);

/**
 * @swagger
 * /api/appointments/{id}:
 *   put:
 *     summary: Atualizar agendamento
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Agendamento atualizado
 */
router.put(
  '/:id',
  authorize([UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.NURSE, UserRole.DOCTOR]),
  (req, res) => appointmentsController.update(req, res)
);

/**
 * @swagger
 * /api/appointments/{id}/confirm:
 *   patch:
 *     summary: Confirmar agendamento
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Agendamento confirmado
 */
router.patch('/:id/confirm', (req, res) => appointmentsController.confirm(req, res));

/**
 * @swagger
 * /api/appointments/{id}/cancel:
 *   patch:
 *     summary: Cancelar agendamento
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Agendamento cancelado
 */
router.patch('/:id/cancel', (req, res) => appointmentsController.cancel(req, res));

/**
 * @swagger
 * /api/appointments/{id}:
 *   delete:
 *     summary: Deletar agendamento
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Agendamento deletado
 */
router.delete('/:id', authorize([UserRole.ADMIN]), (req, res) =>
  appointmentsController.delete(req, res)
);

export default router;
