/* 养成核心：定位、战斗数值、战力、升级/升星/技能/星器 */
(function (Game) {
  'use strict';

  var CONFIG = Game.CONFIG;
  var G = CONFIG.gameplay;

  function ensureRecord(cardId) {
    var data = Game.state.data;
    if (!data.cards[cardId]) {
      if ((data.collection[cardId] || 0) <= 0) return null;
      data.cards[cardId] = { level: 1, exp: 0, star: 0, shards: 0, skill: 1, artifact: null };
    }
    return data.cards[cardId];
  }

  function recordOf(cardId) {
    if (!Game.state.data) return null;
    return Game.state.data.cards[cardId] || null;
  }

  function maxLevel(star) {
    return G.baseLevelCap + G.levelCapPerStar * (star || 0);
  }

  function levelCost(level) {
    return Math.round(G.levelCostFactor * Math.pow(level, 1.5));
  }

  function starShardCost(star) {
    return G.starShardCost[star] || 0;
  }

  function skillEssenceCost(targetLevel) {
    return G.skillEssenceBase * targetLevel;
  }

  function roleOf(card) {
    return Game.resolveRole(card);
  }

  /* 八维 → 基础战斗数值（未计星级、等级、星器） */
  function baseStats(card) {
    var s = card.stats;
    var role = Game.ROLES[roleOf(card)];
    var hp = (400 + 5 * (0.45 * s.phy + 0.35 * s.wil + 0.20 * s.hrt)) * role.hp;
    var atk = (30 + 0.40 * s.wis + 0.40 * s.crf + 0.20 * s.cou) * role.atk;
    var def = (20 + 0.30 * s.wil + 0.30 * s.phy) * role.def;
    var spd = (50 + 0.14 * s.cou + 0.14 * s.lck + 0.07 * s.phy) * role.spd;
    var crit = 3 + 0.05 * s.lck + 0.05 * s.cou + role.crit;
    var dodge = Math.min(30, 0.05 * s.lck);
    return {
      hp: hp, atk: atk, def: def, spd: spd, crit: crit, dodge: dodge,
      role: role.key
    };
  }

  var ARTIFACT_STAT = {
    atkPct: 'atkPct', hpPct: 'hpPct', defPct: 'defPct', crit: 'crit', dodge: 'dodge',
    spd: 'spd', rageGainPct: 'rageGainPct', dmgDealtPct: 'dmgDealtPct',
    healRecvPct: 'healRecvPct', skillPct: 'skillPct', dmgTakenPct: 'dmgTakenPct',
    critDmgPct: 'critDmgPct'
  };

  function emptyBonuses() {
    return {
      atkPct: 0, hpPct: 0, defPct: 0, crit: 0, dodge: 0, spd: 0, spdPct: 0,
      rageGainPct: 0, dmgDealtPct: 0, healRecvPct: 0, skillPct: 0,
      dmgTakenPct: 0, critDmgPct: 0
    };
  }

  function artifactBonuses(cardId) {
    var bonuses = emptyBonuses();
    var rec = recordOf(cardId);
    if (!rec || !rec.artifact) return bonuses;
    var owned = Game.state.data.artifacts[rec.artifact];
    if (!owned) return bonuses;
    var item = Game.getArtifact(rec.artifact);
    if (!item) return bonuses;
    var key = ARTIFACT_STAT[item.stat];
    if (!key) return bonuses;
    bonuses[key] += Game.artifactValue(item, owned.tier || 1);
    return bonuses;
  }

  /* 完整战斗数值：含星级、等级、星器 */
  function unitStats(cardId) {
    var card = Game.getCard(cardId);
    if (!card) return null;
    var rec = recordOf(cardId);
    var star = rec ? rec.star || 0 : 0;
    var level = rec ? rec.level || 1 : 1;
    var base = baseStats(card);
    var bonus = artifactBonuses(cardId);

    var starBonus = G.starBonus[card.rarity] || 0.03;
    var starMul = 1 + starBonus * star;
    var levelMul = 1 + 0.008 * (level - 1);

    var hp = base.hp * starMul * levelMul * (1 + bonus.hpPct);
    var atk = base.atk * starMul * levelMul * (1 + bonus.atkPct);
    var def = base.def * starMul * levelMul * (1 + bonus.defPct);
    var spd = base.spd * (1 + 0.01 * star) * (1 + (bonus.spdPct || 0)) + (bonus.spd || 0);
    var crit = base.crit + bonus.crit;
    var dodge = Math.min(30, base.dodge + bonus.dodge);

    var critDmg = (base.role === 'assault' ? G.damage.assaultCritDmg : G.damage.baseCritDmg)
      + bonus.critDmgPct;

    var stats = {
      card: card,
      cardId: cardId,
      role: base.role,
      cls: Game.classOf(card).key,
      level: level,
      star: star,
      skill: rec ? rec.skill || 1 : 1,
      hp: Math.round(hp),
      atk: Math.round(atk),
      def: Math.round(def),
      spd: Math.round(spd * 10) / 10,
      crit: Math.round(crit * 10) / 10,
      dodge: Math.round(dodge * 10) / 10,
      critDmg: critDmg,
      bonuses: bonus,
      record: rec
    };
    stats.power = power(stats);
    return stats;
  }

  function power(stats) {
    return Math.round(
      0.10 * stats.hp +
      4 * stats.atk +
      3 * stats.def +
      2 * stats.spd +
      6 * stats.crit
    );
  }

  function skillPower(cardId) {
    var rec = recordOf(cardId);
    var level = rec ? rec.skill || 1 : 1;
    var bonus = artifactBonuses(cardId);
    return (1 + 0.15 * (level - 1)) * (1 + bonus.skillPct);
  }

  /* ============ 养成操作 ============ */

  function levelUp(cardId, times) {
    var rec = ensureRecord(cardId);
    if (!rec) return { ok: false, error: '尚未拥有该角色' };
    var cap = maxLevel(rec.star);
    var want = times === Infinity ? cap : Math.max(1, times || 1);
    var gained = 0;
    var spent = 0;
    var currency = Game.state.data.currency;

    while (gained < want && rec.level < cap) {
      var cost = levelCost(rec.level);
      if (currency.xp < cost) break;
      currency.xp -= cost;
      spent += cost;
      rec.level += 1;
      gained += 1;
    }

    if (!gained) {
      return {
        ok: false,
        error: rec.level >= cap ? '已达到当前星级等级上限' : '星火不足'
      };
    }

    Game.state.commit();
    return { ok: true, levels: gained, cost: spent, level: rec.level, cap: cap };
  }

  function starUp(cardId) {
    var rec = ensureRecord(cardId);
    if (!rec) return { ok: false, error: '尚未拥有该角色' };
    if (rec.star >= G.maxStar) return { ok: false, error: '已达最高星级' };

    var need = starShardCost(rec.star);
    var useShards = Math.min(rec.shards, need);
    var needEssence = need - useShards;
    var currency = Game.state.data.currency;
    if (currency.essence < needEssence) {
      return { ok: false, error: '碎片与星髓不足（还需 ' + needEssence + ' 星髓）' };
    }

    rec.shards -= useShards;
    currency.essence -= needEssence;
    rec.star += 1;
    var newCap = maxLevel(rec.star);
    if (rec.level > newCap) rec.level = newCap;

    Game.state.commit();
    return { ok: true, star: rec.star, essence: needEssence, shards: useShards };
  }

  function skillUp(cardId) {
    var rec = ensureRecord(cardId);
    if (!rec) return { ok: false, error: '尚未拥有该角色' };
    if (rec.skill >= G.skillMax) return { ok: false, error: '技能已满级' };

    var target = rec.skill + 1;
    var reqLevel = G.skillLevelReq * target;
    if (rec.level < reqLevel) {
      return { ok: false, error: '角色等级需达到 ' + reqLevel + ' 级' };
    }
    var cost = skillEssenceCost(target);
    if (Game.state.data.currency.essence < cost) {
      return { ok: false, error: '星髓不足，需要 ' + cost + ' 星髓' };
    }

    Game.state.data.currency.essence -= cost;
    rec.skill = target;
    Game.state.commit();
    return { ok: true, skill: target, cost: cost };
  }

  function equipArtifact(cardId, artifactId) {
    var rec = ensureRecord(cardId);
    if (!rec) return { ok: false, error: '尚未拥有该角色' };
    if (!artifactId) {
      rec.artifact = null;
      Game.state.commit();
      return { ok: true, artifact: null };
    }
    if (!Game.state.data.artifacts[artifactId]) {
      return { ok: false, error: '尚未获得该星器' };
    }
    rec.artifact = artifactId;
    Game.state.commit();
    return { ok: true, artifact: artifactId };
  }

  function levelCapOf(cardId) {
    var rec = recordOf(cardId);
    return maxLevel(rec ? rec.star : 0);
  }

  Game.growth = {
    recordOf: recordOf,
    maxLevel: maxLevel,
    levelCost: levelCost,
    starShardCost: starShardCost,
    skillEssenceCost: skillEssenceCost,
    roleOf: roleOf,
    baseStats: baseStats,
    unitStats: unitStats,
    power: power,
    skillPower: skillPower,
    artifactBonuses: artifactBonuses,
    levelUp: levelUp,
    starUp: starUp,
    skillUp: skillUp,
    equipArtifact: equipArtifact,
    levelCapOf: levelCapOf
  };
})(window.Game = window.Game || {});
