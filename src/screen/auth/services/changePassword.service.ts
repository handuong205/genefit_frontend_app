import { axiosClient } from '@/api/axios';


export const changePasswordService = async (oldPassword: string, newPassword: string) => {
  const response = await axiosClient.post('/api/users/change-password', {
    oldPassword,
    newPassword
  });

  return response.data;
};

export const resetPasswordService = async (email: string, otpCode: string, newPassword: string) => {
  const response = await axiosClient.post('/api/users/reset-password', {
    email,
    otpCode,
    newPassword
  });

  return response.data;
};

