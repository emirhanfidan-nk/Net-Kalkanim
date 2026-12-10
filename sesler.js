/* Net Kalkanım - Ses efektleri: dosya yok, telefonda üretilir. Doğru/yanlış cevap, zorluk seçimi, günün kartları bitince.
   Ayarlar > "Ses efektleri" ile kapatılır (bu cihazda saklanır). */
(function () {
  'use strict';
  var ctx = null;
  function on() { try { return localStorage.getItem('nk_sound2') === '1'; } catch (e) { return false; } }
  function ac() {
    try {
      if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }
  function note(f, t0, dur, vol, type) {
    var c = ac(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.min(vol * 2.6, .5), t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function whoosh() {
    var c = ac(); if (!c) return;
    var len = Math.floor(c.sampleRate * .32), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);
    var src = c.createBufferSource(); src.buffer = buf;
    var f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
    var t = c.currentTime; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(3200, t + .28);
    var g = c.createGain(); g.gain.setValueAtTime(.7, t); g.gain.exponentialRampToValueAtTime(.001, t + .32);
    src.connect(f); f.connect(g); g.connect(c.destination); src.start(t);
  }
  function play(name, arg) {
    if (!on()) return;
    try {
      if (name === 'whoosh') whoosh();
      else if (name === 'ok') { note(659, 0, .14, .16, 'triangle'); note(880, .09, .22, .16, 'triangle'); }
      else if (name === 'bad') { note(247, 0, .2, .14, 'sine'); note(196, .12, .28, .12, 'sine'); }
      else if (name === 'msg') { note(784, 0, .12, .1, 'sine'); note(1047, .08, .2, .1, 'sine'); }
      else if (name === 'tap') { note(arg || 660, 0, .14, .14, 'triangle'); note((arg || 660) * 1.5, .05, .12, .08, 'sine'); }
      else if (name === 'done') { [523, 659, 784, 1047].forEach(function (f, i) { note(f, i * .1, .3, .15, 'triangle'); }); }
    } catch (e) {}
  }
  var oF = window.flashAnswerFeedback;
  if (typeof oF === 'function') window.flashAnswerFeedback = function (ok) { play(ok ? 'ok' : 'bad'); return oF.apply(this, arguments); };
  var oT = window.toggleReviewNote;
  if (typeof oT === 'function') window.toggleReviewNote = function () { play('whoosh'); return oT.apply(this, arguments); };
  var PITCH = { forgot: 392, partial: 494, remembered: 587, veryeasy: 784 };
  var oS = window.submitRecallStatus;
  if (typeof oS === 'function') {
    window.submitRecallStatus = async function (st) {
      var r = await oS.apply(this, arguments);
      try {
        var q = currentReviewQueue || [], left = q.filter(function (x) { return !x.userRecallStatus; }).length;
        if (left === 0 && q.length > 0 && !isCampMode) play('done');
      } catch (e) {}
      return r;
    };
  }
  var BT = { forgot: 392, partial: 494, remembered: 587, veryeasy: 784 };
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('[id^="recall-btn-"]'); if (!b) return;
    var k = b.id.replace('recall-btn-', ''); play('tap', BT[k] || PITCH[k] || 600);
  }, true);
  window.__nkSound = {
    play: play, on: on,
    set: function (v) { try { localStorage.setItem('nk_sound2', v ? '1' : '0'); } catch (e) {} paint(); if (v) play('ok'); },
    toggle: function () { window.__nkSound.set(!on()); }
  };
  function paint() {
    var t = document.getElementById('sound-toggle'), k = document.getElementById('sound-toggle-knob'); if (!t || !k) return;
    var v = on(); t.classList.toggle('bg-teal-600', v); t.classList.toggle('bg-slate-300', !v); k.style.transform = v ? 'translateX(20px)' : 'translateX(0px)';
  }
  setInterval(paint, 1500); setTimeout(paint, 800);
})();
