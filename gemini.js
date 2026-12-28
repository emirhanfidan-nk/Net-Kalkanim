/* Net Kalkanım - Gemini (isteğe bağlı, kullanıcının kendi anahtarıyla)
   - Anahtar yalnızca bu telefonda (localStorage) durur; buluta yedeklenmez.
   - Anahtar yoksa uygulamada hiçbir Gemini düğmesi görünmez.
   - Ayar kartı gizlidir: Profil'deki üst seviye kartına art arda 5 kez dokununca açılır. */
(function () {
  'use strict';
  var KEY = 'nk_gemini_key', ON = 'nk_gemini_on', BASE = 'https://generativelanguage.googleapis.com/v1beta/';
  var MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash'];
  var good = null;
  function $(id) { return document.getElementById(id); }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function has() { return !!get(KEY); }
  function toast(m, err) { try { showToast(m, !!err); } catch (e) {} }

  function fail(msg, status) { var e = new Error(msg); e.status = status; return e; }
  function explain(status, body) {
    if (status === 429) return 'Ücretsiz kullanım sınırı doldu. Biraz sonra tekrar dene.';
    if (status === 401 || status === 403 || /API key/i.test(body)) return 'Anahtar kabul edilmedi. Profil\'den kontrol et.';
    if (status >= 500) return 'Gemini şu an yoğun. Tekrar dene.';
    return 'Gemini hata verdi (' + status + ').';
  }
  async function req(path, body, signal) {
    var r = await fetch(BASE + path, { method: body ? 'POST' : 'GET', cache: 'no-store', signal: signal, headers: { 'x-goog-api-key': get(KEY), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) { var t = ''; try { t = await r.text(); } catch (e) {} throw fail(explain(r.status, t), r.status); }
    return r.json();
  }
  async function listModel(signal) {
    var j = await req('models?pageSize=200', null, signal);
    var names = (j.models || []).filter(function (m) { return (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0; })
      .map(function (m) { return String(m.name).replace('models/', ''); })
      .filter(function (n) { return /flash/.test(n) && !/image|tts|audio|live|embed/.test(n); }).sort().reverse();
    return names.filter(function (n) { return /lite/.test(n); })[0] || names[0];
  }
  // parts: Gemini "parts" dizisi. Dönüş: JSON nesnesi.
  async function ask(parts, ms) {
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, ms || 15000);
    try {
      var body = { contents: [{ role: 'user', parts: parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.1 } };
      var queue = (good ? [good] : []).concat(MODELS.filter(function (m) { return m !== good; })), j = null, listed = false;
      for (var i = 0; i < queue.length && !j; i++) {
        try { j = await req('models/' + queue[i] + ':generateContent', body, ctl.signal); good = queue[i]; }
        catch (e) {
          if (e.status !== 404) throw e; // model adı yoksa sıradakini dene
          if (i === queue.length - 1 && !listed) { listed = true; var m = await listModel(ctl.signal); if (m) queue.push(m); }
        }
      }
      if (!j) throw fail('Uygun Gemini modeli bulunamadı.');
      var c = j.candidates && j.candidates[0];
      var txt = ((c && c.content && c.content.parts) || []).filter(function (p) { return !p.thought; }).map(function (p) { return p.text || ''; }).join('');
      var out = JSON.parse(txt.replace(/^\s*```(?:json)?|```\s*$/g, '').trim());
      return Array.isArray(out) ? out[0] : out;
    } catch (e) {
      if (e.name === 'AbortError') throw fail('Gemini geç kaldı. İnterneti kontrol edip tekrar dene.');
      if (e.name === 'SyntaxError') throw fail('Gemini anlaşılır bir cevap vermedi. Tekrar dene.');
      if (e.name === 'TypeError') throw fail('Gemini\'ye ulaşılamadı. İnterneti kontrol et.');
      throw e;
    } finally { clearTimeout(timer); }
  }

  /* ---------- Sözlük (TDK ile doğrulamalı) ---------- */
  function low(s) { return String(s || '').toLocaleLowerCase('tr-TR').trim(); }
  async function tdk(term) {
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 8000);
    try {
      var r = await fetch('api/tdk?q=' + encodeURIComponent(low(term)), { signal: ctl.signal, cache: 'no-store' });
      if (!r.ok) return null;
      var j = await r.json();
      return typeof j.found === 'boolean' ? j : null;
    } catch (e) { return null; } finally { clearTimeout(timer); }
  }
  var NO = 'Yalnızca JSON ver. Emin olamıyorsan ya da böyle bir kelime yoksa {"bulunamadi":true} ver; uydurma.';
  async function meaning(term) {
    var t = await tdk(term);
    // TDK'de varsa anlam doğrudan TDK'den gelir
    if (t && t.found && t.anlamlar.length) {
      var a = t.anlamlar.length > 1 ? t.anlamlar.map(function (x, i) { return (i + 1) + ') ' + x; }).join(' ') : t.anlamlar[0];
      return { kelime: t.madde, anlam: a, tdk: true };
    }
    var r = await ask([{ text: 'Aşağıdaki Türkçe kelime ya da deyimin anlamını YKS öğrencisine açıkla: {"kelime":"doğru yazımı","anlam":"kısa ve net anlamı, en fazla 2 cümle"}. ' + NO + '\nİfade: ' + JSON.stringify(term) }], 15000);
    if (r) r.tdk = false;
    return r;
  }
  async function spelling(term) {
    var r = await ask([{ text: 'TDK yazım kılavuzuna göre aşağıdaki ifadeyi incele. Doğru ya da yanlış yazılmış olabilir: {"dogru":"doğru yazımı","yanlis":"sık yapılan yanlış yazımı","kural":"en fazla 1-2 kısa cümlelik kural"}. ' + NO + '\nİfade: ' + JSON.stringify(term) }], 15000);
    var d = r && !r.bulunamadi ? low(r.dogru) : '', y = r && !r.bulunamadi ? low(r.yanlis) : '';
    var forms = [low(term), d, y].filter(function (x, i, l) { return x && l.indexOf(x) === i; });
    // boşluklu bir ifadenin bitişik hali de denenir
    forms.slice().forEach(function (f) { var j = f.replace(/ /g, ''); if (forms.indexOf(j) < 0) forms.push(j); });
    var res = await Promise.all(forms.map(tdk));
    var found = forms.filter(function (f, i) { return res[i] && res[i].found; });
    if (found.length !== 1) { if (r) r.tdk = false; return r; }
    var ok = found[0];
    if (r && !r.bulunamadi && d === ok) { r.tdk = true; return r; }
    // Gemini TDK ile çelişti: doğrusunu vererek yeniden sor
    var wrong = forms.filter(function (f) { return f !== ok && (f === y || f === d || f === low(term)); })[0] || '';
    var k = '';
    try {
      var r2 = await ask([{ text: 'TDK sözlüğüne göre doğru yazım "' + ok + '"' + (wrong ? ', "' + wrong + '" yanlıştır' : '') + '. Bunu açıklayan yazım kuralını en fazla 1-2 kısa cümleyle yaz: {"kural":"..."}. Yalnızca JSON ver.' }], 12000);
      k = String((r2 && r2.kural) || '');
    } catch (e) {}
    return { dogru: ok, yanlis: wrong, kural: k || 'TDK sözlüğünde "' + ok + '" biçiminde geçer.', tdk: true };
  }
  function word(kind, term) { return kind === 'yazim' ? spelling(term) : meaning(term); }

  /* ---------- Fotoğraftan ders / konu ---------- */
  var seq = 0, lastAuto = { c: '', t: '' };
  function note(text) {
    var el = $('nk-gm-note');
    if (!el) {
      var ref = $('btn-pick-topic'); if (!ref) return;
      el = document.createElement('p'); el.id = 'nk-gm-note'; el.style.cssText = 'font-size:12px;font-weight:700;color:#7c3aed;margin-top:6px';
      ref.parentNode.appendChild(el);
    }
    el.textContent = text || ''; el.style.display = text ? '' : 'none';
  }
  // Elle seçilmiş ders/konunun üstüne yazılmaz
  function free() {
    var c = $('q-course').value, t = $('q-topic').value;
    var mine = !!c && c === lastAuto.c && t === lastAuto.t;
    return { all: !c || mine, topic: !!c && !t };
  }
  function shrink(src) {
    return new Promise(function (ok, no) {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, 900 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(im.width * k)); cv.height = Math.max(1, Math.round(im.height * k));
        var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, 0, cv.width, cv.height);
        ok(cv.toDataURL('image/jpeg', 0.7).split(',')[1]);
      };
      im.onerror = no; im.src = src;
    });
  }
  async function classify() {
    if (!has() || !$('q-course')) return;
    var img = $('upload-final-img'), src = img && img.getAttribute('src'); if (!src) return;
    var f = free(); if (!f.all && !f.topic) return;
    var cats = {}, only = f.all ? null : $('q-course').value;
    Object.keys(appState.categories || {}).forEach(function (c) { if (c !== 'SÖZLÜK' && (!only || c === only)) cats[c] = appState.categories[c]; });
    if (!Object.keys(cats).length) return;
    var my = ++seq;
    function stale() { return my !== seq || img.getAttribute('src') !== src || $('editor-area').classList.contains('hidden'); }
    note('✨ Gemini ders ve konuya bakıyor…');
    try {
      var data = await shrink(src);
      var r = await ask([{ inline_data: { mime_type: 'image/jpeg', data: data } }, { text: 'Bu bir YKS sorusu ya da ders notu. Aşağıdaki listeden en uygun dersi ve o dersin altındaki konuyu seç. Adları harfi harfine listedeki gibi yaz. Yalnızca JSON ver: {"ders":"...","konu":"..."}. Emin olamadığın alanı boş bırak.\nListe: ' + JSON.stringify(cats) }], 8000);
      if (stale()) { if (my === seq) note(''); return; }
      var c = r && r.ders, t = r && r.konu, now = free();
      if (!c || !cats[c] || (only ? (!now.topic || $('q-course').value !== only) : !now.all)) { note(!c || !cats[c] ? 'Gemini dersi seçemedi, kendin seç.' : ''); return; }
      if (cats[c].indexOf(t) < 0) t = '';
      $('q-course').value = c; $('btn-pick-course-text').innerText = c;
      $('q-topic').value = t || ''; $('btn-pick-topic-text').innerText = t || 'Konu Seç';
      lastAuto = { c: c, t: t || '' };
      note(t ? '✨ Gemini seçti. Yanlışsa dokunup değiştir.' : '✨ Dersi Gemini seçti, konuyu sen seç.');
    } catch (e) { if (my === seq) note(e.message || 'Gemini seçemedi.'); }
  }
  function hook() {
    var fc = window.finishCrop;
    if (typeof fc === 'function') window.finishCrop = function () { var r = fc.apply(this, arguments); setTimeout(classify, 80); return r; };
    var cl = window.clearSelectedImage;
    if (typeof cl === 'function') window.clearSelectedImage = function () { seq++; note(''); return cl.apply(this, arguments); };
  }

  /* ---------- Ayar kartı ---------- */
  function card(force) {
    var tab = $('profile'); if (!tab) return;
    if (!has() && get(ON) !== '1') return;
    if ($('nk-gm-box')) { if (!force) return; $('nk-gm-box').remove(); }
    var b = document.createElement('div'); b.id = 'nk-gm-box';
    b.style.cssText = 'margin-top:14px;padding:16px;border-radius:20px;border:1.5px solid rgba(124,58,237,.35);background:rgba(124,58,237,.08)';
    var btn = 'padding:10px 14px;border-radius:12px;font-weight:800;font-size:13px;';
    b.innerHTML = '<div style="font-weight:800;font-size:15px;color:#7c3aed">✨ Gemini ' + (has() ? '(açık)' : '') + '</div>' +
      '<p style="font-size:12px;font-weight:600;color:#64748b;margin:6px 0 10px;line-height:1.5">Kendi API anahtarınla çalışır (18 yaş ve üstü). Anahtar sadece bu telefonda saklanır. Sözlüğe yazdığın kelime ve kırptığın soru fotoğrafı Google\'a gönderilir; ücretsiz planda Google bunları ürün geliştirmek için kullanabilir.</p>' +
      (has() ? '<div style="display:flex;gap:8px"><button type="button" id="nk-gm-test" style="' + btn + 'flex:1;color:#fff;background:#7c3aed">Test et</button><button type="button" id="nk-gm-del" style="' + btn + 'flex:1;color:#e11d48;background:rgba(244,63,94,.13)">Anahtarı sil</button></div>'
        : '<input id="nk-gm-key" type="password" autocomplete="off" placeholder="API anahtarını yapıştır" style="width:100%;padding:12px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fff;color:#0f172a;font-size:14px;margin-bottom:8px"><button type="button" id="nk-gm-save" style="' + btn + 'width:100%;color:#fff;background:#7c3aed">Kaydet ve test et</button><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="display:block;text-align:center;margin-top:10px;font-size:12px;font-weight:800;color:#7c3aed;text-decoration:underline">Anahtar al (Google AI Studio)</a>');
    var before = $('nk-hs-box'); if (before && before.parentNode === tab) tab.insertBefore(b, before); else tab.appendChild(b);
    async function test() {
      toast('Deneniyor…');
      try { await ask([{ text: 'Yalnızca şu JSON\'u ver: {"ok":true}' }], 12000); toast('Gemini çalışıyor ✓'); }
      catch (e) { toast(e.message, true); }
    }
    var sv = $('nk-gm-save');
    if (sv) sv.onclick = function () { var v = $('nk-gm-key').value.trim(); if (v.length < 20 || /\s/.test(v)) { toast('Anahtar eksik ya da hatalı görünüyor', true); return; } set(KEY, v); good = null; card(true); test(); };
    if ($('nk-gm-test')) $('nk-gm-test').onclick = test;
    if ($('nk-gm-del')) $('nk-gm-del').onclick = function () { set(KEY, ''); good = null; note(''); card(true); toast('Anahtar silindi'); };
  }
  var taps = 0, last = 0;
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#profile .nk-hero')) return;
    var now = Date.now(); taps = now - last < 700 ? taps + 1 : 1; last = now;
    if (taps >= 5) { taps = 0; set(ON, '1'); card(); var b = $('nk-gm-box'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }, true);

  window.__nkGemini = { has: has, word: word, classify: classify };
  hook();
  setInterval(function () { card(); }, 1000);
})();
