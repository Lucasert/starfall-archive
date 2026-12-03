/* 打卡页：七日签到板 */
(function (Game) {
  'use strict';

  var ui = Game.ui;
  var CONFIG = Game.CONFIG;
  var state = Game.state;

  function giftText(reward) {
    var parts = [];
    if (reward.tickets) parts.push('券 ×' + reward.tickets);
    if (reward.gems) parts.push('星石 ×' + reward.gems);
    if (reward.srTickets) parts.push('稀有券 ×' + reward.srTickets);
    return parts;
  }

  function render() {
    var view = document.getElementById('view-signin');
    if (!view) return;

    var s = state.data.signin;
    var claimedToday = Game.signin.isClaimedToday();
    var continuous = Game.signin.isContinuous();
    var todayDay = Game.signin.nextDay();
    var canClaim = Game.signin.canClaim();

    var claimedThrough = 0;
    if (claimedToday) claimedThrough = s.cycleDay;
    else if (continuous && s.cycleDay < 7) claimedThrough = s.cycleDay;

    var daysHtml = CONFIG.signinRewards.map(function (reward) {
      var day = reward.day;
      var cls = 'day-card';
      if (day === 7) cls += ' is-bonus';
      if (day <= claimedThrough) cls += ' is-claimed';
      else if (!claimedToday && day === todayDay) cls += ' is-today';
      else if (day > todayDay && day !== 7) cls += ' is-locked';

      var parts = giftText(reward);
      var main = parts[0] || '';
      var extra = parts.slice(1).join(' · ');

      return (
        '<div class="' + cls + '">' +
          '<span class="day-no">第 ' + day + ' 天' + (day === 7 ? ' · 大奖' : '') + '</span>' +
          '<span class="day-gift">' + main + '<small>' + extra + '</small></span>' +
        '</div>'
      );
    }).join('');

    var streakText = s.streak > 0 ? s.streak : 0;
    var statusText = claimedToday
      ? '今日已打卡 · 明天记得再来'
      : '打卡可领取当天的星屑馈赠';

    view.innerHTML =
      '<div class="signin-panel panel">' +
        '<div class="signin-head">' +
          '<div>' +
            '<h2>每日打卡</h2>' +
            '<p>' + statusText + '</p>' +
          '</div>' +
          '<div class="streak-badge"><b>' + streakText + '</b><span>连续签到天数</span></div>' +
        '</div>' +
        '<div class="signin-grid">' + daysHtml + '</div>' +
        '<div class="signin-actions">' +
          '<button class="btn btn-primary" type="button" data-action="claim"' +
            (canClaim ? '' : ' disabled') + '>' +
            (canClaim ? '打卡领取第 ' + todayDay + ' 天奖励' : '今日已打卡') +
          '</button>' +
          '<span class="hint">每日 00:00 刷新 · 断签后从第 1 天重新开始</span>' +
        '</div>' +
      '</div>' +
      '<p class="gacha-note">连续签到第 7 天可获得稀有召唤券，必定召唤出 SR 及以上角色。</p>';

    var claimBtn = view.querySelector('[data-action="claim"]');
    if (claimBtn) {
      claimBtn.addEventListener('click', function () {
        var res = Game.signin.claim();
        if (!res.ok) {
          ui.toast(res.error, 'error');
          return;
        }
        var reward = res.reward;
        var parts = giftText(reward);
        ui.toast('打卡成功，第 ' + res.day + ' 天：' + parts.join(' · '));
        if (typeof ui.refresh === 'function') ui.refresh();
      });
    }
  }

  ui.signinView = {
    render: render
  };
})(window.Game = window.Game || {});
