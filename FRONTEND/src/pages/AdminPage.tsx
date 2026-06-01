import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  approvePendingUser,
  createAdminUser,
  deleteAdminUser,
  getAdminUsers,
  getPendingUsers,
  rejectPendingUser,
  type CreateUserData
} from '../services/adminService';

import type { User } from '../services/userService';

import AdminHeader from '../components/admin/AdminHeader';
import CreateUserForm from '../components/admin/CreateUserForm';
import UsersTable from '../components/admin/UsersTable';

const emptyForm: CreateUserData = {
  name: '',
  surname: '',
  username: '',
  email: '',
  phone: '',
  address: '',
  role: 'USER',
  initialPassword: ''
};

const AdminPage = () => {
  const navigate = useNavigate();

  const [users, setUsers] = useState<User[]>([]);
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [formData, setFormData] =
    useState<CreateUserData>(emptyForm);

  useEffect(() => {
    const storedUser = localStorage.getItem('msn_user');

    const user = storedUser
      ? JSON.parse(storedUser)
      : null;

    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'ADMIN') {
      navigate('/dashboard');
      return;
    }

    loadData();
  }, [navigate]);

  const loadData = async () => {
    try {
      setIsLoading(true);

      const [usersData, pendingData] =
        await Promise.all([
          getAdminUsers(),
          getPendingUsers()
        ]);

      setUsers(usersData);
      setPendingUsers(pendingData);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateUser = async () => {
    try {
      await createAdminUser(formData);

      setFormData(emptyForm);

      await loadData();

      alert('Utente creato con successo');
    } catch (error) {
      console.log(error);
      alert('Errore creazione utente');
    }
  };

  const handleDeleteUser = async (
    userId: number
  ) => {
    const confirmed = window.confirm(
      'Vuoi davvero eliminare questo utente?'
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteAdminUser(userId);

      await loadData();

      alert('Utente eliminato');
    } catch (error) {
      console.log(error);
      alert('Errore eliminazione utente');
    }
  };

  const handleApproveUser = async (
    userId: number
  ) => {
    try {
      const result =
        await approvePendingUser(userId);

      await loadData();

      alert(
        `Utente approvato.\n\nPassword temporanea:\n${result.temporaryPassword}`
      );
    } catch (error) {
      console.log(error);
      alert('Errore approvazione utente');
    }
  };

  const handleRejectUser = async (
    userId: number
  ) => {
    const confirmed = window.confirm(
      'Vuoi rifiutare questa registrazione?'
    );

    if (!confirmed) {
      return;
    }

    try {
      await rejectPendingUser(userId);

      await loadData();

      alert('Registrazione rifiutata');
    } catch (error) {
      console.log(error);
      alert('Errore rifiuto registrazione');
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#020617',
        color: 'white',
        padding: '32px',
        fontFamily: 'Inter, sans-serif'
      }}
    >
      <AdminHeader />

      {pendingUsers.length > 0 && (
        <div
          style={{
            marginBottom: '32px',
            padding: '24px',
            borderRadius: '22px',
            background: 'rgba(255,255,255,0.05)',
            border:
              '1px solid rgba(255,255,255,0.08)'
          }}
        >
          <h2
            style={{
              marginTop: 0,
              marginBottom: '18px'
            }}
          >
            Richieste registrazione
          </h2>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px'
            }}
          >
            {pendingUsers.map((user) => (
              <div
                key={user.id}
                style={{
                  display: 'flex',
                  justifyContent:
                    'space-between',
                  alignItems: 'center',
                  padding: '16px',
                  borderRadius: '16px',
                  background:
                    'rgba(255,255,255,0.04)'
                }}
              >
                <div>
                  <strong>
                    {user.name} {user.surname}
                  </strong>

                  <div
                    style={{
                      color: '#94a3b8',
                      marginTop: '4px',
                      fontSize: '14px'
                    }}
                  >
                    {user.email}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: '10px'
                  }}
                >
                  <button
                    onClick={() =>
                      handleRejectUser(user.id)
                    }
                    style={{
                      padding:
                        '10px 14px',
                      borderRadius: '12px',
                      border: 'none',
                      background: '#ef4444',
                      color: 'white',
                      cursor: 'pointer',
                      fontWeight: 700
                    }}
                  >
                    Rifiuta
                  </button>

                  <button
                    onClick={() =>
                      handleApproveUser(user.id)
                    }
                    style={{
                      padding:
                        '10px 14px',
                      borderRadius: '12px',
                      border: 'none',
                      background: '#22c55e',
                      color: 'white',
                      cursor: 'pointer',
                      fontWeight: 700
                    }}
                  >
                    Approva
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <CreateUserForm
        formData={formData}
        onChange={setFormData}
        onSubmit={handleCreateUser}
      />

      <UsersTable
        users={users}
        isLoading={isLoading}
        onDeleteUser={handleDeleteUser}
      />
    </div>
  );
};

export default AdminPage;