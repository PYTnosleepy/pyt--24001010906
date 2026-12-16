/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 数据库连接池（MySQL，读取 backend/.env 中的 DB_* 变量）
 */
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

/* 云端数据库（如 TiDB Cloud / Aiven）通常要求 SSL，可用 DB_SSL=true 开启 */
const useSsl = String(process.env.DB_SSL || '').toLowerCase() === 'true';
const ssl = useSsl
  ? { rejectUnauthorized: String(process.env.DB_SSL_REJECT_UNAUTHORIZED || 'true').toLowerCase() !== 'false' }
  : undefined;

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pan_lightfood',
  ssl: ssl,
  allowPublicKeyRetrieval: !useSsl,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  dateStrings: true
});

/**
 * 执行查询，统一走连接池
 * @param {string} sql SQL 语句（使用 ? 占位符）
 * @param {Array} params 参数数组
 */
async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

module.exports = { pool, query };
