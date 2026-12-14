/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 后台管理控制器：菜品 / 分类 / 用户 / 订单 / 评价 的增删改查 + 仪表盘统计
 * 全部接口都需要管理员 token
 */
const dishModel = require('../models/dishModel');
const categoryModel = require('../models/categoryModel');
const userModel = require('../models/userModel');
const orderModel = require('../models/orderModel');
const commentModel = require('../models/commentModel');
const statModel = require('../models/statModel');
const { success, fail, parsePage } = require('../utils/response');

/* ---------------- 菜品 ---------------- */
async function dishList(req, res) {
  const { page, size, offset } = parsePage(req.query);
  const data = await dishModel.list({
    page, size, offset,
    categoryId: req.query.categoryId || '',
    kw: req.query.kw || '',
    status: req.query.status
  });
  return success(res, data);
}

function pickDish(body) {
  return {
    categoryId: Number(body.categoryId),
    name: (body.name || '').trim(),
    subtitle: body.subtitle || '',
    price: Number(body.price) || 0,
    kcal: Number(body.kcal) || 0,
    protein: Number(body.protein) || 0,
    fat: Number(body.fat) || 0,
    carbs: Number(body.carbs) || 0,
    fiber: Number(body.fiber) || 0,
    weight: Number(body.weight) || 0,
    tags: body.tags || '',
    cover: body.cover || 'images/dish-01.svg',
    summary: body.summary || '',
    detail: body.detail || '',
    ingredients: body.ingredients || '',
    status: body.status === undefined ? 1 : Number(body.status),
    isRecommend: body.isRecommend === undefined ? 0 : Number(body.isRecommend),
    rating: Number(body.rating) || 5
  };
}

async function dishCreate(req, res) {
  const payload = pickDish(req.body);
  if (!payload.name) return fail(res, 400, '菜品名称不能为空');
  if (!payload.categoryId) return fail(res, 400, '请选择分类');
  if (payload.price <= 0) return fail(res, 400, '价格必须大于 0');
  const id = await dishModel.create(payload);
  return success(res, { id }, '菜品已新增');
}

async function dishUpdate(req, res) {
  const id = Number(req.params.id);
  if (!id) return fail(res, 400, '缺少菜品 id');
  const payload = pickDish(req.body);
  if (!payload.name) return fail(res, 400, '菜品名称不能为空');
  const affected = await dishModel.update(id, payload);
  if (!affected) return fail(res, 404, '菜品不存在');
  return success(res, { id }, '菜品已更新');
}

async function dishRemove(req, res) {
  const id = Number(req.params.id);
  if (!id) return fail(res, 400, '缺少菜品 id');
  try {
    const affected = await dishModel.remove(id);
    if (!affected) return fail(res, 404, '菜品不存在');
    return success(res, { id }, '菜品已删除');
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') return fail(res, 409, '该菜品已被订单引用，不能删除');
    throw err;
  }
}

/* ---------------- 分类 ---------------- */
async function categoryList(req, res) {
  const { page, size, offset } = parsePage(req.query);
  const data = await categoryModel.adminList({ page, size, offset, kw: req.query.kw || '' });
  return success(res, data);
}

async function categoryCreate(req, res) {
  const name = (req.body.name || '').trim();
  if (!name) return fail(res, 400, '分类名称不能为空');
  const id = await categoryModel.create({
    name,
    slug: req.body.slug || '',
    icon: req.body.icon || 'leaf',
    summary: req.body.summary || '',
    sortOrder: Number(req.body.sortOrder) || 0,
    status: req.body.status === undefined ? 1 : Number(req.body.status)
  });
  return success(res, { id }, '分类已新增');
}

async function categoryUpdate(req, res) {
  const id = Number(req.params.id);
  const name = (req.body.name || '').trim();
  if (!id) return fail(res, 400, '缺少分类 id');
  if (!name) return fail(res, 400, '分类名称不能为空');
  const affected = await categoryModel.update(id, {
    name,
    slug: req.body.slug || '',
    icon: req.body.icon || 'leaf',
    summary: req.body.summary || '',
    sortOrder: Number(req.body.sortOrder) || 0,
    status: req.body.status === undefined ? 1 : Number(req.body.status)
  });
  if (!affected) return fail(res, 404, '分类不存在');
  return success(res, { id }, '分类已更新');
}

async function categoryRemove(req, res) {
  const id = Number(req.params.id);
  if (!id) return fail(res, 400, '缺少分类 id');
  try {
    const affected = await categoryModel.remove(id);
    if (!affected) return fail(res, 404, '分类不存在');
    return success(res, { id }, '分类已删除');
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') return fail(res, 409, '该分类下仍有菜品，不能删除');
    throw err;
  }
}

/* ---------------- 用户 ---------------- */
async function userList(req, res) {
  const { page, size, offset } = parsePage(req.query);
  const data = await userModel.adminList({ page, size, offset, kw: req.query.kw || '' });
  return success(res, data);
}

async function userCreate(req, res) {
  const username = (req.body.username || '').trim();
  const password = req.body.password || '123456';
  if (!/^[a-zA-Z][a-zA-Z0-9_]{3,19}$/.test(username)) return fail(res, 400, '用户名格式不正确');
  if (String(password).length < 6) return fail(res, 400, '密码至少 6 位');
  const exists = await userModel.findByUsername(username);
  if (exists) return fail(res, 409, '用户名已存在');
  const id = await userModel.adminCreate({
    username, password,
    nickname: req.body.nickname || username,
    phone: req.body.phone || '',
    email: req.body.email || '',
    role: req.body.role === 'admin' ? 'admin' : 'user'
  });
  return success(res, { id }, '用户已新增');
}

async function userUpdate(req, res) {
  const id = Number(req.params.id);
  if (!id) return fail(res, 400, '缺少用户 id');
  const affected = await userModel.adminUpdate(id, {
    nickname: req.body.nickname || '',
    phone: req.body.phone || '',
    email: req.body.email || '',
    role: req.body.role === 'admin' ? 'admin' : 'user',
    status: req.body.status === undefined ? 1 : Number(req.body.status)
  });
  if (!affected) return fail(res, 404, '用户不存在');
  return success(res, { id }, '用户已更新');
}

async function userRemove(req, res) {
  const id = Number(req.params.id);
  if (!id) return fail(res, 400, '缺少用户 id');
  if (id === req.user.id) return fail(res, 400, '不能删除当前登录账号');
  try {
    const affected = await userModel.remove(id);
    if (!affected) return fail(res, 404, '用户不存在');
    return success(res, { id }, '用户已删除');
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') return fail(res, 409, '该用户已有订单，不能删除');
    throw err;
  }
}

/* ---------------- 订单 ---------------- */
async function orderList(req, res) {
  const { page, size, offset } = parsePage(req.query);
  const data = await orderModel.adminList({
    page, size, offset, kw: req.query.kw || '', status: req.query.status || ''
  });
  return success(res, data);
}

async function orderStatus(req, res) {
  const id = Number(req.params.id);
  const status = req.body.status;
  if (!['paid', 'finished', 'cancelled'].includes(status)) return fail(res, 400, '订单状态不合法');
  const affected = await orderModel.updateStatus(id, status);
  if (!affected) return fail(res, 404, '订单不存在');
  return success(res, { id, status }, '订单状态已更新');
}

async function orderRemove(req, res) {
  const id = Number(req.params.id);
  const affected = await orderModel.remove(id);
  if (!affected) return fail(res, 404, '订单不存在');
  return success(res, { id }, '订单已删除');
}

/* ---------------- 评价 ---------------- */
async function commentList(req, res) {
  const { page, size, offset } = parsePage(req.query);
  const data = await commentModel.adminList({ page, size, offset, kw: req.query.kw || '' });
  return success(res, data);
}

async function commentRemove(req, res) {
  const id = Number(req.params.id);
  const affected = await commentModel.remove(id);
  if (!affected) return fail(res, 404, '评价不存在');
  return success(res, { id }, '评价已删除');
}

/* ---------------- 仪表盘 ---------------- */
async function statOverview(req, res) {
  const data = await statModel.overview();
  return success(res, data);
}

module.exports = {
  dishList, dishCreate, dishUpdate, dishRemove,
  categoryList, categoryCreate, categoryUpdate, categoryRemove,
  userList, userCreate, userUpdate, userRemove,
  orderList, orderStatus, orderRemove,
  commentList, commentRemove,
  statOverview
};
