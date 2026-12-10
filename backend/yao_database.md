# 姓名：药恩祈 | 学号：24001010631 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash

# 数据库变更记录（按执行顺序追加写入，禁止覆盖已有内容）

> 仅凭本文件即可在新机器上完整重建数据库。执行前请确保 MySQL 已启动。

---

## 2026-11-30 14:22 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS `yao_campus_trade`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `yao_campus_trade`;
```

- 说明：项目主库，后续所有业务表均建在此库中
- 执行结果：成功（MySQL 8.0.43）

---

## 2026-11-30 14:56 创建数据库（命名前缀统一调整为 yao）

```sql
CREATE DATABASE IF NOT EXISTS `yao_campus_trade`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `yao_campus_trade`;
```

- 说明：按新的 yao 命名规范重建项目主库，backend/.env 中 DB_NAME 同步为 yao_campus_trade
- 执行结果：成功（MySQL 8.0.43）

---

## 2026-12-03 项目更名为「网易云音乐页面的制作与模仿」，主库同步更名

```sql
CREATE DATABASE IF NOT EXISTS `yao_netease_music`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `yao_netease_music`;
```

- 说明：项目名称调整为「网易云音乐页面的制作与模仿」，主库更名为 yao_netease_music，backend/.env 中 DB_NAME 同步更新
- 执行结果：成功（MySQL 8.0.43）

---

## 2026-12-03 15:30 创建 5 张业务表并写入测试数据（可通过 backend/sql/yao_init.sql 一键重建）

- 说明：用户表 / 分类表 / 歌单表 / 歌曲表 / 评论表，每表 ≥ 8 条真实业务测试数据
- 执行方式：`node scripts/yao_init_db.js`（读取并执行 sql/yao_init.sql）
- 执行结果：成功（5 张表 + 9 用户 + 8 分类 + 12 歌单 + 24 歌曲 + 10 评论）

```sql
CREATE DATABASE IF NOT EXISTS yao_netease_music
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE yao_netease_music;

SET NAMES utf8mb4;

DROP TABLE IF EXISTS yao_comment;
DROP TABLE IF EXISTS yao_song;
DROP TABLE IF EXISTS yao_playlist;
DROP TABLE IF EXISTS yao_category;
DROP TABLE IF EXISTS yao_user;

CREATE TABLE yao_user (
  yao_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  yao_username VARCHAR(50) NOT NULL COMMENT '登录名',
  yao_password VARCHAR(128) NOT NULL COMMENT 'SHA-256(盐+密码)',
  yao_salt VARCHAR(32) NOT NULL COMMENT '密码盐',
  yao_email VARCHAR(100) NOT NULL DEFAULT '' COMMENT '邮箱',
  yao_nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  yao_avatar_color VARCHAR(100) NOT NULL DEFAULT '#c20c0c' COMMENT '头像底色',
  yao_role TINYINT NOT NULL DEFAULT 0 COMMENT '0普通用户 1管理员',
  yao_status TINYINT NOT NULL DEFAULT 1 COMMENT '1正常 0禁用',
  yao_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (yao_id),
  UNIQUE KEY yao_uk_username (yao_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

INSERT INTO yao_user
(yao_username, yao_password, yao_salt, yao_email, yao_nickname, yao_avatar_color, yao_role, yao_status, yao_created_at) VALUES
('admin','eb39cc41484503ce697f4536d6752a317beed4696d43accf8503a5f73037f30b','yao1000','admin@yaomusic.cn','云音乐管理员','linear-gradient(135deg,#f0663f,#a41010)',1,1,DATE_SUB(NOW(), INTERVAL 60 DAY)),
('yao_enqi','1a6ce8c39538e1aa057da1c331889b1fbef10bbd117b6a58ffade460f410c1c8','yao1001','enqi@yaomusic.cn','药恩祈','linear-gradient(135deg,#8fb8ff,#3a5fcd)',0,1,DATE_SUB(NOW(), INTERVAL 20 DAY)),
('music_lover','157e7e0b8305991137dd352b3cce13335fd267f5d965842da3778a43c4055e06','yao1002','lover@yaomusic.cn','音乐爱好者','linear-gradient(135deg,#f7c56b,#d98418)',0,1,DATE_SUB(NOW(), INTERVAL 18 DAY)),
('xiaoyu','28cbd453803d8a3a81ce630ab76f92694e220b00106bb801f271d6d4f2935191','yao1003','xiaoyu@yaomusic.cn','小雨','linear-gradient(135deg,#9ee0c4,#2f9e6f)',0,1,DATE_SUB(NOW(), INTERVAL 15 DAY)),
('chenmo','3b4a54b71528bbf4009ef7b65c41e877054110d84e2c86954ff629e9c2811c4e','yao1004','chenmo@yaomusic.cn','沉默是金','linear-gradient(135deg,#c3b3f0,#6a4bbf)',0,1,DATE_SUB(NOW(), INTERVAL 12 DAY)),
('luna','ff84ff109e61a354e29ea6b2fc94c5ac7e0205248f2ec45f7669351d35ccfed0','yao1005','luna@yaomusic.cn','露娜','linear-gradient(135deg,#ffb3d1,#c0286b)',0,1,DATE_SUB(NOW(), INTERVAL 9 DAY)),
('rockfan','47e35b378005f29c5b67c85197bf2a94ac6d558c49202bd590c9a5add2781b1c','yao1006','rock@yaomusic.cn','摇滚青年','linear-gradient(135deg,#f58c8c,#a11d1d)',0,1,DATE_SUB(NOW(), INTERVAL 6 DAY)),
('folker','1fcaa3b13e6ac4cb6e7174dbcabb3f57938b65ad536b7a9e6d2652159ca280d6','yao1007','folk@yaomusic.cn','民谣诗人','linear-gradient(135deg,#d8c39a,#8a6b34)',0,1,DATE_SUB(NOW(), INTERVAL 3 DAY)),
('pianist','c7dd5ae6f27f1145fb9cb8db20b7d40adf7f046a2f05e5cd32c651cd70d6dcaa','yao1008','piano@yaomusic.cn','琴键上的猫','linear-gradient(135deg,#a9d8e8,#2b7c99)',0,0,DATE_SUB(NOW(), INTERVAL 1 DAY));

CREATE TABLE yao_category (
  yao_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  yao_name VARCHAR(30) NOT NULL COMMENT '分类名称',
  yao_sort INT NOT NULL DEFAULT 0 COMMENT '排序值',
  yao_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (yao_id),
  UNIQUE KEY yao_uk_name (yao_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌单分类表';

INSERT INTO yao_category (yao_name, yao_sort, yao_created_at) VALUES
('华语',1,DATE_SUB(NOW(), INTERVAL 50 DAY)),('流行',2,DATE_SUB(NOW(), INTERVAL 49 DAY)),
('摇滚',3,DATE_SUB(NOW(), INTERVAL 48 DAY)),('民谣',4,DATE_SUB(NOW(), INTERVAL 47 DAY)),
('电子',5,DATE_SUB(NOW(), INTERVAL 46 DAY)),('说唱',6,DATE_SUB(NOW(), INTERVAL 45 DAY)),
('古风',7,DATE_SUB(NOW(), INTERVAL 44 DAY)),('轻音乐',8,DATE_SUB(NOW(), INTERVAL 43 DAY));

CREATE TABLE yao_playlist (
  yao_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '歌单主键',
  yao_title VARCHAR(100) NOT NULL COMMENT '歌单标题',
  yao_cover VARCHAR(160) NOT NULL DEFAULT '' COMMENT '封面渐变色（CSS）',
  yao_category_id INT UNSIGNED NOT NULL COMMENT '分类ID',
  yao_play_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '播放量',
  yao_creator_id INT UNSIGNED NOT NULL COMMENT '创建者用户ID',
  yao_description VARCHAR(255) NOT NULL DEFAULT '' COMMENT '歌单简介',
  yao_tags VARCHAR(100) NOT NULL DEFAULT '' COMMENT '标签，逗号分隔',
  yao_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (yao_id),
  KEY yao_idx_category (yao_category_id),
  KEY yao_idx_creator (yao_creator_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌单表';

INSERT INTO yao_playlist
(yao_title, yao_cover, yao_category_id, yao_play_count, yao_creator_id, yao_description, yao_tags, yao_created_at) VALUES
('华语经典老歌：一代人的青春','linear-gradient(135deg,#f3b0a2 0%,#a33b2c 100%)',1,12845600,1,'从磁带到CD，那些年我们循环过的华语金曲都在这儿。','经典,回忆,华语',DATE_SUB(NOW(), INTERVAL 40 DAY)),
('周杰伦精选集：青春的声音','linear-gradient(135deg,#a8c8f0 0%,#2d4f8a 100%)',1,9876543,2,'从《晴天》到《稻香》，陪你走过整个青春。','周杰伦,青春,流行',DATE_SUB(NOW(), INTERVAL 35 DAY)),
('深夜emo必听：一个人的房间','linear-gradient(135deg,#8f9bb3 0%,#2b3040 100%)',1,4523871,3,'夜深了，把情绪交给耳机，别交给眼泪。','深夜,治愈,emo',DATE_SUB(NOW(), INTERVAL 30 DAY)),
('摇滚不死：把音量开到最大','linear-gradient(135deg,#f28b82 0%,#8c1c13 100%)',3,3321456,7,'鼓点落下的一瞬间，全世界都得让路。','摇滚,热血,现场',DATE_SUB(NOW(), INTERVAL 26 DAY)),
('民谣里的故事：南方与北方','linear-gradient(135deg,#dcc89f 0%,#7a5c2e 100%)',4,2876543,8,'一把木吉他，唱尽了漂泊与故乡。','民谣,故事,旅行',DATE_SUB(NOW(), INTERVAL 22 DAY)),
('电子电音派对：今晚不睡觉','linear-gradient(135deg,#a5e3ff 0%,#0d5c8a 100%)',5,2198765,5,'低音轰炸，从日落蹦到日出。','电子,派对,蹦迪',DATE_SUB(NOW(), INTERVAL 18 DAY)),
('说唱新势力：中文也可以很炸','linear-gradient(135deg,#f6c667 0%,#a35c05 100%)',6,1987654,6,'押韵不是目的，态度才是。','说唱,新歌,态度',DATE_SUB(NOW(), INTERVAL 14 DAY)),
('古风一曲入梦：江湖与长安','linear-gradient(135deg,#c9e4d0 0%,#3f6b52 100%)',7,1765432,3,'一壶浊酒，一袭白衣，一曲江湖。','古风,国风,江湖',DATE_SUB(NOW(), INTERVAL 10 DAY)),
('轻音乐助眠：给大脑放个假','linear-gradient(135deg,#cfd9f2 0%,#4a5b8c 100%)',8,1543210,9,'没有歌词，只有安静。','轻音乐,助眠,放松',DATE_SUB(NOW(), INTERVAL 8 DAY)),
('华语新歌速递：本周上新','linear-gradient(135deg,#ffd0c2 0%,#c4472a 100%)',1,1321098,2,'每周一更新，第一时间听见华语新声。','新歌,华语,速递',DATE_SUB(NOW(), INTERVAL 6 DAY)),
('流行热歌榜：耳朵会循环','linear-gradient(135deg,#f7b7d8 0%,#9e2863 100%)',2,1122334,4,'一听就会，一放就上头。','流行,热歌,循环',DATE_SUB(NOW(), INTERVAL 4 DAY)),
('治愈系钢琴：安静的午后','linear-gradient(135deg,#bfe6e0 0%,#2c7a70 100%)',8,998877,9,'阳光落在琴键上，时间慢下来。','钢琴,治愈,午后',DATE_SUB(NOW(), INTERVAL 2 DAY));

CREATE TABLE yao_song (
  yao_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '歌曲主键',
  yao_name VARCHAR(100) NOT NULL COMMENT '歌曲名',
  yao_singer VARCHAR(60) NOT NULL COMMENT '歌手',
  yao_album VARCHAR(100) NOT NULL DEFAULT '' COMMENT '专辑',
  yao_duration INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '时长（秒）',
  yao_playlist_id INT UNSIGNED NOT NULL COMMENT '所属歌单ID',
  yao_hot INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '热度值',
  yao_lyric TEXT COMMENT '歌词',
  yao_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (yao_id),
  KEY yao_idx_playlist (yao_playlist_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌曲表';

INSERT INTO yao_song (yao_name, yao_singer, yao_album, yao_duration, yao_playlist_id, yao_hot, yao_lyric, yao_created_at) VALUES
('晴天','周杰伦','叶惠美',269,1,998,'故事的小黄花\n从出生那年就飘着',DATE_SUB(NOW(), INTERVAL 39 DAY)),
('后来','刘若英','我等你',337,1,976,'后来\n我总算学会了如何去爱',DATE_SUB(NOW(), INTERVAL 38 DAY)),
('稻香','周杰伦','魔杰座',223,2,985,'对这个世界如果你有太多的抱怨\n跌倒了就不敢继续往前走',DATE_SUB(NOW(), INTERVAL 34 DAY)),
('七里香','周杰伦','七里香',299,2,963,'窗外的麻雀\n在电线杆上多嘴',DATE_SUB(NOW(), INTERVAL 33 DAY)),
('起风了','买辣椒也用券','起风了',325,3,958,'这一路上走走停停\n顺着少年漂流的痕迹',DATE_SUB(NOW(), INTERVAL 29 DAY)),
('像我这样的人','毛不易','平凡的一天',265,3,941,'像我这样优秀的人\n本该灿烂过一生',DATE_SUB(NOW(), INTERVAL 28 DAY)),
('无地自容','黑豹乐队','黑豹',316,4,902,'人潮人海中\n有你有我',DATE_SUB(NOW(), INTERVAL 25 DAY)),
('孤独的人是可耻的','张楚','孤独的人是可耻的',274,4,887,'这是一个恋爱的季节\n空气里都是情侣的味道',DATE_SUB(NOW(), INTERVAL 24 DAY)),
('成都','赵雷','无法长大',328,5,935,'让我掉下眼泪的\n不止昨夜的酒',DATE_SUB(NOW(), INTERVAL 21 DAY)),
('南山南','马頔','孤岛',242,5,918,'你在南方的艳阳里\n大雪纷飞',DATE_SUB(NOW(), INTERVAL 20 DAY)),
('Faded','Alan Walker','Faded',212,6,926,'Where are you now\nWas it all in my fantasy',DATE_SUB(NOW(), INTERVAL 17 DAY)),
('Wake Me Up','Avicii','True',247,6,904,'Feeling my way through the darkness\nGuided by a beating heart',DATE_SUB(NOW(), INTERVAL 16 DAY)),
('决不投降','GAI','烈火战马',198,7,899,'山高路远\n决不投降',DATE_SUB(NOW(), INTERVAL 13 DAY)),
('庆功酒','宝石Gem','野狼Disco',234,7,921,'心里的花\n我想要带你回家',DATE_SUB(NOW(), INTERVAL 12 DAY)),
('赤伶','HITA','赤伶',245,8,912,'戏一折 水袖起落\n唱悲欢 唱离合',DATE_SUB(NOW(), INTERVAL 9 DAY)),
('牵丝戏','银临','腐草为萤',258,8,893,'嘲笑谁恃美扬威\n丢了魂如何能追',DATE_SUB(NOW(), INTERVAL 9 DAY)),
('River Flows in You','Yiruma','First Love',187,9,876,'纯音乐，请欣赏',DATE_SUB(NOW(), INTERVAL 7 DAY)),
('Kiss The Rain','Yiruma','From The Yellow Room',251,9,862,'纯音乐，请欣赏',DATE_SUB(NOW(), INTERVAL 7 DAY)),
('如果可以','韦礼安','如果可以',224,10,884,'如果可以\n我想和你重新来过',DATE_SUB(NOW(), INTERVAL 5 DAY)),
('刚好遇见你','李玉刚','刚好遇见你',262,10,871,'因为我刚好遇见你\n留下足迹才美丽',DATE_SUB(NOW(), INTERVAL 5 DAY)),
('孤勇者','陈奕迅','孤勇者',258,11,968,'爱你孤身走暗巷\n爱你不跪的模样',DATE_SUB(NOW(), INTERVAL 3 DAY)),
('光年之外','邓紫棋','光年之外',235,11,947,'感受停在我发端的指尖\n如何瞬间 冻结时间',DATE_SUB(NOW(), INTERVAL 3 DAY)),
('菊次郎的夏天','久石让','菊次郎的夏天',215,12,858,'纯音乐，请欣赏',DATE_SUB(NOW(), INTERVAL 1 DAY)),
('天空之城','久石让','天空之城',236,12,845,'纯音乐，请欣赏',DATE_SUB(NOW(), INTERVAL 1 DAY));

CREATE TABLE yao_comment (
  yao_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '评论主键',
  yao_playlist_id INT UNSIGNED NOT NULL COMMENT '歌单ID',
  yao_user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  yao_content VARCHAR(500) NOT NULL COMMENT '评论内容',
  yao_like_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞数',
  yao_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (yao_id),
  KEY yao_idx_playlist (yao_playlist_id),
  KEY yao_idx_user (yao_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评论表';

INSERT INTO yao_comment (yao_playlist_id, yao_user_id, yao_content, yao_like_count, yao_created_at) VALUES
(1,2,'每一首都是回忆，听到《后来》直接破防。',328,DATE_SUB(NOW(), INTERVAL 30 DAY)),
(1,3,'这张歌单承包了我整个高中的耳机。',156,DATE_SUB(NOW(), INTERVAL 28 DAY)),
(2,4,'《晴天》永远的神，前奏一响就是青春。',512,DATE_SUB(NOW(), INTERVAL 25 DAY)),
(2,5,'周董的歌，越听越有味道。',233,DATE_SUB(NOW(), INTERVAL 22 DAY)),
(3,6,'深夜emo的时候千万别听，会哭。',189,DATE_SUB(NOW(), INTERVAL 18 DAY)),
(4,7,'摇滚现场永远热泪盈眶，音量请开到最大！',274,DATE_SUB(NOW(), INTERVAL 15 DAY)),
(5,8,'民谣就是有这种力量，让你想起远方。',143,DATE_SUB(NOW(), INTERVAL 12 DAY)),
(6,3,'电音一响，烦恼全忘，今晚蹦到天亮。',118,DATE_SUB(NOW(), INTERVAL 9 DAY)),
(8,4,'古风词写得真好，一曲入梦。',97,DATE_SUB(NOW(), INTERVAL 6 DAY)),
(11,2,'孤勇者循环一百遍，谁懂啊！',386,DATE_SUB(NOW(), INTERVAL 2 DAY));
```

---

## 2026-12-07 13:51 作者账号昵称调整

```sql
-- 作者账号昵称由「药恩祈」改为「总有-喵计」；评论接口通过 JOIN 用户表取昵称，历史评论同步生效
UPDATE yao_user SET yao_nickname = '总有-喵计' WHERE yao_username = 'yao_enqi';
```

backend/sql/yao_init.sql 中该账号的初始化昵称已同步改为「总有-喵计」，新机器重建后同样生效。

---

## 2026-12-07 14:16 首页热门推荐 8 个歌单标题/播放量/标签调整

```sql
-- 按参考截图更新首页热门推荐展示的 8 个歌单（封面图 yao_cover_1~8 同步替换）
UPDATE yao_playlist SET yao_title = '助眠辑 | 自然音，伴灵动乐符萦绕耳畔', yao_play_count = 30850000, yao_tags = '助眠,自然音' WHERE yao_id = 1;
UPDATE yao_playlist SET yao_title = '【妖气弥漫】那些妖异的古风歌曲', yao_play_count = 25170000, yao_tags = '古风,妖异' WHERE yao_id = 2;
UPDATE yao_playlist SET yao_title = '喜欢 合适 在一起 是三件事', yao_play_count = 34340000, yao_tags = '情感,治愈' WHERE yao_id = 3;
UPDATE yao_playlist SET yao_title = '【节奏控】一听就上瘾的惊艳女声', yao_play_count = 25910000, yao_tags = '节奏,女声' WHERE yao_id = 4;
UPDATE yao_playlist SET yao_title = '失眠焦虑必备|坚持不到5分钟你就能睡着！15分钟助眠冥...', yao_play_count = 3681, yao_tags = '电台节目,助眠' WHERE yao_id = 5;
UPDATE yao_playlist SET yao_title = '好听到爆的伤感歌曲合集（评论过万）', yao_play_count = 80150000, yao_tags = '伤感,合集' WHERE yao_id = 6;
UPDATE yao_playlist SET yao_title = '海鸥-宋冬野版', yao_play_count = 68538, yao_tags = '电台节目,民谣' WHERE yao_id = 7;
UPDATE yao_playlist SET yao_title = '你有多久，没有好好感受过自己的呼吸了？', yao_play_count = 123, yao_tags = '电台节目,呼吸' WHERE yao_id = 10;
```

---

## 2026-12-10 13:40 新增站内消息表 yao_message

```sql
CREATE TABLE IF NOT EXISTS yao_message (
  yao_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '消息主键',
  yao_user_id INT UNSIGNED NOT NULL COMMENT '接收用户 id',
  yao_type VARCHAR(20) NOT NULL DEFAULT 'system' COMMENT 'comment/like/follow/system',
  yao_title VARCHAR(100) NOT NULL COMMENT '消息标题',
  yao_content VARCHAR(300) NOT NULL COMMENT '消息内容',
  yao_link VARCHAR(200) NOT NULL DEFAULT '' COMMENT '跳转地址',
  yao_is_read TINYINT NOT NULL DEFAULT 0 COMMENT '0未读 1已读',
  yao_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '生成时间',
  PRIMARY KEY (yao_id),
  KEY yao_idx_user (yao_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='站内消息表';

INSERT INTO yao_message (yao_user_id, yao_type, yao_title, yao_content, yao_link, yao_is_read, yao_created_at) VALUES
(2,'comment','云音乐管理员 评论了你的歌单','这个歌单太适合睡前听了，已经加入我的收藏。','detail.html?id=3',0,'2026-12-10 09:20:00'),
(2,'like','音乐爱好者 赞了你的评论','“从磁带听到 CD，那些年我们循环过的华语金曲都在这儿。”','detail.html?id=1',0,'2026-12-10 08:05:00'),
(2,'system','歌单审核通过','你创建的歌单《海鸥-宋冬野版》已通过审核，现已公开展示。','',0,'2026-12-09 21:40:00'),
(2,'follow','小雨 关注了你','小雨 成为了你的粉丝，去看看 TA 的歌单吧。','detail.html?id=6',1,'2026-12-09 18:12:00'),
(2,'comment','沉默是金 评论了你的歌单','今晚单曲循环了，越听越有味道。','detail.html?id=4',1,'2026-12-08 22:31:00'),
(2,'like','露娜 赞了你的歌单','你的歌单《海鸥-宋冬野版》收到了 1 个赞。','detail.html?id=1',1,'2026-12-08 10:02:00'),
(2,'system','黑胶VIP 权益到账','你的黑胶VIP会员权益已到账，有效期至 2027-12-31。','',1,'2026-12-07 09:00:00'),
(2,'comment','摇滚青年 回复了你的评论','同感，副歌部分太顶了！','detail.html?id=8',1,'2026-12-06 20:15:00');
```
