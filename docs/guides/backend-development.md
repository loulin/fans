# 后端开发指南

NestJS 后端开发实用指南，专注于具体实现和最佳实践。

## 📁 模块结构现状

`apps/api/src/modules/auth` 已完成 DTO 拆分，目录结构如下，后续新增响应/请求 DTO 时请保持同样的颗粒度：

```
modules/auth/
├── dto/
│   ├── auth/
│   │   ├── link-identity-response.dto.ts
│   │   ├── login-response.dto.ts
│   │   ├── logout-response.dto.ts
│   │   ├── refresh-response.dto.ts
│   │   ├── register-response.dto.ts
│   │   ├── user-info.dto.ts
│   │   └── user-profile.dto.ts
│   ├── link-identity.dto.ts
│   ├── login.dto.ts
│   ├── register-profile.dto.ts
│   └── register.dto.ts
├── auth.controller.ts
├── auth.module.ts
├── auth.service.spec.ts
└── auth.service.ts
```

维护建议：

- 响应 DTO 继续归档在 `dto/auth/` 内，按用途命名。
- 常量或错误码统一放在 `modules/auth/constants/`（已有目录）。
- 每次重构 DTO 时同步更新 `tests/` 下的 e2e/单元测试。

## 🎯 实用实现模式

### DTO 实现示例

```typescript
// 基于实际项目的 DTO 设计
export class UserProfileDto {
  @ApiPropertyOptional({ description: '显示名称', example: 'John Doe' })
  displayName?: string;

  @ApiPropertyOptional({ description: '头像URL' })
  avatarUrl?: string;

  @ApiPropertyOptional({ description: '个人简介' })
  bio?: string;
}

export class LoginResponseDto {
  @ApiProperty({ description: '用户ID', example: 1 })
  userId!: number;

  @ApiProperty({ description: 'JWT访问令牌' })
  accessToken!: string;

  @ApiProperty({ description: '刷新令牌' })
  refreshToken!: string;

  @ApiPropertyOptional({ type: UserInfoDto })
  user?: UserInfoDto;
}
```

## 🔧 控制器实现

### 认证控制器示例
```typescript
@Controller('auth')
@ApiTags('authentication')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiResponse({ status: 201, type: RegisterResponseDto })
  @ApiResponse({ status: 409, description: 'IDENTITY_CONFLICT' })
  async register(@Body() dto: RegisterDto, @Ip() ip: string) {
    return this.authService.register(dto.provider, dto.identifier, dto.credential, dto.profile, ip);
  }

  @Post('login')
  async login(@Body() dto: LoginDto, @Ip() ip: string) {
    return this.authService.login(dto.provider, dto.identifier, dto.credential, ip);
  }
}
```

## ⚡ 服务层实现

### 业务逻辑模式
```typescript
@Injectable()
export class AuthService {
  async register(provider: Provider, identifier: string, credential?: string, profile?: any, ip?: string) {
    // 1. 规范化标识符
    const norm = this.normalizeIdentifier(provider, identifier);

    // 2. 检查冲突
    const existing = await this.em.findOne(AuthIdentity, { provider, identifier: norm });
    if (existing) {
      throw new ConflictException({ code: 'IDENTITY_CONFLICT', message: 'Identity already exists' });
    }

    // 3. 创建用户和身份
    const user = this.em.create(User, { profile });
    const identity = this.em.create(AuthIdentity, { user, provider, identifier: norm, secretHash });

    await this.em.flush();
    return { userId: user.id };
  }
}
```

### 安全控制实现
```typescript
// 限流检查
private async checkRateLimits(ip: string | undefined, identifier: string) {
  const limit = 5;
  const windowSec = 60;

  const idRes = await this.redis.incrementRateLimit(`login:id:${identifier}`, limit, windowSec);
  if (idRes.count > limit) {
    throw new HttpException({ code: 'RATE_LIMITED', message: 'Too many requests' }, HttpStatus.TOO_MANY_REQUESTS);
  }
}

// 账户锁定检查
private async ensureNotLocked(identifier: string) {
  const locked = await this.redis.get(`auth:lock:${identifier}`);
  if (locked) {
    throw new ForbiddenException({ code: 'LOCKED', message: 'Account temporarily locked' });
  }
}
```

## 🗄️ 数据层实现

### 实体设计示例
```typescript
// 基于实际项目的实体设计
@Entity({ tableName: 'users' })
export class User {
  @PrimaryKey()
  id!: number;

  @Property({ type: 'jsonb', nullable: true })
  profile?: UserProfile;

  @Property({ default: 'active' })
  status: string = 'active';

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();
}
```

### Repository 模式
```typescript
// 使用 EntityManager 进行数据操作
@Injectable()
export class AuthService {
  constructor(private readonly em: EntityManager) {}

  async findUserByIdentity(provider: Provider, identifier: string) {
    return this.em.findOne(AuthIdentity, { provider, identifier }, { populate: ['user'] });
  }
}
```

## ✅ 测试实现

### 单元测试模式
```typescript
describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [AuthService, { provide: EntityManager, useValue: mockEntityManager }],
    }).compile();
    service = module.get<AuthService>(AuthService);
  });

  it('should throw IDENTITY_CONFLICT when user exists', async () => {
    // Arrange
    mockEntityManager.findOne.mockResolvedValue({ id: 1 });

    // Act & Assert
    await expect(service.register('email', 'test@test.com', 'pass')).rejects.toThrow(ConflictException);
  });
});
```

## 🚀 实用工具

### 配置管理
```typescript
// config/app.config.ts
export default () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  database: { host: process.env.DATABASE_HOST },
  jwt: { secret: process.env.JWT_SECRET },
});
```

更多架构约束参考: `docs/standards/coding-standards.md`
