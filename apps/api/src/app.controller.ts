import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AppService } from './app.service';
import { Public } from './common/decorators/public.decorator';

@ApiTags('app')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'API根路径' })
  @ApiResponse({ status: 200, description: '返回API信息' })
  getApiInfo(): any {
    return this.appService.getApiInfo();
  }

  @Public()
  @Get('health')
  @ApiOperation({ summary: '健康检查' })
  @ApiResponse({ status: 200, description: '返回健康状态' })
  getHealth(): any {
    return this.appService.getHealth();
  }

  @Public()
  @Get('version')
  @ApiOperation({ summary: '获取版本信息' })
  @ApiResponse({ status: 200, description: '返回版本信息' })
  getVersion(): any {
    return this.appService.getVersion();
  }
}
