# 校园二手交易平台

- 学号：24001010631
- 姓名：药恩祈
- 项目类别：自选
- 技术栈：原生 HTML / CSS / JavaScript + Node.js + Express + MySQL

## 项目简介

面向校园场景的二手物品交易平台，前端使用原生网页技术实现，后端基于 Express 提供 `/api` 接口，
数据库使用 MySQL，服务端口固定为 9631。

## 目录结构

```
24001010631-药恩祈/
├── AGENTS.md                  # 项目开发规则
├── run.bat                    # 一键启动后端服务
├── yuanlei_prompt.md          # AI 开发指令记录
├── frontend/                  # 原生前端
│   ├── index.html             # 首页（项目信息 + 页面导航）
│   ├── database.html          # 数据库连接测试页
│   ├── css/                   # 样式
│   ├── js/                    # 脚本
│   ├── fonts/                 # iconfont 图标（如有）
│   └── images/                # 图片资源
└── backend/                   # Express 后端
    ├── app.js                 # 服务入口
    ├── .env                   # 数据库凭据（不提交）
    ├── config/                # 数据库连接配置
    ├── controllers/           # 控制器
    ├── routes/                # 路由
    ├── yuan_interface.md      # 接口变更记录
    └── yuan_database.md       # 数据库变更记录
```

## 运行方式

1. 安装依赖：进入 `backend/` 执行 `cnpm i`（失败则 `npm i`）
2. 启动服务：双击根目录 `run.bat`，或执行 `node backend/app.js`
3. 访问首页：http://localhost:9631/index.html
