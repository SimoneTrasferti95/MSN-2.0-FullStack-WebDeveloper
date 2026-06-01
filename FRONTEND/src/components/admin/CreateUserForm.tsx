import type { CreateUserData } from '../../services/adminService';

type CreateUserFormProps = {
  formData: CreateUserData;
  onChange: (data: CreateUserData) => void;
  onSubmit: () => void;
};

const CreateUserForm = ({
  formData,
  onChange,
  onSubmit
}: CreateUserFormProps) => {
  return (
    <div style={cardStyle}>
      <h2 style={{ marginTop: 0 }}>Crea nuovo utente</h2>

      <div style={gridStyle}>
        <input
          placeholder="Nome"
          value={formData.name}
          onChange={(event) =>
            onChange({ ...formData, name: event.target.value })
          }
          style={inputStyle}
        />

        <input
          placeholder="Cognome"
          value={formData.surname}
          onChange={(event) =>
            onChange({ ...formData, surname: event.target.value })
          }
          style={inputStyle}
        />

        <input
          placeholder="Username"
          value={formData.username}
          onChange={(event) =>
            onChange({ ...formData, username: event.target.value })
          }
          style={inputStyle}
        />

        <input
          placeholder="Email"
          value={formData.email}
          onChange={(event) =>
            onChange({ ...formData, email: event.target.value })
          }
          style={inputStyle}
        />

        <input
          placeholder="Telefono"
          value={formData.phone || ''}
          onChange={(event) =>
            onChange({ ...formData, phone: event.target.value })
          }
          style={inputStyle}
        />

        <input
          placeholder="Indirizzo"
          value={formData.address || ''}
          onChange={(event) =>
            onChange({ ...formData, address: event.target.value })
          }
          style={inputStyle}
        />

        <input
          placeholder="Password iniziale"
          value={formData.initialPassword}
          onChange={(event) =>
            onChange({ ...formData, initialPassword: event.target.value })
          }
          style={inputStyle}
        />

        <select
          value={formData.role}
          onChange={(event) =>
            onChange({
              ...formData,
              role: event.target.value as 'USER' | 'ADMIN'
            })
          }
          style={inputStyle}
        >
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
      </div>

      <button
        onClick={onSubmit}
        style={{
          ...buttonStyle,
          marginTop: '18px'
        }}
      >
        Crea utente
      </button>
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

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '14px'
};

const inputStyle: React.CSSProperties = {
  padding: '12px',
  borderRadius: '12px',
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(255,255,255,0.08)',
  color: 'white',
  outline: 'none'
};

const buttonStyle: React.CSSProperties = {
  padding: '12px 16px',
  borderRadius: '12px',
  border: 'none',
  background: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
  color: 'white',
  cursor: 'pointer',
  fontWeight: 700
};

export default CreateUserForm;