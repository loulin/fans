# 后端开发指南

基于 NestJS 的后端开发实用指南，包含具体实现示例和最佳实践。

## 文件组织规范

### 单一职责原则

**一个文件只包含一个类**，确保代码清晰和可维护：

```typescript
// ✅ 正确：分离的 DTO 文件
// user-profile.dto.ts
export class UserProfileDto {
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
}

// login-response.dto.ts
export class LoginResponseDto {
  userId!: number;
  accessToken!: string;
  refreshToken!: string;
}

// register-response.dto.ts
export class RegisterResponseDto {
  userId!: number;
}
```

```typescript
// ❌ 错误：多个类在一个文件
// auth-response.dto.ts (当前需要拆分的文件)
export class UserProfileDto { ... }
export class UserInfoDto { ... }
export class RegisterResponseDto { ... }
export class LoginResponseDto { ... }
export class RefreshResponseDto { ... }
export class LogoutResponseDto { ... }
export class LinkIdentityResponseDto { ... }
export const AUTH_ERROR_CODES = { ... };  // 8个定义在一个文件！
```

### 建议的文件拆分

对于 `auth-response.dto.ts` 应该拆分为：

```
dto/
├── auth/
│   ├── user-profile.dto.ts       // UserProfileDto
│   ├── user-info.dto.ts          // UserInfoDto
│   ├── login-response.dto.ts     // LoginResponseDto
│   ├── register-response.dto.ts  // RegisterResponseDto
│   ├── refresh-response.dto.ts   // RefreshResponseDto
│   ├── logout-response.dto.ts    // LogoutResponseDto
│   └── link-identity-response.dto.ts // LinkIdentityResponseDto
└── constants/
    └── auth-error-codes.ts       // AUTH_ERROR_CODES
```

## DTO 设计规范

### 基础 DTO 模式

```typescript
// user-profile.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UserProfileDto {
  @ApiPropertyOptional({
    description: '显示名称',
    example: 'John Doe',
  })
  displayName?: string;

  @ApiPropertyOptional({
    description: '头像URL',
    example: 'https://example.com/avatar.jpg',
  })
  avatarUrl?: string;

  @ApiPropertyOptional({
    description: '个人简介',
    example: '热爱创作的设计师',
  })
  bio?: string;
}
```

### 响应 DTO 模式

```typescript
// login-response.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserInfoDto } from './user-info.dto';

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

  @ApiPropertyOptional({
    description: '用户信息',
    type: UserInfoDto,
  })
  user?: UserInfoDto;
}
```

## 控制器设计模式

### 基于实际项目的控制器结构

```typescript
// auth.controller.ts
@Controller('auth')
@ApiTags('authentication')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: '用户注册' })
  @ApiResponse({
    status: 201,
    description: '注册成功',
    type: RegisterResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: '身份冲突',
    schema: {
      example: {
        code: 'IDENTITY_CONFLICT',
        message: '该邮箱已被注册',
      },
    },
  })
  async register(@Body() dto: RegisterDto, @Ip() ip: string): Promise<RegisterResponseDto> {
    return this.authService.register(dto.provider, dto.identifier, dto.credential, dto.profile, ip);
  }

  @Post('login')
  @ApiOperation({ summary: '用户登录' })
  async login(@Body() dto: LoginDto, @Ip() ip: string): Promise<LoginResponseDto> {
    return this.authService.login(dto.provider, dto.identifier, dto.credential, ip);
  }
}
```

## 服务层模式

### 错误处理模式

基于实际 AuthService 的错误处理：

```typescript
// auth.service.ts
@Injectable()
export class AuthService {
  async register(
    provider: Provider,
    identifier: string,
    credential?: string,
    profile?: Record<string, any>,
    ip?: string,
  ) {
    // 检查身份是否已存在
    const existing = await this.em.findOne(AuthIdentity, {
      provider,
      identifier: this.normalizeIdentifier(provider, identifier),
    });

    if (existing) {
      throw new ConflictException({
        code: 'IDENTITY_CONFLICT',
        message: 'Identity already exists',
      });
    }

    // 具体业务逻辑...
  }

  async login(provider: Provider, identifier: string, credential: string, ip?: string) {
    const norm = this.normalizeIdentifier(provider, identifier);

    // 安全检查
    await this.ensureNotLocked(norm);
    await this.checkRateLimits(ip, norm);

    // 查找身份
    const identity = await this.em.findOne(
      AuthIdentity,
      {
        provider,
        identifier: norm,
      },
      { populate: ['user'] },
    );

    if (!identity) {
      await this.registerFailure(norm);
      throw new UnauthorizedException({
        code: 'IDENTITY_NOT_FOUND',
        message: 'Identity not found',
      });
    }

    // 验证凭证...
  }
}
```

### 限流和安全模式

```typescript
// 基于实际项目的限流实现
private async checkRateLimits(ip: string | undefined, identifier: string) {
  const limit = 5;
  const windowSec = 60;

  // 按标识符限流
  const idRes = await this.redis.incrementRateLimit(
    `login:id:${identifier}`,
    limit,
    windowSec
  );

  if (idRes.count > limit) {
    throw new HttpException(
      { code: 'RATE_LIMITED', message: 'Too many requests' },
      HttpStatus.TOO_MANY_REQUESTS
    );
  }

  // 按IP限流
  if (ip) {
    const ipRes = await this.redis.incrementRateLimit(
      `login:ip:${ip}`,
      limit,
      windowSec
    );

    if (ipRes.count > limit) {
      throw new HttpException(
        { code: 'RATE_LIMITED', message: 'Too many requests' },
        HttpStatus.TOO_MANY_REQUESTS
      );
    }
  }
}
```

## 实体设计模式

### 基于实际项目的实体设计

```typescript
// user.entity.ts - 单一实体文件
import { Entity, PrimaryKey, Property, Index } from '@mikro-orm/core';

export interface UserProfile {
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
  categories?: string[];
  socialLinks?: Record<string, string>;
  location?: { country?: string; city?: string };
}

@Entity({ tableName: 'users' })
@Index({ name: 'idx_users_created_at', properties: ['createdAt'] })
export class User {
  @PrimaryKey()
  id!: number;

  @Property({ type: 'jsonb', nullable: true })
  profile?: UserProfile;

  @Property({ default: 'active' })
  status: string = 'active';

  @Property({ type: 'datetime', nullable: true })
  deletedAt?: Date;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
```

## 常量和配置管理

### 错误码管理

```typescript
// constants/auth-error-codes.ts - 单独的常量文件
export const AUTH_ERROR_CODES = {
  IDENTITY_CONFLICT: {
    code: 'IDENTITY_CONFLICT',
    message: '该认证身份已存在',
    status: 409,
  },
  INVALID_CREDENTIALS: {
    code: 'INVALID_CREDENTIALS',
    message: '凭证无效',
    status: 401,
  },
  RATE_LIMITED: {
    code: 'RATE_LIMITED',
    message: '请求过于频繁',
    status: 429,
  },
  // ... 其他错误码
} as const;

export type AuthErrorCode = keyof typeof AUTH_ERROR_CODES;
```

## 测试模式

### 服务层测试

```typescript
// auth.service.spec.ts
describe('AuthService', () => {
  let service: AuthService;
  let em: EntityManager;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: EntityManager, useValue: mockEntityManager },
        { provide: JwtService, useValue: mockJwtService },
        { provide: RedisService, useValue: mockRedisService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    em = module.get<EntityManager>(EntityManager);
  });

  describe('register', () => {
    it('should throw IDENTITY_CONFLICT when user already exists', async () => {
      // Arrange
      em.findOne = jest.fn().mockResolvedValue({ id: 1 });

      // Act & Assert
      await expect(service.register('email', 'test@example.com', 'password')).rejects.toThrow(
        ConflictException,
      );
    });
  });
});
```

## 部署和配置

### 环境配置模式

```typescript
// config/app.config.ts
export default () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  database: {
    host: process.env.DATABASE_HOST,
    port: parseInt(process.env.DATABASE_PORT, 10) || 5432,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
  },
});
```

这个指南基于项目实际代码编写，确保了实用性和可操作性。
