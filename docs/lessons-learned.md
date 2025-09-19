# 经验教训文档

## Docker + Next.js + Tailwind CSS 问题

### 问题现象

- Docker容器启动失败：`Error: Cannot find module '/app/apps/web/node_modules/next/dist/bin/next'`
- CSS样式完全不生效：SVG图标巨大，无任何样式应用

### 根本原因

1. **容器内依赖丢失**：Docker卷挂载覆盖了构建时安装的node_modules
2. **PostCSS版本冲突**：Next.js内置PostCSS与项目依赖版本不匹配，导致Tailwind编译失败

### 解决方案

1. **修改Dockerfile启动命令**：容器启动时重新安装依赖
2. **统一PostCSS版本**：确保所有依赖使用兼容的PostCSS版本
3. **创建PostCSS配置**：添加`postcss.config.js`文件
4. **清理Tailwind配置**：移除未安装的插件依赖

### 关键经验

- **版本兼容性至关重要**：不同依赖的PostCSS版本必须兼容
- **PostCSS配置必需**：Next.js需要显式的PostCSS配置来处理Tailwind
- **手动测试验证**：可通过手动运行`tailwindcss`命令验证编译是否正常
- **Docker开发环境**：考虑依赖安装策略，避免卷挂载覆盖问题

### 诊断技巧

1. 检查浏览器生成的CSS内容是否包含Tailwind实用类
2. 验证PostCSS版本一致性
3. 手动运行Tailwind编译测试
4. 检查容器内文件结构和依赖安装

### 预防措施

- 定期更新依赖并测试兼容性
- 在Docker配置中明确处理依赖安装策略
- 添加CSS编译验证步骤到CI/CD流程
