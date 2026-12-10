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

## 2026-12-03 15:30 新增业务接口（歌单 / 歌曲 / 搜索 / 用户 / 评论 / AI / 后台）

> 统一响应：`{ "code": 0, "msg": "提示信息", "data": {...} }`，code=0 成功，非 0 失败。
> 鉴权方式：请求头 `Authorization: Bearer <token>`，token 由登录 / 注册接口返回。

### 3. GET /api/category/list

- 请求参数：无
- 响应示例：

```json
{ "code": 0, "msg": "获取分类成功", "data": [{ "id": 1, "name": "华语", "sort": 1 }] }
```

### 4. GET /api/playlist/list

- 请求参数（Query）：page（默认 1）、size（默认 8，最大 24）、categoryId（可选）、kw（可选，标题/标签/简介模糊搜索）
- 请求示例：`/api/playlist/list?page=1&size=8&categoryId=1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取歌单列表成功",
  "data": {
    "list": [{ "id": 1, "title": "华语经典老歌：一代人的青春", "cover": "linear-gradient(...)", "playCount": 12845600, "categoryId": 1, "categoryName": "华语", "creatorName": "云音乐管理员", "tags": "经典,回忆,华语" }],
    "total": 12, "page": 1, "size": 8, "totalPages": 2
  }
}
```

### 5. GET /api/playlist/detail

- 请求参数（Query）：id（必填）
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取歌单详情成功",
  "data": {
    "playlist": { "id": 1, "title": "华语经典老歌：一代人的青春", "categoryName": "华语", "creatorName": "云音乐管理员", "playCount": 12845600, "description": "...", "tags": "经典,回忆,华语" },
    "songs": [{ "id": 1, "name": "晴天", "singer": "周杰伦", "album": "叶惠美", "duration": 269, "hot": 998 }],
    "comments": [{ "id": 1, "content": "每一首都是回忆…", "likeCount": 328, "nickname": "药恩祈", "avatarColor": "linear-gradient(...)", "createdAt": "2026-11-03 14:00:00" }],
    "related": [{ "id": 2, "title": "周杰伦精选集：青春的声音", "cover": "...", "playCount": 9876543 }]
  }
}
```

### 6. GET /api/song/detail

- 请求参数（Query）：id（必填）
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取歌曲详情成功",
  "data": {
    "song": { "id": 1, "name": "晴天", "singer": "周杰伦", "album": "叶惠美", "duration": 269, "hot": 998, "lyric": "故事的小黄花\n从出生那年就飘着", "playlistId": 1, "playlistTitle": "华语经典老歌：一代人的青春", "playlistCover": "linear-gradient(...)" },
    "similar": [{ "id": 3, "name": "稻香", "singer": "周杰伦", "hot": 985 }]
  }
}
```

### 7. GET /api/song/list

- 请求参数（Query）：playlistId（必填）
- 响应示例：`{ "code": 0, "msg": "获取歌曲列表成功", "data": [{ "id": 1, "name": "晴天", "singer": "周杰伦", "duration": 269, "hot": 998 }] }`

### 8. GET /api/search

- 请求参数（Query）：kw（必填）、type（all / playlist / song，默认 all）
- 请求示例：`/api/search?kw=周杰伦&type=all`
- 响应示例：

```json
{
  "code": 0,
  "msg": "搜索完成",
  "data": {
    "keyword": "周杰伦",
    "type": "all",
    "playlists": [{ "id": 2, "title": "周杰伦精选集：青春的声音", "playCount": 9876543 }],
    "songs": [{ "id": 1, "name": "晴天", "singer": "周杰伦", "album": "叶惠美", "playlistId": 1, "playlistTitle": "华语经典老歌：一代人的青春" }]
  }
}
```

### 9. POST /api/user/register

- 请求参数（JSON）：username（3-20 位字母数字下划线）、password（≥6 位）、email（选填）、nickname（选填）
- 响应示例：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "token": "eyJpZCI6...",
    "user": { "id": 10, "username": "yao_music", "nickname": "yao_music", "email": "", "avatarColor": "linear-gradient(...)", "role": 0, "status": 1, "createdAt": "2026-12-03 15:00:00" }
  }
}
```

### 10. POST /api/user/login

- 请求参数（JSON）：username、password
- 响应示例：同上（登录成功返回 token 与 user）。失败示例：`{ "code": 1, "msg": "用户名或密码错误", "data": null }`

### 11. GET /api/user/profile（需登录）

- 请求参数：无（token 从请求头读取）
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取个人中心成功",
  "data": {
    "user": { "id": 2, "username": "yao_enqi", "nickname": "药恩祈", "email": "enqi@yaomusic.cn", "role": 0 },
    "playlists": [{ "id": 2, "title": "周杰伦精选集：青春的声音", "cover": "...", "playCount": 9876543 }],
    "comments": [{ "id": 1, "content": "每一首都是回忆…", "playlistId": 1, "playlistTitle": "华语经典老歌：一代人的青春" }],
    "stat": { "playlistCount": 2, "commentCount": 2 }
  }
}
```

- 未登录 / token 失效：HTTP 401，`{ "code": 401, "msg": "未登录或登录已过期", "data": null }`

### 12. PUT /api/user/profile（需登录）

- 请求参数（JSON）：nickname、email、avatarColor（均可选）
- 响应示例：`{ "code": 0, "msg": "资料修改成功", "data": { "id": 2, "nickname": "新昵称", "email": "..." } }`

### 13. GET /api/comment/list

- 请求参数（Query）：playlistId（必填）
- 响应示例：`{ "code": 0, "msg": "获取评论成功", "data": [{ "id": 1, "content": "…", "likeCount": 328, "nickname": "药恩祈", "createdAt": "…" }] }`

### 14. POST /api/comment/add（需登录）

- 请求参数（JSON）：playlistId（必填）、content（1-200 字）
- 响应示例：`{ "code": 0, "msg": "评论发表成功", "data": { "id": 11, "content": "…", "likeCount": 0, "nickname": "…" } }`

### 15. POST /api/ai/recommend

- 请求参数（JSON）：mood（必填，≤100 字）、count（3-5，默认 4）
- 请求示例：`{ "mood": "深夜写代码", "count": 4 }`
- 响应示例：

```json
{
  "code": 0,
  "msg": "AI 推荐生成成功（本地演示模式）",
  "data": {
    "mode": "demo",
    "mood": "深夜写代码",
    "summary": "「深夜写代码」的时候，轻音乐能让注意力更集中。",
    "songs": [{ "name": "River Flows in You", "singer": "Yiruma", "playlist": "轻音乐助眠：给大脑放个假", "reason": "…" }]
  }
}
```

- 说明：配置 LLM_API_KEY / LLM_BASE_URL 后 mode=llm，由大模型实时生成；失败或无 Key 自动降级 demo

### 16. POST /api/ai/review

- 请求参数（JSON）：playlistId（必填）
- 响应示例：`{ "code": 0, "msg": "AI 乐评生成成功（本地演示模式）", "data": { "mode": "demo", "review": "《华语经典老歌…》像一间只为你留灯的房间…" } }`

### 17. GET /api/admin/stat/overview（需管理员）

- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取统计数据成功",
  "data": {
    "cards": { "userCount": 9, "playlistCount": 12, "songCount": 24, "commentCount": 10 },
    "categoryDist": [{ "name": "华语", "value": 3 }],
    "topPlaylists": [{ "name": "华语经典老歌：一代人的青春", "value": 12845600 }],
    "trend": [{ "day": "11-27", "value": 0 }]
  }
}
```

- 未登录 401，非管理员 403：`{ "code": 403, "msg": "无管理员权限", "data": null }`

### 18. GET /api/admin/playlist/list（需管理员）

- 请求参数（Query）：page、size、kw（可选）
- 响应示例：`{ "code": 0, "msg": "获取歌单成功", "data": { "list": [{ "id": 1, "title": "…", "categoryId": 1, "categoryName": "华语", "playCount": 12845600 }], "total": 12, "page": 1, "size": 8, "totalPages": 2 } }`

### 19. POST /api/admin/playlist/add（需管理员）

- 请求参数（JSON）：title（必填）、categoryId（必填）、cover、playCount、description、tags
- 请求示例：`{ "title": "新歌单", "categoryId": 2, "cover": "linear-gradient(135deg,#ddd,#999)", "playCount": 0, "tags": "测试", "description": "简介" }`
- 响应示例：`{ "code": 0, "msg": "新增歌单成功", "data": { "id": 13 } }`

### 20. PUT /api/admin/playlist/:id（需管理员）

- 请求参数（JSON）：同新增，id 在路径中
- 响应示例：`{ "code": 0, "msg": "修改歌单成功", "data": { "id": 13 } }`

### 21. DELETE /api/admin/playlist/:id（需管理员）

- 请求参数：路径 id
- 响应示例：`{ "code": 0, "msg": "删除歌单成功", "data": { "id": 13 } }`（同时删除该歌单下歌曲与评论）

### 22-25. 歌曲管理（需管理员）

- GET /api/admin/song/list?page=1&size=10&kw=晴天 — 分页列表
- POST /api/admin/song/add — 参数：name、singer（必填）、album、duration、playlistId（必填）、hot、lyric
- PUT /api/admin/song/:id — 参数同上
- DELETE /api/admin/song/:id — 删除歌曲
- 响应示例：`{ "code": 0, "msg": "新增歌曲成功", "data": { "id": 25 } }`

### 26-29. 用户管理（需管理员）

- GET /api/admin/user/list?page=1&size=8&kw=yao — 分页列表（不返回密码）
- POST /api/admin/user/add — 参数：username、password（必填）、nickname、email、role、status
- PUT /api/admin/user/:id — 参数：nickname、email、role、status、password（选填，留空不改密码）
- DELETE /api/admin/user/:id — 删除用户（禁止删除当前登录管理员）
- 响应示例：`{ "code": 0, "msg": "修改用户成功", "data": { "id": 3 } }`

- 修改时间：2026-12-03 15:30

---

### 数据变更说明（2026-12-07 13:51）

- 作者账号 yao_enqi 的昵称由「药恩祈」改为「总有-喵计」，接口结构与字段不变；上文响应示例中出现的 nickname 值以实际数据库为准。

---

### 30. GET /api/message/list（需登录）

- 说明：查询当前登录用户的站内消息，支持按类型筛选与分页
- 请求参数（query）：
  - type：all / comment / like / follow / system，默认 all
  - page：页码，默认 1
  - size：每页条数，默认 10，最大 50
- 示例：`GET /api/message/list?type=comment&page=1&size=10`
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取消息成功",
  "data": {
    "list": [
      {
        "id": 1,
        "type": "comment",
        "title": "云音乐管理员 评论了你的歌单",
        "content": "这个歌单太适合睡前听了，已经加入我的收藏。",
        "link": "detail.html?id=3",
        "isRead": 0,
        "createdAt": "2026-12-10 09:20"
      }
    ],
    "total": 8,
    "unread": 3,
    "unreadMap": { "comment": 1, "like": 1, "follow": 0, "system": 1 },
    "page": 1,
    "size": 10
  }
}
```

### 31. PUT /api/message/read/:id（需登录）

- 说明：将当前用户的一条消息标记为已读
- 示例：`PUT /api/message/read/1`
- 响应示例：`{ "code": 0, "msg": "已标记为已读", "data": { "id": 1 } }`
- 失败示例：`{ "code": 1, "msg": "消息不存在或不属于当前用户", "data": null }`

### 32. PUT /api/message/read-all（需登录）

- 说明：将当前用户的全部未读消息标记为已读
- 示例：`PUT /api/message/read-all`
- 响应示例：`{ "code": 0, "msg": "全部消息已标为已读", "data": { "changed": 3 } }`

- 修改时间：2026-12-10 13:40
