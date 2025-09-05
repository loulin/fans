# 设计文档

## 概述

粉丝创作者服务平台采用微服务架构，构建一个集成预售商品管理、活动票务、供应商网络和数据分析的综合性服务平台。系统设计遵循高可用、可扩展、安全可靠的原则，支持创作者从项目发起到收益分成的全流程自动化管理。

核心设计理念：
- **服务整合**：无缝打通商品预售与活动票务，提供统一的用户体验
- **网络赋能**：集成优质供应商网络，提供一键式后端服务支持
- **数据智能**：基于数据分析提供智能化建议，提高商业成功率
- **风险控制**：预售模式降低创作者风险，资金托管确保交易安全

## 架构

### 系统架构图

```mermaid
graph TB
    subgraph "前端层"
        A[创作者Web端] 
        B[粉丝Web端]
        C[移动端App]
        D[管理后台]
    end
    
    subgraph "API网关层"
        E[API Gateway]
        F[认证服务]
        G[限流熔断]
    end
    
    subgraph "业务服务层"
        H[用户服务]
        I[项目服务]
        J[订单服务]
        K[支付服务]
        L[活动服务]
        M[供应商服务]
        N[数据分析服务]
        O[通知服务]
    end
    
    subgraph "数据层"
        P[用户数据库]
        Q[业务数据库]
        R[订单数据库]
        S[文件存储]
        T[缓存Redis]
        U[消息队列]
    end
    
    subgraph "外部集成"
        V[支付网关]
        W[物流API]
        X[短信邮件]
        Y[供应商系统]
    end
    
    A --> E
    B --> E
    C --> E
    D --> E
    
    E --> F
    E --> G
    E --> H
    E --> I
    E --> J
    E --> K
    E --> L
    E --> M
    E --> N
    E --> O
    
    H --> P
    I --> Q
    J --> R
    I --> S
    H --> T
    J --> U
    
    K --> V
    M --> W
    O --> X
    M --> Y
```

### 技术栈选择

**后端技术栈：**
- **框架**：NestJS + TypeScript
- **认证服务**：Casdoor（开源身份认证）
- **数据库**：PostgreSQL（主数据库）+ Redis（缓存）
- **消息队列**：RabbitMQ
- **文件存储**：阿里云OSS
- **搜索引擎**：Elasticsearch
- **监控**：Prometheus + Grafana
- **容器化**：Docker + Docker Compose

**前端技术栈：**
- **Web端**：Next.js 14 + TypeScript + Tailwind CSS
- **移动端**：Flutter
- **状态管理**：Zustand + React Query (TanStack Query)
- **UI组件库**：Headless UI + Radix UI
- **CSS方案**：Tailwind CSS + CSS Modules
- **包管理**：pnpm (Monorepo)
- **反向代理**：Nginx（路由前端和API）

**开发方法论**：
- **测试驱动开发（TDD）**：先写测试，再写实现
- **容器化开发**：Docker统一开发、测试、部署环境

## 组件和接口

### 核心业务组件

#### 1. 用户管理组件 (UserService)

**职责**：管理创作者和粉丝的业务信息，认证委托给Casdoor

**主要接口**：
```typescript
interface UserService {
  // 创作者入驻申请
  applyCreator(application: CreatorApplication): Promise<ApplicationResult>
  
  // 同步Casdoor用户信息
  syncUserFromCasdoor(casdoorUser: CasdoorUser): Promise<UserProfile>
  
  // 获取用户信息
  getUserProfile(userId: string): Promise<UserProfile>
  
  // 更新用户信息
  updateProfile(userId: string, profile: UserProfile): Promise<void>
}

// Casdoor集成接口
interface CasdoorService {
  // 验证JWT Token
  verifyToken(token: string): Promise<CasdoorUser>
  
  // 获取用户信息
  getUserInfo(userId: string): Promise<CasdoorUser>
}

interface CreatorApplication {
  personalInfo: PersonalInfo
  portfolios: MediaFile[]
  fanbaseSize: number
  creationField: string[]
  socialMediaLinks: SocialLink[]
}
```

#### 2. 项目管理组件 (ProjectService)

**职责**：管理预售项目和活动的创建、发布、状态跟踪

**主要接口**：
```typescript
interface ProjectService {
  // 创建预售项目
  createPresaleProject(project: PresaleProject): Promise<ProjectId>
  
  // 创建活动项目
  createEventProject(event: EventProject): Promise<ProjectId>
  
  // 更新项目状态
  updateProjectStatus(projectId: string, status: ProjectStatus): Promise<void>
  
  // 获取项目详情
  getProjectDetails(projectId: string): Promise<ProjectDetails>
  
  // 智能定价建议
  getPricingSuggestion(projectData: ProjectData): Promise<PricingSuggestion>
}

interface PresaleProject {
  creatorId: string
  productType: ProductType
  designFiles: MediaFile[]
  targetQuantity: number
  unitPrice: number
  deadline: Date
  description: string
}
```

#### 3. 订单管理组件 (OrderService)

**职责**：处理订单创建、支付、状态跟踪、退款

**主要接口**：
```typescript
interface OrderService {
  // 创建订单
  createOrder(orderData: OrderData): Promise<Order>
  
  // 处理支付
  processPayment(orderId: string, paymentInfo: PaymentInfo): Promise<PaymentResult>
  
  // 订单状态更新
  updateOrderStatus(orderId: string, status: OrderStatus): Promise<void>
  
  // 批量退款（预售失败）
  batchRefund(projectId: string): Promise<RefundResult[]>
  
  // 获取订单列表
  getOrdersByUser(userId: string, filters: OrderFilters): Promise<Order[]>
}
```

#### 4. 供应商集成组件 (SupplierService)

**职责**：管理供应商网络，自动分发订单，跟踪生产进度

**主要接口**：
```typescript
interface SupplierService {
  // 获取推荐供应商
  getRecommendedSuppliers(requirements: SupplierRequirements): Promise<Supplier[]>
  
  // 分发生产订单
  distributeProductionOrder(projectId: string, supplier: Supplier): Promise<ProductionOrder>
  
  // 跟踪生产进度
  trackProductionProgress(orderId: string): Promise<ProductionStatus>
  
  // 场地预订
  bookVenue(eventId: string, venueRequirements: VenueRequirements): Promise<VenueBooking>
}
```

#### 5. 数据分析组件 (AnalyticsService)

**职责**：收集用户行为数据，生成分析报告，提供智能建议

**主要接口**：
```typescript
interface AnalyticsService {
  // 记录用户行为
  trackUserBehavior(event: UserEvent): Promise<void>
  
  // 生成创作者数据报告
  generateCreatorReport(creatorId: string, period: TimePeriod): Promise<CreatorReport>
  
  // 获取粉丝画像
  getFanProfile(creatorId: string): Promise<FanProfile>
  
  // 项目表现分析
  analyzeProjectPerformance(projectId: string): Promise<ProjectAnalytics>
}
```

### API接口设计

#### RESTful API 规范

**基础URL**: `https://www.fancreator.com/api/v1`

**认证方式**: Bearer Token (JWT from Casdoor)

**Nginx路由配置**：
```nginx
# 前端路由
location / {
    try_files $uri $uri/ /index.html;
}

# API路由
location /api/ {
    proxy_pass http://backend:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}
```

**主要端点**：

```
# 用户相关（认证由Casdoor处理）
POST   /creators/apply                # 创作者申请
GET    /users/{userId}/profile        # 获取用户信息
PUT    /users/{userId}/profile        # 更新用户信息

# 项目相关
POST   /projects/presale              # 创建预售项目
POST   /projects/events               # 创建活动项目
GET    /projects/{projectId}          # 获取项目详情
PUT    /projects/{projectId}/status   # 更新项目状态
GET    /creators/{creatorId}/projects # 获取创作者项目列表

# 订单相关
POST   /orders                        # 创建订单
GET    /orders/{orderId}              # 获取订单详情
POST   /orders/{orderId}/pay          # 支付订单
GET    /users/{userId}/orders         # 获取用户订单列表

# 供应商相关
GET    /suppliers/recommend           # 获取推荐供应商
POST   /suppliers/orders              # 分发生产订单
GET    /suppliers/orders/{orderId}/status # 查询生产状态

# 数据分析
GET    /analytics/creators/{creatorId}/report # 创作者数据报告
GET    /analytics/projects/{projectId}/stats  # 项目统计数据
```

## 数据模型

### 核心实体关系图

```mermaid
erDiagram
    User ||--o{ Project : creates
    User ||--o{ Order : places
    Project ||--o{ Order : generates
    Project ||--|| Supplier : assigned_to
    Creator ||--|| User : extends
    Fan ||--|| User : extends
    
    User {
        string id PK
        string email
        string password_hash
        string user_type
        timestamp created_at
        timestamp updated_at
    }
    
    Creator {
        string user_id PK,FK
        string display_name
        string bio
        string[] creation_fields
        int fanbase_size
        string verification_status
        json social_links
    }
    
    Project {
        string id PK
        string creator_id FK
        string project_type
        string title
        text description
        decimal target_amount
        int target_quantity
        decimal unit_price
        timestamp deadline
        string status
        json metadata
    }
    
    Order {
        string id PK
        string project_id FK
        string user_id FK
        int quantity
        decimal amount
        string payment_status
        string fulfillment_status
        timestamp created_at
    }
    
    Supplier {
        string id PK
        string name
        string type
        json capabilities
        decimal rating
        json contact_info
    }
```

### 数据库表结构

#### 用户表 (users)
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('creator', 'fan', 'admin')),
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 创作者表 (creators)
```sql
CREATE TABLE creators (
    user_id UUID PRIMARY KEY REFERENCES users(id),
    display_name VARCHAR(100) NOT NULL,
    bio TEXT,
    creation_fields TEXT[] DEFAULT '{}',
    fanbase_size INTEGER DEFAULT 0,
    verification_status VARCHAR(20) DEFAULT 'pending',
    social_links JSONB DEFAULT '{}',
    bank_info JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 项目表 (projects)
```sql
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creators(user_id),
    project_type VARCHAR(20) NOT NULL CHECK (project_type IN ('presale', 'event')),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    target_amount DECIMAL(10,2),
    target_quantity INTEGER,
    unit_price DECIMAL(10,2),
    current_amount DECIMAL(10,2) DEFAULT 0,
    current_quantity INTEGER DEFAULT 0,
    deadline TIMESTAMP,
    status VARCHAR(20) DEFAULT 'draft',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 错误处理

### 错误分类和处理策略

#### 1. 业务逻辑错误
- **预售目标未达成**：自动触发退款流程，通知所有参与用户
- **库存不足**：实时库存检查，防止超卖
- **支付失败**：重试机制 + 人工介入
- **供应商服务异常**：备选供应商自动切换

#### 2. 系统技术错误
- **数据库连接失败**：连接池管理 + 自动重连
- **第三方API超时**：熔断器模式 + 降级服务
- **文件上传失败**：分片上传 + 断点续传
- **消息队列阻塞**：死信队列 + 告警机制

#### 3. 用户输入错误
- **数据格式错误**：前端验证 + 后端二次校验
- **权限不足**：统一权限控制中间件
- **频率限制**：基于用户和IP的限流策略

### 错误响应格式

```typescript
interface ErrorResponse {
  success: false
  error: {
    code: string          // 错误代码
    message: string       // 用户友好的错误信息
    details?: any         // 详细错误信息（开发环境）
    timestamp: string     // 错误发生时间
    requestId: string     // 请求追踪ID
  }
}

// 示例错误代码
enum ErrorCodes {
  // 业务错误 (4000-4999)
  PRESALE_TARGET_NOT_REACHED = 'BUSINESS_4001',
  INSUFFICIENT_INVENTORY = 'BUSINESS_4002',
  PAYMENT_FAILED = 'BUSINESS_4003',
  
  // 系统错误 (5000-5999)
  DATABASE_CONNECTION_FAILED = 'SYSTEM_5001',
  EXTERNAL_API_TIMEOUT = 'SYSTEM_5002',
  FILE_UPLOAD_FAILED = 'SYSTEM_5003',
  
  // 用户错误 (4000-4099)
  INVALID_INPUT_FORMAT = 'USER_4001',
  INSUFFICIENT_PERMISSIONS = 'USER_4002',
  RATE_LIMIT_EXCEEDED = 'USER_4003'
}
```

## 测试策略

### 测试金字塔

#### 1. 单元测试 (70%)
- **业务逻辑测试**：核心算法、数据处理、业务规则
- **工具函数测试**：数据验证、格式转换、计算函数
- **组件测试**：React组件的渲染和交互逻辑

**测试工具**：Jest + React Testing Library

#### 2. 集成测试 (20%)
- **API接口测试**：端到端的API调用和响应验证
- **数据库集成测试**：数据持久化和查询逻辑
- **第三方服务集成测试**：支付、物流、通知服务

**测试工具**：Supertest + Test Containers

#### 3. 端到端测试 (10%)
- **关键业务流程**：用户注册→项目创建→订单支付→订单履行
- **跨浏览器兼容性测试**：Chrome、Firefox、Safari
- **移动端适配测试**：响应式设计验证

**测试工具**：Playwright / Cypress

### 测试数据管理

#### 测试环境数据
```typescript
// 测试用户数据
const testUsers = {
  creator: {
    email: 'test.creator@example.com',
    displayName: '测试创作者',
    fanbaseSize: 5000,
    creationFields: ['插画', '设计']
  },
  fan: {
    email: 'test.fan@example.com',
    displayName: '测试粉丝'
  }
}

// 测试项目数据
const testProjects = {
  presale: {
    title: '限定款卫衣预售',
    productType: 'hoodie',
    targetQuantity: 100,
    unitPrice: 199.00,
    deadline: new Date('2024-12-31')
  },
  event: {
    title: '粉丝见面会',
    venue: '咖啡厅包场',
    maxAttendees: 30,
    ticketPrice: 88.00,
    eventDate: new Date('2024-11-15')
  }
}
```

### 性能测试

#### 负载测试指标
- **并发用户数**：1000+ 同时在线用户
- **响应时间**：API响应 < 200ms，页面加载 < 2s
- **吞吐量**：支持 100+ TPS 的订单处理
- **可用性**：99.9% 系统可用性

#### 压力测试场景
- **秒杀场景**：热门项目开售时的高并发访问
- **支付高峰**：预售截止前的集中支付
- **数据分析**：大量数据查询和报表生成

**测试工具**：Apache JMeter + Grafana K6
##
 测试策略（TDD驱动开发）

### TDD开发流程
1. **Red**：先写失败的测试用例
2. **Green**：编写最少代码使测试通过
3. **Refactor**：重构代码保持测试通过

### 测试金字塔

#### 1. 单元测试 (70%)
- **NestJS服务测试**：业务逻辑、数据处理、业务规则
- **工具函数测试**：数据验证、格式转换、计算函数
- **React组件测试**：组件渲染和交互逻辑
- **Flutter Widget测试**：移动端组件测试

**测试工具**：
- 后端：Jest + NestJS Testing
- 前端：Jest + React Testing Library
- 移动端：Flutter Test Framework

#### 2. 集成测试 (20%)
- **API接口测试**：端到端的API调用和响应验证
- **数据库集成测试**：数据持久化和查询逻辑
- **Casdoor集成测试**：认证服务集成
- **阿里云OSS集成测试**：文件上传下载

**测试工具**：Supertest + Test Containers + Docker

#### 3. 端到端测试 (10%)
- **关键业务流程**：用户注册→项目创建→订单支付→订单履行
- **跨浏览器兼容性测试**：Chrome、Firefox、Safari
- **Flutter集成测试**：移动端完整流程测试

**测试工具**：Playwright + Flutter Integration Test

### Docker化测试环境

#### 测试环境配置 (docker-compose.test.yml)
```yaml
version: '3.8'
services:
  postgres-test:
    image: postgres:15
    environment:
      POSTGRES_DB: fancreator_test
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
    ports:
      - "5433:5432"
    
  redis-test:
    image: redis:7-alpine
    ports:
      - "6380:6379"
      
  backend-test:
    build:
      context: ./backend
      dockerfile: Dockerfile.test
    environment:
      NODE_ENV: test
      DATABASE_URL: postgresql://test:test@postgres-test:5432/fancreator_test
      REDIS_URL: redis://redis-test:6379
    depends_on:
      - postgres-test
      - redis-test
    command: npm run test:watch
```

## Docker化部署

### pnpm Workspace配置

#### 根目录 package.json
```json
{
  "name": "fan-creator-platform",
  "private": true,
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint",
    "type-check": "turbo run type-check"
  },
  "devDependencies": {
    "turbo": "^1.10.0",
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0",
    "eslint": "^8.0.0",
    "prettier": "^3.0.0"
  },
  "packageManager": "pnpm@8.6.0"
}
```

#### pnpm-workspace.yaml
```yaml
packages:
  - "apps/*"
  - "packages/*"
  - "services/*"
  - "tools/*"
```

### 开发环境 (docker-compose.dev.yml)
```yaml
version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: fancreator_dev
      POSTGRES_USER: dev
      POSTGRES_PASSWORD: dev123
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
      
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
      
  casdoor:
    image: casbin/casdoor:latest
    ports:
      - "8000:8000"
    volumes:
      - ./casdoor/conf:/conf
      
  backend:
    build:
      context: ./services/backend
      dockerfile: Dockerfile.dev
    environment:
      NODE_ENV: development
      DATABASE_URL: postgresql://dev:dev123@postgres:5432/fancreator_dev
      REDIS_URL: redis://redis:6379
      CASDOOR_ENDPOINT: http://casdoor:8000
    volumes:
      - ./services/backend:/app
      - /app/node_modules
    ports:
      - "3000:3000"
    depends_on:
      - postgres
      - redis
      - casdoor
    command: pnpm run start:dev
    
  web:
    build:
      context: ./apps/web
      dockerfile: Dockerfile.dev
    volumes:
      - ./apps/web:/app
      - ./packages:/packages
      - /app/node_modules
      - /app/.next
    ports:
      - "3001:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:3000/api/v1
      NEXT_PUBLIC_CASDOOR_ENDPOINT: http://localhost:8000
    command: pnpm run dev
      
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx/dev.conf:/etc/nginx/conf.d/default.conf
    depends_on:
      - backend
      - web

volumes:
  postgres_data:
```

### 生产环境 (docker-compose.prod.yml)
```yaml
version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: ${DB_NAME}
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped
    
  redis:
    image: redis:7-alpine
    restart: unless-stopped
    
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.prod
    environment:
      NODE_ENV: production
      DATABASE_URL: ${DATABASE_URL}
      REDIS_URL: ${REDIS_URL}
      CASDOOR_ENDPOINT: ${CASDOOR_ENDPOINT}
      OSS_ACCESS_KEY: ${OSS_ACCESS_KEY}
      OSS_SECRET_KEY: ${OSS_SECRET_KEY}
    restart: unless-stopped
    depends_on:
      - postgres
      - redis
      
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/prod.conf:/etc/nginx/conf.d/default.conf
      - ./ssl:/etc/nginx/ssl
      - ./frontend/dist:/usr/share/nginx/html
    restart: unless-stopped
    depends_on:
      - backend

volumes:
  postgres_data:
```

### Nginx生产配置 (nginx/prod.conf)
```nginx
upstream backend {
    server backend:3000;
}

server {
    listen 80;
    server_name www.fancreator.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name www.fancreator.com;
    
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    
    # 前端静态文件
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
        
        # 缓存静态资源
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
    
    # API路由
    location /api/ {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # WebSocket支持
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

### Monorepo项目结构 (pnpm workspace)
```
fan-creator-platform/
├── package.json                 # 根package.json，定义workspace
├── pnpm-workspace.yaml         # pnpm workspace配置
├── turbo.json                  # Turborepo配置（可选）
├── apps/
│   ├── web/                    # Next.js Web应用
│   │   ├── src/
│   │   │   ├── app/            # App Router (Next.js 13+)
│   │   │   ├── components/     # React组件
│   │   │   ├── lib/            # 工具函数和配置
│   │   │   ├── hooks/          # 自定义Hooks
│   │   │   ├── stores/         # Zustand状态管理
│   │   │   └── types/          # TypeScript类型定义
│   │   ├── public/             # 静态资源
│   │   ├── tailwind.config.js  # Tailwind配置
│   │   ├── next.config.js      # Next.js配置
│   │   └── package.json
│   ├── mobile/                 # Flutter移动应用
│   │   ├── lib/
│   │   ├── android/
│   │   ├── ios/
│   │   └── pubspec.yaml
│   └── admin/                  # 管理后台 (Next.js)
│       ├── src/
│       └── package.json
├── packages/
│   ├── api-client/             # API客户端SDK
│   │   ├── src/
│   │   └── package.json
│   ├── ui/                     # 共享UI组件库
│   │   ├── src/
│   │   │   ├── components/     # 通用组件
│   │   │   ├── styles/         # 共享样式
│   │   │   └── index.ts
│   │   └── package.json
│   ├── types/                  # 共享TypeScript类型
│   │   ├── src/
│   │   └── package.json
│   └── utils/                  # 共享工具函数
│       ├── src/
│       └── package.json
├── services/
│   └── backend/                # NestJS后端服务
│       ├── src/
│       │   ├── auth/           # Casdoor集成模块
│       │   ├── users/          # 用户管理模块
│       │   ├── projects/       # 项目管理模块
│       │   ├── orders/         # 订单管理模块
│       │   ├── suppliers/      # 供应商模块
│       │   ├── analytics/      # 数据分析模块
│       │   ├── common/         # 公共模块
│       │   ├── config/         # 配置模块
│       │   ├── database/       # 数据库模块
│       │   └── main.ts
│       ├── test/               # 端到端测试
│       ├── Dockerfile.dev
│       ├── Dockerfile.prod
│       └── package.json
├── tools/
│   ├── eslint-config/          # 共享ESLint配置
│   └── tsconfig/               # 共享TypeScript配置
└── docker-compose.yml          # Docker开发环境
```

### TDD示例：创建预售项目

#### 1. 先写测试 (Red)
```typescript
// src/projects/projects.service.spec.ts
describe('ProjectsService', () => {
  describe('createPresaleProject', () => {
    it('should create a presale project successfully', async () => {
      const projectData = {
        creatorId: 'creator-123',
        title: '限定款卫衣',
        productType: 'hoodie',
        targetQuantity: 100,
        unitPrice: 199.00,
        deadline: new Date('2024-12-31')
      };
      
      const result = await service.createPresaleProject(projectData);
      
      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.status).toBe('draft');
    });
  });
});
```

#### 2. 编写实现 (Green)
```typescript
// src/projects/projects.service.ts
@Injectable()
export class ProjectsService {
  async createPresaleProject(projectData: CreatePresaleProjectDto): Promise<Project> {
    const project = this.projectRepository.create({
      ...projectData,
      projectType: 'presale',
      status: 'draft',
      currentQuantity: 0,
      currentAmount: 0
    });
    
    return await this.projectRepository.save(project);
  }
}
```

#### 3. 重构优化 (Refactor)
```typescript
// 添加验证、错误处理、日志等
@Injectable()
export class ProjectsService {
  private readonly logger = new Logger(ProjectsService.name);
  
  async createPresaleProject(projectData: CreatePresaleProjectDto): Promise<Project> {
    this.logger.log(`Creating presale project for creator: ${projectData.creatorId}`);
    
    // 验证创作者权限
    await this.validateCreatorPermissions(projectData.creatorId);
    
    const project = this.projectRepository.create({
      ...projectData,
      projectType: 'presale',
      status: 'draft',
      currentQuantity: 0,
      currentAmount: 0
    });
    
    const savedProject = await this.projectRepository.save(project);
    
    // 发送创建成功事件
    this.eventEmitter.emit('project.created', savedProject);
    
    return savedProject;
  }
}
```