/* Net Kalkanım - Konu Defteri
   AYT derslerinin tüm konuları; her konuda 3 tik: 1) Çalıştım  2) Tekrar ettim  3) 2. tekrarı ettim.
   Veri appState.defter içinde: { "AYT MATEMATİK|Temel Kavramlar": { c:[1,0,0], t:zaman } } — ayarlarla buluta yedeklenir,
   cihazlar arasında en yeni değişiklik kazanır. */
(function () {
  'use strict';

  var DERS = [
    ['AYT MATEMATİK', 'Matematik', ['Temel Kavramlar', 'Sayı Basamakları, Bölme, EBOB-EKOK', 'Basit Eşitsizlikler ve Mutlak Değer', 'Üslü ve Köklü Sayılar', 'Çarpanlara Ayırma', 'Mantık', 'Kümeler ve Kartezyen Çarpım', 'Fonksiyonlar', 'Polinomlar', '2. Dereceden Denklemler', 'Karmaşık Sayılar', '2. Dereceden Eşitsizlikler', 'Parabol', 'Permütasyon, Kombinasyon, Binom', 'Olasılık', 'Trigonometri', 'Logaritma', 'Diziler', 'Limit ve Süreklilik', 'Türev', 'İntegral']],
    ['AYT GEOMETRİ', 'Geometri', ['Doğruda ve Üçgende Açılar', 'Dik ve Özel Üçgenler', 'İkizkenar ve Eşkenar Üçgen', 'Açıortay ve Kenarortay', 'Eşlik ve Benzerlik', 'Üçgende Alan', 'Açı-Kenar Bağıntıları', 'Çokgenler', 'Dörtgenler', 'Çemberde Açılar', 'Çemberde Uzunluk', 'Dairede Çevre ve Alan', 'Noktanın ve Doğrunun Analitiği', 'Dönüşüm Geometrisi', 'Katı Cisimler', 'Çemberin Analitiği']],
    ['AYT FİZİK', 'Fizik', ['Vektörler', 'Bağıl Hareket', "Newton'un Hareket Yasaları", 'Bir Boyutta Sabit İvmeli Hareket', 'Atışlar', 'İş, Güç ve Enerji', 'İtme ve Momentum', 'Tork ve Denge', 'Kütle ve Ağırlık Merkezi', 'Basit Makineler', 'Elektriksel Kuvvet ve Alan', 'Elektriksel Potansiyel', 'Düzgün Elektrik Alan ve Sığa', 'Manyetizma ve İndüksiyon', 'Alternatif Akım ve Transformatör', 'Çembersel Hareket', 'Dönme ve Açısal Momentum', 'Kütle Çekim ve Kepler', 'Basit Harmonik Hareket', 'Dalga Mekaniği', 'Elektromanyetik Dalgalar', 'Atom Fiziği ve Radyoaktivite', 'Modern Fizik', 'Modern Fiziğin Uygulamaları']],
    ['AYT KİMYA', 'Kimya', ['Modern Atom Teorisi', 'Gazlar', 'Sıvı Çözeltiler', 'Kimyasal Tepkimelerde Enerji', 'Kimyasal Tepkimelerde Hız', 'Kimyasal Tepkimelerde Denge', 'Asit-Baz Dengesi', 'Çözünürlük Dengesi', 'Kimya ve Elektrik', 'Karbon Kimyasına Giriş', 'Hidrokarbonlar', 'Fonksiyonel Gruplar', 'Enerji Kaynakları']],
    ['AYT BİYOLOJİ', 'Biyoloji', ['Sinir Sistemi', 'Endokrin Sistem', 'Duyu Organları', 'Destek ve Hareket', 'Sindirim Sistemi', 'Dolaşım ve Bağışıklık', 'Solunum Sistemi', 'Üriner Sistem', 'Üreme Sistemi', 'Komünite ve Popülasyon Ekolojisi', 'Genden Proteine', 'Genetik Mühendisliği ve Biyoteknoloji', 'Fotosentez ve Kemosentez', 'Hücresel Solunum', 'Bitki Biyolojisi', 'Canlılar ve Çevre']]
  ];
  var LAB = ['Çalıştım', 'Tekrar 1', 'Tekrar 2'];
  var COL = ['#0d9488', '#2563eb', '#7c3aed'];
  var cur = 0;

  function data() {
    if (typeof appState === 'undefined') return {};
    if (!appState.defter || typeof appState.defter !== 'object' || Array.isArray(appState.defter)) appState.defter = {};
    return appState.defter;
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
    save(); paint(true);
  }
  function el(tag, css, txt) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; }

  function root() {
    var r = document.getElementById('nk-defter');
    if (!r) {
      r = document.createElement('div'); r.id = 'nk-defter';
      r.style.cssText = 'position:fixed;inset:0;z-index:125;background:var(--tcard,#f8fafc);display:none;flex-direction:column;font-family:inherit';
      document.body.appendChild(r);
    }
    return r;
  }
  function open() { root().style.display = 'flex'; paint(); }
  function close() { root().style.display = 'none'; }

  function paint(keepScroll) {
    var r = root(), old = r.querySelector('#nk-df-list'), sc = old ? old.scrollTop : 0;
    r.innerHTML = '';
    var tot = 0, all = 0, doneAll = 0, topics = 0;
    for (var d = 0; d < DERS.length; d++) { var s = stat(d); tot += s.ticks; all += s.n * 3; doneAll += s.done; topics += s.n; }
    var pctAll = Math.round(tot * 100 / all);

    var head = el('div', 'padding:14px 16px 10px;border-bottom:1px solid rgba(148,163,184,.35)');
    var row = el('div', 'display:flex;align-items:center;justify-content:space-between');
    row.appendChild(el('div', 'font-weight:800;font-size:19px;color:var(--nk-ink,#0f172a)', '📒 Konu Defteri'));
    var x = el('button', 'font-weight:700;font-size:13px;color:#64748b;padding:6px 8px', 'KAPAT'); x.onclick = close; row.appendChild(x);
    head.appendChild(row);
    head.appendChild(el('div', 'margin-top:8px;font-size:12px;font-weight:700;color:#64748b', 'AYT genel ilerleme: %' + pctAll + ' · ' + doneAll + '/' + topics + ' konu bitti'));
    var bar = el('div', 'height:10px;border-radius:99px;background:rgba(148,163,184,.3);margin-top:6px;overflow:hidden');
    bar.appendChild(el('div', 'height:100%;width:' + pctAll + '%;border-radius:99px;background:linear-gradient(90deg,#0d9488,#2563eb,#7c3aed);transition:width .4s'));
    head.appendChild(bar);
    r.appendChild(head);

    var chips = el('div', 'display:flex;gap:8px;overflow-x:auto;padding:10px 12px;flex:none');
    DERS.forEach(function (D, i) {
      var st = stat(i), on = i === cur;
      var b = el('button', 'flex:none;padding:7px 12px;border-radius:99px;font-weight:800;font-size:12px;border:2px solid ' + (on ? '#0d9488' : 'rgba(148,163,184,.5)') + ';background:' + (on ? '#0d9488' : 'transparent') + ';color:' + (on ? '#fff' : '#64748b'), D[1] + ' %' + st.pct);
      b.onclick = function () { cur = i; paint(); };
      chips.appendChild(b);
    });
    r.appendChild(chips);

    var st2 = stat(cur);
    var sub = el('div', 'padding:0 16px 8px;flex:none');
    sub.appendChild(el('div', 'font-size:12px;font-weight:700;color:#64748b', DERS[cur][1] + ': ' + st2.done + '/' + st2.n + ' konu tamamen bitti (3 tik) · %' + st2.pct));
    var b2 = el('div', 'height:7px;border-radius:99px;background:rgba(148,163,184,.3);margin-top:5px;overflow:hidden');
    b2.appendChild(el('div', 'height:100%;width:' + st2.pct + '%;border-radius:99px;background:#0d9488;transition:width .4s'));
    sub.appendChild(b2);
    var legend = el('div', 'display:flex;justify-content:flex-end;gap:6px;margin-top:8px');
    LAB.forEach(function (t, i) { legend.appendChild(el('div', 'width:62px;text-align:center;font-size:10px;font-weight:800;color:' + COL[i], t)); });
    sub.appendChild(legend);
    r.appendChild(sub);

    var list = el('div', 'flex:1;overflow-y:auto;padding:0 12px 28px'); list.id = 'nk-df-list';
    DERS[cur][2].forEach(function (name, k) {
      var c = get(cur, k), full = c[0] && c[1] && c[2];
      var it = el('div', 'display:flex;align-items:center;gap:6px;padding:9px 10px;margin-bottom:7px;border-radius:14px;border:1.5px solid ' + (full ? '#10b981' : 'rgba(148,163,184,.4)') + ';background:' + (full ? 'rgba(16,185,129,.1)' : 'rgba(255,255,255,.55)'));
      var nm = el('div', 'flex:1;min-width:0;font-weight:700;font-size:13px;line-height:1.25;color:var(--nk-ink,#0f172a)', (full ? '✅ ' : '') + name);
      it.appendChild(nm);
      for (var i = 0; i < 3; i++) (function (i) {
        var on = c[i];
        var b = el('button', 'width:62px;height:36px;flex:none;border-radius:10px;font-weight:900;font-size:16px;border:2px solid ' + COL[i] + ';background:' + (on ? COL[i] : 'transparent') + ';color:' + (on ? '#fff' : COL[i]) + ';transition:all .15s', on ? '✓' : '');
        b.setAttribute('aria-label', name + ' - ' + LAB[i]);
        b.onclick = function () { toggle(cur, k, i); };
        it.appendChild(b);
      })(i);
      list.appendChild(it);
    });
    r.appendChild(list);
    if (keepScroll) list.scrollTop = sc;
  }

  function addBtn() {
    if (document.getElementById('nk-df-btn')) return true;
    var ref = document.getElementById('nav-formul'); if (!ref) return false;
    var b = document.createElement('button'); b.id = 'nk-df-btn'; b.title = 'Konu Defteri'; b.className = ref.className;
    b.innerHTML = '<svg class="w-5 h-5 fill-current" viewBox="0 0 24 24" style="width:20px;height:20px"><path d="M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1 2v16h2V4H7zm4 3v2h6V7h-6zm0 4v2h6v-2h-6z"/></svg>';
    b.onclick = open;
    ref.parentNode.insertBefore(b, ref);
    return true;
  }
  var n = 0, t = setInterval(function () { if (addBtn() || ++n > 40) clearInterval(t); }, 500);
  window.__nkDefter = { open: open, close: close };
})();
