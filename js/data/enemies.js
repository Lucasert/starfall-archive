/* 敌人：定位模板与敌人名单 */
(function (Game) {
  'use strict';

  /* 八维：智识 / 体魄 / 魅力 / 意志 / 巧思 / 胆识 / 心性 / 机运 */
  Game.ENEMY_TEMPLATES = {
    guard:   { wis: 50, phy: 92, cha: 50, wil: 88, crf: 45, cou: 60, hrt: 55, lck: 40 },
    assault: { wis: 55, phy: 80, cha: 55, wil: 60, crf: 78, cou: 95, hrt: 45, lck: 72 },
    sage:    { wis: 95, phy: 45, cha: 62, wil: 70, crf: 90, cou: 55, hrt: 50, lck: 50 },
    support: { wis: 62, phy: 52, cha: 88, wil: 65, crf: 58, cou: 45, hrt: 95, lck: 60 }
  };

  var ENEMIES = [
    /* 日 */
    { id: 'ember-fox', name: '焰尾狐', cls: 'sun', role: 'assault' },
    { id: 'dawn-deer', name: '曦光鹿', cls: 'sun', role: 'support' },
    { id: 'boss-ember-colossus', name: '灰烬巨像', cls: 'sun', role: 'guard', boss: true },
    /* 月 */
    { id: 'shadow-wolf', name: '影狼', cls: 'moon', role: 'assault' },
    { id: 'nightmare-moth', name: '梦魇蛾', cls: 'moon', role: 'sage' },
    { id: 'boss-moon-binder', name: '缚月之影', cls: 'moon', role: 'assault', boss: true },
    /* 星 */
    { id: 'star-fish', name: '蚀星飞鱼', cls: 'star', role: 'sage' },
    { id: 'star-puppet', name: '星骸傀儡', cls: 'star', role: 'guard' },
    { id: 'boss-star-mother', name: '蚀星虫母', cls: 'star', role: 'sage', boss: true },
    /* 风 */
    { id: 'wind-falcon', name: '逐风隼', cls: 'wind', role: 'assault' },
    { id: 'chime-bird', name: '风铃鸟', cls: 'wind', role: 'support' },
    { id: 'boss-storm-king', name: '风暴之王', cls: 'wind', role: 'assault', boss: true },
    /* 海 */
    { id: 'tide-jelly', name: '潮汐水母', cls: 'sea', role: 'support' },
    { id: 'abyss-scale', name: '深海鳞虫', cls: 'sea', role: 'guard' },
    { id: 'boss-sea-dragon', name: '沉海古龙', cls: 'sea', role: 'guard', boss: true },
    /* 雷 */
    { id: 'arc-spider', name: '电弧蜘蛛', cls: 'thunder', role: 'assault' },
    { id: 'thunder-rhino', name: '雷角犀', cls: 'thunder', role: 'guard' },
    { id: 'boss-thunder-titan', name: '雷霆泰坦', cls: 'thunder', role: 'guard', boss: true },
    /* 森 */
    { id: 'spore-fungus', name: '孢子菌妖', cls: 'forest', role: 'support' },
    { id: 'thorn-treant', name: '荆棘树人', cls: 'forest', role: 'guard' },
    { id: 'boss-ancient-tree', name: '千年树妖', cls: 'forest', role: 'support', boss: true },
    /* 终章 */
    { id: 'boss-stardust-eater', name: '星屑吞噬者', cls: 'star', role: 'assault', boss: true }
  ];

  var BY_ID = {};
  ENEMIES.forEach(function (enemy) {
    BY_ID[enemy.id] = enemy;
  });

  Game.ENEMIES = ENEMIES;
  Game.ENEMY_BY_ID = BY_ID;
  Game.getEnemy = function (id) {
    return BY_ID[id] || null;
  };
})(window.Game = window.Game || {});
