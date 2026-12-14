/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 收藏数据模型
 */
const { query } = require('../config/db');

async function listByUser(userId) {
  return query(
    `SELECT f.id AS favoriteId, f.created_at AS favoritedAt,
            d.id, d.name, d.subtitle, d.price, d.kcal, d.protein, d.cover, d.summary,
            d.tags, d.rating, d.sales, c.name AS categoryName
     FROM pan__favorite f
     JOIN pan__dish d ON d.id = f.dish_id
     LEFT JOIN pan__category c ON c.id = d.category_id
     WHERE f.user_id = ? ORDER BY f.created_at DESC`,
    [userId]
  );
}

async function isFavorite(userId, dishId) {
  const rows = await query(
    'SELECT id FROM pan__favorite WHERE user_id = ? AND dish_id = ? LIMIT 1',
    [userId, dishId]
  );
  return rows.length > 0;
}

/** 收藏/取消收藏，返回最终状态 */
async function toggle(userId, dishId) {
  const rows = await query(
    'SELECT id FROM pan__favorite WHERE user_id = ? AND dish_id = ? LIMIT 1',
    [userId, dishId]
  );
  if (rows.length) {
    await query('DELETE FROM pan__favorite WHERE id = ?', [rows[0].id]);
    return { favorite: false };
  }
  await query('INSERT INTO pan__favorite (user_id, dish_id) VALUES (?,?)', [userId, dishId]);
  return { favorite: true };
}

module.exports = { listByUser, isFavorite, toggle };
