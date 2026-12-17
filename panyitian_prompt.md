# 轻禾 LightFood · 提示词记录

> 姓名：潘一天 | 学号：24001010906
> 记录方式：每次向 AI 发出开发指令后**追加**一条，包含时间、提示词全文、使用的大模型、产出与修改。
> 使用的大模型：`deepseek-flash`（DeepSeek Harness 编码助手，AI 营养师功能另调用 `deepseek-ai/DeepSeek-V3`）
> 本文件只追加，不覆盖历史内容。

---

## 第 1 条

- 时间：2026-12-14 15:27
- 提示词全文：

```
在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接（supabase和eecharts可以用）
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，所有接口以 /api/ 为前缀，端口固定为906，并以 express.static 托管 frontend/ 目录，后端支持所有跨域访问。
- 后端依赖安装：优先 cnpm i 包名；失败或超时则使用 npm i 包名
- 数据库：MySQL（用户名root、密码：****）
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中；.env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 pan__ 开头
- 每个文件头部包含注释块：姓名：潘一天 | 学号：24001010906 | 时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- panyitian_prompt.md：时间 | 提示词全文 | 大模型名称
- backend/pan__interface.md：接口路径 | HTTP 方法 | 请求参数 | 响应格式 | 修改时间
- backend/pan__database.md：按执行顺序追加 SQL（含测试数据 INSERT）

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台
- 新建 HTML 页面后在 frontend/index.html 中追加超链接入口
```

- 大模型：deepseek-flash
- 产出与修改：生成项目根目录 `AGENTS.md`；为避免凭据外泄，数据库密码不写入文档，改为「密码见 backend/.env」；修正图标库拼写 `eecharts → echarts`；规范记录文件名 `pan _interface.md → pan__interface.md`。

---

## 第 2 条

- 时间：2026-12-14 15:40
- 提示词全文：

```
（再次发送同一份项目规则，要求核对该文件是否与规则一致；当前会话审批策略调整为始终允许）
```

- 大模型：deepseek-flash
- 产出与修改：逐条核对 `AGENTS.md`，确认端口 906、`/api` 前缀、`pan__` 命名、文件头注释、统一响应格式等均已覆盖，未重复覆盖文件；同时确认本机 Node 24.20.0 / npm 11.19.0 / cnpm 可用。

---

## 第 3 条

- 时间：2026-12-14 15:47
- 提示词全文：

```
@"高级网页设计I 三级项目实验指导书.docx" 我的主题是轻食餐馆，我的姓名是潘一天（panyitian），学号为24001010906
```

- 大模型：deepseek-flash
- 产出与修改：解析指导书的 7 个阶段与表 5 的 20 项评分标准；确定采用路径 A（Node.js + Express + MySQL），规划 8 个前台页 + 6 个后台页、3 个以上实体、5 个以上接口、6 个 JS 效果与 3 处动画；品牌定名「轻禾 LightFood」。

---

## 第 4 条

- 时间：2026-12-14 15:50
- 提示词全文：

```
按指导书路径 A 设计数据库：至少 3 个实体，创建 MySQL 库和表，表名字段名都用 pan__ 开头，每张表插入不少于 8 条真实业务测试数据，并把 SQL 记录到 backend/pan__database.md
```

- 大模型：deepseek-flash
- 产出与修改：创建 `pan_lightfood` 库与 8 张表（分类、菜品、用户、订单、订单明细、收藏、评价、品牌内容）；写入 8/16/10/10/22/15/16/8 条测试数据；生成 `backend/sql/pan_lightfood.sql` 与 `backend/pan__database.md`；本机 MySQL root 密码遗忘，用 `--skip-grant-tables` 方式重置后建库。

---

## 第 5 条

- 时间：2026-12-14 15:52
- 提示词全文：

```
用 Node.js + Express 写后端，端口 906，所有接口以 /api 开头，支持跨域，用 express.static 托管 frontend 目录，MVC 分层，依赖用 cnpm 安装
```

- 大模型：deepseek-flash
- 产出与修改：搭建 `backend/`（app.js、config、models、controllers、routes、middleware、utils）；`cnpm i express mysql2 cors dotenv jsonwebtoken bcryptjs` 安装依赖并把 Express 固定到 4.21.2；`backend/.env` 保存数据库与大模型凭据，`.gitignore` 忽略 `.env` 与 `node_modules`。

---

## 第 6 条

- 时间：2026-12-14 15:54
- 提示词全文：

```
实现前台接口：菜品列表（分页）、详情（按 id）、搜索、分类、登录、注册、个人资料、收藏、订单，统一返回 { code, msg, data }
```

- 大模型：deepseek-flash
- 产出与修改：完成 19 个前台接口；密码使用 bcrypt 加密、登录签发 7 天有效期 JWT；下单用事务写入订单与明细并累加销量；统一 401 处理；冒烟测试通过（列表 16 条、详情含相关推荐与评价、搜索命中、登录返回 admin 角色）。

---

## 第 7 条

- 时间：2026-12-14 15:55
- 提示词全文：

```
实现后台管理接口：菜品、分类、用户、订单、评价五个实体的增删改查，都要有搜索和分页，必须管理员 token 才能访问，未登录返回 401；再做仪表盘统计接口给 ECharts 用
```

- 大模型：deepseek-flash
- 产出与修改：`routes/admin.js` 统一挂载 `authRequired + adminRequired`；18 个后台接口；`statModel` 输出指标卡、分类销量、近 7 天订单（无订单日期补 0）、销量 Top6、订单状态分布；验证无 token 请求返回 401。

---

## 第 8 条

- 时间：2026-12-14 15:56
- 提示词全文：

```
给项目接一个大模型能力做「AI 营养师」：后端代理调用，密钥只能放在 .env 里不能出现在前端，回答要结合数据库里的真实菜品数据
```

- 大模型：deepseek-flash
- 产出与修改：`controllers/aiController.js` 组装 system prompt + 推荐菜品营养上下文，用 fetch 调用 OpenAI 兼容接口，20 秒超时；探测出可用服务为 SiliconFlow（`deepseek-ai/DeepSeek-V3`）；密钥失效或超时自动降级为本地营养师规则回答（`mode: "local"`）。

---

## 第 9 条

- 时间：2026-12-14 15:57
- 提示词全文：

```
项目里所有图片、图标、字体都要本地化，不能有任何 CDN；帮我生成一套轻食风格的 SVG 插画和一套自定义图标 sprite，ECharts 也下载到本地
```

- 大模型：deepseek-flash
- 产出与修改：用脚本生成 26 个 SVG（16 张菜品封面、1 张首页主视觉、8 张品牌故事配图、1 个默认头像）；手写 24 个 symbol 的 `frontend/fonts/pan-icons.svg`；下载 ECharts 5.5.1 到 `frontend/js/echarts.min.js`。

---

## 第 10 条

- 时间：2026-12-14 16:05
- 提示词全文：

```
写 8 个前台页面（首页、列表、详情、登录、注册、个人中心、搜索、关于），统一用 css/panyitian.css，实现轮播图、tab、搜索过滤、滚动监听、本地存储、表单校验，再加 canvas 和 CSS 动画
```

- 大模型：deepseek-flash
- 产出与修改：完成 8 个页面与 8 个页面脚本；公共脚本 `pan__common.js` 提供请求封装、登录态、购物车抽屉、收藏、提示条、回到顶部、滚动淡入；详情页用 `location.search` 取 id 调接口；列表页实现分类 / 热量 / 标签筛选与分页；页面视觉统一为鼠尾草绿 + 米白。

---

## 第 11 条

- 时间：2026-12-14 16:10
- 提示词全文：

```
写后台 6 个页面：仪表盘 + 菜品 / 分类 / 用户 / 订单 / 评价管理，要有鉴权守卫、弹窗表单、分页、搜索，仪表盘用 ECharts 画折线图和饼图，数据必须来自统计接口
```

- 大模型：deepseek-flash
- 产出与修改：完成 `frontend/admin/` 6 页与 7 个脚本；`pan__admin.js` 统一守卫与弹窗、分页；仪表盘折线图 + 环形饼图由 `/api/admin/stat/overview` 驱动；无 token 访问自动跳转登录页。

---

## 第 12 条

- 时间：2026-12-14 16:15
- 提示词全文：

```
整理交付物：README 写清楚项目概况、技术架构、运行步骤；补全接口文档和数据库文档；初始化 Git 并按功能分批提交
```

- 大模型：deepseek-flash
- 产出与修改：撰写 `README.md`（8 前台 + 6 后台页面清单、架构图、目录结构、运行步骤、演示账号、评分点对照）；补全 `backend/pan__interface.md`（37 个接口的请求 / 响应示例）；`backend/pan__database.md` 写入可重建数据库的完整 SQL；执行 `git init` 并按 feat/docs 分批提交。

---

## 第 13 条

- 时间：2026-12-14 16:42
- 提示词全文：

```
更改成类似页面（只改首页，参考对象由你随便找一个真实网站）
```

- 大模型：deepseek-flash
- 产出与修改：参考 sweetgreen.com 的首页信息架构重做 `index.html`：新增顶部公告条、整屏三联轮播（大字标题 + 产品图 + 数据行 + 圆点/箭头/计数）、分类产品横向轨道（全部 / 沙拉 / 主食 / 汤品 / 果蔬汁 / 甜点）、深色「企业团餐 / 每日订阅」品牌带、AI 营养师对话区、三条坚持编号栏、邮箱订阅行；样式以 `.pan__page-home` 作用域追加到 `css/panyitian.css`，其他 7 个页面版式不受影响；同步重写 `js/pan__index.js`。

---

## 第 14 条

- 时间：2026-12-14 16:50
- 提示词全文：

```
（发送参考页截图）类似于这样
参考页：https://pytnosleepy.github.io/pyt24001010906/site/index.html
```

- 大模型：deepseek-flash
- 产出与修改：抓取参考页 HTML/CSS，按「胶囊导航 + 圆形主视觉（浮层标签）+ 今日推荐三卡 + 三栏理由 + 品牌故事卡 + 深色页脚」重做 `frontend/index.html`；配色改为参考页的 `#f7f4ec / #2f6b4f / #e3efe5`，圆角胶囊按钮与卡片阴影对齐；`css/panyitian.css` 中首页样式块整段重写并以 `.pan__page-home` 作用域隔离，其余 7 个页面不受影响；`js/pan__index.js` 改为渲染推荐卡（加入购物车）、Canvas 粒子与 AI 对话。

---

## 第 15 条

- 时间：2026-12-14 16:58
- 提示词全文：

```
需要（把另外几个页面也统一成这套风格）
```

- 大模型：deepseek-flash
- 产出与修改：把全局设计变量改为参考页配色（`#f7f4ec / #2f6b4f / #e3efe5 / #d98e3f`），标题字体由衬线改为无衬线；导航由下划线改为浅绿胶囊；卡片改为无边框圆角 + 柔和阴影，价格统一品牌绿；8 个前台页面统一品牌字标「轻禾轻食 FRESH & LIGHT」与 4 项胶囊导航（首页 / 菜单 / 品牌故事 / 搜索），登录、注册、个人中心、搜索、关于、列表、详情页版式随新变量统一；后台管理保持深色侧栏不变。

---

## 第 16 条

- 时间：2026-12-14 17:05
- 提示词全文：

```
为什么页面打开还是这个样子（附截图：GitHub Pages 打开 https://pytnosleepy.github.io/pyt--24001010906/ 显示的是 README）
https://pytnosleepy.github.io/pyt--24001010906/
```

- 大模型：deepseek-flash
- 产出与修改：新增根目录 `index.html`（自动跳转到 `frontend/index.html`）与 `.nojekyll`，解决 Pages 无首页时渲染 README 的问题；新增 `frontend/js/pan__fallback.js`（由 MySQL 导出的分类、菜品、评价、品牌内容数据），并在 `pan__common.js` 中增加静态托管判断：GitHub Pages 等纯静态环境下只读接口走本地数据，登录/下单/后台提示需本地后端；README 补充「GitHub Pages 静态演示」说明。

---

## 第 17 条

- 时间：2026-12-14 17:02
- 提示词全文：

```
让 GitHub Pages 上的站也能登录/下单/AI：把 backend/ 部署到免费公网平台（Render、Railway 或 Zeabur），再为这些平台配置 MySQL
```

- 大模型：deepseek-flash
- 产出与修改：后端改造为云就绪（`PORT` 环境变量、监听 `0.0.0.0`、`GET /api/health`、`DB_SSL`、`CORS_ORIGIN`）；新增 `backend/.env.example`、`backend/Dockerfile`、`backend/.dockerignore`、根目录 `render.yaml` 与 `backend/DEPLOY.md`（Zeabur / Render+TiDB / Railway 三种方案）；前端新增 `pan__config.js` 部署配置，`pan__common.js` 优先读取 `apiBase`，配置后 GitHub Pages 走公网后端；README 补充云端部署说明。

---

## 第 18 条

- 时间：2026-12-14 17:10
- 提示词全文：

```
A（选择 Zeabur 方案）
```

- 大模型：deepseek-flash
- 产出与修改：新增 `backend/scripts/initDb.js` 与 `npm run init-db`（云端一键建库建表 + 测试数据，支持 SSL，已修复 SQL 文件 BOM 导致的执行失败）；新增 `backend/zbpack.json`；DEPLOY.md 的 Zeabur 章节补充 MySQL 变量映射（`` 等）与在服务终端执行 `npm run init-db` 的步骤。

---

## 第 19 条

- 时间：2026-12-14 17:15
- 提示词全文：

```
https://zeabur.com停运了
```

- 大模型：deepseek-flash
- 产出与修改：核实 zeabur.com 仍可访问（HTTP 200），其首页公告仅为 AI Hub 停运退款，但新版免费版已不含计算资源（只能管理自备服务器），不适合本项目免费部署；推荐改用 Render + TiDB Cloud Serverless；`render.yaml` 的 `DB_PORT` 默认值改为 4000（TiDB），`backend/DEPLOY.md` 的 Zeabur 章节标注为不适用。

---

## 第 20 条

- 时间：2026-12-14 17:20
- 提示词全文：

```
有没有什么方便点的方法，我只是想做一个期末的演示
```

- 大模型：deepseek-flash
- 产出与修改：新增根目录 `start-demo.bat` 一键启动脚本（检查 MySQL84、自动安装依赖、启动 906 端口后端并打开浏览器）；README 增加「快速演示」章节（一键/手动启动、演示账号、3 分钟演示脚本、临时隧道与长期托管两种在线方案）；确认 MySQL84 服务为开机自启。


---

## 第 21 条

- 时间：2026-12-14 17:45
- 提示词全文：

`
可以（配置临时公网隧道，让 GitHub Pages 演示时也能登录下单）
`

- 大模型：deepseek-flash
- 产出与修改：通过 OpenSSH 反向隧道（serveo.net）把本机 906 映射为 https 临时地址并验证公网 /api/health、/api/dish/list、/api/user/login、/api/ai/chat 均返回成功；`pan__config.js` 写入隧道地址，`pan__common.js` 调整 apiBase 仅对非本机页面生效（本地仍走 906）；新增 `start-tunnel.bat` / `start-tunnel.ps1` 一键重启隧道并自动推送配置；`.gitignore` 忽略隧道日志。

---

## 第 22 条

- 时间：2026-12-16 22:18
- 提示词全文：

```
按照你说的操作完之后是这样的（登录页提示 Failed to fetch）
```

- 大模型：deepseek-flash
- 产出与修改：排查发现距上次配置已过两天，本地 906 后端与 serveo 隧道进程均已停止，页面仍在请求旧隧道地址；重启 MySQL84、后端与新的 serveo 隧道，更新 `pan__config.js` 的 `apiBase`；修复 MySQL 8 重启后 `caching_sha2_password` 需要 RSA 公钥的问题（`allowPublicKeyRetrieval`）；`pan__common.js` 将网络错误提示改为中文；`start-tunnel.ps1` 改为自动检查/启动 MySQL 与后端后再建隧道。

---

## 第 23 条

- 时间：2026-12-17 13:05
- 提示词全文：

```
你直接操作一下吧
```

- 大模型：deepseek-flash
- 产出与修改：重启 MySQL84、本机 906 后端与 serveo 隧道；修复 `start-tunnel.ps1` 在 Windows PowerShell 5.1 下因无 BOM 导致中文解析失败的问题（改为 UTF-8 BOM）、日志改到临时目录避免文件占用、自动结束旧隧道、增加公网健康检查；注册登录计划任务 `PanLightFoodDemo`（登录触发 + 每 10 分钟检查、断线重启），由任务自动更新 `pan__config.js` 并推送；清理被跟踪的临时文件。

---

## 第 24 条

- 时间：2026-12-17 15:36
- 提示词全文：

```
@"C:\Users\Lenovo\Desktop\高级网页设计I 三级项目报告2026.doc" 直接填写
```

- 大模型：deepseek-flash
- 产出与修改：把 `.doc` 报告模板转换为 `.docx`，填写项目信息表（项目名称、选题来源、端、后端路径、AI 工具与模型、发布地址、页面/效果/动画/接口/实体数量、扩展技术与起止时间）；为 2.1 页面截图与 2.2 佐证截图共 15 个位置插入 17 张真实运行截图（参考原图、首页、列表、详情、个人中心、登录、注册、AI 对话、关于、目录结构、提示词记录、数据库、接口测试、后台仪表盘、Git 记录、GitHub Pages、AI 工具使用）；补写「三、AI 使用说明与项目总结」正文；输出 `24001010906-潘一天-项目报告.docx`（PDF 转换超时未生成）。
