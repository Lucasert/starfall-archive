/* 战斗界面：行动条、怒气、手动技能、倍速、结算 */
(function (Game) {
  'use strict';

  var ui = Game.ui;
  var CONFIG = Game.CONFIG;

  var active = null;

  function reducedMotion() {
    return !!(Game.state.data && Game.state.data.settings.reducedMotion);
  }

  function clsTag(key) {
    var cls = Game.CLASS_BY_KEY[key];
    if (!cls) return '';
    return '<span class="cls-tag" style="--cls-color:' + cls.color + '">' + cls.label + '</span>';
  }

  function roleLabel(key) {
    var role = Game.ROLES[key];
    return role ? role.label : '';
  }

  function unitThumb(unit) {
    if (unit.side === 'ally' && unit.cardId) {
      var card = Game.getCard(unit.cardId);
      if (card) return ui.card.thumbUrl(card);
    }
    if (unit.enemyId) return ui.card.enemyThumbUrl(unit.enemyId);
    return '';
  }

  function buildUnit(unit) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bt-unit side-' + unit.side + ' role-' + unit.role;
    btn.setAttribute('data-unit', unit.id);
    btn.setAttribute('aria-label', unit.name);

    var status = document.createElement('span');
    status.className = 'bt-status';

    var portrait = document.createElement('span');
    portrait.className = 'bt-portrait';
    var img = document.createElement('img');
    img.alt = unit.name;
    img.src = unitThumb(unit);
    img.addEventListener('error', function () {
      portrait.classList.add('is-no-image');
    });
    var fallback = document.createElement('span');
    fallback.className = 'fallback';
    fallback.textContent = unit.name.charAt(0);
    var cls = document.createElement('span');
    cls.className = 'bt-cls';
    cls.textContent = (Game.CLASS_BY_KEY[unit.cls] || {}).label || '';
    var clsInfo = Game.CLASS_BY_KEY[unit.cls];
    if (clsInfo) cls.style.setProperty('--cls-color', clsInfo.color);
    var boss = document.createElement('span');
    boss.className = 'bt-boss';
    boss.textContent = 'BOSS';
    if (!unit.isBoss) boss.hidden = true;

    portrait.appendChild(img);
    portrait.appendChild(fallback);
    portrait.appendChild(cls);
    portrait.appendChild(boss);

    var name = document.createElement('span');
    name.className = 'bt-name';
    name.textContent = unit.name;

    var hp = document.createElement('span');
    hp.className = 'bt-hp';
    var hpFill = document.createElement('i');
    var hpText = document.createElement('em');
    hp.appendChild(hpFill);
    hp.appendChild(hpText);

    var gauges = document.createElement('span');
    gauges.className = 'bt-gauges';
    var rage = document.createElement('span');
    rage.className = 'bt-rage';
    rage.appendChild(document.createElement('i'));
    var atb = document.createElement('span');
    atb.className = 'bt-atb';
    atb.appendChild(document.createElement('i'));
    gauges.appendChild(rage);
    gauges.appendChild(atb);

    var shield = document.createElement('span');
    shield.className = 'bt-shield';
    shield.hidden = true;

    btn.appendChild(status);
    btn.appendChild(portrait);
    btn.appendChild(name);
    btn.appendChild(hp);
    btn.appendChild(gauges);
    btn.appendChild(shield);

    return btn;
  }

  function renderSkeleton(config) {
    var overlay = document.getElementById('battle-overlay');
    overlay.innerHTML =
      '<div class="battle-shell">' +
        '<header class="battle-top">' +
          '<div class="battle-title">' +
            '<span class="tag">' + (config.endlessFloor ? '无尽回廊' : '第 ' + config.chapter + ' 章') + '</span>' +
            '<h3>' + config.title + '</h3>' +
            '<p data-battle-status>战斗开始</p>' +
          '</div>' +
          '<div class="battle-ctrl">' +
            '<button class="bt-btn" type="button" data-bt="speed">1×</button>' +
            '<button class="bt-btn is-on" type="button" data-bt="auto">自动</button>' +
            '<button class="bt-btn" type="button" data-bt="pause">暂停</button>' +
            '<button class="bt-btn is-danger" type="button" data-bt="retreat">撤退</button>' +
          '</div>' +
        '</header>' +
        '<div class="battle-field">' +
          '<div class="bt-side bt-enemies" data-side="enemy"></div>' +
          '<div class="bt-divider"><span>VS</span></div>' +
          '<div class="bt-side bt-allies" data-side="ally"></div>' +
        '</div>' +
        '<div class="battle-tip" data-tip>点击怒气已满的角色释放技能</div>' +
        '<div class="battle-log" data-log></div>' +
        '<div class="battle-result" data-result hidden></div>' +
      '</div>';
  }

  function start(config) {
    if (!config || !config.battle) return;
    if (!config.title) config.title = config.battle.title || '';
    if (!config.chapter) config.chapter = config.battle.chapter || '';
    close(true);

    var overlay = document.getElementById('battle-overlay');
    if (!overlay) return;

    var battle = Game.battle.create({
      allies: config.battle.allies,
      enemies: config.battle.enemies,
      auras: config.battle.auras,
      seed: Date.now(),
      auto: true
    });

    renderSkeleton(config);
    overlay.hidden = false;
    document.body.classList.add('has-battle');

    active = {
      config: config,
      battle: battle,
      speed: 1,
      paused: false,
      auto: true,
      targeting: null,
      ended: false,
      timer: null,
      lastSnapshot: null
    };

    var field = overlay.querySelector('.battle-field');
    var snap = battle.snapshot();
    snap.units.forEach(function (unit) {
      var host = field.querySelector(unit.side === 'enemy' ? '.bt-enemies' : '.bt-allies');
      var node = buildUnit(unit);
      if (unit.side === 'ally') {
        node.addEventListener('click', function () {
          onAllyClick(unit.id);
        });
      } else {
        node.addEventListener('click', function () {
          onEnemyClick(unit.id);
        });
      }
      host.appendChild(node);
    });

    bindControls(overlay);
    field.addEventListener('click', function (e) {
      if (!e.target.closest('.bt-unit') && active && active.targeting) {
        clearTargeting();
      }
    });

    renderSnapshot(snap);
    log('战斗开始，点击怒气已满的角色可手动释放技能');
    schedule(420);
  }

  function bindControls(overlay) {
    overlay.querySelector('[data-bt="speed"]').addEventListener('click', function () {
      if (!active) return;
      active.speed = active.speed === 1 ? 2 : active.speed === 2 ? 3 : 1;
      this.textContent = active.speed + '×';
    });

    overlay.querySelector('[data-bt="auto"]').addEventListener('click', function () {
      if (!active) return;
      active.auto = !active.auto;
      active.battle.setAuto(active.auto);
      this.classList.toggle('is-on', active.auto);
      this.textContent = active.auto ? '自动' : '手动';
      log(active.auto ? '已切换为自动战斗' : '已切换为手动：角色将保留怒气等待你释放');
    });

    overlay.querySelector('[data-bt="pause"]').addEventListener('click', function () {
      if (!active || active.ended) return;
      active.paused = !active.paused;
      this.textContent = active.paused ? '继续' : '暂停';
      this.classList.toggle('is-on', active.paused);
      if (!active.paused) schedule(120);
    });

    overlay.querySelector('[data-bt="retreat"]').addEventListener('click', function () {
      if (!active || active.ended) return;
      ui.confirm({
        title: '撤退',
        message: '撤退将按失败结算，不获得任何奖励。确定离开战场吗？',
        confirmText: '确认撤退',
        danger: true,
        onConfirm: function () {
          if (!active) return;
          active.battle.retreat();
          active.paused = true;
          var res = active.battle.getResult();
          finish(res);
        }
      });
    });
  }

  function schedule(delay) {
    if (!active || active.ended) return;
    window.clearTimeout(active.timer);
    var base = delay !== undefined ? delay : 620;
    var speed = active.speed || 1;
    var ms = reducedMotion() ? Math.min(90, base / speed) : base / speed;
    active.timer = window.setTimeout(tick, ms);
  }

  function tick() {
    if (!active || active.paused || active.ended) return;
    var result = active.battle.step();
    handleEvents(result.events);
    renderSnapshot(result.snapshot);
    if (result.ended) {
      finish(result.result);
      return;
    }
    schedule();
  }

  function findUnitEl(id) {
    var overlay = document.getElementById('battle-overlay');
    return overlay ? overlay.querySelector('.bt-unit[data-unit="' + id + '"]') : null;
  }

  function floatText(unitId, text, kind) {
    var host = findUnitEl(unitId);
    if (!host) return;
    var node = document.createElement('span');
    node.className = 'bt-float ' + (kind || '');
    node.textContent = text;
    host.appendChild(node);
    window.setTimeout(function () {
      if (node.parentNode) node.parentNode.removeChild(node);
    }, 900);
  }

  function shake(unitId) {
    var host = findUnitEl(unitId);
    if (!host || reducedMotion()) return;
    host.classList.remove('is-hit');
    void host.offsetWidth;
    host.classList.add('is-hit');
    window.setTimeout(function () {
      host.classList.remove('is-hit');
    }, 320);
  }

  function log(text, kind) {
    var overlay = document.getElementById('battle-overlay');
    if (!overlay) return;
    var box = overlay.querySelector('[data-log]');
    if (!box) return;
    var line = document.createElement('div');
    line.className = 'battle-log-line' + (kind ? ' ' + kind : '');
    line.innerHTML = text;
    box.insertBefore(line, box.firstChild);
    while (box.children.length > 4) box.removeChild(box.lastChild);
  }

  function handleEvents(events) {
    events.forEach(function (ev) {
      if (ev.type === 'action') {
        if (ev.kind === 'skill') {
          log('<b>' + ev.name + '</b> 释放「' + ev.skillName + '」');
        } else if (ev.kind === 'skip') {
          log('<b>' + ev.name + '</b> 眩晕，跳过行动');
        }
      } else if (ev.type === 'damage') {
        if (ev.dodged) {
          floatText(ev.targetId, '闪避', 'is-dodge');
          return;
        }
        var text = '-' + ev.amount;
        if (ev.absorbed) text += ' (盾' + ev.absorbed + ')';
        if (ev.crit) text += ' 暴击';
        if (ev.relation === 1) text += ' 克制';
        else if (ev.relation === -1) text += ' 被克';
        var kind = ev.crit ? 'is-crit' : ev.relation === 1 ? 'is-counter' : ev.relation === -1 ? 'is-weak' : '';
        floatText(ev.targetId, text, kind);
        shake(ev.targetId);
      } else if (ev.type === 'heal') {
        if (ev.amount > 0) floatText(ev.targetId, '+' + ev.amount, 'is-heal');
      } else if (ev.type === 'shield') {
        floatText(ev.targetId, '护盾 +' + ev.amount, 'is-shield');
      } else if (ev.type === 'status') {
        if (ev.status === 'stun') log('<b>' + (ev.text || '眩晕') + '</b>', 'is-warn');
        else if (ev.status === 'vuln') floatText(ev.targetId, '易伤', 'is-warn');
        else if (ev.status === 'spd') floatText(ev.targetId, '速度↑', 'is-buff');
      } else if (ev.type === 'death') {
        log('<b>' + ev.name + '</b> 倒下了', 'is-death');
      }
    });
  }

  function renderSnapshot(snap) {
    if (!active) return;
    active.lastSnapshot = snap;
    var overlay = document.getElementById('battle-overlay');
    if (!overlay) return;

    var statusEl = overlay.querySelector('[data-battle-status]');
    if (statusEl) {
      statusEl.textContent = active.ended
        ? (snap.result && snap.result.result === 'win' ? '战斗胜利' : '战斗失败')
        : '行动 ' + snap.turns + ' / ' + CONFIG.gameplay.battle.turnLimit +
          (active.paused ? ' · 已暂停' : '');
    }

    var hasCastable = false;
    snap.units.forEach(function (unit) {
      if (unit.canCast) hasCastable = true;
      var el = findUnitEl(unit.id);
      if (!el) return;
      el.classList.toggle('is-dead', !unit.alive);
      el.classList.toggle('is-castable', !!unit.canCast);
      el.classList.toggle('is-selected', active.targeting === unit.id);
      el.classList.toggle('is-targetable', !!active.targeting && unit.side === 'enemy' && unit.alive);
      el.classList.toggle('is-boss-unit', !!unit.isBoss);

      var hpFill = el.querySelector('.bt-hp i');
      var hpText = el.querySelector('.bt-hp em');
      var pct = unit.maxHp ? Math.max(0, unit.hp / unit.maxHp * 100) : 0;
      if (hpFill) hpFill.style.width = pct + '%';
      if (hpText) hpText.textContent = unit.hp + ' / ' + unit.maxHp;

      var rageFill = el.querySelector('.bt-rage i');
      if (rageFill) rageFill.style.width = Math.min(100, unit.rage) + '%';
      var atbFill = el.querySelector('.bt-atb i');
      if (atbFill) atbFill.style.width = Math.min(100, unit.atb) + '%';

      var shield = el.querySelector('.bt-shield');
      if (shield) {
        shield.hidden = !unit.shield;
        shield.textContent = '盾 ' + unit.shield;
      }

      var status = el.querySelector('.bt-status');
      if (status) {
        var parts = [];
        if (unit.stun) parts.push('眩');
        if (unit.vuln) parts.push('易伤' + unit.vuln);
        if (unit.spdStacks) parts.push('速' + unit.spdStacks);
        if (unit.charging) parts.push('蓄力');
        status.textContent = parts.join(' · ');
      }
    });

    var tip = overlay.querySelector('[data-tip]');
    if (tip) {
      if (active.ended) {
        tip.textContent = '';
      } else if (active.targeting) {
        tip.textContent = '选择技能目标（点击空白处取消）';
        tip.classList.add('is-active');
      } else if (hasCastable) {
        tip.textContent = '点击怒气已满的角色释放技能';
        tip.classList.add('is-active');
      } else {
        tip.textContent = '行动条充满者行动 · 普攻与受击都会积累怒气';
        tip.classList.remove('is-active');
      }
    }
  }

  function onAllyClick(unitId) {
    if (!active || active.ended || active.paused) return;
    var snap = active.lastSnapshot;
    if (!snap) return;
    var unit = null;
    snap.units.forEach(function (u) {
      if (u.id === unitId) unit = u;
    });
    if (!unit || !unit.canCast) {
      if (!unit || unit.alive) ui.toast('该角色怒气未满');
      return;
    }
    if (active.targeting === unitId) {
      clearTargeting();
      return;
    }
    var needsTarget = active.battle.needsTarget(unit.cls);
    if (!needsTarget) {
      var res = active.battle.command(unitId, null);
      if (!res.ok) return ui.toast(res.error, 'error');
      log('<b>' + unit.name + '</b> 准备释放技能');
      schedule(90);
      return;
    }
    active.targeting = unitId;
    renderSnapshot(snap);
  }

  function onEnemyClick(unitId) {
    if (!active || active.ended || active.paused || !active.targeting) return;
    var res = active.battle.command(active.targeting, unitId);
    if (!res.ok) return ui.toast(res.error, 'error');
    active.targeting = null;
    renderSnapshot(active.lastSnapshot);
    schedule(90);
  }

  function clearTargeting() {
    if (!active) return;
    active.targeting = null;
    renderSnapshot(active.lastSnapshot);
  }

  function finish(result) {
    if (!active || active.ended) return;
    active.ended = true;
    window.clearTimeout(active.timer);

    var win = result && result.result === 'win';
    var rewards = null;

    if (win) {
      if (active.config.endlessFloor) {
        rewards = Game.quest.settleEndless(active.config.endlessFloor);
      } else if (active.config.stage) {
        rewards = Game.quest.settleVictory(active.config.stage, result.stars);
      }
    }

    renderSnapshot(active.battle.snapshot());
    renderResult(result, rewards);
  }

  function rewardLines(rewards) {
    if (!rewards) return '';
    var parts = [];
    if (rewards.xp) parts.push('星火 +' + rewards.xp);
    if (rewards.essence) parts.push('星髓 +' + rewards.essence);
    if (rewards.gems) parts.push('星石 +' + rewards.gems);
    if (rewards.tickets) parts.push('召唤券 +' + rewards.tickets);
    (rewards.artifacts || []).forEach(function (art) {
      parts.push('星器「' + art.name + '」' + art.tier + ' 阶' + (art.isNew ? '（新）' : ''));
    });
    if (!parts.length) return '<span class="dim">本次没有额外奖励</span>';
    return parts.map(function (text) {
      return '<span class="reward-pill">' + text + '</span>';
    }).join('');
  }

  function renderResult(result, rewards) {
    var overlay = document.getElementById('battle-overlay');
    if (!overlay || !active) return;
    var box = overlay.querySelector('[data-result]');
    if (!box) return;

    var win = result && result.result === 'win';
    var stars = result ? result.stars || 0 : 0;
    var starHtml = '';
    for (var i = 0; i < 3; i++) {
      starHtml += '<i class="' + (i < stars ? 'is-on' : '') + '">★</i>';
    }

    var buttons = '';
    if (win) {
      if (active.config.endlessFloor) {
        buttons += '<button class="btn btn-primary" type="button" data-res="next">继续第 ' +
          (active.config.endlessFloor + 1) + ' 层</button>';
      } else if (active.config.stage) {
        var next = Game.quest.nextStage(active.config.stage);
        if (next) {
          buttons += '<button class="btn btn-primary" type="button" data-res="next">下一关 ' + next.id + '</button>';
        }
        buttons += '<button class="btn" type="button" data-res="retry">再次挑战</button>';
      }
    } else {
      buttons += '<button class="btn btn-primary" type="button" data-res="retry">重新挑战</button>';
      buttons += '<button class="btn" type="button" data-res="team">提升战力</button>';
    }
    buttons += '<button class="btn" type="button" data-res="back">返回闯关</button>';

    box.innerHTML =
      '<div class="result-card ' + (win ? 'is-win' : 'is-lose') + '">' +
        '<span class="result-kicker">' + (win ? '战斗胜利' : '战斗失败') + '</span>' +
        '<h3>' + (win ? active.config.title : '队伍已全灭') + '</h3>' +
        (win ? '<div class="result-stars">' + starHtml + '</div>' : '') +
        '<div class="result-rewards">' + (win ? rewardLines(rewards) : '<span class="dim">无奖励</span>') + '</div>' +
        '<div class="result-actions">' + buttons + '</div>' +
      '</div>';
    box.hidden = false;

    box.querySelectorAll('[data-res]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-res');
        if (act === 'next') {
          if (active.config.endlessFloor) {
            var floor = active.config.endlessFloor + 1;
            close();
            start({ battle: Game.quest.endlessBattle(floor), endlessFloor: floor });
          } else {
            var nextStage = Game.quest.nextStage(active.config.stage);
            close();
            if (nextStage) start({ battle: Game.quest.stageBattle(nextStage), stage: nextStage });
          }
          return;
        }
        if (act === 'retry') {
          var config = active.config;
          close();
          if (config.stage) start({ battle: Game.quest.stageBattle(config.stage), stage: config.stage });
          else if (config.endlessFloor) start({ battle: Game.quest.endlessBattle(config.endlessFloor), endlessFloor: config.endlessFloor });
          return;
        }
        if (act === 'team') {
          close();
          ui.navigate('quest');
          ui.toast('在闯关页编辑队伍、提升等级或星级');
          return;
        }
        close();
      });
    });
  }

  function close(silent) {
    var overlay = document.getElementById('battle-overlay');
    if (active) {
      window.clearTimeout(active.timer);
      active = null;
    }
    if (overlay) {
      overlay.hidden = true;
      overlay.innerHTML = '';
    }
    document.body.classList.remove('has-battle');
    if (!silent && typeof ui.refresh === 'function') {
      ui.refresh();
    }
  }

  ui.battleView = {
    start: start,
    close: close
  };
})(window.Game = window.Game || {});
