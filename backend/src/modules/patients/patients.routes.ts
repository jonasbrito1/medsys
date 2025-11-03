import { Router } from 'express';
import { PatientsController } from './patients.controller';
import { authenticate, authorize } from '../../shared/middleware/auth';
import { UserRole } from '@prisma/client';

const router = Router();
const patientsController = new PatientsController();

// Todas as rotas requerem autenticação
router.use(authenticate);

/**
 * @swagger
 * /api/patients:
 *   get:
 *     summary: Listar pacientes
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Lista de pacientes
 */
router.get('/', (req, res) => patientsController.findAll(req, res));

/**
 * @swagger
 * /api/patients/statistics:
 *   get:
 *     summary: Estatísticas de pacientes
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estatísticas
 */
router.get(
  '/statistics',
  authorize([UserRole.ADMIN, UserRole.DOCTOR, UserRole.NURSE]),
  (req, res) => patientsController.getStatistics(req, res)
);

/**
 * @swagger
 * /api/patients/{id}:
 *   get:
 *     summary: Obter paciente por ID
 *     tags: [Patients]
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
 *         description: Dados do paciente
 *       404:
 *         description: Paciente não encontrado
 */
router.get('/:id', (req, res) => patientsController.findById(req, res));

/**
 * @swagger
 * /api/patients:
 *   post:
 *     summary: Criar novo paciente
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fullName
 *               - birthDate
 *             properties:
 *               fullName:
 *                 type: string
 *               cpf:
 *                 type: string
 *               birthDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Paciente criado
 */
router.post(
  '/',
  authorize([UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.NURSE]),
  (req, res) => patientsController.create(req, res)
);

/**
 * @swagger
 * /api/patients/{id}:
 *   put:
 *     summary: Atualizar paciente
 *     tags: [Patients]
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
 *         description: Paciente atualizado
 */
router.put(
  '/:id',
  authorize([UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.NURSE]),
  (req, res) => patientsController.update(req, res)
);

/**
 * @swagger
 * /api/patients/{id}:
 *   delete:
 *     summary: Deletar paciente
 *     tags: [Patients]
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
 *         description: Paciente deletado
 */
router.delete(
  '/:id',
  authorize([UserRole.ADMIN]),
  (req, res) => patientsController.delete(req, res)
);

export default router;
