import { useEffect, useMemo, useState } from 'react';

import NotificationToast from '../notifications/NotificationToast';

import type { User } from '../../services/userService';
import type { Message } from '../../services/roomService';

type ChatMessagesProps = {
  selectedUser: User | null;
  messages: Message[];
  currentUserId?: number;
  isLoadingMessages: boolean;
  typingUser: string | null;
  isDark: boolean;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
};

type ToastData = {
  id: number;
  title: string;
  message: string;
  type?: 'message' | 'nudge' | 'call';
};

type MessageGroup = {
  label: string;
  messages: Message[];
};

const ChatMessages = ({
  selectedUser,
  messages,
  currentUserId,
  isLoadingMessages,
  typingUser,
  isDark,
  messagesEndRef
}: ChatMessagesProps) => {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  const groupedMessages = useMemo(() => {
    return groupMessagesByDate(messages);
  }, [messages]);

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];

    if (!lastMessage) {
      return;
    }

    if (lastMessage.userId === currentUserId) {
      return;
    }

    playNotificationSound();

    const toast: ToastData = {
      id: Date.now(),
      title:
        lastMessage.sender?.username ||
        selectedUser?.username ||
        'Nuovo messaggio',
      message:
        lastMessage.type === 'IMAGE'
          ? 'Ti ha inviato una immagine'
          : lastMessage.type === 'AUDIO'
            ? 'Ti ha inviato un messaggio vocale'
            : lastMessage.content,
      type: 'message'
    };

    setToasts((prev) => [...prev, toast]);
  }, [messages, currentUserId, selectedUser?.username]);

  const removeToast = (id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <>
      <section
        style={{
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          overflowY: 'auto',
          scrollBehavior: 'smooth'
        }}
      >
        {!selectedUser && (
          <div style={{ margin: 'auto', textAlign: 'center' }}>
            <h1
              style={{
                fontFamily: 'Poppins, sans-serif',
                fontSize: '42px',
                margin: 0
              }}
            >
              Benvenuto nella tua rete MSN
            </h1>

            <p
              style={{
                maxWidth: '520px',
                color: isDark ? '#94a3b8' : '#64748b',
                lineHeight: 1.6
              }}
            >
              Seleziona un contatto dalla colonna sinistra per iniziare una
              conversazione.
            </p>
          </div>
        )}

        {selectedUser && isLoadingMessages && (
          <p style={{ color: isDark ? '#94a3b8' : '#64748b' }}>
            Caricamento messaggi...
          </p>
        )}

        {selectedUser && !isLoadingMessages && messages.length === 0 && (
          <div
            style={{
              margin: 'auto',
              textAlign: 'center',
              color: isDark ? '#94a3b8' : '#64748b'
            }}
          >
            Nessun messaggio ancora. Inizia tu la conversazione.
          </div>
        )}

        {selectedUser &&
          groupedMessages.map((group) => (
            <div key={group.label}>
              <DateSeparator label={group.label} isDark={isDark} />

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                {group.messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    isMine={message.userId === currentUserId}
                    isDark={isDark}
                    onOpenImage={setFullscreenImage}
                  />
                ))}
              </div>
            </div>
          ))}

        {typingUser && (
          <div
            style={{
              alignSelf: 'flex-start',
              color: isDark ? '#93c5fd' : '#2563eb',
              fontSize: '14px',
              fontStyle: 'italic',
              background: isDark
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(37,99,235,0.08)',
              padding: '8px 12px',
              borderRadius: '999px'
            }}
          >
            {typingUser} sta scrivendo...
          </div>
        )}

        <div ref={messagesEndRef} />
      </section>

      {toasts.map((toast) => (
        <NotificationToast
          key={toast.id}
          title={toast.title}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}

      {fullscreenImage && (
        <div
          onClick={() => setFullscreenImage(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.86)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'zoom-out',
            padding: '24px'
          }}
        >
          <img
            src={fullscreenImage}
            alt="Anteprima immagine"
            style={{
              maxWidth: '92vw',
              maxHeight: '92vh',
              borderRadius: '18px',
              boxShadow: '0 30px 90px rgba(0,0,0,0.7)'
            }}
          />
        </div>
      )}
    </>
  );
};

type DateSeparatorProps = {
  label: string;
  isDark: boolean;
};

const DateSeparator = ({ label, isDark }: DateSeparatorProps) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        margin: '6px 0 14px'
      }}
    >
      <div
        style={{
          height: '1px',
          flex: 1,
          background: isDark
            ? 'rgba(255,255,255,0.1)'
            : 'rgba(15,23,42,0.08)'
        }}
      />

      <span
        style={{
          padding: '6px 12px',
          borderRadius: '999px',
          background: isDark
            ? 'rgba(255,255,255,0.08)'
            : 'rgba(255,255,255,0.95)',
          border: isDark
            ? '1px solid rgba(255,255,255,0.1)'
            : '1px solid rgba(15,23,42,0.08)',
          color: isDark ? '#cbd5e1' : '#475569',
          fontSize: '12px',
          fontWeight: 800
        }}
      >
        {label}
      </span>

      <div
        style={{
          height: '1px',
          flex: 1,
          background: isDark
            ? 'rgba(255,255,255,0.1)'
            : 'rgba(15,23,42,0.08)'
        }}
      />
    </div>
  );
};

type MessageBubbleProps = {
  message: Message;
  isMine: boolean;
  isDark: boolean;
  onOpenImage: (url: string) => void;
};

const MessageBubble = ({
  message,
  isMine,
  isDark,
  onOpenImage
}: MessageBubbleProps) => {
  const receipt = getReceiptInfo(message.status);

  const isImage = message.type === 'IMAGE' && message.imageUrl;
  const isAudio = message.type === 'AUDIO' && message.imageUrl;

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: isMine ? 'flex-end' : 'flex-start'
      }}
    >
      <div
        style={{
          maxWidth: isImage ? '380px' : isAudio ? '380px' : '62%',
          padding: isImage ? '8px' : '12px 16px',
          borderRadius: isMine
            ? '20px 20px 6px 20px'
            : '20px 20px 20px 6px',
          background: isMine
            ? 'linear-gradient(135deg, #2563eb, #06b6d4)'
            : isDark
              ? 'rgba(255,255,255,0.1)'
              : '#ffffff',
          color: isMine || isDark ? 'white' : '#0f172a',
          boxShadow: isDark
            ? '0 10px 30px rgba(0,0,0,0.25)'
            : '0 12px 28px rgba(15,23,42,0.12)',
          border:
            !isMine && !isDark ? '1px solid rgba(15,23,42,0.08)' : 'none'
        }}
      >
        {!isMine && message.sender && (
          <div
            style={{
              marginBottom: '6px',
              fontSize: '12px',
              fontWeight: 900,
              color: isDark ? '#93c5fd' : '#2563eb'
            }}
          >
            {message.sender.name} {message.sender.surname}
          </div>
        )}

        {isImage ? (
          <>
            <img
              src={message.imageUrl || ''}
              alt={message.content || 'Immagine'}
              onClick={() => onOpenImage(message.imageUrl || '')}
              style={{
                width: '100%',
                maxHeight: '300px',
                objectFit: 'cover',
                borderRadius: '15px',
                cursor: 'zoom-in',
                display: 'block'
              }}
            />

            {message.content && message.content !== 'Immagine' && (
              <p style={{ margin: '8px 6px 0' }}>{message.content}</p>
            )}
          </>
        ) : isAudio ? (
          <div>
            <div
              style={{
                marginBottom: '8px',
                fontWeight: 900,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span>🎙️</span>
              <span>Messaggio vocale</span>
            </div>

            <audio
              controls
              src={message.imageUrl || ''}
              style={{
                width: '100%'
              }}
            />
          </div>
        ) : (
          <p
            style={{
              margin: 0,
              lineHeight: 1.45,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}
          >
            {message.content}
          </p>
        )}

        <div
          style={{
            marginTop: '7px',
            fontSize: '11px',
            color: isMine
              ? 'rgba(255,255,255,0.82)'
              : isDark
                ? 'rgba(255,255,255,0.65)'
                : '#64748b',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <span>{formatTime(message.date)}</span>

          {isMine && (
            <span
              style={{
                color: receipt.color,
                fontWeight: 900
              }}
              title={receipt.label}
            >
              {receipt.icon}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

const groupMessagesByDate = (messages: Message[]): MessageGroup[] => {
  const groups: MessageGroup[] = [];

  messages.forEach((message) => {
    const label = getDateLabel(message.date);
    const existingGroup = groups.find((group) => group.label === label);

    if (existingGroup) {
      existingGroup.messages.push(message);
      return;
    }

    groups.push({
      label,
      messages: [message]
    });
  });

  return groups;
};

const getDateLabel = (date: string) => {
  const messageDate = new Date(date);
  const today = new Date();
  const yesterday = new Date();

  yesterday.setDate(today.getDate() - 1);

  if (isSameDay(messageDate, today)) {
    return 'Oggi';
  }

  if (isSameDay(messageDate, yesterday)) {
    return 'Ieri';
  }

  return messageDate.toLocaleDateString('it-IT', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
};

const isSameDay = (firstDate: Date, secondDate: Date) => {
  return (
    firstDate.getFullYear() === secondDate.getFullYear() &&
    firstDate.getMonth() === secondDate.getMonth() &&
    firstDate.getDate() === secondDate.getDate()
  );
};

const formatTime = (date: string) => {
  return new Date(date).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });
};

const playNotificationSound = () => {
  const audio = new Audio(
    'https://actions.google.com/sounds/v1/cartoon/pop.ogg'
  );

  audio.volume = 0.4;

  audio.play().catch(() => {});
};

const getReceiptInfo = (status: Message['status']) => {
  if (status === 'READ') {
    return {
      icon: '✓✓',
      label: 'Letto',
      color: '#60a5fa'
    };
  }

  if (status === 'DELIVERED') {
    return {
      icon: '✓✓',
      label: 'Consegnato',
      color: 'rgba(255,255,255,0.78)'
    };
  }

  return {
    icon: '✓',
    label: 'Inviato',
    color: 'rgba(255,255,255,0.78)'
  };
};

export default ChatMessages;