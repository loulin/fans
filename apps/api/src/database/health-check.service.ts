import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';

export interface DatabaseHealthCheck {
  status: 'healthy' | 'unhealthy';
  responseTime: number;
  connectionCount: number;
  error?: string;
}

@Injectable()
export class DatabaseHealthCheckService {
  constructor(private readonly em: EntityManager) {}

  async checkHealth(): Promise<DatabaseHealthCheck> {
    const startTime = Date.now();

    try {
      // Test database connection with a simple query
      const result = await this.em.getConnection().execute('SELECT 1 as test');
      const responseTime = Date.now() - startTime;

      if (!result || result.length === 0 || result[0].test !== 1) {
        throw new Error('Database query returned unexpected result');
      }

      // Get connection pool information - simplified for MikroORM
      const poolSize = 0; // TODO: Get actual pool size from MikroORM

      return {
        status: 'healthy',
        responseTime,
        connectionCount: poolSize,
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      return {
        status: 'unhealthy',
        responseTime,
        connectionCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async getConnectionInfo(): Promise<{
    isConnected: boolean;
    database: string;
    host: string;
    port: number;
    driverType: string;
  }> {
    const { config } = this.em;
    const connection = this.em.getConnection();

    return {
      isConnected: await connection.isConnected(),
      database: config.get('dbName'),
      host: config.get('host'),
      port: config.get('port'),
      driverType: config.get('driver').name,
    };
  }

  async getSlowQueries(limit: number = 10): Promise<any[]> {
    try {
      // This requires PostgreSQL's pg_stat_statements extension
      const queries = await this.em.getConnection().execute(
        `
        SELECT
          query,
          calls,
          total_time,
          mean_time,
          max_time,
          min_time,
          stddev_time
        FROM pg_stat_statements
        ORDER BY mean_time DESC
        LIMIT $1
      `,
        [limit],
      );

      return queries;
    } catch (_error) {
      // If pg_stat_statements is not available, return empty array
      console.warn('pg_stat_statements extension not available for slow query monitoring');
      return [];
    }
  }

  async getDatabaseSize(): Promise<{
    databaseSize: string;
    tableCount: number;
    indexCount: number;
  }> {
    try {
      const [sizeResult] = await this.em.getConnection().execute(`
        SELECT pg_size_pretty(pg_database_size(current_database())) as size
      `);

      const [tableResult] = await this.em.getConnection().execute(`
        SELECT count(*) as count
        FROM information_schema.tables
        WHERE table_schema = 'public'
      `);

      const [indexResult] = await this.em.getConnection().execute(`
        SELECT count(*) as count
        FROM pg_indexes
        WHERE schemaname = 'public'
      `);

      return {
        databaseSize: sizeResult.size,
        tableCount: parseInt(tableResult.count, 10),
        indexCount: parseInt(indexResult.count, 10),
      };
    } catch (error) {
      console.error('Failed to get database size info:', error);
      return {
        databaseSize: 'Unknown',
        tableCount: 0,
        indexCount: 0,
      };
    }
  }
}
