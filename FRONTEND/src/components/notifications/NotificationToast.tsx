import { useEffect } from 'react';

type NotificationToastProps = {
  title: string;
  message: string;
  type?: 'message' | 'nudge' | 'call';
  onClose: () => void;
};

const NotificationToast = ({
  title,
  message,
  type = 'message',
  onClose
}: NotificationToastProps) => {
  useEffect(() => {
    const timeout = setTimeout(() => {
      onClose();
    }, 4500);

    return () => clearTimeout(timeout);
  }, [onClose]);

  const icon = getIcon(type);

  return (
    <div style={toastStyle}>
      <div style={iconStyle}>
        {icon}
      </div>

      <div style={{ flex: 1 }}>
        <h4
          style={{
            margin: 0,
            fontSize: '14px'
          }}
        >
          {title}
        </h4>

        <p
          style={{
            margin: '4px 0 0',
            color: '#cbd5e1',
            fontSize: '13px',
            lineHeight: 1.4
          }}
        >
          {message}
        </p>
      </div>
    </div>
  );
};

const getIcon = (
  type: 'message' | 'nudge' | 'call'
) => {
  if (type === 'call') {
    return '📞';
  }

  if (type === 'nudge') {
    return '⚡';
  }

  return '💬';
};

const toastStyle: React.CSSProperties = {
  position: 'fixed',
  bottom: '24px',
  right: '24px',
  width: '320px',
  padding: '16px',
  borderRadius: '18px',
  background:
    'linear-gradient(135deg, rgba(15,23,42,0.96), rgba(30,41,59,0.96))',
  border: '1px solid rgba(255,255,255,0.12)',
  boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
  color: 'white',
  display: 'flex',
  gap: '12px',
  zIndex: 9999,
  animation: 'slideIn 0.25s ease'
};

const iconStyle: React.CSSProperties = {
  width: '42px',
  height: '42px',
  borderRadius: '14px',
  background:
    'linear-gradient(135deg, #2563eb, #06b6d4)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '20px'
};

export default NotificationToast;