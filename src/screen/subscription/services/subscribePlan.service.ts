import { axiosClient } from '@/api/axios';

export const subscribePlanService = async (planId: number) => {
  const response = await axiosClient.post('/api/users/subscribe', {
    planId,
    autoRenew: true,
  });
  return response.data;
};
