# API 开发规范约束

> 🤖 **AI 开发助手必读**：本文档定义核心开发约束，所有代码生成必须严格遵循。

## 🧪 测试执行速览

- 单元测试：`pnpm --filter @fans/api test`
- E2E（宿主机，使用暴露端口）：`API_BASE_URL=http://localhost:4001/api/v1 pnpm --filter @fans/api test:e2e`
- E2E（容器内，直连 3001）：`docker compose exec api pnpm --filter @fans/api test:e2e`

## 🚫 强制性约束

### 代码组织

- **单一职责原则** - 一个文件只包含一个类/接口/DTO
- **严格类型化** - 禁用 `any`，必须明确类型定义
- **装饰器模式** - 使用 NestJS 装饰器 (@Injectable, @Controller, @Entity)

### 文件命名规则

```
✅ 正确：
auth.service.ts              // 服务
user-profile.dto.ts           // DTO (单个类)
auth.controller.ts            // 控制器

❌ 禁止：
auth-response.dto.ts          // 包含多个 DTO
UserService.ts                // 后端用 PascalCase
user_profile.tsx              // 下划线命名
```

### 错误处理约束

- **统一错误码** - 使用 `{ code, message, details? }` 格式
- **结构化异常** - 使用 NestJS 异常类 (ConflictException, UnauthorizedException)
- **无包装响应** - 成功时直接返回数据，不包装

### API 契约约束

- **强制使用 Swagger 生成的类型** - 前端必须使用 `@fans/api-client` 包
- **禁止手写 API 类型** - 所有接口类型通过 OpenAPI 自动生成
- **保持 API 文档同步** - 修改 DTO 后必须重新生成客户端

## ⚡ 核心实现模式

### DTO 设计

```typescript
// ✅ 每个文件一个 DTO
export class LoginResponseDto {
  @ApiProperty({ description: '用户ID', example: 1 })
  userId!: number;

  @ApiProperty({ description: 'JWT访问令牌' })
  accessToken!: string;
}
```

### 服务层错误处理

```typescript
// ✅ 使用结构化错误码
throw new ConflictException({
  code: 'IDENTITY_CONFLICT',
  message: 'Identity already exists',
});
```

### 控制器设计

```typescript
// ✅ 简洁的控制器
@Controller('auth')
export class AuthController {
  @Post('login')
  @ApiResponse({ status: 200, type: LoginResponseDto })
  @ApiResponse({ status: 401, description: 'INVALID_CREDENTIALS' })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto.provider, dto.identifier, dto.credential);
  }
}
```

## 📚 必须参考的规范文档

**当需要详细信息时，必须查阅：**

### 架构约束

- **核心约束定义**: `../../docs/standards/coding-standards.md`
- **技术栈决策**: `../../docs/architecture/tech-stack.md`

### 实现指南

- **后端开发详细指南**: `../../docs/guides/backend-development.md`
- **具体实现模式和代码示例**

### API 标准

- **错误码列表**: `../../docs/api/error-codes.md`
- **所有可用错误码和HTTP状态码映射**

## 📦 模块结构速查

认证模块已按照响应 DTO 拆分，保持单一职责：

```
dto/auth/
├── link-identity-response.dto.ts
├── login-response.dto.ts
├── logout-response.dto.ts
├── refresh-response.dto.ts
├── register-response.dto.ts
├── user-info.dto.ts
└── user-profile.dto.ts
```

维护建议：

- 新增 DTO 时放入对应子目录，避免在同一文件堆叠多个类。
- 常量集中在 `modules/auth/constants/`，并同步更新测试用例。
- 如需调整目录结构，请先更新 `docs/guides/backend-development.md`。

---

> 💡 **AI 助手提醒**：生成代码前必须检查是否符合以上约束，违反约束的代码将被拒绝。
