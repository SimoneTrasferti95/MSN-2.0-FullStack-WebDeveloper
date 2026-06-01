import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import type { Language } from '../utils/translations';
import { translations } from '../utils/translations';
import { loginUser } from '../services/authService';

import {
  buttonStyle,
  cardStyle,
  formStyle,
  inputStyle
} from '../styles/loginStyles';

type LoginFormProps = {
  language: Language;
};

const LoginForm = ({ language }: LoginFormProps) => {
  const navigate = useNavigate();
  const text = translations[language];

  const [email, setEmail] = useState('mario@example.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      setIsLoading(true);
      setError('');

      const result = await loginUser({
        email,
        password
      });

      localStorage.setItem('msn_token', result.token);
      localStorage.setItem('msn_user', JSON.stringify(result.user));

      if (result.mustChangePassword) {
        navigate('/change-password');
        return;
      }

      navigate('/dashboard');
    } catch {
      setError('Email o password non corretti');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={cardStyle}>
      <div
        style={{
          textAlign: 'center',
          marginBottom: '30px'
        }}
      >
        <h1
          style={{
            marginBottom: '10px',
            fontFamily: 'Poppins, sans-serif',
            fontSize: '42px'
          }}
        >
          MSN
        </h1>

        <p
          style={{
            color: '#cbd5e1',
            fontFamily: 'Inter, sans-serif',
            lineHeight: 1.5
          }}
        >
          {text.loginSubtitle}
        </p>
      </div>

      <form
        style={formStyle}
        onSubmit={handleLogin}
      >
        <input
          type="email"
          placeholder={text.email}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          style={inputStyle}
        />

        <input
          type="password"
          placeholder={text.password}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          style={inputStyle}
        />

        {error && (
          <p
            style={{
              color: '#fca5a5',
              fontFamily: 'Inter, sans-serif',
              fontSize: '14px',
              textAlign: 'center'
            }}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          style={{
            ...buttonStyle,
            opacity: isLoading ? 0.7 : 1
          }}
        >
          {isLoading ? 'Accesso in corso...' : text.loginButton}
        </button>

        <Link
          to="/forgot-password"
          style={{
            display: 'block',
            textAlign: 'center',
            marginTop: '12px',
            color: '#93c5fd',
            textDecoration: 'none',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 700,
            fontSize: '14px'
          }}
        >
          Password dimenticata?
        </Link>

        <Link
          to="/register"
          style={{
            display: 'block',
            textAlign: 'center',
            marginTop: '14px',
            padding: '12px',
            borderRadius: '14px',
            border: '1px solid rgba(255,255,255,0.18)',
            color: '#38bdf8',
            textDecoration: 'none',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 800,
            background: 'rgba(255,255,255,0.06)'
          }}
        >
          Registrati
        </Link>
      </form>
    </div>
  );
};

export default LoginForm;