import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { AssignRoleDto } from './dto/assign-role.dto';
import { CurrentUserResponseDto } from './dto/current-user-response.dto';
import { RoleMutationResponseDto } from './dto/role-mutation-response.dto';
import type { UserRole } from './user-roles.constant';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '获取当前用户信息（含角色）' })
  async getMe(@Req() req: Request): Promise<CurrentUserResponseDto> {
    const userId = this.extractUserId(req);
    const { user, roles } = await this.users.getCurrentUser(userId);
    return this.toResponse(user.id, user.status, user.profile, roles);
  }

  @Post(':id/roles')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: '为指定用户添加角色' })
  async assignRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignRoleDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<RoleMutationResponseDto> {
    const actorId = this.extractUserId(req);
    const result = await this.users.assignRole(id, dto.role, actorId);
    if (result.sessionRotated) {
      res.setHeader('x-session-rotated', 'true');
    }
    return this.toMutationResponse(result);
  }

  @Delete(':id/roles/:role')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: '移除用户角色' })
  async removeRole(
    @Param('id', ParseIntPipe) id: number,
    @Param(
      'role',
      new ParseEnumPipe(['fan', 'creator', 'admin', 'ops'], {
        errorHttpStatusCode: HttpStatus.BAD_REQUEST,
      }),
    )
    role: UserRole,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<RoleMutationResponseDto> {
    const actorId = this.extractUserId(req);
    const result = await this.users.removeRole(id, role, actorId);
    if (result.sessionRotated) {
      res.setHeader('x-session-rotated', 'true');
    }
    return this.toMutationResponse(result);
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
    id: number,
    status: string,
    profile: CurrentUserResponseDto['profile'],
    roles: UserRole[],
  ): CurrentUserResponseDto {
    return {
      id,
      status,
      profile,
      roles,
    };
  }

  private toMutationResponse(result: {
    user: { id: number; status: string; profile?: CurrentUserResponseDto['profile'] };
    roles: UserRole[];
    duplicate: boolean;
    sessionRotated: boolean;
  }): RoleMutationResponseDto {
    return {
      id: result.user.id,
      status: result.user.status,
      profile: result.user.profile,
      roles: result.roles,
      duplicate: result.duplicate || undefined,
      sessionRotated: result.sessionRotated || undefined,
    };
  }
}
