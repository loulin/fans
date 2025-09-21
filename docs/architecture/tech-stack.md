# 技术栈选择

基于 MVP 优先和务实简单的原则，为粉丝创作者服务平台选择成熟稳定的技术栈。

## 当前技术栈

### 核心技术

- **前端**: Next.js 14 + React 18 + TypeScript + Tailwind CSS
- **后端**: NestJS + Node.js + TypeScript
- **数据**: PostgreSQL + Redis + MikroORM
- **工具**: pnpm + Turborepo + Docker + Docker Compose

### 技术决策表

| 技术类别 | 选择               | 决策依据                | 状态      |
| -------- | ------------------ | ----------------------- | --------- |
| 前端框架 | Next.js 14         | SSR+SEO需求，App Router | ✅ 使用中 |
| 后端框架 | NestJS             | 企业级+装饰器+模块化    | ✅ 使用中 |
| 数据库   | PostgreSQL + Redis | 关系型+JSONB+缓存       | ✅ 使用中 |
| ORM      | MikroORM           | TypeScript原生，性能好  | ✅ 使用中 |
| 包管理器 | pnpm               | 磁盘效率，Monorepo支持  | ✅ 使用中 |
| 构建工具 | Turborepo          | 智能缓存，并行构建      | ✅ 使用中 |

## 架构决策

### 1. 全栈 TypeScript

- **决策依据**: 开发效率，类型安全，前后端统一
- **实现**: 严格模式 TypeScript 5.0+，共享类型定义

### 2. 单体 + 模块化架构

- **决策依据**: 避免分布式复杂度，团队规模适中
- **实现**: NestJS 模块化设计，清晰的模块边界

### 3. 实用主义优先

- **决策依据**: MVP 快速迭代，成熟技术栈
- **实现**: 选择稳定的主流技术，避免过度设计

## 不采用技术

| 技术           | 原因         | 替代方案       | 后期引入时机      |
| -------------- | ------------ | -------------- | ----------------- |
| **Kubernetes** | 运维复杂度高 | Docker Compose | v2.0 大规模部署   |
| **GraphQL**    | 学习成本高   | RESTful API    | v1.1 复杂查询需求 |
| **微服务**     | 过度设计     | 模块化单体     | v2.0 团队扩大     |
| **消息队列**   | 异步需求不强 | 直接API调用    | v1.1 异步任务需求 |

## 核心技术模式

基于实际项目代码的技术模式：

### 认证授权

- **JWT + Redis**: 无状态认证 + 会话存储
- **多身份验证**: password、phone、email、wechat
- **RBAC**: 基于角色的权限控制
- **角色变更刷新**: 角色增删/审批后撤销 refresh token、发布 `roles.updated` 事件、驱动前端会话刷新

### 数据存储

- **PostgreSQL + JSONB**: 关系型 + 灵活数据结构
- **Redis**: 限流、缓存、会话管理
- **MikroORM**: TypeScript 原生，类型安全

### API 设计

- **RESTful**: 标准化，第三方集成友好
- **统一错误码**: IDENTITY_CONFLICT, RATE_LIMITED 等
- **无包装响应**: 成功时直接返回数据

### 性能策略

- **Redis 缓存**: 热点数据、用户会话
- **API 限流**: IP + 用户双重限制
- **JSONB 查询**: 灵活的半结构化数据

## 详细实现指南

更多技术选择的具体实现和详细说明参考：

- **目录结构与模块边界**: `docs/architecture/source-tree.md`
- **数据建模细节**: `docs/architecture/database-design.md`
- **编码规范**: `docs/standards/coding-standards.md`
- **API 错误响应约定**: `docs/api/error-codes.md`
- **部署架构**: `docs/architecture/deploy.md`
- **后端实现指南**: `docs/guides/backend-development.md`
