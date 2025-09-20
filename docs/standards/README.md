# 标准规范

项目的统一标准和规范定义，确保代码质量和团队协作一致性。此目录聚焦已经落地的标准，以及下一步需要补齐的规范。

## 标准目录

### ✅ 已发布

- **[编码约束](./coding-standards.md)** — TypeScript、React、NestJS 的强制性与推荐性规则（命名、类型、安全、Git 提交等）。
- **[API 错误响应](../api/error-codes.md)** — 统一错误码、响应结构与客户端约定。
- **[部署架构清单](../architecture/deploy.md#部署清单)** — 上线前/上线后检查项，作为运维流程基线。

### 🛠️ 规划中

- `git-workflow.md` — 补充分支策略、代码审查要求（参考 README 中的流程约定）。
- `code-review.md` — 明确审查清单与通过标准。
- `documentation-templates.md` — 汇总 PRD/故事/架构文档模板与维护流程。
- `comment-standards.md` — 代码注释、Docstring 的格式要求。

> 待补充文档在落地之前保持占位提示，避免导航出现 404。

## 标准遵循

1. **强制性标准**：编码约束、错误码格式、Conventional Commits。
2. **推荐性标准**：命名风格、注释规范、部署清单中非阻断项。
3. **工具检查**：通过 ESLint、Prettier、lint-staged、CI Pipeline 自动执行。

## 标准更新

- 标准基于项目实际需求制定，变更需在 PR 中明确标注。
- 每次迭代回顾时检查规范执行情况，必要时补充示例。
- 当新增标准文档时，请同步更新本目录和相关索引（如 `docs/architecture/index.md`、团队 README）。
