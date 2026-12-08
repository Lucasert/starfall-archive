/* 入口：导航、首页、设置、全局刷新 */
(function (Game) {
  'use strict';

  var ui = Game.ui;
  var CONFIG = Game.CONFIG;
  var state = Game.state;

  var currentView = 'home';
  var lastWallet = null;

  function chip(className, icon, value, name) {
    return (
      '<span class="wallet-chip ' + className + '">' +
        '<span class="icon" aria-hidden="true">' + icon + '</span>' +
        '<span class="value">' + value + '</span>' +
        '<span class="name">' + name + '</span>' +
      '</span>'
    );
  }

  function renderHeader() {
    var wallet = document.getElementById('wallet');
    if (!wallet) return;
    var c = state.data.currency;

    var changed = lastWallet && (lastWallet.tickets !== c.tickets || lastWallet.gems !== c.gems || lastWallet.dust !== c.dust);
    lastWallet = { tickets: c.tickets, gems: c.gems, dust: c.dust };

    wallet.innerHTML =
      chip('', '券', c.tickets, '召唤券') +
      chip('is-gem', '星', c.gems, '星石') +
      chip('is-dust', '尘', c.dust, '星尘');

    if (changed) {
      wallet.querySelectorAll('.wallet-chip').forEach(function (el) {
        el.classList.add('is-pulse');
      });
    }

    var dot = document.getElementById('signin-dot');
    if (dot) dot.hidden = !Game.signin.canClaim();
  }

  function featuredCard() {
    var card = Game.getCard(state.data.featuredId);
    if (card) return card;
    return Game.CARDS[0];
  }

  function renderHome() {
    var view = document.getElementById('view-home');
    if (!view) return;

    var featured = featuredCard();
    var owned = state.ownedDistinctCount();
    var total = Game.CARDS.length;
    var pct = total ? Math.round(owned / total * 100) : 0;
    var s = state.data.signin;

    view.innerHTML =
      '<div class="home-hero panel">' +
        '<div class="hero-copy">' +
          '<span class="tag">本地抽卡 · 收集图鉴</span>' +
          '<h2 class="hero-title">与星辰<br>久别重逢</h2>' +
          '<p class="hero-desc">' + Game.CARDS.length + ' 位来自历史与幻想的身影沉眠于星屑之海。打开网页，签到、召唤、点亮属于你的那本图鉴。</p>' +
          '<div class="hero-actions">' +
            '<button class="btn btn-primary" type="button" data-nav="gacha">前往召唤</button>' +
            '<button class="btn" type="button" data-nav="signin">今日打卡</button>' +
          '</div>' +
        '</div>' +
        '<div class="hero-art">' +
          '<img src="' + ui.card.portraitUrl(featured) + '" alt="' + featured.name + '立绘">' +
          '<div class="fallback">' + featured.name.charAt(0) + '</div>' +
          '<div class="hero-quote">「' + featured.quote + '」<br>—— ' + featured.name + ' · ' + featured.title + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="stat-row">' +
        '<div class="stat-card"><div class="k">图鉴收集</div><div class="v">' + owned + '<small> / ' + total + '（' + pct + '%）</small></div></div>' +
        '<div class="stat-card"><div class="k">累计召唤</div><div class="v">' + state.data.stats.totalPulls + '<small> 次</small></div></div>' +
        '<div class="stat-card"><div class="k">连续签到</div><div class="v">' + s.streak + '<small> 天</small></div></div>' +
        '<div class="stat-card"><div class="k">持有星尘</div><div class="v">' + state.data.currency.dust + '<small> 点</small></div></div>' +
      '</div>' +
      '<div class="quick-grid">' +
        '<button class="quick-card" type="button" data-nav="gacha">' +
          '<span class="quick-icon" aria-hidden="true">✦</span>' +
          '<span><h3>星屑召唤</h3><p>单抽或十连，十连必含 SR 及以上</p></span>' +
          '<span class="arrow" aria-hidden="true">›</span>' +
        '</button>' +
        '<button class="quick-card is-cool" type="button" data-nav="collection">' +
          '<span class="quick-icon" aria-hidden="true">▤</span>' +
          '<span><h3>角色图鉴</h3><p>查看已收集的角色与立绘详情</p></span>' +
          '<span class="arrow" aria-hidden="true">›</span>' +
        '</button>' +
        '<button class="quick-card" type="button" data-nav="signin">' +
          '<span class="quick-icon" aria-hidden="true">✓</span>' +
          '<span><h3>每日打卡</h3><p>' + (Game.signin.canClaim() ? '今日奖励还未领取' : '今日已打卡，明天再来') + '</p></span>' +
          '<span class="arrow" aria-hidden="true">›</span>' +
        '</button>' +
        '<button class="quick-card is-cool" type="button" data-nav="quest">' +
          '<span class="quick-icon" aria-hidden="true">⚔</span>' +
          '<span><h3>星屑闯关</h3><p>编队、养成、挑战 8 章 48 关</p></span>' +
          '<span class="arrow" aria-hidden="true">›</span>' +
        '</button>' +
      '</div>';

    var img = view.querySelector('.hero-art img');
    var art = view.querySelector('.hero-art');
    if (img && art) {
      img.addEventListener('error', function () {
        art.classList.add('is-no-image');
      });
    }
  }

  function renderSettings() {
    var view = document.getElementById('view-settings');
    if (!view) return;

    var c = state.data.currency;
    var reduce = !!state.data.settings.reducedMotion;
    var canExchange = c.dust >= CONFIG.exchange.dustCost;
    var usedCodes = CONFIG.redeemCodes.filter(function (x) {
      return !!state.data.redeemed[x.code];
    }).length;

    view.innerHTML =
      '<div class="section-title"><h2>设置</h2><span class="sub">Settings</span></div>' +
      '<div class="settings-list panel">' +
        '<div class="setting-row">' +
          '<div><h3>星尘兑换</h3><p>当前星尘 ' + c.dust + '，' + CONFIG.exchange.dustCost + ' 星尘可兑换 1 张召唤券</p></div>' +
          '<div class="ctrl"><button class="btn btn-sm" type="button" data-action="exchange"' + (canExchange ? '' : ' disabled') + '>兑换 1 券</button></div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div><h3>兑换码</h3><p>输入兑换码领取召唤券、星石、星尘或角色卡（已兑换 ' + usedCodes + ' / ' + CONFIG.redeemCodes.length + ' 个）</p></div>' +
          '<div class="ctrl redeem-ctrl">' +
            '<input class="input" id="redeem-input" type="text" placeholder="输入兑换码" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="兑换码">' +
            '<button class="btn btn-sm btn-primary" type="button" data-action="redeem">兑换</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div><h3>减弱动效</h3><p>关闭翻牌与光效动画，适合低性能设备</p></div>' +
          '<div class="ctrl"><button class="switch' + (reduce ? ' is-on' : '') + '" type="button" role="switch" aria-checked="' + reduce + '" aria-label="减弱动效" data-action="motion"></button></div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div><h3>测试加券</h3><p>补充 10 张召唤券，方便连续抽卡测试</p></div>' +
          '<div class="ctrl"><button class="btn btn-sm" type="button" data-action="add-tickets">+10 券</button></div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div><h3>测试养成资源</h3><p>补充 10 万星火与 100 星髓，方便体验升级、升星与技能</p></div>' +
          '<div class="ctrl"><button class="btn btn-sm" type="button" data-action="add-growth">+资源</button></div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div><h3>存档导出</h3><p>复制存档 JSON，便于备份或换设备继续</p></div>' +
          '<div class="ctrl"><button class="btn btn-sm" type="button" data-action="export">导出</button></div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div><h3>存档导入</h3><p>粘贴此前导出的 JSON 以恢复进度</p></div>' +
          '<div class="ctrl"><button class="btn btn-sm" type="button" data-action="import">导入</button></div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div><h3>概率公示</h3><p>查看各稀有度概率与保底规则</p></div>' +
          '<div class="ctrl"><button class="btn btn-sm" type="button" data-action="odds">查看</button></div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div><h3>清空存档</h3><p>删除全部进度与图鉴，不可撤销</p></div>' +
          '<div class="ctrl"><button class="btn btn-sm btn-danger" type="button" data-action="reset">清空</button></div>' +
        '</div>' +
      '</div>' +
      '<div class="about-block">' +
        '<b>' + CONFIG.gameName + '</b> · v' + CONFIG.version + '<br>' +
        '本地静态网页游戏，无联网、无账号，进度保存在浏览器 localStorage 中。<br>' +
        '共 ' + Game.CARDS.length + ' 位角色：历史名人 ' + Game.CARDS.filter(function (x) { return x.origin === 'history'; }).length +
        ' 位，虚构角色 ' + Game.CARDS.filter(function (x) { return x.origin === 'fiction'; }).length + ' 位。' +
      '</div>';

    bindSettings(view);
  }

  function bindSettings(view) {
    var exchange = view.querySelector('[data-action="exchange"]');
    if (exchange) {
      exchange.addEventListener('click', function () {
        var res = state.exchangeDust();
        if (!res.ok) {
          ui.toast(res.error, 'error');
          return;
        }
        ui.toast('兑换成功，获得 1 张召唤券');
        refresh();
      });
    }

    var redeemBtn = view.querySelector('[data-action="redeem"]');
    var redeemInput = view.querySelector('#redeem-input');

    function doRedeem() {
      var res = state.redeemCode(redeemInput.value);
      if (!res.ok) {
        ui.toast(res.error, 'error');
        return;
      }
      var r = res.reward;
      var parts = [];
      if (r.tickets) parts.push('召唤券 ×' + r.tickets);
      if (r.gems) parts.push('星石 ×' + r.gems);
      if (r.dust) parts.push('星尘 ×' + r.dust);
      if (r.srTickets) parts.push('稀有券 ×' + r.srTickets);
      if (res.cards && res.cards.length) {
        parts.push('角色卡 ' + res.cards.map(function (card) { return '「' + card.name + '」'; }).join('、'));
      }
      ui.toast('兑换成功：' + parts.join('，'));
      redeemInput.value = '';
      refresh();
    }

    if (redeemBtn) redeemBtn.addEventListener('click', doRedeem);
    if (redeemInput) {
      redeemInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') doRedeem();
      });
    }

    var addTickets = view.querySelector('[data-action="add-tickets"]');
    if (addTickets) {
      addTickets.addEventListener('click', function () {
        state.addCurrency({ tickets: 10 });
        state.commit();
        ui.toast('已补充 10 张召唤券');
        refresh();
      });
    }

    var addGrowth = view.querySelector('[data-action="add-growth"]');
    if (addGrowth) {
      addGrowth.addEventListener('click', function () {
        state.addCurrency({ xp: 100000, essence: 100 });
        state.commit();
        ui.toast('已补充 10 万星火与 100 星髓');
        refresh();
      });
    }

    var motion = view.querySelector('[data-action="motion"]');
    if (motion) {
      motion.addEventListener('click', function () {
        state.setReducedMotion(!state.data.settings.reducedMotion);
        refresh();
      });
    }

    var odds = view.querySelector('[data-action="odds"]');
    if (odds) odds.addEventListener('click', ui.gachaView.showOdds);

    var exp = view.querySelector('[data-action="export"]');
    if (exp) exp.addEventListener('click', openExport);

    var imp = view.querySelector('[data-action="import"]');
    if (imp) imp.addEventListener('click', openImport);

    var reset = view.querySelector('[data-action="reset"]');
    if (reset) {
      reset.addEventListener('click', function () {
        ui.confirm({
          title: '清空存档',
          message: '将删除全部召唤记录、图鉴与资源，且无法恢复。确定继续吗？',
          confirmText: '确认清空',
          danger: true,
          onConfirm: function () {
            state.reset();
            lastWallet = null;
            ui.toast('存档已清空，一切重新开始');
            refresh();
          }
        });
      });
    }
  }

  function openExport() {
    var wrap = document.createElement('div');
    wrap.innerHTML =
      '<h3 class="modal-title">导出存档</h3>' +
      '<p class="modal-sub">复制下面的 JSON 并妥善保存。</p>' +
      '<label class="form-label" for="export-text">存档内容</label>' +
      '<textarea class="textarea" id="export-text" readonly></textarea>' +
      '<div class="modal-actions">' +
        '<button class="btn" type="button" data-action="download">下载文件</button>' +
        '<button class="btn btn-primary" type="button" data-action="copy">复制 JSON</button>' +
      '</div>';

    var area = wrap.querySelector('#export-text');
    area.value = state.exportData();

    ui.openModal(wrap, { label: '导出存档' });

    wrap.querySelector('[data-action="copy"]').addEventListener('click', function () {
      area.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {
        ok = false;
      }
      if (ok) {
        ui.toast('存档 JSON 已复制');
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(area.value).then(function () {
          ui.toast('存档 JSON 已复制');
        }, function () {
          ui.toast('复制失败，请手动选择文本复制', 'error');
        });
      } else {
        ui.toast('复制失败，请手动选择文本复制', 'error');
      }
    });

    wrap.querySelector('[data-action="download"]').addEventListener('click', function () {
      try {
        var blob = new Blob([area.value], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'stardust-archive-save.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(function () {
          URL.revokeObjectURL(url);
        }, 1000);
        ui.toast('存档文件已下载');
      } catch (e) {
        ui.toast('下载失败，请改用复制', 'error');
      }
    });
  }

  function openImport() {
    var wrap = document.createElement('div');
    wrap.innerHTML =
      '<h3 class="modal-title">导入存档</h3>' +
      '<p class="modal-sub">粘贴导出的 JSON，导入后当前进度将被覆盖。</p>' +
      '<label class="form-label" for="import-text">存档内容</label>' +
      '<textarea class="textarea" id="import-text" placeholder="在此粘贴存档 JSON……"></textarea>' +
      '<div class="modal-actions">' +
        '<button class="btn btn-primary" type="button" data-action="do-import">确认导入</button>' +
      '</div>';

    var area = wrap.querySelector('#import-text');
    ui.openModal(wrap, { label: '导入存档' });

    wrap.querySelector('[data-action="do-import"]').addEventListener('click', function () {
      var parsed = Game.save.importJSON(area.value.trim());
      if (!parsed.ok) {
        ui.toast(parsed.error, 'error');
        return;
      }
      ui.confirm({
        title: '覆盖当前进度？',
        message: '导入的存档将替换当前资源、图鉴与签到记录。',
        confirmText: '确认导入',
        onConfirm: function () {
          state.importData(parsed.data);
          lastWallet = null;
          ui.closeModal();
          ui.toast('存档导入成功');
          refresh();
        }
      });
    });
  }

  function renderView(name) {
    switch (name) {
      case 'home':
        renderHome();
        break;
      case 'gacha':
        ui.gachaView.render();
        break;
      case 'collection':
        ui.collectionView.render();
        break;
      case 'signin':
        ui.signinView.render();
        break;
      case 'quest':
        ui.questView.render();
        break;
      case 'settings':
        renderSettings();
        break;
      default:
        renderHome();
    }
  }

  function navigate(name) {
    var target = document.querySelector('.view[data-view="' + name + '"]');
    if (!target) return;

    currentView = name;
    document.querySelectorAll('.view').forEach(function (v) {
      v.classList.toggle('is-active', v === target);
    });
    document.querySelectorAll('.tab').forEach(function (t) {
      t.classList.toggle('is-active', t.getAttribute('data-nav') === name);
    });

    renderView(name);
    var stage = document.getElementById('stage');
    if (stage) stage.scrollTop = 0;
  }

  function refresh() {
    if (!state.data) return;
    renderHeader();
    renderView(currentView);
  }

  function bindGlobal() {
    document.addEventListener('click', function (e) {
      var navTarget = e.target.closest('[data-nav]');
      if (navTarget && navTarget.closest('.tabbar')) {
        navigate(navTarget.getAttribute('data-nav'));
        return;
      }
      if (navTarget) {
        navigate(navTarget.getAttribute('data-nav'));
      }
    });
  }

  function init() {
    state.init();
    state.onChange = function () {
      renderHeader();
    };

    var warning = document.getElementById('storage-warning');
    if (warning && !Game.save.isPersistent()) {
      warning.hidden = false;
    }

    bindGlobal();
    renderHeader();
    navigate('home');

    /* 控制台概率自检入口 */
    Game.debug = {
      simulate: function (n) {
        var result = Game.gacha.simulate(n || 100000);
        if (console.table) console.table(result.rates);
        console.log('最大 UR 空窗：' + result.maxUrGap + ' 抽；最大 SR+ 空窗：' + result.maxSrGap + ' 抽；SR+ 出率：' + result.srPlusRate + '%');
        return result;
      }
    };

    ui.refresh = refresh;
    ui.navigate = navigate;
  }

  ui.refresh = refresh;
  ui.navigate = navigate;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window.Game = window.Game || {});
