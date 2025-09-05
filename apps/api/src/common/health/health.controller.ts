import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthCheckService } from './health-check.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthCheckService: HealthCheckService) {}

  @Get()
  @ApiOperation({ summary: '系统健康检查' })
  @ApiResponse({ status: 200, description: '系统健康状态' })
  async checkHealth() {
    return this.healthCheckService.checkOverallHealth();
  }

  @Get('database')
  @ApiOperation({ summary: '数据库健康检查' })
  @ApiResponse({ status: 200, description: '数据库健康状态' })
  async checkDatabase() {
    return this.healthCheckService.checkDatabaseHealth();
  }

  @Get('redis')
  @ApiOperation({ summary: 'Redis健康检查' })
  @ApiResponse({ status: 200, description: 'Redis健康状态' })
  async checkRedis() {
    return this.healthCheckService.checkRedisHealth();
  }

  @Get('detailed')
  @ApiOperation({ summary: '详细系统信息' })
  @ApiResponse({ status: 200, description: '详细系统健康信息' })
  async getDetailedHealth() {
    return this.healthCheckService.getDetailedHealthInfo();
  }

  @Get('metrics')
  @ApiOperation({ summary: '系统性能指标' })
  @ApiResponse({ status: 200, description: '系统性能指标' })
  async getMetrics() {
    return this.healthCheckService.getPerformanceMetrics();
  }
}
