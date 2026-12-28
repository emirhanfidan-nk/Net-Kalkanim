/* Net Kalkanım - Günlük tur
   Kırmızı kutudaki yığının tamamı yerine o güne ait, bitirilebilir bir bölümü gösterir.
   - Günlük sayı kendiliğinden ayarlanır: 25 ile başlar, gün bitirilirse 30'a çıkar, aksarsa 15'e kadar iner.
   - Her oturum en fazla 10 kartlık bir turdur; soru ve not karışık gelir.
   - Sıra: vakti yeni gelenler (en fazla yarısı), sonra en uzun bekleyenler.
   - Kartların tekrar aralıkları değişmez; kalanlar sonraki günlere kalır. */
(function () {
  'use strict';
  var KEY = 'nk_tur', TUR = 10, START = 25, MIN = 15, MAX = 30, MORE = 10, PAY = 5;
  function $(id) { return document.getElementById(id); }
  function today() { return formatDate(getNowTR()); }
  function yesterday() { var d = getNowTR(); d.setDate(d.getDate() - 1); return formatDate(d); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var mem = null;
  function state() {
    var t = today(), s = mem || load();
    if (s && s.date === t) { mem = s; return s; }
    var base = START;
    if (s && s.base) {
      if (s.date === yesterday() && s.done) base = Math.min(MAX, s.base + 5);
      else base = Math.max(MIN, s.base - 5);
    }
    mem = { date: t, base: base, extra: 0, done: false }; save(mem);
    return mem;
  }
  function eligible(x) {
    return appState.selectedCourses.includes(x.course) && examOk(x.course) && appState.selectedTopics.includes(x.course + '::' + x.topic);
  }
  function rated(x) { return x.lastReviewedDate === today() && !!x.userRecallStatus; }
  function modeOf(item) { return (appState.questions || []).some(function (q) { return q.id === item.id; }) ? 'questions' : 'notes'; }
  function byAge(a, b) { return String(a.x.nextReview).localeCompare(String(b.x.nextReview)) || a.x.id - b.x.id; }

  // Bugünün planı: biten sayısı + sırada bekleyenler
  function plan() {
    var t = today(), y = yesterday(), done = 0, due = [];
    [['questions', appState.questions], ['notes', appState.notes]].forEach(function (p) {
      (p[1] || []).forEach(function (x) {
        if (x.course === 'SÖZLÜK') return;
        if (rated(x)) done++;
        else if (x.nextReview && x.nextReview <= t && eligible(x)) due.push({ x: x, m: p[0] });
      });
    });
    if (!done && !due.length) return { done: 0, list: [], target: 0, rest: 0 };
    var s = state(), cap = s.base + s.extra, slots = Math.max(0, cap - done);
    if (done + due.length <= cap + PAY) slots = due.length; // birkaç kartlık artık bırakma
    var fresh = due.filter(function (d) { return d.x.nextReview >= y; }).sort(byAge).slice(0, Math.ceil(slots / 2));
    var old = due.filter(function (d) { return fresh.indexOf(d) < 0; }).sort(byAge);
    var list = fresh.concat(old).slice(0, slots);
    var finished = !list.length && done > 0;
    if (finished && !s.done) { s.done = true; save(s); } // o gün bir kez bitirmek yeter
    return { done: done, list: list, target: done + list.length, rest: due.length - list.length };
  }
  // Soru ve notları dönüşümlü diz
  function mix(list) {
    var q = list.filter(function (d) { return d.m === 'questions'; }), n = list.filter(function (d) { return d.m === 'notes'; }), out = [];
    var a = q.length >= n.length ? q : n, b = a === q ? n : q, step = b.length ? a.length / b.length : 0, j = 0;
    a.forEach(function (d, i) { out.push(d); while (j < b.length && (i + 1) >= (j + 1) * step) out.push(b[j++]); });
    return out.concat(b.slice(j));
  }
  function queue(mode) {
    var list = plan().list;
    if (mode === 'questions' || mode === 'notes') list = list.filter(function (d) { return d.m === mode; });
    list = mix(list);
    var n = list.length <= TUR + 3 ? list.length : TUR;
    return list.slice(0, n).map(function (d) {
      if (d.x.lastReviewedDate !== today()) d.x.userRecallStatus = null; // eski günlerden kalan işaret
      return d.x;
    });
  }
  function more() { var p = plan(); if (p.list.length) return; var s = state(); s.extra = Math.max(0, p.done - s.base) + MORE; s.done = true; save(s); }

  /* ---------- Kırmızı kutu ---------- */
  function paint() {
    try {
      var total = $('red-total-count'); if (!total) return;
      var pill = total.closest('.nk-box-pill'), box = total.closest('.nk-box'), qc = $('red-question-count'), nc = $('red-note-count');
      if (!pill || !box || !qc || !nc) return;
      var p = plan(), left = p.list.length, q = p.list.filter(function (d) { return d.m === 'questions'; }).length;
      function own(id, parent, cls) {
        var e = $(id);
        if (!e) { e = document.createElement('span'); e.id = id; e.className = cls; parent.appendChild(e); }
        return e;
      }
      Array.prototype.forEach.call(pill.children, function (c) { if (c.id !== 'nk-tur-pill') c.style.display = 'none'; });
      var pt = own('nk-tur-pill', pill, 'block text-xs font-bold tabular-nums leading-tight');
      pt.innerHTML = p.target ? 'Bugün ' + p.done + '/' + p.target + (left ? '<span class="block" style="font-size:10px;opacity:.85;margin-top:2px">tahmini ' + getEstimatedTime(left) + '</span>' : '') : 'Tekrar yok';
      [[qc, 'nk-tur-q', q, 'Sadece sorular'], [nc, 'nk-tur-n', left - q, 'Sadece notlar']].forEach(function (a) {
        var label = a[0].previousElementSibling; if (label) label.textContent = a[3];
        a[0].style.display = 'none';
        own(a[1], a[0].parentNode, 'text-sm font-bold tabular-nums leading-none').textContent = a[2];
      });
      var grid = qc.closest('button').parentNode;
      var go = $('nk-tur-go');
      if (!go) {
        go = document.createElement('button'); go.type = 'button'; go.id = 'nk-tur-go';
        go.className = 'nk-box-btn w-full mt-3 py-3.5 rounded-2xl text-sm font-bold text-white';
        grid.parentNode.insertBefore(go, grid);
        var sub = document.createElement('p'); sub.id = 'nk-tur-sub';
        sub.style.cssText = 'font-size:11px;font-weight:600;text-align:center;margin-top:8px;color:var(--box-desc-text)';
        grid.parentNode.insertBefore(sub, grid.nextSibling);
      }
      var sub2 = $('nk-tur-sub'), more2 = !left && p.rest > 0;
      var n = left <= TUR + 3 ? left : TUR;
      go.style.display = (left || more2) ? '' : 'none';
      grid.style.display = left ? '' : 'none';
      go.textContent = more2 ? '10 kart daha' : (p.done ? 'Devam et · ' : 'Başla · ') + n + ' kart';
      go.onclick = function () { if (more2) { window.__nkTur.more(); updateHomeStats(); } startReview('mix'); };
      sub2.textContent = !p.target ? '' : more2 ? 'Bugünlük tamam ✓ Kalanlar yarına.' : p.rest ? 'Yığılanlar günlere bölündü, hepsini bugün çözmen gerekmiyor.' : '';
      sub2.style.display = sub2.textContent ? '' : 'none';
    } catch (e) { console.warn('tur', e); }
  }
  var oHome = window.updateHomeStats;
  if (typeof oHome === 'function') window.updateHomeStats = function () { var r = oHome.apply(this, arguments); paint(); return r; };
  window.__nkTur = { queue: queue, plan: plan, more: more, modeOf: modeOf };
  setTimeout(paint, 800); setTimeout(paint, 2500);
})();
