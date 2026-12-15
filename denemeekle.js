/* Düzeltme: v160'ta yanlışlıkla herkese eklenen 4 deneme, Emirhan dışındaki hesaplardan kaldırılır.
   Hesap, kurtarma kodunun özetiyle (SHA-256) tanınır; kodun kendisi burada yok. */
(function () {
  var BAD = { 1765100000001: 1, 1765100000002: 1, 1765100000003: 1, 1765100000004: 1 };
  var OWNER = 'bf5126ecf27cdb1e0348b5095b7ce216d883cb97f85ab4ce42f090e7079934c4';
  var isOwner = null;
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function who() {
    if (isOwner !== null) return Promise.resolve(isOwner);
    var c = ''; try { c = localStorage.getItem('nk_code') || ''; } catch (e) {}
    if (!c || !window.crypto || !crypto.subtle) return Promise.resolve(null);
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(c)).then(function (b) { isOwner = hex(b) === OWNER; return isOwner; }).catch(function () { return null; });
  }
  function clean() {
    if (typeof appState === 'undefined' || !appState || !Array.isArray(appState.denemeler) || typeof saveState !== 'function') return;
    if (!appState.denemeler.some(function (d) { return BAD[d.id]; })) return;
    who().then(function (o) {
      if (o !== false) return;      // Emirhan'sa veya belirlenemediyse dokunma
      appState.denemeler = appState.denemeler.filter(function (d) { return !BAD[d.id]; });
      saveState();
      try { if (typeof renderDeneme === 'function') renderDeneme(); } catch (e) {}
    });
  }
  setInterval(clean, 5000); setTimeout(clean, 1500);
})();

/* Bekleyen kayıtlar: veritabanında bu hesaba (kurtarma koduna) özel bırakılmış denemeler alınır.
   Kodda kişisel veri yok; veri sadece ilgili kodla çekilir ve çekilince sunucudan silinir. */
(function () {
  var busy = false;
  function pull() {
    if (busy || typeof appState === 'undefined' || !appState || !Array.isArray(appState.denemeler) || typeof saveState !== 'function') return;
    var c = ''; try { c = localStorage.getItem('nk_code') || ''; } catch (e) {}
    var k = window.__nkSbKey; if (!c || !k) return;
    busy = true;
    fetch('https://bswhmwgcytxitdhvvuok.supabase.co/rest/v1/rpc/nk_pending_take', { method: 'POST', headers: { apikey: k, Authorization: 'Bearer ' + k, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: c }) })
      .then(function (r) { if (!r.ok) throw new Error('x'); return r.json(); })
      .then(function (arr) {
        var n = 0;
        (arr || []).forEach(function (it) {
          if (it && it.kind === 'deneme' && it.payload && it.payload.id && !appState.denemeler.some(function (d) { return d.id === it.payload.id; })) { appState.denemeler.push(it.payload); n++; }
        });
        if (n) { saveState(); try { if (typeof renderDeneme === 'function') renderDeneme(); } catch (e) {} try { showToast(n + ' deneme eklendi'); } catch (e) {} }
      })
      .catch(function () {})
      .then(function () { busy = false; });
  }
  setTimeout(pull, 4000); setInterval(pull, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) pull(); });
})();
