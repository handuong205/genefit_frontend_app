import { ENV } from '@/config/env.config';
import type { ApiErrorResponse, ApiResponse } from '@/model/ApiResponse.model';
import type { LoginResponse } from '@/model/auth/loginResponse.model';
import { useAuthStore } from '@/store/useAuthStore';
import { decodeToken } from '@/utils/jwt';
import axios, { AxiosError, create } from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';

export const MSG_CONSTANT = {
  CUSTOMER_ACCESS_TOKEN_EXPIRED: 'CUSTOMER_ACCESS_TOKEN_EXPIRED',
  ADMIN_ACCESS_TOKEN_EXPIRED: 'Access token has expired',
};

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

type RefreshTokenResponse = ApiResponse<LoginResponse> & {
  token?: string;
  accessToken?: string;
  refreshToken?: string;
};

type RefreshTokenPayload = Partial<LoginResponse> & {
  token?: string;
};

const AUTH_SKIP_REFRESH_PATHS = [
  '/api/auth/login',
  '/api/auth/refresh',
  '/api/auth/logout',
  '/api/auth/google',
  '/api/auth/introspect',
];

export const axiosClient = create({
  baseURL: ENV.API_URL,
  timeout: 30000,
  withCredentials: true,
});

export const axiosAdminClient = create({
  baseURL: ENV.API_URL,
  timeout: 30000,
  withCredentials: false,
});

const attachAccessToken = (config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
};

const extractMessage = (value: unknown) => {
  if (!value || typeof value !== 'object' || !('message' in value)) return undefined;

  const message = (value as { message?: unknown }).message;
  return typeof message === 'string' && message.trim() ? message : undefined;
};

const getErrorMessage = (data: ApiErrorResponse | undefined, error: AxiosError) =>
  extractMessage(data) ?? extractMessage(data?.data) ?? data?.error?.message ?? error.message;

const getErrorCode = (data: ApiErrorResponse | undefined) => data?.error?.code;

const shouldSkipRefresh = (request: RetryableRequestConfig) => {
  const url = request.url ?? '';

  return AUTH_SKIP_REFRESH_PATHS.some((path) => url.includes(path));
};

const isAuthExpiredError = (error: AxiosError) => {
  const errorData = error.response?.data as ApiErrorResponse | undefined;
  const errorMessage = getErrorMessage(errorData, error);
  const errorCode = getErrorCode(errorData);

  return (
    error.response?.status === 401 ||
    errorMessage === MSG_CONSTANT.CUSTOMER_ACCESS_TOKEN_EXPIRED ||
    errorMessage === MSG_CONSTANT.ADMIN_ACCESS_TOKEN_EXPIRED ||
    errorCode === 'AU_001'
  );
};

const normalizeAxiosError = (error: AxiosError) => {
  const errorData = error.response?.data as ApiErrorResponse | undefined;

  return {
    message: getErrorMessage(errorData, error),
    errors: errorData?.errors ?? [],
    error: errorData?.error,
    status: error.response?.status,
    data: errorData,
  };
};

const extractRefreshPayload = (response: RefreshTokenResponse): RefreshTokenPayload =>
  (response.data ?? response) as RefreshTokenPayload;

const setRequestAuthorization = (request: RetryableRequestConfig, token: string) => {
  if (request.headers) {
    request.headers.Authorization = `Bearer ${token}`;
  }
};

const refreshAccessToken = async () => {
  const { refreshToken, setAuth, clearAuth } = useAuthStore.getState();

  if (!refreshToken) {
    clearAuth();
    throw new Error('NO_REFRESH_TOKEN');
  }

  const refreshResponse = await axios.post<RefreshTokenResponse>(
    `${ENV.API_URL}/api/auth/refresh`,
    { refreshToken },
    {
      timeout: 30000,
      withCredentials: false,
    }
  );

  const payload = extractRefreshPayload(refreshResponse.data);
  const newAccessToken = payload.accessToken ?? payload.token;
  const newRefreshToken = payload.refreshToken ?? refreshToken;

  if (!newAccessToken) {
    clearAuth();
    throw new Error('INVALID_REFRESH_RESPONSE');
  }

  setAuth(decodeToken(newAccessToken), newAccessToken, newRefreshToken);

  return newAccessToken;
};

let isRefreshing = false;
let failedQueue: {
  resolve: () => void;
  reject: (reason?: unknown) => void;
}[] = [];

const processQueue = (error: unknown = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve();
    }
  });
  failedQueue = [];
};

const handleAuthError = async (error: AxiosError, requestClient = axiosClient) => {
  const originalRequest = error.config as RetryableRequestConfig | undefined;

  if (!originalRequest) {
    return Promise.reject(normalizeAxiosError(error));
  }

  if (isAuthExpiredError(error) && !originalRequest._retry && !shouldSkipRefresh(originalRequest)) {
    if (isRefreshing) {
      originalRequest._retry = true;

      return new Promise<void>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then(() => requestClient(originalRequest));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const newToken = await refreshAccessToken();
      setRequestAuthorization(originalRequest, newToken);
      processQueue();

      return requestClient(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError);
      useAuthStore.getState().clearAuth();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }

  if (error.response?.status === 401 && !shouldSkipRefresh(originalRequest)) {
    useAuthStore.getState().clearAuth();
  }

  return Promise.reject(normalizeAxiosError(error));
};

axiosClient.interceptors.request.use(attachAccessToken);

axiosClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => handleAuthError(error, axiosClient)
);

axiosAdminClient.interceptors.request.use(attachAccessToken);

axiosAdminClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (!error.response) {
      return Promise.reject({ message: 'Khong the ket noi den server Admin' });
    }

    return handleAuthError(error, axiosAdminClient);
  }
);
