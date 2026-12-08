/* 闯关核心：队伍、敌人换算、奖励、章节宝箱、无尽回廊、成就 */
(function (Game) {
  'use strict';

  var CONFIG = Game.CONFIG;
  var G = CONFIG.gameplay;
  var checking = false;

  function data() {
    return Game.state.data;
  }

  function progress(stageId) {
    var p = data().quest.progress[stageId];
    return p || { stars: 0, clears: 0 };
  }

  function isUnlocked(stageId) {
    var stage = Game.getStage(stageId);
    if (!stage) return false;
    if (stage.chapter === 1 && stage.index === 1) return true;
    if (stage.index > 1) {
      return progress(stage.chapter + '-' + (stage.index - 1)).stars > 0;
    }
    return progress((stage.chapter - 1) + '-6').stars > 0;
  }

  function clearedCount() {
    var n = 0;
    Game.STAGES.forEach(function (stage) {
      if (progress(stage.id).stars > 0) n += 1;
    });
    return n;
  }

  function totalStars() {
    var n = 0;
    Game.STAGES.forEach(function (stage) {
      n += progress(stage.id).stars || 0;
    });
    return n;
  }

  function chapterStars(chapterKey) {
    var n = 0;
    Game.chapterStages(chapterKey).forEach(function (stage) {
      n += progress(stage.id).stars || 0;
    });
    return n;
  }

  /* ============ 队伍 ============ */

  function teamCards() {
    if (!data()) return [];
    return (data().team || []).map(function (id) {
      return id ? Game.getCard(id) : null;
    }).filter(function (card) {
      return !!card && (data().collection[card.id] || 0) > 0;
    });
  }

  function setTeam(ids) {
    var seen = {};
    var list = [];
    (ids || []).forEach(function (id) {
      if (!id || seen[id] || list.length >= 3) return;
      if (!Game.getCard(id) || (data().collection[id] || 0) <= 0) return;
      seen[id] = true;
      list.push(id);
    });
    while (list.length < 3) list.push(null);
    data().team = list;
    Game.state.commit();
    return data().team;
  }

  function teamPower() {
    var total = 0;
    teamCards().forEach(function (card) {
      var stats = Game.growth.unitStats(card.id);
      if (stats) total += stats.power;
    });
    return total;
  }

  function teamAuras() {
    return Game.synergyAuras(teamCards());
  }

  function allySpecs() {
    return teamCards().map(function (card) {
      var stats = Game.growth.unitStats(card.id);
      var rec = Game.growth.recordOf(card.id);
      return {
        cardId: card.id,
        name: card.name,
        cls: stats.cls,
        stats: stats,
        skillLevel: rec ? rec.skill || 1 : 1
      };
    });
  }

  /* ============ 敌人数值 ============ */

  function enemyBase(enemy) {
    var s = Game.ENEMY_TEMPLATES[enemy.role];
    var role = Game.ROLES[enemy.role];
    var hp = (400 + 5 * (0.45 * s.phy + 0.35 * s.wil + 0.20 * s.hrt)) * role.hp;
    var atk = (30 + 0.40 * s.wis + 0.40 * s.crf + 0.20 * s.cou) * role.atk;
    var def = (20 + 0.30 * s.wil + 0.30 * s.phy) * role.def;
    var spd = (50 + 0.14 * s.cou + 0.14 * s.lck + 0.07 * s.phy) * role.spd;
    var crit = 3 + 0.05 * s.lck + 0.05 * s.cou + role.crit;
    var dodge = Math.min(30, 0.05 * s.lck);
    return {
      hp: hp, atk: atk, def: def, spd: spd, crit: crit, dodge: dodge,
      role: enemy.role, cls: enemy.cls
    };
  }

  function scaledEnemy(enemyId, targetPower) {
    var enemy = Game.getEnemy(enemyId);
    if (!enemy) return null;
    var base = enemyBase(enemy);
    var bp = Game.growth.power(base);
    var scale = targetPower / bp;
    var spdScale = Math.min(1.25, Math.pow(scale, 0.12));
    var stats = {
      hp: Math.round(base.hp * scale),
      atk: Math.round(base.atk * scale),
      def: Math.round(base.def * scale),
      spd: Math.round(base.spd * spdScale * 10) / 10,
      crit: Math.round(base.crit * 10) / 10,
      dodge: Math.round(base.dodge * 10) / 10,
      critDmg: G.damage.baseCritDmg,
      role: enemy.role,
      cls: enemy.cls,
      bonuses: {}
    };
    return {
      enemyId: enemy.id,
      name: enemy.name,
      cls: enemy.cls,
      isBoss: !!enemy.boss,
      stats: stats,
      skillLevel: 1
    };
  }

  function stageEnemies(stage) {
    var total = stage.recPower * (G.quest && G.quest.enemyPowerFactor ? G.quest.enemyPowerFactor : 0.92);
    var list = [];
    stage.enemies.forEach(function (ref) {
      var spec = scaledEnemy(ref.id, total * ref.share);
      if (spec) list.push(spec);
    });
    return list;
  }

  function stageBattle(stage) {
    var allies = allySpecs();
    return {
      title: stage.name,
      chapter: stage.chapter,
      stageId: stage.id,
      allies: allies,
      enemies: stageEnemies(stage),
      auras: teamAuras()
    };
  }

  var ENDLESS_POOL = {
    sun: 'ember-fox', moon: 'shadow-wolf', star: 'star-fish', wind: 'wind-falcon',
    sea: 'tide-jelly', thunder: 'arc-spider', forest: 'spore-fungus'
  };

  function endlessPower(floor) {
    return Math.round(G.endless.basePower * Math.pow(G.endless.growth, floor - 1));
  }

  function endlessEnemies(floor) {
    var total = endlessPower(floor);
    var shares = [0.4, 0.3, 0.3];
    var list = [];
    for (var k = 0; k < 3; k++) {
      var cls = Game.CLASS_ORDER[(floor - 1 + k) % Game.CLASS_ORDER.length];
      var spec = scaledEnemy(ENDLESS_POOL[cls], total * shares[k]);
      if (spec) list.push(spec);
    }
    return list;
  }

  function endlessBattle(floor) {
    return {
      title: '无尽回廊 · 第 ' + floor + ' 层',
      chapter: 0,
      endlessFloor: floor,
      allies: allySpecs(),
      enemies: endlessEnemies(floor),
      auras: teamAuras()
    };
  }

  /* ============ 奖励 ============ */

  function repeatXp(chapter, index) {
    return 300 + 100 * (chapter - 1) + 40 * (index - 1);
  }

  function grantArtifact(minTier) {
    var pool = Game.ARTIFACTS;
    var item = pool[Math.floor(Math.random() * pool.length)];
    var owned = data().artifacts[item.id];
    var tier = Math.max(1, Math.min(3, minTier || 1));
    if (!owned) {
      data().artifacts[item.id] = { tier: tier, dup: 0 };
      return { id: item.id, name: item.name, tier: tier, isNew: true };
    }
    if (owned.tier < 3) {
      owned.dup = (owned.dup || 0) + 1;
      if (owned.dup >= 3) {
        owned.tier += 1;
        owned.dup = 0;
      }
    }
    return { id: item.id, name: item.name, tier: owned.tier, isNew: false };
  }

  function rollArtifactDrop(stage) {
    if (stage.type !== 'elite' && stage.type !== 'boss') return null;
    var rewards = G.rewards;
    var pity = data().quest.pity;
    if (stage.type === 'elite') {
      pity.elite += 1;
      if (Math.random() < rewards.eliteArtifactChance || pity.elite >= rewards.eliteArtifactPity) {
        pity.elite = 0;
        return grantArtifact(1);
      }
      return null;
    }
    pity.boss += 1;
    if (Math.random() < rewards.bossArtifactChance || pity.boss >= rewards.bossArtifactPity) {
      pity.boss = 0;
      var tier = Math.random() < rewards.bossTier2Chance ? 2 : 1;
      return grantArtifact(tier);
    }
    return null;
  }

  function addRewards(rewards) {
    Game.state.addCurrency({
      gems: rewards.gems || 0,
      tickets: rewards.tickets || 0,
      xp: rewards.xp || 0,
      essence: rewards.essence || 0
    });
  }

  function settleVictory(stage, stars) {
    var p = data().quest.progress[stage.id];
    var first = !p || !p.clears;
    if (!p) {
      p = { stars: 0, clears: 0 };
      data().quest.progress[stage.id] = p;
    }
    var rewards = { xp: 0, essence: 0, gems: 0, tickets: 0, artifacts: [], first: first };

    if (first) {
      rewards.xp = repeatXp(stage.chapter, stage.index) * G.rewards.firstXpFactor;
      rewards.essence = 2 + (stage.type === 'elite' ? 1 : 0);
      rewards.gems = 100 + 40 * stage.chapter + 20 * stage.index;
      if (stage.type === 'boss') rewards.tickets = 1;
    } else {
      rewards.xp = repeatXp(stage.chapter, stage.index);
      var drop = rollArtifactDrop(stage);
      if (drop) rewards.artifacts.push(drop);
    }

    p.clears += 1;
    p.stars = Math.max(p.stars || 0, stars || 1);
    addRewards(rewards);
    Game.state.commit();
    return rewards;
  }

  function sweep(stage) {
    var p = data().quest.progress[stage.id];
    if (!p || !p.clears) return { ok: false, error: '通关后才能扫荡' };
    var rewards = { xp: repeatXp(stage.chapter, stage.index), essence: 0, gems: 0, tickets: 0, artifacts: [] };
    var drop = rollArtifactDrop(stage);
    if (drop) rewards.artifacts.push(drop);
    addRewards(rewards);
    Game.state.commit();
    return { ok: true, rewards: rewards };
  }

  /* ============ 章节宝箱 ============ */

  function chestStatus(chapterKey) {
    var stars = chapterStars(chapterKey);
    var claimed = data().quest.chests[chapterKey] || [];
    return G.rewards.chestStars.map(function (threshold, i) {
      return {
        index: i,
        threshold: threshold,
        essence: G.rewards.chestEssence[i],
        gems: 200 * chapterKey,
        claimed: claimed.indexOf(i) >= 0,
        canClaim: stars >= threshold && claimed.indexOf(i) < 0
      };
    });
  }

  function claimChest(chapterKey, index) {
    var list = chestStatus(chapterKey);
    var chest = list[index];
    if (!chest || chest.claimed) return { ok: false, error: '该宝箱已领取' };
    if (!chest.canClaim) return { ok: false, error: '星数不足，无法领取' };
    var claimed = data().quest.chests[chapterKey] || [];
    claimed.push(index);
    data().quest.chests[chapterKey] = claimed;
    Game.state.addCurrency({ essence: chest.essence, gems: chest.gems });
    Game.state.commit();
    return { ok: true, chest: chest };
  }

  /* ============ 无尽回廊 ============ */

  function endlessBest() {
    return data().endless.best || 0;
  }

  function endlessNext() {
    return endlessBest() + 1;
  }

  function settleEndless(floor) {
    var rewards = { essence: 0, artifacts: [], first: false };
    if (floor <= endlessBest()) return rewards;
    rewards.first = true;
    rewards.essence = 1 + (floor % 5 === 0 ? 5 : 0);
    data().endless.best = floor;
    if (floor % G.endless.artifactEvery === 0) {
      var roll = Math.random();
      var tier = roll < 0.7 ? 1 : roll < 0.95 ? 2 : 3;
      rewards.artifacts.push(grantArtifact(tier));
    }
    Game.state.addCurrency({ essence: rewards.essence });
    Game.state.commit();
    return rewards;
  }

  /* ============ 成就 ============ */

  function checkAchievements() {
    if (checking || !data()) return [];
    checking = true;
    var unlocked = [];
    Game.ACHIEVEMENTS.forEach(function (item) {
      if (data().achievements[item.id]) return;
      var ok = false;
      try {
        ok = item.check(data());
      } catch (e) {
        ok = false;
      }
      if (!ok) return;
      data().achievements[item.id] = Date.now();
      Game.state.addCurrency(item.reward || {});
      unlocked.push(item);
      if (Game.ui && Game.ui.toast) {
        Game.ui.toast('成就达成：' + item.name);
      }
    });
    checking = false;
    return unlocked;
  }

  function isChecking() {
    return checking;
  }

  function achievementList() {
    return Game.ACHIEVEMENTS.map(function (item) {
      return {
        id: item.id,
        name: item.name,
        desc: item.desc,
        reward: item.reward,
        done: !!data().achievements[item.id]
      };
    });
  }

  /* ============ 其他 ============ */

  function nextStage(stage) {
    if (!stage) return null;
    if (stage.index < 6) return Game.getStage(stage.chapter + '-' + (stage.index + 1));
    if (stage.chapter < Game.CHAPTERS.length) return Game.getStage((stage.chapter + 1) + '-1');
    return null;
  }

  function rewardPreview(stage) {
    var p = progress(stage.id);
    if (!p.clears) {
      return {
        xp: repeatXp(stage.chapter, stage.index) * G.rewards.firstXpFactor,
        essence: 2 + (stage.type === 'elite' ? 1 : 0),
        gems: 100 + 40 * stage.chapter + 20 * stage.index,
        tickets: stage.type === 'boss' ? 1 : 0,
        first: true
      };
    }
    return {
      xp: repeatXp(stage.chapter, stage.index),
      essence: 0,
      gems: 0,
      tickets: 0,
      first: false
    };
  }

  function relationSummary(enemyList) {
    var allies = teamCards();
    var counter = 0;
    var countered = 0;
    allies.forEach(function (card) {
      var cls = Game.classOf(card).key;
      enemyList.forEach(function (enemy) {
        var rel = Game.classRelation(cls, enemy.cls);
        if (rel === 1) counter += 1;
        if (rel === -1) countered += 1;
      });
    });
    return { counter: counter, countered: countered };
  }

  Game.quest = {
    progress: progress,
    isUnlocked: isUnlocked,
    clearedCount: clearedCount,
    totalStars: totalStars,
    chapterStars: chapterStars,
    teamCards: teamCards,
    setTeam: setTeam,
    teamPower: teamPower,
    teamAuras: teamAuras,
    allySpecs: allySpecs,
    stageEnemies: stageEnemies,
    stageBattle: stageBattle,
    endlessPower: endlessPower,
    endlessEnemies: endlessEnemies,
    endlessBattle: endlessBattle,
    endlessBest: endlessBest,
    endlessNext: endlessNext,
    settleEndless: settleEndless,
    settleVictory: settleVictory,
    sweep: sweep,
    chestStatus: chestStatus,
    claimChest: claimChest,
    checkAchievements: checkAchievements,
    isChecking: isChecking,
    achievementList: achievementList,
    nextStage: nextStage,
    rewardPreview: rewardPreview,
    relationSummary: relationSummary,
    grantArtifact: grantArtifact
  };
})(window.Game = window.Game || {});
