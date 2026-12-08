/* 星器与成就定义 */
(function (Game) {
  'use strict';

  /* 星器：永久解锁，多角色共用；数值为 1/2/3 阶 */
  Game.ARTIFACTS = [
    { id: 'sun-crown',   name: '烈日之冕', stat: 'atkPct',       values: [0.10, 0.15, 0.20], desc: '攻击 +10% / 15% / 20%' },
    { id: 'dawn-blade',  name: '破晓之刃', stat: 'crit',         values: [6, 9, 12],         desc: '暴击率 +6% / 9% / 12%' },
    { id: 'deep-heart',  name: '深海之心', stat: 'hpPct',        values: [0.12, 0.18, 0.24], desc: '生命 +12% / 18% / 24%' },
    { id: 'forest-charm',name: '森之护符', stat: 'defPct',       values: [0.14, 0.21, 0.28], desc: '防御 +14% / 21% / 28%' },
    { id: 'moon-cloak',  name: '月影披风', stat: 'dodge',        values: [4, 6, 8],          desc: '闪避 +4% / 6% / 8%' },
    { id: 'star-compass',name: '星轨罗盘', stat: 'spd',          values: [6, 9, 12],         desc: '速度 +6 / 9 / 12' },
    { id: 'wind-bell',   name: '风语铃',   stat: 'rageGainPct',  values: [0.12, 0.18, 0.24], desc: '怒气获取 +12% / 18% / 24%' },
    { id: 'thunder-drum',name: '雷霆战鼓', stat: 'dmgDealtPct',  values: [0.06, 0.09, 0.12], desc: '造成伤害 +6% / 9% / 12%' },
    { id: 'tide-pendant',name: '潮汐坠饰', stat: 'healRecvPct',  values: [0.15, 0.25, 0.35], desc: '受到治疗 +15% / 25% / 35%' },
    { id: 'scholar-pen', name: '学者羽笔', stat: 'skillPct',     values: [0.08, 0.12, 0.16], desc: '专属技能效果 +8% / 12% / 16%' },
    { id: 'guardian-seal',name: '守护者印',stat: 'dmgTakenPct',  values: [0.04, 0.06, 0.08], desc: '受到伤害 −4% / 6% / 8%' },
    { id: 'comet-orb',   name: '彗星宝珠', stat: 'critDmgPct',   values: [0.15, 0.25, 0.35], desc: '暴击伤害 +15% / 25% / 35%' }
  ];

  var ARTIFACT_BY_ID = {};
  Game.ARTIFACTS.forEach(function (item) {
    ARTIFACT_BY_ID[item.id] = item;
  });
  Game.getArtifact = function (id) {
    return ARTIFACT_BY_ID[id] || null;
  };

  function artifactValue(item, tier) {
    if (!item) return 0;
    var idx = Math.max(0, Math.min(item.values.length - 1, (tier || 1) - 1));
    return item.values[idx];
  }

  Game.artifactValue = artifactValue;

  function distinctOwned(data) {
    var n = 0;
    var collection = data.collection || {};
    for (var id in collection) {
      if (Object.prototype.hasOwnProperty.call(collection, id) && collection[id] > 0) n++;
    }
    return n;
  }

  function anyRecord(data, test) {
    var cards = data.cards || {};
    for (var id in cards) {
      if (!Object.prototype.hasOwnProperty.call(cards, id)) continue;
      if (test(cards[id])) return true;
    }
    return false;
  }

  function anyArtifact(data, test) {
    var items = data.artifacts || {};
    for (var id in items) {
      if (!Object.prototype.hasOwnProperty.call(items, id)) continue;
      if (test(items[id])) return true;
    }
    return false;
  }

  function cleared(data, id) {
    var p = data.quest && data.quest.progress && data.quest.progress[id];
    return !!(p && p.stars > 0);
  }

  function levelCap(record) {
    var g = Game.CONFIG.gameplay;
    return g.baseLevelCap + g.levelCapPerStar * (record.star || 0);
  }

  Game.ACHIEVEMENTS = [
    {
      id: 'first-pull', name: '初次召唤', desc: '累计召唤 ≥ 1',
      reward: { gems: 100 },
      check: function (data) { return (data.stats.totalPulls || 0) >= 1; }
    },
    {
      id: 'hundred-pulls', name: '百次召唤', desc: '累计召唤 ≥ 100',
      reward: { tickets: 5 },
      check: function (data) { return (data.stats.totalPulls || 0) >= 100; }
    },
    {
      id: 'thousand-pulls', name: '千次召唤', desc: '累计召唤 ≥ 1000',
      reward: { essence: 20 },
      check: function (data) { return (data.stats.totalPulls || 0) >= 1000; }
    },
    {
      id: 'ten-cards', name: '初露锋芒', desc: '拥有不同角色 ≥ 10',
      reward: { gems: 160 },
      check: function (data) { return distinctOwned(data) >= 10; }
    },
    {
      id: 'twentyfive-cards', name: '星图渐明', desc: '拥有不同角色 ≥ 25',
      reward: { tickets: 5 },
      check: function (data) { return distinctOwned(data) >= 25; }
    },
    {
      id: 'all-cards', name: '星屑全录', desc: '拥有全部角色',
      reward: { essence: 30 },
      check: function (data) { return distinctOwned(data) >= Game.CARDS.length; }
    },
    {
      id: 'legend', name: '传说降临', desc: '拥有任意 UR 角色',
      reward: { gems: 800 },
      check: function (data) {
        return Game.CARDS.some(function (card) {
          return card.rarity === 'ur' && (data.collection[card.id] || 0) > 0;
        });
      }
    },
    {
      id: 'five-star', name: '满星之光', desc: '任意角色升到 5★',
      reward: { essence: 10 },
      check: function (data) { return anyRecord(data, function (r) { return (r.star || 0) >= 5; }); }
    },
    {
      id: 'level-cap', name: '登峰造极', desc: '任意角色达到当前等级上限',
      reward: { xp: 5000 },
      check: function (data) {
        return anyRecord(data, function (r) { return (r.level || 1) >= levelCap(r); });
      }
    },
    {
      id: 'skill-five', name: '技进乎道', desc: '任意技能升到 5 级',
      reward: { essence: 10 },
      check: function (data) { return anyRecord(data, function (r) { return (r.skill || 1) >= 5; }); }
    },
    {
      id: 'first-artifact', name: '初得星器', desc: '获得任意星器',
      reward: { essence: 3 },
      check: function (data) { return Object.keys(data.artifacts || {}).length > 0; }
    },
    {
      id: 'artifact-max', name: '星器大成', desc: '任意星器升到 3 阶',
      reward: { essence: 15 },
      check: function (data) { return anyArtifact(data, function (a) { return (a.tier || 1) >= 3; }); }
    },
    {
      id: 'clear-1-6', name: '启程', desc: '通关 1-6',
      reward: { gems: 160 },
      check: function (data) { return cleared(data, '1-6'); }
    },
    {
      id: 'clear-4-6', name: '半程', desc: '通关 4-6',
      reward: { tickets: 5 },
      check: function (data) { return cleared(data, '4-6'); }
    },
    {
      id: 'clear-7-6', name: '临近终焉', desc: '通关 7-6',
      reward: { tickets: 8 },
      check: function (data) { return cleared(data, '7-6'); }
    },
    {
      id: 'clear-8-6', name: '终焉之上', desc: '通关 8-6',
      reward: { gems: 1600, essence: 30 },
      check: function (data) { return cleared(data, '8-6'); }
    },
    {
      id: 'all-star', name: '星辰满途', desc: '全部 48 关 3 星',
      reward: { essence: 50 },
      check: function (data) {
        var count = 0;
        Game.STAGES.forEach(function (stage) {
          var p = data.quest.progress[stage.id];
          if (p && p.stars >= 3) count++;
        });
        return count >= Game.STAGES.length;
      }
    },
    {
      id: 'endless-10', name: '回廊十层', desc: '无尽回廊通过第 10 层',
      reward: { essence: 10 },
      check: function (data) { return ((data.endless && data.endless.best) || 0) >= 10; }
    },
    {
      id: 'endless-20', name: '回廊二十层', desc: '无尽回廊通过第 20 层',
      reward: { essence: 20 },
      check: function (data) { return ((data.endless && data.endless.best) || 0) >= 20; }
    },
    {
      id: 'signin-7', name: '七日之约', desc: '连续签到 ≥ 7 天',
      reward: { tickets: 3 },
      check: function (data) { return ((data.signin && data.signin.streak) || 0) >= 7; }
    }
  ];
})(window.Game = window.Game || {});
