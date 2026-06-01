import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { changePassword } from '../services/authService';

const ChangePasswordPage = () => {
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert('Compila tutti i campi');
      return;
    }

    if (newPassword.length < 6) {
      alert('La nuova password deve avere almeno 6 caratteri');
      return;
    }

    if (newPassword !== confirmPassword) {
      alert('Le password non coincidono');
      return;
    }

    try {
      setIsSaving(true);

      const result = await changePassword({
        currentPassword,
        newPassword
      });

      localStorage.setItem(
        'msn_user',
        JSON.stringify(result.user)
      );

      alert('Password cambiata con successo');

      navigate('/dashboard');
    } catch (error) {
      console.log(error);
      alert('Errore cambio password');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(circle at top, #1e3a8a, #020617 55%)',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        fontFamily: 'Inter, sans-serif'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          padding: '28px',
          borderRadius: '24px',
          background: 'rgba(15,23,42,0.94)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 30px 80px rgba(0,0,0,0.45)'
        }}
      >
        <h1 style={{ marginTop: 0 }}>
          Cambia password
        </h1>

        <p style={{ color: '#94a3b8' }}>
          Per sicurezza devi cambiare la password temporanea prima
          di usare MSN2.
        </p>

        <div
          style={{
            display: 'grid',
            gap: '12px',
            marginTop: '22px'
          }}
        >
          <input
            type="password"
            placeholder="Password temporanea"
            value={currentPassword}
            onChange={(event) =>
              setCurrentPassword(event.target.value)
            }
            style={inputStyle}
          />

          <input
            type="password"
            placeholder="Nuova password"
            value={newPassword}
            onChange={(event) =>
              setNewPassword(event.target.value)
            }
            style={inputStyle}
          />

          <input
            type="password"
            placeholder="Conferma nuova password"
            value={confirmPassword}
            onChange={(event) =>
              setConfirmPassword(event.target.value)
            }
            style={inputStyle}
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={isSaving}
          style={{
            width: '100%',
            marginTop: '20px',
            padding: '13px',
            borderRadius: '14px',
            border: 'none',
            background:
              'linear-gradient(135deg, #3b82f6, #06b6d4)',
            color: 'white',
            cursor: 'pointer',
            fontWeight: 800,
            opacity: isSaving ? 0.7 : 1
          }}
        >
          {isSaving ? 'Salvataggio...' : 'Cambia password'}
        </button>
      </div>
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  padding: '13px 14px',
  borderRadius: '14px',
  border: '1px solid rgba(255,255,255,0.12)',
  background: 'rgba(255,255,255,0.08)',
  color: 'white',
  outline: 'none'
};

export default ChangePasswordPage;