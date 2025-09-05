# 数据库备份与恢复指南

本指南提供了粉丝创作者平台数据库的备份和恢复操作说明。

## 快速开始

### 创建备份

```bash
# 使用备份脚本（推荐）
./tooling/scripts/backup/db-backup.sh

# 或直接使用 pg_dump
pg_dump -h localhost -p 5433 -U postgres -d fans_platform -f backup.sql
```

### 恢复备份

```bash
# 查看可用备份
./tooling/scripts/backup/db-restore.sh

# 恢复指定备份
./tooling/scripts/backup/db-restore.sh fans_platform_backup_20231205_143000.sql
```

## 备份策略

### 备份类型

1. **全量备份（推荐）**
   - 包含完整的数据库结构和数据
   - 适用于灾难恢复和数据迁移
   - 每日执行，保留7天

2. **增量备份（未来实现）**
   - 仅备份自上次备份以来的变更
   - 节省存储空间和时间
   - 需要完整的备份链进行恢复

### 备份文件格式

- **格式**: PostgreSQL 自定义格式 (.sql)
- **压缩**: 启用 gzip 压缩（级别9）
- **命名**: `fans_platform_backup_YYYYMMDD_HHMMSS.sql`
- **位置**: `./backups/database/`

### 备份内容

**包含的数据：**

- 所有用户表数据
- 数据库结构（表、索引、约束）
- 存储过程和函数
- 权限和角色设置

**排除的数据：**

- 迁移表 (`public.migrations`)
- 临时表和缓存表
- 日志表（可配置）

## 自动备份配置

### 使用 Cron 自动备份

```bash
# 编辑 crontab
crontab -e

# 添加每日凌晨2点自动备份
0 2 * * * /path/to/fans-platform/tooling/scripts/backup/db-backup.sh >> /var/log/fans-backup.log 2>&1

# 添加每周日凌晨1点清理旧备份
0 1 * * 0 find /path/to/fans-platform/backups/database -name "fans_platform_backup_*.sql" -mtime +7 -delete
```

### 环境变量配置

在 `.env` 文件中配置备份参数：

```bash
# 数据库连接
DATABASE_HOST=localhost
DATABASE_PORT=5433
DATABASE_NAME=fans_platform
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=password

# 备份配置
BACKUP_RETENTION_DAYS=7
BACKUP_COMPRESSION_LEVEL=9
```

## 备份脚本详解

### db-backup.sh 功能特性

1. **安全检查**
   - 验证 pg_dump 工具是否可用
   - 检查数据库连接
   - 验证备份目录权限

2. **备份执行**
   - 使用 PostgreSQL 自定义格式
   - 启用最高级别压缩
   - 排除不必要的表数据

3. **完整性验证**
   - 检查备份文件大小
   - 使用 pg_restore --list 验证格式
   - 记录详细日志

4. **自动清理**
   - 删除过期备份文件
   - 保留指定天数的备份
   - 统计当前备份数量

### 脚本执行示例

```bash
# 标准执行
./tooling/scripts/backup/db-backup.sh

# 自定义保留期（环境变量）
BACKUP_RETENTION_DAYS=14 ./tooling/scripts/backup/db-backup.sh

# 查看脚本日志
tail -f ./backups/database/backup.log
```

## 恢复操作

### 恢复前准备

1. **停止应用服务**

   ```bash
   docker compose stop api web
   ```

2. **备份当前数据（可选）**

   ```bash
   ./tooling/scripts/backup/db-backup.sh
   ```

3. **确认恢复文件**
   ```bash
   ./tooling/scripts/backup/db-restore.sh  # 列出可用备份
   ```

### 恢复执行

1. **完全恢复（覆盖现有数据）**

   ```bash
   ./tooling/scripts/backup/db-restore.sh fans_platform_backup_20231205_143000.sql
   ```

2. **部分恢复（仅特定表）**

   ```bash
   pg_restore -h localhost -p 5433 -U postgres -d fans_platform -t users backup.sql
   ```

3. **恢复到新数据库**
   ```bash
   createdb -h localhost -p 5433 -U postgres fans_platform_restored
   pg_restore -h localhost -p 5433 -U postgres -d fans_platform_restored backup.sql
   ```

### 恢复后验证

1. **检查数据完整性**

   ```sql
   -- 检查关键表记录数
   SELECT 'users' as table_name, count(*) as count FROM users
   UNION ALL
   SELECT 'projects', count(*) FROM projects;

   -- 检查最新数据时间
   SELECT max(created_at) as latest_user FROM users;
   ```

2. **验证应用连接**

   ```bash
   # 重启应用服务
   docker compose start api web

   # 检查健康状态
   curl http://localhost:4001/api/v1/health
   ```

3. **执行基础功能测试**
   - 用户登录
   - 数据读写
   - 关键业务流程

## 故障排查

### 常见备份问题

1. **pg_dump: 连接失败**

   ```bash
   # 检查数据库服务状态
   docker compose ps postgres

   # 检查连接参数
   pg_isready -h localhost -p 5433
   ```

2. **权限不足错误**

   ```bash
   # 检查备份目录权限
   ls -la ./backups/database/

   # 修复权限
   chmod 755 ./backups/database/
   ```

3. **磁盘空间不足**

   ```bash
   # 检查磁盘使用
   df -h ./backups/

   # 清理旧备份
   find ./backups/database/ -name "*.sql" -mtime +3 -delete
   ```

### 常见恢复问题

1. **恢复过程中断**

   ```bash
   # 检查 PostgreSQL 日志
   docker compose logs postgres

   # 重新开始恢复（使用 --clean 选项）
   pg_restore --clean --if-exists backup.sql
   ```

2. **数据冲突错误**

   ```sql
   -- 清空目标表（谨慎操作）
   TRUNCATE TABLE users CASCADE;

   -- 或删除整个数据库重新创建
   DROP DATABASE fans_platform;
   CREATE DATABASE fans_platform;
   ```

3. **版本兼容性问题**

   ```bash
   # 检查 PostgreSQL 版本
   psql --version

   # 查看备份文件信息
   pg_restore --list backup.sql | head -20
   ```

## 监控与告警

### 备份监控指标

1. **备份成功率**
   - 每日备份执行状态
   - 备份文件大小趋势
   - 备份耗时监控

2. **存储监控**
   - 备份目录磁盘使用率
   - 备份文件数量
   - 自动清理执行状态

3. **恢复测试**
   - 定期恢复测试（建议月度）
   - 恢复时间测量
   - 数据完整性验证

### 告警配置

```bash
# 备份失败告警
if ! ./tooling/scripts/backup/db-backup.sh; then
    echo "Database backup failed at $(date)" | mail -s "Backup Alert" admin@fans-platform.com
fi

# 磁盘空间告警
DISK_USAGE=$(df -h ./backups/ | tail -1 | awk '{print $5}' | sed 's/%//')
if [ $DISK_USAGE -gt 80 ]; then
    echo "Backup disk usage: ${DISK_USAGE}%" | mail -s "Disk Alert" admin@fans-platform.com
fi
```

## 最佳实践

### 备份最佳实践

1. **定期测试恢复**
   - 至少每月执行一次恢复测试
   - 在独立环境中测试完整恢复流程
   - 验证恢复后的数据完整性

2. **多重备份策略**
   - 本地备份：快速恢复
   - 远程备份：灾难恢复
   - 云备份：长期保存

3. **版本控制**
   - 备份脚本纳入版本控制
   - 记录备份策略变更
   - 文档化恢复程序

### 安全最佳实践

1. **访问控制**
   - 限制备份文件访问权限
   - 使用专用备份用户
   - 加密敏感备份文件

2. **传输安全**
   - 远程备份使用加密传输
   - 验证备份文件完整性
   - 定期轮换备份密钥

3. **合规要求**
   - 满足数据保留政策
   - 记录备份操作日志
   - 定期审计备份流程

## 应急恢复程序

### 完全数据库损坏

1. **评估损坏程度**
2. **停止所有服务**
3. **选择最新可用备份**
4. **执行完整恢复**
5. **验证数据完整性**
6. **重启服务并测试**

### 部分数据丢失

1. **确定丢失范围**
2. **选择合适的备份时间点**
3. **执行选择性恢复**
4. **补充增量数据**
5. **验证业务逻辑**

### 数据库服务器故障

1. **准备新服务器**
2. **安装 PostgreSQL**
3. **恢复最新备份**
4. **更新连接配置**
5. **切换服务流量**

---

**注意**: 这是 MVP 阶段的基础备份恢复方案。生产环境建议实施更高级的备份策略，如连续归档和时间点恢复（PITR）。
