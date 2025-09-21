import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesService } from './roles.service';
import { RoleUpgradeRequestDto } from './dto/role-upgrade-request.dto';
import { RoleUpgradeReviewDto } from './dto/role-upgrade-review.dto';
import { RoleUpgradeResponseDto } from './dto/role-upgrade-response.dto';

@ApiTags('roles')
@ApiBearerAuth()
@Controller('roles')
export class RolesController {
  constructor(private readonly roles: RolesService) {}

  @Post('upgrade')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '粉丝申请升级为创作者' })
  async requestUpgrade(
    @Body() dto: RoleUpgradeRequestDto,
    @Req() req: Request,
  ): Promise<RoleUpgradeResponseDto> {
    const userId = this.extractUserId(req);
    const application = await this.roles.requestUpgrade(userId, dto);
    return this.toResponse(application);
  }

  @Patch('upgrade/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'ops')
  @ApiOperation({ summary: '管理员审批创作者升级申请' })
  async reviewUpgrade(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RoleUpgradeReviewDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<RoleUpgradeResponseDto> {
    const reviewerId = this.extractUserId(req);
    const { application, roles, sessionRotated } = await this.roles.reviewUpgrade(
      id,
      reviewerId,
      dto,
    );
    if (sessionRotated) {
      res.setHeader('x-session-rotated', 'true');
    }
    return this.toResponse(application, roles, sessionRotated);
  }

  private extractUserId(req: Request): number {
    const payload = req.user as { userId?: number; sub?: number } | undefined;
    const userId = payload?.userId ?? payload?.sub;
    if (!userId) {
      throw new UnauthorizedException({
        code: 'UNAUTHORIZED',
        message: 'Missing authenticated user',
      });
    }
    return userId;
  }

  private toResponse(
    application: {
      id: number;
      status: string;
      form: Record<string, unknown>;
      reviewNotes?: string | null;
      createdAt?: Date;
      updatedAt?: Date;
      decisionAt?: Date | null;
    },
    roles?: string[],
    sessionRotated?: boolean,
  ): RoleUpgradeResponseDto {
    return {
      id: application.id,
      status: application.status as RoleUpgradeResponseDto['status'],
      submittedAt: application.createdAt?.toISOString(),
      updatedAt: application.updatedAt?.toISOString(),
      decisionAt: application.decisionAt?.toISOString(),
      form: application.form,
      reviewNotes: application.reviewNotes ?? undefined,
      roles,
      sessionRotated,
    };
  }
}
