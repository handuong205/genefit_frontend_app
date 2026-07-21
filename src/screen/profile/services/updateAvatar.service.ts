import { axiosClient } from '@/api/axios';

export const updateAvatarService = async (avatarUrl: string): Promise<string> => {
  const response = await axiosClient.put('/api/users/me/avatar', { avatarUrl });
  return response.data.data ?? avatarUrl;
};
