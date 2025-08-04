// 导出所有类型定义和工具函数

// 实体类型
export * from './entities/user';
export * from './entities/project';
export * from './entities/order';
export * from './entities/supplier';

// API 类型
export * from './api/common';
export * from './api/requests';
export * from './api/responses';

// 工具函数
export * from './utils/validation';
export * from './utils/formatters';
export * from './utils/constants';

// 重新导出常用的 zod 类型
export { z } from 'zod';

// 类型工具
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};
export type DeepRequired<T> = {
  [P in keyof T]-?: T[P] extends object ? DeepRequired<T[P]> : T[P];
};

// 通用工具类型
export type ID = string;
export type Timestamp = string; // ISO 8601 格式
export type Email = string;
export type PhoneNumber = string;
export type URL = string;
export type Currency = 'CNY' | 'USD' | 'EUR' | 'JPY';
export type Locale = 'zh-CN' | 'en-US' | 'ja-JP';

// 键值对类型
export type KeyValuePair<T = any> = Record<string, T>;

// 分页元数据类型
export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

// 排序类型
export type SortOrder = 'asc' | 'desc';
export type SortField<T> = keyof T;

// 过滤器类型
export type FilterOperator = 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'nin' | 'like' | 'regex';
export type FilterCondition<T> = {
  field: keyof T;
  operator: FilterOperator;
  value: any;
};

// 搜索类型
export type SearchQuery = {
  query?: string;
  filters?: FilterCondition<any>[];
  sort?: {
    field: string;
    order: SortOrder;
  };
  pagination?: {
    page: number;
    limit: number;
  };
};

// 事件类型
export type EventType = 
  | 'user.created'
  | 'user.updated'
  | 'user.deleted'
  | 'creator.applied'
  | 'creator.approved'
  | 'creator.rejected'
  | 'project.created'
  | 'project.published'
  | 'project.completed'
  | 'project.failed'
  | 'order.created'
  | 'order.paid'
  | 'order.shipped'
  | 'order.delivered'
  | 'order.cancelled'
  | 'order.refunded'
  | 'payment.success'
  | 'payment.failed'
  | 'notification.sent';

export type EventPayload<T = any> = {
  type: EventType;
  data: T;
  timestamp: Timestamp;
  userId?: ID;
  metadata?: KeyValuePair;
};

// 审计日志类型
export type AuditAction = 'create' | 'read' | 'update' | 'delete' | 'login' | 'logout';
export type AuditLog = {
  id: ID;
  userId: ID;
  action: AuditAction;
  resource: string;
  resourceId?: ID;
  details?: KeyValuePair;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Timestamp;
};

// 权限类型
export type Permission = 
  | 'user:read'
  | 'user:write'
  | 'user:delete'
  | 'creator:read'
  | 'creator:write'
  | 'creator:approve'
  | 'project:read'
  | 'project:write'
  | 'project:delete'
  | 'project:publish'
  | 'order:read'
  | 'order:write'
  | 'order:refund'
  | 'supplier:read'
  | 'supplier:write'
  | 'analytics:read'
  | 'admin:all';

export type Role = 'admin' | 'creator' | 'fan' | 'moderator';

// 配置类型
export type AppConfig = {
  app: {
    name: string;
    version: string;
    environment: 'development' | 'staging' | 'production';
    port: number;
    baseUrl: string;
  };
  database: {
    url: string;
    ssl: boolean;
    poolSize: number;
  };
  redis: {
    url: string;
    ttl: number;
  };
  auth: {
    jwtSecret: string;
    jwtExpiresIn: string;
    casdoorEndpoint: string;
    casdoorClientId: string;
    casdoorClientSecret: string;
  };
  storage: {
    provider: 'local' | 'oss' | 's3';
    bucket: string;
    region: string;
    accessKey: string;
    secretKey: string;
  };
  payment: {
    alipay: {
      appId: string;
      privateKey: string;
      publicKey: string;
    };
    wechat: {
      appId: string;
      mchId: string;
      key: string;
    };
  };
  notification: {
    email: {
      host: string;
      port: number;
      user: string;
      pass: string;
    };
    sms: {
      accessKey: string;
      secretKey: string;
      signName: string;
    };
  };
  monitoring: {
    sentryDsn?: string;
    logLevel: 'error' | 'warn' | 'info' | 'debug';
  };
};

// 健康检查类型
export type HealthStatus = 'healthy' | 'unhealthy' | 'degraded';
export type ServiceHealth = {
  name: string;
  status: HealthStatus;
  responseTime?: number;
  error?: string;
  lastCheck: Timestamp;
};

export type SystemHealth = {
  status: HealthStatus;
  timestamp: Timestamp;
  services: ServiceHealth[];
  uptime: number;
  version: string;
};

// WebSocket 消息类型
export type WebSocketMessageType = 
  | 'notification'
  | 'order_update'
  | 'project_update'
  | 'chat_message'
  | 'system_announcement';

export type WebSocketMessage<T = any> = {
  type: WebSocketMessageType;
  data: T;
  timestamp: Timestamp;
  userId?: ID;
};

// 缓存键类型
export type CacheKey = 
  | `user:${ID}`
  | `project:${ID}`
  | `order:${ID}`
  | `creator:${ID}:projects`
  | `user:${ID}:orders`
  | `project:${ID}:stats`
  | `trending:projects`
  | `hot:creators`;

// 队列任务类型
export type TaskType = 
  | 'send_email'
  | 'send_sms'
  | 'process_payment'
  | 'generate_report'
  | 'sync_data'
  | 'cleanup_files';

export type QueueTask<T = any> = {
  id: ID;
  type: TaskType;
  data: T;
  priority: number;
  attempts: number;
  maxAttempts: number;
  delay?: number;
  createdAt: Timestamp;
  processedAt?: Timestamp;
  completedAt?: Timestamp;
  failedAt?: Timestamp;
  error?: string;
};

// 导出版本信息
export const VERSION = '1.0.0';
export const BUILD_TIME = new Date().toISOString();

// 导出类型检查工具
export const isValidId = (id: any): id is ID => {
  return typeof id === 'string' && id.length > 0;
};

export const isValidEmail = (email: any): email is Email => {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const isValidTimestamp = (timestamp: any): timestamp is Timestamp => {
  return typeof timestamp === 'string' && !isNaN(Date.parse(timestamp));
};

export const isValidCurrency = (currency: any): currency is Currency => {
  return typeof currency === 'string' && ['CNY', 'USD', 'EUR', 'JPY'].includes(currency);
};