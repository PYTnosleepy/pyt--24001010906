# 轻禾 LightFood 接口文档

> 姓名：潘一天 | 学号：24001010906 | 时间：2026-12-14 | 大模型：deepseek-flash
>
> 服务地址：`http://localhost:906`　接口前缀：`/api`
> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code = 0` 表示成功，非 0 表示失败。
> 需要登录的接口在请求头携带：`Authorization: Bearer <token>`；未登录或 token 失效统一返回 HTTP 401 与 `code: 401`。
> 本文件按开发顺序**追加**记录，禁止覆盖历史内容。

---

## 一、前台接口

### 1. 菜品分页列表

- 接口路径：`/api/dish/list`
- HTTP 方法：`GET`
- 请求参数（含示例）：`/api/dish/list?page=1&size=8&categoryId=1&kw=沙拉`
  - `page` 页码，默认 1；`size` 每页条数，默认 8，最大 100
  - `categoryId` 分类 id（可选）；`kw` 关键词（可选）；`includeOff=1` 时包含下架菜品
- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 3,
    "page": 1,
    "size": 8,
    "list": [
      {
        "id": 1,
        "categoryId": 1,
        "categoryName": "能量沙拉",
        "name": "牛油果鸡胸沙拉",
        "subtitle": "低温慢煮鸡胸 · 半颗牛油果",
        "price": "32.00",
        "kcal": 320,
        "protein": "28.5",
        "fat": "14.2",
        "carbs": "18.6",
        "fiber": "7.8",
        "weight": 350,
        "tags": "高蛋白,低碳水,招牌",
        "cover": "images/dish-01.svg",
        "summary": "慢煮鸡胸配半颗牛油果，淋日式芝麻酱，饱腹又清爽。",
        "status": 1,
        "isRecommend": 1,
        "sales": 1862,
        "rating": "4.9"
      }
    ]
  }
}
```

- 修改时间：2026-12-14 16:05

---

### 2. 菜品详情

- 接口路径：`/api/dish/detail`
- HTTP 方法：`GET`
- 请求参数（含示例）：`/api/dish/detail?id=1`
  - `id` 菜品 id（必填，详情页从 URL 的 `?id=` 取得）
- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "dish": {
      "id": 1,
      "categoryId": 1,
      "categoryName": "能量沙拉",
      "name": "牛油果鸡胸沙拉",
      "price": "32.00",
      "kcal": 320,
      "protein": "28.5",
      "fat": "14.2",
      "carbs": "18.6",
      "fiber": "7.8",
      "weight": 350,
      "tags": "高蛋白,低碳水,招牌",
      "cover": "images/dish-01.svg",
      "detail": "鸡胸肉采用 62℃ 低温慢煮 45 分钟……",
      "ingredients": "鸡胸肉、牛油果、罗马生菜、樱桃番茄、紫甘蓝、芝麻酱",
      "sales": 1862,
      "rating": "4.9"
    },
    "related": [{ "id": 2, "name": "藜麦鲜虾能量碗", "price": "38.00" }],
    "comments": [
      { "id": 1, "nickname": "陈小雨", "content": "鸡胸一点都不柴……", "rating": 5, "createdAt": "2026-12-01 12:40:00" }
    ],
    "commentCount": 2
  }
}
```

- 修改时间：2026-12-14 16:05

---

### 3. 菜品搜索

- 接口路径：`/api/dish/search`
- HTTP 方法：`GET`
- 请求参数（含示例）：`/api/dish/search?kw=沙拉&page=1&size=8`
  - `kw` 关键词，匹配菜名、标签、简介、食材与分类名
- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 3,
    "page": 1,
    "size": 8,
    "list": [{ "id": 1, "name": "牛油果鸡胸沙拉", "price": "32.00", "kcal": 320 }]
  }
}
```

- 修改时间：2026-12-14 16:20

---

### 4. 首页推荐菜品

- 接口路径：`/api/dish/recommend`
- HTTP 方法：`GET`
- 请求参数（含示例）：`/api/dish/recommend?limit=8`
  - `limit` 返回条数，默认 6，最大 12
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "ok", "data": { "list": [{ "id": 1, "name": "牛油果鸡胸沙拉", "isRecommend": 1 }] } }
```

- 修改时间：2026-12-14 16:05

---

### 5. 分类列表

- 接口路径：`/api/category/list`
- HTTP 方法：`GET`
- 请求参数（含示例）：无
- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [
      { "id": 1, "name": "能量沙拉", "slug": "salad", "icon": "leaf", "summary": "当日鲜蔬与优质蛋白组合……", "sortOrder": 10, "status": 1, "dishCount": 3 }
    ]
  }
}
```

- 修改时间：2026-12-14 16:05

---

### 6. 品牌内容列表

- 接口路径：`/api/article/list`
- HTTP 方法：`GET`
- 请求参数（含示例）：`/api/article/list?category=story`（分类可选：`story` / `notice` / `guide`）
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "ok", "data": { "list": [{ "id": 1, "title": "从一份沙拉开始的轻食实验", "category": "story", "cover": "images/story-01.svg", "content": "2024 年冬天……", "createdAt": "2026-11-02 10:00:00" }] } }
```

- 修改时间：2026-12-14 16:05

---

### 7. 品牌内容详情

- 接口路径：`/api/article/detail`
- HTTP 方法：`GET`
- 请求参数（含示例）：`/api/article/detail?id=1`
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "ok", "data": { "article": { "id": 1, "title": "从一份沙拉开始的轻食实验", "category": "story", "content": "2024 年冬天……" } } }
```

- 修改时间：2026-12-14 16:05

---

### 8. 菜品评价列表

- 接口路径：`/api/comment/list`
- HTTP 方法：`GET`
- 请求参数（含示例）：`/api/comment/list?dishId=1`
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "ok", "data": { "list": [{ "id": 1, "nickname": "陈小雨", "content": "鸡胸一点都不柴，芝麻酱给得刚好。", "rating": 5, "createdAt": "2026-12-01 12:40:00" }] } }
```

- 修改时间：2026-12-14 16:05

---

### 9. 发布评价（需登录）

- 接口路径：`/api/comment/add`
- HTTP 方法：`POST`
- 请求参数（含示例）：

```json
{ "dishId": 1, "content": "鸡胸很嫩，酱汁给得刚好。", "rating": 5 }
```

- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "评价发布成功", "data": { "id": 17 } }
```

- 修改时间：2026-12-14 16:05

---

### 10. 用户注册

- 接口路径：`/api/user/register`
- HTTP 方法：`POST`
- 请求参数（含示例）：

```json
{ "username": "pan_test", "password": "123456", "nickname": "测试用户", "phone": "13800000000", "email": "test@lightfood.cn" }
```

- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "注册成功", "data": { "token": "eyJhbGciOiJIUzI1NiIs...", "user": { "id": 11, "username": "pan_test", "nickname": "测试用户", "role": "user" } } }
```

- 修改时间：2026-12-14 16:05

---

### 11. 用户登录

- 接口路径：`/api/user/login`
- HTTP 方法：`POST`
- 请求参数（含示例）：

```json
{ "username": "panyitian", "password": "admin123" }
```

- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": 1, "username": "panyitian", "nickname": "潘一天", "role": "admin", "lastLogin": "2026-12-14 15:51:22" }
  }
}
```

- 修改时间：2026-12-14 16:05

---

### 12. 当前用户信息（需登录）

- 接口路径：`/api/user/info`
- HTTP 方法：`GET`
- 请求参数（含示例）：请求头 `Authorization: Bearer <token>`
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "ok", "data": { "user": { "id": 1, "username": "panyitian", "nickname": "潘一天", "phone": "13904010906", "email": "panyitian@lightfood.cn", "role": "admin" } } }
```

- 修改时间：2026-12-14 16:05

---

### 13. 修改个人资料（需登录）

- 接口路径：`/api/user/info`
- HTTP 方法：`PUT`
- 请求参数（含示例）：

```json
{ "nickname": "潘一天", "phone": "13904010906", "email": "panyitian@lightfood.cn" }
```

- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "资料已更新", "data": { "user": { "id": 1, "nickname": "潘一天" } } }
```

- 修改时间：2026-12-14 16:05

---

### 14. 我的收藏（需登录）

- 接口路径：`/api/favorite/list`
- HTTP 方法：`GET`
- 请求参数（含示例）：请求头 `Authorization: Bearer <token>`
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "ok", "data": { "total": 3, "list": [{ "favoriteId": 1, "id": 1, "name": "牛油果鸡胸沙拉", "price": "32.00", "cover": "images/dish-01.svg" }] } }
```

- 修改时间：2026-12-14 16:05

---

### 15. 查询是否已收藏（需登录）

- 接口路径：`/api/favorite/check`
- HTTP 方法：`GET`
- 请求参数（含示例）：`/api/favorite/check?dishId=1`
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "ok", "data": { "favorite": true } }
```

- 修改时间：2026-12-14 16:05

---

### 16. 收藏 / 取消收藏（需登录）

- 接口路径：`/api/favorite/toggle`
- HTTP 方法：`POST`
- 请求参数（含示例）：

```json
{ "dishId": 5 }
```

- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "已加入收藏", "data": { "favorite": true } }
```

- 修改时间：2026-12-14 16:05

---

### 17. 我的订单（需登录）

- 接口路径：`/api/order/list`
- HTTP 方法：`GET`
- 请求参数（含示例）：请求头 `Authorization: Bearer <token>`
- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 2,
    "list": [
      {
        "id": 10,
        "orderNo": "LF20261213010",
        "totalAmount": "39.00",
        "itemCount": 2,
        "status": "cancelled",
        "createdAt": "2026-12-13 11:15:00",
        "items": [{ "dishId": 16, "dishName": "三文鱼牛油果饭团", "price": "23.00", "qty": 1, "kcal": 310 }]
      }
    ]
  }
}
```

- 修改时间：2026-12-14 16:05

---

### 18. 提交订单（需登录）

- 接口路径：`/api/order/add`
- HTTP 方法：`POST`
- 请求参数（含示例）：

```json
{ "items": [{ "dishId": 1, "qty": 1 }, { "dishId": 11, "qty": 2 }], "remark": "酱汁单独装" }
```

- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "下单成功", "data": { "id": 11, "orderNo": "LF20261214160512", "totalAmount": 70, "itemCount": 3 } }
```

- 修改时间：2026-12-14 16:05

---

### 19. AI 营养师对话

- 接口路径：`/api/ai/chat`
- HTTP 方法：`POST`
- 请求参数（含示例）：

```json
{ "question": "减脂期午餐怎么搭配？预算 60 元。", "messages": [{ "role": "user", "content": "我在减脂" }] }
```

- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "answer": "小禾来帮你搭配~推荐香煎鸡胸糙米饭(29元)+罗宋蔬菜汤(16元)，总价45元，热量550kcal……",
    "mode": "llm",
    "model": "deepseek-ai/DeepSeek-V3"
  }
}
```

> 未配置密钥或调用失败时自动降级：`mode` 为 `local`，`model` 为 `local-rules`，并附带 `error` 字段说明原因。

- 修改时间：2026-12-14 16:10

---

## 二、后台接口（均需管理员 token）

> 以下接口统一先经过 `authRequired` + `adminRequired`，未登录返回：
> ```json
> { "code": 401, "msg": "未登录或登录已失效", "data": null }
> ```

### 20. 后台菜品列表

- 接口路径：`/api/admin/dish`
- HTTP 方法：`GET`
- 请求参数（含示例）：`/api/admin/dish?page=1&size=8&kw=沙拉&status=1`
- 响应格式（含 JSON 示例）：同 `/api/dish/list`，`data.list` 含 `categoryName`、`status`
- 修改时间：2026-12-14 16:05

---

### 21. 新增菜品

- 接口路径：`/api/admin/dish`
- HTTP 方法：`POST`
- 请求参数（含示例）：

```json
{
  "categoryId": 1, "name": "凯撒鸡肉沙拉", "subtitle": "罗马生菜 · 帕玛森",
  "price": 30, "kcal": 340, "protein": 26, "fat": 15, "carbs": 20, "fiber": 6,
  "weight": 330, "tags": "高蛋白,新品", "cover": "images/dish-01.svg",
  "summary": "经典凯撒酱改良版", "detail": "……", "ingredients": "鸡胸肉、罗马生菜、帕玛森",
  "status": 1, "isRecommend": 0, "rating": 5
}
```

- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "菜品已新增", "data": { "id": 17 } }
```

- 修改时间：2026-12-14 16:05

---

### 22. 修改菜品

- 接口路径：`/api/admin/dish/:id`
- HTTP 方法：`PUT`
- 请求参数（含示例）：`/api/admin/dish/17`，请求体同「新增菜品」
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "菜品已更新", "data": { "id": 17 } }
```

- 修改时间：2026-12-14 16:05

---

### 23. 删除菜品

- 接口路径：`/api/admin/dish/:id`
- HTTP 方法：`DELETE`
- 请求参数（含示例）：`/api/admin/dish/17`
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "菜品已删除", "data": { "id": 17 } }
```

> 若菜品已被订单引用，返回 `{ "code": 409, "msg": "该菜品已被订单引用，不能删除", "data": null }`。

- 修改时间：2026-12-14 16:05

---

### 24. 后台分类列表

- 接口路径：`/api/admin/category`
- HTTP 方法：`GET`
- 请求参数（含示例）：`/api/admin/category?page=1&size=8&kw=沙拉`
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "ok", "data": { "total": 8, "list": [{ "id": 1, "name": "能量沙拉", "slug": "salad", "sortOrder": 10, "status": 1, "dishCount": 3 }] } }
```

- 修改时间：2026-12-14 16:05

---

### 25. 新增分类

- 接口路径：`/api/admin/category`
- HTTP 方法：`POST`
- 请求参数（含示例）：

```json
{ "name": "低脂甜品", "slug": "dessert-lite", "icon": "cake", "summary": "低糖低脂的小份甜点", "sortOrder": 90, "status": 1 }
```

- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "分类已新增", "data": { "id": 9 } }
```

- 修改时间：2026-12-14 16:05

---

### 26. 修改分类

- 接口路径：`/api/admin/category/:id`
- HTTP 方法：`PUT`
- 请求参数（含示例）：`/api/admin/category/9`，请求体同「新增分类」
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "分类已更新", "data": { "id": 9 } }
```

- 修改时间：2026-12-14 16:05

---

### 27. 删除分类

- 接口路径：`/api/admin/category/:id`
- HTTP 方法：`DELETE`
- 请求参数（含示例）：`/api/admin/category/9`
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "分类已删除", "data": { "id": 9 } }
```

> 分类下仍有菜品时返回 `{ "code": 409, "msg": "该分类下仍有菜品，不能删除", "data": null }`。

- 修改时间：2026-12-14 16:05

---

### 28. 后台用户列表

- 接口路径：`/api/admin/user`
- HTTP 方法：`GET`
- 请求参数（含示例）：`/api/admin/user?page=1&size=8&kw=chen`
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "ok", "data": { "total": 10, "list": [{ "id": 2, "username": "chenxiaoyu", "nickname": "陈小雨", "phone": "13812345601", "role": "user", "status": 1, "createdAt": "2026-11-05 12:30:00" }] } }
```

- 修改时间：2026-12-14 16:05

---

### 29. 新增用户

- 接口路径：`/api/admin/user`
- HTTP 方法：`POST`
- 请求参数（含示例）：

```json
{ "username": "pan_staff", "password": "123456", "nickname": "门店店员", "phone": "13800000001", "email": "staff@lightfood.cn", "role": "user" }
```

- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "用户已新增", "data": { "id": 11 } }
```

- 修改时间：2026-12-14 16:05

---

### 30. 修改用户

- 接口路径：`/api/admin/user/:id`
- HTTP 方法：`PUT`
- 请求参数（含示例）：

```json
{ "nickname": "门店店员", "phone": "13800000001", "email": "staff@lightfood.cn", "role": "user", "status": 1 }
```

- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "用户已更新", "data": { "id": 11 } }
```

- 修改时间：2026-12-14 16:05

---

### 31. 删除用户

- 接口路径：`/api/admin/user/:id`
- HTTP 方法：`DELETE`
- 请求参数（含示例）：`/api/admin/user/11`
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "用户已删除", "data": { "id": 11 } }
```

> 不能删除当前登录账号（返回 400）；用户已有订单时返回 409。

- 修改时间：2026-12-14 16:05

---

### 32. 后台订单列表

- 接口路径：`/api/admin/order`
- HTTP 方法：`GET`
- 请求参数（含示例）：`/api/admin/order?page=1&size=8&kw=LF2026&status=paid`
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "ok", "data": { "total": 10, "list": [{ "id": 8, "orderNo": "LF20261210008", "userId": 2, "nickname": "陈小雨", "totalAmount": "45.00", "itemCount": 2, "status": "paid", "createdAt": "2026-12-10 19:10:00" }] } }
```

- 修改时间：2026-12-14 16:05

---

### 33. 修改订单状态

- 接口路径：`/api/admin/order/:id/status`
- HTTP 方法：`PUT`
- 请求参数（含示例）：`/api/admin/order/8/status`

```json
{ "status": "finished" }
```

- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "订单状态已更新", "data": { "id": 8, "status": "finished" } }
```

- 修改时间：2026-12-14 16:05

---

### 34. 删除订单

- 接口路径：`/api/admin/order/:id`
- HTTP 方法：`DELETE`
- 请求参数（含示例）：`/api/admin/order/8`
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "订单已删除", "data": { "id": 8 } }
```

- 修改时间：2026-12-14 16:05

---

### 35. 后台评价列表

- 接口路径：`/api/admin/comment`
- HTTP 方法：`GET`
- 请求参数（含示例）：`/api/admin/comment?page=1&size=8&kw=鸡胸`
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "ok", "data": { "total": 16, "list": [{ "id": 1, "dishId": 1, "dishName": "牛油果鸡胸沙拉", "nickname": "陈小雨", "content": "鸡胸一点都不柴……", "rating": 5, "createdAt": "2026-12-01 12:40:00" }] } }
```

- 修改时间：2026-12-14 16:05

---

### 36. 删除评价

- 接口路径：`/api/admin/comment/:id`
- HTTP 方法：`DELETE`
- 请求参数（含示例）：`/api/admin/comment/16`
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "评价已删除", "data": { "id": 16 } }
```

- 修改时间：2026-12-14 16:05

---

### 37. 仪表盘统计

- 接口路径：`/api/admin/stat/overview`
- HTTP 方法：`GET`
- 请求参数（含示例）：无（请求头带管理员 token）
- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "summary": {
      "dishCount": 16, "categoryCount": 8, "userCount": 10, "orderCount": 10,
      "totalAmount": "581.00", "avgAmount": "64.56", "favoriteCount": 15, "commentCount": 16
    },
    "categories": [{ "name": "能量沙拉", "dishCount": 3, "salesSum": "4250" }],
    "daily": [{ "day": "12-08", "orderCount": 1, "amount": 68 }, { "day": "12-09", "orderCount": 0, "amount": 0 }],
    "topDishes": [{ "name": "香煎鸡胸糙米饭", "sales": 2130, "kcal": 430, "categoryName": "低卡主食" }],
    "orderStatus": [{ "status": "finished", "count": 7 }, { "status": "paid", "count": 2 }]
  }
}
```

- 修改时间：2026-12-14 16:15
