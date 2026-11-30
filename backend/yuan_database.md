# 姓名：药恩祈 | 学号：24001010631 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash

# 数据库变更记录（按执行顺序追加写入，禁止覆盖已有内容）

> 仅凭本文件即可在新机器上完整重建数据库。执行前请确保 MySQL 已启动。

---

## 2026-11-30 14:22 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS `yuan_campus_trade`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `yuan_campus_trade`;
```

- 说明：项目主库，后续所有业务表均建在此库中
- 执行结果：成功（MySQL 8.0.43）

---
