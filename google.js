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
  async function finish() {
    if (fail) return toast('Google girişi tamamlanamadı', true);
    if (!await ready()) return toast('Google girişi tamamlanamadı, tekrar dene', true);
    try {
      var k = window.__nkSbKey, auth = { apikey: k, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
      var mine = window.__nkBackup.getCode();
      var r = await fetch(SB + '/rest/v1/rpc/nk_google_link', { method: 'POST', headers: auth, body: JSON.stringify({ p_code: mine }) });
      var j = r.ok ? await r.json() : null;
      if (!j || !j.ok) throw new Error('link');
      var mail = 'Google hesabı';
      try { var u = await (await fetch(SB + '/auth/v1/user', { headers: auth })).json(); if (u && u.email) mail = u.email; } catch (e) {}
      if (j.code === mine) {
        set(LS, mail); refresh();
        toast(j.existing ? 'Google hesabın zaten bağlı ✓' : 'Google hesabın bağlandı ✓');
        try { window.__nkBackup.pushAll(); } catch (e) {}
        return;
      }
      var has = (appState.questions || []).length + (appState.notes || []).length;
      var go = async function () {
        set(LS, mail);
        if (!await window.__nkBackup.switchTo(j.code)) set(LS, '');
      };
      if (!has) return go();
      showCustomConfirm(mail + ' hesabına bağlı başka bir yedek var. O hesaba geçilsin mi? Bu telefondaki ' + has + ' kayıt da o hesaba eklenir.', go);
    } catch (e) { toast('Google girişi tamamlanamadı, tekrar dene', true); }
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
    var login = document.querySelector('#login-screen .space-y-3');
    if (login && !$('nk-g-login')) login.appendChild(btn('nk-g-login', 'Google ile devam et'));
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
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
