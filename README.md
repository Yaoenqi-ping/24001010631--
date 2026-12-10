# 网易云音乐页面的制作与模仿

- 学号：24001010631
- 姓名：药恩祈
- 项目类别：模仿（PC 端）
- 技术栈：原生 HTML5 / CSS3 / JavaScript(ES6+) + Node.js + Express + MySQL 8.0
- 服务端口：9631（`express.static` 托管 `frontend/`，全部接口以 `/api` 为前缀）
- AI 工具：Trae（大模型 DeepSeek-V4.1-Flash）

## 项目简介

以网易云音乐「发现音乐」页为原型，1:1 还原顶栏、二级导航、轮播、歌单卡片网格、榜单、右侧栏与页脚；
封面图从参考截图中裁剪为本地 WebP 资源，其余缺失素材统一使用 CSS 渐变色块与本地 SVG 图标代替，不使用任何 CDN。
后端提供歌单、歌曲、搜索、登录注册、评论、AI 推荐 / 乐评、后台管理等接口，数据全部来自 MySQL。

## 功能亮点

1. **高保真还原**：首页 `index.html` 复刻网易云发现页配色（#242424 / #c20c0c / #f5f5f5）、982px 栅格与卡片结构。
2. **页面丰富**：前台 11 个页面 + 后台 4 个页面，全部写入首页页脚导航。
3. **列表与详情**：歌单广场分类筛选 + 分页；`detail.html?id=` 与 `song.html?id=` 通过 URL 传参加载。
4. **登录注册**：图形验证码（canvas）、表单校验、密码盐 + SHA-256、HMAC token、401/403 拦截。
5. **后台管理**：三实体（歌单 / 歌曲 / 用户）完整 CRUD、搜索、分页、启用禁用。
6. **ECharts 仪表盘**：分类歌单分布、播放量 Top5、近 7 天新增趋势，数据来自 `/api/admin/stat/overview`。
7. **LLM 创新**：AI 音乐推荐官（场景化推荐）与 AI 乐评生成，密钥仅存 `backend/.env`，无 Key 自动降级本地规则。
8. **站内消息中心**：评论 / 赞 / 关注 / 系统通知分类，未读角标、点击已读、全部已读、加载更多。
9. **动效**：canvas 粒子背景、卡片悬停 transition、黑胶旋转与呼吸点 animation、AI 打字机效果。

## 目录结构

```
24001010631-药恩祈/
├── agents.md                     # 项目开发规则
├── README.md                     # 项目说明（本文件）
├── project_declaration.txt       # 项目声明
├── 24001010631-药恩祈-prompt.md    # AI 开发指令记录（≥10 条）
├── 24001010631-药恩祈-interface.md # 接口文档
├── 24001010631-药恩祈-database.md  # 数据库文档（可完整重建）
├── 24001010631-药恩祈.sql          # MySQL 导出文件（含建库建表与数据）
├── run.bat                       # 一键启动后端
├── frontend/                     # 原生前端（无框架、无 CDN）
│   ├── index.html                # 首页：发现音乐（接口驱动）
│   ├── pages.html                # 页面导航（含 canvas 粒子背景）
│   ├── playlist.html             # 歌单广场
│   ├── detail.html               # 歌单详情 ?id=
│   ├── song.html                 # 歌曲详情 ?id=
│   ├── search.html               # 搜索结果
│   ├── login.html                # 登录
│   ├── register.html             # 注册
│   ├── profile.html              # 个人中心
│   ├── ai.html                   # AI 音乐推荐官
│   ├── about.html                # 关于项目
│   ├── database.html             # 数据库连接测试
│   ├── admin/                    # 后台管理（index / playlist / song / user）
│   ├── css/                      # yaoenqi.css（统一入口）与各模块样式
│   ├── js/                       # 公共脚本、各页面脚本、本地 echarts.min.js
│   ├── images/                   # 本地 SVG 图标 + covers/（参考截图封面）+ banners/（首页轮播封面）
│   └── fonts/                    # 图标字体目录
├── docs/reference/               # 网易云发现页参考截图（报告用）
└── backend/                      # Express 后端（MVC）
    ├── app.js                    # 服务入口
    ├── .env                      # 数据库与 LLM 配置（不提交 Git）
    ├── config/yao_db.js          # MySQL 连接池
    ├── controllers/              # 控制器（直接使用连接池访问数据）
    ├── middleware/yao_auth.js    # token 鉴权
    ├── routes/yao_apiRoutes.js   # 全部路由
    ├── utils/                    # 统一响应 / token 工具
    ├── sql/yao_init.sql          # 建库建表 + 测试数据（可重建）
    └── scripts/yao_init_db.js    # 一键初始化数据库
```

## 运行步骤

1. 环境准备：Node.js 18+、MySQL 8.0 已启动，并安装依赖：

   ```bash
   cd backend
   npm install        # 若网络较慢可先尝试 cnpm install
   ```

2. 配置数据库：在 `backend/.env` 中填写（变量名固定）：

   ```
   DB_USER=root
   DB_PASSWORD=你的数据库密码
   DB_HOST=localhost
   DB_NAME=yao_netease_music
   TOKEN_SECRET=自定义 token 密钥
   # LLM 可选配置，不填则使用本地规则演示
   LLM_API_KEY=
   LLM_BASE_URL=
   LLM_MODEL=
   ```

3. 初始化数据库（建库、建表、写入测试数据）：

   ```bash
   node scripts/yao_init_db.js
   ```

4. 启动服务：

   ```bash
   npm start
   # 或双击根目录 run.bat
   ```

5. 访问：<http://localhost:9631/index.html>

## 演示账号

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 管理员 | admin | admin123 |
| 普通用户 | yao_enqi | 123456 |

## 页面与接口

- 前台：发现音乐、歌单广场、歌单详情、歌曲详情、搜索、登录、注册、个人中心、AI 推荐官、关于、数据库测试
- 后台：仪表盘、歌单管理、歌曲管理、用户管理（未登录访问 `/api/admin/*` 返回 401，普通用户返回 403）
- 核心接口：`/api/playlist/list`、`/api/playlist/detail`、`/api/song/detail`、`/api/search`、`/api/user/login`、`/api/user/register`、`/api/user/profile`、`/api/comment/add`、`/api/ai/recommend`、`/api/ai/review`、`/api/admin/*`
- 详细请求参数与响应示例见 [24001010631-药恩祈-interface.md](24001010631-药恩祈-interface.md)

## 数据库

6 张表：`yao_user`、`yao_category`、`yao_playlist`、`yao_song`、`yao_comment`、`yao_message`。
建表 SQL 与测试数据全部记录在 [24001010631-药恩祈-database.md](24001010631-药恩祈-database.md) 与 [backend/sql/yao_init.sql](backend/sql/yao_init.sql)，
也可直接导入 [24001010631-药恩祈.sql](24001010631-药恩祈.sql)。

## 说明

- 项目为课程作业，页面仅用于学习与演示，不涉及商业用途；封面图来自参考截图裁剪，其余素材以 CSS 色块 / 本地 SVG 代替。
- 后台 ECharts 使用本地 `frontend/js/echarts.min.js`，前台页面不引入任何第三方库或 CDN。
