import axios from 'axios';

import { ENV } from '@/config/env.config';

type LogoutRequest = {
  accessToken: string;
  refreshToken: string;
};

export const LogoutService = async (data: LogoutRequest) => {
  if (!data.accessToken && !data.refreshToken) {
    return null;
  }

  const response = await axios.post(`${ENV.API_URL}/api/auth/logout`, data, {
    timeout: 30000,
    withCredentials: false,
    headers: data.accessToken
      ? {
          Authorization: `Bearer ${data.accessToken}`,
        }
      : undefined,
  });

  return response;
};
