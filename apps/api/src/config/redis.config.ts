import { registerAs } from '@nestjs/config';

export default registerAs('redis', () => ({
  // Redis connection configuration
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT, 10) || 6379,
  password: process.env.REDIS_PASSWORD,

  // Database selections for different purposes
  databases: {
    session: parseInt(process.env.REDIS_SESSION_DB, 10) || 0,
    cache: parseInt(process.env.REDIS_CACHE_DB, 10) || 1,
    queue: parseInt(process.env.REDIS_QUEUE_DB, 10) || 2,
  },

  // Connection options
  options: {
    retryDelayOnFailover: parseInt(process.env.REDIS_RETRY_DELAY, 10) || 100,
    retryAttempts: parseInt(process.env.REDIS_RETRY_ATTEMPTS, 10) || 3,
    maxRetriesPerRequest: parseInt(process.env.REDIS_MAX_RETRIES_PER_REQUEST, 10) || 3,
    connectTimeout: parseInt(process.env.REDIS_CONNECT_TIMEOUT, 10) || 10000,
    commandTimeout: parseInt(process.env.REDIS_COMMAND_TIMEOUT, 10) || 5000,
    lazyConnect: true,
    keepAlive: parseInt(process.env.REDIS_KEEP_ALIVE, 10) || 30000,
  },

  // Cache configuration
  cache: {
    ttl: parseInt(process.env.REDIS_DEFAULT_TTL, 10) || 3600, // 1 hour
    max: parseInt(process.env.REDIS_MAX_ITEMS, 10) || 1000, // Max items in memory
    refreshThreshold: parseInt(process.env.REDIS_REFRESH_THRESHOLD, 10) || 30, // Refresh before TTL expires
  },

  // Session configuration
  session: {
    ttl: parseInt(process.env.REDIS_SESSION_TTL, 10) || 86400, // 24 hours
    prefix: process.env.REDIS_SESSION_PREFIX || 'sess:',
    cookie: {
      maxAge: parseInt(process.env.SESSION_COOKIE_MAX_AGE, 10) || 86400000, // 24 hours in ms
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
    },
  },

  // Key prefixes for different data types
  keyPrefixes: {
    userSession: 'user:session:',
    userCache: 'user:cache:',
    rateLimiting: 'rate:limit:',
    tempData: 'temp:',
    authToken: 'auth:token:',
  },

  // Memory policies
  memoryPolicy: process.env.REDIS_MEMORY_POLICY || 'allkeys-lru',
  maxMemory: process.env.REDIS_MAX_MEMORY || '256mb',
}));
