// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 搜索控制器：按关键词搜索歌单 / 歌曲 / 全部

const { yao_pool } = require('../config/yao_db');
const { yao_ok, yao_fail } = require('../utils/yao_reply');

async function yao_search(yao_req, yao_res) {
  const yao_kw = (yao_req.query.kw || '').trim();
  const yao_type = (yao_req.query.type || 'all').trim();
  if (!yao_kw) return yao_fail(yao_res, '请输入搜索关键词');

  const yao_like = '%' + yao_kw + '%';
  const yao_data = { keyword: yao_kw, type: yao_type, playlists: [], songs: [] };
  try {
    if (yao_type === 'playlist' || yao_type === 'all') {
      const [yao_rows] = await yao_pool.query(
        'SELECT p.yao_id AS id, p.yao_title AS title, p.yao_cover AS cover, p.yao_play_count AS playCount, u.yao_nickname AS creatorName ' +
          'FROM yao_playlist p LEFT JOIN yao_user u ON p.yao_creator_id = u.yao_id ' +
          'WHERE p.yao_title LIKE ? OR p.yao_tags LIKE ? OR p.yao_description LIKE ? ORDER BY p.yao_play_count DESC LIMIT 20',
        [yao_like, yao_like, yao_like]
      );
      yao_data.playlists = yao_rows;
    }
    if (yao_type === 'song' || yao_type === 'all') {
      const [yao_rows] = await yao_pool.query(
        'SELECT s.yao_id AS id, s.yao_name AS name, s.yao_singer AS singer, s.yao_album AS album, s.yao_hot AS hot, ' +
          'p.yao_id AS playlistId, p.yao_title AS playlistTitle ' +
          'FROM yao_song s LEFT JOIN yao_playlist p ON s.yao_playlist_id = p.yao_id ' +
          'WHERE s.yao_name LIKE ? OR s.yao_singer LIKE ? OR s.yao_album LIKE ? ORDER BY s.yao_hot DESC LIMIT 20',
        [yao_like, yao_like, yao_like]
      );
      yao_data.songs = yao_rows;
    }
    console.log('[搜索] kw=' + yao_kw + ' type=' + yao_type + ' 歌单' + yao_data.playlists.length + ' 歌曲' + yao_data.songs.length);
    return yao_ok(yao_res, '搜索完成', yao_data);
  } catch (yao_err) {
    console.error('[搜索失败]', yao_err.message);
    return yao_fail(yao_res, '搜索失败：' + yao_err.message);
  }
}

module.exports = { yao_search };
