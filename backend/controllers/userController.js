/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 用户控制器：注册、登录、个人信息
 */
const userModel = require('../models/userModel');
const { success, fail } = require('../utils/response');
const { signToken } = require('../middleware/auth');

const USERNAME_RE = /^[a-zA-Z][a-zA-Z0-9_]{3,19}$/;
const PHONE_RE = /^1[3-9]\d{9}$/;
const EMAIL_RE = /^[\w.+-]+@[\w-]+\.[\w.-]+$/;

/** POST /api/user/register */
async function register(req, res) {
  const username = (req.body.username || '').trim();
  const password = req.body.password || '';
  const { nickname = '', phone = '', email = '' } = req.body;

  if (!USERNAME_RE.test(username)) {
    return fail(res, 400, '用户名需以字母开头，4-20 位字母数字下划线');
  }
  if (String(password).length < 6 || String(password).length > 20) {
    return fail(res, 400, '密码长度需在 6-20 位之间');
  }
  if (phone && !PHONE_RE.test(phone)) {
    return fail(res, 400, '手机号格式不正确');
  }
  if (email && !EMAIL_RE.test(email)) {
    return fail(res, 400, '邮箱格式不正确');
  }
  const exists = await userModel.findByUsername(username);
  if (exists) return fail(res, 409, '用户名已被注册');

  const id = await userModel.create({ username, password, nickname, phone, email });
  const user = await userModel.findById(id);
  const token = signToken(user);
  return success(res, { token, user }, '注册成功');
}

/** POST /api/user/login */
async function login(req, res) {
  const username = (req.body.username || '').trim();
  const password = req.body.password || '';
  if (!username || !password) return fail(res, 400, '请输入用户名和密码');

  const user = await userModel.findByUsername(username);
  if (!user) return fail(res, 401, '用户名或密码错误');
  if (user.status !== 1) return fail(res, 403, '该账号已被禁用');
  const ok = await userModel.verifyPassword(String(password), user.password);
  if (!ok) return fail(res, 401, '用户名或密码错误');

  await userModel.touchLogin(user.id);
  const safeUser = await userModel.findById(user.id);
  const token = signToken(safeUser);
  return success(res, { token, user: safeUser }, '登录成功');
}

/** GET /api/user/info（需登录） */
async function info(req, res) {
  const user = await userModel.findById(req.user.id);
  if (!user) return fail(res, 401, '用户不存在');
  return success(res, { user });
}

/** PUT /api/user/info（需登录） */
async function updateInfo(req, res) {
  const { nickname = '', phone = '', email = '', avatar = '' } = req.body;
  if (!nickname.trim()) return fail(res, 400, '昵称不能为空');
  if (phone && !PHONE_RE.test(phone)) return fail(res, 400, '手机号格式不正确');
  if (email && !EMAIL_RE.test(email)) return fail(res, 400, '邮箱格式不正确');
  await userModel.updateProfile(req.user.id, { nickname: nickname.trim(), phone, email, avatar });
  const user = await userModel.findById(req.user.id);
  return success(res, { user }, '资料已更新');
}

module.exports = { register, login, info, updateInfo };
