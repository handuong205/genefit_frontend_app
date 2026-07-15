import { axiosClient } from '@/api/axios';
import type { LoginResponse } from '@/model/auth/loginResponse.model';

export interface UpgradeGuestRequest {
  username: string;
  email: string;
  passwordHash: string;
  otpCode: string;
}

export const guestRegisterAccountService = async (body: UpgradeGuestRequest): Promise<LoginResponse> => {
  const response = await axiosClient.post('/api/users/me/upgrade', body);
  return response.data.data;
};
