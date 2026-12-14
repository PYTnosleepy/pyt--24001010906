/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 统一 JSON 响应格式：{ code, msg, data }
 */
function success(res, data = null, msg = 'ok') {
  return res.json({ code: 0, msg, data });
}

function fail(res, code = 1, msg = '操作失败', httpStatus = 200) {
  return res.status(httpStatus).json({ code, msg, data: null });
}

/** 包装异步控制器，统一把异常交给错误中间件 */
function wrap(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

/** 解析分页参数，默认第 1 页、每页 8 条，最大 100 条 */
function parsePage(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const size = Math.min(100, Math.max(1, Number(query.size) || 8));
  return { page, size, offset: (page - 1) * size };
}

module.exports = { success, fail, wrap, parsePage };
