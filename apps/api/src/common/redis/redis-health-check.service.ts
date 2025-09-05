import { Injectable } from '@nestjs/common';
import { RedisService } from './redis.service';

export interface RedisHealthCheck {
  status: 'healthy' | 'unhealthy';
  responseTime: number;
  memoryUsage?: any;
  connections?: number;
  version?: string;
  error?: string;
}

@Injectable()
export class RedisHealthCheckService {
  constructor(private readonly redisService: RedisService) {}

  async checkHealth(): Promise<RedisHealthCheck> {
    const startTime = Date.now();

    try {
      // Test connectivity using ping
      const pingResult = await this.redisService.ping();
      const responseTime = Date.now() - startTime;

      if (!pingResult) {
        return {
          status: 'unhealthy',
          responseTime,
          error: 'Redis ping failed',
        };
      }

      // Get basic metrics
      const metrics = await this.redisService.getMetrics();

      return {
        status: 'healthy',
        responseTime,
        connections: 2, // Session and cache connections
        ...metrics,
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      return {
        status: 'unhealthy',
        responseTime,
        error: error.message,
      };
    }
  }

  async getDetailedMetrics(): Promise<any> {
    try {
      const health = await this.checkHealth();
      const metrics = await this.redisService.getMetrics();

      return {
        health,
        ...metrics,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }
  }

  async getMemoryInfo(): Promise<any> {
    try {
      // Since keyv doesn't expose Redis memory info directly,
      // return basic connection status
      const isHealthy = await this.redisService.ping();

      return {
        status: isHealthy ? 'available' : 'unavailable',
        message: 'Memory info not available with keyv adapter',
      };
    } catch (error) {
      return {
        error: error.message,
      };
    }
  }

  async getPerformanceMetrics(): Promise<any> {
    try {
      const startTime = Date.now();

      // Test write performance
      await this.redisService.setTempData('perf_test', 'test_data', 1);
      const writeTime = Date.now() - startTime;

      // Test read performance
      const readStartTime = Date.now();
      await this.redisService.getTempData('perf_test');
      const readTime = Date.now() - readStartTime;

      // Cleanup
      await this.redisService.deleteTempData('perf_test');

      return {
        writeLatency: writeTime,
        readLatency: readTime,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }
  }
}
