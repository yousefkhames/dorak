/* Dorak core logic. Pure functions, no DOM. Works in browser (window.DorakLogic) and Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DorakLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FREQ = { daily: { times: 7, every: 1 }, weekly: { times: 1, every: 1 }, biweekly: { times: 1, every: 2 }, monthly: { times: 1, every: 4 } };
  var COLORS = ['#FF6B4A', '#2FB594', '#F2B632', '#7B5CFA', '#2E86DE', '#E84393', '#8D6E63', '#1F2A44'];

  function uid(p) { return (p || 'x') + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }

  function parseISO(s) { var a = s.split('-'); return Date.UTC(+a[0], +a[1] - 1, +a[2]); }
  function fmtISO(ms) { var d = new Date(ms); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); }
  function addDays(iso, n) { return fmtISO(parseISO(iso) + n * 86400000); }
  /* start of week containing iso; weekStart: 0=Sun..6=Sat */
  function weekStartOf(iso, weekStart) {
    var dow = new Date(parseISO(iso)).getUTCDay();
    var diff = (dow - weekStart + 7) % 7;
    return addDays(iso, -diff);
  }
  function weeksBetween(a, b) { return Math.round((parseISO(b) - parseISO(a)) / (7 * 86400000)); }

  function newState(lang) {
    return { v: 1, lang: lang || 'ar', theme: 'light', weekStart: 6, housemates: [], chores: [], weeks: {}, created: Date.now() };
  }

  function choreLoad(c) { return c.points * FREQ[c.freq || 'weekly'].times; }

  function sortedWeekKeys(state) { return Object.keys(state.weeks).sort(); }

  /* Totals of assigned load per member from weeks strictly before `before` (ISO) or all if omitted. */
  function totals(state, before) {
    var t = {};
    state.housemates.forEach(function (h) { t[h.id] = h.base || 0; });
    var chores = {}; state.chores.forEach(function (c) { chores[c.id] = c; });
    sortedWeekKeys(state).forEach(function (k) {
      if (before && k >= before) return;
      var w = state.weeks[k];
      Object.keys(w.assign).forEach(function (cid) {
        var mid = w.assign[cid];
        var load = w.loads && w.loads[cid] != null ? w.loads[cid] : (chores[cid] ? choreLoad(chores[cid]) : 0);
        if (t[mid] != null) t[mid] += load;
      });
    });
    return t;
  }

  function lastAppearance(state, cid, before) {
    var keys = sortedWeekKeys(state), last = null;
    keys.forEach(function (k) { if (k < before && state.weeks[k].assign[cid]) last = k; });
    return last;
  }

  function lastAssignee(state, cid, before) {
    var k = lastAppearance(state, cid, before);
    return k ? state.weeks[k].assign[cid] : null;
  }

  /* Which chores are due in a given week. */
  function dueChores(state, weekIso) {
    return state.chores.filter(function (c) {
      if (c.active === false) return false;
      var every = FREQ[c.freq || 'weekly'].every;
      if (every === 1) return true;
      var last = lastAppearance(state, c.id, weekIso);
      if (!last) return true;
      return weeksBetween(last, weekIso) >= every;
    });
  }

  /* Pure: compute assignment for a week. Does not mutate. */
  function computeWeek(state, weekIso, away) {
    away = away || [];
    var present = state.housemates.filter(function (h) { return away.indexOf(h.id) < 0; });
    var base = totals(state, weekIso);
    var due = dueChores(state, weekIso).slice().sort(function (a, b) { return choreLoad(b) - choreLoad(a) || (a.id < b.id ? -1 : 1); });
    var assign = {}, loads = {}, running = {};
    present.forEach(function (h) { running[h.id] = 0; });
    if (!present.length) return { assign: assign, loads: loads, away: away.slice(), done: {}, createdAt: Date.now() };
    due.forEach(function (c) {
      var load = choreLoad(c), prev = lastAssignee(state, c.id, weekIso), best = null, bestScore = Infinity;
      present.forEach(function (h) {
        var score = base[h.id] + running[h.id] + (prev === h.id && present.length > 1 ? load * 0.5 : 0);
        if (score < bestScore - 1e-9) { bestScore = score; best = h; }
      });
      assign[c.id] = best.id; loads[c.id] = load; running[best.id] += load;
    });
    return { assign: assign, loads: loads, away: away.slice(), done: {}, createdAt: Date.now() };
  }

  /* Ensure weeks exist from the first week (or earliest existing) up to weekIso. Returns the week object. */
  function ensureWeek(state, weekIso) {
    if (state.weeks[weekIso]) return state.weeks[weekIso];
    var keys = sortedWeekKeys(state);
    var cur = keys.length ? addDays(keys[keys.length - 1], 7) : weekIso;
    if (cur > weekIso) cur = weekIso; // asking for a week before the first one
    var guard = 0;
    while (cur <= weekIso && guard++ < 120) {
      if (!state.weeks[cur]) state.weeks[cur] = computeWeek(state, cur, []);
      cur = addDays(cur, 7);
    }
    return state.weeks[weekIso];
  }

  /* Rebuild a week (only sensible for current/future). Keeps away list unless provided. */
  function regenerateWeek(state, weekIso, away) {
    var old = state.weeks[weekIso];
    var a = away || (old ? old.away : []);
    delete state.weeks[weekIso];
    // drop later weeks: they depended on this one
    sortedWeekKeys(state).forEach(function (k) { if (k > weekIso) delete state.weeks[k]; });
    state.weeks[weekIso] = computeWeek(state, weekIso, a);
    return state.weeks[weekIso];
  }

  function setAway(state, weekIso, memberId, isAway) {
    var w = ensureWeek(state, weekIso);
    var a = w.away.slice();
    var i = a.indexOf(memberId);
    if (isAway && i < 0) a.push(memberId);
    if (!isAway && i >= 0) a.splice(i, 1);
    if (a.length >= state.housemates.length) return false; // someone must be home
    var doneBackup = w.done;
    var nw = regenerateWeek(state, weekIso, a);
    // keep done marks for chores still assigned to the same person
    Object.keys(doneBackup || {}).forEach(function (cid) { if (doneBackup[cid] && nw.assign[cid] && old(w, cid) === nw.assign[cid]) nw.done[cid] = true; });
    return true;
    function old(wk, cid) { return wk.assign[cid]; }
  }

  function swapChore(state, weekIso, choreId, toMemberId) {
    var w = ensureWeek(state, weekIso);
    if (!w.assign[choreId]) return false;
    w.assign[choreId] = toMemberId;
    delete w.done[choreId];
    // later weeks depend on totals: rebuild them
    sortedWeekKeys(state).forEach(function (k) { if (k > weekIso) delete state.weeks[k]; });
    return true;
  }

  function toggleDone(state, weekIso, choreId) {
    var w = ensureWeek(state, weekIso);
    if (!w.assign[choreId]) return false;
    if (w.done[choreId]) delete w.done[choreId]; else w.done[choreId] = Date.now();
    return !!w.done[choreId];
  }

  function stats(state, uptoIso) {
    var t = totals(state, uptoIso ? addDays(uptoIso, 7) : null);
    var ids = state.housemates.map(function (h) { return h.id; });
    var vals = ids.map(function (i) { return t[i]; });
    var sum = vals.reduce(function (a, b) { return a + b; }, 0);
    var mean = ids.length ? sum / ids.length : 0;
    var variance = ids.length ? vals.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / ids.length : 0;
    var sd = Math.sqrt(variance);
    var score = mean > 0 ? Math.max(0, Math.round(100 - (sd / mean) * 100)) : 100;
    var max = vals.length ? Math.max.apply(null, vals) : 0, min = vals.length ? Math.min.apply(null, vals) : 0;
    return { totals: t, mean: mean, sd: sd, score: score, spread: max - min, sum: sum };
  }

  /* per-member: done / assigned, over all weeks that are before currentWeek or include it */
  function completion(state, memberId) {
    var assigned = 0, done = 0;
    sortedWeekKeys(state).forEach(function (k) {
      var w = state.weeks[k];
      Object.keys(w.assign).forEach(function (cid) { if (w.assign[cid] === memberId) { assigned++; if (w.done[cid]) done++; } });
    });
    return { assigned: assigned, done: done, rate: assigned ? Math.round(done / assigned * 100) : 0 };
  }

  /* consecutive finished weeks (ending at weeks before currentWeek) where member did all their chores */
  function streak(state, memberId, currentWeek) {
    var keys = sortedWeekKeys(state).filter(function (k) { return k < currentWeek; }).reverse();
    var n = 0;
    for (var i = 0; i < keys.length; i++) {
      var w = state.weeks[keys[i]], mine = Object.keys(w.assign).filter(function (c) { return w.assign[c] === memberId; });
      if (!mine.length) { if (w.away.indexOf(memberId) >= 0) continue; break; }
      if (mine.every(function (c) { return w.done[c]; })) n++; else break;
    }
    return n;
  }

  function addHousemate(state, name, color) {
    var t = totals(state);
    var ids = state.housemates.map(function (h) { return t[h.id]; });
    var avg = ids.length ? ids.reduce(function (a, b) { return a + b; }, 0) / ids.length : 0;
    var used = state.housemates.map(function (h) { return h.color; });
    var col = color || COLORS.filter(function (c) { return used.indexOf(c) < 0; })[0] || COLORS[state.housemates.length % COLORS.length];
    var h = { id: uid('m'), name: String(name).trim().slice(0, 24), color: col, base: Math.round(avg * 10) / 10 }; // new housemate starts at the average: no catch-up debt
    state.housemates.push(h);
    return h;
  }

  function removeHousemate(state, id) {
    state.housemates = state.housemates.filter(function (h) { return h.id !== id; });
    Object.keys(state.weeks).forEach(function (k) {
      var w = state.weeks[k];
      Object.keys(w.assign).forEach(function (c) { if (w.assign[c] === id) { delete w.assign[c]; delete w.done[c]; delete w.loads[c]; } });
      w.away = w.away.filter(function (x) { return x !== id; });
    });
  }

  function addChore(state, o) {
    var c = { id: uid('c'), name: String(o.name).trim().slice(0, 40), emoji: o.emoji || '🧹', points: Math.min(5, Math.max(1, +o.points || 1)), freq: FREQ[o.freq] ? o.freq : 'weekly', active: true };
    state.chores.push(c);
    return c;
  }

  function removeChore(state, id) {
    state.chores = state.chores.filter(function (c) { return c.id !== id; });
    Object.keys(state.weeks).forEach(function (k) { var w = state.weeks[k]; delete w.assign[id]; delete w.done[id]; delete w.loads[id]; });
  }

  /* Assign chores that exist but are missing from the current week (e.g. added mid-week). */
  function fillMissing(state, weekIso) {
    var w = ensureWeek(state, weekIso);
    var due = dueChores(state, weekIso).filter(function (c) { return !w.assign[c.id]; });
    if (!due.length) return 0;
    var present = state.housemates.filter(function (h) { return w.away.indexOf(h.id) < 0; });
    if (!present.length) return 0;
    var t = totals(state, weekIso), run = {};
    present.forEach(function (h) { run[h.id] = 0; });
    Object.keys(w.assign).forEach(function (c) { if (run[w.assign[c]] != null) run[w.assign[c]] += w.loads[c] || 0; });
    due.sort(function (a, b) { return choreLoad(b) - choreLoad(a); }).forEach(function (c) {
      var best = null, bs = Infinity;
      present.forEach(function (h) { var s = t[h.id] + run[h.id]; if (s < bs - 1e-9) { bs = s; best = h; } });
      w.assign[c.id] = best.id; w.loads[c.id] = choreLoad(c); run[best.id] += choreLoad(c);
    });
    return due.length;
  }

  function validateImport(obj) {
    if (!obj || typeof obj !== 'object') return false;
    if (!Array.isArray(obj.housemates) || !Array.isArray(obj.chores) || typeof obj.weeks !== 'object' || obj.weeks === null) return false;
    var ok = obj.housemates.every(function (h) { return h && typeof h.id === 'string' && typeof h.name === 'string'; }) &&
      obj.chores.every(function (c) { return c && typeof c.id === 'string' && typeof c.name === 'string' && typeof c.points === 'number'; });
    if (!ok) return false;
    return Object.keys(obj.weeks).every(function (k) { var w = obj.weeks[k]; return /^\d{4}-\d{2}-\d{2}$/.test(k) && w && typeof w.assign === 'object' && w.assign && typeof w.done === 'object' && w.done && Array.isArray(w.away); });
  }

  function shareText(state, weekIso, lang, labels) {
    var w = ensureWeek(state, weekIso);
    var by = {};
    state.housemates.forEach(function (h) { by[h.id] = []; });
    state.chores.forEach(function (c) { var m = w.assign[c.id]; if (m && by[m]) by[m].push(c.emoji + ' ' + c.name + (w.done[c.id] ? ' ✅' : '')); });
    var lines = [labels.title + ' ' + weekIso + ' → ' + addDays(weekIso, 6)];
    state.housemates.forEach(function (h) {
      if (w.away.indexOf(h.id) >= 0) lines.push('\n' + h.name + ': ' + labels.away);
      else lines.push('\n' + h.name + ':' + (by[h.id].length ? '\n' + by[h.id].map(function (x) { return '• ' + x; }).join('\n') : ' —'));
    });
    return lines.join('\n');
  }

  return { FREQ: FREQ, COLORS: COLORS, uid: uid, parseISO: parseISO, fmtISO: fmtISO, addDays: addDays, weekStartOf: weekStartOf, weeksBetween: weeksBetween,
    newState: newState, choreLoad: choreLoad, totals: totals, dueChores: dueChores, computeWeek: computeWeek, ensureWeek: ensureWeek, regenerateWeek: regenerateWeek,
    setAway: setAway, swapChore: swapChore, toggleDone: toggleDone, stats: stats, completion: completion, streak: streak, addHousemate: addHousemate,
    removeHousemate: removeHousemate, addChore: addChore, removeChore: removeChore, fillMissing: fillMissing, validateImport: validateImport, shareText: shareText, sortedWeekKeys: sortedWeekKeys };
});
