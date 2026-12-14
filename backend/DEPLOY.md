# 轻禾轻食 · 云端部署说明

> 姓名：潘一天 | 学号：24001010906 | 时间：2026-12-14 | 大模型：deepseek-flash

目标：把 `backend/` 部署到免费公网平台，配一个云端 MySQL，然后让 GitHub Pages 上的前端请求公网后端。

代码已经为此准备好：

- `PORT` 读取环境变量（平台会自动注入），本地默认 906
- 监听 `0.0.0.0`，支持平台探活
- `GET /api/health` 健康检查（同时检查数据库连接）
- CORS 默认 `*`，可用 `CORS_ORIGIN` 覆盖
- 数据库支持 SSL：`DB_SSL=true`（TiDB Cloud / Aiven 等需要）
- `Dockerfile`、`render.yaml` 已提供
- 所有密钥都只通过平台的环境变量注入，不进仓库

---

## 方案一：Zeabur（已不适用：免费版不含托管运行资源）

> 2026-12 复查：Zeabur 免费版只剩「管理自己在别处购买的服务器」，新建项目的计算资源需要付费；平台本身仍在运营（其公告中的 Shut Down 仅指 AI Hub 产品）。因此本项目改用方案二 Render + TiDB Cloud。

### 原 Zeabur 操作步骤（仅供已有自备服务器时参考）


1. 用 GitHub 账号登录 <https://zeabur.com>，新建 Project。
2. 项目里点 **Add Service → Git**，选择 `PYTnosleepy/pyt--24001010906` 仓库；根目录填 `backend`。
3. 同一项目里点 **Add Service → Marketplace → MySQL**，创建后复制它的 `Host / Port / User / Password / Database`。
4. 进入 Node 服务 → Variables，按 Zeabur MySQL 模板提供的变量做映射（Zeabur 支持 `${变量名}` 引用）：

   ```
   DB_HOST=${MYSQL_HOST}
   DB_PORT=${MYSQL_PORT}
   DB_USER=${MYSQL_USERNAME}
   DB_PASSWORD=${MYSQL_PASSWORD}
   DB_NAME=pan_lightfood
   DB_SSL=false
   JWT_SECRET=<随机长串>
   AI_BASE_URL=https://api.siliconflow.cn/v1
   AI_MODEL=deepseek-ai/DeepSeek-V3
   AI_API_KEY=<你的密钥>
   CORS_ORIGIN=*
   ```

   （变量名以 Marketplace 里 MySQL 服务的 Variables 实际值为准。）

5. 等 Node 服务部署完成后，在 Node 服务 → Terminal 里执行 `npm run init-db`，自动建库、建表并写入测试数据（脚本会 DROP 并重建 `pan_lightfood`）。
6. Node 服务 → Networking → Generate Domain，得到形如 `https://xxx.zeabur.app` 的地址。
7. 打开 `https://xxx.zeabur.app/api/health` 确认返回 `{"code":0,...}`。
8. 把地址填进 `frontend/js/pan__config.js` 的 `apiBase`（不带末尾斜杠），提交并 push 即可。

---

## 方案二：Render（后端）+ TiDB Cloud Serverless（免费 MySQL）

### 1. 数据库：TiDB Cloud

1. 注册 <https://tidbcloud.com>，创建 **Serverless** 集群（免费额度足够）。
2. 在集群 Connect 页面获取：Host（形如 `gateway01.xxx.prod.aws.tidbcloud.com`）、Port `4000`、User（形如 `xxxx.root`）、Password。
3. 建库并导入数据：

   ```bash
   mysql -h <HOST> -P 4000 -u '<USER>' -p --ssl-mode=REQUIRED < backend/sql/pan_lightfood.sql
   ```

   （脚本自带 `CREATE DATABASE pan_lightfood` 与全部建表 / 测试数据。）

### 2. 后端：Render

1. 注册 <https://render.com>，用 GitHub 登录。
2. New → Web Service，选择本仓库，Root Directory 填 `backend`；
   Build Command `npm install`，Start Command `node app.js`，Plan 选 Free。
3. 环境变量：

   ```
   DB_USER=<TiDB 用户名>
   DB_PASSWORD=<TiDB 密码>
   DB_HOST=<TiDB Host>
   DB_PORT=4000
   DB_NAME=pan_lightfood
   DB_SSL=true
   DB_SSL_REJECT_UNAUTHORIZED=true
   JWT_SECRET=<随机长串>
   AI_BASE_URL=https://api.siliconflow.cn/v1
   AI_MODEL=deepseek-ai/DeepSeek-V3
   AI_API_KEY=<你的密钥>
   CORS_ORIGIN=*
   ```

   也可以在 Render 里直接点 **New → Blueprint**，它会读取仓库根目录的 `render.yaml` 自动建服务，然后按提示填 `sync: false` 的变量。
4. 部署完成后访问 `https://<服务名>.onrender.com/api/health` 验证。
5. 注意：Render 免费实例 15 分钟无请求会休眠，首次访问需要等 30–60 秒唤醒。

### 3. 前端指向公网后端

修改 `frontend/js/pan__config.js`：

```js
window.PAN_CONFIG = {
  apiBase: 'https://<服务名>.onrender.com'
};
```

提交推送后，GitHub Pages 上的站点即会请求公网后端（登录 / 下单 / 后台 / AI 全部可用）。

---

## 方案三：Railway

1. 注册 <https://railway.app>，New Project → Deploy from GitHub repo。
2. 添加 MySQL 插件（会生成 `MYSQLHOST / MYSQLPORT / MYSQLUSER / MYSQLPASSWORD / MYSQLDATABASE`）。
3. 在 Node 服务 Variables 里按上面的变量对照映射（Railway 的变量名不同，需要手动映射到 `DB_*`），并设置 `DB_NAME=pan_lightfood`。
4. 导入 `backend/sql/pan_lightfood.sql`，生成域名，填回 `pan__config.js`。

> Railway 目前是试用额度制，长期免费性不如 Render + TiDB，所以优先推荐方案一或方案二。

---

## 部署后自查清单

- [ ] `GET https://<后端>/api/health` 返回 `code: 0` 且 `data.db: "up"`
- [ ] `GET https://<后端>/api/dish/list?page=1&size=3` 返回 16 条总数
- [ ] `frontend/js/pan__config.js` 的 `apiBase` 已改成后端地址并 push
- [ ] GitHub Pages 上登录 → 收藏 → 下单 → 个人中心订单可见
- [ ] 后台 `/admin/index.html` 用管理员账号可进入，仪表盘有图表
- [ ] AI 营养师发送问题能返回真实回答
- [ ] 仓库中没有 `.env`，密钥只在平台 Variables 里
