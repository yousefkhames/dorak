const test = require('node:test'); const assert = require('node:assert');
const L = require('../logic.js');
function house(n = 3) { const s = L.newState('en'); for (let i = 0; i < n; i++) L.addHousemate(s, 'P' + i);
  [['Dishes', 2, 'daily'], ['Bath', 5, 'weekly'], ['Trash', 2, 'weekly'], ['Fridge', 3, 'biweekly'], ['Floors', 4, 'weekly']].forEach(([name, points, freq]) => L.addChore(s, { name, points, freq })); return s; }
test('date helpers', () => {
  assert.equal(L.weekStartOf('2026-11-26', 6), '2026-11-21'); // Thursday -> Saturday
  assert.equal(L.weekStartOf('2026-11-26', 1), '2026-11-23');
  assert.equal(L.weekStartOf('2026-11-21', 6), '2026-11-21');
  assert.equal(L.addDays('2026-12-28', 7), '2027-01-04');
  assert.equal(L.weeksBetween('2026-11-21', '2026-12-05'), 2);
});
test('chore load', () => { assert.equal(L.choreLoad({ points: 2, freq: 'daily' }), 14); assert.equal(L.choreLoad({ points: 3, freq: 'weekly' }), 3); });
test('every due chore is assigned to exactly one present member', () => {
  const s = house(); const w = L.ensureWeek(s, '2026-11-21');
  assert.equal(Object.keys(w.assign).length, 5);
  Object.values(w.assign).forEach(m => assert.ok(s.housemates.some(h => h.id === m)));
});
test('biweekly chore appears every second week only', () => {
  const s = house(); const a = L.ensureWeek(s, '2026-11-21'), b = L.ensureWeek(s, '2026-11-28'), c = L.ensureWeek(s, '2026-12-05');
  const f = s.chores.find(c => c.name === 'Fridge').id;
  assert.ok(a.assign[f]); assert.ok(!b.assign[f]); assert.ok(c.assign[f]);
});
test('long-run fairness stays tight', () => {
  const s = house(3); L.ensureWeek(s, '2026-11-21'); L.ensureWeek(s, L.addDays('2026-11-21', 7 * 51));
  const st = L.stats(s); assert.ok(st.score >= 95, 'score ' + st.score);
  assert.ok(st.spread <= 8, 'spread ' + st.spread);
});
test('fairness with 4 and 5 housemates', () => {
  [2, 4, 5].forEach(n => { const s = house(n); L.ensureWeek(s, '2026-11-21'); L.ensureWeek(s, L.addDays('2026-11-21', 7 * 39)); assert.ok(L.stats(s).score >= 90, n + ':' + L.stats(s).score); });
});
test('same person rarely repeats the same weekly chore', () => {
  const s = house(3); L.ensureWeek(s, L.addDays('2026-11-21', 7 * 11)); const bath = s.chores.find(c => c.name === 'Bath').id;
  const keys = L.sortedWeekKeys(s); let repeats = 0;
  for (let i = 1; i < keys.length; i++) if (s.weeks[keys[i]].assign[bath] === s.weeks[keys[i - 1]].assign[bath]) repeats++;
  assert.ok(repeats <= 2, 'repeats ' + repeats);
});
test('away member gets nothing and load shifts to others', () => {
  const s = house(3); L.ensureWeek(s, '2026-11-21'); const away = s.housemates[0].id;
  assert.ok(L.setAway(s, '2026-11-21', away, true));
  assert.ok(!Object.values(s.weeks['2026-11-21'].assign).includes(away));
  assert.ok(L.setAway(s, '2026-11-21', away, false));
});
test('cannot mark everyone away', () => {
  const s = house(2); L.ensureWeek(s, '2026-11-21'); assert.ok(L.setAway(s, '2026-11-21', s.housemates[0].id, true));
  assert.equal(L.setAway(s, '2026-11-21', s.housemates[1].id, true), false);
});
test('away person catches up less than a debt: next week they are favoured to take heavier load', () => {
  const s = house(3); const p0 = s.housemates[0].id; L.ensureWeek(s, '2026-11-21'); L.setAway(s, '2026-11-21', p0, true);
  const w2 = L.ensureWeek(s, '2026-11-28'); const heavy = s.chores.find(c => c.name === 'Dishes').id;
  assert.equal(w2.assign[heavy], p0);
});
test('swap moves chore, clears done, drops later weeks', () => {
  const s = house(3); const w = L.ensureWeek(s, '2026-11-21'); L.ensureWeek(s, '2026-11-28'); const c = s.chores[1].id; const to = s.housemates.find(h => h.id !== w.assign[c]).id;
  L.toggleDone(s, '2026-11-21', c); assert.ok(L.swapChore(s, '2026-11-21', c, to));
  assert.equal(w.assign[c], to); assert.ok(!w.done[c]); assert.ok(!s.weeks['2026-11-28']);
});
test('toggleDone toggles', () => { const s = house(); L.ensureWeek(s, '2026-11-21'); const c = s.chores[0].id; assert.equal(L.toggleDone(s, '2026-11-21', c), true); assert.equal(L.toggleDone(s, '2026-11-21', c), false); });
test('new housemate starts at the average, no catch-up flood', () => {
  const s = house(3); L.ensureWeek(s, L.addDays('2026-11-21', 7 * 9)); const t0 = L.totals(s); const avg = Object.values(t0).reduce((a, b) => a + b) / 3;
  const m = L.addHousemate(s, 'New'); assert.ok(Math.abs(L.totals(s)[m.id] - avg) < 0.11);
});
test('removing a housemate removes their assignments', () => {
  const s = house(3); L.ensureWeek(s, '2026-11-21'); const id = s.housemates[0].id; L.removeHousemate(s, id);
  Object.values(s.weeks['2026-11-21'].assign).forEach(m => assert.notEqual(m, id));
});
test('fillMissing assigns chores added mid-week to the lightest person', () => {
  const s = house(3); L.ensureWeek(s, '2026-11-21'); const c = L.addChore(s, { name: 'Extra', points: 1, freq: 'weekly' });
  assert.equal(L.fillMissing(s, '2026-11-21'), 1); assert.ok(s.weeks['2026-11-21'].assign[c.id]);
});
test('completion and streak', () => {
  const s = house(3); const w = L.ensureWeek(s, '2026-11-14'); L.ensureWeek(s, '2026-11-21');
  const m = s.housemates[0].id; Object.keys(w.assign).forEach(c => { if (w.assign[c] === m) L.toggleDone(s, '2026-11-14', c); });
  assert.equal(L.completion(s, m).rate > 0, true); assert.equal(L.streak(s, m, '2026-11-21'), 1);
});
test('regenerate drops later weeks and keeps assignment valid', () => {
  const s = house(3); L.ensureWeek(s, '2026-12-05'); L.regenerateWeek(s, '2026-11-28');
  assert.ok(!s.weeks['2026-12-05']); assert.equal(Object.keys(s.weeks['2026-11-28'].assign).length, 5);
});
test('single-housemate house works', () => { const s = house(1); const w = L.ensureWeek(s, '2026-11-21'); assert.equal(Object.keys(w.assign).length, 5); });
test('empty house does not crash', () => { const s = L.newState('en'); L.addChore(s, { name: 'x', points: 1 }); const w = L.ensureWeek(s, '2026-11-21'); assert.deepEqual(w.assign, {}); });
test('validateImport accepts own state, rejects junk', () => {
  const s = house(); L.ensureWeek(s, '2026-11-21'); assert.ok(L.validateImport(JSON.parse(JSON.stringify(s))));
  assert.ok(!L.validateImport(null)); assert.ok(!L.validateImport({ housemates: [], chores: [], weeks: { bad: {} } })); assert.ok(!L.validateImport({ housemates: [{}], chores: [], weeks: {} }));
});
test('share text contains names, chores and ticks', () => {
  const s = house(2); const w = L.ensureWeek(s, '2026-11-21'); L.toggleDone(s, '2026-11-21', s.chores[1].id);
  const tx = L.shareText(s, '2026-11-21', 'en', { title: 'Dorak', away: 'Away' }); assert.match(tx, /P0/); assert.match(tx, /Bath ✅/); assert.match(tx, /2026-11-27/);
});
test('names are trimmed and capped', () => { const s = L.newState('en'); const h = L.addHousemate(s, '   ' + 'x'.repeat(50)); assert.equal(h.name.length, 24); });
test('points clamp 1..5', () => { const s = L.newState('en'); assert.equal(L.addChore(s, { name: 'a', points: 99 }).points, 5); assert.equal(L.addChore(s, { name: 'a', points: -3 }).points, 1); });
