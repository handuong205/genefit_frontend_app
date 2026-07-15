import { axiosClient } from "@/api/axios"
import { UserProfileRequest } from "../models/createFirstProfile.model"
import { UserProfile } from "../models/getUserProfile,model"

export const createFirstProfileService = async (data: UserProfileRequest): Promise<UserProfile> => {
  const response = await axiosClient.put('/api/users/me/profile', data);
  return response.data.data;
};
