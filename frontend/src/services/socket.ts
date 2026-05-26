import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket: Socket | null = null;

export const initSocket = (token?: string): Socket => {
  if (socket) {
    return socket;
  }

  socket = io(SOCKET_URL, {
    auth: {
      token: token || localStorage.getItem('authToken') || '',
    },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket?.id);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });

  return socket;
};

export const getSocket = (): Socket | null => {
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinChat = (bookingId: string) => {
  const s = getSocket();
  if (s) {
    s.emit('join-chat', bookingId);
  }
};

export const leaveChat = (bookingId: string) => {
  const s = getSocket();
  if (s) {
    s.emit('leave-chat', bookingId);
  }
};

export const sendMessage = (bookingId: string, message: string) => {
  const s = getSocket();
  if (s) {
    s.emit('send-message', { bookingId, message });
  }
};

export const onReceiveMessage = (callback: (data: any) => void) => {
  const s = getSocket();
  if (s) {
    s.on('receive-message', callback);
  }
};
