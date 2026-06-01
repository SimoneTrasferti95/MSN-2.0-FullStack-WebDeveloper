import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { registerUser, type RegisterData } from '../services/authService';
// QUI FACCIO LA REGISTRAZIONE, CHE IN REALTA' E' UNA RICHIESTA DI ACCESSO CHE L'ADMIN APPROVERA' E GENERERA' LA PASSWORD INIZIALE
const emptyForm: RegisterData = {
  name: '',
  surname: '',
  username: '',
  email: '',
  phone: '',
  address: '',
  pictureUrl: ''
};
// QUI FACCIO REGISTER PAGE , CHE IN REALTA' E' UNA RICHIESTA DI ACCESSO CHE L'ADMIN APPROVERA' E GENERERA' LA PASSWORD INIZIALE
const RegisterPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<RegisterData>(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (field: keyof RegisterData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };
// 
  const handleRegister = async () => {
    try {
      setIsSubmitting(true);
      setErrorMessage('');

      await registerUser({
        ...formData,
        name: formData.name.trim(),
        surname: formData.surname.trim(),
        username: formData.username.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone?.trim() || '',
        address: formData.address?.trim() || '',
        pictureUrl: formData.pictureUrl?.trim() || ''
      });

      alert(
        'Richiesta inviata con successo. Attendi approvazione admin: riceverai la password iniziale via email.'
      );

      navigate('/login');
    } catch (error: any) {
      console.log('ERRORE REGISTRAZIONE:', error.response?.data || error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.errors?.[0]?.message ||
        'Errore registrazione';

      setErrorMessage(message);
      alert(message);
    } finally {
      setIsSubmitting(false);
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
          maxWidth: '520px',
          padding: '28px',
          borderRadius: '24px',
          background: 'rgba(15,23,42,0.92)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 30px 80px rgba(0,0,0,0.45)'
        }}
      >
        <h1 style={{ marginTop: 0 }}>Registrati a MSN2.0</h1>

        <p style={{ color: '#94a3b8' }}>
          Crea una richiesta di accesso. Un admin approverà il tuo account e
          genererà la password iniziale.
        </p>

        <div
          style={{
            display: 'grid',
            gap: '12px',
            marginTop: '22px'
          }}
        >
          <input
            placeholder="Nome"
            value={formData.name}
            onChange={(event) => handleChange('name', event.target.value)}
            style={inputStyle}
          />

          <input
            placeholder="Cognome"
            value={formData.surname}
            onChange={(event) => handleChange('surname', event.target.value)}
            style={inputStyle}
          />

          <input
            placeholder="Username"
            value={formData.username}
            onChange={(event) => handleChange('username', event.target.value)}
            style={inputStyle}
          />

          <input
            placeholder="Email"
            type="email"
            value={formData.email}
            onChange={(event) => handleChange('email', event.target.value)}
            style={inputStyle}
          />

          <input
            placeholder="Telefono opzionale"
            value={formData.phone}
            onChange={(event) => handleChange('phone', event.target.value)}
            style={inputStyle}
          />

          <input
            placeholder="Indirizzo opzionale"
            value={formData.address}
            onChange={(event) => handleChange('address', event.target.value)}
            style={inputStyle}
          />

          <input
            placeholder="URL immagine profilo opzionale"
            value={formData.pictureUrl}
            onChange={(event) => handleChange('pictureUrl', event.target.value)}
            style={inputStyle}
          />
        </div>

        {errorMessage && (
          <p
            style={{
              marginTop: '14px',
              color: '#fca5a5',
              fontWeight: 700,
              textAlign: 'center'
            }}
          >
            {errorMessage}
          </p>
        )}

        <button
          onClick={handleRegister}
          disabled={isSubmitting}
          style={{
            width: '100%',
            marginTop: '20px',
            padding: '13px',
            borderRadius: '14px',
            border: 'none',
            background: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
            color: 'white',
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
            fontWeight: 800,
            opacity: isSubmitting ? 0.7 : 1
          }}
        >
          {isSubmitting ? 'Invio richiesta...' : 'Invia richiesta'}
        </button>

        <div
          style={{
            marginTop: '18px',
            textAlign: 'center',
            color: '#94a3b8'
          }}
        >
          Hai già un account?{' '}
          <Link
            to="/login"
            style={{
              color: '#38bdf8',
              fontWeight: 700
            }}
          >
            Accedi
          </Link>
        </div>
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

export default RegisterPage;