/* 卡面渲染与详情弹窗 */
(function (Game) {
  'use strict';

  var ui = Game.ui = Game.ui || {};
  var CONFIG = Game.CONFIG;

  function portraitUrl(card) {
    return CONFIG.portraitDir + card.id + CONFIG.portraitExt;
  }

  function thumbUrl(card) {
    return CONFIG.thumbDir + card.id + CONFIG.thumbExt;
  }

  function enemyThumbUrl(id) {
    return CONFIG.enemyThumbDir + id + CONFIG.enemyExt;
  }

  function rarityBadge(card) {
    var r = Game.R.get(card.rarity);
    return r.group === 'rare' ? r.label : r.name;
  }

  function attachImage(container, src, name, eager) {
    var img = document.createElement('img');
    img.className = 'card-img';
    img.alt = name;
    img.decoding = 'async';
    if (eager) img.loading = 'eager';
    else img.loading = 'lazy';
    img.addEventListener('error', function () {
      container.classList.add('is-no-image');
    });
    img.src = src;
    return img;
  }

  function create(card, options) {
    var opts = options || {};
    var locked = !!opts.locked;
    var useThumb = opts.thumb !== false;
    var el = document.createElement(opts.asLink === false ? 'article' : 'button');
    if (el.tagName === 'BUTTON') el.type = 'button';

    el.className = 'card rarity-' + card.rarity;
    if (locked) el.classList.add('is-locked', 'is-no-image');
    if (opts.isNew) el.classList.add('is-new');

    el.setAttribute(
      'aria-label',
      locked
        ? '尚未获得的 ' + Game.R.label(card.rarity) + ' 角色'
        : card.name + '·' + card.title + '，' + Game.R.label(card.rarity)
    );

    var media = document.createElement('div');
    media.className = 'card-media';

    if (!locked) {
      media.appendChild(attachImage(media, useThumb ? thumbUrl(card) : portraitUrl(card), card.name, opts.eager));
    }

    var fallback = document.createElement('div');
    fallback.className = 'card-fallback';
    fallback.textContent = locked ? '?' : card.name;
    media.appendChild(fallback);

    var shine = document.createElement('div');
    shine.className = 'card-shine';
    media.appendChild(shine);

    var badge = document.createElement('span');
    badge.className = 'card-badge';
    badge.textContent = rarityBadge(card);
    media.appendChild(badge);

    if (!locked && opts.ownedCount > 1) {
      var owned = document.createElement('span');
      owned.className = 'card-owned';
      owned.textContent = '×' + opts.ownedCount;
      media.appendChild(owned);
    }

    if (opts.isNew) {
      var newTag = document.createElement('span');
      newTag.className = 'card-new';
      newTag.textContent = 'NEW';
      media.appendChild(newTag);
    }

    if (!locked) {
      var clsInfo = Game.classOf(card);
      var element = document.createElement('span');
      element.className = 'card-element';
      element.textContent = clsInfo.label;
      element.title = '战斗属性：' + clsInfo.label + '（领域：' + card.element + '）';
      element.style.setProperty('--cls-color', clsInfo.color);
      media.appendChild(element);
    }

    var meta = document.createElement('div');
    meta.className = 'card-meta';
    var nameEl = document.createElement('h3');
    nameEl.className = 'card-name';
    nameEl.textContent = locked ? '？？？' : card.name;
    var titleEl = document.createElement('p');
    titleEl.className = 'card-title';
    titleEl.textContent = locked ? '尚未相遇' : card.title;
    meta.appendChild(nameEl);
    meta.appendChild(titleEl);

    if (!locked && opts.growth) {
      var stats = Game.growth.unitStats(card.id);
      if (stats) {
        var growthEl = document.createElement('p');
        growthEl.className = 'card-growth';
        growthEl.textContent = '★' + stats.star + ' · Lv.' + stats.level + ' · 战力 ' + stats.power;
        meta.appendChild(growthEl);
      }
    }

    el.appendChild(media);
    el.appendChild(meta);

    if (!locked && opts.interactive !== false) {
      el.addEventListener('click', function () {
        openDetail(card);
      });
    }

    return el;
  }

  var STAT_GRADES = [
    { min: 84, label: '传说' },
    { min: 78, label: '顶尖' },
    { min: 70, label: '优秀' },
    { min: 62, label: '良好' },
    { min: 0, label: '普通' }
  ];

  function statValues(card) {
    var stats = card.stats || {};
    return Game.STATS.map(function (s) {
      return { key: s.key, label: s.label, hint: s.hint, value: stats[s.key] || 0 };
    });
  }

  function statAverage(card) {
    var list = statValues(card);
    var total = 0;
    list.forEach(function (s) {
      total += s.value;
    });
    return Math.round(total / list.length);
  }

  function statGrade(score) {
    for (var i = 0; i < STAT_GRADES.length; i++) {
      if (score >= STAT_GRADES[i].min) return STAT_GRADES[i].label;
    }
    return '普通';
  }

  /* 极坐标取点：i 为第几维，value 为 0-100 的数值 */
  function radarPoint(index, value, cx, cy, radius) {
    var angle = (Math.PI * 2 * index) / Game.STATS.length - Math.PI / 2;
    var ratio = value / 100;
    return [cx + Math.cos(angle) * radius * ratio, cy + Math.sin(angle) * radius * ratio];
  }

  function buildRadar(list) {
    var NS = 'http://www.w3.org/2000/svg';
    var SIZE = 260;
    var CX = 130;
    var CY = 130;
    var RADIUS = 80;

    function el(name, attrs) {
      var node = document.createElementNS(NS, name);
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, attrs[k]);
      });
      return node;
    }

    var svg = el('svg', {
      viewBox: '0 0 ' + SIZE + ' ' + SIZE,
      class: 'stat-radar',
      role: 'img',
      'aria-label': '八维能力雷达图'
    });

    /* 四圈网格 */
    [0.25, 0.5, 0.75, 1].forEach(function (ratio) {
      var points = list
        .map(function (s, i) {
          var p = radarPoint(i, ratio * 100, CX, CY, RADIUS);
          return p[0].toFixed(1) + ',' + p[1].toFixed(1);
        })
        .join(' ');
      svg.appendChild(el('polygon', { points: points, class: 'radar-ring' }));
    });

    /* 轴线与维度名 */
    list.forEach(function (s, i) {
      var end = radarPoint(i, 100, CX, CY, RADIUS);
      svg.appendChild(
        el('line', {
          x1: CX,
          y1: CY,
          x2: end[0].toFixed(1),
          y2: end[1].toFixed(1),
          class: 'radar-axis'
        })
      );

      var lp = radarPoint(i, 124, CX, CY, RADIUS);
      var anchor = 'middle';
      if (lp[0] - CX > 6) anchor = 'start';
      else if (lp[0] - CX < -6) anchor = 'end';
      var label = el('text', {
        x: lp[0].toFixed(1),
        y: lp[1].toFixed(1),
        class: 'radar-label',
        'text-anchor': anchor,
        'dominant-baseline': 'middle'
      });
      label.textContent = s.label;
      svg.appendChild(label);
    });

    /* 能力多边形 */
    var shape = el('polygon', {
      points: list
        .map(function (s, i) {
          var p = radarPoint(i, s.value, CX, CY, RADIUS);
          return p[0].toFixed(1) + ',' + p[1].toFixed(1);
        })
        .join(' '),
      class: 'radar-data'
    });
    svg.appendChild(shape);

    list.forEach(function (s, i) {
      var p = radarPoint(i, s.value, CX, CY, RADIUS);
      svg.appendChild(
        el('circle', {
          cx: p[0].toFixed(1),
          cy: p[1].toFixed(1),
          r: 2.6,
          class: 'radar-dot'
        })
      );
    });

    return svg;
  }

  function buildStats(card) {
    if (!Game.STATS || !card.stats) return null;

    var list = statValues(card);
    var score = statAverage(card);

    var section = document.createElement('section');
    section.className = 'detail-stats';

    var head = document.createElement('div');
    head.className = 'detail-stats-head';

    var heading = document.createElement('h4');
    heading.textContent = '八维能力';

    var scoreWrap = document.createElement('span');
    scoreWrap.className = 'abil-score';
    scoreWrap.appendChild(document.createTextNode('综合'));
    var scoreVal = document.createElement('b');
    scoreVal.textContent = String(score);
    scoreWrap.appendChild(scoreVal);
    var grade = document.createElement('em');
    grade.textContent = statGrade(score);
    scoreWrap.appendChild(grade);

    head.appendChild(heading);
    head.appendChild(scoreWrap);

    var body = document.createElement('div');
    body.className = 'detail-stats-body';
    body.appendChild(buildRadar(list));

    var rows = document.createElement('div');
    rows.className = 'abil-list';
    list.forEach(function (s) {
      var row = document.createElement('div');
      row.className = 'abil-row';
      row.title = s.label + '：' + s.hint;

      var label = document.createElement('span');
      label.textContent = s.label;

      var bar = document.createElement('span');
      bar.className = 'abil-bar';
      var fill = document.createElement('i');
      fill.style.width = s.value + '%';
      bar.appendChild(fill);

      var val = document.createElement('b');
      val.textContent = String(s.value);

      row.appendChild(label);
      row.appendChild(bar);
      row.appendChild(val);
      rows.appendChild(row);
    });
    body.appendChild(rows);

    var top = list.slice().sort(function (a, b) {
      return b.value - a.value;
    }).slice(0, 2);

    var strength = document.createElement('p');
    strength.className = 'abil-strength';
    strength.appendChild(document.createTextNode('强项：'));
    top.forEach(function (s, i) {
      if (i > 0) strength.appendChild(document.createTextNode(' · '));
      var strong = document.createElement('b');
      strong.textContent = s.label + ' ' + s.value;
      strength.appendChild(strong);
    });

    section.appendChild(head);
    section.appendChild(body);
    section.appendChild(strength);

    return section;
  }

  function openDetail(card) {
    var R = Game.R.get(card.rarity);
    var owned = Game.state.ownCount(card.id);
    var clsInfo = Game.classOf(card);

    var wrap = document.createElement('div');
    wrap.className = 'detail rarity-' + card.rarity;

    var art = document.createElement('div');
    art.className = 'detail-art';
    var img = document.createElement('img');
    img.alt = card.name;
    img.src = portraitUrl(card);
    img.addEventListener('error', function () {
      art.classList.add('is-no-image');
    });
    var fallback = document.createElement('div');
    fallback.className = 'fallback';
    fallback.textContent = card.name;
    art.appendChild(img);
    art.appendChild(fallback);

    var info = document.createElement('div');
    info.className = 'detail-info';

    var rarity = document.createElement('span');
    rarity.className = 'detail-rarity';
    rarity.textContent = R.label + ' · ' + R.name;

    var name = document.createElement('h3');
    name.className = 'detail-name';
    name.textContent = card.name;

    var title = document.createElement('p');
    title.className = 'detail-title';
    title.textContent = card.title;

    var quote = document.createElement('p');
    quote.className = 'detail-quote';
    quote.textContent = '「' + card.quote + '」';

    var bio = document.createElement('p');
    bio.className = 'detail-bio';
    bio.textContent = card.bio;

    var facts = document.createElement('div');
    facts.className = 'detail-facts';

    function fact(label, value) {
      var el = document.createElement('span');
      el.className = 'fact';
      el.textContent = label;
      var b = document.createElement('b');
      b.textContent = value;
      el.appendChild(b);
      return el;
    }

    facts.appendChild(fact('来源', card.origin === 'history' ? '历史名人' : '虚构角色'));
    facts.appendChild(fact('战斗属性', clsInfo.label));
    facts.appendChild(fact('领域', card.element));
    facts.appendChild(fact('持有', owned > 0 ? owned + ' 张' : '未获得'));

    info.appendChild(rarity);
    info.appendChild(name);
    info.appendChild(title);
    info.appendChild(quote);
    info.appendChild(bio);
    info.appendChild(facts);

    wrap.appendChild(art);
    wrap.appendChild(info);

    var statsSection = buildStats(card);
    if (statsSection) wrap.appendChild(statsSection);

    if (owned > 0 && Game.growthView) {
      var growthSection = Game.growthView.create(card, function () {
        if (Game.ui.collectionView && Game.ui.collectionView.render) {
          Game.ui.collectionView.render();
        }
        openDetail(card);
      });
      if (growthSection) wrap.appendChild(growthSection);
    }

    var panel = document.querySelector('#modal .modal-panel');
    var scrollTop = panel ? panel.scrollTop : 0;
    ui.openModal(wrap, { label: card.name + ' 详情' });
    var nextPanel = document.querySelector('#modal .modal-panel');
    if (nextPanel && scrollTop) nextPanel.scrollTop = scrollTop;
  }

  ui.card = {
    create: create,
    openDetail: openDetail,
    portraitUrl: portraitUrl,
    thumbUrl: thumbUrl,
    enemyThumbUrl: enemyThumbUrl,
    rarityBadge: rarityBadge
  };
})(window.Game = window.Game || {});
