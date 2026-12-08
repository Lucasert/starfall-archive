/* 角色卡数据：共 83 张（历史名人 + 原创虚构小人） */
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
    },

    /* ================= SUPER 钻石 · 1 ================= */
    {
      id: 'cosmic-being', name: '宇宙人', title: '星海之外的来客', rarity: 'diamond', origin: 'fiction', element: '星', cls: 'star', role: 'assault',
      stats: { wis: 100, phy: 100, cha: 100, wil: 100, crf: 100, cou: 100, hrt: 100, lck: 100 },
      quote: '你们的星空，只是我走过的一条走廊。',
      bio: '来自星海之外的存在。没有人知道它的真名，也没有人见过它的全貌；它把星系当作尘埃，把时间当作呼吸，偶尔降临时，只留下一句温和的问候。'
    },

    /* ================= UR · 新增 4 ================= */
    {
      id: 'newton', name: '牛顿', title: '万有引力', rarity: 'ur', origin: 'history', element: '星', cls: 'star', role: 'sage',
      stats: { wis: 100, phy: 68, cha: 94, wil: 100, crf: 100, cou: 81, hrt: 72, lck: 85 },
      quote: '如果说我看得更远，那是因为我站在巨人的肩上。',
      bio: '英国物理学家、数学家。苹果落下的故事或许被后人添了颜色，但万有引力与三大运动定律，确实把天上的星与地上的物体写进了同一套语言。'
    },
    {
      id: 'joan', name: '贞德', title: '奥尔良圣旗', rarity: 'ur', origin: 'history', element: '日', cls: 'sun', role: 'guard',
      stats: { wis: 87, phy: 100, cha: 79, wil: 100, crf: 76, cou: 100, hrt: 91, lck: 67 },
      quote: '旗帜在我手里，路就在脚下。',
      bio: '法国民族英雄。农家少女披甲上马，在奥尔良城下举起旗帜，把一支疲惫的军队带向胜利，也把自己交给了信仰与火焰。'
    },
    {
      id: 'arthur', name: '亚瑟·潘德拉贡', title: '永恒之王', rarity: 'ur', origin: 'fiction', element: '雷', cls: 'thunder', role: 'assault',
      stats: { wis: 81, phy: 100, cha: 81, wil: 92, crf: 100, cou: 100, hrt: 62, lck: 84 },
      quote: '王座不是终点，是守护的起点。',
      bio: '传说中拔出石中剑的骑士之王。湖中剑与圆桌骑士围绕着他，而他始终相信，真正的王权应当用来守护，而不是占有。'
    },
    {
      id: 'chang-e', name: '嫦娥', title: '广寒孤影', rarity: 'ur', origin: 'history', element: '月', cls: 'moon', role: 'assault',
      stats: { wis: 72, phy: 100, cha: 75, wil: 100, crf: 100, cou: 100, hrt: 71, lck: 82 },
      quote: '月宫很冷，但人间有灯。',
      bio: '神话中的奔月者。她吞下仙药，飞向清冷的广寒宫，从此与人间隔着一层月光，却仍会在每个中秋夜里，听见地上的呼唤。'
    },

    /* ================= SSR · 新增 6 ================= */
    {
      id: 'confucius', name: '孔子', title: '万世师表', rarity: 'ssr', origin: 'history', element: '星', cls: 'star', role: 'support',
      stats: { wis: 74, phy: 68, cha: 100, wil: 99, crf: 81, cou: 62, hrt: 100, lck: 76 },
      quote: '学而不厌，诲人不倦。',
      bio: '春秋时期思想家、教育家。他带着弟子周游列国，把礼与仁种进乱世，也让“有教无类”成为此后两千年的回响。'
    },
    {
      id: 'turing', name: '图灵', title: '解码者', rarity: 'ssr', origin: 'history', element: '星', cls: 'star', role: 'sage',
      stats: { wis: 100, phy: 63, cha: 93, wil: 88, crf: 100, cou: 74, hrt: 68, lck: 74 },
      quote: '机器会思考吗？',
      bio: '英国数学家、计算机科学先驱。他在二战中破译密码，也在纸上描绘出通用机器的轮廓，为数字世界写下第一行逻辑。'
    },
    {
      id: 'curie', name: '居里夫人', title: '镭光', rarity: 'ssr', origin: 'history', element: '日', cls: 'sun', role: 'sage',
      stats: { wis: 100, phy: 67, cha: 76, wil: 88, crf: 100, cou: 78, hrt: 69, lck: 82 },
      quote: '我从不害怕，我只是好奇。',
      bio: '波兰裔法国科学家。她在简陋的实验室里提炼出镭，让黑暗发出微光，也成为第一位两获诺贝尔奖的女性。'
    },
    {
      id: 'columbus', name: '哥伦布', title: '远航者', rarity: 'ssr', origin: 'history', element: '海', cls: 'sea', role: 'assault',
      stats: { wis: 66, phy: 100, cha: 73, wil: 93, crf: 94, cou: 100, hrt: 59, lck: 75 },
      quote: '海平线之外，一定还有陆地。',
      bio: '意大利航海家。他带着三艘船向西驶入未知，虽未抵达想象中的东方，却让两片大陆在历史中相遇。'
    },
    {
      id: 'athena', name: '雅典娜', title: '智慧与战争', rarity: 'ssr', origin: 'fiction', element: '雷', cls: 'thunder', role: 'guard',
      stats: { wis: 86, phy: 100, cha: 69, wil: 100, crf: 58, cou: 100, hrt: 86, lck: 61 },
      quote: '真正的胜利，始于清醒的头脑。',
      bio: '神话中的智慧与战争女神。她披甲执矛，也从宙斯额前诞生，提醒世人：战争需要勇气，更需要判断。'
    },
    {
      id: 'candle', name: '守夜人·烛', title: '长夜微光', rarity: 'ssr', origin: 'fiction', element: '月', cls: 'moon', role: 'support',
      stats: { wis: 81, phy: 70, cha: 100, wil: 93, crf: 77, cou: 60, hrt: 100, lck: 79 },
      quote: '只要这盏灯还亮着，就有人能找到路。',
      bio: '驻守北境灯塔的守夜人。他的灯油总比别人多备一罐，因为他相信，长夜里最贵的不是光，而是有人愿意等。'
    },

    /* ================= SR · 新增 10 ================= */
    {
      id: 'qu-yuan', name: '屈原', title: '江上问天', rarity: 'sr', origin: 'history', element: '海', cls: 'sea', role: 'support',
      stats: { wis: 65, phy: 64, cha: 100, wil: 86, crf: 65, cou: 49, hrt: 100, lck: 63 },
      quote: '路漫漫其修远兮，吾将上下而求索。',
      bio: '战国诗人。他把理想写进《离骚》，把追问投向苍穹，最后抱石沉江，留下一个被粽叶与龙舟记住的名字。'
    },
    {
      id: 'xin-qiji', name: '辛弃疾', title: '挑灯看剑', rarity: 'sr', origin: 'history', element: '雷', cls: 'thunder', role: 'assault',
      stats: { wis: 61, phy: 100, cha: 60, wil: 70, crf: 87, cou: 100, hrt: 47, lck: 67 },
      quote: '醉里挑灯看剑，梦回吹角连营。',
      bio: '南宋词人、将领。他的词里有金戈铁马，也有灯火阑珊，一生想收复的山河，最终都落在了纸上。'
    },
    {
      id: 'zhang-heng', name: '张衡', title: '浑天仪', rarity: 'sr', origin: 'history', element: '星', cls: 'star', role: 'sage',
      stats: { wis: 100, phy: 59, cha: 68, wil: 80, crf: 100, cou: 68, hrt: 56, lck: 61 },
      quote: '宇之表无极，宙之端无穷。',
      bio: '东汉天文学家。他造浑天仪观测星象，也造地动仪等待大地深处那一声微弱的震动。'
    },
    {
      id: 'hua-tuo', name: '华佗', title: '青囊', rarity: 'sr', origin: 'history', element: '森', cls: 'forest', role: 'support',
      stats: { wis: 69, phy: 56, cha: 100, wil: 78, crf: 67, cou: 49, hrt: 100, lck: 73 },
      quote: '医者，当先见人，后见病。',
      bio: '东汉名医。他游走乡野，采药行针，提倡以五禽戏强身，一只青囊装着他未能传下的医书与太多救人的念头。'
    },
    {
      id: 'xuanzang', name: '玄奘', title: '西行取经', rarity: 'sr', origin: 'history', element: '日', cls: 'sun', role: 'support',
      stats: { wis: 68, phy: 56, cha: 97, wil: 83, crf: 62, cou: 56, hrt: 100, lck: 70 },
      quote: '宁向西天一步死，不向东土一步生。',
      bio: '唐代高僧。他独自西行五万里，穿越沙漠与雪山，带回六百余部经卷，也让一条求法之路被后人走了千年。'
    },
    {
      id: 'don-quixote', name: '堂吉诃德', title: '风车骑士', rarity: 'sr', origin: 'fiction', element: '风', cls: 'wind', role: 'assault',
      stats: { wis: 53, phy: 100, cha: 59, wil: 85, crf: 76, cou: 100, hrt: 46, lck: 73 },
      quote: '纵然世界笑我，我也要举枪。',
      bio: '沉迷骑士小说的老绅士。他把风车当作巨人，把旅店当作城堡，带着瘦马与忠仆，认真地扮演一个不存在的骑士。'
    },
    {
      id: 'robin-hood', name: '罗宾汉', title: '绿林之箭', rarity: 'sr', origin: 'fiction', element: '风', cls: 'wind', role: 'assault',
      stats: { wis: 58, phy: 100, cha: 56, wil: 81, crf: 78, cou: 100, hrt: 53, lck: 66 },
      quote: '森林里的每一片叶子，都替穷人看着路。',
      bio: '传说中劫富济贫的弓箭手。他藏在舍伍德森林的绿荫里，一支箭能射穿金币，也能射穿贵族的傲慢。'
    },
    {
      id: 'erine', name: '蔷薇骑士·艾琳', title: '荆棘誓言', rarity: 'sr', origin: 'fiction', element: '森', cls: 'forest', role: 'guard',
      stats: { wis: 66, phy: 100, cha: 59, wil: 100, crf: 52, cou: 88, hrt: 66, lck: 61 },
      quote: '玫瑰有刺，骑士也有。',
      bio: '守护蔷薇庭院的年轻骑士。她的盾牌上缠着带刺的藤蔓，温柔只留给愿意停下脚步的人。'
    },
    {
      id: 'siren', name: '人鱼·塞壬', title: '深海歌喉', rarity: 'sr', origin: 'fiction', element: '海', cls: 'sea', role: 'support',
      stats: { wis: 61, phy: 66, cha: 100, wil: 77, crf: 70, cou: 55, hrt: 100, lck: 63 },
      quote: '听，海在唱歌。',
      bio: '栖居在暗礁间的人鱼。她的歌声能让风暴暂时安静，也能让迷失的船员想起岸上那盏等他的灯。'
    },
    {
      id: 'zero-dog', name: '机械犬·零式', title: '忠犬协议', rarity: 'sr', origin: 'fiction', element: '雷', cls: 'thunder', role: 'guard',
      stats: { wis: 67, phy: 100, cha: 63, wil: 100, crf: 59, cou: 82, hrt: 72, lck: 49 },
      quote: '目标确认：守护你。',
      bio: '废弃军工厂里苏醒的机械犬。它记不得自己的编号，却牢牢记住了最后一个主人留下的指令：别让任何人受伤。'
    },

    /* ================= 红 · 新增 4 ================= */
    {
      id: 'laozi', name: '老子', title: '紫气东来', rarity: 'red', origin: 'history', element: '星', cls: 'star', role: 'sage',
      stats: { wis: 100, phy: 56, cha: 70, wil: 70, crf: 100, cou: 60, hrt: 57, lck: 57 },
      quote: '道可道，非常道。',
      bio: '道家学派创始人。他骑青牛西出函谷关，留下一部五千言的《道德经》，然后消失在紫气里。'
    },
    {
      id: 'caocao', name: '曹操', title: '乱世枭雄', rarity: 'red', origin: 'history', element: '雷', cls: 'thunder', role: 'assault',
      stats: { wis: 49, phy: 100, cha: 60, wil: 71, crf: 77, cou: 100, hrt: 46, lck: 67 },
      quote: '宁教我负天下人，休教天下人负我。',
      bio: '东汉末年政治家、军事家。他在乱世中挟天子以令诸侯，也写得出“对酒当歌，人生几何”的苍凉。'
    },
    {
      id: 'diaochan', name: '貂蝉', title: '月下舞', rarity: 'red', origin: 'history', element: '月', cls: 'moon', role: 'support',
      stats: { wis: 56, phy: 59, cha: 100, wil: 77, crf: 68, cou: 50, hrt: 100, lck: 60 },
      quote: '一舞倾城，也倾得了局。',
      bio: '传说中的美人。她在月下起舞，在权谋之间周旋，用一支舞把两个枭雄的命运轻轻拨动。'
    },
    {
      id: 'lighthouse', name: '灯塔守·海伦', title: '长夜航标', rarity: 'red', origin: 'fiction', element: '日', cls: 'sun', role: 'support',
      stats: { wis: 59, phy: 52, cha: 100, wil: 91, crf: 61, cou: 44, hrt: 100, lck: 63 },
      quote: '灯亮着，船就会回来。',
      bio: '海边小镇的灯塔管理员。她每天擦亮透镜，记下每一艘进出港的船，也替那些没有回来的人留着灯。'
    },

    /* ================= 橙 · 新增 3 ================= */
    {
      id: 'zhuangzi', name: '庄子', title: '逍遥游', rarity: 'orange', origin: 'history', element: '风', cls: 'wind', role: 'support',
      stats: { wis: 61, phy: 57, cha: 96, wil: 74, crf: 55, cou: 46, hrt: 100, lck: 69 },
      quote: '天地与我并生，万物与我为一。',
      bio: '战国思想家。他梦见蝴蝶，也梦见自己；他把功名看作腐鼠，把自由看作北冥之鱼。'
    },
    {
      id: 'guanyu', name: '关羽', title: '青龙偃月', rarity: 'orange', origin: 'history', element: '雷', cls: 'thunder', role: 'guard',
      stats: { wis: 66, phy: 98, cha: 58, wil: 100, crf: 50, cou: 81, hrt: 61, lck: 44 },
      quote: '玉可碎而不可改其白。',
      bio: '三国名将。他提青龙偃月刀，过五关斩六将，把“义”字写得比刀锋还重。'
    },
    {
      id: 'wang-zhaojun', name: '王昭君', title: '塞外琵琶', rarity: 'orange', origin: 'history', element: '月', cls: 'moon', role: 'support',
      stats: { wis: 62, phy: 48, cha: 96, wil: 69, crf: 68, cou: 49, hrt: 100, lck: 66 },
      quote: '琵琶声里，故乡很远。',
      bio: '西汉宫女，远嫁匈奴。她在塞外的风里弹起琵琶，让一段和亲的历史多了一抹不肯散去的乡愁。'
    },

    /* ================= 黄 · 新增 3 ================= */
    {
      id: 'yue-fei', name: '岳飞', title: '精忠报国', rarity: 'yellow', origin: 'history', element: '雷', cls: 'thunder', role: 'guard',
      stats: { wis: 55, phy: 100, cha: 52, wil: 100, crf: 42, cou: 81, hrt: 67, lck: 43 },
      quote: '三十功名尘与土，八千里路云和月。',
      bio: '南宋抗金名将。母亲在他背上刺下“精忠报国”，他把它写进每一次出征，也写进风波亭的遗憾。'
    },
    {
      id: 'zheng-he', name: '郑和', title: '七下西洋', rarity: 'yellow', origin: 'history', element: '海', cls: 'sea', role: 'guard',
      stats: { wis: 59, phy: 100, cha: 50, wil: 100, crf: 47, cou: 75, hrt: 62, lck: 47 },
      quote: '宝船所至，皆是友邦。',
      bio: '明代航海家。他率庞大船队七下西洋，把丝绸与瓷器带到远方，也把远方的故事带回故土。'
    },
    {
      id: 'bisheng', name: '毕昇', title: '活字', rarity: 'yellow', origin: 'history', element: '日', cls: 'sun', role: 'sage',
      stats: { wis: 100, phy: 46, cha: 65, wil: 64, crf: 96, cou: 56, hrt: 56, lck: 57 },
      quote: '一字一印，天下文章可传。',
      bio: '北宋发明家。他用胶泥刻字，一字一印，让书籍不再只能靠整版雕刻，也让知识走得更快。'
    },

    /* ================= 绿 · 新增 3 ================= */
    {
      id: 'star-postman', name: '星港邮差·阿星', title: '星际信使', rarity: 'green', origin: 'fiction', element: '星', cls: 'star', role: 'support',
      stats: { wis: 52, phy: 46, cha: 87, wil: 77, crf: 55, cou: 39, hrt: 100, lck: 54 },
      quote: '跨过三颗星，也要把信送到。',
      bio: '往返于星港之间的年轻邮差。他的邮包里有跨越光年的家书，也有寄错地址的告白。'
    },
    {
      id: 'iron-tooth', name: '拾荒者·铁牙', title: '荒原残响', rarity: 'green', origin: 'fiction', element: '雷', cls: 'thunder', role: 'guard',
      stats: { wis: 52, phy: 88, cha: 53, wil: 92, crf: 44, cou: 78, hrt: 64, lck: 39 },
      quote: '废土也有废土的规矩。',
      bio: '在荒原上收集旧零件的拾荒者。他缺了一颗牙，却从不缺一顿饭给路过的孩子。'
    },
    {
      id: 'xiaoye-lamp', name: '雾中灯·小夜', title: '提灯人', rarity: 'green', origin: 'fiction', element: '月', cls: 'moon', role: 'sage',
      stats: { wis: 91, phy: 49, cha: 61, wil: 63, crf: 91, cou: 56, hrt: 50, lck: 49 },
      quote: '雾里看不清路，就跟着灯走。',
      bio: '在雾夜里替人引路的提灯少女。她从不问来客要去哪里，只把灯举得更高一点。'
    },

    /* ================= 青 · 新增 3 ================= */
    {
      id: 'lola', name: '藤蔓少女·萝拉', title: '森之低语', rarity: 'cyan', origin: 'fiction', element: '森', cls: 'forest', role: 'support',
      stats: { wis: 56, phy: 43, cha: 76, wil: 67, crf: 59, cou: 43, hrt: 93, lck: 57 },
      quote: '植物说话很慢，你要等。',
      bio: '能与藤蔓交谈的少女。她走到哪里，花就开到哪里，枯死的树也会在她的歌声里再发一次芽。'
    },
    {
      id: 'aya', name: '沙海舞者·阿娅', title: '日轮之舞', rarity: 'cyan', origin: 'fiction', element: '日', cls: 'sun', role: 'assault',
      stats: { wis: 43, phy: 91, cha: 52, wil: 55, crf: 69, cou: 88, hrt: 44, lck: 52 },
      quote: '太阳落山之前，舞不能停。',
      bio: '沙漠商队里的舞者。她的裙摆扬起黄沙，脚步踩着日轮，传说她跳完一支舞，沙暴就会改道。'
    },
    {
      id: 'cole', name: '深潜者·柯尔', title: '蓝洞回声', rarity: 'cyan', origin: 'fiction', element: '海', cls: 'sea', role: 'assault',
      stats: { wis: 47, phy: 90, cha: 43, wil: 68, crf: 71, cou: 83, hrt: 40, lck: 52 },
      quote: '越深的地方，越安静。',
      bio: '独自下潜蓝洞的潜水员。他见过没有光的海沟，也听过鲸歌在岩壁上撞出的回声。'
    },

    /* ================= 蓝 · 新增 2 ================= */
    {
      id: 'xiaofeng', name: '风筝少年·小风', title: '追云', rarity: 'blue', origin: 'fiction', element: '风', cls: 'wind', role: 'assault',
      stats: { wis: 40, phy: 79, cha: 43, wil: 58, crf: 65, cou: 92, hrt: 36, lck: 55 },
      quote: '云跑得再快，也快不过线。',
      bio: '总在屋顶放风筝的少年。他能借一阵风让纸鸢越过钟楼，也能借同一阵风，把坏心情放走。'
    },
    {
      id: 'gear', name: '钟表匠·齿轮', title: '分秒之心', rarity: 'blue', origin: 'fiction', element: '雷', cls: 'thunder', role: 'sage',
      stats: { wis: 84, phy: 48, cha: 51, wil: 65, crf: 82, cou: 49, hrt: 44, lck: 45 },
      quote: '时间不会停，但可以被修好。',
      bio: '老城钟表铺的匠人。他能让停摆的怀表重新走动，却修不好自己那只停在某个夏天的旧钟。'
    },

    /* ================= 紫 · 新增 2 ================= */
    {
      id: 'xinxiang', name: '火山厨娘·辛香', title: '熔岩灶台', rarity: 'purple', origin: 'fiction', element: '日', cls: 'sun', role: 'support',
      stats: { wis: 51, phy: 42, cha: 71, wil: 69, crf: 49, cou: 40, hrt: 82, lck: 46 },
      quote: '火候到了，心也就热了。',
      bio: '在火山口开小馆子的厨娘。她用熔岩烤饼，用辣椒煮汤，客人抹着汗说，这是离地心最近的味道。'
    },
    {
      id: 'motuan', name: '水墨画灵·墨团', title: '纸上山河', rarity: 'purple', origin: 'fiction', element: '月', cls: 'moon', role: 'support',
      stats: { wis: 50, phy: 46, cha: 66, wil: 68, crf: 48, cou: 41, hrt: 83, lck: 48 },
      quote: '一笔落下，山水就醒了。',
      bio: '从古画里化形的小墨灵。它会在纸上打滚，把留白染成云，把不小心滴下的墨点变成一只飞鸟。'
    }
  ];
})(window.Game = window.Game || {});
