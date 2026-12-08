/* 图鉴页：分组、筛选、收集进度 */
(function (Game) {
  'use strict';

  var ui = Game.ui;
  var CONFIG = Game.CONFIG;
  var state = Game.state;

  var activeFilter = 'all';
  var activeClass = 'all';

  function rarityTitle(key) {
    var r = Game.R.get(key);
    return r.group === 'rare' ? r.label + ' · ' + r.name : '普通 · ' + r.name;
  }

  function matchesFilter(card, owned) {
    if (activeClass !== 'all' && Game.classOf(card).key !== activeClass) return false;
    if (activeFilter === 'owned') return owned;
    if (activeFilter === 'locked') return !owned;
    if (activeFilter === 'all') return true;
    return card.rarity === activeFilter;
  }

  function render() {
    var view = document.getElementById('view-collection');
    if (!view) return;

    var ownedDistinct = state.ownedDistinctCount();
    var total = Game.CARDS.length;
    var pct = total ? ownedDistinct / total * 100 : 0;

    var chips = [
      { key: 'all', label: '全部' },
      { key: 'owned', label: '已获得' },
      { key: 'locked', label: '未获得' }
    ].concat(CONFIG.rarityOrder.map(function (key) {
      var r = Game.R.get(key);
      return { key: key, label: r.group === 'rare' ? r.label : r.name };
    }));

    var chipHtml = chips.map(function (chip) {
      return '<button class="chip' + (activeFilter === chip.key ? ' is-active' : '') +
        '" type="button" data-filter="' + chip.key + '">' + chip.label + '</button>';
    }).join('');

    var classChips = [{ key: 'all', label: '全部属性' }].concat(Game.CLASSES.map(function (cls) {
      return { key: cls.key, label: cls.label, color: cls.color };
    }));
    var classChipHtml = classChips.map(function (chip) {
      var style = chip.color ? ' style="--cls-color:' + chip.color + '"' : '';
      return '<button class="chip chip-cls' + (activeClass === chip.key ? ' is-active' : '') +
        '" type="button" data-class-filter="' + chip.key + '"' + style + '>' + chip.label + '</button>';
    }).join('');

    view.innerHTML =
      '<div class="collection-head">' +
        '<div class="progress-wrap">' +
          '<div class="progress-line"><span>图鉴收集进度</span><span>' + ownedDistinct + ' / ' + total + '</span></div>' +
          '<div class="progress-track"><span style="width:' + pct.toFixed(1) + '%"></span></div>' +
        '</div>' +
        '<span class="tag">共 ' + total + ' 位角色</span>' +
      '</div>' +
      '<div class="filter-row">' + chipHtml + '</div>' +
      '<div class="filter-row filter-row-cls">' + classChipHtml + '</div>';

    var body = document.createElement('div');
    var visibleCount = 0;

    CONFIG.rarityOrder.forEach(function (rarity) {
      var allOfRarity = Game.CARDS.filter(function (card) {
        return card.rarity === rarity;
      });
      var ownedInRarity = allOfRarity.filter(function (card) {
        return state.ownCount(card.id) > 0;
      }).length;

      var cards = allOfRarity.filter(function (card) {
        return matchesFilter(card, state.ownCount(card.id) > 0);
      });
      if (!cards.length) return;

      visibleCount += cards.length;

      var section = document.createElement('section');
      section.className = 'rarity-group rarity-' + rarity;

      var head = document.createElement('div');
      head.className = 'rarity-group-head';
      var titleEl = document.createElement('b');
      titleEl.textContent = rarityTitle(rarity);
      var countEl = document.createElement('span');
      countEl.textContent = '已获得 ' + ownedInRarity + ' / ' + allOfRarity.length;
      head.appendChild(titleEl);
      head.appendChild(countEl);

      var grid = document.createElement('div');
      grid.className = 'card-grid';

      cards.forEach(function (card) {
        var owned = state.ownCount(card.id);
        var locked = owned <= 0;
        grid.appendChild(ui.card.create(card, {
          locked: locked,
          ownedCount: owned,
          thumb: true,
          growth: !locked,
          interactive: !locked
        }));
      });

      section.appendChild(head);
      section.appendChild(grid);
      body.appendChild(section);
    });

    if (visibleCount) {
      view.appendChild(body);
    } else {
      var empty = document.createElement('div');
      empty.className = 'empty-tip';
      empty.textContent = '这个筛选下还没有角色，换个条件看看。';
      view.appendChild(empty);
    }

    view.querySelectorAll('[data-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-filter');
        render();
      });
    });

    view.querySelectorAll('[data-class-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeClass = btn.getAttribute('data-class-filter');
        render();
      });
    });

    view.querySelectorAll('.card.is-locked').forEach(function (cardEl) {
      cardEl.addEventListener('click', function () {
        ui.toast('尚未获得该角色，去召唤看看吧', 'error');
      });
    });
  }

  ui.collectionView = {
    render: render
  };
})(window.Game = window.Game || {});
