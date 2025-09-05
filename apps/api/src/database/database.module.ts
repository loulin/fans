import { Module, Global } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { DatabaseHealthCheckService } from './health-check.service';

@Global()
@Module({
  imports: [
    MikroOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        return {
          driver: PostgreSqlDriver,
          host: configService.get('DATABASE_HOST', 'localhost'),
          port: configService.get('DATABASE_PORT', 5432),
          user: configService.get('DATABASE_USERNAME', 'postgres'),
          password: configService.get('DATABASE_PASSWORD', 'password'),
          dbName: configService.get('DATABASE_NAME', 'fans_platform'),

          // Entity configuration - use autoLoadEntities to discover from modules
          autoLoadEntities: true,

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
          debug:
            configService.get('NODE_ENV') === 'development' ? ['query', 'query-params'] : false,
          allowGlobalContext: configService.get('NODE_ENV') !== 'production',

          // Connection pool configuration
          pool: {
            min: parseInt(configService.get('DATABASE_POOL_MIN', '2'), 10),
            max: parseInt(configService.get('DATABASE_POOL_MAX', '20'), 10),
            acquireTimeoutMillis: parseInt(
              configService.get('DATABASE_ACQUIRE_TIMEOUT', '60000'),
              10,
            ),
            idleTimeoutMillis: parseInt(configService.get('DATABASE_POOL_IDLE', '30000'), 10),
          },

          // SSL configuration for production
          driverOptions: {
            connection: {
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

          // Caching
          cache: {
            enabled: configService.get('DATABASE_CACHE') === 'true',
            pretty: configService.get('NODE_ENV') === 'development',
          },

          // Schema generator settings
          schemaGenerator: {
            disableForeignKeys: false,
            createForeignKeyConstraints: true,
            ignoreSchema: [],
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [DatabaseHealthCheckService],
  exports: [MikroOrmModule, DatabaseHealthCheckService],
})
export class DatabaseModule {}
