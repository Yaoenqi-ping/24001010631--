// 姓名：药恩祈 | 学号：24001010631 |
// 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
// 后端入口：Express 服务，固定端口 9631，统一下发 /api 前缀接口，并托管 frontend 静态资源

const path = require('path');
const express = require('express');
const cors = require('cors');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const yuan_apiRoutes = require('./routes/yuan_apiRoutes');

const yuan_app = express();
const yuan_port = 9631;

// 允许所有跨域访问
yuan_app.use(cors());
yuan_app.use(express.json());
yuan_app.use(express.urlencoded({ extended: true }));

// 以 express.static 托管 frontend 目录
yuan_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 所有业务接口统一以 /api 为前缀
yuan_app.use('/api', yuan_apiRoutes);

// 未匹配路由统一返回 404
yuan_app.use((yuan_req, yuan_res) => {
  yuan_res.status(404).json({
    code: 404,
    msg: '接口不存在：' + yuan_req.originalUrl,
    data: null
  });
});

// 全局异常处理
yuan_app.use((yuan_err, yuan_req, yuan_res, yuan_next) => {
  console.error('[服务器异常]', yuan_err);
  yuan_res.status(500).json({
    code: 500,
    msg: '服务器内部错误：' + yuan_err.message,
    data: null
  });
});

yuan_app.listen(yuan_port, () => {
  console.log('校园二手交易平台后端已启动：http://localhost:' + yuan_port);
  console.log('接口前缀：http://localhost:' + yuan_port + '/api');
});
