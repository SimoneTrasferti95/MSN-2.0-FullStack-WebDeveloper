import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

import type { Socket } from 'socket.io-client';

import type { User } from '../services/userService';
import {
  getRoomMessages,
  leaveRoom,
  uploadChatAudio,
  uploadChatImage,
  type Message,
  type Room
} from '../services/roomService';

import {
  createCallSession,
  endCallSession,
  type CallType
} from '../services/callService';

import { createSocket } from '../socket/socket';
import { useTheme } from '../context/ThemeContext';

import ChatHeader from './chat/ChatHeader';
import ChatMessages from './chat/ChatMessages';
import ChatInput from './chat/ChatInput';
import CallModal from './call/CallModal';

type ChatWindowProps = {
  selectedUser: User | null;
  selectedRoom: Room | null;
};

type IncomingCallData = {
  roomId: number;
  callId: string;
  dbCallId?: number | null;
  fromUserId: number;
  fromUsername: string;
  targetUserId: number | null;
  offer: RTCSessionDescriptionInit | null;
  type?: CallType;
};

const ChatWindow = ({ selectedUser, selectedRoom }: ChatWindowProps) => {
  const { isDark } = useTheme();

  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const [activeCallType, setActiveCallType] = useState<CallType | null>(null);
  const [activeCallId, setActiveCallId] = useState<string | null>(null);
  const [activeCallRoomId, setActiveCallRoomId] = useState<number | null>(null);
  const [activeDbCallId, setActiveDbCallId] = useState<number | null>(null);
  const [isCaller, setIsCaller] = useState(false);
  const [incomingOffer, setIncomingOffer] =
    useState<RTCSessionDescriptionInit | null>(null);

  const [incomingCall, setIncomingCall] = useState<IncomingCallData | null>(
    null
  );

  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const ringtoneRef = useRef<HTMLAudioElement | null>(null);

  const storedUser = localStorage.getItem('msn_user');
  const currentUser = storedUser ? JSON.parse(storedUser) : null;

  const stopRingtone = () => {
    if (!ringtoneRef.current) {
      return;
    }

    ringtoneRef.current.pause();
    ringtoneRef.current.currentTime = 0;
    ringtoneRef.current = null;
  };

  const playRingtone = () => {
    stopRingtone();

    const audio = new Audio(
      'https://actions.google.com/sounds/v1/alarms/phone_alerts_and_rings.ogg'
    );

    audio.loop = true;
    audio.volume = 0.55;

    ringtoneRef.current = audio;

    audio.play().catch(() => {
      console.log('Suoneria bloccata dal browser finché non interagisci');
    });
  };

  const triggerShake = () => {
    setIsShaking(true);

    window.setTimeout(() => {
      setIsShaking(false);
    }, 900);
  };

  useEffect(() => {
    const socket = createSocket();
    socketRef.current = socket;

    socket.on('new-message', (message: Message) => {
      setMessages((prevMessages) => {
        const alreadyExists = prevMessages.some(
          (item) => item.id === message.id
        );

        if (alreadyExists) {
          return prevMessages;
        }

        return [...prevMessages, message];
      });
    });

    socket.on('user-typing', (data: { username: string }) => {
      setTypingUser(data.username);
    });

    socket.on('user-stop-typing', () => {
      setTypingUser(null);
    });

    socket.on('nudge-received', () => {
      triggerShake();
    });

    socket.on('messages-delivered', (data: { roomId: number }) => {
      setMessages((prevMessages) =>
        prevMessages.map((message) =>
          message.roomId === data.roomId && message.status === 'SENT'
            ? { ...message, status: 'DELIVERED' }
            : message
        )
      );
    });

    socket.on('messages-read', (data: { roomId: number }) => {
      setMessages((prevMessages) =>
        prevMessages.map((message) =>
          message.roomId === data.roomId
            ? { ...message, status: 'READ' }
            : message
        )
      );
    });

    socket.on('incoming-call', (data: IncomingCallData) => {
      if (data.fromUserId === currentUser?.id) {
        return;
      }

      if (!data.offer) {
        return;
      }

      if (activeCallId || incomingCall) {
        return;
      }

      setIncomingCall(data);
      playRingtone();
    });

    socket.on('call-user-joined', (data) => {
      console.log('Utente entrato in chiamata:', data);
    });

    socket.on('call-ended', (data) => {
      console.log('Chiamata terminata:', data);

      stopRingtone();

      setIncomingCall(null);
      setActiveCallType(null);
      setActiveCallId(null);
      setActiveCallRoomId(null);
      setActiveDbCallId(null);
      setIncomingOffer(null);
      setIsCaller(false);
    });

    socket.on('error-message', (message: string) => {
      console.log('Socket error:', message);
    });

    return () => {
      stopRingtone();
      socket.disconnect();
    };
  }, [currentUser?.id, activeCallId, incomingCall]);

  useEffect(() => {
    const loadMessages = async () => {
      if (!selectedRoom) {
        setMessages([]);
        return;
      }

      try {
        setIsLoadingMessages(true);

        const data = await getRoomMessages(selectedRoom.id);
        setMessages(data);

        socketRef.current?.emit('join-room', selectedRoom.id);

        socketRef.current?.emit('mark-room-read', {
          roomId: selectedRoom.id
        });
      } finally {
        setIsLoadingMessages(false);
      }
    };

    loadMessages();
  }, [selectedRoom]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  }, [messages, typingUser]);

  const handleAcceptIncomingCall = () => {
    if (!incomingCall) {
      return;
    }

    stopRingtone();

    setActiveCallType(incomingCall.type || 'VIDEO');
    setActiveCallId(incomingCall.callId);
    setActiveCallRoomId(incomingCall.roomId);
    setActiveDbCallId(incomingCall.dbCallId || null);
    setIncomingOffer(incomingCall.offer);
    setIsCaller(false);

    socketRef.current?.emit('join-call', {
      roomId: incomingCall.roomId,
      callId: incomingCall.callId
    });

    setIncomingCall(null);
  };

  const handleRejectIncomingCall = () => {
    if (!incomingCall) {
      return;
    }

    stopRingtone();

    socketRef.current?.emit('end-call', {
      roomId: incomingCall.roomId,
      callId: incomingCall.callId
    });

    setIncomingCall(null);
  };

  const handleSendMessage = () => {
    if (!selectedRoom || !newMessage.trim()) {
      return;
    }

    socketRef.current?.emit('send-message', {
      roomId: selectedRoom.id,
      content: newMessage.trim(),
      type: 'TEXT',
      imageUrl: null
    });

    socketRef.current?.emit('typing-stop', {
      roomId: selectedRoom.id
    });

    setNewMessage('');
    setTypingUser(null);
  };

  const handleSendImage = async (file: File) => {
    if (!selectedRoom) {
      return;
    }

    try {
      const imageUrl = await uploadChatImage(file);

      socketRef.current?.emit('send-message', {
        roomId: selectedRoom.id,
        content: 'Immagine',
        type: 'IMAGE',
        imageUrl
      });
    } catch (error) {
      console.log(error);
      alert('Errore invio immagine');
    }
  };

  const handleSendAudio = async (file: File) => {
    if (!selectedRoom) {
      return;
    }

    try {
      const audioUrl = await uploadChatAudio(file);

      socketRef.current?.emit('send-message', {
        roomId: selectedRoom.id,
        content: 'Messaggio vocale',
        type: 'AUDIO',
        imageUrl: audioUrl
      });
    } catch (error) {
      console.log(error);
      alert('Errore invio audio');
    }
  };

  const handleTyping = (value: string) => {
    setNewMessage(value);

    if (!selectedRoom) {
      return;
    }

    socketRef.current?.emit('typing-start', {
      roomId: selectedRoom.id
    });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = window.setTimeout(() => {
      socketRef.current?.emit('typing-stop', {
        roomId: selectedRoom.id
      });
    }, 1200);
  };

  const handleNudge = () => {
    if (!selectedRoom) {
      return;
    }

    triggerShake();

    socketRef.current?.emit('send-nudge', {
      roomId: selectedRoom.id
    });
  };

  const handleLeaveGroup = async () => {
    if (!selectedRoom || !selectedRoom.isGroup) {
      return;
    }

    const confirmed = window.confirm(
      `Vuoi davvero abbandonare il gruppo "${selectedRoom.name || 'Gruppo senza nome'}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      const message = await leaveRoom(selectedRoom.id);

      alert(message);

      setMessages([]);

      window.location.reload();
    } catch (error) {
      console.log(error);
      alert('Errore uscita dal gruppo');
    }
  };

  const startCall = async (type: CallType) => {
    if (!selectedRoom) {
      return;
    }

    try {
      const call = await createCallSession(selectedRoom.id, type);
      const socketCallId = `${type.toLowerCase()}-${selectedRoom.id}-${call.id}`;

      setActiveCallType(type);
      setActiveCallId(socketCallId);
      setActiveCallRoomId(selectedRoom.id);
      setActiveDbCallId(call.id);
      setIncomingOffer(null);
      setIsCaller(true);

      socketRef.current?.emit('join-call', {
        roomId: selectedRoom.id,
        callId: socketCallId
      });
    } catch (error) {
      console.log(error);
      alert('Errore avvio chiamata');
    }
  };

  const handleStartAudioCall = () => {
    startCall('AUDIO');
  };

  const handleStartVideoCall = () => {
    startCall('VIDEO');
  };

  const handleCloseCall = async () => {
    if (activeCallRoomId && activeCallId) {
      socketRef.current?.emit('end-call', {
        roomId: activeCallRoomId,
        callId: activeCallId
      });
    }

    if (activeDbCallId) {
      try {
        await endCallSession(activeDbCallId);
      } catch (error) {
        console.log(error);
      }
    }

    stopRingtone();

    setIncomingCall(null);
    setActiveCallType(null);
    setActiveCallId(null);
    setActiveCallRoomId(null);
    setActiveDbCallId(null);
    setIncomingOffer(null);
    setIsCaller(false);
  };

  const roomName = selectedUser
    ? `${selectedUser.name} ${selectedUser.surname}`
    : selectedRoom?.name || 'Gruppo senza nome';

  const callRoomName =
    incomingCall?.fromUsername ||
    roomName ||
    'Chiamata MSN2';

  return (
    <motion.main
      animate={
        isShaking
          ? {
              x: [0, -35, 35, -28, 28, -18, 18, -8, 8, 0],
              rotate: [0, -2, 2, -1.5, 1.5, -1, 1, 0]
            }
          : {
              x: 0,
              rotate: 0
            }
      }
      transition={{
        duration: 0.75
      }}
      style={{
        display: 'grid',
        gridTemplateRows: '78px 1fr 86px',
        height: '100vh',
        color: isDark ? 'white' : '#0f172a',
        background: isDark
          ? 'radial-gradient(circle at top right, rgba(37,99,235,0.25), transparent 40%), #020617'
          : 'radial-gradient(circle at top right, rgba(37,99,235,0.18), transparent 42%), #f8fafc'
      }}
    >
      <ChatHeader
        selectedUser={selectedUser}
        selectedRoom={selectedRoom}
        isDark={isDark}
        onNudge={handleNudge}
        onStartAudioCall={handleStartAudioCall}
        onStartVideoCall={handleStartVideoCall}
        onLeaveGroup={handleLeaveGroup}
      />

      <ChatMessages
        selectedUser={selectedUser}
        messages={messages}
        currentUserId={currentUser?.id}
        isLoadingMessages={isLoadingMessages}
        typingUser={typingUser}
        isDark={isDark}
        messagesEndRef={messagesEndRef}
      />

      <ChatInput
        selectedUser={selectedUser}
        newMessage={newMessage}
        isDark={isDark}
        onChangeMessage={handleTyping}
        onSendMessage={handleSendMessage}
        onSendImage={handleSendImage}
        onSendAudio={handleSendAudio}
      />

      {incomingCall && (
        <div style={incomingCallStyle}>
          <div style={incomingIconStyle}>
            {incomingCall.type === 'AUDIO' ? '📞' : '🎥'}
          </div>

          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0 }}>
              Chiamata in arrivo
            </h3>

            <p style={{ margin: '6px 0 0', color: '#cbd5e1' }}>
              {incomingCall.fromUsername} ti sta chiamando su MSN2
            </p>
          </div>

          <button
            onClick={handleAcceptIncomingCall}
            style={acceptCallButtonStyle}
          >
            Accetta
          </button>

          <button
            onClick={handleRejectIncomingCall}
            style={rejectCallButtonStyle}
          >
            Rifiuta
          </button>
        </div>
      )}

      {activeCallType &&
        activeCallId &&
        activeCallRoomId &&
        socketRef.current && (
          <CallModal
            socket={socketRef.current}
            callType={activeCallType}
            roomId={activeCallRoomId}
            callId={activeCallId}
            roomName={callRoomName}
            isCaller={isCaller}
            initialOffer={incomingOffer}
            onClose={handleCloseCall}
          />
        )}
    </motion.main>
  );
};

const incomingCallStyle: React.CSSProperties = {
  position: 'fixed',
  right: '24px',
  bottom: '24px',
  width: '420px',
  padding: '18px',
  borderRadius: '22px',
  background:
    'linear-gradient(135deg, rgba(15,23,42,0.98), rgba(30,41,59,0.98))',
  border: '1px solid rgba(255,255,255,0.14)',
  boxShadow: '0 30px 90px rgba(0,0,0,0.55)',
  color: 'white',
  zIndex: 9999,
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  fontFamily: 'Inter, sans-serif'
};

const incomingIconStyle: React.CSSProperties = {
  width: '52px',
  height: '52px',
  borderRadius: '18px',
  background: 'linear-gradient(135deg, #22c55e, #06b6d4)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '24px'
};

const acceptCallButtonStyle: React.CSSProperties = {
  padding: '10px 12px',
  borderRadius: '14px',
  border: 'none',
  background: 'linear-gradient(135deg, #22c55e, #16a34a)',
  color: 'white',
  cursor: 'pointer',
  fontWeight: 900
};

const rejectCallButtonStyle: React.CSSProperties = {
  padding: '10px 12px',
  borderRadius: '14px',
  border: 'none',
  background: 'linear-gradient(135deg, #ef4444, #991b1b)',
  color: 'white',
  cursor: 'pointer',
  fontWeight: 900
};

export default ChatWindow;