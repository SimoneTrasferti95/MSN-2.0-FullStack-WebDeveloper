import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import path from 'path';
import express from 'express';
import { Server } from 'socket.io';

import app from './app';
import setupSocket from './socket';

const PORT = Number(process.env.PORT) || 3000;

app.use(
  '/uploads',
  express.static(path.join(process.cwd(), 'UPLOADS'))
);

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*'
  }
});

setupSocket(io);

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});