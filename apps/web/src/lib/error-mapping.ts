/**
 * API error codes and their user-friendly messages
 * Based on the API documentation error codes
 */
export const API_ERROR_CODES = {
  // Authentication errors
  IDENTITY_CONFLICT: 'IDENTITY_CONFLICT',
  IDENTITY_NOT_FOUND: 'IDENTITY_NOT_FOUND',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  INVALID_REFRESH_TOKEN: 'INVALID_REFRESH_TOKEN',
  MISSING_REFRESH_TOKEN: 'MISSING_REFRESH_TOKEN',
  NETWORK_ERROR: 'NETWORK_ERROR',

  // Authorization and rate limiting
  LOCKED: 'LOCKED',
  RATE_LIMITED: 'RATE_LIMITED',

  // Validation and data errors
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  DUPLICATE_DATA: 'DUPLICATE_DATA',
  FOREIGN_KEY_ERROR: 'FOREIGN_KEY_ERROR',
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',

  // Generic HTTP errors
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  CONFLICT: 'CONFLICT',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
} as const;

/**
 * User-friendly error messages mapping
 */
export const ERROR_MESSAGES: Record<string, string> = {
  // Authentication errors
  [API_ERROR_CODES.IDENTITY_CONFLICT]: '该邮箱已被注册，请使用其他邮箱或尝试登录',
  [API_ERROR_CODES.IDENTITY_NOT_FOUND]: '邮箱未注册，请检查邮箱地址或注册新账户',
  [API_ERROR_CODES.INVALID_CREDENTIALS]: '邮箱或密码错误，请重新输入',
  [API_ERROR_CODES.INVALID_REFRESH_TOKEN]: '登录已过期，请重新登录',
  [API_ERROR_CODES.MISSING_REFRESH_TOKEN]: '登录状态异常，请重新登录',
  [API_ERROR_CODES.NETWORK_ERROR]: '网络连接异常，请检查网络后重试',

  // Authorization and rate limiting
  [API_ERROR_CODES.LOCKED]: '账户因多次登录失败被临时锁定，请稍后再试',
  [API_ERROR_CODES.RATE_LIMITED]: '操作过于频繁，请稍后再试',

  // Validation and data errors
  [API_ERROR_CODES.VALIDATION_FAILED]: '输入信息有误，请检查后重新提交',
  [API_ERROR_CODES.DUPLICATE_DATA]: '数据重复，请检查输入信息',
  [API_ERROR_CODES.FOREIGN_KEY_ERROR]: '关联数据错误，请联系客服',
  [API_ERROR_CODES.RESOURCE_NOT_FOUND]: '请求的资源不存在',

  // Generic HTTP errors
  [API_ERROR_CODES.BAD_REQUEST]: '请求参数错误，请检查输入信息',
  [API_ERROR_CODES.UNAUTHORIZED]: '未授权访问，请先登录',
  [API_ERROR_CODES.FORBIDDEN]: '权限不足，无法执行此操作',
  [API_ERROR_CODES.CONFLICT]: '操作冲突，请刷新页面后重试',
  [API_ERROR_CODES.INTERNAL_SERVER_ERROR]: '服务器内部错误，请稍后重试',
};

/**
 * Default error message for unknown error codes
 */
export const DEFAULT_ERROR_MESSAGE = '操作失败，请稍后重试';

/**
 * API error response type
 */
export interface ValidationErrorDetail {
  field?: string;
  message?: string;
  [key: string]: unknown;
}

export interface ApiErrorDetails {
  errors?: ValidationErrorDetail[];
  [key: string]: unknown;
}

export interface ApiErrorResponse {
  code: string;
  message: string;
  details?: ApiErrorDetails;
  timestamp?: string;
  path?: string;
  method?: string;
}

/**
 * Maps API error code to user-friendly message
 * @param errorCode - The error code from the API
 * @returns User-friendly error message
 */
export function mapErrorCodeToMessage(errorCode: string): string {
  return ERROR_MESSAGES[errorCode] || DEFAULT_ERROR_MESSAGE;
}

/**
 * Extracts error information from API response
 * @param error - Error object or response
 * @returns Structured error information
 */
export interface ExtractedApiError {
  code: string;
  message: string;
  userMessage: string;
  details?: ApiErrorDetails | null;
}

const hasContentTypeJson = (response: Response): boolean =>
  response.headers.get('content-type')?.includes('application/json') ?? false;

const normaliseApiErrorDetails = (details: unknown): ApiErrorDetails | undefined => {
  if (typeof details !== 'object' || details === null) {
    return undefined;
  }

  const typed = details as ApiErrorDetails;
  if (!Array.isArray(typed.errors)) {
    return typed;
  }

  typed.errors = typed.errors.filter((item): item is ValidationErrorDetail => {
    if (typeof item !== 'object' || item === null) {
      return false;
    }
    const maybeDetail = item;
    return typeof maybeDetail.field === 'string' || typeof maybeDetail.message === 'string';
  });

  return typed;
};

const parseResponseError = async (response: Response): Promise<ApiErrorResponse> => {
  if (hasContentTypeJson(response)) {
    const data = await response.json().catch<unknown>(() => null);
    if (typeof data === 'object' && data !== null) {
      const candidate = data as Partial<ApiErrorResponse>;
      const code = typeof candidate.code === 'string' ? candidate.code : 'UNKNOWN_ERROR';
      const message =
        typeof candidate.message === 'string'
          ? candidate.message
          : `HTTP ${response.status}: ${response.statusText}`;

      return {
        code,
        message,
        details: normaliseApiErrorDetails(candidate.details),
        timestamp: candidate.timestamp,
        path: candidate.path,
        method: candidate.method,
      };
    }
  }

  return {
    code: 'UNKNOWN_ERROR',
    message: `HTTP ${response.status}: ${response.statusText}`,
  };
};

export async function extractApiError(error: unknown): Promise<ExtractedApiError> {
  let apiError: ApiErrorResponse;

  if (error instanceof Response) {
    apiError = await parseResponseError(error);
  } else if (error instanceof Error) {
    const isNetworkError =
      error.message === 'NETWORK_RETRY_EXHAUSTED' || error.name === 'TypeError';

    apiError = {
      code: isNetworkError ? API_ERROR_CODES.NETWORK_ERROR : 'UNKNOWN_ERROR',
      message: error.message,
    };
  } else if (typeof error === 'object' && error !== null && 'code' in error) {
    const candidate = error as Partial<ApiErrorResponse>;
    apiError = {
      code: typeof candidate.code === 'string' ? candidate.code : 'UNKNOWN_ERROR',
      message: typeof candidate.message === 'string' ? candidate.message : DEFAULT_ERROR_MESSAGE,
      details: normaliseApiErrorDetails(candidate.details),
      timestamp: candidate.timestamp,
      path: candidate.path,
      method: candidate.method,
    };
  } else {
    apiError = {
      code: 'UNKNOWN_ERROR',
      message: String(error) || 'Unknown error occurred',
    };
  }

  const code = apiError.code || 'UNKNOWN_ERROR';

  return {
    code,
    message: apiError.message,
    userMessage: mapErrorCodeToMessage(code),
    details: apiError.details ?? null,
  };
}

/**
 * Handles validation errors from the API
 * @param details - Validation error details from API
 * @returns Field-specific error messages
 */
export function extractValidationErrors(details?: ApiErrorDetails | null): Record<string, string> {
  if (!details?.errors || !Array.isArray(details.errors)) {
    return {};
  }

  const fieldErrors: Record<string, string> = {};

  for (const validationError of details.errors) {
    if (!validationError) {
      continue;
    }

    const field = validationError.field;
    const message = validationError.message;

    if (typeof field === 'string' && typeof message === 'string') {
      fieldErrors[field] = message;
    }
  }

  return fieldErrors;
}

/**
 * Determines if an error should trigger a retry action
 * @param errorCode - The error code
 * @returns Whether the error should trigger a retry
 */
export function shouldRetryOnError(errorCode: string): boolean {
  const retryableErrors: string[] = [
    API_ERROR_CODES.RATE_LIMITED,
    API_ERROR_CODES.INTERNAL_SERVER_ERROR,
    API_ERROR_CODES.NETWORK_ERROR,
  ];

  return retryableErrors.some((code) => code === errorCode);
}

/**
 * Gets retry delay in milliseconds based on error code
 * @param errorCode - The error code
 * @returns Retry delay in milliseconds
 */
export function getRetryDelay(errorCode: string): number {
  switch (errorCode) {
    case API_ERROR_CODES.RATE_LIMITED:
      return 5000; // 5 seconds
    case API_ERROR_CODES.LOCKED:
      return 30000; // 30 seconds
    default:
      return 2000; // 2 seconds
  }
}
