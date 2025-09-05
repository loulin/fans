import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';

// Load environment variables
config({
  path: [
    join(__dirname, '../../.env.local'),
    join(__dirname, '../../.env.development'),
    join(__dirname, '../../.env'),
  ],
});

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT, 10) || 5432,
  username: process.env.DATABASE_USERNAME || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'password',
  database: process.env.DATABASE_NAME || 'fans_platform',

  // Entity and migration paths
  entities: [join(__dirname, '../**/*.entity{.ts,.js}')],
  migrations: [join(__dirname, './migrations/*{.ts,.js}')],
  subscribers: [join(__dirname, './subscribers/*{.ts,.js}')],

  // Configuration
  synchronize: false, // Always false for migrations
  migrationsRun: false, // Run migrations manually or via npm script
  logging: ['error', 'warn', 'info', 'log'],
  logger: 'advanced-console',

  // Connection pool settings
  extra: {
    connectionLimit: parseInt(process.env.DATABASE_CONNECTION_LIMIT, 10) || 10,
    acquireTimeout: parseInt(process.env.DATABASE_ACQUIRE_TIMEOUT, 10) || 60000,
    timeout: parseInt(process.env.DATABASE_TIMEOUT, 10) || 60000,
    max: parseInt(process.env.DATABASE_POOL_MAX, 10) || 10,
    min: parseInt(process.env.DATABASE_POOL_MIN, 10) || 2,
    idle: parseInt(process.env.DATABASE_POOL_IDLE, 10) || 10000,
  },

  // SSL configuration for production
  ssl:
    process.env.NODE_ENV === 'production'
      ? {
          rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false',
          ca: process.env.DATABASE_SSL_CA,
          cert: process.env.DATABASE_SSL_CERT,
          key: process.env.DATABASE_SSL_KEY,
        }
      : false,
});
