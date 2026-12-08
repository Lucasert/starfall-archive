/* 角色卡数据：共 42 张（历史名人 + 原创虚构小人） */
(function (Game) {
  'use strict';

  Game.CARDS = [
    /* ================= UR · 4 ================= */
    {
      id: 'li-bai', name: '李白', title: '醉月诗仙', rarity: 'ur', origin: 'history', element: '月', cls: 'moon', role: 'assault',
      stats: { wis: 90, phy: 76, cha: 99, wil: 82, crf: 97, cou: 88, hrt: 80, lck: 92 },
      quote: '天生我材必有用，千金散尽还复来。',
      bio: '盛唐诗人，酒入豪肠，七分酿成月光，余下三分啸成剑气。一生存诗千余首，笔下有山河、有明月，也有不肯低头的骄傲。'
    },
    {
      id: 'wu-zetian', name: '武则天', title: '日月当空', rarity: 'ur', origin: 'history', element: '日', cls: 'sun', role: 'sage',
      stats: { wis: 96, phy: 72, cha: 97, wil: 99, crf: 85, cou: 98, hrt: 60, lck: 88 },
      quote: '功过是非，且留与后人评说。',
      bio: '中国历史上唯一的正统女皇帝。自才人至天子，以过人的胆识与手腕执掌天下数十年，碑上无字，胸中却有万里山河。'
    },
    {
      id: 'da-vinci', name: '达·芬奇', title: '万物解构者', rarity: 'ur', origin: 'history', element: '星', cls: 'star', role: 'sage',
      stats: { wis: 99, phy: 78, cha: 88, wil: 92, crf: 100, cou: 90, hrt: 86, lck: 78 },
      quote: '艺术与科学，是同一枚硬币的两面。',
      bio: '文艺复兴巨匠。画笔下是微笑的蒙娜丽莎，手稿里是飞行器与人体解剖。他用一生证明，好奇心可以抵达任何边界。'
    },
    {
      id: 'einstein', name: '爱因斯坦', title: '时空旅人', rarity: 'ur', origin: 'history', element: '时空', cls: 'star', role: 'sage',
      stats: { wis: 100, phy: 64, cha: 86, wil: 96, crf: 98, cou: 78, hrt: 92, lck: 82 },
      quote: '想象力比知识更重要。',
      bio: '提出相对论，重新定义了时间与空间的尺度。头发凌乱、笑容温和，却拥有把整个宇宙装进公式里的头脑。'
    },
    {
      id: 'a-chuan', name: '阿川', title: '星野记录者', rarity: 'ur', origin: 'fiction', element: '星', cls: 'star', role: 'support',
      stats: { wis: 92, phy: 68, cha: 90, wil: 88, crf: 95, cou: 74, hrt: 98, lck: 95 },
      quote: '把每一次相遇，都写进星图里。',
      bio: '星屑图鉴的编纂者，常在深绿色的夜里记录流星的轨迹。黑框眼镜后的目光温和而专注，据说他记得每一颗星的名字，也记得每一位来客的故事。'
    },
    {
      id: 'yin-di', name: '阴帝', title: '暗夜之帝', rarity: 'ur', origin: 'fiction', element: '影', cls: 'moon', role: 'assault',
      stats: { wis: 94, phy: 72, cha: 92, wil: 97, crf: 90, cou: 88, hrt: 80, lck: 92 },
      quote: '黑夜不是终点，是我的王座。',
      bio: '幽冥之地的年轻帝王，习惯在夜色里俯瞰群星。双肩包与黑框眼镜是他游历人间的伪装，真正令人生畏的，是那双在暗处依然明亮的目光。'
    },

    /* ================= SSR · 6 ================= */
    {
      id: 'zhuge-liang', name: '诸葛亮', title: '卧龙', rarity: 'ssr', origin: 'history', element: '风', cls: 'wind', role: 'sage',
      stats: { wis: 98, phy: 62, cha: 88, wil: 96, crf: 90, cou: 85, hrt: 82, lck: 70 },
      quote: '鞠躬尽瘁，死而后已。',
      bio: '三国时期蜀汉丞相。未出茅庐而知天下三分，羽扇轻摇间，千军万马皆在算中。'
    },
    {
      id: 'su-shi', name: '苏轼', title: '东坡居士', rarity: 'ssr', origin: 'history', element: '江', cls: 'sea', role: 'support',
      stats: { wis: 92, phy: 70, cha: 94, wil: 88, crf: 96, cou: 80, hrt: 90, lck: 72 },
      quote: '回首向来萧瑟处，也无风雨也无晴。',
      bio: '宋代文豪，诗词书画皆绝。半生漂泊，却把每一处贬所都过成了故乡，一碗东坡肉香了千年。'
    },
    {
      id: 'tesla', name: '特斯拉', title: '电流先知', rarity: 'ssr', origin: 'history', element: '雷', cls: 'thunder', role: 'assault',
      stats: { wis: 97, phy: 66, cha: 76, wil: 94, crf: 99, cou: 82, hrt: 70, lck: 68 },
      quote: '我与未来交谈，它回以电流。',
      bio: '发明家、电气工程师，交流电系统的奠基者。他的脑中装着整个电气时代，也装着一些无人能懂的疯狂。'
    },
    {
      id: 'hua-mulan', name: '花木兰', title: '替父从军', rarity: 'ssr', origin: 'history', element: '刃', cls: 'thunder', role: 'guard',
      stats: { wis: 76, phy: 94, cha: 83, wil: 95, crf: 72, cou: 98, hrt: 80, lck: 70 },
      quote: '将军百战死，壮士十年归。',
      bio: '传说中的女战士。市鞍买马，代父从军，十二载沙场不辨雌雄。归乡卸甲，仍是当年那朵木兰花。'
    },
    {
      id: 'cecilia', name: '夜莺·塞西莉亚', title: '夜航歌者', rarity: 'ssr', origin: 'fiction', element: '音', cls: 'wind', role: 'support',
      stats: { wis: 74, phy: 68, cha: 96, wil: 85, crf: 88, cou: 72, hrt: 95, lck: 86 },
      quote: '让歌声穿过雾，找到回家的人。',
      bio: '永夜港口的守灯人。她的歌声能穿过浓雾，为迷航的船指路。没人见过她摘下兜帽的样子，但所有人都记得那首歌。'
    },
    {
      id: 'august', name: '机械师·奥古斯特', title: '齿轮之心', rarity: 'ssr', origin: 'fiction', element: '铁', cls: 'thunder', role: 'guard',
      stats: { wis: 88, phy: 74, cha: 80, wil: 90, crf: 98, cou: 76, hrt: 84, lck: 74 },
      quote: '每一件坏掉的东西，都只是在等一个答案。',
      bio: '住在钟楼里的机械师，用黄铜、发条和一点点固执，拼出过会呼吸的机械鸟。袖口永远沾着机油，笑容却干净。'
    },

    /* ================= SR · 8 ================= */
    {
      id: 'li-qingzhao', name: '李清照', title: '藕花词客', rarity: 'sr', origin: 'history', element: '词', cls: 'sea', role: 'support',
      stats: { wis: 86, phy: 50, cha: 88, wil: 84, crf: 94, cou: 64, hrt: 90, lck: 66 },
      quote: '知否，知否，应是绿肥红瘦。',
      bio: '宋代女词人。她的笔下有一整个江南的雨，也有国破家亡后的独自凭栏。柔中带骨，婉约而不弱。'
    },
    {
      id: 'wang-xizhi', name: '王羲之', title: '书圣', rarity: 'sr', origin: 'history', element: '墨', cls: 'moon', role: 'sage',
      stats: { wis: 80, phy: 56, cha: 86, wil: 82, crf: 98, cou: 70, hrt: 84, lck: 72 },
      quote: '飘若浮云，矫若惊龙。',
      bio: '东晋书法家。兰亭一序，二十个「之」字各不相同，笔锋过处，千年的风都停了下来。'
    },
    {
      id: 'archimedes', name: '阿基米德', title: '杠杆智者', rarity: 'sr', origin: 'history', element: '光', cls: 'sun', role: 'sage',
      stats: { wis: 96, phy: 60, cha: 70, wil: 85, crf: 95, cou: 74, hrt: 76, lck: 66 },
      quote: '给我一个支点，我能撬动地球。',
      bio: '古希腊数学家与发明家。澡盆里发现浮力定律，沙地上画出几何图形，庞贝城的守军靠他的机关撑了三年。'
    },
    {
      id: 'florence', name: '南丁格尔', title: '提灯者', rarity: 'sr', origin: 'history', element: '灯', cls: 'sun', role: 'support',
      stats: { wis: 80, phy: 70, cha: 78, wil: 92, crf: 74, cou: 76, hrt: 97, lck: 68 },
      quote: '护理是一门艺术，需要专注与温柔。',
      bio: '近代护理学创始人。克里米亚的夜里，她提着灯走过一排排病床，士兵们说，那是黑暗里唯一的光。'
    },
    {
      id: 'beethoven', name: '贝多芬', title: '命运叩门者', rarity: 'sr', origin: 'history', element: '音', cls: 'wind', role: 'assault',
      stats: { wis: 84, phy: 54, cha: 74, wil: 99, crf: 96, cou: 76, hrt: 86, lck: 60 },
      quote: '我要扼住命运的咽喉。',
      bio: '在失聪之后写下《第九交响曲》的作曲家。他听不见世界，却让整个世界听见了他。'
    },
    {
      id: 'roco', name: '迷雾侦探·洛可', title: '雾都眼线', rarity: 'sr', origin: 'fiction', element: '影', cls: 'moon', role: 'sage',
      stats: { wis: 90, phy: 66, cha: 82, wil: 84, crf: 80, cou: 88, hrt: 58, lck: 70 },
      quote: '雾散之前，我已经到了。',
      bio: '雾都的私家侦探。一枚旧怀表、一本翻烂的笔记，加上过目不忘的记性，再浓的雾也藏不住线索。'
    },
    {
      id: 'qinghe', name: '药草师·青禾', title: '林间药师', rarity: 'sr', origin: 'fiction', element: '木', cls: 'forest', role: 'support',
      stats: { wis: 74, phy: 62, cha: 80, wil: 82, crf: 76, cou: 66, hrt: 96, lck: 78 },
      quote: '草木不言语，却记得每一次照拂。',
      bio: '背着药篓穿行深山的草药师。她认得每一株草的脾气，也记得每一个被她从雨夜里背回来的人。'
    },
    {
      id: 'xiaoman', name: '纸鸢少女·小满', title: '追风者', rarity: 'sr', origin: 'fiction', element: '风', cls: 'wind', role: 'assault',
      stats: { wis: 68, phy: 76, cha: 82, wil: 80, crf: 72, cou: 86, hrt: 76, lck: 84 },
      quote: '线在我手里，风在更远的地方。',
      bio: '能把纸鸢放到云层之上的少女。她说风筝飞得再高，只要线还在，就总能找到回家的方向。'
    },

    /* ================= 红 · 4 ================= */
    {
      id: 'sima-qian', name: '司马迁', title: '史笔', rarity: 'red', origin: 'history', element: '史', cls: 'star', role: 'sage',
      stats: { wis: 90, phy: 44, cha: 68, wil: 96, crf: 84, cou: 76, hrt: 78, lck: 48 },
      quote: '究天人之际，通古今之变。',
      bio: '西汉史学家。忍辱负重，以一支笔写下三千年兴衰，《史记》成，史家之绝唱。'
    },
    {
      id: 'zhang-qian', name: '张骞', title: '凿空者', rarity: 'red', origin: 'history', element: '路', cls: 'wind', role: 'guard',
      stats: { wis: 74, phy: 78, cha: 66, wil: 92, crf: 58, cou: 90, hrt: 70, lck: 54 },
      quote: '此路一通，万里皆邻。',
      bio: '西汉探险家。两度出使西域，被匈奴扣留十余年仍不改其志，一条丝绸之路就此铺开。'
    },
    {
      id: 'afu', name: '面包师·阿芙', title: '晨光烤箱', rarity: 'red', origin: 'fiction', element: '火', cls: 'sun', role: 'support',
      stats: { wis: 56, phy: 60, cha: 80, wil: 74, crf: 74, cou: 58, hrt: 88, lck: 68 },
      quote: '面团醒好的时候，天也亮了。',
      bio: '街角面包店的店主。每天凌晨四点开炉，用一炉热气腾腾的香气，叫醒整条还在做梦的街。'
    },
    {
      id: 'arei', name: '街头鼓手·阿雷', title: '节拍贩子', rarity: 'red', origin: 'fiction', element: '鼓', cls: 'wind', role: 'assault',
      stats: { wis: 56, phy: 66, cha: 84, wil: 72, crf: 74, cou: 70, hrt: 74, lck: 62 },
      quote: '心跳就是最好的鼓点。',
      bio: '地铁口的鼓手。两只旧铁桶、一副磨破的鼓槌，就能敲出一整座城市的节奏，路过的人都会不自觉跟着点头。'
    },

    /* ================= 橙 · 3 ================= */
    {
      id: 'xu-xiake', name: '徐霞客', title: '万里独行', rarity: 'orange', origin: 'history', element: '山', cls: 'forest', role: 'guard',
      stats: { wis: 68, phy: 86, cha: 60, wil: 92, crf: 54, cou: 88, hrt: 70, lck: 52 },
      quote: '丈夫当朝碧海而暮苍梧。',
      bio: '明代旅行家。三十余年徒步走遍山川，鞋底磨穿无数双，写下六十万字的《徐霞客游记》。'
    },
    {
      id: 'gusi', name: '铁匠·古斯', title: '炉火守夜人', rarity: 'orange', origin: 'fiction', element: '铁', cls: 'thunder', role: 'guard',
      stats: { wis: 54, phy: 84, cha: 62, wil: 76, crf: 82, cou: 74, hrt: 74, lck: 50 },
      quote: '火星溅到身上，就当是勋章。',
      bio: '小镇铁匠。能在马蹄铁上敲出细密的花纹，也能为迷路的旅人打一把趁手的短刀，炉火整夜不熄。'
    },
    {
      id: 'xiaolu', name: '邮差·小陆', title: '送信的人', rarity: 'orange', origin: 'fiction', element: '信', cls: 'wind', role: 'support',
      stats: { wis: 58, phy: 68, cha: 70, wil: 84, crf: 54, cou: 72, hrt: 88, lck: 60 },
      quote: '每一封信，都有它必须抵达的地方。',
      bio: '骑旧自行车穿过小镇的邮差。雨天把信护在怀里，自己淋得透湿，也要让字迹干干净净地送到。'
    },

    /* ================= 黄 · 3 ================= */
    {
      id: 'zu-chongzhi', name: '祖冲之', title: '圆周求索者', rarity: 'yellow', origin: 'history', element: '数', cls: 'star', role: 'sage',
      stats: { wis: 99, phy: 40, cha: 55, wil: 82, crf: 88, cou: 60, hrt: 65, lck: 50 },
      quote: '数之所在，理之所在。',
      bio: '南北朝数学家。在没有计算器的年代，把圆周率推算到小数点后七位，领先世界近千年。'
    },
    {
      id: 'aju', name: '花店少女·阿菊', title: '晨露花匠', rarity: 'yellow', origin: 'fiction', element: '花', cls: 'forest', role: 'support',
      stats: { wis: 54, phy: 52, cha: 82, wil: 70, crf: 76, cou: 54, hrt: 92, lck: 66 },
      quote: '花不说话，但它知道谁在难过。',
      bio: '街尾花店的姑娘。能把一束普通的花包成一句安慰，客人走出门时，眉头往往已经松开了。'
    },
    {
      id: 'miyoi', name: '图书馆员·弥生', title: '书页守门人', rarity: 'yellow', origin: 'fiction', element: '书', cls: 'star', role: 'support',
      stats: { wis: 82, phy: 48, cha: 66, wil: 78, crf: 62, cou: 56, hrt: 86, lck: 60 },
      quote: '安静一点，故事要开始了。',
      bio: '老图书馆的管理员。她记得每一本书该待的位置，也记得每个孩子第一次借书时紧张的样子。'
    },

    /* ================= 绿 · 3 ================= */
    {
      id: 'li-shizhen', name: '李时珍', title: '本草行者', rarity: 'green', origin: 'history', element: '药', cls: 'forest', role: 'sage',
      stats: { wis: 82, phy: 56, cha: 50, wil: 88, crf: 64, cou: 64, hrt: 76, lck: 40 },
      quote: '医者，当以济世为心。',
      bio: '明代医药学家。历时二十七年，跋山涉水尝遍百草，编成《本草纲目》，为后世留下一座药香的宝库。'
    },
    {
      id: 'laomo', name: '园丁·老莫', title: '慢生长', rarity: 'green', origin: 'fiction', element: '藤', cls: 'forest', role: 'guard',
      stats: { wis: 50, phy: 58, cha: 54, wil: 84, crf: 66, cou: 54, hrt: 88, lck: 50 },
      quote: '急什么，植物有自己的钟。',
      bio: '屋顶花园的园丁。别人嫌他动作慢，他却说，藤蔓爬满一面墙需要三年，急来的春天不结实。'
    },
    {
      id: 'xiaoye', name: '徒步者·小野', title: '山径旅人', rarity: 'green', origin: 'fiction', element: '林', cls: 'forest', role: 'guard',
      stats: { wis: 56, phy: 76, cha: 52, wil: 80, crf: 56, cou: 70, hrt: 74, lck: 48 },
      quote: '路不会消失，只是暂时被雾挡住。',
      bio: '常年在山里的徒步者。一本笔记记满天气、溪流和岔路，遇到迷路的人，总愿意多走一程送下山。'
    },

    /* ================= 青 · 3 ================= */
    {
      id: 'lu-ban', name: '鲁班', title: '机关之祖', rarity: 'cyan', origin: 'history', element: '木', cls: 'forest', role: 'assault',
      stats: { wis: 62, phy: 50, cha: 48, wil: 72, crf: 99, cou: 62, hrt: 60, lck: 46 },
      quote: '巧思生于指尖。',
      bio: '春秋时期的能工巧匠。锯、刨、墨斗相传皆出其手，一只木鸢能飞三日不落，被后世尊为工匠之祖。'
    },
    {
      id: 'ahai', name: '渔夫·阿海', title: '潮汐读者', rarity: 'cyan', origin: 'fiction', element: '潮', cls: 'sea', role: 'guard',
      stats: { wis: 50, phy: 58, cha: 52, wil: 68, crf: 52, cou: 60, hrt: 66, lck: 92 },
      quote: '潮水退去时，礁石会说话。',
      bio: '海边渔夫。不用看天气预报，只闻一闻风里的咸味，就知道明天该不该出海。'
    },
    {
      id: 'nanyin', name: '陶艺师·南音', title: '窑火捏塑', rarity: 'cyan', origin: 'fiction', element: '陶', cls: 'forest', role: 'support',
      stats: { wis: 50, phy: 50, cha: 62, wil: 66, crf: 90, cou: 52, hrt: 70, lck: 48 },
      quote: '泥有脾气，你得顺着它。',
      bio: '工作室在河边的陶艺师。她说一只歪掉的杯子也有故事，只要用的人愿意听。'
    },

    /* ================= 蓝 · 3 ================= */
    {
      id: 'galileo', name: '伽利略', title: '星辰观测者', rarity: 'blue', origin: 'history', element: '星', cls: 'star', role: 'sage',
      stats: { wis: 86, phy: 42, cha: 46, wil: 74, crf: 64, cou: 68, hrt: 48, lck: 36 },
      quote: '可它依然在转动。',
      bio: '意大利天文学家。把望远镜对准夜空，看见木星的卫星与月面的环形山，也看见了旧世界的裂缝。'
    },
    {
      id: 'ling', name: '观星人·零', title: '夜航坐标', rarity: 'blue', origin: 'fiction', element: '星', cls: 'star', role: 'support',
      stats: { wis: 50, phy: 48, cha: 54, wil: 64, crf: 54, cou: 58, hrt: 74, lck: 60 },
      quote: '找不到路的时候，就抬头。',
      bio: '住在无灯山顶的观星人。他用星图给夜行的旅人指路，也替他们保管那些说不出口的心愿。'
    },
    {
      id: 'xi', name: '潜水员·汐', title: '深海拾光', rarity: 'blue', origin: 'fiction', element: '海', cls: 'sea', role: 'support',
      stats: { wis: 50, phy: 50, cha: 56, wil: 66, crf: 54, cou: 60, hrt: 76, lck: 62 },
      quote: '海面以下，也有星星。',
      bio: '热爱夜潜的潜水员。她收集沉船里被遗忘的小物件，每一件都替主人记着一段旧时光。'
    },

    /* ================= 紫 · 3 ================= */
    {
      id: 'shen-kuo', name: '沈括', title: '梦溪笔记', rarity: 'purple', origin: 'history', element: '梦', cls: 'moon', role: 'sage',
      stats: { wis: 84, phy: 42, cha: 46, wil: 70, crf: 66, cou: 50, hrt: 52, lck: 40 },
      quote: '人间万象，皆可入笔。',
      bio: '北宋科学家。天文、地理、数学、医药无所不涉，《梦溪笔谈》记下了他眼中那个精密又奇妙的世界。'
    },
    {
      id: 'ahui', name: '夜读者·阿灰', title: '灯火不眠', rarity: 'purple', origin: 'fiction', element: '灯', cls: 'sun', role: 'support',
      stats: { wis: 60, phy: 42, cha: 52, wil: 66, crf: 58, cou: 44, hrt: 76, lck: 50 },
      quote: '再读一页，就一页。',
      bio: '图书馆闭馆后仍留一盏小灯的夜读者。她说书里的世界不睡觉，总得有人陪着。'
    },
    {
      id: 'mimi', name: '猫语者·咪咪', title: '街角翻译官', rarity: 'purple', origin: 'fiction', element: '猫', cls: 'forest', role: 'support',
      stats: { wis: 40, phy: 42, cha: 78, wil: 48, crf: 44, cou: 50, hrt: 82, lck: 66 },
      quote: '喵，意思你自己猜。',
      bio: '总蹲在巷口的少女，似乎真的听得懂每只流浪猫的抱怨，也总能把它们哄得服服帖帖。'
    }
  ];
})(window.Game = window.Game || {});
