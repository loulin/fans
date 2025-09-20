# 编码约束

项目核心编码约束，确保代码质量和团队协作一致性。**所有约束必须严格遵循。**

## 🚫 强制性约束

### 代码组织约束
- **单一职责原则** - 一个文件只包含一个类/组件/Hook/接口
- **严格类型化** - 禁用 `any`，所有代码必须类型化
- **统一格式化** - 使用 Prettier + ESLint，保存时自动修复

### 架构模式约束
- **前端** - 函数式组件 + Hooks，禁用类组件
- **后端** - 装饰器模式，NestJS 标准结构
- **数据库** - Entity + Repository 模式，TypeScript 类型映射

### 错误处理约束
- **统一错误码** - 使用结构化错误码：`{ code, message, details? }`
- **无包装响应** - 成功响应直接返回数据，不包装
- **分层错误处理** - 业务层抛异常，全局过滤器统一处理

## 📋 命名约束

### 文件命名规则
```
✅ 正确命名：
UserProfile.tsx              // React 组件 (PascalCase)
useAuth.ts                   // Hook (camelCase + use前缀)
auth.service.ts              // 服务 (kebab-case)
user-profile.dto.ts          // DTO (kebab-case)

❌ 禁止命名：
auth-response.dto.ts         // 多个 DTO 在一个文件
UserService.ts               // 后端服务用 PascalCase
user_profile.tsx             // 下划线命名
```

### 变量命名规则
```typescript
// 变量和函数 - camelCase
const userId = 1;
const isAuthenticated = true;        // 布尔值 is/has/can 前缀
function getUserById(id: number) {}  // 动词开头

// 常量 - UPPER_CASE
const API_BASE_URL = 'https://api.example.com';

// 类型 - PascalCase
type UserRole = 'creator' | 'fan' | 'admin';
interface UserProfile { ... }
```

## 🔒 TypeScript 约束

### 严格模式要求
```json
// 必须启用的编译选项
{
  "strict": true,                    // 严格模式
  "noImplicitAny": true,            // 禁用隐式 any
  "noImplicitReturns": true,        // 函数必须有返回值
  "noUnusedLocals": true,           // 禁用未使用变量
  "noUnusedParameters": true        // 禁用未使用参数
}
```

### 类型定义约束
```typescript
// ✅ 强制使用 Union Types
type UserRole = 'creator' | 'fan' | 'admin';
type UserStatus = 'active' | 'suspended' | 'deleted';

// ✅ 接口设计基于实际实体
interface UserProfile {
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
  socialLinks?: Record<string, string>;
}

// ❌ 禁止数字枚举
enum UserRole { CREATOR, FAN, ADMIN }  // 不允许

// ❌ 禁止 any 类型
function processUser(user: any) {}     // 不允许
```

## 🚀 Git 提交约束

### 强制格式
```bash
# 必须使用 Conventional Commits 格式
<type>(<scope>): <description>

# 示例
feat(auth): add JWT refresh mechanism
fix(api): resolve validation error
docs: update coding standards
refactor(db): optimize query performance
```

### 约束类型
- **feat** - 新功能
- **fix** - 修复
- **docs** - 文档
- **refactor** - 重构（不改变功能）
- **test** - 测试
- **chore** - 构建/工具

## 📖 具体实现指南

**架构约束已定义，具体实现参考：**
- 后端实现细节: `docs/guides/backend-development.md`
- API 错误码列表: `docs/api/error-codes.md`
- 部署检查清单: `docs/architecture/deploy.md#部署清单`
