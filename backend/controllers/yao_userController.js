// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 用户控制器：注册、登录、个人中心、资料修改（密码使用 盐 + SHA-256 存储）

const crypto = require('crypto');
const { yao_pool } = require('../config/yao_db');
const { yao_ok, yao_fail } = require('../utils/yao_reply');
const { yao_createToken } = require('../utils/yao_token');

function yao_hashPassword(yao_salt, yao_password) {
  return crypto.createHash('sha256').update(yao_salt + yao_password).digest('hex');
}

function yao_publicUser(yao_row) {
  return {
    id: yao_row.yao_id,
    username: yao_row.yao_username,
    nickname: yao_row.yao_nickname,
    email: yao_row.yao_email,
    avatarColor: yao_row.yao_avatar_color,
    role: yao_row.yao_role,
    status: yao_row.yao_status,
    createdAt: yao_row.yao_created_at
  };
}

// 注册
async function yao_register(yao_req, yao_res) {
  const { username, password, email = '', nickname = '' } = yao_req.body || {};
  if (!username || !/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    return yao_fail(yao_res, '用户名需为 3-20 位字母、数字或下划线');
  }
  if (!password || String(password).length < 6) {
    return yao_fail(yao_res, '密码长度不能少于 6 位');
  }
  if (email && !/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(email)) {
    return yao_fail(yao_res, '邮箱格式不正确');
  }
  try {
    const [yao_exists] = await yao_pool.query('SELECT yao_id FROM yao_user WHERE yao_username = ?', [username]);
    if (yao_exists.length) return yao_fail(yao_res, '用户名已被注册');

    const yao_salt = crypto.randomBytes(8).toString('hex');
    const yao_hash = yao_hashPassword(yao_salt, password);
    const yao_nick = nickname || username;
    const [yao_ret] = await yao_pool.query(
      'INSERT INTO yao_user (yao_username, yao_password, yao_salt, yao_email, yao_nickname, yao_avatar_color, yao_role, yao_status) VALUES (?,?,?,?,?,?,0,1)',
      [username, yao_hash, yao_salt, email, yao_nick, 'linear-gradient(135deg,#8fb8ff,#3a5fcd)']
    );
    const [yao_rows] = await yao_pool.query('SELECT * FROM yao_user WHERE yao_id = ?', [yao_ret.insertId]);
    const yao_user = yao_rows[0];
    console.log('[注册成功]', username);
    return yao_ok(yao_res, '注册成功', { token: yao_createToken(yao_user), user: yao_publicUser(yao_user) });
  } catch (yao_err) {
    console.error('[注册失败]', yao_err.message);
    return yao_fail(yao_res, '注册失败：' + yao_err.message);
  }
}

// 登录
async function yao_login(yao_req, yao_res) {
  const { username, password } = yao_req.body || {};
  if (!username || !password) return yao_fail(yao_res, '用户名和密码不能为空');
  try {
    const [yao_rows] = await yao_pool.query('SELECT * FROM yao_user WHERE yao_username = ?', [username]);
    if (!yao_rows.length) return yao_fail(yao_res, '用户名或密码错误');
    const yao_user = yao_rows[0];
    if (yao_hashPassword(yao_user.yao_salt, password) !== yao_user.yao_password) {
      return yao_fail(yao_res, '用户名或密码错误');
    }
    if (Number(yao_user.yao_status) !== 1) return yao_fail(yao_res, '该账号已被禁用，请联系管理员');
    console.log('[登录成功]', username);
    return yao_ok(yao_res, '登录成功', { token: yao_createToken(yao_user), user: yao_publicUser(yao_user) });
  } catch (yao_err) {
    console.error('[登录失败]', yao_err.message);
    return yao_fail(yao_res, '登录失败：' + yao_err.message);
  }
}

// 个人中心
async function yao_profile(yao_req, yao_res) {
  try {
    const [yao_users] = await yao_pool.query('SELECT * FROM yao_user WHERE yao_id = ?', [yao_req.yao_user.id]);
    if (!yao_users.length) return yao_fail(yao_res, '用户不存在');
    const [yao_playlists] = await yao_pool.query(
      'SELECT yao_id AS id, yao_title AS title, yao_cover AS cover, yao_play_count AS playCount, yao_created_at AS createdAt FROM yao_playlist WHERE yao_creator_id = ? ORDER BY yao_id DESC LIMIT 20',
      [yao_req.yao_user.id]
    );
    const [yao_comments] = await yao_pool.query(
      'SELECT c.yao_id AS id, c.yao_content AS content, c.yao_like_count AS likeCount, c.yao_created_at AS createdAt, p.yao_id AS playlistId, p.yao_title AS playlistTitle FROM yao_comment c LEFT JOIN yao_playlist p ON c.yao_playlist_id = p.yao_id WHERE c.yao_user_id = ? ORDER BY c.yao_id DESC LIMIT 20',
      [yao_req.yao_user.id]
    );
    const yao_data = {
      user: yao_publicUser(yao_users[0]),
      playlists: yao_playlists,
      comments: yao_comments,
      stat: { playlistCount: yao_playlists.length, commentCount: yao_comments.length }
    };
    return yao_ok(yao_res, '获取个人中心成功', yao_data);
  } catch (yao_err) {
    console.error('[个人中心失败]', yao_err.message);
    return yao_fail(yao_res, '获取个人中心失败：' + yao_err.message);
  }
}

// 修改资料
async function yao_updateProfile(yao_req, yao_res) {
  const { nickname, email, avatarColor } = yao_req.body || {};
  if (nickname !== undefined && (String(nickname).trim().length < 1 || String(nickname).length > 50)) {
    return yao_fail(yao_res, '昵称长度需在 1-50 之间');
  }
  if (email && !/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(email)) return yao_fail(yao_res, '邮箱格式不正确');
  try {
    await yao_pool.query(
      'UPDATE yao_user SET yao_nickname = COALESCE(?, yao_nickname), yao_email = COALESCE(?, yao_email), yao_avatar_color = COALESCE(?, yao_avatar_color) WHERE yao_id = ?',
      [nickname || null, email || null, avatarColor || null, yao_req.yao_user.id]
    );
    const [yao_rows] = await yao_pool.query('SELECT * FROM yao_user WHERE yao_id = ?', [yao_req.yao_user.id]);
    return yao_ok(yao_res, '资料修改成功', yao_publicUser(yao_rows[0]));
  } catch (yao_err) {
    console.error('[修改资料失败]', yao_err.message);
    return yao_fail(yao_res, '修改资料失败：' + yao_err.message);
  }
}

module.exports = { yao_register, yao_login, yao_profile, yao_updateProfile };
