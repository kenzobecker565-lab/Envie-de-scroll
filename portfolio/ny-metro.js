/* Parcours : la ligne KB, un métro sous la ville.
   Une station par étape, du bac à aujourd'hui, terminus « Labo IA » (le 56ᵉ étage).
   La caméra est à l'avant de la rame : les lampes du tunnel défilent, la rame freine à chaque
   station et le regard se tourne vers le panneau en mosaïque de l'étape. */
(function () {
  'use strict';
  var NY = window.NY = window.NY || {};

  // y : niveau des voies ; z0 : station de départ ; gap : distance entre deux stations
  // half : demi-longueur d'une station ; W : demi-largeur d'une station ; TW / TH : section du tunnel
  var M = NY.METRO = {
    y: -160, z0: -200, gap: 140, n: 9, half: 30, W: 8, H: 6.4, TW: 3.6, TH: 5.2,
    START: 10.47, MT: 12.74, STOP: 8,
    stops: [10.66, 10.94, 11.22, 11.5, 11.78, 12.06, 12.34, 12.62]
  };
  var HOLD = .06;
  M.zs = function (s) { return M.z0 - s * M.gap; };
  M.stopZ = function (s) { return M.zs(s) + M.STOP; };
  // côté du panneau principal : à l'opposé de la fiche du parcours (fiches impaires à gauche)
  M.side = function (s) { return s === 0 || s === 8 ? 1 : (s % 2 ? -1 : 1); };
  function smoother(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
  // position de la rame : départ en douceur, arrêt à chaque station, redémarrage
  M.zAt = function (T) {
    var pT = M.START, pZ = M.stopZ(0);
    if (T <= pT) return pZ;
    for (var i = 0; i < M.stops.length; i++) {
      var s = M.stops[i], end = s - HOLD, z = M.stopZ(i + 1);
      if (T < end) return NY.lerp(pZ, z, smoother(NY.clamp((T - pT) / (end - pT), 0, 1)));
      if (T < s + HOLD) return z;
      pT = s + HOLD; pZ = z;
    }
    return pZ;
  };
  M.station = function (T) {
    var k = 0; while (k < M.stops.length && T > M.stops[k] - .14) k++;
    return k;
  };
  M.pose = function (T, out) {
    var z = M.zAt(T), Y = M.y;
    var s = NY.clamp(Math.round((M.z0 + M.STOP - z) / M.gap), 0, 8), sd = M.side(s);
    var w = 1 - NY.smooth(2, 30, Math.abs(z - M.stopZ(s)));
    // écran portrait : la fiche occupe le bas, le panneau de la station se cale dans le haut du cadre
    var port = typeof innerWidth !== 'undefined' && innerWidth < innerHeight;
    var k = w * (port ? .94 : .72);
    var fx = 0, fy = Y + 2.1, fz = z - 30;
    var gx = sd * (M.W - .1), gy = Y + (port ? .4 : 3.1), gz = M.zs(s) - 4;
    out.p[0] = sd * w * .8; out.p[1] = Y + 2.35; out.p[2] = z;
    out.l[0] = NY.lerp(fx, gx, k); out.l[1] = NY.lerp(fy, gy, k); out.l[2] = NY.lerp(fz, gz, k);
    out.f = port ? 64 : 58 - w * 4;
    // départ : on descend sur le quai puis on se cale à l'avant de la rame
    if (T < M.START) { var e = NY.smooth(10.0, M.START, T); out.p[1] += (1 - e) * 1.6; out.p[2] += (1 - e) * 9; out.p[0] += (1 - e) * 1.2; }
    return out;
  };

  NY.metro = function (ctx) {
    var THREE = ctx.THREE, scene = ctx.scene, U = ctx.U, C = NY.COMMON;
    var DISP = '"Anton", Impact, sans-serif', MONO = '"JetBrains Mono", Menlo, monospace';
    var SITE = window.SITE || {};
    var Y = M.y, W = M.W, H = M.H, TW = M.TW, TH = M.TH, HALF = M.half;
    var group = new THREE.Group(); group.name = 'metro'; group.visible = false; scene.add(group);

    /* ---------- éclairage commun : néons des stations, lampes du tunnel, phare de la rame ---------- */
    var GL = [
      'const float MY = ' + Y.toFixed(1) + '; const float Z0 = ' + M.z0.toFixed(1) + '; const float GAP = ' + M.gap.toFixed(1) + ';',
      'const float HALF = ' + HALF.toFixed(1) + '; const float WW = ' + W.toFixed(1) + '; const float TW = ' + TW.toFixed(1) + ';',
      'float stZ(float z){ return Z0 - clamp(floor((Z0 - z) / GAP + 0.5), 0.0, 8.0) * GAP; }',
      'float inSt(float z){ return 1.0 - smoothstep(HALF - 0.5, HALF + 0.5, abs(z - stZ(z))); }',
      'vec3 lightAt(vec3 p, vec3 n){',
      '  float st = inSt(p.z);',
      '  vec3 L = vec3(0.012, 0.014, 0.03) + uAcc * 0.02;',
      // station : tubes fluorescents au-dessus des quais
      '  float ends = 1.0 - smoothstep(HALF - 6.0, HALF, abs(p.z - stZ(p.z))) * 0.5;',
      '  L += vec3(0.86, 0.92, 1.0) * st * ends * (0.3 + 0.36 * max(n.y, 0.0) + 0.16 * abs(n.x));',
      // tunnel : une lampe tous les dix mètres de chaque côté
      '  float zl = floor(p.z / 10.0 + 0.5) * 10.0;',
      '  for (int i = -1; i <= 1; i++) { for (int s = 0; s < 2; s++) {',
      '    vec3 lp = vec3(s == 0 ? -TW + 0.25 : TW - 0.25, MY + 3.5, zl + float(i) * 10.0);',
      '    vec3 l = lp - p; float d2 = dot(l, l);',
      '    L += vec3(1.0, 0.66, 0.36) * 2.4 / (1.0 + d2 * 0.8) * (0.25 + 0.75 * max(dot(n, l * inversesqrt(max(d2, 1e-4))), 0.0)) * (1.0 - st);',
      '  } }',
      // phare de la rame
      '  vec3 c = cameraPosition - p; float dc = dot(c, c);',
      '  L += vec3(0.7, 0.8, 1.0) * 0.6 / (1.0 + dc * 0.004) * (0.4 + 0.6 * max(dot(n, c * inversesqrt(max(dc, 1e-4))), 0.0));',
      '  return L;',
      '}',
      'vec3 tunnelFog(vec3 col, vec3 p){ float d = length(p - cameraPosition); return mix(col, vec3(0.004, 0.005, 0.014) + uAcc * 0.004, 1.0 - exp(-d * 0.016)); }'
    ].join('\n');
    var VS = 'varying vec3 vW; varying vec3 vN; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }';
    function mat(fs, extra, opts, vs) {
      return new THREE.ShaderMaterial(Object.assign({
        uniforms: NY.uni(U, extra || {}), vertexShader: vs || VS,
        fragmentShader: C + '\n' + GL + '\nvarying vec3 vW; varying vec3 vN; varying vec2 vUv;\n' + fs
      }, opts || {}));
    }

    /* ---------- coque : stations carrelées et tunnels en béton ---------- */
    function plane(w, h, x, y, z, rx, ry, part) {
      var m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, 0, 'YXZ')), new THREE.Vector3(1, 1, 1));
      return { g: new THREE.PlaneGeometry(w, h), m: m, part: part || 0 };
    }
    var P2 = Math.PI / 2, parts = [];
    function tunnel(za, zb) {   // za > zb
      var L = za - zb, zc = (za + zb) / 2;
      parts.push(plane(TW * 2, L, 0, Y, zc, -P2, 0));
      parts.push(plane(TW * 2, L, 0, Y + TH, zc, P2, 0));
      parts.push(plane(L, TH, -TW, Y + TH / 2, zc, 0, P2));
      parts.push(plane(L, TH, TW, Y + TH / 2, zc, 0, -P2));
    }
    for (var s = 0; s < M.n; s++) {
      var zs = M.zs(s);
      parts.push(plane(W * 2, HALF * 2, 0, Y, zs, -P2, 0));
      parts.push(plane(W * 2, HALF * 2, 0, Y + H, zs, P2, 0));
      parts.push(plane(HALF * 2, H, -W, Y + H / 2, zs, 0, P2));
      parts.push(plane(HALF * 2, H, W, Y + H / 2, zs, 0, -P2));
      [[zs + HALF, Math.PI], [zs - HALF, 0]].forEach(function (e) {
        var sw = W - TW;
        parts.push(plane(sw, H, -(TW + sw / 2), Y + H / 2, e[0], 0, e[1], 3));
        parts.push(plane(sw, H, TW + sw / 2, Y + H / 2, e[0], 0, e[1], 3));
        parts.push(plane(TW * 2, H - TH, 0, Y + TH + (H - TH) / 2, e[0], 0, e[1], 3));
      });
      if (s < M.n - 1) tunnel(zs - HALF, M.zs(s + 1) + HALF);
    }
    tunnel(M.zs(0) + HALF + 70, M.zs(0) + HALF);
    tunnel(M.zs(8) - HALF, M.zs(8) - HALF - 70);
    parts.push(plane(TW * 2, TH, 0, Y + TH / 2, M.zs(0) + HALF + 70, 0, Math.PI));
    parts.push(plane(TW * 2, TH, 0, Y + TH / 2, M.zs(8) - HALF - 70, 0, 0));
    var shellM = mat([
      'varying float vPart;',
      'void main(){',
      '  float part = vPart; vec3 p = vW, n = normalize(vN); float st = inSt(p.z); vec3 alb; vec3 em = vec3(0.0);',
      '  if (n.y > 0.5) {',
      // ballast, traverses et quai bas
      '    float tile = h21(floor(p.xz * 7.0));',
      '    alb = vec3(0.05, 0.045, 0.042) * (0.6 + 0.7 * tile);',
      '    float sl = step(0.6, fract(p.z / 0.9)) * step(abs(p.x), 1.35);',
      '    alb = mix(alb, vec3(0.11, 0.085, 0.06), sl);',
      '    alb = mix(alb, vec3(0.08), step(1.8, abs(p.x)) * (1.0 - st));',
      '  } else if (n.y < -0.5) {',
      '    alb = vec3(0.035, 0.036, 0.045);',
      // stations : deux rangées de tubes au-dessus des quais
      '    float tube = (1.0 - smoothstep(0.12, 0.2, abs(abs(p.x) - 5.0))) * step(0.18, fract(p.z / 4.0 + 0.1));',
      '    em += vec3(1.9, 2.0, 2.2) * tube * st;',
      // tunnel : nervures et câbles au plafond
      '    alb *= 0.7 + 0.3 * step(0.15, fract(p.z / 2.5));',
      '  } else {',
      '    vec2 q = vec2(abs(n.x) > 0.5 ? p.z : p.x, p.y);',
      // carrelage de station : petits carreaux crème, frise au chiffre du chapitre, soubassement sombre
      '    vec2 g = fract(q / 0.3); float joint = step(0.92, max(g.x, g.y));',
      '    float tv = h21(floor(q / 0.3));',
      '    vec3 tileC = vec3(0.7, 0.68, 0.62) * (0.86 + 0.18 * tv);',
      '    float band = step(MY + 4.05, p.y) * step(p.y, MY + 4.65);',
      '    vec2 bq = floor(q / 0.3); float chk = mod(bq.x + bq.y, 2.0);',
      '    tileC = mix(tileC, mix(vec3(0.03, 0.03, 0.07), accN(uAcc, 0.45), chk), band);',
      '    tileC = mix(tileC, vec3(0.05, 0.05, 0.1), step(p.y, MY + 1.1));',
      '    tileC *= 1.0 - joint * 0.45;',
      // béton du tunnel : planches de coffrage, câbles, lampes
      '    float pl = step(0.96, fract(q.x / 2.5));',
      '    vec3 conc = vec3(0.07, 0.068, 0.072) * (0.75 + 0.4 * fbm3(q * vec2(0.4, 1.3))) * (1.0 - pl * 0.5);',
      '    float cab = step(abs(p.y - (MY + 2.7)), 0.05) + step(abs(p.y - (MY + 2.9)), 0.035);',
      '    conc = mix(conc, vec3(0.015), clamp(cab, 0.0, 1.0));',
      '    float zl = floor(p.z / 10.0 + 0.5) * 10.0;',
      '    float lamp = 1.0 - smoothstep(0.16, 0.24, length(vec2((p.z - zl) * 0.6, p.y - (MY + 3.5))));',
      '    em += vec3(3.2, 2.0, 0.95) * lamp * (1.0 - st);',
      // balise au chiffre du chapitre tous les quarante mètres
      '    float zb = floor(p.z / 40.0 + 0.5) * 40.0;',
      '    float bea = 1.0 - smoothstep(0.08, 0.13, length(vec2(p.z - zb, p.y - (MY + 1.5))));',
      '    em += accN(uAcc, 2.4) * bea * (1.0 - st);',
      '    float isSt = max(st, part > 2.5 ? 1.0 : 0.0);',
      '    alb = mix(conc, tileC, isSt);',
      '  }',
      '  vec3 col = alb * lightAt(p, n) + em;',
      '  gl_FragColor = vec4(tunnelFog(col, p), 1.0);',
      '}'
    ].join('\n'), null, null, 'attribute float part; varying float vPart; ' + VS.replace('void main(){', 'void main(){ vPart = part;'));
    var shell = new THREE.Mesh(NY.merge(parts), shellM); shell.frustumCulled = false; group.add(shell);

    /* ---------- quais, colonnes et rails ---------- */
    var plat = [], cols = [];
    for (s = 0; s < M.n; s++) {
      var z = M.zs(s);
      [-1, 1].forEach(function (sd) {
        plat.push({ g: new THREE.BoxGeometry(W - 2.3, 1.15, HALF * 2 - .2), m: NY.mat4(sd * (2.3 + (W - 2.3) / 2), Y + .575, z) });
        for (var k = -4; k <= 4; k++) cols.push({ g: new THREE.BoxGeometry(.3, H - 1.15, .3), m: NY.mat4(sd * 3.3, Y + 1.15 + (H - 1.15) / 2, z + k * 6.5) });
      });
    }
    var platM = mat([
      'void main(){ vec3 p = vW, n = normalize(vN);',
      '  vec3 alb = vec3(0.12, 0.118, 0.125) * (0.85 + 0.25 * h21(floor(p.xz * 3.0)));',
      '  float ax = abs(p.x); float edge = step(n.y, 0.5) > 0.5 ? 0.0 : 1.0 - step(2.85, ax);',
      '  float dots = step(length(fract(p.xz * 6.0) - 0.5), 0.28);',
      '  alb = mix(alb, vec3(0.9, 0.68, 0.05) * (0.8 + 0.2 * dots), edge);',
      '  if (n.y < 0.5) alb = vec3(0.04, 0.04, 0.06);',
      '  gl_FragColor = vec4(tunnelFog(alb * lightAt(p, n), p), 1.0); }'
    ].join('\n'));
    var colM = mat([
      'void main(){ vec3 p = vW, n = normalize(vN);',
      '  vec3 alb = vec3(0.1, 0.11, 0.16);',
      '  float band = step(MY + 2.55, p.y) * step(p.y, MY + 3.05);',
      '  alb = mix(alb, accN(uAcc, 0.35), band);',
      '  float riv = step(0.82, fract(p.y * 2.5)) * 0.06;',
      '  vec3 col = (alb + riv) * lightAt(p, n) + accN(uAcc, 1.2) * band * 0.15;',
      '  gl_FragColor = vec4(tunnelFog(col, p), 1.0); }'
    ].join('\n'));
    var platMesh = new THREE.Mesh(NY.merge(plat), platM); platMesh.frustumCulled = false; group.add(platMesh);
    var colMesh = new THREE.Mesh(NY.merge(cols), colM); colMesh.frustumCulled = false; group.add(colMesh);
    var z1 = M.zs(0) + HALF + 70, z2 = M.zs(8) - HALF - 70, RL = z1 - z2;
    var rails = [];
    [-.72, .72].forEach(function (x) { rails.push({ g: new THREE.BoxGeometry(.1, .14, RL), m: NY.mat4(x, Y + .2, (z1 + z2) / 2) }); });
    var railM = mat([
      'void main(){ vec3 p = vW, n = normalize(vN);',
      '  vec3 L = lightAt(p, n); vec3 v = normalize(cameraPosition - p);',
      '  float sh = pow(max(n.y, 0.0), 2.0) * (0.5 + 0.5 * pow(max(dot(reflect(-v, n), vec3(0.0, 1.0, 0.0)), 0.0), 4.0));',
      '  vec3 col = vec3(0.14, 0.14, 0.16) * L + vec3(0.6, 0.62, 0.7) * L * sh;',
      '  gl_FragColor = vec4(tunnelFog(col, p), 1.0); }'
    ].join('\n'));
    var railMesh = new THREE.Mesh(NY.merge(rails), railM); railMesh.frustumCulled = false; group.add(railMesh);

    /* ---------- panneaux : mosaïque au mur, enseigne suspendue au-dessus du quai ---------- */
    var TL = SITE.timeline || [];
    var COLS = ['#1E4FFF', '#1E4FFF', '#FF3D8E', '#FFD23F', '#FF4B2B', '#2EE6A6', '#8A5CFF', '#00C2FF', '#FFD23F'];
    var ST = [{ name: 'Départ', date: 'Ligne KB · 7 stations', num: 'KB' }];
    for (var i = 0; i < 7; i++) {
      var it = TL[i] || {};
      ST.push({ name: it.stop || it.title || '', date: it.date || '', num: String(i + 1) });
    }
    ST.push({ name: 'Labo IA', date: 'Terminus · 56ᵉ étage', num: '56' });
    M.names = ST.map(function (x) { return x.name; });
    function inkOf(hex) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (r * .299 + g * .587 + b * .114) > 150 ? '#14142A' : '#FFFFFF'; }
    function tex(w, h) {
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      var t = new THREE.CanvasTexture(cv); t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter;
      return { cv: cv, c: cv.getContext('2d'), tex: t };
    }
    function fit(c, s, font, size, maxW) { c.font = font.replace('#', size); var w = c.measureText(s).width; if (w > maxW) c.font = font.replace('#', size * maxW / w); }
    function bullet(c, x, y, r, col, num) {
      c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = inkOf(col); c.textAlign = 'center'; c.textBaseline = 'middle';
      fit(c, num, '400 #px ' + DISP, r * 1.15, r * 1.5); c.fillText(num, x, y + r * .06);
    }
    var draws = [];
    function mosaic(st, col) {
      var T = tex(1024, 256), c = T.c, rnd = NY.rng(7 + st.num.length * 13);
      function draw() {
        c.fillStyle = '#ECE5CF'; c.fillRect(0, 0, 1024, 256);
        for (var x = 0; x < 1024; x += 16) for (var y = 0; y < 256; y += 16) {
          if (x < 32 || x >= 992 || y < 32 || y >= 224) { c.fillStyle = ((x + y) / 16) % 2 ? col : '#14142A'; c.fillRect(x, y, 16, 16); }
        }
        bullet(c, 132, 128, 66, col, st.num);
        c.fillStyle = '#14142A'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
        fit(c, st.name.toUpperCase(), '400 #px ' + DISP, 118, 740); c.fillText(st.name.toUpperCase(), 226, 156);
        fit(c, st.date.toUpperCase(), '700 #px ' + MONO, 24, 740); c.fillText(st.date.toUpperCase(), 230, 198);
        for (x = 32; x < 992; x += 16) for (y = 32; y < 224; y += 16) { c.fillStyle = 'rgba(40,30,20,' + (rnd() * .07).toFixed(3) + ')'; c.fillRect(x, y, 16, 16); }
        c.fillStyle = 'rgba(70,60,45,.32)';
        for (x = 0; x <= 1024; x += 16) c.fillRect(x - 1, 0, 2, 256);
        for (y = 0; y <= 256; y += 16) c.fillRect(0, y - 1, 1024, 2);
        T.tex.needsUpdate = true;
      }
      draws.push(draw); draw();
      return T.tex;
    }
    function hanging(st, col) {
      var T = tex(1024, 160), c = T.c;
      function draw() {
        c.fillStyle = '#0B0B16'; c.fillRect(0, 0, 1024, 160);
        c.fillStyle = '#FFFFFF'; c.fillRect(0, 10, 1024, 4);
        bullet(c, 82, 88, 50, col, st.num);
        c.fillStyle = '#FFFFFF'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
        fit(c, st.name.toUpperCase(), '400 #px ' + DISP, 86, 600); c.fillText(st.name.toUpperCase(), 156, 120);
        c.fillStyle = '#FFD23F'; c.textAlign = 'right';
        fit(c, st.date.toUpperCase(), '700 #px ' + MONO, 24, 230); c.fillText(st.date.toUpperCase(), 1000, 116);
        T.tex.needsUpdate = true;
      }
      draws.push(draw); draw();
      return T.tex;
    }
    function signMat(t, gain) {
      return mat([
        'uniform sampler2D map; uniform float uGain;',
        'void main(){ vec3 p = vW, n = normalize(vN); vec3 c = pow(max(texture2D(map, vUv).rgb, 0.0), vec3(2.2));',
        '  vec3 col = uGain > 1.0 ? c * uGain : c * lightAt(p, n) * 1.15;',
        '  gl_FragColor = vec4(tunnelFog(col, p), 1.0); }'
      ].join('\n'), { map: { value: t }, uGain: { value: gain || 1 } });
    }
    ST.forEach(function (st, s) {
      var zs = M.zs(s), col = COLS[s], sd = M.side(s);
      var mm = signMat(mosaic(st, col), 1);
      [-1, 1].forEach(function (wx) {
        [zs - 4, zs + 20, zs - 24].forEach(function (zz, j) {
          if (j && wx === sd && zz === zs - 24) return;
          var big = j === 0;
          var g = new THREE.PlaneGeometry(big ? 9 : 6, big ? 2.25 : 1.5);
          var m = new THREE.Mesh(g, mm); m.position.set(wx * (W - .03), Y + (big ? 3.05 : 3.1), zz); m.rotation.y = -wx * P2; group.add(m);
        });
      });
      var hm = signMat(hanging(st, col), 1.5);
      [-1, 1].forEach(function (wx) {
        var m = new THREE.Mesh(new THREE.PlaneGeometry(5.4, .84), hm); m.position.set(wx * 5.2, Y + 5.05, zs + 22); group.add(m);
        var rod = new THREE.Mesh(new THREE.BoxGeometry(.04, .9, .04), colM); rod.position.set(wx * 5.2 - 2.2, Y + 5.9, zs + 22); group.add(rod);
        var rod2 = rod.clone(); rod2.position.x = wx * 5.2 + 2.2; group.add(rod2);
      });
    });
    if (document.fonts && document.fonts.load) document.fonts.load('400 100px "Anton"').then(function () { draws.forEach(function (d) { d(); }); }, function () {});

    return {
      group: group,
      update: function (dt, t, T, sg) { group.visible = sg === 3 && T < M.MT + .02; }
    };
  };
})();
