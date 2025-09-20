# 粉丝创作者服务平台

一个专为小众偶像、KOL及其他粉丝创作者设计的创意预售与活动服务平台。

## 🏗️ 项目架构

本项目采用 **Monorepo** 架构，使用 **pnpm workspace** 和 **Turborepo** 进行管理。

### 技术栈

- **前端**: Next.js 14 + TypeScript + Tailwind CSS
- **后端**: NestJS + TypeScript + PostgreSQL + Redis
- **移动端**: Flutter
- **认证**: Casdoor
- **容器化**: Docker + Docker Compose
- **包管理**: pnpm workspace
- **构建工具**: Turborepo

### 项目结构

```
fan-creator-platform/
├── apps/                    # 应用程序
│   ├── web/                # Next.js Web 应用
│   ├── mobile/             # Flutter 移动应用
│   └── admin/              # 管理后台
├── packages/               # 共享包
│   ├── types/              # TypeScript 类型定义
│   ├── ui/                 # UI 组件库
│   ├── api-client/         # API 客户端 SDK
│   └── utils/              # 工具函数
├── services/               # 后端服务
│   └── backend/            # NestJS 后端服务
├── tools/                  # 开发工具和配置
│   ├── eslint-config/      # ESLint 配置
│   └── tsconfig/           # TypeScript 配置
├── docker/                 # Docker 配置文件
├── scripts/                # 脚本文件
└── docs/                   # 文档
```

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Docker >= 20.0.0
- Docker Compose >= 2.0.0

### 安装和设置

1. **克隆项目**

   ```bash
   git clone <repository-url>
   cd fan-creator-platform
   ```

2. **运行设置脚本**

   ```bash
   ./scripts/setup.sh
   ```

3. **配置环境变量**

   ```bash
   cp .env.example .env
   # 编辑 .env 文件，填入正确的配置信息
   ```

4. **启动开发环境**
   ```bash
   pnpm run docker:dev
   ```

### 开发命令

```bash
# 安装依赖
pnpm install

# 启动开发环境
pnpm run dev

# 构建项目
pnpm run build

# 运行测试
pnpm run test

# 代码检查
pnpm run lint

# 类型检查
pnpm run type-check

# Docker 开发环境
pnpm run docker:dev

# Docker 测试环境
pnpm run docker:test

# Docker 生产环境
pnpm run docker:prod
```

## 🐳 Docker 环境

### 开发环境

```bash
# 启动开发环境
docker-compose -f docker-compose.dev.yml up -d

# 查看日志
docker-compose -f docker-compose.dev.yml logs -f

# 停止环境
docker-compose -f docker-compose.dev.yml down
```

### 测试环境

```bash
# 运行测试
docker-compose -f docker-compose.test.yml up --abort-on-container-exit
```

### 生产环境

```bash
# 启动生产环境
docker-compose -f docker-compose.prod.yml up -d
```

## 📝 开发指南

### 添加新的包

1. 在对应目录下创建新包
2. 更新根目录的 `tsconfig.json` 中的 `paths` 和 `references`
3. 运行 `pnpm install` 重新安装依赖

### 代码规范

- **TypeScript 严格模式** - 禁用 any，类型安全
- **单一职责原则** - 一个文件只包含一个类/组件
- **ESLint + Prettier** - 自动格式化和代码检查
- **统一错误处理** - 结构化错误码和响应格式
- 详细规范: [编码规范文档](./docs/architecture/coding-standards.md)

### 测试策略

- **单元测试**: 70% - 业务逻辑和工具函数
- **集成测试**: 20% - API 接口和数据库集成
- **端到端测试**: 10% - 关键业务流程

## 🔧 配置说明

### 环境变量

参考 `.env.example` 文件配置以下环境变量：

- 数据库配置
- Redis 配置
- Casdoor 认证配置
- 阿里云 OSS 配置
- 支付配置
- 通知配置

### Nginx 配置

- 开发环境: `docker/nginx/dev.conf`
- 生产环境: `docker/nginx/prod.conf`

## 📚 文档

### 架构文档

- **[技术栈选择](./docs/architecture/tech-stack.md)** - 技术决策和架构约束
- **[编码规范](./docs/architecture/coding-standards.md)** - 代码标准和规范
- **[数据库设计](./docs/architecture/database-design.md)** - 数据模型和存储策略

### 开发指南

- **[后端开发](./docs/guides/backend-development.md)** - NestJS 开发实用指南
- **[前端开发](./docs/guides/frontend-development.md)** - React + Next.js 开发指南
- **[部署指南](./docs/guides/deployment-guide.md)** - 本地开发和生产部署

### 标准规范

- **[错误码规范](./docs/standards/error-codes.md)** - 统一错误码定义
- **[API 设计规范](./docs/standards/api-conventions.md)** - RESTful API 标准
- **[Git 工作流](./docs/standards/git-workflow.md)** - 分支管理和提交规范

### 其他文档

- [贡献指南](./docs/contributing.md)
- [FAQ 常见问题](./docs/faq.md)

## 🤝 贡献

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🆘 支持

如果您遇到问题或有疑问，请：

1. 查看 [FAQ](./docs/faq.md)
2. 搜索现有的 [Issues](../../issues)
3. 创建新的 [Issue](../../issues/new)

## 🎯 路线图

- [x] Monorepo 基础架构搭建
- [ ] 共享包开发
- [ ] Next.js Web 应用基础搭建
- [ ] NestJS 后端服务开发
- [ ] 用户管理模块开发
- [ ] 项目管理核心功能
- [ ] 订单管理系统
- [ ] 供应商网络集成
- [ ] 数据分析和智能推荐
- [ ] 财务结算系统
- [ ] 管理后台开发
- [ ] 实时功能和通知系统
- [ ] Flutter 移动端应用
- [ ] 系统集成和优化
- [ ] 部署和运维
- [ ] 测试和上线准备
