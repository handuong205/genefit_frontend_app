import { axiosClient } from '@/api/axios';


export const getDailyTrackingService = async () => {
  try {
    const res = await axiosClient.get('/api/daily-logs/today');
    if (res.status === 200) {
      return res.data.data;
    }
  } catch (error) {
    console.log('Error fetching daily tracking:', error);
    // throw error;
  }
};
