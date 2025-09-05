export interface ApiError {
  code: string;
  message: string;
  details?: any;
  timestamp?: string;
  path?: string;
  method?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface SortQuery {
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface SearchQuery {
  search?: string;
}

export interface BaseQuery extends PaginationQuery, SortQuery, SearchQuery {}

export interface ApiResponse<T = any> {
  data: T;
  success: boolean;
  message?: string;
  timestamp?: string;
}

export interface HealthResponse {
  status: 'ok' | 'error';
  timestamp: string;
  environment: string;
  version: string;
  uptime: {
    seconds: number;
    human: string;
  };
  memory: {
    used: string;
    total: string;
    external: string;
    rss: string;
  };
  system: {
    nodeVersion: string;
    platform: string;
    arch: string;
  };
}

export interface VersionResponse {
  version: string;
  buildDate: string;
  nodeVersion: string;
  environment: string;
  commitHash: string;
  buildNumber: string;
}
