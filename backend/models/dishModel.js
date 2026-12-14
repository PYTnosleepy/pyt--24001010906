/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 菜品数据模型
 */
const { query } = require('../config/db');

const BASE_FIELDS = `d.id, d.category_id AS categoryId, c.name AS categoryName, d.name, d.subtitle,
  d.price, d.kcal, d.protein, d.fat, d.carbs, d.fiber, d.weight, d.tags, d.cover,
  d.summary, d.detail, d.ingredients, d.status, d.is_recommend AS isRecommend,
  d.sales, d.rating, d.created_at AS createdAt, d.updated_at AS updatedAt`;

/** 分页列表，可按分类与关键词过滤 */
async function list({ page, size, offset, categoryId, kw, status }) {
  const where = ['1 = 1'];
  const params = [];
  if (categoryId) {
    where.push('d.category_id = ?');
    params.push(categoryId);
  }
  if (kw) {
    where.push('(d.name LIKE ? OR d.tags LIKE ? OR d.summary LIKE ?)');
    const like = `%${kw}%`;
    params.push(like, like, like);
  }
  if (status !== undefined && status !== '') {
    where.push('d.status = ?');
    params.push(status);
  }
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const totalRows = await query(
    `SELECT COUNT(*) AS total FROM pan__dish d ${whereSql}`,
    params
  );
  const rows = await query(
    `SELECT ${BASE_FIELDS} FROM pan__dish d
     LEFT JOIN pan__category c ON c.id = d.category_id
     ${whereSql} ORDER BY d.id ASC LIMIT ? OFFSET ?`,
    [...params, size, offset]
  );
  return { total: totalRows[0].total, list: rows, page, size };
}

/** 按 id 查详情 */
async function detail(id) {
  const rows = await query(
    `SELECT ${BASE_FIELDS}, c.summary AS categorySummary FROM pan__dish d
     LEFT JOIN pan__category c ON c.id = d.category_id
     WHERE d.id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

/** 关键词搜索（名称、标签、简介、食材、分类名） */
async function search({ page, size, offset, kw }) {
  const like = `%${kw}%`;
  const where = `d.status = 1 AND (d.name LIKE ? OR d.tags LIKE ? OR d.summary LIKE ?
                 OR d.ingredients LIKE ? OR c.name LIKE ?)`;
  const totalRows = await query(
    `SELECT COUNT(*) AS total FROM pan__dish d
     LEFT JOIN pan__category c ON c.id = d.category_id
     WHERE ${where}`,
    [like, like, like, like, like]
  );
  const rows = await query(
    `SELECT ${BASE_FIELDS} FROM pan__dish d
     LEFT JOIN pan__category c ON c.id = d.category_id
     WHERE ${where}
     ORDER BY d.sales DESC LIMIT ? OFFSET ?`,
    [like, like, like, like, like, size, offset]
  );
  return { total: totalRows[0].total, list: rows, page, size };
}

/** 首页推荐 */
async function recommend(limit = 6) {
  return query(
    `SELECT ${BASE_FIELDS} FROM pan__dish d
     LEFT JOIN pan__category c ON c.id = d.category_id
     WHERE d.status = 1 AND d.is_recommend = 1
     ORDER BY d.sales DESC LIMIT ?`,
    [limit]
  );
}

/** 详情页相关推荐 */
async function related(categoryId, excludeId, limit = 3) {
  return query(
    `SELECT ${BASE_FIELDS} FROM pan__dish d
     LEFT JOIN pan__category c ON c.id = d.category_id
     WHERE d.category_id = ? AND d.id <> ? AND d.status = 1
     ORDER BY d.sales DESC LIMIT ?`,
    [categoryId, excludeId, limit]
  );
}

async function create(payload) {
  const result = await query(
    `INSERT INTO pan__dish
      (category_id, name, subtitle, price, kcal, protein, fat, carbs, fiber, weight,
       tags, cover, summary, detail, ingredients, status, is_recommend, sales, rating)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      payload.categoryId, payload.name, payload.subtitle || '', payload.price, payload.kcal || 0,
      payload.protein || 0, payload.fat || 0, payload.carbs || 0, payload.fiber || 0,
      payload.weight || 0, payload.tags || '', payload.cover || 'images/dish-01.svg',
      payload.summary || '', payload.detail || '', payload.ingredients || '',
      payload.status === undefined ? 1 : payload.status,
      payload.isRecommend === undefined ? 0 : payload.isRecommend,
      payload.sales || 0, payload.rating || 5.0
    ]
  );
  return result.insertId;
}

async function update(id, payload) {
  const result = await query(
    `UPDATE pan__dish SET category_id = ?, name = ?, subtitle = ?, price = ?, kcal = ?,
      protein = ?, fat = ?, carbs = ?, fiber = ?, weight = ?, tags = ?, cover = ?,
      summary = ?, detail = ?, ingredients = ?, status = ?, is_recommend = ?, rating = ?
     WHERE id = ?`,
    [
      payload.categoryId, payload.name, payload.subtitle || '', payload.price, payload.kcal || 0,
      payload.protein || 0, payload.fat || 0, payload.carbs || 0, payload.fiber || 0,
      payload.weight || 0, payload.tags || '', payload.cover || 'images/dish-01.svg',
      payload.summary || '', payload.detail || '', payload.ingredients || '',
      payload.status === undefined ? 1 : payload.status,
      payload.isRecommend === undefined ? 0 : payload.isRecommend,
      payload.rating || 5.0, id
    ]
  );
  return result.affectedRows;
}

async function remove(id) {
  const result = await query('DELETE FROM pan__dish WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = { list, detail, search, recommend, related, create, update, remove };
