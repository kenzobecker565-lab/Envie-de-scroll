/* Phase 3 : les hauteurs de la tour KB.
   - L'ascenseur panoramique en verre sur la façade avant (décor de la tour ; le parcours se fait en métro, voir ny-metro.js).
   - Le laboratoire créatif au 56ᵉ étage : un mur d'écrans qui montre mes vraies productions.
   - Le bureau de direction au dernier étage : bois sombre, métal, écrans de mes vrais chiffres.
   - La terrasse du sommet et le monogramme KB en métal doré. */
(function () {
  'use strict';
  var NY = window.NY = window.NY || {};

  // repères partagés avec la mise en scène
  var SKY = NY.SKY = {
    lift: { x: 0, zc: -487.8, w: 5.2, d: 3.8, h: 3.2, base: 52, top: 252 },
    stops: [[10.66, 63], [10.94, 88.2], [11.22, 113.4], [11.5, 138.6], [11.78, 163.8], [12.06, 189], [12.34, 214.2], [12.62, 235.2]],
    lab: { y: 235.2 },
    office: { y: 398 },
    holeLab: [-1.35, 1.35, 235.2, 238.1],
    holeOff: [-1.7, 1.7, 398.0, 401.2]
  };
  var HOLD = .06, START = 10.47;
  function smoother(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
  // hauteur du plancher de la cabine : accélération, arrêt à chaque étage, redémarrage
  SKY.liftY = function (T) {
    var pT = START, pY = SKY.lift.base;
    if (T <= pT) return pY;
    for (var i = 0; i < SKY.stops.length; i++) {
      var s = SKY.stops[i], end = s[0] - HOLD;
      if (T < end) return NY.lerp(pY, s[1], smoother(NY.clamp((T - pT) / (end - pT), 0, 1)));
      if (T < s[0] + HOLD) return s[1];
      pT = s[0] + HOLD; pY = s[1];
    }
    return pY;
  };
  SKY.floor = function (y) { return Math.round(y / 4.2); };

  NY.sky = function (ctx, tower) {
    var THREE = ctx.THREE, scene = ctx.scene, U = ctx.U, C = NY.COMMON;
    var DISP = '"Anton", Impact, sans-serif', BODY = '"Archivo", Helvetica, Arial, sans-serif', MONO = '"JetBrains Mono", Menlo, monospace';
    var SITE = window.SITE || { deals: [] };
    var LF = SKY.lift, LY = SKY.lab.y, OY = SKY.office.y;
    var api = { lift: { y: LF.base, floor: SKY.floor(LF.base), moving: false } };
    var V3 = function (x, y, z) { return new THREE.Vector3(x, y, z); };

    /* ================= matériaux d'intérieur (éclairage analytique) ================= */
    var LIGHT = [
      'uniform vec3 uLp[4]; uniform vec3 uLc[4]; uniform vec4 uStrip; uniform vec3 uStripC;',
      'varying vec3 vW; varying vec3 vN; varying vec2 vUv;',
      'vec3 roomEnv(vec3 R){',
      '  vec3 e = mix(vec3(0.006, 0.01, 0.022), vec3(0.03, 0.05, 0.1), smoothstep(-0.4, 0.5, R.y));',
      '  e += uStripC * 0.9 * pow(max(R.y, 0.0), 10.0);',
      '  e += (uHor * 0.35 + vec3(0.12, 0.2, 0.45) * uNight) * exp(-abs(R.y) * 7.0);',
      '  return e;',
      '}',
      'vec3 roomLight(vec3 p, vec3 n, vec3 V, vec3 alb, float shin, float ks, out vec3 spec){',
      '  vec3 acc = (uMid * 0.25 + uHor * 0.2 + vec3(0.04, 0.07, 0.16) * uNight) * (0.45 + 0.55 * max(n.y, 0.0));',
      '  spec = vec3(0.0);',
      '  for (int i = 0; i < 4; i++) {',
      '    vec3 l = uLp[i] - p; float d2 = dot(l, l); l *= inversesqrt(max(d2, 1e-4));',
      '    float att = 1.0 / (d2 * 0.06 + 1.0);',
      '    acc += uLc[i] * att * max(dot(n, l), 0.0);',
      '    vec3 h = normalize(l + V); spec += uLc[i] * att * pow(max(dot(n, h), 0.0), shin) * ks;',
      '  }',
      '  if (uStrip.z > 0.0) {',
      '    float zl = floor(p.z / uStrip.y + 0.5) * uStrip.y;',
      '    for (int k = -1; k <= 1; k++) {',
      '      vec3 q = vec3(p.x, uStrip.x, zl + float(k) * uStrip.y); vec3 l = q - p; float d2 = dot(l, l); l *= inversesqrt(max(d2, 1e-4));',
      '      float att = uStrip.z / (d2 + 2.0);',
      '      acc += uStripC * att * max(dot(n, l), 0.0);',
      '      vec3 h = normalize(l + V); spec += uStripC * att * pow(max(dot(n, h), 0.0), shin) * ks;',
      '    }',
      '  }',
      '  return alb * acc;',
      '}',
      'float grain(vec2 p){ return fbm3(p); }'
    ].join('\n');
    var IVS = 'varying vec3 vW; varying vec3 vN; varying vec2 vUv; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vUv = uv; gl_Position = projectionMatrix * viewMatrix * w; }';
    var HEAD = 'void main(){ vec3 p = vW; vec3 Vd = normalize(p - cameraPosition); vec3 V = -Vd; vec3 n = normalize(vN); if (dot(n, V) < 0.0) n = -n; vec3 R = reflect(Vd, n); float F = 0.04 + 0.96 * pow(max(1.0 - max(dot(n, V), 0.0), 0.0), 5.0); vec3 sp;\n';
    function room(lights, strip, stripC) {
      var lp = [], lc = [];
      for (var i = 0; i < 4; i++) { var L = lights[i] || [[0, -9999, 0], [0, 0, 0]]; lp.push(V3(L[0][0], L[0][1], L[0][2])); lc.push(V3(L[1][0], L[1][1], L[1][2])); }
      return { uLp: { value: lp }, uLc: { value: lc }, uStrip: { value: new THREE.Vector4(strip[0], strip[1], strip[2], 0) }, uStripC: { value: V3(stripC[0], stripC[1], stripC[2]) } };
    }
    var mats = [];
    function imat(R, body, extra, opts) {
      var m = new THREE.ShaderMaterial(Object.assign({
        uniforms: NY.uni(U, Object.assign({}, R, extra || {})),
        vertexShader: IVS, side: THREE.DoubleSide,
        fragmentShader: C + '\n' + LIGHT + '\n' + (opts && opts.pre || '') + '\n' + HEAD + body + '\n}'
      }, opts && opts.mat || {}));
      mats.push(m); return m;
    }
    var BODY_ = {
      steel: ' vec3 alb = vec3(0.32, 0.36, 0.42) * (0.85 + 0.15 * vnoise(vec2(p.x + p.z, p.y) * vec2(0.6, 40.0)));\n' +
        ' vec3 c = roomLight(p, n, V, alb, 60.0, 0.9, sp) * 0.6 + sp * alb * 2.0 + roomEnv(R) * alb * (0.5 + F);\n' +
        ' gl_FragColor = vec4(applyFog(c, p), 1.0);',
      dark: ' vec3 alb = vec3(0.025, 0.03, 0.045);\n' +
        ' vec3 c = roomLight(p, n, V, alb, 30.0, 0.5, sp) + sp * 0.3 + roomEnv(R) * 0.2 * F;\n' +
        ' gl_FragColor = vec4(applyFog(c, p), 1.0);',
      wood: ' vec2 q = abs(n.y) > 0.5 ? p.xz : (abs(n.x) > 0.5 ? p.zy : p.xy);\n' +
        ' float g = fbm(vec2(q.x * 0.6, q.y * 9.0)) ; float rings = 0.5 + 0.5 * sin(q.y * 38.0 + g * 9.0);\n' +
        ' vec3 alb = mix(vec3(0.05, 0.025, 0.012), vec3(0.12, 0.062, 0.03), g * 0.7 + rings * 0.3);\n' +
        ' vec3 c = roomLight(p, n, V, alb, 90.0, 0.6, sp) + sp * 0.5 + roomEnv(R) * (0.03 + 0.6 * F);\n' +
        ' gl_FragColor = vec4(applyFog(c, p), 1.0);',
      leather: ' vec3 alb = vec3(0.02, 0.018, 0.02) * (0.8 + 0.4 * vnoise(p.xy * 30.0 + p.z * 17.0));\n' +
        ' vec3 c = roomLight(p, n, V, alb, 24.0, 0.4, sp) + sp * 0.25 + roomEnv(R) * 0.15 * F;\n' +
        ' gl_FragColor = vec4(applyFog(c, p), 1.0);',
      gold: ' vec3 alb = vec3(1.0, 0.76, 0.32);\n' +
        ' vec3 c = roomLight(p, n, V, alb, 120.0, 1.2, sp) * 0.25 + sp * alb * 2.2 + roomEnv(R) * alb * 1.4 + alb * vec3(0.9, 0.7, 0.3) * pow(max(R.y, 0.0), 4.0) * 0.8;\n' +
        ' gl_FragColor = vec4(applyFog(c, p), 1.0);',
      // sol du laboratoire : résine noire polie, trame bleue, reflets des écrans
      labFloor: ' vec2 q = p.xz; vec2 g = abs(fract(q / 3.0) - 0.5) * 3.0; float line = 1.0 - smoothstep(0.0, 0.04, min(g.x, g.y));\n' +
        ' vec3 alb = vec3(0.012, 0.016, 0.03);\n' +
        ' vec3 c = roomLight(p, n, V, alb, 200.0, 1.0, sp) + sp * 0.9;\n' +
        ' float wall = exp(-abs(p.z + 512.0) * 0.25) * smoothstep(16.0, 6.0, abs(p.x));\n' +
        ' c += vec3(0.25, 0.45, 1.2) * wall * 0.35 * (0.6 + 0.4 * vnoise(vec2(p.x * 0.6, uTime * 0.3)));\n' +
        ' c += vec3(0.2, 0.36, 1.3) * line * 0.08 + roomEnv(R) * F * 0.9;\n' +
        ' gl_FragColor = vec4(applyFog(c, p), 1.0);',
      // plafond : panneaux sombres et lignes lumineuses
      ceil: ' float zl = abs(fract(p.z / uStrip.y + 0.5) - 0.5) * uStrip.y; float strip = 1.0 - smoothstep(0.06, 0.12, zl);\n' +
        ' vec3 c = vec3(0.01, 0.012, 0.018) + uStripC * strip * 1.6;\n' +
        ' gl_FragColor = vec4(c, 1.0);',
      // plafond du labo : laque noire, fines lignes néon, double halo au-dessus de la console
      labCeil: ' float zl = abs(fract(p.z / 4.0 + 0.5) - 0.5) * 4.0; float strip = 1.0 - smoothstep(0.015, 0.05, zl);\n' +
        ' float d = length(p.xz - vec2(0.0, -505.0)); float halo = exp(-pow((d - 3.4) * 5.0, 2.0)) + 0.45 * exp(-pow((d - 5.6) * 12.0, 2.0));\n' +
        ' vec3 c = vec3(0.008, 0.009, 0.018) + accN(uAcc, 0.4) * strip * 0.6 * smoothstep(9.0, 3.0, abs(p.x) * 0.3) + accN(uAcc, 0.28) * halo;\n' +
        ' gl_FragColor = vec4(c, 1.0);',
      // parquet du bureau : chêne fumé en lames
      oak: ' vec2 q = p.xz; float row = floor(q.y / 0.22); float off = h11(row) * 3.0; float plank = floor((q.x + off) / 1.8);\n' +
        ' float seam = smoothstep(0.0, 0.012, abs(fract(q.y / 0.22) - 0.5) * 0.22 - 0.1) ;\n' +
        ' float g = fbm(vec2((q.x + off) * 1.2, q.y * 18.0) + plank * 7.0);\n' +
        ' vec3 alb = mix(vec3(0.035, 0.02, 0.012), vec3(0.09, 0.05, 0.026), g) * (0.8 + 0.3 * h11(plank + row * 13.0));\n' +
        ' alb *= 0.75 + 0.25 * step(0.012, abs(fract(q.y / 0.22) - 0.5) * 0.22 - 0.098);\n' +
        ' vec3 c = roomLight(p, n, V, alb, 70.0, 0.5, sp) + sp * 0.35 + roomEnv(R) * F * 0.7;\n' +
        ' gl_FragColor = vec4(applyFog(c, p), 1.0);',
      // pierre claire de la terrasse
      stone: ' vec2 q = p.xz; vec2 t = abs(fract(q / vec2(1.2, 0.6)) - 0.5); float seam = smoothstep(0.47, 0.5, max(t.x, t.y));\n' +
        ' vec3 alb = vec3(0.09, 0.095, 0.11) * (0.85 + 0.3 * fbm3(q * 1.7)) * (1.0 - seam * 0.5);\n' +
        ' vec3 c = roomLight(p, n, V, alb, 40.0, 0.4, sp) + sp * 0.3 + roomEnv(R) * F * 0.5;\n' +
        ' gl_FragColor = vec4(applyFog(c, p), 1.0);'
    };
    // verre : presque transparent de face, miroir à l'angle, cadre métallique sur les bords
    function glassMat(R, w, h, frame, tint) {
      return imat(R,
        ' vec2 e = min(vUv, 1.0 - vUv) * vec2(' + w.toFixed(2) + ', ' + h.toFixed(2) + ');\n' +
        ' float fr = 1.0 - step(' + (frame || 0).toFixed(3) + ', min(e.x, e.y));\n' +
        ' if (fr > 0.5) { vec3 alb = vec3(0.3, 0.34, 0.4); vec3 c = roomLight(p, n, V, alb, 60.0, 0.9, sp) * 0.6 + sp * alb * 2.0 + roomEnv(R) * alb; gl_FragColor = vec4(applyFog(c, p), 1.0); return; }\n' +
        ' vec3 env = roomEnv(R) * 1.6 + skyCol(normalize(vec3(R.x, abs(R.y) * 0.6 + 0.05, R.z))) * 0.25;\n' +
        ' float sm = fbm3(p.xy * 2.3 + p.z * 1.7) * 0.05;\n' +
        ' float a = clamp(F * 0.85 + 0.05 + sm, 0.0, 0.92);\n' +
        ' vec3 c = env * (F + 0.12) + vec3(' + (tint || [0.01, 0.03, 0.06]).join(', ') + ');\n' +
        ' gl_FragColor = vec4(c, a);',
        {}, { mat: { transparent: true, depthWrite: false } });
    }
    function box(w, h, d) { return new THREE.BoxGeometry(w, h, d); }
    function mesh(g, m, x, y, z, parent, ry) { var o = new THREE.Mesh(g, m); o.position.set(x, y, z); if (ry) o.rotation.y = ry; (parent || scene).add(o); return o; }

    // panneaux en canevas (écrans, affichage d'étage)
    function canvasTex(w, h) {
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      var tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8; tex.minFilter = THREE.LinearMipmapLinearFilter;
      return { cv: cv, c: cv.getContext('2d'), tex: tex };
    }
    function screenMat(tex, gain) {
      return new THREE.ShaderMaterial({
        uniforms: NY.uni(U, { map: { value: tex }, uGain: { value: gain || 1.4 } }),
        vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: C + '\nuniform sampler2D map; uniform float uGain; varying vec2 vUv; varying vec3 vW;\n' +
          'void main(){ vec3 c = pow(max(texture2D(map, vUv).rgb, 0.0), vec3(2.2)) * uGain; float s = 0.94 + 0.06 * smoothstep(0.0, 0.04, abs(fract(vUv.y * 0.5 - uTime * 0.05) - 0.5)); gl_FragColor = vec4(applyFog(c * s, vW), 1.0); }'
      });
    }
    function cover(c, im, x, y, w, h, fit) {
      var r = fit ? Math.min(w / im.width, h / im.height) : Math.max(w / im.width, h / im.height), iw = im.width * r, ih = im.height * r;
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); c.restore();
    }
    function fitFont(c, s, font, size, maxW) {
      c.font = font.replace('#', size); var w = c.measureText(s).width;
      if (w > maxW) { size *= maxW / w; c.font = font.replace('#', size); }
      return size;
    }
    function loadImg(path, cb) { var im = new Image(); im.decoding = 'async'; im.onload = function () { cb(im); }; im.src = 'img/' + path + '-700.webp'; }
    // contour octogonal (chanfreins de la tour), en retrait de « ins »
    function octo(w, d, c, ins) {
      var x = w / 2 - ins, y = d / 2 - ins, k = c - ins * .41;
      return [[-x + k, -y], [x - k, -y], [x, -y + k], [x, y - k], [x - k, y], [-x + k, y], [-x, y - k], [-x, -y + k]];
    }
    function slab(pts, y0, th, m, cz, parent) {
      var s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath();
      var g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, steps: 1 });
      g.rotateX(-Math.PI / 2); g.translate(0, y0, cz);
      var o = new THREE.Mesh(g, m); (parent || scene).add(o); return o;
    }
    // meneaux et vitrage intérieur le long du contour (reflets sur les vitres)
    function perimeter(pts, y0, h, cz, R, parent, step) {
      var bars = [], gl = glassMat(R, 1, 1, 0, [0.004, 0.01, 0.02]);
      for (var i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[(i + 1) % pts.length];
        var dx = b[0] - a[0], dz = (-b[1]) - (-a[1]), L = Math.sqrt(dx * dx + dz * dz), ang = Math.atan2(dx, dz);
        var pane = new THREE.Mesh(new THREE.PlaneGeometry(L, h), gl);
        pane.position.set((a[0] + b[0]) / 2, y0 + h / 2, cz - (a[1] + b[1]) / 2); pane.rotation.y = ang + Math.PI / 2; parent.add(pane);
        var n = Math.max(1, Math.round(L / (step || 1.5)));
        for (var k = 0; k <= n; k++) {
          var t = k / n, g = box(.16, h, .05), m = new THREE.Matrix4();
          m.makeRotationY(ang); m.setPosition(a[0] + dx * t, y0 + h / 2, cz - a[1] + dz * t);
          bars.push({ g: g, m: m });
        }
      }
      var bm = new THREE.Mesh(NY.merge(bars), imat(R, BODY_.steel)); parent.add(bm);
    }

    /* ================= l'ascenseur panoramique ================= */
    var liftG = new THREE.Group(); liftG.name = 'lift'; scene.add(liftG);
    var cab = new THREE.Group(); liftG.add(cab);
    var RL = room([[[0, 3.05, 0], [1.6, 1.75, 2.0]], [[0, 3.05, 1.2], [1.0, 1.1, 1.3]]], [0, 0, 0, 0], [0.8, 0.9, 1.0]);
    var RLmat = { lp: RL.uLp.value };
    // rails et attaches sur la façade, salle des machines au sommet
    (function shaft() {
      var parts = [], H = LF.top - LF.base, zr = -489.88;
      [-1, 1].forEach(function (sd) {
        var g = box(.22, H, .2); g.translate(sd * (LF.w / 2 + .3), LF.base + H / 2, zr); parts.push({ g: g });
        for (var y = LF.base + 2.1; y < LF.top; y += 4.2) { var b = box(.6, .1, .14); b.translate(sd * (LF.w / 2 + .3), y, zr - .05); parts.push({ g: b }); }
      });
      var mach = box(LF.w + 1.6, 3, 2.4); mach.translate(0, LF.top + 1.5, -489.0); parts.push({ g: mach });
      var Rs = room([[[0, LF.top - 6, -484], [6, 7, 9]]], [0, 0, 0, 0], [0, 0, 0]);
      liftG.add(new THREE.Mesh(NY.merge(parts), imat(Rs, BODY_.steel)));
      // filets lumineux le long des rails
      var glowM = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: C + '\nvarying vec3 vW; void main(){ float k = 0.7 + 0.3 * sin(vW.y * 0.25 - uTime * 2.0); gl_FragColor = vec4(applyFog(accN(uAcc, 0.6) * k * (0.6 + 0.8 * uNight), vW), 1.0); }' });
      [-1, 1].forEach(function (sd) { mesh(box(.05, H, .05), glowM, sd * (LF.w / 2 + .3), LF.base + H / 2, zr + .13, liftG); });
      // palier sur le toit du socle
      var Rp = room([[[0, 55, -486], [4, 4.4, 5]]], [0, 0, 0, 0], [0, 0, 0]);
      mesh(box(LF.w + 2.4, .12, 2.2), imat(Rp, BODY_.dark), 0, LF.base + .06, -484.9, liftG);
      mesh(box(LF.w + 2.4, .03, .06), glowM, 0, LF.base + .13, -483.85, liftG);
    })();
    // cabine (repère local : plancher au centre)
    var CW = LF.w, CD = LF.d, CH = LF.h, hw = CW / 2, hd = CD / 2;
    var cabSteel = imat(RL, BODY_.steel);
    mesh(box(CW + .1, .24, CD + .1), imat(RL,
      ' vec3 alb = vec3(0.03, 0.032, 0.04) * (0.8 + 0.3 * fbm3(p.xz * 3.0));\n' +
      ' vec3 c = roomLight(p, n, V, alb, 160.0, 1.0, sp) + sp * 0.8 + roomEnv(R) * F * 0.8;\n' +
      ' vec2 q = abs(vUv - 0.5) * 2.0; c += vec3(0.4, 0.7, 2.0) * (1.0 - smoothstep(0.0, 0.03, abs(max(q.x, q.y) - 0.93))) * 0.6;\n' +
      ' gl_FragColor = vec4(c, 1.0);'), 0, -.12, 0, cab);
    mesh(box(CW + .1, .3, CD + .1), cabSteel, 0, CH + .15, 0, cab);
    // plafond lumineux
    var ceilLight = new THREE.Mesh(new THREE.PlaneGeometry(CW - .6, CD - .6), new THREE.ShaderMaterial({
      uniforms: U, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      // plafond laqué noir : un anneau lumineux à la couleur du chapitre, une coupole douce et un filet doré
      fragmentShader: 'uniform vec3 uAcc; uniform float uTime; varying vec2 vUv;\n' +
        'vec3 accN(vec3 c, float l){ return c * min(l / max(dot(c, vec3(0.2126, 0.7152, 0.0722)), 1e-3), 6.0); }\n' +
        'void main(){ vec2 q = (vUv - 0.5) * 2.0; vec2 b = max(abs(q) - vec2(0.42, 0.3), 0.0); float rr = length(b);\n' +
        ' float ring = exp(-pow((rr - 0.26) * 26.0, 2.0)); float core = exp(-dot(q, q) * 1.8);\n' +
        ' float fr = max(abs(q.x), abs(q.y)); float trim = exp(-pow((fr - 0.9) * 90.0, 2.0));\n' +
        ' vec3 c = vec3(0.012, 0.012, 0.022) + accN(uAcc, 1.5) * ring * (0.9 + 0.1 * sin(uTime * 2.0)) + vec3(1.05, 0.98, 0.9) * core * 0.55 + vec3(1.3, 0.9, 0.36) * trim * 0.8;\n' +
        ' gl_FragColor = vec4(c, 1.0); }'
    }));
    ceilLight.rotation.x = Math.PI / 2; ceilLight.position.set(0, CH - .005, 0); cab.add(ceilLight);
    // montants d'angle et lisses
    [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]].forEach(function (q) { mesh(box(.12, CH, .12), cabSteel, q[0], CH / 2, q[1], cab); });
    [-1, 1].forEach(function (sd) {
      var rail = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, CD - .4, 8), cabSteel);
      rail.rotation.x = Math.PI / 2; rail.position.set(sd * (hw - .1), 1.0, 0); cab.add(rail);
    });
    // vitrages fixes : côtés, impostes, panneaux à côté des portes
    var DW = 1.25, DH = 2.35;
    var gSide = glassMat(RL, CD, CH, .04);
    [-1, 1].forEach(function (sd) { var g = mesh(new THREE.PlaneGeometry(CD, CH), gSide, sd * hw, CH / 2, 0, cab); g.rotation.y = Math.PI / 2; });
    var sideW = hw - DW, gFix = glassMat(RL, sideW, CH, .04), gTr = glassMat(RL, DW * 2, CH - DH, .04);
    [hd, -hd].forEach(function (zz) {
      [-1, 1].forEach(function (sd) { mesh(new THREE.PlaneGeometry(sideW, CH), gFix, sd * (DW + sideW / 2), CH / 2, zz, cab); });
      mesh(new THREE.PlaneGeometry(DW * 2, CH - DH), gTr, 0, DH + (CH - DH) / 2, zz, cab);
    });
    // portes coulissantes en verre (avant : côté ville, arrière : côté tour)
    var gDoor = glassMat(RL, DW, DH, .05);
    function doorPair(zz, parent, m) {
      var L = mesh(new THREE.PlaneGeometry(DW, DH), m || gDoor, -DW / 2, DH / 2, zz, parent);
      var Rr = mesh(new THREE.PlaneGeometry(DW, DH), m || gDoor, DW / 2, DH / 2, zz, parent);
      return function (k) { L.position.x = -DW / 2 - k * (DW - .08); Rr.position.x = DW / 2 + k * (DW - .08); };
    }
    var frontDoor = doorPair(hd - .03, cab), backDoor = doorPair(-hd + .03, cab);
    // afficheur lumineux des étages (au-dessus de la porte et sur le montant gauche)
    var ind = canvasTex(512, 160), indF = -1, indMove = 0;
    function drawInd(fl, mv) {
      var c = ind.c; c.fillStyle = '#02050D'; c.fillRect(0, 0, 512, 160);
      c.fillStyle = '#FFD23F'; c.font = '400 118px ' + DISP; c.textAlign = 'right'; c.textBaseline = 'middle';
      c.fillText(String(fl), 300, 84);
      c.font = '700 24px ' + MONO; c.textAlign = 'left'; c.fillStyle = '#FF6A4D'; c.fillText('ÉTAGE', 330, 58);
      c.fillStyle = mv ? '#FFD23F' : 'rgba(255,210,63,.3)'; c.beginPath(); c.moveTo(340, 128); c.lineTo(370, 88); c.lineTo(400, 128); c.closePath(); c.fill();
      ind.tex.needsUpdate = true;
    }
    drawInd(SKY.floor(LF.base), false);
    var indMat = screenMat(ind.tex, 1.6);
    var indA = mesh(new THREE.PlaneGeometry(.9, .28), indMat, 0, DH + .42, hd - .06, cab); indA.rotation.y = Math.PI;
    var indB = mesh(new THREE.PlaneGeometry(.62, .2), indMat, -hw + .08, 1.55, hd - .5, cab); indB.rotation.y = Math.PI / 2;
    var indC = mesh(new THREE.PlaneGeometry(.9, .28), indMat, 0, DH + .42, -hd + .06, cab);
    cab.position.set(LF.x, LF.base, LF.zc);
    // traînées de lumière : les feux de la gaine et de la façade défilent quand la cabine file
    var rush = (function () {
      var N = 120, pos = [], sd = [], idx = [], rnd = (function (a) { return function () { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; }; })(77);
      for (var i = 0; i < N; i++) {
        var side = rnd() < .5 ? -1 : 1, near = rnd() < .55;
        var x = near ? side * (1.1 + rnd() * 3.2) : (rnd() * 2 - 1) * 11;
        var z = near ? hd + .5 + rnd() * 2.5 : hd + 3 + rnd() * 10;
        var w = near ? .025 + rnd() * .03 : .07 + rnd() * .1, ph = rnd() * 40, warm = rnd() < .22 ? 1 : 0;
        [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].forEach(function (c) { pos.push(c[0], c[1], 0); sd.push(x, z, ph, w + warm * 10); });
        var b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('aS', new THREE.Float32BufferAttribute(sd, 4));
      g.setIndex(idx);
      var uY = { value: 0 }, uSpd = { value: 0 };
      var m = new THREE.Mesh(g, new THREE.ShaderMaterial({
        uniforms: { uY: uY, uSpd: uSpd, uAcc: U.uAcc, uAcc2: U.uAcc2 }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        vertexShader: 'attribute vec4 aS; uniform float uY, uSpd; varying vec2 vQ; varying float vA, vW;\n' +
          'void main(){ float R = 40.0; float yy = mod(aS.z - uY * 1.0, R) - R * 0.5;\n' +
          ' float len = 0.25 + uSpd * 7.0; float wd = mod(aS.w, 10.0); vW = step(9.0, aS.w);\n' +
          ' vec3 p = vec3(aS.x + position.x * wd, 1.6 + yy + position.y * len, aS.y);\n' +
          ' vQ = position.xy; vA = uSpd * (1.0 - smoothstep(R * 0.28, R * 0.5, abs(yy)));\n' +
          ' gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
        fragmentShader: 'uniform vec3 uAcc, uAcc2; varying vec2 vQ; varying float vA, vW;\n' +
          'void main(){ float a = (1.0 - abs(vQ.x) * 2.0) * (1.0 - smoothstep(0.3, 0.5, abs(vQ.y))) * (0.25 + 0.75 * (0.5 - vQ.y));\n' +
          ' vec3 c = mix(uAcc, uAcc2, vW); c *= min(1.0 / max(dot(c, vec3(0.2126, 0.7152, 0.0722)), 1e-3), 6.0);\n' +
          ' gl_FragColor = vec4(c * clamp(a, 0.0, 1.0) * vA * 1.5, 1.0); }'
      }));
      m.frustumCulled = false; m.renderOrder = 6; m.visible = false; cab.add(m);
      return { m: m, uY: uY, uSpd: uSpd };
    })();

    /* ================= le laboratoire créatif (56ᵉ étage) ================= */
    var labG = new THREE.Group(); labG.name = 'lab'; scene.add(labG);
    var RLab = room([[[0, LY + 3.2, -512], [2.4, 3.6, 8.0]], [[0, LY + 2.2, -505], [1.4, 2.0, 3.6]], [[-14, LY + 3, -500], [1.2, 1.6, 3]], [[14, LY + 3, -500], [1.2, 1.6, 3]]], [LY + 3.98, 4, 9, 0], [0.75, 0.85, 1.0]);
    var labPts = octo(68, 48, 7, .35);
    slab(labPts, LY - .3, .3, imat(RLab, BODY_.labFloor), -514, labG);
    slab(labPts, LY + 4.0, .3, imat(RLab, BODY_.labCeil), -514, labG);
    perimeter(labPts, LY, 4.0, -514, RLab, labG);
    // portes vitrées de l'immeuble face à l'ascenseur
    var labDoor;
    var labDoorG = new THREE.Group(); labG.add(labDoorG); labDoorG.position.set(0, LY, -490.12);
    (function () { // replace the doors in the group
      var a = new THREE.Mesh(new THREE.PlaneGeometry(DW, DH), glassMat(RLab, DW, DH, .05)), b = a.clone();
      a.position.set(-DW / 2, DH / 2, 0); b.position.set(DW / 2, DH / 2, 0); labDoorG.add(a); labDoorG.add(b);
      labDoor = function (k) { a.position.x = -DW / 2 - k * (DW - .08); b.position.x = DW / 2 + k * (DW - .08); };
    })();
    // mur d'écrans en arc : mes vraies productions
    var PROD = [
      { k: 'Développement d’applications', p: 'Scroll-Up', img: 'scroll_up/01-dessin-piano-ecriture-trois-ecrans-scroll-up' },
      { k: 'Création de sites internet', p: 'Ce portfolio', img: 'ambiance/portfolio-site' },
      { k: 'Conception de logos', p: 'Scroll-Up', img: 'scroll_up/02-logo-scroll-up-ruban-ascendant-et-icone', fit: 1, bg: '#F4F1FF' },
      { k: 'Motion design', p: 'Ce portfolio', img: 'ambiance/portfolio-3d' },
      { k: 'Automatisation de documents', p: 'Flunch · prototype, données fictives', plan: 1 },
      { k: 'Visuels commerciaux', p: 'KB Compagny', img: 'kb_compagny/05-pantalon-taupe-ample-sur-mocassins', fit: 1, bg: '#E9E4DC' },
      { k: 'Présentations professionnelles', p: 'Scroll-Up', img: 'scroll_up/10-scroll-up-04' }
    ];
    SKY.PROD = PROD;
    function planCanvas(c, x, y, w, h) {
      c.fillStyle = '#FF4B2B'; c.fillRect(x, y, w, h);
      var days = ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'], rows = 5, cw = (w - 120) / 7, rh = (h - 70) / rows;
      c.font = '700 20px ' + MONO; c.fillStyle = '#FFF'; c.textAlign = 'center'; c.textBaseline = 'middle';
      days.forEach(function (s, i) { c.fillText(s, x + 120 + cw * (i + .5), y + 36); });
      var rnd = NY.rng(7);
      for (var r = 0; r < rows; r++) {
        c.textAlign = 'left'; c.fillStyle = '#FFF'; c.fillText('EMPL. ' + String.fromCharCode(65 + r), x + 14, y + 70 + rh * (r + .5));
        for (var k = 0; k < 7; k++) {
          var v = rnd(), cx = x + 120 + cw * k + 5, cy = y + 70 + rh * r + 5;
          c.fillStyle = v < .38 ? '#FFD9A0' : v < .7 ? 'rgba(255,255,255,.92)' : 'rgba(0,0,0,.2)'; c.fillRect(cx, cy, cw - 10, rh - 10);
          if (v < .7) { c.fillStyle = '#7A1606'; c.textAlign = 'center'; c.fillText(v < .38 ? 'AC' : 'CA', cx + (cw - 10) / 2, cy + (rh - 10) / 2); c.textAlign = 'left'; }
        }
      }
    }
    function prodScreen(d, i) {
      var T = canvasTex(1024, 576), c = T.c;
      function draw(im) {
        c.fillStyle = d.bg || '#08081C'; c.fillRect(0, 0, 1024, 576);
        if (d.plan) planCanvas(c, 40, 40, 944, 420);
        else if (im) { if (d.fit) { c.fillStyle = d.bg; c.fillRect(0, 0, 1024, 490); cover(c, im, 0, 0, 1024, 490, 1); } else cover(c, im, 0, 0, 1024, 490); }
        c.fillStyle = '#08081C'; c.fillRect(0, 490, 1024, 86);
        c.fillStyle = '#FFD23F'; c.fillRect(0, 490, 10, 86);
        c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#FFFFFF';
        fitFont(c, d.k.toUpperCase(), '400 #px ' + DISP, 40, 620); c.fillText(d.k.toUpperCase(), 32, 534);
        c.fillStyle = '#2ED3E6'; c.textAlign = 'right'; fitFont(c, d.p.toUpperCase(), '700 #px ' + MONO, 20, 340); c.fillText(d.p.toUpperCase(), 1000, 534);
        T.tex.needsUpdate = true;
      }
      draw(null); if (d.img) loadImg(d.img, draw);
      return T;
    }
    var arcR = 15, arcC = V3(0, 0, -497), scrW = 5.4, scrH = scrW * 576 / 1024;
    var bezel = imat(RLab, BODY_.dark);
    var angs = [-.84, -.56, -.28, 0, .28, .56, .84];
    // l'écran du résultat montré dans le fil (page) s'allume, les autres baissent
    var scr = [], pick = -1;
    SKY.labPick = function (i) { pick = i; };
    PROD.forEach(function (d, i) {
      var a = angs[i], T = prodScreen(d, i);
      var x = arcC.x + Math.sin(a) * arcR, z = arcC.z - Math.cos(a) * arcR;
      var s = mesh(new THREE.PlaneGeometry(scrW, scrH), screenMat(T.tex, 1.25), x, LY + .55 + scrH / 2, z, labG); s.rotation.y = -a; scr.push(s.material.uniforms.uGain);
      var b = mesh(box(scrW + .14, scrH + .14, .08), bezel, x + Math.sin(a) * .06, LY + .55 + scrH / 2, z - Math.cos(a) * .06, labG); b.rotation.y = -a;
    });
    // console centrale et sculpture lumineuse
    mesh(box(7.5, .82, 1.3), imat(RLab, BODY_.dark), 0, LY + .41, -505, labG);
    var edgeM = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main(){ gl_FragColor = vec4(1.6, 0.7, 3.2, 1.0); }' });
    mesh(box(7.52, .03, 1.32), edgeM, 0, LY + .83, -505, labG);
    var holo = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.0, 1)), new THREE.LineBasicMaterial({ color: new THREE.Color(1.5, 0.75, 3.0) }));
    holo.position.set(0, LY + 2.05, -505); labG.add(holo);
    var holo2 = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(.45, 0)), new THREE.LineBasicMaterial({ color: new THREE.Color(2.2, 3.0, .45) }));
    holo2.position.copy(holo.position); labG.add(holo2);
    // trois anneaux holographiques en orbite autour de la sculpture
    var ringM = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: C + '\nvarying vec2 vUv; void main(){ float d = step(0.55, fract(vUv.x * 36.0 + uTime * 0.4)); gl_FragColor = vec4(accN(uAcc, 0.7) * (0.3 + 0.7 * d), 1.0); }'
    });
    var holoRings = [1.25, 1.45, 1.65].map(function (r, i) {
      var m = new THREE.Mesh(new THREE.TorusGeometry(r, .012 + i * .004, 6, 96), ringM);
      m.position.copy(holo.position); labG.add(m); return m;
    });
    // néons verticaux au mur, à la couleur du chapitre
    var neonM = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: C + '\nvarying float vY; void main(){ gl_FragColor = vec4(accN(uAcc, 1.6) * (0.7 + 0.3 * sin(vY * 3.0 + uTime)), 1.0); }' });
    [-30, -24, -18, 18, 24, 30].forEach(function (x) { mesh(box(.07, 3.4, .07), neonM, x, LY + 2.0, -537.4, labG); });
    [-526, -518, -510, -502].forEach(function (z) { [-1, 1].forEach(function (sd) { mesh(box(.07, 3.4, .07), neonM, sd * 33.4, LY + 2.0, z, labG); }); });
    var beam = mesh(new THREE.CylinderGeometry(.9, .25, 1.15, 24, 1, true), new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uTime; varying vec2 vUv; void main(){ float a = (1.0 - vUv.y) * 0.0 + vUv.y * 0.0 + (1.0 - vUv.y) * 0.35; a *= 0.7 + 0.3 * sin(vUv.x * 60.0 + uTime * 3.0); gl_FragColor = vec4(vec3(0.3, 0.55, 1.6) * a, 1.0); }'
    }), 0, LY + 1.4, -505, labG);

    /* ================= le bureau de direction (dernier étage) ================= */
    var offG = new THREE.Group(); offG.name = 'office'; scene.add(offG);
    var ROff = room([[[0, OY + 1.4, -513.6], [3.4, 2.2, 1.1]], [[0, OY + 2.6, -523.8], [1.2, 2.2, 5.0]], [[-10, OY + 3.6, -512], [1.6, 1.4, 1.1]], [[8, OY + 3.6, -508], [1.4, 1.3, 1.1]]], [OY + 5.18, 3.2, 5, 0], [0.95, 0.88, 0.76]);
    var offPts = octo(34, 24, 4, .3);
    slab(offPts, OY - .3, .38, imat(ROff, BODY_.oak), -514, offG);
    slab(offPts, OY + 5.2, .3, imat(ROff, BODY_.ceil), -514, offG);
    perimeter(offPts, OY + .08, 5.12, -514, ROff, offG, 1.6);
    var wood = imat(ROff, BODY_.wood), steel = imat(ROff, BODY_.steel), leather = imat(ROff, BODY_.leather), dark = imat(ROff, BODY_.dark), gold = imat(ROff, BODY_.gold);
    // tapis
    mesh(box(9, .02, 6.2), imat(ROff, ' vec2 q = abs(p.xz - vec2(0.0, -513.5)) ; float b = step(4.2, q.x) + step(2.8, q.y); vec3 alb = mix(vec3(0.02, 0.025, 0.05), vec3(0.06, 0.05, 0.035), clamp(b, 0.0, 1.0)) * (0.85 + 0.3 * vnoise(p.xz * 40.0));\n vec3 c = roomLight(p, n, V, alb, 8.0, 0.1, sp);\n gl_FragColor = vec4(applyFog(c, p), 1.0);'), 0, OY + .09, -513.5, offG);
    // grand bureau en bois sombre sur piètement en acier
    var DZ = -513.6;
    mesh(box(3.9, .09, 1.75), wood, 0, OY + .78, DZ, offG);
    [-1, 1].forEach(function (sd) { mesh(box(.09, .73, 1.55), steel, sd * 1.72, OY + .37, DZ, offG); });
    mesh(box(3.3, .55, .04), wood, 0, OY + .45, DZ + .7, offG);
    mesh(box(3.9, .015, .03), gold, 0, OY + .83, DZ + .87, offG);
    // plaque nominative et lampe en laiton
    var nameT = canvasTex(512, 96); (function () { var c = nameT.c; c.fillStyle = '#1a1206'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#FFD23F'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitFont(c, 'KENZO BECKER', '400 #px ' + DISP, 58, 470); c.fillText('KENZO BECKER', 256, 50); nameT.tex.needsUpdate = true; })();
    var plate = mesh(new THREE.PlaneGeometry(.62, .115), screenMat(nameT.tex, 1.0), 0, OY + .9, DZ + .42, offG); plate.rotation.x = -.35;
    mesh(box(.66, .02, .16), gold, 0, OY + .835, DZ + .44, offG);
    mesh(new THREE.CylinderGeometry(.012, .012, .5, 8), gold, -1.45, OY + 1.08, DZ - .45, offG);
    mesh(new THREE.CylinderGeometry(.08, .1, .03, 16), gold, -1.45, OY + .84, DZ - .45, offG);
    var shade = mesh(new THREE.CylinderGeometry(.09, .2, .2, 20, 1, true), gold, -1.45, OY + 1.36, DZ - .45, offG);
    mesh(new THREE.CircleGeometry(.19, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3, 1.6), side: THREE.DoubleSide }), -1.45, OY + 1.265, DZ - .45, offG).rotation.x = Math.PI / 2;
    // écrans du bureau (dos tourné) et clavier
    [-.55, .55].forEach(function (x) { var s = mesh(box(.78, .46, .03), dark, x, OY + 1.16, DZ - .35, offG); s.rotation.y = x > 0 ? .18 : -.18; mesh(box(.04, .3, .04), steel, x, OY + .95, DZ - .4, offG); });
    // fauteuil en cuir
    var chair = new THREE.Group(); offG.add(chair); chair.position.set(0, OY, DZ - 1.35);
    mesh(box(.68, .12, .62), leather, 0, .5, 0, chair); mesh(box(.68, .86, .1), leather, 0, 1.0, -.3, chair);
    [-1, 1].forEach(function (sd) { mesh(box(.06, .26, .5), steel, sd * .36, .64, 0, chair); });
    mesh(new THREE.CylinderGeometry(.04, .04, .42, 8), steel, 0, .24, 0, chair); mesh(new THREE.CylinderGeometry(.34, .34, .03, 16), steel, 0, .03, 0, chair);
    // mur d'écrans : ma façon de travailler (les chiffres restent dans le hall)
    var KP = [
      { t: 'KB COMPAGNY · MA MÉTHODE', flow: ['ACHETER', 'FIXER', 'REVENDRE'], fl: ['EN VOLUME', 'MES PRIX', 'EN LIGNE'], c: '#FF6A4D' },
      { t: 'TABLEAU DE BORD · EXCEL', v: 'VENTES · MARGES', s: 'Pour décider quels articles racheter', c: '#FFD23F' },
      { t: 'ANNONCES · AVEC L’IA', v: 'TENDANCES', s: 'Visuels et textes adaptés aux acheteurs', c: '#FFD23F' },
      { t: 'ÉTOILE DE CHARLEVILLE 3×3', flow: ['PROSPECTER', 'PRÉSENTER', 'CONVAINCRE'], fl: ['LES ENTREPRISES', 'LE PROJET', 'LES PARTENAIRES'], c: '#FF6A4D' }
    ];
    function kpiScreen(d) {
      var T = canvasTex(1024, 600), c = T.c;
      c.fillStyle = '#030814'; c.fillRect(0, 0, 1024, 600);
      c.strokeStyle = 'rgba(76,125,255,.14)'; c.lineWidth = 1;
      for (var x = 0; x < 1024; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 600); c.stroke(); }
      for (var y = 0; y < 600; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); }
      c.fillStyle = '#FFB23D'; c.fillRect(0, 0, 1024, 6);
      c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#D8C3A4'; fitFont(c, d.t, '700 #px ' + MONO, 30, 940); c.fillText(d.t, 42, 60);
      if (d.v) {
        c.fillStyle = d.c; fitFont(c, d.v, '400 #px ' + DISP, 250, 940); c.fillText(d.v, 38, 290);
        c.fillStyle = '#FFFFFF'; fitFont(c, d.s.toUpperCase(), '700 #px ' + MONO, 26, 940); c.fillText(d.s.toUpperCase(), 42, 500);
      } else {
        var n = d.flow.length, w = 940 / n;
        d.flow.forEach(function (v, i) {
          var x0 = 42 + w * i;
          c.fillStyle = i === n - 1 ? '#FFD23F' : '#FFFFFF'; c.textAlign = 'left'; fitFont(c, v, '400 #px ' + DISP, 170, w - 70); c.fillText(v, x0, 280);
          c.fillStyle = '#D8C3A4'; fitFont(c, d.fl[i], '700 #px ' + MONO, 24, w - 40); c.fillText(d.fl[i], x0 + 4, 420);
          if (i < n - 1) { c.fillStyle = d.c; c.beginPath(); var ax = x0 + w - 50; c.moveTo(ax, 260); c.lineTo(ax + 30, 280); c.lineTo(ax, 300); c.closePath(); c.fill(); }
        });
      }
      c.fillStyle = 'rgba(76,125,255,.5)'; c.fillRect(42, 556, 940, 2);
      T.tex.needsUpdate = true; return T;
    }
    var WZ = -524.6;
    mesh(box(15.5, 4.4, .25), dark, 0, OY + 2.4, WZ - .2, offG);
    [[-5.1, OY + 3.3], [0, OY + 3.3], [5.1, OY + 3.3], [0, OY + 1.25]].forEach(function (q, i) {
      var T = kpiScreen(KP[i]), w = i === 3 ? 4.0 : 4.6, h = w * 600 / 1024;
      if (i === 3) { q = [5.1, OY + 1.3]; }
      mesh(new THREE.PlaneGeometry(w, h), screenMat(T.tex, 1.2), q[0], q[1], WZ - .05, offG);
    });
    // KB sur le mur d'écrans (en bas à gauche) et crédence en acier
    mesh(box(9.5, .7, .55), wood, -2.6, OY + .35, WZ + .15, offG);
    mesh(box(9.52, .02, .57), gold, -2.6, OY + .71, WZ + .15, offG);
    // table de réunion et chaises
    var TX = -10, TZ = -512;
    mesh(new THREE.CylinderGeometry(1.5, 1.5, .07, 40), wood, TX, OY + .76, TZ, offG);
    mesh(new THREE.CylinderGeometry(.12, .45, .72, 16), steel, TX, OY + .36, TZ, offG);
    for (var ci = 0; ci < 4; ci++) {
      var a = ci * Math.PI / 2 + Math.PI / 4, ch = new THREE.Group(); offG.add(ch);
      ch.position.set(TX + Math.cos(a) * 2.05, OY, TZ + Math.sin(a) * 2.05); ch.rotation.y = -a - Math.PI / 2;
      mesh(box(.55, .1, .52), leather, 0, .47, 0, ch); mesh(box(.55, .55, .08), leather, 0, .78, -.25, ch);
      mesh(new THREE.CylinderGeometry(.03, .03, .42, 6), steel, 0, .23, 0, ch);
    }
    // bibliothèque en acier côté droit
    var shelfX = 15.2;
    for (var sy = 0; sy < 5; sy++) mesh(box(.42, .04, 6), steel, shelfX, OY + .4 + sy * .9, -514, offG);
    [-517, -511].forEach(function (z) { mesh(box(.42, 4.0, .05), steel, shelfX, OY + 2.0, z, offG); });
    var bk = NY.rng(5), books = [];
    for (var s2 = 0; s2 < 5; s2++) for (var bz = -516.8; bz < -511.4;) {
      var bw = .05 + bk() * .06, bh = .5 + bk() * .28; if (bk() < .18) { bz += .3; continue; }
      var g = box(.3, bh, bw); g.translate(shelfX, OY + .42 + s2 * .9 + bh / 2, bz); books.push({ g: g }); bz += bw + .01;
    }
    offG.add(new THREE.Mesh(NY.merge(books), imat(ROff, ' vec3 alb = mix(vec3(0.03, 0.04, 0.09), vec3(0.09, 0.07, 0.04), step(0.6, h21(floor(vec2(p.z * 14.0, p.y)))));\n vec3 c = roomLight(p, n, V, alb, 10.0, 0.1, sp);\n gl_FragColor = vec4(applyFog(c, p), 1.0);')));
    // portes vitrées vers la terrasse
    var offDoorG = new THREE.Group(); offG.add(offDoorG); offDoorG.position.set(0, OY + .08, -502.15);
    var offDoor = (function () {
      var w = 1.7, h = 3.1, m = glassMat(ROff, w, h, .06), a = mesh(new THREE.PlaneGeometry(w, h), m, -w / 2, h / 2, 0, offDoorG), b = mesh(new THREE.PlaneGeometry(w, h), m, w / 2, h / 2, 0, offDoorG);
      return function (k) { a.position.x = -w / 2 - k * (w - .1); b.position.x = w / 2 + k * (w - .1); };
    })();

    /* ================= la terrasse du sommet ================= */
    var deckG = new THREE.Group(); deckG.name = 'deck'; scene.add(deckG);
    var RD = room([[[0, OY + 3, -503], [1.6, 1.5, 1.2]], [[-20, OY + .3, -488], [0.5, 0.9, 2.2]], [[20, OY + .3, -488], [0.5, 0.9, 2.2]], [[0, OY + .3, -487], [0.6, 0.9, 2.0]]], [0, 0, 0, 0], [0, 0, 0]);
    var DK = { x: 24, z0: -502, z1: -487 };
    mesh(box(DK.x * 2, .5, DK.z1 - DK.z0), imat(RD, BODY_.stone), 0, OY + .12 - .25, (DK.z0 + DK.z1) / 2, deckG);
    var rimM = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main(){ gl_FragColor = vec4(2.4, 1.8, 0.5, 1.0); }' });
    mesh(box(DK.x * 2, .04, .06), rimM, 0, OY + .14, DK.z1 - .1, deckG);
    var gB = glassMat(RD, 1, 1.15, 0, [0.006, 0.014, 0.03]);
    var bal = mesh(new THREE.PlaneGeometry(DK.x * 2, 1.15), gB, 0, OY + .12 + .575, DK.z1, deckG);
    [-1, 1].forEach(function (sd) { var g = mesh(new THREE.PlaneGeometry(DK.z1 - DK.z0 - 4, 1.15), gB, sd * DK.x, OY + .12 + .575, (DK.z0 + 4 + DK.z1) / 2, deckG); g.rotation.y = Math.PI / 2; });
    var rs = imat(RD, BODY_.steel);
    mesh(box(DK.x * 2, .05, .07), rs, 0, OY + 1.3, DK.z1, deckG);
    [-1, 1].forEach(function (sd) { mesh(box(.07, .05, DK.z1 - DK.z0 - 4), rs, sd * DK.x, OY + 1.3, (DK.z0 + 4 + DK.z1) / 2, deckG); });

    /* ================= monogramme KB en métal doré ================= */
    var kbCv = document.createElement('canvas'); kbCv.width = kbCv.height = 512;
    var kbTex = new THREE.CanvasTexture(kbCv); kbTex.anisotropy = 8;
    function drawKB() { var c = kbCv.getContext('2d'); c.clearRect(0, 0, 512, 512); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '400 380px ' + DISP; if (c.letterSpacing !== undefined) c.letterSpacing = '14px'; c.fillText('KB', 262, 276); kbTex.needsUpdate = true; }
    drawKB(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawKB);
    var goldK = { value: 0 };
    var kbMat = new THREE.ShaderMaterial({
      uniforms: NY.uni(U, { map: { value: kbTex }, uOn: goldK, uPx: { value: new THREE.Vector2(1 / 512, 1 / 512) } }), transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: C + '\nuniform sampler2D map; uniform float uOn; uniform vec2 uPx; varying vec2 vUv; varying vec3 vW;\n' +
        'void main(){ float a = texture2D(map, vUv).a;\n' +
        ' float ax = texture2D(map, vUv + vec2(uPx.x * 3.0, 0.0)).a - texture2D(map, vUv - vec2(uPx.x * 3.0, 0.0)).a;\n' +
        ' float ay = texture2D(map, vUv + vec2(0.0, uPx.y * 3.0)).a - texture2D(map, vUv - vec2(0.0, uPx.y * 3.0)).a;\n' +
        ' vec3 n = normalize(vec3(-ax * 1.8, -ay * 1.8, 1.0)); vec3 V = normalize(vW - cameraPosition); vec3 R = reflect(V, n);\n' +
        ' vec3 env = mix(vec3(0.05, 0.03, 0.01), vec3(1.6, 1.15, 0.5), smoothstep(-0.3, 0.6, R.y)) + vec3(2.4, 1.9, 1.0) * pow(max(1.0 - abs(R.y - 0.2) * 6.0, 0.0), 4.0);\n' +
        ' float on = smoothstep(vUv.y - 0.15, vUv.y + 0.02, uOn * 1.2);\n' +
        ' float sw = exp(-(((vUv.x + vUv.y * 0.6 - uOn * 2.2 + 0.3) * 5.0) * ((vUv.x + vUv.y * 0.6 - uOn * 2.2 + 0.3) * 5.0)));\n' +
        ' vec3 col = vec3(1.0, 0.78, 0.32) * env * 0.9 + vec3(1.0, 0.8, 0.35) * 0.7 + vec3(3.0, 2.4, 1.2) * sw;\n' +
        ' float A = a * on; gl_FragColor = vec4(applyFog(col, vW) * A, A); }'
    });
    kbMat.blending = THREE.CustomBlending; kbMat.blendSrc = THREE.OneFactor; kbMat.blendDst = THREE.OneMinusSrcAlphaFactor;
    var kb = mesh(new THREE.PlaneGeometry(17, 17), kbMat, 0, 417, -501.5, scene); kb.renderOrder = 4;
    var kbHalo = mesh(new THREE.PlaneGeometry(40, 30), new THREE.ShaderMaterial({
      uniforms: { uOn: goldK }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uOn; varying vec2 vUv; void main(){ vec2 q = (vUv - 0.5) * vec2(1.4, 1.9); float a = exp(-dot(q, q) * 3.0) * 0.32 * smoothstep(0.0, 1.0, uOn); gl_FragColor = vec4(vec3(1.0, 0.72, 0.25) * a, 1.0); }'
    }), 0, 417, -501.7, scene);
    kbHalo.renderOrder = 3;

    /* ================= animation ================= */
    var hole = tower.holes;
    if (hole) { hole.a.value.set(SKY.holeLab[0], SKY.holeLab[1], SKY.holeLab[2], SKY.holeLab[3]); hole.b.value.set(SKY.holeOff[0], SKY.holeOff[1], SKY.holeOff[2], SKY.holeOff[3]); }
    api.update = function (dt, t, T, sg) {
      // cabine : en bas avant la montée, au 56ᵉ ensuite
      // le parcours se fait en métro : la cabine attend au 56ᵉ pour l'arrivée au labo
      var y = sg < 3 ? LF.base : sg === 3 ? (T >= 12.7 ? LY : LF.base) : LY;
      var moving = Math.abs(y - api.lift.y) > .002;
      api.lift.y = y; api.lift.moving = moving; api.lift.floor = SKY.floor(y);
      cab.position.y = y;
      // vitesse réelle (m/s) : nourrit les traînées de lumière
      var vNow = dt > 0 ? (y - (api.lift._py == null ? y : api.lift._py)) / dt : 0; api.lift._py = y; if (Math.abs(vNow) > 250) { vNow = 0; api.lift.vel = 0; }
      api.lift.vel = (api.lift.vel || 0) + (vNow - (api.lift.vel || 0)) * (1 - Math.exp(-dt * 10));
      var rs = sg === 3 ? NY.clamp(Math.abs(api.lift.vel) / 28, 0, 1) : 0;
      rush.uSpd.value = rs; rush.uY.value = y; rush.m.visible = rs > .01;
      var l0 = RL.uLp.value; l0[0].set(LF.x, y + 3.05, LF.zc); l0[1].set(LF.x, y + 3.05, LF.zc + 1.2);
      if (api.lift.floor !== indF || (moving ? 1 : 0) !== indMove) { indF = api.lift.floor; indMove = moving ? 1 : 0; drawInd(indF, moving); }
      frontDoor(sg === 3 ? 1 - NY.smooth(10.36, 10.46, T) : sg < 3 ? 1 : 0);
      var bk2 = sg === 3 && T >= 12.7 ? 1 : 0;
      backDoor(bk2); labDoor(bk2);
      var labOn = sg === 3 && T > 12.6;
      labG.visible = labOn; offG.visible = sg === 4; deckG.visible = sg === 4;
      if (hole) hole.on.value = (labOn || sg === 4) ? 1 : 0;
      if (labOn) scr.forEach(function (g, i) { var w = pick < 0 ? 1.25 : i === pick ? 1.9 : .8; g.value += (w - g.value) * .08; });
      if (labOn) { holo.rotation.y = t * .35; holo.rotation.x = t * .17; holo2.rotation.y = -t * .8; holo2.position.y = LY + 2.05 + Math.sin(t * 1.3) * .06; holoRings.forEach(function (m, i) { m.rotation.x = Math.PI / 2 + Math.sin(t * .5 + i * 2.1) * .3; m.rotation.y = t * (.3 + i * .15) * (i % 2 ? -1 : 1); }); }
      offDoor(sg === 4 ? NY.smooth(14.9, 15.04, T) : 0);
      goldK.value = sg === 4 ? NY.smooth(15.5, 15.8, T) : 0;
      kb.visible = kbHalo.visible = goldK.value > 0;
      if (tower.monoFront) tower.monoFront.visible = goldK.value < .5;
      if (hole) hole.lat.value = 1 - goldK.value * .62;
    };
    return api;
  };
})();
