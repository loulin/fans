import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppDataSource } from './data-source';
import { DatabaseHealthCheckService } from './health-check.service';

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        // Use the same configuration as data source but with NestJS specific options
        return {
          type: 'postgres',
          host: configService.get('DATABASE_HOST', 'localhost'),
          port: configService.get('DATABASE_PORT', 5432),
          username: configService.get('DATABASE_USERNAME', 'postgres'),
          password: configService.get('DATABASE_PASSWORD', 'password'),
          database: configService.get('DATABASE_NAME', 'fans_platform'),

          // Entity configuration
          entities: [__dirname + '/../**/*.entity{.ts,.js}'],
          migrations: [__dirname + '/migrations/*{.ts,.js}'],

          // Development vs Production settings
          synchronize: false, // Always use migrations instead of sync
          migrationsRun: configService.get('DATABASE_MIGRATIONS_RUN') === 'true',
          logging:
            configService.get('NODE_ENV') === 'development'
              ? ['query', 'error', 'warn', 'info']
              : ['error', 'warn'],
          logger: 'advanced-console',

          // Connection pool configuration
          extra: {
            connectionLimit: configService.get('DATABASE_CONNECTION_LIMIT', 10),
            acquireTimeout: configService.get('DATABASE_ACQUIRE_TIMEOUT', 60000),
            timeout: configService.get('DATABASE_TIMEOUT', 60000),
            max: configService.get('DATABASE_POOL_MAX', 10),
            min: configService.get('DATABASE_POOL_MIN', 2),
            idle: configService.get('DATABASE_POOL_IDLE', 10000),
          },

          // SSL configuration
          ssl:
            configService.get('NODE_ENV') === 'production'
              ? {
                  rejectUnauthorized:
                    configService.get('DATABASE_SSL_REJECT_UNAUTHORIZED') !== 'false',
                  ca: configService.get('DATABASE_SSL_CA'),
                  cert: configService.get('DATABASE_SSL_CERT'),
                  key: configService.get('DATABASE_SSL_KEY'),
                }
              : false,

          // Other options
          autoLoadEntities: true,
          retryAttempts: configService.get('DATABASE_RETRY_ATTEMPTS', 3),
          retryDelay: configService.get('DATABASE_RETRY_DELAY', 3000),
          keepConnectionAlive: true,

          // Cache configuration with Redis
          cache:
            configService.get('DATABASE_CACHE') === 'true'
              ? {
                  type: 'redis',
                  options: {
                    host: configService.get('REDIS_HOST', 'localhost'),
                    port: configService.get('REDIS_PORT', 6379),
                    password: configService.get('REDIS_PASSWORD'),
                    db: configService.get('REDIS_DB', 1), // Use DB 1 for query cache
                  },
                  duration: configService.get('DATABASE_CACHE_DURATION', 30000),
                }
              : false,
        };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [DatabaseHealthCheckService],
  exports: [TypeOrmModule, DatabaseHealthCheckService],
})
export class DatabaseModule {}
