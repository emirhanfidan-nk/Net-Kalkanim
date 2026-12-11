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
