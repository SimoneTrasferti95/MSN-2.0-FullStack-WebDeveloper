import { io, Socket } from 'socket.io-client';

console.log('FILE AVVIATO');

type RoomEvent = {
  roomId: number;
};

type MessageEvent = {
  roomId: number;
  content: string;
};

const socket: Socket = io(
  'http://localhost:3000',
  {
    transports: ['websocket'],

    auth: {
      token:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoibWFyaW9AZXhhbXBsZS5jb20iLCJyb2xlIjoiVVNFUiIsImlhdCI6MTc3ODA4NzUzNCwiZXhwIjoxNzc4NjkyMzM0fQ.VTHc7iNn63D3nHl-uqLPVzXamsiMCaapxz5SDDoqAmw',
    },
  }
);

socket.on(
  'connect',
  (): void => {
    console.log(
      'CONNESSO'
    );

    socket.emit(
      'join-room',
      1
    );

    socket.emit(
      'send-message',
      {
        roomId: 1,
        content:
          'ciao test',
      }
    );

    socket.emit(
      'typing-start',
      {
        roomId: 1,
      }
    );
  }
);

socket.on(
  'joined-room',
  (data: RoomEvent) => {
    console.log(
      'JOIN ROOM:',
      data
    );
  }
);

socket.on(
  'new-message',
  (data: MessageEvent) => {
    console.log(
      'NEW MESSAGE:',
      data
    );
  }
);

socket.on(
  'user-typing',
  (data: unknown) => {
    console.log(
      'USER TYPING:',
      data
    );
  }
);

socket.on(
  'error-message',
  (data: string) => {
    console.log(
      'ERRORE:',
      data
    );
  }
);

socket.on(
  'connect_error',
  (err: Error) => {
    console.log(
      'CONNECT ERROR:',
      err.message
    );
  }
);