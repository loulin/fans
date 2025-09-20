import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserProfileDto {
  @ApiPropertyOptional({ description: '显示名称', example: 'John Doe' })
  displayName?: string;

  @ApiPropertyOptional({ description: '头像URL', example: 'https://example.com/avatar.jpg' })
  avatarUrl?: string;

  @ApiPropertyOptional({ description: '个人简介', example: '热爱创作的设计师' })
  bio?: string;

  @ApiPropertyOptional({
    description: '感兴趣的分类',
    type: [String],
    example: ['设计', '摄影', '科技'],
  })
  categories?: string[];

  @ApiPropertyOptional({
    description: '社交链接',
    example: { twitter: 'https://twitter.com/johndoe', instagram: 'https://instagram.com/johndoe' },
  })
  socialLinks?: Record<string, string>;

  @ApiPropertyOptional({
    description: '位置信息',
    example: { country: '中国', city: '北京' },
  })
  location?: { country?: string; city?: string };
}

export class UserInfoDto {
  @ApiProperty({ description: '用户ID', example: 1 })
  id!: number;

  @ApiPropertyOptional({ description: '用户资料', type: UserProfileDto })
  profile?: UserProfileDto;

  @ApiProperty({
    description: '用户状态',
    enum: ['active', 'suspended', 'deleted'],
    example: 'active',
  })
  status!: string;

  @ApiProperty({ description: '创建时间', example: '2025-01-01T00:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ description: '更新时间', example: '2025-01-01T00:00:00.000Z' })
  updatedAt!: string;
}

export class RegisterResponseDto {
  @ApiProperty({ description: '用户ID', example: 1 })
  userId!: number;
}

export class LoginResponseDto {
  @ApiProperty({ description: '用户ID', example: 1 })
  userId!: number;

  @ApiProperty({
    description: 'JWT访问令牌',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken!: string;

  @ApiProperty({
    description: '刷新令牌',
    example: 'rt_AbCdEfGhIjKlMnOpQrStUvWxYz1234567890',
  })
  refreshToken!: string;

  @ApiPropertyOptional({ description: '用户信息', type: UserInfoDto })
  user?: UserInfoDto;
}

export class RefreshResponseDto {
  @ApiProperty({
    description: 'JWT访问令牌',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken!: string;

  @ApiProperty({
    description: '新的刷新令牌',
    example: 'rt_NewAbCdEfGhIjKlMnOpQrStUvWxYz1234567890',
  })
  refreshToken!: string;
}

export class LogoutResponseDto {
  @ApiProperty({ description: '操作是否成功', example: true })
  success!: boolean;
}

export class LinkIdentityResponseDto {
  @ApiProperty({ description: '操作是否成功', example: true })
  success!: boolean;
}

// 错误码枚举和示例
export const AUTH_ERROR_CODES = {
  // 注册相关
  IDENTITY_CONFLICT: {
    code: 'IDENTITY_CONFLICT',
    message: '该认证身份已存在',
    status: 409,
    example: {
      code: 'IDENTITY_CONFLICT',
      message: '该邮箱已被注册',
      details: {
        field: 'identifier',
        errors: ['邮箱 test@example.com 已存在'],
      },
    },
  },
  MISSING_PASSWORD: {
    code: 'MISSING_PASSWORD',
    message: '密码不能为空',
    status: 400,
    example: {
      code: 'MISSING_PASSWORD',
      message: '使用密码认证时必须提供密码',
      details: {
        field: 'credential',
        errors: ['密码字段不能为空'],
      },
    },
  },

  // 登录相关
  IDENTITY_NOT_FOUND: {
    code: 'IDENTITY_NOT_FOUND',
    message: '认证身份不存在',
    status: 401,
    example: {
      code: 'IDENTITY_NOT_FOUND',
      message: '该账户不存在或认证方式不匹配',
      details: {
        field: 'identifier',
      },
    },
  },
  INVALID_CREDENTIALS: {
    code: 'INVALID_CREDENTIALS',
    message: '凭证无效',
    status: 401,
    example: {
      code: 'INVALID_CREDENTIALS',
      message: '密码错误',
      details: {
        field: 'credential',
      },
    },
  },
  INVALID_OTP: {
    code: 'INVALID_OTP',
    message: '验证码无效',
    status: 401,
    example: {
      code: 'INVALID_OTP',
      message: '验证码错误或已过期',
      details: {
        field: 'credential',
      },
    },
  },
  MISSING_TICKET: {
    code: 'MISSING_TICKET',
    message: '缺少授权码',
    status: 401,
    example: {
      code: 'MISSING_TICKET',
      message: '微信登录需要提供授权码',
      details: {
        field: 'credential',
      },
    },
  },
  PROVIDER_UNAVAILABLE: {
    code: 'PROVIDER_UNAVAILABLE',
    message: '认证服务不可用',
    status: 401,
    example: {
      code: 'PROVIDER_UNAVAILABLE',
      message: '短信服务暂时不可用，请使用其他登录方式',
      details: {},
    },
  },

  // 安全相关
  RATE_LIMITED: {
    code: 'RATE_LIMITED',
    message: '请求过于频繁',
    status: 429,
    example: {
      code: 'RATE_LIMITED',
      message: '登录尝试次数过多，请稍后再试',
      details: {
        retryAfter: 60,
      },
    },
  },
  LOCKED: {
    code: 'LOCKED',
    message: '账户已被锁定',
    status: 403,
    example: {
      code: 'LOCKED',
      message: '由于多次登录失败，账户已被临时锁定10分钟',
      details: {
        lockDuration: 600,
        unlockAt: '2025-01-01T12:10:00Z',
      },
    },
  },

  // 令牌相关
  INVALID_REFRESH_TOKEN: {
    code: 'INVALID_REFRESH_TOKEN',
    message: '刷新令牌无效',
    status: 401,
    example: {
      code: 'INVALID_REFRESH_TOKEN',
      message: '刷新令牌已过期或无效，请重新登录',
      details: {
        field: 'refreshToken',
      },
    },
  },

  // 通用验证错误
  VALIDATION_FAILED: {
    code: 'VALIDATION_FAILED',
    message: '请求参数验证失败',
    status: 400,
    example: {
      code: 'VALIDATION_FAILED',
      message: '请求参数不符合要求',
      details: {
        errors: [
          { field: 'identifier', message: '邮箱格式不正确' },
          { field: 'credential', message: '密码长度至少6位' },
        ],
      },
    },
  },
} as const;
