/* Net Kalkanım - Yılbaşı süsü (25 Aralık - 6 Ocak arası kendiliğinden açılır)
   Hafif kar deseni, üstte ışık zinciri ve yavaş kar taneleri. Dokunmayı engellemez.
   Profil'den kapatılabilir. */
(function () {
  'use strict';
  var KEY = 'nk_yilbasi_off';
  function $(id) { return document.getElementById(id); }
  function season() { var d = getNowTR(), m = d.getMonth(), g = d.getDate(); return (m === 11 && g >= 25) || (m === 0 && g <= 6); }
  function off() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }

  // Kar tanesi, çam ve yıldızdan oluşan seyrek desen
  var tile = '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180">' +
    '<g stroke="#60a5fa" stroke-width="1.6" stroke-linecap="round" fill="none">' +
    '<path d="M30 20v22M20.5 25.500l19 11M20.5 36.500l19-11"/><path d="M132 108v16M125 112l14 8M125 120l14-8"/></g>' +
    '<path d="M122 24l-10 14h5l-9 12h11v7h6v-7h11l-9-12h5z" fill="#10b981"/>' +
    '<path d="M42 118l3 7 7.500.600-5.700 4.900 1.800 7.300-6.600-4-6.600 4 1.800-7.300-5.700-4.900 7.500-.600z" fill="#f59e0b"/>' +
    '<g fill="#f43f5e"><circle cx="82" cy="78" r="3"/><circle cx="165" cy="165" r="2.500"/></g></svg>';

  function css() {
    if ($('nk-yb-css')) return;
    var s = document.createElement('style'); s.id = 'nk-yb-css';
    s.textContent =
      '#nk-yb{position:fixed;inset:0;pointer-events:none;z-index:30;overflow:hidden}' +
      '#nk-yb .desen{position:absolute;inset:0;opacity:.13;background-image:url("data:image/svg+xml,' + encodeURIComponent(tile) + '")}' +
      '#nk-yb .kar{position:absolute;top:-16px;color:#bfdbfe;text-shadow:0 0 3px rgba(59,130,246,.7);animation:nkYbKar linear infinite;will-change:transform}' +
      '#nk-yb .zincir{position:absolute;left:0;right:0;top:env(safe-area-inset-top,0px);height:22px}' +
      '#nk-yb .isik{animation:nkYbIsik 2.8s ease-in-out infinite}' +
      '@keyframes nkYbKar{from{transform:translate3d(0,0,0) rotate(0)}to{transform:translate3d(24px,105vh,0) rotate(180deg)}}' +
      '@keyframes nkYbIsik{0%,100%{opacity:1}50%{opacity:.45}}' +
      '@media (prefers-reduced-motion:reduce){#nk-yb .kar{display:none}#nk-yb .isik{animation:none}}';
    document.head.appendChild(s);
  }
  function chain() {
    var c = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6'], h = '<svg class="zincir" viewBox="0 0 400 22" preserveAspectRatio="xMidYMin slice">', i, x;
    h += '<path d="M0 2' + new Array(8).join(' q25 12 50 0') + ' q25 12 50 0" fill="none" stroke="#64748b" stroke-width="1.2"/>';
    for (i = 0; i < 16; i++) { x = 12.5 + i * 25; h += '<ellipse class="isik" style="animation-delay:' + (i % 4) * .7 + 's" cx="' + x + '" cy="' + (i % 2 ? 9.5 : 9.5) + '" rx="3.2" ry="4.6" fill="' + c[i % 4] + '"/>'; }
    return h + '</svg>';
  }
  function draw() {
    var on = season() && !off(), el = $('nk-yb');
    if (!on) { if (el) el.remove(); return; }
    if (el) return;
    css();
    el = document.createElement('div'); el.id = 'nk-yb'; el.setAttribute('aria-hidden', 'true');
    var h = '<div class="desen"></div>' + chain();
    for (var i = 0; i < 14; i++) {
      var dur = 11 + (i * 7) % 9;
      h += '<span class="kar" style="left:' + ((i * 37) % 97) + '%;font-size:' + (9 + (i * 5) % 9) + 'px;opacity:' + (.5 + (i % 4) * .12) + ';animation-duration:' + dur + 's;animation-delay:-' + (i * 3.3) % dur + 's">❄</span>';
    }
    el.innerHTML = h;
    document.body.appendChild(el);
  }
  function card() {
    var tab = $('profile'); if (!tab) return;
    var b = $('nk-yb-box');
    if (!season()) { if (b) b.remove(); return; }
    if (b) return;
    b = document.createElement('button'); b.type = 'button'; b.id = 'nk-yb-box';
    b.style.cssText = 'display:block;width:100%;margin-top:14px;padding:13px;border-radius:16px;font-weight:800;font-size:13px;border:1.5px solid rgba(16,185,129,.4);background:rgba(16,185,129,.1);color:#059669';
    function label() { b.textContent = off() ? '🎄 Yılbaşı süsünü aç' : '🎄 Yılbaşı süsünü kapat'; }
    b.onclick = function () { try { if (off()) localStorage.removeItem(KEY); else localStorage.setItem(KEY, '1'); } catch (e) {} label(); draw(); };
    label();
    var before = $('nk-hs-box'); if (before && before.parentNode === tab) tab.insertBefore(b, before); else tab.appendChild(b);
  }
  draw();
  setInterval(function () { draw(); card(); }, 1500);
})();
