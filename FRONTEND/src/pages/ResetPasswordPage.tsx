import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { resetPassword } from '../services/authService';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!token) {
      setErrorMessage('Token mancante');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Le password non coincidono');
      return;
    }

    try {
      setIsLoading(true);
      setMessage('');
      setErrorMessage('');

      const responseMessage = await resetPassword(token, newPassword);

      setMessage(responseMessage);

      window.setTimeout(() => {
        navigate('/login');
      }, 1800);
    } catch (error: any) {
      setErrorMessage(
        error.response?.data?.message ||
          'Errore durante il reset password'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={pageStyle}>
      <form onSubmit={handleSubmit} style={cardStyle}>
        <h1 style={{ margin: 0 }}>Nuova password</h1>

        <p style={subtitleStyle}>
          Scegli una nuova password per il tuo account MSN2.
        </p>

        <input
          type="password"
          placeholder="Nuova password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          required
          minLength={8}
          style={inputStyle}
        />

        <input
          type="password"
          placeholder="Conferma password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
          minLength={8}
          style={inputStyle}
        />

        {message && <p style={successStyle}>{message}</p>}
        {errorMessage && <p style={errorStyle}>{errorMessage}</p>}

        <button disabled={isLoading} type="submit" style={buttonStyle}>
          {isLoading ? 'Salvataggio...' : 'Reimposta password'}
        </button>

        <Link to="/login" style={linkStyle}>
          Torna al login
        </Link>
      </form>
    </div>
  );
};

const pageStyle: React.CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background:
    'radial-gradient(circle at top, rgba(37,99,235,0.35), transparent 35%), #020617',
  color: 'white',
  fontFamily: 'Inter, sans-serif',
  padding: '24px'
};

const cardStyle: React.CSSProperties = {
  width: '420px',
  padding: '28px',
  borderRadius: '24px',
  background: 'rgba(15,23,42,0.94)',
  border: '1px solid rgba(255,255,255,0.12)',
  boxShadow: '0 30px 90px rgba(0,0,0,0.5)',
  display: 'flex',
  flexDirection: 'column',
  gap: '14px'
};

const subtitleStyle: React.CSSProperties = {
  color: '#94a3b8',
  lineHeight: 1.6,
  margin: 0
};

const inputStyle: React.CSSProperties = {
  padding: '14px',
  borderRadius: '14px',
  border: '1px solid rgba(255,255,255,0.14)',
  background: 'rgba(255,255,255,0.08)',
  color: 'white',
  outline: 'none'
};

const buttonStyle: React.CSSProperties = {
  padding: '14px',
  borderRadius: '14px',
  border: 'none',
  background: 'linear-gradient(135deg, #2563eb, #06b6d4)',
  color: 'white',
  fontWeight: 900,
  cursor: 'pointer'
};

const linkStyle: React.CSSProperties = {
  color: '#38bdf8',
  textAlign: 'center',
  textDecoration: 'none',
  fontWeight: 800
};

const successStyle: React.CSSProperties = {
  color: '#22c55e',
  margin: 0,
  fontWeight: 700
};

const errorStyle: React.CSSProperties = {
  color: '#ef4444',
  margin: 0,
  fontWeight: 700
};

export default ResetPasswordPage;