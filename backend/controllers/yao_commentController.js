// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 评论控制器：按歌单查询评论、登录用户发表评论

const { yao_pool } = require('../config/yao_db');
const { yao_ok, yao_fail } = require('../utils/yao_reply');

// 评论列表
async function yao_commentList(yao_req, yao_res) {
  const yao_playlistId = parseInt(yao_req.query.playlistId, 10);
  if (!yao_playlistId) return yao_fail(yao_res, '缺少 playlistId 参数');
  try {
    const [yao_rows] = await yao_pool.query(
      'SELECT c.yao_id AS id, c.yao_content AS content, c.yao_like_count AS likeCount, c.yao_created_at AS createdAt, ' +
        'u.yao_nickname AS nickname, u.yao_avatar_color AS avatarColor ' +
        'FROM yao_comment c LEFT JOIN yao_user u ON c.yao_user_id = u.yao_id ' +
        'WHERE c.yao_playlist_id = ? ORDER BY c.yao_id DESC LIMIT 50',
      [yao_playlistId]
    );
    return yao_ok(yao_res, '获取评论成功', yao_rows);
  } catch (yao_err) {
    console.error('[评论查询失败]', yao_err.message);
    return yao_fail(yao_res, '获取评论失败');
  }
}

// 发表评论（需登录）
async function yao_addComment(yao_req, yao_res) {
  const { playlistId, content } = yao_req.body || {};
  const yao_pid = parseInt(playlistId, 10);
  const yao_text = (content || '').trim();
  if (!yao_pid) return yao_fail(yao_res, '缺少歌单 id');
  if (!yao_text || yao_text.length > 200) return yao_fail(yao_res, '评论内容需为 1-200 个字符');
  try {
    const [yao_ret] = await yao_pool.query(
      'INSERT INTO yao_comment (yao_playlist_id, yao_user_id, yao_content, yao_like_count) VALUES (?,?,?,0)',
      [yao_pid, yao_req.yao_user.id, yao_text]
    );
    const [yao_rows] = await yao_pool.query(
      'SELECT c.yao_id AS id, c.yao_content AS content, c.yao_like_count AS likeCount, c.yao_created_at AS createdAt, u.yao_nickname AS nickname, u.yao_avatar_color AS avatarColor ' +
        'FROM yao_comment c LEFT JOIN yao_user u ON c.yao_user_id = u.yao_id WHERE c.yao_id = ?',
      [yao_ret.insertId]
    );
    console.log('[新增评论]', yao_pid, yao_req.yao_user.username);
    return yao_ok(yao_res, '评论发表成功', yao_rows[0]);
  } catch (yao_err) {
    console.error('[评论发表失败]', yao_err.message);
    return yao_fail(yao_res, '评论发表失败：' + yao_err.message);
  }
}

module.exports = { yao_commentList, yao_addComment };
