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
  var EX = 55, GX = (NY.GAL ? NY.GAL.x : 0), GY = (NY.GAL ? NY.GAL.y : 190), GZ = (NY.GAL ? NY.GAL.z : -820);
  // pose en orbite autour de l'axe de l'hélice : angle, hauteur, rayon, hauteur visée, décalage de cadrage, champ
  function orb(T, a, h, r, ty, off, f) {
    var sa = Math.sin(a), ca = Math.cos(a);
    return [T, [GX + sa * r, GY + h, GZ + ca * r], [GX + ca * off, GY + ty, GZ - sa * off], f];
  }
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
      [4.45, [EX, 1.85, -503], [EX, 4.6, -540], 58],
      [4.75, [69, 1.8, -505], [84, 4.0, -508], 58],
      [5.3, [EX + 2, 1.9, -508], [EX - 7, 6.6, -536], 50],
      [5.6, [EX + 1, 2.4, -512], [EX - 4, 7.8, -536], 46]
    ],
    // « Mon ADN » : montée en spirale autour de la double hélice, au-dessus des toits ; l'hélice reste à gauche, l'affiche à droite
    gallery: [
      orb(6.0, .25, 70, 125, 45, 30, 50),
      orb(6.15, .7, 34, 88, 30, 22, 50),
      orb(6.55, 1.25, 16, 58, 18, 17, 46),
      orb(6.78, 1.85, 33, 56, 33, 17, 48),
      orb(7.0, 2.45, 48, 55, 48, 17, 46),
      orb(7.25, 3.05, 63, 56, 63, 17, 48),
      orb(7.45, 3.6, 78, 55, 78, 17, 46),
      orb(7.6, 4.0, 112, 76, 90, 12, 50)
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
    // parcours en métro (NY.METRO.pose), puis le laboratoire : hauteurs relatives au plancher du 56ᵉ (NY.SKY.liftY)
    lift: [
      [12.74, [0, 1.7, -490.6], [0, 1.95, -512], 56],
      [13.04, [0, 1.7, -492.6], [0, 1.95, -512], 54],
      [13.3, [-2.2, 1.75, -495.5], [-.6, 2.25, -511.5], 52],
      [13.55, [3.4, 1.8, -498.5], [1.5, 2.1, -513], 50],
      [13.72, [1.5, 2.0, -501], [0, 2.3, -515], 50]
    ],
    // bureau de direction puis terrasse du sommet (coordonnées absolues)
    top: [
      [14.0, [9, 400.3, -504.5], [1, 400.4, -513.5], 52],
      [14.2, [0, 399.95, -507.2], [0, 399.35, -514], 50],
      [14.45, [-5.2, 400.0, -509.5], [4.5, 400.9, -524.6], 50],
      [14.7, [4.6, 400.1, -514.5], [-10, 399.3, -512.5], 50],
      [14.92, [1.6, 399.9, -507.5], [-2, 399.9, -496], 52],
      [15.12, [0, 400.9, -500.5], [18, 406, -430], 54],
      [15.22, [8, 403, -494], [70, 352, -450], 54],
      [15.34, [20.5, 403.5, -489.6], [150, 300, -950], 54],
      [15.52, [25, 404, -477], [48, 372, -800], 52],
      [15.72, [16, 408, -466], [9, 410, -502], 48],
      // final : le monogramme au-dessus de la signature, plus derrière elle
      [15.95, [12, 409, -458], [-.25, 407.5, -502], 46]
    ]
  };
  // fondus entre les décors : hall → hélice ADN → Times Square → vue aérienne
  var CUTS = [5.8, 7.8, 10.0, 13.86], CUT = CUTS[0];
  NY.CUTS = CUTS;
  function seg(T) { return T < CUTS[0] ? 0 : T < CUTS[1] ? 1 : T < CUTS[2] ? 2 : T < CUTS[3] ? 3 : 4; }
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
    sample([NY.KEYS.street, NY.KEYS.gallery, NY.KEYS.times, NY.KEYS.lift, NY.KEYS.top][k], T, out);
    // écran en portrait : l'affiche couvre toute la largeur, l'hélice revient au centre du cadre
    if (k === 1 && typeof innerWidth !== 'undefined' && innerWidth < innerHeight) { out.l[0] = GX; out.l[2] = GZ; }
    if (k === 3 && NY.METRO && T < NY.METRO.MT) return NY.METRO.pose(T, out);
    if (k === 3 && NY.SKY) { var y = NY.SKY.liftY(T); out.p[1] += y; out.l[1] += y; }
    return out;
  };
  NY.pathSamples = function () {
    var s = [], o = { p: [0, 0, 0], l: [0, 0, 0], f: 50 };
    // seuls les trajets en plein air comptent (Times Square, envol final autour du sommet)
    for (var T = 8; T <= 9.8; T += .02) { NY.pose(T, o); s.push(o.p.slice()); }
    for (T = 15.4; T <= 15.95; T += .02) { NY.pose(T, o); s.push(o.p.slice()); }
    // l'hélice ADN et son orbite : aucun immeuble ne traverse l'hélice ni la caméra
    for (T = 6.0; T <= 7.6; T += .02) { NY.pose(T, o); s.push(o.p.slice()); }
    if (NY.GAL) for (var a = 0; a < 6.28; a += .785) s.push([NY.GAL.x + Math.cos(a) * NY.GAL.r, NY.GAL.y, NY.GAL.z + Math.sin(a) * NY.GAL.r]);
    return s;
  };

  NY.start = function (canvas, opt) {
    opt = opt || {};
    var ctx = NY.core(canvas, opt);
    if (!ctx) return null;
    var THREE = ctx.THREE, cam = ctx.cam, U = ctx.U;
    var R = ctx.renderer, gl = R.getContext();
    // pas de lecture synchrone de l'état des shaders : le navigateur les compile en tâche de fond
    R.debug.checkShaderErrors = /[?&]debug=1/.test(location.search);
    var city = NY.city(ctx);
    var tower = NY.tower(ctx, city);
    var sky = NY.sky ? NY.sky(ctx, tower) : null;
    var metro = NY.metro ? NY.metro(ctx) : null;
    var gal = null, times = null;
    function buildGal() {
      if (gal || !NY.gallery) return;
      gal = NY.gallery(ctx); gal.setVisible(true);
      // l'hélice vit dans la ville : elle n'est affichée que pendant « Mon ADN »
      gal.setVisible(false);
    }
    function buildTimes() { if (times || !NY.times) return; times = NY.times(ctx); times.setVisible(true); }
    var updates = city.update.concat(tower.update);
    var S = tower.S;
    ctx.onTier(function (t) { city.setDetail(t); });
    city.setDetail(ctx.tier);
    // reflets au sol : masqués à l'intérieur du hall
    var streaks = ctx.scene.children.filter(function (o) { return o.renderOrder === 4; });

    var o = { p: [0, 0, 0], l: [0, 0, 0], f: 52 }, tmp = { p: [0, 0, 0], l: [0, 0, 0], f: 52 };
    var Tc = null, last = 0, t0 = performance.now(), adapt = 1, insideK = 0;
    var intro = null, introDur = 5.8, sweepLobby = false, kpiOn = false;
    // métro : vitesse réelle de la rame, ressort du corps (inertie, rebond au freinage)
    var lyP = null, lv = 0, lvP = 0, sx = 0, sv = 0, spd = 0;
    var chr = { a: [0, 0, 0], b: [0, 0, 0] }, tA = [0, 0, 0], tB = [0, 0, 0];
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

    /* --- préchauffage : rien ne fige la page au chargement ---
       Le navigateur ne fait une partie du travail des shaders qu'au premier dessin.
       On prépare donc chaque matériau par petites tranches, pendant l'ouverture :
       1. Times Square puis la galerie sont construits, une image chacun ;
       2. chaque matériau du décor de départ est compilé, puis dessiné une fois dans une
          minuscule image invisible au même format que le rendu ;
       3. une première image complète (toile encore transparente), puis une barrière GPU
          dit, sans rien bloquer, quand tout est prêt : la 3D apparaît en fondu ;
       4. galerie, labo, bureau et toit se préparent ensuite en arrière-plan. */
    var PCS = gl.getExtension('KHR_parallel_shader_compile');
    var gl2 = !!ctx.gl2 && typeof gl.fenceSync === 'function';
    var W = { live: false, prime: false, q: null, t0: 0, frames: 0, fence: null, rt: null, done: 0, total: 0 };
    var doneMat = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
    // tous les objets dessinables ; « neuf » = premier objet d'un matériau (à compiler)
    function meshesOf(roots) {
      var out = [], fresh = [];
      roots.forEach(function (root) {
        root.traverse(function (o) {
          if (!o.material) return;
          out.push(o);
          var m = [].concat(o.material)[0];
          if (doneMat) { if (doneMat.has(m)) return; doneMat.add(m); }
          fresh.push(o);
        });
      });
      return { all: out, fresh: fresh };
    }
    // compilation : une tranche par matériau (sans compilation parallèle, chaque attente reste courte)
    function compileJob(o) {
      return function () {
        var n0 = R.info.programs.length;
        R.compile(o, cam);
        if (!PCS) { var ps = R.info.programs; for (var i = n0; i < ps.length; i++) gl.getProgramParameter(ps[i].program, gl.LINK_STATUS); }
        return true;
      };
    }
    function linked() {
      if (!PCS) return true;
      var ps = R.info.programs;
      for (var i = 0; i < ps.length; i++) if (!gl.getProgramParameter(ps[i].program, PCS.COMPLETION_STATUS_KHR)) return false;
      return true;
    }
    // dessin d'essai : quelques matériaux à la fois, dans une image de 8 × 8 pixels
    function drawJob(list) {
      return function () {
        if (!linked() && performance.now() - W.t0 < 6000) return false;
        if (!W.rt) W.rt = ctx.warmTarget();
        var vis = [], cull = [], lm = cam.layers.mask;
        list.forEach(function (o) {
          for (var a = o; a; a = a.parent) if (!a.visible) { a.visible = true; vis.push(a); }
          o.layers.enable(7); cull.push(o.frustumCulled); o.frustumCulled = false;
        });
        cam.layers.set(7);
        var prev = R.getRenderTarget();
        R.setRenderTarget(W.rt); R.render(ctx.scene, cam); R.setRenderTarget(prev);
        cam.layers.mask = lm;
        list.forEach(function (o, i) { o.layers.disable(7); o.frustumCulled = cull[i]; });
        vis.forEach(function (a) { a.visible = false; });
        return true;
      };
    }
    function prepare(roots, out) {
      var ms = meshesOf(roots);
      ms.fresh.forEach(function (o) { out.push(compileJob(o)); });
      for (var i = 0; i < ms.all.length; i += 8) out.push(drawJob(ms.all.slice(i, i + 8)));
    }
    function planWarm(sg) {
      var later = [], first = [];
      var q = [function () { buildTimes(); return true; }, function () { buildGal(); return true; }];
      q.push(function () {
        ctx.scene.children.forEach(function (o) {
          var late = sg === 0 && (o.name === 'lab' || o.name === 'metro' || o.name === 'office' || o.name === 'deck' || (gal && (o === gal.group || o === gal.mirror)));
          (late ? later : first).push(o);
        });
        // préparation tardive dans l'ordre du voyage : l'ADN d'abord, le toit en dernier
        var LATE = ['gal', 'metro', 'lab', 'office', 'deck'];
        function rank(o) { return gal && (o === gal.group || o === gal.mirror) ? 0 : Math.max(0, LATE.indexOf(o.name)); }
        later.sort(function (a, b) { return rank(a) - rank(b); });
        var jobs = []; prepare(first, jobs);
        // une image complète invisible (post-traitement compris), puis la barrière
        jobs.push(function () { W.prime = true; return true; });
        jobs.push(function () {
          if (W.prime) return false;
          if (gl2) { W.fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); }
          return true;
        });
        jobs.push(function () {
          W.frames++;
          var ok = gl2 && W.fence ? gl.getSyncParameter(W.fence, gl.SYNC_STATUS) === gl.SIGNALED : W.frames > 3;
          if (!ok && performance.now() - W.t0 < 7000) return false;
          if (W.fence) { gl.deleteSync(W.fence); W.fence = null; }
          W.live = true; R.domElement.classList.add('on');
          prepare(later, W.q);
          return true;
        });
        W.q.splice.apply(W.q, [1, 0].concat(jobs));
        W.total = W.done + W.q.length;
        return true;
      });
      W.q = q; W.t0 = performance.now();
    }
    function warmStep(budget) {
      var end = performance.now() + budget;
      while (W.q.length) {
        if (!W.q[0]()) break;
        W.q.shift(); W.done++;
        if (performance.now() > end) break;
      }
    }
    G.ready = function () { return W.live; };
    // avancement réel de la préparation (0 → 1), pour l'écran d'entrée
    G.progress = function () { return W.live ? 1 : W.total ? Math.min(.99, W.done / W.total) : 0; };

    function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    G.frame = function (now, T, mx, my) {
      if (!W.q) planWarm(seg(T));
      if (!W.live && !W.prime) {
        // pendant la préparation : l'ouverture avance jusqu'au lever de rideau, sans rendu
        var dw = Math.min(.1, Math.max(0, (now - (last || now)) / 1000)); last = now;
        if (intro != null) intro = Math.min(intro + dw, 2.15);
        warmStep(8);
        if (!W.prime) return;
      }
      var priming = W.prime; W.prime = false;
      // la suite de la préparation se fait dans les temps morts : jamais pendant un défilement ni pendant
      // l'ouverture (pas d'à-coup sous le doigt), plus vite pendant l'écran d'entrée (on attend le clic)
      if (W.live && W.q.length && (G.boost || !G.busy)) warmStep(G.boost ? 24 : 4);
      var dt = Math.min(.1, Math.max(0, (now - (last || now)) / 1000)); last = now;
      var t = (now - t0) / 1000;
      U.uTime.value = t;
      if (!priming) ctx.monitor(now, dt * 1000);
      if (Tc == null || opt.rm) Tc = T;
      // pendant une diapo la caméra serre le glissé (qui est déjà adouci) : le décor arrive avec le panneau
      else Tc += (T - Tc) * (1 - Math.exp(-dt * (G.glide ? 12 : 5.5)));
      // fondu au changement de décor
      var fade = 1, bars = 0;
      for (var ci = 0; ci < CUTS.length; ci++) {
        var d = Math.abs(Tc - CUTS[ci]);
        if (d < .26) fade = Math.min(fade, Math.pow(NY.smooth(0, .26, d), .8));
      }
      // terminus du métro → labo : fondu bref
      if (NY.METRO) { var dm = Math.abs(Tc - NY.METRO.MT); if (dm < .1) fade = Math.min(fade, Math.pow(NY.smooth(0, .1, dm), .8)); }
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

      // métro : on sent la rame partir, filer, freiner, s'arrêter à quai
      var ly = (sg === 3 && NY.METRO && Tc < NY.METRO.MT && !opt.rm && intro == null) ? NY.METRO.zAt(Tc) : null;
      // un saut (lien direct, retour en haut) n'est pas une course : pas d'élan fantôme
      if (ly != null && lyP != null && dt > 0 && Math.abs(ly - lyP) / dt > 250) lyP = null;
      if (ly != null && lyP != null && dt > 0) {
        lv += ((ly - lyP) / dt - lv) * (1 - Math.exp(-dt * 14));
        var acc = NY.clamp((lv - lvP) / dt, -500, 500);
        sv += (-190 * sx - 16 * sv - acc * .32) * dt; sx = NY.clamp(sx + sv * dt, -.2, .2);
      } else { lv = 0; sv *= .8; sx *= .85; }
      lvP = lv; lyP = ly;
      spd += (NY.clamp(Math.abs(lv) / 30, 0, 1) - spd) * (1 - Math.exp(-dt * 5));
      if (spd > .002 || Math.abs(sx) > .002) {
        var amp = spd * .022 + Math.abs(sx) * .06;
        o.p[0] += amp * (Math.sin(t * 37.1) + Math.sin(t * 23.3 + 1.7)) * .5;
        o.p[1] += sx + amp * Math.sin(t * 43.7) * .6;
        o.l[1] += sx * .5;
        o.l[0] += amp * 3 * Math.sin(t * 19.3 + .4);
        o.f += spd * 9;
      }
      // secousses propres à certains trajets du métro (rame en sens inverse, virage, express)
      var shk = (sg === 3 && NY.METRO && Tc < NY.METRO.MT && !opt.rm) ? (o.sh || 0) : 0;
      if (shk > .001) { o.p[0] += shk * Math.sin(t * 41.3); o.p[1] += shk * .7 * Math.sin(t * 53.1 + 1.1); o.l[0] += shk * 6 * Math.sin(t * 17.9); }
      G.liftSpd = spd; G.liftVel = lv;

      // regard qui suit légèrement la souris
      var px = (mx || 0), py = (my || 0);
      lp.set(o.p[0], o.p[1], o.p[2]);
      // écran portrait : le nom monumental remonte au-dessus du texte d'accueil
      var heroK = 1 - NY.smooth(1.2, 2.3, Tc == null ? 0 : Tc);
      var port = NY.clamp((1 - cam.aspect) / .5, 0, 1);
      // Times Square sur écran portrait : on recentre l'écran (le panneau passe dessous)
      if (sg === 2 && Tc > 8.3) o.l[0] *= 1 + port * .75;
      // final, écran large : le monogramme passe dans le tiers droit, loin de la signature et du panneau de contact
      if (sg === 4) o.l[0] -= 12.5 * (1 - port) * NY.smooth(15.72, 15.95, Tc);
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
      var night = sg === 0 ? NY.lerp(.06, .3, NY.smooth(0, 5.5, Tc)) : sg === 1 ? NY.lerp(.55, .8, NY.smooth(6, 7.6, Tc)) : sg === 2 ? .86 : sg === 3 ? NY.lerp(.8, .95, NY.smooth(10.4, 12.8, Tc)) : NY.lerp(.95, 1, NY.smooth(14.6, 15.5, Tc));
      ctx.setNight(night);
      // couleur du chapitre : néons, filets, horizon et étalonnage
      NY.chroma(Tc, chr);
      for (var ci2 = 0; ci2 < 3; ci2++) { tA[ci2] = chr.a[ci2] / 255; tB[ci2] = chr.b[ci2] / 255; }
      U.uAcc.value.setRGB(Math.pow(tA[0], 2.2), Math.pow(tA[1], 2.2), Math.pow(tA[2], 2.2));
      U.uAcc2.value.setRGB(Math.pow(tB[0], 2.2), Math.pow(tB[1], 2.2), Math.pow(tB[2], 2.2));
      U.uGlow.value.lerp(U.uAcc2.value, .26); U.uHor.value.lerp(U.uAcc.value, .1);
      U.uFogD.value = sg === 0 ? .0016 : sg === 1 ? .0011 : sg === 2 ? .0013 : sg === 3 ? NY.lerp(.0012, .0008, NY.smooth(10.4, 12.6, Tc)) : .00068;
      cam.layers.set(0);
      if (gal) gal.setVisible(sg === 1);

      for (var i = 0; i < updates.length; i++) updates[i](dt, t, now);
      if (gal && sg === 1) gal.update(dt, t, NY.clamp((Tc - 6.55) / .45, 0, 2) * (Tc < 6.55 ? 0 : 1));
      if (times && sg >= 2) times.update(dt, t);
      if (sky) sky.update(dt, t, Tc, sg);
      if (metro) metro.update(dt, t, Tc, sg);
      G.T = Tc; G.seg = sg; G.lift = sky ? sky.lift : null;
      var inK = sg === 0 ? insideK : 0;
      var rp = sg === 1 ? {
        thr: 1.15, expo: 1.0, bloom: .85, dof: .15, focus: .5, fade: fade, bars: bars, t: t, warm: .2, vig: .58
      } : sg === 2 ? {
        thr: 1.05, expo: 1.0, bloom: 1.0, dof: Tc < 8.3 ? .2 : .35, focus: .5, fade: fade, bars: bars, t: t, warm: .15, vig: .55
      } : sg >= 3 ? {
        thr: 1.15, expo: NY.lerp(1.0, 1.12, night), bloom: .9, dof: .12, focus: .5, fade: fade, bars: bars, t: t, warm: sg === 4 ? .3 : .18, vig: .55
      } : {
        thr: NY.lerp(1.1, 1.6, inK), expo: adapt,
        bloom: NY.lerp(.85, .55, inK), dof: NY.lerp(.55, .2, inK),
        focus: .5, fade: fade, bars: bars, t: t, warm: .25 + inK * .3, vig: .5
      };
      rp.tint = tA; rp.tint2 = tB;
      ctx.render(rp);
    };
    return G;
  };
})();
