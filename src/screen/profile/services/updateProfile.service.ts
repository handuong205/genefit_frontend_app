import { axiosClient } from '@/api/axios';
import type { UserProfileRequest } from '../models/createFirstProfile.model';
import type { UserProfile } from '../models/getUserProfile,model';

export const updateProfileService = async (data: UserProfileRequest): Promise<UserProfile> => {
  const response = await axiosClient.put('/api/users/me/profile', data);
  return response.data.data;
};
