# API 错误响应与错误码

统一响应格式（全局异常过滤器输出）：

```
{
  "code": "<STRING>",
  "message": "<STRING>",
  "details?": { ... },
  // 开发环境附加：timestamp, path, method
}
```

常见错误码（与 HTTP 状态对应）：

- IDENTITY_CONFLICT — 409 — 注册/绑定身份重复
- IDENTITY_NOT_FOUND — 401 — 身份不存在/未注册
- INVALID_CREDENTIALS — 401 — 密码/OTP 错误
- INVALID_REFRESH_TOKEN — 401 — 刷新令牌无效/过期/撤销
- MISSING_REFRESH_TOKEN — 401 — 刷新令牌缺失（RefreshTokenGuard）
- LOCKED — 403 — 登录失败过多触发临时锁定
- RATE_LIMITED — 429 — 频控触发（按 IP/identifier）
- VALIDATION_FAILED — 422 — DTO 校验失败（details.errors 列出字段问题）
- DUPLICATE_DATA — 409 — 数据库唯一约束冲突（通用）
- FOREIGN_KEY_ERROR — 400 — 外键错误（通用）
- RESOURCE_NOT_FOUND — 404 — 资源不存在（通用）
- 其他默认映射：BAD_REQUEST(400)/UNAUTHORIZED(401)/FORBIDDEN(403)/CONFLICT(409)/INTERNAL_SERVER_ERROR(500)

端点示例：

- /auth/login（凭证错误）
```
{
  "code": "INVALID_CREDENTIALS",
  "message": "Invalid credentials"
}
```

- /auth/refresh（刷新令牌无效）
```
{
  "code": "INVALID_REFRESH_TOKEN",
  "message": "Invalid refresh token"
}
```

- /auth/register（身份冲突）
```
{
  "code": "IDENTITY_CONFLICT",
  "message": "Identity already exists"
}
```

客户端建议：
- 以 code 作为业务分支依据，不依赖 message 文案
- RATE_LIMITED 建议退避重试；LOCKED 引导用户等待重试

在 Swagger 中查看
- 访问地址：开发环境默认 `http://localhost:4001/api/docs`
- 错误模型：`ApiError`（位于 Components/Schemas）
- 端点错误响应：在各操作的 Responses 中查看 4xx/5xx，Auth 模块已标注错误响应示例及 `ApiError` 模型引用
