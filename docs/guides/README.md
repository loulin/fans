# 开发者指南

实用的开发指南和具体实现示例，基于项目实际代码模式编写。

## 指南目录

### ✅ 已发布

- **[后端开发](./backend-development.md)** - NestJS 模块化示例与测试策略
- **[编码规范](../standards/coding-standards.md)** - TypeScript/React/NestJS 约束总览
- **[API 错误码](../api/error-codes.md)** - 统一错误响应格式
- **[部署架构](../architecture/deploy.md)** - MVP 与扩展阶段部署方案
- **[前端设计规范](../front-end-spec.md)** - 设计语言与核心流程（UI/UX）

### 🛠️ 规划中

- 前端开发指南（待补充组件约定与数据访问模式）
- 数据库操作指南（待提炼 MikroORM 最佳实践）
- 测试规范（待沉淀单元/集成测试基线）
- 开发环境与工具链配置文档（待汇总）

## 使用说明

1. **入门顺序**: 先阅读编码规范 `../standards/coding-standards.md`
2. **后端开发**: 遵循 `./backend-development.md` 中的模块与测试模式
3. **API 设计**: 对照 `../api/error-codes.md` 保持错误码一致
4. **部署与运维**: 发布前确认 `../architecture/deploy.md` 的清单

## 更新维护

- 指南基于实际项目代码编写
- 随着项目迭代持续更新
- 确保示例代码与实际实现保持一致
