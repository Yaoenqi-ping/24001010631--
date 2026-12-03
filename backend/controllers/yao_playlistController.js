// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 歌单控制器：分类列表、歌单分页列表（支持分类筛选/关键词）、歌单详情（歌曲+评论+相关推荐）

const { yao_pool } = require('../config/yao_db');
const { yao_ok, yao_fail } = require('../utils/yao_reply');

// 分类列表
async function yao_categories(yao_req, yao_res) {
  try {
    const [yao_rows] = await yao_pool.query(
      'SELECT yao_id AS id, yao_name AS name, yao_sort AS sort FROM yao_category ORDER BY yao_sort ASC'
    );
    return yao_ok(yao_res, '获取分类成功', yao_rows);
  } catch (yao_err) {
    console.error('[分类查询失败]', yao_err.message);
    return yao_fail(yao_res, '获取分类失败');
  }
}

// 歌单分页列表
async function yao_playlistList(yao_req, yao_res) {
  const yao_page = Math.max(1, parseInt(yao_req.query.page, 10) || 1);
  const yao_size = Math.min(24, Math.max(1, parseInt(yao_req.query.size, 10) || 8));
  const yao_categoryId = parseInt(yao_req.query.categoryId, 10) || 0;
  const yao_kw = (yao_req.query.kw || '').trim();

  const yao_where = [];
  const yao_params = [];
  if (yao_categoryId > 0) {
    yao_where.push('p.yao_category_id = ?');
    yao_params.push(yao_categoryId);
  }
  if (yao_kw) {
    yao_where.push('(p.yao_title LIKE ? OR p.yao_tags LIKE ? OR p.yao_description LIKE ?)');
    yao_params.push('%' + yao_kw + '%', '%' + yao_kw + '%', '%' + yao_kw + '%');
  }
  const yao_whereSql = yao_where.length ? ' WHERE ' + yao_where.join(' AND ') : '';

  try {
    const [yao_countRows] = await yao_pool.query(
      'SELECT COUNT(*) AS total FROM yao_playlist p' + yao_whereSql,
      yao_params
    );
    const yao_total = yao_countRows[0].total;

    const [yao_rows] = await yao_pool.query(
      'SELECT p.yao_id AS id, p.yao_title AS title, p.yao_cover AS cover, p.yao_play_count AS playCount, ' +
        'p.yao_description AS description, p.yao_tags AS tags, p.yao_created_at AS createdAt, ' +
        'c.yao_id AS categoryId, c.yao_name AS categoryName, u.yao_nickname AS creatorName ' +
        'FROM yao_playlist p LEFT JOIN yao_category c ON p.yao_category_id = c.yao_id ' +
        'LEFT JOIN yao_user u ON p.yao_creator_id = u.yao_id' +
        yao_whereSql +
        ' ORDER BY p.yao_play_count DESC LIMIT ? OFFSET ?',
      yao_params.concat([yao_size, (yao_page - 1) * yao_size])
    );

    const yao_data = {
      list: yao_rows,
      total: yao_total,
      page: yao_page,
      size: yao_size,
      totalPages: Math.ceil(yao_total / yao_size)
    };
    console.log('[歌单列表] page=' + yao_page + ' size=' + yao_size + ' total=' + yao_total);
    return yao_ok(yao_res, '获取歌单列表成功', yao_data);
  } catch (yao_err) {
    console.error('[歌单列表失败]', yao_err.message);
    return yao_fail(yao_res, '获取歌单列表失败：' + yao_err.message);
  }
}

// 歌单详情
async function yao_playlistDetail(yao_req, yao_res) {
  const yao_id = parseInt(yao_req.query.id, 10);
  if (!yao_id) return yao_fail(yao_res, '缺少歌单 id 参数');
  try {
    const [yao_rows] = await yao_pool.query(
      'SELECT p.yao_id AS id, p.yao_title AS title, p.yao_cover AS cover, p.yao_play_count AS playCount, ' +
        'p.yao_description AS description, p.yao_tags AS tags, p.yao_created_at AS createdAt, ' +
        'c.yao_id AS categoryId, c.yao_name AS categoryName, u.yao_nickname AS creatorName ' +
        'FROM yao_playlist p LEFT JOIN yao_category c ON p.yao_category_id = c.yao_id ' +
        'LEFT JOIN yao_user u ON p.yao_creator_id = u.yao_id WHERE p.yao_id = ?',
      [yao_id]
    );
    if (!yao_rows.length) return yao_fail(yao_res, '歌单不存在', 404);

    const [yao_songs] = await yao_pool.query(
      'SELECT yao_id AS id, yao_name AS name, yao_singer AS singer, yao_album AS album, yao_duration AS duration, yao_hot AS hot FROM yao_song WHERE yao_playlist_id = ? ORDER BY yao_hot DESC',
      [yao_id]
    );
    const [yao_comments] = await yao_pool.query(
      'SELECT c.yao_id AS id, c.yao_content AS content, c.yao_like_count AS likeCount, c.yao_created_at AS createdAt, ' +
        'u.yao_nickname AS nickname, u.yao_avatar_color AS avatarColor ' +
        'FROM yao_comment c LEFT JOIN yao_user u ON c.yao_user_id = u.yao_id ' +
        'WHERE c.yao_playlist_id = ? ORDER BY c.yao_id DESC LIMIT 30',
      [yao_id]
    );
    const [yao_related] = await yao_pool.query(
      'SELECT yao_id AS id, yao_title AS title, yao_cover AS cover, yao_play_count AS playCount FROM yao_playlist WHERE yao_category_id = ? AND yao_id <> ? ORDER BY yao_play_count DESC LIMIT 4',
      [yao_rows[0].categoryId, yao_id]
    );

    return yao_ok(yao_res, '获取歌单详情成功', {
      playlist: yao_rows[0],
      songs: yao_songs,
      comments: yao_comments,
      related: yao_related
    });
  } catch (yao_err) {
    console.error('[歌单详情失败]', yao_err.message);
    return yao_fail(yao_res, '获取歌单详情失败：' + yao_err.message);
  }
}

module.exports = { yao_categories, yao_playlistList, yao_playlistDetail };
