# 🔌 Portas Configuradas - MedSys

## ⚠️ Portas Ajustadas Para Evitar Conflitos

As portas foram configuradas para não conflitar com outros projetos (easycompliance).

### 🌐 URLs e Portas

| Serviço | Porta | URL | Status |
|---------|-------|-----|--------|
| **Backend API** | `4050` | http://localhost:4050/api | ✅ Rodando |
| **Frontend** | `5174` | http://localhost:5174 | ✅ Rodando |
| **PostgreSQL** | `5434` | localhost:5434 | ✅ Rodando |
| **Redis** | `6382` | localhost:6382 | ✅ Rodando |
| **Health Check** | `4050` | http://localhost:4050/health | ✅ Ativo |

---

## 🔐 Credenciais de Acesso

### Aplicação Web
```
URL: http://localhost:5174
Email: admin@hospital.com
Senha: senha123
```

### PostgreSQL
```
Host: localhost
Port: 5434
Database: hospital_db
User: admin
Password: secret123
```

### Redis
```
Host: localhost
Port: 6382
Password: (nenhuma)
```

---

## 📁 Arquivos de Configuração

### Backend (.env)
```env
PORT=4050
DATABASE_URL=postgresql://admin:secret123@localhost:5434/hospital_db
REDIS_PORT=6382
CORS_ORIGIN=http://localhost:5174
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:4050/api
```

### Docker Compose
```yaml
postgres:
  ports:
    - '5434:5432'

redis:
  ports:
    - '6382:6379'

backend:
  ports:
    - '4050:4050'
  environment:
    PORT: 4050

frontend:
  ports:
    - '5174:5174'
```

---

## 🚀 Como Iniciar

### Containers Docker (já rodando)
```bash
# PostgreSQL e Redis já estão rodando
docker ps | grep medsys

# Se precisar reiniciar
docker-compose restart postgres redis
```

### Backend (já rodando)
```bash
cd backend
npm run dev

# Rodando em: http://localhost:4050
```

### Frontend (já rodando)
```bash
cd frontend
npm run dev

# Rodando em: http://localhost:5174
```

---

## ✅ Status dos Serviços

Execute para verificar:

```bash
# Verificar containers
docker ps --filter "name=medsys"

# Testar backend
curl http://localhost:4050/health

# Testar PostgreSQL
docker exec -it medsys-postgres psql -U admin -d hospital_db -c "SELECT COUNT(*) FROM patients;"

# Testar Redis
docker exec -it medsys-redis redis-cli -p 6379 ping
```

---

## 🔧 Resolver Conflitos de Porta

Se alguma porta ainda estiver em conflito:

### Windows
```powershell
# Ver processo usando a porta
netstat -ano | findstr :4050

# Matar processo
taskkill /PID <PID> /F
```

### Linux/Mac
```bash
# Ver processo usando a porta
lsof -ti:4050

# Matar processo
lsof -ti:4050 | xargs kill -9
```

---

## 📝 Changelog de Portas

### Portas Originais (Conflitantes)
- Backend: ~~3000~~ → **4050** ✅
- Frontend: ~~5173~~ → **5174** ✅
- PostgreSQL: ~~5432~~ → **5434** ✅
- Redis: ~~6379~~ → **6382** ✅

### Motivo das Mudanças
Todas as portas originais estavam em uso por outros projetos (principalmente easycompliance).

---

## 🎯 Próximos Passos

1. ✅ Backend rodando
2. ✅ Frontend rodando
3. ✅ Banco de dados configurado
4. ✅ Dados de teste inseridos
5. ✅ Login funcionando
6. ✅ Módulo de Pacientes completo

**Agora você pode:**
- Acessar http://localhost:5174
- Fazer login e testar o sistema
- Criar, editar e listar pacientes
- Desenvolver novos módulos (Fila, Agendamentos, etc.)

---

**Última atualização:** 23/10/2025 14:22
**Status:** ✅ Sistema 100% funcional
