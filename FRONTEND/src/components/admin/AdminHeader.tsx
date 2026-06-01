import { useNavigate } from 'react-router-dom';

const AdminHeader = () => {
  const navigate = useNavigate();

  return (
    <>
      <button onClick={() => navigate('/dashboard')} style={buttonStyle}>
        Torna alla dashboard
      </button>

      <h1 style={{ fontFamily: 'Poppins, sans-serif' }}>
        Pannello Admin
      </h1>

      <p style={{ color: '#94a3b8', marginBottom: '30px' }}>
        Gestione utenti MSN
      </p>
    </>
  );
};

const buttonStyle: React.CSSProperties = {
  padding: '12px 16px',
  borderRadius: '12px',
  border: 'none',
  background: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
  color: 'white',
  cursor: 'pointer',
  fontWeight: 700,
  marginBottom: '24px'
};

export default AdminHeader;