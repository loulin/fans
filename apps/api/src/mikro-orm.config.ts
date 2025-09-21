import { defineConfig } from '@mikro-orm/core';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { Migrator } from '@mikro-orm/migrations';
import { SeedManager } from '@mikro-orm/seeder';
import { config } from 'dotenv';
import { join } from 'node:path';

// Load environment variables
config({
  path: [
    join(__dirname, '../.env.local'),
    join(__dirname, '../.env.development'),
    join(__dirname, '../.env'),
  ],
});

export default defineConfig({
  driver: PostgreSqlDriver,
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT, 10) || 5432,
  user: process.env.DATABASE_USERNAME || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'password',
  dbName: process.env.DATABASE_NAME || 'fans_platform',

  // Entity discovery
  entities: ['./src/**/*.entity.ts'],
  entitiesTs: ['./src/**/*.entity.ts'],

  // Migration settings
  migrations: {
    tableName: 'mikro_orm_migrations',
    path: './src/database/migrations',
    transactional: true,
    disableForeignKeys: false,
    allOrNothing: true,
    emit: 'ts',
    snapshot: false,
  },

  // Seeder settings
  seeder: {
    path: './src/database/seeders',
    defaultSeeder: 'DatabaseSeeder',
    glob: '!(*.d).ts',
    emit: 'ts',
    fileName: (className: string) => className,
  },

  // Development settings
  debug: process.env.NODE_ENV === 'development' ? ['query', 'query-params'] : false,
  allowGlobalContext: process.env.NODE_ENV !== 'production',

  // Connection pool settings
  pool: {
    min: parseInt(process.env.DATABASE_POOL_MIN, 10) || 2,
    max: parseInt(process.env.DATABASE_POOL_MAX, 10) || 20,
    acquireTimeoutMillis: parseInt(process.env.DATABASE_ACQUIRE_TIMEOUT, 10) || 60000,
    idleTimeoutMillis: parseInt(process.env.DATABASE_POOL_IDLE, 10) || 30000,
  },

  // SSL configuration for production
  driverOptions: {
    connection: {
      ssl:
        process.env.NODE_ENV === 'production'
          ? {
              rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false',
              ca: process.env.DATABASE_SSL_CA,
              cert: process.env.DATABASE_SSL_CERT,
              key: process.env.DATABASE_SSL_KEY,
            }
          : false,
    },
  },

  // Advanced settings
  forceEntityConstructor: true,
  forceUndefined: false,
  strict: true,
  validate: true,
  discovery: {
    warnWhenNoEntities: false,
    requireEntitiesArray: true,
    alwaysAnalyseProperties: false,
  },

  // Register extensions
  extensions: [Migrator, SeedManager],

  // Caching
  cache: {
    enabled: process.env.NODE_ENV === 'production',
    pretty: process.env.NODE_ENV === 'development',
  },

  // Schema generator settings
  schemaGenerator: {
    disableForeignKeys: false,
    createForeignKeyConstraints: true,
    ignoreSchema: [],
  },
});
