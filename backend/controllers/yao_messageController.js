// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
// 消息控制器：登录用户查询站内消息、按类型筛选、标记单条 / 全部已读

const { yao_pool } = require('../config/yao_db');
const { yao_ok, yao_fail } = require('../utils/yao_reply');

const yao_types = ['comment', 'like', 'follow', 'system'];

// 消息列表（需登录）
async function yao_messageList(yao_req, yao_res) {
  const yao_userId = yao_req.yao_user.id;
  const yao_type = (yao_req.query.type || 'all').trim();
  const yao_page = Math.max(parseInt(yao_req.query.page, 10) || 1, 1);
  const yao_size = Math.min(Math.max(parseInt(yao_req.query.size, 10) || 10, 1), 50);

  if (yao_type !== 'all' && yao_types.indexOf(yao_type) === -1) {
    return yao_fail(yao_res, 'type 参数不合法');
  }

  const yao_params = [yao_userId];
  let yao_typeSql = '';
  if (yao_type !== 'all') {
    yao_typeSql = ' AND yao_type = ?';
    yao_params.push(yao_type);
  }

  try {
    const [yao_rows] = await yao_pool.query(
      'SELECT yao_id AS id, yao_type AS type, yao_title AS title, yao_content AS content, ' +
        'yao_link AS link, yao_is_read AS isRead, DATE_FORMAT(yao_created_at, "%Y-%m-%d %H:%i") AS createdAt ' +
        'FROM yao_message WHERE yao_user_id = ?' + yao_typeSql +
        ' ORDER BY yao_is_read ASC, yao_id DESC LIMIT ? OFFSET ?',
      yao_params.concat([yao_size, (yao_page - 1) * yao_size])
    );

    const [yao_cnt] = await yao_pool.query(
      'SELECT COUNT(*) AS total, SUM(yao_is_read = 0) AS unread FROM yao_message WHERE yao_user_id = ?' + yao_typeSql,
      yao_params
    );

    const [yao_group] = await yao_pool.query(
      'SELECT yao_type AS type, SUM(yao_is_read = 0) AS unread FROM yao_message WHERE yao_user_id = ? GROUP BY yao_type',
      [yao_userId]
    );

    const yao_unreadMap = { comment: 0, like: 0, follow: 0, system: 0 };
    yao_group.forEach(function (yao_g) {
      if (yao_unreadMap[yao_g.type] !== undefined) yao_unreadMap[yao_g.type] = Number(yao_g.unread) || 0;
    });

    const yao_unreadTotal = Object.keys(yao_unreadMap).reduce(function (yao_sum, yao_k) {
      return yao_sum + yao_unreadMap[yao_k];
    }, 0);

    return yao_ok(yao_res, '获取消息成功', {
      list: yao_rows,
      total: Number(yao_cnt[0].total) || 0,
      unread: yao_unreadTotal,
      unreadMap: yao_unreadMap,
      page: yao_page,
      size: yao_size
    });
  } catch (yao_err) {
    console.error('[消息查询失败]', yao_err.message);
    return yao_fail(yao_res, '获取消息失败：' + yao_err.message);
  }
}

// 标记单条已读（需登录）
async function yao_markRead(yao_req, yao_res) {
  const yao_id = parseInt(yao_req.params.id, 10);
  if (!yao_id) return yao_fail(yao_res, '缺少消息 id');
  try {
    const [yao_ret] = await yao_pool.query(
      'UPDATE yao_message SET yao_is_read = 1 WHERE yao_id = ? AND yao_user_id = ?',
      [yao_id, yao_req.yao_user.id]
    );
    if (!yao_ret.affectedRows) {
      const [yao_chk] = await yao_pool.query(
        'SELECT yao_id FROM yao_message WHERE yao_id = ? AND yao_user_id = ?',
        [yao_id, yao_req.yao_user.id]
      );
      if (!yao_chk.length) return yao_fail(yao_res, '消息不存在或不属于当前用户');
    }
    return yao_ok(yao_res, '已标记为已读', { id: yao_id });
  } catch (yao_err) {
    console.error('[消息已读失败]', yao_err.message);
    return yao_fail(yao_res, '标记已读失败');
  }
}

// 全部标为已读（需登录）
async function yao_markAllRead(yao_req, yao_res) {
  try {
    const [yao_ret] = await yao_pool.query(
      'UPDATE yao_message SET yao_is_read = 1 WHERE yao_user_id = ? AND yao_is_read = 0',
      [yao_req.yao_user.id]
    );
    return yao_ok(yao_res, '全部消息已标为已读', { changed: yao_ret.affectedRows });
  } catch (yao_err) {
    console.error('[全部已读失败]', yao_err.message);
    return yao_fail(yao_res, '全部已读失败');
  }
}

module.exports = { yao_messageList, yao_markRead, yao_markAllRead };
