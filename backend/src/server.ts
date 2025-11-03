import express from 'express';
import 'express-async-errors';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';

// Carregar variáveis de ambiente primeiro
dotenv.config();

// Configurar timezone para Brasília
process.env.TZ = process.env.TZ || 'America/Sao_Paulo';

import { errorHandler } from './shared/middleware/errorHandler';
import { logger } from './shared/utils/logger';
import { prisma } from './shared/database/prisma';

// Importar rotas dos módulos
import authRoutes from './modules/auth/auth.routes';
import patientRoutes from './modules/patients/patients.routes';
import appointmentRoutes from './modules/appointments/appointments.routes';
import queueRoutes from './modules/queue/queue.routes';
import pharmacyRoutes from './modules/pharmacy/pharmacy.routes';
import laboratoryRoutes from './modules/laboratory/laboratory.routes';
import billingRoutes from './modules/billing/billing.routes';
import reportRoutes from './modules/reports/reports.routes';
import staffRoutes from './modules/staff/staff.routes';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },
});

const PORT = process.env.PORT || 3000;

// ==================== MIDDLEWARES ====================

// Segurança
app.use(helmet());

// CORS
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);

// Rate Limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: 'Muitas requisições deste IP, tente novamente mais tarde.',
});
app.use('/api/', limiter);

// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logger de requisições
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// ==================== SOCKET.IO ====================

// Armazenar instância do Socket.IO globalmente
app.set('io', io);

io.on('connection', (socket) => {
  logger.info(`🔌 Cliente conectado: ${socket.id}`);

  socket.on('join-queue', () => {
    socket.join('queue-room');
    logger.info(`Cliente ${socket.id} entrou na sala da fila`);
  });

  socket.on('leave-queue', () => {
    socket.leave('queue-room');
    logger.info(`Cliente ${socket.id} saiu da sala da fila`);
  });

  socket.on('disconnect', () => {
    logger.info(`🔌 Cliente desconectado: ${socket.id}`);
  });
});

// ==================== ROTAS ====================

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/pharmacy', pharmacyRoutes);
app.use('/api/laboratory', laboratoryRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/staff', staffRoutes);

// Rota 404
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Rota não encontrada' });
});

// ==================== ERROR HANDLER ====================

app.use(errorHandler);

// ==================== INICIAR SERVIDOR ====================

async function startServer() {
  try {
    // Testar conexão com o banco
    await prisma.$connect();
    logger.info('✅ Conectado ao banco de dados');

    // Iniciar servidor
    httpServer.listen(PORT, () => {
      logger.info(`🚀 Servidor rodando na porta ${PORT}`);
      logger.info(`🌍 Ambiente: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`📡 API disponível em: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    logger.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
}

// Tratamento de erros não capturados
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Desconectar do banco ao encerrar
process.on('SIGINT', async () => {
  logger.info('🛑 Encerrando servidor...');
  await prisma.$disconnect();
  process.exit(0);
});

startServer();

export { io };
