import { useRef, useState } from 'react';

import type { User } from '../../services/userService';

type ChatInputProps = {
  selectedUser: User | null;
  newMessage: string;
  isDark: boolean;
  onChangeMessage: (value: string) => void;
  onSendMessage: () => void;
  onSendImage: (file: File) => void;
  onSendAudio: (file: File) => void;
};

const ChatInput = ({
  selectedUser,
  newMessage,
  isDark,
  onChangeMessage,
  onSendMessage,
  onSendImage,
  onSendAudio
}: ChatInputProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const [isRecording, setIsRecording] = useState(false);

  const handleSelectImage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    onSendImage(file);
    event.target.value = '';
  };

  const startRecording = async () => {
    if (!selectedUser) {
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });

      audioChunksRef.current = [];

      const mediaRecorder = new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: 'audio/webm'
        });

        const audioFile = new File(
          [audioBlob],
          `voice-${Date.now()}.webm`,
          {
            type: 'audio/webm'
          }
        );

        stream.getTracks().forEach((track) => track.stop());

        onSendAudio(audioFile);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.log(error);
      alert('Impossibile accedere al microfono');
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const handleAudioButtonClick = () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    startRecording();
  };

  return (
    <footer
      style={{
        padding: '18px 24px',
        borderTop: isDark
          ? '1px solid rgba(255,255,255,0.1)'
          : '1px solid rgba(15,23,42,0.08)',
        display: 'flex',
        gap: '12px',
        background: isDark
          ? 'rgba(2,6,23,0.35)'
          : 'rgba(255,255,255,0.82)',
        backdropFilter: 'blur(14px)'
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleSelectImage}
      />

      <button
        disabled={!selectedUser}
        onClick={() => fileInputRef.current?.click()}
        style={{
          width: '52px',
          borderRadius: '18px',
          border: 'none',
          background: selectedUser
            ? 'linear-gradient(135deg, #8b5cf6, #06b6d4)'
            : isDark
              ? 'rgba(255,255,255,0.12)'
              : 'rgba(15,23,42,0.08)',
          color: selectedUser || isDark ? 'white' : '#64748b',
          cursor: selectedUser ? 'pointer' : 'not-allowed',
          fontWeight: 900,
          fontSize: '18px'
        }}
      >
        📎
      </button>

      <button
        disabled={!selectedUser}
        onClick={handleAudioButtonClick}
        style={{
          width: '52px',
          borderRadius: '18px',
          border: 'none',
          background: isRecording
            ? 'linear-gradient(135deg, #ef4444, #f97316)'
            : selectedUser
              ? 'linear-gradient(135deg, #22c55e, #14b8a6)'
              : isDark
                ? 'rgba(255,255,255,0.12)'
                : 'rgba(15,23,42,0.08)',
          color: selectedUser || isDark ? 'white' : '#64748b',
          cursor: selectedUser ? 'pointer' : 'not-allowed',
          fontWeight: 900,
          fontSize: '18px'
        }}
        title={isRecording ? 'Ferma registrazione' : 'Registra vocale'}
      >
        {isRecording ? '⏹️' : '🎙️'}
      </button>

      <input
        disabled={!selectedUser}
        value={newMessage}
        onChange={(event) => onChangeMessage(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            onSendMessage();
          }
        }}
        placeholder={
          isRecording
            ? 'Registrazione audio in corso...'
            : selectedUser
              ? 'Scrivi un messaggio...'
              : 'Seleziona una chat per scrivere'
        }
        style={{
          flex: 1,
          padding: '15px 18px',
          borderRadius: '18px',
          border: isDark
            ? '1px solid rgba(255,255,255,0.12)'
            : '1px solid rgba(15,23,42,0.12)',
          background: isDark ? 'rgba(255,255,255,0.08)' : '#ffffff',
          color: isDark ? 'white' : '#0f172a',
          outline: 'none',
          boxShadow: isDark
            ? 'none'
            : '0 8px 24px rgba(15,23,42,0.08)'
        }}
      />

      <button
        disabled={!selectedUser}
        onClick={onSendMessage}
        style={{
          padding: '0 24px',
          borderRadius: '18px',
          border: 'none',
          background: selectedUser
            ? 'linear-gradient(135deg, #3b82f6, #06b6d4)'
            : isDark
              ? 'rgba(255,255,255,0.12)'
              : 'rgba(15,23,42,0.08)',
          color: selectedUser || isDark ? 'white' : '#64748b',
          fontWeight: 800,
          cursor: selectedUser ? 'pointer' : 'not-allowed',
          boxShadow:
            selectedUser && !isDark
              ? '0 10px 26px rgba(37,99,235,0.25)'
              : 'none'
        }}
      >
        Invia
      </button>
    </footer>
  );
};

export default ChatInput;