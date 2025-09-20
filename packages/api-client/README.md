@fans/api-client

用途：从后端 OpenAPI 规范自动生成的 TypeScript SDK（fetch 实现）。

使用步骤（本仓库内）：

1) 生成 OpenAPI JSON（需后端文档可访问）：

   # 本机：默认从 http://localhost:${API_PORT:-4001}/api/docs-json 拉取
   pnpm openapi:json

2) 生成并构建前端 SDK（基于 @hey-api/openapi-ts + fetch 客户端，轻量）：

   # 本机：以本地文件为输入（先执行 pnpm openapi:json）
   pnpm -C packages/api-client codegen && pnpm -C packages/api-client build

   # 或在 Docker 容器内：以运行中的 API 文档为输入
   # 注意这里通过环境变量 OPENAPI_INPUT 指向 http://api:3001/api/docs-json
   docker compose exec web bash -lc 'OPENAPI_INPUT=http://api:3001/api/docs-json pnpm -C packages/api-client codegen && pnpm -C packages/api-client build'

3) 在前端项目中使用（建议基于 Next 的内部代理统一鉴权）：

   import { configureApiClient, /* 具体服务方法由生成结果决定 */ } from '@fans/api-client';

   // 将 BASE 指向 Next 代理或直接后端
   configureApiClient({ baseUrl: '/api/v1' }); // 或 '/api/proxy' 配合自定义代理

   // 例：调用某接口（函数名以生成结果为准，如 getUsers、postAuthLogin 等）
   //    若需要携带 Token，可在 configureApiClient 传入 token 或函数
   //    e.g. const data = await getUsers({});

说明：
- 默认 client 为 fetch，可在浏览器与 Node 环境使用。
- 若通过 Next API 路由做鉴权/刷新（推荐），将 baseUrl 设置为该路由即可；
  如 baseUrl 使用 '/api/proxy'，请确保你的代理不要重复拼接 '/api/v1' 前缀。

环境变量：
- `OPENAPI_INPUT`（可选）: 指定 OpenAPI 规范输入来源
  - 默认：`../../apps/api/openapi/openapi.json`
  - Docker 场景示例：`http://api:3001/api/docs-json`
