import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Socket } from 'socket.io-client';

import { useTheme } from '../context/ThemeContext';

import {
  leaveMsn2,
  uploadAvatar
} from '../services/userService';

type PresenceStatus = 'ONLINE' | 'AWAY' | 'OFFLINE';

type UserProfileCardProps = {
  socket: Socket | null;
};

const UserProfileCard = ({ socket }: UserProfileCardProps) => {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const storedUser = localStorage.getItem('msn_user');
  const initialUser = storedUser
    ? JSON.parse(storedUser)
    : null;

  const [user, setUser] = useState(initialUser);

  const isAdmin = user?.role === 'ADMIN';

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [presenceStatus, setPresenceStatus] =
    useState<PresenceStatus>('ONLINE');

  const [isUploadingAvatar, setIsUploadingAvatar] =
    useState(false);

  const [profilePhrase, setProfilePhrase] = useState(
    localStorage.getItem('msn_profile_phrase') || 'Disponibile'
  );

  useEffect(() => {
    localStorage.setItem(
      'msn_profile_phrase',
      profilePhrase
    );
  }, [profilePhrase]);

  const clearSessionAndGoLogin = () => {
    socket?.disconnect();

    localStorage.removeItem('msn_token');
    localStorage.removeItem('msn_user');
    localStorage.removeItem('msn_profile_phrase');

    navigate('/login');
  };

  const handlePresenceChange = (
    status: PresenceStatus
  ) => {
    setPresenceStatus(status);

    if (status === 'ONLINE') {
      socket?.emit('set-online');
    }

    if (status === 'AWAY') {
      socket?.emit('set-away');
    }

    if (status === 'OFFLINE') {
      socket?.disconnect();
    }
  };

  const handleLogout = () => {
    clearSessionAndGoLogin();
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleUploadAvatar = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      setIsUploadingAvatar(true);

      const pictureUrl = await uploadAvatar(file);

      const updatedUser = {
        ...user,
        pictureUrl
      };

      setUser(updatedUser);

      localStorage.setItem(
        'msn_user',
        JSON.stringify(updatedUser)
      );

      alert('Avatar aggiornato');
    } catch (error) {
      console.log(error);
      alert('Errore upload avatar');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleLeaveMsn2 = async () => {
    const confirmed = window.confirm(
      'Vuoi davvero lasciare MSN2 per sempre? Il tuo account verrà rimosso dalle chat e non potrai più accedere con queste credenziali.'
    );

    if (!confirmed) {
      return;
    }

    try {
      const message = await leaveMsn2();

      alert(
        message ||
          'MSN2 conserverà sempre il tuo posto tra noi. Se un giorno vorrai tornare, saremo qui ad aspettarti.'
      );

      clearSessionAndGoLogin();
    } catch (error) {
      console.log(error);
      alert('Errore durante l’uscita da MSN2');
    }
  };

  const presenceInfo = getPresenceInfo(
    presenceStatus
  );

  return (
    <div
      style={{
        padding: '16px',
        borderRadius: '20px',
        background: isDark
          ? 'rgba(255,255,255,0.08)'
          : 'rgba(255,255,255,0.95)',
        border: isDark
          ? '1px solid rgba(255,255,255,0.12)'
          : '1px solid rgba(15,23,42,0.08)',
        boxShadow: isDark
          ? 'none'
          : '0 10px 30px rgba(15,23,42,0.08)'
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleUploadAvatar}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '14px'
        }}
      >
        <div
          onClick={handleAvatarClick}
          style={{
            cursor: 'pointer',
            position: 'relative'
          }}
        >
          <Avatar
            name={user?.name || 'User'}
            pictureUrl={user?.pictureUrl || null}
          />

          <div
            style={{
              position: 'absolute',
              right: '-4px',
              bottom: '-4px',
              width: '22px',
              height: '22px',
              borderRadius: '999px',
              background:
                'linear-gradient(135deg, #3b82f6, #06b6d4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              color: 'white',
              border: '2px solid white'
            }}
          >
            📷
          </div>
        </div>

        <div>
          <h3 style={{ margin: 0 }}>
            {user
              ? `${user.name} ${user.surname}`
              : 'Utente'}
          </h3>

          <p
            style={{
              margin: '4px 0 0',
              color: presenceInfo.color,
              fontSize: '13px'
            }}
          >
            ● {presenceInfo.label}
          </p>

          <p
            style={{
              margin: '4px 0 0',
              color: isDark
                ? '#cbd5e1'
                : '#475569',
              fontSize: '13px',
              fontStyle: 'italic'
            }}
          >
            {profilePhrase}
          </p>

          {isUploadingAvatar && (
            <p
              style={{
                margin: '4px 0 0',
                color: '#38bdf8',
                fontSize: '12px',
                fontWeight: 700
              }}
            >
              Upload avatar...
            </p>
          )}
        </div>
      </div>

      <select
        value={presenceStatus}
        onChange={(event) =>
          handlePresenceChange(
            event.target.value as PresenceStatus
          )
        }
        style={getInputStyle(isDark)}
      >
        <option value="ONLINE">
          🟢 Online
        </option>

        <option value="AWAY">
          🟡 Non al computer
        </option>

        <option value="OFFLINE">
          🔴 Offline
        </option>
      </select>

      <input
        value={profilePhrase}
        onChange={(event) =>
          setProfilePhrase(event.target.value)
        }
        placeholder="Scrivi la tua frase profilo..."
        style={getInputStyle(isDark)}
      />

      <button
        onClick={toggleTheme}
        style={{
          width: '100%',
          padding: '10px',
          borderRadius: '12px',
          border: 'none',
          background: isDark
            ? 'linear-gradient(135deg, #facc15, #fb923c)'
            : 'linear-gradient(135deg, #2563eb, #06b6d4)',
          color: isDark
            ? '#111827'
            : 'white',
          cursor: 'pointer',
          fontWeight: 800,
          marginBottom: '10px'
        }}
      >
        {isDark
          ? '☀️ Modalità chiara'
          : '🌙 Modalità scura'}
      </button>

      {isAdmin && (
        <button
          onClick={() => navigate('/admin')}
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: '12px',
            border: 'none',
            background:
              'linear-gradient(135deg, #8b5cf6, #6366f1)',
            color: 'white',
            cursor: 'pointer',
            fontWeight: 700,
            marginBottom: '10px'
          }}
        >
          Pannello Admin
        </button>
      )}

      <button
        onClick={handleLeaveMsn2}
        style={{
          width: '100%',
          padding: '10px',
          borderRadius: '12px',
          border:
            '1px solid rgba(248,113,113,0.45)',
          background:
            'linear-gradient(135deg, rgba(127,29,29,0.95), rgba(239,68,68,0.8))',
          color: 'white',
          cursor: 'pointer',
          fontWeight: 800,
          marginBottom: '10px'
        }}
      >
        💔 Lascia MSN2
      </button>

      <button
        onClick={handleLogout}
        style={{
          width: '100%',
          padding: '10px',
          borderRadius: '12px',
          border:
            '1px solid rgba(248,113,113,0.35)',
          background:
            'rgba(239,68,68,0.12)',
          color: '#ef4444',
          cursor: 'pointer',
          fontWeight: 700
        }}
      >
        Esci
      </button>
    </div>
  );
};

const getPresenceInfo = (
  status: PresenceStatus
) => {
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

  return {
    label: 'Offline',
    color: '#ef4444'
  };
};

type AvatarProps = {
  name: string;
  pictureUrl: string | null;
};

const Avatar = ({
  name,
  pictureUrl
}: AvatarProps) => {
  if (pictureUrl) {
    return (
      <img
        src={pictureUrl}
        alt={name}
        style={{
          width: '54px',
          height: '54px',
          borderRadius: '16px',
          objectFit: 'cover'
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: '54px',
        height: '54px',
        borderRadius: '16px',
        background:
          'linear-gradient(135deg, #3b82f6, #06b6d4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontSize: '22px',
        color: 'white'
      }}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
};

const getInputStyle = (
  isDark: boolean
): React.CSSProperties => ({
  width: '100%',
  boxSizing: 'border-box',
  padding: '10px',
  borderRadius: '12px',
  border: isDark
    ? '1px solid rgba(255,255,255,0.12)'
    : '1px solid rgba(15,23,42,0.12)',
  background: isDark
    ? 'rgba(15,23,42,0.8)'
    : '#f8fafc',
  color: isDark ? 'white' : '#0f172a',
  outline: 'none',
  marginBottom: '10px'
});

export default UserProfileCard;