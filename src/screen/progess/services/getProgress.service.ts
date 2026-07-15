import { axiosClient } from '@/api/axios';
import { ProgressResponse } from '../models/getProgress.model';

export const getProgressHistoryService = async () => {
    const res = await axiosClient.get<ProgressResponse>('/api/weight-progress/history', {
      params: {
          pageNum: 0,
          pageSize: 10,
      },
    });
    return res.data;
};
