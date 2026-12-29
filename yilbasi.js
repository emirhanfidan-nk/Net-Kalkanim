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
    var bg = 'url("data:image/svg+xml,' + encodeURIComponent(tile) + '")';
    s.textContent =
      '#nk-shell.nk-yb-on{isolation:isolate}' +
      '#nk-shell.nk-yb-on::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.28;background-image:' + bg + '}' +
      '#nk-yb{position:absolute;inset:0;pointer-events:none;z-index:30;overflow:hidden}' +
      '#nk-yb .kar{position:absolute;top:-16px;color:#bfdbfe;text-shadow:0 0 3px rgba(59,130,246,.75);animation:nkYbKar linear infinite;will-change:transform}' +
      '#nk-yb .zincir{position:absolute;left:0;top:env(safe-area-inset-top,0px);width:100%;height:30px}' +
      '.nk-yb-sus{position:absolute;pointer-events:none}' +
      '#nk-yb-kar{left:0;top:-9px;width:100%;height:18px}#nk-yb-kar path{fill:#fff;stroke:#bfdbfe;stroke-width:1}' +
      '.dark-mode #nk-yb-kar path{fill:#e2e8f0;stroke:#94a3b8}' +
      '#nk-yb-adam{left:9px;top:-40px;width:38px;height:46px}' +
      '#nk-yb-sapka{left:-7px;top:-15px;width:38px;height:34px;transform:rotate(-18deg);z-index:5}' +
      '#nk-yb .isik{animation:nkYbIsik 2.8s ease-in-out infinite}' +
      '@keyframes nkYbKar{from{transform:translate3d(0,0,0) rotate(0)}to{transform:translate3d(24px,105vh,0) rotate(180deg)}}' +
      '@keyframes nkYbIsik{0%,100%{opacity:1}50%{opacity:.4}}' +
      '@media (prefers-reduced-motion:reduce){#nk-yb .kar{display:none}#nk-yb .isik{animation:none}}';
    document.head.appendChild(s);
  }
  function chain() {
    var c = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6'], h = '<svg class="zincir" viewBox="0 0 400 30" preserveAspectRatio="none">', i, x;
    h += '<path d="M0 3' + new Array(9).join(' q25 14 50 0') + '" fill="none" stroke="#475569" stroke-width="1.4"/>';
    for (i = 0; i < 16; i++) {
      x = 12.5 + i * 25;
      h += '<g class="isik" style="animation-delay:' + (i % 4) * .7 + 's"><circle cx="' + x + '" cy="17" r="8.5" fill="' + c[i % 4] + '" opacity=".22"/><rect x="' + (x - 2) + '" y="9" width="4" height="4" rx="1" fill="#475569"/><ellipse cx="' + x + '" cy="18" rx="4.2" ry="6" fill="' + c[i % 4] + '"/></g>';
    }
    return h + '</svg>';
  }
  var SNOW = '<svg id="nk-yb-kar" class="nk-yb-sus" viewBox="0 0 400 18" preserveAspectRatio="none"><path d="M0 12C18 2 40 3 58 9S96 14 118 8s44-7 66 1 46 6 68-1 46-6 66 2 56 3 82-6v10c-6 4-14-1-20 1s-8 3-15 1c-20-5-40 1-60-1-30-3-60 3-90 0s-60 3-90 0-60 2-90 0c-22-2-42 3-65 1-12-1-22 2-30-2z"/></svg>';
  var SNOWMAN = '<svg id="nk-yb-adam" class="nk-yb-sus" viewBox="0 0 38 46">' +
    '<circle cx="19" cy="34" r="11.500" fill="#fff" stroke="#93c5fd" stroke-width="1.2"/><circle cx="19" cy="18" r="8.500" fill="#fff" stroke="#93c5fd" stroke-width="1.2"/>' +
    '<rect x="12" y="3" width="14" height="9" rx="2" fill="#334155"/><rect x="8" y="10.500" width="22" height="3" rx="1.500" fill="#334155"/><rect x="12" y="8.500" width="14" height="2.500" fill="#ef4444"/>' +
    '<circle cx="16" cy="17" r="1.300" fill="#0f172a"/><circle cx="22" cy="17" r="1.300" fill="#0f172a"/><path d="M19 19.500l8 2-8 1.500z" fill="#f97316"/>' +
    '<circle cx="13.500" cy="21" r="1.500" fill="#fda4af"/><path d="M11 25q8 4 16 0v3.500q-8 4-16 0z" fill="#ef4444"/><path d="M23 28l4 9-4 1-2-9z" fill="#ef4444"/>' +
    '<circle cx="18" cy="34" r="1.400" fill="#334155"/><circle cx="18" cy="39" r="1.400" fill="#334155"/></svg>';
  var HAT = '<svg id="nk-yb-sapka" class="nk-yb-sus" viewBox="0 0 38 34"><path d="M5 27C8 12 17 3 25 5c6 1.500 9 7 9 14-3-5-6-6-8-5 2 4 3 8 3 13z" fill="#ef4444" stroke="#b91c1c" stroke-width="1"/>' +
    '<rect x="2" y="24" width="30" height="8" rx="4" fill="#fff" stroke="#cbd5e1"/><circle cx="33" cy="20" r="4.500" fill="#fff" stroke="#cbd5e1"/></svg>';

  function clear() {
    var sh = $('nk-shell'); if (sh) sh.classList.remove('nk-yb-on');
    ['nk-yb', 'nk-yb-kar', 'nk-yb-adam', 'nk-yb-sapka'].forEach(function (id) { var e = $(id); if (e) e.remove(); });
  }
  function draw() {
    var sh = $('nk-shell'), nav = $('bottom-nav');
    if (!sh || !season() || off()) { clear(); return; }
    css(); sh.classList.add('nk-yb-on');
    if (nav && !$('nk-yb-kar')) nav.insertAdjacentHTML('beforeend', SNOW + SNOWMAN);
    var add = $('nav-add');
    if (add && !$('nk-yb-sapka')) { if (getComputedStyle(add).position === 'static') add.style.position = 'relative'; add.insertAdjacentHTML('beforeend', HAT); }
    if ($('nk-yb')) return;
    var el = document.createElement('div'); el.id = 'nk-yb'; el.setAttribute('aria-hidden', 'true');
    var h = chain();
    for (var i = 0; i < 12; i++) {
      var dur = 11 + (i * 7) % 9;
      h += '<span class="kar" style="left:' + ((i * 37) % 97) + '%;font-size:' + (10 + (i * 5) % 9) + 'px;opacity:' + (.55 + (i % 4) * .12) + ';animation-duration:' + dur + 's;animation-delay:-' + (i * 3.3) % dur + 's">❄</span>';
    }
    el.innerHTML = h;
    sh.appendChild(el);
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
