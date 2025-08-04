import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import axiosRetry from 'axios-retry';
import { ApiResponse, ApiErrorResponse, ApiSuccessResponse, ErrorCode } from '@fan-creator/types';

export interface ApiClientConfig {
  baseURL: string;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  getAuthToken?: () => string | null;
  onAuthError?: () => void;
  onError?: (error: ApiError) => void;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
  status?: number;
  originalError?: any;
}

export class ApiClient {
  private instance: AxiosInstance;
  private config: ApiClientConfig;

  constructor(config: ApiClientConfig) {
    this.config = config;
    this.instance = this.createAxiosInstance();
    this.setupInterceptors();
    this.setupRetry();
  }

  private createAxiosInstance(): AxiosInstance {
    return axios.create({
      baseURL: this.config.baseURL,
      timeout: this.config.timeout || 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  private setupInterceptors(): void {
    // 请求拦截器 - 添加认证token
    this.instance.interceptors.request.use(
      (config) => {
        const token = this.config.getAuthToken?.();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        
        // 添加请求ID用于追踪
        config.headers['X-Request-ID'] = this.generateRequestId();
        
        return config;
      },
      (error) => {
        return Promise.reject(this.transformError(error));
      }
    );

    // 响应拦截器 - 统一错误处理
    this.instance.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        // 检查业务层面的错误
        if (!response.data.success) {
          const apiError = this.createApiError(
            response.data as ApiErrorResponse,
            response.status
          );
          return Promise.reject(apiError);
        }
        
        return response;
      },
      (error: AxiosError) => {
        const apiError = this.transformError(error);
        
        // 处理认证错误
        if (apiError.status === 401) {
          this.config.onAuthError?.();
        }
        
        // 调用全局错误处理器
        this.config.onError?.(apiError);
        
        return Promise.reject(apiError);
      }
    );
  }

  private setupRetry(): void {
    axiosRetry(this.instance, {
      retries: this.config.retries || 3,
      retryDelay: (retryCount) => {
        return (this.config.retryDelay || 1000) * Math.pow(2, retryCount - 1);
      },
      retryCondition: (error) => {
        // 只对网络错误和5xx错误重试
        return axiosRetry.isNetworkOrIdempotentRequestError(error) ||
               (error.response?.status ? error.response.status >= 500 : false);
      },
      onRetry: (retryCount, error, requestConfig) => {
        console.warn(`API请求重试 ${retryCount}/${this.config.retries}:`, {
          url: requestConfig.url,
          method: requestConfig.method,
          error: error.message,
        });
      },
    });
  }

  private transformError(error: AxiosError): ApiError {
    if (error.response?.data) {
      // 服务器返回的错误响应
      const errorResponse = error.response.data as ApiErrorResponse;
      return this.createApiError(errorResponse, error.response.status);
    }
    
    if (error.request) {
      // 网络错误
      return {
        code: ErrorCode.SERVICE_UNAVAILABLE,
        message: '网络连接失败，请检查网络设置',
        status: 0,
        originalError: error,
      };
    }
    
    // 其他错误
    return {
      code: ErrorCode.UNKNOWN_ERROR,
      message: error.message || '未知错误',
      originalError: error,
    };
  }

  private createApiError(errorResponse: ApiErrorResponse, status: number): ApiError {
    return {
      code: errorResponse.error.code,
      message: errorResponse.error.message,
      details: errorResponse.error.details,
      status,
      originalError: errorResponse,
    };
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }

  // 通用请求方法
  async request<T = any>(config: AxiosRequestConfig): Promise<T> {
    try {
      const response = await this.instance.request<ApiSuccessResponse<T>>(config);
      return response.data.data;
    } catch (error) {
      throw error as ApiError;
    }
  }

  // GET 请求
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'GET', url });
  }

  // POST 请求
  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'POST', url, data });
  }

  // PUT 请求
  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'PUT', url, data });
  }

  // PATCH 请求
  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'PATCH', url, data });
  }

  // DELETE 请求
  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'DELETE', url });
  }

  // 文件上传
  async upload<T = any>(
    url: string,
    file: File | FormData,
    config?: AxiosRequestConfig & {
      onUploadProgress?: (progressEvent: any) => void;
    }
  ): Promise<T> {
    const formData = file instanceof FormData ? file : new FormData();
    if (file instanceof File) {
      formData.append('file', file);
    }

    return this.request<T>({
      ...config,
      method: 'POST',
      url,
      data: formData,
      headers: {
        ...config?.headers,
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  // 更新配置
  updateConfig(newConfig: Partial<ApiClientConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    // 更新baseURL
    if (newConfig.baseURL) {
      this.instance.defaults.baseURL = newConfig.baseURL;
    }
    
    // 更新timeout
    if (newConfig.timeout) {
      this.instance.defaults.timeout = newConfig.timeout;
    }
  }

  // 获取当前配置
  getConfig(): ApiClientConfig {
    return { ...this.config };
  }

  // 清除所有拦截器（用于测试）
  clearInterceptors(): void {
    this.instance.interceptors.request.clear();
    this.instance.interceptors.response.clear();
  }
}

// 创建默认客户端实例
export const createApiClient = (config: ApiClientConfig): ApiClient => {
  return new ApiClient(config);
};