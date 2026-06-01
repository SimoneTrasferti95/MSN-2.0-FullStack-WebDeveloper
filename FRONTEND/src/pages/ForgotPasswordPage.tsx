import { useState } from 'react';
import { Link } from 'react-router-dom';

import { forgotPassword } from '../services/authService';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    try {
      setIsLoading(true);
      setMessage('');
      setErrorMessage('');

      const responseMessage = await forgotPassword(email);

      setMessage(responseMessage);
    } catch (error: any) {
      setErrorMessage(
        error.response?.data?.message ||
          'Errore durante il recupero password'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={pageStyle}>
      <form onSubmit={handleSubmit} style={cardStyle}>
        <h1 style={{ margin: 0 }}>Recupera password</h1>

        <p style={subtitleStyle}>
          Inserisci la tua email. Se esiste un account MSN2, riceverai un link
          per reimpostare la password.
        </p>

        <input
          type="email"
          placeholder="La tua email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          style={inputStyle}
        />

        {message && <p style={successStyle}>{message}</p>}
        {errorMessage && <p style={errorStyle}>{errorMessage}</p>}

        <button disabled={isLoading} type="submit" style={buttonStyle}>
          {isLoading ? 'Invio in corso...' : 'Invia link reset'}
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

export default ForgotPasswordPage;