import { axiosClient } from '@/api/axios';

export interface SubscribePlanResult {
  requiresPayment: boolean;
  paymentUrl: string | null;
  subscription: unknown | null;
}

interface ApiDataResponse<T> {
  data: T;
}

export const subscribePlanService = async (planId: number): Promise<SubscribePlanResult> => {
  const response = await axiosClient.post<ApiDataResponse<SubscribePlanResult>>(
    '/api/subscriptions/subscribe',
    {
      planId,
      autoRenew: true,
    }
  );
  return response.data.data;
};
