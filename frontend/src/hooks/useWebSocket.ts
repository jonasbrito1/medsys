import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export const useWebSocket = () => {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    // Usar variável de ambiente para a URL do WebSocket
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4050/api';
    const wsUrl = apiUrl.replace('/api', ''); // Remove /api da URL para WebSocket

    console.log('🔌 Conectando WebSocket em:', wsUrl);
    const socketInstance = io(wsUrl, {
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketInstance.on('connect', () => {
      console.log('✅ WebSocket conectado');
      socketInstance.emit('join-queue');
    });

    socketInstance.on('connect_error', (error) => {
      console.error('❌ Erro de conexão WebSocket:', error);
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('🔌 WebSocket desconectado:', reason);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  return socket;
};
