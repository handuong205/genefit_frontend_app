import { axiosClient } from '@/api/axios';

export const otpRequestService = async (email: string) => {
  const response = await axiosClient.post('/api/users/send-otp', null, {
    params: { email },
  });

  return response.data;
};
