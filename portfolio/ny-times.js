/* Times Square : le carrefour de l'avenue avec la rue (z ≈ −1191).
   Un immeuble par projet, chacun avec son écran géant aux couleurs du projet (visuel, nom, chiffre clé),
   des bandeaux défilants et des écrans d'ambiance qui n'affichent que de vrais faits du portfolio. */
(function () {
  'use strict';
  var NY = window.NY = window.NY || {};

  // carrefour et lots réservés dans la ville
  NY.TS = {
    z: -1191,
    lots: [
      { id: 'scroll-up', side: 1, z0: -1178, z1: -1124, h: 128 },
      { id: 'kb-compagny', side: -1, z0: -1178, z1: -1124, h: 152 },
      { id: 'etoile', side: 1, z0: -1258, z1: -1204, h: 118 },
      { id: 'flunch', side: -1, z0: -1258, z1: -1204, h: 140 }
    ],
    fill: [
      { side: 1, z0: -1098, z1: -1044, h: 96, kind: 0 }, { side: -1, z0: -1098, z1: -1044, h: 172, kind: 1 },
      { side: 1, z0: -1338, z1: -1284, h: 164, kind: 2 }, { side: -1, z0: -1338, z1: -1284, h: 104, kind: 3 }
    ],
    reserve: [[19, 96, -1345, -1036], [-96, -19, -1345, -1036]],
    X0: 21, X1: 76
  };

  NY.times = function (ctx) {
    var THREE = ctx.THREE, scene = ctx.scene, U = ctx.U, C = NY.COMMON, TS = NY.TS;
    var S = window.SITE || { deals: [] };
    var group = new THREE.Group(); group.name = 'times'; scene.add(group);
    var ups = [];
    var DISP = '"Anton", Impact, sans-serif', BODY = '"Archivo", Helvetica, Arial, sans-serif', MONO = '"JetBrains Mono", Menlo, monospace';

    /* ---------- immeubles : verre sombre, fenêtres, filets de LED ---------- */
    var bMat = new THREE.ShaderMaterial({
      uniforms: NY.uni(U, {}),
      vertexShader: 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: C + '\nvarying vec3 vW; varying vec3 vN;\nvoid main(){ vec3 n = normalize(vN); vec3 p = vW;\n' +
        ' if (n.y > 0.5) { gl_FragColor = vec4(applyFog(vec3(0.01, 0.014, 0.03), p), 1.0); return; }\n' +
        ' vec2 f = vec2(abs(n.x) > 0.5 ? p.z : p.x, p.y);\n' +
        ' vec2 cell = floor(f / vec2(3.2, 3.9)); vec2 q = fract(f / vec2(3.2, 3.9));\n' +
        ' float win = step(0.12, q.x) * step(q.x, 0.88) * step(0.18, q.y) * step(q.y, 0.85);\n' +
        ' float on = step(0.55, h21(cell + floor(p.x / 60.0) * 17.0)); float warm = step(0.6, h21(cell * 1.7));\n' +
        ' vec3 lit = mix(vec3(0.5, 0.65, 1.0), vec3(1.0, 0.82, 0.45), warm) * (0.6 + 0.6 * h21(cell + 3.1));\n' +
        ' vec3 V = normalize(p - cameraPosition); vec3 R = reflect(V, n);\n' +
        ' vec3 glass = vec3(0.012, 0.02, 0.05) + skyCol(normalize(vec3(R.x, abs(R.y), R.z))) * 0.25;\n' +
        ' vec3 c = mix(glass, lit * 1.4, win * on * 0.9);\n' +
        ' float band = 1.0 - smoothstep(0.0, 0.25, abs(fract(p.y / 14.0) - 0.02) * 14.0);\n' +
        ' c += vec3(0.3, 0.55, 2.2) * band * 0.35;\n' +
        ' gl_FragColor = vec4(applyFog(c, p), 1.0); }'
    });
    function building(side, z0, z1, h) {
      var x0 = TS.X0, x1 = TS.X1, w = x1 - x0, d = z1 - z0;
      var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
      m.position.set(side * (x0 + w / 2), h / 2, (z0 + z1) / 2); group.add(m);
      // couronne en retrait
      var m2 = new THREE.Mesh(new THREE.BoxGeometry(w * .7, 14, d * .7), bMat);
      m2.position.set(side * (x0 + w / 2), h + 7, (z0 + z1) / 2); group.add(m2);
      return m;
    }

    /* ---------- écrans ---------- */
    var scrVS = 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
    function screenMat(tex, cols, rows, gain, extra) {
      return new THREE.ShaderMaterial({
        uniforms: NY.uni(U, Object.assign({ map: { value: tex }, uGain: { value: gain || 1.6 }, uOff: { value: 0 }, uRep: { value: 1 } }, extra || {})),
        vertexShader: scrVS,
        fragmentShader: C + '\nuniform sampler2D map; uniform float uGain; uniform float uOff; uniform float uRep; varying vec2 vUv; varying vec3 vW;\n' +
          'void main(){ vec2 uv = vec2(fract(vUv.x * uRep + uOff), vUv.y); vec3 c = texture2D(map, uv).rgb; c = pow(max(c, 0.0), vec3(2.2));\n' +
          ' float d = length(vW - cameraPosition);\n' +
          ' vec2 g = fract(vUv * vec2(' + cols.toFixed(1) + ', ' + rows.toFixed(1) + ')); float led = smoothstep(0.62, 0.25, length(g - 0.5));\n' +
          ' c *= mix(1.0, 0.45 + 1.1 * led, clamp(1.0 - d / 90.0, 0.0, 1.0) * 0.7);\n' +
          ' float scan = smoothstep(0.0, 0.03, abs(fract(vUv.y * 0.5 - uTime * 0.07) - 0.5)) * 0.08 + 0.92;\n' +
          ' c *= uGain * scan;\n' +
          ' gl_FragColor = vec4(applyFog(c, vW), 1.0); }'
      });
    }
    function canvasTex(w, h) {
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      var tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8; tex.minFilter = THREE.LinearMipmapLinearFilter;
      return { cv: cv, c: cv.getContext('2d'), tex: tex };
    }
    function fitText(c, s, font, size, maxW) {
      c.font = font.replace('#', size);
      var w = c.measureText(s).width; if (w > maxW) { size *= maxW / w; c.font = font.replace('#', size); }
      return size;
    }
    function cover(c, im, x, y, w, h) {
      var r = Math.max(w / im.width, h / im.height), iw = im.width * r, ih = im.height * r;
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(im, x + (w - iw) / 2, y + (h - ih) * .35, iw, ih); c.restore();
    }
    function planning(c, x, y, w, h, d) {
      // prototype de planning avec des données fictives, signalé comme tel
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, y, w, h);
      var days = ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'], rows = 6, cw = (w - 150) / 7, rh = (h - 90) / rows;
      c.font = '700 26px ' + MONO; c.fillStyle = d.ink; c.textAlign = 'center'; c.textBaseline = 'middle';
      days.forEach(function (s, i) { c.fillText(s, x + 150 + cw * (i + .5), y + 45); });
      var rnd = NY.rng(42);
      for (var r = 0; r < rows; r++) {
        c.textAlign = 'left'; c.fillStyle = d.ink; c.font = '700 24px ' + MONO; c.fillText('EMPL. ' + String.fromCharCode(65 + r), x + 18, y + 90 + rh * (r + .5));
        for (var k = 0; k < 7; k++) {
          var v = rnd(); var cx = x + 150 + cw * k + 6, cy = y + 90 + rh * r + 6;
          c.fillStyle = v < .38 ? '#FFD9A0' : v < .7 ? 'rgba(255,255,255,.9)' : 'rgba(0,0,0,.22)';
          c.fillRect(cx, cy, cw - 12, rh - 12);
          if (v < .7) { c.fillStyle = '#7A1606'; c.textAlign = 'center'; c.font = '700 24px ' + MONO; c.fillText(v < .38 ? 'AC' : 'CA', cx + (cw - 12) / 2, cy + (rh - 12) / 2); }
        }
      }
      c.textAlign = 'left';
    }

    var byId = {}; (S.deals || []).forEach(function (d) { byId[d.id] = d; });
    var screens = [];
    TS.lots.forEach(function (lot, li) {
      var d = byId[lot.id]; building(lot.side, lot.z0, lot.z1, lot.h);
      if (!d) return;
      var W = 50, H = 62, y0 = 13, zc = (lot.z0 + lot.z1) / 2;
      var T = canvasTex(1000, 1240), c = T.c;
      var img = null;
      function draw() {
        var w = T.cv.width, h = T.cv.height;
        c.fillStyle = d.color; c.fillRect(0, 0, w, h);
        var ih = 700;
        if (img) {
          cover(c, img, 0, 0, w, ih);
          var gr = c.createLinearGradient(0, ih - 260, 0, ih); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, d.color); c.fillStyle = gr; c.fillRect(0, ih - 260, w, 260);
        } else if (lot.id === 'flunch') {
          planning(c, 40, 40, w - 80, ih - 120, d);
          c.fillStyle = d.ink; c.font = '700 28px ' + MONO; c.fillText('PROTOTYPE · DONNÉES FICTIVES', 40, ih - 40);
        }
        c.textBaseline = 'alphabetic'; c.textAlign = 'left';
        // étiquette
        c.font = '700 26px ' + MONO; var tag = d.kicker.toUpperCase(); var tw = c.measureText(tag).width;
        c.fillStyle = '#040A1F'; c.fillRect(40, 40, tw + 40, 54); c.fillStyle = '#FFFFFF'; c.fillText(tag, 60, 77);
        // nom
        c.fillStyle = d.ink; fitText(c, d.name.toUpperCase(), '400 #px ' + DISP, 230, w - 80); c.fillText(d.name.toUpperCase(), 36, ih + 220);
        // accroche
        var hs = fitText(c, d.hook, '700 #px ' + BODY, 40, w - 80); c.fillText(d.hook, 40, ih + 290);
        // chiffre clé
        c.fillRect(40, ih + 330, w - 80, 4);
        fitText(c, d.key.v, '400 #px ' + DISP, 150, w - 80); c.fillText(d.key.v, 38, ih + 495);
        fitText(c, d.key.l.toUpperCase(), '700 #px ' + MONO, 26, w - 80); c.fillText(d.key.l.toUpperCase(), 40, ih + 520);
        void hs;
        T.tex.needsUpdate = true;
      }
      draw();
      if (d.cover) { var im = new Image(); im.onload = function () { img = im; draw(); }; im.src = 'img/' + d.cover[0] + (ctx.tier < 2 ? '-700.webp' : '-1400.webp'); }
      if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('400 100px "Anton"'), document.fonts.load('700 40px "Archivo"'), document.fonts.load('700 26px "JetBrains Mono"')]).then(draw, function () {});
      var mat = screenMat(T.tex, 250, 310, 1.55);
      var m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat);
      m.position.set(lot.side * (TS.X0 - .4), y0 + H / 2, zc); m.rotation.y = -lot.side * Math.PI / 2; group.add(m);
      // cadre
      var fr = new THREE.Mesh(new THREE.BoxGeometry(1.2, H + 2.4, W + 2.4), new THREE.MeshBasicMaterial({ color: 0x05070d }));
      fr.position.set(lot.side * (TS.X0 + .3), y0 + H / 2, zc); group.add(fr);
      screens.push({ id: lot.id, mesh: m, pos: new THREE.Vector3(lot.side * TS.X0, y0 + H / 2, zc), color: d.color });

      // bandeau défilant au-dessus de la rue
      var tk = canvasTex(2048, 128), tc = tk.c;
      function drawTick() {
        tc.fillStyle = '#040A1F'; tc.fillRect(0, 0, 2048, 128);
        tc.font = '400 84px ' + DISP; tc.textBaseline = 'middle';
        var parts = [d.name.toUpperCase(), d.key.v, d.key.l.toUpperCase()], x = 20;
        for (var r = 0; r < 3; r++) parts.forEach(function (s, i) { tc.fillStyle = i === 1 ? d.color : '#FFFFFF'; tc.fillText(s, x, 68); x += tc.measureText(s).width + 50; tc.fillStyle = '#FFD23F'; tc.fillText('▲', x - 38, 66); });
        tk.tex.needsUpdate = true;
      }
      drawTick();
      if (document.fonts && document.fonts.load) document.fonts.load('400 84px "Anton"').then(drawTick, function () {});
      tk.tex.wrapS = THREE.RepeatWrapping;
      var tmat = screenMat(tk.tex, 900, 56, 1.3, {});
      var band = new THREE.Mesh(new THREE.PlaneGeometry(lot.z1 - lot.z0, 4.2), tmat);
      band.position.set(lot.side * (TS.X0 - .5), 8.2, zc); band.rotation.y = -lot.side * Math.PI / 2; group.add(band);
      ups.push(function (dt, t) { tmat.uniforms.uOff.value = (t * .035 * (li % 2 ? -1 : 1)) % 1; });

      // reflet coloré sur la chaussée mouillée
      var gm = new THREE.ShaderMaterial({
        uniforms: { uC: { value: NY.lin(d.color) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform vec3 uC; varying vec2 vUv; void main(){ float a = pow(max(1.0 - vUv.x, 0.0), 1.6) * ((sin(vUv.y * 3.14159)) * (sin(vUv.y * 3.14159))) * 0.32; gl_FragColor = vec4(uC * a, 1.0); }'
      });
      var gp = new THREE.Mesh(new THREE.PlaneGeometry(26, W * 1.1), gm);
      gp.rotation.x = -Math.PI / 2; gp.rotation.z = lot.side > 0 ? Math.PI : 0;
      gp.position.set(lot.side * (TS.X0 - 13), .09, zc); gp.renderOrder = 5; group.add(gp);
    });

    /* ---------- écrans d'ambiance : uniquement de vrais faits ---------- */
    var fills = [
      { bg: '#1E4FFF', fg: '#FFFFFF', big: 'RIEN NE M’EST DÛ.', small: 'KENZO BECKER' },
      { bg: '#FFD23F', fg: '#040A1F', big: 'TOUT RESTE À CONSTRUIRE.', small: 'PORTFOLIO 2026' },
      { bg: '#040A1F', fg: '#FFD23F', big: 'KB', small: '30 000 € · 500+ VENTES · 6 000 €' },
      { bg: '#0A1A4A', fg: '#FFFFFF', big: '2036', small: 'DANS DIX ANS' }
    ];
    TS.fill.forEach(function (f, i) {
      building(f.side, f.z0, f.z1, f.h);
      var spec = fills[f.kind], T = canvasTex(1000, 1100), c = T.c;
      function draw() {
        c.fillStyle = spec.bg; c.fillRect(0, 0, 1000, 1100);
        c.fillStyle = spec.fg; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
        var words = spec.big.split(' '), lines = [], cur = '';
        if (spec.big.length < 6) lines = [spec.big];
        else words.forEach(function (w) { if ((cur + ' ' + w).trim().length > 9) { if (cur) lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }), lines.push(cur);
        var size = lines.length === 1 ? 640 : 900 / lines.length;
        lines.forEach(function (l, k) { var s = fitText(c, l, '400 #px ' + DISP, size, 920); c.fillText(l, 40, 120 + (k + 1) * size * .98 - (lines.length === 1 ? -80 : 0)); void s; });
        fitText(c, spec.small, '700 #px ' + MONO, 40, 920); c.fillText(spec.small, 44, 1050);
        T.tex.needsUpdate = true;
      }
      draw();
      if (document.fonts && document.fonts.load) document.fonts.load('400 100px "Anton"').then(draw, function () {});
      var H = 46, W = 42, zc = (f.z0 + f.z1) / 2;
      var mat = screenMat(T.tex, 210, 230, 1.35);
      var m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat);
      m.position.set(f.side * (TS.X0 - .4), 16 + H / 2, zc); m.rotation.y = -f.side * Math.PI / 2; group.add(m);
      ups.push(function (dt, t) { mat.uniforms.uGain.value = 1.2 + .25 * Math.sin(t * .9 + i * 1.7); });
    });

    /* ---------- grand bandeau boursier au-dessus du carrefour ---------- */
    var bt = canvasTex(4096, 160), bc = bt.c;
    function drawBig() {
      bc.fillStyle = '#030818'; bc.fillRect(0, 0, 4096, 160); bc.textBaseline = 'middle';
      var items = [['KB COMPAGNY', '30 000 € CA CUMULÉ'], ['VENTES', '500+'], ['MEILLEUR MOIS', '6 000 €'], ['ÉTOILE 3×3', '20 → 5 PARTENARIATS'], ['SCROLL-UP', '5 · 15 · 30 MIN'], ['VISION', '2036']], x = 30;
      for (var r = 0; r < 2; r++) items.forEach(function (it) {
        bc.font = '400 96px ' + DISP; bc.fillStyle = '#FFFFFF'; bc.fillText(it[0], x, 86); x += bc.measureText(it[0]).width + 26;
        bc.fillStyle = '#FFD23F'; bc.fillText('▲ ' + it[1], x, 86); x += bc.measureText('▲ ' + it[1]).width + 80;
      });
      bt.tex.needsUpdate = true;
    }
    drawBig();
    if (document.fonts && document.fonts.load) document.fonts.load('400 96px "Anton"').then(drawBig, function () {});
    bt.tex.wrapS = THREE.RepeatWrapping;
    var bmat = screenMat(bt.tex, 1800, 70, 1.4);
    [[1, -1259.5], [-1, -1122.5]].forEach(function (q) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(2 * TS.X1 * .62, 5.2), bmat);
      m.position.set(q[0] * 0, 40, q[1]); m.rotation.y = q[0] > 0 ? 0 : Math.PI; group.add(m);
    });
    ups.push(function (dt, t) { bmat.uniforms.uOff.value = (t * .02) % 1; });

    group.visible = false;
    return {
      group: group, screens: screens,
      setVisible: function (v) { group.visible = v; },
      update: function (dt, t) { for (var i = 0; i < ups.length; i++) ups[i](dt, t); }
    };
  };
})();
