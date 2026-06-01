export const backgroundStyle: React.CSSProperties = {
  minHeight: '100vh',
  background:
    'radial-gradient(circle at top, #2563eb 0%, #0f172a 45%, #020617 100%)',
  color: 'white',
  overflow: 'hidden'
};

export const introScreenStyle: React.CSSProperties = {
  height: '100vh',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  textAlign: 'center',
  padding: '30px'
};
export const introTitleStyle: React.CSSProperties = {
  fontSize: 'clamp(34px, 6vw, 78px)',
  marginBottom: '18px',
  letterSpacing: '-1.5px',
  fontFamily: 'Poppins, sans-serif',
  fontWeight: 800
};

export const introSubtitleStyle: React.CSSProperties = {
  fontSize: 'clamp(16px, 2.5vw, 26px)',
  maxWidth: '780px',
  color: '#dbeafe',
  lineHeight: 1.4,
  fontFamily: 'Inter, sans-serif'
};

export const loginPageStyle: React.CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '20px',
  position: 'relative'
};

export const cardStyle: React.CSSProperties = {
  width: '420px',
  padding: '42px',
  borderRadius: '28px',
  background: 'rgba(15, 23, 42, 0.82)',
  backdropFilter: 'blur(18px)',
  boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
  border: '1px solid rgba(255,255,255,0.12)'
};

export const formStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '18px'
};

export const inputStyle: React.CSSProperties = {
  padding: '16px',
  borderRadius: '14px',
  border: '1px solid rgba(255,255,255,0.12)',
  background: 'rgba(255,255,255,0.08)',
  color: 'white',
  fontSize: '16px',
  outline: 'none',
  fontFamily: 'Inter, sans-serif'
};

export const buttonStyle: React.CSSProperties = {
  padding: '16px',
  borderRadius: '14px',
  border: 'none',
  background: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
  color: 'white',
  fontSize: '16px',
  fontWeight: 700,
  cursor: 'pointer',
  fontFamily: 'Inter, sans-serif'
};