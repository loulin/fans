import {
  Body, Controller, Post, Req, UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiExtraModels,
  getSchemaPath,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { LinkIdentityDto } from './dto/link-identity.dto';
import { ApiError } from '../../common/dto/api-error.dto';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { RegisterResponseDto } from './dto/auth/register-response.dto';
import { LoginResponseDto } from './dto/auth/login-response.dto';
import { RefreshResponseDto } from './dto/auth/refresh-response.dto';
import { LogoutResponseDto } from './dto/auth/logout-response.dto';
import { LinkIdentityResponseDto } from './dto/auth/link-identity-response.dto';
import { AUTH_ERROR_CODES } from './constants/auth-error-codes';

@ApiTags('auth')
@ApiExtraModels(
  ApiError,
  RegisterResponseDto,
  LoginResponseDto,
  RefreshResponseDto,
  LogoutResponseDto,
  LinkIdentityResponseDto,
)
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  @ApiOperation({
    summary: '注册账户并绑定认证身份',
    description: `
支持多种认证方式注册：
- **password**: 邮箱/用户名 + 密码
- **phone**: 手机号 + 验证码（开发环境使用000000）
- **email**: 邮箱 + 验证码（开发环境使用000000）
- **wechat**: 微信授权码（开发环境接受任意非空值）

注册请求需额外提供 \`role\` 字段（\`fan\` 或 \`creator\`），系统将自动初始化对应的 RBAC 角色与资料。

### 错误码说明
- \`IDENTITY_CONFLICT\`: 该认证身份已存在
- \`MISSING_PASSWORD\`: 密码认证时未提供密码
- \`VALIDATION_FAILED\`: 请求参数验证失败
- \`RATE_LIMITED\`: 请求过于频繁
    `,
  })
  @ApiResponse({
    status: 201,
    description: '注册成功',
    type: RegisterResponseDto,
    schema: {
      example: {
        userId: 1,
        roles: ['fan'],
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '请求参数错误',
    schema: {
      $ref: getSchemaPath(ApiError),
      example: AUTH_ERROR_CODES.MISSING_PASSWORD.example,
    },
  })
  @ApiResponse({
    status: 409,
    description: '认证身份冲突',
    schema: {
      $ref: getSchemaPath(ApiError),
      example: AUTH_ERROR_CODES.IDENTITY_CONFLICT.example,
    },
  })
  @ApiResponse({
    status: 429,
    description: '请求过于频繁',
    schema: {
      $ref: getSchemaPath(ApiError),
      example: AUTH_ERROR_CODES.RATE_LIMITED.example,
    },
  })
  async register(@Body() dto: RegisterDto, @Req() req: any) {
    const res = await this.auth.register(
      dto.provider,
      dto.identifier,
      dto.credential,
      dto.profile,
      dto.role,
      req?.ip,
    );
    return res;
  }

  @Post('login')
  @ApiOperation({
    summary: '统一登录接口',
    description: `
支持多种认证方式登录：
- **password**: 邮箱/用户名 + 密码
- **phone**: 手机号 + 验证码（开发环境使用000000）
- **email**: 邮箱 + 验证码（开发环境使用000000）
- **wechat**: 微信授权码（开发环境接受任意非空值）

### 安全机制
- 频率限制：每IP和每标识符5次/分钟
- 失败锁定：连续5次失败锁定10分钟
- 审计日志：记录所有登录尝试

### 错误码说明
- \`IDENTITY_NOT_FOUND\`: 认证身份不存在
- \`INVALID_CREDENTIALS\`: 凭证无效（密码错误等）
- \`INVALID_OTP\`: 验证码无效
- \`MISSING_TICKET\`: 缺少授权码
- \`PROVIDER_UNAVAILABLE\`: 认证服务不可用
- \`RATE_LIMITED\`: 请求过于频繁
- \`LOCKED\`: 账户已被锁定
    `,
  })
  @ApiResponse({
    status: 200,
    description: '登录成功',
    type: LoginResponseDto,
    schema: {
      example: {
        userId: 1,
        accessToken:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsImF1ZCI6ImZhbnMtcGxhdGZvcm0tdXNlcnMiLCJpYXQiOjE2NDY2NzI0MDAsImV4cCI6MTY0NjY3MzMwMH0.abc123',
        refreshToken: 'rt_AbCdEfGhIjKlMnOpQrStUvWxYz1234567890',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: '认证失败',
    schema: {
      oneOf: [
        { $ref: getSchemaPath(ApiError), example: AUTH_ERROR_CODES.IDENTITY_NOT_FOUND.example },
        { $ref: getSchemaPath(ApiError), example: AUTH_ERROR_CODES.INVALID_CREDENTIALS.example },
        { $ref: getSchemaPath(ApiError), example: AUTH_ERROR_CODES.INVALID_OTP.example },
        { $ref: getSchemaPath(ApiError), example: AUTH_ERROR_CODES.MISSING_TICKET.example },
        { $ref: getSchemaPath(ApiError), example: AUTH_ERROR_CODES.PROVIDER_UNAVAILABLE.example },
      ],
    },
  })
  @ApiResponse({
    status: 403,
    description: '账户锁定',
    schema: {
      $ref: getSchemaPath(ApiError),
      example: AUTH_ERROR_CODES.LOCKED.example,
    },
  })
  @ApiResponse({
    status: 429,
    description: '请求过于频繁',
    schema: {
      $ref: getSchemaPath(ApiError),
      example: AUTH_ERROR_CODES.RATE_LIMITED.example,
    },
  })
  async login(@Body() dto: LoginDto, @Req() req: any) {
    return this.auth.login(dto.provider, dto.identifier, dto.credential, req?.ip);
  }

  @Post('refresh')
  @ApiOperation({
    summary: '刷新访问令牌',
    description: `
使用刷新令牌获取新的访问令牌。实现令牌轮换机制：
- 旧的刷新令牌在使用后立即失效
- 返回新的访问令牌和刷新令牌
- 刷新令牌有效期通常为7-30天

### 安全机制
- 刷新令牌采用SHA256哈希存储
- 支持主动撤销（黑名单）
- 审计日志记录刷新事件

### 错误码说明
- \`INVALID_REFRESH_TOKEN\`: 刷新令牌无效、过期或已撤销
    `,
  })
  @UseGuards(RefreshTokenGuard)
  @ApiResponse({
    status: 200,
    description: '刷新成功',
    type: RefreshResponseDto,
    schema: {
      example: {
        accessToken:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsImF1ZCI6ImZhbnMtcGxhdGZvcm0tdXNlcnMiLCJpYXQiOjE2NDY2NzI0MDAsImV4cCI6MTY0NjY3MzMwMH0.xyz789',
        refreshToken: 'rt_NewAbCdEfGhIjKlMnOpQrStUvWxYz1234567890',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: '刷新令牌无效',
    schema: {
      $ref: getSchemaPath(ApiError),
      example: AUTH_ERROR_CODES.INVALID_REFRESH_TOKEN.example,
    },
  })
  async refresh(@Req() req: any) {
    const token = req?.refreshToken || req?.body?.refreshToken;
    return this.auth.refresh(token);
  }

  @Post('logout')
  @ApiOperation({
    summary: '用户登出',
    description: `
撤销指定的刷新令牌，使其立即失效：
- 将刷新令牌标记为已撤销
- 记录登出事件到审计日志
- 对于无效或不存在的令牌也返回成功（幂等操作）

### 安全说明
- 不会撤销访问令牌（JWT无状态特性）
- 访问令牌在过期前仍然有效
- 建议客户端主动清除本地存储的令牌
    `,
  })
  @ApiResponse({
    status: 200,
    description: '登出成功',
    type: LogoutResponseDto,
    schema: {
      example: {
        success: true,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '请求参数错误',
    schema: {
      $ref: getSchemaPath(ApiError),
      example: AUTH_ERROR_CODES.VALIDATION_FAILED.example,
    },
  })
  async logout(@Body('refreshToken') refreshToken: string) {
    return this.auth.logout(refreshToken);
  }

  @Post('link-identity')
  @ApiOperation({
    summary: '绑定新的认证身份',
    description: `
为当前用户绑定新的认证方式：
- 支持绑定密码、手机号、邮箱、微信等认证方式
- 需要用户已登录（提供有效的JWT访问令牌）
- 防止重复绑定已存在的认证身份

### 使用场景
- 用户通过微信注册后，绑定邮箱密码
- 用户添加手机号作为备用登录方式
- 多账号合并

### 错误码说明
- \`IDENTITY_CONFLICT\`: 该认证身份已被其他用户使用
- \`MISSING_PASSWORD\`: 密码认证时未提供密码
- \`VALIDATION_FAILED\`: 请求参数验证失败
    `,
  })
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'))
  @ApiResponse({
    status: 200,
    description: '绑定成功',
    type: LinkIdentityResponseDto,
    schema: {
      example: {
        success: true,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '请求参数错误',
    schema: {
      $ref: getSchemaPath(ApiError),
      example: AUTH_ERROR_CODES.MISSING_PASSWORD.example,
    },
  })
  @ApiResponse({
    status: 401,
    description: '未授权访问',
    schema: {
      $ref: getSchemaPath(ApiError),
      example: {
        code: 'UNAUTHORIZED',
        message: '请先登录后再进行此操作',
        details: {},
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: '认证身份冲突',
    schema: {
      $ref: getSchemaPath(ApiError),
      example: AUTH_ERROR_CODES.IDENTITY_CONFLICT.example,
    },
  })
  async linkIdentity(@Body() dto: LinkIdentityDto, @Req() req: any) {
    const userId = parseInt(String(req?.user?.userId || req?.user?.sub || 0), 10);
    return this.auth.linkIdentity(userId, dto.provider, dto.identifier, dto.credential);
  }
}
