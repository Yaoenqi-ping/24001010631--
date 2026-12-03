// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 歌曲控制器：歌曲详情（含所属歌单、歌词、相似歌曲）、按歌单取歌曲列表

const { yao_pool } = require('../config/yao_db');
const { yao_ok, yao_fail } = require('../utils/yao_reply');

// 歌曲详情
async function yao_songDetail(yao_req, yao_res) {
  const yao_id = parseInt(yao_req.query.id, 10);
  if (!yao_id) return yao_fail(yao_res, '缺少歌曲 id 参数');
  try {
    const [yao_rows] = await yao_pool.query(
      'SELECT s.yao_id AS id, s.yao_name AS name, s.yao_singer AS singer, s.yao_album AS album, ' +
        's.yao_duration AS duration, s.yao_hot AS hot, s.yao_lyric AS lyric, s.yao_created_at AS createdAt, ' +
        'p.yao_id AS playlistId, p.yao_title AS playlistTitle, p.yao_cover AS playlistCover ' +
        'FROM yao_song s LEFT JOIN yao_playlist p ON s.yao_playlist_id = p.yao_id WHERE s.yao_id = ?',
      [yao_id]
    );
    if (!yao_rows.length) return yao_fail(yao_res, '歌曲不存在', 404);

    const [yao_similar] = await yao_pool.query(
      'SELECT yao_id AS id, yao_name AS name, yao_singer AS singer, yao_hot AS hot FROM yao_song WHERE yao_id <> ? AND (yao_singer = ? OR yao_playlist_id = ?) ORDER BY yao_hot DESC LIMIT 6',
      [yao_id, yao_rows[0].singer, yao_rows[0].playlistId]
    );
    console.log('[歌曲详情]', yao_rows[0].name);
    return yao_ok(yao_res, '获取歌曲详情成功', { song: yao_rows[0], similar: yao_similar });
  } catch (yao_err) {
    console.error('[歌曲详情失败]', yao_err.message);
    return yao_fail(yao_res, '获取歌曲详情失败：' + yao_err.message);
  }
}

// 按歌单查询歌曲
async function yao_songList(yao_req, yao_res) {
  const yao_playlistId = parseInt(yao_req.query.playlistId, 10);
  if (!yao_playlistId) return yao_fail(yao_res, '缺少 playlistId 参数');
  try {
    const [yao_rows] = await yao_pool.query(
      'SELECT yao_id AS id, yao_name AS name, yao_singer AS singer, yao_album AS album, yao_duration AS duration, yao_hot AS hot FROM yao_song WHERE yao_playlist_id = ? ORDER BY yao_hot DESC',
      [yao_playlistId]
    );
    return yao_ok(yao_res, '获取歌曲列表成功', yao_rows);
  } catch (yao_err) {
    console.error('[歌曲列表失败]', yao_err.message);
    return yao_fail(yao_res, '获取歌曲列表失败');
  }
}

module.exports = { yao_songDetail, yao_songList };
