/* 玩家状态：资源、图鉴、保底、统计；统一通过 commit 落盘 */
(function (Game) {
  'use strict';

  var CONFIG = Game.CONFIG;

  var CARDS_BY_ID = {};
  Game.CARDS.forEach(function (card) {
    CARDS_BY_ID[card.id] = card;
  });

  Game.getCard = function (id) {
    return CARDS_BY_ID[id] || null;
  };

  Game.CARDS_BY_ID = CARDS_BY_ID;

  function defaults() {
    var starter = CONFIG.starter;
    return {
      schemaVersion: CONFIG.schemaVersion,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      currency: {
        tickets: starter.tickets,
        gems: starter.gems,
        dust: starter.dust,
        srTickets: starter.srTickets,
        xp: 0,
        essence: 0
      },
      pity: {
        ur: 0,
        sr: 0
      },
      collection: {},
      redeemed: {},
      cards: {},
      artifacts: {},
      team: [null, null, null],
      quest: {
        progress: {},
        chests: {},
        pity: { elite: 0, boss: 0 }
      },
      endless: {
        best: 0
      },
      achievements: {},
      signin: {
        lastDate: null,
        cycleDay: 0,
        streak: 0
      },
      stats: {
        totalPulls: 0,
        newCards: 0,
        byRarity: {}
      },
      settings: {
        reducedMotion: false
      },
      featuredId: CONFIG.featuredIds[0]
    };
  }

  /* 为已拥有角色补建养成记录；旧存档的重复卡折算为初始碎片，可重复执行 */
  function normalizeCards() {
    var data = state.data;
    if (!data.cards || typeof data.cards !== 'object') data.cards = {};

    for (var id in data.collection) {
      if (!Object.prototype.hasOwnProperty.call(data.collection, id)) continue;
      var count = data.collection[id] || 0;
      if (count <= 0) continue;
      var rec = data.cards[id];
      if (!rec || typeof rec !== 'object') {
        data.cards[id] = {
          level: 1,
          exp: 0,
          star: 0,
          shards: Math.max(0, count - 1),
          skill: 1,
          artifact: null
        };
      } else {
        if (typeof rec.level !== 'number' || rec.level < 1) rec.level = 1;
        if (typeof rec.exp !== 'number' || rec.exp < 0) rec.exp = 0;
        if (typeof rec.star !== 'number' || rec.star < 0) rec.star = 0;
        if (rec.star > CONFIG.gameplay.maxStar) rec.star = CONFIG.gameplay.maxStar;
        if (typeof rec.shards !== 'number' || rec.shards < 0) rec.shards = 0;
        if (typeof rec.skill !== 'number' || rec.skill < 1) rec.skill = 1;
        if (rec.skill > CONFIG.gameplay.skillMax) rec.skill = CONFIG.gameplay.skillMax;
        if (rec.artifact === undefined) rec.artifact = null;
      }
    }

    if (!Array.isArray(data.team)) data.team = [null, null, null];
    data.team = data.team.slice(0, 3);
    while (data.team.length < 3) data.team.push(null);
    data.team = data.team.map(function (cardId) {
      return cardId && (data.collection[cardId] || 0) > 0 ? cardId : null;
    });

    if (!data.quest || typeof data.quest !== 'object') data.quest = {};
    if (!data.quest.progress || typeof data.quest.progress !== 'object') data.quest.progress = {};
    if (!data.quest.chests || typeof data.quest.chests !== 'object') data.quest.chests = {};
    if (!data.quest.pity || typeof data.quest.pity !== 'object') data.quest.pity = { elite: 0, boss: 0 };
    if (typeof data.quest.pity.elite !== 'number') data.quest.pity.elite = 0;
    if (typeof data.quest.pity.boss !== 'number') data.quest.pity.boss = 0;

    if (!data.endless || typeof data.endless !== 'object') data.endless = { best: 0 };
    if (typeof data.endless.best !== 'number') data.endless.best = 0;

    if (!data.artifacts || typeof data.artifacts !== 'object') data.artifacts = {};
    if (!data.achievements || typeof data.achievements !== 'object') data.achievements = {};
  }

  function ensureRecord(id) {
    var cards = state.data.cards;
    if (!cards[id]) {
      cards[id] = { level: 1, exp: 0, star: 0, shards: 0, skill: 1, artifact: null };
    }
    return cards[id];
  }

  var state = {
    data: null,
    onChange: null,

    init: function () {
      this.data = Game.save.load(defaults());
      normalizeCards();
      this.applySettings();
      return this.data;
    },

    commit: function (silent) {
      if (Game.quest && typeof Game.quest.checkAchievements === 'function' && !Game.quest.isChecking()) {
        Game.quest.checkAchievements();
      }
      Game.save.persist(this.data);
      if (!silent && typeof this.onChange === 'function') {
        this.onChange(this.data);
      }
      return this.data;
    },

    applySettings: function () {
      var reduce = !!(this.data && this.data.settings && this.data.settings.reducedMotion);
      document.body.classList.toggle('reduce-motion', reduce);
    },

    addCurrency: function (delta) {
      var c = this.data.currency;
      c.tickets += delta.tickets || 0;
      c.gems += delta.gems || 0;
      c.dust += delta.dust || 0;
      c.srTickets += delta.srTickets || 0;
      c.xp += delta.xp || 0;
      c.essence += delta.essence || 0;
      if (c.tickets < 0) c.tickets = 0;
      if (c.gems < 0) c.gems = 0;
      if (c.dust < 0) c.dust = 0;
      if (c.srTickets < 0) c.srTickets = 0;
      if (c.xp < 0) c.xp = 0;
      if (c.essence < 0) c.essence = 0;
    },

    ownCount: function (id) {
      return this.data.collection[id] || 0;
    },

    ownedDistinctCount: function () {
      var collection = this.data.collection;
      var n = 0;
      for (var id in collection) {
        if (Object.prototype.hasOwnProperty.call(collection, id) && collection[id] > 0) n++;
      }
      return n;
    },

    ownedTotalCount: function () {
      var collection = this.data.collection;
      var n = 0;
      for (var id in collection) {
        if (Object.prototype.hasOwnProperty.call(collection, id)) n += collection[id];
      }
      return n;
    },

    /* 获得一张卡：首次记录图鉴，重复则转星尘并累积碎片 */
    grantCard: function (card) {
      var count = this.data.collection[card.id] || 0;
      if (count <= 0) {
        this.data.collection[card.id] = 1;
        this.data.stats.newCards += 1;
        ensureRecord(card.id);
        return { isNew: true, dust: 0, shards: 0, count: 1 };
      }
      this.data.collection[card.id] = count + 1;
      var dust = CONFIG.dust[card.rarity] || 0;
      this.data.currency.dust += dust;
      var rec = ensureRecord(card.id);
      rec.shards += 1;
      return { isNew: false, dust: dust, shards: 1, count: count + 1 };
    },

    exchangeDust: function () {
      var cost = CONFIG.exchange.dustCost;
      if (this.data.currency.dust < cost) {
        return { ok: false, error: '星尘不足' };
      }
      this.data.currency.dust -= cost;
      this.data.currency.tickets += CONFIG.exchange.ticketGain;
      this.commit();
      return { ok: true };
    },

    /* 兑换码：成功发放奖励并记录，失败返回原因 */
    redeemCode: function (input) {
      var code = String(input || '').trim().toUpperCase();
      if (!code) return { ok: false, error: '请输入兑换码' };

      var hit = null;
      CONFIG.redeemCodes.forEach(function (c) {
        if (c.code === code) hit = c;
      });
      if (!hit) return { ok: false, error: '兑换码无效' };
      if (this.data.redeemed[hit.code]) return { ok: false, error: '该兑换码已使用过' };

      this.data.redeemed[hit.code] = Date.now();
      this.addCurrency({
        tickets: hit.tickets || 0,
        gems: hit.gems || 0,
        dust: hit.dust || 0,
        srTickets: hit.srTickets || 0
      });

      var granted = [];
      (hit.cards || []).forEach(function (id) {
        var card = Game.getCard(id);
        if (!card) return;
        this.grantCard(card);
        granted.push(card);
      }, this);

      this.commit();
      return { ok: true, reward: hit, cards: granted };
    },

    setReducedMotion: function (on) {
      this.data.settings.reducedMotion = !!on;
      this.applySettings();
      this.commit();
    },

    reset: function () {
      Game.save.clear();
      this.data = defaults();
      Game.save.persist(this.data);
      this.applySettings();
      if (typeof this.onChange === 'function') this.onChange(this.data);
      return this.data;
    },

    importData: function (raw) {
      var merged = Game.save.mergeDefaults(raw, defaults());
      merged.schemaVersion = CONFIG.schemaVersion;
      this.data = merged;
      normalizeCards();
      this.applySettings();
      this.commit();
      return merged;
    },

    exportData: function () {
      return Game.save.exportJSON(this.data);
    }
  };

  Game.state = state;
})(window.Game = window.Game || {});
