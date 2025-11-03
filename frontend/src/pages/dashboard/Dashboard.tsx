import { useState, useEffect } from 'react';
import { Users, Calendar, Clock, TrendingUp } from 'lucide-react';
import { queueService, QueueStatistics } from '../../services/queueService';
import { useWebSocket } from '../../hooks/useWebSocket';

export default function Dashboard() {
  const [queueStats, setQueueStats] = useState<QueueStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // WebSocket connection for real-time updates
  const socket = useWebSocket();

  // Load queue statistics
  useEffect(() => {
    loadQueueStats();
  }, []);

  // Listen to queue updates via WebSocket
  useEffect(() => {
    if (!socket) return;

    const handleQueueUpdate = () => {
      loadQueueStats();
    };

    socket.on('ticket-created', handleQueueUpdate);
    socket.on('ticket-called', handleQueueUpdate);
    socket.on('ticket-service-started', handleQueueUpdate);
    socket.on('ticket-completed', handleQueueUpdate);
    socket.on('ticket-cancelled', handleQueueUpdate);

    return () => {
      socket.off('ticket-created', handleQueueUpdate);
      socket.off('ticket-called', handleQueueUpdate);
      socket.off('ticket-service-started', handleQueueUpdate);
      socket.off('ticket-completed', handleQueueUpdate);
      socket.off('ticket-cancelled', handleQueueUpdate);
    };
  }, [socket]);

  const loadQueueStats = async () => {
    try {
      setError(null);
      const stats = await queueService.getStatistics();
      setQueueStats(stats);
    } catch (error: any) {
      console.error('Erro ao carregar estatísticas:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro ao carregar estatísticas da fila';
      setError(errorMessage);
      // Definir stats vazias para evitar erros de renderização
      setQueueStats({
        totalToday: 0,
        waiting: 0,
        called: 0,
        inService: 0,
        completed: 0,
        cancelled: 0,
        byType: [],
      });
    } finally {
      setLoading(false);
    }
  };

  // Helper to get count by type
  const getCountByType = (type: string): number => {
    if (!queueStats?.byType) return 0;
    const found = queueStats.byType.find((item) => item.type === type);
    return found ? found.count : 0;
  };

  const stats = [
    {
      label: 'Senhas Hoje',
      value: loading ? '...' : (queueStats?.totalToday || 0).toString(),
      change: '+12%',
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      label: 'Aguardando',
      value: loading ? '...' : (queueStats?.waiting || 0).toString(),
      change: 'Em tempo real',
      icon: Clock,
      color: 'bg-yellow-500',
      changeColor: 'text-yellow-600',
    },
    {
      label: 'Em Atendimento',
      value: loading ? '...' : (queueStats?.inService || 0).toString(),
      change: 'Ativo agora',
      icon: Calendar,
      color: 'bg-green-500',
      changeColor: 'text-green-600',
    },
    {
      label: 'Concluídas',
      value: loading ? '...' : (queueStats?.completed || 0).toString(),
      change: `${queueStats?.averageWaitTime ? Math.round(queueStats.averageWaitTime) + 'min médio' : 'Calculando...'}`,
      icon: TrendingUp,
      color: 'bg-cyan-500',
      changeColor: 'text-cyan-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Visão Geral</h1>
        <p className="text-gray-600 mt-1">Acompanhamento em tempo real do sistema</p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <h3 className="text-sm font-medium text-red-800">Erro ao carregar dados</h3>
              <p className="mt-1 text-sm text-red-700">{error}</p>
              <button
                onClick={loadQueueStats}
                className="mt-2 text-sm font-medium text-red-800 hover:text-red-900 underline"
              >
                Tentar novamente
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                <p className={`text-sm mt-2 ${stat.changeColor || 'text-green-600'}`}>
                  {stat.change}
                </p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Próximos Agendamentos */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Próximos Agendamentos
          </h2>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div>
                  <p className="font-medium text-gray-900">Paciente {i}</p>
                  <p className="text-sm text-gray-600">Dr. João Silva</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {10 + i}:00
                  </p>
                  <p className="text-xs text-gray-600">Cardiologia</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Estatísticas da Fila */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Estatísticas da Fila
          </h2>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-blue-900">Senhas Normais</p>
                <p className="text-2xl font-bold text-blue-600">
                  {loading ? '...' : getCountByType('N')}
                </p>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{
                    width: queueStats?.totalToday
                      ? `${(getCountByType('N') / queueStats.totalToday) * 100}%`
                      : '0%',
                  }}
                ></div>
              </div>
            </div>

            <div className="p-4 bg-yellow-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-yellow-900">Senhas Preferenciais</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {loading ? '...' : getCountByType('P')}
                </p>
              </div>
              <div className="w-full bg-yellow-200 rounded-full h-2">
                <div
                  className="bg-yellow-600 h-2 rounded-full transition-all"
                  style={{
                    width: queueStats?.totalToday
                      ? `${(getCountByType('P') / queueStats.totalToday) * 100}%`
                      : '0%',
                  }}
                ></div>
              </div>
            </div>

            <div className="p-4 bg-red-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-red-900">Senhas de Urgência</p>
                <p className="text-2xl font-bold text-red-600">
                  {loading ? '...' : getCountByType('U')}
                </p>
              </div>
              <div className="w-full bg-red-200 rounded-full h-2">
                <div
                  className="bg-red-600 h-2 rounded-full transition-all"
                  style={{
                    width: queueStats?.totalToday
                      ? `${(getCountByType('U') / queueStats.totalToday) * 100}%`
                      : '0%',
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
