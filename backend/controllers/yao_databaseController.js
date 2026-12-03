// 姓名：药恩祈 | 学号：24001010631 |
// 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
// 数据库控制器：提供数据库连接测试能力

const mysql = require('mysql2/promise');

// 测试 MySQL 连接：校验前端传入的用户名与密码是否可用
async function yao_testDatabase(yao_req, yao_res) {
  const yao_body = yao_req.body || {};
  const yao_user = yao_body.user;
  const yao_password = yao_body.password;
  const yao_host = yao_body.host || 'localhost';

  if (!yao_user || !yao_password) {
    return yao_res.json({ code: 1, msg: '用户名和密码不能为空', data: null });
  }

  let yao_connection = null;
  try {
    yao_connection = await mysql.createConnection({
      host: yao_host,
      user: yao_user,
      password: yao_password,
      connectTimeout: 5000
    });

    const [yao_rows] = await yao_connection.query(
      'SELECT VERSION() AS version, USER() AS mysql_user'
    );

    const yao_data = {
      host: yao_host,
      user: yao_user,
      version: yao_rows[0].version,
      currentUser: yao_rows[0].mysql_user
    };
    console.log('[数据库连接成功]', yao_data);

    yao_res.json({ code: 0, msg: '数据库连接成功', data: yao_data });
  } catch (yao_err) {
    console.error('[数据库连接失败]', yao_err.message);
    yao_res.json({ code: 1, msg: '数据库连接失败：' + yao_err.message, data: null });
  } finally {
    if (yao_connection) {
      try {
        await yao_connection.end();
      } catch (yao_closeErr) {
        console.error('[关闭数据库连接异常]', yao_closeErr.message);
      }
    }
  }
}

module.exports = { yao_testDatabase };
