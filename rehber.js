/* Net Kalkanım - Uygulamalı tanıtım: örnek bir TYT Biyoloji kartı hazırlanır, kullanıcı ana sayfadan başlayıp kartı gerçekten çözer.
   Her adımda sadece dokunulacak yer parlar. Bitince örnek kart silinir. */
(function () {
  'use strict';
  var C = null;
  var $ = function (id) { return document.getElementById(id); };
  function vis(el) { return !!(el && el.offsetParent !== null && el.getBoundingClientRect().width > 0); }

  function dom() {
    var r = document.createElement('div'); r.id = 'nk-coach'; r.style.cssText = 'position:fixed;inset:0;z-index:310;pointer-events:none';
    var bl = 'position:fixed;background:rgba(8,12,24,.74);pointer-events:auto';
    r.innerHTML = '<div class="cb" style="' + bl + '"></div><div class="cb" style="' + bl + '"></div><div class="cb" style="' + bl + '"></div><div class="cb" style="' + bl + '"></div>' +
      '<div id="nkc-ring" style="position:fixed;border-radius:16px;border:2px solid #5eead4;box-shadow:0 0 0 4px rgba(94,234,212,.25);pointer-events:none;transition:all .2s"></div>' +
      '<div id="nkc-card" style="position:fixed;left:14px;right:14px;max-width:420px;margin:0 auto;background:#fff;color:#0f172a;border-radius:20px;padding:16px;box-shadow:0 14px 40px rgba(0,0,0,.4);pointer-events:auto;font-family:inherit"></div>';
    document.body.appendChild(r); return r;
  }
  function place(target, title, text, btn) {
    var r = $('nk-coach'); if (!r) return;
    var bl = r.querySelectorAll('.cb'), ring = $('nkc-ring'), card = $('nkc-card'), W = innerWidth, H = innerHeight;
    var rc = target ? target.getBoundingClientRect() : null, p = 6;
    if (rc) {
      var L = Math.max(0, rc.left - p), T = Math.max(0, rc.top - p), R = Math.min(W, rc.right + p), B = Math.min(H, rc.bottom + p);
      var set = function (e, l, t, w, h) { e.style.left = l + 'px'; e.style.top = t + 'px'; e.style.width = Math.max(0, w) + 'px'; e.style.height = Math.max(0, h) + 'px'; };
      set(bl[0], 0, 0, W, T); set(bl[1], 0, B, W, H - B); set(bl[2], 0, T, L, B - T); set(bl[3], R, T, W - R, B - T);
      ring.style.display = 'block'; set(ring, L, T, R - L, B - T);
    } else {
      bl.forEach(function (e, i) { e.style.left = '0'; e.style.top = '0'; e.style.width = i ? '0' : W + 'px'; e.style.height = i ? '0' : H + 'px'; }); ring.style.display = 'none';
    }
    card.innerHTML = '<div style="font-size:16px;font-weight:800;margin-bottom:6px">' + title + '</div><div style="font-size:14px;line-height:1.55;color:#475569;font-weight:500">' + text + '</div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:12px"><button id="nkc-skip" style="border:0;background:transparent;color:#94a3b8;font-size:12px;font-weight:700;padding:8px 0">Turu bitir</button>' +
      (btn ? '<button id="nkc-btn" style="padding:11px 22px;border-radius:14px;border:0;background:#0d9488;color:#fff;font-size:14px;font-weight:800">' + btn[0] + '</button>' : '<span></span>') + '</div>';
    $('nkc-skip').onclick = function () { finish(false); };
    if (btn) $('nkc-btn').onclick = btn[1];
    var ch = card.offsetHeight;
    if (!rc) card.style.top = Math.max(20, (H - ch) / 2) + 'px';
    else if (rc.top > H / 2) card.style.top = Math.max(12, rc.top - p - 14 - ch) + 'px';
    else card.style.top = Math.min(H - ch - 12, rc.bottom + p + 14) + 'px';
  }
  function hide() { var r = $('nk-coach'); if (r) r.style.display = 'none'; }
  function show() { var r = $('nk-coach'); if (r) r.style.display = 'block'; }

  async function start() {
    if (C) return;
    try { if (window.__nkYenilikler) window.__nkYenilikler.mark(); } catch (e) {}
    var cat = appState.categories || {}, course = 'TYT BİYOLOJİ';
    var topics = cat[course] || [], topic = topics.filter(function (t) { return /hücre/i.test(t); })[0] || topics[0] || 'Hücre';
    var key = course + '::' + topic;
    C = { st: 'home', rated: false, scope: (typeof nkExamScope !== 'undefined' ? nkExamScope : 'all'), addC: false, addT: false, q: null };
    try { if (typeof setExamScope === 'function' && C.scope !== 'all') setExamScope('all'); } catch (e) {}
    if (appState.selectedCourses.indexOf(course) < 0) { appState.selectedCourses.push(course); C.addC = true; }
    if (appState.selectedTopics.indexOf(key) < 0) { appState.selectedTopics.push(key); C.addT = key; }
    var q = {
      id: Date.now(), demo: true, course: course, topic: topic, img: null,
      text_question: 'Hücrede protein sentezinin yapıldığı organel aşağıdakilerden hangisidir?\n\nA) Mitokondri\nB) Ribozom\nC) Lizozom\nD) Golgi\nE) Koful',
      note_text: 'Ribozomlar, mRNA\'daki bilgiyi okuyarak proteinleri üretir. Hem sitoplazmada serbest hem de endoplazmik retikulum üzerinde bulunabilir.',
      note_img: null, type: 'choice', answer: 'B', level: 0, nextReview: '1990-01-01', lastReviewedDate: '', is_mastered: false, createdDate: formatDate(getNowTR()), sortOrder: 1
    };
    C.q = q; appState.questions.push(q);
    try { await saveQuestion(q); } catch (e) {}
    try { await saveSettings(); } catch (e) {}
    try { switchTab('home'); updateHomeStats(); } catch (e) {}
    dom(); C.t = setInterval(tick, 250); tick();
  }

  function tick() {
    if (!C) return;
    var rev = $('review-modal'), open = rev && !rev.classList.contains('hidden');
    var q = C.q;
    if (C.rated && C.st !== 'end') C.st = 'end';
    if (!open && (C.st === 'choice' || C.st === 'solution' || C.st === 'rate')) C.st = 'home';
    if (open && C.st === 'home') C.st = 'choice';
    if (C.st === 'choice' && vis($('choice-btn-B')) && $('choice-btn-B').disabled) C.st = 'solution';
    if (q.userRecallStatus) C.rated = true;
    if (C.rated) C.st = 'end';
    if (C.st === 'home') {
      var b = $('nk-tur-go'); if (!vis(b)) { b = $('red-question-count'); b = b && b.closest('button'); }
      if (!vis(b)) { try { switchTab('home'); } catch (e) {} hide(); return; }
      show(); place(b, 'İlk kartın hazır', 'Bugün tekrar etmen gereken kartlar burada bekler. Şimdi örnek bir biyoloji sorusunu çözelim. Başla\'ya dokunabilirsin.');
    } else if (C.st === 'choice') {
      var ch = $('choice-btn-A') && $('choice-btn-A').parentElement;
      if (!vis(ch)) { hide(); return; }
      show(); place(ch, 'Sorunu cevapla', 'Soruyu okuyup şıklardan birini seçebilirsin. İstersen kalemle not alabilir ya da işaretleme yapabilirsin. Cevabını seçmen yeterli.');
    } else if (C.st === 'solution') {
      var nb = $('review-note-toggle-btn');
      if (!vis(nb)) { hide(); return; }
      show(); place(nb, 'Doğru cevabı gördün', 'Yeşil şık doğru cevaptı. Sorunun çözüm notunu bu düğmeye dokunarak açabilirsin. Bakmak istersen bir göz at, hazır olunca Devam\'a bas.', ['Devam', function () { C.st = 'rate'; tick(); }]);
    } else if (C.st === 'rate') {
      var rc = $('review-recall-input');
      if (!vis(rc)) { hide(); return; }
      show(); place(rc, 'Ne kadar zorlandın?', 'Soruyu çözerken zorlandıysan Zor, rahat çözdüysen Kolay\'ı seçebilirsin. Uygulama, kartın bir sonraki tekrar gününü bu seçime göre ayarlar. Birini seç.');
    } else if (C.st === 'end') {
      show(); place(null, 'Harika, ilk kartını çözdün', 'Zorlandığın kartlar daha sık, rahat çözdüklerin daha seyrek karşına çıkar. Böylece unutmaya başladığın anda tekrar etmiş olursun. Şimdi kendi sorunu ekleyebilirsin.', ['Soru ekle', function () { finish(true); }]);
    }
  }

  async function finish(toAdd) {
    if (!C) return; var c = C; C = null; clearInterval(c.t);
    var r = $('nk-coach'); if (r) r.remove();
    try { var rev = $('review-modal'); if (rev && !rev.classList.contains('hidden')) closeReview(); } catch (e) {}
    try { await deleteQuestion(c.q.id); } catch (e) {}
    appState.questions = appState.questions.filter(function (x) { return x.id !== c.q.id; });
    if (c.addC) appState.selectedCourses = appState.selectedCourses.filter(function (x) { return x !== 'TYT BİYOLOJİ'; });
    if (c.addT) appState.selectedTopics = appState.selectedTopics.filter(function (x) { return x !== c.addT; });
    try { await saveSettings(); } catch (e) {}
    try { if (c.scope !== 'all' && typeof setExamScope === 'function') setExamScope(c.scope); } catch (e) {}
    try { localStorage.setItem('nk_tips_on', '1'); localStorage.setItem('nk_tips', '{}'); } catch (e) {}
    try { updateHomeStats(); switchTab(toAdd ? 'add' : 'home'); } catch (e) {}
    try { if (window.openInstallPromptGate) window.openInstallPromptGate(); } catch (e) {}
  }

  // Yarım kalan örnek kartları temizle (uygulama tur sırasında kapandıysa)
  setTimeout(function () {
    try {
      if (C || !appState || !Array.isArray(appState.questions)) return;
      appState.questions.filter(function (x) { return x.demo; }).forEach(function (x) { deleteQuestion(x.id); });
      appState.questions = appState.questions.filter(function (x) { return !x.demo; });
    } catch (e) {}
  }, 6000);

  window.__nkCoach = { start: start, active: function () { return !!C; } };
})();
