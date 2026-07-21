import { axiosClient } from '@/api/axios';
import { SubscriptionPlanResponse } from '../models/subscription.model';

export const getSubscriptionService = async () => {
  const res = await axiosClient.get<SubscriptionPlanResponse>('/api/subscriptions/plans/active', {
    params: {
      pageNum: 1,
      pageSize: 10,
    },
  });
  return res.data;
};
