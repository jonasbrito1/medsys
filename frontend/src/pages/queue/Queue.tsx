import { useState, useEffect } from 'react';
import {
  Plus,
  Phone,
  Clock,
  CheckCircle,
  XCircle,
  Users,
  AlertCircle,
  Play,
  Check
} from 'lucide-react';
import toast from 'react-hot-toast';
import { queueService, QueueTicket, QueueStatistics } from '../../services/queueService';
import { patientsService, Patient } from '../../services/patientsService';
import { useWebSocket } from '../../hooks/useWebSocket';
import { announceTicket } from '../../utils/speechSynthesis';
import { formatTime, formatDuration } from '../../utils/dateFormat';
import { useAuthStore } from '../../store/authStore';

export default function Queue() {
  console.log('🎯 Componente Queue renderizado!');

  const { user } = useAuthStore();
  const [statistics, setStatistics] = useState<QueueStatistics | null>(null);
  const [waitingQueue, setWaitingQueue] = useState<QueueTicket[]>([]);
  const [activeTickets, setActiveTickets] = useState<QueueTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCallNextModal, setShowCallNextModal] = useState(false);

  // Create ticket modal states
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [ticketType, setTicketType] = useState<'N' | 'P' | 'U'>('N');
  const [observations, setObservations] = useState('');
  const [creating, setCreating] = useState(false);

  // Call next modal states
  const [deskNumber, setDeskNumber] = useState<number>(1);
  const [calling, setCalling] = useState(false);

  // WebSocket connection
  const socket = useWebSocket();

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  // WebSocket event listeners
  useEffect(() => {
    if (!socket) return;

    socket.on('ticket-created', () => {
      loadData();
    });

    socket.on('ticket-called', (ticket: QueueTicket) => {
      loadData();
      announceTicket(ticket.ticketNumber, ticket.deskNumber!);
    });

    socket.on('ticket-service-started', () => {
      loadData();
    });

    socket.on('ticket-completed', () => {
      loadData();
    });

    socket.on('ticket-cancelled', () => {
      loadData();
    });

    socket.on('ticket-updated', () => {
      loadData();
    });

    return () => {
      socket.off('ticket-created');
      socket.off('ticket-called');
      socket.off('ticket-service-started');
      socket.off('ticket-completed');
      socket.off('ticket-cancelled');
      socket.off('ticket-updated');
    };
  }, [socket]);

  // Search patients
  useEffect(() => {
    if (searchTerm.length >= 2) {
      searchPatients();
    } else {
      setPatients([]);
    }
  }, [searchTerm]);

  const searchPatients = async () => {
    try {
      const response = await patientsService.getAll({ search: searchTerm, limit: 10 });
      setPatients(response.data);
    } catch (error) {
      console.error('Erro ao buscar pacientes:', error);
    }
  };

  const loadData = async () => {
    try {
      console.log('🔄 Carregando dados da fila...');
      setError(null);
      const [stats, waiting, active] = await Promise.all([
        queueService.getStatistics(),
        queueService.getWaitingQueue(),
        queueService.getActiveTickets(),
      ]);
      console.log('✅ Dados carregados:', { stats, waiting: waiting.length, active: active.length });
      setStatistics(stats);
      setWaitingQueue(waiting);
      setActiveTickets(active);
    } catch (error: any) {
      console.error('❌ Erro ao carregar dados:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro ao carregar dados da fila';
      setError(errorMessage);

      // Definir valores vazios para evitar erros de renderização
      setStatistics({
        totalToday: 0,
        waiting: 0,
        called: 0,
        inService: 0,
        completed: 0,
        cancelled: 0,
        byType: [],
      });
      setWaitingQueue([]);
      setActiveTickets([]);
    } finally {
      setLoading(false);
      console.log('✅ Loading finalizado, renderizando componente...');
    }
  };

  const handleCreateTicket = async () => {
    if (!selectedPatient) {
      toast.error('Selecione um paciente');
      return;
    }

    setCreating(true);
    try {
      await queueService.createTicket({
        patientId: selectedPatient.id,
        ticketType,
        observations: observations || undefined,
      });
      toast.success('Senha criada com sucesso!');
      setShowCreateModal(false);
      resetCreateForm();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao criar senha');
    } finally {
      setCreating(false);
    }
  };

  const handleCallNext = async () => {
    if (!user?.id) {
      toast.error('Usuário não identificado');
      return;
    }

    setCalling(true);
    try {
      const ticket = await queueService.callNext({
        deskNumber,
        attendedBy: user.id,
      });
      toast.success(`Senha ${ticket.ticketNumber} chamada para o Guichê ${deskNumber}!`);
      setShowCallNextModal(false);

      // Tocar o anúncio de voz em PT-BR
      announceTicket(ticket.ticketNumber, deskNumber);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao chamar próxima senha');
    } finally {
      setCalling(false);
    }
  };

  const handleStartService = async (ticketId: string) => {
    try {
      await queueService.startService(ticketId);
      toast.success('Atendimento iniciado!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao iniciar atendimento');
    }
  };

  const handleCompleteService = async (ticketId: string) => {
    try {
      await queueService.completeService(ticketId);
      toast.success('Atendimento concluído!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao concluir atendimento');
    }
  };

  const handleCancelTicket = async (ticketId: string) => {
    if (!confirm('Tem certeza que deseja cancelar esta senha?')) return;

    try {
      await queueService.cancelTicket(ticketId);
      toast.success('Senha cancelada!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao cancelar senha');
    }
  };

  const resetCreateForm = () => {
    setSelectedPatient(null);
    setSearchTerm('');
    setTicketType('N');
    setObservations('');
    setPatients([]);
  };

  const getTicketTypeColor = (type: string) => {
    switch (type) {
      case 'U':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'P':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const getTicketTypeName = (type: string) => {
    switch (type) {
      case 'U':
        return 'Urgência';
      case 'P':
        return 'Preferencial';
      default:
        return 'Normal';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CALLED':
        return 'bg-blue-100 text-blue-700';
      case 'IN_SERVICE':
        return 'bg-green-100 text-green-700';
      case 'COMPLETED':
        return 'bg-gray-100 text-gray-700';
      case 'CANCELLED':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-yellow-100 text-yellow-700';
    }
  };

  const getStatusName = (status: string) => {
    switch (status) {
      case 'WAITING':
        return 'Aguardando';
      case 'CALLED':
        return 'Chamada';
      case 'IN_SERVICE':
        return 'Em Atendimento';
      case 'COMPLETED':
        return 'Concluída';
      case 'CANCELLED':
        return 'Cancelada';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Fila de Atendimento</h1>
          <p className="text-gray-600 mt-1">Gerencie as senhas e chamadas</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowCallNextModal(true)}
            disabled={waitingQueue.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Phone className="w-5 h-5" />
            Chamar Próxima
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="w-5 h-5" />
            Nova Senha
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3 flex-1">
              <h3 className="text-sm font-medium text-red-800">Erro ao carregar dados</h3>
              <p className="mt-1 text-sm text-red-700">{error}</p>
              <button
                onClick={loadData}
                className="mt-2 text-sm font-medium text-red-800 hover:text-red-900 underline"
              >
                Tentar novamente
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Hoje</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {statistics?.totalToday || 0}
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Aguardando</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">
                {statistics?.waiting || 0}
              </p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Em Atendimento</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {statistics?.inService || 0}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <AlertCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Concluídas</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {statistics?.completed || 0}
              </p>
            </div>
            <div className="bg-gray-100 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6 text-gray-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Queue Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Waiting Queue */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Fila de Espera ({waitingQueue.length})
          </h2>
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {waitingQueue.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Nenhuma senha aguardando</p>
            ) : (
              waitingQueue.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-16 h-16 rounded-lg flex items-center justify-center font-bold text-lg border-2 ${getTicketTypeColor(
                        ticket.ticketType
                      )}`}
                    >
                      {ticket.ticketNumber}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {ticket.patient?.fullName}
                      </p>
                      <p className="text-sm text-gray-600">
                        {getTicketTypeName(ticket.ticketType)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Criada às {formatTime(ticket.createdAt)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleCancelTicket(ticket.id)}
                    className="text-red-600 hover:text-red-700 transition"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Active Tickets */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Senhas Ativas ({activeTickets.length})
          </h2>
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {activeTickets.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Nenhuma senha ativa</p>
            ) : (
              activeTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-14 h-14 rounded-lg flex items-center justify-center font-bold border-2 ${getTicketTypeColor(
                          ticket.ticketType
                        )}`}
                      >
                        {ticket.ticketNumber}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {ticket.patient?.fullName}
                        </p>
                        <p className="text-sm text-gray-600">
                          Guichê {ticket.deskNumber}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        ticket.status
                      )}`}
                    >
                      {getStatusName(ticket.status)}
                    </span>
                  </div>

                  {ticket.observations && (
                    <p className="text-sm text-gray-600 mb-3">
                      {ticket.observations}
                    </p>
                  )}

                  <div className="flex gap-2">
                    {ticket.status === 'CALLED' && (
                      <button
                        onClick={() => handleStartService(ticket.id)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
                      >
                        <Play className="w-4 h-4" />
                        Iniciar
                      </button>
                    )}
                    {ticket.status === 'IN_SERVICE' && (
                      <button
                        onClick={() => handleCompleteService(ticket.id)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition"
                      >
                        <Check className="w-4 h-4" />
                        Concluir
                      </button>
                    )}
                    <button
                      onClick={() => handleCancelTicket(ticket.id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition"
                    >
                      <XCircle className="w-4 h-4" />
                      Cancelar
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Nova Senha</h2>

            <div className="space-y-4">
              {/* Patient Search */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Paciente
                </label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Digite o nome ou CPF..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {patients.length > 0 && (
                  <div className="mt-2 border border-gray-200 rounded-lg max-h-40 overflow-y-auto">
                    {patients.map((patient) => (
                      <button
                        key={patient.id}
                        onClick={() => {
                          setSelectedPatient(patient);
                          setSearchTerm(patient.fullName);
                          setPatients([]);
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 last:border-0"
                      >
                        <p className="font-medium text-gray-900">
                          {patient.fullName}
                        </p>
                        <p className="text-sm text-gray-600">{patient.cpf}</p>
                      </button>
                    ))}
                  </div>
                )}
                {selectedPatient && (
                  <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                    <p className="font-medium text-blue-900">
                      {selectedPatient.fullName}
                    </p>
                    <p className="text-sm text-blue-700">{selectedPatient.cpf}</p>
                  </div>
                )}
              </div>

              {/* Ticket Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Senha
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setTicketType('N')}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      ticketType === 'N'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Normal
                  </button>
                  <button
                    onClick={() => setTicketType('P')}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      ticketType === 'P'
                        ? 'bg-yellow-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Preferencial
                  </button>
                  <button
                    onClick={() => setTicketType('U')}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      ticketType === 'U'
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Urgência
                  </button>
                </div>
              </div>

              {/* Observations */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Observações (opcional)
                </label>
                <textarea
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Adicione observações relevantes..."
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  resetCreateForm();
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateTicket}
                disabled={creating || !selectedPatient}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creating ? 'Criando...' : 'Criar Senha'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Call Next Modal */}
      {showCallNextModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Chamar Próxima Senha</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número do Guichê
                </label>
                <input
                  type="number"
                  min="1"
                  max="99"
                  value={deskNumber}
                  onChange={(e) => setDeskNumber(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-900">
                  A próxima senha na fila será chamada para o Guichê {deskNumber}
                </p>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowCallNextModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleCallNext}
                disabled={calling}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {calling ? 'Chamando...' : 'Chamar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
