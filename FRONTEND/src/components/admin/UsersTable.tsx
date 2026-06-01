import type { User } from '../../services/userService';

type UsersTableProps = {
  users: User[];
  isLoading: boolean;
  onDeleteUser: (userId: number) => void;
};

const UsersTable = ({
  users,
  isLoading,
  onDeleteUser
}: UsersTableProps) => {
  return (
    <div style={cardStyle}>
      <h2 style={{ marginTop: 0 }}>Utenti registrati</h2>

      {isLoading ? (
        <p>Caricamento...</p>
      ) : (
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse'
          }}
        >
          <thead>
            <tr>
              <th style={thStyle}>Nome</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Username</th>
              <th style={thStyle}>Ruolo</th>
              <th style={thStyle}>Stato</th>
              <th style={thStyle}>Azioni</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                style={{
                  borderTop: '1px solid rgba(255,255,255,0.08)'
                }}
              >
                <td style={tdStyle}>
                  {user.name} {user.surname}
                </td>

                <td style={tdStyle}>{user.email}</td>
                <td style={tdStyle}>{user.username}</td>
                <td style={tdStyle}>{user.role}</td>
                <td style={tdStyle}>{user.status}</td>

                <td style={tdStyle}>
                  <button
                    onClick={() => onDeleteUser(user.id)}
                    style={deleteButtonStyle}
                  >
                    Elimina
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

const cardStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '20px',
  padding: '24px',
  marginBottom: '24px'
};

const thStyle: React.CSSProperties = {
  padding: '14px',
  textAlign: 'left',
  color: '#94a3b8'
};

const tdStyle: React.CSSProperties = {
  padding: '14px'
};

const deleteButtonStyle: React.CSSProperties = {
  padding: '8px 12px',
  borderRadius: '10px',
  border: 'none',
  background: 'rgba(239,68,68,0.18)',
  color: '#f87171',
  cursor: 'pointer',
  fontWeight: 700
};

export default UsersTable;