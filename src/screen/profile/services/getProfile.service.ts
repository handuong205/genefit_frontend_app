import { axiosClient } from '@/api/axios';
import type { UserResponse } from '../models/getUserProfile,model';

export const getProfileService = async (accessToken?: string): Promise<UserResponse> => {
  const response = await axiosClient.get('/api/users/me', accessToken ? {
    headers: { Authorization: `Bearer ${accessToken}` },
  } : undefined);
  return response.data.data;
};
