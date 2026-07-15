import { axiosClient } from '@/api/axios';

import type { RegisterBody } from '../models/registerBody.model';

export const registerAccountService = async (body: RegisterBody) => {
  const response = await axiosClient.post('/api/users/register', body);

  return response.data;
};
