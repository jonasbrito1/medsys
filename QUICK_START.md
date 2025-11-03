# 🚀 Guia de Início Rápido - MedSys

## Opção 1: Docker (Recomendado)

### Passo 1: Clonar e configurar
```bash
git clone <repository-url>
cd MedSys
```

### Passo 2: Subir os serviços
```bash
docker-compose up -d
```

### Passo 3: Configurar banco de dados
```bash
# Entrar no container do backend
docker exec -it medsys-backend sh

# Executar migrations
npm run prisma:migrate

# Popular com dados de teste
npm run prisma:seed

# Sair do container
exit
```

### Passo 4: Acessar
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000/api
- PostgreSQL: localhost:5432
- Redis: localhost:6379

**Login:**
- Email: `admin@hospital.com`
- Senha: `senha123`

---

## Opção 2: Local (Sem Docker)

### Pré-requisitos
- Node.js 20+
- PostgreSQL 15
- Redis

### Passo 1: Instalar dependências

```bash
# Backend
cd backend
npm install

# Frontend (em outro terminal)
cd frontend
npm install
```

### Passo 2: Configurar variáveis de ambiente

**Backend (.env):**
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://admin:secret123@localhost:5432/hospital_db
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
CORS_ORIGIN=http://localhost:5173
```

**Frontend (.env):**
```env
VITE_API_URL=http://localhost:3000/api
```

### Passo 3: Configurar banco de dados

```bash
cd backend

# Criar banco (PostgreSQL CLI)
createdb hospital_db

# Ou via psql:
psql -U postgres
CREATE DATABASE hospital_db;
\q

# Gerar Prisma Client
npm run prisma:generate

# Executar migrations
npm run prisma:migrate

# Popular com dados
npm run prisma:seed
```

### Passo 4: Iniciar serviços

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Passo 5: Acessar
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

**Login:**
- Email: `admin@hospital.com`
- Senha: `senha123`

---

## 📝 Comandos Úteis

### Backend
```bash
# Desenvolvimento
npm run dev

# Build
npm run build

# Iniciar produção
npm start

# Prisma Studio (GUI do banco)
npm run prisma:studio

# Gerar migrations
npm run prisma:migrate

# Popular banco
npm run prisma:seed

# Testes
npm test
```

### Frontend
```bash
# Desenvolvimento
npm run dev

# Build
npm run build

# Preview build
npm run preview

# Lint
npm run lint
```

### Docker
```bash
# Subir todos os serviços
docker-compose up -d

# Ver logs
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f backend

# Parar serviços
docker-compose down

# Parar e remover volumes
docker-compose down -v

# Rebuild
docker-compose up -d --build

# Entrar no container
docker exec -it medsys-backend sh
docker exec -it medsys-frontend sh
docker exec -it medsys-postgres psql -U admin -d hospital_db
```

---

## 🐛 Troubleshooting

### Erro ao conectar no banco

**Problema:** Backend não conecta no PostgreSQL

**Solução:**
```bash
# Verificar se PostgreSQL está rodando
docker-compose ps

# Ver logs do PostgreSQL
docker-compose logs postgres

# Recriar o banco
docker-compose down -v
docker-compose up -d
```

### Erro no Prisma

**Problema:** Prisma Client desatualizado

**Solução:**
```bash
cd backend
npm run prisma:generate
```

### Porta já em uso

**Problema:** `Port 3000 already in use`

**Solução:**
```bash
# Linux/Mac
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Frontend não conecta na API

**Problema:** Erro de CORS ou API não responde

**Solução:**
1. Verificar se backend está rodando
2. Verificar `VITE_API_URL` no `.env` do frontend
3. Verificar `CORS_ORIGIN` no `.env` do backend

---

## 🎯 Próximos Passos

1. ✅ Login no sistema
2. ✅ Explorar o Dashboard
3. ✅ Cadastrar pacientes em **Pacientes**
4. ✅ Criar agendamentos em **Agendamentos**
5. ✅ Testar fila de atendimento em **Fila de Atendimento**
6. ✅ Abrir painel público: http://localhost:5173/queue-display
7. 🚧 Implementar módulos restantes conforme necessidade

---

## 📚 Documentação Completa

Para mais detalhes, consulte o [README.md](./README.md) completo.
