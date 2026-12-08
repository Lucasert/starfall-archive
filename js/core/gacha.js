/* 抽卡核心：概率、软硬保底、十连保底、重复转星尘 */
(function (Game) {
  'use strict';

  var CONFIG = Game.CONFIG;
  var R = Game.R;

  function baseUrProb() {
    return CONFIG.rarities.ur.weight / 100;
  }

  function srPlusBaseSum() {
    return (
      CONFIG.rarities.diamond.weight +
      CONFIG.rarities.ur.weight +
      CONFIG.rarities.ssr.weight +
      CONFIG.rarities.sr.weight
    ) / 100;
  }

  /* 按区间累加判定，严格小于，避免浮点边界问题 */
  function pickByWeights(entries, roll) {
    var acc = 0;
    for (var i = 0; i < entries.length; i++) {
      acc += entries[i].w;
      if (roll < acc) return entries[i].key;
    }
    return entries[entries.length - 1].key;
  }

  function rollRarity(pity, forceSrPlus) {
    var hardPity = CONFIG.pity.hardUr;
    var pityCount = pity.ur;

    if (pityCount + 1 >= hardPity) {
      return 'ur';
    }

    var urProb = baseUrProb();
    var softFrom = CONFIG.pity.softStart - 1;
    if (pityCount >= softFrom) {
      urProb = Math.min(0.994, urProb + (pityCount - softFrom + 1) * CONFIG.pity.softStep);
    }

    var roll = Math.random();
    var rest = 1 - urProb;

    if (forceSrPlus) {
      var srSum = srPlusBaseSum();
      var entries = [
        { key: 'diamond', w: rest * (CONFIG.rarities.diamond.weight / 100) / srSum },
        { key: 'ur', w: urProb },
        { key: 'ssr', w: rest * (CONFIG.rarities.ssr.weight / 100) / srSum },
        { key: 'sr', w: rest * (CONFIG.rarities.sr.weight / 100) / srSum }
      ];
      return pickByWeights(entries, roll);
    }

    var baseSum = 1 - baseUrProb();
    var list = [{ key: 'ur', w: urProb }];
    CONFIG.rarityOrder.forEach(function (key) {
      if (key === 'ur') return;
      list.push({ key: key, w: rest * (CONFIG.rarities[key].weight / 100) / baseSum });
    });
    return pickByWeights(list, roll);
  }

  function pickCard(rarity) {
    var pool = Game.CARDS.filter(function (c) {
      return c.rarity === rarity;
    });
    if (!pool.length) pool = Game.CARDS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function isSrPlus(rarity) {
    return R.isSrPlus(rarity);
  }

  function applyPity(pity, rarity) {
    if (rarity === 'ur' || rarity === 'diamond') pity.ur = 0;
    else pity.ur += 1;

    if (isSrPlus(rarity)) pity.sr = 0;
    else pity.sr += 1;
  }

  /* 计算单次/十连的付费组合：优先用券，不足部分用星石 */
  function planPayment(count) {
    var c = Game.state.data.currency;
    var ticketsUsed = Math.min(c.tickets, count);
    var restCount = count - ticketsUsed;
    var gemsUsed = restCount * CONFIG.price.gemsPerPull;
    return {
      ticketsUsed: ticketsUsed,
      gemsUsed: gemsUsed,
      affordable: c.gems >= gemsUsed,
      shortageGems: Math.max(0, gemsUsed - c.gems)
    };
  }

  function drawOnce(opts) {
    var state = Game.state;
    var data = state.data;
    var force = !!(opts && opts.forceSrPlus);
    var rarity = rollRarity(data.pity, force);
    var card = pickCard(rarity);
    var grant = state.grantCard(card);

    applyPity(data.pity, rarity);
    data.stats.totalPulls += 1;
    data.stats.byRarity[rarity] = (data.stats.byRarity[rarity] || 0) + 1;

    return {
      card: card,
      rarity: rarity,
      isNew: grant.isNew,
      dust: grant.dust,
      shards: grant.shards || 0,
      count: grant.count
    };
  }

  function pull(count) {
    var state = Game.state;
    if (count !== 1 && count !== 10) {
      return { ok: false, error: '不支持的抽卡次数' };
    }

    var payment = planPayment(count);
    if (!payment.affordable) {
      return {
        ok: false,
        error: '星石不足',
        shortageGems: payment.shortageGems,
        payment: payment
      };
    }

    state.addCurrency({ tickets: -payment.ticketsUsed, gems: -payment.gemsUsed });

    var results = [];
    var gotSrPlus = false;

    for (var i = 0; i < count; i++) {
      var force = false;

      /* 全局 SR 保底：连续 9 抽未出 SR+ 时，本抽必出 */
      if (state.data.pity.sr >= CONFIG.pity.srGuarantee - 1) {
        force = true;
      }

      /* 十连保底：前 9 抽都没有 SR+ 时，第 10 抽强制 SR+ */
      if (!force && count === 10 && i === count - 1 && !gotSrPlus) {
        force = true;
      }

      var result = drawOnce({ forceSrPlus: force });
      if (isSrPlus(result.rarity)) gotSrPlus = true;
      results.push(result);
    }

    state.commit();

    return {
      ok: true,
      results: results,
      cost: {
        tickets: payment.ticketsUsed,
        gems: payment.gemsUsed
      }
    };
  }

  function pullSrTicket() {
    var state = Game.state;
    if (state.data.currency.srTickets <= 0) {
      return { ok: false, error: '没有稀有召唤券' };
    }
    state.addCurrency({ srTickets: -1 });
    var result = drawOnce({ forceSrPlus: true });
    state.commit();
    return { ok: true, results: [result] };
  }

  /* 概率自检：在独立保底状态下模拟 n 抽（不消耗资源、不写存档） */
  function simulate(n) {
    var pity = { ur: 0, sr: 0 };
    var counts = {};
    var maxUrGap = 0;
    var gap = 0;
    var srPlusMissingRun = 0;
    var maxSrGap = 0;
    var gotSrs = 0;

    CONFIG.rarityOrder.forEach(function (k) {
      counts[k] = 0;
    });

    for (var i = 0; i < n; i++) {
      var force = pity.sr >= CONFIG.pity.srGuarantee - 1;
      var rarity = rollRarity(pity, force);
      counts[rarity] += 1;
      applyPity(pity, rarity);

      if (rarity === 'ur') {
        if (gap > maxUrGap) maxUrGap = gap;
        gap = 0;
      } else {
        gap += 1;
      }

      if (isSrPlus(rarity)) {
        if (srPlusMissingRun > maxSrGap) maxSrGap = srPlusMissingRun;
        srPlusMissingRun = 0;
        gotSrs += 1;
      } else {
        srPlusMissingRun += 1;
      }
    }

    var rates = {};
    CONFIG.rarityOrder.forEach(function (k) {
      rates[k] = +(counts[k] / n * 100).toFixed(3);
    });

    return {
      pulls: n,
      counts: counts,
      rates: rates,
      maxUrGap: maxUrGap,
      maxSrGap: maxSrGap,
      srPlusRate: +(gotSrs / n * 100).toFixed(3)
    };
  }

  Game.gacha = {
    pull: pull,
    pullSrTicket: pullSrTicket,
    planPayment: planPayment,
    rollRarity: rollRarity,
    simulate: simulate,
    isSrPlus: isSrPlus
  };
})(window.Game = window.Game || {});
