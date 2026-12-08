/* 章节与 48 关数据 */
(function (Game) {
  'use strict';

  var CHAPTERS = [
    { key: 1, name: '森语边境', main: 'forest', sub: 'sea', start: 1100, end: 1800, boss: '千年树妖',
      desc: '雾气压低树梢，菌群在腐叶间呼吸。边境的古老守望者，正等待第一位闯入者。' },
    { key: 2, name: '雷鸣荒原', main: 'thunder', sub: 'forest', start: 1950, end: 2750, boss: '雷霆泰坦',
      desc: '焦土之上，雷云整日不散。每一道落雷都在提醒：这里曾是巨人的战场。' },
    { key: 3, name: '潮汐深渊', main: 'sea', sub: 'wind', start: 2900, end: 3700, boss: '沉海古龙',
      desc: '海面之下，光被压成细线。沉睡的古龙翻一次身，整片海域便改一次潮向。' },
    { key: 4, name: '风暴之眼', main: 'wind', sub: 'star', start: 3850, end: 4700, boss: '风暴之王',
      desc: '越靠近风暴中心，风反而越安静。王座悬在云层之上，俯瞰所有被吹散的航路。' },
    { key: 5, name: '星骸回廊', main: 'star', sub: 'moon', start: 4850, end: 5750, boss: '蚀星虫母',
      desc: '坠落的星骸排成走廊，虫母在星核深处筑巢，把光一点点啃成尘埃。' },
    { key: 6, name: '永夜月宫', main: 'moon', sub: 'sun', start: 5900, end: 6850, boss: '缚月之影',
      desc: '月亮被影子捆住，宫阙永远停在午夜。这里没有日出，只有被反复推迟的黎明。' },
    { key: 7, name: '烈日王座', main: 'sun', sub: 'thunder', start: 7000, end: 8100, boss: '灰烬巨像',
      desc: '太阳近得像一枚烙铁，王座由烧尽的王冠铸成。巨像坐在光里，等一场迟来的雪。' },
    { key: 8, name: '星屑终焉', main: null, sub: null, start: 8300, end: 9900, boss: '星屑吞噬者',
      desc: '所有属性的星屑汇成漩涡。路的尽头，吞噬者正把最后一颗星含在口中。' }
  ];

  var POOL = {
    sun:     { a: 'ember-fox',    b: 'dawn-deer',   boss: 'boss-ember-colossus' },
    moon:    { a: 'shadow-wolf',  b: 'nightmare-moth', boss: 'boss-moon-binder' },
    star:    { a: 'star-fish',    b: 'star-puppet', boss: 'boss-star-mother' },
    wind:    { a: 'wind-falcon',  b: 'chime-bird',  boss: 'boss-storm-king' },
    sea:     { a: 'tide-jelly',   b: 'abyss-scale', boss: 'boss-sea-dragon' },
    thunder: { a: 'arc-spider',   b: 'thunder-rhino', boss: 'boss-thunder-titan' },
    forest:  { a: 'spore-fungus', b: 'thorn-treant', boss: 'boss-ancient-tree' }
  };

  var RING = Game.CLASS_ORDER;

  function roundTen(n) {
    return Math.round(n / 10) * 10;
  }

  function stageType(index) {
    if (index === 3) return 'elite';
    if (index === 6) return 'boss';
    return 'normal';
  }

  function compose(chapterKey, index, mainCls, subCls) {
    if (chapterKey === 8 && index === 6) {
      return [
        { id: 'boss-stardust-eater', share: 0.5 },
        { id: 'boss-thunder-titan', share: 0.25 },
        { id: 'boss-moon-binder', share: 0.25 }
      ];
    }
    var m = POOL[mainCls];
    var s = POOL[subCls] || POOL[mainCls];
    var type = stageType(index);

    if (type === 'boss') {
      return [
        { id: m.boss, share: 0.5 },
        { id: m.b, share: 0.25 },
        { id: s.a, share: 0.25 }
      ];
    }
    if (type === 'elite') {
      return [
        { id: m.a, share: 0.4 },
        { id: m.b, share: 0.3 },
        { id: s.b, share: 0.3 }
      ];
    }
    if (index % 2 === 1) {
      return [
        { id: m.a, share: 0.4 },
        { id: m.b, share: 0.3 },
        { id: s.a, share: 0.3 }
      ];
    }
    return [
      { id: m.a, share: 0.4 },
      { id: s.a, share: 0.3 },
      { id: s.b, share: 0.3 }
    ];
  }

  var STAGES = [];
  CHAPTERS.forEach(function (chapter) {
    for (var i = 1; i <= 6; i++) {
      var mainCls = chapter.main;
      var subCls = chapter.sub;
      if (chapter.key === 8) {
        mainCls = RING[(i - 1) % RING.length];
        subCls = RING[i % RING.length];
      }
      var recPower = chapter.start + (chapter.end - chapter.start) * (i - 1) / 5;
      var type = stageType(i);
      STAGES.push({
        id: chapter.key + '-' + i,
        chapter: chapter.key,
        index: i,
        name: chapter.name + ' · ' + i,
        chapterName: chapter.name,
        type: type,
        typeLabel: type === 'boss' ? 'Boss' : type === 'elite' ? '精英' : '普通',
        mainCls: mainCls,
        subCls: subCls,
        recPower: roundTen(recPower),
        enemies: compose(chapter.key, i, mainCls, subCls)
      });
    }
  });

  var STAGE_BY_ID = {};
  STAGES.forEach(function (stage) {
    STAGE_BY_ID[stage.id] = stage;
  });

  Game.CHAPTERS = CHAPTERS;
  Game.STAGES = STAGES;
  Game.STAGE_BY_ID = STAGE_BY_ID;
  Game.getStage = function (id) {
    return STAGE_BY_ID[id] || null;
  };
  Game.chapterStages = function (chapterKey) {
    return STAGES.filter(function (s) { return s.chapter === chapterKey; });
  };
})(window.Game = window.Game || {});
