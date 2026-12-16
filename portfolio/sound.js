/* Son du portfolio : la musique (fichier indiqué dans data.js) et des bruitages synthétisés
   en direct (ville, portes, métro, volets du tableau des départs, carillon). Démarre au clic sur « Embarquer »
   ou sur le bouton son.
   Sans fichier de musique, une nappe synthétisée la remplace. */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext;
  var K = { on: false, ok: !!AC, music: false };
  var MUS = (window.SITE && SITE.music) || {}, mEl = null, mG = null, mOk = false, mVol = MUS.vol || .6;
  var ac = null, liftG = null, liftF = null, master, comp, verb, verbIn, amb, ambF, ambG, roomG, pad = null, padF, padG, last = 0, nextHorn = 0, scene = { T: 0, inside: 0 };

  function noiseBuf(sec, brown) {
    var n = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), l = 0;
    for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1; if (brown) { l = (l + .02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w; }
    return b;
  }
  function impulse(sec) {
    var n = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(2, n, ac.sampleRate);
    for (var c = 0; c < 2; c++) { var d = b.getChannelData(c); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
    return b;
  }
  function build() {
    ac = new AC();
    comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    master = ac.createGain(); master.gain.value = 0;
    master.connect(comp); comp.connect(ac.destination);
    verb = ac.createConvolver(); verb.buffer = impulse(3.2);
    verbIn = ac.createGain(); verbIn.gain.value = .35; verbIn.connect(verb); verb.connect(master);
    // rumeur de la ville
    var src = ac.createBufferSource(); src.buffer = noiseBuf(6, true); src.loop = true;
    ambF = ac.createBiquadFilter(); ambF.type = 'lowpass'; ambF.frequency.value = 700;
    ambG = ac.createGain(); ambG.gain.value = .32;
    src.connect(ambF); ambF.connect(ambG); ambG.connect(master); src.start();
    // tonalité feutrée du hall
    var room = ac.createOscillator(); room.type = 'sine'; room.frequency.value = 55;
    roomG = ac.createGain(); roomG.gain.value = 0; room.connect(roomG); roomG.connect(master); room.start();
    // nappe musicale qui monte avec l'ascension
    padF = ac.createBiquadFilter(); padF.type = 'lowpass'; padF.frequency.value = 500; padF.Q.value = .6;
    padG = ac.createGain(); padG.gain.value = .0;
    padF.connect(padG); padG.connect(master); padG.connect(verbIn);
    // grondement de la rame de métro (moteur et air dans le tunnel)
    var lo = ac.createOscillator(); lo.type = 'sawtooth'; lo.frequency.value = 62;
    var ln = ac.createBufferSource(); ln.buffer = noiseBuf(4, true); ln.loop = true;
    liftF = ac.createBiquadFilter(); liftF.type = 'lowpass'; liftF.frequency.value = 240;
    liftG = ac.createGain(); liftG.gain.value = 0;
    var loG = ac.createGain(); loG.gain.value = .25; lo.connect(loG); loG.connect(liftF); ln.connect(liftF); liftF.connect(liftG); liftG.connect(master);
    lo.start(); ln.start();
    // la musique : un élément audio branché dans le même mixage (même bouton, mêmes fondus)
    if (MUS.src) {
      mEl = new Audio(); mEl.loop = true; mEl.preload = 'auto'; mEl.src = MUS.src;
      mG = ac.createGain(); mG.gain.value = 0;
      try { ac.createMediaElementSource(mEl).connect(mG); mG.connect(master); mOk = true; } catch (e) { mOk = false; }
      mEl.addEventListener('error', function () { mOk = false; K.music = false; });
      mEl.addEventListener('playing', function () { if (mOk) K.music = true; });
    }
    pad = [];
    [146.83, 220, 261.63, 329.63, 392].forEach(function (f, i) {
      [-6, 6].forEach(function (det) {
        var o = ac.createOscillator(); o.type = i ? 'sawtooth' : 'triangle'; o.frequency.value = f; o.detune.value = det;
        var g = ac.createGain(); g.gain.value = i ? .035 : .09; o.connect(g); g.connect(padF); o.start(); pad.push(o);
      });
    });
  }
  // accords : ré mineur 9 → si bémol majeur 7 → sol mineur 9 → la sus
  var CH = [[146.83, 220, 261.63, 329.63, 392], [116.54, 233.08, 293.66, 349.23, 440], [98, 233.08, 293.66, 349.23, 440], [110, 220, 293.66, 329.63, 392]];
  function chord(i) {
    if (!pad) return;
    var c = CH[i % CH.length], t = ac.currentTime;
    pad.forEach(function (o, k) { o.frequency.setTargetAtTime(c[Math.floor(k / 2)], t, .9); });
  }
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }

  K.bell = function () {
    if (!K.on) return;
    var t = ac.currentTime + .02;
    [[1, .5], [2.76, .25], [5.4, .14], [8.93, .08], [13.34, .05]].forEach(function (p) {
      var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = 523.25 * p[0];
      env(g, t, .004, p[1] * .5, 3.2 / Math.sqrt(p[0])); o.connect(g); g.connect(master); g.connect(verbIn); o.start(t); o.stop(t + 4);
    });
  };
  K.whoosh = function (dur, up) {
    if (!K.on) return;
    var t = ac.currentTime + .01, d = dur || 1.4;
    var s = ac.createBufferSource(); s.buffer = noiseBuf(d + .2, false);
    var f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
    f.frequency.setValueAtTime(up ? 300 : 2400, t); f.frequency.exponentialRampToValueAtTime(up ? 2600 : 260, t + d);
    var g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.32, t + d * .55); g.gain.linearRampToValueAtTime(0, t + d);
    s.connect(f); f.connect(g); g.connect(master); g.connect(verbIn); s.start(t); s.stop(t + d + .2);
  };
  K.door = function () {
    if (!K.on) return;
    var t = ac.currentTime + .01;
    var s = ac.createBufferSource(); s.buffer = noiseBuf(1.2, false);
    var f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2200;
    var g = ac.createGain(); env(g, t, .08, .12, .9);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 1.2);
    [1318.5, 1760].forEach(function (fr, i) {
      var o = ac.createOscillator(), og = ac.createGain(); o.type = 'sine'; o.frequency.value = fr;
      env(og, t + .25 + i * .18, .005, .08, 1.2); o.connect(og); og.connect(master); og.connect(verbIn); o.start(t); o.stop(t + 2);
    });
  };
  // cliquetis du tableau des départs : une rafale de petits volets qui retombent
  K.flap = function (dur) {
    if (!K.on) return;
    var t0 = ac.currentTime + .02, d = dur || 1, n = Math.round(d * 34), buf = noiseBuf(.03, false);
    for (var i = 0; i < n; i++) {
      var t = t0 + d * Math.pow(i / n, 1.15) + Math.random() * .02;
      var s = ac.createBufferSource(); s.buffer = buf;
      var f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 2600; f.Q.value = 2.2;
      var g = ac.createGain(); env(g, t, .001, .05 + Math.random() * .05, .025);
      s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + .05);
    }
  };
  K.lift = function (moving, spd) {
    if (!K.on || !liftG) return;
    var t = ac.currentTime, v = spd == null ? (moving ? 1 : 0) : Math.min(1, spd);
    // le souffle de la gaine monte avec la vitesse
    liftG.gain.setTargetAtTime(moving ? .1 + v * .22 : 0, t, moving ? .12 : .35);
    liftF.frequency.setTargetAtTime(moving ? 260 + v * 900 : 200, t, .2);
  };
  K.ding = function () {
    if (!K.on) return;
    var t = ac.currentTime + .02;
    [[1046.5, 0], [783.99, .22]].forEach(function (n) {
      [1, 2.01, 3.9].forEach(function (h, i) {
        var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = n[0] * h;
        env(g, t + n[1], .004, [.09, .03, .012][i], 1.6 / h); o.connect(g); g.connect(master); g.connect(verbIn); o.start(t + n[1]); o.stop(t + n[1] + 2);
      });
    });
  };
  function horn() {
    var t = ac.currentTime + .01, d = .18 + Math.random() * .35, f0 = 330 + Math.random() * 90;
    var g = ac.createGain(); env(g, t, .02, .025, d);
    var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
    [f0, f0 * 1.26].forEach(function (f) { var o = ac.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(lp); o.start(t); o.stop(t + d + .1); });
    lp.connect(g); g.connect(master); g.connect(verbIn);
  }

  // appelé à chaque image : ambiance selon le lieu
  K.scene = function (T, inside, now) {
    scene.T = T; scene.inside = inside;
    if (!K.on || !ac) return;
    var t = ac.currentTime;
    var high = Math.max(0, Math.min(1, (T - 10) / 5.4));
    // point culminant sur le toit, puis la musique ralentit et s'apaise
    var peak = Math.max(0, Math.min(1, (T - 15.1) / .35)) * (1 - Math.max(0, Math.min(1, (T - 15.75) / .25)) * .6);
    ambF.frequency.setTargetAtTime(inside ? 260 : 700 - high * 420, t, .4);
    ambG.gain.setTargetAtTime((inside ? .12 : .32 * (1 - high * .7)) * (K.music ? .45 : 1), t, .5);
    roomG.gain.setTargetAtTime(inside ? .025 : 0, t, .6);
    // avec la vraie musique : la nappe se tait, la musique monte un peu au sommet puis s'apaise
    var mus = K.music ? 1 : 0;
    if (mG) mG.gain.setTargetAtTime(mus * mVol * (.85 + high * .1 + peak * .2 - (T > 15.8 ? .25 : 0)), t, T > 15.7 ? 2 : .8);
    padG.gain.setTargetAtTime((1 - mus) * (.16 + high * .2 + peak * .14 + (inside ? .06 : 0)), t, T > 15.7 ? 2.6 : 1.2);
    padF.frequency.setTargetAtTime(420 + high * 2000 + peak * 1200 + (inside ? 300 : 0) - (T > 15.8 ? 1400 : 0), t, T > 15.7 ? 2.6 : 1.2);
    var ci = T < 3 ? 0 : T < 5.8 ? 1 : T < 7.8 ? 2 : T < 10 ? 0 : T < 12.9 ? 3 : T < 13.86 ? 2 : T < 15.4 ? 1 : 0;
    if (ci !== last) { chord(ci); last = ci; }
    if (!inside && (T < 5.8 || (T > 8.3 && T < 10)) && now > nextHorn) { horn(); nextHorn = now + 5000 + Math.random() * 9000; }
  };
  K.set = function (on) {
    if (!K.ok) return false;
    if (on && !ac) build();
    K.on = on;
    if (ac) {
      if (on && ac.state === 'suspended') ac.resume();
      master.gain.setTargetAtTime(on ? .9 : 0, ac.currentTime, .25);
      if (on && mEl && mOk) { var pr = mEl.play(); if (pr && pr.catch) pr.catch(function () { K.music = false; }); }
      if (on) { last = -1; K.scene(scene.T, scene.inside, 0); if (!K.quietBell) setTimeout(K.bell, 120); }
      else setTimeout(function () { if (!K.on) { if (mEl) mEl.pause(); if (ac.state === 'running') ac.suspend(); } }, 600);
    }
    return on;
  };
  window.KBSound = K;
})();
