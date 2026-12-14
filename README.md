# 轻禾轻食 · 轻食餐馆网站

《高级网页设计 I》三级项目（网站设计与实现）——真实后端 + MySQL 方案（路径 A）。

- 姓名：潘一天
- 学号：24001010906
- 主题：轻食餐馆「轻禾轻食」
- 技术栈：原生 HTML / CSS / JavaScript（ES6）、Node.js + Express、MySQL 8.4
- 服务端口：906（学号后三位）
- 大模型：SiliconFlow `deepseek-ai/DeepSeek-V3`（AI 营养师，密钥保存在后端 `.env`）

---

## 一、项目概况

「轻禾轻食」是一家开在大连软件园东路一层的轻食餐馆，卖能量沙拉、低卡主食、轻食卷饼、营养汤品、冷压果蔬汁与无糖甜点。网站包含 8 个前台页面与 6 个后台页面，菜单、订单、评价、收藏等数据全部由后端接口驱动，并提供一位由大模型驱动的 AI 营养师「小禾」，可以根据预算与减脂/增肌目标从真实菜单里给出搭配建议。

### 前台页面（8 页）

| 页面 | 文件 | 层级 | 主要功能 |
| --- | --- | --- | --- |
| 首页 | `index.html` | 一级 | 胶囊导航、圆形主视觉 + 浮层标签、今日推荐卡（加入购物车）、三栏理由、AI 营养师、品牌故事卡 |
| 栏目/列表页 | `list.html` | 二级 | 分类 / 热量 / 标签筛选、排序、分页 |
| 内容/详情页 | `detail.html` | 三级 | URL 传参取 id、营养条、tab 选项卡、评价、加入购物车 |
| 登录页 | `login.html` | — | 表单校验、登录、token 保存、记住用户名 |
| 注册页 | `register.html` | — | 正则校验、注册接口 |
| 个人中心 | `profile.html` | — | 资料修改、我的收藏、历史订单 |
| 搜索结果页 | `search.html` | — | 关键词搜索、搜索历史（localStorage）、分页 |
| 关于/帮助页 | `about.html` | — | 品牌故事、时间线、门店信息、品牌内容接口 |

### 后台页面（6 页，单独计算）

| 页面 | 文件 | 说明 |
| --- | --- | --- |
| 仪表盘 | `admin/index.html` | 4 个指标卡 + 近 7 天趋势折线 + 分类销量饼图 + 最新订单 |
| 菜品管理 | `admin/dish.html` | 列表 / 搜索 / 分页 / 新增 / 编辑 / 删除 |
| 分类管理 | `admin/category.html` | 列表 / 搜索 / 分页 / 新增 / 编辑 / 删除 |
| 用户管理 | `admin/user.html` | 列表 / 搜索 / 分页 / 新增 / 编辑 / 删除 |
| 订单管理 | `admin/order.html` | 列表 / 搜索 / 状态筛选 / 修改状态 / 删除 |
| 评价管理 | `admin/comment.html` | 列表 / 搜索 / 分页 / 删除 |

---

## 二、技术架构

```
浏览器（原生 HTML/CSS/JS，fetch 调用接口）
        │  JSON：{ code, msg, data }
        ▼
Express 服务（端口 906，/api 前缀，全量跨域）
        │  mysql2 连接池
        ▼
MySQL 8.4（库：pan_lightfood，8 张表）
```

- 前后端分离：页面只负责结构、样式与交互，数据一律通过 `/api` 接口获取；
- 统一响应格式：`{ "code": 0, "msg": "ok", "data": {...} }`，`code = 0` 成功，非 0 失败；
- 登录态：`jsonwebtoken` 签发 7 天有效期的 token，前端存 `localStorage`，请求头 `Authorization: Bearer <token>` 携带，接口校验失败统一返回 401，前端统一跳转登录页；
- 密码：`bcryptjs` 加盐哈希存储，不保存明文；
- 权限：`/api/admin/**` 全部经过 `authRequired + adminRequired` 双重中间件，未登录返回 401；
- 静态资源：`express.static` 托管 `frontend/`，图片、图标、字体、ECharts 全部本地，无任何 CDN 引用。

---

## 三、目录结构

```
24001010906--潘一天/
├── AGENTS.md                  # 项目规则（命名、目录、代码风格约定）
├── README.md                  # 本文件
├── panyitian_prompt.md        # 提示词记录（追加写入）
├── .gitignore                 # 忽略 node_modules 与 .env
├── frontend/                  # 前端（原生三件套）
│   ├── index.html  list.html  detail.html  login.html
│   ├── register.html  profile.html  search.html  about.html
│   ├── admin/                 # 后台 6 个页面
│   ├── css/panyitian.css      # 全站唯一样式文件（前台 + 后台）
│   ├── js/                    # 公共脚本、各页面脚本、echarts.min.js（本地）
│   ├── fonts/pan-icons.svg    # 自定义图标 sprite（iconfont 风格，本地）
│   └── images/                # 26 个本地 SVG 插画（菜品、故事、头像）
└── backend/                   # 后端
    ├── app.js                 # 入口：端口 906、静态托管、路由挂载
    ├── .env                   # 数据库与大模型凭据（不提交）
    ├── package.json
    ├── config/db.js           # mysql2 连接池
    ├── middleware/            # auth.js（JWT 守卫）、error.js（404 与异常）
    ├── models/                # 数据模型（8 张表对应 7 个模型）
    ├── controllers/           # 控制器（前台 / 后台 / AI）
    ├── routes/                # api.js（前台）、admin.js（后台）
    ├── utils/response.js      # 统一响应、分页参数
    ├── sql/pan_lightfood.sql  # 完整建库脚本（含测试数据）
    ├── pan__interface.md      # 接口文档（追加写入）
    └── pan__database.md       # 数据库文档（追加写入，可据此重建库）
```

---

## 四、本地运行步骤

### 1. 环境要求

- Node.js ≥ 18（本项目在 Node 24 下开发）
- MySQL ≥ 8.0（本项目在 MySQL 8.4 下开发）
- 浏览器：Chrome / Edge

### 2. 建库

```bash
mysql -uroot -p < backend/sql/pan_lightfood.sql
```

脚本会先 `DROP DATABASE IF EXISTS pan_lightfood` 再重建，包含 8 张表与全部测试数据。
如果中文路径导致 `source` 失败，可把脚本复制到纯英文路径再执行。

### 3. 配置后端凭据

在 `backend/` 下创建 `.env`（仓库中不提交）：

```ini
DB_USER=root
DB_PASSWORD=你的数据库密码
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=pan_lightfood
PORT=906
JWT_SECRET=任意随机字符串
AI_BASE_URL=https://api.siliconflow.cn/v1
AI_MODEL=deepseek-ai/DeepSeek-V3
AI_API_KEY=你的大模型密钥
```

> 没有大模型密钥时项目仍可运行：`/api/ai/chat` 会自动降级为本地营养师规则回答（返回 `mode: "local"`）。

### 4. 安装依赖

```bash
cd backend
cnpm i            # 失败或超时则使用：npm i
```

### 5. 启动

```bash
cd backend
node app.js
```

启动后访问：

- 前台：<http://localhost:906/index.html>
- 后台：<http://localhost:906/admin/index.html>
- 接口：<http://localhost:906/api/dish/list>

### 6. 演示账号

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 管理员 | `panyitian` | `admin123` |
| 普通用户 | `chenxiaoyu` | `123456` |

其余测试用户（`linjiayi`、`zhaomengqi` 等）密码同为 `123456`。

---

## 五、功能与评分点对照

| 评分项 | 本项目实现 |
| --- | --- |
| 网站总体设计 | 8 个前台页 + 6 个后台页，每页含页头 / 主体 / 页脚，`viewport` 正确 |
| 目录结构 | 前后端分离，`frontend/` 与 `backend/` 各自分类存放，全英文命名 |
| 项目规范 | 类名 / 变量 / 函数 / 表名统一 `pan__` 前缀，每个文件头注释含姓名、学号、时间、模型 |
| 页面相似度 | 原创原型：以轻食品牌为对象自绘 26 张 SVG 插画与完整视觉规范 |
| 风格与美观 | 鼠尾草绿 + 米白配色，衬线标题 + 无衬线正文，卡片栅格与统一留白 |
| 静态资源与图标 | 图片全部本地 SVG；自定义图标 sprite 20+ 个，页面中使用远超 3 处 |
| 列表与详情 | 列表支持筛选分页；详情由 `location.search` 取 id 后调用详情接口 |
| JavaScript 效果 | 轮播图、tab 选项卡、搜索过滤、滚动监听、本地存储、表单校验、分页、购物车（8 个） |
| 动画设计 | Canvas 粒子、CSS transition 卡片悬停、animation 呼吸点 / 上浮 / 淡入（≥3 处） |
| 数据与接口 | 37 个接口，覆盖列表、详情、搜索、登录、注册、增删改查、统计、AI |
| 登录注册 | 正则校验、bcrypt 密码加密、token 持久化、401 统一拦截 |
| 后台管理 | 5 个实体（菜品 / 分类 / 用户 / 订单 / 评价）全 CRUD + 搜索 + 分页 |
| 图表 | ECharts 折线图 + 饼图，数据来自 `/api/admin/stat/overview` |
| LLM 调用 | AI 营养师：后端代理调用 DeepSeek-V3，注入真实菜单上下文，密钥不下发前端 |
| 开发过程记录 | `panyitian_prompt.md`、`backend/pan__interface.md`、`backend/pan__database.md` |

---

## 六、开发过程记录文件

| 文件 | 内容 |
| --- | --- |
| `panyitian_prompt.md` | 每次向 AI 发出开发指令的时间、提示词全文、模型名称 |
| `backend/pan__interface.md` | 每个接口的路径、方法、请求参数示例、响应示例、修改时间 |
| `backend/pan__database.md` | 按执行顺序记录的建库建表 SQL 与测试数据，可完整重建数据库 |
| `backend/sql/pan_lightfood.sql` | 可直接执行的完整 SQL 脚本 |

---

## 七、说明

- 项目中的图片均为本项目自绘的 SVG 插画（`frontend/images/`），不含任何带文字的截图；
- 页面文字全部由 HTML + CSS 渲染；
- ECharts 为本地文件 `frontend/js/echarts.min.js`（Apache-2.0），未通过 CDN 引入；
- 大模型密钥仅保存在 `backend/.env`，不进入前端代码与 Git 仓库。

---

## 八、GitHub Pages 静态演示

仓库已配置 GitHub Pages（main 分支根目录）：

- 根目录 `index.html` 会自动跳转到 `frontend/index.html`；
- 根目录 `.nojekyll` 关闭 Jekyll 处理，避免直接渲染 README；
- 纯静态环境下没有 Node 后端，前端会自动改用 `frontend/js/pan__fallback.js` 中由数据库导出的数据，首页、菜单列表、详情、搜索、品牌故事均可正常浏览；
- 登录、注册、收藏、下单、后台管理与 AI 营养师依赖后端接口，在 Pages 上会提示「静态演示环境」，完整功能请按第四节在本地启动 Node 服务。

访问地址：<https://pytnosleepy.github.io/pyt--24001010906/>

---

## 九、云端部署（让 GitHub Pages 也能登录 / 下单 / AI）

ackend/ 已改造为可直接部署到免费平台：

- 端口读取 `PORT` 环境变量，监听 `0.0.0.0`
- 新增 `GET /api/health` 健康检查（返回数据库状态）
- 数据库支持 SSL：`DB_SSL=true`（TiDB Cloud / Aiven 等）
- CORS 默认 `*`，可用 `CORS_ORIGIN` 指定
- 提供 `backend/Dockerfile`、`backend/.env.example`、`render.yaml`

前端通过 `frontend/js/pan__config.js` 指定后端地址：

```js
window.PAN_CONFIG = { apiBase: 'https://你的后端地址' };
```

`apiBase` 为空时仍按本地 906 端口 / GitHub Pages 静态演示运行；填写后前端会请求该地址的 `/api`，登录、注册、收藏、下单、后台与 AI 全部可用。

详细的平台操作步骤（Zeabur 一站部署 / Render + TiDB Cloud / Railway）见 [backend/DEPLOY.md](backend/DEPLOY.md)。

---

## 十、快速演示（期末演示最省事）

**不用部署公网后端，本地就是完整功能。** 项目仓库本身已满足指导书「Git 发布」要求（公开仓库、多次提交、规范 commit message），GitHub Pages 只是额外的静态展示。

### 一键启动

双击仓库根目录的 `start-demo.bat`：

1. 检查 MySQL84 服务，未启动则自动 `net start`（该服务已设为开机自启）
2. 检查依赖，首次运行自动 `npm install`
3. 后端已在运行则跳过，否则新开一个窗口执行 `node app.js`（端口 906）
4. 自动打开 <http://localhost:906/index.html>

### 手动启动

```powershell
cd backend
node app.js
```

浏览器打开 <http://localhost:906/index.html>。

### 演示账号

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 管理员 | panyitian | admin123 |
| 普通用户 | chenxiaoyu | 123456 |

### 演示脚本建议（约 3 分钟）

1. 首页：圆形主视觉、今日推荐、点击「加入购物车」
2. 菜单：分类 / 热量筛选、排序、分页，收藏一个菜品
3. 详情：URL 的 `?id=` 传参、tab 切换（介绍 / 营养 / 评价）、发布一条评价
4. 登录 `chenxiaoyu / 123456` → 个人中心查看收藏与订单 → 购物车下单
5. 首页「问问小禾」发送「减脂期午餐，预算 50 元」看 AI 回答
6. 登录管理员 `panyitian / admin123` → 后台仪表盘 → 菜品/分类/用户/订单/评价管理
7. 退出登录后直接打开 `/admin/index.html`，演示未登录会跳转登录页（鉴权拦截）

### 如果老师要求「在线可访问且能登录下单」

GitHub Pages 无法运行 Node 后端，需要把后端放到公网。两种做法：

- **临时隧道（最快）**：双击根目录 `start-tunnel.bat`，脚本会用 OpenSSH 把本机 906 映射成临时 https 地址（serveo），自动写入 `frontend/js/pan__config.js` 的 `apiBase` 并推送，GitHub Pages 约 1 分钟后即可登录/下单/AI；保持窗口开启，关闭即断开。本地 `localhost:906` 不受影响。
- **长期托管**：按 [backend/DEPLOY.md](backend/DEPLOY.md) 部署到 Render + TiDB Cloud（免费，空闲 15 分钟会休眠）。
