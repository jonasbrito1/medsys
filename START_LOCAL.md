# 🚀 Como Iniciar o Sistema Localmente

## ✅ O Que Foi Implementado

### Configurações de Portas (Para evitar conflitos)
- **Backend API:** Porta `4000` (era 3000)
- **Frontend:** Porta `5174` (era 5173)
- **PostgreSQL:** Porta `5433` (era 5432)
- **Redis:** Porta `6380` (era 6379)

### Módulos Completos
- ✅ **Autenticação** - Login/Logout com JWT
- ✅ **Pacientes** - CRUD completo com busca, paginação e formulário completo
- ✅ **Layout** - Sidebar, Header, Dashboard
- ✅ **Infraestrutura** - Docker, Prisma, Seeds

---

## 📦 Opção 1: Rodar Local (Sem Docker)

### Pré-requisitos
- Node.js 20+
- PostgreSQL rodando na porta 5433
- Redis rodando na porta 6380

### Passo 1: Backend

```bash
# Navegar para o backend
cd backend

# Instalar dependências
npm install

# Gerar Prisma Client
npx prisma generate

# Rodar migrations
npx prisma migrate dev

# Popular banco com dados de teste
npm run prisma:seed

# Iniciar servidor (Porta 4000)
npm run dev
```

**Backend estará rodando em:** http://localhost:4000

### Passo 2: Frontend (Novo Terminal)

```bash
# Navegar para o frontend
cd frontend

# Instalar dependências
npm install

# Iniciar frontend (Porta 5174)
npm run dev
```

**Frontend estará rodando em:** http://localhost:5174

---

## 🐳 Opção 2: Docker Compose (Recomendado)

### Passo 1: Subir containers

```bash
# Na raiz do projeto
docker-compose up -d
```

Isso irá subir:
- PostgreSQL (porta 5433)
- Redis (porta 6380)
- Backend (porta 4000)
- Frontend (porta 5174)

### Passo 2: Configurar banco

```bash
# Entrar no container do backend
docker exec -it medsys-backend sh

# Rodar migrations
npm run prisma:migrate

# Popular banco
npm run prisma:seed

# Sair do container
exit
```

---

## 🔐 Acessar o Sistema

### URLs
- **Frontend:** http://localhost:5174
- **Backend API:** http://localhost:4000/api
- **Health Check:** http://localhost:4000/health

### Login Padrão
```
Email: admin@hospital.com
Senha: senha123
```

---

## 🧪 Testar o Módulo de Pacientes

### 1. Fazer Login
- Acesse http://localhost:5174
- Faça login com as credenciais acima

### 2. Navegar para Pacientes
- Clique em "Pacientes" no menu lateral
- Você verá uma lista de pacientes já cadastrados (do seed)

### 3. Criar Novo Paciente
- Clique no botão "Novo Paciente"
- Preencha o formulário:
  - **Obrigatório:** Nome Completo, Data de Nascimento
  - **Opcional:** CPF (11 dígitos), Email, Telefone, Endereço, etc.
- Clique em "Salvar"
- O paciente aparecerá na lista

### 4. Buscar Pacientes
- Use a barra de busca no topo
- Busca por: Nome, CPF, Email ou Telefone
- Os resultados aparecem automaticamente

### 5. Editar Paciente
- Clique no ícone de lápis (Edit) na linha do paciente
- Modifique os dados
- Clique em "Salvar"

### 6. Deletar Paciente (Apenas Admin)
- Clique no ícone de lixeira (Delete)
- Confirme a exclusão

---

## 🔍 Testar a API Diretamente

### Usando cURL ou Postman

#### 1. Login (Obter Token)
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@hospital.com",
    "password": "senha123"
  }'
```

Resposta:
```json
{
  "message": "Login realizado com sucesso",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1...",
    "refreshToken": "...",
    "user": {
      "id": "...",
      "name": "Administrador",
      "email": "admin@hospital.com",
      "role": "ADMIN"
    }
  }
}
```

#### 2. Listar Pacientes (Com Token)
```bash
curl -X GET "http://localhost:4000/api/patients?page=1&limit=10" \
  -H "Authorization: Bearer SEU_ACCESS_TOKEN_AQUI"
```

#### 3. Criar Paciente
```bash
curl -X POST http://localhost:4000/api/patients \
  -H "Authorization: Bearer SEU_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "João da Silva",
    "cpf": "12345678901",
    "birthDate": "1990-05-15",
    "phone": "(11) 98765-4321",
    "email": "joao@email.com"
  }'
```

---

## 🐛 Troubleshooting

### Erro: Porta já em uso

**Backend (4000):**
```bash
# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:4000 | xargs kill -9
```

**Frontend (5174):**
```bash
# Windows
netstat -ano | findstr :5174
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:5174 | xargs kill -9
```

### Erro: Cannot connect to database

```bash
# Verificar se PostgreSQL está rodando
# Local
psql -U admin -h localhost -p 5433 -d hospital_db

# Docker
docker ps | grep postgres
docker logs medsys-postgres
```

### Erro: Prisma Client não foi gerado

```bash
cd backend
npm run prisma:generate
```

### Erro: CORS

Verifique se:
1. Backend `.env` tem: `CORS_ORIGIN=http://localhost:5174`
2. Frontend `.env` tem: `VITE_API_URL=http://localhost:4000/api`

---

## 📊 Prisma Studio (Visualizar Banco)

Para visualizar os dados do banco graficamente:

```bash
cd backend
npm run prisma:studio
```

Abrirá em: http://localhost:5555

---

## ✨ Funcionalidades Testadas

### Módulo de Pacientes
- ✅ Listar pacientes com paginação
- ✅ Buscar pacientes (nome, CPF, email, telefone)
- ✅ Criar novo paciente com formulário completo
- ✅ Editar paciente existente
- ✅ Deletar paciente (apenas Admin)
- ✅ Validação de CPF (11 dígitos)
- ✅ Validação de Email
- ✅ Validação de CEP (8 dígitos)
- ✅ Cálculo automático de idade
- ✅ Formulário modal responsivo
- ✅ Campos opcionais/obrigatórios
- ✅ Mensagens de sucesso/erro

### Autenticação
- ✅ Login com JWT
- ✅ Refresh tokens automáticos
- ✅ Proteção de rotas
- ✅ RBAC (controle por roles)
- ✅ Logout

### Interface
- ✅ Layout responsivo
- ✅ Sidebar com navegação
- ✅ Dashboard
- ✅ Notificações (toast)
- ✅ Loading states
- ✅ Error handling

---

## 🎯 Próximos Passos

Os seguintes módulos estão prontos para implementação:

1. **Fila de Atendimento** ⭐ (Prioridade)
   - Sistema de senhas (N, P, U)
   - Chamada por voz
   - Painel de display público

2. **Agendamentos**
   - Calendário visual
   - Gestão de consultas

3. **Atendimento Médico**
   - Prontuário eletrônico
   - Prescrições

4. **Farmácia**
   - Controle de estoque
   - Medicamentos

---

**Sistema Base Completo e Funcionando! 🎉**

Para dúvidas, consulte:
- [README.md](./README.md) - Documentação completa
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Arquitetura técnica
- [NEXT_STEPS.md](./NEXT_STEPS.md) - Próximos passos
