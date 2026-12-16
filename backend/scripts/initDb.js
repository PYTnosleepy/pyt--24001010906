/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 云端数据库初始化脚本：读取 DB_* 环境变量并执行 sql/pan_lightfood.sql
 * 用法：在 backend/ 下执行  npm run init-db
 * 说明：SQL 内含 DROP/CREATE DATABASE，请确认目标库可被重置后再执行
 */
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function main() {
  const sqlFile = path.join(__dirname, '..', 'sql', 'pan_lightfood.sql');
  const sql = fs.readFileSync(sqlFile, 'utf8').replace(/^\\uFEFF/, '');

  const useSsl = String(process.env.DB_SSL || '').toLowerCase() === 'true';
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    ssl: useSsl
      ? { rejectUnauthorized: String(process.env.DB_SSL_REJECT_UNAUTHORIZED || 'true').toLowerCase() !== 'false' }
      : undefined,
    allowPublicKeyRetrieval: !useSsl,
    multipleStatements: true,
    charset: 'utf8mb4'
  });

  try {
    console.log(`[pan__init-db] 连接 ${process.env.DB_HOST}:${process.env.DB_PORT || 3306}，开始执行建库脚本…`);
    await connection.query(sql);
    const [rows] = await connection.query(
      `SELECT
         (SELECT COUNT(*) FROM pan_lightfood.pan__category)   AS category_count,
         (SELECT COUNT(*) FROM pan_lightfood.pan__dish)       AS dish_count,
         (SELECT COUNT(*) FROM pan_lightfood.pan__user)       AS user_count,
         (SELECT COUNT(*) FROM pan_lightfood.pan__order)      AS order_count,
         (SELECT COUNT(*) FROM pan_lightfood.pan__article)    AS article_count`
    );
    console.log('[pan__init-db] 完成，数据校验：', JSON.stringify(rows[0]));
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  console.error('[pan__init-db] 失败：', err.message);
  process.exit(1);
});
