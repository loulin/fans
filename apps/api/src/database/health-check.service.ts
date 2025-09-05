import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

export interface DatabaseHealthCheck {
  status: 'healthy' | 'unhealthy';
  responseTime: number;
  connectionCount: number;
  error?: string;
}

@Injectable()
export class DatabaseHealthCheckService {
  constructor(
    @InjectDataSource()
    private dataSource: DataSource,
  ) {}

  async checkHealth(): Promise<DatabaseHealthCheck> {
    const startTime = Date.now();

    try {
      // Test database connection with a simple query
      const result = await this.dataSource.query('SELECT 1 as test');
      const responseTime = Date.now() - startTime;

      if (!result || result.length === 0 || result[0].test !== 1) {
        throw new Error('Database query returned unexpected result');
      }

      // Get connection pool information
      const driver = this.dataSource.driver as any;
      const connectionCount = driver.master?.activeConnectionsCount || 0;

      return {
        status: 'healthy',
        responseTime,
        connectionCount,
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
    return {
      isConnected: this.dataSource.isInitialized,
      database: this.dataSource.options.database as string,
      host: (this.dataSource.options as any).host,
      port: (this.dataSource.options as any).port,
      driverType: this.dataSource.options.type,
    };
  }

  async getSlowQueries(limit: number = 10): Promise<any[]> {
    try {
      // This requires PostgreSQL's pg_stat_statements extension
      const queries = await this.dataSource.query(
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
    } catch (error) {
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
      const [sizeResult] = await this.dataSource.query(`
        SELECT pg_size_pretty(pg_database_size(current_database())) as size
      `);

      const [tableResult] = await this.dataSource.query(`
        SELECT count(*) as count
        FROM information_schema.tables
        WHERE table_schema = 'public'
      `);

      const [indexResult] = await this.dataSource.query(`
        SELECT count(*) as count
        FROM pg_indexes
        WHERE schemaname = 'public'
      `);

      return {
        databaseSize: sizeResult.size,
        tableCount: parseInt(tableResult.count),
        indexCount: parseInt(indexResult.count),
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
