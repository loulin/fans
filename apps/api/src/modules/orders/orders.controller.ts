import {
  Body, Controller, Post, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('orders')
@ApiBearerAuth()
@Controller('orders')
export class OrdersController {
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('fan', 'admin')
  @ApiOperation({ summary: '提交订单（仅粉丝/管理员）' })
  createOrder(@Body() body: Record<string, unknown>) {
    return {
      message: '订单创建请求已接收',
      payload: body,
    };
  }
}
