import { z } from 'zod';

// 通用 API 响应接口
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  message?: string;
  timestamp: string;
  requestId: string;
}

// 成功响应
export interface ApiSuccessResponse<T = any> extends ApiResponse<T> {
  success: true;
  data: T;
}

// 错误响应
export interface ApiErrorResponse extends ApiResponse {
  success: false;
  error: ApiError;
}

// API 错误信息
export interface ApiError {
  code: string;
  message: string;
  details?: any;
  field?: string;
  stack?: string; // 仅开发环境
}

// 分页请求参数
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// 分页响应数据
export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// 排序参数
export interface SortParams {
  field: string;
  order: 'asc' | 'desc';
}

// 过滤参数
export interface FilterParams {
  [key: string]: any;
}

// 搜索参数
export interface SearchParams {
  query?: string;
  filters?: FilterParams;
  sort?: SortParams;
  pagination?: PaginationParams;
}

// 批量操作请求
export interface BatchRequest<T> {
  items: T[];
  operation: string;
}

// 批量操作响应
export interface BatchResponse<T> {
  successful: T[];
  failed: Array<{
    item: T;
    error: ApiError;
  }>;
  summary: {
    total: number;
    successful: number;
    failed: number;
  };
}

// 文件上传响应
export interface FileUploadResponse {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  uploadedAt: string;
}

// 错误代码枚举
export enum ErrorCode {
  // 通用错误 (1000-1999)
  UNKNOWN_ERROR = 'COMMON_1000',
  INVALID_REQUEST = 'COMMON_1001',
  VALIDATION_ERROR = 'COMMON_1002',
  UNAUTHORIZED = 'COMMON_1003',
  FORBIDDEN = 'COMMON_1004',
  NOT_FOUND = 'COMMON_1005',
  CONFLICT = 'COMMON_1006',
  RATE_LIMITED = 'COMMON_1007',
  INTERNAL_ERROR = 'COMMON_1008',
  SERVICE_UNAVAILABLE = 'COMMON_1009',

  // 用户相关错误 (2000-2999)
  USER_NOT_FOUND = 'USER_2001',
  USER_ALREADY_EXISTS = 'USER_2002',
  INVALID_CREDENTIALS = 'USER_2003',
  EMAIL_NOT_VERIFIED = 'USER_2004',
  PHONE_NOT_VERIFIED = 'USER_2005',
  ACCOUNT_SUSPENDED = 'USER_2006',
  INSUFFICIENT_PERMISSIONS = 'USER_2007',
  CREATOR_APPLICATION_PENDING = 'USER_2008',
  CREATOR_APPLICATION_REJECTED = 'USER_2009',

  // 项目相关错误 (3000-3999)
  PROJECT_NOT_FOUND = 'PROJECT_3001',
  PROJECT_NOT_ACTIVE = 'PROJECT_3002',
  PROJECT_DEADLINE_PASSED = 'PROJECT_3003',
  INSUFFICIENT_INVENTORY = 'PROJECT_3004',
  PROJECT_TARGET_REACHED = 'PROJECT_3005',
  PROJECT_CANCELLED = 'PROJECT_3006',
  INVALID_PROJECT_STATUS = 'PROJECT_3007',
  PROJECT_PERMISSION_DENIED = 'PROJECT_3008',

  // 订单相关错误 (4000-4999)
  ORDER_NOT_FOUND = 'ORDER_4001',
  ORDER_ALREADY_PAID = 'ORDER_4002',
  ORDER_CANCELLED = 'ORDER_4003',
  PAYMENT_FAILED = 'ORDER_4004',
  PAYMENT_TIMEOUT = 'ORDER_4005',
  REFUND_FAILED = 'ORDER_4006',
  INVALID_ORDER_STATUS = 'ORDER_4007',
  ORDER_CANNOT_BE_CANCELLED = 'ORDER_4008',
  INSUFFICIENT_BALANCE = 'ORDER_4009',

  // 供应商相关错误 (5000-5999)
  SUPPLIER_NOT_FOUND = 'SUPPLIER_5001',
  SUPPLIER_NOT_AVAILABLE = 'SUPPLIER_5002',
  PRODUCTION_ORDER_FAILED = 'SUPPLIER_5003',
  VENUE_NOT_AVAILABLE = 'SUPPLIER_5004',
  VENUE_BOOKING_CONFLICT = 'SUPPLIER_5005',
  SUPPLIER_CAPACITY_EXCEEDED = 'SUPPLIER_5006',

  // 文件相关错误 (6000-6999)
  FILE_TOO_LARGE = 'FILE_6001',
  INVALID_FILE_TYPE = 'FILE_6002',
  FILE_UPLOAD_FAILED = 'FILE_6003',
  FILE_NOT_FOUND = 'FILE_6004',
  FILE_PROCESSING_FAILED = 'FILE_6005',

  // 业务逻辑错误 (7000-7999)
  PRESALE_TARGET_NOT_REACHED = 'BUSINESS_7001',
  EVENT_CAPACITY_EXCEEDED = 'BUSINESS_7002',
  TICKET_ALREADY_USED = 'BUSINESS_7003',
  EVENT_CANCELLED = 'BUSINESS_7004',
  WITHDRAWAL_LIMIT_EXCEEDED = 'BUSINESS_7005',
  INSUFFICIENT_FUNDS = 'BUSINESS_7006',
}

// HTTP 状态码映射
export const ErrorCodeToHttpStatus: Record<ErrorCode, number> = {
  [ErrorCode.UNKNOWN_ERROR]: 500,
  [ErrorCode.INVALID_REQUEST]: 400,
  [ErrorCode.VALIDATION_ERROR]: 400,
  [ErrorCode.UNAUTHORIZED]: 401,
  [ErrorCode.FORBIDDEN]: 403,
  [ErrorCode.NOT_FOUND]: 404,
  [ErrorCode.CONFLICT]: 409,
  [ErrorCode.RATE_LIMITED]: 429,
  [ErrorCode.INTERNAL_ERROR]: 500,
  [ErrorCode.SERVICE_UNAVAILABLE]: 503,

  [ErrorCode.USER_NOT_FOUND]: 404,
  [ErrorCode.USER_ALREADY_EXISTS]: 409,
  [ErrorCode.INVALID_CREDENTIALS]: 401,
  [ErrorCode.EMAIL_NOT_VERIFIED]: 403,
  [ErrorCode.PHONE_NOT_VERIFIED]: 403,
  [ErrorCode.ACCOUNT_SUSPENDED]: 403,
  [ErrorCode.INSUFFICIENT_PERMISSIONS]: 403,
  [ErrorCode.CREATOR_APPLICATION_PENDING]: 403,
  [ErrorCode.CREATOR_APPLICATION_REJECTED]: 403,

  [ErrorCode.PROJECT_NOT_FOUND]: 404,
  [ErrorCode.PROJECT_NOT_ACTIVE]: 400,
  [ErrorCode.PROJECT_DEADLINE_PASSED]: 400,
  [ErrorCode.INSUFFICIENT_INVENTORY]: 400,
  [ErrorCode.PROJECT_TARGET_REACHED]: 400,
  [ErrorCode.PROJECT_CANCELLED]: 400,
  [ErrorCode.INVALID_PROJECT_STATUS]: 400,
  [ErrorCode.PROJECT_PERMISSION_DENIED]: 403,

  [ErrorCode.ORDER_NOT_FOUND]: 404,
  [ErrorCode.ORDER_ALREADY_PAID]: 400,
  [ErrorCode.ORDER_CANCELLED]: 400,
  [ErrorCode.PAYMENT_FAILED]: 400,
  [ErrorCode.PAYMENT_TIMEOUT]: 408,
  [ErrorCode.REFUND_FAILED]: 400,
  [ErrorCode.INVALID_ORDER_STATUS]: 400,
  [ErrorCode.ORDER_CANNOT_BE_CANCELLED]: 400,
  [ErrorCode.INSUFFICIENT_BALANCE]: 400,

  [ErrorCode.SUPPLIER_NOT_FOUND]: 404,
  [ErrorCode.SUPPLIER_NOT_AVAILABLE]: 400,
  [ErrorCode.PRODUCTION_ORDER_FAILED]: 400,
  [ErrorCode.VENUE_NOT_AVAILABLE]: 400,
  [ErrorCode.VENUE_BOOKING_CONFLICT]: 409,
  [ErrorCode.SUPPLIER_CAPACITY_EXCEEDED]: 400,

  [ErrorCode.FILE_TOO_LARGE]: 413,
  [ErrorCode.INVALID_FILE_TYPE]: 400,
  [ErrorCode.FILE_UPLOAD_FAILED]: 500,
  [ErrorCode.FILE_NOT_FOUND]: 404,
  [ErrorCode.FILE_PROCESSING_FAILED]: 500,

  [ErrorCode.PRESALE_TARGET_NOT_REACHED]: 400,
  [ErrorCode.EVENT_CAPACITY_EXCEEDED]: 400,
  [ErrorCode.TICKET_ALREADY_USED]: 400,
  [ErrorCode.EVENT_CANCELLED]: 400,
  [ErrorCode.WITHDRAWAL_LIMIT_EXCEEDED]: 400,
  [ErrorCode.INSUFFICIENT_FUNDS]: 400,
};

// Zod 验证模式
export const PaginationParamsSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const SearchParamsSchema = z.object({
  query: z.string().optional(),
  filters: z.record(z.any()).optional(),
  sort: z.object({
    field: z.string(),
    order: z.enum(['asc', 'desc']),
  }).optional(),
  pagination: PaginationParamsSchema.optional(),
});

// 工具函数
export const createSuccessResponse = <T>(data: T, message?: string): ApiSuccessResponse<T> => ({
  success: true,
  data,
  message,
  timestamp: new Date().toISOString(),
  requestId: generateRequestId(),
});

export const createErrorResponse = (error: ApiError): ApiErrorResponse => ({
  success: false,
  error,
  timestamp: new Date().toISOString(),
  requestId: generateRequestId(),
});

export const createPaginatedResponse = <T>(
  items: T[],
  total: number,
  params: PaginationParams
): PaginatedResponse<T> => {
  const totalPages = Math.ceil(total / params.limit);
  
  return {
    items,
    pagination: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages,
      hasNext: params.page < totalPages,
      hasPrev: params.page > 1,
    },
  };
};

export const generateRequestId = (): string => {
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
};

export const isApiError = (response: ApiResponse): response is ApiErrorResponse => {
  return !response.success;
};

export const isApiSuccess = <T>(response: ApiResponse<T>): response is ApiSuccessResponse<T> => {
  return response.success;
};