# 轻禾 LightFood 数据库文档

> 姓名：潘一天 | 学号：24001010906 | 时间：2026-12-14 | 大模型：deepseek-flash
>
> 数据库：MySQL 8.4　库名：`pan_lightfood`　字符集：`utf8mb4` / `utf8mb4_general_ci`
> 本文件按**执行顺序**记录建库、建表与测试数据插入的全部 SQL，仅凭本文件即可在新机器上完整重建数据库。
> 追加写入，禁止覆盖已有内容。

---

## 一、表结构总览

| 序号 | 表名 | 说明 | 记录数 | 关联 |
| --- | --- | --- | --- | --- |
| 1 | `pan__category` | 菜品分类 | 8 | 被 dish 引用 |
| 2 | `pan__dish` | 菜品（前台列表 / 详情主数据） | 16 | `category_id` → `pan__category.id` |
| 3 | `pan__user` | 用户（含管理员） | 10 | 被 order / favorite / comment 引用 |
| 4 | `pan__order` | 订单 | 10 | `user_id` → `pan__user.id` |
| 5 | `pan__order_item` | 订单明细 | 22 | `order_id` → `pan__order.id`，`dish_id` → `pan__dish.id` |
| 6 | `pan__favorite` | 菜品收藏 | 15 | 用户 + 菜品联合唯一 |
| 7 | `pan__comment` | 菜品评价 | 16 | `dish_id` / `user_id` |
| 8 | `pan__article` | 品牌内容（故事 / 公告 / 营养知识） | 8 | — |

> 每张表均插入不少于 8 条有真实业务意义的测试数据（见下文 INSERT 语句）。

## 二、执行方式

```bash
# 方式一：直接执行脚本
mysql -uroot -p < backend/sql/pan_lightfood.sql

# 方式二：在 mysql 客户端内
mysql> source /path/to/pan_lightfood.sql
```

> 脚本首行会 `DROP DATABASE IF EXISTS pan_lightfood` 后重建，重复执行会重置为初始测试数据。
> 若路径含中文导致 `source` 失败，可先把脚本复制到纯英文路径（如 `C:/temp/pan_lightfood.sql`）再执行。

## 三、完整 SQL（按执行顺序）

```sql
﻿-- ============================================================
-- 轻食餐馆「轻禾」数据库脚本
-- 姓名：潘一天 | 学号：24001010906 | 时间：2026-12-14
-- 说明：按执行顺序执行本文件即可完整重建数据库（含测试数据）
-- ============================================================

DROP DATABASE IF EXISTS pan_lightfood;
CREATE DATABASE pan_lightfood DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE pan_lightfood;

-- 1. 菜品分类表
CREATE TABLE pan__category (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  slug VARCHAR(50) NOT NULL COMMENT '分类英文标识',
  icon VARCHAR(50) NOT NULL DEFAULT 'leaf' COMMENT '图标标识',
  summary VARCHAR(255) NOT NULL DEFAULT '' COMMENT '分类简介',
  sort_order INT NOT NULL DEFAULT 0 COMMENT '排序值',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '1 上架 0 下架',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_pan_category_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜品分类表';

INSERT INTO pan__category (id, name, slug, icon, summary, sort_order, status, created_at) VALUES
(1, '能量沙拉', 'salad', 'leaf', '当日鲜蔬与优质蛋白组合，一碗吃够一天的膳食纤维。', 10, 1, '2026-11-02 09:10:00'),
(2, '低卡主食', 'staple', 'bowl', '糙米、藜麦、荞麦等低升糖主食，饱腹感强不发胖。', 20, 1, '2026-11-02 09:12:00'),
(3, '轻食卷饼', 'wrap', 'wrap', '全麦饼皮现点现卷，单手可食的通勤午餐。', 30, 1, '2026-11-02 09:15:00'),
(4, '营养汤品', 'soup', 'soup', '慢炖低盐高汤，暖胃又补水的轻负担选择。', 40, 1, '2026-11-02 09:18:00'),
(5, '冷压果蔬汁', 'juice', 'juice', '冷压工艺零添加糖，保留果蔬天然维生素。', 50, 1, '2026-11-02 09:20:00'),
(6, '无糖甜点', 'dessert', 'cake', '用赤藓糖醇与天然果甜替代白砂糖的收尾小食。', 60, 1, '2026-11-02 09:22:00'),
(7, '高蛋白轻食', 'protein', 'dumbbell', '每份蛋白质 30 克以上，训练日与减脂期的主力餐。', 70, 1, '2026-11-02 09:25:00'),
(8, '早餐轻食', 'breakfast', 'sunrise', '十分钟搞定的低脂早餐，早起也能吃得从容。', 80, 1, '2026-11-02 09:28:00');

-- 2. 菜品表
CREATE TABLE pan__dish (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '菜品主键',
  category_id INT UNSIGNED NOT NULL COMMENT '所属分类',
  name VARCHAR(80) NOT NULL COMMENT '菜品名称',
  subtitle VARCHAR(120) NOT NULL DEFAULT '' COMMENT '副标题',
  price DECIMAL(8,2) NOT NULL COMMENT '售价（元）',
  kcal INT NOT NULL DEFAULT 0 COMMENT '热量（千卡）',
  protein DECIMAL(5,1) NOT NULL DEFAULT 0 COMMENT '蛋白质（克）',
  fat DECIMAL(5,1) NOT NULL DEFAULT 0 COMMENT '脂肪（克）',
  carbs DECIMAL(5,1) NOT NULL DEFAULT 0 COMMENT '碳水（克）',
  fiber DECIMAL(5,1) NOT NULL DEFAULT 0 COMMENT '膳食纤维（克）',
  weight INT NOT NULL DEFAULT 0 COMMENT '净含量（克）',
  tags VARCHAR(120) NOT NULL DEFAULT '' COMMENT '标签，逗号分隔',
  cover VARCHAR(150) NOT NULL DEFAULT '' COMMENT '封面图路径',
  summary VARCHAR(255) NOT NULL DEFAULT '' COMMENT '一句话简介',
  detail TEXT COMMENT '详细描述',
  ingredients VARCHAR(255) NOT NULL DEFAULT '' COMMENT '主要食材',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '1 在售 0 下架',
  is_recommend TINYINT NOT NULL DEFAULT 0 COMMENT '1 首页推荐',
  sales INT NOT NULL DEFAULT 0 COMMENT '累计销量',
  rating DECIMAL(2,1) NOT NULL DEFAULT 5.0 COMMENT '评分',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  KEY idx_pan_dish_category (category_id),
  CONSTRAINT fk_pan_dish_category FOREIGN KEY (category_id) REFERENCES pan__category (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜品表';

INSERT INTO pan__dish (id, category_id, name, subtitle, price, kcal, protein, fat, carbs, fiber, weight, tags, cover, summary, detail, ingredients, status, is_recommend, sales, rating, created_at, updated_at) VALUES
(1, 1, '牛油果鸡胸沙拉', '低温慢煮鸡胸 · 半颗牛油果', 32.00, 320, 28.5, 14.2, 18.6, 7.8, 350, '高蛋白,低碳水,招牌', 'images/dish-01.svg', '慢煮鸡胸配半颗牛油果，淋日式芝麻酱，饱腹又清爽。', '鸡胸肉采用 62℃ 低温慢煮 45 分钟，切开依旧是粉嫩的肉汁状态，不柴不腥。搭配半颗成熟牛油果、罗马生菜、樱桃番茄与紫甘蓝丝，膳食纤维一次补齐。酱汁默认日式芝麻，可换成零脂油醋汁。整份热量 320 千卡，蛋白质 28.5 克，适合作为训练后的正餐。', '鸡胸肉、牛油果、罗马生菜、樱桃番茄、紫甘蓝、芝麻酱', 1, 1, 1862, 4.9, '2026-11-03 10:00:00', '2026-12-10 18:20:00'),
(2, 1, '藜麦鲜虾能量碗', '三色藜麦 · 阿根廷红虾', 38.00, 365, 31.2, 9.6, 38.4, 8.2, 380, '高蛋白,高纤维,招牌', 'images/dish-02.svg', '红虾、三色藜麦与烤南瓜，一碗吃出地中海风味。', '阿根廷红虾开背去线后用橄榄油与黑胡椒煎香，配三色藜麦、烤南瓜块、羽衣甘蓝与小番茄。藜麦提供完整的植物蛋白与缓慢释放的碳水，餐后血糖更平稳。酱汁为柠檬香草油醋汁，酸度明亮，解腻效果很好。', '红虾、三色藜麦、烤南瓜、羽衣甘蓝、小番茄、柠檬油醋汁', 1, 1, 1420, 4.8, '2026-11-03 10:05:00', '2026-12-09 11:30:00'),
(3, 1, '烟熏三文鱼谷物碗', '冷熏三文鱼 · 混合谷物', 42.00, 410, 26.8, 16.5, 38.2, 6.4, 360, '富含Omega-3,低GI', 'images/dish-03.svg', '挪威冷熏三文鱼配混合谷物，Omega-3 与纤维兼得。', '三文鱼选用挪威冷熏工艺，油脂香气突出且不腥。谷物部分由糙米、燕麦米与小扁豆混合煮制，口感有层次。搭配水波蛋、芝麻菜与刺山柑，撒上少许海盐与柠檬皮屑即可。整份脂肪以不饱和脂肪酸为主，适合需要补充 Omega-3 的人群。', '冷熏三文鱼、糙米、燕麦米、小扁豆、水波蛋、芝麻菜', 1, 1, 968, 4.8, '2026-11-03 10:10:00', '2026-12-08 09:15:00'),
(4, 2, '香煎鸡胸糙米饭', '低脂鸡胸 · 三色糙米', 29.00, 430, 34.6, 9.8, 52.4, 6.2, 420, '高蛋白,低脂,工作餐', 'images/dish-04.svg', '经典减脂工作餐，蛋白质 34 克，热量可控。', '鸡胸肉提前用迷迭香、蒜末与黑胡椒腌制 4 小时，煎至表面金黄。糙米提前浸泡后与藜麦同煮，粒粒分明。配菜为清炒西兰花与胡萝卜，用少量橄榄油快炒保留脆度。整份 430 千卡，是门店复购率最高的工作日午餐。', '鸡胸肉、三色糙米、西兰花、胡萝卜、迷迭香', 1, 1, 2130, 4.7, '2026-11-03 10:15:00', '2026-12-11 12:40:00'),
(5, 2, '黑椒牛肉藜麦饭', '谷饲牛肉 · 黑椒汁', 36.00, 465, 30.2, 15.4, 46.8, 5.6, 400, '高蛋白,增肌,饱腹', 'images/dish-05.svg', '谷饲牛肉粒配藜麦饭，增肌期的扎实选择。', '牛里脊切粒后大火快煎锁住肉汁，撒现磨黑胡椒与少量海盐。藜麦饭中拌入烤彩椒与洋葱碎增加甜味。配一份清烤芦笋，整份蛋白质 30.2 克，适合力量训练后的窗口期食用。', '牛里脊、三色藜麦、彩椒、洋葱、芦笋、黑胡椒', 1, 0, 878, 4.7, '2026-11-04 09:00:00', '2026-12-07 19:05:00'),
(6, 2, '南瓜鹰嘴豆咖喱饭', '植物蛋白 · 微辣咖喱', 26.00, 380, 15.6, 10.2, 56.4, 9.8, 400, '素食,高纤维,植物蛋白', 'images/dish-06.svg', '全植物配方，鹰嘴豆与南瓜撐起蛋白质与甜味。', '南瓜与鹰嘴豆在咖喱粉、姜黄与小茴香中慢炖 30 分钟，酱汁浓稠挂在食材表面。搭配糙米饭与一小份酸黄瓜。整份纯素无五辛，膳食纤维 9.8 克，是素食客人的固定选项。', '南瓜、鹰嘴豆、糙米、咖喱粉、姜黄、小茴香', 1, 0, 654, 4.6, '2026-11-04 09:10:00', '2026-12-06 13:20:00'),
(7, 3, '全麦鸡胸卷饼', '全麦饼皮 · 现点现卷', 24.00, 355, 26.4, 11.6, 34.2, 5.4, 300, '便携,高蛋白,通勤', 'images/dish-07.svg', '全麦饼皮裹鸡胸与蔬菜，单手就能吃完的午餐。', '饼皮为 100% 全麦粉现擀现烙，带轻微麦香。内馅有香煎鸡胸条、生菜、番茄片与酸奶芥末酱，酱料以希腊酸奶替代蛋黄酱，脂肪减半。卷好后对切装盒，适合通勤路上或工位快速解决。', '全麦饼皮、鸡胸肉、生菜、番茄、希腊酸奶、芥末', 1, 1, 1320, 4.7, '2026-11-04 09:20:00', '2026-12-10 12:10:00'),
(8, 3, '墨西哥牛油果卷', '微辣莎莎 · 牛油果', 27.00, 390, 18.2, 16.8, 42.6, 7.2, 320, '素食可做,微辣', 'images/dish-08.svg', '莎莎酱的酸辣配牛油果的绵密，味道很有记忆点。', '牛油果压成泥后拌入青柠汁与香菜，抹在菠菜饼皮上，再铺黑豆、玉米粒、番茄莎莎与少量切达芝士。可做纯素版本（去芝士）。整体风味偏墨西哥街头小吃，微辣开胃。', '菠菜饼皮、牛油果、黑豆、玉米粒、番茄莎莎、香菜', 1, 0, 742, 4.6, '2026-11-05 09:00:00', '2026-12-05 17:45:00'),
(9, 4, '罗宋蔬菜汤', '番茄牛腩 · 慢炖 2 小时', 16.00, 120, 8.4, 4.2, 12.6, 3.1, 320, '低卡,暖胃,高汤', 'images/dish-09.svg', '番茄与牛腩慢炖两小时，酸香浓郁只有 120 千卡。', '牛腩先焯水去沫，与番茄、洋葱、西芹、胡萝卜一起小火慢炖 2 小时，最后用少量番茄膏提色。汤体浓而不腻，几乎没有额外油脂。搭配一片全麦面包热量也很友好。', '牛腩、番茄、洋葱、西芹、胡萝卜、番茄膏', 1, 1, 1520, 4.8, '2026-11-05 09:10:00', '2026-12-09 18:30:00'),
(10, 4, '菌菇豆腐味噌汤', '五种菌菇 · 白味噌', 18.00, 96, 6.8, 3.6, 8.2, 2.4, 300, '低卡,素食,鲜味', 'images/dish-10.svg', '五种菌菇吊出鲜味，白味噌收尾，只有 96 千卡。', '白玉菇、蟹味菇、杏鲍菇、香菇与木耳先用昆布高汤煮出鲜味，关火后化开白味噌，避免久煮破坏风味。加入嫩豆腐块与葱花。整份 96 千卡，适合作为正餐的前汤或夜宵。', '白玉菇、蟹味菇、杏鲍菇、香菇、木耳、嫩豆腐、白味噌', 1, 0, 690, 4.5, '2026-11-05 09:20:00', '2026-12-04 20:10:00'),
(11, 5, '羽衣甘蓝苹果汁', '冷压 · 零添加糖', 19.00, 88, 1.2, 0.4, 20.6, 2.8, 350, '轻断食,零添加,维C', 'images/dish-11.svg', '羽衣甘蓝配青苹果，冷压出的一杯绿色。', '羽衣甘蓝、青苹果、黄瓜与少量柠檬冷压榨汁，全程低温避免氧化。入口先是苹果的清甜，尾段是羽衣甘蓝的青草香。零添加糖与蜂蜜，冷藏保存 24 小时内饮用完毕。', '羽衣甘蓝、青苹果、黄瓜、柠檬', 1, 0, 1130, 4.6, '2026-11-06 09:00:00', '2026-12-11 08:50:00'),
(12, 5, '冷压胡萝卜橙汁', '维A炮弹 · 现榨', 18.00, 76, 1.6, 0.3, 17.2, 1.9, 350, '维A,零添加,早餐', 'images/dish-12.svg', '胡萝卜与脐橙的经典组合，甜度来自水果本身。', '胡萝卜与脐橙按 1:2 比例冷压，加入一小片生姜提味。胡萝卜素在少量脂肪环境下吸收更好，建议搭配含坚果的餐品一起食用。不加糖不加水，冷藏后风味最佳。', '胡萝卜、脐橙、生姜', 1, 0, 884, 4.5, '2026-11-06 09:10:00', '2026-12-10 08:30:00'),
(13, 6, '希腊酸奶莓果杯', '无糖酸奶 · 混合莓果', 22.00, 165, 12.4, 5.6, 16.8, 3.2, 220, '无糖,高蛋白,下午茶', 'images/dish-13.svg', '希腊酸奶配蓝莓与树莓，下午三点的低负担甜点。', '希腊酸奶经过三次过滤，质地浓稠蛋白质含量翻倍。上面铺蓝莓、树莓与少量烤燕麦脆，用赤藓糖醇提供甜味，整份不加白砂糖。165 千卡，适合当作下午茶替代蛋糕。', '希腊酸奶、蓝莓、树莓、燕麦脆、赤藓糖醇', 1, 0, 965, 4.7, '2026-11-06 09:20:00', '2026-12-08 15:40:00'),
(14, 6, '生可可燕麦能量球', '无烘焙 · 三颗装', 15.00, 120, 3.8, 6.2, 12.4, 2.6, 60, '无糖,便携,健身', 'images/dish-14.svg', '椰枣与生可可打成的能量球，训练前的快速补给。', '椰枣、燕麦、生可可粉与杏仁碎用料理机打成团，冷藏定型后搓成小球，全程无烘焙。甜味全部来自椰枣，不额外加糖。三颗一份 120 千卡，训练前 30 分钟食用能快速供能。', '椰枣、燕麦、生可可粉、杏仁碎、椰子碎', 1, 0, 528, 4.6, '2026-11-07 09:00:00', '2026-12-03 16:20:00'),
(15, 8, '溏心蛋牛油果吐司', '酸种面包 · 六分熟蛋', 21.00, 280, 14.2, 13.6, 24.8, 4.8, 240, '早餐,高蛋白,快手', 'images/dish-15.svg', '酸种吐司抹牛油果泥，压一颗六分熟溏心蛋。', '酸种面包切片烤至边缘微脆，抹上现压牛油果泥，撒黑胡椒与辣椒碎，最后放一颗煮 6 分 30 秒的溏心蛋。切开时蛋液流下，配一小份芝麻菜解腻。10 分钟内可出餐。', '酸种面包、牛油果、鸡蛋、芝麻菜、辣椒碎', 1, 1, 1245, 4.8, '2026-11-07 09:10:00', '2026-12-12 08:20:00'),
(16, 7, '三文鱼牛油果饭团', '高蛋白 · 两个装', 23.00, 310, 22.6, 12.8, 28.4, 3.6, 200, '高蛋白,便携,训练后', 'images/dish-16.svg', '三文鱼与牛油果捏成的饭团，训练后补充蛋白。', '寿司米拌少量米醋，包入煎三文鱼块与牛油果，外层裹海苔碎与白芝麻。两个一份 310 千卡，蛋白质 22.6 克，冷藏后口感依旧柔软，适合带去健身房。', '寿司米、三文鱼、牛油果、海苔、白芝麻', 1, 1, 812, 4.7, '2026-11-07 09:20:00', '2026-12-07 21:00:00');

-- 3. 用户表
CREATE TABLE pan__user (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  username VARCHAR(50) NOT NULL COMMENT '登录账号',
  password VARCHAR(100) NOT NULL COMMENT 'bcrypt 加密后的密码',
  nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  phone VARCHAR(20) NOT NULL DEFAULT '' COMMENT '手机号',
  email VARCHAR(80) NOT NULL DEFAULT '' COMMENT '邮箱',
  avatar VARCHAR(150) NOT NULL DEFAULT 'images/avatar-default.svg' COMMENT '头像',
  role VARCHAR(20) NOT NULL DEFAULT 'user' COMMENT '角色 user / admin',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '1 正常 0 禁用',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  last_login DATETIME NULL COMMENT '最后登录时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_pan_user_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

INSERT INTO pan__user (id, username, password, nickname, phone, email, avatar, role, status, created_at, last_login) VALUES
(1, 'panyitian', '$2b$10$kIXyj9Kok/g04MCQKDsYb.DKkGmlF1vYAgY9ViQD8QtD4I3Oeaev6', '潘一天', '13904010906', 'panyitian@lightfood.cn', 'images/avatar-default.svg', 'admin', 1, '2026-11-01 08:00:00', '2026-12-14 09:20:00'),
(2, 'chenxiaoyu', '$2b$10$BBu1MkRHzGhvj.mIEbrp4.sl9oW4WFcQhQ75lQb7hfb//8rXtZUKO', '陈小雨', '13812345601', 'chenxiaoyu@163.com', 'images/avatar-default.svg', 'user', 1, '2026-11-05 12:30:00', '2026-12-13 19:05:00'),
(3, 'linjiayi', '$2b$10$BBu1MkRHzGhvj.mIEbrp4.sl9oW4WFcQhQ75lQb7hfb//8rXtZUKO', '林嘉怡', '13812345602', 'linjiayi@qq.com', 'images/avatar-default.svg', 'user', 1, '2026-11-06 18:12:00', '2026-12-12 12:40:00'),
(4, 'zhaomengqi', '$2b$10$BBu1MkRHzGhvj.mIEbrp4.sl9oW4WFcQhQ75lQb7hfb//8rXtZUKO', '赵梦琪', '13812345603', 'zhaomengqi@126.com', 'images/avatar-default.svg', 'user', 1, '2026-11-08 09:45:00', '2026-12-11 08:15:00'),
(5, 'wangshuya', '$2b$10$BBu1MkRHzGhvj.mIEbrp4.sl9oW4WFcQhQ75lQb7hfb//8rXtZUKO', '王舒雅', '13812345604', 'wangshuya@163.com', 'images/avatar-default.svg', 'user', 1, '2026-11-10 20:30:00', '2026-12-10 17:50:00'),
(6, 'sunhaoran', '$2b$10$BBu1MkRHzGhvj.mIEbrp4.sl9oW4WFcQhQ75lQb7hfb//8rXtZUKO', '孙浩然', '13812345605', 'sunhaoran@qq.com', 'images/avatar-default.svg', 'user', 1, '2026-11-12 11:20:00', '2026-12-09 20:25:00'),
(7, 'zhouyiwen', '$2b$10$BBu1MkRHzGhvj.mIEbrp4.sl9oW4WFcQhQ75lQb7hfb//8rXtZUKO', '周逸文', '13812345606', 'zhouyiwen@126.com', 'images/avatar-default.svg', 'user', 1, '2026-11-15 16:05:00', '2026-12-08 11:10:00'),
(8, 'hujiaxin', '$2b$10$BBu1MkRHzGhvj.mIEbrp4.sl9oW4WFcQhQ75lQb7hfb//8rXtZUKO', '胡佳欣', '13812345607', 'hujiaxin@163.com', 'images/avatar-default.svg', 'user', 1, '2026-11-18 10:10:00', '2026-12-07 13:30:00'),
(9, 'guoxiaoxuan', '$2b$10$BBu1MkRHzGhvj.mIEbrp4.sl9oW4WFcQhQ75lQb7hfb//8rXtZUKO', '郭晓萱', '13812345608', 'guoxiaoxuan@qq.com', 'images/avatar-default.svg', 'user', 1, '2026-11-21 14:55:00', '2026-12-06 19:45:00'),
(10, 'tangzixuan', '$2b$10$BBu1MkRHzGhvj.mIEbrp4.sl9oW4WFcQhQ75lQb7hfb//8rXtZUKO', '唐子轩', '13812345609', 'tangzixuan@126.com', 'images/avatar-default.svg', 'user', 1, '2026-11-25 09:35:00', '2026-12-05 12:20:00');

-- 4. 订单表
CREATE TABLE pan__order (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '订单主键',
  order_no VARCHAR(32) NOT NULL COMMENT '订单号',
  user_id INT UNSIGNED NOT NULL COMMENT '下单用户',
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT '订单总额',
  item_count INT NOT NULL DEFAULT 0 COMMENT '商品件数',
  status VARCHAR(20) NOT NULL DEFAULT 'paid' COMMENT 'paid 已支付 / finished 已完成 / cancelled 已取消',
  remark VARCHAR(255) NOT NULL DEFAULT '' COMMENT '备注',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '下单时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_pan_order_no (order_no),
  KEY idx_pan_order_user (user_id),
  CONSTRAINT fk_pan_order_user FOREIGN KEY (user_id) REFERENCES pan__user (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

INSERT INTO pan__order (id, order_no, user_id, total_amount, item_count, status, remark, created_at) VALUES
(1, 'LF20261201001', 2, 70.00, 2, 'finished', '芝麻酱单独装', '2026-12-01 12:05:00'),
(2, 'LF20261202002', 3, 38.00, 1, 'finished', '', '2026-12-02 12:40:00'),
(3, 'LF20261203003', 4, 81.00, 3, 'finished', '不要香菜', '2026-12-03 11:50:00'),
(4, 'LF20261204004', 5, 53.00, 2, 'finished', '', '2026-12-04 18:20:00'),
(5, 'LF20261205005', 6, 96.00, 3, 'finished', '饮料少冰', '2026-12-05 12:15:00'),
(6, 'LF20261206006', 7, 42.00, 1, 'finished', '', '2026-12-06 11:35:00'),
(7, 'LF20261208007', 8, 68.00, 2, 'finished', '打包', '2026-12-08 12:25:00'),
(8, 'LF20261210008', 2, 45.00, 2, 'paid', '', '2026-12-10 19:10:00'),
(9, 'LF20261212009', 9, 88.00, 3, 'paid', '加一份餐具', '2026-12-12 12:55:00'),
(10, 'LF20261213010', 10, 39.00, 2, 'cancelled', '临时取消', '2026-12-13 11:15:00');

-- 5. 订单明细表
CREATE TABLE pan__order_item (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '明细主键',
  order_id INT UNSIGNED NOT NULL COMMENT '所属订单',
  dish_id INT UNSIGNED NOT NULL COMMENT '菜品',
  dish_name VARCHAR(80) NOT NULL COMMENT '下单时的菜品名称快照',
  price DECIMAL(8,2) NOT NULL COMMENT '下单单价',
  qty INT NOT NULL DEFAULT 1 COMMENT '数量',
  kcal INT NOT NULL DEFAULT 0 COMMENT '单份热量',
  PRIMARY KEY (id),
  KEY idx_pan_item_order (order_id),
  KEY idx_pan_item_dish (dish_id),
  CONSTRAINT fk_pan_item_order FOREIGN KEY (order_id) REFERENCES pan__order (id),
  CONSTRAINT fk_pan_item_dish FOREIGN KEY (dish_id) REFERENCES pan__dish (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单明细表';

INSERT INTO pan__order_item (id, order_id, dish_id, dish_name, price, qty, kcal) VALUES
(1, 1, 1, '牛油果鸡胸沙拉', 32.00, 1, 320),
(2, 1, 2, '藜麦鲜虾能量碗', 38.00, 1, 365),
(3, 2, 2, '藜麦鲜虾能量碗', 38.00, 1, 365),
(4, 3, 4, '香煎鸡胸糙米饭', 29.00, 1, 430),
(5, 3, 6, '南瓜鹰嘴豆咖喱饭', 26.00, 1, 380),
(6, 3, 10, '菌菇豆腐味噌汤', 18.00, 1, 96),
(7, 4, 5, '黑椒牛肉藜麦饭', 36.00, 1, 465),
(8, 4, 12, '冷压胡萝卜橙汁', 18.00, 1, 76),
(9, 5, 1, '牛油果鸡胸沙拉', 32.00, 1, 320),
(10, 5, 3, '烟熏三文鱼谷物碗', 42.00, 1, 410),
(11, 5, 13, '希腊酸奶莓果杯', 22.00, 1, 165),
(12, 6, 3, '烟熏三文鱼谷物碗', 42.00, 1, 410),
(13, 7, 7, '全麦鸡胸卷饼', 24.00, 1, 355),
(14, 7, 9, '罗宋蔬菜汤', 16.00, 1, 120),
(15, 7, 11, '羽衣甘蓝苹果汁', 19.00, 1, 88),
(16, 8, 15, '溏心蛋牛油果吐司', 21.00, 1, 280),
(17, 8, 14, '生可可燕麦能量球', 15.00, 1, 120),
(18, 9, 2, '藜麦鲜虾能量碗', 38.00, 1, 365),
(19, 9, 8, '墨西哥牛油果卷', 27.00, 1, 390),
(20, 9, 14, '生可可燕麦能量球', 15.00, 1, 120),
(21, 10, 16, '三文鱼牛油果饭团', 23.00, 1, 310),
(22, 10, 9, '罗宋蔬菜汤', 16.00, 1, 120);

-- 6. 收藏表
CREATE TABLE pan__favorite (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '收藏主键',
  user_id INT UNSIGNED NOT NULL COMMENT '用户',
  dish_id INT UNSIGNED NOT NULL COMMENT '菜品',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_pan_fav_user_dish (user_id, dish_id),
  CONSTRAINT fk_pan_fav_user FOREIGN KEY (user_id) REFERENCES pan__user (id),
  CONSTRAINT fk_pan_fav_dish FOREIGN KEY (dish_id) REFERENCES pan__dish (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜品收藏表';

INSERT INTO pan__favorite (id, user_id, dish_id, created_at) VALUES
(1, 2, 1, '2026-12-01 12:10:00'),
(2, 2, 2, '2026-12-03 12:20:00'),
(3, 2, 11, '2026-12-05 08:40:00'),
(4, 3, 3, '2026-12-02 12:45:00'),
(5, 3, 9, '2026-12-06 18:30:00'),
(6, 4, 4, '2026-12-03 11:55:00'),
(7, 4, 15, '2026-12-09 08:15:00'),
(8, 5, 5, '2026-12-04 18:25:00'),
(9, 5, 13, '2026-12-08 15:50:00'),
(10, 6, 1, '2026-12-05 12:20:00'),
(11, 7, 2, '2026-12-06 11:40:00'),
(12, 8, 7, '2026-12-08 12:30:00'),
(13, 9, 3, '2026-12-12 13:00:00'),
(14, 9, 8, '2026-12-12 13:02:00'),
(15, 10, 16, '2026-12-13 11:20:00');

-- 7. 评价表
CREATE TABLE pan__comment (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '评价主键',
  dish_id INT UNSIGNED NOT NULL COMMENT '菜品',
  user_id INT UNSIGNED NOT NULL COMMENT '用户',
  nickname VARCHAR(50) NOT NULL COMMENT '昵称快照',
  content VARCHAR(500) NOT NULL COMMENT '评价内容',
  rating TINYINT NOT NULL DEFAULT 5 COMMENT '评分 1-5',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评价时间',
  PRIMARY KEY (id),
  KEY idx_pan_comment_dish (dish_id),
  CONSTRAINT fk_pan_comment_dish FOREIGN KEY (dish_id) REFERENCES pan__dish (id),
  CONSTRAINT fk_pan_comment_user FOREIGN KEY (user_id) REFERENCES pan__user (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜品评价表';

INSERT INTO pan__comment (id, dish_id, user_id, nickname, content, rating, created_at) VALUES
(1, 1, 2, '陈小雨', '鸡胸一点都不柴，芝麻酱给得刚好，办公室同事都跟着点了。', 5, '2026-12-01 12:40:00'),
(2, 1, 6, '孙浩然', '牛油果熟度很好，分量对女生来说刚刚好。', 5, '2026-12-05 12:55:00'),
(3, 2, 3, '林嘉怡', '红虾很新鲜，藜麦煮得粒粒分明，柠檬汁很提味。', 5, '2026-12-02 13:10:00'),
(4, 2, 7, '周逸文', '唯一的小建议是酱汁可以再多一点。', 4, '2026-12-06 12:05:00'),
(5, 3, 3, '林嘉怡', '三文鱼油脂香很足，配的水波蛋是惊喜。', 5, '2026-12-02 13:15:00'),
(6, 3, 9, '郭晓萱', '分量偏小，男生可能不太够，但味道确实好。', 4, '2026-12-12 13:20:00'),
(7, 4, 4, '赵梦琪', '每周三固定点这个，米粒不粘，鸡胸有迷迭香的味道。', 5, '2026-12-03 12:10:00'),
(8, 5, 5, '王舒雅', '牛肉很嫩，黑椒味够足，增肌期吃很踏实。', 5, '2026-12-04 18:50:00'),
(9, 6, 4, '赵梦琪', '素食朋友推荐给我的，南瓜的甜配咖喱很搭。', 5, '2026-12-03 12:15:00'),
(10, 7, 8, '胡佳欣', '饼皮有麦香，酸奶芥末酱比蛋黄酱清爽很多。', 5, '2026-12-08 12:45:00'),
(11, 9, 3, '林嘉怡', '罗宋汤酸甜适口，冬天喝一碗很舒服。', 5, '2026-12-06 18:40:00'),
(12, 11, 2, '陈小雨', '没有加糖，喝得出来是苹果本身的甜，早上很清爽。', 5, '2026-12-05 08:55:00'),
(13, 13, 5, '王舒雅', '酸奶很稠，莓果新鲜，下午茶替代蛋糕完全够。', 5, '2026-12-08 16:05:00'),
(14, 15, 4, '赵梦琪', '溏心蛋火候完美，酸种面包烤得刚好。', 5, '2026-12-09 08:30:00'),
(15, 15, 10, '唐子轩', '出餐很快，上班前吃一份很顶。', 5, '2026-12-13 11:30:00'),
(16, 16, 9, '郭晓萱', '带去健身房很方便，两个正好一顿。', 4, '2026-12-12 13:25:00');

-- 8. 品牌内容表（关于页 / 首页文案，可后台维护）
CREATE TABLE pan__article (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '内容主键',
  title VARCHAR(120) NOT NULL COMMENT '标题',
  category VARCHAR(30) NOT NULL DEFAULT 'story' COMMENT 'story 品牌故事 / notice 门店公告 / guide 营养知识',
  content TEXT COMMENT '正文',
  cover VARCHAR(150) NOT NULL DEFAULT '' COMMENT '配图',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '1 展示 0 隐藏',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='品牌内容表';

INSERT INTO pan__article (id, title, category, content, cover, status, created_at) VALUES
(1, '从一份沙拉开始的轻食实验', 'story', '2024 年冬天，我们在软件园的一间小厨房里做了第一份牛油果鸡胸沙拉。那时候只是想让加班的人吃上一顿不油腻的晚饭。两年过去，菜单从 3 道变成 16 道，但每一份仍然坚持当天采购、当天备料、当天售完。', 'images/story-01.svg', 1, '2026-11-02 10:00:00'),
(2, '每一份都标注热量与三大营养素', 'guide', '我们把每道菜的热量、蛋白质、脂肪、碳水和膳食纤维都写在详情页上，数据来自后厨的称重记录与营养成分表换算，不是估算。你可以据此安排一天的摄入。', 'images/story-02.svg', 1, '2026-11-04 10:00:00'),
(3, '十二月门店公告', 'notice', '12 月 24 日、25 日门店正常营业，营业时间调整为 10:00–20:00。节日期间订单较多，建议提前 30 分钟下单。', 'images/story-03.svg', 1, '2026-12-01 09:00:00'),
(4, '低温慢煮，为什么值得多等 10 分钟', 'guide', '低温慢煮让鸡胸的中心温度稳定在 62℃，蛋白质缓慢变性，水分流失更少。这就是为什么我们的鸡胸切开还有肉汁，而不是干柴的口感。', 'images/story-04.svg', 1, '2026-11-12 10:00:00'),
(5, '关于冷压果汁的 24 小时', 'guide', '冷压全程不产生高温，氧化速度更慢。我们建议在 24 小时内喝完，超过时间的果汁虽然不会立刻变质，但维生素 C 的损失会明显增加。', 'images/story-05.svg', 1, '2026-11-20 10:00:00'),
(6, '轻食不等于只吃草', 'story', '很多人以为轻食就是水煮菜。我们更愿意把它理解成「热量可控、营养完整」的一餐：有蛋白质、有主食、有蔬菜，也有让你愿意吃完的味道。', 'images/story-06.svg', 1, '2026-11-26 10:00:00'),
(7, '门店地址与营业时间', 'notice', '大连市软件园东路 12 号一层，周一至周日 10:00–21:00。堂食 24 个座位，支持外带与自提。', 'images/story-07.svg', 1, '2026-11-28 10:00:00'),
(8, '会员积分规则', 'notice', '每消费 1 元累计 1 积分，100 积分可抵扣 10 元。积分自获得之日起 12 个月内有效，过期自动清零。', 'images/story-08.svg', 1, '2026-12-02 10:00:00');
```

## 四、执行结果校验

执行完成后可用下面的语句核对数据是否完整（应与表格中的记录数一致）：

```sql
USE pan_lightfood;
SELECT
  (SELECT COUNT(*) FROM pan__category)   AS category_count,
  (SELECT COUNT(*) FROM pan__dish)       AS dish_count,
  (SELECT COUNT(*) FROM pan__user)       AS user_count,
  (SELECT COUNT(*) FROM pan__order)      AS order_count,
  (SELECT COUNT(*) FROM pan__order_item) AS item_count,
  (SELECT COUNT(*) FROM pan__favorite)   AS favorite_count,
  (SELECT COUNT(*) FROM pan__comment)    AS comment_count,
  (SELECT COUNT(*) FROM pan__article)    AS article_count;
```

预期结果：

```
category_count  dish_count  user_count  order_count  item_count  favorite_count  comment_count  article_count
8               16          10          10           22          15              16             8
```

## 五、修改记录（追加）

| 时间 | 变更内容 |
| --- | --- |
| 2026-12-14 15:50 | 首次建库：创建 8 张表并写入全部测试数据 |
| 2026-12-14 15:56 | 调整测试数据：将菜品 7「全麦鸡胸卷饼」、16「三文鱼牛油果饭团」标记为首页推荐（`is_recommend = 1`），对应 SQL：`UPDATE pan__dish SET is_recommend = 1 WHERE id IN (7, 16);` |
| 2026-12-14 16:00 | 联调测试期间产生的临时订单与评价已清理，`sales` 字段同步回滚 |
