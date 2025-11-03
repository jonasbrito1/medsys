import { Router } from 'express';
import { StaffController } from './staff.controller';
import { authenticate } from '../../shared/middleware/auth';

const router = Router();
const staffController = new StaffController();

// Todas as rotas requerem autenticação
router.use(authenticate);

/**
 * @swagger
 * /api/staff/doctors:
 *   get:
 *     summary: Listar médicos ativos
 *     tags: [Staff]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de médicos
 */
router.get('/doctors', (req, res) => staffController.getDoctors(req, res));

/**
 * @swagger
 * /api/staff:
 *   get:
 *     summary: Listar todos os funcionários ativos
 *     tags: [Staff]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de funcionários
 */
router.get('/', (req, res) => staffController.getAllStaff(req, res));

export default router;
