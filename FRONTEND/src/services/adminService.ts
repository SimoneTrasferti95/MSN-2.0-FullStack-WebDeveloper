import apiClient from '../API/apiClient';
import type { User } from './userService';

type AdminUsersResponse = {
  message: string;
  users: User[];
};

type ApproveUserResponse = {
  message: string;
  temporaryPassword: string;
  user: User;
};

export type CreateUserData = {
  name: string;
  surname: string;
  username: string;
  email: string;
  phone?: string;
  address?: string;
  role: 'USER' | 'ADMIN';
  initialPassword: string;
};

type CreateUserResponse = {
  message: string;
  user: User;
};

export const getAdminUsers = async (): Promise<User[]> => {
  const response =
    await apiClient.get<AdminUsersResponse>('/admin/users');

  return response.data.users;
};

export const getPendingUsers = async (): Promise<User[]> => {
  const response =
    await apiClient.get<AdminUsersResponse>(
      '/admin/pending-users'
    );

  return response.data.users;
};

export const approvePendingUser = async (
  userId: number
): Promise<ApproveUserResponse> => {
  const response =
    await apiClient.post<ApproveUserResponse>(
      `/admin/users/${userId}/approve`
    );

  return response.data;
};

export const rejectPendingUser = async (
  userId: number
): Promise<void> => {
  await apiClient.post(
    `/admin/users/${userId}/reject`
  );
};

export const createAdminUser = async (
  data: CreateUserData
): Promise<User> => {
  const response = await apiClient.post<CreateUserResponse>(
    '/admin/create-user',
    data
  );

  return response.data.user;
};

export const deleteAdminUser = async (
  userId: number
): Promise<void> => {
  await apiClient.delete(`/admin/users/${userId}`);
};