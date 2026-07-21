import { axiosClient } from '@/api/axios';

export interface InitMomoPaymentResult {
  orderCode: string;
  payUrl: string;
}

export const initMomoPaymentService = async (planId: number): Promise<InitMomoPaymentResult> => {
  const response = await axiosClient.post<InitMomoPaymentResult>('/api/payment/init', {
    planId,
    paymentMethod: 'MOMO',
  });

  return response.data;
};
