# 粉丝创作者服务平台 - 数据库设计文档（参考版）

## 概述

本版本对用户身份与认证进行彻底解耦，新增多角色映射与创作者资料/入驻流程建模，并完善交易域（订单/明细/支付/退款）、履约域（发货/票务）、供应链域（项目-供应商关系）与审计日志。目标是：一处登录，多处使用；一人多角色情况天然支持；交易和履约边界清晰、可扩展、可审计。

## 技术选型

- 数据库：PostgreSQL 15+
- ORM：MikroORM 5.x
- 缓存/会话：Redis 7.0+（会话/限流/短期计数），刷新令牌与审计存库

## 设计原则

- 职责分离：用户档案、认证身份、角色授权、创作者资料/申请分离建模
- 可扩展性：项目商品SKU与活动票种独立，便于扩展品类与规则
- 审计与合规：关键动作、登录与资金流均可追溯
- 性能优先：核心查询加索引，交易/审计表建议按月分区

## 核心数据表

### 1) 用户与认证

#### users（用户主表，仅档案信息）

```sql
CREATE TABLE users (
  id              BIGSERIAL PRIMARY KEY,
  display_name    VARCHAR(100),
  avatar_url      TEXT,
  locale          VARCHAR(10) DEFAULT 'zh-CN',
  time_zone       VARCHAR(50) DEFAULT 'Asia/Shanghai',
  profile         JSONB DEFAULT '{}'::jsonb, -- 公开资料：简介/标签/社链等
  status          VARCHAR(20) DEFAULT 'active', -- 'active','suspended','deleted'
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ
);
```

#### auth_identities（认证身份，多源统一）

```sql
CREATE TABLE auth_identities (
  id               BIGSERIAL PRIMARY KEY,
  user_id          BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider         VARCHAR(20) NOT NULL,  -- 'password','phone','email','wechat','qq'
  identifier       VARCHAR(255) NOT NULL, -- 归一化邮箱/手机号/unionid等
  secret_hash      VARCHAR(255),          -- 仅 provider='password' 使用（建议 Argon2id）
  verified         BOOLEAN DEFAULT FALSE,
  metadata         JSONB DEFAULT '{}'::jsonb, -- openid/unionid/昵称等
  last_login_at    TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(provider, identifier)
);
CREATE INDEX idx_auth_user ON auth_identities(user_id);
CREATE INDEX idx_auth_provider ON auth_identities(provider);
```

#### user_roles（多角色映射）

```sql
CREATE TABLE user_roles (
  user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role       VARCHAR(20) NOT NULL, -- 'fan','creator','admin','ops'
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, role)
);
CREATE INDEX idx_roles_role ON user_roles(role);
```

#### creator_profiles（创作者资料）

```sql
CREATE TABLE creator_profiles (
  user_id      BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  tier         VARCHAR(20) DEFAULT 'newcomer', -- 'newcomer','growing','elite','star'
  status       VARCHAR(20) DEFAULT 'draft',    -- 'draft','in_review','approved','suspended'
  bio          TEXT,
  categories   TEXT[],                         -- 领域标签
  social_links JSONB,
  portfolio    JSONB,                          -- 作品集/证明材料
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);
```

#### creator_applications（创作者入驻申请）

```sql
CREATE TABLE creator_applications (
  id               BIGSERIAL PRIMARY KEY,
  user_id          BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  application_type VARCHAR(20) NOT NULL DEFAULT 'new_creator', -- 'new_creator','upgrade'
  status           VARCHAR(20) DEFAULT 'submitted',             -- 'submitted','in_review','approved','rejected'
  form             JSONB,                                      -- 领域/粉丝量/链接等
  reviewer_id      BIGINT REFERENCES users(id),
  review_notes     TEXT,
  decision_at      TIMESTAMPTZ,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW(),
  CHECK (application_type IN ('new_creator','upgrade'))
);
CREATE INDEX idx_creator_app_user ON creator_applications(user_id);
CREATE INDEX idx_creator_app_status ON creator_applications(status);
CREATE UNIQUE INDEX uq_creator_upgrade_open ON creator_applications(user_id)
  WHERE application_type = 'upgrade' AND status IN ('submitted','in_review');
```

Upgrade 流程复用 `creator_applications` 表：当粉丝申请成为创作者时写入 `application_type='upgrade'` 记录，审批通过后统一更新 `user_roles` 与 `creator_profiles`。唯一索引确保同一用户同时只有一个待处理的升级申请，避免重复审核。

#### verifications（可选：实名认证/风控）

```sql
CREATE TABLE verifications (
  id           BIGSERIAL PRIMARY KEY,
  user_id      BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type         VARCHAR(30) NOT NULL, -- 'id_card','business','account'
  status       VARCHAR(20) DEFAULT 'pending', -- 'pending','approved','rejected'
  data         JSONB,
  reviewed_by  BIGINT REFERENCES users(id),
  reviewed_at  TIMESTAMPTZ,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_verify_user ON verifications(user_id);
CREATE INDEX idx_verify_type_status ON verifications(type, status);
```

#### refresh_tokens（刷新令牌，DB可控撤销）

```sql
CREATE TABLE refresh_tokens (
  id           BIGSERIAL PRIMARY KEY,
  user_id      BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  identity_id  BIGINT REFERENCES auth_identities(id) ON DELETE SET NULL,
  token_hash   VARCHAR(255) NOT NULL,
  expires_at   TIMESTAMPTZ NOT NULL,
  revoked_at   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_refresh_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_identity ON refresh_tokens(identity_id);
```

### 2) 项目与品类（商品/活动）

#### projects（项目主表）

```sql
CREATE TABLE projects (
  id               BIGSERIAL PRIMARY KEY,
  creator_id       BIGINT NOT NULL REFERENCES users(id),
  type             VARCHAR(20) NOT NULL, -- 'product','event'
  title            VARCHAR(200) NOT NULL,
  description      TEXT,
  images           TEXT[],
  goal_type        VARCHAR(20) NOT NULL DEFAULT 'units', -- 'units'|'amount'
  target_units     INTEGER,
  target_amount    NUMERIC(12,2),
  current_units    INTEGER DEFAULT 0,
  current_amount   NUMERIC(12,2) DEFAULT 0,
  supporter_count  INTEGER DEFAULT 0,
  status           VARCHAR(20) DEFAULT 'draft', -- 'draft','active','funded','fulfilled','cancelled'
  deadline         TIMESTAMPTZ,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW(),
  CHECK ((goal_type='units' AND target_units IS NOT NULL) OR (goal_type='amount' AND target_amount IS NOT NULL)),
  CHECK (current_units >= 0),
  CHECK (current_amount >= 0)
);
CREATE INDEX idx_projects_creator_status ON projects(creator_id, status);
CREATE INDEX idx_projects_type_status ON projects(type, status);
CREATE INDEX idx_projects_deadline ON projects(deadline);
```

#### product_skus（商品SKU/变体）

```sql
CREATE TABLE product_skus (
  id          BIGSERIAL PRIMARY KEY,
  project_id  BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL, -- 如：T恤/M/黑
  attributes  JSONB,                 -- color/size 等
  price       NUMERIC(12,2) NOT NULL,
  currency    VARCHAR(10) DEFAULT 'CNY',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_skus_project ON product_skus(project_id);
```

#### event_ticket_types（活动票种）

```sql
CREATE TABLE event_ticket_types (
  id              BIGSERIAL PRIMARY KEY,
  project_id      BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name            VARCHAR(100) NOT NULL,
  price           NUMERIC(12,2) NOT NULL,
  currency        VARCHAR(10) DEFAULT 'CNY',
  total_quantity  INTEGER,
  per_user_limit  INTEGER,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  CHECK (total_quantity IS NULL OR total_quantity > 0)
);
CREATE INDEX idx_ticket_types_project ON event_ticket_types(project_id);
```

### 3) 交易与履约

#### orders（订单主表）

```sql
CREATE TABLE orders (
  id                  BIGSERIAL PRIMARY KEY,
  user_id             BIGINT NOT NULL REFERENCES users(id),
  status              VARCHAR(20) NOT NULL DEFAULT 'pending',           -- 'pending','paid','cancelled','refunded','partially_refunded'
  payment_status      VARCHAR(20) NOT NULL DEFAULT 'unpaid',            -- 'unpaid','paid','refunded','partial'
  fulfillment_status  VARCHAR(20) NOT NULL DEFAULT 'unfulfilled',       -- 'unfulfilled','shipped','delivered'（实物）/'issued'（票务）
  total_amount        NUMERIC(12,2) NOT NULL,
  currency            VARCHAR(10) DEFAULT 'CNY',
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
CREATE INDEX idx_orders_created_at ON orders(created_at);
```

#### order_items（订单明细）

```sql
CREATE TABLE order_items (
  id              BIGSERIAL PRIMARY KEY,
  order_id        BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  project_id      BIGINT NOT NULL REFERENCES projects(id),
  sku_id          BIGINT REFERENCES product_skus(id),
  ticket_type_id  BIGINT REFERENCES event_ticket_types(id),
  quantity        INTEGER NOT NULL DEFAULT 1,
  unit_price      NUMERIC(12,2) NOT NULL,
  title           VARCHAR(200),
  snapshot        JSONB, -- 下单时快照（名称/规格/票种说明等）
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  CHECK ((sku_id IS NOT NULL) <> (ticket_type_id IS NOT NULL)) -- XOR：二选一
);
CREATE INDEX idx_items_order ON order_items(order_id);
CREATE INDEX idx_items_project ON order_items(project_id);
```

#### payments（支付记录）

```sql
CREATE TABLE payments (
  id                    BIGSERIAL PRIMARY KEY,
  order_id              BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  provider              VARCHAR(30) NOT NULL, -- 'stripe','alipay','wechatpay'
  provider_payment_id   VARCHAR(255),
  amount                NUMERIC(12,2) NOT NULL,
  currency              VARCHAR(10) DEFAULT 'CNY',
  status                VARCHAR(20) NOT NULL DEFAULT 'initiated', -- 'initiated','succeeded','failed','refunded','partial_refunded'
  paid_at               TIMESTAMPTZ,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(provider, provider_payment_id)
);
CREATE INDEX idx_payments_order ON payments(order_id);
CREATE INDEX idx_payments_status ON payments(status);
```

#### refunds（退款记录）

```sql
CREATE TABLE refunds (
  id                   BIGSERIAL PRIMARY KEY,
  payment_id           BIGINT NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  amount               NUMERIC(12,2) NOT NULL,
  reason               VARCHAR(200),
  status               VARCHAR(20) NOT NULL DEFAULT 'pending', -- 'pending','succeeded','failed'
  provider_refund_id   VARCHAR(255),
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  updated_at           TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_refunds_payment ON refunds(payment_id);
```

#### shipments（实物发货）

```sql
CREATE TABLE shipments (
  id            BIGSERIAL PRIMARY KEY,
  order_id      BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  address       JSONB NOT NULL,
  carrier       VARCHAR(50),
  tracking_no   VARCHAR(100),
  status        VARCHAR(20) DEFAULT 'pending', -- 'pending','shipped','delivered','returned'
  shipped_at    TIMESTAMPTZ,
  delivered_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_shipments_order ON shipments(order_id);
```

#### tickets（电子票）

```sql
CREATE TABLE tickets (
  id             BIGSERIAL PRIMARY KEY,
  order_item_id  BIGINT NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
  code           VARCHAR(64) NOT NULL UNIQUE,
  status         VARCHAR(20) DEFAULT 'issued', -- 'issued','scanned','cancelled'
  scanned_at     TIMESTAMPTZ,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_tickets_item ON tickets(order_item_id);
```

### 4) 供应商与服务

#### suppliers（供应商）

```sql
CREATE TABLE suppliers (
  id            BIGSERIAL PRIMARY KEY,
  name          VARCHAR(200) NOT NULL,
  type          VARCHAR(50), -- 'design','production','logistics','venue'
  contact_info  JSONB,
  rating        NUMERIC(3,2) DEFAULT 0,
  status        VARCHAR(20) DEFAULT 'pending', -- 'pending','approved','suspended'
  capabilities  JSONB,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_suppliers_type ON suppliers(type);
```

#### project_suppliers（项目-供应商关系）

```sql
CREATE TABLE project_suppliers (
  project_id  BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  supplier_id BIGINT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  role        VARCHAR(30) NOT NULL, -- 'design','production','logistics','venue'
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (project_id, supplier_id, role)
);
CREATE INDEX idx_proj_sup_supplier ON project_suppliers(supplier_id, role);
```

### 5) 反馈与通知

#### reviews（评价）

```sql
CREATE TABLE reviews (
  id           BIGSERIAL PRIMARY KEY,
  user_id      BIGINT NOT NULL REFERENCES users(id),
  project_id   BIGINT REFERENCES projects(id),
  supplier_id  BIGINT REFERENCES suppliers(id),
  rating       INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment      TEXT,
  images       TEXT[],
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  CHECK (
    (project_id IS NOT NULL AND supplier_id IS NULL) OR
    (project_id IS NULL AND supplier_id IS NOT NULL)
  )
);
CREATE INDEX idx_reviews_user ON reviews(user_id);
```

#### notifications（通知）

```sql
CREATE TABLE notifications (
  id         BIGSERIAL PRIMARY KEY,
  user_id    BIGINT REFERENCES users(id),
  type       VARCHAR(50) NOT NULL, -- 'project_update','payment_success','shipping_update'
  title      VARCHAR(200) NOT NULL,
  content    TEXT,
  is_read    BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);
```

### 6) 审计日志

```sql
CREATE TABLE audit_logs (
  id            BIGSERIAL PRIMARY KEY,
  actor_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  action        VARCHAR(100) NOT NULL,
  target_type   VARCHAR(50),
  target_id     BIGINT,
  metadata      JSONB,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_audit_actor ON audit_logs(actor_user_id);
CREATE INDEX idx_audit_created_at ON audit_logs(created_at);
```

## 数据关系图（核心）

```mermaid
erDiagram
  users ||--o{ auth_identities : "拥有"
  users ||--o{ user_roles      : "扮演"
  users ||--|| creator_profiles : "创作者资料"
  users ||--o{ creator_applications : "提交"
  users ||--o{ projects        : "创建"
  users ||--o{ orders          : "下单"

  projects ||--o{ product_skus : "包含"
  projects ||--o{ event_ticket_types : "包含"
  projects ||--o{ order_items  : "被购买"
  projects ||--o{ reviews      : "收评"

  orders ||--o{ order_items    : "包含"
  orders ||--o{ payments       : "支付"
  orders ||--o{ shipments      : "发货"
  order_items ||--o{ tickets   : "出票"

  suppliers ||--o{ project_suppliers : "参与"
  suppliers ||--o{ reviews     : "收评"
```

## 索引策略

### 主要查询索引（新增/保留）

```sql
-- 用户认证
CREATE INDEX idx_auth_user ON auth_identities(user_id);
CREATE INDEX idx_auth_provider ON auth_identities(provider);

-- 角色
CREATE INDEX idx_roles_role ON user_roles(role);

-- 项目
CREATE INDEX idx_projects_creator_status ON projects(creator_id, status);
CREATE INDEX idx_projects_type_status    ON projects(type, status);
CREATE INDEX idx_projects_deadline       ON projects(deadline);

-- SKU/票种
CREATE INDEX idx_skus_project            ON product_skus(project_id);
CREATE INDEX idx_ticket_types_project    ON event_ticket_types(project_id);

-- 订单
CREATE INDEX idx_orders_user_status      ON orders(user_id, status);
CREATE INDEX idx_orders_created_at       ON orders(created_at);
CREATE INDEX idx_items_order             ON order_items(order_id);
CREATE INDEX idx_items_project           ON order_items(project_id);

-- 支付/退款
CREATE INDEX idx_payments_order          ON payments(order_id);
CREATE INDEX idx_payments_status         ON payments(status);
CREATE INDEX idx_refunds_payment         ON refunds(payment_id);

-- 通知/审计
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);
CREATE INDEX idx_audit_actor             ON audit_logs(actor_user_id);
CREATE INDEX idx_audit_created_at        ON audit_logs(created_at);
```

### 性能与分区

- 列表分页采用基于时间的游标或 `created_at + id` 复合索引
- JSONB 高频字段建立 GIN 索引（如 `profile`, `attributes`, `metadata`）
- 建议对高写入/体量表（月）分区：`orders`, `payments`, `audit_logs`

示例（按月分区）：

```sql
-- 仅示例：真实实现需配合迁移自动生成每月分区
-- CREATE TABLE orders (
--   ...
-- ) PARTITION BY RANGE (date_trunc('month', created_at));
```

## 数据完整性与业务约束

```sql
-- 项目目标完整性
ALTER TABLE projects ADD CONSTRAINT check_project_goal
CHECK ((goal_type='units' AND target_units IS NOT NULL) OR (goal_type='amount' AND target_amount IS NOT NULL));

-- 评价互斥约束（项目 OR 供应商）
ALTER TABLE reviews ADD CONSTRAINT check_review_scope
CHECK ((project_id IS NOT NULL AND supplier_id IS NULL) OR (project_id IS NULL AND supplier_id IS NOT NULL));

-- 订单明细互斥约束（SKU XOR 票种）
ALTER TABLE order_items ADD CONSTRAINT check_item_kind
CHECK ((sku_id IS NOT NULL) <> (ticket_type_id IS NOT NULL));
```

补充建议：

- 成功支付回调路径中，基于 `payments(status='succeeded')` 原子更新 `orders.payment_status/ status` 与项目累计计数，避免并发偏差
- 对外暴露的累计指标建议基于支付成功的汇总（视图/物化视图/异步聚合）

## 数据迁移与备份

### 迁移（MikroORM）

```bash
# 生成迁移
npx mikro-orm migration:create
# 执行迁移
npx mikro-orm migration:up
# 回滚迁移
npx mikro-orm migration:down
```

### 备份与恢复

- 增量备份：每日自动备份变更数据
- 全量备份：每周完整备份数据库
- 异地备份：关键数据异地存储

## 缓存与会话

### Redis 设计

- 热点缓存：
  - 用户：`user:{id}` TTL=30m
  - 项目详情：`project:{id}` TTL=10m
  - 项目列表：`projects:list:{type}:{page}` TTL=5m
- 会话/限流：
  - 会话：`session:{token}` TTL=24h（短期）
  - 登录失败计数：`login_fail:{ip}` TTL=1h
- 刷新令牌：落库 `refresh_tokens` 便于集中吊销

### 缓存更新策略

- 写入即删缓存
- 热点定时预热
- 冷启动缓存预热

## 备注

本设计满足：

- 统一登录（手机号/邮箱/微信/QQ）→ `auth_identities` 多源认证
- 一人多角色（粉丝/创作者/管理员）→ `user_roles` 多对多映射
- 创作者入驻与审核 → `creator_applications` + `creator_profiles`
- 交易/履约/票务清晰解耦 → `orders/order_items/payments/refunds/shipments/tickets`
- 供应链参与建模 → `project_suppliers`

该方案在保持简洁的同时为后续扩展（RBAC、结算/钱包台账、风控与风评、跨境支付）预留了充足空间。
