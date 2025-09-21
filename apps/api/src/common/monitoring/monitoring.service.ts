import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { HealthCheckService } from '../health/health-check.service';

@Injectable()
export class MonitoringService implements OnModuleInit {
  private readonly logger = new Logger(MonitoringService.name);

  private readonly isMonitoringEnabled: boolean;

  private readonly alertThresholds: any;

  constructor(
    private healthCheckService: HealthCheckService,
    private configService: ConfigService,
  ) {
    this.isMonitoringEnabled = this.configService.get('MONITORING_ENABLED', 'true') === 'true';
    this.alertThresholds = {
      databaseResponseTime: this.configService.get('ALERT_DB_RESPONSE_TIME', 200), // ms
      memoryUsage: this.configService.get('ALERT_MEMORY_USAGE', 80), // percentage
      redisHitRatio: this.configService.get('ALERT_REDIS_HIT_RATIO', 85), // percentage
      diskUsage: this.configService.get('ALERT_DISK_USAGE', 80), // percentage
    };
  }

  async onModuleInit() {
    if (this.isMonitoringEnabled) {
      this.logger.log('Monitoring service initialized');
      // Run initial health check
      await this.performHealthCheck();
    } else {
      this.logger.log('Monitoring service disabled');
    }
  }

  // Run health checks every 5 minutes
  @Cron(CronExpression.EVERY_5_MINUTES)
  async scheduledHealthCheck() {
    if (!this.isMonitoringEnabled) return;

    this.logger.debug('Running scheduled health check');
    await this.performHealthCheck();
  }

  // Run performance monitoring every minute
  @Cron(CronExpression.EVERY_MINUTE)
  async scheduledPerformanceCheck() {
    if (!this.isMonitoringEnabled) return;

    this.logger.debug('Running scheduled performance check');
    await this.performPerformanceCheck();
  }

  // Run detailed system check every hour
  @Cron(CronExpression.EVERY_HOUR)
  async scheduledDetailedCheck() {
    if (!this.isMonitoringEnabled) return;

    this.logger.debug('Running scheduled detailed system check');
    await this.performDetailedCheck();
  }

  private async performHealthCheck() {
    try {
      const health = await this.healthCheckService.checkOverallHealth();

      if (health.status !== 'healthy') {
        await this.handleHealthAlert(health);
      } else {
        this.logger.debug('System health: OK');
      }
    } catch (error) {
      this.logger.error('Health check failed:', error);
      await this.sendAlert('CRITICAL', 'Health check system failure', { error: error.message });
    }
  }

  private async performPerformanceCheck() {
    try {
      const metrics = await this.healthCheckService.getPerformanceMetrics();
      await this.checkPerformanceThresholds(metrics);
    } catch (error) {
      this.logger.error('Performance check failed:', error);
    }
  }

  private async performDetailedCheck() {
    try {
      const detailedInfo = await this.healthCheckService.getDetailedHealthInfo();
      await this.logSystemMetrics(detailedInfo);
      await this.checkDetailedThresholds(detailedInfo);
    } catch (error) {
      this.logger.error('Detailed system check failed:', error);
    }
  }

  private async handleHealthAlert(health: any) {
    const severity = health.status === 'unhealthy' ? 'CRITICAL' : 'WARNING';
    const message = `System status: ${health.status.toUpperCase()}`;

    const unhealthyServices = Object.entries(health.services)
      .filter(([_, service]: [string, any]) => service.status !== 'healthy')
      .map(([name, service]: [string, any]) => ({
        name,
        status: service.status,
        error: service.error,
      }));

    await this.sendAlert(severity, message, {
      overallStatus: health.status,
      unhealthyServices,
      timestamp: health.timestamp,
    });
  }

  private async checkPerformanceThresholds(metrics: any) {
    // Memory usage check
    const { heapUsed, heapTotal } = metrics.application.memory;
    const memoryUsage = (heapUsed / heapTotal) * 100;
    if (memoryUsage > this.alertThresholds.memoryUsage) {
      await this.sendAlert('WARNING', `High memory usage: ${memoryUsage.toFixed(1)}%`, {
        current: memoryUsage,
        threshold: this.alertThresholds.memoryUsage,
        memoryDetails: metrics.application.memory,
      });
    }

    // Redis hit ratio check
    if (metrics.redis?.hitRatio && metrics.redis.hitRatio < this.alertThresholds.redisHitRatio) {
      await this.sendAlert('WARNING', `Low Redis hit ratio: ${metrics.redis.hitRatio}%`, {
        current: metrics.redis.hitRatio,
        threshold: this.alertThresholds.redisHitRatio,
        redisMetrics: metrics.redis,
      });
    }

    // Database size monitoring
    if (metrics.database?.databaseSize) {
      this.logger.debug(
        `Database size: ${metrics.database.databaseSize}, Tables: ${metrics.database.tableCount}`,
      );
    }
  }

  private async checkDetailedThresholds(detailedInfo: any) {
    // Database response time check
    if (detailedInfo.services?.database?.responseTime > this.alertThresholds.databaseResponseTime) {
      await this.sendAlert(
        'WARNING',
        `High database response time: ${detailedInfo.services.database.responseTime}ms`,
        {
          current: detailedInfo.services.database.responseTime,
          threshold: this.alertThresholds.databaseResponseTime,
        },
      );
    }

    // Redis memory usage check
    if (detailedInfo.details?.redis?.info?.memory) {
      const redisMemory = detailedInfo.details.redis.info.memory;
      this.logger.debug(
        `Redis memory usage: ${redisMemory.used_memory_human}, Peak: ${redisMemory.used_memory_peak_human}`,
      );
    }

    // Check for slow queries
    if (detailedInfo.details?.database?.slowQueries?.length > 0) {
      const slowQueryCount = detailedInfo.details.database.slowQueries.length;
      if (slowQueryCount > 5) {
        // Threshold: more than 5 slow queries
        await this.sendAlert('WARNING', `High number of slow queries: ${slowQueryCount}`, {
          count: slowQueryCount,
          slowQueries: detailedInfo.details.database.slowQueries.slice(0, 3), // Show top 3
        });
      }
    }
  }

  private async logSystemMetrics(detailedInfo: any) {
    const summary = {
      status: detailedInfo.status,
      uptime: Math.floor(detailedInfo.uptime / 1000 / 60), // minutes
      environment: detailedInfo.environment,
      database: {
        status: detailedInfo.services.database.status,
        responseTime: detailedInfo.services.database.responseTime,
        connections: detailedInfo.services.database.connectionCount,
      },
      redis: {
        status: detailedInfo.services.redis.status,
        responseTime: detailedInfo.services.redis.responseTime,
        connections: detailedInfo.services.redis.connections,
      },
      memory: {
        used: Math.floor(detailedInfo.services.application.memory.used / 1024 / 1024), // MB
        total: Math.floor(detailedInfo.services.application.memory.total / 1024 / 1024), // MB
      },
    };

    this.logger.log('System metrics summary:', JSON.stringify(summary, null, 2));
  }

  private async sendAlert(severity: 'INFO' | 'WARNING' | 'CRITICAL', message: string, data?: any) {
    const alert = {
      severity,
      message,
      timestamp: new Date().toISOString(),
      service: 'fans-platform-api',
      environment: this.configService.get('NODE_ENV', 'development'),
      data,
    };

    // Log the alert
    let logLevel: 'log' | 'warn' | 'error' = 'log';
    if (severity === 'CRITICAL') {
      logLevel = 'error';
    } else if (severity === 'WARNING') {
      logLevel = 'warn';
    }

    this.logger[logLevel](`ALERT [${severity}]: ${message}`, data);

    // TODO: Implement external alerting
    // This is where you'd integrate with:
    // - Email services (SendGrid, AWS SES, etc.)
    // - Slack/Discord webhooks
    // - SMS services (Twilio, AWS SNS, etc.)
    // - Monitoring services (Sentry, DataDog, New Relic, etc.)
    // - Custom webhook endpoints

    if (severity === 'CRITICAL') {
      // For critical alerts, you might want immediate notification
      await this.sendCriticalAlert(alert);
    }
  }

  private async sendCriticalAlert(alert: any) {
    // Placeholder for critical alert handling
    // In production, this should send immediate notifications
    this.logger.error('CRITICAL ALERT - IMMEDIATE ATTENTION REQUIRED:', alert);

    // Example implementations:
    // await this.emailService.sendCriticalAlert(alert);
    // await this.slackService.sendAlert(alert);
    // await this.smsService.sendEmergencyAlert(alert);
  }

  // Manual trigger methods for testing
  async triggerHealthCheck() {
    this.logger.log('Manual health check triggered');
    await this.performHealthCheck();
  }

  async triggerPerformanceCheck() {
    this.logger.log('Manual performance check triggered');
    await this.performPerformanceCheck();
  }

  async getMonitoringStatus() {
    return {
      enabled: this.isMonitoringEnabled,
      thresholds: this.alertThresholds,
      lastHealthCheck: new Date().toISOString(),
      uptime: Date.now() - this.getStartTime(),
    };
  }

  private getStartTime(): number {
    // This should ideally be stored when the service starts
    return Date.now() - process.uptime() * 1000;
  }
}
