# 项目源码树结构

基于 pnpm + Turborepo 的 Monorepo 架构，为粉丝创作者服务平台提供清晰的代码组织结构。以下结构基于当前仓库状态（2025-03），涵盖已经落地的代码与配置。

## 顶级目录结构

```
fans/
├── .bmad-core/                # BMAD 代理系统配置
├── .github/workflows/         # CI 工作流
├── apps/                      # 可独立部署的应用
│   ├── api/                   # NestJS 后端服务
│   └── web/                   # Next.js 前端应用
├── docs/                      # 项目文档
├── packages/                  # 共用配置与类型包
│   ├── eslint-config/
│   ├── shared-types/
│   └── typescript-config/
├── tooling/                   # 运维与开发辅助脚本
│   ├── docker/
│   ├── scripts/
│   └── sql/
├── docker-compose.yml         # 本地多服务编排
├── package.json               # 根 workspace 配置
├── pnpm-workspace.yaml        # Workspace 声明
├── turbo.json                 # Turborepo 配置
└── tsconfig.json              # 根 TS 配置
```

## apps/ 目录

### apps/web — Next.js 14 Web 应用

```
apps/web/
├── src/
│   ├── app/                      # App Router 路由
│   │   ├── api/                  # Route Handlers（转发/会话）
│   │   │   ├── proxy/[...path]/route.ts
│   │   │   └── session/{login,logout,refresh}/route.ts
│   │   ├── dashboard/page.tsx    # 仪表盘占位页
│   │   ├── health/route.ts       # 健康检查端点
│   │   ├── login/page.tsx        # 登录页
│   │   ├── layout.tsx            # 应用根布局
│   │   ├── globals.css           # 全局样式
│   │   └── page.tsx              # 首页占位
│   └── lib/
│       ├── auth/cookies.ts       # Cookie 工具
│       └── jwt.ts                # JWT 编解码工具
├── middleware.ts                 # Edge 中间件
├── next.config.js                # Next.js 配置
├── tailwind.config.js            # Tailwind 配置
├── postcss.config.js
└── Dockerfile / tsconfig.json 等
```

> 备注：当前前端仍处于基础搭建阶段，未来的组件库、hooks 与状态管理目录会在落地后再扩展。

### apps/api — NestJS 服务端 API

```
apps/api/
├── src/
│   ├── app.module.ts              # 根模块
│   ├── main.ts                    # 应用入口
│   ├── common/                    # 通用基础设施
│   │   ├── dto/
│   │   ├── filters/
│   │   ├── interceptors/
│   │   ├── monitoring/
│   │   └── redis/
│   ├── config/                    # 配置加载与验证
│   │   ├── app.config.ts
│   │   ├── database.config.ts
│   │   └── jwt.config.ts
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   └── modules/                   # 领域模块
│       ├── auth/                  # 认证模块 (controller/service/dto/...)
│       │   └── dto/auth/*.dto.ts
│       ├── orders/
│       ├── payments/
│       ├── projects/
│       └── users/
├── tests/                         # e2e 测试（Jest + Supertest）
├── Dockerfile                     # 运行时代码镜像
├── nest-cli.json                  # Nest CLI 配置
└── tsconfig.json / scripts/ …
```

## packages/ 目录

当前共用包聚焦在配置与类型复用：

- `packages/eslint-config` — ESLint 规则集（前后端共享）
- `packages/shared-types` — 可复用的 API/领域类型
- `packages/typescript-config` — tsconfig 基线配置

## tooling/ 目录

- `tooling/docker/` — Compose 文件与镜像构建脚本
- `tooling/scripts/` — Node/TS 脚本（例如数据库维护）
- `tooling/sql/` — SQL 示例或迁移辅助脚本

## 关键配置文件

### pnpm-workspace.yaml

```yaml
packages:
  - 'apps/*'
  - 'packages/*'
  - 'tooling/*'
```

### turbo.json

```json
{
  "$schema": "https://turborepo.org/schema.json",
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", "build/**"],
      "cache": true
    },
    "lint": {
      "outputs": [],
      "cache": true
    },
    "test": {
      "dependsOn": ["^test"],
      "outputs": ["coverage/**", "test-results/**"],
      "cache": true
    }
  }
}
```

以上结构为当前事实来源。若未来新增 apps、共享包或更细的模块，需同步更新本文件确保团队对目录结构的共识。
