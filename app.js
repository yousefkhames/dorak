(function () {
  'use strict';
  var L = window.DorakLogic, KEY = 'dorak.v1';
  var I = {
    ar: { app: 'دورك', tag: 'توزيع عادل لمهام البيت', week: 'الأسبوع', fair: 'العدل', chores: 'المهام', house: 'البيت', today: 'اليوم', prev: 'السابق', next: 'التالي',
      load: 'حمل الأسبوع', pts: 'نقطة', done: 'تم', of: 'من', away: 'مسافر / غايب', back: 'رجع', swap: 'بدّل', swapTo: 'بدّل مع', regen: 'أعد التوزيع', share: 'شارك واتساب', copy: 'انسخ',
      copied: 'تم النسخ', nothing: 'مفيش مهام لهذا الأسبوع', emptyT: 'ابدأ بيتك', emptyP: 'أضف السكان والمهام وهنوزعها بالعدل، أو جرّب بيت جاهز.', example: 'حمّل بيت تجريبي',
      addMate: 'أضف ساكن', name: 'الاسم', add: 'أضف', remove: 'احذف', addChore: 'أضف مهمة', choreName: 'اسم المهمة', effort: 'الجهد', freq: 'التكرار',
      daily: 'يومي', weekly: 'أسبوعي', biweekly: 'كل أسبوعين', monthly: 'شهري', score: 'درجة العدل', spread: 'الفرق بين الأعلى والأقل', total: 'إجمالي الحمل', rate: 'نسبة الإنجاز', streak: 'أسابيع متتالية',
      history: 'سجل الأسابيع', who: 'الأثقل', weekStart: 'بداية الأسبوع', sat: 'السبت', sun: 'الأحد', mon: 'الاثنين', lang: 'اللغة', theme: 'المظهر', dark: 'داكن', light: 'فاتح',
      export: 'تصدير', import: 'استيراد', reset: 'مسح كل شيء', confirmReset: 'هتمسح كل البيانات من المتصفح ده. متأكد؟', badFile: 'الملف مش صالح', imported: 'تم الاستيراد',
      pause: 'إيقاف', resume: 'تشغيل', needTwo: 'أضف ساكنين ومهمة على الأقل', lastHome: 'لازم يفضل حد في البيت', printq: 'اطبع', mates: 'السكان', allChores: 'كل المهام',
      explain: 'كل مهمة ليها نقاط جهد. الأحمال بتتجمع عبر الأسابيع، والأثقل مهمة بتروح لأقل واحد حمل.', limits: 'البيانات محفوظة في متصفحك فقط ومفيش حساب أو مزامنة.', away2: 'غايب الأسبوع ده', free: 'مفيش مهام', swapped: 'تم التبديل',
      regenDone: 'اتعمل توزيع جديد', cantRegen: 'في مهام اتعملت بالفعل', titleShare: 'دورك الأسبوع', deleteQ: 'تحذف؟', demoReplaceQ: 'ده هيستبدل بيتك الحالي بشقة تجريبية. تكمل؟', noMates: 'لسه مفيش سكان', noChores: 'لسه مفيش مهام', members: 'ساكن' },
    en: { app: 'Dorak', tag: 'Fair chore rotation for housemates', week: 'Week', fair: 'Fairness', chores: 'Chores', house: 'House', today: 'Today', prev: 'Prev', next: 'Next',
      load: 'Week load', pts: 'pts', done: 'done', of: 'of', away: 'Away', back: 'Back', swap: 'Swap', swapTo: 'Swap to', regen: 'Reshuffle', share: 'Share WhatsApp', copy: 'Copy',
      copied: 'Copied', nothing: 'No chores due this week', emptyT: 'Set up your house', emptyP: 'Add housemates and chores and Dorak splits them fairly, or try a ready-made flat.', example: 'Load a demo flat',
      addMate: 'Add housemate', name: 'Name', add: 'Add', remove: 'Remove', addChore: 'Add chore', choreName: 'Chore name', effort: 'Effort', freq: 'Repeats',
      daily: 'Daily', weekly: 'Weekly', biweekly: 'Every 2 weeks', monthly: 'Monthly', score: 'Fairness score', spread: 'Gap, highest to lowest', total: 'Total load', rate: 'Completion', streak: 'Week streak',
      history: 'Week history', who: 'Heaviest', weekStart: 'Week starts on', sat: 'Saturday', sun: 'Sunday', mon: 'Monday', lang: 'Language', theme: 'Theme', dark: 'Dark', light: 'Light',
      export: 'Export', import: 'Import', reset: 'Erase everything', confirmReset: 'This erases all data in this browser. Sure?', badFile: 'That file is not valid', imported: 'Imported',
      pause: 'Pause', resume: 'Resume', needTwo: 'Add at least two housemates and one chore', lastHome: 'Someone has to stay home', printq: 'Print', mates: 'Housemates', allChores: 'All chores',
      explain: 'Every chore has effort points. Loads add up across weeks and the heaviest chore goes to whoever carries the least.', limits: 'Data lives in this browser only. No account, no sync.', away2: 'Away this week', free: 'Nothing assigned', swapped: 'Swapped',
      regenDone: 'Reshuffled', cantRegen: 'Some chores are already done', titleShare: 'Dorak, week of', deleteQ: 'Delete?', demoReplaceQ: 'This replaces your current house with a demo flat. Continue?', noMates: 'No housemates yet', noChores: 'No chores yet', members: 'members' }
  };
  var EMOJI = ['🍽️', '🧹', '🚽', '🗑️', '🧺', '🛒', '🍳', '🪴', '🧽', '🛏️', '🚿', '🐈'];
  var FREQS = ['daily', 'weekly', 'biweekly', 'monthly'];
  var S, view = 'week', weekIso = null, draft = { emoji: EMOJI[0], points: 3, color: null };

  function load() {
    try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && L.validateImport(o)) return o; } catch (e) {}
    var lang = (navigator.language || 'ar').slice(0, 2) === 'en' ? 'en' : 'ar';
    return L.newState(lang);
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function t(k) { return I[S.lang][k] || k; }
  function todayIso() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function curWeek() { return L.weekStartOf(todayIso(), S.weekStart); }
  function mate(id) { return S.housemates.filter(function (h) { return h.id === id; })[0]; }
  function nf(n) { var v = Math.round(n * 10) / 10; return S.lang === 'ar' ? String(v).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }).replace('.', '٫') : String(v); }

  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c != null) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  function toast(m) { var e = document.getElementById('toast'); e.textContent = m; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('show'); }, 1800); }
  function fmtDate(iso) { try { return new Date(L.parseISO(iso)).toLocaleDateString(S.lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }); } catch (e) { return iso; } }
  function commit() { save(); render(); }

  function wheel(week) {
    var tot = {}, sum = 0;
    S.housemates.forEach(function (m) { tot[m.id] = 0; });
    Object.keys(week.assign).forEach(function (c) { var m = week.assign[c]; if (tot[m] != null) { tot[m] += week.loads[c] || 0; sum += week.loads[c] || 0; } });
    var R = 42, C = 2 * Math.PI * R, off = 0, ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('aria-hidden', 'true');
    var bg = document.createElementNS(ns, 'circle'); [['cx', 50], ['cy', 50], ['r', R], ['fill', 'none'], ['stroke', 'rgba(107,115,145,.25)'], ['stroke-width', 14]].forEach(function (p) { bg.setAttribute(p[0], p[1]); }); svg.appendChild(bg);
    if (sum > 0) S.housemates.forEach(function (m) {
      var len = tot[m.id] / sum * C; if (len <= 0) return;
      var c = document.createElementNS(ns, 'circle');
      [['cx', 50], ['cy', 50], ['r', R], ['fill', 'none'], ['stroke', m.color], ['stroke-width', 14], ['stroke-dasharray', Math.max(0, len - 1.2) + ' ' + C], ['stroke-dashoffset', -off]].forEach(function (p) { c.setAttribute(p[0], p[1]); });
      svg.appendChild(c); off += len;
    });
    return svg;
  }

  function weekView() {
    var w = L.ensureWeek(S, weekIso);
    L.fillMissing(S, weekIso);
    var ids = Object.keys(w.assign), doneN = ids.filter(function (c) { return w.done[c]; }).length;
    var pct = ids.length ? Math.round(doneN / ids.length * 100) : 0;
    var isNow = weekIso === curWeek();
    var wrap = h('div', { class: 'grid-wrap' });
    var hero = h('section', { class: 'card hero' }, [
      h('div', { class: 'wheel', role: 'img', 'aria-label': t('load') }, [wheel(w), h('div', { class: 'mid' }, [h('b', { dir: 'ltr', text: pct + '%' }), h('span', { class: 'muted', text: t('done') })])]),
      h('div', { class: 'fair' }, [
        h('div', { class: 'week-nav' }, [
          h('button', { class: 'chip', 'data-act': 'prev', 'aria-label': t('prev'), onclick: function () { weekIso = L.addDays(weekIso, -7); render(); } }, [S.lang === 'ar' ? '→' : '←']),
          h('div', { class: 'range', 'data-testid': 'range', text: fmtDate(weekIso) + ' – ' + fmtDate(L.addDays(weekIso, 6)) }),
          h('button', { class: 'chip', 'data-act': 'next', 'aria-label': t('next'), onclick: function () { weekIso = L.addDays(weekIso, 7); render(); } }, [S.lang === 'ar' ? '←' : '→']),
          h('span', { class: 'spacer' }),
          isNow ? null : h('button', { class: 'chip', onclick: function () { weekIso = curWeek(); render(); }, text: t('today') })
        ]),
        h('div', { class: 'bar', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100 }, [h('i', { style: 'width:' + pct + '%' })]),
        h('div', { class: 'muted', 'data-testid': 'progress', text: nf(doneN) + ' ' + t('of') + ' ' + nf(ids.length) + ' ' + t('done') }),
        h('div', { class: 'row' }, [
          h('button', { class: 'btn small coral', 'data-act': 'share', onclick: shareWeek, text: '↗ ' + t('share') }),
          h('button', { class: 'btn small ghost', 'data-act': 'copy', onclick: copyWeek, text: t('copy') }),
          h('button', { class: 'btn small ghost', 'data-act': 'regen', onclick: regen, text: '↻ ' + t('regen') }),
          h('button', { class: 'btn small ghost', onclick: function () { window.print(); }, text: t('printq') })
        ])
      ])
    ]);
    wrap.appendChild(hero);
    if (!ids.length) wrap.appendChild(h('p', { class: 'card muted', text: t('nothing') }));
    var grid = h('section', { class: 'grid', style: 'margin-top:14px' });
    S.housemates.forEach(function (m) {
      var isAway = w.away.indexOf(m.id) >= 0;
      var mine = S.chores.filter(function (c) { return w.assign[c.id] === m.id; });
      var load = mine.reduce(function (a, c) { return a + (w.loads[c.id] || 0); }, 0);
      var list = h('ul', { class: 'tasks' });
      mine.forEach(function (c) {
        var isDone = !!w.done[c.id];
        var sel = h('select', { class: 'swap', 'aria-label': t('swapTo') + ' (' + c.name + ')', 'data-swap': c.name, onchange: function (e) { if (e.target.value) { L.swapChore(S, weekIso, c.id, e.target.value); toast(t('swapped')); commit(); } } },
          [h('option', { value: '', text: '⇄' })].concat(S.housemates.filter(function (x) { return x.id !== m.id && w.away.indexOf(x.id) < 0; }).map(function (x) { return h('option', { value: x.id, text: x.name }); })));
        sel.style.cssText = 'width:44px;padding:4px';
        list.appendChild(h('li', { class: 'task' + (isDone ? ' done' : ''), 'data-chore': c.name }, [
          h('button', { class: 'tick', 'aria-pressed': isDone, 'aria-label': c.name, onclick: function () { L.toggleDone(S, weekIso, c.id); commit(); } }, [isDone ? '✓' : '']),
          h('span', { class: 'em', text: c.emoji }), h('span', { class: 'nm', text: c.name }), h('span', { class: 'pts', text: nf(w.loads[c.id] || 0) }), sel
        ]));
      });
      grid.appendChild(h('article', { class: 'mag' + (isAway ? ' away' : ''), style: '--c:' + m.color, 'data-mate': m.name }, [
        h('header', null, [h('div', { class: 'avatar', text: [...m.name][0] || '?' }), h('div', null, [h('h3', { text: m.name }), h('div', { class: 'muted', text: isAway ? t('away2') : nf(load) + ' ' + t('pts') })]), h('span', { class: 'spacer' }),
          h('button', { class: 'chip', 'data-away': m.name, onclick: function () { if (!L.setAway(S, weekIso, m.id, !isAway)) toast(t('lastHome')); else commit(); }, text: isAway ? t('back') : '✈️ ' + t('away') })]),
        isAway ? null : (mine.length ? list : h('p', { class: 'muted', text: t('free') }))
      ]));
    });
    wrap.appendChild(grid);
    return wrap;
  }

  function labels() { return { title: t('titleShare'), away: t('away2') }; }
  function weekText() { return L.shareText(S, weekIso, S.lang, labels()); }
  function shareWeek() { window.open('https://wa.me/?text=' + encodeURIComponent(weekText()), '_blank', 'noopener'); }
  function copyWeek() { var tx = weekText(); (navigator.clipboard ? navigator.clipboard.writeText(tx) : Promise.reject()).then(function () { toast(t('copied')); }, function () { var a = h('textarea'); a.value = tx; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); toast(t('copied')); } catch (e) {} a.remove(); }); }
  function regen() {
    var w = S.weeks[weekIso];
    if (w && Object.keys(w.done).length) { toast(t('cantRegen')); return; }
    L.regenerateWeek(S, weekIso); toast(t('regenDone')); commit();
  }

  function fairView() {
    var st = L.stats(S, weekIso);
    var max = Math.max.apply(null, S.housemates.map(function (m) { return st.totals[m.id]; }).concat([1]));
    var wrap = h('div', { class: 'fair' });
    wrap.appendChild(h('section', { class: 'card' }, [
      h('div', { class: 'row' }, [h('div', null, [h('div', { class: 'muted', text: t('score') }), h('div', { class: 'score', 'data-testid': 'score', text: nf(st.score) })]),
        h('div', { class: 'stats spacer' }, [h('div', { class: 'stat' }, [h('span', { class: 'muted', text: t('spread') }), h('b', { text: nf(st.spread) })]), h('div', { class: 'stat' }, [h('span', { class: 'muted', text: t('total') }), h('b', { text: nf(st.sum) })])])]),
      h('p', { class: 'muted', text: t('explain') })
    ]));
    var bars = h('section', { class: 'card fair' }, [h('h2', { text: t('fair') })]);
    S.housemates.forEach(function (m) {
      var c = L.completion(S, m.id), sk = L.streak(S, m.id, curWeek());
      bars.appendChild(h('div', null, [
        h('div', { class: 'fbar', style: '--c:' + m.color }, [h('b', { text: m.name }), h('div', { class: 'track' }, [h('i', { style: 'width:' + (st.totals[m.id] / max * 100) + '%' })]), h('span', { text: nf(st.totals[m.id]) })]),
        h('div', { class: 'muted', style: 'margin-inline-start:98px', text: t('rate') + ' ' + nf(c.rate) + '%  ·  🔥 ' + nf(sk) + ' ' + t('streak') })
      ]));
    });
    wrap.appendChild(bars);
    var keys = L.sortedWeekKeys(S).reverse().slice(0, 12);
    var tb = h('table', null, [h('thead', null, [h('tr', null, [h('th', { text: t('week') }), h('th', { text: t('who') }), h('th', { text: t('done') })])])]);
    var body = h('tbody');
    keys.forEach(function (k) {
      var w = S.weeks[k], ids = Object.keys(w.assign), best = null, bl = -1;
      var per = {}; ids.forEach(function (c) { per[w.assign[c]] = (per[w.assign[c]] || 0) + (w.loads[c] || 0); });
      Object.keys(per).forEach(function (m) { if (per[m] > bl) { bl = per[m]; best = mate(m); } });
      body.appendChild(h('tr', null, [h('td', { text: fmtDate(k) }), h('td', null, [best ? h('span', { class: 'dot', style: '--c:' + best.color }) : null, best ? best.name + ' (' + nf(bl) + ')' : '—']), h('td', { text: nf(ids.filter(function (c) { return w.done[c]; }).length) + '/' + nf(ids.length) })]));
    });
    tb.appendChild(body);
    wrap.appendChild(h('section', { class: 'card' }, [h('h2', { text: t('history') }), keys.length ? tb : h('p', { class: 'muted', text: t('nothing') })]));
    return wrap;
  }

  function choresView() {
    var wrap = h('div', { class: 'fair' });
    var name = h('input', { type: 'text', id: 'chore-name', maxlength: 40, placeholder: t('choreName'), 'aria-label': t('choreName') });
    var freq = h('select', { id: 'chore-freq', 'aria-label': t('freq') }, FREQS.map(function (f) { return h('option', { value: f, text: t(f), selected: f === 'weekly' }); }));
    var pts = h('input', { type: 'range', min: 1, max: 5, value: draft.points, id: 'chore-pts', 'aria-label': t('effort') });
    var ptsLbl = h('b', { text: nf(draft.points) });
    pts.addEventListener('input', function () { draft.points = +pts.value; ptsLbl.textContent = nf(draft.points); });
    var picks = h('div', { class: 'emoji-pick' }, EMOJI.map(function (e) { return h('button', { type: 'button', 'aria-pressed': e === draft.emoji, text: e, onclick: function (ev) { draft.emoji = e; picks.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b === ev.currentTarget); }); } }); }));
    function submit(e) { e.preventDefault(); if (!name.value.trim()) return; L.addChore(S, { name: name.value, emoji: draft.emoji, points: pts.value, freq: freq.value }); commit(); var n = document.getElementById('chore-name'); if (n) n.focus(); }
    wrap.appendChild(h('section', { class: 'card' }, [h('h2', { text: t('addChore') }), h('form', { class: 'form', id: 'chore-form', onsubmit: submit }, [name, picks,
      h('div', { class: 'row' }, [h('label', { class: 'row', style: 'flex:2' }, [t('effort'), pts, ptsLbl]), freq]), h('button', { class: 'btn coral', type: 'submit', text: t('add') })])]));
    var ul = h('ul', { class: 'list', 'data-testid': 'chore-list' });
    S.chores.forEach(function (c) {
      ul.appendChild(h('li', { class: 'item' + (c.active === false ? ' off' : '') }, [h('span', { class: 'em', text: c.emoji }), h('div', { class: 'spacer' }, [h('b', { text: c.name }), h('div', { class: 'muted', text: t(c.freq) + ' · ' + nf(L.choreLoad(c)) + ' ' + t('pts') })]),
        h('select', { class: 'chip', 'data-effort': c.name, 'aria-label': t('effort') + ' ' + c.name, onchange: function (e) { c.points = +e.target.value; L.sortedWeekKeys(S).forEach(function (k) { if (k > curWeek()) delete S.weeks[k]; }); commit(); } }, [1, 2, 3, 4, 5].map(function (n) { return h('option', { value: n, text: nf(n), selected: n === c.points }); })),
        h('button', { class: 'chip', onclick: function () { c.active = c.active === false; commit(); }, text: c.active === false ? t('resume') : t('pause') }),
        h('button', { class: 'chip', 'aria-label': t('remove') + ' ' + c.name, onclick: function () { if (confirm(t('deleteQ') + ' ' + c.name)) { L.removeChore(S, c.id); commit(); } }, text: '✕' })]));
    });
    wrap.appendChild(h('section', { class: 'card' }, [h('h2', { text: t('allChores') + ' (' + nf(S.chores.length) + ')' }), S.chores.length ? ul : h('p', { class: 'muted', text: t('noChores') })]));
    return wrap;
  }

  function houseView() {
    var wrap = h('div', { class: 'fair' });
    var name = h('input', { type: 'text', id: 'mate-name', maxlength: 24, placeholder: t('name'), 'aria-label': t('name') });
    function submit(e) { e.preventDefault(); if (!name.value.trim()) return; L.addHousemate(S, name.value, draft.color); draft.color = null; commit(); var n = document.getElementById('mate-name'); if (n) n.focus(); }
    var used = S.housemates.map(function (m) { return m.color; });
    var sw = h('div', { class: 'swatches' }, L.COLORS.filter(function (c) { return used.indexOf(c) < 0; }).map(function (c) { return h('button', { type: 'button', style: '--c:' + c, 'aria-label': c, 'aria-pressed': draft.color === c, onclick: function (ev) { draft.color = c; sw.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b === ev.currentTarget); }); } }); }));
    var ul = h('ul', { class: 'list', 'data-testid': 'mate-list' });
    S.housemates.forEach(function (m) {
      ul.appendChild(h('li', { class: 'item', style: '--c:' + m.color }, [h('div', { class: 'avatar', text: [...m.name][0] || '?' }), h('b', { class: 'spacer', text: m.name }),
        h('button', { class: 'chip', 'aria-label': t('remove') + ' ' + m.name, onclick: function () { if (confirm(t('deleteQ') + ' ' + m.name)) { L.removeHousemate(S, m.id); commit(); } }, text: '✕' })]));
    });
    wrap.appendChild(h('section', { class: 'card' }, [h('h2', { text: t('mates') + ' (' + nf(S.housemates.length) + ')' }), S.housemates.length ? ul : h('p', { class: 'muted', text: t('noMates') }),
      h('form', { class: 'form', id: 'mate-form', onsubmit: submit }, [name, sw, h('button', { class: 'btn coral', type: 'submit', text: t('add') })])]));
    var ws = h('select', { id: 'week-start', 'aria-label': t('weekStart'), onchange: function (e) { S.weekStart = +e.target.value; S.weeks = {}; weekIso = curWeek(); commit(); } }, [[6, 'sat'], [0, 'sun'], [1, 'mon']].map(function (p) { return h('option', { value: p[0], text: t(p[1]), selected: S.weekStart === p[0] }); }));
    var file = h('input', { type: 'file', accept: 'application/json', id: 'import-file', style: 'display:none', onchange: importFile });
    wrap.appendChild(h('section', { class: 'card' }, [h('h2', { text: '⚙️' }), h('div', { class: 'form' }, [
      h('label', { class: 'row' }, [h('span', { class: 'spacer', text: t('weekStart') }), ws]),
      h('div', { class: 'row' }, [h('button', { class: 'btn ghost', id: 'lang-btn', onclick: function () { S.lang = S.lang === 'ar' ? 'en' : 'ar'; commit(); }, text: S.lang === 'ar' ? 'English' : 'العربية' }),
        h('button', { class: 'btn ghost', id: 'theme-btn', onclick: function () { S.theme = S.theme === 'dark' ? 'light' : 'dark'; commit(); }, text: S.theme === 'dark' ? '☀️ ' + t('light') : '🌙 ' + t('dark') })]),
      h('div', { class: 'row' }, [h('button', { class: 'btn ghost', id: 'export-btn', onclick: exportData, text: '⬇️ ' + t('export') }), h('button', { class: 'btn ghost', onclick: function () { file.click(); }, text: '⬆️ ' + t('import') }), file]),
      h('div', { class: 'row' }, [h('button', { class: 'btn ghost', id: 'demo-btn', onclick: loadDemo, text: '🏠 ' + t('example') }), h('button', { class: 'btn coral', id: 'reset-btn', onclick: function () { if (confirm(t('confirmReset'))) { var l = S.lang, th = S.theme; S = L.newState(l); S.theme = th; weekIso = curWeek(); commit(); } }, text: t('reset') })]),
      h('p', { class: 'muted', text: t('limits') })])]));
    return wrap;
  }

  function exportData() {
    var a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' })), download: 'dorak-' + todayIso() + '.json' });
    document.body.appendChild(a); a.click(); a.remove();
  }
  function importFile(e) {
    var f = e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () { try { var o = JSON.parse(r.result); if (!L.validateImport(o)) throw 0; o.lang = o.lang === 'en' ? 'en' : 'ar'; o.theme = o.theme === 'dark' ? 'dark' : 'light'; o.weekStart = [0, 1, 6].indexOf(o.weekStart) >= 0 ? o.weekStart : 6; S = o; weekIso = curWeek(); toast(t('imported')); commit(); } catch (x) { toast(t('badFile')); } };
    r.readAsText(f);
  }
  function loadDemo() {
    if ((S.housemates && S.housemates.length || S.chores && S.chores.length) && !confirm(t('demoReplaceQ'))) return;
    var ar = S.lang === 'ar', keep = { lang: S.lang, theme: S.theme, weekStart: S.weekStart };
    S = L.newState(keep.lang); S.theme = keep.theme; S.weekStart = keep.weekStart;
    (ar ? ['يوسف', 'أحمد', 'مريم', 'سلمى'] : ['Yousef', 'Ahmed', 'Mariam', 'Salma']).forEach(function (n) { L.addHousemate(S, n); });
    var cs = ar ? [['غسيل الأطباق', '🍽️', 2, 'daily'], ['الحمام', '🚽', 5, 'weekly'], ['الزبالة', '🗑️', 2, 'weekly'], ['كنس ومسح', '🧹', 4, 'weekly'], ['تنظيف التلاجة', '🧊', 3, 'biweekly'], ['المطبخ', '🍳', 4, 'weekly'], ['سقي النباتات', '🪴', 1, 'weekly']]
      : [['Dishes', '🍽️', 2, 'daily'], ['Bathroom', '🚽', 5, 'weekly'], ['Trash', '🗑️', 2, 'weekly'], ['Sweep & mop', '🧹', 4, 'weekly'], ['Clean fridge', '🧊', 3, 'biweekly'], ['Kitchen', '🍳', 4, 'weekly'], ['Water plants', '🪴', 1, 'weekly']];
    cs.forEach(function (c) { L.addChore(S, { name: c[0], emoji: c[1], points: c[2], freq: c[3] }); });
    weekIso = curWeek(); view = 'week'; commit();
  }

  function emptyView() {
    return h('section', { class: 'card empty' }, [h('div', { class: 'big', text: '🏠' }), h('h2', { text: t('emptyT') }), h('p', { class: 'muted', text: t('emptyP') }),
      h('div', { class: 'row', style: 'justify-content:center' }, [h('button', { class: 'btn coral', id: 'empty-demo', onclick: loadDemo, text: t('example') }), h('button', { class: 'btn ghost', id: 'empty-start', onclick: function () { view = 'house'; render(); }, text: t('addMate') })])]);
  }

  function render() {
    document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr'; document.documentElement.dataset.theme = S.theme;
    document.title = t('app') + ' · ' + t('tag');
    var root = document.getElementById('app'); root.textContent = '';
    var ready = S.housemates.length >= 2 && S.chores.length >= 1;
    var main = h('main');
    if (view === 'week' || view === 'fair') { if (!ready) { main.appendChild(emptyView()); if (S.housemates.length || S.chores.length) main.appendChild(h('p', { class: 'muted', style: 'text-align:center', text: t('needTwo') })); } else main.appendChild(view === 'week' ? weekView() : fairView()); }
    else main.appendChild(view === 'chores' ? choresView() : houseView());
    var tabs = [['week', '▦', 'week'], ['fair', '⚖', 'fair'], ['chores', '☰', 'chores'], ['house', '⌂', 'house']];
    root.appendChild(h('div', { class: 'shell' }, [
      h('header', { class: 'top' }, [h('div', { class: 'brand' }, [h('img', { src: 'logo.svg', alt: '' }), h('div', null, [t('app'), h('small', { text: t('tag') })])]),
        h('button', { class: 'chip', id: 'lang-top', onclick: function () { S.lang = S.lang === 'ar' ? 'en' : 'ar'; commit(); }, text: S.lang === 'ar' ? 'EN' : 'ع' })]),
      main,
      h('nav', { class: 'tabs', 'aria-label': 'main' }, [h('div', { class: 'in' }, tabs.map(function (tb) { return h('button', { 'data-tab': tb[0], 'aria-current': view === tb[0] ? 'page' : null, onclick: function () { view = tb[0]; render(); window.scrollTo(0, 0); } }, [h('span', { text: tb[1] }), t(tb[2])]); }))])
    ]));
  }

  S = load(); weekIso = curWeek(); render();
  window.__dorak = { get state() { return S; } };
})();

;if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
