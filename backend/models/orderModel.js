/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 订单数据模型（下单使用事务，同步累加菜品销量）
 */
const { query, pool } = require('../config/db');

/** 我的订单：带明细 */
async function listByUser(userId) {
  const orders = await query(
    `SELECT id, order_no AS orderNo, total_amount AS totalAmount, item_count AS itemCount,
            status, remark, created_at AS createdAt
     FROM pan__order WHERE user_id = ? ORDER BY created_at DESC`,
    [userId]
  );
  if (!orders.length) return [];
  const ids = orders.map((o) => o.id);
  const placeholders = ids.map(() => '?').join(',');
  const items = await query(
    `SELECT id, order_id AS orderId, dish_id AS dishId, dish_name AS dishName, price, qty, kcal
     FROM pan__order_item WHERE order_id IN (${placeholders})`,
    ids
  );
  return orders.map((o) => ({ ...o, items: items.filter((i) => i.orderId === o.id) }));
}

/** 后台订单列表 */
async function adminList({ page, size, offset, kw, status }) {
  const where = ['1 = 1'];
  const params = [];
  if (kw) {
    where.push('(o.order_no LIKE ? OR u.username LIKE ? OR u.nickname LIKE ?)');
    const like = `%${kw}%`;
    params.push(like, like, like);
  }
  if (status) {
    where.push('o.status = ?');
    params.push(status);
  }
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const totalRows = await query(
    `SELECT COUNT(*) AS total FROM pan__order o LEFT JOIN pan__user u ON u.id = o.user_id ${whereSql}`,
    params
  );
  const rows = await query(
    `SELECT o.id, o.order_no AS orderNo, o.user_id AS userId, u.nickname,
            o.total_amount AS totalAmount, o.item_count AS itemCount, o.status,
            o.remark, o.created_at AS createdAt
     FROM pan__order o LEFT JOIN pan__user u ON u.id = o.user_id
     ${whereSql} ORDER BY o.created_at DESC LIMIT ? OFFSET ?`,
    [...params, size, offset]
  );
  return { total: totalRows[0].total, list: rows, page, size };
}

/** 下单：{ items: [{ dishId, qty }] } */
async function create(userId, items, remark = '') {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const ids = items.map((i) => Number(i.dishId));
    const placeholders = ids.map(() => '?').join(',');
    const [dishes] = await conn.execute(
      `SELECT id, name, price, kcal, status FROM pan__dish WHERE id IN (${placeholders})`,
      ids
    );
    const usable = items.filter((i) => dishes.some((d) => d.id === Number(i.dishId) && d.status === 1));
    if (!usable.length) throw new Error('所选菜品均已下架');

    let total = 0;
    let count = 0;
    const rows = usable.map((i) => {
      const dish = dishes.find((d) => d.id === Number(i.dishId));
      const qty = Math.max(1, Number(i.qty) || 1);
      total += Number(dish.price) * qty;
      count += qty;
      return [dish.id, dish.name, dish.price, qty, dish.kcal];
    });

    const orderNo = `LF${Date.now()}`;
    const [orderResult] = await conn.execute(
      'INSERT INTO pan__order (order_no, user_id, total_amount, item_count, status, remark) VALUES (?,?,?,?,?,?)',
      [orderNo, userId, total.toFixed(2), count, 'paid', remark]
    );
    const orderId = orderResult.insertId;
    for (const r of rows) {
      await conn.execute(
        'INSERT INTO pan__order_item (order_id, dish_id, dish_name, price, qty, kcal) VALUES (?,?,?,?,?,?)',
        [orderId, r[0], r[1], r[2], r[3], r[4]]
      );
      await conn.execute('UPDATE pan__dish SET sales = sales + ? WHERE id = ?', [r[3], r[0]]);
    }
    await conn.commit();
    return { id: orderId, orderNo, totalAmount: Number(total.toFixed(2)), itemCount: count };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function updateStatus(id, status) {
  const result = await query('UPDATE pan__order SET status = ? WHERE id = ?', [status, id]);
  return result.affectedRows;
}

async function remove(id) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute('DELETE FROM pan__order_item WHERE order_id = ?', [id]);
    const [result] = await conn.execute('DELETE FROM pan__order WHERE id = ?', [id]);
    await conn.commit();
    return result.affectedRows;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { listByUser, adminList, create, updateStatus, remove };
