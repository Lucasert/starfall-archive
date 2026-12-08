/* 召唤页与抽卡演出 */
(function (Game) {
  'use strict';

  var ui = Game.ui;
  var CONFIG = Game.CONFIG;
  var state = Game.state;
  var timers = [];

  /* 各稀有度登场特效配置：tier 控制光晕强度，mode 控制粒子运动方式 */
  var FX = {
    diamond:{ tier: 5, mode: 'burst',   count: 30 },
    ur:     { tier: 4, mode: 'burst',   count: 18 },
    ssr:    { tier: 3, mode: 'burst',   count: 14 },
    sr:     { tier: 2, mode: 'orbit',   count: 10 },
    red:    { tier: 1, mode: 'rise',    count: 8 },
    orange: { tier: 1, mode: 'rise',    count: 7 },
    yellow: { tier: 1, mode: 'twinkle', count: 7 },
    green:  { tier: 1, mode: 'twinkle', count: 6 },
    cyan:   { tier: 1, mode: 'drift',   count: 7 },
    blue:   { tier: 1, mode: 'drift',   count: 6 },
    purple: { tier: 0, mode: 'drift',   count: 4 }
  };

  function buildFx(conf) {
    var wrap = document.createElement('span');
    wrap.className = 'fx-burst';
    wrap.setAttribute('aria-hidden', 'true');

    for (var i = 0; i < conf.count; i++) {
      var dot = document.createElement('i');
      dot.className = 'fx-dot';
      var angle = (i * 137.5) * Math.PI / 180;

      if (conf.mode === 'rise') {
        dot.style.setProperty('--x', Math.round(Math.cos(angle) * 26) + 'px');
        dot.style.setProperty('--sy', Math.round(16 + (i % 5) * 8) + 'px');
        dot.style.setProperty('--rise', '-' + (64 + (i % 4) * 18) + 'px');
      } else if (conf.mode === 'orbit') {
        var orbit = 44 + (i % 3) * 12;
        dot.style.setProperty('--x', Math.round(Math.cos(angle) * orbit) + 'px');
        dot.style.setProperty('--y', Math.round(Math.sin(angle) * orbit) + 'px');
      } else {
        var reach = 26 + (i % 4) * 13 + (conf.tier >= 3 ? 14 : 0);
        dot.style.setProperty('--x', Math.round(Math.cos(angle) * reach) + 'px');
        dot.style.setProperty('--y', Math.round(Math.sin(angle) * reach) + 'px');
      }

      dot.style.setProperty('--d', (i * 58) + 'ms');
      dot.style.setProperty('--s', (2 + (i % 3)) + 'px');
      dot.style.setProperty('--dur', (conf.mode === 'twinkle' ? 820 : 1150) + (i % 4) * 90 + 'ms');
      wrap.appendChild(dot);
    }

    return wrap;
  }

  /* 高稀有度全屏闪光 */
  function flashScreen(overlay, rarity) {
    var cls = rarity === 'diamond' ? 'fx-flash-diamond'
      : rarity === 'ur' ? 'fx-flash-ur'
      : rarity === 'ssr' ? 'fx-flash-ssr' : '';
    if (!cls) return;
    overlay.classList.remove('fx-flash-diamond', 'fx-flash-ur', 'fx-flash-ssr');
    void overlay.offsetWidth;
    overlay.classList.add(cls);
    timers.push(window.setTimeout(function () {
      overlay.classList.remove(cls);
    }, 1400));
  }

  function clearTimers() {
    timers.forEach(function (t) {
      window.clearTimeout(t);
    });
    timers = [];
  }

  function featuredCards() {
    var list = [];
    CONFIG.featuredIds.forEach(function (id) {
      var card = Game.getCard(id);
      if (card) list.push(card);
    });
    return list;
  }

  function pityHtml() {
    var p = state.data.pity;
    var urPct = Math.min(100, p.ur / CONFIG.pity.hardUr * 100);
    var srPct = Math.min(100, p.sr / CONFIG.pity.srGuarantee * 100);
    var urLeft = Math.max(0, CONFIG.pity.hardUr - p.ur);
    var srLeft = Math.max(0, CONFIG.pity.srGuarantee - p.sr);
    return (
      '<div class="pity-item">' +
        '<div class="pity-head"><span>UR 保底进度</span><b>' + p.ur + ' / ' + CONFIG.pity.hardUr + '</b></div>' +
        '<div class="pity-bar"><span style="width:' + urPct + '%"></span></div>' +
        '<div class="pity-head"><span>距必出 UR 还剩 ' + urLeft + ' 抽</span><span>软保底 ' + CONFIG.pity.softStart + ' 抽起</span></div>' +
      '</div>' +
      '<div class="pity-item is-sr">' +
        '<div class="pity-head"><span>SR+ 保底进度</span><b>' + p.sr + ' / ' + CONFIG.pity.srGuarantee + '</b></div>' +
        '<div class="pity-bar"><span style="width:' + srPct + '%"></span></div>' +
        '<div class="pity-head"><span>距必出 SR+ 还剩 ' + srLeft + ' 抽</span><span>十连必含 SR+</span></div>' +
      '</div>'
    );
  }

  function render() {
    var view = document.getElementById('view-gacha');
    if (!view) return;

    var cards = featuredCards();
    var artHtml = cards.map(function (card, i) {
      var tilt = (i - (cards.length - 1) / 2) * 6;
      return (
        '<figure style="--tilt:' + tilt + 'deg" aria-hidden="true">' +
          '<img src="' + ui.card.portraitUrl(card) + '" alt="" onerror="this.parentNode.classList.add(\'is-no-image\')">' +
          '<div class="fallback">' + card.name.charAt(0) + '</div>' +
        '</figure>'
      );
    }).join('');

    var c = state.data.currency;
    var srTicketHtml = c.srTickets > 0
      ? '<button class="btn btn-secondary" type="button" data-action="sr-ticket" style="grid-column:1/-1">' +
          '使用稀有召唤券 ×' + c.srTickets + '（必出 SR 及以上）</button>'
      : '';

    view.innerHTML =
      '<div class="pool-banner panel">' +
        '<div class="pool-copy">' +
          '<span class="tag">星屑降临 · 常驻</span>' +
          '<h2 class="pool-title">与星辰相逢</h2>' +
          '<p class="pool-desc">' + Game.CARDS.length + ' 位来自历史与幻想的身影，在星屑之海中等待回应。每一次召唤，都是一次久别重逢。</p>' +
          '<button class="link-btn" type="button" data-action="odds">查看概率公示</button>' +
        '</div>' +
        '<div class="pool-art">' + artHtml + '</div>' +
      '</div>' +
      '<div class="pull-actions">' +
        '<button class="btn btn-primary pull-btn" type="button" data-pull="1">单次召唤<small>1 券 / ' + CONFIG.price.gemsPerPull + ' 星石</small></button>' +
        '<button class="btn btn-secondary pull-btn" type="button" data-pull="10">十连召唤<small>10 券 / ' + (CONFIG.price.gemsPerPull * 10) + ' 星石</small></button>' +
        srTicketHtml +
      '</div>' +
      '<div class="pity-panel panel">' + pityHtml() + '</div>' +
      '<p class="gacha-note">重复获得的角色将转化为星尘与升星碎片，100 星尘可在设置页兑换 1 张召唤券。</p>';

    view.querySelectorAll('[data-pull]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        runPull(parseInt(btn.getAttribute('data-pull'), 10));
      });
    });

    var srBtn = view.querySelector('[data-action="sr-ticket"]');
    if (srBtn) {
      srBtn.addEventListener('click', function () {
        var res = Game.gacha.pullSrTicket();
        if (!res.ok) {
          ui.toast(res.error, 'error');
          return;
        }
        openResults(res.results);
      });
    }

    var oddsBtn = view.querySelector('[data-action="odds"]');
    if (oddsBtn) oddsBtn.addEventListener('click', showOdds);
  }

  function runPull(count) {
    var res = Game.gacha.pull(count);
    if (!res.ok) {
      var msg = res.error || '召唤失败';
      if (res.shortageGems) msg += '，还差 ' + res.shortageGems + ' 星石';
      ui.toast(msg, 'error');
      return;
    }
    openResults(res.results);
    if (typeof ui.refresh === 'function') ui.refresh();
  }

  function openResults(results) {
    var overlay = document.getElementById('gacha-overlay');
    if (!overlay) return;

    clearTimers();
    overlay.innerHTML = '';
    overlay.classList.remove('fx-flash-ur', 'fx-flash-ssr');
    overlay.hidden = false;

    var newCount = results.filter(function (r) { return r.isNew; }).length;
    var dustGain = results.reduce(function (sum, r) { return sum + (r.dust || 0); }, 0);
    var shardGain = results.reduce(function (sum, r) { return sum + (r.shards || 0); }, 0);
    var bestIndex = 0;
    var bestOrder = 999;
    results.forEach(function (r, i) {
      var order = Game.R.order(r.rarity);
      if (order < bestOrder) {
        bestOrder = order;
        bestIndex = i;
      }
    });

    var head = document.createElement('div');
    head.className = 'result-head';
    head.innerHTML =
      '<h2>召唤结果</h2>' +
      '<p>' + results.length + ' 次召唤' +
      (newCount > 0 ? ' · 新角色 ' + newCount : '') +
      (dustGain > 0 ? ' · 星尘 +' + dustGain : '') +
      (shardGain > 0 ? ' · 碎片 +' + shardGain : '') + '</p>';

    var grid = document.createElement('div');
    grid.className = 'result-grid';

    var flipCards = [];

    results.forEach(function (result, index) {
      var fx = FX[result.rarity] || FX.purple;
      var flip = document.createElement('div');
      flip.className = 'flip-card rarity-' + result.rarity + ' fx-tier-' + fx.tier + ' fx-mote-' + fx.mode;
      if (Game.R.isSrPlus(result.rarity)) flip.classList.add('is-sr-plus');
      if (result.rarity === 'ur') flip.classList.add('is-ur');
      if (result.rarity === 'diamond') flip.classList.add('is-diamond');
      flip.style.setProperty('--delay', (index * 40) + 'ms');
      flip.appendChild(buildFx(fx));

      var inner = document.createElement('div');
      inner.className = 'flip-inner';

      var front = document.createElement('div');
      front.className = 'flip-face flip-front';

      var back = document.createElement('div');
      back.className = 'flip-face flip-back';
      back.appendChild(ui.card.create(result.card, {
        ownedCount: result.count,
        isNew: result.isNew,
        thumb: false,
        eager: true,
        asLink: false
      }));

      inner.appendChild(front);
      inner.appendChild(back);
      flip.appendChild(inner);
      grid.appendChild(flip);
      flipCards.push(flip);
    });

    var actions = document.createElement('div');
    actions.className = 'result-actions';

    var skip = document.createElement('button');
    skip.type = 'button';
    skip.className = 'btn';
    skip.textContent = '全部展开';

    var done = document.createElement('button');
    done.type = 'button';
    done.className = 'btn btn-primary';
    done.textContent = '收下';

    actions.appendChild(skip);
    actions.appendChild(done);

    overlay.appendChild(head);
    overlay.appendChild(grid);
    overlay.appendChild(actions);

    var revealed = 0;
    var revealedAll = false;

    function revealOne(index) {
      if (index >= flipCards.length) return;
      var el = flipCards[index];
      if (el.classList.contains('is-flipped')) return;
      el.classList.add('is-flipped');
      revealed = index + 1;
      flashScreen(overlay, results[index].rarity);
    }

    function revealAll() {
      if (revealedAll) return;
      var pending = revealed < flipCards.length;
      revealedAll = true;
      clearTimers();
      flipCards.forEach(function (el) {
        el.classList.add('is-flipped');
      });
      skip.disabled = true;
      skip.textContent = '已全部展开';

      /* 提前展开时，用本批最高稀有度补一次闪光 */
      if (pending) {
        var best = results.reduce(function (acc, r) {
          return Game.R.order(r.rarity) < Game.R.order(acc) ? r.rarity : acc;
        }, 'purple');
        flashScreen(overlay, best);
      }
    }

    var base = 420;
    flipCards.forEach(function (_, i) {
      timers.push(window.setTimeout(function () {
        revealOne(i);
      }, base + i * 190));
    });
    timers.push(window.setTimeout(revealAll, base + flipCards.length * 190 + 380));

    skip.addEventListener('click', revealAll);

    done.addEventListener('click', function () {
      clearTimers();
      overlay.hidden = true;
      overlay.innerHTML = '';
      if (typeof ui.refresh === 'function') ui.refresh();
    });

    /* 高稀有度优先吸引注意：轻提示 */
    if (Game.R.isSrPlus(results[bestIndex].rarity)) {
      window.setTimeout(function () {
        if (!overlay.hidden) {
          var bestRarity = results[bestIndex].rarity;
          var bestName = results[bestIndex].card.name;
          ui.toast(bestRarity === 'diamond' ? 'SUPER 钻石降临 · ' + bestName
            : bestRarity === 'ur' ? 'UR 降临 · ' + bestName
            : 'SR 以上出现 · ' + bestName);
        }
      }, base + bestIndex * 190 + 260);
    }
  }

  function showOdds() {
    var rows = CONFIG.rarityOrder.map(function (key) {
      var r = Game.R.get(key);
      return (
        '<tr>' +
          '<td><span class="odds-swatch" style="--rc:' + r.color + '"></span>' + r.label + (r.group === 'common' ? ' · ' + r.name : ' · ' + r.name) + '</td>' +
          '<td>' + r.weight + '%</td>' +
        '</tr>'
      );
    }).join('');

    var html =
      '<h3 class="modal-title">概率公示</h3>' +
      '<p class="modal-sub">单抽与十连共用同一概率表，保底机制按累计抽数计算。</p>' +
      '<table class="odds-table"><thead><tr><th>稀有度</th><th>概率</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="detail-bio" style="margin-top:14px">' +
        '· 连续 ' + CONFIG.pity.hardUr + ' 抽未获得 UR 时，第 ' + CONFIG.pity.hardUr + ' 抽必定为 UR。<br>' +
        '· 第 ' + CONFIG.pity.softStart + ' 抽起 UR 概率逐步提升，提升部分按比例从其他等级扣除。<br>' +
        '· 连续 ' + CONFIG.pity.srGuarantee + ' 抽未获得 SR 及以上时，下一抽必定为 SR 及以上；十连同样保底 SR+。<br>' +
        '· SUPER 钻石「宇宙人」为独立超稀有等级，概率 ' + Game.R.get('diamond').weight + '%，抽中后重置 UR 保底。' +
      '</p>';

    ui.openModal(html, { label: '概率公示' });
  }

  ui.gachaView = {
    render: render,
    showOdds: showOdds,
    openResults: openResults
  };
})(window.Game = window.Game || {});
