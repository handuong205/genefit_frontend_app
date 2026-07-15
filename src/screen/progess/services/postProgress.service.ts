import { axiosClient } from '@/api/axios';
import { WeightProgress } from '../models/postProgress.model';
import type { ApiResponse } from '@/model/ApiResponse.model';

export const postWeightProgressService = async (currentWeight: number) => {
    const res = await axiosClient.post<ApiResponse<WeightProgress>>('/api/weight-progress', {
      currentWeight,
    });
    return res.data.data;
};
