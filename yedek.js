/* Net Kalkanım - Bulut Yedek (Supabase)
   - Her kullanıcıya rastgele bir "Kurtarma Kodu" verir (giriş şifresi gibi çalışır)
   - Soruları, notları, fotoğrafları ve ayarları arka planda buluta kopyalar
   - Veriler silinirse ya da telefon değişirse kodla geri getirir
   Telefondaki mevcut verilere dokunmaz, sadece okur. Geri yüklerken var olanların üstüne yazmaz. */
(function () {
  'use strict';

  var SB_URL = 'https://bswhmwgcytxitdhvvuok.supabase.co';
  var SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzd2htd2djeXR4aXRkaHZ2dW9rIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA3NjgzMTksImV4cCI6MjEwNjM0NDMxOX0.RrH67fDFVHxBZZJ7PKH46JSuLHd57y0EAWXXm5_w1TQ';

  window.__nkSbKey = SB_KEY; window.__nkSbUrl = SB_URL;
  var LS_CODE = 'nk_code';
  var LS_STATE = 'nk_sync_v1';
  var LS_SHOWN = 'nk_code_shown';

  var SETTINGS_KEYS = [
    'field', 'authState', 'dailyLimitQ', 'dailyLimitN', 'intervals', 'noteIntervals',
    'selectedCourses', 'selectedTopics', 'archSelectedCourses', 'archSelectedTopics',
    'hasSeenOnboarding', 'activityDays', 'darkMode', 'tema', 'hapticsEnabled', 'curriculum',
    'totalAnswered', 'totalCorrect', 'recallForgot', 'recallPartial', 'recallRemembered',
    'recallVeryEasy', 'denemeler', 'denemeSilinen', 'formuller', 'oyun', 'defter'
  ];

  /* ---------- Kurtarma kodu ---------- */
  function makeCode() {
    var al = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var a = new Uint8Array(20);
    crypto.getRandomValues(a);
    var s = '';
    for (var i = 0; i < a.length; i++) s += al[a[i] % 32];
    return s;
  }
  function rawCode() { try { return localStorage.getItem(LS_CODE) || ''; } catch (e) { return ''; } }
  function getCode() {
    var c = rawCode();
    if (!c || c.length < 16) {
      c = makeCode();
      try { localStorage.setItem(LS_CODE, c); } catch (e) {}
    }
    return c;
  }
  function pretty(c) { return c.replace(/(.{4})(?=.)/g, '$1-'); }
  function normalize(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }

  /* ---------- Sunucu ile konuşma ---------- */
  function headers(extra) {
    var h = { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY };
    for (var k in extra) h[k] = extra[k];
    return h;
  }
  async function rpc(name, body) {
    var r = await fetch(SB_URL + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: headers({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(body)
    });
    if (!r.ok) throw new Error(name + ' ' + r.status);
    return r.json();
  }
  async function uploadImage(path, blob) {
    var r = await fetch(SB_URL + '/storage/v1/object/nk-images/' + path, {
      method: 'POST',
      headers: headers({ 'Content-Type': blob.type || 'image/jpeg', 'x-upsert': 'false' }),
      body: blob
    });
    if (r.ok || r.status === 409) return true;
    var t = '';
    try { t = await r.text(); } catch (e) {}
    if (/Duplicate|already exists/i.test(t)) return true;
    throw new Error('upload ' + r.status);
  }
  async function downloadImage(path) {
    var url = SB_URL + '/storage/v1/object/public/nk-images/' + path;
    for (var i = 0; i < 3; i++) {
      try {
        var r = await fetch(url, { cache: 'no-store' });
        if (r.ok) return await r.blob();
      } catch (e) {}
    }
    throw new Error('image ' + path);
  }

  /* ---------- Eşitleme durumu (hangi kayıt yedeklendi) ---------- */
  function loadState() {
    try {
      var s = JSON.parse(localStorage.getItem(LS_STATE) || 'null');
      if (s && s.h && s.img) { if (!s.c) s.c = {}; return s; }
    } catch (e) {}
    return { h: {}, img: {}, c: {} };
  }
  function saveState(s) { try { localStorage.setItem(LS_STATE, JSON.stringify(s)); } catch (e) {} }
  function hash(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36) + str.length;
  }
  function canon(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v);
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    return '{' + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined; }).map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}';
  }
  function split(item) {
    var o = {}, imgs = {};
    for (var k in item) {
      var v = item[k];
      if (typeof Blob !== 'undefined' && v instanceof Blob) imgs[k] = v;
      else if (typeof v === 'function' || k.charAt(0) === '_') continue;
      else o[k] = v;
    }
    return { o: o, imgs: imgs };
  }
  function itemHash(o, imgs) {
    return hash(JSON.stringify(o) + '|' + Object.keys(imgs).map(function (k) { return k + ':' + imgs[k].size; }).join(','));
  }
  function settingsObj() {
    var o = {};
    SETTINGS_KEYS.forEach(function (k) { if (appState[k] !== undefined) o[k] = appState[k]; });
    return o;
  }

  /* ---------- Buluta yedekleme ---------- */
  var running = false, lastOk = 0, lastFail = false, progress = null, again = false, pushTimer = null, bannerShown = false;

  function schedulePush(ms) {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(pushAll, ms || 2500);
  }

  function setBanner(kind, text) {
    var b = document.getElementById('nk-backup-banner');
    if (!kind) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('div');
      b.id = 'nk-backup-banner';
      document.body.appendChild(b);
    }
    var bg = kind === 'ok' ? '#059669' : (kind === 'warn' ? '#d97706' : '#0f766e');
    b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:9999;' +
      'background:' + bg + ';color:#fff;border-radius:14px;padding:10px 14px;font-size:12px;font-weight:600;' +
      'text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.25);pointer-events:none';
    b.textContent = text;
  }

  async function pushAll() {
    if (running) { again = true; return; }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) { lastFail = true; if (bannerShown) setBanner('warn', 'İnternet yok. Yedekleme internet gelince devam edecek.'); return; }
    if (typeof appState === 'undefined') return;
    running = true;
    clearTimeout(pushTimer);
    try {
      var code = getCode();
      var st = loadState();
      var cur = {};
      (appState.questions || []).forEach(function (q) { if (q && q.id !== undefined) cur['question:' + q.id] = { kind: 'question', item: q }; });
      (appState.notes || []).forEach(function (n) { if (n && n.id !== undefined) cur['note:' + n.id] = { kind: 'note', item: n }; });
      var hoca = window.__nkHoca;
      var askReady = !!(hoca && hoca.ready);
      if (askReady) (hoca.getCache() || []).forEach(function (a) { if (a && a.id !== undefined) cur['ask:' + a.id] = { kind: 'ask', item: a }; });
      var curCount = Object.keys(cur).length;

      // Neyin yedeklenmesi gerekiyor?
      var dirty = [];
      for (var key in cur) {
        var sp = split(cur[key].item);
        var h = itemHash(sp.o, sp.imgs);
        if (st.h[key] !== h) dirty.push({ key: key, kind: cur[key].kind, item: cur[key].item, o: sp.o, imgs: sp.imgs, h: h });
      }
      progress = { done: 0, total: dirty.length };
      // Çok kayıt varsa (ilk yedekleme gibi) kullanıcıya görünür ilerleme göster
      if (dirty.length >= 3 || bannerShown) {
        bannerShown = true;
        setBanner('run', 'Yedekleniyor ' + progress.done + '/' + progress.total + ' — bitene kadar uygulamayı kapatma');
      }
      updateStatus();

      var batch = [], keys = [], hashes = [];
      async function flush() {
        if (!batch.length) return;
        var b = batch, k = keys, hh = hashes;
        batch = []; keys = []; hashes = [];
        await rpc('nk_upsert', { p_code: code, p_items: b });
        for (var i = 0; i < k.length; i++) {
          st.h[k[i]] = hh[i];
          st.c[k[i]] = hash(canon(b[i].data));
          if (k[i].indexOf('settings:') !== 0) progress.done++;
        }
        saveState(st);
        if (bannerShown) setBanner('run', 'Yedekleniyor ' + progress.done + '/' + progress.total + ' — bitene kadar uygulamayı kapatma');
        updateStatus();
      }

      // Ayarlar (sadece alan seçilmişse, boş bir telefon eski ayarları ezmesin)
      if (appState.field) {
        var sObj = settingsObj();
        var sh = hash(JSON.stringify(sObj));
        if (st.h['settings:main'] !== sh) {
          batch.push({ kind: 'settings', id: 'main', data: sObj });
          keys.push('settings:main'); hashes.push(sh);
        }
      }

      // Profil (isim / avatar)
      try {
        var pr = localStorage.getItem('nk_profile');
        if (pr) {
          var ph = hash(pr);
          if (st.h['settings:profile'] !== ph) {
            batch.push({ kind: 'settings', id: 'profile', data: JSON.parse(pr) });
            keys.push('settings:profile'); hashes.push(ph);
          }
        }
      } catch (e) {}

      // Soru ve notlar: 4 kayıt aynı anda, her kaydın fotoğrafları da aynı anda yüklenir
      var skipped = 0, nextIdx = 0, flushChain = Promise.resolve();
      function queueFlush() { flushChain = flushChain.then(flush); return flushChain; }
      async function worker() {
        while (true) {
          var di = nextIdx++;
          if (di >= dirty.length) return;
          var d = dirty[di], o = d.o, imgs = d.imgs, ok = true;
          var fields = Object.keys(imgs);
          var results = await Promise.all(fields.map(async function (f) {
            var bl = imgs[f];
            var ext = bl.type === 'image/webp' ? 'webp' : (bl.type === 'image/png' ? 'png' : 'jpg');
            var path = code + '/' + d.kind + '_' + d.item.id + '_' + f + '_' + bl.size + '.' + ext;
            if (!st.img[path]) {
              try { await uploadImage(path, bl); st.img[path] = 1; }
              catch (e) { return null; }
            }
            return { f: f, path: path, type: bl.type || 'image/jpeg' };
          }));
          saveState(st);
          results.forEach(function (r) {
            if (!r) ok = false; else o[r.f] = { __img: r.path, type: r.type };
          });
          if (!ok) { skipped++; continue; }
          batch.push({ kind: d.kind, id: String(d.item.id), data: o });
          keys.push(d.key); hashes.push(d.h);
          if (batch.length >= 10) await queueFlush();
        }
      }
      await Promise.all([worker(), worker(), worker(), worker()]);
      await queueFlush();
      if (skipped) throw new Error('bazı fotoğraflar yüklenemedi');

      // Silinenler (güvenlik: telefon boşsa ya da çok fazla kayıt birden kaybolduysa silme bilgisi gönderme)
      var synced = Object.keys(st.h).filter(function (k) { return k.indexOf('settings:') !== 0; });
      var missing = synced.filter(function (k) { return !cur[k] && (k.indexOf('ask:') !== 0 || askReady); });
      if (missing.length && curCount > 0 && (missing.length <= 5 || missing.length <= synced.length * 0.3)) {
        var dels = missing.map(function (k) {
          var p = k.split(':');
          return { kind: p[0], id: p[1], deleted: true };
        });
        await rpc('nk_upsert', { p_code: code, p_items: dels });
        missing.forEach(function (k) { delete st.h[k]; delete st.c[k]; });
        saveState(st);
      }

      lastOk = Date.now(); lastFail = false;
      if (bannerShown) {
        bannerShown = false;
        setBanner('ok', 'Yedekleme tamamlandı, her şey güvende!');
        setTimeout(function () { if (!bannerShown) setBanner(null); }, 3500);
      }
      try {
        // Tanıtım turu sürerken kod penceresi üstüne binmesin; tur bitince ilk yedekte gösterilir
        if (!localStorage.getItem(LS_SHOWN) && appState.hasSeenOnboarding) {
          localStorage.setItem(LS_SHOWN, '1');
        }
      } catch (e) {}
    } catch (e) {
      lastFail = true;
      console.warn('Yedekleme hatası:', e);
      if (bannerShown) setBanner('warn', 'Yedekleme yarım kaldı. Bağlantı düzelince kaldığı yerden devam eder, uygulamayı açık tut.');
      schedulePush(15000);
    } finally {
      running = false;
      progress = null;
      updateStatus();
      if (again) { again = false; schedulePush(1500); }
    }
  }

  /* ---------- Çift yönlü eşitleme: diğer cihazdaki değişiklikleri çek ---------- */
  var pulling = false;
  async function buildItem(r) {
    var item = {}, d = r.data || {};
    await Promise.all(Object.keys(d).map(async function (k) {
      var v = d[k];
      if (v && typeof v === 'object' && v.__img) item[k] = await downloadImage(v.__img);
      else item[k] = v;
    }));
    return item;
  }
  async function pullAll() {
    if (pulling || running) return;
    if (typeof appState === 'undefined' || !appState.field) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    var code = rawCode();
    if (code.length < 16) return;
    pulling = true;
    try {
      var since = null;
      try { since = localStorage.getItem('nk_pull_since'); } catch (e) {}
      var first = !since;
      var rows = await rpc('nk_fetch', { p_code: code, p_since: since });
      if (!rows || !rows.length) return;
      var st = loadState(), changed = false, settingsChanged = false, failed = false, maxAt = since;
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!maxAt || r.updated_at > maxAt) maxAt = r.updated_at;
        var key = r.kind + ':' + r.item_id;
        try {
          if (r.kind === 'settings') {
            if (r.deleted || r.item_id !== 'main') continue;
            var sh = hash(canon(r.data));
            if (st.c[key] === sh) continue;
            applySettings(r.data);
            st.c[key] = sh; settingsChanged = true; changed = true;
            continue;
          }
          var arr = r.kind === 'question' ? appState.questions : (r.kind === 'note' ? appState.notes : null);
          if (!arr) continue;                                   // "ask" kayıtları sadece kodla geri yüklemede gelir
          var local = null;
          for (var j = 0; j < arr.length; j++) { if (String(arr[j].id) === String(r.item_id)) { local = arr[j]; break; } }
          if (r.deleted) {
            if (local && st.h[key] && !first) {
              if (r.kind === 'question') { appState.questions = appState.questions.filter(function (x) { return x !== local; }); await deleteQuestion(local.id); }
              else { appState.notes = appState.notes.filter(function (x) { return x !== local; }); await deleteNote(local.id); }
              delete st.h[key]; delete st.c[key]; changed = true;
            }
            continue;
          }
          var ch = hash(canon(r.data));
          if (!local) {
            if (st.h[key]) continue;                            // burada silinmiş, silme bilgisi henüz gitmedi
            var it = await buildItem(r);
            if (r.kind === 'question') { await saveQuestion(it); appState.questions.push(it); }
            else { await saveNote(it); appState.notes.push(it); }
            var sp1 = split(it); st.h[key] = itemHash(sp1.o, sp1.imgs); st.c[key] = ch; changed = true;
          } else if (!first) {
            if (st.c[key] === ch) continue;                     // bu cihazın kendi gönderdiği
            var sp0 = split(local);
            if (st.h[key] !== itemHash(sp0.o, sp0.imgs)) continue; // burada da değişmiş: yerel olan kazanır
            var nw = await buildItem(r);
            var idx = arr.indexOf(local); arr[idx] = nw;
            if (r.kind === 'question') await saveQuestion(nw); else await saveNote(nw);
            var sp2 = split(nw); st.h[key] = itemHash(sp2.o, sp2.imgs); st.c[key] = ch; changed = true;
          }
        } catch (e) { failed = true; console.warn('Eşitleme kaydı alınamadı:', key, e); }
      }
      saveState(st);
      if (!failed && maxAt) { try { localStorage.setItem('nk_pull_since', maxAt); } catch (e) {} }
      if (changed) {
        try { if (settingsChanged) await saveSettings(); } catch (e) {}
        try {
          if (typeof renderLibrary === 'function') renderLibrary();
          if (typeof updateHomeStats === 'function') updateHomeStats();
          if (typeof syncSystemUI === 'function') syncSystemUI();
          if (typeof renderDeneme === 'function') renderDeneme();
        } catch (e) {}
      }
    } catch (e) {
      console.warn('Eşitleme hatası:', e);
    } finally { pulling = false; }
  }

  /* ---------- Geri yükleme ---------- */
  /* Yeni telefonda alan seçilmiş olsa bile kaybolmaması gereken ilerleme verileri
     (seri, XP, sayaçlar, denemeler) yerel ve bulut verisi BİRLEŞTİRİLİR; hiçbiri silinmez. */
  var COUNTER_KEYS = ['totalAnswered', 'totalCorrect', 'recallForgot', 'recallPartial', 'recallRemembered', 'recallVeryEasy'];

  function later(a, b) { return (a || '') >= (b || '') ? a : b; }

  function mergeOyun(a, b) {
    if (!a || typeof a !== 'object') return b;
    if (!b || typeof b !== 'object') return a;
    var out = {};
    out.xp = Math.max(a.xp || 0, b.xp || 0);
    out.denemeInit = !!(a.denemeInit || b.denemeInit);
    out.shields = Math.max(a.shields || 0, b.shields || 0);
    out.goals = Math.max(a.goals || 0, b.goals || 0);
    out.shieldUsedFor = later(a.shieldUsedFor, b.shieldUsedFor) || undefined;
    out.shieldEarnDay = later(a.shieldEarnDay, b.shieldEarnDay) || undefined;
    var uni = function (x, y) { var s = {}; (x || []).concat(y || []).forEach(function (v) { s[v] = 1; }); return Object.keys(s); };
    out.badges = uni(a.badges, b.badges);
    out.frozen = uni(a.frozen, b.frozen);
    out.flameDay = later(a.flameDay, b.flameDay) || undefined;
    out.goalDay = later(a.goalDay, b.goalDay) || undefined;
    var src;
    if (a.day === b.day) {
      src = (a.dayXp || 0) >= (b.dayXp || 0) ? a : b;
      var other = src === a ? b : a;
      out.day = src.day; out.dayXp = src.dayXp || 0;
      out.paid = (src.paid || []).concat((other.paid || []).filter(function (x) { return (src.paid || []).indexOf(x) < 0; }));
    } else {
      src = later(a.day, b.day) === a.day ? a : b;
      out.day = src.day; out.dayXp = src.dayXp || 0; out.paid = (src.paid || []).slice();
    }
    return out;
  }

  function mergeDenemeler(local, cloud) {
    var tomb = {};
    (appState.denemeSilinen || []).forEach(function (x) { tomb[x] = 1; });
    local = (local || []).filter(function (d) { return !tomb[d.id]; });
    cloud = (cloud || []).filter(function (d) { return !tomb[d.id]; });
    var byId = {}, out = [];
    (local || []).forEach(function (d) { byId[d.id] = d; out.push(d); });
    (cloud || []).forEach(function (d) {
      var m = byId[d.id];
      if (!m) { out.push(d); return; }
      if (d.analyzed) m.analyzed = true;
      if (d.xpPaid) m.xpPaid = true;
    });
    return out;
  }

  function mergeFormuller(local, cloud) {
    var byId = {}, out = [];
    (local || []).forEach(function (f) { byId[f.id] = f; out.push(f); });
    (cloud || []).forEach(function (f) {
      var m = byId[f.id];
      if (!m) { out.push(f); return; }
      if (f.deleted && !m.deleted) { var i = out.indexOf(m); out[i] = f; byId[f.id] = f; }   // silme her yerde geçerli
    });
    return out;
  }

  function mergeKey(k, v) {
    if (k === 'activityDays') {
      var set = {};
      (appState.activityDays || []).concat(Array.isArray(v) ? v : []).forEach(function (x) { set[x] = 1; });
      appState.activityDays = Object.keys(set).sort();
    } else if (COUNTER_KEYS.indexOf(k) >= 0) {
      appState[k] = Math.max(appState[k] || 0, v || 0);
    } else if (k === 'hasSeenOnboarding') {
      appState.hasSeenOnboarding = !!(appState.hasSeenOnboarding || v);
    } else if (k === 'denemeSilinen') {
      // applySettings başında işlendi
    } else if (k === 'denemeler') {
      appState.denemeler = mergeDenemeler(appState.denemeler, v);
    } else if (k === 'formuller') {
      appState.formuller = mergeFormuller(appState.formuller, v);
    } else if (k === 'defter') {
      var o = appState.defter && typeof appState.defter === 'object' ? appState.defter : {};
      Object.keys(v && typeof v === 'object' ? v : {}).forEach(function (kk) {
        if (!o[kk] || (v[kk] && (v[kk].t || 0) > (o[kk].t || 0))) o[kk] = v[kk];
      });
      appState.defter = o;
    } else if (k === 'oyun') {
      appState.oyun = mergeOyun(appState.oyun, v);
    }
  }

  function applySettings(d) {
    var fresh = !appState.field;
    if (d && Array.isArray(d.denemeSilinen)) {                 // silinen denemeler önce işlenir
      var ts = {};
      (appState.denemeSilinen || []).concat(d.denemeSilinen).forEach(function (x) { ts[x] = 1; });
      appState.denemeSilinen = Object.keys(ts).map(function (x) { return isNaN(+x) ? x : +x; });
      appState.denemeler = (appState.denemeler || []).filter(function (x) { return !ts[x.id]; });
    }
    Object.keys(d || {}).forEach(function (k) {
      if (SETTINGS_KEYS.indexOf(k) === -1) return;
      if (k === 'authState') {
        if (d.authState === 'full' || !appState.authState || appState.authState === 'none') appState.authState = d.authState;
      } else if (k === 'activityDays' || k === 'oyun' || k === 'denemeler' || k === 'denemeSilinen' || k === 'formuller' || k === 'defter' || k === 'hasSeenOnboarding' || COUNTER_KEYS.indexOf(k) >= 0) {
        mergeKey(k, d[k]);          // ilerleme verisi: her zaman birleştir
      } else if (fresh) {
        appState[k] = d[k];
      }
    });
  }

  /* Geri yükleme bildirimi: üst üste birikmesin diye tek, küçük bir şerit güncellenir. */
  function restorePill(text) {
    var el = document.getElementById('nk-restore-pill');
    if (!text) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'nk-restore-pill';
      el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 8px);z-index:2147482000;background:#0f766e;color:#fff;border-radius:999px;padding:6px 14px;font-size:11px;font-weight:700;white-space:nowrap;pointer-events:none;box-shadow:0 4px 12px rgba(0,0,0,.25)';
      document.body.appendChild(el);
    }
    el.textContent = text;
  }
  /* Uygulama kendi kayıtlarını okumadan "eksik var" kararı verilmesin */
  async function appReady() {
    for (var i = 0; i < 240 && !window.__nkLoaded; i++) await new Promise(function (r) { setTimeout(r, 500); });
    return !!window.__nkLoaded;
  }
  function localIds(name) {
    return new Promise(function (res, rej) {
      var r = db.transaction(name, 'readonly').objectStore(name).getAllKeys();
      r.onsuccess = function () { res(r.result || []); };
      r.onerror = function () { rej(r.error); };
    });
  }

  var restoring = false;
  async function restoreFromCode(input, quiet) {
    if (restoring) return false;
    restoring = true;
    try { return await restoreRun(input, quiet); }
    finally { restoring = false; }
  }
  async function restoreRun(input, quiet) {
    var code = normalize(input);
    if (code.length < 16) { showToast('Kod eksik görünüyor.', true); return false; }
    if (!quiet) restorePill('Yedek aranıyor...');
    if (!await appReady()) { restorePill(); return false; }
    var rows;
    try { rows = await rpc('nk_fetch', { p_code: code, p_since: null }); }
    catch (e) { restorePill(); if (!quiet) showToast('Bağlantı kurulamadı. İnternetini kontrol et.', true); return false; }
    rows = (rows || []).filter(function (r) { return !r.deleted; });
    if (!rows.length) { restorePill(); showToast('Bu kodla kayıtlı bir yedek bulunamadı.', true); return false; }

    try { localStorage.setItem(LS_CODE, code); localStorage.setItem(LS_SHOWN, '1'); localStorage.setItem('nk_restore_pending', '1'); } catch (e) {}

    var haveQ = {}, haveN = {}, haveA = {};
    try { ((window.__nkHoca && window.__nkHoca.getCache()) || []).forEach(function (x) { haveA[String(x.id)] = 1; }); } catch (e) {}
    (appState.questions || []).forEach(function (x) { haveQ[String(x.id)] = 1; });
    (appState.notes || []).forEach(function (x) { haveN[String(x.id)] = 1; });
    try {
      (await localIds(STORE_NAMES.questions)).forEach(function (k) { haveQ[String(k)] = 1; });
      (await localIds(STORE_NAMES.notes)).forEach(function (k) { haveN[String(k)] = 1; });
    } catch (e) {}

    var items = [];
    rows.forEach(function (r) {
      if (r.kind === 'settings') {
        if (r.item_id === 'profile') { try { var lp = JSON.parse(localStorage.getItem('nk_profile') || 'null'); if (!lp || lp.onb) { var cp = Object.assign({}, r.data); delete cp.onb; localStorage.setItem('nk_profile', JSON.stringify(cp)); } } catch (e) {} }
        else applySettings(r.data);
        return;
      }
      var have = r.kind === 'question' ? haveQ : (r.kind === 'ask' ? haveA : haveN);
      if (!have[String(r.item_id)]) items.push(r);
    });

    var total = items.length, n = 0, failed = 0, idx = 0;
    if (total) restorePill('Kayıtların getiriliyor 0/' + total);
    // 4 kaydı aynı anda indir (fotoğraflar da kendi içinde aynı anda)
    async function worker() {
      while (true) {
        var i = idx++;
        if (i >= items.length) return;
        var r = items[i];
        try {
          var item = {};
          var d = r.data || {};
          var keys = Object.keys(d);
          await Promise.all(keys.map(async function (k) {
            var v = d[k];
            if (v && typeof v === 'object' && v.__img) item[k] = await downloadImage(v.__img);
            else item[k] = v;
          }));
          if (r.kind === 'question') { await saveQuestion(item); if (!appState.questions.some(function (x) { return String(x.id) === String(item.id); })) appState.questions.push(item); }
          else if (r.kind === 'ask') { if (window.__nkHoca) await window.__nkHoca.restoreItem(item); }
          else { await saveNote(item); if (!appState.notes.some(function (x) { return String(x.id) === String(item.id); })) appState.notes.push(item); }
        } catch (e) {
          failed++;
          console.warn('Kayıt geri yüklenemedi:', r.item_id, e);
        }
        n++;
        restorePill('Kayıtların getiriliyor ' + n + '/' + total);
      }
    }
    await Promise.all([worker(), worker(), worker(), worker(), worker(), worker(), worker(), worker()]);
    await saveSettings();
    if (!failed) { try { localStorage.removeItem('nk_restore_pending'); } catch (e) {} }

    try { if (total) localStorage.setItem('nk_restore_log', new Date().toLocaleString('tr-TR') + ': ' + (n - failed) + '/' + total + ' kayıt indirildi (bulutta ' + rows.length + ')'); } catch (e) {}
    restorePill();
    if (failed) showToast(failed + ' kayıt yüklenemedi. Bağlantı iyiyken tekrar denenecek.', true);
    if (quiet) {
      // Sessiz geri getirme: sayfa yenilenmez, ekran yerinde güncellenir
      try {
        if (typeof renderLibrary === 'function') renderLibrary();
        if (typeof updateHomeStats === 'function') updateHomeStats();
        if (typeof syncSystemUI === 'function') syncSystemUI();
        if (typeof renderDeneme === 'function') renderDeneme();
      } catch (e) {}
      return true;
    }
    if (!failed) showToast('Verilerin geri yüklendi ✓');
    setTimeout(function () { location.reload(); }, failed ? 3000 : 1200);
    return true;
  }


  /* ---------- Depolama tanısı ---------- */
  var diagText = '';
  async function computeDiag() {
    try {
      var persisted = (navigator.storage && navigator.storage.persisted) ? await navigator.storage.persisted() : null;
      var std = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
      var t = 'Depolama koruması: ' + (persisted ? 'açık.' : 'kapalı.');
      if (!persisted && !std) t += ' Uygulamayı ana ekrana ekleyip oradan açarsan telefon verilerini silmez.';
      if (navigator.storage && navigator.storage.estimate) {
        var e = await navigator.storage.estimate();
        if (e && e.quota) {
          t += ' Telefonda kullanılabilir alan: yaklaşık ' + (e.quota / 1073741824).toFixed(1) + ' GB.';
          if (e.quota < 400 * 1048576) t += ' Boş yer çok az, bu yüzden veriler silinebilir. Telefonda yer aç.';
        }
      }
      try { var lg = localStorage.getItem('nk_restore_log'); if (lg) t += ' Son geri getirme: ' + lg + '.'; } catch (e) {}
      diagText = t;
    } catch (e) {}
    var el = document.getElementById('nk-diag');
    if (el) el.textContent = diagText;
  }

  /* ---------- Telefon verileri silinince buluttan kendiliğinden geri getir ---------- */
  var hadCodeAtStart = rawCode().length >= 16;
  function storeCredential(code) {
    try {
      if (window.PasswordCredential && navigator.credentials && navigator.credentials.store) {
        navigator.credentials.store(new PasswordCredential({ id: 'Net Kalkanım yedek kodu', name: 'Net Kalkanım', password: code })).catch(function () {});
      }
    } catch (e) {}
  }
  /* Telefondaki kayıtlar (IndexedDB) gerçekten kaç tane? Uygulama yavaş açılırsa bellekteki liste boş görünebilir;
     o durumda "veri silinmiş" sanılıp her açılışta baştan buluttan yükleme yapılmasın diye bunu doğrularız. */
  function realLocalCount() {
    return new Promise(function (res) {
      try {
        var n = 0, left = 2;
        function done() { if (--left === 0) res(n); }
        [STORE_NAMES.questions, STORE_NAMES.notes].forEach(function (name) {
          var r = db.transaction(name, 'readonly').objectStore(name).count();
          r.onsuccess = function () { n += r.result || 0; done(); };
          r.onerror = function () { done(); };
        });
      } catch (e) { res(null); }
    });
  }
  async function waitLoaded() {
    var real = await realLocalCount();
    if (!real) return;
    for (var i = 0; i < 60; i++) {
      var t = (appState.questions || []).length + (appState.notes || []).length;
      if (t > 0) return;
      await new Promise(function (r) { setTimeout(r, 500); });
    }
  }
  async function autoRestore() {
    try {
      if (typeof appState === 'undefined') return;
      if (!await appReady()) return;
      var total = (appState.questions || []).length + (appState.notes || []).length;
      var real = await realLocalCount();
      if (real === null) return;
      total = Math.max(total, real);
      var pend = false; try { pend = localStorage.getItem('nk_restore_pending') === '1'; } catch (e) {}
      if (pend && rawCode().length >= 16) {
        try { if (sessionStorage.getItem('nk_resume_try')) return; sessionStorage.setItem('nk_resume_try', '1'); } catch (e) {}
        await restoreFromCode(rawCode(), true);
        return;
      }
      if (total > 0) return;
      try { if (sessionStorage.getItem('nk_auto_restore')) return; } catch (e) {}

      if (hadCodeAtStart) {
        // Kod duruyor ama kayıtlar gitmiş: daha önce kayıt tutulmuş bir cihaz mı?
        var seen = 0;
        try { seen = parseInt(localStorage.getItem('nk_seen_total') || '0', 10) || 0; } catch (e) {}
        var synced = Object.keys(loadState().h).filter(function (k) { return k.indexOf('settings:') !== 0; }).length;
        if (Math.max(seen, synced) < 3) return;
        try { sessionStorage.setItem('nk_auto_restore', '1'); } catch (e) {}
        await restoreFromCode(rawCode(), true);
        return;
      }

      // Kod da gitmiş: Chrome şifre yöneticisinde saklanan kodu kullanıcıdan tek dokunuşla al
      try { sessionStorage.setItem('nk_auto_restore', '1'); } catch (e) {}
      if (window.PasswordCredential && navigator.credentials && navigator.credentials.get) {
        var cred = await navigator.credentials.get({ password: true, mediation: 'optional' });
        if (cred && cred.password && cred.password.length >= 16) {
          showToast('Yedek kodun bulundu, veriler geri getiriliyor...');
          await restoreFromCode(cred.password);
        }
      }
    } catch (e) { console.warn('Otomatik geri getirme:', e); }
  }

  /* ---------- Arayüz ---------- */
  function copyText(t) {
    return navigator.clipboard.writeText(t).then(function () { return true; }).catch(function () {
      var ta = document.createElement('textarea');
      ta.value = t; document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e2) {}
      ta.remove();
      return ok;
    });
  }

  function askCode(cb) {
    var ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.6);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px';
    ov.innerHTML =
      '<div style="background:#fff;border-radius:20px;padding:20px;max-width:340px;width:100%;text-align:center">' +
      '<p style="font-weight:600;font-size:14px;color:#1e293b;margin-bottom:12px">Kurtarma kodunu gir</p>' +
      '<input id="nk-code-input" autocapitalize="characters" autocomplete="off" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" ' +
      'style="width:100%;border:1px solid #cbd5e1;border-radius:12px;padding:12px;text-align:center;font-size:14px;letter-spacing:1px;color:#1e293b;background:#fff">' +
      '<div style="display:flex;gap:8px;margin-top:12px">' +
      '<button id="nk-code-cancel" style="flex:1;padding:12px;border-radius:12px;font-weight:600;font-size:13px;background:#f1f5f9;color:#475569;border:none">Vazgeç</button>' +
      '<button id="nk-code-ok" style="flex:1;padding:12px;border-radius:12px;font-weight:600;font-size:13px;background:#0D9488;color:#fff;border:none">Geri Yükle</button>' +
      '</div></div>';
    document.body.appendChild(ov);
    var inp = ov.querySelector('#nk-code-input');
    setTimeout(function () { inp.focus(); }, 50);
    ov.querySelector('#nk-code-cancel').onclick = function () { ov.remove(); };
    ov.querySelector('#nk-code-ok').onclick = function () { var v = inp.value; ov.remove(); cb(v); };
  }

  function statusText() {
    if (running) return progress && progress.total ? 'Yedekleniyor ' + progress.done + '/' + progress.total + '...' : 'Yedekleniyor...';
    if (lastFail) return 'Yedek bekliyor (bağlantı yok ya da sorun var). Bağlantı gelince kendiliğinden devam eder.';
    if (lastOk) {
      var d = new Date(lastOk);
      var hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
      return 'Her şey yedekte. Son yedekleme: ' + hh + ':' + mm;
    }
    return 'Hazırlanıyor...';
  }
  function updateStatus() {
    var el = document.getElementById('nk-cloud-status');
    if (el) el.textContent = statusText();
    var ce = document.getElementById('nk-cloud-code');
    if (ce) ce.textContent = pretty(getCode());
  }

  function ensureUI() {
    var list = document.querySelector('#profile .divide-y');
    if (list && !document.getElementById('nk-cloud-card')) {
      var d = document.createElement('div');
      d.id = 'nk-cloud-card';
      d.className = '';
      d.innerHTML =
        '<button id="nk-cloud-head" type="button" class="w-full p-4 flex items-center gap-3 text-left">' +
          '<div class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">' +
            '<svg class="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>' +
          '</div>' +
          '<div class="flex-1 min-w-0">' +
            '<p class="text-sm font-medium text-slate-800">Bulut Yedek ve Senkron</p>' +
            '<p id="nk-cloud-status" class="text-xs text-slate-500 mt-0.5"></p>' +
          '</div>' +
          '<svg id="nk-cloud-chevron" class="w-4 h-4 fill-current text-slate-400 transition-transform shrink-0" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5z"/></svg>' +
        '</button>' +
        '<div id="nk-cloud-details" class="hidden px-4 pb-4 space-y-2">' +
          '<p id="nk-diag" class="text-[11px] text-slate-500"></p>' +
          '<p class="text-[11px] text-slate-500">Verilerin Google hesabına bağlı olarak yedeklenir. Telefon değişirse aynı hesapla giriş yapman yeterli.</p>' +
          '<div class="flex gap-2">' +
            '<button id="nk-cloud-now" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 text-xs font-semibold rounded-lg">Şimdi Eşitle</button>' +
          '</div>' +
        '</div>';
      list.insertBefore(d, list.lastElementChild);
      document.getElementById('nk-cloud-head').onclick = function () {
        var det = document.getElementById('nk-cloud-details'), ch = document.getElementById('nk-cloud-chevron');
        var open = det.classList.toggle('hidden') === false;
        ch.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
        if (open) computeDiag();
      };
      document.getElementById('nk-cloud-now').onclick = function () { showToast('Eşitleniyor...'); pushAll().then(function () { return pullAll(); }); };
    }
    updateStatus();
  }

  /* ---------- Başlat ---------- */
  function start() {
    ensureUI();
    // Kaydetme / silme işlemlerinden hemen sonra (2,5 sn içinde) yedeklemeyi tetikle
    ['saveQuestion', 'saveNote', 'deleteQuestion', 'deleteNote', 'saveSettings'].forEach(function (n) {
      var orig = window[n];
      if (typeof orig === 'function') {
        window[n] = function () {
          var r = orig.apply(this, arguments);
          schedulePush(2500);
          return r;
        };
      }
    });
    setTimeout(pushAll, 3000);
    setTimeout(pullAll, 8000);
    setInterval(pullAll, 30000);
    setTimeout(autoRestore, 5000);
    setTimeout(computeDiag, 2000);
    setInterval(computeDiag, 60000);
    setInterval(pushAll, 20000);
    setInterval(updateStatus, 5000);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') pushAll(); else setTimeout(pullAll, 800);
    });
    window.addEventListener('online', function () { setTimeout(pushAll, 1500); setTimeout(pullAll, 3000); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  // Google girişiyle başka yedeğe geçiş: eşitleme durumu sıfırlanır ki telefondaki kayıtlar yeni hesaba da yüklensin
  async function switchTo(code) {
    clearTimeout(pushTimer);
    for (var i = 0; i < 40 && (running || pulling); i++) await new Promise(function (r) { setTimeout(r, 500); });
    var rows;
    try { rows = await rpc('nk_fetch', { p_code: code, p_since: null }); } catch (e) { showToast('Bağlantı kurulamadı. İnternetini kontrol et.', true); return false; }
    try { [LS_STATE, 'nk_pull_since', 'nk_fr_name', 'nk_av_sent'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
    if ((rows || []).some(function (r) { return !r.deleted; })) return restoreFromCode(code);
    try { localStorage.setItem(LS_CODE, code); } catch (e) {}
    setTimeout(function () { location.reload(); }, 800);
    return true;
  }
  window.__nkBackup = { askRestore: function () { askCode(restoreFromCode); }, switchTo: switchTo, pushAll: pushAll, pullAll: pullAll, restoreFromCode: restoreFromCode, getCode: getCode, autoRestore: autoRestore };
})();
