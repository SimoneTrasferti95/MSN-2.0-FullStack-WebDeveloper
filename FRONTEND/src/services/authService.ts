import axios from 'axios';

const API_URL = 'http://localhost:3000/auth';

type LoginData = {
  email: string;
  password: string;
};

export type RegisterData = {
  name: string;
  surname: string;
  username: string;
  email: string;
  phone?: string;
  address?: string;
  pictureUrl?: string;
};

type ChangePasswordData = {
  currentPassword: string;
  newPassword: string;
};

type ForgotPasswordData = {
  email: string;
};

type ResetPasswordData = {
  token: string;
  newPassword: string;
};

export const loginUser = async (data: LoginData) => {
  const response = await axios.post(
    `${API_URL}/login`,
    data
  );

  return response.data;
};

export const registerUser = async (
  data: RegisterData
) => {
  const response = await axios.post(
    `${API_URL}/register`,
    data
  );

  return response.data;
};

export const changePassword = async (
  data: ChangePasswordData
) => {
  const token = localStorage.getItem('msn_token');

  const response = await axios.post(
    `${API_URL}/change-password`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data;
};

export const forgotPassword = async (
  data: ForgotPasswordData
) => {
  const response = await axios.post(
    `${API_URL}/forgot-password`,
    data
  );

  return response.data;
};

export const resetPassword = async (
  data: ResetPasswordData
) => {
  const response = await axios.post(
    `${API_URL}/reset-password`,
    data
  );

  return response.data;
};