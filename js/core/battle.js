/* 战斗引擎：行动条 + 怒气 + 手动技能，纯逻辑，可在 Node 中复现 */
(function (Game) {
  'use strict';

  var CONFIG = Game.CONFIG;
  var G = CONFIG.gameplay;

  function makeRng(seed) {
    var s = (seed || 1) >>> 0;
    if (!s) s = 1;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function cloneStats(stats) {
    var out = {};
    for (var key in stats) {
      if (!Object.prototype.hasOwnProperty.call(stats, key)) continue;
      out[key] = stats[key];
    }
    out.bonuses = {};
    var b = stats.bonuses || {};
    for (var bk in b) {
      if (Object.prototype.hasOwnProperty.call(b, bk)) out.bonuses[bk] = b[bk];
    }
    return out;
  }

  function applyAura(stats, aura) {
    var a = aura || {};
    var out = cloneStats(stats);
    if (a.hpPct) out.hp = Math.round(out.hp * (1 + a.hpPct));
    if (a.atkPct) out.atk = Math.round(out.atk * (1 + a.atkPct));
    if (a.spdPct) out.spd = Math.round(out.spd * (1 + a.spdPct) * 10) / 10;
    if (a.crit) out.crit = Math.round((out.crit + a.crit) * 10) / 10;
    if (a.rageGainPct) out.bonuses.rageGainPct += a.rageGainPct;
    out.skillAura = a.skillCls && a.skillCls === stats.cls ? (a.skillPct || 0) : 0;
    return out;
  }

  function makeUnit(side, index, spec, isBoss) {
    var st = spec.stats;
    var role = st.role;
    var bonus = st.bonuses || {};
    return {
      id: (side === 'ally' ? 'a' : 'e') + index,
      side: side,
      name: spec.name || '',
      cls: st.cls || spec.cls,
      role: role,
      cardId: spec.cardId || null,
      enemyId: spec.enemyId || null,
      isBoss: !!isBoss,
      maxHp: st.hp,
      hp: st.hp,
      atk: st.atk,
      def: st.def,
      spd: st.spd,
      crit: st.crit,
      dodge: st.dodge,
      critDmg: st.critDmg || G.damage.baseCritDmg,
      rageGain: 1 + (bonus.rageGainPct || 0) + (role === 'sage' ? 0.25 : role === 'support' ? 0.1 : 0),
      dmgDealt: bonus.dmgDealtPct || 0,
      dmgTaken: bonus.dmgTakenPct || 0,
      healRecv: bonus.healRecvPct || 0,
      skillBonus: bonus.skillPct || 0,
      skillAura: st.skillAura || 0,
      skillLevel: spec.skillLevel || 1,
      rage: isBoss ? G.rage.bossStart : G.rage.start,
      atb: 0,
      shield: 0,
      alive: true,
      stun: false,
      vuln: 0,
      spdStacks: 0
    };
  }

  function create(opts) {
    var options = opts || {};
    var allies = [];
    var enemies = [];
    var aura = options.auras || {};

    (options.allies || []).forEach(function (spec, i) {
      var stats = applyAura(spec.stats, aura);
      allies.push(makeUnit('ally', i, {
        name: spec.name,
        cls: spec.cls,
        cardId: spec.cardId,
        stats: stats,
        skillLevel: spec.skillLevel
      }, false));
    });

    (options.enemies || []).forEach(function (spec, i) {
      var stats = cloneStats(spec.stats);
      stats.cls = spec.cls;
      enemies.push(makeUnit('enemy', i, {
        name: spec.name,
        cls: spec.cls,
        enemyId: spec.enemyId,
        stats: stats,
        skillLevel: spec.skillLevel || 1
      }, !!spec.isBoss));
    });

    var rng = makeRng(options.seed || Date.now());
    var ended = false;
    var result = null;
    var turns = 0;
    var pending = null;
    var auto = options.auto !== false;

    function findUnit(id) {
      for (var i = 0; i < allies.length; i++) {
        if (allies[i].id === id) return allies[i];
      }
      for (var j = 0; j < enemies.length; j++) {
        if (enemies[j].id === id) return enemies[j];
      }
      return null;
    }

    function sideUnits(side, aliveOnly) {
      var source = side === 'ally' ? allies : enemies;
      return source.filter(function (u) {
        return aliveOnly ? u.alive : true;
      });
    }

    function aliveEnemiesOf(unit) {
      return sideUnits(unit.side === 'ally' ? 'enemy' : 'ally', true);
    }

    function aliveAlliesOf(unit) {
      return sideUnits(unit.side === 'ally' ? 'ally' : 'enemy', true);
    }

    function pickWeighted(list) {
      if (!list.length) return null;
      var total = 0;
      list.forEach(function (u) {
        total += u.role === 'guard' ? 2 : 1;
      });
      var roll = rng() * total;
      for (var i = 0; i < list.length; i++) {
        var w = list[i].role === 'guard' ? 2 : 1;
        if (roll < w) return list[i];
        roll -= w;
      }
      return list[list.length - 1];
    }

    function pickHighestAtk(list) {
      var best = null;
      list.forEach(function (u) {
        if (!best || u.atk > best.atk) best = u;
      });
      return best;
    }

    function healUnit(source, target, amount, events) {
      if (!target || !target.alive) return;
      var final = Math.round(amount * (1 + target.healRecv));
      var before = target.hp;
      target.hp = Math.min(target.maxHp, target.hp + final);
      target.rage = Math.min(G.rage.max, target.rage + G.rage.healGain * target.rageGain);
      events.push({
        type: 'heal', sourceId: source ? source.id : null, targetId: target.id,
        amount: target.hp - before, hp: target.hp
      });
    }

    function addShield(source, target, amount, events) {
      if (!target || !target.alive) return;
      target.shield += Math.round(amount);
      events.push({
        type: 'shield', sourceId: source ? source.id : null, targetId: target.id,
        amount: Math.round(amount), shield: target.shield
      });
    }

    function dealDamage(source, target, mult, events) {
      if (!target || !target.alive) return false;
      if (rng() * 100 < target.dodge) {
        events.push({
          type: 'damage', sourceId: source.id, targetId: target.id, dodged: true,
          amount: 0, hp: target.hp, crit: false, relation: 0
        });
        return false;
      }

      var relation = Game.classRelation(source.cls, target.cls);
      var ratio = relation === 1 ? CONFIG.gameplay.damage.counterBonus
        : relation === -1 ? CONFIG.gameplay.damage.counterPenalty : 1;
      var crit = rng() * 100 < source.crit;

      var raw = source.atk * mult * (G.damage.defConst / (G.damage.defConst + target.def));
      raw *= ratio;
      if (target.vuln > 0) raw *= 1.2;
      if (crit) raw *= source.critDmg;
      raw *= G.damage.floatMin + rng() * (G.damage.floatMax - G.damage.floatMin);
      raw *= 1 + source.dmgDealt;
      raw *= 1 - target.dmgTaken;
      if (target.role === 'guard') raw *= 0.9;

      var dmg = Math.max(1, Math.round(raw));
      var absorbed = Math.min(target.shield, dmg);
      target.shield -= absorbed;
      dmg -= absorbed;
      target.hp = Math.max(0, target.hp - dmg);
      target.rage = Math.min(G.rage.max, target.rage + G.rage.hitGain * target.rageGain);

      events.push({
        type: 'damage', sourceId: source.id, targetId: target.id,
        amount: dmg, absorbed: Math.round(absorbed), crit: crit,
        relation: relation, dodged: false, hp: target.hp, maxHp: target.maxHp,
        shield: target.shield
      });

      if (target.hp <= 0) {
        target.alive = false;
        events.push({ type: 'death', unitId: target.id, side: target.side, name: target.name });
      }
      return true;
    }

    function basicAttack(actor, events) {
      var target = pickWeighted(aliveEnemiesOf(actor));
      events.push({ type: 'action', unitId: actor.id, kind: 'attack', name: actor.name });
      if (!target) return;
      dealDamage(actor, target, 1, events);
      actor.rage = Math.min(G.rage.max, actor.rage + G.rage.attackGain * actor.rageGain);
    }

    function castSkill(actor, targetId, events) {
      var cls = Game.CLASS_BY_KEY[actor.cls] || Game.CLASS_BY_KEY.forest;
      var until = aliveEnemiesOf(actor);
      var mates = aliveAlliesOf(actor);
      var levelMul = 1 + 0.15 * (actor.skillLevel - 1);
      var effectMul = levelMul * (1 + actor.skillBonus) * (1 + actor.skillAura) *
        (actor.isBoss ? 1.2 : 1);
      var mult = cls.skillMult * effectMul;
      var supportMul = actor.role === 'support' ? 1.3 : 1;
      var i;

      actor.rage = 0;
      events.push({
        type: 'action', unitId: actor.id, kind: 'skill', name: actor.name,
        skillName: cls.skill, cls: actor.cls
      });

      if (actor.cls === 'sun') {
        var target = targetId ? findUnit(targetId) : pickHighestAtk(until);
        if (!target || !target.alive || target.side === actor.side) target = pickHighestAtk(until);
        if (!target) return;
        dealDamage(actor, target, mult, events);
        if (target.alive) {
          target.vuln = 2;
          events.push({ type: 'status', targetId: target.id, status: 'vuln', text: '易伤' });
        }
        return;
      }

      if (actor.cls === 'moon') {
        until.forEach(function (t) {
          dealDamage(actor, t, mult, events);
          t.rage = Math.max(0, t.rage - 25);
        });
        return;
      }

      if (actor.cls === 'star') {
        var starTarget = targetId ? findUnit(targetId) : pickHighestAtk(until);
        if (!starTarget || !starTarget.alive || starTarget.side === actor.side) {
          starTarget = pickHighestAtk(until);
        }
        if (starTarget) dealDamage(actor, starTarget, mult, events);
        actor.rage = Math.min(G.rage.max, actor.rage + 40 * actor.rageGain);
        events.push({ type: 'rage', unitId: actor.id, rage: actor.rage });
        return;
      }

      if (actor.cls === 'wind') {
        for (i = 0; i < 3; i++) {
          var pool = aliveEnemiesOf(actor);
          if (!pool.length) break;
          var pick = pool[Math.floor(rng() * pool.length)];
          var hit = dealDamage(actor, pick, mult, events);
          if (hit && actor.spdStacks < 5) {
            actor.spdStacks += 1;
            actor.spd = Math.round(actor.spd * 1.08 * 10) / 10;
            events.push({
              type: 'status', targetId: actor.id, status: 'spd',
              text: '速度 +8%', stacks: actor.spdStacks
            });
          }
        }
        return;
      }

      if (actor.cls === 'sea') {
        var healAmount = actor.atk * cls.skillMult * effectMul * supportMul;
        mates.forEach(function (t) {
          healUnit(actor, t, healAmount, events);
          t.rage = Math.min(G.rage.max, t.rage + 15 * t.rageGain);
        });
        return;
      }

      if (actor.cls === 'thunder') {
        var thunderTarget = targetId ? findUnit(targetId) : pickHighestAtk(until);
        if (!thunderTarget || !thunderTarget.alive || thunderTarget.side === actor.side) {
          thunderTarget = pickHighestAtk(until);
        }
        if (!thunderTarget) return;
        dealDamage(actor, thunderTarget, mult, events);
        if (thunderTarget.alive && rng() < 0.35) {
          thunderTarget.stun = true;
          events.push({ type: 'status', targetId: thunderTarget.id, status: 'stun', text: '眩晕' });
        }
        return;
      }

      /* 森 */
      mates.forEach(function (t) {
        addShield(actor, t, t.maxHp * 0.16 * effectMul * supportMul, events);
        healUnit(actor, t, t.maxHp * 0.10 * effectMul * supportMul, events);
      });
    }

    function advanceAtb() {
      var guard = 0;
      while (guard < 20000) {
        guard += 1;
        var ready = [];
        allies.concat(enemies).forEach(function (u) {
          if (u.alive && u.atb >= G.battle.atbMax) ready.push(u);
        });
        if (ready.length) {
          var actor = ready[0];
          ready.forEach(function (u) {
            if (u.spd > actor.spd) actor = u;
          });
          actor.atb -= G.battle.atbMax;
          if (actor.atb < 0) actor.atb = 0;
          return actor;
        }

        var minT = Infinity;
        allies.concat(enemies).forEach(function (u) {
          if (!u.alive) return;
          var t = (G.battle.atbMax - u.atb) / u.spd;
          if (t < minT) minT = t;
        });
        if (!isFinite(minT)) return null;
        if (minT <= 0) minT = 0.01;

        allies.concat(enemies).forEach(function (u) {
          if (!u.alive) return;
          u.atb = Math.min(G.battle.atbMax, u.atb + u.spd * minT);
        });
      }
      return null;
    }

    function aliveCount(list) {
      var n = 0;
      list.forEach(function (u) {
        if (u.alive) n += 1;
      });
      return n;
    }

    function hpRatio(list) {
      var sum = 0;
      list.forEach(function (u) {
        if (u.alive) sum += u.hp / u.maxHp;
      });
      return list.length ? sum / list.length : 0;
    }

    function finish(resultName, events) {
      ended = true;
      var stars = 0;
      if (resultName === 'win') {
        var alive = aliveCount(allies);
        stars = alive >= 3 ? 3 : alive === 2 ? 2 : 1;
      }
      result = { result: resultName, stars: stars, turns: turns };
      events.push({ type: 'end', result: resultName, stars: stars, turns: turns });
    }

    function checkEnd(events) {
      if (ended) return;
      if (aliveCount(enemies) === 0) {
        finish('win', events);
        return;
      }
      if (aliveCount(allies) === 0) {
        finish('lose', events);
        return;
      }
      if (turns >= G.battle.turnLimit) {
        var allyRatio = hpRatio(allies);
        var enemyRatio = hpRatio(enemies);
        finish(allyRatio > enemyRatio ? 'win' : 'lose', events);
      }
    }

    function snapshot() {
      function pack(u) {
        return {
          id: u.id, side: u.side, name: u.name, cls: u.cls, role: u.role,
          hp: Math.round(u.hp), maxHp: u.maxHp, shield: Math.round(u.shield),
          rage: Math.round(u.rage), atb: Math.round(u.atb / G.battle.atbMax * 1000) / 10,
          alive: u.alive, stun: u.stun, vuln: u.vuln, spdStacks: u.spdStacks,
          isBoss: u.isBoss, cardId: u.cardId, enemyId: u.enemyId,
          canCast: u.alive && u.side === 'ally' && u.rage >= G.rage.max && !ended,
          charging: u.isBoss && u.alive && u.rage >= G.rage.max
        };
      }
      return {
        ended: ended,
        result: result,
        turns: turns,
        auto: auto,
        units: allies.map(pack).concat(enemies.map(pack))
      };
    }

    function step() {
      var events = [];

      if (ended) {
        return { events: events, snapshot: snapshot(), ended: true, result: result };
      }

      /* 先处理玩家排队的手动技能 */
      if (pending) {
        var cmd = pending;
        pending = null;
        var manualUnit = findUnit(cmd.unitId);
        if (manualUnit && manualUnit.alive && manualUnit.side === 'ally' &&
            manualUnit.rage >= G.rage.max) {
          castSkill(manualUnit, cmd.targetId, events);
          manualUnit.atb = 0;
          turns += 1;
          checkEnd(events);
          return { events: events, snapshot: snapshot(), ended: ended, result: result };
        }
      }

      var actor = advanceAtb();
      if (!actor) {
        finish('lose', events);
        return { events: events, snapshot: snapshot(), ended: true, result: result };
      }

      if (actor.vuln > 0) actor.vuln -= 1;

      if (actor.stun) {
        actor.stun = false;
        events.push({ type: 'action', unitId: actor.id, kind: 'skip', name: actor.name });
        events.push({ type: 'status', targetId: actor.id, status: 'stun-end', text: '眩晕解除' });
      } else {
        var useSkill = actor.rage >= G.rage.max && (actor.side === 'enemy' || auto);
        if (useSkill) {
          castSkill(actor, null, events);
        } else {
          basicAttack(actor, events);
        }
      }

      turns += 1;
      checkEnd(events);
      return { events: events, snapshot: snapshot(), ended: ended, result: result };
    }

    function command(unitId, targetId) {
      if (ended) return { ok: false, error: '战斗已结束' };
      var unit = findUnit(unitId);
      if (!unit || unit.side !== 'ally' || !unit.alive) return { ok: false, error: '该单位无法行动' };
      if (unit.rage < G.rage.max) return { ok: false, error: '怒气未满' };
      if (pending) return { ok: false, error: '上一道指令尚未结算' };
      pending = { unitId: unitId, targetId: targetId || null };
      return { ok: true };
    }

    function setAuto(value) {
      auto = !!value;
    }

    function retreat() {
      if (ended) return;
      var events = [];
      finish('lose', events);
      pending = null;
    }

    return {
      step: step,
      command: command,
      setAuto: setAuto,
      retreat: retreat,
      snapshot: snapshot,
      getUnit: findUnit,
      isEnded: function () { return ended; },
      getResult: function () { return result; },
      needsTarget: function (clsKey) {
        var cls = Game.CLASS_BY_KEY[clsKey];
        return !!cls && cls.skillTarget === 'enemy';
      }
    };
  }

  Game.battle = {
    create: create,
    makeRng: makeRng
  };
})(window.Game = window.Game || {});
