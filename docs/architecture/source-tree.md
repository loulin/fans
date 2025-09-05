# 项目源码树结构

基于 pnpm + Turborepo 的 Monorepo 架构，为粉丝创作者服务平台提供清晰的代码组织结构。

## 顶级目录结构

```
fans-platform/                    # 根目录
├── .bmad-core/                   # BMAD 代理系统配置
├── .github/                      # GitHub Actions CI/CD
│   └── workflows/
├── apps/                         # 应用程序 (独立部署单位)
│   ├── web/                     # Next.js 前端应用
│   ├── api/                     # NestJS 后端 API
│   └── docs/                    # 文档站点 (后期)
├── packages/                     # 内部共享包
│   ├── typescript-config/       # 共享 TS 配置
│   ├── eslint-config/           # 共享 ESLint 配置
│   ├── ui/                      # UI 组件库
│   ├── shared-types/            # 类型定义
│   ├── database/                # 数据库 schema 和工具
│   └── utils/                   # 共享工具函数
├── tooling/                      # 开发工具
│   ├── scripts/                 # 构建、部署脚本
│   └── docker/                  # Docker 相关文件
├── docs/                         # 项目文档
├── docker-compose.yml            # 开发环境
├── package.json                  # 根 workspace 配置
├── pnpm-workspace.yaml           # pnpm workspace 配置
├── turbo.json                    # Turborepo 配置
└── pnpm-lock.yaml                # pnpm 锁文件
```

## 前端应用结构 (apps/web/)

```
apps/web/
├── src/
│   ├── app/                     # Next.js App Router
│   │   ├── (auth)/             # 认证路由组
│   │   │   ├── login/          # 登录页
│   │   │   └── register/       # 注册页
│   │   ├── creator/            # 创作者页面
│   │   │   ├── dashboard/      # 创作者控制台
│   │   │   ├── projects/       # 项目管理
│   │   │   └── profile/        # 创作者资料
│   │   ├── fan/                # 粉丝页面
│   │   │   ├── discover/       # 发现页面
│   │   │   ├── orders/         # 订单管理
│   │   │   └── profile/        # 粉丝资料
│   │   ├── project/            # 项目详情页
│   │   │   └── [id]/          # 动态路由
│   │   ├── api/                # API Routes (如需要)
│   │   ├── globals.css         # 全局样式
│   │   ├── layout.tsx          # 根布局
│   │   ├── loading.tsx         # 全局加载组件
│   │   ├── not-found.tsx       # 404 页面
│   │   └── page.tsx            # 首页
│   ├── components/             # React 组件
│   │   ├── ui/                 # 基础 UI 组件
│   │   │   ├── button.tsx      # 按钮组件
│   │   │   ├── input.tsx       # 输入组件
│   │   │   ├── card.tsx        # 卡片组件
│   │   │   └── index.ts        # 组件导出
│   │   ├── layout/             # 布局组件
│   │   │   ├── header.tsx      # 页面头部
│   │   │   ├── footer.tsx      # 页面底部
│   │   │   └── navigation.tsx  # 导航组件
│   │   ├── features/           # 功能组件
│   │   │   ├── auth/           # 认证相关
│   │   │   ├── project/        # 项目相关
│   │   │   └── user/           # 用户相关
│   │   └── shared/             # 共享业务组件
│   ├── hooks/                  # 自定义 React Hooks
│   │   ├── use-auth.ts         # 认证 Hook
│   │   ├── use-api.ts          # API 调用 Hook
│   │   └── use-local-storage.ts # 本地存储 Hook
│   ├── lib/                    # 工具库和配置
│   │   ├── api.ts              # API 客户端配置
│   │   ├── auth.ts             # 认证配置
│   │   ├── utils.ts            # 工具函数
│   │   └── validations.ts      # 表单验证
│   ├── stores/                 # 状态管理 (如使用 Zustand)
│   │   ├── auth.ts             # 认证状态
│   │   ├── user.ts             # 用户状态
│   │   └── ui.ts               # UI 状态
│   └── types/                  # 类型定义 (本地)
│       ├── api.ts              # API 类型
│       └── components.ts       # 组件类型
├── public/                     # 静态资源
│   ├── icons/                  # 图标文件
│   ├── images/                 # 图片资源
│   └── favicon.ico             # 网站图标
├── .env.example                # 环境变量示例
├── .env.local                  # 本地环境变量
├── next.config.js              # Next.js 配置
├── tailwind.config.js          # Tailwind CSS 配置
├── package.json                # 依赖和脚本
└── tsconfig.json               # TypeScript 配置
```

## 后端应用结构 (apps/api/)

```
apps/api/
├── src/
│   ├── modules/                # 业务模块
│   │   ├── auth/               # 认证模块
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── dto/            # 数据传输对象
│   │   │   │   ├── login.dto.ts
│   │   │   │   └── register.dto.ts
│   │   │   ├── guards/         # 守卫
│   │   │   │   ├── jwt.guard.ts
│   │   │   │   └── roles.guard.ts
│   │   │   └── strategies/     # 认证策略
│   │   │       └── jwt.strategy.ts
│   │   ├── users/              # 用户模块
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   ├── users.module.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │       └── user.entity.ts
│   │   ├── projects/           # 项目模块
│   │   │   ├── projects.controller.ts
│   │   │   ├── projects.service.ts
│   │   │   ├── projects.module.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │       └── project.entity.ts
│   │   ├── orders/             # 订单模块
│   │   │   └── ...
│   │   └── payments/           # 支付模块
│   │       └── ...
│   ├── common/                 # 通用代码
│   │   ├── decorators/         # 装饰器
│   │   │   ├── roles.decorator.ts
│   │   │   └── public.decorator.ts
│   │   ├── filters/            # 异常过滤器
│   │   │   └── http-exception.filter.ts
│   │   ├── guards/             # 全局守卫
│   │   ├── interceptors/       # 拦截器
│   │   │   ├── logging.interceptor.ts
│   │   │   └── transform.interceptor.ts
│   │   ├── pipes/              # 管道
│   │   │   └── validation.pipe.ts
│   │   └── utils/              # 工具函数
│   ├── config/                 # 配置管理
│   │   ├── database.config.ts  # 数据库配置
│   │   ├── jwt.config.ts       # JWT 配置
│   │   └── app.config.ts       # 应用配置
│   ├── database/               # 数据库相关
│   │   ├── migrations/         # 数据库迁移
│   │   ├── seeders/            # 种子数据
│   │   └── database.module.ts  # 数据库模块
│   ├── app.controller.ts       # 应用控制器
│   ├── app.service.ts          # 应用服务
│   ├── app.module.ts           # 根模块
│   └── main.ts                 # 应用入口
├── test/                       # 测试文件
│   ├── unit/                   # 单元测试
│   ├── integration/            # 集成测试
│   └── e2e/                    # 端到端测试
├── docker/                     # Docker 相关
│   ├── Dockerfile              # 生产环境 Dockerfile
│   └── Dockerfile.dev          # 开发环境 Dockerfile
├── .env.example                # 环境变量示例
├── .env.development            # 开发环境变量
├── nest-cli.json               # Nest CLI 配置
├── package.json                # 依赖和脚本
├── tsconfig.json               # TypeScript 配置
└── tsconfig.build.json         # 构建 TypeScript 配置
```

## 共享包结构 (packages/)

### packages/ui/ - UI 组件库

```
packages/ui/
├── src/
│   ├── components/             # 组件源码
│   │   ├── button/
│   │   │   ├── button.tsx
│   │   │   ├── button.stories.tsx
│   │   │   └── index.ts
│   │   ├── input/
│   │   └── card/
│   ├── styles/                 # 样式文件
│   │   ├── globals.css
│   │   └── components.css
│   └── index.ts                # 主导出文件
├── package.json
├── tsconfig.json
└── tailwind.config.js
```

### packages/shared-types/ - 类型定义

```
packages/shared-types/
├── src/
│   ├── api/                    # API 类型
│   │   ├── user.types.ts
│   │   ├── project.types.ts
│   │   └── order.types.ts
│   ├── entities/               # 实体类型
│   ├── enums/                  # 枚举类型
│   └── index.ts                # 导出文件
├── package.json
└── tsconfig.json
```

### packages/database/ - 数据库工具

```
packages/database/
├── src/
│   ├── entities/               # 数据库实体
│   ├── migrations/             # 迁移文件
│   ├── seeders/                # 种子数据
│   └── index.ts
├── package.json
└── tsconfig.json
```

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
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {},
    "test": {
      "dependsOn": ["^build"]
    }
  }
}
```

## 文件命名约定

### 组件文件

- **React 组件**: PascalCase (UserProfile.tsx)
- **Hook**: camelCase with use prefix (useAuth.ts)
- **工具函数**: camelCase (formatDate.ts)

### API 文件

- **控制器**: kebab-case.controller.ts (user-profile.controller.ts)
- **服务**: kebab-case.service.ts (user-profile.service.ts)
- **实体**: kebab-case.entity.ts (user-profile.entity.ts)

### 目录命名

- **功能目录**: kebab-case (user-profile/)
- **组件目录**: kebab-case (ui-components/)
- **页面目录**: kebab-case (creator-dashboard/)

## 导入路径约定

### 绝对路径 (推荐)

```typescript
// 前端
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { ApiClient } from '@/lib/api';

// 后端
import { User } from '@/modules/users/entities/user.entity';
import { DatabaseConfig } from '@/config/database.config';
```

### 包导入

```typescript
// 共享包
import { UserType } from '@fans/shared-types';
import { Button } from '@fans/ui';
import { formatDate } from '@fans/utils';
```

这个源码树结构遵循现代 Monorepo 最佳实践，既保持了清晰的职责分离，又便于代码复用和维护。
