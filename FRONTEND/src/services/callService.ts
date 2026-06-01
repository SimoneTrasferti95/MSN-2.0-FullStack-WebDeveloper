import apiClient from '../API/apiClient';

export type CallType = 'AUDIO' | 'VIDEO';

export type CallSession = {
  id: number;
  roomId: number;
  createdById: number;
  type: CallType;
  status: 'ONGOING' | 'ENDED' | 'CANCELLED';
  startedAt: string;
  endedAt: string | null;
};

type CreateCallResponse = {
  message: string;
  call: CallSession;
};

type EndCallResponse = {
  message: string;
  call: CallSession;
};

export const createCallSession = async (
  roomId: number,
  type: CallType
): Promise<CallSession> => {
  const response = await apiClient.post<CreateCallResponse>(
    `/rooms/${roomId}/calls`,
    { type }
  );

  return response.data.call;
};

export const endCallSession = async (
  callId: number
): Promise<CallSession> => {
  const response = await apiClient.patch<EndCallResponse>(
    `/calls/${callId}/end`
  );

  return response.data.call;
};