// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// Token 工具：HMAC-SHA256 签名，载荷包含用户 id、用户名、角色与过期时间

const crypto = require('crypto');

const yao_secret = process.env.TOKEN_SECRET || 'yao-music-token-secret-2026';

function yao_signToken(yao_payload) {
  const yao_body = Buffer.from(JSON.stringify(yao_payload)).toString('base64url');
  const yao_sig = crypto.createHmac('sha256', yao_secret).update(yao_body).digest('base64url');
  return yao_body + '.' + yao_sig;
}

function yao_createToken(yao_user) {
  const yao_payload = {
    id: yao_user.yao_id,
    username: yao_user.yao_username,
    role: yao_user.yao_role,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  };
  return yao_signToken(yao_payload);
}

function yao_verifyToken(yao_token) {
  if (!yao_token || typeof yao_token !== 'string') return null;
  const yao_parts = yao_token.split('.');
  if (yao_parts.length !== 2) return null;
  const [yao_body, yao_sig] = yao_parts;
  const yao_expect = crypto.createHmac('sha256', yao_secret).update(yao_body).digest('base64url');
  const yao_a = Buffer.from(yao_sig);
  const yao_b = Buffer.from(yao_expect);
  if (yao_a.length !== yao_b.length || !crypto.timingSafeEqual(yao_a, yao_b)) return null;
  try {
    const yao_payload = JSON.parse(Buffer.from(yao_body, 'base64url').toString('utf8'));
    if (!yao_payload.exp || yao_payload.exp < Date.now()) return null;
    return yao_payload;
  } catch (yao_err) {
    return null;
  }
}

module.exports = { yao_createToken, yao_verifyToken };
