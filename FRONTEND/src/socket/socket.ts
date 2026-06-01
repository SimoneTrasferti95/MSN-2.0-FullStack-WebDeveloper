import { io } from 'socket.io-client';

export const createSocket = () => {
  const token = localStorage.getItem('msn_token');

  return io('http://localhost:3000', {
    transports: ['websocket'],
    auth: {
      token
    }
  });
};