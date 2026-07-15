import { axiosClient } from '@/api/axios';

export const getUserSubscriptionService = async () => {
  const response = await axiosClient.get('/api/users/my-plan');
  return response.data;
};
