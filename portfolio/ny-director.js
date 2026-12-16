/* Mise en scène : trajet de caméra piloté par le défilement (rue → entrée → hall → ascension),
   ouverture cinéma, exposition, tombée de la nuit, portes automatiques. */
(function () {
  'use strict';
  var NY = window.NY = window.NY || {};

  // indicateurs réels affichés dans le hall
  NY.KPI = [
    { tag: 'KB Compagny', n: 30000, pre: '', suf: ' €', label: 'de chiffre d’affaires cumulé' },
    { tag: 'KB Compagny', n: 500, pre: '', suf: '+', label: 'ventes réalisées' },
    { tag: 'KB Compagny', n: 6000, pre: '', suf: ' €', label: 'sur mon meilleur mois' },
    { tag: 'Étoile de Charleville 3×3', n: 20, pre: '', suf: '', label: 'entreprises prospectées' },
    { tag: 'Étoile de Charleville 3×3', n: 5, pre: '', suf: '', label: 'partenariats obtenus' }
  ];

  // clés de caméra : [T, position, cible, champ]
  var EX = 55, GY = (NY.GAL ? NY.GAL.y : -900);
  NY.KEYS = {
    street: [
      [0.0, [1.5, 3.4, -330], [0, 22, -484], 50],
      [1.0, [-2.5, 4.2, -385], [0, 20, -484], 50],
      [2.0, [5.5, 4.2, -420], [22, 13, -484], 50],
      [2.5, [17, 3.2, -472], [48, 4, -484], 54],
      [2.85, [38, 2.4, -479.6], [EX, 2.8, -490], 54],
      [3.15, [EX, 1.85, -477.5], [EX, 2.5, -520], 54],
      [3.55, [EX, 1.8, -491], [EX, 5.6, -536], 58],
      [4.15, [41, 1.8, -500], [26, 4.0, -509], 58],
      [4.75, [69, 1.8, -505], [84, 4.0, -508], 58],
      [5.3, [EX + 2, 1.9, -508], [EX - 7, 6.6, -536], 50],
      [5.6, [EX + 1, 2.4, -512], [EX - 4, 7.8, -536], 46]
    ],
    // galerie « Mon ADN » sous la tour (y = −900) : le roi, le diamant, l'escalier
    gallery: [
      [6.0, [0, GY + 5.5, 21], [0, GY + 5, -6], 52],
      [6.15, [6, GY + 4.8, 18], [-2, GY + 5, -4], 50],
      [6.55, [-15, GY + 4.2, 9.5], [-21, GY + 5.4, -2], 46],
      [7.0, [7, GY + 3.6, 8.5], [1.5, GY + 3.4, -2], 44],
      [7.45, [37, GY + 4.2, 15], [23.5, GY + 7.2, -2], 50],
      [7.6, [34, GY + 5.4, 11], [24, GY + 12, -2], 50]
    ],
    // Times Square : on plonge sur le carrefour, puis on longe les quatre écrans
    times: [
      [8.0, [0, 125, -870], [0, 26, -1191], 50],
      [8.15, [0, 52, -1030], [0, 34, -1191], 50],
      [8.5, [-8, 8, -1080], [12, 38, -1150], 52],
      [8.85, [8, 8, -1110], [-12, 38, -1150], 52],
      [9.2, [-8, 8, -1165], [12, 38, -1232], 52],
      [9.55, [8, 8, -1195], [-12, 38, -1232], 52],
      [9.8, [0, 40, -1240], [0, 90, -1400], 52]
    ],
    sky: [
      [10.2, [110, 60, -380], [0, 110, -514], 50],
      [11.2, [170, 130, -470], [0, 180, -514], 48],
      [12.2, [140, 210, -660], [0, 260, -514], 48],
      [13.2, [-60, 290, -700], [0, 320, -514], 48],
      [14.2, [-170, 370, -560], [0, 400, -514], 46],
      [15.2, [-40, 480, -380], [60, 380, -1900], 52]
    ]
  };
  // fondus entre les décors : hall → galerie → Times Square → vue aérienne
  var CUTS = [5.8, 7.8, 10.0], CUT = CUTS[0];
  NY.CUTS = CUTS;
  function seg(T) { return T < CUTS[0] ? 0 : T < CUTS[1] ? 1 : T < CUTS[2] ? 2 : 3; }
  NY.seg = seg;

  function cr(a, b, c, d, t) {
    var t2 = t * t, t3 = t2 * t;
    return .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  }
  function sample(keys, T, out) {
    var n = keys.length;
    if (T <= keys[0][0]) T = keys[0][0];
    if (T >= keys[n - 1][0]) T = keys[n - 1][0];
    var i = 0; while (i < n - 2 && T > keys[i + 1][0]) i++;
    var k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(n - 1, i + 2)];
    var u = (T - k1[0]) / (k2[0] - k1[0]);
    u = u * u * (3 - 2 * u) * .35 + u * .65;     // léger lissage aux clés
    for (var j = 0; j < 3; j++) {
      out.p[j] = cr(k0[1][j], k1[1][j], k2[1][j], k3[1][j], u);
      out.l[j] = cr(k0[2][j], k1[2][j], k2[2][j], k3[2][j], u);
    }
    out.f = cr(k0[3], k1[3], k2[3], k3[3], u);
    return out;
  }
  NY.pose = function (T, out) {
    out = out || { p: [0, 0, 0], l: [0, 0, 0], f: 50 };
    var k = seg(T);
    return sample(k === 0 ? NY.KEYS.street : k === 1 ? NY.KEYS.gallery : k === 2 ? NY.KEYS.times : NY.KEYS.sky, T, out);
  };
  NY.pathSamples = function () {
    var s = [], o = { p: [0, 0, 0], l: [0, 0, 0], f: 50 };
    for (var T = 8; T <= 15.2; T += .02) { if (T >= 9.8 && T < 10.2) continue; NY.pose(T, o); s.push(o.p.slice()); }
    return s;
  };

  NY.start = function (canvas, opt) {
    opt = opt || {};
    var ctx = NY.core(canvas, opt);
    if (!ctx) return null;
    var THREE = ctx.THREE, cam = ctx.cam, U = ctx.U;
    var city = NY.city(ctx);
    var tower = NY.tower(ctx, city);
    var gal = NY.gallery ? NY.gallery(ctx) : null;
    var times = NY.times ? NY.times(ctx) : null;
    if (times) times.setVisible(true);
    // la galerie vit sur son propre calque : la caméra ne voit qu'elle quand on y est
    if (gal) { gal.setVisible(true); [gal.group, gal.mirror].forEach(function (g) { g.traverse(function (o) { o.layers.set(1); }); }); }
    var updates = city.update.concat(tower.update);
    var S = tower.S;
    ctx.onTier(function (t) { city.setDetail(t); });
    city.setDetail(ctx.tier);
    // reflets au sol : masqués à l'intérieur du hall
    var streaks = ctx.scene.children.filter(function (o) { return o.renderOrder === 4; });

    var o = { p: [0, 0, 0], l: [0, 0, 0], f: 52 }, tmp = { p: [0, 0, 0], l: [0, 0, 0], f: 52 };
    var Tc = null, last = 0, t0 = performance.now(), adapt = 1, insideK = 0;
    var intro = null, introDur = 5.8, sweepLobby = false, kpiOn = false;
    var lp = new THREE.Vector3(), lt = new THREE.Vector3();
    var G = {
      ctx: ctx, city: city, tower: tower,
      get tier() { return ctx.tier; },
      get introT() { return intro == null ? null : intro; },
      T: 0
    };
    G.intro = function (on) {
      if (on && !opt.rm) { intro = 0; S.name.value = 0; }
      else { if (intro != null) { intro = null; S.name.value = 1; tower.playSweep((performance.now() - t0) / 1000); } }
    };
    S.name.value = 1;
    G.resize = function (w, h) { ctx.resize(w, h); };
    G.snap = function () { Tc = null; };

    function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    G.frame = function (now, T, mx, my) {
      var dt = Math.min(.1, Math.max(0, (now - (last || now)) / 1000)); last = now;
      var t = (now - t0) / 1000;
      U.uTime.value = t;
      ctx.monitor(now, dt * 1000);
      if (Tc == null || opt.rm) Tc = T;
      else Tc += (T - Tc) * (1 - Math.exp(-dt * 5.5));
      // fondu au changement de décor
      var fade = 1, bars = 0;
      for (var ci = 0; ci < CUTS.length; ci++) {
        var d = Math.abs(Tc - CUTS[ci]);
        if (d < .3) fade = Math.min(fade, Math.pow(NY.smooth(0, .3, d), .8));
      }
      var sg = seg(Tc);
      NY.pose(Tc, o);

      if (intro != null) {
        intro += dt;
        var k = intro;
        // ouverture : la caméra fonce dans l'avenue jusqu'au socle
        var e = ease(NY.clamp((k - 2.3) / 3.0, 0, 1));
        var start = { p: [1.5, 16, 70], l: [0, 12, -484], f: 68 };
        for (var j = 0; j < 3; j++) { o.p[j] = NY.lerp(start.p[j], o.p[j], e); o.l[j] = NY.lerp(start.l[j], o.l[j], e); }
        o.p[1] += Math.sin(e * Math.PI) * 2.5;
        o.f = NY.lerp(start.f, o.f, e);
        fade = NY.smooth(2.2, 3.1, k);
        bars = 1 - NY.smooth(4.4, 5.6, k);
        S.name.value = NY.smooth(4.0, 5.4, k);
        if (k > 5.2 && k - dt <= 5.2) tower.playSweep(t);
        if (k >= introDur) { intro = null; S.name.value = 1; }
      }

      // regard qui suit légèrement la souris
      var px = (mx || 0), py = (my || 0);
      lp.set(o.p[0], o.p[1], o.p[2]);
      // écran portrait : le nom monumental remonte au-dessus du texte d'accueil
      var heroK = 1 - NY.smooth(1.2, 2.3, Tc == null ? 0 : Tc);
      var port = NY.clamp((1 - cam.aspect) / .5, 0, 1);
      // Times Square sur écran portrait : on recentre l'écran (le panneau passe dessous)
      if (sg === 2 && Tc > 8.3) o.l[0] *= 1 + port * .75;
      lt.set(o.l[0] + px * 2.2, o.l[1] - py * 1.2 - heroK * (5 + port * 31), o.l[2]);
      var right = new THREE.Vector3().subVectors(lt, lp).cross(cam.up).normalize();
      lp.addScaledVector(right, px * .25); lp.y += -py * .12;
      cam.position.copy(lp); cam.lookAt(lt);
      if (Math.abs(cam.fov - o.f) > .01) { cam.fov = o.f; cam.updateProjectionMatrix(); }

      // portes, intérieur, exposition
      S.door.value = NY.smooth(2.82, 3.2, Tc) * (Tc < CUT ? 1 : 0);
      var inside = tower.inside(cam.position);
      insideK += ((inside ? 1 : 0) - insideK) * (1 - Math.exp(-dt * 3));
      var cpz = cam.position; var showS = cpz.y > 30 || !(cpz.x > 13 && cpz.z < -462);
      streaks.forEach(function (m) { m.visible = showS; });
      if (Tc > 3.3 && Tc < CUT && !kpiOn) { kpiOn = true; tower.kpiStart(now); }
      if (Tc > 3.35 && Tc < CUT && !sweepLobby) { sweepLobby = true; tower.playSweep(t); }
      if (Tc < 3) sweepLobby = false;
      // adaptation de l'œil : léger éblouissement en entrant
      var target = NY.lerp(1.0, .82, insideK);
      adapt += (target - adapt) * (1 - Math.exp(-dt * 1.6));
      var night = sg === 0 ? NY.lerp(.06, .3, NY.smooth(0, 5.5, Tc)) : sg === 1 ? .6 : sg === 2 ? .86 : NY.lerp(.4, 1, NY.smooth(10.0, 14.4, Tc));
      ctx.setNight(night);
      U.uFogD.value = sg === 0 ? .0016 : sg === 1 ? .0004 : sg === 2 ? .0013 : NY.lerp(.0011, .00075, NY.smooth(10.2, 15.2, Tc));
      cam.layers.set(sg === 1 ? 1 : 0);

      if (sg !== 1) for (var i = 0; i < updates.length; i++) updates[i](dt, t, now);
      if (gal && sg === 1) gal.update(dt, t, NY.clamp((Tc - 6.55) / .45, 0, 2) * (Tc < 6.55 ? 0 : 1));
      if (times && sg >= 2) times.update(dt, t);
      G.T = Tc; G.seg = sg;
      var inK = sg === 0 ? insideK : 0;
      ctx.render(sg === 1 ? {
        thr: 1.25, expo: 1.05, bloom: .75, dof: .4, focus: .5, fade: fade, bars: bars, t: t, warm: .2, vig: .62
      } : sg === 2 ? {
        thr: 1.05, expo: 1.0, bloom: 1.0, dof: Tc < 8.3 ? .2 : .35, focus: .5, fade: fade, bars: bars, t: t, warm: .15, vig: .55
      } : {
        thr: NY.lerp(1.1, 1.6, inK), expo: adapt * (sg === 3 ? NY.lerp(1.0, 1.15, night) : 1),
        bloom: NY.lerp(.85, .55, inK), dof: sg === 3 ? .25 : NY.lerp(.55, .2, inK),
        focus: .5, fade: fade, bars: bars, t: t, warm: .25 + inK * .3, vig: .5
      });
    };
    return G;
  };
})();
