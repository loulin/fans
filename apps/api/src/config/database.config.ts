import { registerAs } from '@nestjs/config';
import { join } from 'node:path';

export default registerAs('database', () => ({
  type: 'postgres' as const,
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT, 10) || 5432,
  username: process.env.DATABASE_USERNAME || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'password',
  database: process.env.DATABASE_NAME || 'fans_platform',

  // 连接池配置
  extra: {
    connectionLimit: parseInt(process.env.DATABASE_CONNECTION_LIMIT, 10) || 10,
    acquireTimeout: parseInt(process.env.DATABASE_ACQUIRE_TIMEOUT, 10) || 60000,
    timeout: parseInt(process.env.DATABASE_TIMEOUT, 10) || 60000,
    max: parseInt(process.env.DATABASE_POOL_MAX, 10) || 10,
    min: parseInt(process.env.DATABASE_POOL_MIN, 10) || 2,
    idle: parseInt(process.env.DATABASE_POOL_IDLE, 10) || 10000,
  },

  // SSL配置（生产环境）
  ssl:
    process.env.NODE_ENV === 'production'
      ? {
          rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false',
          ca: process.env.DATABASE_SSL_CA,
          cert: process.env.DATABASE_SSL_CERT,
          key: process.env.DATABASE_SSL_KEY,
        }
      : false,

  // 实体配置
  entities: [join(__dirname, '..', '**/*.entity.{ts,js}')],
  migrations: [join(__dirname, '..', 'database/migrations/*.{ts,js}')],
  seeds: [join(__dirname, '..', 'database/seeders/*.{ts,js}')],

  // 开发配置
  synchronize:
    process.env.NODE_ENV === 'development' && process.env.DATABASE_SYNCHRONIZE === 'true',
  logging: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  logger: 'advanced-console' as const,

  // 迁移配置
  migrationsRun: process.env.DATABASE_MIGRATIONS_RUN === 'true',
  migrationsTableName: 'migrations',

  // 其他配置
  autoLoadEntities: true,
  retryAttempts: parseInt(process.env.DATABASE_RETRY_ATTEMPTS, 10) || 3,
  retryDelay: parseInt(process.env.DATABASE_RETRY_DELAY, 10) || 3000,
  keepConnectionAlive: true,

  // 缓存配置
  cache:
    process.env.DATABASE_CACHE === 'true'
      ? {
          type: 'redis' as const,
          options: {
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT, 10) || 6379,
            password: process.env.REDIS_PASSWORD,
            db: parseInt(process.env.REDIS_DB, 10) || 0,
          },
          duration: parseInt(process.env.DATABASE_CACHE_DURATION, 10) || 30000, // 30 seconds
        }
      : false,
}));
