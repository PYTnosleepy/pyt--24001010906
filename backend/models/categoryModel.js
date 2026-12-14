/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 分类数据模型
 */
const { query } = require('../config/db');

async function list() {
  return query(
    `SELECT c.id, c.name, c.slug, c.icon, c.summary, c.sort_order AS sortOrder, c.status,
            (SELECT COUNT(*) FROM pan__dish d WHERE d.category_id = c.id AND d.status = 1) AS dishCount
     FROM pan__category c
     WHERE c.status = 1
     ORDER BY c.sort_order ASC, c.id ASC`
  );
}

async function adminList({ page, size, offset, kw }) {
  const where = ['1 = 1'];
  const params = [];
  if (kw) {
    where.push('(c.name LIKE ? OR c.slug LIKE ?)');
    params.push(`%${kw}%`, `%${kw}%`);
  }
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const totalRows = await query(`SELECT COUNT(*) AS total FROM pan__category c ${whereSql}`, params);
  const rows = await query(
    `SELECT c.id, c.name, c.slug, c.icon, c.summary, c.sort_order AS sortOrder, c.status,
            c.created_at AS createdAt,
            (SELECT COUNT(*) FROM pan__dish d WHERE d.category_id = c.id) AS dishCount
     FROM pan__category c ${whereSql}
     ORDER BY c.sort_order ASC, c.id ASC LIMIT ? OFFSET ?`,
    [...params, size, offset]
  );
  return { total: totalRows[0].total, list: rows, page, size };
}

async function create(payload) {
  const result = await query(
    'INSERT INTO pan__category (name, slug, icon, summary, sort_order, status) VALUES (?,?,?,?,?,?)',
    [payload.name, payload.slug || '', payload.icon || 'leaf', payload.summary || '',
      payload.sortOrder || 0, payload.status === undefined ? 1 : payload.status]
  );
  return result.insertId;
}

async function update(id, payload) {
  const result = await query(
    'UPDATE pan__category SET name = ?, slug = ?, icon = ?, summary = ?, sort_order = ?, status = ? WHERE id = ?',
    [payload.name, payload.slug || '', payload.icon || 'leaf', payload.summary || '',
      payload.sortOrder || 0, payload.status === undefined ? 1 : payload.status, id]
  );
  return result.affectedRows;
}

async function remove(id) {
  const result = await query('DELETE FROM pan__category WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = { list, adminList, create, update, remove };
