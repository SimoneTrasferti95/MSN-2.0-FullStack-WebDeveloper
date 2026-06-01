import apiClient from '../API/apiClient';
import type { User } from './userService';

export type Message = {
  id: number;
  userId: number;
  content: string;
  roomId: number;
  date: string;
  status: 'SENT' | 'DELIVERED' | 'READ';
  type: 'TEXT' | 'IMAGE' | 'AUDIO';
  imageUrl: string | null;
  sender: User | null;
};

export type RoomMember = {
  roomId: number;
  userId: number;
  role: 'OWNER' | 'ADMIN' | 'MEMBER';
  joinedAt: string;
  leftAt: string | null;
  lastReadAt: string | null;
  mutedUntil: string | null;
  user: User;
};

export type Room = {
  id: number;
  name: string | null;
  isGroup: boolean;
  directKey: string | null;
  created: string;
  members: RoomMember[];
  lastMessage?: Message | null;
};

type CreateRoomResponse = {
  message: string;
  room: Room;
};

type GetRoomsResponse = {
  message: string;
  rooms: Room[];
};

type GetMessagesResponse = {
  message: string;
  messages: Message[];
  nextCursor: number | null;
};

type SendMessageResponse = {
  message: string;
  data: Message;
};

type UploadChatImageResponse = {
  message: string;
  imageUrl: string;
};

type UploadChatAudioResponse = {
  message: string;
  audioUrl: string;
};

type LeaveRoomResponse = {
  message: string;
};

export const getMyRooms = async (): Promise<Room[]> => {
  const response = await apiClient.get<GetRoomsResponse>('/rooms/my');

  return response.data.rooms;
};

export const createDirectRoom = async (
  memberId: number
): Promise<Room> => {
  const response = await apiClient.post<CreateRoomResponse>('/rooms', {
    isGroup: false,
    memberIds: [memberId]
  });

  return response.data.room;
};

export const createGroupRoom = async (
  name: string,
  memberIds: number[]
): Promise<Room> => {
  const response = await apiClient.post<CreateRoomResponse>('/rooms', {
    name,
    isGroup: true,
    memberIds
  });

  return response.data.room;
};

export const getRoomMessages = async (
  roomId: number
): Promise<Message[]> => {
  const response = await apiClient.get<GetMessagesResponse>(
    `/rooms/${roomId}/messages`
  );

  return response.data.messages;
};

export const sendRoomMessage = async (
  roomId: number,
  content: string
): Promise<Message> => {
  const response = await apiClient.post<SendMessageResponse>(
    `/rooms/${roomId}/messages`,
    { content }
  );

  return response.data.data;
};

export const uploadChatImage = async (
  file: File
): Promise<string> => {
  const formData = new FormData();

  formData.append('image', file);

  const response = await apiClient.post<UploadChatImageResponse>(
    '/upload/chat-image',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  );

  return response.data.imageUrl;
};

export const uploadChatAudio = async (
  file: File
): Promise<string> => {
  const formData = new FormData();

  formData.append('audio', file);

  const response = await apiClient.post<UploadChatAudioResponse>(
    '/upload/chat-audio',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  );

  return response.data.audioUrl;
};

export const leaveRoom = async (
  roomId: number
): Promise<string> => {
  try {
    const response = await apiClient.post<LeaveRoomResponse>(
      `/rooms/${roomId}/leave`
    );

    return response.data.message;
  } catch (error: any) {
    console.log(
      'LEAVE ROOM ERROR:',
      error.response?.data
    );

    throw error;
  }
};