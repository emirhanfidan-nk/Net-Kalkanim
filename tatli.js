/* Net Kalkanım - Genel tatlılık katmanı: sadece görünüş (gölge, basma hissi, yumuşak geçiş). Yerleşimi ve işlevi değiştirmez. */
(function () {
  'use strict';
  var BTN = 'button[class*="bg-teal-"],button[class*="bg-rose-"],button[class*="bg-emerald-"],button[class*="bg-sky-"],button[class*="bg-indigo-"],button[class*="bg-violet-"],button[class*="bg-gradient-to"]';
  var X = ':not(#review-modal *):not(#home *):not(#nav-add):not(:disabled)';
  var css =
    '#recall-btn-forgot,#recall-btn-partial,#recall-btn-remembered,#recall-btn-veryeasy{color:#fff!important}' +
    // basınca hafif küçülme (scale ayrı özellik: mevcut transform'larla çakışmaz)
    'button,[role="button"],.tab-btn{transition:scale .14s cubic-bezier(.34,1.56,.64,1),box-shadow .2s,background-color .2s,filter .2s}' +
    'button:active:not(:disabled):not(#nav-add):not(#review-modal button),[role="button"]:active{scale:.965}' +
    // renkli ana butonlar: alt kenarda koyu şerit + yumuşak gölge (Zor/Orta/Kolay ile aynı dil)
    BTN.split(',').map(function (s) { return s + X; }).join(',') + '{box-shadow:0 3px 0 rgba(0,0,0,.2),0 10px 18px -8px rgba(0,0,0,.28)}' +
    BTN.split(',').map(function (s) { return s + ':active' + X; }).join(',') + '{box-shadow:0 1px 0 rgba(0,0,0,.2),0 4px 8px -6px rgba(0,0,0,.3)}' +
    // sekme açılırken yumuşak belirme
    '@keyframes nkTabIn{from{opacity:0;translate:0 10px}to{opacity:1;translate:0 0}}' +
    '.tab-content.active{animation:nkTabIn .28s ease-out both}' +
    // kartlara daha yumuşak, katmanlı gölge
    '.tab-content .bg-white.rounded-2xl,.tab-content .bg-white.rounded-3xl,.tab-content .bg-white.rounded-xl{box-shadow:0 1px 2px rgba(15,23,42,.05),0 8px 20px -10px rgba(15,23,42,.14)}' +
    // seçili segment/sekme düğmeleri hafif yükselsin
    '.tab-content .bg-white.shadow-sm,.tab-content .bg-white.shadow{box-shadow:0 1px 2px rgba(15,23,42,.08),0 4px 10px -4px rgba(15,23,42,.18)!important}' +
    // yazı alanları ve seçiciler odaklanınca nazik parlama
    'input:not([type=checkbox]):not([type=radio]):focus,textarea:focus,select:focus{box-shadow:0 0 0 3px color-mix(in srgb,var(--t1,#0d9488) 24%,transparent);transition:box-shadow .2s}' +
    '@media (prefers-reduced-motion:reduce){.tab-content.active{animation:none}button:active{scale:1!important}}';
  var st = document.createElement('style'); st.id = 'nk-tatli'; st.textContent = css; document.head.appendChild(st);
})();
