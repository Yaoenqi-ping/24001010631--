// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 用途：执行 backend/sql/yao_init.sql，一键建库建表并写入测试数据

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

(async () => {
  let yao_conn = null;
  try {
    const yao_sql = fs.readFileSync(path.join(__dirname, '..', 'sql', 'yao_init.sql'), 'utf8');
    yao_conn = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      multipleStatements: true,
      charset: 'utf8mb4'
    });
    await yao_conn.query(yao_sql);
    console.log('[初始化成功] 数据库 yao_netease_music 已重建并写入测试数据');
  } catch (yao_err) {
    console.error('[初始化失败]', yao_err.message);
    process.exitCode = 1;
  } finally {
    if (yao_conn) await yao_conn.end();
  }
})();
