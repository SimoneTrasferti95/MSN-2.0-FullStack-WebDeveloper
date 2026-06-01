import type { User } from '../../services/userService';
import type { Room } from '../../services/roomService';

type ChatHeaderProps = {
  selectedUser: User | null;
  selectedRoom: Room | null;
  isDark: boolean;
  onNudge: () => void;
  onStartAudioCall: () => void;
  onStartVideoCall: () => void;
  onLeaveGroup: () => void;
};

const ChatHeader = ({
  selectedUser,
  selectedRoom,
  isDark,
  onNudge,
  onStartAudioCall,
  onStartVideoCall,
  onLeaveGroup
}: ChatHeaderProps) => {
  const isGroup = selectedRoom?.isGroup;

  const title = selectedUser
    ? `${selectedUser.name} ${selectedUser.surname}`
    : isGroup
      ? selectedRoom?.name || 'Gruppo senza nome'
      : 'Seleziona una chat';

  const subtitle = selectedUser
    ? `${selectedUser.status} · Stanza #${selectedRoom?.id}`
    : isGroup
      ? `Gruppo · ${selectedRoom?.members.length || 0} membri · Stanza #${selectedRoom?.id}`
      : 'Scegli un contatto o un gruppo dalla lista';

  const hasActiveChat = Boolean(selectedRoom);

  return (
    <header
      style={{
        padding: '16px 24px',
        borderBottom: isDark
          ? '1px solid rgba(255,255,255,0.1)'
          : '1px solid rgba(15,23,42,0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: isDark
          ? 'rgba(2,6,23,0.25)'
          : 'rgba(255,255,255,0.82)',
        backdropFilter: 'blur(14px)'
      }}
    >
      <div>
        <h2
          style={{
            margin: 0,
            fontFamily: 'Poppins, sans-serif'
          }}
        >
          {title}
        </h2>

        <p
          style={{
            margin: '4px 0 0',
            color: isDark ? '#94a3b8' : '#475569'
          }}
        >
          {subtitle}
        </p>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}
      >
        {isGroup && (
          <button
            onClick={onLeaveGroup}
            style={{
              padding: '10px 14px',
              borderRadius: '14px',
              border: 'none',
              background: 'linear-gradient(135deg, #991b1b, #ef4444)',
              color: 'white',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            🚪 Abbandona
          </button>
        )}

        <button
          disabled={!hasActiveChat}
          onClick={onNudge}
          style={{
            padding: '10px 14px',
            borderRadius: '14px',
            border: 'none',
            background: hasActiveChat
              ? 'linear-gradient(135deg, #f97316, #ef4444)'
              : isDark
                ? 'rgba(255,255,255,0.12)'
                : 'rgba(15,23,42,0.08)',
            color: hasActiveChat || isDark ? 'white' : '#64748b',
            fontWeight: 800,
            cursor: hasActiveChat ? 'pointer' : 'not-allowed'
          }}
        >
          🔔 Trillo
        </button>

        <button
          disabled={!hasActiveChat}
          onClick={onStartAudioCall}
          style={{
            padding: '10px 14px',
            borderRadius: '14px',
            border: 'none',
            background: hasActiveChat
              ? 'linear-gradient(135deg, #22c55e, #14b8a6)'
              : isDark
                ? 'rgba(255,255,255,0.12)'
                : 'rgba(15,23,42,0.08)',
            color: hasActiveChat || isDark ? 'white' : '#64748b',
            fontWeight: 800,
            cursor: hasActiveChat ? 'pointer' : 'not-allowed'
          }}
        >
          📞 Audio
        </button>

        <button
          disabled={!hasActiveChat}
          onClick={onStartVideoCall}
          style={{
            padding: '10px 14px',
            borderRadius: '14px',
            border: 'none',
            background: hasActiveChat
              ? 'linear-gradient(135deg, #3b82f6, #06b6d4)'
              : isDark
                ? 'rgba(255,255,255,0.12)'
                : 'rgba(15,23,42,0.08)',
            color: hasActiveChat || isDark ? 'white' : '#64748b',
            fontWeight: 800,
            cursor: hasActiveChat ? 'pointer' : 'not-allowed'
          }}
        >
          🎥 Video
        </button>
      </div>
    </header>
  );
};

export default ChatHeader;