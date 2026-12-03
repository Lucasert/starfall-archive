/* 存档层：localStorage 单键存储，失败时降级为内存并提示 */
(function (Game) {
  'use strict';

  var CONFIG = Game.CONFIG;
  var KEY = CONFIG.saveKey;

  var storage = null;
  var storageOk = false;
  var memoryRaw = null;

  function probe() {
    try {
      var s = window.localStorage;
      var probeKey = KEY + '::probe';
      s.setItem(probeKey, '1');
      s.removeItem(probeKey);
      storage = s;
      storageOk = true;
    } catch (e) {
      storage = null;
      storageOk = false;
    }
  }

  probe();

  function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  /* 用默认值补齐缺失字段，同时保留存档中默认结构之外的键（如图鉴 collection 的条目） */
  function mergeDefaults(target, defaults) {
    var out = {};
    var key;
    var hasTarget = isPlainObject(target);

    for (key in defaults) {
      if (!Object.prototype.hasOwnProperty.call(defaults, key)) continue;
      var dv = defaults[key];
      var tv = hasTarget ? target[key] : undefined;
      if (isPlainObject(dv)) {
        out[key] = mergeDefaults(tv, dv);
      } else if (tv === undefined || tv === null) {
        out[key] = Array.isArray(dv) ? dv.slice() : dv;
      } else if (Array.isArray(dv)) {
        out[key] = Array.isArray(tv) ? tv.slice() : dv.slice();
      } else {
        out[key] = tv;
      }
    }

    if (hasTarget) {
      for (key in target) {
        if (!Object.prototype.hasOwnProperty.call(target, key)) continue;
        if (Object.prototype.hasOwnProperty.call(defaults, key)) continue;
        var extra = target[key];
        out[key] = Array.isArray(extra) ? extra.slice() : extra;
      }
    }

    return out;
  }

  function readRaw() {
    if (!storageOk || !storage) return memoryRaw;
    try {
      return storage.getItem(KEY);
    } catch (e) {
      storageOk = false;
      return memoryRaw;
    }
  }

  function load(defaults) {
    var raw = readRaw();
    var parsed = null;
    if (raw) {
      try {
        parsed = JSON.parse(raw);
      } catch (e) {
        parsed = null;
      }
    }
    var data = mergeDefaults(parsed || {}, defaults);
    data.schemaVersion = CONFIG.schemaVersion;
    return data;
  }

  function persist(data) {
    data.updatedAt = Date.now();
    var raw = JSON.stringify(data);
    memoryRaw = raw;
    if (storageOk && storage) {
      try {
        storage.setItem(KEY, raw);
        return true;
      } catch (e) {
        storageOk = false;
        return false;
      }
    }
    return false;
  }

  function clear() {
    memoryRaw = null;
    if (storageOk && storage) {
      try {
        storage.removeItem(KEY);
      } catch (e) {
        storageOk = false;
      }
    }
  }

  function exportJSON(data) {
    return JSON.stringify(data, null, 2);
  }

  function importJSON(text) {
    var parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      return { ok: false, error: '存档内容不是合法的 JSON' };
    }
    if (!isPlainObject(parsed)) {
      return { ok: false, error: '存档格式不正确' };
    }
    if (!parsed.currency || !parsed.collection) {
      return { ok: false, error: '缺少必要的存档字段' };
    }
    return { ok: true, data: parsed };
  }

  Game.save = {
    load: load,
    persist: persist,
    clear: clear,
    exportJSON: exportJSON,
    importJSON: importJSON,
    mergeDefaults: mergeDefaults,
    isPersistent: function () {
      return storageOk;
    }
  };
})(window.Game = window.Game || {});
