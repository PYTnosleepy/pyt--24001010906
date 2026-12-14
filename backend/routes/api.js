/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 前台接口路由（统一 /api 前缀）
 */
const express = require('express');
const dishController = require('../controllers/dishController');
const userController = require('../controllers/userController');
const favoriteController = require('../controllers/favoriteController');
const aiController = require('../controllers/aiController');
const { authRequired } = require('../middleware/auth');
const { wrap } = require('../utils/response');

const router = express.Router();

/* 菜品与内容 */
router.get('/dish/list', wrap(dishController.dishList));
router.get('/dish/detail', wrap(dishController.dishDetail));
router.get('/dish/search', wrap(dishController.dishSearch));
router.get('/dish/recommend', wrap(dishController.dishRecommend));
router.get('/category/list', wrap(dishController.categoryList));
router.get('/article/list', wrap(dishController.articleList));
router.get('/article/detail', wrap(dishController.articleDetail));
router.get('/comment/list', wrap(dishController.commentList));
router.post('/comment/add', authRequired, wrap(dishController.commentAdd));

/* 用户 */
router.post('/user/register', wrap(userController.register));
router.post('/user/login', wrap(userController.login));
router.get('/user/info', authRequired, wrap(userController.info));
router.put('/user/info', authRequired, wrap(userController.updateInfo));

/* 收藏 */
router.get('/favorite/list', authRequired, wrap(favoriteController.favoriteList));
router.get('/favorite/check', authRequired, wrap(favoriteController.favoriteCheck));
router.post('/favorite/toggle', authRequired, wrap(favoriteController.favoriteToggle));

/* 订单 */
router.get('/order/list', authRequired, wrap(favoriteController.orderList));
router.post('/order/add', authRequired, wrap(favoriteController.orderAdd));

/* AI 营养师 */
router.post('/ai/chat', wrap(aiController.chat));

module.exports = router;
