/* 养成面板：等级、星级、技能、星器 */
(function (Game) {
  'use strict';

  var G = Game.CONFIG.gameplay;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function btn(label, className, onClick, disabled) {
    var b = el('button', 'btn btn-sm ' + (className || ''), label);
    b.type = 'button';
    if (disabled) b.disabled = true;
    if (onClick) b.addEventListener('click', onClick);
    return b;
  }

  function statCell(label, value) {
    var cell = el('div', 'growth-stat');
    cell.appendChild(el('span', 'k', label));
    cell.appendChild(el('b', 'v', value));
    return cell;
  }

  function fmt(n) {
    return Math.round(n).toString();
  }

  function create(card, onChange) {
    var stats = Game.growth.unitStats(card.id);
    var rec = Game.growth.recordOf(card.id);
    if (!stats || !rec) return null;
    var currency = Game.state.data.currency;
    var cls = Game.classOf(card);
    var role = Game.ROLES[stats.role];

    var wrap = el('section', 'growth-panel');
    var head = el('div', 'growth-head');
    head.appendChild(el('h4', null, '养成'));
    var powerWrap = el('span', 'growth-power');
    powerWrap.appendChild(document.createTextNode('战力 '));
    powerWrap.appendChild(el('b', null, fmt(stats.power)));
    head.appendChild(powerWrap);
    wrap.appendChild(head);

    var tags = el('div', 'growth-tags');
    var clsTag = el('span', 'growth-tag is-cls', cls.label + '属性');
    clsTag.style.setProperty('--cls-color', cls.color);
    var roleTag = el('span', 'growth-tag', role.label);
    roleTag.title = role.passive + '：' + role.passiveDesc;
    tags.appendChild(clsTag);
    tags.appendChild(roleTag);
    tags.appendChild(el('span', 'growth-tag is-dim', role.passive));
    wrap.appendChild(tags);

    var combat = el('div', 'growth-combat');
    combat.appendChild(statCell('生命', fmt(stats.hp)));
    combat.appendChild(statCell('攻击', fmt(stats.atk)));
    combat.appendChild(statCell('防御', fmt(stats.def)));
    combat.appendChild(statCell('速度', stats.spd));
    combat.appendChild(statCell('暴击', stats.crit + '%'));
    combat.appendChild(statCell('闪避', stats.dodge + '%'));
    wrap.appendChild(combat);

    /* ===== 等级 ===== */
    var cap = Game.growth.maxLevel(rec.star);
    var maxed = rec.level >= cap;
    var cost = maxed ? 0 : Game.growth.levelCost(rec.level);
    var levelBlock = el('div', 'growth-block');
    var levelHead = el('div', 'growth-block-head');
    levelHead.appendChild(el('h5', null, '等级'));
    levelHead.appendChild(el('span', 'growth-block-meta',
      'Lv.' + rec.level + ' / ' + cap + (maxed ? ' · 已满级' : ' · 升一级需 ' + fmt(cost) + ' 星火')));
    levelBlock.appendChild(levelHead);

    var bar = el('div', 'growth-bar');
    var fill = el('i');
    fill.style.width = maxed ? '100%' : Math.min(100, Math.round(currency.xp / cost * 100)) + '%';
    bar.appendChild(fill);
    levelBlock.appendChild(bar);
    levelBlock.appendChild(el('p', 'growth-note', '持有星火 ' + fmt(currency.xp) + ' · 星级提升可解锁更高等级上限'));

    var levelActions = el('div', 'growth-actions');
    levelActions.appendChild(btn('升 1 级', '', function () {
      doLevel(card, 1, onChange);
    }, maxed || currency.xp < cost));
    levelActions.appendChild(btn('升 10 级', '', function () {
      doLevel(card, 10, onChange);
    }, maxed || currency.xp < cost));
    levelActions.appendChild(btn('升满', 'btn-primary', function () {
      doLevel(card, Infinity, onChange);
    }, maxed || currency.xp < cost));
    levelBlock.appendChild(levelActions);
    wrap.appendChild(levelBlock);

    /* ===== 星级 ===== */
    var starBlock = el('div', 'growth-block');
    var starHead = el('div', 'growth-block-head');
    starHead.appendChild(el('h5', null, '星级'));
    starHead.appendChild(el('span', 'growth-block-meta',
      rec.star >= G.maxStar ? '已满星' : '升星需 ' + Game.growth.starShardCost(rec.star) + ' 碎片（可用星髓补足）'));
    starBlock.appendChild(starHead);

    var track = el('div', 'star-track');
    for (var i = 0; i < G.maxStar; i++) {
      var dot = el('span', 'star-dot' + (i < rec.star ? ' is-on' : ''), '★');
      track.appendChild(dot);
    }
    starBlock.appendChild(track);
    starBlock.appendChild(el('p', 'growth-note',
      '碎片 ' + rec.shards + ' · 星髓 ' + fmt(currency.essence)));

    if (rec.star < G.maxStar) {
      var need = Game.growth.starShardCost(rec.star);
      var shortfall = Math.max(0, need - rec.shards);
      var canStar = currency.essence >= shortfall;
      var starActions = el('div', 'growth-actions');
      starActions.appendChild(btn('升星（消耗 ' + need + ' 碎片）', 'btn-primary', function () {
        var r = Game.growth.starUp(card.id);
        if (!r.ok) return Game.ui.toast(r.error, 'error');
        Game.ui.toast('升星成功，当前 ' + r.star + '★');
        onChange();
      }, !canStar));
      starBlock.appendChild(starActions);
      if (!canStar) {
        starBlock.appendChild(el('p', 'growth-note is-warn', '还需 ' + (shortfall - currency.essence) + ' 星髓补足碎片'));
      }
    }
    wrap.appendChild(starBlock);

    /* ===== 技能 ===== */
    var skillBlock = el('div', 'growth-block');
    var skillHead = el('div', 'growth-block-head');
    skillHead.appendChild(el('h5', null, '专属技能 · ' + cls.skill));
    skillHead.appendChild(el('span', 'growth-block-meta', 'Lv.' + rec.skill + ' / ' + G.skillMax));
    skillBlock.appendChild(skillHead);
    skillBlock.appendChild(el('p', 'growth-skill-desc', cls.skillDesc));
    skillBlock.appendChild(el('p', 'growth-note', '释放消耗 100 怒气 · 效果随等级提升 15% / 级'));

    if (rec.skill < G.skillMax) {
      var targetLevel = rec.skill + 1;
      var reqLevel = G.skillLevelReq * targetLevel;
      var skillCost = Game.growth.skillEssenceCost(targetLevel);
      var canSkill = rec.level >= reqLevel && currency.essence >= skillCost;
      var skillActions = el('div', 'growth-actions');
      skillActions.appendChild(btn('升级技能（' + skillCost + ' 星髓）', 'btn-primary', function () {
        var r = Game.growth.skillUp(card.id);
        if (!r.ok) return Game.ui.toast(r.error, 'error');
        Game.ui.toast('技能提升至 ' + r.skill + ' 级');
        onChange();
      }, !canSkill));
      skillBlock.appendChild(skillActions);
      if (rec.level < reqLevel) {
        skillBlock.appendChild(el('p', 'growth-note is-warn', '需角色等级达到 ' + reqLevel));
      } else if (currency.essence < skillCost) {
        skillBlock.appendChild(el('p', 'growth-note is-warn', '星髓不足'));
      }
    }
    wrap.appendChild(skillBlock);

    /* ===== 星器 ===== */
    var artBlock = el('div', 'growth-block');
    var artHead = el('div', 'growth-block-head');
    artHead.appendChild(el('h5', null, '星器'));
    var ownedArtifact = rec.artifact ? Game.state.data.artifacts[rec.artifact] : null;
    var artItem = rec.artifact ? Game.getArtifact(rec.artifact) : null;
    if (artItem && ownedArtifact) {
      var value = Game.artifactValue(artItem, ownedArtifact.tier);
      artHead.appendChild(el('span', 'growth-block-meta', artItem.name + ' · ' + ownedArtifact.tier + ' 阶'));
      artBlock.appendChild(el('p', 'growth-skill-desc', artItem.desc.split(' / ')[ownedArtifact.tier - 1] || artItem.desc));
      artBlock.appendChild(el('p', 'growth-note', '当前效果数值：' + value));
    } else {
      artHead.appendChild(el('span', 'growth-block-meta', '未装备'));
      artBlock.appendChild(el('p', 'growth-skill-desc', '装备星器可获得额外属性；同一星器可被多名角色共用。'));
    }

    var artActions = el('div', 'growth-actions');
    var picker = el('div', 'artifact-picker');
    picker.hidden = true;
    var ownedIds = Object.keys(Game.state.data.artifacts);
    if (ownedIds.length) {
      ownedIds.forEach(function (id) {
        var item = Game.getArtifact(id);
        var own = Game.state.data.artifacts[id];
        if (!item) return;
        var chip = el('button', 'artifact-chip' + (rec.artifact === id ? ' is-active' : ''));
        chip.type = 'button';
        chip.appendChild(el('b', null, item.name));
        chip.appendChild(el('span', null, own.tier + ' 阶 · ' + item.desc));
        chip.addEventListener('click', function () {
          var r = Game.growth.equipArtifact(card.id, id);
          if (!r.ok) return Game.ui.toast(r.error, 'error');
          Game.ui.toast('已装备 ' + item.name);
          onChange();
        });
        picker.appendChild(chip);
      });
    } else {
      picker.appendChild(el('p', 'growth-note', '尚未获得星器，精英关与 Boss 关有概率掉落。'));
    }

    artActions.appendChild(btn(rec.artifact ? '更换星器' : '选择星器', '', function () {
      picker.hidden = !picker.hidden;
    }));
    if (rec.artifact) {
      artActions.appendChild(btn('卸下', '', function () {
        Game.growth.equipArtifact(card.id, null);
        Game.ui.toast('已卸下星器');
        onChange();
      }));
    }
    artBlock.appendChild(artActions);
    artBlock.appendChild(picker);
    wrap.appendChild(artBlock);

    return wrap;
  }

  function doLevel(card, times, onChange) {
    var r = Game.growth.levelUp(card.id, times);
    if (!r.ok) return Game.ui.toast(r.error, 'error');
    Game.ui.toast('等级提升 ' + r.levels + ' 级，消耗 ' + r.cost + ' 星火');
    onChange();
  }

  Game.growthView = {
    create: create
  };
})(window.Game = window.Game || {});
