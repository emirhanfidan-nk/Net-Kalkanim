/* Google ile giriş: Google hesabını mevcut yedeğe (kurtarma koduna) bağlar; başka telefonda aynı hesapla geri getirir. */
(function () {
  'use strict';
  var SB = 'https://bswhmwgcytxitdhvvuok.supabase.co', LS = 'nk_google_mail', PEND = 'nk_google_token';
  function $(id) { return document.getElementById(id); }
  function toast(m, e) { try { showToast(m, !!e); } catch (x) {} }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }

  // Google'dan dönüşte adresteki anahtarı hemen al ve adres çubuğundan sil
  var token = '', fail = false;
  try {
    var h = new URLSearchParams(location.hash.slice(1));
    token = h.get('access_token') || '';
    fail = !!h.get('error') || !!h.get('error_description') || /[?&]error=/.test(location.search);
    if (token || fail) history.replaceState(null, '', location.pathname);
  } catch (e) {}

  function start() {
    location.href = SB + '/auth/v1/authorize?provider=google&prompt=select_account&redirect_to=' + encodeURIComponent(location.origin + '/');
  }
  function ready() {
    return new Promise(function (res) {
      var n = 0;
      (function w() {
        var ok = false; try { ok = !!(window.__nkBackup && window.__nkSbKey && typeof db !== 'undefined' && db && typeof appState !== 'undefined'); } catch (e) {}
        if (ok || ++n > 60) return setTimeout(function () { res(ok); }, ok ? 800 : 0);
        setTimeout(w, 250);
      })();
    });
  }
  /* ---------- Zorunlu giriş ekranı ---------- */
  function gate(msg, busy) {
    var g = $('nk-g-gate');
    if (!g) {
      g = document.createElement('div'); g.id = 'nk-g-gate';
      g.style.cssText = 'position:fixed;inset:0;z-index:2147482000;background:#f8fafc;color:#0f172a;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;overflow:auto';
      document.body.appendChild(g);
    }
    g.innerHTML = '<img src="logo.png" alt="" style="width:72px;height:72px;border-radius:20px;margin-bottom:18px">' +
      '<div style="font-weight:900;font-size:22px">Google ile giriş yap</div>' +
      '<p style="font-size:13px;line-height:1.6;color:#64748b;max-width:300px;margin:10px 0 22px">Soruların ve notların silinmez; Google hesabına bağlanır. Telefon değişse de geri gelir.</p>' +
      '<div id="nk-g-acts" style="width:100%;max-width:300px"></div>' +
      '<p id="nk-g-msg" style="font-size:12px;font-weight:700;color:#e11d48;max-width:300px;margin-top:12px"></p>' +
      '<p style="font-size:11px;color:#94a3b8;max-width:300px;margin-top:14px">Instagram veya WhatsApp içinden açtıysan giriş çalışmaz, Chrome\'da aç.<br><a href="gizlilik.html" style="text-decoration:underline">Gizlilik</a> · <a href="kosullar.html" style="text-decoration:underline">Şartlar</a></p>';
    $('nk-g-msg').textContent = msg || '';
    var a = $('nk-g-acts');
    if (busy) { a.innerHTML = '<div style="font-weight:800;color:#0d9488">Giriş yapılıyor...</div>'; return a; }
    a.appendChild(btn('nk-g-gbtn', 'Google ile devam et'));
    var old = document.createElement('button'); old.id = 'nk-g-old'; old.textContent = 'Eski kurtarma kodum var';
    old.style.cssText = 'margin-top:14px;font-size:12px;font-weight:700;color:#64748b;text-decoration:underline';
    old.onclick = function () { if (window.__nkBackup) window.__nkBackup.askRestore(); };
    a.appendChild(old);
    return a;
  }
  function open() { var g = $('nk-g-gate'); if (g) g.remove(); }

  async function finish() {
    var bad = 'Google girişi tamamlanamadı, tekrar dene.';
    if (fail) return gate(bad);
    gate('', true);
    if (!await ready()) return gate(bad);
    try {
      var k = window.__nkSbKey, auth = { apikey: k, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
      var mine = window.__nkBackup.getCode();
      var r = await fetch(SB + '/rest/v1/rpc/nk_google_link', { method: 'POST', headers: auth, body: JSON.stringify({ p_code: mine }) });
      var j = r.ok ? await r.json() : null;
      if (!j || !j.ok) throw new Error('link');
      var mail = 'Google hesabı';
      try { var u = await (await fetch(SB + '/auth/v1/user', { headers: auth })).json(); if (u && u.email) mail = u.email; } catch (e) {}
      if (j.code === mine) {
        set(LS, mail); refresh(); open();
        toast(j.existing ? 'Google hesabın zaten bağlı ✓' : 'Google hesabın bağlandı ✓');
        try { window.__nkBackup.pushAll(); } catch (e) {}
        return;
      }
      var has = (appState.questions || []).length + (appState.notes || []).length;
      var go = async function () {
        set(LS, mail);
        gate('', true);
        if (!await window.__nkBackup.switchTo(j.code)) { set(LS, ''); gate(bad); }
      };
      if (!has) return go();
      var a = gate('');
      a.innerHTML = '<p style="font-size:13px;font-weight:700;line-height:1.55;margin-bottom:12px"></p><button id="nk-g-yes" style="width:100%;padding:13px;border-radius:16px;background:#0d9488;color:#fff;font-weight:800">O hesaba geç</button><button id="nk-g-no" style="width:100%;padding:12px;margin-top:8px;font-weight:700;color:#64748b">Başka hesap seç</button>';
      a.querySelector('p').textContent = mail + ' hesabında zaten bir yedek var. Bu telefondaki ' + has + ' kayıt da o hesaba eklenir.';
      $('nk-g-yes').onclick = go; $('nk-g-no').onclick = start;
    } catch (e) { gate(bad); }
  }

  var G = '<svg viewBox="0 0 24 24" width="18" height="18" style="flex:none"><path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h6a5 5 0 0 1-2.2 3.3v2.8h3.6c2.1-1.9 3.2-4.8 3.2-8.1z"/><path fill="#34A853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.600-2.800c-1 .7-2.200 1.100-3.700 1.100-2.900 0-5.300-1.900-6.200-4.500H2.200v2.900A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.2V7H2.200a11 11 0 0 0 0 10z"/><path fill="#EA4335" d="M12 5.400c1.600 0 3 .6 4.200 1.600l3.100-3.100A11 11 0 0 0 2.200 7l3.600 2.900C6.700 7.300 9.100 5.400 12 5.400z"/></svg>';
  function btn(id, text) {
    var b = document.createElement('button'); b.id = id; b.type = 'button';
    b.style.cssText = 'width:100%;display:flex;align-items:center;justify-content:center;gap:10px;padding:13px;border-radius:16px;background:#fff;color:#1f2937;border:1.5px solid #cbd5e1;font-weight:700;font-size:14px';
    b.innerHTML = G + '<span>' + text + '</span>'; b.onclick = start; return b;
  }
  function refresh() {
    var box = $('nk-g-box'); if (box) box.remove(); add();
  }
  function add() {
    var tab = $('profile'); if (!tab || $('nk-g-box')) return;
    var box = document.createElement('div'); box.id = 'nk-g-box'; box.style.cssText = 'margin:14px 0';
    var mail = get(LS);
    if (mail) {
      box.innerHTML = '<div style="display:flex;align-items:center;gap:10px;padding:13px;border-radius:16px;background:rgba(16,185,129,.13);font-weight:700;font-size:13px">' + G + '<span style="min-width:0;overflow-wrap:anywhere"></span></div>';
      box.querySelector('span').textContent = '✓ Bağlı: ' + mail;
    } else {
      box.appendChild(btn('nk-g-link', 'Google hesabını bağla'));
      var s = document.createElement('div'); s.style.cssText = 'font-size:11px;opacity:.7;text-align:center;margin-top:6px'; s.textContent = 'Telefon değişse de verilerine Google ile ulaşırsın.'; box.appendChild(s);
    }
    var del = $('nk-hs-box'); if (del && del.parentNode === tab) tab.insertBefore(box, del); else tab.appendChild(box);
  }
  function init() {
    add(); setTimeout(add, 1500); setTimeout(add, 4000);
    if (token || fail) finish();
    else if (!get(LS) && navigator.onLine !== false) gate(''); // internet yokken çalışmayı engelleme
    window.addEventListener('online', function () { if (!get(LS) && !$('nk-g-gate')) gate(''); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
