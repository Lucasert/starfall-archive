/* 每日签到：按本地日期判定，七日循环，断签重置连续天数 */
(function (Game) {
  'use strict';

  var CONFIG = Game.CONFIG;
  var DAY_MS = 24 * 60 * 60 * 1000;

  function pad(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function dateKey(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  function todayKey() {
    return dateKey(new Date());
  }

  function yesterdayKey() {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    return dateKey(d);
  }

  function todayIndex() {
    return Game.state.data.signin.lastDate === todayKey();
  }

  /* 下一次打卡将落在第几天（1-7） */
  function nextDay() {
    var s = Game.state.data.signin;
    if (!s.lastDate) return 1;
    if (todayIndex()) return s.cycleDay;
    if (s.lastDate === yesterdayKey()) {
      return (s.cycleDay % 7) + 1;
    }
    return 1;
  }

  function canClaim() {
    return !todayIndex();
  }

  /* 昨天是否打卡（用于判断连续天数与签到板状态） */
  function isContinuous() {
    return Game.state.data.signin.lastDate === yesterdayKey();
  }

  function claim() {
    if (!canClaim()) {
      return { ok: false, error: '今天已经打过卡啦，明天再来' };
    }
    var state = Game.state;
    var s = state.data.signin;
    var continuous = s.lastDate === yesterdayKey();
    var day = nextDay();
    var reward = CONFIG.signinRewards[day - 1];

    s.streak = continuous ? s.streak + 1 : 1;
    s.cycleDay = day;
    s.lastDate = todayKey();

    state.addCurrency({
      tickets: reward.tickets || 0,
      gems: reward.gems || 0,
      srTickets: reward.srTickets || 0
    });
    state.commit();

    return { ok: true, day: day, reward: reward, streak: s.streak };
  }

  function msUntilReset() {
    var now = new Date();
    var tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return tomorrow.getTime() - now.getTime();
  }

  Game.signin = {
    DAY_MS: DAY_MS,
    todayKey: todayKey,
    nextDay: nextDay,
    canClaim: canClaim,
    isClaimedToday: todayIndex,
    isContinuous: isContinuous,
    claim: claim,
    msUntilReset: msUntilReset
  };
})(window.Game = window.Game || {});
