/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 轻食餐馆「轻禾」后端入口
 * - 端口固定 906
 * - 所有接口以 /api 为前缀
 * - express.static 托管 frontend 目录
 * - 支持全部跨域请求
 */
const path = require('path');
const express = require('express');
const cors = require('cors');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const apiRouter = require('./routes/api');
const adminRouter = require('./routes/admin');
const { notFound, errorHandler } = require('./middleware/error');
const { query } = require('./config/db');

const app = express();
const PORT = Number(process.env.PORT) || 906;
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

app.set('trust proxy', 1);

/* 跨域：默认允许所有来源，可用 CORS_ORIGIN 指定（逗号分隔） */
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.options('*', cors());

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

/* 简易访问日志，便于调试 */
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    console.log(`[pan__api] ${new Date().toLocaleString('zh-CN')} ${req.method} ${req.originalUrl}`);
  }
  next();
});

/* 静态资源：直接托管 frontend 目录 */
app.use(express.static(FRONTEND_DIR, { extensions: ['html'] }));

/* 健康检查：供 Render / Zeabur / Railway 探活，同时检查数据库连接 */
app.get('/api/health', async (req, res) => {
  let dbStatus = 'up';
  try {
    await query('SELECT 1');
  } catch (err) {
    dbStatus = 'down';
    console.error('[pan__health] 数据库不可用：', err.message);
  }
  res.json({
    code: dbStatus === 'up' ? 0 : 1,
    msg: dbStatus === 'up' ? 'ok' : '数据库不可用',
    data: { status: 'up', db: dbStatus, uptime: Math.round(process.uptime()), time: new Date().toISOString() }
  });
});

/* 接口路由 */
app.use('/api/admin', adminRouter);
app.use('/api', apiRouter);

/* 接口 404 与统一异常处理 */
app.use('/api', notFound);
app.use(errorHandler);

app.listen(PORT, '0.0.0.0', () => {
  console.log('==============================================');
  console.log('  轻禾 LightFood 后端已启动');
  console.log(`  地址：http://localhost:${PORT}`);
  console.log(`  接口前缀：http://localhost:${PORT}/api`);
  console.log(`  静态目录：${FRONTEND_DIR}`);
  console.log('  姓名：潘一天 | 学号：24001010906');
  console.log('==============================================');
});
