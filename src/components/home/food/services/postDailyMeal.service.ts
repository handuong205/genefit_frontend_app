import { axiosClient } from '@/api/axios';

import type {
  AddFoodToMealRequest,
  AddFoodToMealResponse,
} from '../models/postDailtMealBody.model';

type PostDailyMealApiResponse =
  | AddFoodToMealResponse
  | {
      data?: AddFoodToMealResponse;
    };

export const postDailyMealService = async (
  data: AddFoodToMealRequest
): Promise<AddFoodToMealResponse> => {
  const response = await axiosClient.post<PostDailyMealApiResponse>(
    '/api/daily-logs/meals/manual-foods',
    data
  );

  const payload = response.data;

  return 'data' in payload && payload.data ? payload.data : (payload as AddFoodToMealResponse);
};
