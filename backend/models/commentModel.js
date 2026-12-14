/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 评价数据模型
 */
const { query } = require('../config/db');

async function listByDish(dishId) {
  return query(
    `SELECT id, nickname, content, rating, created_at AS createdAt
     FROM pan__comment WHERE dish_id = ? ORDER BY created_at DESC`,
    [dishId]
  );
}

async function add(dishId, userId, nickname, content, rating) {
  const result = await query(
    'INSERT INTO pan__comment (dish_id, user_id, nickname, content, rating) VALUES (?,?,?,?,?)',
    [dishId, userId, nickname, content, Math.min(5, Math.max(1, Number(rating) || 5))]
  );
  return result.insertId;
}

async function adminList({ page, size, offset, kw }) {
  const where = ['1 = 1'];
  const params = [];
  if (kw) {
    where.push('(m.content LIKE ? OR m.nickname LIKE ? OR d.name LIKE ?)');
    const like = `%${kw}%`;
    params.push(like, like, like);
  }
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const totalRows = await query(
    `SELECT COUNT(*) AS total FROM pan__comment m JOIN pan__dish d ON d.id = m.dish_id ${whereSql}`,
    params
  );
  const rows = await query(
    `SELECT m.id, m.dish_id AS dishId, d.name AS dishName, m.nickname, m.content,
            m.rating, m.created_at AS createdAt
     FROM pan__comment m JOIN pan__dish d ON d.id = m.dish_id
     ${whereSql} ORDER BY m.created_at DESC LIMIT ? OFFSET ?`,
    [...params, size, offset]
  );
  return { total: totalRows[0].total, list: rows, page, size };
}

async function remove(id) {
  const result = await query('DELETE FROM pan__comment WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = { listByDish, add, adminList, remove };
