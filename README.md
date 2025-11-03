# 🏥 Healthix - Sistema de Gestão Hospitalar Inteligente

<div align="center">

**Gestão Inteligente, Atendimento Humano**

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

</div>

Sistema ERP completo para gestão hospitalar com foco em atendimento, fila inteligente com chamada por voz, prontuário eletrônico e gestão administrativa.

## 📋 Índice

- [Características](#-características)
- [Tecnologias](#-tecnologias)
- [Pré-requisitos](#-pré-requisitos)
- [Instalação](#-instalação)
- [Uso](#-uso)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Módulos](#-módulos)
- [API Endpoints](#-api-endpoints)
- [Desenvolvimento](#-desenvolvimento)
- [Deploy](#-deploy)

## ✨ Características

### Principais Funcionalidades

- 🔐 **Autenticação e Autorização**
  - Login seguro com JWT
  - Controle de acesso baseado em roles (RBAC)
  - Refresh tokens automáticos
  - Auditoria completa de acessos

- 👥 **Gestão de Pacientes**
  - Cadastro completo com dados pessoais
  - Prontuário Eletrônico do Paciente (PEP)
  - Histórico médico
  - Documentos anexos

- 📅 **Agendamentos**
  - Agenda médica por especialidade
  - Confirmação de consultas
  - Lembretes automáticos
  - Lista de espera

- 🎫 **Fila de Atendimento** ⭐
  - Sistema de senhas (Normal, Preferencial, Urgência)
  - **Chamada por voz** (Web Speech API)
  - Painel de display público em tempo real
  - Triagem com classificação de risco
  - WebSocket para atualizações instantâneas

- 🩺 **Atendimento Médico**
  - Anamnese digital
  - Exame físico
  - Diagnóstico (CID-10)
  - Prescrições médicas
  - Solicitação de exames

- 💊 **Farmácia**
  - Controle de estoque
  - Gestão de medicamentos
  - Controle de lote e validade
  - Dispensação controlada

- 🔬 **Laboratório**
  - Registro de exames
  - Laudos digitais
  - Upload de resultados
  - Integração com equipamentos

- 💰 **Faturamento**
  - Geração de faturas
  - Controle de pagamentos
  - Integração com convênios
  - Relatórios financeiros

- 📊 **Dashboards e Relatórios**
  - Indicadores em tempo real
  - Gráficos interativos
  - Exportação de dados
  - Business Intelligence

## 🛠 Tecnologias

### Backend
- **Node.js** 20+ com TypeScript
- **Express.js** - Framework web
- **Prisma ORM** - Database ORM
- **PostgreSQL** - Banco de dados principal
- **Redis** - Cache e sessões
- **Socket.io** - WebSocket para tempo real
- **JWT** - Autenticação
- **Zod** - Validação de dados
- **Winston** - Logging
- **Bull** - Filas de jobs

### Frontend
- **React** 18+ com TypeScript
- **Vite** - Build tool
- **Tailwind CSS** - Estilização
- **Zustand** - State management
- **React Router** - Roteamento
- **React Hook Form** - Formulários
- **Axios** - HTTP client
- **Socket.io Client** - WebSocket
- **Recharts** - Gráficos
- **Lucide React** - Ícones
- **React Hot Toast** - Notificações

### Infraestrutura
- **Docker** e **Docker Compose**
- **Nginx** - Reverse proxy
- **PostgreSQL** 15
- **Redis** 7

## 📦 Pré-requisitos

- Node.js 20 ou superior
- Docker e Docker Compose
- PostgreSQL 15 (se não usar Docker)
- Redis (se não usar Docker)

## 🚀 Instalação

### 1. Clonar o repositório

```bash
git clone <repository-url>
cd healthix
```

### 2. Configurar variáveis de ambiente

**Backend:**
```bash
cd backend
cp .env.example .env
# Editar .env com suas configurações
```

**Frontend:**
```bash
cd frontend
cp .env.example .env
# Editar .env com suas configurações
```

### 3. Instalar dependências

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 4. Configurar banco de dados

```bash
cd backend

# Gerar Prisma Client
npm run prisma:generate

# Executar migrations
npm run prisma:migrate

# Popular banco com dados de teste
npm run prisma:seed
```

## 💻 Uso

### Desenvolvimento (Local)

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

Acesse:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000/api
- Prisma Studio: `npm run prisma:studio` (no backend)

### Desenvolvimento (Docker)

```bash
# Subir todos os serviços
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar serviços
docker-compose down
```

### Credenciais Padrão

```
Email: admin@hospital.com
Senha: senha123
```

## 📁 Estrutura do Projeto

```
Healthix/
├── backend/
│   ├── src/
│   │   ├── modules/           # Módulos da aplicação
│   │   │   ├── auth/          # Autenticação
│   │   │   ├── patients/      # Pacientes
│   │   │   ├── appointments/  # Agendamentos
│   │   │   ├── queue/         # Fila de atendimento
│   │   │   ├── pharmacy/      # Farmácia
│   │   │   ├── laboratory/    # Laboratório
│   │   │   ├── billing/       # Faturamento
│   │   │   └── reports/       # Relatórios
│   │   ├── shared/            # Código compartilhado
│   │   │   ├── database/      # Prisma client
│   │   │   ├── middleware/    # Middlewares
│   │   │   ├── utils/         # Utilitários
│   │   │   └── types/         # Tipos TypeScript
│   │   ├── config/            # Configurações
│   │   └── server.ts          # Entry point
│   ├── prisma/
│   │   ├── schema.prisma      # Schema do banco
│   │   └── seed.ts            # Dados iniciais
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/        # Componentes React
│   │   │   ├── ui/            # Componentes de UI
│   │   │   ├── layout/        # Layout (Sidebar, Header)
│   │   │   ├── forms/         # Formulários
│   │   │   └── dashboard/     # Dashboard components
│   │   ├── pages/             # Páginas da aplicação
│   │   │   ├── dashboard/
│   │   │   ├── patients/
│   │   │   ├── appointments/
│   │   │   ├── queue/
│   │   │   ├── pharmacy/
│   │   │   ├── laboratory/
│   │   │   ├── billing/
│   │   │   └── reports/
│   │   ├── hooks/             # Custom hooks
│   │   ├── services/          # API services
│   │   ├── store/             # Zustand stores
│   │   ├── utils/             # Utilitários
│   │   ├── types/             # Tipos TypeScript
│   │   ├── App.tsx            # App principal
│   │   └── main.tsx           # Entry point
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml         # Docker Compose config
└── README.md
```

## 🔧 Módulos

### 1. Autenticação (`/api/auth`)
- `POST /login` - Login
- `POST /register` - Registro
- `POST /refresh` - Renovar token
- `POST /logout` - Logout
- `GET /me` - Obter usuário logado

### 2. Pacientes (`/api/patients`)
- `GET /` - Listar pacientes
- `GET /:id` - Obter paciente
- `POST /` - Criar paciente
- `PUT /:id` - Atualizar paciente
- `DELETE /:id` - Deletar paciente

### 3. Agendamentos (`/api/appointments`)
- `GET /` - Listar agendamentos
- `POST /` - Criar agendamento
- `PUT /:id` - Atualizar agendamento
- `DELETE /:id` - Cancelar agendamento

### 4. Fila de Atendimento (`/api/queue`)
- `POST /generate-ticket` - Gerar senha
- `GET /current` - Fila atual
- `POST /call-next` - Chamar próximo
- `POST /call-again` - Rechamar
- `PUT /:id/status` - Atualizar status
- WebSocket: `/ws/queue` - Updates em tempo real

### 5. Farmácia (`/api/pharmacy`)
- Gestão de medicamentos e estoque

### 6. Laboratório (`/api/laboratory`)
- Gestão de exames e laudos

### 7. Faturamento (`/api/billing`)
- Gestão financeira e cobranças

### 8. Relatórios (`/api/reports`)
- Dashboards e relatórios

## 🔨 Desenvolvimento

### Adicionar novo módulo

1. Criar estrutura no backend:
```bash
mkdir -p backend/src/modules/novo-modulo
cd backend/src/modules/novo-modulo
touch novo-modulo.service.ts
touch novo-modulo.controller.ts
touch novo-modulo.routes.ts
touch novo-modulo.validation.ts
```

2. Criar páginas no frontend:
```bash
mkdir -p frontend/src/pages/novo-modulo
cd frontend/src/pages/novo-modulo
touch NovoModulo.tsx
```

3. Adicionar rota no `server.ts` (backend)
4. Adicionar rota no `App.tsx` (frontend)
5. Adicionar item no menu do `Sidebar.tsx`

### Executar testes

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

### Lint e Format

```bash
# Backend
npm run lint
npm run format

# Frontend
npm run lint
```

## 🚢 Deploy

### Build para produção

**Backend:**
```bash
cd backend
npm run build
```

**Frontend:**
```bash
cd frontend
npm run build
```

### Docker Production

```bash
# Build das imagens
docker-compose build

# Subir em produção
docker-compose up -d

# Verificar logs
docker-compose logs -f
```

### Variáveis de Ambiente - Produção

Certifique-se de alterar:
- `JWT_SECRET` e `JWT_REFRESH_SECRET` (backend)
- `DATABASE_URL` (se não usar Docker)
- `CORS_ORIGIN` (URL do frontend em produção)
- Credenciais de serviços externos (SMS, Email, etc)

## 📚 Recursos Adicionais

### Banco de Dados

O schema do Prisma está em `backend/prisma/schema.prisma`.

Para modificar:
1. Editar `schema.prisma`
2. Executar `npm run prisma:migrate`
3. Verificar migrations em `backend/prisma/migrations/`

### WebSocket

O sistema usa Socket.io para updates em tempo real:
- Fila de atendimento
- Notificações
- Atualizações de status

### Sistema de Voz

A chamada por voz usa a Web Speech API do navegador. Para produção, considere:
- AWS Polly
- Google Text-to-Speech
- Azure Speech Services

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

MIT License - veja o arquivo LICENSE para detalhes

## 👥 Autores

- Desenvolvido como projeto de gestão hospitalar completo

## 🆘 Suporte

Para suporte, abra uma issue no GitHub ou entre em contato.

---

<div align="center">

**Healthix © 2025 - Gestão Inteligente, Atendimento Humano**

Sistema de Gestão Hospitalar Completo 🏥

Feito com ❤️ e ☕

</div>
