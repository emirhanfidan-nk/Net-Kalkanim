/* Net Kalkanım - Sözlük sekmesi
   Kelimeler "SÖZLÜK" dersinin notlarıdır (ön yüz = kelime, arka yüz = anlam / doğru yazım).
   Böylece günlük tekrara, aramaya, yedeğe ve arkadaşa gönderme özelliğine otomatik dahil olurlar.
   Bu sekme onlara düzenli bir sözlük görünümü + hızlı ekleme + Gemini ile toplu ekleme verir. */
(function () {
  'use strict';
  var COURSE = 'SÖZLÜK', TOPIC = 'Kelimeler';
  var q = '', openId = null, mode = 'anlam';
  function mt(n) { return n.wt === 'yazim' ? 'yazim' : 'anlam'; }
  var YZ = function () { return mode === 'yazim'; };

  function $(id) { return document.getElementById(id); }
  // Yazım kartının arka yüzü: "Yanlış yazılışı: X\nKural: Y" (eski serbest metinler kural sayılır)
  function yzParse(t) {
    t = String(t || '').trim();
    var w = '', m = t.match(/^Yanlış yazılışı\s*:\s*([\s\S]*?)\s*(?:\.?\s*(?=Kural\s*:)|\n|$)/i);
    if (m) { w = m[1].replace(/\.+$/, '').trim(); t = t.slice(m[0].length); }
    return { w: w, r: t.replace(/^\s*Kural\s*:\s*/i, '').trim() };
  }
  function yzJoin(w, r) { return [w ? 'Yanlış yazılışı: ' + w : '', r ? 'Kural: ' + r : ''].filter(Boolean).join('\n'); }
  function yzHTML(word, back) {
    var p = yzParse(back);
    function row(ic, label, val, color, bg, extra) { return '<div style="display:flex;gap:8px;align-items:baseline;margin-top:5px;padding:6px 10px;border-radius:10px;background:' + bg + '"><span style="flex:none;font-size:11px;font-weight:900;color:' + color + ';min-width:56px">' + ic + ' ' + label + '</span><span style="min-width:0;font-weight:700;white-space:pre-wrap;overflow-wrap:anywhere;' + (extra || '') + '">' + esc(val) + '</span></div>'; }
    return row('✓', 'Doğru', word, '#059669', 'rgba(16,185,129,.16)') + (p.w ? row('✗', 'Yanlış', p.w, '#e11d48', 'rgba(244,63,94,.13)', 'text-decoration:line-through;text-decoration-color:#e11d48') : '') + (p.r ? row('ℹ', 'Kural', p.r, '#64748b', 'rgba(148,163,184,.16)') : '');
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) {
    return String(s || '').toLocaleLowerCase('tr-TR').replace(/[ıİ]/g, 'i').replace(/[şŞ]/g, 's').replace(/[ğĞ]/g, 'g').replace(/[üÜ]/g, 'u').replace(/[öÖ]/g, 'o').replace(/[çÇ]/g, 'c').replace(/\s+/g, ' ').trim();
  }
  function norm2(s) { return String(s || '').toLocaleLowerCase('tr-TR').trim(); } // harf farkını korur
  function toast(m, err) { try { showToast(m, !!err); } catch (e) {} }
  function words() { return (appState.notes || []).filter(function (n) { return n.course === COURSE && mt(n) === mode; }); }
  function allWords() { return (appState.notes || []).filter(function (n) { return n.course === COURSE; }); }
  function ensureCourse() {
    try {
      if (appState.categories && !appState.categories[COURSE]) {
        appState.categories[COURSE] = [TOPIC];
        ['populateCategoryDropdowns', 'populateArchiveFilters', 'buildHomeFilters'].forEach(function (f) { try { window[f](); } catch (e) {} });
      }
    } catch (e) {}
  }

  async function addWord(w, m, md) {
    md = md || mode;
    w = String(w || '').trim(); m = String(m || '').trim();
    if (!w) return 'empty';
    var dup = allWords().find(function (n) { return mt(n) === md && norm(n.note) === norm(w); });
    if (dup) return 'dup';
    ensureCourse();
    var days = (appState.noteIntervals && appState.noteIntervals[0]) || 1;
    var nd = getNowTR(); nd.setDate(nd.getDate() + days);
    var note = {
      id: Date.now() + Math.floor(Math.random() * 1000), course: COURSE, topic: TOPIC, wt: md, img: null, note: w, note_back: m || null, note_back_img: null,
      stage: 0, nextReview: formatDate(nd), lastReviewedDate: '', createdDate: formatDate(getNowTR()), sortOrder: Date.now()
    };
    appState.notes.push(note);
    try { recordActivityToday(); } catch (e) {}
    await saveNote(note);
    return 'ok';
  }

  /* ---------- Görünüm ---------- */
  function css() {
    if ($('nk-sz-css')) return;
    var st = document.createElement('style'); st.id = 'nk-sz-css';
    st.textContent =
      '@keyframes szIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
      '@keyframes szPop{0%{transform:scale(.9);opacity:0}100%{transform:scale(1);opacity:1}}' +
      '.sz-card{animation:szIn .3s cubic-bezier(.16,1,.3,1) both;transition:transform .12s,border-color .2s,background-color .2s}.sz-card:active{transform:scale(.985)}' +
      '.sz-btn{transition:transform .12s,filter .2s}.sz-btn:active{transform:scale(.95)}' +
      '.sz-still .sz-card{animation:none}' +
      '.sz-modal{animation:szPop .22s cubic-bezier(.16,1,.3,1)}';
    document.head.appendChild(st);
  }
  var BOOK = '<svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22"><path d="M18 2H8a3 3 0 0 0-3 3v14a3 3 0 0 0 3 3h11v-2H8a1 1 0 0 1 0-2h11V4a2 2 0 0 0-1-2zM8 4h9v10H8a3 3 0 0 0-1 .2V5a1 1 0 0 1 1-1z"/></svg>';
  var SPARK = '<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z"/></svg>';
  var PLUS = '<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z"/></svg>';
  var PEN = '<svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15"><path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75z"/></svg>';
  var SEND = '<svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg>';
  var TRASH = '<svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6zM19 4h-3.5l-1-1h-5l-1 1H5v2h14z"/></svg>';

  function render(still) {
    css(); ensureCourse();
    var r = $('sozluk-root'); if (!r) return;
    r.classList.toggle('sz-still', still === true); // aynı ekranda güncellerken giriş animasyonu tekrar oynamasın
    var all = words().slice().sort(function (a, b) { return String(a.note).localeCompare(String(b.note), 'tr'); });
    var nq = norm(q);
    var list = nq ? all.filter(function (n) { return norm(n.note).indexOf(nq) >= 0 || norm(n.note_back).indexOf(nq) >= 0; }) : all;
    var scroll = window.scrollY;

    var h = '<div class="flex justify-between items-center border-b border-slate-200 pb-2" style="margin-bottom:12px"><h2 class="text-xl font-semibold text-slate-800 flex items-center gap-2 font-display tracking-tight"><span class="text-violet-500" style="display:flex">' + BOOK + '</span>Sözlük</h2></div>';
    h += '<div style="display:flex;gap:6px;padding:4px;border-radius:16px;background:rgba(148,163,184,.18);margin-bottom:12px">' + [['anlam','Kelime anlamları'],['yazim','Yazım hataları']].map(function (t) { var on = mode === t[0]; return '<button class="sz-btn sz-mode" data-m="' + t[0] + '" style="flex:1;padding:10px 6px;border-radius:12px;font-weight:800;font-size:13px;' + (on ? 'color:#fff;background:linear-gradient(135deg,#7c3aed,#6366f1);box-shadow:0 3px 10px rgba(124,58,237,.35)' : 'color:#64748b') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    h += '<div style="display:flex;align-items:center;gap:12px;padding:14px;border-radius:20px;background:linear-gradient(135deg,rgba(124,58,237,.16),rgba(20,184,166,.14));border:1.5px solid rgba(124,58,237,.28);margin-bottom:12px;color:var(--nk-ink,#0f172a)" class="sz-card">' +
      '<div style="width:46px;height:46px;border-radius:14px;background:linear-gradient(135deg,#8b5cf6,#14b8a6);color:#fff;display:flex;align-items:center;justify-content:center;flex:none">' + BOOK + '</div>' +
      '<div style="min-width:0"><div style="font-weight:800;font-size:15px">' + all.length + (YZ() ? ' yazım hatası' : ' kelime') + '</div><div style="font-size:12px;font-weight:600;color:#64748b;margin-top:2px">' + (YZ() ? 'Yanlış yazdığın kelimelerin doğrusunu biriktir, istediğin zaman bak.' : 'Anlamını bilmediğin kelimeleri biriktir, tekrar etmeden istediğin zaman bak.') + '</div></div></div>';
    h += '<div style="display:flex;gap:8px;margin-bottom:12px">' +
      '<button id="sz-add" class="sz-btn" style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px;padding:12px;border-radius:14px;font-weight:800;font-size:13px;color:#fff;background:linear-gradient(135deg,#7c3aed,#6366f1);box-shadow:0 4px 14px rgba(124,58,237,.35)">' + PLUS + 'Kelime ekle</button>' +
      '<button id="sz-gm" class="sz-btn" style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px;padding:12px;border-radius:14px;font-weight:800;font-size:13px;color:#7c3aed;background:rgba(124,58,237,.1);border:2px solid rgba(124,58,237,.4)">' + SPARK + 'Gemini ile ekle</button></div>';
    if (all.length > 4) h += '<input id="sz-q" type="search" placeholder="Ara..." value="' + esc(q) + '" style="width:100%;padding:11px 14px;border-radius:14px;border:1.5px solid rgba(148,163,184,.45);background:rgba(148,163,184,.1);font-size:14px;font-weight:600;margin-bottom:12px;color:inherit;outline:none">';

    if (!all.length) {
      h += '<div class="sz-card" style="text-align:center;padding:34px 18px;border-radius:20px;border:2px dashed rgba(148,163,184,.5);color:#64748b"><div style="font-size:34px">📖</div><div style="font-weight:800;margin-top:6px">' + (YZ() ? 'Henüz yazım hatası yok</div><div style="font-size:12px;margin-top:4px;line-height:1.5">Sık yanlış yazdığın bir kelimeyi ekle. Örneğin "yanlış" (yanlız değil).' : 'Henüz kelime yok</div><div style="font-size:12px;margin-top:4px;line-height:1.5">İlk kelimeni ekle. Örneğin "grift" yazıp anlamını yaz.') + '</div></div>';
    } else if (!list.length) {
      h += '<div style="text-align:center;padding:24px;color:#64748b;font-weight:700">Eşleşen kelime yok</div>';
    } else {
      var last = '', n = 0;
      list.forEach(function (w, i) {
        var L = String(w.note || '?').trim().charAt(0).toLocaleUpperCase('tr-TR');
        if (L !== last) { last = L; h += '<div style="margin:14px 0 6px;display:flex;align-items:center;gap:8px"><span style="width:26px;height:26px;border-radius:9px;background:rgba(124,58,237,.15);color:#7c3aed;font-weight:900;font-size:13px;display:flex;align-items:center;justify-content:center">' + esc(L) + '</span><span style="flex:1;height:1px;background:rgba(148,163,184,.3)"></span></div>'; }
        var op = openId === w.id;
        var yz = YZ();
        h += '<div class="sz-card" data-id="' + w.id + '" style="animation-delay:' + Math.min(i, 12) * 20 + 'ms;padding:12px 14px;margin-bottom:8px;border-radius:16px;border:1.5px solid ' + (op ? '#8b5cf6' : 'rgba(148,163,184,.35)') + ';background:' + (op ? 'rgba(124,58,237,.1)' : 'rgba(148,163,184,.09)') + ';color:var(--nk-ink,#0f172a);cursor:pointer">' +
          (yz ? '<div style="font-size:13px">' + yzHTML(w.note, w.note_back) + '</div>' : '<div style="font-weight:800;font-size:16px">' + esc(w.note) + '</div>') +
          (yz ? '' : w.note_back ? '<div style="font-size:13px;font-weight:600;color:#64748b;margin-top:3px;line-height:1.45;white-space:pre-wrap">' + esc(w.note_back) + '</div>' : '<div style="font-size:12px;color:#94a3b8;margin-top:3px">Anlam eklenmemiş</div>') +
          (op ? '<div style="display:flex;gap:8px;margin-top:10px"><button class="sz-btn sz-ed" data-id="' + w.id + '" style="display:flex;align-items:center;gap:5px;padding:7px 12px;border-radius:10px;font-weight:800;font-size:12px;background:rgba(20,184,166,.15);color:#0d9488">' + PEN + 'Düzenle</button><button class="sz-btn sz-snd" data-id="' + w.id + '" style="display:flex;align-items:center;gap:5px;padding:7px 12px;border-radius:10px;font-weight:800;font-size:12px;background:rgba(124,58,237,.15);color:#7c3aed">' + SEND + 'Gönder</button><button class="sz-btn sz-del" data-id="' + w.id + '" style="display:flex;align-items:center;gap:5px;padding:7px 12px;border-radius:10px;font-weight:800;font-size:12px;background:rgba(244,63,94,.13);color:#e11d48">' + TRASH + 'Sil</button></div>' : '') +
          '</div>';
      });
    }
    r.innerHTML = h;
    window.scrollTo(0, scroll);
    r.querySelectorAll('.sz-mode').forEach(function (b) { b.onclick = function () { mode = b.getAttribute('data-m'); q = ''; openId = null; render(); }; });
    $('sz-add').onclick = function () { editor(null); };
    $('sz-gm').onclick = gemini;
    var qi = $('sz-q');
    if (qi) qi.oninput = function () { q = qi.value; var pos = qi.selectionStart; render(true); var n2 = $('sz-q'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} } };
    r.querySelectorAll('.sz-card[data-id]').forEach(function (c) {
      c.onclick = function (e) { if (e.target.closest('button')) return; var id = +c.getAttribute('data-id'); openId = openId === id ? null : id; render(true); };
    });
    r.querySelectorAll('.sz-ed').forEach(function (b) { b.onclick = function () { editor(+b.getAttribute('data-id')); }; });
    r.querySelectorAll('.sz-snd').forEach(function (b) { b.onclick = function () { if (window.__nkFr) window.__nkFr.sendItem('note', +b.getAttribute('data-id')); else toast('Arkadaşlar yüklenmedi', true); }; });
    r.querySelectorAll('.sz-del').forEach(function (b) {
      b.onclick = function () {
        var id = +b.getAttribute('data-id');
        showCustomConfirm('Bu kelimeyi silmek istediğine emin misin?', async function () {
          appState.notes = appState.notes.filter(function (n) { return n.id !== id; });
          await deleteNote(id); openId = null; render(true);
          try { updateHomeStats(); } catch (e) {}
        });
      };
    });
  }

  /* ---------- Ekle / düzenle penceresi ---------- */
  function sheet(inner) {
    var ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.6);z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;padding:12px';
    var box = document.createElement('div'); box.className = 'sz-modal';
    box.style.cssText = 'background:#fff;border-radius:24px;padding:18px;width:100%;max-width:420px;max-height:90vh;overflow-y:auto;color:#0f172a';
    box.innerHTML = inner; ov.appendChild(box);
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
    return { ov: ov, box: box };
  }
  var FIELD = 'width:100%;padding:12px 14px;border-radius:14px;border:1.5px solid #cbd5e1;background:#f8fafc;font-size:15px;font-weight:600;color:#0f172a;outline:none;font-family:inherit';
  function editor(id) {
    var cur = id ? words().find(function (n) { return n.id === id; }) : null;
    var s = sheet('<div style="font-weight:800;font-size:17px;margin-bottom:12px;display:flex;align-items:center;gap:8px;color:#7c3aed">' + BOOK + (cur ? 'Düzenle' : (YZ() ? 'Yeni yazım hatası' : 'Yeni kelime')) + '</div>' +
      '<label style="font-size:11px;font-weight:800;color:#64748b">' + (YZ() ? '✓ DOĞRU YAZIM' : 'KELİME') + '</label><input id="sz-w" maxlength="60" style="' + FIELD + ';margin:4px 0 12px" value="' + esc(cur ? cur.note : '') + '">' +
      (window.__nkGemini && window.__nkGemini.has() ? '<button type="button" id="sz-ai" class="sz-btn" style="width:100%;display:flex;align-items:center;justify-content:center;gap:6px;padding:10px;border-radius:12px;font-weight:800;font-size:13px;color:#7c3aed;background:rgba(124,58,237,.12);margin:0 0 12px">' + SPARK + 'Gemini ile doldur</button>' : '') +
      (YZ() ? '<label style="font-size:11px;font-weight:800;color:#e11d48">✗ YANLIŞ YAZILIŞI</label><input id="sz-x" maxlength="60" style="' + FIELD + ';margin:4px 0 12px" value="' + esc(yzParse(cur && cur.note_back).w) + '">' : '') +
      '<label style="font-size:11px;font-weight:800;color:#64748b">' + (YZ() ? 'KURAL' : 'ANLAMI') + '</label><textarea id="sz-m" rows="3" maxlength="400" style="' + FIELD + ';margin:4px 0 14px;resize:none">' + esc(cur ? (YZ() ? yzParse(cur.note_back).r : cur.note_back || '') : '') + '</textarea>' +
      '<div style="display:flex;gap:8px"><button id="sz-c" style="flex:1;padding:12px;border-radius:14px;font-weight:800;background:#f1f5f9;color:#475569">Vazgeç</button><button id="sz-s" style="flex:1.4;padding:12px;border-radius:14px;font-weight:800;color:#fff;background:linear-gradient(135deg,#7c3aed,#6366f1)">Kaydet</button></div>');
    var w = s.box.querySelector('#sz-w'), m = s.box.querySelector('#sz-m');
    setTimeout(function () { try { w.focus(); } catch (e) {} }, 120);
    var ai = s.box.querySelector('#sz-ai');
    if (ai) ai.onclick = async function () {
      var term = w.value.trim(), x = s.box.querySelector('#sz-x');
      if (!term && x) term = x.value.trim();
      if (!term) { toast('Önce kelimeyi yaz', true); return; }
      var old = ai.innerHTML, save = s.box.querySelector('#sz-s'), yz = YZ(); ai.disabled = true; save.disabled = true; ai.textContent = 'Gemini bakıyor…';
      try {
        var r = await window.__nkGemini.word(yz ? 'yazim' : 'anlam', term);
        if (!s.ov.isConnected) return;
        var nw = r && String((yz ? r.dogru : r.kelime) || '').trim(), mt2 = r && String((yz ? r.kural : r.anlam) || '').trim();
        if (!r || r.bulunamadi || !mt2) toast('Gemini bu kelimeyi bulamadı. Yazımını kontrol et.', true);
        else {
          if (nw) w.value = nw.slice(0, 60);
          if (x) x.value = r.yanlis && norm2(r.yanlis) !== norm2(w.value) ? String(r.yanlis).slice(0, 60) : '';
          m.value = mt2.slice(0, 400);
          toast(r.tdk ? 'TDK sözlüğüne göre dolduruldu ✓' : 'TDK\'den doğrulayamadım. Kaydetmeden kontrol et.', !r.tdk);
        }
      } catch (e) { toast(e.message || 'Gemini çalışmadı', true); }
      ai.innerHTML = old; ai.disabled = false; save.disabled = false;
    };
    s.box.querySelector('#sz-c').onclick = function () { s.ov.remove(); };
    s.box.querySelector('#sz-s').onclick = async function () {
      var wv = w.value.trim(), mv = m.value.trim(), x = s.box.querySelector('#sz-x'); if (x) mv = yzJoin(x.value.trim(), mv);
      if (!wv) { toast('Önce kelimeyi yaz', true); return; }
      if (cur) {
        if (norm(wv) !== norm(cur.note) && words().some(function (n) { return n.id !== cur.id && norm(n.note) === norm(wv); })) { toast('Bu kelime zaten var', true); return; }
        cur.note = wv; cur.note_back = mv || null; await saveNote(cur); toast('Kelime güncellendi');
      } else {
        var r = await addWord(wv, mv);
        if (r === 'dup') { toast('Bu kelime zaten sözlükte', true); return; }
        toast('Kelime eklendi ✓');
      }
      s.ov.remove(); render(true);
    };
  }

  /* ---------- Gemini ile ekle ---------- */
  function prompt() {
    if (YZ()) return 'Bu sohbette benimle normal konuşmaya devam et. Ben "yazım hatası hazırla" dersem (ya da sohbette yanlış yazdığım kelimeler için sözlüğe ekle dersem) ilgili kelimeleri tam olarak şu biçimde yaz, başka hiçbir şey ekleme:\nKELİME: (kelimenin doğru yazımı)\nANLAM: Yanlış yazılışı: (sık yapılan yanlış yazım). Kural: (en fazla 1 kısa cümle)\nBirden fazla kelime varsa her biri için bu iki satırı arka arkaya yaz, kelimelerin arasında bir boş satır bırak. Metin düz yazı olsun: yıldız, tırnak, başlık, madde işareti kullanma.\nŞimdi sadece "Hazır" de.';
    return 'Bu sohbette benimle normal konuşmaya devam et. Ben "sözlük hazırla" dersem (ya da sohbette bana anlattığın/sorduğum kelimeler için sözlüğe ekle dersem) ilgili kelimeleri tam olarak şu biçimde yaz, başka hiçbir şey ekleme:\n' +
      'KELİME: (kelimenin doğru yazımı)\nANLAM: (kısa ve net anlamı, en fazla 2 cümle; sık yanlış yazılan bir kelimeyse sonuna "Doğru yazım: ..." ekle)\n' +
      'Birden fazla kelime varsa her biri için bu iki satırı arka arkaya yaz, kelimelerin arasında bir boş satır bırak. Metin düz yazı olsun: yıldız, tırnak, başlık, madde işareti kullanma.\nŞimdi sadece "Hazır" de.';
  }
  function copy(text) {
    function fb() { try { var ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); return true; } catch (e) { return false; } }
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fb(); });
    return Promise.resolve(fb());
  }
  function parseWords(t) {
    var out = [], cur = null;
    String(t || '').replace(/\*\*/g, '').split(/\r?\n/).forEach(function (line) {
      var a = line.match(/^\s*[-*•>\s]*KEL[İI]ME\s*[:：]\s*(.+)$/i), b = line.match(/^\s*[-*•>\s]*ANLAM(?:I)?\s*[:：]\s*(.*)$/i);
      if (a) { cur = { w: a[1].trim(), m: '' }; out.push(cur); }
      else if (b && cur) { cur.m = b[1].trim(); }
      else if (cur && line.trim() && !/^\s*[-*•>\s]*(KEL[İI]ME|ANLAM)/i.test(line) && cur.m) { cur.m += ' ' + line.trim(); }
    });
    if (!out.length) {
      String(t || '').split(/\r?\n/).forEach(function (line) {
        var m = line.match(/^\s*[-*•\d.)\s]*([^:=\-–—]{1,40}?)\s*[:=\-–—]\s*(.+)$/);
        if (m) out.push({ w: m[1].trim(), m: m[2].trim() });
      });
    }
    return out.filter(function (x) { return x.w; });
  }
  function gemini() {
    function step(n, tx) { return '<div style="display:flex;gap:10px;align-items:flex-start;margin:8px 0"><span style="flex:none;width:22px;height:22px;border-radius:50%;background:#ede9fe;color:#7c3aed;font-weight:900;font-size:12px;display:flex;align-items:center;justify-content:center">' + n + '</span><span style="font-size:13px;line-height:1.5;color:#334155">' + tx + '</span></div>'; }
    var s = sheet('<div style="font-weight:800;font-size:17px;color:#7c3aed;display:flex;align-items:center;gap:8px">' + SPARK + 'Gemini ile ' + (YZ() ? 'yazım hatası' : 'kelime') + ' ekle</div>' +
      '<p style="font-size:12px;color:#64748b;margin:6px 0 4px;line-height:1.5">Gemini\'ye kelimelerin anlamını yazdır, tek seferde sözlüğüne aktar.</p>' +
      step(1, '<button id="sz-cp" style="font-weight:800;color:#fff;background:linear-gradient(135deg,#7c3aed,#6366f1);padding:6px 12px;border-radius:10px;font-size:12px">Komutu kopyala</button>') +
      step(2, 'Gemini\'de <b>yeni bir sohbet</b> aç, komutu yapıştırıp gönder. (Her yeni sohbetin başında bir kez.)') +
      step(3, '' + (YZ() ? 'Kelimeleri yaz ve sonuna <b>yazım hatası hazırla</b> de. Örn: "yanlış, herkes, kırgın yazım hatası hazırla".' : 'Kelimeleri yaz ve sonuna <b>sözlük hazırla</b> de. Örn: "grift, hümanist, mütevazı sözlük hazırla".') + '') +
      step(4, 'Gemini\'nin cevabını kopyala, aşağıya yapıştır, <b>Sözlüğe ekle</b>\'ye bas.') +
      '<textarea id="sz-t" placeholder="Gemini\'nin cevabını buraya yapıştır..." style="' + FIELD + ';height:110px;margin:8px 0 10px;resize:none;font-size:13px"></textarea>' +
      '<div style="display:flex;gap:8px"><button id="sz-c" style="flex:1;padding:12px;border-radius:14px;font-weight:800;background:#f1f5f9;color:#475569">Kapat</button><button id="sz-go" style="flex:1.4;padding:12px;border-radius:14px;font-weight:800;color:#fff;background:linear-gradient(135deg,#7c3aed,#6366f1)">Sözlüğe ekle</button></div>');
    s.box.querySelector('#sz-c').onclick = function () { s.ov.remove(); };
    s.box.querySelector('#sz-cp').onclick = function () { copy(prompt()).then(function (ok) { toast(ok ? 'Komut kopyalandı. Gemini\'ye yapıştır.' : 'Kopyalanamadı', !ok); }); };
    s.box.querySelector('#sz-go').onclick = async function () {
      var list = parseWords(s.box.querySelector('#sz-t').value);
      if (!list.length) { toast('Kelime bulamadım. Gemini cevabını yapıştırdığından emin ol.', true); return; }
      var ok = 0, dup = 0;
      for (var i = 0; i < list.length; i++) { var bk = list[i].m; if (YZ()) { var yp = yzParse(bk); bk = yzJoin(yp.w, yp.r); } var r = await addWord(list[i].w, bk); if (r === 'ok') ok++; else if (r === 'dup') dup++; }
      try { await saveSettings(); } catch (e) {}
      toast(ok + ' kelime eklendi' + (dup ? ', ' + dup + ' tanesi zaten vardı' : ''));
      s.ov.remove(); render();
    };
  }

  /* ---------- Üst çubuk düğmesi ---------- */
  function addBtn() {
    if ($('nk-sz-btn')) return true;
    var ref = $('nk-df-btn') || $('nav-formul'); if (!ref) return false;
    var b = document.createElement('button'); b.id = 'nk-sz-btn'; b.title = 'Sözlük'; b.setAttribute('aria-label', 'Sözlük'); b.className = ref.className.replace(/hover:text-teal-600|text-teal-600|bg-teal-50/g, '').replace(/\s+/g,' ').trim() + ' text-slate-400';
    b.innerHTML = '<svg class="w-6 h-6 fill-current" viewBox="0 0 24 24"><path d="M18 2H8a3 3 0 0 0-3 3v14a3 3 0 0 0 3 3h11v-2H8a1 1 0 0 1 0-2h11V4a2 2 0 0 0-1-2zM8 4h9v10H8a3 3 0 0 0-1 .2V5a1 1 0 0 1 1-1z"/></svg>';
    b.onclick = function () { try { switchTab('sozluk'); } catch (e) {} };
    ref.parentNode.insertBefore(b, ref.nextSibling);
    return true;
  }
  var n = 0, t = setInterval(function () { if (addBtn() || ++n > 40) clearInterval(t); }, 500);
  window.__nkSozluk = { render: render, yazimHTML: yzHTML };
})();
