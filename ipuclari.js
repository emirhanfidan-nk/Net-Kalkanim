/* Net Kalkanım - Sekme ipuçları: her sekmeye ilk girişte küçük bir açıklama kartı çıkar (bir kez). Tanıtım bitince ya da "Tekrar Gör" ile açılır. */
(function () {
  'use strict';
  var TIPS = {
    home: ['Ana Sayfa', 'Bugün tekrar etmen gereken soru ve notlar kırmızı kutuda toplanır. Başlat\'a basıp tek tek çözebilirsin. Sarı ve yeşil kutular daha sonra tekrar edeceklerin, acelesi yok.'],
    add: ['Soru ya da not ekle', 'Zorlandığın bir sorunun fotoğrafını çekebilir, dersini ve konusunu seçip kaydedebilirsin. Kaydettiğin her şey zamanı gelince ana sayfada karşına çıkar.'],
    library: ['Arşiv', 'Eklediğin bütün soru ve notlar burada durur. Ders ya da konuya göre bulabilir, istersen düzenleyebilirsin. Kendini denemek istersen Rastgele Kamp sana karışık sorular getirir.'],
    formul: ['Formüller', 'Formülleri derslere göre buradan bakabilirsin. Aklında tutmak istediğin formülü "Tekrara ekle" ile kartlarına katabilirsin.'],
    arkadas: ['Arkadaşlar', 'Arkadaşlarınla yazışabilir, birbirinize soru ve not gönderebilirsiniz. Gelen bir soruyu beğenirsen kendi arşivine ekleyebilirsin.'],
    deneme: ['Denemeler', 'Girdiğin deneme netlerinin zamanla nasıl değiştiğini grafikte görebilirsin. Yanlış yaptığın soruları da buradan tekrara ekleyebilirsin.'],
    profile: ['Ayarlar', 'Adını, temayı ve bildirimleri buradan değiştirebilirsin. Kurtarma kodunu bir yere not etmeyi unutma, telefonunu değiştirirsen verilerini onunla geri alabilirsin.']
  };
  function seen() { try { return JSON.parse(localStorage.getItem('nk_tips') || '{}') || {}; } catch (e) { return {}; } }
  function blocked() {
    var o = document.getElementById('onboarding-modal'), t = document.getElementById('app-tour'), l = document.getElementById('login-screen');
    if (o && !o.classList.contains('hidden')) return true;
    if (document.getElementById('nk-coach')) return true;
    if (t && t.style.display !== 'none') return true;
    if (l && l.style.display !== 'none' && getComputedStyle(l).display !== 'none') return true;
    return false;
  }
  function close() { var c = document.getElementById('nk-tip'); if (c) c.remove(); }
  function show(tab) {
    close();
    var s = seen(); if (s[tab] || !TIPS[tab] || blocked()) return;
    var c = document.createElement('div'); c.id = 'nk-tip';
    c.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));max-width:420px;margin:0 auto;z-index:90;background:#0f172a;color:#fff;border-radius:18px;padding:14px 16px;box-shadow:0 12px 34px rgba(0,0,0,.35);animation:nkonbIn .25s ease-out';
    c.innerHTML = '<div style="font-size:14px;font-weight:800;margin-bottom:4px">' + TIPS[tab][0] + '</div><div style="font-size:12.5px;line-height:1.5;color:#cbd5e1;font-weight:500">' + TIPS[tab][1] + '</div>' +
      '<div style="text-align:right;margin-top:10px"><button style="padding:8px 18px;border-radius:12px;border:0;background:#14b8a6;color:#fff;font-size:12px;font-weight:800">Anladım</button></div>';
    c.querySelector('button').onclick = function () { var x = seen(); x[tab] = 1; try { localStorage.setItem('nk_tips', JSON.stringify(x)); } catch (e) {} close(); };
    document.body.appendChild(c);
  }
  var o = window.switchTab, timer = null;
  window.switchTab = function (t) {
    var r = o.apply(this, arguments);
    close(); clearTimeout(timer);
    try { if (localStorage.getItem('nk_tips_on') === '1') timer = setTimeout(function () { show(t); }, 600); } catch (e) {}
    return r;
  };
})();
