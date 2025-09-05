# 技术栈选择

基于 MVP 优先和务实简单的原则，为粉丝创作者服务平台选择成熟稳定的技术栈。

## 核心技术栈

### 前端技术栈

| 技术                             | 版本 | 选择原因                                 | MVP状态 |
| -------------------------------- | ---- | ---------------------------------------- | ------- |
| **Next.js**                      | 14+  | SSR支持，SEO友好，开发体验好，App Router | ✅ 核心 |
| **React**                        | 18+  | 成熟生态，大量人才，组件化开发           | ✅ 核心 |
| **TypeScript**                   | 5.0+ | 类型安全，降低运行时错误，团队协作       | ✅ 核心 |
| **Tailwind CSS**                 | 3.3+ | 快速开发，完全可定制，原子化CSS          | ✅ 核心 |
| **React Query (TanStack Query)** | 5.0+ | 服务端状态管理，缓存，乐观更新           | ✅ 核心 |

### 后端技术栈

| 技术           | 版本 | 选择原因                            | MVP状态 |
| -------------- | ---- | ----------------------------------- | ------- |
| **NestJS**     | 11+  | 企业级Node.js框架，架构清晰，装饰器 | ✅ 核心 |
| **Node.js**    | 18+  | JavaScript生态，开发效率高          | ✅ 核心 |
| **TypeScript** | 5.0+ | 前后端统一语言栈，类型安全          | ✅ 核心 |
| **PostgreSQL** | 16+  | 成熟关系数据库，JSON支持好，ACID    | ✅ 核心 |
| **Redis**      | 7.0+ | 会话存储，热点数据缓存              | ✅ 核心 |
| **MikroORM**   | 5.x+ | TypeScript原生ORM，性能优秀         | ✅ 核心 |

### 开发工具

| 技术               | 版本  | 选择原因                           | MVP状态 |
| ------------------ | ----- | ---------------------------------- | ------- |
| **pnpm**           | 8.15+ | 磁盘效率高，速度快，Monorepo支持好 | ✅ 核心 |
| **Turborepo**      | 1.10+ | 智能构建缓存，并行处理，任务编排   | ✅ 核心 |
| **Docker**         | 24+   | 统一开发部署环境，容器化           | ✅ 核心 |
| **Docker Compose** | 2.20+ | 本地多服务编排，一键启动           | ✅ 核心 |

## 架构模式

### API 设计

- **RESTful API** - 标准化，第三方集成友好，文档清晰
- **OpenAPI/Swagger** - API 文档自动生成，前后端协作

### 状态管理

- **React Query** - 服务端状态管理，替代 Redux
- **React useState/useReducer** - 本地UI状态
- **Zustand** (可选) - 复杂全局状态，轻量级

### 认证授权

- **JWT Token** - 无状态认证，跨域友好
- **RBAC (Role-Based Access Control)** - 基于角色的权限控制

## MVP阶段不使用的技术

| 技术              | 原因           | 替代方案            | 后期引入时机      |
| ----------------- | -------------- | ------------------- | ----------------- |
| **Kubernetes**    | 运维复杂度过高 | Docker Compose      | V2.0 大规模部署   |
| **GraphQL**       | 学习成本高     | RESTful API         | V1.1 复杂查询需求 |
| **微服务**        | 过度设计       | Monolithic + 模块化 | V2.0 团队扩大     |
| **Message Queue** | 异步需求不强   | 直接API调用         | V1.1 异步任务需求 |

## 详细技术说明

### 前端框架选择

#### Next.js 14+ 优势

```typescript
// App Router - 文件系统路由
app/
├── layout.tsx          # 根布局
├── page.tsx           # 首页
├── loading.tsx        # 加载状态
├── error.tsx          # 错误处理
└── creator/
    ├── layout.tsx     # 创作者布局
    └── dashboard/
        └── page.tsx   # 创作者控制台
```

**关键特性:**

- **服务端渲染 (SSR)** - SEO友好，首屏加载快
- **静态生成 (SSG)** - 构建时预渲染，CDN缓存
- **API Routes** - 全栈开发能力
- **自动代码分割** - 按需加载，性能优化
- **内置优化** - 图片优化、字体优化、包体积优化

#### Tailwind CSS 优势

```css
/* 传统CSS */
.button {
  background-color: #3b82f6;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  color: white;
}

/* Tailwind CSS */
<button className="bg-blue-500 px-4 py-2 rounded-md text-white">
  Button
</button>
```

**关键特性:**

- **原子化CSS** - 组合式设计，避免CSS冲突
- **响应式设计** - 内置断点，移动优先
- **设计系统** - 统一的设计令牌
- **体积优化** - PurgeCSS自动移除未使用样式

### 后端框架选择

#### NestJS 优势

```typescript
// 模块化架构
@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

// 装饰器驱动
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  @Get()
  @UseRoles('admin', 'creator')
  findAll() {
    return this.usersService.findAll();
  }
}
```

**关键特性:**

- **依赖注入** - 松耦合，易测试
- **装饰器系统** - 声明式编程，代码清晰
- **模块化架构** - 代码组织清晰，可复用
- **内置功能** - 认证、验证、缓存、定时任务

#### PostgreSQL + MikroORM 优势

```typescript
// 实体定义
@Entity()
export class User {
  @PrimaryKey()
  id: number;

  @Property()
  email: string;

  @Enum()
  role: UserRole;

  @Property({ type: 'jsonb' })
  profile: UserProfile;
}

// 类型安全查询
const users = await orm.em.find(User, {
  role: UserRole.CREATOR,
  profile: { tier: 'elite' },
});
```

**关键特性:**

- **JSONB支持** - 灵活的半结构化数据存储
- **类型安全** - TypeScript原生支持
- **自动迁移** - 数据库结构版本控制
- **查询构建器** - SQL生成，性能可控

#### Redis 优势

```typescript
// 会话存储
@Injectable()
export class SessionService {
  constructor(private redisClient: Redis) {}

  async setSession(sessionId: string, userData: any, ttl: number = 86400) {
    await this.redisClient.setex(`session:${sessionId}`, ttl, JSON.stringify(userData));
  }

  async getSession(sessionId: string) {
    const data = await this.redisClient.get(`session:${sessionId}`);
    return data ? JSON.parse(data) : null;
  }
}
```

**关键特性:**

- **高性能缓存** - 内存存储，毫秒级响应
- **持久化支持** - RDB + AOF 双重保障
- **数据结构丰富** - String, Hash, List, Set, ZSet
- **TTL管理** - 自动过期清理，节省内存

**MVP使用场景:**

- **用户会话** - JWT refresh token存储
- **热点数据** - 频繁访问的用户资料缓存
- **接口限流** - 防刷接口的计数器
- **临时数据** - 验证码、重置密码token

### 开发工具选择

#### pnpm + Turborepo 优势

```json
{
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test"
  }
}
```

**pnpm 优势:**

- **磁盘效率** - 符号链接去重，节省70%空间
- **安装速度** - 比npm快2-3倍
- **严格依赖** - 避免幽灵依赖问题

**Turborepo 优势:**

- **智能缓存** - 只构建变更的包
- **并行执行** - 最大化CPU利用率
- **远程缓存** - 团队共享构建结果

## 外部服务集成

### 支付服务

```typescript
// 支付宝/微信支付集成
@Injectable()
export class PaymentService {
  // 支付宝官方SDK
  async createAlipayOrder(order: CreateOrderDto) {
    return this.alipayClient.create({
      subject: order.title,
      total_amount: order.amount,
      out_trade_no: order.orderNo,
    });
  }
}
```

### 文件存储

```typescript
// 本地存储 -> 云存储平滑升级
@Injectable()
export class FileService {
  async uploadFile(file: Express.Multer.File) {
    // MVP: 本地存储
    const filename = `${Date.now()}-${file.originalname}`;
    const path = `./uploads/${filename}`;
    await fs.writeFile(path, file.buffer);

    // 后期: 云存储
    // return this.ossClient.upload(file.buffer, filename);
  }
}
```

## 性能与监控

### 缓存策略

```typescript
// 应用层缓存
@Injectable()
export class ProjectService {
  private cache = new Map();

  async findPopularProjects() {
    const cacheKey = 'popular-projects';
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const projects = await this.projectRepository.findPopular();
    this.cache.set(cacheKey, projects);

    // 5分钟后过期
    setTimeout(() => this.cache.delete(cacheKey), 5 * 60 * 1000);

    return projects;
  }
}
```

### 监控方案

```typescript
// 基础监控
@Injectable()
export class HealthService {
  @Get('health')
  checkHealth() {
    return {
      status: 'ok',
      database: this.checkDatabase(),
      memory: process.memoryUsage(),
      uptime: process.uptime(),
    };
  }
}
```

## 技术栈演进路径

### V1.0 (MVP) - 3个月

- ✅ Next.js + NestJS 核心功能
- ✅ PostgreSQL 数据存储
- ✅ Redis 缓存层（会话&热点数据）
- ✅ Docker 本地开发
- ✅ 基础监控

### V1.1 (增值服务) - 6个月

- 🔄 消息队列 (Bull)
- 🔄 云文件存储 (OSS)
- 🔄 专业监控 (Sentry)
- 🔄 Redis集群部署

### V2.0 (平台化) - 12个月

- 🔮 微服务架构
- 🔮 Kubernetes 部署
- 🔮 GraphQL API
- 🔮 移动端 (React Native)

这个技术栈选择遵循"务实简单"的原则，既能快速实现MVP，又为后续扩展提供了清晰的升级路径。
