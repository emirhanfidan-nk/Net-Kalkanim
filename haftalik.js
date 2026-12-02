/* Net Kalkanım - Haftalık özet: Pazar ve Pazartesi günleri ana sayfada son 7 günün kısa özeti. Veri bu cihazda tutulur. */
(function () {
  'use strict';
  var KEY = 'nk_daystats', DIS = 'nk_wk_dismiss';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function today() { return formatDate(getNowTR()); }
  function rec(course) {
    try {
      var d = load(), t = today(), o = d[t] = d[t] || { n: 0, c: {} };
      o.n++; o.c[course || 'Diğer'] = (o.c[course || 'Diğer'] || 0) + 1;
      Object.keys(d).sort().slice(0, -35).forEach(function (k) { delete d[k]; });
      localStorage.setItem(KEY, JSON.stringify(d));
    } catch (e) {}
  }
  var oSub = window.submitRecallStatus;
  if (typeof oSub === 'function') {
    window.submitRecallStatus = async function () {
      var it = null, before = null;
      try { it = currentReviewQueue[currentReviewIndex]; before = it && it.userRecallStatus; } catch (e) {}
      var r = await oSub.apply(this, arguments);
      try { if (it && !it._retry && !isCampMode && currentBoxColor === 'red' && !before && it.userRecallStatus) rec(it.course); } catch (e) {}
      return r;
    };
  }
  function pretty(c) { return String(c).toLocaleLowerCase('tr-TR').split(' ').map(function (w) { return /^(tyt|ayt)$/.test(w) ? w.toUpperCase() : w.charAt(0).toLocaleUpperCase('tr-TR') + w.slice(1); }).join(' '); }
  function paint() {
    try {
      var host = document.getElementById('home'), old = document.getElementById('nk-wk');
      var now = getNowTR(), dow = now.getDay();   // 0 Pazar, 1 Pazartesi
      if (!host || (dow !== 0 && dow !== 1)) { if (old) old.remove(); return; }
      var key = new Date(now.getTime() - (dow === 1 ? 86400000 : 0)); key = formatDate(key);
      if (localStorage.getItem(DIS) === key) { if (old) old.remove(); return; }
      var d = load(), n = 0, days = 0, courses = {};
      for (var i = 0; i < 7; i++) {
        var x = new Date(now.getTime() - i * 86400000), o = d[formatDate(x)];
        if (o && o.n) { n += o.n; days++; Object.keys(o.c).forEach(function (c) { courses[c] = (courses[c] || 0) + o.c[c]; }); }
      }
      if (!n) { if (old) old.remove(); return; }
      var top = Object.keys(courses).sort(function (a, b) { return courses[b] - courses[a]; })[0];
      var streak = 0; try { streak = calculateStreak(); } catch (e) {}
      var html = '<div style="font-size:11px;font-weight:800;letter-spacing:.05em;color:#0f766e;margin-bottom:6px">GEÇEN 7 GÜN</div>' +
        '<div style="font-size:17px;font-weight:800;color:#0f172a;line-height:1.3">' + n + ' kartı tekrar ettin, ' + days + ' gün çalıştın.</div>' +
        '<div style="font-size:13px;color:#475569;font-weight:600;margin-top:6px;line-height:1.5">' + (top ? 'En çok ' + pretty(top) + ' (' + courses[top] + ' kart). ' : '') + (streak > 1 ? 'Serin ' + streak + ' gün.' : '') + '</div>' +
        '<button id="nk-wk-ok" style="margin-top:10px;padding:8px 16px;border-radius:12px;border:0;background:#0d9488;color:#fff;font-size:12px;font-weight:800">Tamam</button>';
      if (!old) {
        old = document.createElement('div'); old.id = 'nk-wk';
        old.style.cssText = 'padding:16px;border-radius:20px;background:linear-gradient(135deg,#ccfbf1,#e0e7ff);border:1px solid #99f6e4';
        host.insertBefore(old, host.firstChild);
      }
      if (old.dataset.h !== html) { old.dataset.h = html; old.innerHTML = html; }
      document.getElementById('nk-wk-ok').onclick = function () { try { localStorage.setItem(DIS, key); } catch (e) {} old.remove(); };
    } catch (e) {}
  }
  var oHome = window.updateHomeStats;
  if (typeof oHome === 'function') window.updateHomeStats = function () { var r = oHome.apply(this, arguments); paint(); return r; };
  setTimeout(paint, 1500);
})();
