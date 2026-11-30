// 姓名：药恩祈 | 学号：24001010631 |
// 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
// 数据库控制器：提供数据库连接测试能力

const mysql = require('mysql2/promise');

// 测试 MySQL 连接：校验前端传入的用户名与密码是否可用
async function yuan_testDatabase(yuan_req, yuan_res) {
  const yuan_body = yuan_req.body || {};
  const yuan_user = yuan_body.user;
  const yuan_password = yuan_body.password;
  const yuan_host = yuan_body.host || 'localhost';

  if (!yuan_user || !yuan_password) {
    return yuan_res.json({ code: 1, msg: '用户名和密码不能为空', data: null });
  }

  let yuan_connection = null;
  try {
    yuan_connection = await mysql.createConnection({
      host: yuan_host,
      user: yuan_user,
      password: yuan_password,
      connectTimeout: 5000
    });

    const [yuan_rows] = await yuan_connection.query(
      'SELECT VERSION() AS version, USER() AS mysql_user'
    );

    const yuan_data = {
      host: yuan_host,
      user: yuan_user,
      version: yuan_rows[0].version,
      currentUser: yuan_rows[0].mysql_user
    };
    console.log('[数据库连接成功]', yuan_data);

    yuan_res.json({ code: 0, msg: '数据库连接成功', data: yuan_data });
  } catch (yuan_err) {
    console.error('[数据库连接失败]', yuan_err.message);
    yuan_res.json({ code: 1, msg: '数据库连接失败：' + yuan_err.message, data: null });
  } finally {
    if (yuan_connection) {
      try {
        await yuan_connection.end();
      } catch (yuan_closeErr) {
        console.error('[关闭数据库连接异常]', yuan_closeErr.message);
      }
    }
  }
}

module.exports = { yuan_testDatabase };
