import { useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';

import { getUsers, type User } from '../services/userService';
import {
  createDirectRoom,
  getMyRooms,
  type Message,
  type Room
} from '../services/roomService';
import { createSocket } from '../socket/socket';
import { useTheme } from '../context/ThemeContext';

import UserProfileCard from './UserProfileCard';
import CreateGroupModal from './CreateGroupModal';

type SidebarProps = {
  selectedRoom: Room | null;
  onSelectUser: (user: User | null) => void;
  onSelectRoom: (room: Room) => void;
};

type UnreadMap = Record<number, number>;

const Sidebar = ({ selectedRoom, onSelectUser, onSelectRoom }: SidebarProps) => {
  const { isDark } = useTheme();

  const [users, setUsers] = useState<User[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [unreadByRoom, setUnreadByRoom] = useState<UnreadMap>({});
  const [search, setSearch] = useState('');
  const [showGroupModal, setShowGroupModal] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const selectedRoomIdRef = useRef<number | null>(null);

  const storedUser = localStorage.getItem('msn_user');
  const currentUser = storedUser ? JSON.parse(storedUser) : null;

  useEffect(() => {
    selectedRoomIdRef.current = selectedRoom?.id || null;
  }, [selectedRoom]);

  useEffect(() => {
    const socket = createSocket();
    socketRef.current = socket;

    const loadUsers = async () => {
      const data = await getUsers();
      setUsers(data);
    };

    const loadRooms = async () => {
      const data = await getMyRooms();
      setRooms(data);

      data.forEach((room) => {
        socket.emit('join-room', room.id);
      });
    };

    loadUsers();
    loadRooms();

    socket.on(
      'user-status-changed',
      (data: { userId: number; status: User['status'] }) => {
        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user.id === data.userId ? { ...user, status: data.status } : user
          )
        );
      }
    );

    socket.on('new-message', (message: Message) => {
      setRooms((prevRooms) =>
        prevRooms.map((room) =>
          room.id === message.roomId
            ? {
                ...room,
                lastMessage: message
              }
            : room
        )
      );

      if (message.userId === currentUser?.id) {
        return;
      }

      if (message.roomId === selectedRoomIdRef.current) {
        return;
      }

      setUnreadByRoom((prev) => ({
        ...prev,
        [message.roomId]: (prev[message.roomId] || 0) + 1
      }));
    });

    return () => {
      socket.disconnect();
    };
  }, [currentUser?.id]);

  const clearUnread = (roomId: number) => {
    setUnreadByRoom((prev) => ({
      ...prev,
      [roomId]: 0
    }));
  };

  const filteredUsers = users
    .filter((user) => user.id !== currentUser?.id)
    .filter((user) =>
      `${user.name} ${user.surname} ${user.username}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const order = {
        ONLINE: 0,
        AWAY: 1,
        HIDDEN: 2,
        OFFLINE: 3
      };

      return order[a.status] - order[b.status];
    });

  const onlineCount = users.filter((user) => user.status === 'ONLINE').length;

  const groupRooms = rooms
    .filter((room) => room.isGroup)
    .sort((a, b) => {
      const aDate = a.lastMessage?.date || a.created;
      const bDate = b.lastMessage?.date || b.created;

      return new Date(bDate).getTime() - new Date(aDate).getTime();
    });

  const filteredGroupRooms = groupRooms.filter((room) =>
    (room.name || '').toLowerCase().includes(search.toLowerCase())
  );

  const getDirectRoomForUser = (userId: number) => {
    return rooms.find(
      (room) =>
        !room.isGroup &&
        room.members.some((member) => member.userId === userId)
    );
  };

  const handleSelectUser = async (user: User) => {
    const room = await createDirectRoom(user.id);

    setRooms((prevRooms) => {
      const alreadyExists = prevRooms.some((item) => item.id === room.id);

      if (alreadyExists) {
        return prevRooms;
      }

      socketRef.current?.emit('join-room', room.id);

      return [room, ...prevRooms];
    });

    clearUnread(room.id);

    onSelectUser(user);
    onSelectRoom(room);
  };

  const handleSelectGroup = (room: Room) => {
    clearUnread(room.id);

    onSelectUser(null);
    onSelectRoom(room);
  };

  const handleGroupCreated = (room: Room) => {
    setRooms((prevRooms) => [room, ...prevRooms]);
    socketRef.current?.emit('join-room', room.id);

    clearUnread(room.id);

    onSelectUser(null);
    onSelectRoom(room);
  };

  return (
    <>
      <aside
        style={{
          borderRight: isDark
            ? '1px solid rgba(255,255,255,0.12)'
            : '1px solid rgba(15,23,42,0.08)',
          background: isDark
            ? 'linear-gradient(180deg, #0f172a 0%, #111827 100%)'
            : 'linear-gradient(180deg, #ffffff 0%, #e0f2fe 100%)',
          padding: '18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          overflow: 'hidden',
          color: isDark ? 'white' : '#0f172a'
        }}
      >
        <UserProfileCard socket={socketRef.current} />

        <div
          style={{
            padding: '10px 12px',
            borderRadius: '14px',
            background: 'rgba(34,197,94,0.12)',
            border: '1px solid rgba(34,197,94,0.25)',
            color: '#22c55e',
            fontSize: '13px',
            fontWeight: 800,
            textAlign: 'center'
          }}
        >
          🟢 {onlineCount} utenti online ora
        </div>

        <button
          onClick={() => setShowGroupModal(true)}
          style={{
            padding: '12px',
            borderRadius: '14px',
            border: 'none',
            background: 'linear-gradient(135deg, #8b5cf6, #06b6d4)',
            color: 'white',
            cursor: 'pointer',
            fontWeight: 800
          }}
        >
          + Crea gruppo
        </button>

        <input
          placeholder="Cerca contatti o gruppi..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          style={{
            padding: '13px 14px',
            borderRadius: '14px',
            border: isDark
              ? '1px solid rgba(255,255,255,0.12)'
              : '1px solid rgba(15,23,42,0.12)',
            background: isDark
              ? 'rgba(255,255,255,0.08)'
              : 'rgba(255,255,255,0.95)',
            color: isDark ? 'white' : '#0f172a',
            outline: 'none'
          }}
        />

        <div
          style={{
            overflowY: 'auto',
            paddingRight: '4px'
          }}
        >
          {filteredGroupRooms.length > 0 && (
            <>
              <SectionTitle isDark={isDark}>Gruppi</SectionTitle>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  marginBottom: '20px'
                }}
              >
                {filteredGroupRooms.map((room) => (
                  <GroupItem
                    key={room.id}
                    room={room}
                    isDark={isDark}
                    isSelected={selectedRoom?.id === room.id}
                    unreadCount={unreadByRoom[room.id] || 0}
                    onClick={() => handleSelectGroup(room)}
                  />
                ))}
              </div>
            </>
          )}

          <SectionTitle isDark={isDark}>Contatti</SectionTitle>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {filteredUsers.map((user) => {
              const directRoom = getDirectRoomForUser(user.id);
              const unreadCount = directRoom
                ? unreadByRoom[directRoom.id] || 0
                : 0;

              return (
                <ContactItem
                  key={user.id}
                  user={user}
                  room={directRoom || null}
                  isDark={isDark}
                  isSelected={Boolean(
                    directRoom && selectedRoom?.id === directRoom.id
                  )}
                  unreadCount={unreadCount}
                  onClick={() => handleSelectUser(user)}
                />
              );
            })}
          </div>
        </div>
      </aside>

      {showGroupModal && (
        <CreateGroupModal
          users={filteredUsers}
          onClose={() => setShowGroupModal(false)}
          onGroupCreated={handleGroupCreated}
        />
      )}
    </>
  );
};

type SectionTitleProps = {
  isDark: boolean;
  children: React.ReactNode;
};

const SectionTitle = ({ isDark, children }: SectionTitleProps) => {
  return (
    <h4
      style={{
        color: isDark ? '#94a3b8' : '#2563eb',
        margin: '0 0 12px',
        fontSize: '13px',
        textTransform: 'uppercase',
        fontWeight: 800
      }}
    >
      {children}
    </h4>
  );
};

type GroupItemProps = {
  room: Room;
  isDark: boolean;
  isSelected: boolean;
  unreadCount: number;
  onClick: () => void;
};

const GroupItem = ({
  room,
  isDark,
  isSelected,
  unreadCount,
  onClick
}: GroupItemProps) => {
  return (
    <button onClick={onClick} style={itemButtonStyle(isDark, false, isSelected)}>
      <div
        style={{
          width: '42px',
          height: '42px',
          borderRadius: '14px',
          background: 'linear-gradient(135deg, #8b5cf6, #06b6d4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 900,
          color: 'white',
          flexShrink: 0
        }}
      >
        #
      </div>

      <div style={{ flex: 1, overflow: 'hidden' }}>
        <strong>{room.name || 'Gruppo senza nome'}</strong>

        <div
          style={{
            color: isDark ? '#94a3b8' : '#64748b',
            fontSize: '13px',
            marginTop: '3px'
          }}
        >
          {room.members.length} membri
        </div>

        <LastMessagePreview room={room} isDark={isDark} />
      </div>

      <UnreadBadge count={unreadCount} />
    </button>
  );
};

type ContactItemProps = {
  user: User;
  room: Room | null;
  isDark: boolean;
  isSelected: boolean;
  unreadCount: number;
  onClick: () => void;
};

const ContactItem = ({
  user,
  room,
  isDark,
  isSelected,
  unreadCount,
  onClick
}: ContactItemProps) => {
  const statusInfo = getStatusInfo(user.status);
  const isOnline = user.status === 'ONLINE';

  return (
    <button onClick={onClick} style={itemButtonStyle(isDark, isOnline, isSelected)}>
      <Avatar name={user.name} pictureUrl={user.pictureUrl} status={user.status} />

      <div style={{ flex: 1, overflow: 'hidden' }}>
        <strong>
          {user.name} {user.surname}
        </strong>

        <div
          style={{
            color: statusInfo.color,
            fontSize: '13px',
            marginTop: '3px'
          }}
        >
          ● {statusInfo.label}
        </div>

        {room && <LastMessagePreview room={room} isDark={isDark} />}
      </div>

      <UnreadBadge count={unreadCount} />

      {isOnline && unreadCount === 0 && (
        <span
          style={{
            padding: '4px 8px',
            borderRadius: '999px',
            background: 'rgba(34,197,94,0.18)',
            color: '#22c55e',
            fontSize: '11px',
            fontWeight: 900
          }}
        >
          LIVE
        </span>
      )}
    </button>
  );
};

const LastMessagePreview = ({
  room,
  isDark
}: {
  room: Room;
  isDark: boolean;
}) => {
  if (!room.lastMessage) {
    return (
      <div
        style={{
          marginTop: '4px',
          color: isDark ? '#64748b' : '#94a3b8',
          fontSize: '12px'
        }}
      >
        Nessun messaggio
      </div>
    );
  }

  const text = getMessagePreview(room.lastMessage);

  return (
    <div
      style={{
        marginTop: '4px',
        color: isDark ? '#94a3b8' : '#64748b',
        fontSize: '12px',
        display: 'flex',
        gap: '6px',
        alignItems: 'center',
        overflow: 'hidden'
      }}
    >
      <span
        style={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}
      >
        {text}
      </span>

      <span style={{ flexShrink: 0 }}>
        · {formatMessageTime(room.lastMessage.date)}
      </span>
    </div>
  );
};

const getMessagePreview = (message: Message) => {
  if (message.type === 'IMAGE') {
    return '📷 Immagine';
  }

  if (message.type === 'AUDIO') {
    return '🎙️ Messaggio vocale';
  }

  return message.content;
};

const formatMessageTime = (date: string) => {
  return new Date(date).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });
};

const UnreadBadge = ({ count }: { count: number }) => {
  if (count <= 0) {
    return null;
  }

  return (
    <span
      style={{
        minWidth: '24px',
        height: '24px',
        padding: '0 7px',
        borderRadius: '999px',
        background: 'linear-gradient(135deg, #ef4444, #f97316)',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '12px',
        fontWeight: 900
      }}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
};

type AvatarProps = {
  name: string;
  pictureUrl: string | null;
  status: User['status'];
};

const Avatar = ({ name, pictureUrl, status }: AvatarProps) => {
  const statusInfo = getStatusInfo(status);

  return (
    <div style={{ position: 'relative', flexShrink: 0 }}>
      {pictureUrl ? (
        <img
          src={pictureUrl}
          alt={name}
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '14px',
            objectFit: 'cover'
          }}
        />
      ) : (
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            color: 'white'
          }}
        >
          {name.charAt(0).toUpperCase()}
        </div>
      )}

      <span
        style={{
          position: 'absolute',
          right: '-2px',
          bottom: '-2px',
          width: '13px',
          height: '13px',
          borderRadius: '999px',
          background: statusInfo.color,
          border: '2px solid white'
        }}
      />
    </div>
  );
};

const itemButtonStyle = (
  isDark: boolean,
  isOnline: boolean,
  isSelected: boolean
): React.CSSProperties => ({
  width: '100%',
  padding: '12px',
  borderRadius: '16px',
  border: isSelected
    ? '1px solid rgba(59,130,246,0.75)'
    : isOnline
      ? '1px solid rgba(34,197,94,0.45)'
      : isDark
        ? '1px solid rgba(255,255,255,0.08)'
        : '1px solid rgba(37,99,235,0.12)',
  background: isSelected
    ? 'linear-gradient(135deg, rgba(37,99,235,0.34), rgba(6,182,212,0.22))'
    : isOnline
      ? isDark
        ? 'rgba(34,197,94,0.12)'
        : 'rgba(240,253,244,0.95)'
      : isDark
        ? 'rgba(255,255,255,0.06)'
        : 'rgba(255,255,255,0.9)',
  color: isDark ? 'white' : '#0f172a',
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  cursor: 'pointer',
  textAlign: 'left',
  boxShadow: isSelected
    ? '0 10px 28px rgba(37,99,235,0.2)'
    : 'none'
});

const getStatusInfo = (status: User['status']) => {
  if (status === 'ONLINE') {
    return {
      label: 'Online',
      color: '#22c55e'
    };
  }

  if (status === 'AWAY') {
    return {
      label: 'Non al computer',
      color: '#facc15'
    };
  }

  if (status === 'HIDDEN') {
    return {
      label: 'Invisibile',
      color: '#64748b'
    };
  }

  return {
    label: 'Offline',
    color: '#ef4444'
  };
};

export default Sidebar;