import { useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';

type CallType = 'AUDIO' | 'VIDEO';

type Participant = {
  userId: number;
  username: string;
  socketId: string;
};

type RemoteStream = {
  socketId: string;
  username: string;
  stream: MediaStream;
};

type CallModalProps = {
  socket: Socket;
  callType: CallType;
  roomId: number;
  callId: string;
  roomName: string;
  isCaller: boolean;
  initialOffer: RTCSessionDescriptionInit | null;
  onClose: () => void;
};

const CallModal = ({
  socket,
  callType,
  roomId,
  callId,
  roomName,
  onClose
}: CallModalProps) => {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);

  const localStreamRef = useRef<MediaStream | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const remoteStreamsRef = useRef<Map<string, MediaStream>>(new Map());

  const [remoteStreams, setRemoteStreams] = useState<RemoteStream[]>([]);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(callType === 'VIDEO');
  const [isSharingScreen, setIsSharingScreen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [connectionStatus, setConnectionStatus] =
    useState('Chiamata in corso...');

  const participantCount = remoteStreams.length + 1;

  const replaceVideoTrack = async (newTrack: MediaStreamTrack) => {
    peerConnectionsRef.current.forEach((peerConnection) => {
      const sender = peerConnection
        .getSenders()
        .find((item) => item.track?.kind === 'video');

      sender?.replaceTrack(newTrack);
    });

    const currentStream = localStreamRef.current;

    if (currentStream) {
      currentStream.getVideoTracks().forEach((track) => {
        currentStream.removeTrack(track);
      });

      currentStream.addTrack(newTrack);
    }

    if (localVideoRef.current && currentStream) {
      localVideoRef.current.srcObject = currentStream;
    }
  };

  const stopScreenShare = async () => {
    const cameraTrack = cameraStreamRef.current?.getVideoTracks()[0];

    if (!cameraTrack) {
      return;
    }

    screenStreamRef.current?.getTracks().forEach((track) => track.stop());
    screenStreamRef.current = null;

    await replaceVideoTrack(cameraTrack);

    setIsSharingScreen(false);
    setIsCameraOn(cameraTrack.enabled);
  };

  const startScreenShare = async () => {
    if (callType !== 'VIDEO') {
      return;
    }

    try {
      const screenStream =
        await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false
        });

      const screenTrack = screenStream.getVideoTracks()[0];

      screenStreamRef.current = screenStream;

      screenTrack.onended = () => {
        stopScreenShare();
      };

      await replaceVideoTrack(screenTrack);

      setIsSharingScreen(true);
      setIsCameraOn(true);
    } catch (error) {
      console.log(error);
      alert('Condivisione schermo annullata');
    }
  };

  const toggleScreenShare = () => {
    if (isSharingScreen) {
      stopScreenShare();
      return;
    }

    startScreenShare();
  };

  const createPeerConnection = (
    targetSocketId: string,
    username: string
  ) => {
    const existingConnection =
      peerConnectionsRef.current.get(targetSocketId);

    if (existingConnection) {
      return existingConnection;
    }

    const peerConnection = new RTCPeerConnection({
      iceServers: [
        {
          urls: 'stun:stun.l.google.com:19302'
        }
      ]
    });

    peerConnectionsRef.current.set(targetSocketId, peerConnection);

    localStreamRef.current?.getTracks().forEach((track) => {
      peerConnection.addTrack(track, localStreamRef.current as MediaStream);
    });

    const remoteStream = new MediaStream();
    remoteStreamsRef.current.set(targetSocketId, remoteStream);

    setRemoteStreams((prevStreams) => {
      const alreadyExists = prevStreams.some(
        (item) => item.socketId === targetSocketId
      );

      if (alreadyExists) {
        return prevStreams;
      }

      return [
        ...prevStreams,
        {
          socketId: targetSocketId,
          username,
          stream: remoteStream
        }
      ];
    });

    peerConnection.ontrack = (event) => {
      event.streams[0].getTracks().forEach((track) => {
        remoteStream.addTrack(track);
      });

      setConnectionStatus('Connesso');
    };

    peerConnection.onicecandidate = (event) => {
      if (!event.candidate) {
        return;
      }

      socket.emit('ice-candidate', {
        roomId,
        callId,
        targetSocketId,
        targetUserId: null,
        candidate: event.candidate
      });
    };

    peerConnection.onconnectionstatechange = () => {
      const state = peerConnection.connectionState;

      if (state === 'connected') {
        setConnectionStatus('Connesso');
      }

      if (state === 'connecting') {
        setConnectionStatus('Connessione...');
      }

      if (state === 'disconnected') {
        setConnectionStatus('Un partecipante si è disconnesso');
      }

      if (state === 'failed') {
        setConnectionStatus('Connessione fallita');
      }
    };

    return peerConnection;
  };

  const createOfferForParticipant = async (
    participant: Participant
  ) => {
    const peerConnection = createPeerConnection(
      participant.socketId,
      participant.username
    );

    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);

    socket.emit('call-offer', {
      roomId,
      callId,
      targetSocketId: participant.socketId,
      targetUserId: participant.userId,
      offer,
      type: callType
    });
  };

  useEffect(() => {
    const startLocalMedia = async () => {
      try {
        const localStream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: callType === 'VIDEO'
        });

        localStreamRef.current = localStream;
        cameraStreamRef.current = localStream;

        if (localVideoRef.current) {
          localVideoRef.current.srcObject = localStream;
        }

        socket.emit('join-call', {
          roomId,
          callId
        });
      } catch (error) {
        console.log(error);
        alert('Impossibile accedere a microfono o webcam');
        onClose();
      }
    };

    startLocalMedia();

    const handleExistingParticipants = async (data: {
      callId: string;
      participants: Participant[];
    }) => {
      if (data.callId !== callId) {
        return;
      }

      for (const participant of data.participants) {
        await createOfferForParticipant(participant);
      }
    };

    const handleUserJoined = async (data: {
      callId: string;
      userId: number;
      username: string;
      socketId: string;
    }) => {
      if (data.callId !== callId) {
        return;
      }

      await createOfferForParticipant({
        userId: data.userId,
        username: data.username,
        socketId: data.socketId
      });
    };

    const handleCallOffer = async (data: {
      callId: string;
      fromUserId: number;
      fromUsername: string;
      fromSocketId: string;
      offer: RTCSessionDescriptionInit;
      type?: CallType;
    }) => {
      if (data.callId !== callId) {
        return;
      }

      const peerConnection = createPeerConnection(
        data.fromSocketId,
        data.fromUsername
      );

      await peerConnection.setRemoteDescription(
        new RTCSessionDescription(data.offer)
      );

      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);

      socket.emit('call-answer', {
        roomId,
        callId,
        targetSocketId: data.fromSocketId,
        targetUserId: data.fromUserId,
        answer
      });
    };

    const handleCallAnswer = async (data: {
      callId: string;
      fromSocketId: string;
      answer: RTCSessionDescriptionInit;
    }) => {
      if (data.callId !== callId) {
        return;
      }

      const peerConnection =
        peerConnectionsRef.current.get(data.fromSocketId);

      if (!peerConnection) {
        return;
      }

      if (peerConnection.signalingState === 'stable') {
        return;
      }

      await peerConnection.setRemoteDescription(
        new RTCSessionDescription(data.answer)
      );
    };

    const handleIceCandidate = async (data: {
      callId: string;
      fromSocketId: string;
      candidate: RTCIceCandidateInit;
    }) => {
      if (data.callId !== callId) {
        return;
      }

      const peerConnection =
        peerConnectionsRef.current.get(data.fromSocketId);

      if (!peerConnection) {
        return;
      }

      try {
        await peerConnection.addIceCandidate(
          new RTCIceCandidate(data.candidate)
        );
      } catch (error) {
        console.log('Errore ICE candidate:', error);
      }
    };

    const handleUserLeft = (data: {
      callId: string;
      socketId: string;
    }) => {
      if (data.callId !== callId) {
        return;
      }

      const peerConnection =
        peerConnectionsRef.current.get(data.socketId);

      peerConnection?.close();

      peerConnectionsRef.current.delete(data.socketId);
      remoteStreamsRef.current.delete(data.socketId);

      setRemoteStreams((prevStreams) =>
        prevStreams.filter((item) => item.socketId !== data.socketId)
      );
    };

    const handleCallEnded = (data: { callId: string }) => {
      if (data.callId === callId) {
        onClose();
      }
    };

    socket.on('call-existing-participants', handleExistingParticipants);
    socket.on('call-user-joined', handleUserJoined);
    socket.on('call-offer', handleCallOffer);
    socket.on('call-answer', handleCallAnswer);
    socket.on('ice-candidate', handleIceCandidate);
    socket.on('call-user-left', handleUserLeft);
    socket.on('call-ended', handleCallEnded);

    return () => {
      socket.off('call-existing-participants', handleExistingParticipants);
      socket.off('call-user-joined', handleUserJoined);
      socket.off('call-offer', handleCallOffer);
      socket.off('call-answer', handleCallAnswer);
      socket.off('ice-candidate', handleIceCandidate);
      socket.off('call-user-left', handleUserLeft);
      socket.off('call-ended', handleCallEnded);

      socket.emit('leave-call', {
        roomId,
        callId
      });

      peerConnectionsRef.current.forEach((peerConnection) => {
        peerConnection.close();
      });

      peerConnectionsRef.current.clear();
      remoteStreamsRef.current.clear();

      screenStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });

      localStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
    };
  }, [socket, callType, roomId, callId, onClose]);

  const toggleMic = () => {
    const audioTrack = localStreamRef.current?.getAudioTracks()[0];

    if (!audioTrack) return;

    audioTrack.enabled = !audioTrack.enabled;
    setIsMicOn(audioTrack.enabled);
  };

  const toggleCamera = () => {
    if (isSharingScreen) {
      return;
    }

    const videoTrack = localStreamRef.current?.getVideoTracks()[0];

    if (!videoTrack) return;

    videoTrack.enabled = !videoTrack.enabled;
    setIsCameraOn(videoTrack.enabled);
  };

  if (isMinimized) {
    return (
      <div style={miniCallStyle}>
        <div style={miniCallIconStyle}>
          {callType === 'VIDEO' ? '🎥' : '📞'}
        </div>

        <div style={{ flex: 1 }}>
          <strong>
            {callType === 'VIDEO' ? 'Videochiamata' : 'Chiamata audio'}
          </strong>

          <p
            style={{
              margin: '4px 0 0',
              color: '#cbd5e1',
              fontSize: '13px'
            }}
          >
            {roomName} · {participantCount} partecipanti · {connectionStatus}
          </p>
        </div>

        <button
          onClick={() => setIsMinimized(false)}
          style={miniButtonStyle}
        >
          Riapri
        </button>

        <button onClick={onClose} style={miniEndButtonStyle}>
          Termina
        </button>
      </div>
    );
  }

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <div style={headerRowStyle}>
          <div>
            <h2 style={{ margin: 0 }}>
              {callType === 'VIDEO'
                ? 'Videochiamata gruppo'
                : 'Chiamata audio gruppo'}
            </h2>

            <p style={{ color: '#94a3b8', margin: '6px 0 0' }}>
              Stanza: {roomName} · {connectionStatus}
              {isSharingScreen ? ' · Stai condividendo lo schermo' : ''}
            </p>

            <div style={participantsBoxStyle}>
              <strong>Partecipanti: {participantCount}</strong>

              <div style={participantItemStyle}>
                Tu · {isMicOn ? '🎙️ Mic ON' : '🔇 Mic OFF'}
                {callType === 'VIDEO' && (
                  <> · {isCameraOn ? '📷 Camera ON' : '🚫 Camera OFF'}</>
                )}
                {isSharingScreen && <> · 🖥️ Schermo condiviso</>}
              </div>

              {remoteStreams.map((remote) => (
                <div
                  key={remote.socketId}
                  style={participantItemStyle}
                >
                  {remote.username} · collegato
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => setIsMinimized(true)}
            style={minimizeButtonStyle}
          >
            — Minimizza
          </button>
        </div>

        <div style={remoteGridStyle}>
          {remoteStreams.length === 0 ? (
            <div style={waitingStyle}>
              In attesa di altri partecipanti...
            </div>
          ) : (
            remoteStreams.map((remote) => (
              <RemoteVideo
                key={remote.socketId}
                remote={remote}
                callType={callType}
              />
            ))
          )}
        </div>

        <div style={localPreviewWrapperStyle}>
          {callType === 'VIDEO' ? (
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              style={{
                ...localVideoStyle,
                opacity: isCameraOn ? 1 : 0.35,
                border: isSharingScreen
                  ? '2px solid #22c55e'
                  : '1px solid rgba(255,255,255,0.15)'
              }}
            />
          ) : (
            <div style={audioBoxStyle}>
              {isMicOn ? '🎙️ Microfono attivo' : '🔇 Microfono spento'}
            </div>
          )}
        </div>

        <div style={controlsStyle}>
          <button onClick={toggleMic} style={controlButtonStyle}>
            {isMicOn ? '🎙️ Mic ON' : '🔇 Mic OFF'}
          </button>

          {callType === 'VIDEO' && (
            <>
              <button
                onClick={toggleCamera}
                disabled={isSharingScreen}
                style={{
                  ...controlButtonStyle,
                  opacity: isSharingScreen ? 0.45 : 1,
                  cursor: isSharingScreen ? 'not-allowed' : 'pointer'
                }}
              >
                {isCameraOn ? '📷 Camera ON' : '🚫 Camera OFF'}
              </button>

              <button onClick={toggleScreenShare} style={controlButtonStyle}>
                {isSharingScreen ? '🛑 Stop schermo' : '🖥️ Schermo'}
              </button>
            </>
          )}

          <button onClick={onClose} style={endButtonStyle}>
            Termina
          </button>
        </div>
      </div>
    </div>
  );
};

type RemoteVideoProps = {
  remote: RemoteStream;
  callType: CallType;
};

const RemoteVideo = ({ remote, callType }: RemoteVideoProps) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = remote.stream;
    }
  }, [remote.stream]);

  return (
    <div style={remoteTileStyle}>
      {callType === 'VIDEO' ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          style={remoteVideoStyle}
        />
      ) : (
        <div style={remoteAudioStyle}>🔊</div>
      )}

      <div style={remoteNameStyle}>{remote.username}</div>
    </div>
  );
};

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.75)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 2000
};

const modalStyle: React.CSSProperties = {
  width: '940px',
  maxWidth: '96vw',
  padding: '24px',
  borderRadius: '24px',
  background: '#020617',
  color: 'white',
  border: '1px solid rgba(255,255,255,0.12)',
  boxShadow: '0 30px 90px rgba(0,0,0,0.6)',
  fontFamily: 'Inter, sans-serif'
};

const headerRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: '14px'
};

const minimizeButtonStyle: React.CSSProperties = {
  padding: '10px 14px',
  borderRadius: '14px',
  border: 'none',
  background: 'rgba(255,255,255,0.1)',
  color: 'white',
  cursor: 'pointer',
  fontWeight: 800
};

const participantsBoxStyle: React.CSSProperties = {
  marginTop: '12px',
  padding: '10px 12px',
  borderRadius: '14px',
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.1)',
  color: 'white',
  fontSize: '13px'
};

const participantItemStyle: React.CSSProperties = {
  marginTop: '6px',
  color: '#cbd5e1',
  fontSize: '13px'
};

const remoteGridStyle: React.CSSProperties = {
  minHeight: '360px',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.1)',
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '12px',
  padding: '12px',
  marginTop: '16px'
};

const waitingStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#94a3b8',
  fontWeight: 800,
  gridColumn: '1 / -1'
};

const remoteTileStyle: React.CSSProperties = {
  position: 'relative',
  minHeight: '220px',
  borderRadius: '16px',
  overflow: 'hidden',
  background: 'black',
  border: '1px solid rgba(255,255,255,0.12)'
};

const remoteVideoStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  background: 'black'
};

const remoteAudioStyle: React.CSSProperties = {
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '48px',
  background: 'rgba(255,255,255,0.08)'
};

const remoteNameStyle: React.CSSProperties = {
  position: 'absolute',
  left: '10px',
  bottom: '10px',
  padding: '6px 10px',
  borderRadius: '999px',
  background: 'rgba(0,0,0,0.65)',
  color: 'white',
  fontSize: '13px',
  fontWeight: 800
};

const localPreviewWrapperStyle: React.CSSProperties = {
  marginTop: '14px'
};

const localVideoStyle: React.CSSProperties = {
  width: '180px',
  height: '120px',
  borderRadius: '16px',
  background: 'black',
  objectFit: 'cover'
};

const audioBoxStyle: React.CSSProperties = {
  height: '90px',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.08)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '18px',
  fontWeight: 800
};

const controlsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '10px',
  marginTop: '20px',
  flexWrap: 'wrap'
};

const controlButtonStyle: React.CSSProperties = {
  flex: 1,
  minWidth: '130px',
  padding: '12px',
  borderRadius: '14px',
  border: 'none',
  background: 'rgba(255,255,255,0.1)',
  color: 'white',
  cursor: 'pointer',
  fontWeight: 800
};

const endButtonStyle: React.CSSProperties = {
  flex: 1,
  minWidth: '130px',
  padding: '12px',
  borderRadius: '14px',
  border: 'none',
  background: '#ef4444',
  color: 'white',
  cursor: 'pointer',
  fontWeight: 900
};

const miniCallStyle: React.CSSProperties = {
  position: 'fixed',
  right: '24px',
  bottom: '24px',
  width: '430px',
  padding: '14px',
  borderRadius: '20px',
  background:
    'linear-gradient(135deg, rgba(15,23,42,0.98), rgba(30,41,59,0.98))',
  border: '1px solid rgba(255,255,255,0.14)',
  boxShadow: '0 25px 70px rgba(0,0,0,0.5)',
  color: 'white',
  zIndex: 9999,
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  fontFamily: 'Inter, sans-serif'
};

const miniCallIconStyle: React.CSSProperties = {
  width: '46px',
  height: '46px',
  borderRadius: '16px',
  background: 'linear-gradient(135deg, #22c55e, #06b6d4)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '22px'
};

const miniButtonStyle: React.CSSProperties = {
  padding: '9px 11px',
  borderRadius: '12px',
  border: 'none',
  background: 'rgba(255,255,255,0.12)',
  color: 'white',
  cursor: 'pointer',
  fontWeight: 800
};

const miniEndButtonStyle: React.CSSProperties = {
  padding: '9px 11px',
  borderRadius: '12px',
  border: 'none',
  background: '#ef4444',
  color: 'white',
  cursor: 'pointer',
  fontWeight: 900
};

export default CallModal;