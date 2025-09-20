# 错误码规范

基于项目实际 AuthService 和错误处理实现的统一错误码标准。

## 错误响应格式

### 标准格式

```json
{
  "code": "ERROR_CODE",        // 业务错误码 (必需)
  "message": "用户友好的错误信息",  // 错误描述 (必需)
  "details": {...}            // 详细信息 (可选)
}
```

### 使用示例

```typescript
// 后端抛出异常
throw new ConflictException({
  code: 'IDENTITY_CONFLICT',
  message: '该邮箱已经被注册',
});

// 前端处理错误
if (error.code === 'IDENTITY_CONFLICT') {
  showMessage('该邮箱已经被注册，请使用其他邮箱');
}
```

## 错误码分类

### 认证授权 (AUTH\_\*)

```
AUTH_INVALID_CREDENTIALS     // 用户名或密码错误
AUTH_IDENTITY_NOT_FOUND      // 身份信息不存在
AUTH_IDENTITY_CONFLICT       // 身份信息冲突 (已存在)
AUTH_INVALID_REFRESH_TOKEN   // 刷新令牌无效
AUTH_MISSING_PASSWORD        // 缺少密码
AUTH_INVALID_OTP            // 验证码错误
AUTH_MISSING_TICKET         // 缺少授权码
AUTH_PROVIDER_UNAVAILABLE   // 认证提供方不可用
AUTH_ACCOUNT_LOCKED         // 账户被锁定
```

### 限流控制 (RATE\_\*)

```
RATE_LIMITED                // 请求过于频繁
RATE_LOGIN_ATTEMPTS         // 登录尝试过多
RATE_API_QUOTA_EXCEEDED     // API 配额超限
```

### 业务逻辑 (BUSINESS\_\*)

```
BUSINESS_VALIDATION_FAILED   // 业务验证失败
BUSINESS_RESOURCE_NOT_FOUND  // 资源不存在
BUSINESS_PERMISSION_DENIED   // 权限不足
BUSINESS_OPERATION_FAILED    // 操作失败
```

### 系统错误 (SYSTEM\_\*)

```
SYSTEM_INTERNAL_ERROR       // 系统内部错误
SYSTEM_DATABASE_ERROR       // 数据库错误
SYSTEM_NETWORK_ERROR        // 网络错误
SYSTEM_SERVICE_UNAVAILABLE  // 服务不可用
```

## 实际项目错误码

基于 `AuthService` 实际使用的错误码：

### 已实现错误码

```typescript
// 认证相关
'IDENTITY_CONFLICT'; // 身份已存在
'IDENTITY_NOT_FOUND'; // 身份不存在
'INVALID_CREDENTIALS'; // 凭证无效
'INVALID_REFRESH_TOKEN'; // 刷新令牌无效
'MISSING_PASSWORD'; // 缺少密码
'INVALID_OTP'; // OTP 验证码错误
'MISSING_TICKET'; // 缺少微信授权码
'PROVIDER_UNAVAILABLE'; // 提供方不可用

// 限流相关
'RATE_LIMITED'; // 限流触发
'LOCKED'; // 账户锁定

// 系统相关
'VALIDATION_FAILED'; // 数据验证失败
```

## 错误码使用规范

### 后端实现

```typescript
// 1. 使用具体的异常类型
throw new ConflictException({
  code: 'IDENTITY_CONFLICT',
  message: 'Identity already exists',
});

// 2. 使用 HTTP 状态码 + 业务错误码
throw new HttpException(
  { code: 'RATE_LIMITED', message: 'Too many requests' },
  HttpStatus.TOO_MANY_REQUESTS,
);

// 3. 全局异常过滤器处理
@Catch()
export class GlobalExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    // 统一错误响应格式
  }
}
```

### 前端处理

```typescript
// 1. 统一错误处理类
class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

// 2. 错误码映射用户消息
const ERROR_MESSAGES = {
  IDENTITY_CONFLICT: '该邮箱已被注册',
  INVALID_CREDENTIALS: '用户名或密码错误',
  RATE_LIMITED: '请求过于频繁，请稍后再试',
};

// 3. 组件中处理错误
try {
  await loginUser(credentials);
} catch (error) {
  if (error instanceof ApiError) {
    showMessage(ERROR_MESSAGES[error.code] || error.message);
  }
}
```

## 错误码命名规则

1. **格式**: `CATEGORY_SPECIFIC_DESCRIPTION`
2. **大写**: 全部使用大写字母
3. **下划线**: 单词间用下划线分隔
4. **语义化**: 错误码应该自解释
5. **一致性**: 同类错误使用相同前缀

## HTTP 状态码映射

```
400 Bad Request          -> VALIDATION_*, MISSING_*
401 Unauthorized         -> AUTH_INVALID_*, AUTH_MISSING_*
403 Forbidden           -> BUSINESS_PERMISSION_*, LOCKED
404 Not Found           -> *_NOT_FOUND
409 Conflict            -> *_CONFLICT, *_ALREADY_EXISTS
429 Too Many Requests   -> RATE_*
500 Internal Error      -> SYSTEM_*
503 Service Unavailable -> SYSTEM_SERVICE_UNAVAILABLE
```

## 错误码测试

```typescript
describe('Error Codes', () => {
  it('should return IDENTITY_CONFLICT when user already exists', async () => {
    const error = await expect(authService.register(...)).rejects.toThrow();
    expect(error.response.code).toBe('IDENTITY_CONFLICT');
  });

  it('should return RATE_LIMITED when too many attempts', async () => {
    // 触发限流逻辑
    for (let i = 0; i < 6; i++) {
      await authService.login('invalid', 'credentials').catch(() => {});
    }

    const error = await expect(authService.login(...)).rejects.toThrow();
    expect(error.response.code).toBe('RATE_LIMITED');
  });
});
```
