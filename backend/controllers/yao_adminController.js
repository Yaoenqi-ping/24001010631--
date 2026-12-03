// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 后台控制器：仪表盘统计 + 歌单 / 歌曲 / 用户三实体 CRUD（均需管理员 token）

const crypto = require('crypto');
const { yao_pool } = require('../config/yao_db');
const { yao_ok, yao_fail } = require('../utils/yao_reply');

function yao_hashPassword(yao_salt, yao_password) {
  return crypto.createHash('sha256').update(yao_salt + yao_password).digest('hex');
}

function yao_pageParams(yao_query) {
  const yao_page = Math.max(1, parseInt(yao_query.page, 10) || 1);
  const yao_size = Math.min(50, Math.max(1, parseInt(yao_query.size, 10) || 8));
  return { yao_page, yao_size };
}

// ==================== 仪表盘统计 ====================
async function yao_overview(yao_req, yao_res) {
  try {
    const [[yao_u]] = await yao_pool.query('SELECT COUNT(*) AS c FROM yao_user');
    const [[yao_p]] = await yao_pool.query('SELECT COUNT(*) AS c FROM yao_playlist');
    const [[yao_s]] = await yao_pool.query('SELECT COUNT(*) AS c FROM yao_song');
    const [[yao_c]] = await yao_pool.query('SELECT COUNT(*) AS c FROM yao_comment');

    const [yao_catRows] = await yao_pool.query(
      'SELECT c.yao_name AS name, COUNT(p.yao_id) AS value FROM yao_category c LEFT JOIN yao_playlist p ON p.yao_category_id = c.yao_id GROUP BY c.yao_id, c.yao_name ORDER BY c.yao_sort ASC'
    );
    const [yao_topRows] = await yao_pool.query(
      'SELECT yao_title AS name, yao_play_count AS value FROM yao_playlist ORDER BY yao_play_count DESC LIMIT 5'
    );
    const [yao_trendRows] = await yao_pool.query(
      "SELECT DATE_FORMAT(yao_created_at, '%Y-%m-%d') AS day, COUNT(*) AS value FROM yao_playlist WHERE yao_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) GROUP BY day"
    );

    const yao_trend = [];
    for (let yao_i = 6; yao_i >= 0; yao_i -= 1) {
      const yao_d = new Date();
      yao_d.setDate(yao_d.getDate() - yao_i);
      const yao_key = yao_d.getFullYear() + '-' + String(yao_d.getMonth() + 1).padStart(2, '0') + '-' + String(yao_d.getDate()).padStart(2, '0');
      const yao_hit = yao_trendRows.find((yao_row) => yao_row.day === yao_key);
      yao_trend.push({ day: yao_key.slice(5), value: yao_hit ? yao_hit.value : 0 });
    }

    const yao_data = {
      cards: { userCount: yao_u.c, playlistCount: yao_p.c, songCount: yao_s.c, commentCount: yao_c.c },
      categoryDist: yao_catRows,
      topPlaylists: yao_topRows,
      trend: yao_trend
    };
    console.log('[后台统计]', JSON.stringify(yao_data.cards));
    return yao_ok(yao_res, '获取统计数据成功', yao_data);
  } catch (yao_err) {
    console.error('[后台统计失败]', yao_err.message);
    return yao_fail(yao_res, '获取统计数据失败：' + yao_err.message);
  }
}

// ==================== 歌单管理 ====================
async function yao_adminPlaylistList(yao_req, yao_res) {
  const { yao_page, yao_size } = yao_pageParams(yao_req.query);
  const yao_kw = (yao_req.query.kw || '').trim();
  const yao_where = yao_kw ? ' WHERE p.yao_title LIKE ? OR p.yao_tags LIKE ?' : '';
  const yao_params = yao_kw ? ['%' + yao_kw + '%', '%' + yao_kw + '%'] : [];
  try {
    const [yao_countRows] = await yao_pool.query('SELECT COUNT(*) AS total FROM yao_playlist p' + yao_where, yao_params);
    const [yao_rows] = await yao_pool.query(
      'SELECT p.yao_id AS id, p.yao_title AS title, p.yao_cover AS cover, p.yao_category_id AS categoryId, ' +
        'p.yao_play_count AS playCount, p.yao_description AS description, p.yao_tags AS tags, p.yao_created_at AS createdAt, ' +
        'c.yao_name AS categoryName FROM yao_playlist p LEFT JOIN yao_category c ON p.yao_category_id = c.yao_id' +
        yao_where + ' ORDER BY p.yao_id DESC LIMIT ? OFFSET ?',
      yao_params.concat([yao_size, (yao_page - 1) * yao_size])
    );
    return yao_ok(yao_res, '获取歌单成功', {
      list: yao_rows, total: yao_countRows[0].total, page: yao_page, size: yao_size,
      totalPages: Math.ceil(yao_countRows[0].total / yao_size)
    });
  } catch (yao_err) {
    console.error('[后台歌单列表失败]', yao_err.message);
    return yao_fail(yao_res, '获取歌单失败：' + yao_err.message);
  }
}

async function yao_adminPlaylistAdd(yao_req, yao_res) {
  const { title, cover, categoryId, playCount, description, tags } = yao_req.body || {};
  if (!title || !String(title).trim()) return yao_fail(yao_res, '歌单标题不能为空');
  if (!parseInt(categoryId, 10)) return yao_fail(yao_res, '请选择歌单分类');
  try {
    const [yao_ret] = await yao_pool.query(
      'INSERT INTO yao_playlist (yao_title, yao_cover, yao_category_id, yao_play_count, yao_creator_id, yao_description, yao_tags) VALUES (?,?,?,?,?,?,?)',
      [String(title).trim(), cover || 'linear-gradient(135deg,#f3b0a2 0%,#a33b2c 100%)', parseInt(categoryId, 10), parseInt(playCount, 10) || 0, yao_req.yao_user.id, description || '', tags || '']
    );
    console.log('[后台新增歌单]', title, yao_req.yao_user.username);
    return yao_ok(yao_res, '新增歌单成功', { id: yao_ret.insertId });
  } catch (yao_err) {
    console.error('[后台新增歌单失败]', yao_err.message);
    return yao_fail(yao_res, '新增歌单失败：' + yao_err.message);
  }
}

async function yao_adminPlaylistUpdate(yao_req, yao_res) {
  const yao_id = parseInt(yao_req.params.id, 10);
  const { title, cover, categoryId, playCount, description, tags } = yao_req.body || {};
  if (!yao_id) return yao_fail(yao_res, '缺少歌单 id');
  if (!title || !String(title).trim()) return yao_fail(yao_res, '歌单标题不能为空');
  try {
    const [yao_ret] = await yao_pool.query(
      'UPDATE yao_playlist SET yao_title=?, yao_cover=?, yao_category_id=?, yao_play_count=?, yao_description=?, yao_tags=? WHERE yao_id=?',
      [String(title).trim(), cover || '', parseInt(categoryId, 10) || 1, parseInt(playCount, 10) || 0, description || '', tags || '', yao_id]
    );
    if (!yao_ret.affectedRows) return yao_fail(yao_res, '歌单不存在', 404);
    return yao_ok(yao_res, '修改歌单成功', { id: yao_id });
  } catch (yao_err) {
    console.error('[后台修改歌单失败]', yao_err.message);
    return yao_fail(yao_res, '修改歌单失败：' + yao_err.message);
  }
}

async function yao_adminPlaylistDelete(yao_req, yao_res) {
  const yao_id = parseInt(yao_req.params.id, 10);
  if (!yao_id) return yao_fail(yao_res, '缺少歌单 id');
  try {
    await yao_pool.query('DELETE FROM yao_comment WHERE yao_playlist_id = ?', [yao_id]);
    await yao_pool.query('DELETE FROM yao_song WHERE yao_playlist_id = ?', [yao_id]);
    const [yao_ret] = await yao_pool.query('DELETE FROM yao_playlist WHERE yao_id = ?', [yao_id]);
    if (!yao_ret.affectedRows) return yao_fail(yao_res, '歌单不存在', 404);
    console.log('[后台删除歌单]', yao_id);
    return yao_ok(yao_res, '删除歌单成功', { id: yao_id });
  } catch (yao_err) {
    console.error('[后台删除歌单失败]', yao_err.message);
    return yao_fail(yao_res, '删除歌单失败：' + yao_err.message);
  }
}

// ==================== 歌曲管理 ====================
async function yao_adminSongList(yao_req, yao_res) {
  const { yao_page, yao_size } = yao_pageParams(yao_req.query);
  const yao_kw = (yao_req.query.kw || '').trim();
  const yao_where = yao_kw ? ' WHERE s.yao_name LIKE ? OR s.yao_singer LIKE ?' : '';
  const yao_params = yao_kw ? ['%' + yao_kw + '%', '%' + yao_kw + '%'] : [];
  try {
    const [yao_countRows] = await yao_pool.query('SELECT COUNT(*) AS total FROM yao_song s' + yao_where, yao_params);
    const [yao_rows] = await yao_pool.query(
      'SELECT s.yao_id AS id, s.yao_name AS name, s.yao_singer AS singer, s.yao_album AS album, s.yao_duration AS duration, ' +
        's.yao_playlist_id AS playlistId, s.yao_hot AS hot, s.yao_lyric AS lyric, s.yao_created_at AS createdAt, p.yao_title AS playlistTitle ' +
        'FROM yao_song s LEFT JOIN yao_playlist p ON s.yao_playlist_id = p.yao_id' +
        yao_where + ' ORDER BY s.yao_id DESC LIMIT ? OFFSET ?',
      yao_params.concat([yao_size, (yao_page - 1) * yao_size])
    );
    return yao_ok(yao_res, '获取歌曲成功', {
      list: yao_rows, total: yao_countRows[0].total, page: yao_page, size: yao_size,
      totalPages: Math.ceil(yao_countRows[0].total / yao_size)
    });
  } catch (yao_err) {
    console.error('[后台歌曲列表失败]', yao_err.message);
    return yao_fail(yao_res, '获取歌曲失败：' + yao_err.message);
  }
}

async function yao_adminSongAdd(yao_req, yao_res) {
  const { name, singer, album, duration, playlistId, hot, lyric } = yao_req.body || {};
  if (!name || !singer) return yao_fail(yao_res, '歌曲名和歌手不能为空');
  if (!parseInt(playlistId, 10)) return yao_fail(yao_res, '请选择所属歌单');
  try {
    const [yao_ret] = await yao_pool.query(
      'INSERT INTO yao_song (yao_name, yao_singer, yao_album, yao_duration, yao_playlist_id, yao_hot, yao_lyric) VALUES (?,?,?,?,?,?,?)',
      [name, singer, album || '', parseInt(duration, 10) || 0, parseInt(playlistId, 10), parseInt(hot, 10) || 0, lyric || '纯音乐，请欣赏']
    );
    console.log('[后台新增歌曲]', name);
    return yao_ok(yao_res, '新增歌曲成功', { id: yao_ret.insertId });
  } catch (yao_err) {
    console.error('[后台新增歌曲失败]', yao_err.message);
    return yao_fail(yao_res, '新增歌曲失败：' + yao_err.message);
  }
}

async function yao_adminSongUpdate(yao_req, yao_res) {
  const yao_id = parseInt(yao_req.params.id, 10);
  const { name, singer, album, duration, playlistId, hot, lyric } = yao_req.body || {};
  if (!yao_id) return yao_fail(yao_res, '缺少歌曲 id');
  if (!name || !singer) return yao_fail(yao_res, '歌曲名和歌手不能为空');
  try {
    const [yao_ret] = await yao_pool.query(
      'UPDATE yao_song SET yao_name=?, yao_singer=?, yao_album=?, yao_duration=?, yao_playlist_id=?, yao_hot=?, yao_lyric=? WHERE yao_id=?',
      [name, singer, album || '', parseInt(duration, 10) || 0, parseInt(playlistId, 10) || 1, parseInt(hot, 10) || 0, lyric || '', yao_id]
    );
    if (!yao_ret.affectedRows) return yao_fail(yao_res, '歌曲不存在', 404);
    return yao_ok(yao_res, '修改歌曲成功', { id: yao_id });
  } catch (yao_err) {
    console.error('[后台修改歌曲失败]', yao_err.message);
    return yao_fail(yao_res, '修改歌曲失败：' + yao_err.message);
  }
}

async function yao_adminSongDelete(yao_req, yao_res) {
  const yao_id = parseInt(yao_req.params.id, 10);
  if (!yao_id) return yao_fail(yao_res, '缺少歌曲 id');
  try {
    const [yao_ret] = await yao_pool.query('DELETE FROM yao_song WHERE yao_id = ?', [yao_id]);
    if (!yao_ret.affectedRows) return yao_fail(yao_res, '歌曲不存在', 404);
    console.log('[后台删除歌曲]', yao_id);
    return yao_ok(yao_res, '删除歌曲成功', { id: yao_id });
  } catch (yao_err) {
    console.error('[后台删除歌曲失败]', yao_err.message);
    return yao_fail(yao_res, '删除歌曲失败：' + yao_err.message);
  }
}

// ==================== 用户管理 ====================
async function yao_adminUserList(yao_req, yao_res) {
  const { yao_page, yao_size } = yao_pageParams(yao_req.query);
  const yao_kw = (yao_req.query.kw || '').trim();
  const yao_where = yao_kw ? ' WHERE yao_username LIKE ? OR yao_nickname LIKE ? OR yao_email LIKE ?' : '';
  const yao_params = yao_kw ? ['%' + yao_kw + '%', '%' + yao_kw + '%', '%' + yao_kw + '%'] : [];
  try {
    const [yao_countRows] = await yao_pool.query('SELECT COUNT(*) AS total FROM yao_user' + yao_where, yao_params);
    const [yao_rows] = await yao_pool.query(
      'SELECT yao_id AS id, yao_username AS username, yao_nickname AS nickname, yao_email AS email, yao_role AS role, ' +
        'yao_status AS status, yao_created_at AS createdAt FROM yao_user' + yao_where + ' ORDER BY yao_id ASC LIMIT ? OFFSET ?',
      yao_params.concat([yao_size, (yao_page - 1) * yao_size])
    );
    return yao_ok(yao_res, '获取用户成功', {
      list: yao_rows, total: yao_countRows[0].total, page: yao_page, size: yao_size,
      totalPages: Math.ceil(yao_countRows[0].total / yao_size)
    });
  } catch (yao_err) {
    console.error('[后台用户列表失败]', yao_err.message);
    return yao_fail(yao_res, '获取用户失败：' + yao_err.message);
  }
}

async function yao_adminUserAdd(yao_req, yao_res) {
  const { username, password, nickname, email, role, status } = yao_req.body || {};
  if (!username || !/^[a-zA-Z0-9_]{3,20}$/.test(username)) return yao_fail(yao_res, '用户名需为 3-20 位字母、数字或下划线');
  if (!password || String(password).length < 6) return yao_fail(yao_res, '密码长度不能少于 6 位');
  try {
    const [yao_exists] = await yao_pool.query('SELECT yao_id FROM yao_user WHERE yao_username = ?', [username]);
    if (yao_exists.length) return yao_fail(yao_res, '用户名已存在');
    const yao_salt = crypto.randomBytes(8).toString('hex');
    const [yao_ret] = await yao_pool.query(
      'INSERT INTO yao_user (yao_username, yao_password, yao_salt, yao_email, yao_nickname, yao_avatar_color, yao_role, yao_status) VALUES (?,?,?,?,?,?,?,?)',
      [username, yao_hashPassword(yao_salt, password), yao_salt, email || '', nickname || username, 'linear-gradient(135deg,#8fb8ff,#3a5fcd)', parseInt(role, 10) || 0, parseInt(status, 10) === 0 ? 0 : 1]
    );
    console.log('[后台新增用户]', username);
    return yao_ok(yao_res, '新增用户成功', { id: yao_ret.insertId });
  } catch (yao_err) {
    console.error('[后台新增用户失败]', yao_err.message);
    return yao_fail(yao_res, '新增用户失败：' + yao_err.message);
  }
}

async function yao_adminUserUpdate(yao_req, yao_res) {
  const yao_id = parseInt(yao_req.params.id, 10);
  const { nickname, email, role, status, password } = yao_req.body || {};
  if (!yao_id) return yao_fail(yao_res, '缺少用户 id');
  try {
    await yao_pool.query(
      'UPDATE yao_user SET yao_nickname = COALESCE(?, yao_nickname), yao_email = COALESCE(?, yao_email), ' +
        'yao_role = COALESCE(?, yao_role), yao_status = COALESCE(?, yao_status) WHERE yao_id = ?',
      [nickname || null, email || null, role === undefined ? null : parseInt(role, 10), status === undefined ? null : parseInt(status, 10), yao_id]
    );
    if (password) {
      if (String(password).length < 6) return yao_fail(yao_res, '密码长度不能少于 6 位');
      const yao_salt = crypto.randomBytes(8).toString('hex');
      await yao_pool.query('UPDATE yao_user SET yao_password = ?, yao_salt = ? WHERE yao_id = ?', [yao_hashPassword(yao_salt, password), yao_salt, yao_id]);
    }
    return yao_ok(yao_res, '修改用户成功', { id: yao_id });
  } catch (yao_err) {
    console.error('[后台修改用户失败]', yao_err.message);
    return yao_fail(yao_res, '修改用户失败：' + yao_err.message);
  }
}

async function yao_adminUserDelete(yao_req, yao_res) {
  const yao_id = parseInt(yao_req.params.id, 10);
  if (!yao_id) return yao_fail(yao_res, '缺少用户 id');
  if (yao_id === Number(yao_req.yao_user.id)) return yao_fail(yao_res, '不能删除当前登录的管理员');
  try {
    await yao_pool.query('DELETE FROM yao_comment WHERE yao_user_id = ?', [yao_id]);
    const [yao_ret] = await yao_pool.query('DELETE FROM yao_user WHERE yao_id = ?', [yao_id]);
    if (!yao_ret.affectedRows) return yao_fail(yao_res, '用户不存在', 404);
    console.log('[后台删除用户]', yao_id);
    return yao_ok(yao_res, '删除用户成功', { id: yao_id });
  } catch (yao_err) {
    console.error('[后台删除用户失败]', yao_err.message);
    return yao_fail(yao_res, '删除用户失败：' + yao_err.message);
  }
}

module.exports = {
  yao_overview,
  yao_adminPlaylistList, yao_adminPlaylistAdd, yao_adminPlaylistUpdate, yao_adminPlaylistDelete,
  yao_adminSongList, yao_adminSongAdd, yao_adminSongUpdate, yao_adminSongDelete,
  yao_adminUserList, yao_adminUserAdd, yao_adminUserUpdate, yao_adminUserDelete
};
