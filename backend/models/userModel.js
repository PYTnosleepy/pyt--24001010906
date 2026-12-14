/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 用户数据模型（密码使用 bcrypt 加密存储）
 */
const bcrypt = require('bcryptjs');
const { query } = require('../config/db');

const PUBLIC_FIELDS = `id, username, nickname, phone, email, avatar, role, status,
  created_at AS createdAt, last_login AS lastLogin`;

async function findByUsername(username) {
  const rows = await query('SELECT * FROM pan__user WHERE username = ? LIMIT 1', [username]);
  return rows[0] || null;
}

async function findById(id) {
  const rows = await query(`SELECT ${PUBLIC_FIELDS} FROM pan__user WHERE id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

async function create({ username, password, nickname, phone, email }) {
  const hash = await bcrypt.hash(password, 10);
  const result = await query(
    'INSERT INTO pan__user (username, password, nickname, phone, email, avatar, role, status) VALUES (?,?,?,?,?,?,?,?)',
    [username, hash, nickname || username, phone || '', email || '',
      'images/avatar-default.svg', 'user', 1]
  );
  return result.insertId;
}

async function verifyPassword(plain, hashed) {
  return bcrypt.compare(plain, hashed);
}

async function touchLogin(id) {
  await query('UPDATE pan__user SET last_login = NOW() WHERE id = ?', [id]);
}

async function updateProfile(id, { nickname, phone, email, avatar }) {
  const result = await query(
    'UPDATE pan__user SET nickname = ?, phone = ?, email = ?, avatar = ? WHERE id = ?',
    [nickname, phone || '', email || '', avatar || 'images/avatar-default.svg', id]
  );
  return result.affectedRows;
}

async function adminList({ page, size, offset, kw }) {
  const where = ['1 = 1'];
  const params = [];
  if (kw) {
    where.push('(username LIKE ? OR nickname LIKE ? OR phone LIKE ?)');
    const like = `%${kw}%`;
    params.push(like, like, like);
  }
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const totalRows = await query(`SELECT COUNT(*) AS total FROM pan__user ${whereSql}`, params);
  const rows = await query(
    `SELECT ${PUBLIC_FIELDS} FROM pan__user ${whereSql} ORDER BY id ASC LIMIT ? OFFSET ?`,
    [...params, size, offset]
  );
  return { total: totalRows[0].total, list: rows, page, size };
}

async function adminUpdate(id, { nickname, phone, email, role, status }) {
  const result = await query(
    'UPDATE pan__user SET nickname = ?, phone = ?, email = ?, role = ?, status = ? WHERE id = ?',
    [nickname, phone || '', email || '', role || 'user', status === undefined ? 1 : status, id]
  );
  return result.affectedRows;
}

async function adminCreate({ username, password, nickname, phone, email, role }) {
  const hash = await bcrypt.hash(password || '123456', 10);
  const result = await query(
    'INSERT INTO pan__user (username, password, nickname, phone, email, avatar, role, status) VALUES (?,?,?,?,?,?,?,1)',
    [username, hash, nickname || username, phone || '', email || '',
      'images/avatar-default.svg', role || 'user']
  );
  return result.insertId;
}

async function remove(id) {
  const result = await query('DELETE FROM pan__user WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = {
  findByUsername, findById, create, verifyPassword, touchLogin,
  updateProfile, adminList, adminUpdate, adminCreate, remove
};
