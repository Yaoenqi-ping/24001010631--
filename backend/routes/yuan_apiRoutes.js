// 姓名：药恩祈 | 学号：24001010631 |
// 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
// API 路由：统一由 app.js 挂载到 /api 前缀下

const express = require('express');
const yuan_databaseController = require('../controllers/yuan_databaseController');

const yuan_router = express.Router();

// 服务健康检查
yuan_router.get('/health', (yuan_req, yuan_res) => {
  yuan_res.json({
    code: 0,
    msg: 'API 服务运行中',
    data: {
      name: '校园二手交易平台',
      version: '1.0.0',
      port: 9631
    }
  });
});

// 数据库连接测试
yuan_router.post('/database/test', yuan_databaseController.yuan_testDatabase);

module.exports = yuan_router;
