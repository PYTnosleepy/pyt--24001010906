/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 前台菜品 / 分类 / 内容 / 评价控制器
 */
const dishModel = require('../models/dishModel');
const categoryModel = require('../models/categoryModel');
const articleModel = require('../models/articleModel');
const commentModel = require('../models/commentModel');
const { success, fail, parsePage } = require('../utils/response');

/** GET /api/dish/list */
async function dishList(req, res) {
  const { page, size, offset } = parsePage(req.query);
  const data = await dishModel.list({
    page, size, offset,
    categoryId: req.query.categoryId || '',
    kw: req.query.kw || '',
    status: req.query.includeOff === '1' ? undefined : 1
  });
  return success(res, data);
}

/** GET /api/dish/detail?id=1 */
async function dishDetail(req, res) {
  const id = Number(req.query.id);
  if (!id) return fail(res, 400, '缺少参数 id');
  const dish = await dishModel.detail(id);
  if (!dish) return fail(res, 404, '菜品不存在');
  const [related, comments] = await Promise.all([
    dishModel.related(dish.categoryId, dish.id, 3),
    commentModel.listByDish(dish.id)
  ]);
  return success(res, { dish, related, comments, commentCount: comments.length });
}

/** GET /api/dish/search?kw=沙拉&page=1 */
async function dishSearch(req, res) {
  const kw = (req.query.kw || '').trim();
  const { page, size, offset } = parsePage(req.query);
  if (!kw) return success(res, { total: 0, list: [], page, size }, '请输入关键词');
  const data = await dishModel.search({ page, size, offset, kw });
  return success(res, data);
}

/** GET /api/dish/recommend?limit=6 */
async function dishRecommend(req, res) {
  const limit = Math.min(12, Number(req.query.limit) || 6);
  const list = await dishModel.recommend(limit);
  return success(res, { list });
}

/** GET /api/category/list */
async function categoryList(req, res) {
  const list = await categoryModel.list();
  return success(res, { list });
}

/** GET /api/article/list?category=story */
async function articleList(req, res) {
  const list = await articleModel.list(req.query.category || '');
  return success(res, { list });
}

/** GET /api/article/detail?id=1 */
async function articleDetail(req, res) {
  const id = Number(req.query.id);
  if (!id) return fail(res, 400, '缺少参数 id');
  const article = await articleModel.detail(id);
  if (!article) return fail(res, 404, '内容不存在');
  return success(res, { article });
}

/** GET /api/comment/list?dishId=1 */
async function commentList(req, res) {
  const dishId = Number(req.query.dishId);
  if (!dishId) return fail(res, 400, '缺少参数 dishId');
  const list = await commentModel.listByDish(dishId);
  return success(res, { list });
}

/** POST /api/comment/add（需登录） */
async function commentAdd(req, res) {
  const dishId = Number(req.body.dishId);
  const content = (req.body.content || '').trim();
  if (!dishId) return fail(res, 400, '缺少参数 dishId');
  if (content.length < 5) return fail(res, 400, '评价内容至少 5 个字');
  const id = await commentModel.add(dishId, req.user.id, req.user.nickname, content, req.body.rating);
  return success(res, { id }, '评价发布成功');
}

module.exports = {
  dishList, dishDetail, dishSearch, dishRecommend,
  categoryList, articleList, articleDetail, commentList, commentAdd
};
