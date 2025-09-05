import { Injectable, Logger } from '@nestjs/common';
import { DatabaseHealthCheckService } from '../../database/health-check.service';
import { RedisHealthCheckService } from '../redis/redis-health-check.service';

export interface SystemHealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  uptime: number;
  version: string;
  environment: string;
  services: {
    database: any;
    redis: any;
    application: any;
  };
}

@Injectable()
export class HealthCheckService {
  private readonly logger = new Logger(HealthCheckService.name);
  private readonly startTime = Date.now();

  constructor(
    private databaseHealthCheck: DatabaseHealthCheckService,
    private redisHealthCheck: RedisHealthCheckService,
  ) {}

  async checkOverallHealth(): Promise<SystemHealthStatus> {
    const timestamp = new Date().toISOString();
    const uptime = Date.now() - this.startTime;

    try {
      // Run all health checks in parallel
      const [databaseHealth, redisHealth, applicationHealth] = await Promise.allSettled([
        this.checkDatabaseHealth(),
        this.checkRedisHealth(),
        this.checkApplicationHealth(),
      ]);

      // Determine overall system status
      const services = {
        database:
          databaseHealth.status === 'fulfilled'
            ? databaseHealth.value
            : { status: 'unhealthy', error: databaseHealth.reason },
        redis:
          redisHealth.status === 'fulfilled'
            ? redisHealth.value
            : { status: 'unhealthy', error: redisHealth.reason },
        application:
          applicationHealth.status === 'fulfilled'
            ? applicationHealth.value
            : { status: 'unhealthy', error: applicationHealth.reason },
      };

      const overallStatus = this.determineOverallStatus(services);

      return {
        status: overallStatus,
        timestamp,
        uptime,
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        services,
      };
    } catch (error) {
      this.logger.error('Health check failed:', error);
      return {
        status: 'unhealthy',
        timestamp,
        uptime,
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        services: {
          database: { status: 'unknown' },
          redis: { status: 'unknown' },
          application: { status: 'unhealthy', error: error.message },
        },
      };
    }
  }

  async checkDatabaseHealth() {
    try {
      return await this.databaseHealthCheck.checkHealth();
    } catch (error) {
      this.logger.error('Database health check failed:', error);
      throw error;
    }
  }

  async checkRedisHealth() {
    try {
      return await this.redisHealthCheck.checkHealth();
    } catch (error) {
      this.logger.error('Redis health check failed:', error);
      throw error;
    }
  }

  async checkApplicationHealth() {
    return {
      status: 'healthy',
      uptime: Date.now() - this.startTime,
      memory: {
        used: process.memoryUsage().heapUsed,
        total: process.memoryUsage().heapTotal,
        external: process.memoryUsage().external,
        rss: process.memoryUsage().rss,
      },
      cpu: {
        usage: process.cpuUsage(),
      },
      version: {
        node: process.version,
        platform: process.platform,
        arch: process.arch,
      },
    };
  }

  async getDetailedHealthInfo() {
    try {
      const [overallHealth, databaseDetails, redisDetails] = await Promise.all([
        this.checkOverallHealth(),
        this.getDatabaseDetails(),
        this.getRedisDetails(),
      ]);

      return {
        ...overallHealth,
        details: {
          database: databaseDetails,
          redis: redisDetails,
        },
      };
    } catch (error) {
      this.logger.error('Failed to get detailed health info:', error);
      throw error;
    }
  }

  async getPerformanceMetrics() {
    try {
      const [databaseSize, redisMetrics] = await Promise.allSettled([
        this.databaseHealthCheck.getDatabaseSize(),
        this.redisHealthCheck.getPerformanceMetrics(),
      ]);

      return {
        timestamp: new Date().toISOString(),
        application: {
          uptime: Date.now() - this.startTime,
          memory: process.memoryUsage(),
          cpu: process.cpuUsage(),
        },
        database:
          databaseSize.status === 'fulfilled'
            ? databaseSize.value
            : { error: 'Failed to get database metrics' },
        redis:
          redisMetrics.status === 'fulfilled'
            ? redisMetrics.value
            : { error: 'Failed to get Redis metrics' },
      };
    } catch (error) {
      this.logger.error('Failed to get performance metrics:', error);
      throw error;
    }
  }

  private async getDatabaseDetails() {
    try {
      const [connectionInfo, size, slowQueries] = await Promise.allSettled([
        this.databaseHealthCheck.getConnectionInfo(),
        this.databaseHealthCheck.getDatabaseSize(),
        this.databaseHealthCheck.getSlowQueries(5),
      ]);

      return {
        connection: connectionInfo.status === 'fulfilled' ? connectionInfo.value : null,
        size: size.status === 'fulfilled' ? size.value : null,
        slowQueries: slowQueries.status === 'fulfilled' ? slowQueries.value : [],
      };
    } catch (error) {
      this.logger.error('Failed to get database details:', error);
      return null;
    }
  }

  private async getRedisDetails() {
    try {
      const [detailedInfo, keyspaceInfo, performanceMetrics] = await Promise.allSettled([
        this.redisHealthCheck.getDetailedMetrics(),
        this.redisHealthCheck.getMemoryInfo(),
        this.redisHealthCheck.getPerformanceMetrics(),
      ]);

      return {
        info: detailedInfo.status === 'fulfilled' ? detailedInfo.value : null,
        keyspace: keyspaceInfo.status === 'fulfilled' ? keyspaceInfo.value : null,
        performance: performanceMetrics.status === 'fulfilled' ? performanceMetrics.value : null,
      };
    } catch (error) {
      this.logger.error('Failed to get Redis details:', error);
      return null;
    }
  }

  private determineOverallStatus(services: any): 'healthy' | 'degraded' | 'unhealthy' {
    const statuses = Object.values(services).map((service: any) => service.status);

    if (statuses.every((status) => status === 'healthy')) {
      return 'healthy';
    }

    if (statuses.some((status) => status === 'unhealthy')) {
      return 'unhealthy';
    }

    return 'degraded';
  }

  // Alerting methods (basic implementation)
  async checkAndAlert() {
    try {
      const health = await this.checkOverallHealth();

      if (health.status === 'unhealthy') {
        await this.sendAlert('CRITICAL', 'System is unhealthy', health);
      } else if (health.status === 'degraded') {
        await this.sendAlert('WARNING', 'System performance degraded', health);
      }

      // Check specific thresholds
      await this.checkPerformanceThresholds();
    } catch (error) {
      this.logger.error('Health check and alert failed:', error);
      await this.sendAlert('CRITICAL', 'Health check system failure', { error: error.message });
    }
  }

  private async checkPerformanceThresholds() {
    try {
      const metrics = await this.getPerformanceMetrics();

      // Memory usage threshold (80%)
      const memoryUsage =
        (metrics.application.memory.heapUsed / metrics.application.memory.heapTotal) * 100;
      if (memoryUsage > 80) {
        await this.sendAlert('WARNING', `High memory usage: ${memoryUsage.toFixed(2)}%`, {
          memoryUsage,
        });
      }

      // Redis connection status check
      if ('status' in metrics.redis && metrics.redis.status === 'unhealthy') {
        await this.sendAlert('CRITICAL', 'Redis connection lost', { redis: metrics.redis });
      }

      // Database response time threshold (> 100ms)
      const dbHealth = await this.checkDatabaseHealth();
      if (dbHealth.responseTime > 100) {
        await this.sendAlert('WARNING', `High database response time: ${dbHealth.responseTime}ms`, {
          responseTime: dbHealth.responseTime,
        });
      }
    } catch (error) {
      this.logger.error('Performance threshold check failed:', error);
    }
  }

  private async sendAlert(severity: 'INFO' | 'WARNING' | 'CRITICAL', message: string, data?: any) {
    // Basic logging alert (can be extended to send emails, Slack messages, etc.)
    const alert = {
      severity,
      message,
      timestamp: new Date().toISOString(),
      data,
    };

    this.logger.warn(`ALERT [${severity}]: ${message}`, data);

    // TODO: Implement actual alerting mechanisms
    // - Email notifications
    // - Slack/Discord webhooks
    // - SMS alerts
    // - Third-party monitoring services (Sentry, DataDog, etc.)
  }
}
