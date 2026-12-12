/* Net Kalkanım - Konu Defteri
   AYT derslerinin tüm konuları; her konuda 3 tik: 1) Çalıştım  2) Tekrar ettim  3) 2. tekrarı ettim.
   Veri appState.defter içinde: { "AYT MATEMATİK|Temel Kavramlar": { c:[1,0,0], t:zaman } } — ayarlarla buluta yedeklenir,
   cihazlar arasında en yeni değişiklik kazanır. */
(function () {
  'use strict';

  var DERS = [
    ['AYT MATEMATİK', 'Matematik', ['Temel Kavramlar', 'Sayı Basamakları, Bölme, EBOB-EKOK', 'Basit Eşitsizlikler ve Mutlak Değer', 'Üslü ve Köklü Sayılar', 'Çarpanlara Ayırma', 'Mantık', 'Kümeler ve Kartezyen Çarpım', 'Fonksiyonlar', 'Polinomlar', '2. Dereceden Denklemler', 'Karmaşık Sayılar', '2. Dereceden Eşitsizlikler', 'Parabol', 'Permütasyon, Kombinasyon, Binom', 'Olasılık', 'Trigonometri 1', 'Trigonometri 2', 'Logaritma', 'Diziler', 'Limit ve Süreklilik', 'Türev', 'İntegral']],
    ['AYT GEOMETRİ', 'Geometri', ['Doğruda ve Üçgende Açılar', 'Dik ve Özel Üçgenler', 'İkizkenar ve Eşkenar Üçgen', 'Açıortay ve Kenarortay', 'Eşlik ve Benzerlik', 'Üçgende Alan', 'Açı-Kenar Bağıntıları', 'Çokgenler', 'Dörtgenler', 'Çemberde Açılar', 'Çemberde Uzunluk', 'Dairede Çevre ve Alan', 'Noktanın ve Doğrunun Analitiği', 'Dönüşüm Geometrisi', 'Katı Cisimler', 'Çemberin Analitiği']],
    ['AYT FİZİK', 'Fizik', ['Vektörler', 'Bağıl Hareket', "Newton'un Hareket Yasaları", 'Bir Boyutta Sabit İvmeli Hareket', 'Atışlar', 'İş, Güç ve Enerji', 'İtme ve Momentum', 'Tork ve Denge', 'Kütle ve Ağırlık Merkezi', 'Basit Makineler', 'Elektriksel Kuvvet ve Alan', 'Elektriksel Potansiyel', 'Düzgün Elektrik Alan ve Sığa', 'Manyetizma ve İndüksiyon', 'Alternatif Akım ve Transformatör', 'Çembersel Hareket', 'Dönme ve Açısal Momentum', 'Kütle Çekim ve Kepler', 'Basit Harmonik Hareket', 'Dalga Mekaniği', 'Elektromanyetik Dalgalar', 'Atom Fiziği ve Radyoaktivite', 'Modern Fizik', 'Modern Fiziğin Uygulamaları']],
    ['AYT KİMYA', 'Kimya', ['Modern Atom Teorisi', 'Gazlar', 'Sıvı Çözeltiler', 'Kimyasal Tepkimelerde Enerji', 'Kimyasal Tepkimelerde Hız', 'Kimyasal Tepkimelerde Denge', 'Asit-Baz Dengesi', 'Çözünürlük Dengesi', 'Kimya ve Elektrik', 'Karbon Kimyasına Giriş', 'Hidrokarbonlar', 'Fonksiyonel Gruplar', 'Enerji Kaynakları']],
    ['AYT BİYOLOJİ', 'Biyoloji', ['Sinir Sistemi', 'Endokrin Sistem', 'Duyu Organları', 'Destek ve Hareket', 'Sindirim Sistemi', 'Dolaşım ve Bağışıklık', 'Solunum Sistemi', 'Üriner Sistem', 'Üreme Sistemi', 'Komünite ve Popülasyon Ekolojisi', 'Genden Proteine', 'Genetik Mühendisliği ve Biyoteknoloji', 'Fotosentez ve Kemosentez', 'Hücresel Solunum', 'Bitki Biyolojisi', 'Canlılar ve Çevre']]
  ];
  var LAB = ['Çalıştım', 'Tekrar 1', 'Tekrar 2'];
  var COL = ['#0d9488', '#2563eb', '#7c3aed'];
  var DICON = [
    '<path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM9.5 17H8v-1.5H6.5V14H8v-1.5h1.5V14H11v1.5H9.5V17zm0-7.25H6.5v-1.5h3v1.5zM17.5 16h-4v-1.5h4V16zm0-3h-4v-1.5h4V13zm.1-3.8-1.1 1.1-1.1-1.1-1 1-1.1-1.1 1.1-1-1.1-1.1 1-1 1.1 1.1 1.1-1.1 1 1-1.1 1.1z"/>',
    '<path d="M12 2 1 21h22L12 2zm0 4.5 6.9 12H5.1L12 6.5z"/>',
    '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
    '<path d="M9 2v2h1v5.1L4.6 18a2 2 0 0 0 1.8 3h11.2a2 2 0 0 0 1.8-3L14 9.1V4h1V2H9zm3 9.2L15.2 17H8.8L12 11.2z"/>',
    '<path d="M17 8C8 10 5.9 16.2 3.8 19.8l1.9 1.2.2-.4c.9.3 1.8.4 2.6.4 3 0 5.5-1.7 7-4.6C16.7 14.5 19 11.6 21 3c-2 1.3-3.2 2.4-4 5z"/>'
  ];
  var cur = 0;

  function data() {
    if (typeof appState === 'undefined') return {};
    if (!appState.defter || typeof appState.defter !== 'object' || Array.isArray(appState.defter)) appState.defter = {};
    var o = appState.defter, old = 'AYT MATEMATİK|Trigonometri';
    if (o[old]) { if (!o['AYT MATEMATİK|Trigonometri 1']) o['AYT MATEMATİK|Trigonometri 1'] = o[old]; delete o[old]; }
    return o;
  }
  function key(d, k) { return DERS[d][0] + '|' + DERS[d][2][k]; }
  function get(d, k) { var v = data()[key(d, k)]; return v && v.c ? v.c : [0, 0, 0]; }
  function stat(d) {
    var n = DERS[d][2].length, ticks = 0, done = 0;
    for (var k = 0; k < n; k++) { var c = get(d, k), s = c[0] + c[1] + c[2]; ticks += s; if (s === 3) done++; }
    return { n: n, ticks: ticks, done: done, pct: Math.round(ticks * 100 / (n * 3)) };
  }
  function save() { try { if (typeof saveState === 'function') saveState(); } catch (e) {} }
  function toggle(d, k, i) {
    var c = get(d, k).slice(); c[i] = c[i] ? 0 : 1;
    data()[key(d, k)] = { c: c, t: Date.now() };
    save(); refreshAfterToggle(k);
  }

  function el(tag, css, txt) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; }
  function host() { return document.getElementById('defter-root'); }
  function open() { try { switchTab('defter'); } catch (e) {} }
  function css() {
    if (document.getElementById('nk-df-css')) return;
    var st = document.createElement('style'); st.id = 'nk-df-css';
    st.textContent =
      '@keyframes dfIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
      '@keyframes dfPop{0%{transform:scale(.6)}55%{transform:scale(1.22)}100%{transform:scale(1)}}' +
      '@keyframes dfGlow{0%{box-shadow:0 0 0 0 rgba(16,185,129,.55)}100%{box-shadow:0 0 0 16px rgba(16,185,129,0)}}' +
      '@keyframes dfSpin{from{stroke-dashoffset:var(--df-from)}to{stroke-dashoffset:var(--df-to)}}' +
      '.df-row{animation:dfIn .35s cubic-bezier(.16,1,.3,1) both}' +
      '.df-tick{transition:background-color .18s,color .18s,transform .12s}' +
      '.df-tick:active{transform:scale(.88)}' +
      '.df-pop{animation:dfPop .38s cubic-bezier(.34,1.56,.64,1)}' +
      '.df-glow{animation:dfGlow .8s ease-out}' +
      '.df-bar{transition:width .55s cubic-bezier(.16,1,.3,1)}' +
      '.df-chip{transition:background-color .2s,color .2s,transform .15s}.df-chip:active{transform:scale(.95)}';
    document.head.appendChild(st);
  }
  var prevPct = {}, popKey = null;
  function ring(pct) {
    var R = 38, C = 2 * Math.PI * R, off = C * (1 - pct / 100), from = C * (1 - (prevPct.all || 0) / 100);
    prevPct.all = pct;
    return '<svg viewBox="0 0 100 100" width="96" height="96" style="flex:none"><defs><linearGradient id="dfg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14b8a6"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs>' +
      '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="rgba(148,163,184,.3)" stroke-width="9"/>' +
      '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="url(#dfg)" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + C + '" style="--df-from:' + from + ';--df-to:' + off + ';stroke-dashoffset:' + off + ';animation:dfSpin .8s cubic-bezier(.16,1,.3,1);transform:rotate(-90deg);transform-origin:50% 50%"/>' +
      '<text x="50" y="56" text-anchor="middle" font-size="22" font-weight="800" fill="currentColor">%' + pct + '</text></svg>';
  }

  function totals() {
    var tot = 0, all = 0, doneAll = 0, topics = 0;
    for (var d = 0; d < DERS.length; d++) { var s = stat(d); tot += s.ticks; all += s.n * 3; doneAll += s.done; topics += s.n; }
    return { tot: tot, all: all, doneAll: doneAll, topics: topics, pct: Math.round(tot * 100 / all) };
  }
  function $(id) { return document.getElementById(id); }

  function fillTop() {
    var t = $('df-top'); if (!t) return;
    var T = totals();
    t.innerHTML = ring(T.pct) +
      '<div style="min-width:0"><div style="font-weight:800;font-size:15px">AYT ilerlemen</div>' +
      '<div style="font-size:15px;font-weight:800;margin-top:4px;color:#14b8a6">' + T.tot + ' / ' + T.all + ' tik</div>' +
      '<div style="font-size:11px;font-weight:600;color:#64748b;margin-top:2px">' + T.doneAll + ' konu tamamen bitti</div></div>';
  }
  function chipCss(on) { return 'flex:none;display:flex;align-items:center;gap:6px;padding:8px 12px;border-radius:99px;font-weight:800;font-size:12px;border:2px solid ' + (on ? '#0d9488' : 'rgba(148,163,184,.45)') + ';background:' + (on ? '#0d9488' : 'transparent') + ';color:' + (on ? '#fff' : '#64748b'); }
  function fillChips(build) {
    var ch = $('df-chips'); if (!ch) return;
    if (build) {
      ch.innerHTML = '';
      DERS.forEach(function (D, i) {
        var b = document.createElement('button'); b.className = 'df-chip'; b.setAttribute('data-i', i);
        b.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">' + DICON[i] + '</svg><span></span>';
        b.onclick = function () { cur = i; fillChips(false); fillSub(); fillList(true); try { b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (e) {} };
        ch.appendChild(b);
      });
    }
    ch.querySelectorAll('.df-chip').forEach(function (b) {
      var i = +b.getAttribute('data-i'); b.style.cssText = chipCss(i === cur);
      b.querySelector('span').textContent = DERS[i][1] + ' %' + stat(i).pct;
    });
  }
  function fillSub() {
    var sb = $('df-sub'); if (!sb) return;
    var st2 = stat(cur);
    sb.innerHTML = '<div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;color:#64748b"><span>' + DERS[cur][1] + ': ' + st2.ticks + '/' + (st2.n * 3) + ' tik · ' + st2.done + ' konu bitti</span><span>%' + st2.pct + '</span></div>' +
      '<div style="height:9px;border-radius:99px;background:rgba(148,163,184,.3);margin-top:5px;overflow:hidden"><div class="df-bar" style="height:100%;width:' + st2.pct + '%;border-radius:99px;background:linear-gradient(90deg,#14b8a6,#7c3aed)"></div></div>' +
      '<div style="display:flex;justify-content:flex-end;gap:6px;margin-top:10px">' + LAB.map(function (t, i) { return '<div style="width:60px;text-align:center;font-size:10px;font-weight:800;color:' + COL[i] + '">' + t + '</div>'; }).join('') + '</div>';
  }
  function rowEl(k, anim) {
    var name = DERS[cur][2][k], c = get(cur, k), full = c[0] && c[1] && c[2], kk = key(cur, k);
    var it = el('div', 'display:flex;align-items:center;gap:6px;padding:9px 10px;margin-bottom:7px;border-radius:16px;border:1.5px solid ' + (full ? '#10b981' : 'rgba(148,163,184,.35)') + ';background:' + (full ? 'rgba(16,185,129,.14)' : 'rgba(148,163,184,.10)') + (anim ? ';animation-delay:' + Math.min(k, 14) * 22 + 'ms' : ''));
    it.className = anim ? 'df-row' : '';
    it.id = 'df-r' + k;
    it.appendChild(el('div', 'flex:1;min-width:0;font-weight:700;font-size:13px;line-height:1.25;color:var(--nk-ink,#0f172a)', (full ? '✅ ' : '') + name));
    for (var i = 0; i < 3; i++) (function (i) {
      var on = c[i];
      var b = document.createElement('button'); b.className = 'df-tick' + (popKey === kk + i ? ' df-pop' : '');
      b.style.cssText = 'width:60px;height:36px;flex:none;border-radius:11px;border:2px solid ' + COL[i] + ';background:' + (on ? COL[i] : 'transparent') + ';box-shadow:' + (on ? '0 2px 8px ' + COL[i] + '66' : 'none');
      b.setAttribute('aria-label', name + ' - ' + LAB[i]);
      b.onclick = function () { popKey = kk + i; toggle(cur, k, i); try { navigator.vibrate && navigator.vibrate(8); } catch (e) {} };
      it.appendChild(b);
    })(i);
    if (popKey && popKey.indexOf(kk) === 0 && full) it.classList.add('df-glow');
    return it;
  }
  function fillList(anim) {
    var list = $('df-list'); if (!list) return;
    list.innerHTML = '';
    for (var k = 0; k < DERS[cur][2].length; k++) list.appendChild(rowEl(k, anim));
  }
  // Tik atınca sadece o satır ve üstteki sayılar güncellenir; liste ve kaydırma yerinde kalır
  function refreshAfterToggle(k) {
    var old = $('df-r' + k); if (old) old.replaceWith(rowEl(k, false));
    fillTop(); fillChips(false); fillSub();
    popKey = null;
  }
  function render() {
    css();
    var r = host(); if (!r) return;
    r.innerHTML = '';
    var hd = document.createElement('div');
    hd.className = 'flex justify-between items-center border-b border-slate-200 pb-2';
    hd.style.marginBottom = '12px';
    hd.innerHTML = '<h2 class="text-xl font-semibold text-slate-800 flex items-center gap-2 font-display tracking-tight"><svg class="w-6 h-6 fill-current text-teal-600" viewBox="0 0 24 24"><path d="M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1 2v16h2V4H7zm4 3v2h6V7h-6zm0 4v2h6v-2h-6z"/></svg>Konu Defteri</h2>';
    r.appendChild(hd);
    var top = el('div', 'display:flex;align-items:center;gap:14px;padding:14px;border-radius:20px;background:linear-gradient(135deg,rgba(20,184,166,.14),rgba(124,58,237,.14));border:1.5px solid rgba(20,184,166,.3);margin-bottom:12px;color:var(--nk-ink,#0f172a)');
    top.id = 'df-top'; top.className = 'df-row'; r.appendChild(top);
    var chips = el('div', 'display:flex;gap:8px;overflow-x:auto;padding:2px 2px 10px;margin:0 -2px'); chips.id = 'df-chips'; r.appendChild(chips);
    var sub = el('div', 'margin-bottom:8px'); sub.id = 'df-sub'; r.appendChild(sub);
    var list = el('div', ''); list.id = 'df-list'; r.appendChild(list);
    fillTop(); fillChips(true); fillSub(); fillList(true);
  }

  function addBtn() {
    if (document.getElementById('nk-df-btn')) return true;
    var ref = document.getElementById('nav-formul'); if (!ref) return false;
    var b = document.createElement('button'); b.id = 'nk-df-btn'; b.title = 'Konu Defteri'; b.className = ref.className.replace(/hover:text-teal-600|text-teal-600|bg-teal-50/g, '').replace(/\s+/g,' ').trim() + ' text-slate-400';
    b.innerHTML = '<svg class="w-6 h-6 fill-current" viewBox="0 0 24 24"><path d="M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1 2v16h2V4H7zm4 3v2h6V7h-6zm0 4v2h6v-2h-6z"/></svg>';
    b.onclick = open;
    ref.parentNode.insertBefore(b, ref.nextSibling);
    return true;
  }
  var n = 0, t = setInterval(function () { if (addBtn() || ++n > 40) clearInterval(t); }, 500);
  window.__nkDefter = { open: open, render: render };
})();
