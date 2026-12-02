/* Net Kalkanım - Yeni tanıtım ekranı (5 kısa adım, ~30 sn). Detaylı tur, Ayarlar > Uygulama Rehberi > "Tekrar Gör" ile açılır. */
(function () {
  'use strict';
  var NAMES = ['Karşılama', 'İsim', 'Müfredat', 'Alan', 'Nasıl çalışır'];
  var step = 0, pos = 0, seq = [0, 1, 2, 3, 4], replay = false, host = null, picked = { cur: null, field: null };

  function css() {
    if (document.getElementById('nkonb-css')) return;
    var s = document.createElement('style'); s.id = 'nkonb-css';
    s.textContent =
      '#onboarding-modal.nkonb{display:block;background:#fff;color:#0f172a;font-family:inherit}' +
      '#onboarding-modal.nkonb.hidden{display:none}' +
      '.nkonb-wrap{height:100%;max-width:440px;margin:0 auto;display:flex;flex-direction:column;padding:max(14px,env(safe-area-inset-top)) 20px max(18px,env(safe-area-inset-bottom));box-sizing:border-box}' +
      '.nkonb-top{display:flex;align-items:center;gap:12px;height:36px;flex:none}' +
      '.nkonb-back{width:36px;height:36px;border-radius:12px;border:0;background:#f1f5f9;color:#334155;font-size:18px;font-weight:700;flex:none}' +
      '.nkonb-bar{flex:1;display:flex;gap:5px}.nkonb-bar i{flex:1;height:5px;border-radius:5px;background:#e2e8f0}.nkonb-bar i.on{background:#0d9488}' +
      '.nkonb-main{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;justify-content:center;padding:12px 0;animation:nkonbIn .28s ease-out}' +
      '.nkonb-main h1{font-size:26px;line-height:1.2;font-weight:800;margin:0 0 10px;letter-spacing:-.02em}' +
      '.nkonb-main p.s{font-size:15px;line-height:1.5;color:#64748b;margin:0 0 22px;font-weight:500}' +
      '.nkonb-cta{flex:none;width:100%;padding:16px;border:0;border-radius:16px;background:#0d9488;color:#fff;font-size:16px;font-weight:800;box-shadow:0 8px 20px rgba(13,148,136,.28)}' +
      '.nkonb-cta:disabled{opacity:.45;box-shadow:none}' +
      '.nkonb-skip{flex:none;border:0;background:transparent;color:#64748b;font-size:13px;font-weight:700;padding:12px;margin-top:2px}' +
      '.nkonb-opt{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:16px;border-radius:18px;border:2px solid #e2e8f0;background:#fff;color:#0f172a;margin-bottom:12px;transition:transform .12s,border-color .12s,background .12s}' +
      '.nkonb-opt:active{transform:scale(.98)}.nkonb-opt.sel{border-color:#0d9488;background:#f0fdfa}' +
      '.nkonb-opt b{display:block;font-size:16px;font-weight:800}.nkonb-opt span.d{display:block;font-size:12.5px;color:#64748b;font-weight:500;margin-top:2px}' +
      '.nkonb-ic{flex:none;width:44px;height:44px;border-radius:14px;background:#ccfbf1;color:#0f766e;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800}' +
      '.nkonb-ic svg{width:24px;height:24px}' +
      '.nkonb-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.nkonb-grid .nkonb-opt{margin:0;flex-direction:column;align-items:flex-start;gap:10px;padding:18px 16px}' +
      '.nkonb-in{width:100%;box-sizing:border-box;border:2px solid #e2e8f0;border-radius:16px;padding:16px;font-size:20px;font-weight:800;text-align:center;color:#0f172a;background:#fff;margin-bottom:14px}.nkonb-in:focus{outline:0;border-color:#0d9488}' +
      '@keyframes nkonbIn{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}' +
      '@media (prefers-reduced-motion:reduce){.nkonb-main{animation:none}}' +
      '@media (max-height:640px){.nkonb-main h1{font-size:22px}.nkonb-main p.s{margin-bottom:14px}}';
    document.head.appendChild(s);
  }
  function ico(n) { try { return window.__nkIco ? window.__nkIco(n) : ''; } catch (e) { return ''; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function frame(inner, cta, opts) {
    opts = opts || {};
    host.innerHTML = '<div class="nkonb-wrap"><div class="nkonb-top">' + (pos > 0 ? '<button class="nkonb-back" id="nkonb-bk" aria-label="Geri">←</button>' : '<span style="width:36px;flex:none"></span>') +
      '<div class="nkonb-bar">' + seq.map(function (_, i) { return '<i class="' + (i <= pos ? 'on' : '') + '"></i>'; }).join('') + '</div><span style="width:36px;flex:none"></span></div>' +
      '<div class="nkonb-main">' + inner + '</div>' +
      (cta ? '<button class="nkonb-cta" id="nkonb-go"' + (opts.disabled ? ' disabled' : '') + '>' + cta + '</button>' : '') +
      (opts.skip ? '<button class="nkonb-skip" id="nkonb-skip">' + opts.skip + '</button>' : '') + '</div>';
    var bk = document.getElementById('nkonb-bk'); if (bk) bk.onclick = function () { pos = Math.max(0, pos - 1); step = seq[pos]; draw(); };
  }
  function go(id) { pos = Math.max(0, seq.indexOf(id)); step = seq[pos]; draw(); }

  async function persist() { try { await saveSettings(); } catch (e) { console.warn(e); } }

  function draw() {
    var main;
    if (step === 0) {
      frame('<div style="text-align:center"><img src="logo.png" alt="" style="width:92px;height:92px;border-radius:26px;margin:0 auto 22px;display:block;box-shadow:0 10px 30px rgba(13,148,136,.25)"><h1>Çalıştıkların<br>aklında kalsın</h1>' +
        '<p class="s" style="margin-bottom:26px">Zorlandığın soruları ve notları buraya ekleyebilirsin. Unutmaya başladığın zaman uygulama sana tekrar ettirir.</p></div>' +
        row('camera', 'Zorlandığın soruyu ekle', 'Fotoğrafını çekebilir ya da kısa bir not yazabilirsin.') + row('bell', 'Tekrar zamanı gelince haber verir', 'Neyi ne zaman tekrar edeceğini düşünmene gerek kalmaz.') + row('heart', 'Her gün biraz çalış', 'Serin uzadıkça devam etmek kolaylaşır.'),
        'Başlayalım');
      document.getElementById('nkonb-go').onclick = function () { go(replay ? 4 : 1); };
    } else if (step === 1) {
      frame('<h1>Sana nasıl hitap edelim?</h1><p class="s">Adını yazarsan sana adınla seslenebiliriz. İstersen sonra profilinden değiştirebilirsin.</p>' +
        '<input id="nkonb-name" class="nkonb-in" type="text" maxlength="20" autocomplete="given-name" placeholder="Adın"><button class="nkonb-cta" id="nkonb-go" style="width:100%" disabled>Devam</button>', null, { skip: 'Şimdi değil' });
      var inp = document.getElementById('nkonb-name'), b = document.getElementById('nkonb-go');
      try { var pp = JSON.parse(localStorage.getItem('nk_profile') || 'null'); if (pp && pp.name && pp.name !== 'Öğrenci') { inp.value = pp.name; b.disabled = false; } } catch (e) {}
      inp.oninput = function () { b.disabled = !inp.value.trim(); };
      var save = function () {
        var name = inp.value.trim().slice(0, 20); if (!name) return;
        try { var p = null; try { p = JSON.parse(localStorage.getItem('nk_profile') || 'null'); } catch (e) {} p = Object.assign({ icon: 'kalkan', grad: 0 }, p || {}, { name: name, onb: true }); localStorage.setItem('nk_profile', JSON.stringify(p)); } catch (e) {}
        go(2);
      };
      b.onclick = save; inp.onkeydown = function (e) { if (e.key === 'Enter') save(); };
      document.getElementById('nkonb-skip').onclick = function () { go(2); };
    } else if (step === 2) {
      frame('<h1>Hangi müfredata göre çalışıyorsun?</h1><p class="s">Konu listeleri buna göre hazırlanır. Emin değilsen sonradan ayarlardan değiştirebilirsin.</p>' +
        opt('eski', 'Önceki müfredat', 'Eski konu dağılımı', picked.cur === 'eski') + opt('yeni', 'Yeni müfredat', 'Maarif Modeli', picked.cur === 'yeni'));
      host.querySelectorAll('[data-k]').forEach(function (el) {
        el.onclick = async function () {
          var k = el.dataset.k; if (typeof CURRICULUM_DATA === 'undefined' || !CURRICULUM_DATA[k]) return;
          picked.cur = k; appState.curriculum = k; host.querySelectorAll('[data-k]').forEach(function (x) { x.classList.toggle('sel', x === el); });
          await persist(); setTimeout(function () { go(3); }, 180);
        };
      });
    } else if (step === 3) {
      var F = [['SAYISAL', 'Sayısal', 'Mat, Fizik, Kimya, Biyoloji'], ['EŞİT AĞIRLIK', 'Eşit Ağırlık', 'Mat, Edebiyat, Tarih, Coğrafya'], ['SÖZEL', 'Sözel', 'Edebiyat, Tarih, Coğrafya'], ['DİL', 'Dil', 'Yabancı dil']];
      frame('<h1>Hangi alana hazırlanıyorsun?</h1><p class="s">Dersler ve konular senin için otomatik hazırlanır.</p><div class="nkonb-grid">' +
        F.map(function (f) { return '<button class="nkonb-opt' + (picked.field === f[0] ? ' sel' : '') + '" data-f="' + esc(f[0]) + '"><div><b>' + f[1] + '</b><span class="d">' + f[2] + '</span></div></button>'; }).join('') + '</div>');
      host.querySelectorAll('[data-f]').forEach(function (el) {
        el.onclick = async function () {
          var f = el.dataset.f; if (typeof FIELD_DATA === 'undefined' || !FIELD_DATA[f]) return;
          picked.field = f; host.querySelectorAll('[data-f]').forEach(function (x) { x.classList.toggle('sel', x === el); });
          try {
            appState.field = f; appState.categories = JSON.parse(JSON.stringify(getFieldData(f)));
            appState.selectedCourses = Object.keys(appState.categories); appState.selectedTopics = [];
            appState.selectedCourses.forEach(function (c) { (appState.categories[c] || []).forEach(function (t) { appState.selectedTopics.push(c + '::' + t); }); });
            await persist(); try { syncSystemUI(); updateFieldDisplay(); } catch (e) {}
          } catch (e) { console.warn(e); }
          setTimeout(function () { go(4); }, 180);
        };
      });
    } else {
      frame('<div style="text-align:center"><span class="nkonb-ic" style="width:72px;height:72px;border-radius:24px;margin:0 auto 20px;font-size:30px">' + ico('question') + '</span><h1>Hadi bir kart çözelim</h1>' +
        '<p class="s">Sana örnek bir biyoloji sorusu hazırladım. Uygulamayı birlikte kullanıp nasıl çalıştığına bakalım. Bir dakikadan kısa sürer.</p></div>', 'Deneyelim', { skip: 'Şimdilik geç' });
      document.getElementById('nkonb-go').onclick = async function () {
        if (!window.__nkCoach) { try { finishOnboarding(); } catch (e) {} return; }
        var wasSeen = appState.hasSeenOnboarding;
        host.classList.add('hidden');
        if (!wasSeen) { appState.hasSeenOnboarding = true; try { await saveSettings(); } catch (e) {} }
        window.__nkCoach.start();
      };
      document.getElementById('nkonb-skip').onclick = function () {
        try { localStorage.setItem('nk_tips_on', '1'); localStorage.setItem('nk_tips', '{}'); } catch (e) {}
        if (replay) { host.classList.add('hidden'); try { switchTab('home'); } catch (e) {} return; }
        try { finishOnboarding(); } catch (e) { console.warn(e); }
      };
    }
  }
  function row(ic, t, d) { return '<div style="display:flex;gap:14px;align-items:center;margin-bottom:14px"><span class="nkonb-ic">' + ico(ic) + '</span><div style="min-width:0"><b style="font-size:15px;font-weight:800;display:block">' + t + '</b><span style="font-size:13px;color:#64748b;font-weight:500">' + d + '</span></div></div>'; }
    function opt(k, t, d, sel) { return '<button class="nkonb-opt' + (sel ? ' sel' : '') + '" data-k="' + k + '"><div><b>' + t + '</b><span class="d">' + d + '</span></div></button>'; }

  window.__nkOnb = {
    start: function () {
      css(); host = document.getElementById('onboarding-modal'); if (!host) return false;
      host.className = 'nkonb fixed inset-0 z-[100]'; host.style.cssText = 'position:fixed;inset:0;z-index:100;height:100dvh';
      replay = !!appState.hasSeenOnboarding; seq = replay ? [0, 4] : [0, 1, 2, 3, 4]; pos = 0; step = 0; picked = { cur: appState.curriculum || null, field: appState.field || null };
      try { switchTab('home'); } catch (e) {}
      draw(); host.classList.remove('hidden');
      return true;
    }
  };
})();
