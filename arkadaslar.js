/* Arkadaşlar: arkadaş kodu, DM, gruplar, soru/not gönderme, sohbet */
(function () {
  'use strict';
  var SB_URL = 'https://bswhmwgcytxitdhvvuok.supabase.co';
  function code() { try { return (window.__nkBackup && __nkBackup.getCode()) || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m, e) { try { showToast(m, !!e); } catch (x) {} }
  var key = null;
  function getKey() {
    if (key) return key;
    // yedek.js ile aynı anahtarı kullan
    try { key = window.__nkSbKey || null; } catch (e) {}
    return key;
  }
  async function rpc(name, body) {
    var k = getKey();
    var r = await fetch(SB_URL + '/rest/v1/rpc/' + name, { method: 'POST', headers: { apikey: k, Authorization: 'Bearer ' + k, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(name + ' ' + r.status);
    return r.json();
  }
  var S = { sRead: {}, sreads: {}, outbox: [], admin: null, me: null, friends: [], groups: [], shares: {}, gmsgs: {}, dms: {}, greads: {}, since: null, tab: 'sohbet', view: null, seen: {}, pend: null, back: null, gRead: {}, dmRead: {}, reacts: {}, reply: null, rsig: '' };
  try { S.seen = JSON.parse(localStorage.getItem('nk_fr_seen') || '{}') || {}; } catch (e) {}
  function saveSeen() { try { localStorage.setItem('nk_fr_seen', JSON.stringify(S.seen)); } catch (e) {} }
  function myName() { try { var q = localStorage.getItem('nk_fr_name'); if (q && q !== 'Öğrenci') return q; } catch (e) {} try { var p = JSON.parse(localStorage.getItem('nk_profile') || 'null'); if (p && p.name) return p.name; } catch (e) {} return 'Öğrenci'; }

  // Sohbet önbelleği: açılışta eski mesajlar anında görünür, sunucudan sadece yeniler çekilir
  var snapTimer = null;
  function idb() {
    return new Promise(function (res, rej) {
      try { var o = indexedDB.open('nk-chat', 1); o.onupgradeneeded = function () { o.result.createObjectStore('kv'); }; o.onsuccess = function () { res(o.result); }; o.onerror = function () { rej(o.error); }; } catch (e) { rej(e); }
    });
  }
  function snapSave() {
    clearTimeout(snapTimer);
    snapTimer = setTimeout(function () {
      var c = code(); if (!c || !S.since) return;
      idb().then(function (db) { var tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put({ blocks: S.blocks, me: S.me, friends: S.friends, groups: S.groups, shares: S.shares, gmsgs: S.gmsgs, dms: S.dms, greads: S.greads, since: S.since }, 'snap:' + c); }).catch(function () {});
    }, 2500);
  }
  function snapLoad() {
    var c = code(); if (!c) return Promise.resolve(false);
    return idb().then(function (db) {
      return new Promise(function (res) {
        var r = db.transaction('kv').objectStore('kv').get('snap:' + c);
        r.onsuccess = function () {
          var d = r.result; if (!d || S.since) return res(false);
          S.me = S.me || d.me; S.blocks = S.blocks || d.blocks || []; S.friends = d.friends || []; S.groups = d.groups || []; S.shares = d.shares || {}; S.gmsgs = d.gmsgs || {}; S.dms = d.dms || {}; S.greads = d.greads || {}; S.since = d.since; res(true);
        };
        r.onerror = function () { res(false); };
      });
    }).catch(function () { return false; });
  }
  async function ensureMe() {
    if (S.me) return S.me;
    S.me = await rpc('nk_me', { p_code: code(), p_name: myName() });
    try { if (S.me && S.me.name && S.me.name !== 'Öğrenci') localStorage.setItem('nk_fr_name', S.me.name); } catch (e) {}
    pushAvatar(false);
    return S.me;
  }
  async function refreshLists() {
    var r = await Promise.all([rpc('nk_friend_list', { p_code: code() }), rpc('nk_group_list', { p_code: code() }), rpc('nk_block_list', { p_code: code() }).catch(function () { return null; })]);
    if (r[2]) S.blocks = r[2];
    S.friends = r[0] || []; S.groups = r[1] || []; snapSave();
  }
  async function pullInbox() {
    if (!code()) return;
    var r = await rpc('nk_inbox', { p_code: code(), p_since: S.since });
    var had = !!S.since; S.inNew = 0;
    if (had) { S.inNew += (r.gmsgs || []).filter(function (m) { return !m.mine && !(S.gmsgs[m.group_id] || {})[m.id]; }).length + (r.dms || []).filter(function (m) { return !m.mine && !(S.dms[m.peer_fcode] || {})[m.id]; }).length + (r.shares || []).filter(function (x) { return x.incoming && !x.del && !S.shares[x.id]; }).length; }
    (r.shares || []).forEach(function (s) { if (s.del) delete S.shares[s.id]; else S.shares[s.id] = s; });
    S.sreads = {}; (r.sreads || []).forEach(function (x) { (S.sreads[x.share_id] = S.sreads[x.share_id] || {})[x.name] = x.at; });
    (r.gmsgs || []).forEach(function (m) { var a = S.gmsgs[m.group_id] = S.gmsgs[m.group_id] || {}; a[m.id] = m; });
    (r.dms || []).forEach(function (m) { var a = S.dms[m.peer_fcode] = S.dms[m.peer_fcode] || {}; a[m.id] = m; });
    (r.greads || []).forEach(function (x) { var a = S.greads[x.group_id] = S.greads[x.group_id] || {}; a[x.name] = x.at; });
    var rs = {}; (r.reacts || []).forEach(function (x) { (rs[x.msg_id] = rs[x.msg_id] || []).push(x); });
    var sig = JSON.stringify(r.reacts || []), rch = sig !== S.rsig ? 1 : 0; S.rsig = sig; S.reacts = rs;
    S.since = r.now;
    badge(); snapSave(); avScan();
    return (r.shares || []).length + (r.gmsgs || []).length + (r.dms || []).length + rch;
  }
  function findMsg(id) {
    var k, a, i;
    for (k in S.dms) if (S.dms[k][id]) return S.dms[k][id];
    for (k in S.gmsgs) if (S.gmsgs[k][id]) return S.gmsgs[k][id];
    for (k in S.shares) { a = S.shares[k].msgs || []; for (i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; }
    var sh = S.shares[id];
    if (sh) { var dd = sh.data || {}; return { id: id, mine: !sh.incoming, who: sh.sender || 'Arkadaş', body: (sh.kind === 'question' ? 'Soru' : 'Not') + ' · ' + (dd.course || '') + (dd.topic ? ' › ' + dd.topic : ''), share: sh }; }
    return null;
  }
  /* ---------- Engelle / Şikâyet ---------- */
  function isBlk(f) { return !!f && (S.blocks || []).some(function (b) { return b.fcode === f; }); }
  function shBlk(x) { return !!x && !!x.incoming && isBlk(x.sf || (x.group_id ? '' : x.peer_fcode)); }
  function shList() { return Object.keys(S.shares).map(function (k) { return S.shares[k]; }).filter(function (x) { return !shBlk(x); }); }
  function gList(gid) { var a = S.gmsgs[gid] || {}; return Object.keys(a).map(function (k) { return a[k]; }).filter(function (m) { return m.mine || !isBlk(m.wf); }); }
  function visMsgs(s) { return (s.msgs || []).filter(function (m) { return m.mine || !isBlk(m.wf); }); }
  function dmList(f) { return S.dms[f] ? Object.keys(S.dms[f]).map(function (k) { return S.dms[f][k]; }) : []; }
  function unreadDm(f) { var n = dmList(f).filter(function (m) { return !m.mine; }).length; return n - (S.seen['d' + f] || 0); }
  function unreadOf(s) { var n = (s.msgs || []).length + (s.incoming ? 1 : 0); return n - (S.seen[s.id] || 0); }
  function unreadGroup(gid) { var a = gList(gid).filter(function (m) { return !m.mine; }).length; return a - (S.seen['g' + gid] || 0); }
  function totalUnread() {
    var n = 0;
    shList().forEach(function (s) { if (s.incoming || (s.msgs || []).length) { var u = unreadOf(s); if (u > 0) n += u; } });
    Object.keys(S.gmsgs).forEach(function (g) { var u = unreadGroup(g); if (u > 0) n += u; });
    Object.keys(S.dms).forEach(function (f) { var u = unreadDm(f); if (u > 0) n += u; });
    return n;
  }
  function badge() {
    var b = document.getElementById('nkf-badge'); if (!b) return;
    var n = totalUnread();
    b.style.display = n > 0 ? 'flex' : 'none'; b.textContent = n > 9 ? '9+' : String(n);
    try { if (navigator.setAppBadge) { if (n > 0) navigator.setAppBadge(n); else if (navigator.clearAppBadge) navigator.clearAppBadge(); } } catch (e) {}
  }

  /* ---------- Arayüz ---------- */
  var css = '#nkf{position:fixed;inset:0;z-index:150;display:none;flex-direction:column;font-family:inherit}#nkf{background:var(--nkf-bg,#f8fafc)}' +
    '#nkf.on{display:flex}.nkfx{--nkf-fg:#0f172a;--nkf-card:#fff;--nkf-line:#e2e8f0;color:var(--nkf-fg)}body.dark-mode .nkfx{--nkf-fg:#eef0ff;--nkf-card:rgba(255,255,255,.06);--nkf-line:rgba(255,255,255,.14)}body.dark-mode #nkf{--nkf-bg:#0b0b14}' +
    '.nkfx .w{width:100%;max-width:560px;margin:0 auto;padding:0 14px}' +
    '.nkfx .card{background:var(--nkf-card,#fff);border:1px solid var(--nkf-line,#e2e8f0);border-radius:18px;padding:14px;margin-bottom:10px}' +
    '.nkfx button.b{background:#0d9488;color:#fff;font-weight:800;font-size:14px;padding:13px 18px;border-radius:14px;min-height:46px}' +
    '.nkfx button.g{background:transparent;border:1.5px solid var(--nkf-line,#cbd5e1);font-weight:700;font-size:14px;padding:11px 15px;border-radius:14px;min-height:46px}' +
    '.nkfx input,.nkfx textarea{width:100%;border:1.5px solid var(--nkf-line,#cbd5e1);background:transparent;color:inherit;border-radius:14px;padding:13px 14px;font-size:15px;min-height:48px}' +
    '.nkfx .tab{flex:1;padding:9px 0 8px;font-weight:700;border-radius:16px;opacity:.6;transition:all .15s;min-height:56px}.nkfx .tab.on{background:rgba(13,148,136,.16);opacity:1;color:#0d9488;box-shadow:inset 0 0 0 1.5px rgba(13,148,136,.5)}.nkfx .nkft{display:flex;gap:6px}' +
    '.nkfx .dot{display:inline-flex;min-width:20px;height:20px;border-radius:10px;background:#ef4444;color:#fff;font-size:11px;font-weight:800;align-items:center;justify-content:center;padding:0 6px}' +
    '@keyframes nkpop{from{opacity:0;transform:translateY(6px) scale(.97)}to{opacity:1;transform:none}}' +
    '.nkfx .nkpop .bub{animation:nkpop .16s ease-out}.nkfx .bub{max-width:82%;padding:10px 13px;border-radius:16px;font-size:14.5px;margin:4px 0;line-height:1.4;word-break:break-word}' +
    '.nkfx .me{margin-left:auto;background:#0d9488;color:#fff}.nkfx .ot{background:var(--nkf-card,#e2e8f0);border:1px solid var(--nkf-line,transparent)}' +
    '.nkfx img.qi{width:100%;border-radius:12px;margin-top:8px}.nkfx .sub{font-size:12px;opacity:.7;font-weight:600}' +
    '.nkfx img.chim{max-width:220px;max-height:240px;border-radius:12px;display:block;cursor:zoom-in}.nkfx .emo{display:flex;gap:2px;flex-wrap:wrap;padding:6px 0;max-height:110px;overflow:auto}.nkfx .emo button{font-size:26px;padding:5px 7px}' +
    '.nkfx .av{display:flex;align-items:center;justify-content:center;border-radius:50%;color:#fff;font-weight:900;flex:none}' +
    '.nkfx .row{display:flex;align-items:center;gap:12px}' +
    '.nkfx .sec{display:flex;align-items:center;gap:8px;font-weight:800;font-size:14px;margin:18px 2px 10px}.nkfx .sec span.i{font-size:18px}' +
    '.nkfx .pill{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:800;padding:3px 9px;border-radius:20px;background:rgba(13,148,136,.15);color:#0d9488}' +
    '.nkfx .sw{width:54px;height:32px;border-radius:16px;background:#cbd5e1;position:relative;flex:none;transition:.2s}.nkfx .sw::after{content:"";position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 3px rgba(0,0,0,.3)}.nkfx .sw.on{background:#0d9488}.nkfx .sw.on::after{left:25px}' +
    '@keyframes nkfsh{0%{background-position:-200px 0}100%{background-position:200px 0}}.nkfx .sk{height:70px;border-radius:18px;margin-bottom:10px;background:linear-gradient(90deg,rgba(128,128,128,.12) 25%,rgba(128,128,128,.26) 50%,rgba(128,128,128,.12) 75%);background-size:400px 100%;animation:nkfsh 1.2s infinite linear}' +
    '@keyframes nkfbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}.nkfx .bob{display:inline-block;animation:nkfbob 1.1s ease-in-out infinite}' +
    '#nkf-viewer{position:fixed;inset:0;z-index:170;background:rgba(0,0,0,.94);display:none;flex-direction:column;align-items:center;justify-content:center}#nkf-viewer.on{display:flex}#nkf-viewer .vb{position:absolute;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));display:flex;gap:10px;justify-content:center}#nkf-viewer .vb button{margin:3px;background:#fff;color:#0f172a;font-weight:800;font-size:15px;padding:14px 18px;border-radius:16px;min-height:50px}' +
    '#nkf-down{position:absolute;right:16px;bottom:90px;width:50px;height:50px;border-radius:50%;background:#0d9488;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.35);display:none;align-items:center;justify-content:center;z-index:5}#nkf-down.on{display:flex}' +
    '#nkf-pick{position:fixed;inset:0;z-index:160;background:rgba(0,0,0,.6);display:none;align-items:flex-end;justify-content:center}#nkf-pick.on{display:flex}' +
    '#nkf-pick .card{display:block;background:transparent;border:1.5px solid rgba(128,128,128,.35);border-radius:16px;padding:15px;margin-top:8px;font-size:16px;min-height:54px}#nkf-pick button.b{background:#0d9488;color:#fff;font-weight:800;font-size:15px;padding:13px 16px;border-radius:14px;min-height:48px}#nkf-pick .nkf-re{font-size:34px;padding:6px 8px}' +
    '.nkdet>summary::-webkit-details-marker{display:none}' +
    '#nkf-pick .nkf-ac{display:flex;align-items:center;gap:12px;width:100%;text-align:left;font-weight:700;font-size:15.5px;min-height:54px;padding:10px 14px;margin-top:8px;border:0;border-radius:16px;background:rgba(128,128,128,.12);transition:scale .14s,background .2s}' +
    '#nkf-pick .nkf-ac:active{scale:.97}#nkf-pick .nkf-ac .ic{flex:none;width:34px;height:34px;border-radius:11px;background:rgba(13,148,136,.16);color:#0d9488;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:900}#nkf-pick .nkf-ac .ic svg{width:19px;height:19px}' +
    '#nkf-pick .nkf-ac.pri{background:linear-gradient(135deg,#0d9488,#0891b2);color:#fff;box-shadow:0 3px 0 rgba(0,0,0,.18),0 10px 18px -8px rgba(13,148,136,.6)}#nkf-pick .nkf-ac.pri .ic{background:rgba(255,255,255,.22);color:#fff}' +
    '#nkf-pick .rxbar{display:flex;justify-content:space-around;margin-bottom:6px;padding:6px 4px;border-radius:20px;background:rgba(128,128,128,.12)}#nkf-pick .grab{width:42px;height:5px;border-radius:3px;background:rgba(128,128,128,.4);margin:-6px auto 12px}' +
    '@keyframes nkflash{0%,100%{background:transparent}30%{background:rgba(13,148,136,.28)}}.nkfx .nkhl{animation:nkflash 1.1s ease;border-radius:14px}.nkfx .nkq{cursor:pointer}' +
    '.nkfx .me{background:linear-gradient(135deg,#0d9488,#0e7490);border-bottom-right-radius:6px;box-shadow:0 1px 2px rgba(0,0,0,.14)}.nkfx .ot{border-bottom-left-radius:6px;box-shadow:0 1px 2px rgba(0,0,0,.08)}' +
    '#nkf-pick>div{background:#fff;color:#0f172a;width:100%;max-width:560px;border-radius:24px 24px 0 0;padding:18px;max-height:78vh;overflow:auto}body.dark-mode #nkf-pick>div{background:#14141f;color:#eef0ff}' +
    '#library-list div.flex.items-center.shrink-0>button{min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;border-radius:14px}#library-list div.flex.items-center.shrink-0>button svg{width:22px;height:22px}#library-list .nkf-send{background:rgba(13,148,136,.12)}';
  function build() {
    if (document.getElementById('nkf')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'nkf'; d.className = 'nkfx';
    d.innerHTML = '<div class="w" style="padding-top:max(14px,env(safe-area-inset-top));display:flex;align-items:center;gap:10px;padding-bottom:6px"><button id="nkf-back" class="g">‹ Geri</button><div id="nkf-title" style="flex:1;font-weight:800;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div><button id="nkf-gear" class="g" aria-label="Grup ayarları" style="display:none;padding:0;width:46px;height:46px;flex:none;align-items:center;justify-content:center;line-height:0"><svg viewBox="0 0 24 24" fill="currentColor" style="width:24px;height:24px"><path d="M19.400 13a7.800 7.800 0 0 0 0-2l2.100-1.600-2-3.500-2.500 1a7.600 7.600 0 0 0-1.700-1L15 3.200h-4l-.4 2.700c-.6.300-1.200.6-1.700 1l-2.500-1-2 3.500L6.600 11a7.800 7.800 0 0 0 0 2l-2.100 1.600 2 3.500 2.500-1c.5.400 1.100.7 1.700 1l.4 2.700h4l.4-2.700c.6-.3 1.200-.6 1.700-1l2.500 1 2-3.500zM13 15.500a3.500 3.500 0 1 1 0-7 3.500 3.500 0 0 1 0 7z" transform="translate(-1 0)"/></svg></button></div>' +
      '<div id="nkf-body" style="flex:1;overflow:auto;padding:8px 0 24px"><div class="w" id="nkf-in"></div></div>' +
      '<div id="nkf-foot" class="w" style="display:none;padding-bottom:max(10px,env(safe-area-inset-bottom));padding-top:8px"></div>';
    document.body.appendChild(d);
    var dn = document.createElement('button'); dn.id = 'nkf-down'; dn.setAttribute('aria-label', 'En alta in'); dn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" style="width:26px;height:26px"><path d="M12 16.500 5 9.500l1.400-1.400L12 13.700l5.600-5.600L19 9.500z"/></svg>'; d.appendChild(dn);
    var bd = d.querySelector('#nkf-body'), upd = function () { var far = bd.scrollHeight - bd.scrollTop - bd.clientHeight > 260, ft = document.getElementById('nkf-foot'); dn.style.bottom = ((ft && ft.style.display !== 'none' ? ft.offsetHeight : 0) + 18) + 'px'; dn.classList.toggle('on', far && !!(S.view && S.view.t !== 'gset')); };
    bd.addEventListener('scroll', upd, { passive: true }); dn.onclick = function () { bd.scrollTo({ top: bd.scrollHeight, behavior: 'smooth' }); };
    var tabEl = document.getElementById('arkadas');
    if (tabEl) { tabEl.classList.add('nkfx'); tabEl.innerHTML = '<div id="nkft-head"></div><div id="nkft" class="nkft"></div><div id="nkfi" style="margin-top:6px"></div>'; }
    var p = document.createElement('div'); p.id = 'nkf-pick'; document.body.appendChild(p);
    var onClick = function (e) {
      var t = e.target; if (!t || !t.closest) return;
      var ds = t.closest('[data-delsh]'); if (ds) { e.stopPropagation(); askDelShare(ds.dataset.delsh); return; }
      var add = t.closest('[data-add]'); if (add) { e.stopPropagation(); var sh = S.shares[add.dataset.add]; if (sh) addToArchive(sh); return; }
      var rx = t.closest('.rx'); if (rx) { e.stopPropagation(); var p = rx.dataset.re.split('|'); reactSheet(p[0], p[1]); return; }
      if (t.tagName === 'IMG' && t.dataset.sh) { e.stopPropagation(); shareMenu(t.dataset.sh); return; }
      if (t.tagName === 'IMG' && (t.classList.contains('chim') || t.classList.contains('qi'))) { e.stopPropagation(); openViewer(t.src); return; }
      var qq = t.closest('.nkq'); if (qq) { e.stopPropagation(); var tg = document.querySelector('#nkf-in [data-mid="' + qq.dataset.q + '"]') || document.querySelector('#nkf-in [data-s="' + qq.dataset.q + '"]'); if (tg) { var hb = tg.classList.contains('shcard') ? tg.parentNode : tg; hb.scrollIntoView({ block: 'center', behavior: 'smooth' }); hb.classList.remove('nkhl'); void hb.offsetWidth; hb.classList.add('nkhl'); setTimeout(function () { hb.classList.remove('nkhl'); }, 1200); } else toast('Mesaj bulunamadı'); return; }
      var row = t.closest('[data-mid]');
      if (row && !t.closest('.rx')) {
        e.stopPropagation();
        var mid = row.dataset.mid;
        if (S.tapT && S.tapM === mid) {
          clearTimeout(S.tapT); S.tapT = null;
          var mine = (S.reacts[mid] || []).some(function (x) { return x.mine && x.emoji === '❤️'; });
          var bub = row.querySelector('.bub');
          if (bub) { var h = document.createElement('div'); h.textContent = '❤️'; h.style.cssText = 'position:absolute;font-size:44px;pointer-events:none;transition:transform .5s ease-out,opacity .5s;transform:scale(.4);opacity:1;z-index:5;margin:-20px 0 0 -22px'; var r0 = bub.getBoundingClientRect(), r1 = row.getBoundingClientRect(); h.style.left = (r0.left - r1.left + r0.width / 2) + 'px'; h.style.top = (r0.top - r1.top + r0.height / 2) + 'px'; row.style.position = 'relative'; row.appendChild(h); requestAnimationFrame(function () { h.style.transform = 'scale(1.3) translateY(-18px)'; h.style.opacity = '0'; }); setTimeout(function () { try { h.remove(); } catch (x) {} }, 600); }
          if (!mine) react(mid, '❤️');
          return;
        }
        S.tapM = mid; S.tapT = setTimeout(function () { S.tapT = null; msgMenu(mid); }, 260);
      }
    };
    d.querySelector('#nkf-in').addEventListener('click', onClick, true);
    wireSwipe(d.querySelector('#nkf-in')); wireSwipe(document.getElementById('nkfi'));
    var ti = document.getElementById('nkfi'); if (ti) ti.addEventListener('click', onClick, true);
    d.querySelector('#nkf-back').onclick = function () { if (S.view && S.view.t === 'gset') { S.view = { t: 'group', id: S.view.id }; S.fresh = true; } else if (S.view && S.view.t === 'share' && S.back) { S.view = S.back; S.back = null; S.fresh = true; } else S.view = null; render(); };
    p.onclick = function (e) { if (e.target === p) p.classList.remove('on'); };
  }
  function addHeaderBtn() {
    if (document.getElementById('nkf-btn')) return;
    var ref = document.getElementById('nav-formul'); if (!ref) return;
    var b = document.createElement('button'); b.id = 'nkf-btn'; b.title = 'Arkadaşlar'; b.className = ref.className.replace(/hover:text-teal-600|text-teal-600|bg-teal-50/g, '').replace(/\s+/g,' ').trim() + ' text-slate-400'; b.style.position = 'relative';
    b.innerHTML = '<svg class="w-5 h-5 fill-current" viewBox="0 0 24 24" style="width:20px;height:20px"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg><span id="nkf-badge" style="display:none;position:absolute;top:-2px;right:-2px;min-width:16px;height:16px;border-radius:8px;background:#ef4444;color:#fff;font-size:9px;font-weight:800;align-items:center;justify-content:center;padding:0 3px"></span>';
    b.onclick = function () { switchTab('arkadas'); };
    ref.parentNode.insertBefore(b, ref);
  }
  function skeleton() { return '<div style="text-align:center;margin:26px 0 18px"><div class="bob" style="font-size:44px">' + I('chat') + '</div><div style="font-weight:800;margin-top:6px">Sohbetlerin getiriliyor</div><div class="sub">Birkaç saniye sürebilir</div></div><div class="sk"></div><div class="sk" style="opacity:.8"></div><div class="sk" style="opacity:.6"></div>'; }
  async function onTab() {
    build();
    S.view = null; if (!S.tab) S.tab = 'sohbet';
    document.getElementById('nkf').classList.remove('on');
    if (!S.me && !S.since) await snapLoad();
    if (S.me) { render(); } else { render('load'); }
    try { await Promise.all([ensureMe(), refreshLists(), pullInbox()]); S.needName = !S.me.name || S.me.name === 'Öğrenci'; if (S.admin === undefined || S.admin === null) { rpc('nk_admin_stats', { p_code: code() }).then(function (r) { S.admin = r && r.ok ? r : false; if (S.admin && S.tab === 'arkadas' && !S.view) render(); }).catch(function () {}); } }
    catch (e) { if (S.me) { S.needName = !S.me.name || S.me.name === 'Öğrenci'; render(); return; } var i = document.getElementById('nkfi'); if (i) i.innerHTML = '<div class="card" style="text-align:center"><div style="font-size:34px">' + I('wifioff') + '</div><b>Bağlantı kurulamadı</b><div class="sub" style="margin:4px 0 10px">İnternetini kontrol edip tekrar dene.</div><button class="b" id="nkf-retry">Tekrar dene</button></div>'; var rb = document.getElementById('nkf-retry'); if (rb) rb.onclick = function () { S.me = null; onTab(); }; return; }
    render();
  }
  function isActive() { var t = document.getElementById('arkadas'), o = document.getElementById('nkf'); return !!((t && t.classList.contains('active')) || (o && o.classList.contains('on'))); }
  function clearNotifs() {
    try {
      if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (r) { if (!r) return; r.getNotifications().then(function (l) { l.forEach(function (n) { if (n.tag !== 'nk-daily') n.close(); }); }); }).catch(function () {});
      if (navigator.clearAppBadge) navigator.clearAppBadge();
    } catch (e) {}
  }
  async function tick() {
    if (!isActive() || document.hidden) return;
    var typing = document.activeElement && document.activeElement.id === 'nkf-msg' && document.activeElement.value;
    var focusIn = document.activeElement && /^(nkf-gname|nkf-name|nkf-add|nkf-gn|nkf-gedn)$/.test(document.activeElement.id || '');
    try {
      var n = await pullInbox(); if (S.inNew > 0 && window.__nkSound) window.__nkSound.play('msg');
      if (S.view) clearNotifs();
      var chatV = S.view && (S.view.t === 'dm' || S.view.t === 'group' || S.view.t === 'share');
      if (n > 0 && typing && chatV) { S.noFoot = true; S.keep = true; try { render(); } finally { S.noFoot = false; } }
      else if (n > 0 && !typing && !focusIn && !(S.view && S.view.t === 'gset') && !(S.tab === 'arkadas' && !S.view) && !(S.tab === 'grup' && !S.view)) render(); else badge();
    } catch (e) {}
  }

  function I(n) { return window.__nkIco ? window.__nkIco(n) : ''; }
  function fmt(x) { return window.__nkFmt ? window.__nkFmt(x) : esc(x); }
  function avColor(n) { var P = ['#0d9488', '#6366f1', '#ec4899', '#f59e0b', '#8b5cf6', '#ef4444', '#0ea5e9', '#22c55e']; var h = 0; String(n || '?').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return P[h % P.length]; }
  var ICON = {
    group: ['#0d9488', '#14b8a6', '<circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9" r="2.6"/><path d="M3 19c0-3.300 2.700-5.500 6-5.500s6 2.200 6 5.500zM15.500 14.200c2.800-.5 5.500 1.200 5.500 4.300h-4.500c0-1.700-.4-3.200-1-4.300z"/>'],
    bat: ['#2e1065', '#7f1d1d', '<path d="M12 6.500c-.9 0-1.300.9-1.700 1.400L7.500 6.200 4.200 5 2 8l2 1.200c.4 1.300 1 3 2.200 4.300l2.300-1 1.200 3.500L12 14l2.300 2 1.200-3.500 2.300 1c1.200-1.300 1.800-3 2.200-4.300L22 8l-2.200-3-3.300 1.200-2.800 1.700c-.4-.5-.8-1.400-1.700-1.400z"/>'],
    moon: ['#1e1b4b', '#6d28d9', '<path d="M20 14.800A8.500 8.500 0 0 1 9.200 4 8.500 8.500 0 1 0 20 14.800z"/><circle cx="17.500" cy="5.500" r="1.200"/><circle cx="20.500" cy="9" r=".8"/>'],
    drop: ['#7f1d1d', '#dc2626', '<path d="M12 2.500c3.200 4.200 6 7.600 6 11a6 6 0 0 1-12 0c0-3.400 2.800-6.800 6-11z"/>'],
    coffin: ['#292524', '#7f1d1d', '<path d="M9.300 2h5.400l4.300 6.500-3 13.500H8L5 8.500z"/><path d="M12 7v8M9 10h6" stroke="#0008" stroke-width="1.600" fill="none"/>'],
    castle: ['#1f2937', '#5b21b6', '<path d="M3 21V8h3v2h2V8h2v2h4V8h2v2h2V8h3v13h-7v-4.500a3 3 0 0 0-6 0V21z"/>'],
    book: ['#0f766e', '#0d9488', '<path d="M4 4.500h6.200A2 2 0 0 1 12 5.600 2 2 0 0 1 13.800 4.500H20V19h-6.200a1.200 1.200 0 0 0-1.800 1 1.200 1.200 0 0 0-1.800-1H4z"/>'],
    target: ['#be123c', '#f43f5e', '<circle cx="12" cy="12" r="9" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="1.900"/>'],
    trophy: ['#b45309', '#f59e0b', '<path d="M7 3h10v5.500a5 5 0 0 1-10 0z"/><path d="M7 5H3.500v1.500A3.500 3.500 0 0 0 7 10M17 5h3.500v1.500A3.500 3.500 0 0 1 17 10" fill="none" stroke="#fff" stroke-width="1.800"/><path d="M11 14h2v3h3.500v3h-9v-3H11z"/>'],
    bolt: ['#4338ca', '#6366f1', '<path d="M13.500 2 4.500 13.500H11L10 22l9-11.500h-6.500z"/>'],
    star: ['#a16207', '#eab308', '<path d="M12 2.500l2.900 6.100 6.600.8-4.900 4.600 1.300 6.600L12 17.300 6.100 20.600l1.300-6.600L2.500 9.400l6.600-.8z"/>']
  };
  var ICON_KEYS = ['bat', 'moon', 'drop', 'coffin', 'castle', 'book', 'target', 'trophy', 'bolt', 'star', 'group'];
  function iconHTML(ic, size) {
    if (ic && ic.indexOf('data:') === 0) return '<div class="av" style="width:' + size + 'px;height:' + size + 'px;background:#0003;overflow:hidden"><img src="' + ic + '" style="width:100%;height:100%;object-fit:cover"></div>';
    var k = ic && ic.indexOf('i:') === 0 ? ic.slice(2) : 'group', d = ICON[k] || ICON.group;
    return '<div class="av" style="width:' + size + 'px;height:' + size + 'px;background:linear-gradient(135deg,' + d[0] + ',' + d[1] + ')"><svg viewBox="0 0 24 24" fill="#fff" style="width:58%;height:58%">' + d[2] + '</svg></div>';
  }
  var AVC = {}, AVW = {}, avBusy = false;
  try { AVC = JSON.parse(localStorage.getItem('nk_av_cache') || '{}') || {}; } catch (e) { AVC = {}; }
  function avPersist() {
    try {
      var k = Object.keys(AVC);
      if (k.length > 60) k.sort(function (a, b) { return (AVC[a].t || 0) - (AVC[b].t || 0); }).slice(0, k.length - 60).forEach(function (x) { delete AVC[x]; });
      localStorage.setItem('nk_av_cache', JSON.stringify(AVC));
    } catch (e) {}
  }
  function avWant(f) { if (!f) return; var c = AVC[f]; if (c && Date.now() - c.t < 600000) return; AVW[f] = 1; }
  function avScan() {
    try {
      (S.friends || []).forEach(function (f) { avWant(f.fcode); });
      (S.groups || []).forEach(function (g) { (g.members || []).forEach(function (m) { avWant(m.fcode); }); });
      [S.gmsgs, S.dms].forEach(function (o) { Object.keys(o || {}).forEach(function (k) { Object.keys(o[k] || {}).forEach(function (i) { avWant(o[k][i].wf); }); }); });
      Object.keys(S.shares || {}).forEach(function (k) { ((S.shares[k] || {}).msgs || []).forEach(function (m) { avWant(m.wf); }); });
    } catch (e) {}
    avFetch();
  }
  async function avFetch() {
    if (avBusy) return;
    var list = Object.keys(AVW).slice(0, 50); if (!list.length) return;
    avBusy = true;
    try {
      var r = await rpc('nk_avatars', { p_code: code(), p_f: list }), changed = false;
      list.forEach(function (f) { delete AVW[f]; AVC[f] = AVC[f] || { t: 0 }; AVC[f].t = Date.now(); });
      (r || []).forEach(function (x) {
        var o = AVC[x.f] || {}, sig = (x.icon || '') + '|' + (x.grad || 0) + '|' + (x.photo || '').length;
        if (o.sig !== sig) changed = true;
        AVC[x.f] = { t: Date.now(), sig: sig, icon: x.icon, grad: x.grad, photo: x.photo, name: x.name };
      });
      avPersist();
      if (changed && S.view) { S.keep = true; render(); }
    } catch (e) {}
    avBusy = false;
  }
  function pushAvatar(force) {
    try {
      var p = JSON.parse(localStorage.getItem('nk_profile') || 'null') || {}, ph = p.photo || '';
      var sig = [p.icon || '', p.grad || 0, ph.length, ph.slice(-30)].join('|');
      if (!force && localStorage.getItem('nk_av_sent') === sig) return;
      rpc('nk_set_avatar', { p_code: code(), p_icon: p.icon || 'kalkan', p_grad: p.grad || 0, p_photo: ph || null }).then(function () { localStorage.setItem('nk_av_sent', sig); }).catch(function () {});
    } catch (e) {}
  }
  window.addEventListener('nk-profile-saved', function () { pushAvatar(true); try { var o = document.getElementById('nkf'); if (o && o.classList.contains('on')) render(); } catch (e) {} });
  function meAv(size) {
    return '<div class="av" style="width:' + size + 'px;height:' + size + 'px;overflow:hidden;background:none;display:flex">' + window.__nkAvatar.mine(size) + '</div>';
  }
  function av(name, size, ic, f) {
    if (ic) return iconHTML(ic, size);
    var c = avColor(name), a = f && AVC[f];
    if (a && (a.photo || (a.icon && a.icon !== 'harf')) && window.__nkAvatar) {
      return '<div class="av" style="width:' + size + 'px;height:' + size + 'px;overflow:hidden;background:none;display:flex">' + window.__nkAvatar.html({ icon: a.icon || 'harf', grad: a.grad || 0, name: name, photo: a.photo }, size) + '</div>';
    }
    return '<div class="av" style="width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size * 0.42) + 'px;background:linear-gradient(135deg,' + c + ',' + c + 'bb)">' + esc(String(name || '?').trim().charAt(0).toUpperCase()) + '</div>';
  }

  function render(loading) {
    var ov = document.getElementById('nkf'), inn, foot = document.getElementById('nkf-foot'), title = document.getElementById('nkf-title');
    if (S.view) {
      ov.classList.add('on'); inn = document.getElementById('nkf-in'); foot.style.display = 'none';
      var t = S.view.t; document.getElementById('nkf-gear').style.display = 'none'; document.getElementById('nkf-down').classList.remove('on'); setTimeout(function () { var b = document.getElementById('nkf-body'); if (b) b.dispatchEvent(new Event('scroll')); }, 80);
      return t === 'share' ? viewShare(inn, foot, title) : t === 'group' ? viewGroup(inn, foot, title) : t === 'gset' ? viewGset(inn, foot, title) : t === 'stats' ? viewStats(inn, foot, title) : viewDm(inn, foot, title);
    }
    ov.classList.remove('on'); S.reply = null; foot.style.display = 'none';
    var head = document.getElementById('nkft-head'), tabs = document.getElementById('nkft'); inn = document.getElementById('nkfi');
    if (!head || !tabs || !inn) return;
    var myn = S.me ? S.me.name : '';
    head.innerHTML = '<div class="row" style="margin-bottom:12px"><div style="flex:1"><div style="font-size:24px;font-weight:900;letter-spacing:-.5px">Arkadaşlar</div><div class="sub" id="nkft-sub"></div></div>' + (S.me && !S.needName ? '<button id="nkft-me" style="border-radius:50%">' + (window.__nkAvatar && window.__nkAvatar.mine ? meAv(44) : av(myn, 44)) + '</button>' : '') + '</div>';
    var me = document.getElementById('nkft-me'); if (me) me.onclick = function () { S.tab = 'arkadas'; render(); };
    if (loading) { tabs.style.display = 'none'; inn.innerHTML = skeleton(); return; }
    if (S.needName) { tabs.style.display = 'none'; return nameGate(inn); }
    tabs.style.display = 'flex';
    var cu = 0, su = 0;
    Object.keys(S.dms).forEach(function (f) { var u = unreadDm(f); if (u > 0) cu += u; });
    Object.keys(S.gmsgs).forEach(function (g) { var u = unreadGroup(g); if (u > 0) cu += u; });
    shList().forEach(function (s) { var u = unreadOf(s); if (u > 0 && (s.incoming || (s.msgs || []).length)) su += u; });
    var dot = function (n) { return n > 0 ? '<span class="dot" style="position:absolute;top:3px;right:10px">' + (n > 9 ? '9+' : n) + '</span>' : ''; };
    var TABS = [['sohbet', '' + I('chat') + '', 'Sohbet', cu, 'Arkadaşların ve gruplarınla yazış'], ['kutu', '' + I('question') + '', 'Sorular', su, 'Gönderilen ve gelen sorular, notlar'], ['arkadas', '' + I('user') + '', 'Kişiler', 0, 'Arkadaş ekle, kodunu paylaş'], ['grup', '' + I('users') + '', 'Gruplar', 0, 'Grup kur, üye ekle']];
    tabs.innerHTML = TABS.map(function (t) { return '<button class="tab ' + (S.tab === t[0] ? 'on' : '') + '" data-t="' + t[0] + '" style="position:relative"><span style="display:block;font-size:22px;line-height:1.1">' + t[1] + '</span><span style="display:block;font-size:12px;margin-top:2px">' + t[2] + '</span>' + dot(t[3]) + '</button>'; }).join('');
    tabs.querySelectorAll('.tab').forEach(function (b) { b.onclick = function () { S.tab = b.dataset.t; render(); }; });
    var sb = document.getElementById('nkft-sub'); if (sb) sb.textContent = TABS.filter(function (t) { return t[0] === S.tab; })[0][4];
    if (S.tab === 'sohbet') tabSohbet(inn); else if (S.tab === 'kutu') tabKutu(inn); else if (S.tab === 'arkadas') tabArk(inn); else tabGrup(inn);
  }
  function setLocalName(n) { try { localStorage.setItem('nk_fr_name', n); } catch (e) {} try { var p = JSON.parse(localStorage.getItem('nk_profile') || 'null'); if (p && typeof p === 'object') { p.name = n; localStorage.setItem('nk_profile', JSON.stringify(p)); } } catch (e) {} }
  function nameGate(inn) {
        inn.innerHTML = '<div class="card"><div style="font-weight:800;font-size:15px">Arkadaşların seni nasıl görsün?</div><div class="sub" style="margin:6px 0 10px">Şu an adın "Öğrenci" görünüyor. Sohbette, grupta ve "Görenler" kısmında bu ad çıkacak.</div><input id="nkf-gname" maxlength="20" placeholder="Adın"><button class="b" id="nkf-gnb" style="margin-top:10px;width:100%">Kaydet ve devam et</button></div>';
    var go = async function () {
      var n = document.getElementById('nkf-gname').value.trim(); if (n.length < 2 || n === 'Öğrenci') return toast('Gerçek adını yaz', true);
      try { S.me = await rpc('nk_me', { p_code: code(), p_name: n }); setLocalName(n); S.needName = false; toast('Kaydedildi ✓'); render(); } catch (e) { toast('Olmadı', true); }
    };
    document.getElementById('nkf-gnb').onclick = go; document.getElementById('nkf-gname').onkeydown = function (e) { if (e.key === 'Enter') go(); };
  }
  function hhmm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function msgPrev(m) { return m ? (m.img ? '' + I('camera') + ' ' : '') + esc(String(m.body || '').slice(0, 50)) : ''; }
  function convos() {
    var arr = [];
    S.friends.forEach(function (f) {
      var l = dmList(f.fcode), ss = shList().filter(function (x) { return !x.group_id && x.peer_fcode === f.fcode; });
      var last = null, lt = 0;
      l.forEach(function (m) { var t = new Date(m.at).getTime(); if (t >= lt) { lt = t; last = '<span>' + msgPrev(m) + '</span>'; } });
      ss.forEach(function (x) { var t = new Date(x.created_at).getTime(); if (t >= lt) { lt = t; last = '<span>' + (x.kind === 'question' ? '' + I('question') + ' Soru' : '' + I('note') + ' Not') + '</span>'; } });
      arr.push({ v: { t: 'dm', f: f.fcode }, name: f.name, ic: '' + I('user') + '', last: last, at: lt, u: unreadDm(f.fcode) });
    });
    S.groups.forEach(function (g) {
      var l = gList(g.id), ss = shList().filter(function (x) { return x.group_id === g.id; });
      var last = null, lt = 0;
      l.forEach(function (m) { var t = new Date(m.at).getTime(); if (t >= lt) { lt = t; last = '<span>' + esc(m.who) + ': ' + msgPrev(m) + '</span>'; } });
      ss.forEach(function (x) { var t = new Date(x.created_at).getTime(); if (t >= lt) { lt = t; last = '<span>' + esc(x.sender) + ': ' + (x.kind === 'question' ? '' + I('question') + ' Soru' : '' + I('note') + ' Not') + '</span>'; } });
      arr.push({ v: { t: 'group', id: g.id }, name: g.name, ic: g.icon || 'i:group', last: last, at: lt, u: unreadGroup(g.id) });
    });
    arr.sort(function (a, b) { return b.at - a.at; });
    return arr;
  }
  function empty(ic, t, d, btn, id) { return '<div class="card" style="text-align:center;padding:26px 16px"><div style="font-size:46px">' + ic + '</div><div style="font-weight:800;font-size:16px;margin-top:6px">' + t + '</div><div class="sub" style="margin:6px 0 14px">' + d + '</div>' + (btn ? '<button class="b" id="' + id + '">' + btn + '</button>' : '') + '</div>'; }
  function tabSohbet(inn) {
    var c = convos();
    if (!c.length) { inn.innerHTML = empty('' + I('users') + '', 'Henüz kimse yok', 'Önce Kişiler sekmesinden arkadaş kodunla birini ekle.', '' + I('user') + ' Arkadaş ekle', 'nkf-e1'); document.getElementById('nkf-e1').onclick = function () { S.tab = 'arkadas'; render(); }; return; }
    inn.innerHTML = '<div class="sec"><span class="i">' + I('chat') + '</span>Sohbetler</div>' + c.map(function (x, i) {
      var isG = x.v.t === 'group';
      return '<div class="card" data-i="' + i + '" style="cursor:pointer;padding:12px"><div class="row">' + av(x.name, 52, isG ? x.ic : null, x.v.f) + '<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:16px;display:flex;gap:6px;align-items:center">' + esc(x.name) + (isG ? '<span class="pill">Grup</span>' : '') + '</div><div class="sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px">' + (x.last || 'Mesaj yaz...') + '</div></div><div style="text-align:right;display:flex;flex-direction:column;gap:6px;align-items:flex-end">' + (x.at ? '<div class="sub">' + hhmm(x.at) + '</div>' : '') + (x.u > 0 ? '<span class="dot">' + x.u + '</span>' : '<span></span>') + '</div></div></div>';
    }).join('');
    inn.querySelectorAll('[data-i]').forEach(function (e) { e.onclick = function () { S.view = c[+e.dataset.i].v; S.fresh = true; render(); }; });
  }
  function isYz(d) { return d.course === 'SÖZLÜK' && d.wt === 'yazim' && !!window.__nkSozluk; }
  function sharePreview(s) {
    var d = s.data || {}; if (isYz(d)) return window.__nkSozluk.yazimHTML(d.note, d.note_back); var t = d.text_question || d.note || '';
    var h = t ? fmt(String(t).slice(0, 140)) : '';
    var src = d.img || d.note_img;
    if (typeof src === 'string' && /^(data:image\/|https:\/\/)/.test(src)) h += '<img src="' + esc(src).replace(/"/g, '&quot;') + '" alt="" loading="lazy" style="display:block;width:100%;height:110px;object-fit:cover;object-position:top;border-radius:10px;background:#fff;margin-top:6px">';
    if (s.kind !== 'question' && d.note_back) h += '<div style="margin-top:5px;padding:5px 8px;border-radius:9px;background:rgba(13,148,136,.14);font-weight:700">' + fmt(String(d.note_back).slice(0, 160)) + '</div>';
    return h;
  }
  function tabKutu(inn) {
    var arr = shList();
    arr.sort(function (a, b) { return lastAt(b) - lastAt(a); });
    if (!arr.length) { inn.innerHTML = empty('' + I('inbox') + '', 'Henüz soru yok', 'Arşivde bir sorunun yanındaki gönder butonuna bas, arkadaşına veya grubuna yolla.', null); return; }
    inn.innerHTML = arr.map(function (s) {
      var u = unreadOf(s), d = s.data || {}, q = s.kind === 'question', col = q ? '#f59e0b' : '#8b5cf6';
      return '<div class="card" data-s="' + s.id + '" style="cursor:pointer;border-left:5px solid ' + col + '"><div class="row"><div class="av" style="width:44px;height:44px;border-radius:14px;background:' + col + '22;font-size:22px">' + (q ? '' + I('question') + '' : '' + I('note') + '') + '</div><div style="flex:1;min-width:0"><div style="font-weight:800;font-size:15px">' + (s.group_id ? '' + I('users') + ' ' + esc(s.peer) + ' · ' : '') + (s.incoming ? esc(s.sender) : 'Sen → ' + (s.group_id ? 'gruba' : esc(s.peer))) + '</div><div class="sub">' + esc(d.course) + ' › ' + esc(d.topic) + '</div></div>' + (u > 0 && (s.incoming || (s.msgs || []).length) ? '<span class="dot">' + u + '</span>' : '') + '</div><div style="font-size:13px;margin-top:8px;opacity:.85">' + sharePreview(s) + '</div><div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><span class="pill" style="background:' + (s.incoming ? 'rgba(99,102,241,.15);color:#6366f1' : 'rgba(13,148,136,.15)') + '">' + (s.incoming ? '' + I('inboxin') + ' Gelen' : '' + I('send') + ' Giden') + '</span>' + (s.incoming ? (s.added ? '<span class="pill">✓ Arşivinde</span>' : '<span class="pill" style="background:rgba(245,158,11,.18);color:#d97706">Henüz eklenmedi</span>') : '') + ((s.msgs || []).length ? '<span class="pill" style="background:rgba(128,128,128,.15);color:inherit">' + I('chat') + ' ' + s.msgs.length + '</span>' : '') + '</div></div>';
    }).join('');
    inn.querySelectorAll('[data-s]').forEach(function (c) { c.onclick = function () { S.back = null; S.view = { t: 'share', id: c.dataset.s }; render(); }; });
  }
  function lastAt(s) { var m = s.msgs && s.msgs.length ? s.msgs[s.msgs.length - 1].at : s.created_at; return new Date(m).getTime(); }

  function tabArk(inn) {
    var on = S.me.notify !== false;
    inn.innerHTML = '<div class="card" style="text-align:center;padding:20px 14px"><div style="display:flex;justify-content:center">' + (window.__nkAvatar && window.__nkAvatar.mine ? '<div id="nkf-myav" style="cursor:pointer;position:relative">' + meAv(76) + '<span style="position:absolute;right:-2px;bottom:-2px;background:#0d9488;color:#fff;border-radius:50%;width:26px;height:26px;display:flex;align-items:center;justify-content:center;font-size:13px;border:2px solid #fff">✎</span></div>' : av(S.me.name, 76)) + '</div><div style="font-weight:900;font-size:20px;margin-top:8px">' + esc(S.me.name) + '</div>' +
      '<div class="sub" style="margin-top:10px">Arkadaş kodun</div><div style="font-size:30px;font-weight:900;letter-spacing:6px;margin:2px 0 10px">' + esc(S.me.fcode) + '</div>' +
      '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="b" id="nkf-copy">' + I('copy') + ' Kodu kopyala</button><button class="g" id="nkf-share">' + I('send') + ' Paylaş</button></div><div class="sub" style="margin-top:8px">Bu kodu arkadaşına ver.</div></div>' +
      '<div class="sec"><span class="i">' + I('plus') + '</span>Arkadaş ekle</div><div class="card"><div style="display:flex;gap:8px"><input id="nkf-add" aria-label="Arkadaş kodu" placeholder="Arkadaşının kodu" maxlength="8" style="text-transform:uppercase;letter-spacing:3px;font-weight:800"><button class="b" id="nkf-addbtn" style="flex:none">Ekle</button></div></div>' +
      '<div class="sec"><span class="i">' + I('user') + '</span>Arkadaşların <span class="pill">' + S.friends.length + '</span></div>' +
      (S.friends.length ? S.friends.map(function (f) { return '<div class="card"><div class="row">' + av(f.name, 48, null, f.fcode) + '<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:16px">' + esc(f.name) + '</div><div class="sub"><span class="pill">✓ Arkadaşsınız</span> <span style="letter-spacing:2px">' + esc(f.fcode) + '</span></div></div><button class="b nkf-fm" data-f="' + esc(f.fcode) + '" style="flex:none">' + I('chat') + ' Mesaj</button><button class="g nkf-more" data-f="' + esc(f.fcode) + '" data-n="' + esc(f.name) + '" aria-label="Şikâyet et veya engelle" style="flex:none;padding:11px 12px">⋮</button></div></div>'; }).join('') : empty('' + I('user') + '', 'Henüz arkadaş yok', 'Yukarıdaki kutuya arkadaşının kodunu yaz.', null)) +
      ((S.blocks || []).length ? '<div class="sec">⊘ Engellenenler</div>' + S.blocks.map(function (b) { return '<div class="card"><div class="row"><div style="flex:1;font-weight:700">' + esc(b.name) + '</div><button class="g nkf-unb" data-f="' + esc(b.fcode) + '">Engeli kaldır</button></div></div>'; }).join('') : '') +
      '<div class="sec"><span class="i">' + I('gear') + '</span>Ayarlar</div><div class="card"><div class="row"><span style="font-size:24px">' + I('bell') + '</span><div style="flex:1"><div style="font-weight:800">Mesaj bildirimi</div><div class="sub">Ayarlar\'dan bildirim de açık olmalı</div></div><button id="nkf-nt" class="sw ' + (on ? 'on' : '') + '"></button></div></div>' +
      '<div class="card"><div style="font-weight:800;margin-bottom:8px">' + I('pen') + ' Görünen adın</div><div style="display:flex;gap:8px"><input id="nkf-name" maxlength="20" value="' + esc(S.me.name) + '"><button class="b" id="nkf-namebtn" style="flex:none">Kaydet</button></div></div>';
    document.getElementById('nkf-nt').onclick = async function (e) { var b = e.currentTarget, nv = !b.classList.contains('on'); try { await rpc('nk_notify_set', { p_code: code(), p_on: nv }); S.me.notify = nv; b.classList.toggle('on', nv); toast(nv ? 'Mesaj bildirimi açık' : 'Mesaj bildirimi kapalı'); } catch (x) { toast('Olmadı', true); } };
    var mav = document.getElementById('nkf-myav'); if (mav) mav.onclick = function () { try { window.__nkAvatar.edit(); } catch (e) {} };
    document.getElementById('nkf-copy').onclick = function () { try { navigator.clipboard.writeText(S.me.fcode); toast('Kod kopyalandı'); } catch (e) { toast('Kopyalanamadı', true); } };
    document.getElementById('nkf-share').onclick = function () { var t = 'Net Kalkanım\'da beni ekle! Arkadaş kodum: ' + S.me.fcode + ' https://net-kalkanim.vercel.app'; if (navigator.share) navigator.share({ text: t }).catch(function () {}); else { try { navigator.clipboard.writeText(t); toast('Davet metni kopyalandı'); } catch (e) {} } };
    inn.querySelectorAll('.nkf-more').forEach(function (b) { b.onclick = function () { personSheet(b.dataset.f, b.dataset.n); }; });
    inn.querySelectorAll('.nkf-unb').forEach(function (b) { b.onclick = async function () { try { await rpc('nk_unblock', { p_code: code(), p_fcode: b.dataset.f }); await refreshLists(); render(); toast('Engel kalktı. Arkadaş olmak için kodunu tekrar ekle.'); } catch (e) { toast('Olmadı', true); } }; });
    inn.querySelectorAll('.nkf-fm').forEach(function (b) { b.onclick = function () { S.view = { t: 'dm', f: b.dataset.f }; S.fresh = true; render(); }; });
    document.getElementById('nkf-namebtn').onclick = async function () {
      var n = document.getElementById('nkf-name').value.trim(); if (!n) return;
      try { S.me = await rpc('nk_me', { p_code: code(), p_name: n }); setLocalName(n); toast('Ad güncellendi'); render(); } catch (e) { toast('Olmadı', true); }
    };
    var vl = document.createElement('div'); vl.className = 'sub'; vl.style.cssText = 'text-align:center;margin:18px 0 8px;opacity:.55;font-size:11px'; inn.appendChild(vl);
    try { if (window.caches) caches.keys().then(function (ks) { var v = ks.map(function (x) { return (/net-kalkanim-v(\d+)/.exec(x) || [])[1]; }).filter(Boolean).map(Number).sort(function (p, q) { return q - p; })[0]; if (v) vl.textContent = 'Sürüm ' + v; }); } catch (e) {}
    document.getElementById('nkf-addbtn').onclick = async function () {
      var f = document.getElementById('nkf-add').value.trim(); if (!f) return toast('Önce kodu yaz', true);
      try { var r = await rpc('nk_friend_add', { p_code: code(), p_fcode: f }); if (r.ok) { toast(r.name + ' arkadaş olarak eklendi ✓'); await refreshLists(); render(); } else toast(r.err === 'Bulunamadı' ? 'Bu kod bulunamadı, kodu kontrol et' : (r.err || 'Olmadı'), true); } catch (e) { toast('Bağlantı hatası', true); }
    };
  }
  function tabGrup(inn) {
    S.sel = S.sel || []; if (S.gname == null) S.gname = '';
    var h = '<div class="card"><div class="row" style="margin-bottom:10px"><span style="font-size:24px">' + I('plus') + '</span><div style="font-weight:800;font-size:16px">Yeni grup kur</div></div><input id="nkf-gn" maxlength="30" placeholder="Grup adı" value="' + esc(S.gname) + '" style="margin-bottom:12px">';
    h += '<div class="sub" style="margin-bottom:8px">Üyeleri seç</div>';
    h += S.friends.length ? '<div style="display:flex;gap:8px;flex-wrap:wrap">' + S.friends.map(function (f) { var on = S.sel.indexOf(f.fcode) >= 0; return '<button class="nkf-gc" data-f="' + esc(f.fcode) + '" style="padding:8px 14px 8px 8px;border-radius:26px;font-weight:700;font-size:14px;border:2px solid #0d9488;display:flex;align-items:center;gap:8px;min-height:46px;' + (on ? 'background:#0d9488;color:#fff' : 'background:transparent;color:inherit') + '">' + av(f.name, 30) + (on ? '✓ ' : '') + esc(f.name) + '</button>'; }).join('') + '</div>' : '<div class="sub">Önce Kişiler sekmesinden arkadaş ekle.</div>';
    h += '<button class="b" id="nkf-gmk" style="margin-top:14px;width:100%">Grubu oluştur' + (S.sel.length ? ' (' + (S.sel.length + 1) + ' kişi)' : '') + '</button></div>';
    h += '<div class="sec"><span class="i">' + I('users') + '</span>Gruplarım <span class="pill">' + S.groups.length + '</span></div>';
    h += S.groups.length ? S.groups.map(function (g) { var u = unreadGroup(g.id); return '<div class="card" data-g="' + g.id + '" style="cursor:pointer"><div class="row">' + av(g.name, 52, g.icon || 'i:group') + '<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:16px">' + esc(g.name) + '</div><div class="sub">' + (g.members || []).length + ' kişi · ' + (g.members || []).map(function (m) { return esc(m.name); }).join(', ') + '</div></div>' + (u > 0 ? '<span class="dot">' + u + '</span>' : '<span style="opacity:.4;font-size:20px">›</span>') + '</div></div>'; }).join('') : empty('' + I('heart') + '', 'Henüz grup yok', 'Yukarıdan arkadaşlarını seçip bir grup kur.', null);
    inn.innerHTML = h;
    var gn = document.getElementById('nkf-gn'); gn.oninput = function () { S.gname = gn.value; };
    inn.querySelectorAll('.nkf-gc').forEach(function (c) { c.onclick = function () { var i = S.sel.indexOf(c.dataset.f); if (i >= 0) S.sel.splice(i, 1); else S.sel.push(c.dataset.f); render(); }; });
    document.getElementById('nkf-gmk').onclick = async function () {
      var n = gn.value.trim();
      if (!n) return toast('Önce grup adı yaz', true);
      if (!S.sel.length) return toast('En az bir arkadaş seç', true);
      try { var r = await rpc('nk_group_create', { p_code: code(), p_name: n, p_fcodes: S.sel }); if (!r.ok) return toast('Grup kurulamadı', true); S.sel = []; S.gname = ''; await refreshLists(); toast('Grup kuruldu ✓'); render(); } catch (e) { toast('Grup kurulamadı', true); }
    };
    inn.querySelectorAll('[data-g]').forEach(function (c) { c.onclick = function () { S.view = { t: 'group', id: c.dataset.g }; S.gopen = null; S.gedit = null; render(); }; });
  }
  function reactHTML(mid, mine) {
    var a = S.reacts[mid]; if (!a || !a.length) return '';
    var g = {}; a.forEach(function (x) { var o = g[x.emoji] = g[x.emoji] || { n: 0, me: false, names: [] }; o.n++; o.names.push(x.name); if (x.mine) o.me = true; });
    return '<div style="display:flex;gap:4px;flex-wrap:wrap;margin:-2px 4px 4px;' + (mine ? 'justify-content:flex-end' : '') + '">' + Object.keys(g).map(function (e) { var o = g[e]; return '<button type="button" class="rx" data-re="' + mid + '|' + e + '" title="' + esc(o.names.join(', ')) + '" style="font-size:12px;padding:2px 7px;border-radius:12px;border:1px solid ' + (o.me ? '#0d9488' : 'rgba(128,128,128,.4)') + ';background:' + (o.me ? 'rgba(13,148,136,.15)' : 'transparent') + '">' + e + (o.n > 1 ? ' ' + o.n : '') + '</button>'; }).join('') + '</div>';
  }
  function dayLabel(t) {
    var d = new Date(t), n = new Date(), a = new Date(d.getFullYear(), d.getMonth(), d.getDate()), b = new Date(n.getFullYear(), n.getMonth(), n.getDate()), diff = Math.round((b - a) / 864e5);
    if (diff === 0) return 'Bugün'; if (diff === 1) return 'Dün';
    return d.getDate() + ' ' + ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'][d.getMonth()] + (d.getFullYear() !== n.getFullYear() ? ' ' + d.getFullYear() : '');
  }
  function chatHTML(list) {
    var lastDay = '', prevWho = null;
    return list.map(function (m) {
      var sep = '', at = m.at || (m.share && m.share.created_at);
      if (at) { var dl = dayLabel(at); if (dl !== lastDay) { lastDay = dl; prevWho = null; sep = '<div style="text-align:center;margin:12px 0 6px"><span style="font-size:11px;font-weight:700;padding:3px 12px;border-radius:12px;background:rgba(128,128,128,.18);opacity:.85">' + dl + '</span></div>'; } }
      var who = m.share ? null : (m.mine ? 'me' : (m.who || 'ot')), same = who && who === prevWho; prevWho = who;
      return sep + (same ? '<div style="margin-top:-3px">' : '<div>') + chatItem(m, same) + '</div>';
    }).join('');
  }
  function avRow(m, same, html) {
    if (m.mine || m.share) return html;
    return '<div style="display:flex;gap:6px;align-items:flex-start">' + (same ? '<div style="width:30px;flex:none"></div>' : '<div style="flex:none;margin-top:2px">' + av(m.who, 30, null, m.wf) + '</div>') + '<div style="min-width:0;flex:1">' + html + '</div></div>';
  }
  function chatItem(m, same) {
    return avRow(m, same, (function () {
      if (m.share) {
        var x = m.share, d = x.data || {};
        var inc = !!x.incoming, isQ = x.kind === 'question', nr = (x.msgs || []).length;
        return '<div style="display:flex;justify-content:' + (inc ? 'flex-start' : 'flex-end') + ';margin:8px 0"><div class="card shcard" data-s="' + x.id + '" style="cursor:pointer;width:82%;max-width:340px;margin:0;padding:10px 12px;border:0;border-radius:18px;border-' + (inc ? 'bottom-left' : 'bottom-right') + '-radius:6px;background:linear-gradient(135deg,rgba(13,148,136,.16),rgba(99,102,241,.14));box-shadow:0 1px 3px rgba(0,0,0,.12)"><div style="display:flex;align-items:center;gap:8px"><span style="flex:none;width:30px;height:30px;border-radius:10px;background:#0d9488;color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px">' + I(isQ ? 'question' : 'note') + '</span><div style="min-width:0;flex:1"><div style="font-weight:800;font-size:13px">' + (isQ ? 'Soru' : 'Not') + ' · ' + (inc ? esc(x.sender) : 'Sen') + '</div><div class="sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(d.course) + ' › ' + esc(d.topic) + '</div></div></div>' + (d.img ? '<img class="chim" data-sh="' + x.id + '" src="' + d.img + '" style="max-height:120px;margin-top:8px;border-radius:12px">' : '') + '<div style="font-size:12.5px;opacity:.9;margin-top:6px;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden">' + sharePreview(x) + '</div>' + (inc && !x.added ? '<button class="b" data-add="' + x.id + '" style="margin-top:8px;width:100%">Arşivime ekle</button>' : (inc ? '<div class="sub" style="color:#0d9488;margin-top:6px">✓ Arşivine eklendi</div>' : '')) + '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:11px;font-weight:700;color:#0d9488"><span>' + (nr ? nr + ' yanıt · ' : '') + 'Aç ›</span>' + (inc ? '' : '<button type="button" data-delsh="' + x.id + '" style="color:#e11d48;font-weight:800;font-size:12px;padding:6px 10px;margin:-6px 0">' + I('trash') + ' Sil</button>') + '<span style="opacity:.6;font-weight:600">' + hhmm(x.created_at || Date.now()) + '</span></div></div></div>';
      }
      var q = m.reply_to ? findMsg(m.reply_to) : null;
      var quote = m.reply_to ? '<div class="nkq" data-q="' + m.reply_to + '" style="border-left:3px solid ' + (m.mine ? '#fff' : '#0d9488') + ';background:rgba(0,0,0,.12);border-radius:8px;padding:4px 8px;margin-bottom:5px;font-size:11px;opacity:.9"><b>' + (q ? (q.mine ? 'Sen' : esc(q.who || 'Arkadaş')) : 'Mesaj') + '</b><div>' + (q && !q.del ? (q.img ? '' + I('camera') + ' ' : '') + esc(String(q.body || 'Fotoğraf').slice(0, 60)) : 'Silinmiş mesaj') + '</div></div>' : '';
      if (m.del) return '<div data-mid="' + m.id + '" style="display:flex;flex-direction:column;align-items:' + (m.mine ? 'flex-end' : 'flex-start') + '"><div class="bub ' + (m.mine ? 'me' : 'ot') + '" style="opacity:.55;font-style:italic;font-size:13px;background:rgba(128,128,128,.18);color:inherit;box-shadow:none">Bu mesaj silindi<span style="font-size:9px;margin-left:8px;opacity:.7">' + hhmm(m.at) + '</span></div></div>';
      return '<div data-mid="' + m.id + '" style="display:flex;flex-direction:column;align-items:' + (m.mine ? 'flex-end' : 'flex-start') + '">' + (m.mine || !m.who || same ? '' : '<span class="sub" style="margin-left:2px">' + esc(m.who) + '</span>') + '<div class="bub ' + (m.mine ? 'me' : 'ot') + '" style="cursor:pointer">' + quote + (m.img ? '<img class="chim" src="' + m.img + '">' : '') + (m.body ? fmt(m.body) : '') + '<span style="font-size:9px;opacity:.6;margin-left:8px;float:right;margin-top:6px">' + hhmm(m.at) + (m.mine && m.dm ? '<span style="font-size:11px;margin-left:3px;' + (m.read ? 'color:#7dd3fc' : '') + '">' + (m.read ? '✓✓' : '✓') + '</span>' : '') + '</span></div>' + reactHTML(m.id, m.mine) + (m.seenBy ? '<div class="sub" style="font-size:10px;margin:0 4px 4px">Görenler: ' + esc(m.seenBy) + '</div>' : '') + '</div>';
    })());
  }
  async function react(mid, emoji) {
    try { await rpc('nk_react', { p_code: code(), p_msg: mid, p_emoji: emoji }); await pullInbox(); S.keep = true; render(); } catch (e) { toast('Olmadı', true); }
  }
  function reactSheet(mid, emoji) {
    var a = S.reacts[mid] || [], g = {}, order = [];
    a.forEach(function (x) { if (!g[x.emoji]) { g[x.emoji] = []; order.push(x.emoji); } g[x.emoji].push(x); });
    order.sort(function (x, y) { return x === emoji ? -1 : y === emoji ? 1 : 0; });
    var mine = (g[emoji] || []).some(function (x) { return x.mine; });
    var p = document.getElementById('nkf-pick');
    p.innerHTML = '<div><div class="grab"></div>' + order.map(function (e) {
      return '<div style="margin-top:8px;padding:10px 12px;border-radius:16px;background:rgba(128,128,128,.12)"><div style="display:flex;align-items:center;gap:8px;font-weight:800"><span style="font-size:24px">' + e + '</span><span class="sub">' + g[e].length + ' kişi</span></div>' +
        '<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px">' + g[e].map(function (x) { return '<span class="pill" style="font-size:13px;padding:5px 11px">' + (x.mine ? 'Sen' : esc(x.name || 'Arkadaş')) + '</span>'; }).join('') + '</div></div>';
    }).join('') + '<button class="nkf-ac' + (mine ? '' : ' pri') + '" data-a="tg"><span class="ic">' + emoji + '</span><span>' + (mine ? 'Tepkimi kaldır' : 'Ben de ' + emoji + ' bırak') + '</span></button></div>';
    p.classList.add('on');
    p.querySelector('[data-a="tg"]').onclick = function () { p.classList.remove('on'); react(mid, emoji); };
  }
  function acBtn(a, ic, label, pri) { return '<button class="nkf-ac' + (pri ? ' pri' : '') + '" data-a="' + a + '"><span class="ic">' + ic + '</span><span>' + label + '</span></button>'; }
  function startReply(id, who, text) {
    S.reply = { id: id, who: who, text: text }; S.keep = true; render();
    setTimeout(function () { var i = document.getElementById('nkf-msg'); if (i) i.focus(); }, 60);
  }
  function replyFromRow(el) {
    if (el.dataset.mid) { var m = findMsg(el.dataset.mid); if (!m) return false; startReply(m.id, m.mine ? 'Sen' : (m.who || 'Arkadaş'), (m.img ? '📷 ' : '') + String(m.body || 'Fotoğraf').slice(0, 60)); return true; }
    var sid = el.dataset.s, sh = sid && S.shares[sid]; if (!sh) return false;
    startReply(sid, sh.incoming ? (sh.sender || 'Arkadaş') : 'Sen', (sh.kind === 'question' ? 'Soru' : 'Not') + ' · ' + ((sh.data || {}).course || ''));
    return true;
  }
  // WhatsApp gibi: mesajı yana kaydır, bırakınca yanıtla
  function wireSwipe(root) {
    if (!root || root.__nkSw) return; root.__nkSw = 1;
    var st = null, swiped = false;
    root.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { st = null; return; }
      var t = e.target; if (!t || !t.closest || t.closest('.rx,button,input,textarea')) { st = null; return; }
      var row = t.closest('[data-mid],.shcard'); if (!row) { st = null; return; }
      var mv = row.classList.contains('shcard') ? row.parentNode : row;
      st = { x: e.touches[0].clientX, y: e.touches[0].clientY, row: row, mv: mv, lock: 0, dx: 0 };
    }, { passive: true });
    root.addEventListener('touchmove', function (e) {
      if (!st) return;
      var dx = e.touches[0].clientX - st.x, dy = e.touches[0].clientY - st.y;
      if (!st.lock) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { st = null; return; }
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.4) { st.lock = 1; st.mv.style.transition = 'none'; } else return;
      }
      e.preventDefault();
      st.dx = Math.max(-90, Math.min(90, dx * .6));
      st.mv.style.transform = 'translateX(' + st.dx + 'px)';
      if (!st.ic) {
        st.ic = document.createElement('div');
        st.ic.style.cssText = 'position:absolute;top:50%;width:30px;height:30px;margin-top:-15px;border-radius:50%;background:rgba(13,148,136,.9);color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900;opacity:0;pointer-events:none;transition:opacity .12s';
        st.ic.textContent = '↩'; st.mv.style.position = 'relative'; st.mv.appendChild(st.ic);
      }
      var on = Math.abs(st.dx) >= 52;
      st.ic.style[st.dx > 0 ? 'left' : 'right'] = '-40px'; st.ic.style[st.dx > 0 ? 'right' : 'left'] = 'auto';
      st.ic.style.opacity = Math.min(1, Math.abs(st.dx) / 52); st.ic.style.transform = 'scale(' + (on ? 1.15 : .85) + ')';
      if (on && !st.fired) { st.fired = 1; try { navigator.vibrate && navigator.vibrate(12); } catch (x) {} } else if (!on) st.fired = 0;
    }, { passive: false });
    var end = function () {
      if (!st) return; var s0 = st; st = null;
      if (!s0.lock) return;
      swiped = true; setTimeout(function () { swiped = false; }, 350);
      s0.mv.style.transition = 'transform .22s cubic-bezier(.2,.9,.3,1)'; s0.mv.style.transform = '';
      setTimeout(function () { try { if (s0.ic) s0.ic.remove(); s0.mv.style.position = ''; s0.mv.style.transition = ''; } catch (x) {} }, 260);
      if (Math.abs(s0.dx) >= 52) replyFromRow(s0.row);
    };
    root.addEventListener('touchend', end); root.addEventListener('touchcancel', end);
    root.addEventListener('click', function (e) { if (swiped) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  function msgMenu(mid) {
    var m = findMsg(mid); if (!m || m.del) return;
    var p = document.getElementById('nkf-pick'), R = ['👍', '❤️', '😂', '😮', '😢', '🙏', '🔥'];
    p.innerHTML = '<div><div class="grab"></div><div class="rxbar">' + R.map(function (e) { return '<button class="nkf-re" data-e="' + e + '" style="font-size:28px;padding:4px 6px">' + e + '</button>'; }).join('') + '</div>' +
      acBtn('reply', '↩', 'Yanıtla') + (m.body ? acBtn('copy', '⧉', 'Kopyala') : '') + (m.img ? acBtn('view', I('search'), 'Fotoğrafı aç') : '') + (m.mine ? acBtn('del', I('trash'), 'Sil') : '') + (!m.mine && m.wf ? acBtn('report', '⚑', 'Şikâyet et') + acBtn('block', '⊘', 'Engelle') : '') + '</div>';
    p.classList.add('on');
    p.querySelectorAll('.nkf-re').forEach(function (b) { b.onclick = function () { p.classList.remove('on'); react(mid, b.dataset.e); }; });
    p.querySelectorAll('.nkf-ac').forEach(function (b) {
      b.onclick = function () {
        if (b.dataset.a === 'del') {
          if (!b.dataset.sure) { b.dataset.sure = 1; b.style.background = 'rgba(220,38,38,.18)'; b.style.color = '#dc2626'; b.querySelector('span:last-child').textContent = 'Herkesten silinecek, emin misin?'; return; }
          p.classList.remove('on');
          rpc('nk_msg_delete', { p_code: code(), p_msg: mid }).then(function (r) { if (r && r.ok) { m.del = true; m.body = ''; m.img = null; return pullInbox().then(function () { S.keep = true; render(); toast('Mesaj silindi'); }); } toast('Silinemedi', true); }).catch(function () { toast('Silinemedi', true); });
          return;
        }
        if (b.dataset.a === 'report') return reportSheet(m.wf, m.who, mid, m.body || (m.img ? '[fotoğraf]' : ''));
        if (b.dataset.a === 'block') return blockSheet(m.wf, m.who);
        p.classList.remove('on');
        if (b.dataset.a === 'reply') { S.reply = { id: mid, who: m.mine ? 'Sen' : (m.who || 'Arkadaş'), text: (m.img ? '📷 ' : '') + String(m.body || 'Fotoğraf').slice(0, 60) }; S.keep = true; render(); setTimeout(function () { var i = document.getElementById('nkf-msg'); if (i) i.focus(); }, 60); }
        else if (b.dataset.a === 'copy') { try { navigator.clipboard.writeText(m.body); toast('Kopyalandı'); } catch (e) { toast('Kopyalanamadı', true); } }
        else openViewer(m.img);
      };
    });
  }
  function shareMenu(id) {
    var sh = S.shares[id]; if (!sh) return;
    var p = document.getElementById('nkf-pick');
    p.innerHTML = '<div><div class="grab"></div><b style="font-size:15px;display:block;margin-bottom:2px">' + (sh.kind === 'question' ? 'Soru' : 'Not') + '</b>' +
      (sh.incoming && !sh.added ? acBtn('add', I('plus'), 'Arşivime ekle', 1) : '') +
      (S.view && (S.view.t === 'dm' || S.view.t === 'group') ? acBtn('reply', '↩', 'Yanıtla') : '') +
      acBtn('view', I('search'), 'Büyüt (çevir, kalem)') + acBtn('open', I('chat'), 'Yanıtlarıyla aç') + (!sh.incoming ? acBtn('del', I('trash'), 'Sil') : '') + (sh.incoming && shFrom(sh) ? acBtn('report', '⚑', 'Şikâyet et') + acBtn('block', '⊘', 'Engelle') : '') + '</div>';
    p.classList.add('on');
    p.querySelectorAll('.nkf-ac').forEach(function (b) {
      b.onclick = function () {
        if (b.dataset.a === 'del') return askDelShare(id);
        if (b.dataset.a === 'report') return reportSheet(shFrom(sh), sh.sender, id, 'Gönderilen ' + (sh.kind === 'question' ? 'soru' : 'not'));
        if (b.dataset.a === 'block') return blockSheet(shFrom(sh), sh.sender);
        p.classList.remove('on');
        if (b.dataset.a === 'add') addToArchive(sh);
        else if (b.dataset.a === 'reply') replyFromRow({ dataset: { s: id } });
        else if (b.dataset.a === 'view') openViewer((sh.data || {}).img);
        else { S.back = S.view; S.view = { t: 'share', id: id }; render(); }
      };
    });
  }
  function askDelShare(id) {
    var p = sheet('<b style="font-size:15px">Gönderi herkesten silinsin mi?</b><div class="sub" style="margin:6px 0">Sohbetten ve yanıtlarıyla birlikte kalkar. Arşivine ekleyen kişide kopyası kalır.</div>' + acBtn('yes', I('trash'), 'Herkesten sil') + acBtn('no', '✕', 'Vazgeç'));
    p.querySelectorAll('.nkf-ac').forEach(function (b) {
      b.onclick = async function () {
        p.classList.remove('on'); if (b.dataset.a !== 'yes') return;
        try {
          var r = await rpc('nk_share_delete', { p_code: code(), p_share: id }); if (!r || !r.ok) return toast('Silinemedi', true);
          delete S.shares[id]; if (S.view && S.view.t === 'share' && S.view.id === id) { S.view = S.back; S.back = null; S.fresh = true; }
          snapSave(); badge(); render(); toast('Gönderi silindi');
        } catch (e) { toast('Silinemedi', true); }
      };
    });
  }
  function shFrom(sh) { return sh.sf || (sh.group_id ? '' : sh.peer_fcode); }
  function sheet(html) { var p = document.getElementById('nkf-pick'); p.innerHTML = '<div><div class="grab"></div>' + html + '</div>'; p.classList.add('on'); return p; }
  function personSheet(f, name) {
    var p = sheet('<b style="font-size:15px">' + esc(name) + '</b>' + acBtn('report', '⚑', 'Şikâyet et') + acBtn('block', '⊘', 'Engelle'));
    p.querySelectorAll('.nkf-ac').forEach(function (b) { b.onclick = function () { if (b.dataset.a === 'report') reportSheet(f, name, null, ''); else blockSheet(f, name); }; });
  }
  function reportSheet(f, name, msgId, snippet) {
    var R = ['Küfür veya hakaret', 'Taciz veya rahatsız etme', 'Uygunsuz görsel/içerik', 'Spam', 'Telif ihlali', 'Başka bir şey'];
    var p = sheet('<b style="font-size:15px">' + esc(name || 'Kullanıcı') + ' · neden şikâyet ediyorsun?</b>' + R.map(function (r, i) { return acBtn(String(i), '⚑', r); }).join(''));
    p.querySelectorAll('.nkf-ac').forEach(function (b) {
      b.onclick = async function () {
        p.classList.remove('on');
        try { var r = await rpc('nk_report', { p_code: code(), p_fcode: f, p_msg: msgId || null, p_reason: R[+b.dataset.a], p_detail: String(snippet || '').slice(0, 500) || null }); toast(r && r.ok ? 'Şikâyetin alındı, incelenecek' : 'Gönderilemedi', !(r && r.ok)); } catch (e) { toast('Gönderilemedi', true); }
      };
    });
  }
  function blockSheet(f, name) {
    var p = sheet('<b style="font-size:15px">' + esc(name || 'Kullanıcı') + ' engellensin mi?</b><div class="sub" style="margin:6px 0">Arkadaşlıktan çıkar, sana mesaj veya soru gönderemez, gruplardaki mesajlarını görmezsin.</div>' + acBtn('yes', '⊘', 'Engelle') + acBtn('no', '✕', 'Vazgeç'));
    p.querySelectorAll('.nkf-ac').forEach(function (b) {
      b.onclick = async function () {
        p.classList.remove('on'); if (b.dataset.a !== 'yes') return;
        try {
          var r = await rpc('nk_block', { p_code: code(), p_fcode: f }); if (!r || !r.ok) return toast('Engellenemedi', true);
          await refreshLists(); if (S.view && (S.view.t === 'dm' || S.view.t === 'share')) { S.view = null; S.back = null; }
          badge(); render(); toast('Engellendi');
        } catch (e) { toast('Engellenemedi', true); }
      };
    });
  }
  var EMO = '😀 😂 🤣 😊 😍 🥰 😎 🤔 😅 😭 😡 🥳 👍 👎 👏 🙏 💪 🔥 ✨ 💯 ❤️ 🎉 📚 ✏️ 🧠 😴 🤯 😤 🙌 👀 ✅ ❌ ❓ ⏰ ☕ 🍀'.split(' ');
  // onSend(text, imgDataURL); opts.pick: soru/not seç butonu (hedef verilir)
  function footInput(foot, onSend, opts) {
    opts = opts || {};
    if (S.noFoot) { var ci = document.getElementById('nkf-msg'); if (ci && foot.contains(ci)) { foot.style.display = 'block'; return; } }
    foot.style.display = 'block';
    foot.innerHTML = (S.reply ? '<div style="display:flex;gap:8px;align-items:center;border-left:3px solid #0d9488;background:rgba(13,148,136,.12);border-radius:8px;padding:6px 10px;margin-bottom:6px"><div style="flex:1;min-width:0;font-size:12px"><b>' + esc(S.reply.who) + '</b><div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.8">' + esc(S.reply.text) + '</div></div><button id="nkf-rx" class="g" style="padding:4px 10px">' + I('close') + '</button></div>' : '') + '<div id="nkf-pend" style="display:' + (S.pend ? 'flex' : 'none') + ';gap:8px;align-items:center;margin-bottom:6px">' + (S.pend ? '<img src="' + S.pend + '" style="height:56px;border-radius:10px"><button class="g" id="nkf-pendx">Kaldır</button>' : '') + '</div>' +
      '<div id="nkf-emo" class="emo" style="display:none">' + EMO.map(function (e) { return '<button type="button" data-e="' + e + '">' + e + '</button>'; }).join('') + '</div>' +
      '<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><button class="g" id="nkf-eb" style="padding:0;font-size:22px;width:46px;height:48px;flex:none">' + I('smile') + '</button><button class="g" id="nkf-cb" style="padding:0;font-size:22px;width:46px;height:48px;flex:none">' + I('camera') + '</button><button class="g" id="nkf-pb" style="padding:0;font-size:22px;width:46px;height:48px;flex:none">' + I('image') + '</button>' + (opts.pick ? '<button class="g" id="nkf-qb" style="padding:0 14px;font-size:15px;height:48px;flex:none">' + I('question') + ' Soru/Not</button>' : '') + '</div>' +
      '<div style="display:flex;gap:8px;align-items:center"><textarea id="nkf-msg" rows="1" placeholder="Mesaj yaz..." maxlength="1000" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="sentences" enterkeyhint="enter" style="flex:1;min-width:0;resize:none;max-height:130px;line-height:1.35;overflow-y:auto;font-family:inherit"></textarea><button class="b" id="nkf-send" style="flex:none">Gönder</button></div>';
    var inp = document.getElementById('nkf-msg');
    var grow = function () { inp.style.height = 'auto'; inp.style.height = Math.min(130, inp.scrollHeight) + 'px'; };
    inp.addEventListener('input', grow); setTimeout(grow, 0);
    document.getElementById('nkf-eb').onclick = function () { var e = document.getElementById('nkf-emo'); e.style.display = e.style.display === 'none' ? 'flex' : 'none'; };
    document.querySelectorAll('#nkf-emo button').forEach(function (b) { b.onclick = function () { var p = inp.selectionStart == null ? inp.value.length : inp.selectionStart; inp.value = inp.value.slice(0, p) + b.dataset.e + inp.value.slice(p); inp.focus(); try { inp.setSelectionRange(p + b.dataset.e.length, p + b.dataset.e.length); } catch (x) {} }; });
    var getPhoto = function (src) {
      if (!window.__nkEdit) return toast('Fotoğraf modülü yüklenmedi', true);
      var v = inp.value;
      window.__nkEdit.photo(src, 1280, function (url) { S.pend = url; footInput(foot, onSend, opts); document.getElementById('nkf-msg').value = v; });
    };
    document.getElementById('nkf-pb').onclick = function () { getPhoto('gallery'); };
    document.getElementById('nkf-cb').onclick = function () { getPhoto('camera'); };
    var px = document.getElementById('nkf-pendx'); if (px) px.onclick = function () { S.pend = null; var v = inp.value; footInput(foot, onSend, opts); document.getElementById('nkf-msg').value = v; };
    var rxb = document.getElementById('nkf-rx'); if (rxb) rxb.onclick = function () { S.reply = null; var v = inp.value; footInput(foot, onSend, opts); document.getElementById('nkf-msg').value = v; };
    var qb = document.getElementById('nkf-qb'); if (qb) qb.onclick = function () { pickItem(opts.pick); };
    var chain = Promise.resolve();
    var go = function () {
      var v = inp.value.trim(); if (!v && !S.pend) return;
      var im = S.pend, rp = S.reply; inp.value = ''; S.pend = null; S.reply = null; inp.style.height = 'auto';
      // WhatsApp gibi: mesaj hemen baloncuk olarak görünür, klavye kapanmaz; gönderim arkada sürer
      var inn = document.getElementById('nkf-in'), tmp = null;
      if (inn) {
        tmp = document.createElement('div');
        tmp.className = 'nkpop'; tmp.style.cssText = 'display:flex;flex-direction:column;align-items:flex-end;opacity:.7';
        tmp.innerHTML = '<div class="bub me">' + (im ? '<img class="chim" src="' + im + '">' : '') + (v ? fmt(v) : '') + '<span style="font-size:9px;opacity:.6;margin-left:8px;float:right;margin-top:6px">' + hhmm(Date.now()) + '<span style="font-size:11px;margin-left:3px">🕓</span></span></div>';
        inn.appendChild(tmp); S.outbox.push({ el: tmp, key: JSON.stringify(S.view) });
        var bd = document.getElementById('nkf-body'); if (bd) bd.scrollTop = bd.scrollHeight;
      }
      var pr = document.getElementById('nkf-pend'); if (pr) { pr.style.display = 'none'; pr.innerHTML = ''; }
      try { inp.focus(); } catch (e) {}
      chain = chain.then(async function () {
        try { await onSend(v, im, rp ? rp.id : null); await pullInbox(); drop(tmp); }
        catch (e) {
          drop(tmp); if (tmp && tmp.parentNode) tmp.parentNode.removeChild(tmp);
          toast('Gönderilemedi', true);
          if (!inp.value) inp.value = v;
          if (im && !S.pend) S.pend = im; if (rp && !S.reply) S.reply = rp;
          footInput(foot, onSend, opts); var ni = document.getElementById('nkf-msg'); if (ni && !ni.value) ni.value = v;
          return;
        }
        var cur = document.getElementById('nkf-msg'), keep = cur ? cur.value : '', hadFocus = cur && document.activeElement === cur;
        S.fresh = true; render();
        var n2 = document.getElementById('nkf-msg'); if (n2) { if (keep) n2.value = keep; if (hadFocus) try { n2.focus(); } catch (e) {} }
      });
    };
    document.getElementById('nkf-send').onclick = go;
    inp.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && window.matchMedia('(pointer:fine)').matches) { e.preventDefault(); go(); } };
  }
  function drop(el) { S.outbox = S.outbox.filter(function (o) { return o.el !== el; }); }
  // Bir mesajın gönderimi bitip ekran yenilenince, gönderimi süren diğer baloncuklar kaybolmasın
  function restoreOutbox() {
    if (!S.outbox.length) return;
    var inn = document.getElementById('nkf-in'); if (!inn || !S.view) return;
    var key = JSON.stringify(S.view);
    S.outbox.forEach(function (o) { if (o.key === key && !inn.contains(o.el)) { o.el.classList.remove('nkpop'); inn.appendChild(o.el); } });
    var bd = document.getElementById('nkf-body'); if (bd && S.outbox.length) bd.scrollTop = bd.scrollHeight;
  }
  var render0 = render; render = function (l) { var r = render0(l); try { restoreOutbox(); } catch (e) {} return r; };
  function scrollEnd() { if (S.fresh) { S.fresh = false; var b = document.getElementById('nkf-body'); if (b) setTimeout(function () { b.scrollTop = b.scrollHeight; }, 30); } }
  function wireInn(inn) {
    inn.querySelectorAll('[data-s]').forEach(function (c) { c.onclick = function () { S.back = S.view; S.view = { t: 'share', id: c.dataset.s }; render(); }; });
  }

  /* ---------- Fotoğraf görüntüleyici: iki parmak yakınlaştır, çevir, kalem, geri al ---------- */
  function openViewer(src) {
    var v = document.getElementById('nkf-viewer');
    if (!v) { v = document.createElement('div'); v.id = 'nkf-viewer'; document.body.appendChild(v); }
    var T = { rot: 0, z: 1, x: 0, y: 0, pen: false }, strokes = [], cur = null, ptrs = {}, pinch = null;
    v.innerHTML = '<div id="nkf-vbox" style="position:absolute;inset:0;overflow:hidden;touch-action:none"><div id="nkf-vw" style="position:absolute;left:50%;top:44%;transform-origin:center"><img id="nkf-vimg" src="' + src + '" draggable="false" style="display:block;max-width:96vw;max-height:70vh;user-select:none;-webkit-user-drag:none"><canvas id="nkf-vcv" style="position:absolute;left:0;top:0;width:100%;height:100%"></canvas></div></div>' +
      '<div class="vb" style="flex-wrap:wrap"><button id="nkf-vpen">' + I('pen') + ' Kalem</button><button id="nkf-vundo">↩ Geri al</button><button id="nkf-vrot">↻ Çevir</button><button id="nkf-vsend" style="background:#0d9488;color:#fff">Sohbete gönder</button><button id="nkf-vx">Kapat</button></div>';
    v.classList.add('on');
    var box = document.getElementById('nkf-vbox'), wr = document.getElementById('nkf-vw'), im = document.getElementById('nkf-vimg'), cv = document.getElementById('nkf-vcv');
    function base() { var w = im.offsetWidth, h = im.offsetHeight; if (T.rot % 180 !== 0 && w && h) return Math.min(innerWidth * 0.96 / h, innerHeight * 0.7 / w); return 1; }
    function apply() { wr.style.transform = 'translate(calc(-50% + ' + T.x + 'px), calc(-50% + ' + T.y + 'px)) rotate(' + T.rot + 'deg) scale(' + (base() * T.z) + ')'; }
    function size() { cv.width = im.offsetWidth; cv.height = im.offsetHeight; redraw(); }
    function redraw() {
      var c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.strokeStyle = '#ef4444'; c.lineWidth = Math.max(3, cv.width / 140); c.lineCap = 'round'; c.lineJoin = 'round';
      strokes.forEach(function (st) { c.beginPath(); st.forEach(function (p, i) { var X = p[0] * cv.width, Y = p[1] * cv.height; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }); if (st.length === 1) c.lineTo(st[0][0] * cv.width + 0.1, st[0][1] * cv.height); c.stroke(); });
    }
    im.onload = function () { size(); apply(); }; if (im.complete) { size(); apply(); }
    // yerel koordinat: dönüşümü geri al
    function local(e) {
      var r = wr.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, s = base() * T.z, a = -T.rot * Math.PI / 180;
      var dx = (e.clientX - cx) / s, dy = (e.clientY - cy) / s;
      var lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
      return [(lx + im.offsetWidth / 2) / im.offsetWidth, (ly + im.offsetHeight / 2) / im.offsetHeight];
    }
    function dist() { var k = Object.keys(ptrs); if (k.length < 2) return 0; var a = ptrs[k[0]], b = ptrs[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y); }
    function mid() { var k = Object.keys(ptrs), a = ptrs[k[0]], b = ptrs[k[1]]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
    box.addEventListener('pointerdown', function (e) {
      try { box.setPointerCapture(e.pointerId); } catch (x) {}
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var n = Object.keys(ptrs).length;
      if (n === 2) { if (cur) { strokes.pop(); cur = null; redraw(); } pinch = { d: dist(), z: T.z, m: mid(), x: T.x, y: T.y }; }
      else if (n === 1) { if (T.pen) { cur = [local(e)]; strokes.push(cur); redraw(); } else pinch = { one: true, sx: e.clientX, sy: e.clientY, x: T.x, y: T.y }; }
    });
    box.addEventListener('pointermove', function (e) {
      if (!ptrs[e.pointerId]) return; ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var n = Object.keys(ptrs).length;
      if (n >= 2 && pinch && pinch.d) { var d = dist(), m = mid(); T.z = Math.max(0.5, Math.min(6, pinch.z * d / pinch.d)); T.x = pinch.x + (m.x - pinch.m.x); T.y = pinch.y + (m.y - pinch.m.y); apply(); }
      else if (n === 1) { if (T.pen && cur) { cur.push(local(e)); redraw(); } else if (pinch && pinch.one) { T.x = pinch.x + e.clientX - pinch.sx; T.y = pinch.y + e.clientY - pinch.sy; apply(); } }
    });
    function up(e) { delete ptrs[e.pointerId]; var n = Object.keys(ptrs).length; if (n < 2) pinch = null; if (n === 0) cur = null; }
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    box.addEventListener('dblclick', function () { T.z = T.z > 1 ? 1 : 2.5; T.x = 0; T.y = 0; apply(); });
    var pb = document.getElementById('nkf-vpen');
    pb.onclick = function () { T.pen = !T.pen; pb.style.background = T.pen ? '#ef4444' : ''; pb.style.color = T.pen ? '#fff' : ''; pb.innerHTML = I('pen') + (T.pen ? ' Kalem açık' : ' Kalem'); };
    document.getElementById('nkf-vundo').onclick = function () { strokes.pop(); redraw(); };
    document.getElementById('nkf-vrot').onclick = function () { T.rot = (T.rot + 90) % 360; apply(); };
    document.getElementById('nkf-vx').onclick = function () { v.classList.remove('on'); v.innerHTML = ''; };
    document.getElementById('nkf-vsend').onclick = async function () {
      var t = S.view; if (!t || t.t === 'share') { toast('Önce bir sohbet aç', true); return; }
      try {
        var c = document.createElement('canvas'), W = im.naturalWidth, H = im.naturalHeight, sc = Math.min(1, 1280 / Math.max(W, H)); c.width = Math.round(W * sc); c.height = Math.round(H * sc);
        var x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); x.strokeStyle = '#ef4444'; x.lineWidth = Math.max(3, c.width / 140); x.lineCap = 'round'; x.lineJoin = 'round';
        strokes.forEach(function (st) { x.beginPath(); st.forEach(function (p, i) { var X = p[0] * c.width, Y = p[1] * c.height; if (i) x.lineTo(X, Y); else x.moveTo(X, Y); }); x.stroke(); });
        var data = c.toDataURL('image/jpeg', 0.72);
        var r = t.t === 'dm' ? await rpc('nk_dm_msg', { p_code: code(), p_fcode: t.f, p_body: '', p_img: data }) : await rpc('nk_group_msg', { p_code: code(), p_group: t.id, p_body: '', p_img: data });
        if (r.ok) { toast('Gönderildi ✓'); v.classList.remove('on'); v.innerHTML = ''; await pullInbox(); S.fresh = true; render(); } else toast(r.err || 'Olmadı', true);
      } catch (e) { toast('Gönderilemedi', true); }
    };
  }

  function viewShare(inn, foot, title) {
    var s = S.shares[S.view.id]; if (!s) { S.view = null; return render(); }
    var d = s.data || {};
    title.textContent = (s.kind === 'question' ? 'Soru' : 'Not') + ' · ' + (s.group_id ? s.peer : (s.incoming ? s.sender : s.peer));
    S.seen[s.id] = (s.msgs || []).length + (s.incoming ? 1 : 0); saveSeen(); badge();
    var newest = (s.msgs || []).length + ':' + (s.msgs && s.msgs.length ? s.msgs[s.msgs.length - 1].at : ''); if (S.sRead[s.id] !== newest) { S.sRead[s.id] = newest; rpc('nk_share_read', { p_code: code(), p_share: s.id }).catch(function () {}); }
    var h = '<div class="card"><div class="sub">' + esc(d.course) + ' › ' + esc(d.topic) + (s.incoming ? ' · ' + esc(s.sender) : '') + '</div>';
    if (s.incoming) h += '<div style="margin-top:8px">' + (s.added ? '<span class="sub" style="color:#0d9488">✓ Arşivine eklendi</span>' : '<button class="b" id="nkf-addarch">' + I('plus') + ' Arşivime ekle</button> <button class="g" id="nkf-editarch" style="margin-left:8px">' + I('pen') + ' Düzenleyip ekle</button>') + '</div>';
    if (!s.incoming) h += '<div style="margin-top:8px"><button class="g" data-delsh="' + s.id + '" style="color:#e11d48">' + I('trash') + ' Gönderiyi sil</button></div>';
    if (d.text_question) h += '<div style="margin-top:6px;font-size:14px">' + fmt(d.text_question) + '</div>';
    if (isYz(d)) h += '<div style="font-size:14px">' + window.__nkSozluk.yazimHTML(d.note, d.note_back) + '</div>';
    else if (d.note) h += '<div style="margin-top:6px;font-size:14px">' + fmt(d.note) + '</div>';
    if (d.img) h += '<img class="qi" src="' + d.img + '">';
    var DS = 'display:flex;align-items:center;gap:8px;list-style:none;cursor:pointer;font-weight:800;font-size:13px;padding:9px 12px;border-radius:12px;margin-top:10px;';
    if (s.kind === 'question' && d.answer) h += '<details class="nkdet"><summary style="' + DS + 'background:rgba(13,148,136,.16);color:#0d9488"><span>✓</span>Doğru cevabı göster</summary><div style="margin:6px 4px 0;font-size:16px;font-weight:800">' + fmt(d.answer) + '</div></details>';
    if (d.note_text || d.note_img) h += '<details class="nkdet"><summary style="' + DS + 'background:rgba(245,158,11,.18);color:#d97706"><span>' + I('note') + '</span>Çözümü göster</summary><div style="margin:6px 4px 0;font-size:14px">' + (d.note_text ? fmt(d.note_text) : '') + (d.note_img ? '<img class="qi" src="' + d.note_img + '">' : '') + '</div></details>';
    if (!isYz(d) && (d.note_back || d.note_back_img)) h += '<details class="nkdet"><summary style="' + DS + 'background:rgba(99,102,241,.16);color:#6366f1"><span>↻</span>Arka yüzü göster</summary><div style="margin:6px 4px 0;font-size:14px">' + (d.note_back ? fmt(d.note_back) : '') + (d.note_back_img ? '<img class="qi" src="' + d.note_back_img + '">' : '') + '</div></details>';
    var smsgs = visMsgs(s), lm = null; smsgs.forEach(function (m) { if (m.mine && !m.del) lm = m; });
    if (lm) { var sr = S.sreads[s.id] || {}, sn = Object.keys(sr).filter(function (n) { return new Date(sr[n]) >= new Date(lm.at); }); smsgs = smsgs.map(function (m) { if (m !== lm) return m; var c = {}; for (var k in m) c[k] = m[k]; c.seenBy = sn.join(', '); return c; }); }
    h += '</div><div>' + chatHTML(smsgs) + '</div>';
    inn.innerHTML = h;
    wireInn(inn); inn.querySelectorAll('[data-s]').forEach(function (c) { c.onclick = null; });
    var ab = document.getElementById('nkf-addarch'); if (ab) ab.onclick = function () { addToArchive(s); };
    var eb = document.getElementById('nkf-editarch'); if (eb) eb.onclick = function () { if (!window.__nkEdit) return toast('Modül yüklenmedi', true); window.__nkEdit.open({ kind: s.kind, data: d, title: 'Düzenleyip arşive ekle', saveLabel: 'Arşive ekle', onSave: function (nd) { return addToArchive(s, nd); } }); };
    footInput(foot, function (v, im, rid) { return rpc('nk_msg_send', { p_code: code(), p_share: s.id, p_body: v, p_img: im || null, p_reply: rid || null }); });
  }
  function timeline(msgs, shares) {
    var arr = msgs.map(function (m) { return { at: new Date(m.at).getTime(), m: m }; });
    shares.forEach(function (x) { arr.push({ at: new Date(x.created_at).getTime(), m: { share: x } }); });
    arr.sort(function (a, b) { return a.at - b.at; });
    return arr.map(function (x) { return x.m; });
  }
  function viewDm(inn, foot, title) {
    var f = S.friends.filter(function (x) { return x.fcode === S.view.f; })[0]; if (!f) { S.view = null; return render(); }
    title.innerHTML = '<span style="display:inline-flex;align-items:center;gap:10px">' + av(f.name, 34, null, f.fcode) + esc(f.name) + '</span>';
    var l = dmList(f.fcode); S.seen['d' + f.fcode] = l.filter(function (m) { return !m.mine; }).length; saveSeen(); badge();
    var incoming = l.filter(function (m) { return !m.mine; }).length;
    if (incoming && S.dmRead[f.fcode] !== incoming) { S.dmRead[f.fcode] = incoming; rpc('nk_dm_read', { p_code: code(), p_fcode: f.fcode }).catch(function () {}); }
    l = l.map(function (m) { var c = {}; for (var k in m) c[k] = m[k]; c.dm = true; return c; });
    var ss = Object.keys(S.shares).map(function (k) { return S.shares[k]; }).filter(function (x) { return !x.group_id && x.peer_fcode === f.fcode; });
    var tl = timeline(l, ss);
    inn.innerHTML = tl.length ? chatHTML(tl) : '<div class="sub" style="text-align:center;margin-top:30px">Henüz mesaj yok. İlk mesajı sen yaz ' + I('chat') + '</div>';
    wireInn(inn); scrollEnd();
    footInput(foot, function (v, im, rid) { return rpc('nk_dm_msg', { p_code: code(), p_fcode: f.fcode, p_body: v, p_img: im || null, p_reply: rid || null }); }, { pick: { f: f.fcode } });
  }
  function viewGroup(inn, foot, title) {
    var g = S.groups.filter(function (x) { return x.id === S.view.id; })[0]; if (!g) { S.view = null; return render(); }
    title.innerHTML = '<span style="display:inline-flex;align-items:center;gap:10px">' + av(g.name, 34, g.icon || 'i:group') + esc(g.name) + '</span>';
    var msgs = gList(g.id);
    S.seen['g' + g.id] = msgs.filter(function (m) { return !m.mine; }).length; saveSeen(); badge();
    var newest = msgs.reduce(function (a, m) { return Math.max(a, new Date(m.at).getTime()); }, 0);
    if (newest && S.gRead[g.id] !== newest) { S.gRead[g.id] = newest; rpc('nk_group_read', { p_code: code(), p_group: g.id }).catch(function () {}); }
    var lastMine = null; msgs.forEach(function (m) { if (m.mine) lastMine = m; });
    if (lastMine) { var gr = S.greads[g.id] || {}, seen = Object.keys(gr).filter(function (n) { return new Date(gr[n]) >= new Date(lastMine.at); }); msgs = msgs.map(function (m) { if (m !== lastMine) return m; var c = {}; for (var k in m) c[k] = m[k]; c.seenBy = seen.length ? seen.join(', ') : ''; return c; }); }
    var gs = shList().filter(function (s) { return s.group_id === g.id; });
    var tl = timeline(msgs, gs);
    inn.innerHTML = tl.length ? chatHTML(tl) : '<div class="sub" style="text-align:center;margin-top:20px">Henüz mesaj yok.</div>';
    wireInn(inn); scrollEnd();
    var gear = document.getElementById('nkf-gear'); gear.style.display = 'inline-flex';
    gear.onclick = function () { S.gedit = null; S.view = { t: 'gset', id: g.id }; render(); setTimeout(function () { var bd = document.getElementById('nkf-body'); if (bd) bd.scrollTop = 0; }, 30); };
    footInput(foot, function (v, im, rid) { return rpc('nk_group_msg', { p_code: code(), p_group: g.id, p_body: v, p_img: im || null, p_reply: rid || null }); }, { pick: { g: g.id } });
  }

  async function viewStats(inn, foot, title) {
    title.textContent = 'Kullanım';
    inn.innerHTML = skeleton();
    var r; try { r = await rpc('nk_admin_stats', { p_code: code() }); } catch (e) { inn.innerHTML = '<div class="card">Bağlantı kurulamadı.</div>'; return; }
    if (!S.view || S.view.t !== 'stats') return;
    if (!r || !r.ok) { inn.innerHTML = '<div class="card">Yetkin yok.</div>'; return; }
    var now = Date.now(), u = r.users || [], d = r.daily || [];
    var act = function (h) { return u.filter(function (x) { return now - new Date(x.son).getTime() < h * 3600000; }).length; };
    var mx = d.reduce(function (a, x) { return Math.max(a, x.n); }, 1);
    var h = '<div style="display:flex;gap:8px;margin-bottom:10px">' + [['Toplam', u.length], ['Bugün', act(24)], ['Son 7 gün', act(168)]].map(function (x) { return '<div class="card" style="flex:1;text-align:center;margin:0;padding:12px 6px"><div style="font-size:26px;font-weight:900;color:#0d9488">' + x[1] + '</div><div class="sub">' + x[0] + '</div></div>'; }).join('') + '</div>';
    h += '<div class="card"><div style="font-weight:800;margin-bottom:8px">Günlük aktif kişi (14 gün)</div><div style="display:flex;align-items:flex-end;gap:4px;height:90px">' + d.map(function (x) { return '<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><div style="font-size:10px;opacity:.7">' + (x.n || '') + '</div><div style="width:100%;border-radius:4px 4px 0 0;background:#0d9488;height:' + Math.max(3, Math.round(x.n / mx * 64)) + 'px;opacity:' + (x.n ? 1 : .25) + '"></div></div>'; }).join('') + '</div><div style="display:flex;justify-content:space-between;font-size:10px;opacity:.6;margin-top:4px"><span>' + String(d[0] && d[0].d || '').slice(5) + '</span><span>' + String(d.length && d[d.length - 1].d || '').slice(5) + '</span></div></div>';
    h += u.map(function (x) {
      var ago = Math.round((now - new Date(x.son).getTime()) / 3600000), at = ago < 1 ? 'az önce' : ago < 24 ? ago + ' sa önce' : Math.round(ago / 24) + ' gün önce';
      return '<div class="card"><div class="row">' + av(x.name, 40) + '<div style="flex:1;min-width:0"><div style="font-weight:800">' + esc(x.name) + '</div><div class="sub">' + x.soru + ' soru · ' + x['not'] + ' not · ' + x.mesaj + ' mesaj · ' + x.gun + ' aktif gün</div></div><div class="sub" style="text-align:right">' + at + '</div></div><div style="display:flex;gap:3px;margin-top:8px">' + (x.hafta || []).map(function (a) { return '<div style="flex:1;height:8px;border-radius:3px;background:' + (a ? '#0d9488' : 'rgba(128,128,128,.25)') + '"></div>'; }).join('') + '</div></div>';
    }).join('');
    inn.innerHTML = h;
  }
  function viewGset(inn, foot, title) {
    var g = S.groups.filter(function (x) { return x.id === S.view.id; })[0]; if (!g) { S.view = null; return render(); }
    title.textContent = 'Grup ayarları';
    var addable = S.friends.filter(function (f) { return !(g.members || []).some(function (m) { return m.fcode === f.fcode; }); });
    var cur = S.gedit && S.gedit.id === g.id ? S.gedit : (S.gedit = { id: g.id, name: g.name, icon: g.icon || 'i:group' });
    var sel = function (on) { return 'border:3px solid ' + (on ? '#0d9488' : 'transparent') + ';border-radius:50%;padding:2px;background:none;flex:none'; };
    var isImg = cur.icon.indexOf('data:') === 0;
    var h = '<div class="card"><div style="display:flex;justify-content:center">' + iconHTML(cur.icon, 84) + '</div>' +
      '<div class="sub" style="margin:14px 0 6px">Grup adı</div><input id="nkf-gedn" maxlength="30" value="' + esc(cur.name) + '">' +
      '<div class="sub" style="margin:14px 0 8px">Grup ikonu</div><div style="display:flex;gap:6px;flex-wrap:wrap">' + ICON_KEYS.map(function (k) { return '<button class="nkf-gic" data-ic="i:' + k + '" style="' + sel(cur.icon === 'i:' + k) + '">' + iconHTML('i:' + k, 48) + '</button>'; }).join('') +
      '<button class="nkf-gic" id="nkf-gup" style="' + sel(isImg) + '">' + (isImg ? iconHTML(cur.icon, 48) : '<div class="av" style="width:48px;height:48px;background:rgba(128,128,128,.2);color:inherit;font-size:22px">' + I('image') + '</div>') + '</button></div><div class="sub" style="margin-top:6px">Sondaki kutu: galeriden kendi görselini yükle</div>' +
      '<button class="b" id="nkf-gsave" style="width:100%;margin-top:16px">Kaydet</button></div>' +
      '<div class="card"><div style="font-weight:800;margin-bottom:6px">Üyeler (' + (g.members || []).length + ')</div>' + (g.members || []).map(function (m) { return '<div class="row" style="padding:6px 0">' + av(m.name, 40, null, m.fcode) + '<div style="flex:1;min-width:0;font-weight:700">' + esc(m.name) + (m.owner ? ' <span class="pill">Kurucu</span>' : '') + '</div>' + (g.owner && !m.owner ? '<button class="g nkf-rm" data-f="' + esc(m.fcode) + '" data-n="' + esc(m.name) + '" style="flex:none;color:#e11d48;padding:8px 12px">Çıkar</button>' : '') + (S.me && m.fcode !== S.me.fcode ? '<button class="g nkf-more" data-f="' + esc(m.fcode) + '" data-n="' + esc(m.name) + '" aria-label="Şikâyet et veya engelle" style="flex:none;padding:8px 12px">⋮</button>' : '') + '</div>'; }).join('') +
      (addable.length ? '<div class="sub" style="margin:14px 0 6px">Gruba ekle</div><div style="display:flex;gap:8px;flex-wrap:wrap">' + addable.map(function (f) { return '<button class="nkf-ga" data-f="' + esc(f.fcode) + '" style="padding:8px 14px 8px 8px;border-radius:26px;font-weight:700;font-size:14px;border:2px solid #0d9488;display:flex;align-items:center;gap:8px;min-height:46px">' + av(f.name, 30) + '＋ ' + esc(f.name) + '</button>'; }).join('') + '</div>' : '<div class="sub" style="margin-top:12px">Tüm arkadaşların zaten grupta.</div>') + '</div>' +
      '<button class="g" id="nkf-leave" style="color:#e11d48;width:100%">Gruptan ayrıl</button>';
    inn.innerHTML = h;
    var gn = document.getElementById('nkf-gedn'); gn.oninput = function () { cur.name = gn.value; };
    inn.querySelectorAll('.nkf-gic[data-ic]').forEach(function (b) { b.onclick = function () { cur.icon = b.dataset.ic; cur.name = gn.value; render(); }; });
    document.getElementById('nkf-gup').onclick = function () {
      cur.name = gn.value;
      if (!window.__nkEdit) return toast('Modül yüklenmedi', true);
      window.__nkEdit.photo('gallery', 160, function (url) { if (url.length > 60000) return toast('Görsel çok büyük', true); cur.icon = url; render(); });
    };
    document.getElementById('nkf-gsave').onclick = async function () {
      var n = gn.value.trim(); if (!n) return toast('Grup adı boş olamaz', true);
      try { var r = await rpc('nk_group_update', { p_code: code(), p_group: g.id, p_name: n, p_icon: cur.icon }); if (!r.ok) return toast('Kaydedilemedi', true); S.gedit = null; await refreshLists(); toast('Grup güncellendi ✓'); render(); } catch (e) { toast('Kaydedilemedi', true); }
    };
    inn.querySelectorAll('.nkf-more').forEach(function (b) { b.onclick = function () { personSheet(b.dataset.f, b.dataset.n); }; });
    inn.querySelectorAll('.nkf-ga').forEach(function (b) { b.onclick = async function () { try { await rpc('nk_group_add', { p_code: code(), p_group: g.id, p_fcodes: [b.dataset.f] }); await refreshLists(); toast('Üye eklendi ✓'); render(); } catch (e) { toast('Olmadı', true); } }; });
    inn.querySelectorAll('.nkf-rm').forEach(function (b) {
      var armed = false;
      b.onclick = async function () {
        if (!armed) { armed = true; b.textContent = 'Emin misin?'; toast(b.dataset.n + ' çıkarılacak, bir kez daha bas'); setTimeout(function () { armed = false; if (b) b.textContent = 'Çıkar'; }, 4000); return; }
        try { var r = await rpc('nk_group_remove', { p_code: code(), p_group: g.id, p_fcode: b.dataset.f }); if (!r.ok) return toast(r.err || 'Olmadı', true); await refreshLists(); toast(b.dataset.n + ' gruptan çıkarıldı'); render(); } catch (e) { toast('Olmadı', true); }
      };
    });
    var lv = document.getElementById('nkf-leave'), armed = false;
    lv.onclick = async function () {
      if (!armed) { armed = true; lv.textContent = 'Emin misin? Tekrar bas'; toast('Ayrılmak için bir kez daha bas'); setTimeout(function () { armed = false; if (lv) lv.textContent = 'Gruptan ayrıl'; }, 4000); return; }
      try { await rpc('nk_group_leave', { p_code: code(), p_group: g.id }); await refreshLists(); S.view = null; S.gedit = null; toast('Gruptan ayrıldın'); render(); } catch (e) { toast('Ayrılamadın, tekrar dene', true); }
    };
  }

  /* ---------- Arşive ekle ---------- */
  async function addToArchive(s, override) {
    var d = override || s.data || {}, now = getNowTR(), id = Date.now();
    function bl(u) { return u ? dataURLToBlob(u) : null; }
    try {
      if (s.kind === 'question') {
        var days = appState.intervals[0] || 1, nd = getNowTR(); nd.setDate(nd.getDate() + days);
        var q = { id: id, course: d.course || 'GENEL', topic: d.topic || 'GENEL', img: bl(d.img), text_question: d.text_question || '', note_text: d.note_text || '', note_img: bl(d.note_img), type: d.type || 'text', answer: d.answer || '', level: 0, nextReview: formatDate(nd), lastReviewedDate: '', is_mastered: false, createdDate: formatDate(now), sortOrder: id };
        appState.questions.push(q); await saveQuestion(q);
      } else {
        var dn = appState.noteIntervals[0] || 1, nn = getNowTR(); nn.setDate(nn.getDate() + dn);
        var n = { id: id, course: d.course || 'GENEL', topic: d.topic || 'GENEL', img: bl(d.img), note: d.note || '', note_back: d.note_back || null, note_back_img: bl(d.note_back_img), stage: 0, nextReview: formatDate(nn), lastReviewedDate: '', createdDate: formatDate(now), sortOrder: id }; if (d.wt === 'yazim' || d.wt === 'anlam') n.wt = d.wt;
        appState.notes.push(n); await saveNote(n);
      }
      try { recordActivityToday(); } catch (e) {}
      await rpc('nk_share_added', { p_code: code(), p_share: s.id });
      s.added = true; toast('Arşivine eklendi'); render();
      try { if (typeof renderLibrary === 'function') renderLibrary(); if (typeof updateDashboard === 'function') updateDashboard(); } catch (e) {}
    } catch (e) { toast('Eklenemedi', true); }
  }

  /* ---------- Gönderme ---------- */
  async function payloadOf(type, id) {
    var list = type === 'question' ? appState.questions : appState.notes;
    var it = list.filter(function (x) { return x.id === id; })[0]; if (!it) return null;
    var p = { course: it.course, topic: it.topic }; if (it.wt) p.wt = it.wt;
    async function du(b) { return b && b.size ? await blobToDataURL(b) : null; }
    if (type === 'question') { p.text_question = it.text_question || ''; p.note_text = it.note_text || ''; p.type = it.type; p.answer = it.answer || ''; p.img = await du(it.img); p.note_img = await du(it.note_img); }
    else { p.note = it.note || ''; p.note_back = it.note_back || ''; p.img = await du(it.img); p.note_back_img = await du(it.note_back_img); }
    return p;
  }
  /* Hangi kayıt daha önce gönderildi (yalnızca bu telefonda tutulur) */
  function sentMap() { try { return JSON.parse(localStorage.getItem('nk_sent') || '{}') || {}; } catch (e) { return {}; } }
  function markSent(type, id) { try { var m = sentMap(); m[type + ':' + id] = 1; localStorage.setItem('nk_sent', JSON.stringify(m)); } catch (e) {} }
  async function doSend(type, id, t, custom) {
    toast('Gönderiliyor...');
    try {
      var pl = custom || await payloadOf(type, id); if (!pl) return toast('Bulunamadı', true);
      var r = t.g ? await rpc('nk_share_send_group', { p_code: code(), p_group: t.g, p_kind: type, p_data: pl }) : await rpc('nk_share_send', { p_code: code(), p_fcode: t.f, p_kind: type, p_data: pl });
      if (r.ok) { if (!custom) markSent(type, id); toast('Gönderildi ✓'); try { await pullInbox(); S.fresh = true; var d = document.getElementById('nkf'); if (d && d.classList.contains('on')) render(); } catch (e) {} } else toast(r.err || 'Olmadı', true);
    } catch (e) { toast('Gönderilemedi', true); }
  }
  async function sendItem(type, id, custom) {
    build();
    try { await ensureMe(); await refreshLists(); } catch (e) { return toast('İnternet gerekli', true); }
    var p = document.getElementById('nkf-pick');
    if (!S.friends.length && !S.groups.length) { p.innerHTML = '<div><b>Önce arkadaş ekle</b><p class="sub" style="margin:8px 0">Arkadaşlar ekranından arkadaş kodunla birini ekle.</p><button class="b" id="nkf-go">Arkadaşlar\'ı aç</button></div>'; p.classList.add('on'); document.getElementById('nkf-go').onclick = function () { p.classList.remove('on'); switchTab('arkadas'); }; return; }
    p.innerHTML = '<div><b style="font-size:15px">Kime gönderelim?</b>' + S.groups.map(function (g) { return '<button class="card nkf-t" data-g="' + g.id + '" style="width:100%;text-align:left;margin-top:8px;font-weight:700">' + I('users') + ' ' + esc(g.name) + '</button>'; }).join('') + S.friends.map(function (f) { return '<button class="card nkf-t" data-f="' + esc(f.fcode) + '" style="width:100%;text-align:left;margin-top:8px;font-weight:700">' + I('user') + ' ' + esc(f.name) + '</button>'; }).join('') + '</div>';
    p.classList.add('on');
    p.querySelectorAll('.nkf-t').forEach(function (b) { b.onclick = function () { p.classList.remove('on'); doSend(type, id, b.dataset.g ? { g: b.dataset.g } : { f: b.dataset.f }, custom); }; });
  }
  function pickItem(target) {
    var p = document.getElementById('nkf-pick'), rows = [];
    (appState.questions || []).forEach(function (q) { rows.push({ t: 'question', id: q.id, c: q.course, tp: q.topic, tx: q.text_question || '', img: q.img || q.note_img, o: q.sortOrder || q.id }); });
    (appState.notes || []).forEach(function (n) { rows.push({ t: 'note', id: n.id, c: n.course, tp: n.topic, tx: n.note || '', img: n.img || n.note_back_img, o: n.sortOrder || n.id }); });
    rows.sort(function (a, b) { return b.o - a.o; }); rows = rows.slice(0, 40);
    if (!rows.length) { toast('Arşivinde gönderilecek soru yok', true); return; }
    var urls = [], sent = sentMap();
    function pic(v) {
      if (!v) return '';
      if (typeof v === 'string') return /^(data:image\/|blob:|https:\/\/)/.test(v) ? v : '';
      try { var u = URL.createObjectURL(v); urls.push(u); return u; } catch (e) { return ''; }
    }
    function day(id) { var d = new Date(+id); return +id > 1500000000000 && !isNaN(d) ? d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) : ''; }
    function done() { urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; }
    p.innerHTML = '<div><b style="font-size:15px">Hangisini gönderelim?</b>' + rows.map(function (r, i) {
      var src = pic(r.img), when = day(r.id);
      return '<button class="card nkf-r" data-i="' + i + '" style="width:100%;text-align:left;margin-top:8px"><div class="sub">' + I(r.t === 'question' ? 'question' : 'note') + ' ' + esc(r.c) + ' › ' + esc(r.tp) + '</div>' +
        (src ? '<img src="' + esc(src) + '" alt="" loading="lazy" style="display:block;width:100%;height:120px;object-fit:cover;object-position:top;border-radius:10px;background:#fff;margin-top:8px">' : '') +
        (r.tx ? '<div style="font-size:13px;font-weight:600;margin-top:6px">' + fmt(String(r.tx).slice(0, 70)) + '</div>' : '') +
        '<div style="font-size:11px;opacity:.65;margin-top:6px">' + (when ? when + ' eklendi' : '') + (sent[r.t + ':' + r.id] ? ' <b style="color:#0d9488;opacity:1">· ✓ Daha önce gönderdin</b>' : '') + '</div></button>';
    }).join('') + '</div>';
    p.classList.add('on');
    p.firstChild.scrollTop = 0;
    p.querySelectorAll('.nkf-r').forEach(function (b) { b.onclick = function () { p.classList.remove('on'); var r = rows[+b.dataset.i]; done(); doSend(r.t, r.id, target); }; });
  }

  /* ---------- Arşiv kartlarına gönder butonu ---------- */
  var SEND_SVG = '<svg class="w-4 h-4 fill-current" viewBox="0 0 24 24" style="width:16px;height:16px"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/></svg>';
  function decorate() {
    var box = document.getElementById('library-list'); if (!box) return;
    box.querySelectorAll('button[onclick*="deleteItem("]').forEach(function (del) {
      if (del.parentNode.querySelector('.nkf-send')) return;
      var m = /deleteItem\('(\w+)',\s*(\d+)\)/.exec(del.getAttribute('onclick') || ''); if (!m) return;
      var b = document.createElement('button'); b.className = 'nkf-send p-1 shrink-0'; b.title = 'Arkadaşa gönder'; b.style.color = '#0d9488'; b.innerHTML = SEND_SVG;
      b.onclick = function (e) { e.stopPropagation(); sendItem(m[1], parseInt(m[2], 10)); };
      del.parentNode.insertBefore(b, del);
    });
  }
  function init() {
    // yedek.js anahtarı dışarı vermediği için aynı anahtarı sayfadan al
    var lib = document.getElementById('library-list');
    if (lib) new MutationObserver(function () { clearTimeout(init._t); init._t = setTimeout(decorate, 60); }).observe(lib, { childList: true });
    addHeaderBtn();
    document.addEventListener('click', function (e) { var h = e.target && e.target.closest && e.target.closest('#home h2'); if (h && S.admin && /^\s*Günlük Tekrar\s*$/.test(h.textContent)) { build(); S.view = { t: 'stats' }; render(); } });
    setTimeout(addHeaderBtn, 1500);
    try { if (/[?&]nkf=1/.test(location.search)) setTimeout(function () { switchTab('arkadas'); }, 2500); if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.type === 'nk-open') switchTab('arkadas'); }); } catch (e) {}
    snapLoad();
    (function loop() { setTimeout(async function () { try { await tick(); } catch (e) {} loop(); }, (S.view && isActive()) ? 2500 : 5000); })();
    setInterval(async function () { if (document.hidden || !code() || !appState || !appState.field) return; try { await ensureMe(); await pullInbox(); } catch (e) {} }, 45000);
    setTimeout(async function () { try { if (appState && appState.field && code()) { await ensureMe(); await pullInbox(); } } catch (e) {} }, 4000);
    var chkAdmin = function () { if (S.admin != null || !code()) return; rpc('nk_admin_stats', { p_code: code() }).then(function (ar) { S.admin = ar && ar.ok ? ar : false; }).catch(function () {}); };
    setTimeout(chkAdmin, 5000); setTimeout(chkAdmin, 25000);
  }
  window.__nkFr = { open: function () { switchTab('arkadas'); }, onTab: onTab, sendItem: sendItem, sendFormula: function (pl) { return sendItem('note', 0, pl); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
