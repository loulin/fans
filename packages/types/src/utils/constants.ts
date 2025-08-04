// 系统常量定义

// 文件相关常量
export const FILE_CONSTANTS = {
  // 最大文件大小（字节）
  MAX_FILE_SIZE: {
    AVATAR: 2 * 1024 * 1024, // 2MB
    DESIGN: 10 * 1024 * 1024, // 10MB
    PORTFOLIO: 5 * 1024 * 1024, // 5MB
    DOCUMENT: 20 * 1024 * 1024, // 20MB
    VIDEO: 100 * 1024 * 1024, // 100MB
  },
  
  // 支持的文件类型
  ALLOWED_TYPES: {
    IMAGE: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
    DOCUMENT: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    VIDEO: ['video/mp4', 'video/mpeg', 'video/quicktime'],
    DESIGN: ['image/jpeg', 'image/jpg', 'image/png', 'image/svg+xml', 'application/pdf'],
  },
  
  // 文件分类
  CATEGORIES: {
    AVATAR: 'avatar',
    DESIGN: 'design',
    PORTFOLIO: 'portfolio',
    PRODUCT: 'product',
    DOCUMENT: 'document',
  } as const,
};

// 业务限制常量
export const BUSINESS_LIMITS = {
  // 项目相关
  PROJECT: {
    TITLE_MIN_LENGTH: 5,
    TITLE_MAX_LENGTH: 100,
    DESCRIPTION_MIN_LENGTH: 10,
    DESCRIPTION_MAX_LENGTH: 2000,
    MIN_TARGET_QUANTITY: 10,
    MAX_TARGET_QUANTITY: 10000,
    MIN_UNIT_PRICE: 0.01,
    MAX_UNIT_PRICE: 99999.99,
    MIN_DEADLINE_DAYS: 7,
    MAX_DEADLINE_DAYS: 365,
    MAX_IMAGES: 10,
    MAX_SPECIFICATIONS: 10,
  },
  
  // 用户相关
  USER: {
    DISPLAY_NAME_MIN_LENGTH: 2,
    DISPLAY_NAME_MAX_LENGTH: 50,
    BIO_MAX_LENGTH: 500,
    MAX_SOCIAL_LINKS: 10,
    MAX_CREATION_FIELDS: 10,
    MAX_FANBASE_SIZE: 10000000,
  },
  
  // 订单相关
  ORDER: {
    MIN_ORDER_QUANTITY: 1,
    MAX_ORDER_QUANTITY: 999,
    MAX_ORDER_AMOUNT: 999999.99,
    MAX_ITEMS_PER_ORDER: 20,
    REFUND_DEADLINE_DAYS: 7,
  },
  
  // 评价相关
  REVIEW: {
    COMMENT_MIN_LENGTH: 10,
    COMMENT_MAX_LENGTH: 1000,
    MAX_IMAGES: 5,
    MAX_PROS: 5,
    MAX_CONS: 5,
  },
  
  // 活动相关
  EVENT: {
    MIN_ATTENDEES: 5,
    MAX_ATTENDEES: 1000,
    MIN_TICKET_TYPES: 1,
    MAX_TICKET_TYPES: 10,
    MAX_AGENDA_ITEMS: 20,
  },
};

// 分页常量
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
  MIN_LIMIT: 1,
};

// 缓存常量（秒）
export const CACHE_TTL = {
  SHORT: 5 * 60, // 5分钟
  MEDIUM: 30 * 60, // 30分钟
  LONG: 2 * 60 * 60, // 2小时
  VERY_LONG: 24 * 60 * 60, // 24小时
};

// API 相关常量
export const API_CONSTANTS = {
  // 版本
  VERSION: 'v1',
  
  // 请求头
  HEADERS: {
    AUTHORIZATION: 'Authorization',
    CONTENT_TYPE: 'Content-Type',
    USER_AGENT: 'User-Agent',
    REQUEST_ID: 'X-Request-ID',
    API_KEY: 'X-API-Key',
  },
  
  // 响应状态码
  STATUS_CODES: {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    TOO_MANY_REQUESTS: 429,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503,
  },
  
  // 超时时间（毫秒）
  TIMEOUT: {
    DEFAULT: 10000, // 10秒
    UPLOAD: 60000, // 60秒
    DOWNLOAD: 30000, // 30秒
  },
};

// 支付相关常量
export const PAYMENT_CONSTANTS = {
  // 支持的货币
  CURRENCIES: ['CNY', 'USD', 'EUR', 'JPY'],
  
  // 默认货币
  DEFAULT_CURRENCY: 'CNY',
  
  // 支付方式
  METHODS: {
    ALIPAY: 'alipay',
    WECHAT: 'wechat',
    BANK_CARD: 'bank_card',
    BALANCE: 'balance',
  } as const,
  
  // 支付超时时间（分钟）
  TIMEOUT_MINUTES: 30,
  
  // 最小支付金额
  MIN_AMOUNT: 0.01,
  
  // 最大支付金额
  MAX_AMOUNT: 999999.99,
  
  // 平台手续费率
  PLATFORM_FEE_RATE: 0.05, // 5%
};

// 地区常量
export const REGION_CONSTANTS = {
  // 支持的省份
  PROVINCES: [
    '北京市', '天津市', '河北省', '山西省', '内蒙古自治区',
    '辽宁省', '吉林省', '黑龙江省', '上海市', '江苏省',
    '浙江省', '安徽省', '福建省', '江西省', '山东省',
    '河南省', '湖北省', '湖南省', '广东省', '广西壮族自治区',
    '海南省', '重庆市', '四川省', '贵州省', '云南省',
    '西藏自治区', '陕西省', '甘肃省', '青海省', '宁夏回族自治区',
    '新疆维吾尔自治区', '台湾省', '香港特别行政区', '澳门特别行政区'
  ],
  
  // 热门城市
  HOT_CITIES: [
    '北京', '上海', '广州', '深圳', '杭州',
    '南京', '武汉', '成都', '西安', '重庆'
  ],
};

// 时间相关常量
export const TIME_CONSTANTS = {
  // 时间格式
  FORMATS: {
    DATE: 'YYYY-MM-DD',
    TIME: 'HH:mm:ss',
    DATETIME: 'YYYY-MM-DD HH:mm:ss',
    ISO: 'YYYY-MM-DDTHH:mm:ss.sssZ',
  },
  
  // 时区
  TIMEZONE: 'Asia/Shanghai',
  
  // 工作时间
  BUSINESS_HOURS: {
    START: '09:00',
    END: '18:00',
  },
  
  // 一天的毫秒数
  DAY_IN_MS: 24 * 60 * 60 * 1000,
  
  // 一周的毫秒数
  WEEK_IN_MS: 7 * 24 * 60 * 60 * 1000,
  
  // 一个月的毫秒数（30天）
  MONTH_IN_MS: 30 * 24 * 60 * 60 * 1000,
};

// 通知相关常量
export const NOTIFICATION_CONSTANTS = {
  // 通知类型
  TYPES: {
    EMAIL: 'email',
    SMS: 'sms',
    PUSH: 'push',
    IN_APP: 'in_app',
  } as const,
  
  // 通知状态
  STATUS: {
    UNREAD: 'unread',
    READ: 'read',
    ARCHIVED: 'archived',
  } as const,
  
  // 通知优先级
  PRIORITY: {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    URGENT: 'urgent',
  } as const,
};

// 日志相关常量
export const LOG_CONSTANTS = {
  // 日志级别
  LEVELS: {
    ERROR: 'error',
    WARN: 'warn',
    INFO: 'info',
    DEBUG: 'debug',
    VERBOSE: 'verbose',
  } as const,
  
  // 日志分类
  CATEGORIES: {
    AUTH: 'auth',
    API: 'api',
    DATABASE: 'database',
    PAYMENT: 'payment',
    FILE: 'file',
    NOTIFICATION: 'notification',
    BUSINESS: 'business',
  } as const,
};

// 正则表达式常量
export const REGEX_PATTERNS = {
  // 中国手机号
  CHINESE_PHONE: /^1[3-9]\d{9}$/,
  
  // 身份证号
  CHINESE_ID_CARD: /^\d{17}[\dX]$/,
  
  // 邮箱
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  
  // URL
  URL: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,
  
  // 密码（至少8位，包含大小写字母、数字和特殊字符）
  STRONG_PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  
  // 中文字符
  CHINESE_CHARS: /^[\u4e00-\u9fa5]+$/,
  
  // 数字
  NUMBERS_ONLY: /^\d+$/,
  
  // 字母和数字
  ALPHANUMERIC: /^[a-zA-Z0-9]+$/,
  
  // 颜色代码
  HEX_COLOR: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
  
  // 邮政编码
  POSTAL_CODE: /^\d{6}$/,
  
  // 银行卡号
  BANK_CARD: /^\d{16,19}$/,
  
  // 时间格式 HH:mm
  TIME_FORMAT: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
  
  // 版本号
  VERSION: /^\d+\.\d+\.\d+$/,
};

// 默认值常量
export const DEFAULT_VALUES = {
  // 分页
  PAGINATION: {
    page: PAGINATION.DEFAULT_PAGE,
    limit: PAGINATION.DEFAULT_LIMIT,
    sortOrder: 'desc' as const,
  },
  
  // 用户头像
  AVATAR_URL: '/images/default-avatar.png',
  
  // 项目封面
  PROJECT_COVER: '/images/default-project-cover.png',
  
  // 货币
  CURRENCY: PAYMENT_CONSTANTS.DEFAULT_CURRENCY,
  
  // 语言
  LOCALE: 'zh-CN',
  
  // 时区
  TIMEZONE: TIME_CONSTANTS.TIMEZONE,
};

// 环境变量键名
export const ENV_KEYS = {
  NODE_ENV: 'NODE_ENV',
  PORT: 'PORT',
  DATABASE_URL: 'DATABASE_URL',
  REDIS_URL: 'REDIS_URL',
  JWT_SECRET: 'JWT_SECRET',
  CASDOOR_ENDPOINT: 'CASDOOR_ENDPOINT',
  CASDOOR_CLIENT_ID: 'CASDOOR_CLIENT_ID',
  CASDOOR_CLIENT_SECRET: 'CASDOOR_CLIENT_SECRET',
  OSS_ACCESS_KEY: 'OSS_ACCESS_KEY',
  OSS_SECRET_KEY: 'OSS_SECRET_KEY',
  OSS_BUCKET: 'OSS_BUCKET',
  OSS_REGION: 'OSS_REGION',
  ALIPAY_APP_ID: 'ALIPAY_APP_ID',
  WECHAT_PAY_APP_ID: 'WECHAT_PAY_APP_ID',
  SMS_ACCESS_KEY: 'SMS_ACCESS_KEY',
  SMTP_HOST: 'SMTP_HOST',
  SENTRY_DSN: 'SENTRY_DSN',
} as const;