/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 后台管理接口路由：全部要求管理员登录（未登录返回 401）
 */
const express = require('express');
const adminController = require('../controllers/adminController');
const { authRequired, adminRequired } = require('../middleware/auth');
const { wrap } = require('../utils/response');

const router = express.Router();

router.use(authRequired, adminRequired);

/* 菜品 */
router.get('/dish', wrap(adminController.dishList));
router.post('/dish', wrap(adminController.dishCreate));
router.put('/dish/:id', wrap(adminController.dishUpdate));
router.delete('/dish/:id', wrap(adminController.dishRemove));

/* 分类 */
router.get('/category', wrap(adminController.categoryList));
router.post('/category', wrap(adminController.categoryCreate));
router.put('/category/:id', wrap(adminController.categoryUpdate));
router.delete('/category/:id', wrap(adminController.categoryRemove));

/* 用户 */
router.get('/user', wrap(adminController.userList));
router.post('/user', wrap(adminController.userCreate));
router.put('/user/:id', wrap(adminController.userUpdate));
router.delete('/user/:id', wrap(adminController.userRemove));

/* 订单 */
router.get('/order', wrap(adminController.orderList));
router.put('/order/:id/status', wrap(adminController.orderStatus));
router.delete('/order/:id', wrap(adminController.orderRemove));

/* 评价 */
router.get('/comment', wrap(adminController.commentList));
router.delete('/comment/:id', wrap(adminController.commentRemove));

/* 仪表盘 */
router.get('/stat/overview', wrap(adminController.statOverview));

module.exports = router;
