# 姓名：药恩祈 | 学号：24001010631 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash

# 接口变更记录（追加写入，禁止覆盖已有内容）

---

## 2026-11-30 14:22 新建接口

### 1. GET /api/health

- HTTP 方法：GET
- 请求参数：无
- 响应格式（示例）：

```json
{
  "code": 0,
  "msg": "API 服务运行中",
  "data": { "name": "校园二手交易平台", "version": "1.0.0", "port": 9631 }
}
```

- 修改时间：2026-11-30 14:22

### 2. POST /api/database/test

- HTTP 方法：POST
- 请求参数（JSON）：

```json
{ "user": "root", "password": "<数据库密码>", "host": "localhost" }
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| user | string | 是 | MySQL 用户名 |
| password | string | 是 | MySQL 密码 |
| host | string | 否 | MySQL 主机地址，默认 localhost |

- 响应格式（成功示例）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "host": "localhost",
    "user": "root",
    "version": "8.0.43",
    "currentUser": "root@localhost"
  }
}
```

- 响应格式（失败示例）：

```json
{
  "code": 1,
  "msg": "数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)",
  "data": null
}
```

- 修改时间：2026-11-30 14:22

---
