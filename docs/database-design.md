# 粉丝创作者服务平台 - 数据库设计文档

## 概述

本文档定义了粉丝创作者服务平台的数据库结构设计，包括核心数据表、字段定义、索引策略和数据关系。

## 技术选型

- **数据库**：PostgreSQL 15+
- **ORM**：MikroORM 5.x
- **缓存**：Redis 7.0+

## 核心数据表

### 用户表 (users)

用户基础信息表，支持创作者和粉丝两种角色。

```sql
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255),
    role VARCHAR(20) DEFAULT 'fan', -- 'creator', 'fan', 'admin'
    profile JSONB DEFAULT '{}',
    tier VARCHAR(20) DEFAULT 'newcomer', -- 创作者等级
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

**字段说明：**
- `profile`：存储用户详细资料（姓名、头像、简介、标签、社交链接等）
- `tier`：创作者等级（newcomer、growing、elite、star）
- `verified`：是否已实名验证

### 项目表 (projects)

创作者发起的预售项目和活动信息。

```sql
CREATE TABLE projects (
    id BIGSERIAL PRIMARY KEY,
    creator_id BIGINT REFERENCES users(id),
    type VARCHAR(20) NOT NULL, -- 'product', 'event'
    title VARCHAR(200) NOT NULL,
    description TEXT,
    images TEXT[],
    target_amount DECIMAL(12,2),
    current_amount DECIMAL(12,2) DEFAULT 0,
    supporter_count INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'draft', -- 'draft', 'active', 'funded', 'fulfilled', 'cancelled'
    deadline TIMESTAMP,
    pricing JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

**字段说明：**
- `type`：项目类型，商品预售或线下活动
- `pricing`：定价结构，支持多层级定价（基础价格、VIP价格等）
- `status`：项目状态流转

### 订单表 (orders)

记录所有交易订单信息。

```sql
CREATE TABLE orders (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    project_id BIGINT REFERENCES projects(id),
    amount DECIMAL(12,2) NOT NULL,
    quantity INTEGER DEFAULT 1,
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'paid', 'shipped', 'delivered', 'cancelled'
    payment_method VARCHAR(50),
    payment_id VARCHAR(255), -- 第三方支付ID
    shipping_address JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

**字段说明：**
- `payment_id`：对应第三方支付平台的订单号
- `shipping_address`：收货地址信息（JSON格式）

### 供应商表 (suppliers)

管理平台合作的供应商信息。

```sql
CREATE TABLE suppliers (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    type VARCHAR(50), -- 'design', 'production', 'logistics', 'venue'
    contact_info JSONB,
    rating DECIMAL(3,2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'suspended'
    capabilities JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

**字段说明：**
- `type`：供应商类型（设计、生产、物流、场地）
- `contact_info`：联系方式（JSON格式）
- `capabilities`：供应商能力描述（服务范围、产能等）

### 评价表 (reviews)

用户对项目和供应商的评价反馈。

```sql
CREATE TABLE reviews (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    project_id BIGINT REFERENCES projects(id),
    supplier_id BIGINT REFERENCES suppliers(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    images TEXT[],
    created_at TIMESTAMP DEFAULT NOW()
);
```

### 通知表 (notifications)

系统通知和消息记录。

```sql
CREATE TABLE notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    type VARCHAR(50) NOT NULL, -- 'project_update', 'payment_success', 'shipping_update'
    title VARCHAR(200) NOT NULL,
    content TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);
```

## 数据关系图

```mermaid
erDiagram
    users ||--o{ projects : "创建"
    users ||--o{ orders : "购买"
    users ||--o{ reviews : "评价"
    users ||--o{ notifications : "接收"
    
    projects ||--o{ orders : "产生"
    projects ||--o{ reviews : "获得"
    
    suppliers ||--o{ reviews : "获得"
    suppliers ||--o{ projects : "服务"
    
    orders }|--|| projects : "关联"
```

## 索引策略

### 主要查询索引

```sql
-- 项目相关查询优化
CREATE INDEX idx_projects_creator_status ON projects(creator_id, status);
CREATE INDEX idx_projects_type_status ON projects(type, status);
CREATE INDEX idx_projects_deadline ON projects(deadline);

-- 订单相关查询优化
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
CREATE INDEX idx_orders_project_id ON orders(project_id);
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- 用户相关查询优化
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_email ON users(email);

-- 通知查询优化
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);
```

### 性能考虑

- **分页查询**：所有列表查询都支持基于时间的分页
- **JSONB索引**：为常用的JSONB字段创建GIN索引
- **分区策略**：订单表可按月份分区，提高查询性能

## 数据完整性约束

### 外键约束

所有外键关系都设置了引用完整性约束，确保数据一致性。

### 业务规则约束

```sql
-- 项目金额约束
ALTER TABLE projects ADD CONSTRAINT check_amounts 
CHECK (target_amount > 0 AND current_amount >= 0 AND current_amount <= target_amount);

-- 订单金额约束
ALTER TABLE orders ADD CONSTRAINT check_order_amount 
CHECK (amount > 0 AND quantity > 0);

-- 评分约束
ALTER TABLE reviews ADD CONSTRAINT check_rating 
CHECK (rating >= 1 AND rating <= 5);
```

## 初始化数据

### 用户角色

- `admin`：平台管理员
- `creator`：创作者
- `fan`：粉丝用户

### 项目状态流转

1. `draft` → `active`：发布项目
2. `active` → `funded`：达到预售目标
3. `funded` → `fulfilled`：完成履约
4. `active` → `cancelled`：取消项目

### 订单状态流转

1. `pending` → `paid`：支付成功
2. `paid` → `shipped`：商品发货
3. `shipped` → `delivered`：确认收货
4. 任意状态 → `cancelled`：订单取消

## 数据迁移策略

### 版本管理

使用MikroORM的迁移功能管理数据库结构变更：

```bash
# 生成迁移文件
npx mikro-orm migration:create

# 执行迁移
npx mikro-orm migration:up

# 回滚迁移
npx mikro-orm migration:down
```

### 数据备份

- **增量备份**：每日自动备份变更数据
- **全量备份**：每周完整备份数据库
- **异地备份**：关键数据异地存储

## 缓存策略

### Redis缓存设计

**热点数据缓存：**
- 用户基础信息：`user:{id}`，TTL 30分钟
- 项目详情：`project:{id}`，TTL 10分钟
- 项目列表：`projects:list:{type}:{page}`，TTL 5分钟

**会话管理：**
- 用户会话：`session:{token}`，TTL 24小时
- 登录失败计数：`login_fail:{ip}`，TTL 1小时

### 缓存更新策略

- **写入时更新**：数据修改时立即删除相关缓存
- **定时刷新**：热点数据定时预加载到缓存
- **缓存预热**：系统启动时预加载常用数据

## 性能优化建议

1. **查询优化**
   - 避免 N+1 查询问题
   - 使用连接查询替代多次单表查询
   - 合理使用分页和排序

2. **索引优化**
   - 定期分析查询计划，优化慢查询
   - 避免过多索引影响写入性能
   - 使用复合索引优化多条件查询

3. **数据归档**
   - 历史订单数据定期归档
   - 过期通知数据清理
   - 系统日志按周期清理

这个数据库设计支持平台的核心业务需求，同时具备良好的扩展性和维护性。