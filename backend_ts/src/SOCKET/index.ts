import { Server } from 'socket.io';

import socketAuth from './auth.socket';
import setupPresenceSocket from './presence.socket';
import setupChatSocket from './chat.socket';
import setupWebRTCSocket from './webrtc.socket';

import { AuthSocket } from './socket.types';

const setupSocket = (io: Server): void => {
  io.use(socketAuth);

  io.on('connection', (socket) => {
    const authSocket = socket as AuthSocket;

    console.log(
      `Utente connesso: ${authSocket.user?.email}`
    );

    setupPresenceSocket(io, authSocket);
    setupChatSocket(io, authSocket);
    setupWebRTCSocket(io, authSocket);
  });
};

export default setupSocket;