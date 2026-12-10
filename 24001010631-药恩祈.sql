-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: yao_netease_music
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `yao_netease_music`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `yao_netease_music` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `yao_netease_music`;

--
-- Table structure for table `yao_category`
--

DROP TABLE IF EXISTS `yao_category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `yao_category` (
  `yao_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  `yao_name` varchar(30) NOT NULL COMMENT '分类名称',
  `yao_sort` int NOT NULL DEFAULT '0' COMMENT '排序值',
  `yao_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`yao_id`),
  UNIQUE KEY `yao_uk_name` (`yao_name`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='歌单分类表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `yao_category`
--

LOCK TABLES `yao_category` WRITE;
/*!40000 ALTER TABLE `yao_category` DISABLE KEYS */;
INSERT INTO `yao_category` VALUES (1,'华语',1,'2026-10-14 14:51:47'),(2,'流行',2,'2026-10-15 14:51:47'),(3,'摇滚',3,'2026-10-16 14:51:47'),(4,'民谣',4,'2026-10-17 14:51:47'),(5,'电子',5,'2026-10-18 14:51:47'),(6,'说唱',6,'2026-10-19 14:51:47'),(7,'古风',7,'2026-10-20 14:51:47'),(8,'轻音乐',8,'2026-10-21 14:51:47');
/*!40000 ALTER TABLE `yao_category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `yao_comment`
--

DROP TABLE IF EXISTS `yao_comment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `yao_comment` (
  `yao_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '评论主键',
  `yao_playlist_id` int unsigned NOT NULL COMMENT '歌单ID',
  `yao_user_id` int unsigned NOT NULL COMMENT '用户ID',
  `yao_content` varchar(500) NOT NULL COMMENT '评论内容',
  `yao_like_count` int unsigned NOT NULL DEFAULT '0' COMMENT '点赞数',
  `yao_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (`yao_id`),
  KEY `yao_idx_playlist` (`yao_playlist_id`),
  KEY `yao_idx_user` (`yao_user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='评论表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `yao_comment`
--

LOCK TABLES `yao_comment` WRITE;
/*!40000 ALTER TABLE `yao_comment` DISABLE KEYS */;
INSERT INTO `yao_comment` VALUES (1,1,2,'每一首都是回忆，听到《后来》直接破防。',328,'2026-11-03 14:51:47'),(2,1,3,'这张歌单承包了我整个高中的耳机。',156,'2026-11-05 14:51:47'),(3,2,4,'《晴天》永远的神，前奏一响就是青春。',512,'2026-11-08 14:51:47'),(4,2,5,'周董的歌，越听越有味道。',233,'2026-11-11 14:51:47'),(5,3,6,'深夜emo的时候千万别听，会哭。',189,'2026-11-15 14:51:47'),(6,4,7,'摇滚现场永远热泪盈眶，音量请开到最大！',274,'2026-11-18 14:51:47'),(7,5,8,'民谣就是有这种力量，让你想起远方。',143,'2026-11-21 14:51:47'),(8,6,3,'电音一响，烦恼全忘，今晚蹦到天亮。',118,'2026-11-24 14:51:47'),(9,8,4,'古风词写得真好，一曲入梦。',97,'2026-11-27 14:51:47'),(10,11,2,'孤勇者循环一百遍，谁懂啊！',386,'2026-12-01 14:51:47');
/*!40000 ALTER TABLE `yao_comment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `yao_message`
--

DROP TABLE IF EXISTS `yao_message`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `yao_message` (
  `yao_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '消息主键',
  `yao_user_id` int unsigned NOT NULL COMMENT '接收用户 id',
  `yao_type` varchar(20) NOT NULL DEFAULT 'system' COMMENT 'comment/like/follow/system',
  `yao_title` varchar(100) NOT NULL COMMENT '消息标题',
  `yao_content` varchar(300) NOT NULL COMMENT '消息内容',
  `yao_link` varchar(200) NOT NULL DEFAULT '' COMMENT '跳转地址',
  `yao_is_read` tinyint NOT NULL DEFAULT '0' COMMENT '0未读 1已读',
  `yao_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '生成时间',
  PRIMARY KEY (`yao_id`),
  KEY `yao_idx_user` (`yao_user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='站内消息表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `yao_message`
--

LOCK TABLES `yao_message` WRITE;
/*!40000 ALTER TABLE `yao_message` DISABLE KEYS */;
INSERT INTO `yao_message` VALUES (1,2,'comment','云音乐管理员 评论了你的歌单','这个歌单太适合睡前听了，已经加入我的收藏。','detail.html?id=3',0,'2026-12-10 09:20:00'),(2,2,'like','音乐爱好者 赞了你的评论','“从磁带听到 CD，那些年我们循环过的华语金曲都在这儿。”','detail.html?id=1',0,'2026-12-10 08:05:00'),(3,2,'system','歌单审核通过','你创建的歌单《海鸥-宋冬野版》已通过审核，现已公开展示。','',0,'2026-12-09 21:40:00'),(4,2,'follow','小雨 关注了你','小雨 成为了你的粉丝，去看看 TA 的歌单吧。','detail.html?id=6',1,'2026-12-09 18:12:00'),(5,2,'comment','沉默是金 评论了你的歌单','今晚单曲循环了，越听越有味道。','detail.html?id=4',1,'2026-12-08 22:31:00'),(6,2,'like','露娜 赞了你的歌单','你的歌单《海鸥-宋冬野版》收到了 1 个赞。','detail.html?id=1',1,'2026-12-08 10:02:00'),(7,2,'system','黑胶VIP 权益到账','你的黑胶VIP会员权益已到账，有效期至 2027-12-31。','',1,'2026-12-07 09:00:00'),(8,2,'comment','摇滚青年 回复了你的评论','同感，副歌部分太顶了！','detail.html?id=8',1,'2026-12-06 20:15:00');
/*!40000 ALTER TABLE `yao_message` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `yao_playlist`
--

DROP TABLE IF EXISTS `yao_playlist`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `yao_playlist` (
  `yao_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '歌单主键',
  `yao_title` varchar(100) NOT NULL COMMENT '歌单标题',
  `yao_cover` varchar(160) NOT NULL DEFAULT '' COMMENT '封面渐变色（CSS）',
  `yao_category_id` int unsigned NOT NULL COMMENT '分类ID',
  `yao_play_count` int unsigned NOT NULL DEFAULT '0' COMMENT '播放量',
  `yao_creator_id` int unsigned NOT NULL COMMENT '创建者用户ID',
  `yao_description` varchar(255) NOT NULL DEFAULT '' COMMENT '歌单简介',
  `yao_tags` varchar(100) NOT NULL DEFAULT '' COMMENT '标签，逗号分隔',
  `yao_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`yao_id`),
  KEY `yao_idx_category` (`yao_category_id`),
  KEY `yao_idx_creator` (`yao_creator_id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='歌单表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `yao_playlist`
--

LOCK TABLES `yao_playlist` WRITE;
/*!40000 ALTER TABLE `yao_playlist` DISABLE KEYS */;
INSERT INTO `yao_playlist` VALUES (1,'助眠辑 | 自然音，伴灵动乐符萦绕耳畔','linear-gradient(135deg,#f3b0a2 0%,#a33b2c 100%)',1,30850000,1,'从磁带到CD，那些年我们循环过的华语金曲都在这儿。','助眠,自然音','2026-10-24 14:51:47'),(2,'【妖气弥漫】那些妖异的古风歌曲','linear-gradient(135deg,#a8c8f0 0%,#2d4f8a 100%)',1,25170000,2,'从《晴天》到《稻香》，陪你走过整个青春。','古风,妖异','2026-10-29 14:51:47'),(3,'喜欢 合适 在一起 是三件事','linear-gradient(135deg,#8f9bb3 0%,#2b3040 100%)',1,34340000,3,'夜深了，把情绪交给耳机，别交给眼泪。','情感,治愈','2026-11-03 14:51:47'),(4,'【节奏控】一听就上瘾的惊艳女声','linear-gradient(135deg,#f28b82 0%,#8c1c13 100%)',3,25910000,7,'鼓点落下的一瞬间，全世界都得让路。','节奏,女声','2026-11-07 14:51:47'),(5,'失眠焦虑必备|坚持不到5分钟你就能睡着！15分钟助眠冥...','linear-gradient(135deg,#dcc89f 0%,#7a5c2e 100%)',4,3681,8,'一把木吉他，唱尽了漂泊与故乡。','电台节目,助眠','2026-11-11 14:51:47'),(6,'好听到爆的伤感歌曲合集（评论过万）','linear-gradient(135deg,#a5e3ff 0%,#0d5c8a 100%)',5,80150000,5,'低音轰炸，从日落蹦到日出。','伤感,合集','2026-11-15 14:51:47'),(7,'海鸥-宋冬野版','linear-gradient(135deg,#f6c667 0%,#a35c05 100%)',6,68538,6,'押韵不是目的，态度才是。','电台节目,民谣','2026-11-19 14:51:47'),(8,'古风一曲入梦：江湖与长安','linear-gradient(135deg,#c9e4d0 0%,#3f6b52 100%)',7,1765432,3,'一壶浊酒，一袭白衣，一曲江湖。','古风,国风,江湖','2026-11-23 14:51:47'),(9,'轻音乐助眠：给大脑放个假','linear-gradient(135deg,#cfd9f2 0%,#4a5b8c 100%)',8,1543210,9,'没有歌词，只有安静。','轻音乐,助眠,放松','2026-11-25 14:51:47'),(10,'你有多久，没有好好感受过自己的呼吸了？','linear-gradient(135deg,#ffd0c2 0%,#c4472a 100%)',1,123,2,'每周一更新，第一时间听见华语新声。','电台节目,呼吸','2026-11-27 14:51:47'),(11,'流行热歌榜：耳朵会循环','linear-gradient(135deg,#f7b7d8 0%,#9e2863 100%)',2,1122334,4,'一听就会，一放就上头。','流行,热歌,循环','2026-11-29 14:51:47'),(12,'治愈系钢琴：安静的午后','linear-gradient(135deg,#bfe6e0 0%,#2c7a70 100%)',8,998877,9,'阳光落在琴键上，时间慢下来。','钢琴,治愈,午后','2026-12-01 14:51:47');
/*!40000 ALTER TABLE `yao_playlist` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `yao_song`
--

DROP TABLE IF EXISTS `yao_song`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `yao_song` (
  `yao_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '歌曲主键',
  `yao_name` varchar(100) NOT NULL COMMENT '歌曲名',
  `yao_singer` varchar(60) NOT NULL COMMENT '歌手',
  `yao_album` varchar(100) NOT NULL DEFAULT '' COMMENT '专辑',
  `yao_duration` int unsigned NOT NULL DEFAULT '0' COMMENT '时长（秒）',
  `yao_playlist_id` int unsigned NOT NULL COMMENT '所属歌单ID',
  `yao_hot` int unsigned NOT NULL DEFAULT '0' COMMENT '热度值',
  `yao_lyric` text COMMENT '歌词',
  `yao_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`yao_id`),
  KEY `yao_idx_playlist` (`yao_playlist_id`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='歌曲表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `yao_song`
--

LOCK TABLES `yao_song` WRITE;
/*!40000 ALTER TABLE `yao_song` DISABLE KEYS */;
INSERT INTO `yao_song` VALUES (1,'晴天','周杰伦','叶惠美',269,1,998,'故事的小黄花\n从出生那年就飘着','2026-10-25 14:51:47'),(2,'后来','刘若英','我等你',337,1,976,'后来\n我总算学会了如何去爱','2026-10-26 14:51:47'),(3,'稻香','周杰伦','魔杰座',223,2,985,'对这个世界如果你有太多的抱怨\n跌倒了就不敢继续往前走','2026-10-30 14:51:47'),(4,'七里香','周杰伦','七里香',299,2,963,'窗外的麻雀\n在电线杆上多嘴','2026-10-31 14:51:47'),(5,'起风了','买辣椒也用券','起风了',325,3,958,'这一路上走走停停\n顺着少年漂流的痕迹','2026-11-04 14:51:47'),(6,'像我这样的人','毛不易','平凡的一天',265,3,941,'像我这样优秀的人\n本该灿烂过一生','2026-11-05 14:51:47'),(7,'无地自容','黑豹乐队','黑豹',316,4,902,'人潮人海中\n有你有我','2026-11-08 14:51:47'),(8,'孤独的人是可耻的','张楚','孤独的人是可耻的',274,4,887,'这是一个恋爱的季节\n空气里都是情侣的味道','2026-11-09 14:51:47'),(9,'成都','赵雷','无法长大',328,5,935,'让我掉下眼泪的\n不止昨夜的酒','2026-11-12 14:51:47'),(10,'南山南','马頔','孤岛',242,5,918,'你在南方的艳阳里\n大雪纷飞','2026-11-13 14:51:47'),(11,'Faded','Alan Walker','Faded',212,6,926,'Where are you now\nWas it all in my fantasy','2026-11-16 14:51:47'),(12,'Wake Me Up','Avicii','True',247,6,904,'Feeling my way through the darkness\nGuided by a beating heart','2026-11-17 14:51:47'),(13,'决不投降','GAI','烈火战马',198,7,899,'山高路远\n决不投降','2026-11-20 14:51:47'),(14,'庆功酒','宝石Gem','野狼Disco',234,7,921,'心里的花\n我想要带你回家','2026-11-21 14:51:47'),(15,'赤伶','HITA','赤伶',245,8,912,'戏一折 水袖起落\n唱悲欢 唱离合','2026-11-24 14:51:47'),(16,'牵丝戏','银临','腐草为萤',258,8,893,'嘲笑谁恃美扬威\n丢了魂如何能追','2026-11-24 14:51:47'),(17,'River Flows in You','Yiruma','First Love',187,9,876,'纯音乐，请欣赏','2026-11-26 14:51:47'),(18,'Kiss The Rain','Yiruma','From The Yellow Room',251,9,862,'纯音乐，请欣赏','2026-11-26 14:51:47'),(19,'如果可以','韦礼安','如果可以',224,10,884,'如果可以\n我想和你重新来过','2026-11-28 14:51:47'),(20,'刚好遇见你','李玉刚','刚好遇见你',262,10,871,'因为我刚好遇见你\n留下足迹才美丽','2026-11-28 14:51:47'),(21,'孤勇者','陈奕迅','孤勇者',258,11,968,'爱你孤身走暗巷\n爱你不跪的模样','2026-11-30 14:51:47'),(22,'光年之外','邓紫棋','光年之外',235,11,947,'感受停在我发端的指尖\n如何瞬间 冻结时间','2026-11-30 14:51:47'),(23,'菊次郎的夏天','久石让','菊次郎的夏天',215,12,858,'纯音乐，请欣赏','2026-12-02 14:51:47'),(24,'天空之城','久石让','天空之城',236,12,845,'纯音乐，请欣赏','2026-12-02 14:51:47');
/*!40000 ALTER TABLE `yao_song` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `yao_user`
--

DROP TABLE IF EXISTS `yao_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `yao_user` (
  `yao_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  `yao_username` varchar(50) NOT NULL COMMENT '登录名',
  `yao_password` varchar(128) NOT NULL COMMENT 'SHA-256(盐+密码)',
  `yao_salt` varchar(32) NOT NULL COMMENT '密码盐',
  `yao_email` varchar(100) NOT NULL DEFAULT '' COMMENT '邮箱',
  `yao_nickname` varchar(50) NOT NULL COMMENT '昵称',
  `yao_avatar_color` varchar(100) NOT NULL DEFAULT '#c20c0c' COMMENT '头像底色',
  `yao_role` tinyint NOT NULL DEFAULT '0' COMMENT '0普通用户 1管理员',
  `yao_status` tinyint NOT NULL DEFAULT '1' COMMENT '1正常 0禁用',
  `yao_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (`yao_id`),
  UNIQUE KEY `yao_uk_username` (`yao_username`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `yao_user`
--

LOCK TABLES `yao_user` WRITE;
/*!40000 ALTER TABLE `yao_user` DISABLE KEYS */;
INSERT INTO `yao_user` VALUES (1,'admin','eb39cc41484503ce697f4536d6752a317beed4696d43accf8503a5f73037f30b','yao1000','admin@yaomusic.cn','云音乐管理员','linear-gradient(135deg,#f0663f,#a41010)',1,1,'2026-10-04 14:51:47'),(2,'yao_enqi','1a6ce8c39538e1aa057da1c331889b1fbef10bbd117b6a58ffade460f410c1c8','yao1001','enqi@yaomusic.cn','总有-喵计','linear-gradient(135deg,#8fb8ff,#3a5fcd)',0,1,'2026-11-13 14:51:47'),(3,'music_lover','157e7e0b8305991137dd352b3cce13335fd267f5d965842da3778a43c4055e06','yao1002','lover@yaomusic.cn','音乐爱好者','linear-gradient(135deg,#f7c56b,#d98418)',0,1,'2026-11-15 14:51:47'),(4,'xiaoyu','28cbd453803d8a3a81ce630ab76f92694e220b00106bb801f271d6d4f2935191','yao1003','xiaoyu@yaomusic.cn','小雨','linear-gradient(135deg,#9ee0c4,#2f9e6f)',0,1,'2026-11-18 14:51:47'),(5,'chenmo','3b4a54b71528bbf4009ef7b65c41e877054110d84e2c86954ff629e9c2811c4e','yao1004','chenmo@yaomusic.cn','沉默是金','linear-gradient(135deg,#c3b3f0,#6a4bbf)',0,1,'2026-11-21 14:51:47'),(6,'luna','ff84ff109e61a354e29ea6b2fc94c5ac7e0205248f2ec45f7669351d35ccfed0','yao1005','luna@yaomusic.cn','露娜','linear-gradient(135deg,#ffb3d1,#c0286b)',0,1,'2026-11-24 14:51:47'),(7,'rockfan','47e35b378005f29c5b67c85197bf2a94ac6d558c49202bd590c9a5add2781b1c','yao1006','rock@yaomusic.cn','摇滚青年','linear-gradient(135deg,#f58c8c,#a11d1d)',0,1,'2026-11-27 14:51:47'),(8,'folker','1fcaa3b13e6ac4cb6e7174dbcabb3f57938b65ad536b7a9e6d2652159ca280d6','yao1007','folk@yaomusic.cn','民谣诗人','linear-gradient(135deg,#d8c39a,#8a6b34)',0,1,'2026-11-30 14:51:47'),(9,'pianist','c7dd5ae6f27f1145fb9cb8db20b7d40adf7f046a2f05e5cd32c651cd70d6dcaa','yao1008','piano@yaomusic.cn','琴键上的猫','linear-gradient(135deg,#a9d8e8,#2b7c99)',0,0,'2026-12-02 14:51:47');
/*!40000 ALTER TABLE `yao_user` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-10 13:58:12
