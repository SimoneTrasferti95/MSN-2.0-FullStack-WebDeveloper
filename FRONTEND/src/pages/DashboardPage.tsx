import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';

import type { User } from '../services/userService';
import type { Room } from '../services/roomService';

import { useTheme } from '../context/ThemeContext';

const DashboardPage = () => {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('msn_token');

    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  return (
    <div
      style={{
        height: '100vh',
        display: 'grid',
        gridTemplateColumns: '360px 1fr',
        background: isDark ? '#020617' : '#f8fafc',
        color: isDark ? 'white' : '#0f172a',
        fontFamily: 'Inter, sans-serif'
      }}
    >
      <Sidebar
        selectedRoom={selectedRoom}
        onSelectUser={setSelectedUser}
        onSelectRoom={setSelectedRoom}
      />

      <ChatWindow selectedUser={selectedUser} selectedRoom={selectedRoom} />
    </div>
  );
};

export default DashboardPage;