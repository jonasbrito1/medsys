# ⚡ Comandos Rápidos - MedSys

## 🚀 Início Rápido

### Docker (Recomendado)
```bash
# Subir tudo
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar tudo
docker-compose down
```

### Local
```bash
# Backend
cd backend && npm run dev

# Frontend (outro terminal)
cd frontend && npm run dev
```

---

## 🔧 Backend

### Desenvolvimento
```bash
cd backend

# Instalar dependências
npm install

# Rodar em desenvolvimento (com hot reload)
npm run dev

# Build para produção
npm run build

# Rodar produção
npm start
```

### Prisma (Banco de Dados)
```bash
# Gerar Prisma Client (após alterar schema)
npm run prisma:generate

# Criar migration
npm run prisma:migrate

# Aplicar migration em produção
npx prisma migrate deploy

# Popular banco com dados de teste
npm run prisma:seed

# Abrir Prisma Studio (GUI do banco)
npm run prisma:studio
```

### Testes
```bash
# Rodar todos os testes
npm test

# Rodar em watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

### Qualidade de Código
```bash
# Lint
npm run lint

# Format
npm run format
```

---

## 🎨 Frontend

### Desenvolvimento
```bash
cd frontend

# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview do build
npm run preview
```

### Qualidade de Código
```bash
# Lint
npm run lint
```

---

## 🐳 Docker

### Gerenciamento de Containers
```bash
# Ver containers rodando
docker-compose ps

# Ver logs de todos os serviços
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres

# Parar containers
docker-compose stop

# Iniciar containers parados
docker-compose start

# Reiniciar containers
docker-compose restart

# Parar e remover containers
docker-compose down

# Parar e remover containers + volumes (CUIDADO!)
docker-compose down -v

# Rebuild das imagens
docker-compose build

# Rebuild e subir
docker-compose up -d --build
```

### Acessar Containers
```bash
# Entrar no container do backend
docker exec -it medsys-backend sh

# Entrar no container do frontend
docker exec -it medsys-frontend sh

# Acessar PostgreSQL
docker exec -it medsys-postgres psql -U admin -d hospital_db

# Acessar Redis CLI
docker exec -it medsys-redis redis-cli
```

### Comandos Dentro dos Containers
```bash
# Dentro do backend
npm run prisma:migrate
npm run prisma:seed
npm run prisma:studio

# Ver variáveis de ambiente
env

# Sair do container
exit
```

---

## 🗄️ Banco de Dados

### PostgreSQL (Direto)
```bash
# Conectar ao banco
psql -U admin -h localhost -d hospital_db

# Dentro do psql
\dt              # Listar tabelas
\d users         # Descrever tabela
\q               # Sair

# Criar backup
pg_dump -U admin -h localhost hospital_db > backup.sql

# Restaurar backup
psql -U admin -h localhost hospital_db < backup.sql
```

### PostgreSQL (via Docker)
```bash
# Conectar
docker exec -it medsys-postgres psql -U admin -d hospital_db

# Backup
docker exec medsys-postgres pg_dump -U admin hospital_db > backup.sql

# Restaurar
docker exec -i medsys-postgres psql -U admin -d hospital_db < backup.sql
```

### Redis
```bash
# Conectar
redis-cli

# Dentro do Redis
KEYS *           # Ver todas as chaves
GET key          # Ver valor
DEL key          # Deletar chave
FLUSHALL         # Limpar tudo (CUIDADO!)
exit             # Sair
```

---

## 🔍 Debugging

### Ver Processos e Portas
```bash
# Linux/Mac
# Ver processo na porta 3000
lsof -ti:3000

# Matar processo na porta 3000
lsof -ti:3000 | xargs kill -9

# Windows
# Ver processo na porta 3000
netstat -ano | findstr :3000

# Matar processo
taskkill /PID <PID> /F
```

### Logs
```bash
# Ver logs do backend (se rodando local)
tail -f backend/logs/combined.log
tail -f backend/logs/error.log

# Docker
docker-compose logs -f --tail=100 backend
```

---

## 🧪 Testes

### Backend
```bash
cd backend

# Todos os testes
npm test

# Testes específicos
npm test -- patients

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

### Frontend
```bash
cd frontend

# Todos os testes
npm test

# Watch mode
npm test -- --watch
```

---

## 📦 Build e Deploy

### Build Local
```bash
# Backend
cd backend
npm run build
# Saída: dist/

# Frontend
cd frontend
npm run build
# Saída: dist/
```

### Deploy com Docker
```bash
# Build das imagens
docker-compose build

# Push para registry (exemplo)
docker tag medsys-backend registry.example.com/medsys-backend:v1.0
docker push registry.example.com/medsys-backend:v1.0
```

---

## 🔄 Git

### Workflow Básico
```bash
# Ver status
git status

# Adicionar arquivos
git add .

# Commit
git commit -m "feat: adiciona módulo de pacientes"

# Push
git push origin main

# Pull
git pull origin main

# Criar branch
git checkout -b feature/nome-da-feature

# Trocar de branch
git checkout main

# Merge
git merge feature/nome-da-feature
```

### Convenções de Commit
```bash
feat:     # Nova funcionalidade
fix:      # Correção de bug
docs:     # Documentação
style:    # Formatação
refactor: # Refatoração
test:     # Testes
chore:    # Manutenção

# Exemplos
git commit -m "feat: adiciona busca de pacientes por CPF"
git commit -m "fix: corrige erro ao gerar senha preferencial"
git commit -m "docs: atualiza README com instruções de deploy"
```

---

## 🌐 URLs Importantes

### Local
```
Frontend:        http://localhost:5173
Backend API:     http://localhost:3000/api
PostgreSQL:      localhost:5432
Redis:           localhost:6379
Prisma Studio:   http://localhost:5555
```

### API Endpoints
```
Auth:            http://localhost:3000/api/auth
Patients:        http://localhost:3000/api/patients
Appointments:    http://localhost:3000/api/appointments
Queue:           http://localhost:3000/api/queue
Health Check:    http://localhost:3000/health
```

---

## 🆘 Troubleshooting Rápido

### Erro: Port already in use
```bash
# Linux/Mac
lsof -ti:3000 | xargs kill -9
lsof -ti:5173 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Erro: Prisma Client desatualizado
```bash
cd backend
npm run prisma:generate
```

### Erro: Cannot connect to database
```bash
# Verificar se PostgreSQL está rodando
docker-compose ps

# Reiniciar
docker-compose restart postgres

# Recriar banco (CUIDADO: apaga dados!)
docker-compose down -v
docker-compose up -d
```

### Erro: Module not found
```bash
# Backend
cd backend
rm -rf node_modules
npm install

# Frontend
cd frontend
rm -rf node_modules
npm install
```

### Erro: CORS
```bash
# Verificar CORS_ORIGIN no backend/.env
CORS_ORIGIN=http://localhost:5173

# Verificar VITE_API_URL no frontend/.env
VITE_API_URL=http://localhost:3000/api
```

---

## 📝 Aliases Úteis (Opcional)

Adicione ao seu `.bashrc` ou `.zshrc`:

```bash
# Alias para MedSys
alias medsys-up='docker-compose up -d'
alias medsys-down='docker-compose down'
alias medsys-logs='docker-compose logs -f'
alias medsys-backend='cd ~/MedSys/backend && npm run dev'
alias medsys-frontend='cd ~/MedSys/frontend && npm run dev'
alias medsys-db='docker exec -it medsys-postgres psql -U admin -d hospital_db'
alias medsys-studio='cd ~/MedSys/backend && npm run prisma:studio'
```

---

## 🔑 Credenciais Padrão

### Aplicação
```
Email: admin@hospital.com
Senha: senha123
```

### Banco de Dados
```
Host: localhost
Port: 5432
Database: hospital_db
Username: admin
Password: secret123
```

### Redis
```
Host: localhost
Port: 6379
Password: (nenhuma)
```

---

**Para mais informações, consulte:**
- [README.md](./README.md) - Documentação completa
- [QUICK_START.md](./QUICK_START.md) - Guia de início rápido
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Arquitetura técnica
- [NEXT_STEPS.md](./NEXT_STEPS.md) - Próximos passos
