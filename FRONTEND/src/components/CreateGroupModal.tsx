import { useState } from 'react';

import { createGroupRoom, type Room } from '../services/roomService';
import type { User } from '../services/userService';

type CreateGroupModalProps = {
  users?: User[];
  onClose: () => void;
  onGroupCreated: (room: Room) => void;
};

const CreateGroupModal = ({
  users = [],
  onClose,
  onGroupCreated
}: CreateGroupModalProps) => {
  const [groupName, setGroupName] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  const safeUsers = Array.isArray(users) ? users : [];

  const toggleUser = (userId: number) => {
    setSelectedUserIds((prevIds) =>
      prevIds.includes(userId)
        ? prevIds.filter((id) => id !== userId)
        : [...prevIds, userId]
    );
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      alert('Inserisci il nome del gruppo');
      return;
    }

    if (selectedUserIds.length < 2) {
      alert('Seleziona almeno 2 utenti per creare un gruppo');
      return;
    }

    try {
      setIsCreating(true);

      const room = await createGroupRoom(
        groupName.trim(),
        selectedUserIds
      );

      onGroupCreated(room);
      onClose();
    } catch (error) {
      console.log(error);
      alert('Errore creazione gruppo');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <h2 style={{ marginTop: 0 }}>Crea gruppo</h2>

        <input
          placeholder="Nome gruppo"
          value={groupName}
          onChange={(event) => setGroupName(event.target.value)}
          style={inputStyle}
        />

        <h4 style={{ color: '#94a3b8' }}>
          Seleziona membri
        </h4>

        {safeUsers.length === 0 ? (
          <p style={{ color: '#94a3b8' }}>
            Nessun utente disponibile.
          </p>
        ) : (
          <div style={usersListStyle}>
            {safeUsers.map((user) => {
              const checked = selectedUserIds.includes(user.id);

              return (
                <label
                  key={user.id}
                  style={{
                    ...userRowStyle,
                    background: checked
                      ? 'rgba(59,130,246,0.25)'
                      : 'rgba(255,255,255,0.06)'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleUser(user.id)}
                  />

                  <span>
                    {user.name} {user.surname}
                  </span>
                </label>
              );
            })}
          </div>
        )}

        <div style={actionsStyle}>
          <button
            onClick={onClose}
            style={secondaryButtonStyle}
          >
            Annulla
          </button>

          <button
            onClick={handleCreateGroup}
            disabled={isCreating}
            style={primaryButtonStyle}
          >
            {isCreating ? 'Creazione...' : 'Crea gruppo'}
          </button>
        </div>
      </div>
    </div>
  );
};

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.65)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 999
};

const modalStyle: React.CSSProperties = {
  width: '460px',
  maxHeight: '80vh',
  overflowY: 'auto',
  padding: '24px',
  borderRadius: '22px',
  background: '#0f172a',
  color: 'white',
  border: '1px solid rgba(255,255,255,0.12)',
  boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
  fontFamily: 'Inter, sans-serif'
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '12px',
  borderRadius: '12px',
  border: '1px solid rgba(255,255,255,0.12)',
  background: 'rgba(255,255,255,0.08)',
  color: 'white',
  outline: 'none'
};

const usersListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  marginBottom: '18px'
};

const userRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '10px',
  alignItems: 'center',
  padding: '10px',
  borderRadius: '12px',
  cursor: 'pointer'
};

const actionsStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '10px'
};

const primaryButtonStyle: React.CSSProperties = {
  padding: '10px 14px',
  borderRadius: '12px',
  border: 'none',
  background: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
  color: 'white',
  cursor: 'pointer',
  fontWeight: 700
};

const secondaryButtonStyle: React.CSSProperties = {
  padding: '10px 14px',
  borderRadius: '12px',
  border: '1px solid rgba(255,255,255,0.12)',
  background: 'rgba(255,255,255,0.08)',
  color: 'white',
  cursor: 'pointer'
};

export default CreateGroupModal;