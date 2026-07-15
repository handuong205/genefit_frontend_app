import { axiosClient } from '@/api/axios';
import { DailyNutritionResponse } from '../models/getDailyFoodTracking.model';


export const getFoodDailyTrackingService = async (date?: string) => {
  try {
    const res = await axiosClient.get<DailyNutritionResponse>(`/api/daily-logs/meals/history`, { params: { date } });
    if (res.status === 200) {
      return res.data;
    }
  } catch (error) {
    console.log('Error fetching daily food tracking:', error);
    // throw error;
  }
};
