/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 404 与全局异常处理
 */
function notFound(req, res) {
  res.status(404).json({ code: 404, msg: `接口不存在：${req.method} ${req.originalUrl}`, data: null });
}

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error('[pan__error]', req.method, req.originalUrl, err);
  const code = err.statusCode || 500;
  res.status(code).json({
    code,
    msg: err.message || '服务器内部错误',
    data: null
  });
}

module.exports = { notFound, errorHandler };
