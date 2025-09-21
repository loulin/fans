import { Controller, Get, Headers } from '@nestjs/common';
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

  @Get('time')
  @ApiOperation({ summary: '服务器时间与时钟偏差' })
  @ApiResponse({ status: 200, description: '返回服务器时间信息，供客户端计算时钟偏差' })
  async getServerTime(@Headers('x-client-epoch-ms') clientEpoch?: string) {
    const serverEpoch = Date.now();
    const clientEpochNum = clientEpoch ? parseInt(clientEpoch, 10) : undefined;
    const isClientEpochValid = typeof clientEpochNum === 'number' && !Number.isNaN(clientEpochNum);
    const clockSkewMs = isClientEpochValid ? serverEpoch - clientEpochNum : null;
    return {
      serverTime: new Date(serverEpoch).toISOString(),
      epochMs: serverEpoch,
      clockSkewMs,
    };
  }
}
