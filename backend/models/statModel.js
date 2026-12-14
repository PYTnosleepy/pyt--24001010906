/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 仪表盘统计数据模型（图表数据全部来自数据库）
 */
const { query } = require('../config/db');

/** 顶部指标卡 */
async function summary() {
  const rows = await query(
    `SELECT
       (SELECT COUNT(*) FROM pan__dish) AS dishCount,
       (SELECT COUNT(*) FROM pan__category) AS categoryCount,
       (SELECT COUNT(*) FROM pan__user) AS userCount,
       (SELECT COUNT(*) FROM pan__order) AS orderCount,
       (SELECT IFNULL(SUM(total_amount), 0) FROM pan__order WHERE status <> 'cancelled') AS totalAmount,
       (SELECT IFNULL(ROUND(AVG(total_amount), 2), 0) FROM pan__order WHERE status <> 'cancelled') AS avgAmount,
       (SELECT COUNT(*) FROM pan__favorite) AS favoriteCount,
       (SELECT COUNT(*) FROM pan__comment) AS commentCount`
  );
  return rows[0];
}

/** 分类维度：菜品数量与销量 */
async function categoryStats() {
  return query(
    `SELECT c.name, COUNT(d.id) AS dishCount, IFNULL(SUM(d.sales), 0) AS salesSum
     FROM pan__category c LEFT JOIN pan__dish d ON d.category_id = c.id
     GROUP BY c.id, c.name ORDER BY c.sort_order ASC`
  );
}

/** 近 7 天订单量与营业额（没有订单的日期补 0，保证折线连续） */
async function dailyStats() {
  const rows = await query(
    `SELECT DATE_FORMAT(created_at, '%m-%d') AS day,
            COUNT(*) AS orderCount,
            IFNULL(SUM(total_amount), 0) AS amount
     FROM pan__order
     WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY DATE_FORMAT(created_at, '%m-%d')`
  );
  const map = new Map(rows.map((row) => [row.day, row]));
  const result = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const key = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const row = map.get(key);
    result.push({
      day: key,
      orderCount: row ? Number(row.orderCount) : 0,
      amount: row ? Number(row.amount) : 0
    });
  }
  return result;
}

/** 销量前 6 的菜品 */
async function topDishes() {
  return query(
    `SELECT d.name, d.sales, d.kcal, c.name AS categoryName
     FROM pan__dish d LEFT JOIN pan__category c ON c.id = d.category_id
     ORDER BY d.sales DESC LIMIT 6`
  );
}

/** 订单状态分布 */
async function statusStats() {
  return query(
    `SELECT status, COUNT(*) AS count FROM pan__order GROUP BY status`
  );
}

/** 一键汇总 */
async function overview() {
  const [summaryData, categoryData, dailyData, topData, statusData] = await Promise.all([
    summary(), categoryStats(), dailyStats(), topDishes(), statusStats()
  ]);
  return {
    summary: summaryData,
    categories: categoryData,
    daily: dailyData,
    topDishes: topData,
    orderStatus: statusData
  };
}

module.exports = { overview, summary, categoryStats, dailyStats, topDishes, statusStats };
