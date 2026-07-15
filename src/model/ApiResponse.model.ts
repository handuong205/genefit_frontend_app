export interface ApiFieldError {
  field?: string;
  message: string;
}

export interface ApiErrorDetail {
  code?: string;
  message?: string;
  path?: string;
  status?: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string | null;
  data?: T;
  error?: ApiErrorDetail | null;
  timestamp?: string;
  errors?: ApiFieldError[];
}

export type ApiErrorResponse = ApiResponse<unknown>;
