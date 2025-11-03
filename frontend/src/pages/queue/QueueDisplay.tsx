import { useState, useEffect } from 'react';
import { Clock as ClockIcon } from 'lucide-react';
import { queueService, QueueTicket } from '../../services/queueService';
import { useWebSocket } from '../../hooks/useWebSocket';
import { announceTicket } from '../../utils/speechSynthesis';

export default function QueueDisplay() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [calledTickets, setCalledTickets] = useState<QueueTicket[]>([]);
  const [waitingQueue, setWaitingQueue] = useState<QueueTicket[]>([]);
  const [lastAnnouncedTicket, setLastAnnouncedTicket] = useState<string | null>(null);

  // WebSocket connection
  const socket = useWebSocket();

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Load initial data and refresh every 5 seconds
  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  // WebSocket event listeners
  useEffect(() => {
    if (!socket) return;

    socket.on('ticket-created', () => {
      loadData();
    });

    socket.on('ticket-called', (ticket: QueueTicket) => {
      loadData();
      // Announce ticket if not already announced
      if (lastAnnouncedTicket !== ticket.ticketNumber) {
        announceTicket(ticket.ticketNumber, ticket.deskNumber!);
        setLastAnnouncedTicket(ticket.ticketNumber);
      }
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

    return () => {
      socket.off('ticket-created');
      socket.off('ticket-called');
      socket.off('ticket-service-started');
      socket.off('ticket-completed');
      socket.off('ticket-cancelled');
    };
  }, [socket, lastAnnouncedTicket]);

  const loadData = async () => {
    try {
      const [active, waiting] = await Promise.all([
        queueService.getActiveTickets(),
        queueService.getWaitingQueue(),
      ]);

      // Filter only CALLED tickets for display
      const called = active.filter((t) => t.status === 'CALLED');
      setCalledTickets(called);
      setWaitingQueue(waiting.slice(0, 10)); // Show first 10 waiting
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: 'America/Sao_Paulo',
    }).format(date);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      timeZone: 'America/Sao_Paulo',
    }).format(date);
  };

  const getTicketTypeColor = (type: string) => {
    switch (type) {
      case 'U':
        return 'bg-red-500 border-red-600';
      case 'P':
        return 'bg-yellow-500 border-yellow-600';
      default:
        return 'bg-blue-500 border-blue-600';
    }
  };

  const getTicketTypeColorText = (type: string) => {
    switch (type) {
      case 'U':
        return 'text-red-400';
      case 'P':
        return 'text-yellow-400';
      default:
        return 'text-blue-400';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 shadow-lg">
        <div className="container mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-1">
                Painel de Senhas
              </h1>
              <p className="text-gray-400 text-lg">{formatDate(currentTime)}</p>
            </div>
            <div className="flex items-center gap-3 bg-gray-700 px-6 py-3 rounded-xl">
              <ClockIcon className="w-8 h-8 text-blue-400" />
              <span className="text-5xl font-bold font-mono">
                {formatTime(currentTime)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-8 py-8">
        {/* Currently Called Tickets */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-6">
            Senhas Chamadas
          </h2>

          {calledTickets.length === 0 ? (
            <div className="bg-gray-800 rounded-2xl border-2 border-gray-700 p-16 text-center">
              <p className="text-gray-400 text-2xl">
                Nenhuma senha sendo chamada no momento
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {calledTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border-2 border-gray-700 p-8 shadow-2xl transform hover:scale-105 transition-transform duration-300 animate-pulse-slow"
                >
                  <div className="text-center">
                    <p className="text-gray-400 text-lg mb-2">Senha</p>
                    <div
                      className={`inline-flex items-center justify-center w-32 h-32 rounded-2xl border-4 ${getTicketTypeColor(
                        ticket.ticketType
                      )} shadow-lg mb-4`}
                    >
                      <span className="text-6xl font-bold text-white">
                        {ticket.ticketNumber}
                      </span>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-700">
                      <p className="text-gray-400 text-xl mb-2">Guichê</p>
                      <p className="text-7xl font-bold text-green-400">
                        {ticket.deskNumber}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Waiting Queue Preview */}
        <div>
          <h2 className="text-3xl font-bold text-white mb-6">
            Próximas Senhas
          </h2>

          {waitingQueue.length === 0 ? (
            <div className="bg-gray-800 rounded-2xl border-2 border-gray-700 p-12 text-center">
              <p className="text-gray-400 text-xl">
                Nenhuma senha aguardando
              </p>
            </div>
          ) : (
            <div className="bg-gray-800 rounded-2xl border-2 border-gray-700 p-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {waitingQueue.map((ticket, index) => (
                  <div
                    key={ticket.id}
                    className="bg-gray-900 rounded-xl border border-gray-700 p-6 text-center hover:border-gray-500 transition-colors"
                    style={{
                      animation: `fadeIn 0.5s ease-in-out ${index * 0.1}s both`,
                    }}
                  >
                    <div
                      className={`inline-flex items-center justify-center w-20 h-20 rounded-xl border-2 ${getTicketTypeColor(
                        ticket.ticketType
                      )} mb-3`}
                    >
                      <span className="text-3xl font-bold text-white">
                        {ticket.ticketNumber}
                      </span>
                    </div>
                    <p
                      className={`text-sm font-medium ${getTicketTypeColorText(
                        ticket.ticketType
                      )}`}
                    >
                      {ticket.ticketType === 'U'
                        ? 'Urgência'
                        : ticket.ticketType === 'P'
                        ? 'Preferencial'
                        : 'Normal'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center">
          <p className="text-gray-500 text-lg">
            Aguarde ser chamado e dirija-se ao guichê indicado
          </p>
        </div>
      </div>

      {/* Custom animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse-slow {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.95;
            transform: scale(1.02);
          }
        }

        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
