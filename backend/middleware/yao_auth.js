// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 鉴权中间件：解析 Authorization: Bearer token，校验登录状态与管理员权限

const { yao_verifyToken } = require('../utils/yao_token');
const { yao_unauthorized } = require('../utils/yao_reply');

function yao_readToken(yao_req) {
  const yao_header = yao_req.headers.authorization || '';
  if (yao_header.toLowerCase().startsWith('bearer ')) return yao_header.slice(7).trim();
  return yao_req.headers['x-yao-token'] || '';
}

// 必须登录
function yao_requireAuth(yao_req, yao_res, yao_next) {
  const yao_payload = yao_verifyToken(yao_readToken(yao_req));
  if (!yao_payload) return yao_unauthorized(yao_res);
  yao_req.yao_user = yao_payload;
  yao_next();
}

// 必须为管理员
function yao_requireAdmin(yao_req, yao_res, yao_next) {
  const yao_payload = yao_verifyToken(yao_readToken(yao_req));
  if (!yao_payload) return yao_unauthorized(yao_res);
  if (Number(yao_payload.role) !== 1) {
    return yao_res.status(403).json({ code: 403, msg: '无管理员权限', data: null });
  }
  yao_req.yao_user = yao_payload;
  yao_next();
}

// 可选登录（有 token 则解析，没有也放行）
function yao_optionalAuth(yao_req, yao_res, yao_next) {
  const yao_payload = yao_verifyToken(yao_readToken(yao_req));
  if (yao_payload) yao_req.yao_user = yao_payload;
  yao_next();
}

module.exports = { yao_requireAuth, yao_requireAdmin, yao_optionalAuth };
