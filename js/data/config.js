/* 全局配置：稀有度、概率、保底、经济、签到奖励 */
(function (Game) {
  'use strict';

  var RARITY_ORDER = ['diamond', 'ur', 'ssr', 'sr', 'red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple'];

  var RARITIES = {
    diamond: { key: 'diamond', label: 'SUPER', name: '钻石', group: 'rare', weight: 0.05, color: '#e9fbff' },
    ur:     { key: 'ur',     label: 'UR',  name: '传说', group: 'rare', weight: 0.55, color: '#ffd86b' },
    ssr:    { key: 'ssr',    label: 'SSR', name: '史诗', group: 'rare', weight: 3.4,  color: '#ffc247' },
    sr:     { key: 'sr',     label: 'SR',  name: '稀有', group: 'rare', weight: 12,   color: '#c79cff' },
    red:    { key: 'red',    label: 'R',   name: '红',   group: 'common', weight: 8,  color: '#ff5f66' },
    orange: { key: 'orange', label: 'R',   name: '橙',   group: 'common', weight: 10, color: '#ff8a3d' },
    yellow: { key: 'yellow', label: 'R',   name: '黄',   group: 'common', weight: 11, color: '#f7dd3a' },
    green:  { key: 'green',  label: 'R',   name: '绿',   group: 'common', weight: 12, color: '#4ade80' },
    cyan:   { key: 'cyan',   label: 'R',   name: '青',   group: 'common', weight: 13, color: '#2dd4bf' },
    blue:   { key: 'blue',   label: 'R',   name: '蓝',   group: 'common', weight: 14, color: '#5b9bff' },
    purple: { key: 'purple', label: 'R',   name: '紫',   group: 'common', weight: 16, color: '#b07cff' }
  };

  Game.CARDS = Game.CARDS || [];

  Game.CONFIG = {
    gameName: '星屑图鉴',
    version: '2.0.0',
    schemaVersion: 2,
    saveKey: 'stardust-archive-save-v1',

    /* 立绘资源路径：assets/portraits/<id><ext>，缺图自动降级为渐变卡面 */
    portraitDir: 'assets/portraits/',
    portraitExt: '.jpg',
    thumbDir: 'assets/thumbs/',
    thumbExt: '.jpg',
    enemyDir: 'assets/enemies/',
    enemyThumbDir: 'assets/enemy-thumbs/',
    enemyExt: '.jpg',

    /* 概率与保底 */
    rarities: RARITIES,
    rarityOrder: RARITY_ORDER,
    pity: {
      hardUr: 90,        // 90 抽必出 UR
      softStart: 70,     // 第 70 抽起进入软保底
      softStep: 0.06,    // 每抽增加的 UR 概率
      srGuarantee: 10    // 连续 10 抽必出 SR 及以上
    },

    /* 价格：1 券 = 160 星石 */
    price: {
      gemsPerPull: 160,
      ticketsPerTen: 10,
      srTicketGems: 300
    },

    /* 新手初始资源 */
    starter: {
      tickets: 10,
      gems: 0,
      dust: 0,
      srTickets: 0
    },

    /* 重复卡转星尘 */
    dust: {
      diamond: 200,
      ur: 80,
      ssr: 40,
      sr: 20,
      red: 8,
      orange: 7,
      yellow: 6,
      green: 5,
      cyan: 5,
      blue: 4,
      purple: 4
    },

    /* 星尘兑换 */
    exchange: {
      dustCost: 100,
      ticketGain: 1
    },

    /* 七日签到奖励 */
    signinRewards: [
      { day: 1, tickets: 1, gems: 100, srTickets: 0 },
      { day: 2, tickets: 1, gems: 100, srTickets: 0 },
      { day: 3, tickets: 2, gems: 100, srTickets: 0 },
      { day: 4, tickets: 1, gems: 200, srTickets: 0 },
      { day: 5, tickets: 2, gems: 200, srTickets: 0 },
      { day: 6, tickets: 2, gems: 300, srTickets: 0 },
      { day: 7, tickets: 3, gems: 500, srTickets: 1 }
    ],

    /* 兑换码：每个码仅可使用一次，大小写不敏感；cards 为直接发放的角色卡 id */
    redeemCodes: [
      { code: 'STARDUST',    tickets: 2, gems: 320, dust: 30 },
      { code: 'WELCOME2026', tickets: 1, gems: 160, dust: 20 },
      { code: 'TURBO',       tickets: 3, gems: 480, dust: 50 },
      { code: 'MOONLIGHT',   tickets: 2, gems: 200, dust: 40 },
      { code: 'ARCHIVE40',   tickets: 2, gems: 320, dust: 60 },
      { code: 'URGIFT',      cards: ['a-chuan', 'yin-di'] }
    ],

    /* 首页展示的卡池代表角色 */
    featuredIds: ['li-bai', 'da-vinci', 'wu-zetian', 'einstein'],

    /* ============ 养成与闯关玩法 ============ */
    gameplay: {
      /* 星级 */
      maxStar: 5,
      /* 每星加成按实际卡池校准：保证「任意 R 卡 5★ > 任意 SR 卡 0★」 */
      starBonus: {
        diamond: 0.08, ur: 0.02, ssr: 0.025, sr: 0.03, red: 0.10, orange: 0.10,
        yellow: 0.10, green: 0.12, cyan: 0.12, blue: 0.12, purple: 0.16
      },
      /* 0→1、1→2 …… 4→5 的碎片消耗 */
      starShardCost: [1, 1, 2, 2, 3],

      /* 等级 */
      baseLevelCap: 50,
      levelCapPerStar: 10,
      levelCostFactor: 5,

      /* 技能 */
      skillMax: 5,
      skillEssenceBase: 2,
      skillLevelReq: 15,

      /* 战斗 */
      rage: {
        start: 40,
        bossStart: 100,
        max: 100,
        attackGain: 25,
        hitGain: 12,
        healGain: 15
      },
      damage: {
        defConst: 300,
        floatMin: 0.95,
        floatMax: 1.05,
        baseCritDmg: 1.5,
        assaultCritDmg: 1.75,
        counterBonus: 1.55,
        counterPenalty: 0.70
      },
      battle: {
        atbMax: 1000,
        turnLimit: 200,
        sabotageScale: 1.0
      },

      /* 闯关敌方强度：敌方总战力 = 关卡推荐战力 × enemyPowerFactor */
      quest: {
        enemyPowerFactor: 0.98
      },

      /* 奖励 */
      rewards: {
        firstXpFactor: 8,
        chestStars: [12, 15, 18],
        chestEssence: [6, 8, 10],
        eliteArtifactChance: 0.15,
        eliteArtifactPity: 8,
        bossArtifactChance: 0.35,
        bossArtifactPity: 5,
        bossTier2Chance: 0.2
      },

      /* 无尽回廊 */
      endless: {
        basePower: 2600,
        growth: 1.06,
        artifactEvery: 3
      }
    }
  };

  /* 八维能力：数组顺序即雷达图轴顺序 */
  Game.STATS = [
    { key: 'wis', label: '智识', hint: '知识、谋略与学习力' },
    { key: 'phy', label: '体魄', hint: '力量、耐力与行动力' },
    { key: 'cha', label: '魅力', hint: '气质、表达与感染力' },
    { key: 'wil', label: '意志', hint: '坚持、自律与抗压' },
    { key: 'crf', label: '巧思', hint: '创造、技艺与灵感' },
    { key: 'cou', label: '胆识', hint: '勇气、决断与冒险' },
    { key: 'hrt', label: '心性', hint: '共情、温柔与信念' },
    { key: 'lck', label: '机运', hint: '运气、机遇与缘分' }
  ];

  /* 稀有度小工具 */
  Game.R = {
    get: function (key) {
      return RARITIES[key] || RARITIES.purple;
    },
    label: function (key) {
      var r = RARITIES[key];
      if (!r) return 'R';
      return r.group === 'rare' ? r.label : 'R·' + r.name;
    },
    shortLabel: function (key) {
      var r = RARITIES[key];
      return r ? r.label : 'R';
    },
    isSrPlus: function (key) {
      return key === 'diamond' || key === 'ur' || key === 'ssr' || key === 'sr';
    },
    isDiamond: function (key) {
      return key === 'diamond';
    },
    order: function (key) {
      return RARITY_ORDER.indexOf(key);
    }
  };
})(window.Game = window.Game || {});
