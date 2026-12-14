/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 品牌内容数据模型（关于页、首页文案）
 */
const { query } = require('../config/db');

async function list(category) {
  if (category) {
    return query(
      `SELECT id, title, category, content, cover, created_at AS createdAt
       FROM pan__article WHERE status = 1 AND category = ? ORDER BY created_at DESC`,
      [category]
    );
  }
  return query(
    `SELECT id, title, category, content, cover, created_at AS createdAt
     FROM pan__article WHERE status = 1 ORDER BY created_at DESC`
  );
}

async function detail(id) {
  const rows = await query(
    `SELECT id, title, category, content, cover, created_at AS createdAt
     FROM pan__article WHERE id = ? AND status = 1 LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

module.exports = { list, detail };
