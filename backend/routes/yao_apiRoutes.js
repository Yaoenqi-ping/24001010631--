// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// API 路由：统一由 app.js 挂载到 /api 前缀下，所有响应格式为 { code, msg, data }

const express = require('express');
const yao_databaseController = require('../controllers/yao_databaseController');
const yao_userController = require('../controllers/yao_userController');
const yao_playlistController = require('../controllers/yao_playlistController');
const yao_songController = require('../controllers/yao_songController');
const yao_searchController = require('../controllers/yao_searchController');
const yao_commentController = require('../controllers/yao_commentController');
const yao_messageController = require('../controllers/yao_messageController');
const yao_aiController = require('../controllers/yao_aiController');
const yao_adminController = require('../controllers/yao_adminController');
const { yao_requireAuth, yao_requireAdmin } = require('../middleware/yao_auth');

const yao_router = express.Router();

// 服务健康检查
yao_router.get('/health', (yao_req, yao_res) => {
  yao_res.json({
    code: 0,
    msg: 'API 服务运行中',
    data: { name: '网易云音乐页面的制作与模仿', version: '1.0.0', port: 9631 }
  });
});

// 数据库连接测试
yao_router.post('/database/test', yao_databaseController.yao_testDatabase);

// ---------- 分类 ----------
yao_router.get('/category/list', yao_playlistController.yao_categories);

// ---------- 歌单 ----------
yao_router.get('/playlist/list', yao_playlistController.yao_playlistList);
yao_router.get('/playlist/detail', yao_playlistController.yao_playlistDetail);

// ---------- 歌曲 ----------
yao_router.get('/song/detail', yao_songController.yao_songDetail);
yao_router.get('/song/list', yao_songController.yao_songList);

// ---------- 搜索 ----------
yao_router.get('/search', yao_searchController.yao_search);

// ---------- 用户 ----------
yao_router.post('/user/register', yao_userController.yao_register);
yao_router.post('/user/login', yao_userController.yao_login);
yao_router.get('/user/profile', yao_requireAuth, yao_userController.yao_profile);
yao_router.put('/user/profile', yao_requireAuth, yao_userController.yao_updateProfile);

// ---------- 评论 ----------
yao_router.get('/comment/list', yao_commentController.yao_commentList);
yao_router.post('/comment/add', yao_requireAuth, yao_commentController.yao_addComment);

// ---------- 站内消息 ----------
yao_router.get('/message/list', yao_requireAuth, yao_messageController.yao_messageList);
yao_router.put('/message/read-all', yao_requireAuth, yao_messageController.yao_markAllRead);
yao_router.put('/message/read/:id', yao_requireAuth, yao_messageController.yao_markRead);

// ---------- AI（LLM 转发，无 Key 自动降级） ----------
yao_router.post('/ai/recommend', yao_aiController.yao_recommend);
yao_router.post('/ai/review', yao_aiController.yao_review);

// ---------- 后台统计 ----------
yao_router.get('/admin/stat/overview', yao_requireAdmin, yao_adminController.yao_overview);

// ---------- 后台歌单 ----------
yao_router.get('/admin/playlist/list', yao_requireAdmin, yao_adminController.yao_adminPlaylistList);
yao_router.post('/admin/playlist/add', yao_requireAdmin, yao_adminController.yao_adminPlaylistAdd);
yao_router.put('/admin/playlist/:id', yao_requireAdmin, yao_adminController.yao_adminPlaylistUpdate);
yao_router.delete('/admin/playlist/:id', yao_requireAdmin, yao_adminController.yao_adminPlaylistDelete);

// ---------- 后台歌曲 ----------
yao_router.get('/admin/song/list', yao_requireAdmin, yao_adminController.yao_adminSongList);
yao_router.post('/admin/song/add', yao_requireAdmin, yao_adminController.yao_adminSongAdd);
yao_router.put('/admin/song/:id', yao_requireAdmin, yao_adminController.yao_adminSongUpdate);
yao_router.delete('/admin/song/:id', yao_requireAdmin, yao_adminController.yao_adminSongDelete);

// ---------- 后台用户 ----------
yao_router.get('/admin/user/list', yao_requireAdmin, yao_adminController.yao_adminUserList);
yao_router.post('/admin/user/add', yao_requireAdmin, yao_adminController.yao_adminUserAdd);
yao_router.put('/admin/user/:id', yao_requireAdmin, yao_adminController.yao_adminUserUpdate);
yao_router.delete('/admin/user/:id', yao_requireAdmin, yao_adminController.yao_adminUserDelete);

module.exports = yao_router;
