/* 闯关页：队伍、章节、关卡、宝箱、无尽回廊、成就 */
(function (Game) {
  'use strict';

  var ui = Game.ui;
  var CONFIG = Game.CONFIG;
  var quest = Game.quest;
  var state = Game.state;
  var activeChapter = 0;

  function fmt(n) {
    return Math.round(n).toString();
  }

  function clsTag(key, extra) {
    var cls = Game.CLASS_BY_KEY[key];
    if (!cls) return '';
    return '<span class="cls-tag' + (extra ? ' ' + extra : '') + '" style="--cls-color:' + cls.color + '">' + cls.label + '</span>';
  }

  function starsHtml(n) {
    var html = '<span class="stars">';
    for (var i = 0; i < 3; i++) {
      html += '<i class="' + (i < n ? 'is-on' : '') + '">★</i>';
    }
    return html + '</span>';
  }

  function roleLabel(roleKey) {
    var role = Game.ROLES[roleKey];
    return role ? role.label : '';
  }

  function bindImages(root) {
    root.querySelectorAll('img[data-fallback]').forEach(function (img) {
      img.addEventListener('error', function () {
        var holder = img.parentNode;
        if (holder) holder.classList.add('is-no-image');
      });
    });
  }

  function defaultChapter() {
    var best = 1;
    Game.CHAPTERS.forEach(function (chapter) {
      if (quest.isUnlocked(chapter.key + '-1')) best = chapter.key;
    });
    return best;
  }

  function teamSlotHtml(index) {
    var id = (state.data.team || [])[index];
    var card = id ? Game.getCard(id) : null;
    if (!card || (state.data.collection[id] || 0) <= 0) {
      return '<button class="team-slot is-empty" type="button" data-action="team">' +
        '<span class="plus">+</span><span class="hint">选择角色</span></button>';
    }
    var stats = Game.growth.unitStats(card.id);
    var cls = Game.classOf(card);
    return '<button class="team-slot" type="button" data-card="' + card.id + '" data-action="detail">' +
      '<span class="team-portrait"><img src="' + ui.card.thumbUrl(card) + '" alt="' + card.name + '" data-fallback>' +
        '<span class="fallback">' + card.name + '</span>' +
        clsTag(cls.key) +
      '</span>' +
      '<span class="team-name">' + card.name + '</span>' +
      '<span class="team-sub">★' + stats.star + ' · Lv.' + stats.level + '</span>' +
      '<span class="team-power">战力 ' + fmt(stats.power) + '</span>' +
    '</button>';
  }

  function chapterTabsHtml() {
    return Game.CHAPTERS.map(function (chapter) {
      var stars = quest.chapterStars(chapter.key);
      var unlocked = quest.isUnlocked(chapter.key + '-1');
      return '<button class="chapter-tab' + (activeChapter === chapter.key ? ' is-active' : '') +
        (unlocked ? '' : ' is-locked') + '" type="button" data-chapter="' + chapter.key + '">' +
        '<span class="chapter-no">第 ' + chapter.key + ' 章</span>' +
        '<b class="chapter-name">' + chapter.name + '</b>' +
        '<span class="chapter-stars">★ ' + stars + ' / 18</span>' +
      '</button>';
    }).join('');
  }

  function stagesHtml() {
    return Game.chapterStages(activeChapter).map(function (stage) {
      var p = quest.progress(stage.id);
      var unlocked = quest.isUnlocked(stage.id);
      var cls = Game.CLASS_BY_KEY[stage.mainCls];
      var enemies = stage.enemies.map(function (ref) {
        var enemy = Game.getEnemy(ref.id);
        return enemy ? clsTag(enemy.cls) : '';
      }).join('');
      return '<button class="stage-node type-' + stage.type + (unlocked ? '' : ' is-locked') +
        (p.stars > 0 ? ' is-cleared' : '') + '" type="button" data-stage="' + stage.id + '">' +
        '<span class="stage-index">' + stage.chapter + '-' + stage.index + '</span>' +
        '<span class="stage-main">' +
          '<span class="stage-title">' + (stage.type === 'boss' ? 'Boss · ' : stage.type === 'elite' ? '精英 · ' : '') + stage.chapterName + '</span>' +
          '<span class="stage-enemies">' + enemies + '</span>' +
        '</span>' +
        '<span class="stage-side">' +
          '<span class="stage-power">' + fmt(stage.recPower) + '</span>' +
          starsHtml(p.stars) +
        '</span>' +
        (unlocked ? '' : '<span class="lock">未解锁</span>') +
      '</button>';
    }).join('');
  }

  function chestsHtml() {
    var chests = quest.chestStatus(activeChapter);
    return chests.map(function (chest) {
      var status = chest.claimed ? '已领取' : chest.canClaim ? '可领取' : '★ ' + chest.threshold;
      return '<button class="chest-card' + (chest.claimed ? ' is-claimed' : '') +
        (chest.canClaim ? ' is-ready' : '') + '" type="button" data-chest="' + chest.index + '">' +
        '<span class="chest-icon">' + (chest.claimed ? '✓' : '▣') + '</span>' +
        '<span class="chest-info"><b>章节宝箱 ' + (chest.index + 1) + '</b>' +
          '<span>' + status + ' · 星髓 ' + chest.essence + ' + 星石 ' + (200 * activeChapter) + '</span></span>' +
      '</button>';
    }).join('');
  }

  function render() {
    var view = document.getElementById('view-quest');
    if (!view) return;

    if (!activeChapter) activeChapter = defaultChapter();
    if (activeChapter > Game.CHAPTERS.length) activeChapter = Game.CHAPTERS.length;

    var team = quest.teamCards();
    var power = quest.teamPower();
    var synergies = Game.activeSynergies(team);
    var chapter = Game.CHAPTERS[activeChapter - 1];
    var c = state.data.currency;

    var synergyHtml = synergies.length
      ? synergies.map(function (s) {
        return '<span class="synergy-chip" title="' + s.desc + '">' + s.name + '</span>';
      }).join('')
      : '<span class="synergy-none">未激活星阵 · 尝试组合不同属性</span>';

    view.innerHTML =
      '<div class="quest-hero panel">' +
        '<div class="quest-hero-top">' +
          '<div class="quest-hero-copy">' +
            '<span class="tag">本地闯关 · 三人小队</span>' +
            '<h2>星屑远征</h2>' +
            '<p>属性相克、行动条与手动技能。已通关 ' + quest.clearedCount() + ' / ' + Game.STAGES.length +
              ' 关，累计 ' + quest.totalStars() + ' 星。</p>' +
          '</div>' +
          '<div class="quest-hero-power">' +
            '<span class="k">队伍战力</span><b>' + fmt(power) + '</b>' +
            '<span class="k">星火 / 星髓</span><b class="small">' + fmt(c.xp) + ' / ' + fmt(c.essence) + '</b>' +
          '</div>' +
        '</div>' +
        '<div class="team-row">' +
          teamSlotHtml(0) + teamSlotHtml(1) + teamSlotHtml(2) +
        '</div>' +
        '<div class="synergy-row"><span class="synergy-label">星阵</span>' + synergyHtml + '</div>' +
        '<div class="quest-links">' +
          '<button class="btn btn-sm btn-primary" type="button" data-action="team">编辑队伍</button>' +
          '<button class="btn btn-sm" type="button" data-action="endless">无尽回廊 · 第 ' + quest.endlessNext() + ' 层</button>' +
          '<button class="btn btn-sm" type="button" data-action="achievements">成就</button>' +
          '<button class="btn btn-sm" type="button" data-action="relations">属性相克</button>' +
        '</div>' +
      '</div>' +
      '<div class="chapter-strip">' + chapterTabsHtml() + '</div>' +
      '<div class="chapter-panel panel">' +
        '<div class="chapter-head">' +
          '<div><h3>第 ' + chapter.key + ' 章 · ' + chapter.name + '</h3><p>' + chapter.desc + '</p></div>' +
          '<span class="tag">' + chapter.boss + '</span>' +
        '</div>' +
        '<div class="stage-list">' + stagesHtml() + '</div>' +
        '<div class="chest-row">' + chestsHtml() + '</div>' +
      '</div>';

    bindImages(view);
    bind(view);
  }

  function bind(view) {
    view.querySelectorAll('[data-chapter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeChapter = parseInt(btn.getAttribute('data-chapter'), 10);
        render();
      });
    });

    view.querySelectorAll('[data-stage]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var stage = Game.getStage(btn.getAttribute('data-stage'));
        if (!stage) return;
        if (!quest.isUnlocked(stage.id)) {
          ui.toast('先通关上一关才能继续前进', 'error');
          return;
        }
        openStage(stage);
      });
    });

    view.querySelectorAll('[data-chest]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var index = parseInt(btn.getAttribute('data-chest'), 10);
        var res = quest.claimChest(activeChapter, index);
        if (!res.ok) {
          ui.toast(res.error, 'error');
          return;
        }
        ui.toast('宝箱已领取：星髓 ' + res.chest.essence + '，星石 ' + res.chest.gems);
        render();
      });
    });

    view.querySelectorAll('[data-action]').forEach(function (btn) {
      var action = btn.getAttribute('data-action');
      btn.addEventListener('click', function () {
        if (action === 'team') openTeam();
        else if (action === 'endless') openEndless();
        else if (action === 'achievements') openAchievements();
        else if (action === 'relations') openRelations();
        else if (action === 'detail') {
          var card = Game.getCard(btn.getAttribute('data-card'));
          if (card) ui.card.openDetail(card);
        }
      });
    });
  }

  /* ============ 关卡详情 ============ */

  function openStage(stage) {
    var p = quest.progress(stage.id);
    var reward = quest.rewardPreview(stage);
    var enemies = quest.stageEnemies(stage);
    var relation = quest.relationSummary(enemies);
    var team = quest.teamCards();
    var teamPower = quest.teamPower();
    var cls = Game.CLASS_BY_KEY[stage.mainCls];

    var wrap = document.createElement('div');
    wrap.className = 'stage-modal';

    var enemyHtml = enemies.map(function (spec) {
      var e = Game.ENEMY_BY_ID[spec.enemyId];
      return '<div class="enemy-row' + (spec.isBoss ? ' is-boss' : '') + '">' +
        '<span class="enemy-thumb"><img src="' + ui.card.enemyThumbUrl(spec.enemyId) + '" alt="' + spec.name + '" data-fallback>' +
          '<span class="fallback">' + spec.name.charAt(0) + '</span></span>' +
        '<span class="enemy-meta"><b>' + spec.name + '</b>' +
          '<span>' + clsTag(spec.cls) + ' ' + roleLabel(spec.stats.role) + (spec.isBoss ? ' · Boss' : '') + '</span></span>' +
        '<span class="enemy-power">战力 ' + fmt(Game.growth.power(spec.stats)) + '</span>' +
      '</div>';
    }).join('');

    wrap.innerHTML =
      '<h3 class="modal-title">' + stage.name + ' · ' + stage.typeLabel + '</h3>' +
      '<p class="modal-sub">推荐队伍战力 ' + fmt(stage.recPower) + ' · 当前队伍 ' + fmt(teamPower) +
        '（' + (teamPower >= stage.recPower ? '达标' : '偏低') + '）</p>' +
      '<div class="stage-info-line">' +
        clsTag(stage.mainCls) + '<span>主属性</span>' +
        clsTag(stage.subCls) + '<span>副属性</span>' +
        '<span class="relation-note">克制 ' + relation.counter + ' 次 · 被克 ' + relation.countered + ' 次</span>' +
      '</div>' +
      '<div class="enemy-list">' + enemyHtml + '</div>' +
      '<div class="reward-box">' +
        '<b>' + (reward.first ? '首通奖励' : '重复通关奖励') + '</b>' +
        '<span>星火 +' + reward.xp + '</span>' +
        (reward.essence ? '<span>星髓 +' + reward.essence + '</span>' : '') +
        (reward.gems ? '<span>星石 +' + reward.gems + '</span>' : '') +
        (reward.tickets ? '<span>召唤券 +' + reward.tickets + '</span>' : '') +
        ((stage.type === 'elite' || stage.type === 'boss') ? '<span class="dim">有概率掉落星器</span>' : '') +
      '</div>' +
      '<p class="modal-sub">' + (p.clears ? '已通关 ' + p.clears + ' 次 · 最佳 ' + p.stars + ' 星' : '尚未通关') + '</p>' +
      '<div class="modal-actions">' +
        (p.clears ? '<button class="btn" type="button" data-act="sweep">扫荡</button>' : '') +
        '<button class="btn" type="button" data-act="team">调整队伍</button>' +
        '<button class="btn btn-primary" type="button" data-act="fight">出征</button>' +
      '</div>';

    ui.openModal(wrap, { label: stage.name });
    bindImages(wrap);

    var sweepBtn = wrap.querySelector('[data-act="sweep"]');
    if (sweepBtn) {
      sweepBtn.addEventListener('click', function () {
        var res = quest.sweep(stage);
        if (!res.ok) return ui.toast(res.error, 'error');
        var msg = '扫荡完成：星火 +' + res.rewards.xp;
        if (res.rewards.artifacts.length) msg += '，获得星器「' + res.rewards.artifacts[0].name + '」';
        ui.toast(msg);
        ui.closeModal();
        render();
      });
    }

    wrap.querySelector('[data-act="team"]').addEventListener('click', function () {
      openTeam();
    });

    wrap.querySelector('[data-act="fight"]').addEventListener('click', function () {
      if (!quest.teamCards().length) return ui.toast('请先编辑队伍，至少放入 1 张卡', 'error');
      if (quest.teamCards().length < 3) {
        ui.toast('队伍不足 3 人，战斗会比较吃力');
      }
      ui.closeModal();
      ui.battleView.start({
        battle: quest.stageBattle(stage),
        stage: stage
      });
    });
  }

  /* ============ 编辑队伍 ============ */

  function openTeam() {
    var selection = (state.data.team || []).filter(function (id) {
      return id && (state.data.collection[id] || 0) > 0;
    });
    var filter = 'all';

    function draw() {
      var owned = Game.CARDS.filter(function (card) {
        return (state.data.collection[card.id] || 0) > 0;
      });
      owned.sort(function (a, b) {
        return Game.growth.unitStats(b.id).power - Game.growth.unitStats(a.id).power;
      });
      var visible = owned.filter(function (card) {
        return filter === 'all' || Game.classOf(card).key === filter;
      });

      var selectedPower = 0;
      var selectedHtml = selection.map(function (id) {
        var card = Game.getCard(id);
        if (!card) return '';
        var stats = Game.growth.unitStats(id);
        selectedPower += stats.power;
        return '<button class="picked-card" type="button" data-unpick="' + id + '">' +
          '<img src="' + ui.card.thumbUrl(card) + '" alt="' + card.name + '" data-fallback>' +
          '<span>' + card.name + '<small>战力 ' + fmt(stats.power) + '</small></span>' +
          '<i>✕</i></button>';
      }).join('');

      var chips = '<button class="chip' + (filter === 'all' ? ' is-active' : '') + '" type="button" data-team-filter="all">全部</button>' +
        Game.CLASSES.map(function (cls) {
          return '<button class="chip chip-cls' + (filter === cls.key ? ' is-active' : '') +
            '" type="button" data-team-filter="' + cls.key + '" style="--cls-color:' + cls.color + '">' + cls.label + '</button>';
        }).join('');

      var gridHtml = visible.map(function (card) {
        var stats = Game.growth.unitStats(card.id);
        var cls = Game.classOf(card);
        var picked = selection.indexOf(card.id) >= 0;
        return '<button class="team-pick' + (picked ? ' is-picked' : '') + '" type="button" data-pick="' + card.id + '">' +
          '<span class="pick-portrait"><img src="' + ui.card.thumbUrl(card) + '" alt="' + card.name + '" data-fallback>' +
            '<span class="fallback">' + card.name.charAt(0) + '</span>' + clsTag(cls.key) + '</span>' +
          '<span class="pick-name">' + card.name + '</span>' +
          '<span class="pick-sub">★' + stats.star + ' Lv.' + stats.level + '</span>' +
          '<span class="pick-power">' + fmt(stats.power) + '</span>' +
        '</button>';
      }).join('');

      var wrap = document.createElement('div');
      wrap.className = 'team-modal';
      wrap.innerHTML =
        '<h3 class="modal-title">编辑队伍</h3>' +
        '<p class="modal-sub">最多 3 张，战力合计 ' + fmt(selectedPower) + '。属性组合可激活星阵。</p>' +
        '<div class="picked-row">' + (selectedHtml || '<span class="dim">尚未选择角色</span>') + '</div>' +
        '<div class="filter-row">' + chips + '</div>' +
        '<div class="team-pick-grid">' + (gridHtml || '<p class="empty-tip">没有符合条件的角色</p>') + '</div>' +
        '<div class="modal-actions">' +
          '<button class="btn" type="button" data-team-act="fill">一键补齐</button>' +
          '<button class="btn" type="button" data-team-act="clear">清空</button>' +
          '<button class="btn btn-primary" type="button" data-team-act="save">保存队伍</button>' +
        '</div>';

      ui.openModal(wrap, { label: '编辑队伍' });
      bindImages(wrap);

      wrap.querySelectorAll('[data-team-filter]').forEach(function (b) {
        b.addEventListener('click', function () {
          filter = b.getAttribute('data-team-filter');
          draw();
        });
      });

      wrap.querySelectorAll('[data-pick]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-pick');
          var idx = selection.indexOf(id);
          if (idx >= 0) {
            selection.splice(idx, 1);
          } else if (selection.length >= 3) {
            ui.toast('最多只能上阵 3 张卡', 'error');
          } else {
            selection.push(id);
          }
          draw();
        });
      });

      wrap.querySelectorAll('[data-unpick]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-unpick');
          var idx = selection.indexOf(id);
          if (idx >= 0) selection.splice(idx, 1);
          draw();
        });
      });

      wrap.querySelector('[data-team-act="fill"]').addEventListener('click', function () {
        var owned = Game.CARDS.filter(function (card) {
          return (state.data.collection[card.id] || 0) > 0;
        }).sort(function (a, b) {
          return Game.growth.unitStats(b.id).power - Game.growth.unitStats(a.id).power;
        });
        owned.forEach(function (card) {
          if (selection.length < 3 && selection.indexOf(card.id) < 0) selection.push(card.id);
        });
        draw();
      });

      wrap.querySelector('[data-team-act="clear"]').addEventListener('click', function () {
        selection = [];
        draw();
      });

      wrap.querySelector('[data-team-act="save"]').addEventListener('click', function () {
        quest.setTeam(selection);
        ui.closeModal();
        ui.toast('队伍已更新');
        render();
      });
    }

    draw();
  }

  /* ============ 无尽回廊 ============ */

  function openEndless() {
    var floor = quest.endlessNext();
    var power = quest.endlessPower(floor);
    var enemies = quest.endlessEnemies(floor);
    var best = quest.endlessBest();
    var teamPower = quest.teamPower();

    var enemyHtml = enemies.map(function (spec) {
      return '<div class="enemy-row">' +
        '<span class="enemy-thumb"><img src="' + ui.card.enemyThumbUrl(spec.enemyId) + '" alt="' + spec.name + '" data-fallback>' +
          '<span class="fallback">' + spec.name.charAt(0) + '</span></span>' +
        '<span class="enemy-meta"><b>' + spec.name + '</b><span>' + clsTag(spec.cls) + ' ' + roleLabel(spec.stats.role) + '</span></span>' +
        '<span class="enemy-power">战力 ' + fmt(Game.growth.power(spec.stats)) + '</span>' +
      '</div>';
    }).join('');

    var wrap = document.createElement('div');
    wrap.className = 'endless-modal';
    wrap.innerHTML =
      '<h3 class="modal-title">无尽回廊</h3>' +
      '<p class="modal-sub">已通过 ' + best + ' 层。下一层敌方总战力 ' + fmt(power) +
        '（我方 ' + fmt(teamPower) + '）。敌人属性固定，可针对调整队伍。</p>' +
      '<div class="endless-preview"><span>第 ' + floor + ' 层</span>' +
        enemies.map(function (spec) { return clsTag(spec.cls); }).join('') +
      '</div>' +
      '<div class="enemy-list">' + enemyHtml + '</div>' +
      '<p class="modal-sub">每层首通获得星髓，每 3 层首通必得星器。</p>' +
      '<div class="modal-actions">' +
        '<button class="btn" type="button" data-act="close">返回</button>' +
        '<button class="btn btn-primary" type="button" data-act="fight">挑战第 ' + floor + ' 层</button>' +
      '</div>';

    ui.openModal(wrap, { label: '无尽回廊' });
    bindImages(wrap);

    wrap.querySelector('[data-act="close"]').addEventListener('click', ui.closeModal);
    wrap.querySelector('[data-act="fight"]').addEventListener('click', function () {
      if (!quest.teamCards().length) return ui.toast('请先编辑队伍', 'error');
      ui.closeModal();
      ui.battleView.start({
        battle: quest.endlessBattle(floor),
        endlessFloor: floor
      });
    });
  }

  /* ============ 成就 ============ */

  function openAchievements() {
    var list = quest.achievementList();
    var done = list.filter(function (x) { return x.done; }).length;

    var wrap = document.createElement('div');
    wrap.className = 'achievement-modal';
    wrap.innerHTML =
      '<h3 class="modal-title">成就</h3>' +
      '<p class="modal-sub">已完成 ' + done + ' / ' + list.length + '。达成后自动发放奖励。</p>' +
      '<div class="achievement-list">' +
        list.map(function (item) {
          return '<div class="achievement-row' + (item.done ? ' is-done' : '') + '">' +
            '<span class="ach-mark">' + (item.done ? '✓' : '○') + '</span>' +
            '<span class="ach-main"><b>' + item.name + '</b><span>' + item.desc + '</span></span>' +
            '<span class="ach-reward">' + rewardText(item.reward) + '</span>' +
          '</div>';
        }).join('') +
      '</div>';

    ui.openModal(wrap, { label: '成就' });
  }

  function rewardText(reward) {
    var r = reward || {};
    var parts = [];
    if (r.gems) parts.push('星石 ' + r.gems);
    if (r.tickets) parts.push('券 ' + r.tickets);
    if (r.essence) parts.push('星髓 ' + r.essence);
    if (r.xp) parts.push('星火 ' + r.xp);
    return parts.join(' · ');
  }

  /* ============ 属性相克 ============ */

  function openRelations() {
    var wrap = document.createElement('div');
    wrap.className = 'relation-modal';
    var ring = Game.CLASSES.map(function (cls) {
      return '<span class="cls-tag is-big" style="--cls-color:' + cls.color + '">' + cls.label + '</span>';
    }).join('<span class="ring-arrow">→</span>');

    var rows = Game.CLASSES.map(function (cls) {
      var counters = cls.counters.map(function (key) {
        return clsTag(key);
      }).join('');
      var weak = cls.weakTo.map(function (key) {
        return clsTag(key);
      }).join('');
      return '<div class="relation-row">' +
        '<span class="relation-self">' + clsTag(cls.key, 'is-big') + '<b>' + cls.motto + '</b></span>' +
        '<span class="relation-cell"><em>克制</em>' + counters + '</span>' +
        '<span class="relation-cell"><em>被克</em>' + weak + '</span>' +
        '<span class="relation-skill">' + cls.skill + '</span>' +
      '</div>';
    }).join('');

    wrap.innerHTML =
      '<h3 class="modal-title">属性相克</h3>' +
      '<p class="modal-sub">攻击克制目标伤害 ×' + Game.CONFIG.gameplay.damage.counterBonus +
        '，攻击被克目标伤害 ×' + Game.CONFIG.gameplay.damage.counterPenalty + '。</p>' +
      '<div class="relation-ring">' + ring + '</div>' +
      '<div class="relation-list">' + rows + '</div>';

    ui.openModal(wrap, { label: '属性相克' });
  }

  ui.questView = {
    render: render
  };
})(window.Game = window.Game || {});
