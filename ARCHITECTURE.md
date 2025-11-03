# 🏗 Arquitetura do Sistema - MedSys

## 📐 Visão Geral

MedSys é uma aplicação full-stack moderna seguindo arquitetura de camadas (Layered Architecture) com separação clara de responsabilidades.

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (React)                  │
│  ┌────────────┐  ┌──────────┐  ┌─────────────────┐ │
│  │   Pages    │  │  Store   │  │   Components    │ │
│  │  (Views)   │  │(Zustand) │  │    (UI/Shared)  │ │
│  └────────────┘  └──────────┘  └─────────────────┘ │
│         │              │                 │           │
│  ┌──────▼──────────────▼─────────────────▼────────┐ │
│  │           Services (API Integration)            │ │
│  └──────────────────────────────────────────────────┘ │
└────────────────────┬────────────────────────────────┘
                     │ HTTP/WebSocket
┌────────────────────▼────────────────────────────────┐
│              Backend (Node.js/Express)               │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐ │
│  │  Routes  │  │Controller│  │     Service       │ │
│  │  (HTTP)  │─▶│ (Logic)  │─▶│  (Business Logic) │ │
│  └──────────┘  └──────────┘  └───────────┬───────┘ │
│                                            │         │
│  ┌──────────────────────────────────────────▼─────┐ │
│  │         Repository / Prisma ORM                 │ │
│  └──────────────────────────────────────────────────┘ │
└────────────────────┬────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────┐
│                Database (PostgreSQL)                 │
│           Cache/Queue (Redis/Bull)                   │
└──────────────────────────────────────────────────────┘
```

## 🧩 Componentes Principais

### Backend

#### 1. **Server (server.ts)**
- Entry point da aplicação
- Configuração do Express
- Setup de middlewares
- Configuração do Socket.io
- Tratamento de erros global

#### 2. **Modules**
Cada módulo segue a estrutura:
```
module/
├── module.service.ts      # Business logic
├── module.controller.ts   # Request handling
├── module.routes.ts       # Route definitions
└── module.validation.ts   # Zod schemas
```

**Responsabilidades:**
- **Service:** Lógica de negócio, acesso ao banco
- **Controller:** Recebe requisição, chama service, retorna resposta
- **Routes:** Define endpoints e middlewares
- **Validation:** Schemas de validação com Zod

#### 3. **Shared**
Código compartilhado entre módulos:
- **database/prisma.ts:** Cliente Prisma configurado
- **middleware/auth.ts:** Autenticação JWT
- **middleware/errorHandler.ts:** Tratamento de erros
- **utils/logger.ts:** Sistema de logs (Winston)

#### 4. **Prisma ORM**
- Schema em `prisma/schema.prisma`
- Migrations automáticas
- Type-safe queries
- Seed para dados iniciais

### Frontend

#### 1. **Pages**
Componentes de página, um por rota:
- `Login.tsx`
- `dashboard/Dashboard.tsx`
- `patients/Patients.tsx`
- etc.

#### 2. **Components**
Componentes reutilizáveis:
- **ui/**: Componentes básicos (Button, Input, Card)
- **layout/**: Layout (Sidebar, Header)
- **forms/**: Formulários específicos
- **dashboard/**: Componentes do dashboard

#### 3. **Services**
Integração com API:
- `api.ts`: Cliente Axios configurado
- `authService.ts`: Endpoints de autenticação
- `patientsService.ts`: Endpoints de pacientes
- etc.

#### 4. **Store (Zustand)**
State management global:
- `authStore.ts`: Estado de autenticação
- `queueStore.ts`: Estado da fila
- etc.

#### 5. **Hooks**
Custom hooks para lógica reutilizável:
- `useAuth.ts`
- `useWebSocket.ts`
- `useQueue.ts`
- etc.

## 🔄 Fluxo de Requisição

### 1. Requisição HTTP Típica

```
User Action (Frontend)
    │
    ▼
React Component
    │
    ▼
Service (axios)
    │
    ▼ HTTP Request
Backend Route
    │
    ▼
Middleware (auth, validation)
    │
    ▼
Controller
    │
    ▼
Service (business logic)
    │
    ▼
Prisma ORM
    │
    ▼
PostgreSQL Database
    │
    ▼ Response
Service (format data)
    │
    ▼
Controller (send response)
    │
    ▼ HTTP Response
Frontend Service
    │
    ▼
Update Store (if needed)
    │
    ▼
Re-render Component
```

### 2. WebSocket (Tempo Real)

```
Backend Event (ex: nova senha na fila)
    │
    ▼
io.to('queue-room').emit('queue-update', data)
    │
    ▼ WebSocket
Frontend Socket.io Client
    │
    ▼
Event Handler
    │
    ▼
Update Store
    │
    ▼
React Re-render
```

## 🔐 Autenticação e Autorização

### JWT Flow

```
1. Login
   User → POST /api/auth/login
         ↓
   Backend verifica credenciais
         ↓
   Gera Access Token (JWT) + Refresh Token
         ↓
   Salva Refresh Token no DB
         ↓
   Retorna ambos tokens
         ↓
   Frontend salva em Zustand (persisted)

2. Requisição Autenticada
   Frontend → Header: Authorization: Bearer <token>
            ↓
   Backend → Middleware auth.ts
           ↓
   Verifica JWT
           ↓
   Extrai user do token
           ↓
   Adiciona user ao req.user
           ↓
   Continua para controller

3. Token Expirado
   Backend → 401 Unauthorized
          ↓
   Frontend Axios Interceptor
          ↓
   POST /api/auth/refresh { refreshToken }
          ↓
   Backend verifica Refresh Token
          ↓
   Gera novo Access Token
          ↓
   Frontend atualiza token
          ↓
   Refaz requisição original
```

### RBAC (Role-Based Access Control)

```typescript
// Middleware authorize
authorize('ADMIN', 'DOCTOR')
  ↓
Verifica se req.user.role está na lista
  ↓
Se sim: next()
Se não: 403 Forbidden
```

## 🗄 Database Schema

### Principais Entidades

```
User (Usuários do sistema)
  ├─→ Appointments (como médico)
  ├─→ MedicalRecords (como médico)
  ├─→ Prescriptions (como médico)
  ├─→ LabExams (como médico)
  ├─→ AuditLogs
  └─→ RefreshTokens

Patient (Pacientes)
  ├─→ Appointments
  ├─→ QueueTickets
  ├─→ MedicalRecords
  ├─→ Prescriptions
  ├─→ LabExams
  └─→ Billings

Appointment
  ├─→ Patient
  ├─→ User (doctor)
  ├─→ MedicalRecords
  └─→ Billings

MedicalRecord
  ├─→ Patient
  ├─→ User (doctor)
  ├─→ Appointment
  └─→ Prescriptions

Prescription
  ├─→ MedicalRecord
  ├─→ Patient
  ├─→ User (doctor)
  └─→ PrescriptionItems

Medication
  └─→ Inventory

QueueTicket
  ├─→ Patient
  └─→ User (attendee)
```

## 🔌 APIs e Integrações

### REST API Endpoints

Todas as rotas seguem padrão RESTful:

```
GET    /api/resource          # Listar (com paginação)
GET    /api/resource/:id      # Obter por ID
POST   /api/resource          # Criar
PUT    /api/resource/:id      # Atualizar
DELETE /api/resource/:id      # Deletar
```

### WebSocket Events

```javascript
// Server → Client
socket.emit('queue-update', { tickets: [...] })
socket.emit('new-notification', { message, type })
socket.emit('appointment-reminder', { appointment })

// Client → Server
socket.emit('join-queue')
socket.emit('leave-queue')
```

## 🎯 Sistema de Voz (Queue)

### Arquitetura do Sistema de Voz

```
Recepcionista clica "Chamar Próximo"
    │
    ▼
POST /api/queue/call-next
    │
    ▼
Backend atualiza status no DB
    │
    ▼ WebSocket
Todos os clientes recebem 'queue-update'
    │
    ▼
Frontend detecta nova chamada
    │
    ▼
VoiceQueueSystem.callTicket(type, number, desk)
    │
    ▼
Web Speech API (speechSynthesis)
    │
    ▼
"Senha P-001, dirija-se ao guichê 1"
```

### Classe VoiceQueueSystem

```typescript
class VoiceQueueSystem {
  private synth: SpeechSynthesis;
  private voicesLoaded: boolean;

  constructor() {
    this.synth = window.speechSynthesis;
    this.loadVoices();
  }

  speak(text: string, lang = 'pt-BR') {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    this.synth.speak(utterance);
  }

  callTicket(type: string, number: number, desk: number) {
    const message = `Senha ${type} ${number}, dirija-se ao guichê ${desk}`;
    this.speak(message);
  }
}
```

## 🚀 Performance

### Backend Optimizations

1. **Database Queries:**
   - Usar `select` para buscar apenas campos necessários
   - Usar `include` com cuidado (N+1 queries)
   - Indexes nas colunas de busca frequente

2. **Caching com Redis:**
   ```typescript
   // Cache de dados frequentes
   const cachedData = await redis.get('key');
   if (cachedData) return JSON.parse(cachedData);

   const data = await prisma.model.findMany();
   await redis.setex('key', 3600, JSON.stringify(data));
   ```

3. **Rate Limiting:**
   ```typescript
   app.use('/api/', rateLimit({
     windowMs: 15 * 60 * 1000,
     max: 100
   }));
   ```

### Frontend Optimizations

1. **Code Splitting:**
   ```typescript
   const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
   ```

2. **Memoization:**
   ```typescript
   const memoizedValue = useMemo(() => computeExpensiveValue(a, b), [a, b]);
   ```

3. **Virtual Lists:**
   Para listas grandes, usar `react-window` ou `react-virtual`

## 🧪 Testing Strategy

### Backend Tests

```typescript
// Unit Tests (Service)
describe('PatientService', () => {
  it('should create a patient', async () => {
    const patient = await patientService.create(data);
    expect(patient).toHaveProperty('id');
  });
});

// Integration Tests (API)
describe('POST /api/patients', () => {
  it('should create patient and return 201', async () => {
    const res = await request(app)
      .post('/api/patients')
      .send(validData)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(201);
  });
});
```

### Frontend Tests

```typescript
// Component Tests
describe('LoginForm', () => {
  it('should submit form with valid data', async () => {
    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'test@test.com' }
    });

    fireEvent.click(screen.getByText('Entrar'));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalled();
    });
  });
});
```

## 📊 Monitoring e Logging

### Logs

```typescript
// Winston Logger
logger.info('User logged in', { userId, email });
logger.error('Database error', { error, query });
logger.warn('Low stock alert', { medicationId, quantity });
```

### Métricas (Futuro)

- Prometheus para coletar métricas
- Grafana para visualização
- Alertas automáticos

## 🔒 Security Best Practices

1. **Input Validation:** Zod em todas as entradas
2. **SQL Injection:** Prisma previne automaticamente
3. **XSS:** React escapa HTML por padrão
4. **CSRF:** Tokens em formulários
5. **Rate Limiting:** Proteger contra brute force
6. **Helmet:** Security headers
7. **CORS:** Restringir origens permitidas
8. **Secrets:** Nunca commitar .env

## 📦 Build e Deploy

### Build Process

```bash
# Backend
npm run build
# Gera: dist/

# Frontend
npm run build
# Gera: dist/
```

### Docker Multi-stage Build

```dockerfile
# Stage 1: Dependencies
FROM node:20-alpine AS deps
COPY package*.json ./
RUN npm ci

# Stage 2: Build
FROM node:20-alpine AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Stage 3: Production
FROM node:20-alpine AS runner
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
CMD ["node", "dist/server.js"]
```

## 🎓 Convenções de Código

### Naming

- **Arquivos:** kebab-case (`patient-service.ts`)
- **Classes:** PascalCase (`PatientService`)
- **Funções:** camelCase (`createPatient`)
- **Constantes:** UPPER_SNAKE_CASE (`API_URL`)
- **Componentes React:** PascalCase (`PatientForm`)

### Imports Order

```typescript
// 1. External packages
import express from 'express';
import { z } from 'zod';

// 2. Internal shared
import { prisma } from '@/shared/database/prisma';
import { AppError } from '@/shared/middleware/errorHandler';

// 3. Relative imports
import { PatientService } from './patient.service';
```

### Commit Messages

```
feat: adiciona busca de pacientes por CPF
fix: corrige erro ao gerar senha preferencial
docs: atualiza README com instruções de deploy
refactor: melhora performance da fila de atendimento
test: adiciona testes para módulo de agendamentos
```

---

Para mais detalhes sobre implementação, consulte os próximos passos em [NEXT_STEPS.md](./NEXT_STEPS.md)
