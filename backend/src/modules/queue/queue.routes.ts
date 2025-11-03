import { Router } from 'express';
import { QueueController } from './queue.controller';
import { authenticate, authorize } from '../../shared/middleware/auth';
import { UserRole } from '@prisma/client';

const router = Router();
const queueController = new QueueController();

// Todas as rotas requerem autenticação
router.use(authenticate);

/**
 * @swagger
 * /api/queue/statistics:
 *   get:
 *     summary: Obter estatísticas da fila
 *     tags: [Queue]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *         description: Data para estatísticas (formato ISO)
 *     responses:
 *       200:
 *         description: Estatísticas da fila
 */
router.get('/statistics', (req, res) => queueController.getStatistics(req, res));

/**
 * @swagger
 * /api/queue/waiting:
 *   get:
 *     summary: Obter fila de espera
 *     tags: [Queue]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de senhas em espera
 */
router.get('/waiting', (req, res) => queueController.getWaitingQueue(req, res));

/**
 * @swagger
 * /api/queue/active:
 *   get:
 *     summary: Obter senhas ativas (chamadas/em atendimento)
 *     tags: [Queue]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de senhas ativas
 */
router.get('/active', (req, res) => queueController.getActiveTickets(req, res));

/**
 * @swagger
 * /api/queue:
 *   get:
 *     summary: Listar todas as senhas
 *     tags: [Queue]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [WAITING, CALLED, IN_SERVICE, COMPLETED, CANCELLED]
 *       - in: query
 *         name: ticketType
 *         schema:
 *           type: string
 *           enum: [N, P, U]
 *       - in: query
 *         name: deskNumber
 *         schema:
 *           type: number
 *       - in: query
 *         name: page
 *         schema:
 *           type: number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Lista de senhas
 */
router.get('/', (req, res) => queueController.findAll(req, res));

/**
 * @swagger
 * /api/queue/{id}:
 *   get:
 *     summary: Buscar senha por ID
 *     tags: [Queue]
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
 *         description: Dados da senha
 *       404:
 *         description: Senha não encontrada
 */
router.get('/:id', (req, res) => queueController.findById(req, res));

/**
 * @swagger
 * /api/queue:
 *   post:
 *     summary: Criar nova senha
 *     tags: [Queue]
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
 *               - ticketType
 *             properties:
 *               patientId:
 *                 type: string
 *               ticketType:
 *                 type: string
 *                 enum: [N, P, U]
 *               observations:
 *                 type: string
 *     responses:
 *       201:
 *         description: Senha criada
 */
router.post(
  '/',
  authorize([UserRole.RECEPTIONIST, UserRole.ADMIN]),
  (req, res) => queueController.createTicket(req, res)
);

/**
 * @swagger
 * /api/queue/call-next:
 *   post:
 *     summary: Chamar próxima senha
 *     tags: [Queue]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - deskNumber
 *               - attendedBy
 *             properties:
 *               deskNumber:
 *                 type: number
 *               attendedBy:
 *                 type: string
 *     responses:
 *       200:
 *         description: Senha chamada
 *       404:
 *         description: Não há senhas em espera
 */
router.post(
  '/call-next',
  authorize([UserRole.RECEPTIONIST, UserRole.DOCTOR, UserRole.NURSE, UserRole.ADMIN]),
  (req, res) => queueController.callNext(req, res)
);

/**
 * @swagger
 * /api/queue/{id}/start:
 *   post:
 *     summary: Iniciar atendimento
 *     tags: [Queue]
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
 *         description: Atendimento iniciado
 */
router.patch(
  '/:id/start',
  authorize([UserRole.DOCTOR, UserRole.NURSE, UserRole.ADMIN]),
  (req, res) => queueController.startService(req, res)
);

/**
 * @swagger
 * /api/queue/{id}/complete:
 *   patch:
 *     summary: Completar atendimento
 *     tags: [Queue]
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
 *         description: Atendimento concluído
 */
router.patch(
  '/:id/complete',
  authorize([UserRole.DOCTOR, UserRole.NURSE, UserRole.ADMIN]),
  (req, res) => queueController.completeService(req, res)
);

/**
 * @swagger
 * /api/queue/{id}/cancel:
 *   patch:
 *     summary: Cancelar senha
 *     tags: [Queue]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               observations:
 *                 type: string
 *     responses:
 *       200:
 *         description: Senha cancelada
 */
router.patch(
  '/:id/cancel',
  authorize([UserRole.RECEPTIONIST, UserRole.ADMIN]),
  (req, res) => queueController.cancelTicket(req, res)
);

/**
 * @swagger
 * /api/queue/{id}:
 *   put:
 *     summary: Atualizar senha
 *     tags: [Queue]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [WAITING, CALLED, IN_SERVICE, COMPLETED, CANCELLED]
 *               deskNumber:
 *                 type: number
 *               observations:
 *                 type: string
 *     responses:
 *       200:
 *         description: Senha atualizada
 */
router.put(
  '/:id',
  authorize([UserRole.RECEPTIONIST, UserRole.ADMIN]),
  (req, res) => queueController.updateTicket(req, res)
);

/**
 * @swagger
 * /api/queue/cleanup:
 *   delete:
 *     summary: Remover senhas antigas
 *     tags: [Queue]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: number
 *         description: Dias de idade (padrão: 30)
 *     responses:
 *       200:
 *         description: Senhas removidas
 */
router.delete(
  '/cleanup',
  authorize([UserRole.ADMIN]),
  (req, res) => queueController.cleanup(req, res)
);

export default router;
