# 编码规范

统一的编码规范确保代码质量、可维护性和团队协作效率。基于实际项目实践和工具自动化。

## 核心约束

- **TypeScript 严格模式** - 禁用 any，所有代码必须类型化
- **Prettier + ESLint** - 自动格式化，保存时修复
- **函数式组件 + Hooks** - React 组件规范
- **装饰器模式** - NestJS 服务和控制器
- **结构化错误处理** - 统一错误码和响应格式
- **单一职责原则** - 一个文件只包含一个类/组件/Hook

## 命名规范

### 文件命名

```
// 前端组件
UserProfile.tsx              // React 组件 (PascalCase)
useAuth.ts                   // React Hook (camelCase + use前缀)

// 后端文件
auth.service.ts              // NestJS 服务 (kebab-case)
user.entity.ts               // 实体文件 (kebab-case)
create-user.dto.ts           // DTO 文件 (kebab-case)
```

### 单一职责原则

```
// ✅ 正确：一个文件一个类/组件
user-profile.dto.ts          // 只包含 UserProfileDto
login-response.dto.ts        // 只包含 LoginResponseDto
register-response.dto.ts     // 只包含 RegisterResponseDto

// ❌ 错误：一个文件多个类
auth-response.dto.ts         // 包含多个 DTO 类
```

### 变量命名

```typescript
// 变量和函数
const userId = 1; // camelCase
const isAuthenticated = true; // 布尔值前缀
function getUserById(id: number) {} // 动词开头

// 常量
const API_BASE_URL = 'https://api.example.com'; // UPPER_CASE
const MAX_UPLOAD_SIZE = 5 * 1024 * 1024;

// 组件和类
export function UserProfile() {} // PascalCase
export class AuthService {} // PascalCase
```

## API 响应规范

基于实际项目的 TransformInterceptor 实现：

### 成功响应 (2xx)

```typescript
// 直接返回数据，无包装
GET /api/users/123
→ { "id": 123, "profile": {...} }

GET /api/projects
→ [{ "id": 1, "title": "..." }, { "id": 2, "title": "..." }]
```

### 错误响应 (4xx/5xx)

```typescript
// 结构化错误格式
{
  "code": "RATE_LIMITED",           // 业务错误码
  "message": "请求过于频繁",         // 用户友好信息
  "details": { ... }                // 可选详细信息
}

// 实际项目使用的错误码
"IDENTITY_CONFLICT", "INVALID_CREDENTIALS", "RATE_LIMITED"
```

## 错误处理模式

### 后端 - 基于实际 AuthService 实现

```typescript
// 业务异常
throw new ConflictException({
  code: 'IDENTITY_CONFLICT',
  message: 'Identity already exists',
});

// 限流检查
if (ipRes.count > limit) {
  throw new HttpException(
    { code: 'RATE_LIMITED', message: 'Too many requests' },
    HttpStatus.TOO_MANY_REQUESTS,
  );
}
```

### 前端 - 统一错误处理

```typescript
class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}
```

## TypeScript 规范

### 类型定义

```typescript
// 基于实际 User 实体的接口设计
interface UserProfile {
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
  socialLinks?: Record<string, string>;
}

// 枚举使用 Union Types (推荐)
type UserRole = 'creator' | 'fan' | 'admin';
type UserStatus = 'active' | 'suspended' | 'deleted';
```

### 严格模式配置

```json
// tsconfig.json - 基于项目配置
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "noImplicitReturns": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

## Git 提交规范

### Conventional Commits

```bash
# 格式：<type>(<scope>): <description>
feat(auth): add JWT token refresh mechanism
fix(api): resolve user registration validation error
docs(readme): update installation instructions
refactor(db): optimize user query performance
```

### 提交类型

- **feat** - 新功能
- **fix** - 修复bug
- **docs** - 文档更新
- **refactor** - 代码重构
- **test** - 测试相关
- **chore** - 构建配置等

## 配置文件

项目根目录的配置文件：

- `.eslintrc.js` - ESLint 规则配置
- `.prettierrc` - 代码格式化配置
- `tsconfig.json` - TypeScript 编译配置

## 详细实现指南

更多具体实现示例和详细规范参考：

- **前端开发**: `docs/guides/frontend-development.md`
- **后端开发**: `docs/guides/backend-development.md`
- **测试规范**: `docs/guides/testing-guide.md`
- **错误码标准**: `docs/standards/error-codes.md`
