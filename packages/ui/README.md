# @fan-creator/ui

粉丝创作者平台的共享 UI 组件库，基于 Headless UI 和 Radix UI 构建，使用 Tailwind CSS 进行样式设计。

## 特性

- 🎨 基于 Tailwind CSS 的现代设计系统
- ♿ 完全可访问的组件（基于 Radix UI）
- 🌙 支持深色模式
- 📱 响应式设计
- 🔧 TypeScript 支持
- 📚 Storybook 文档
- 🧪 完整的测试覆盖

## 安装

```bash
pnpm add @fan-creator/ui
```

## 使用

### 基础组件

```tsx
import { Button, Card, Input, Label } from '@fan-creator/ui'

function MyComponent() {
  return (
    <Card>
      <div className="space-y-4 p-6">
        <div>
          <Label htmlFor="name">姓名</Label>
          <Input id="name" placeholder="请输入姓名" />
        </div>
        <Button>提交</Button>
      </div>
    </Card>
  )
}
```

### 业务组件

```tsx
import { ProjectCard, CreatorApplicationForm } from '@fan-creator/ui'

function ProjectList() {
  const projects = [
    {
      id: '1',
      title: '限定款卫衣',
      description: '优质设计，限量发售',
      creatorName: '设计师小王',
      projectType: 'presale',
      status: 'active',
      targetQuantity: 100,
      currentQuantity: 65,
      deadline: new Date('2024-12-31'),
      unitPrice: 199,
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          {...project}
          onSupport={(id) => console.log('支持项目:', id)}
          onView={(id) => console.log('查看项目:', id)}
        />
      ))}
    </div>
  )
}
```

### 样式导入

确保在你的应用入口文件中导入样式：

```tsx
// app/layout.tsx 或 pages/_app.tsx
import '@fan-creator/ui/styles/globals.css'
```

## 主题定制

组件库使用 CSS 变量进行主题定制。你可以在你的 CSS 文件中覆盖这些变量：

```css
:root {
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  --secondary: 210 40% 96%;
  --secondary-foreground: 222.2 84% 4.9%;
  /* ... 更多变量 */
}

.dark {
  --primary: 217.2 91.2% 59.8%;
  --primary-foreground: 222.2 84% 4.9%;
  /* ... 深色模式变量 */
}
```

## 组件列表

### 基础 UI 组件

- **Button** - 按钮组件，支持多种变体和大小
- **Input** - 输入框组件
- **Textarea** - 多行文本输入组件
- **Label** - 标签组件
- **Card** - 卡片容器组件
- **Dialog** - 对话框组件
- **Select** - 选择器组件
- **Badge** - 徽章组件
- **Progress** - 进度条组件

### 业务组件

- **ProjectCard** - 项目卡片，展示预售项目和活动信息
- **CreatorApplicationForm** - 创作者申请表单
- **AnalyticsDashboard** - 数据分析仪表板

## 开发

### 本地开发

```bash
# 安装依赖
pnpm install

# 启动开发模式
pnpm dev

# 启动 Storybook
pnpm storybook

# 运行测试
pnpm test

# 运行测试（监听模式）
pnpm test:watch

# 构建
pnpm build
```

### 添加新组件

1. 在 `src/components/ui/` 或 `src/components/` 中创建组件文件
2. 添加对应的测试文件 `*.test.tsx`
3. 添加 Storybook 故事文件 `*.stories.tsx`
4. 在 `src/index.ts` 中导出组件

### 测试

组件库使用 Jest 和 React Testing Library 进行测试：

```bash
# 运行所有测试
pnpm test

# 运行特定测试文件
pnpm test button.test.tsx

# 生成测试覆盖率报告
pnpm test --coverage
```

### Storybook

使用 Storybook 查看和测试组件：

```bash
# 启动 Storybook 开发服务器
pnpm storybook

# 构建 Storybook 静态文件
pnpm build-storybook
```

## 设计原则

1. **可访问性优先** - 所有组件都遵循 WCAG 2.1 AA 标准
2. **移动优先** - 响应式设计，优先考虑移动端体验
3. **一致性** - 统一的设计语言和交互模式
4. **可定制性** - 支持主题定制和样式覆盖
5. **性能优化** - 最小化包体积，支持树摇优化

## 贡献

欢迎提交 Issue 和 Pull Request！请确保：

1. 遵循现有的代码风格
2. 添加适当的测试
3. 更新相关文档
4. 确保所有测试通过

## 许可证

MIT License