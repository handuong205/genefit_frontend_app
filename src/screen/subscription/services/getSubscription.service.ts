import { axiosClient } from '@/api/axios';
import { SubscriptionPlanResponse } from '../models/subscription.model';

export const getSubscriptionService = async () => {
    const res = await axiosClient.post<SubscriptionPlanResponse>('/api/subscription-plans/active', {
      pageInfo: {
        pageNum: 1,
        pageSize: 10,
      },
    });
    return res.data;
};
