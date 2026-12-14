/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 登录态校验：解析 Authorization: Bearer <token>
 */
const jwt = require('jsonwebtoken');
const { fail } = require('../utils/response');

const SECRET = process.env.JWT_SECRET || 'pan_lightfood_secret';

function signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role, nickname: user.nickname },
    SECRET,
    { expiresIn: '7d' }
  );
}

/** 必须登录 */
function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    return fail(res, 401, '未登录或登录已失效', 401);
  }
  try {
    req.user = jwt.verify(token, SECRET);
    return next();
  } catch (err) {
    return fail(res, 401, '未登录或登录已失效', 401);
  }
}

/** 必须是管理员 */
function adminRequired(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return fail(res, 403, '没有管理权限', 403);
  }
  return next();
}

module.exports = { signToken, authRequired, adminRequired };
