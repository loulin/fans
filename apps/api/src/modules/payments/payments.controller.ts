import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('payments')
@ApiBearerAuth()
@Controller('payments')
export class PaymentsController {
  @Get('settlements')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'ops')
  @ApiOperation({ summary: '结算列表（仅管理员/运营）' })
  getSettlements() {
    return {
      message: '示例数据：结算清单',
      items: [],
    };
  }
}
