import { axiosClient } from '@/api/axios';
import type { CurrentSubscription } from '../models/subscription.model';

interface ApiDataResponse<T> {
  data: T;
}

export const getUserSubscriptionService = async (): Promise<CurrentSubscription> => {
  const response =
    await axiosClient.get<ApiDataResponse<CurrentSubscription>>('/api/subscriptions/me');
  return response.data.data;
};
