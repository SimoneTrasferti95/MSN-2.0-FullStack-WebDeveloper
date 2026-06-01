import apiClient from '../API/apiClient';

export type User = {
  id: number;
  name: string;
  surname: string;
  username: string;
  email: string;
  pictureUrl: string | null;
  role: 'USER' | 'ADMIN';
  status: 'ONLINE' | 'OFFLINE' | 'AWAY' | 'HIDDEN';
};

type UsersResponse = {
  users: User[];
};

type UploadAvatarResponse = {
  message: string;
  pictureUrl: string;
};

export const getUsers = async (): Promise<User[]> => {
  const response =
    await apiClient.get<UsersResponse>('/user');

  return response.data.users;
};

export const leaveMsn2 = async (): Promise<string> => {
  const response =
    await apiClient.delete<{ message: string }>('/user/me');

  return response.data.message;
};

export const uploadAvatar = async (
  file: File
): Promise<string> => {
  const formData = new FormData();

  formData.append('avatar', file);

  const response =
    await apiClient.post<UploadAvatarResponse>(
      '/upload/avatar',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }
    );

  return response.data.pictureUrl;
};