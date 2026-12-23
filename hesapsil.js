/* Hesabı sil: buluttaki tüm verin (notlar, sorular, mesajlar, arkadaşlıklar, profil) silinir, bu cihazdaki veri temizlenir. */
(function () {
  function $(id) { return document.getElementById(id); }
  function toast(m, e) { try { showToast(m, !!e); } catch (x) {} }
  function ask() {
    var ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.65);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px';
    ov.innerHTML = '<div style="background:#fff;color:#0f172a;border-radius:22px;padding:20px;width:100%;max-width:380px">' +
      '<div style="font-weight:800;font-size:17px;color:#e11d48">Hesabını sil</div>' +
      '<p style="font-size:13px;line-height:1.55;margin:10px 0">Tüm soruların, notların, denemelerin, mesajların, arkadaşlıkların ve profilin kalıcı olarak silinir. Bu işlem geri alınamaz.</p>' +
      '<p style="font-size:12px;font-weight:700;color:#64748b;margin:0 0 6px">Onaylamak için SİL yaz:</p>' +
      '<input id="hs-in" autocomplete="off" style="width:100%;padding:12px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:15px;font-weight:700;text-align:center;color:#0f172a;background:#f8fafc">' +
      '<div style="display:flex;gap:8px;margin-top:14px"><button id="hs-c" style="flex:1;padding:12px;border-radius:12px;font-weight:800;background:#f1f5f9;color:#475569">Vazgeç</button><button id="hs-ok" style="flex:1;padding:12px;border-radius:12px;font-weight:800;background:#e11d48;color:#fff;opacity:.5">Kalıcı olarak sil</button></div></div>';
    document.body.appendChild(ov);
    var inp = ov.querySelector('#hs-in'), ok = ov.querySelector('#hs-ok');
    inp.oninput = function () { ok.style.opacity = inp.value.trim().toLocaleUpperCase('tr-TR') === 'SİL' ? '1' : '.5'; };
    ov.querySelector('#hs-c').onclick = function () { ov.remove(); };
    ok.onclick = async function () {
      if (inp.value.trim().toLocaleUpperCase('tr-TR') !== 'SİL') return;
      ok.textContent = 'Siliniyor...';
      var c = ''; try { c = localStorage.getItem('nk_code') || ''; } catch (e) {}
      try {
        if (c) {
          var k = window.__nkSbKey;
          var r = await fetch(window.__nkSbUrl + '/rest/v1/rpc/nk_delete_account', { method: 'POST', headers: { apikey: k, Authorization: 'Bearer ' + k, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: c }) });
          if (!r.ok || (await r.json()) !== true) throw new Error('x');
        }
      } catch (e) { ok.textContent = 'Kalıcı olarak sil'; return toast('Silinemedi, internetini kontrol edip tekrar dene', true); }
      try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
      try { if (indexedDB.databases) { var dbs = await indexedDB.databases(); dbs.forEach(function (d) { try { indexedDB.deleteDatabase(d.name); } catch (e) {} }); } } catch (e) {}
      try { if (window.caches) { var ks = await caches.keys(); await Promise.all(ks.map(function (x) { return caches.delete(x); })); } } catch (e) {}
      location.replace(location.pathname);
    };
  }
  function add() {
    var tab = $('profile'); if (!tab || $('nk-hs-box')) return;
    var b = document.createElement('div'); b.id = 'nk-hs-box'; b.style.cssText = 'margin:18px 0 8px;text-align:center';
    b.innerHTML = '<button id="nk-hs-btn" style="font-size:12px;font-weight:700;color:#e11d48;background:rgba(244,63,94,.1);padding:10px 16px;border-radius:12px">Hesabımı ve verilerimi sil</button><div style="margin-top:10px;font-size:11px;opacity:.7"><a href="gizlilik.html" style="text-decoration:underline">Gizlilik Politikası</a> · <a href="kosullar.html" style="text-decoration:underline">Kullanım Şartları</a></div>';
    tab.appendChild(b); b.querySelector('#nk-hs-btn').onclick = ask;
  }
  setInterval(add, 2000); setTimeout(add, 800);
})();
