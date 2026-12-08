/* 战斗属性、定位、专属技能、星阵：游戏玩法的单一数据来源 */
(function (Game) {
  'use strict';

  /* 相克环：日 → 月 → 星 → 风 → 海 → 雷 → 森 → 日
     每种属性克制顺时针相邻的两种，被逆时针相邻的两种克制 */
  var ORDER = ['sun', 'moon', 'star', 'wind', 'sea', 'thunder', 'forest'];

  var DEFS = {
    sun: {
      key: 'sun', label: '日', name: '日', color: '#ff7a59',
      motto: '昼光夺月，白昼隐星',
      skill: '烈日裁决', skillTarget: 'enemy', skillMult: 2.20,
      skillDesc: '对 1 个敌人造成 220% 攻击伤害，并附加【易伤】：其接下来 2 次行动内受到的伤害 +20%'
    },
    moon: {
      key: 'moon', label: '月', name: '月', color: '#b78cff',
      motto: '月明星稀，月夜风止',
      skill: '月蚀之刃', skillTarget: 'allEnemies', skillMult: 1.25,
      skillDesc: '对全体敌人造成 125% 攻击伤害，每个命中目标的怒气 −25'
    },
    star: {
      key: 'star', label: '星', name: '星', color: '#8fd3ff',
      motto: '观星辨风，观星渡海',
      skill: '星轨推演', skillTarget: 'enemy', skillMult: 2.05,
      skillDesc: '对敌方攻击力最高的单位造成 205% 攻击伤害，自身回复 40 怒气'
    },
    wind: {
      key: 'wind', label: '风', name: '风', color: '#6fe3b0',
      motto: '风起浪涌，风吹雷散',
      skill: '风之律动', skillTarget: 'randomEnemies', skillMult: 0.95,
      skillDesc: '对随机敌人造成 3 次 95% 攻击伤害（可重复命中），每次命中自身速度 +8%（最多 5 层）'
    },
    sea: {
      key: 'sea', label: '海', name: '海', color: '#4f9dff',
      motto: '沧海引雷，海水蚀木',
      skill: '潮汐抚慰', skillTarget: 'allies', skillMult: 0.90,
      skillDesc: '回复全体队友相当于自身攻击 90% 的生命，并使全体队友怒气 +15'
    },
    thunder: {
      key: 'thunder', label: '雷', name: '雷', color: '#ffd94a',
      motto: '雷火焚林，雷云蔽日',
      skill: '雷霆一击', skillTarget: 'enemy', skillMult: 2.55,
      skillDesc: '对 1 个敌人造成 255% 攻击伤害，35% 概率【眩晕】：跳过其下次行动'
    },
    forest: {
      key: 'forest', label: '森', name: '森', color: '#7bd66a',
      motto: '林木蔽日，林深不见月',
      skill: '森罗庇护', skillTarget: 'allies', skillMult: 0,
      skillDesc: '为全体队友施加各自最大生命 16% 的【护盾】，并回复其最大生命 10%'
    }
  };

  var byKey = {};
  var CLASSES = ORDER.map(function (key, i) {
    var def = DEFS[key];
    def.counters = [ORDER[(i + 1) % 7], ORDER[(i + 2) % 7]];
    def.weakTo = [ORDER[(i + 6) % 7], ORDER[(i + 5) % 7]];
    byKey[key] = def;
    return def;
  });

  /* 领域（原 element）到战斗属性的映射 */
  var ELEMENT_MAP = {
    日: 'sun', 火: 'sun', 光: 'sun', 灯: 'sun',
    月: 'moon', 影: 'moon', 梦: 'moon', 墨: 'moon',
    星: 'star', 时空: 'star', 数: 'star', 书: 'star', 史: 'star',
    风: 'wind', 音: 'wind', 路: 'wind', 信: 'wind', 鼓: 'wind',
    江: 'sea', 潮: 'sea', 海: 'sea', 词: 'sea',
    雷: 'thunder', 铁: 'thunder', 刃: 'thunder',
    木: 'forest', 花: 'forest', 藤: 'forest', 林: 'forest',
    药: 'forest', 猫: 'forest', 山: 'forest', 陶: 'forest'
  };

  function classOf(card) {
    if (!card) return byKey.forest;
    if (card.cls && byKey[card.cls]) return byKey[card.cls];
    return byKey[ELEMENT_MAP[card.element]] || byKey.forest;
  }

  function indexOf(key) {
    return ORDER.indexOf(key);
  }

  /* 返回 1 表示 a 克制 b，-1 表示 a 被 b 克制，0 表示中立 */
  function relation(a, b) {
    var ca = byKey[a];
    if (!ca) return 0;
    if (ca.counters.indexOf(b) >= 0) return 1;
    if (ca.weakTo.indexOf(b) >= 0) return -1;
    return 0;
  }

  /* ============ 定位 ============ */
  var ROLES = {
    guard: {
      key: 'guard', label: '守卫',
      hp: 1.25, atk: 0.85, def: 1.30, spd: 0.95, crit: 0,
      passive: '铁壁', passiveDesc: '受到伤害 −10%；被普攻选中权重 ×2'
    },
    assault: {
      key: 'assault', label: '猛攻',
      hp: 0.95, atk: 1.25, def: 0.90, spd: 1.03, crit: 5,
      passive: '破军', passiveDesc: '暴击伤害 175%（其他定位 150%）'
    },
    sage: {
      key: 'sage', label: '智囊',
      hp: 1.00, atk: 1.12, def: 1.00, spd: 1.02, crit: 0,
      passive: '睿智', passiveDesc: '怒气获取 +25%'
    },
    support: {
      key: 'support', label: '辅助',
      hp: 1.08, atk: 1.00, def: 1.00, spd: 1.00, crit: 0,
      passive: '慈心', passiveDesc: '治疗与护盾 +30%；怒气获取 +10%'
    }
  };

  var ROLE_ORDER = ['guard', 'assault', 'sage', 'support'];

  function roleScore(key, stats) {
    var s = stats || {};
    if (key === 'guard') return (s.phy || 0) + (s.wil || 0);
    if (key === 'assault') return (s.cou || 0) + (s.crf || 0) + 0.5 * (s.phy || 0);
    if (key === 'sage') return (s.wis || 0) + (s.crf || 0) + 0.5 * (s.cha || 0);
    return (s.hrt || 0) + (s.cha || 0) + 0.5 * (s.wil || 0);
  }

  function resolveRole(card) {
    if (card && card.role && ROLES[card.role]) return card.role;
    var stats = card && card.stats;
    if (!stats) return 'support';
    var best = 'guard';
    var bestScore = -1;
    ROLE_ORDER.forEach(function (key) {
      var score = roleScore(key, stats);
      if (score > bestScore) {
        bestScore = score;
        best = key;
      }
    });
    return best;
  }

  /* ============ 星阵 ============ */
  function hasClass(classes, key) {
    return classes.indexOf(key) >= 0;
  }

  var SYNERGIES = [
    {
      id: 'sun-moon', name: '日月同辉', desc: '全队攻击 +12%',
      check: function (classes) {
        return hasClass(classes, 'sun') && hasClass(classes, 'moon');
      },
      effect: { atkPct: 0.12 }
    },
    {
      id: 'star-sea', name: '观星渡海', desc: '全队速度 +12%',
      check: function (classes) {
        return hasClass(classes, 'star') && hasClass(classes, 'sea');
      },
      effect: { spdPct: 0.12 }
    },
    {
      id: 'thunder-wind', name: '雷风相薄', desc: '全队暴击率 +10%',
      check: function (classes) {
        return hasClass(classes, 'thunder') && hasClass(classes, 'wind');
      },
      effect: { crit: 10 }
    },
    {
      id: 'forest-all', name: '森罗万象', desc: '三张卡属性互不相同且含「森」，全队生命 +15%',
      check: function (classes) {
        if (classes.length < 3) return false;
        var uniq = {};
        classes.forEach(function (c) { uniq[c] = 1; });
        return Object.keys(uniq).length === classes.length && hasClass(classes, 'forest');
      },
      effect: { hpPct: 0.15 }
    },
    {
      id: 'same-class', name: '同辉之阵', desc: '三张卡属性相同，该属性技能效果 +20%',
      check: function (classes) {
        return classes.length === 3 && classes[0] === classes[1] && classes[1] === classes[2];
      },
      effect: { skillPct: 0.20, skillCls: 'auto' }
    },
    {
      id: 'time-echo', name: '时空共鸣', desc: '同时含历史名人与虚构角色，全队怒气获取 +15%',
      check: function (classes, cards) {
        var history = false;
        var fiction = false;
        (cards || []).forEach(function (card) {
          if (!card) return;
          if (card.origin === 'history') history = true;
          if (card.origin === 'fiction') fiction = true;
        });
        return history && fiction;
      },
      effect: { rageGainPct: 0.15 }
    },
    {
      id: 'all-ssr', name: '群星闪耀', desc: '三张卡稀有度均不低于 SSR，全队攻击、生命 +8%',
      check: function (classes, cards) {
        if (!cards || cards.length < 3) return false;
        return cards.every(function (card) {
          return card && Game.R.isSrPlus(card.rarity);
        });
      },
      effect: { atkPct: 0.08, hpPct: 0.08 }
    }
  ];

  function activeSynergies(cards) {
    var list = (cards || []).filter(function (c) { return !!c; });
    var classes = list.map(function (c) { return classOf(c).key; });
    return SYNERGIES.filter(function (s) {
      return s.check(classes, list);
    });
  }

  function synergyAuras(cards) {
    var list = (cards || []).filter(function (c) { return !!c; });
    var classes = list.map(function (c) { return classOf(c).key; });
    var shared = classes.length === 3 && classes[0] === classes[1] && classes[1] === classes[2]
      ? classes[0] : null;
    var aura = {
      atkPct: 0, hpPct: 0, spdPct: 0, crit: 0, rageGainPct: 0, skillPct: 0, skillCls: null
    };
    SYNERGIES.forEach(function (s) {
      if (!s.check(classes, list)) return;
      var e = s.effect;
      if (e.atkPct) aura.atkPct += e.atkPct;
      if (e.hpPct) aura.hpPct += e.hpPct;
      if (e.spdPct) aura.spdPct += e.spdPct;
      if (e.crit) aura.crit += e.crit;
      if (e.rageGainPct) aura.rageGainPct += e.rageGainPct;
      if (e.skillPct) {
        aura.skillPct += e.skillPct;
        aura.skillCls = e.skillCls === 'auto' ? shared : e.skillCls;
      }
    });
    return aura;
  }

  Game.CLASS_ORDER = ORDER;
  Game.CLASSES = CLASSES;
  Game.CLASS_BY_KEY = byKey;
  Game.CLASS_ELEMENT_MAP = ELEMENT_MAP;
  Game.classOf = classOf;
  Game.classIndex = indexOf;
  Game.classRelation = relation;
  Game.ROLES = ROLES;
  Game.ROLE_ORDER = ROLE_ORDER;
  Game.roleScore = roleScore;
  Game.resolveRole = resolveRole;
  Game.SYNERGIES = SYNERGIES;
  Game.activeSynergies = activeSynergies;
  Game.synergyAuras = synergyAuras;
})(window.Game = window.Game || {});
