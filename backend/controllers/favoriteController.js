/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 收藏与订单控制器（均需登录）
 */
const favoriteModel = require('../models/favoriteModel');
const orderModel = require('../models/orderModel');
const { success, fail } = require('../utils/response');

/** GET /api/favorite/list */
async function favoriteList(req, res) {
  const list = await favoriteModel.listByUser(req.user.id);
  return success(res, { list, total: list.length });
}

/** GET /api/favorite/check?dishId=1 */
async function favoriteCheck(req, res) {
  const dishId = Number(req.query.dishId);
  if (!dishId) return fail(res, 400, '缺少参数 dishId');
  const favorite = await favoriteModel.isFavorite(req.user.id, dishId);
  return success(res, { favorite });
}

/** POST /api/favorite/toggle */
async function favoriteToggle(req, res) {
  const dishId = Number(req.body.dishId);
  if (!dishId) return fail(res, 400, '缺少参数 dishId');
  const data = await favoriteModel.toggle(req.user.id, dishId);
  return success(res, data, data.favorite ? '已加入收藏' : '已取消收藏');
}

/** GET /api/order/list */
async function orderList(req, res) {
  const list = await orderModel.listByUser(req.user.id);
  return success(res, { list, total: list.length });
}

/** POST /api/order/add */
async function orderAdd(req, res) {
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  if (!items.length) return fail(res, 400, '购物车为空，请先选择菜品');
  const data = await orderModel.create(req.user.id, items, (req.body.remark || '').slice(0, 255));
  return success(res, data, '下单成功');
}

module.exports = { favoriteList, favoriteCheck, favoriteToggle, orderList, orderAdd };
