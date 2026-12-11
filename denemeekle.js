/* Yalnızca Emirhan'ın hesabında: kâğıt sonuç listesindeki denemeler (hesap, kurtarma kodunun SHA-256 özetiyle tanınır).
   Diğer hesaplarda bu denemeler bulunursa silinir ve silindi olarak işaretlenir (v160-v166 yanlışlıkla herkese eklemişti). */
(function () {
  var K = 'nk_seed_dn_v1';
  var OWNER = 'bf5126ecf27cdb1e0348b5095b7ce216d883cb97f85ab4ce42f090e7079934c4';
  var IDS = [1765100000001, 1765100000002, 1765100000003, 1765100000004];
  var isOwner = null;
  function hash(t) {
    try { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); } catch (e) { return Promise.resolve(''); }
  }
  function S(c, w) { return { c: c, w: w }; }
  var SEED = [
    { id: 1765100000001, date: '2026-12-07', name: 'Orijinal TG TYT-1', type: 'TYT', scores: { 'TYT TÜRKÇE': S(35,5), 'TYT TARİH': S(4,1), 'TYT COĞRAFYA': S(3,2), 'TYT FELSEFE': S(5,0), 'TYT DİN KÜLTÜRÜ': S(5,0), 'TYT MATEMATİK': S(28,1), 'TYT GEOMETRİ': S(7,2), 'TYT FİZİK': S(7,0), 'TYT KİMYA': S(5,2), 'TYT BİYOLOJİ': S(6,0) } },
    { id: 1765100000002, date: '2026-12-07', name: 'Orijinal TG AYT-1', type: 'AYT', scores: { 'AYT MATEMATİK': S(15,0), 'AYT GEOMETRİ': S(12,0), 'AYT FİZİK': S(8,2), 'AYT KİMYA': S(11,0), 'AYT BİYOLOJİ': S(7,3) } },
    { id: 1765100000003, date: '2026-11-16', name: 'Paraf Mor TYT-1', type: 'TYT', scores: { 'TYT TÜRKÇE': S(39,1), 'TYT TARİH': S(5,0), 'TYT COĞRAFYA': S(4,1), 'TYT FELSEFE': S(5,0), 'TYT DİN KÜLTÜRÜ': S(5,0), 'TYT MATEMATİK': S(23,3), 'TYT GEOMETRİ': S(8,0), 'TYT FİZİK': S(6,1), 'TYT KİMYA': S(5,2), 'TYT BİYOLOJİ': S(5,1) } },
    { id: 1765100000004, date: '2026-11-23', name: 'Ergi TYT-1', type: 'TYT', scores: { 'TYT TÜRKÇE': S(38,2), 'TYT TARİH': S(5,0), 'TYT COĞRAFYA': S(5,0), 'TYT FELSEFE': S(5,0), 'TYT DİN KÜLTÜRÜ': S(5,0), 'TYT MATEMATİK': S(25,3), 'TYT GEOMETRİ': S(7,1), 'TYT FİZİK': S(7,0), 'TYT KİMYA': S(5,1), 'TYT BİYOLOJİ': S(4,2) } }
  ];
  function go() {
    try {
      if (typeof appState === 'undefined' || !appState || typeof saveState !== 'function' || !appState.field) return false;
      var code = localStorage.getItem('nk_code');
      if (!code) return false;
      if (isOwner === null) { isOwner = 0; hash(code).then(function (h) { isOwner = h === OWNER ? 1 : -1; }); return false; }
      if (isOwner === 0) return false;
      if (!Array.isArray(appState.denemeler)) appState.denemeler = [];
      if (!Array.isArray(appState.denemeSilinen)) appState.denemeSilinen = [];
      if (isOwner === -1) {
        var had = appState.denemeler.some(function (d) { return IDS.indexOf(d.id) >= 0; });
        var tomb = appState.denemeSilinen.some(function (x) { return IDS.indexOf(+x) >= 0; });
        if (had || !tomb) {
          appState.denemeler = appState.denemeler.filter(function (d) { return IDS.indexOf(d.id) < 0; });
          IDS.forEach(function (i) { if (appState.denemeSilinen.indexOf(i) < 0) appState.denemeSilinen.push(i); });
          saveState(); try { if (typeof renderDeneme === 'function') renderDeneme(); } catch (e) {}
        }
        return true;
      }
      if (localStorage.getItem(K)) return true;
      var tm = {}; appState.denemeSilinen.forEach(function (x) { tm[x] = 1; });
      var has = {}; appState.denemeler.forEach(function (d) { has[d.id] = 1; });
      var add = 0;
      SEED.forEach(function (d) {
        if (has[d.id] || tm[d.id]) return;
        appState.denemeler.push(JSON.parse(JSON.stringify(d))); add++;
      });
      localStorage.setItem(K, '1');
      if (add) { saveState(); try { if (typeof renderDeneme === 'function') renderDeneme(); } catch (e) {} }
      return true;
    } catch (e) { return true; }
  }
  var n = 0, t = setInterval(function () { if (go() || ++n > 80) clearInterval(t); }, 1500);
})();
