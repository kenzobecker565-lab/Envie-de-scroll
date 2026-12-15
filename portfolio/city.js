/* New York procédural pour le fond du portfolio (Three.js r128).
   Une avenue de Manhattan au coucher du soleil, le soleil dans l'axe des rues :
   immeubles à gradins avec fenêtres allumées, châteaux d'eau, trottoirs mouillés,
   circulation, lampadaires, écrans géants façon Times Square, puis on s'élève au-dessus de la ville. */
(function () {
  'use strict';

  window.KBCity = function (canvas, opt) {
    var THREE = window.THREE;
    var small = !!opt.small, RM = !!opt.rm;
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
    if (!renderer.getContext()) return null;
    var PR = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.5);
    renderer.setPixelRatio(PR);
    renderer.setClearColor(0x090b1c, 1);
    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(small ? 66 : 54, 1, .5, 5000);

    var seed = 20261215;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

    /* ---------- uniformes partagés et ciel ---------- */
    var U = {
      uTop: { value: new THREE.Color('#060a22') },
      uMid: { value: new THREE.Color('#2a2c6e') },
      uPink: { value: new THREE.Color('#c2386e') },
      uHor: { value: new THREE.Color('#ff8a4c') },
      uSun: { value: new THREE.Color('#ffd39a') },
      uSunDir: { value: new THREE.Vector3(0, .05, -1).normalize() },
      uFogD: { value: .0016 },
      uTime: { value: 0 },
      uCamZ: { value: 0 },
      uWin: { value: 900 },
      uPR: { value: PR }
    };
    var COMMON = [
      'uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uPink; uniform vec3 uHor; uniform vec3 uSun; uniform vec3 uSunDir;',
      'uniform float uFogD; uniform float uTime; uniform float uCamZ; uniform float uWin; uniform float uPR;',
      'float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }',
      'vec3 sky(vec3 d){',
      '  float e = d.y;',
      '  vec3 c = mix(uHor, uPink, smoothstep(0.0, 0.1, e));',
      '  c = mix(c, uMid, smoothstep(0.08, 0.32, e));',
      '  c = mix(c, uTop, smoothstep(0.3, 0.9, e));',
      '  c = mix(c, uHor * 0.45, smoothstep(0.0, -0.25, e));',
      '  float s = max(dot(d, uSunDir), 0.0);',
      '  c += uSun * (pow(s, 1400.0) * 4.0 + pow(s, 60.0) * 0.55 + pow(s, 7.0) * 0.22);',
      '  c += uHor * 0.3 * exp(-abs(e - 0.02) * 22.0) * pow(max(-d.z, 0.0), 2.0);',
      '  return c;',
      '}',
      'float fogF(vec3 wp){ float d = length(wp - cameraPosition); return clamp(1.0 - exp(-d * uFogD * mix(1.0, 0.5, smoothstep(0.0, 180.0, wp.y))), 0.0, 1.0); }',
      'vec3 fogit(vec3 col, vec3 wp){',
      '  vec3 v = normalize(wp - cameraPosition);',
      '  vec3 fc = sky(normalize(vec3(v.x, max(v.y, 0.0) * 0.5 + 0.015, v.z))) * 0.9;',
      '  return mix(col, fc, fogF(wp));',
      '}'
    ].join('\n');

    var skyMat = new THREE.ShaderMaterial({
      uniforms: U, side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
      fragmentShader: COMMON + '\nvarying vec3 vD; void main(){ vec3 d = normalize(vD); vec3 c = sky(d);' +
        'vec2 g = floor(vec2(atan(d.z, d.x) * 300.0, d.y * 300.0)); float st = step(0.9965, h21(g)) * smoothstep(0.3, 0.7, d.y);' +
        'c += st * 0.7 * (0.6 + 0.4 * sin(uTime * 2.0 + g.x)); gl_FragColor = vec4(c, 1.0); }'
    });
    var skyMesh = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), skyMat);
    skyMesh.frustumCulled = false; skyMesh.renderOrder = -1;
    scene.add(skyMesh);

    /* ---------- trame de Manhattan ---------- */
    var AV = 265, ZP = 80, ST = 18, SW = 19;
    var KMIN = small ? -1 : -2, KMAX = small ? 0 : 1;
    var ZMAX = 160, ZMIN = -2200;

    /* sol : chaussée mouillée, marquages, passages piétons, trottoirs, flaques de lumière */
    var groundMat = new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: COMMON + '\nvarying vec3 vW;\nvoid main(){\n' +
        ' vec2 p = vW.xz;\n' +
        ' float ax = p.x - 265.0 * floor(p.x / 265.0 + 0.5); float A = abs(ax);\n' +
        ' float zz = mod(p.y, 80.0);\n' +
        ' float n = h21(floor(p * 3.0)) * 0.03 + h21(floor(p * 0.4)) * 0.02;\n' +
        ' vec3 col; float wet = 1.0;\n' +
        ' bool road = A < 15.0 || (zz > 3.0 && zz < 15.0);\n' +
        ' if (road) {\n' +
        '   col = vec3(0.028, 0.03, 0.036) + n * 0.6;\n' +
        '   if (A < 15.0 && zz > 18.0) {\n' +
        '     float dash = step(0.45, fract(p.y / 9.0)); float lanes = 0.0;\n' +
        '     for (int i = 1; i < 4; i++) { float lx = float(i) * 3.7; lanes += (1.0 - smoothstep(0.06, 0.13, abs(A - lx))) * dash; }\n' +
        '     col += vec3(0.42) * lanes;\n' +
        '     col += vec3(0.62, 0.46, 0.08) * (1.0 - smoothstep(0.07, 0.13, abs(A - 0.3)));\n' +
        '   }\n' +
        '   if (A < 15.0 && zz < 18.0) {\n' +
        '     float band = (1.0 - step(3.4, zz)) + step(14.6, zz);\n' +
        '     col += vec3(0.5) * band * step(0.5, fract(ax / 1.3));\n' +
        '   }\n' +
        '   if (A > 15.0 && zz > 3.0 && zz < 15.0) { float d2 = step(0.45, fract(p.x / 9.0)) * (1.0 - smoothstep(0.06, 0.13, abs(zz - 9.0))); col += vec3(0.35) * d2; }\n' +
        ' } else {\n' +
        '   col = vec3(0.075, 0.074, 0.082) + n; wet = 0.45;\n' +
        '   col *= 0.82 + 0.18 * step(0.05, fract(p.x / 2.2)) * step(0.05, fract(p.y / 2.2));\n' +
        ' }\n' +
        ' float lz = mod(p.y, 26.0) - 13.0; float lx = A - 16.6;\n' +
        ' col += vec3(1.0, 0.6, 0.28) * exp(-(lx * lx + lz * lz) / 34.0) * 0.6;\n' +
        ' vec3 V = normalize(vW - cameraPosition);\n' +
        ' vec3 R = reflect(V, vec3(0.0, 1.0, 0.0));\n' +
        ' float fr = 0.05 + 0.75 * pow(1.0 - abs(V.y), 5.0);\n' +
        ' float puddle = smoothstep(0.45, 0.75, h21(floor(p * 0.25)) * 0.6 + h21(floor(p * 0.9)) * 0.4);\n' +
        ' col += sky(normalize(vec3(R.x, max(R.y, 0.0), R.z))) * fr * wet * (0.35 + puddle * 0.5);\n' +
        ' gl_FragColor = vec4(fogit(col, vW), 1.0);\n}'
    });
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000), groundMat);
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    /* ---------- immeubles ---------- */
    var TONES = [[.46, .26, .19], [.52, .3, .22], [.58, .53, .45], [.5, .46, .4], [.36, .36, .39], [.42, .4, .44], [.18, .24, .32], [.22, .28, .36], [.62, .56, .46]];
    var Bx = [], reserved = [];
    function push(x, y0, z, w, h, d, tone, s, kind) { Bx.push([x, y0, z, w, h, d, tone[0], tone[1], tone[2], s, kind]); }
    function building(x, z, w, d, h, tone, s, kind) {
      if (h > 95 && w > 14 && d > 14) {
        var t1 = h * (.42 + rnd() * .2);
        push(x, 0, z, w, t1, d, tone, s, kind);
        var w2 = w * .8, d2 = d * .8;
        if (h > 180 && w2 > 12) {
          var t2 = h * (.72 + rnd() * .1);
          push(x, t1, z, w2, t2 - t1, d2, tone, s, kind);
          push(x, t2, z, w2 * .72, h - t2, d2 * .72, tone, s, kind);
        } else push(x, t1, z, w2, h - t1, d2, tone, s, kind);
      } else push(x, 0, z, w, h, d, tone, s, kind);
    }
    function midtown(z) {
      return .32 + 1.55 * Math.exp(-Math.pow((z + 700) / 360, 2)) + 1.25 * Math.exp(-Math.pow((z + 1700) / 320, 2)) + .4 * Math.exp(-Math.pow((z + 1200) / 200, 2));
    }
    function hit(x0, x1, z0, z1) {
      for (var i = 0; i < reserved.length; i++) { var r = reserved[i]; if (x1 > r[0] && x0 < r[1] && z1 > r[2] && z0 < r[3]) return true; }
      return false;
    }
    // deux tours emblématiques (génériques) : une tour Art déco éclairée et une tour de verre très fine
    var DECO = { x: 122, z: -1711 }, GLASS = { x: -118, z: -1391 };
    reserved.push([DECO.x - 34, DECO.x + 34, DECO.z - 34, DECO.z + 34], [GLASS.x - 26, GLASS.x + 26, GLASS.z - 26, GLASS.z + 26]);
    var roofs = [], tanks = [];
    for (var row = Math.floor(ZMIN / ZP); row * ZP < ZMAX; row++) {
      var bz0 = row * ZP + ST, bz1 = row * ZP + ZP;
      for (var k = KMIN; k <= KMAX; k++) {
        var bx0 = k * AV + SW, bx1 = (k + 1) * AV - SW;
        // tranches le long de x : étroites près des avenues
        var xs = [bx0], x = bx0;
        while (x < bx1 - 10) { var near = Math.min(x - bx0, bx1 - x) < 40; x += near ? 12 + rnd() * 16 : 18 + rnd() * 30; xs.push(Math.min(x, bx1)); }
        xs[xs.length - 1] = bx1;
        for (var i = 0; i < xs.length - 1; i++) {
          var lx0 = xs[i], lx1 = xs[i + 1];
          var nz = rnd() < .5 ? 2 : (rnd() < .6 ? 1 : 3), zs = [bz0];
          for (var j = 1; j < nz; j++) zs.push(bz0 + (bz1 - bz0) * (j / nz + (rnd() - .5) * .15));
          zs.push(bz1);
          var frontage = Math.min(lx0 - bx0, bx1 - lx1) < 30;
          for (var q = 0; q < zs.length - 1; q++) {
            var lz0 = zs[q], lz1 = zs[q + 1];
            if (hit(lx0, lx1, lz0, lz1)) continue;
            var cz = (lz0 + lz1) / 2;
            if (!frontage && rnd() < .05) continue;
            var m = midtown(cz);
            var h = 14 + Math.pow(rnd(), 2.3) * 160 * m + rnd() * 10;
            if (rnd() < .028 * m) h = 210 + rnd() * 230;
            if (frontage) h *= 1.12;
            var glass = (h > 130 && rnd() < .65) || rnd() < .12;
            var tone = glass ? TONES[6 + Math.floor(rnd() * 2)] : TONES[Math.floor(rnd() * 6)];
            if (h > 150 && !glass && rnd() < .5) tone = TONES[8];
            var gap = .5 + rnd() * .6, w = lx1 - lx0 - gap * 2, d = lz1 - lz0 - gap * 2;
            var cx = (lx0 + lx1) / 2, s = rnd();
            building(cx, cz, w, d, h, tone, s, glass ? 1 : 0);
            if (h > 150) roofs.push([cx, h + 1.5, cz, s]);
            if (h < 80 && !glass && rnd() < .38) tanks.push([cx + (rnd() - .5) * w * .4, h, cz + (rnd() - .5) * d * .4, .8 + rnd() * .5]);
          }
        }
      }
    }
    // tour Art déco
    [[56, 0, 78], [46, 78, 240], [34, 240, 320], [24, 320, 362], [16, 362, 388]].forEach(function (t) { push(DECO.x, t[1], DECO.z, t[0], t[2] - t[1], t[0], TONES[8], .37, 2); });
    roofs.push([DECO.x, 470, DECO.z, .1]);
    // tour de verre
    [[38, 0, 300], [32, 300, 420], [24, 420, 452]].forEach(function (t) { push(GLASS.x, t[1], GLASS.z, t[0], t[2] - t[1], t[0], TONES[7], .81, 1); });
    roofs.push([GLASS.x, 455, GLASS.z, .6]);

    var box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0);
    var NB = Bx.length;
    var bGeo = new THREE.InstancedBufferGeometry();
    bGeo.index = box.index;
    bGeo.setAttribute('position', box.getAttribute('position'));
    bGeo.setAttribute('normal', box.getAttribute('normal'));
    var aPos = new Float32Array(NB * 3), aSize = new Float32Array(NB * 3), aTone = new Float32Array(NB * 3), aInfo = new Float32Array(NB * 2);
    Bx.forEach(function (b, i) {
      aPos[i * 3] = b[0]; aPos[i * 3 + 1] = b[1]; aPos[i * 3 + 2] = b[2];
      aSize[i * 3] = b[3]; aSize[i * 3 + 1] = b[4]; aSize[i * 3 + 2] = b[5];
      aTone[i * 3] = b[6]; aTone[i * 3 + 1] = b[7]; aTone[i * 3 + 2] = b[8];
      aInfo[i * 2] = b[9]; aInfo[i * 2 + 1] = b[10];
    });
    bGeo.setAttribute('aPos', new THREE.InstancedBufferAttribute(aPos, 3));
    bGeo.setAttribute('aSize', new THREE.InstancedBufferAttribute(aSize, 3));
    bGeo.setAttribute('aTone', new THREE.InstancedBufferAttribute(aTone, 3));
    bGeo.setAttribute('aInfo', new THREE.InstancedBufferAttribute(aInfo, 2));
    bGeo.instanceCount = NB;
    var bMat = new THREE.ShaderMaterial({
      uniforms: U, extensions: { derivatives: true },
      vertexShader: 'attribute vec3 aPos; attribute vec3 aSize; attribute vec3 aTone; attribute vec2 aInfo;\n' +
        'varying vec3 vW; varying vec3 vN; varying vec3 vTone; varying vec2 vInfo; varying float vTop;\n' +
        'void main(){ vec3 w = aPos + position * aSize; vW = w; vN = normal; vTone = aTone; vInfo = aInfo; vTop = aPos.y + aSize.y;\n' +
        ' gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
      fragmentShader: COMMON + '\nvarying vec3 vW; varying vec3 vN; varying vec3 vTone; varying vec2 vInfo; varying float vTop;\n' +
        'void main(){\n' +
        ' vec3 n = vN; float s = vInfo.x; float kind = vInfo.y; vec3 col;\n' +
        ' vec3 V = normalize(vW - cameraPosition); float dist = length(vW - cameraPosition);\n' +
        ' if (n.y > 0.5) {\n' +
        '   col = vTone * 0.16 + vec3(0.025, 0.025, 0.035);\n' +
        '   float grid = step(0.94, fract(vW.x / 6.0)) + step(0.94, fract(vW.z / 6.0));\n' +
        '   col += grid * 0.015;\n' +
        ' } else {\n' +
        '   float u = abs(n.x) > 0.5 ? vW.z : vW.x; float v = vW.y;\n' +
        '   float fh = kind > 0.5 && kind < 1.5 ? 4.0 : 3.6; float cw = kind > 0.5 && kind < 1.5 ? 1.7 : 2.7;\n' +
        '   vec2 cell = vec2(floor(u / cw), floor(v / fh)); vec2 f = vec2(fract(u / cw), fract(v / fh));\n' +
        '   float win = (kind > 0.5 && kind < 1.5) ? step(0.05, f.x) * step(f.x, 0.95) * step(0.1, f.y) * step(f.y, 0.92)\n' +
        '                       : step(0.2, f.x) * step(f.x, 0.8) * step(0.26, f.y) * step(f.y, 0.8);\n' +
        '   if (v < 5.0) win = 0.0;\n' +
        '   vec2 nf = floor(n.xz + 0.5); float r = h21(cell + vec2(s * 61.0 + nf.x * 13.0, s * 37.0 + nf.y * 7.0));\n' +
        '   float litP = 0.2 + 0.35 * fract(s * 7.13);\n' +
        '   float zone = step(0.35, h21(vec2(floor(v / (fh * 4.0)), floor(u / (cw * 6.0))) + s * 3.1));\n' +
        '   float lit = step(1.0 - litP, r) * zone;\n' +
        '   vec3 warm = mix(vec3(1.0, 0.68, 0.34), vec3(1.0, 0.88, 0.66), fract(r * 13.0));\n' +
        '   vec3 lc = mix(warm, vec3(0.6, 0.8, 1.0), step(0.8, fract(r * 31.0))) * (0.9 + 0.5 * fract(r * 57.0));\n' +
        '   vec3 R = reflect(V, n);\n' +
        '   vec3 refl = sky(normalize(vec3(R.x, abs(R.y) * 0.5 + 0.02, R.z)));\n' +
        '   float hi = smoothstep(20.0, 420.0, v);\n' +
        '   vec3 wall = vTone * (0.13 + 0.2 * hi) + uHor * 0.12 * hi * (0.4 + 0.6 * abs(n.x));\n' +
        '   wall += uSun * 0.25 * max(dot(n, -uSunDir), 0.0);\n' +
        '   float glassAmt = (kind > 0.5 && kind < 1.5) ? 0.75 : 0.32;\n' +
        '   vec3 pane = mix(vec3(0.015, 0.02, 0.04), refl * 0.7, glassAmt * (0.4 + 0.6 * hi));\n' +
        '   vec3 detailed = mix(wall, mix(pane, lc * 1.5, lit), win);\n' +
        '   vec3 avg = mix(wall, mix(refl * 0.45 * glassAmt, lc * 1.2, litP * 0.65), 0.55);\n' +
        '   float px = max(fwidth(u) / cw, fwidth(v) / fh);\n' +
        '   col = mix(detailed, avg, max(smoothstep(0.07, 0.22, px), smoothstep(520.0, 1100.0, dist)));\n' +
        '   if (v < 4.6) {\n' +
        '     float shop = step(0.35, h21(vec2(floor(u / 7.0), s * 31.0)));\n' +
        '     float fx = fract(u / 7.0);\n' +
        '     col = mix(wall * 0.6, vec3(1.0, 0.72, 0.42) * (0.7 + 0.5 * h21(vec2(floor(u / 7.0), 3.0))), shop * step(0.08, fx) * step(fx, 0.92) * step(0.6, v));\n' +
        '     col += vec3(1.0, 0.3, 0.45) * 0.6 * step(0.86, h21(vec2(floor(u / 7.0), s))) * step(3.6, v) * step(v, 4.4);\n' +
        '   }\n' +
        '   if (kind > 1.5) col += vec3(1.0, 0.86, 0.62) * 0.55 * smoothstep(230.0, 390.0, v) * (0.6 + 0.4 * win);\n' +
        '   col *= 0.55 + 0.45 * smoothstep(0.0, 40.0, v);\n' +
        ' }\n' +
        ' gl_FragColor = vec4(fogit(col, vW), 1.0);\n' +
        '}'
    });
    var city = new THREE.Mesh(bGeo, bMat); city.frustumCulled = false;
    scene.add(city);

    /* flèche et couronne de la tour Art déco */
    var glowMat = new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: COMMON + '\nvarying vec3 vW; varying vec3 vN; void main(){ float b = 0.6 + 0.4 * step(0.5, fract(vW.y / 3.0)); vec3 c = vec3(1.0, 0.86, 0.6) * b * 1.2; gl_FragColor = vec4(fogit(c, vW), 1.0); }'
    });
    var spire = new THREE.Mesh(new THREE.CylinderGeometry(.6, 3.2, 82, 8), glowMat);
    spire.position.set(DECO.x, 388 + 41, DECO.z); scene.add(spire);

    /* châteaux d'eau en bois sur les toits */
    if (tanks.length) {
      var tGeo = new THREE.CylinderGeometry(1.6, 1.6, 3.2, 10, 1); tGeo.translate(0, 3.0, 0);
      var cGeo = new THREE.ConeGeometry(1.85, 1.5, 10); cGeo.translate(0, 5.35, 0);
      var legs = new THREE.BoxGeometry(2.6, 1.4, 2.6); legs.translate(0, .7, 0);
      var tankMat = new THREE.ShaderMaterial({
        uniforms: U,
        vertexShader: 'attribute vec4 aT; varying vec3 vW; varying vec3 vN; void main(){ vec3 w = aT.xyz + position * aT.w; vW = w; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
        fragmentShader: COMMON + '\nvarying vec3 vW; varying vec3 vN; void main(){ vec3 base = vec3(0.26, 0.17, 0.1); float l = 0.35 + 0.5 * max(vN.y, 0.0) + 0.25 * abs(vN.x); float slat = 0.85 + 0.15 * step(0.5, fract(vW.y * 2.0)); vec3 c = base * l * slat + uHor * 0.08; gl_FragColor = vec4(fogit(c, vW), 1.0); }'
      });
      var aT = new Float32Array(tanks.length * 4);
      tanks.forEach(function (t, i) { aT[i * 4] = t[0]; aT[i * 4 + 1] = t[1]; aT[i * 4 + 2] = t[2]; aT[i * 4 + 3] = t[3]; });
      [tGeo, cGeo, legs].forEach(function (g) {
        var ig = new THREE.InstancedBufferGeometry(); ig.index = g.index;
        ig.setAttribute('position', g.getAttribute('position')); ig.setAttribute('normal', g.getAttribute('normal'));
        ig.setAttribute('aT', new THREE.InstancedBufferAttribute(aT, 4)); ig.instanceCount = tanks.length;
        var m = new THREE.Mesh(ig, tankMat); m.frustumCulled = false; scene.add(m);
      });
    }

    /* ---------- lumières ponctuelles (phares, feux, lampadaires, balises) ---------- */
    var pointVS = function (posExpr) {
      return 'attribute vec4 aA; attribute vec4 aB; attribute vec3 aC; uniform float uSize; varying vec3 vC; varying float vF; varying float vA;\n' +
        'void main(){ vec3 w = ' + posExpr + '; vec4 mv = viewMatrix * vec4(w, 1.0);\n' +
        ' gl_PointSize = clamp(uSize * uPR * 40.0 / max(-mv.z, 1.0), 1.0, 90.0 * uPR);\n' +
        ' vC = aC; vF = 1.0 - fogF(w) * 0.85; vA = 1.0;\n' +
        ' gl_Position = projectionMatrix * mv; }';
    };
    var pointFS = 'varying vec3 vC; varying float vF; varying float vA; uniform float uAlpha;\n' +
      'void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a = a * a; gl_FragColor = vec4(vC * a * vF * vA * uAlpha, 1.0); }';
    function pointLayer(n, fill, posExpr, size, alpha, extraVS) {
      var g = new THREE.BufferGeometry();
      var A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Float32Array(n * 3), P = new Float32Array(n * 3);
      for (var i = 0; i < n; i++) fill(i, A, B, C);
      g.setAttribute('position', new THREE.BufferAttribute(P, 3));
      g.setAttribute('aA', new THREE.BufferAttribute(A, 4));
      g.setAttribute('aB', new THREE.BufferAttribute(B, 4));
      g.setAttribute('aC', new THREE.BufferAttribute(C, 3));
      var uni = THREE.UniformsUtils.clone({ uSize: { value: size }, uAlpha: { value: alpha } });
      for (var key in U) uni[key] = U[key];
      var vs = COMMON + '\n' + pointVS(posExpr);
      if (extraVS) vs = vs.replace('vA = 1.0;', extraVS);
      var m = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: vs, fragmentShader: pointFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      var pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts);
      return pts;
    }

    // circulation : aA = (x de la voie, z0, vitesse, sens), aB.x = décalage gauche/droite
    var LANES = [];
    for (var a = KMIN; a <= KMAX + 1; a++) {
      [-11.1, -7.4, -3.7].forEach(function (o) { LANES.push([a * AV + o, 1, a === 0]); });
      [3.7, 7.4, 11.1].forEach(function (o) { LANES.push([a * AV + o, -1, a === 0]); });
    }
    var cars = [];
    LANES.forEach(function (l) {
      var n = l[2] ? 26 : 22;
      for (var i = 0; i < n; i++) cars.push([l[0], rnd() * 900, 9 + rnd() * 9, l[1], l[2]]);
    });
    var carZ = 'uCamZ + 140.0 - mod(aA.y - aA.w * uTime * aA.z, uWin)';
    function carLights(sizeMul, alpha) {
      return pointLayer(cars.length * 2, function (i, A, B, C) {
        var c = cars[i >> 1];
        A[i * 4] = c[0]; A[i * 4 + 1] = c[1]; A[i * 4 + 2] = c[2]; A[i * 4 + 3] = c[3];
        B[i * 4] = (i & 1) ? .72 : -.72;
        if (c[3] > 0) { C[i * 3] = 1; C[i * 3 + 1] = .9; C[i * 3 + 2] = .75; } else { C[i * 3] = 1; C[i * 3 + 1] = .1; C[i * 3 + 2] = .06; }
      }, 'vec3(aA.x + aB.x, 0.72, ' + carZ + ' + 2.32)', sizeMul, alpha);
    }
    carLights(.9, 1.6); carLights(5.5, .14);

    // carrosseries des voitures de l'avenue principale (dont des taxis jaunes)
    (function () {
      var main = cars.filter(function (c) { return c[4]; });
      var cb = new THREE.BoxGeometry(1, 1, 1, 1, 2, 1); cb.translate(0, .5, 0);
      var g = new THREE.InstancedBufferGeometry(); g.index = cb.index;
      g.setAttribute('position', cb.getAttribute('position')); g.setAttribute('normal', cb.getAttribute('normal'));
      var A = new Float32Array(main.length * 4), C = new Float32Array(main.length * 3);
      var paints = [[.95, .7, .04], [.95, .7, .04], [.95, .7, .04], [.03, .03, .035], [.03, .03, .035], [.32, .34, .37], [.08, .1, .16], [.28, .03, .04], [.7, .7, .72]];
      main.forEach(function (c, i) {
        A[i * 4] = c[0]; A[i * 4 + 1] = c[1]; A[i * 4 + 2] = c[2]; A[i * 4 + 3] = c[3];
        var p = paints[Math.floor(rnd() * paints.length)]; C[i * 3] = p[0]; C[i * 3 + 1] = p[1]; C[i * 3 + 2] = p[2];
      });
      g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(C, 3));
      g.instanceCount = main.length;
      var m = new THREE.ShaderMaterial({
        uniforms: U,
        vertexShader: COMMON + '\nattribute vec4 aA; attribute vec3 aC; varying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vY;\n' +
          'void main(){ vec3 p = position; vY = p.y; if (p.y > 0.9) { p.x *= 0.8; p.z = p.z * 0.52 - 0.04; }\n' +
          ' vec3 w = vec3(aA.x + p.x * 1.9, 0.18 + p.y * 1.32, ' + carZ + ' + p.z * 4.6);\n' +
          ' vW = w; vN = normal; vC = aC; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
        fragmentShader: COMMON + '\nvarying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vY;\n' +
          'void main(){ vec3 V = normalize(vW - cameraPosition); vec3 R = reflect(V, normalize(vN + vec3(0.0, 0.3, 0.0)));\n' +
          ' vec3 c = vC * (0.2 + 0.22 * max(vN.y, 0.0)) + sky(normalize(vec3(R.x, abs(R.y) * 0.5 + 0.05, R.z))) * 0.16 + uSun * 0.25 * pow(max(dot(R, -uSunDir), 0.0), 12.0);\n' +
          ' c *= 0.55 + 0.45 * smoothstep(0.0, 0.25, vY);\n' +
          ' if (vY > 0.55 && vN.y < 0.5) c = vec3(0.02, 0.025, 0.04) + sky(normalize(vec3(R.x, abs(R.y) * 0.5 + 0.05, R.z))) * 0.25;\n' +
          ' gl_FragColor = vec4(fogit(c, vW), 1.0); }'
      });
      var mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh);
    })();

    // lampadaires (lumière + mât)
    var lamps = [];
    for (var av = KMIN; av <= KMAX + 1; av++) for (var lz = ZMAX; lz > ZMIN; lz -= 26) { lamps.push([av * AV - 16.6, lz]); lamps.push([av * AV + 16.6, lz - 13]); }
    pointLayer(lamps.length, function (i, A, B, C) { A[i * 4] = lamps[i][0]; A[i * 4 + 1] = 7.6; A[i * 4 + 2] = lamps[i][1]; C[i * 3] = 1; C[i * 3 + 1] = .62; C[i * 3 + 2] = .3; }, 'aA.xyz', 1.3, 1.3);
    pointLayer(lamps.length, function (i, A, B, C) { A[i * 4] = lamps[i][0]; A[i * 4 + 1] = 7.6; A[i * 4 + 2] = lamps[i][1]; C[i * 3] = 1; C[i * 3 + 1] = .55; C[i * 3 + 2] = .25; }, 'aA.xyz', 9, .1);
    (function () {
      var pole = new THREE.BoxGeometry(.22, 7.8, .22); pole.translate(0, 3.9, 0);
      var g = new THREE.InstancedBufferGeometry(); g.index = pole.index;
      g.setAttribute('position', pole.getAttribute('position')); g.setAttribute('normal', pole.getAttribute('normal'));
      var A = new Float32Array(lamps.length * 3);
      lamps.forEach(function (l, i) { A[i * 3] = l[0] + (l[0] % AV < 0 ? 0 : 0); A[i * 3 + 1] = 0; A[i * 3 + 2] = l[1]; });
      g.setAttribute('aT', new THREE.InstancedBufferAttribute(A, 3)); g.instanceCount = lamps.length;
      var m = new THREE.ShaderMaterial({ uniforms: U,
        vertexShader: 'attribute vec3 aT; varying vec3 vW; void main(){ vec3 w = aT + position; vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
        fragmentShader: COMMON + '\nvarying vec3 vW; void main(){ gl_FragColor = vec4(fogit(vec3(0.03, 0.035, 0.04), vW), 1.0); }' });
      var mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh);
    })();

    // balises rouges des toits (clignotent)
    pointLayer(roofs.length, function (i, A, B, C) { A[i * 4] = roofs[i][0]; A[i * 4 + 1] = roofs[i][1]; A[i * 4 + 2] = roofs[i][2]; A[i * 4 + 3] = roofs[i][3]; C[i * 3] = 1; C[i * 3 + 1] = .08; C[i * 3 + 2] = .05; },
      'aA.xyz', 5, 1.4, 'vA = step(0.55, fract(uTime * 0.6 + aA.w * 7.0));');

    /* ---------- écrans géants façon Times Square ---------- */
    var boards = [], tickers = [];
    var FONT = 'Anton, Impact, "Arial Narrow", sans-serif';
    function boardMat(tex, gain) {
      var uni = { map: { value: tex }, uOff: { value: 0 }, uGain: { value: gain || 1.25 } };
      for (var key in U) uni[key] = U[key];
      return new THREE.ShaderMaterial({
        uniforms: uni,
        vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: COMMON + '\nuniform sampler2D map; uniform float uOff; uniform float uGain; varying vec2 vUv; varying vec3 vW;\n' +
          'void main(){ vec2 uv = vec2(vUv.x + uOff, vUv.y); vec3 c = texture2D(map, uv).rgb * uGain;\n' +
          ' float px = step(0.12, fract(vUv.x * 260.0)) * step(0.12, fract(vUv.y * 140.0)); c *= 0.82 + 0.18 * px;\n' +
          ' gl_FragColor = vec4(mix(c, sky(normalize(vec3(0.0, 0.05, -1.0))) * 0.8, fogF(vW) * 0.8), 1.0); }'
      });
    }
    function halo(color) {
      var uni = { uCol: { value: new THREE.Color(color) } };
      for (var key in U) uni[key] = U[key];
      return new THREE.ShaderMaterial({
        uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: COMMON + '\nuniform vec3 uCol; varying vec2 vUv; varying vec3 vW; void main(){ vec2 q = (vUv - 0.5) * 2.0; float a = pow(max(1.0 - length(q * vec2(0.9, 1.0)), 0.0), 2.2) * 0.4; gl_FragColor = vec4(uCol * a * (1.0 - fogF(vW)), 1.0); }'
      });
    }
    function addBoard(side, z, y, w, h, draw, glow, ticker) {
      var cv = document.createElement('canvas');
      var ppu = 34; cv.width = Math.min(2048, Math.round(w * ppu)); cv.height = Math.min(1024, Math.round(h * ppu));
      var tex = new THREE.CanvasTexture(cv);
      tex.anisotropy = 4;
      if (ticker) { tex.wrapS = THREE.RepeatWrapping; }
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), boardMat(tex, ticker ? 1.35 : 1.25));
      var x = side * 19.15;
      mesh.position.set(x, y + h / 2, z); mesh.rotation.y = -side * Math.PI / 2;
      scene.add(mesh);
      var hm = new THREE.Mesh(new THREE.PlaneGeometry(w * 2.2, h * 2.2), halo(glow));
      hm.position.set(x - side * .6, y + h / 2, z); hm.rotation.y = mesh.rotation.y; scene.add(hm);
      var b = { cv: cv, tex: tex, draw: draw, mesh: mesh, w: w, h: h };
      boards.push(b); if (ticker) tickers.push(b);
      return b;
    }
    function txt(c, s, x, y, size, color, align) {
      c.font = size + 'px ' + FONT; c.fillStyle = color; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y);
    }
    function fitTxt(c, s, x, y, size, maxW, color, align) {
      c.font = size + 'px ' + FONT; var w = c.measureText(s).width; if (w > maxW) size = size * maxW / w;
      txt(c, s, x, y, size, color, align);
    }
    function tickerDraw(bg, fg, acc, items) {
      return function (c, W, H) {
        c.fillStyle = bg; c.fillRect(0, 0, W, H);
        c.font = (H * .62) + 'px ' + FONT; c.textBaseline = 'middle'; c.textAlign = 'left';
        var x = 20, i = 0;
        while (x < W) {
          var it = items[i % items.length];
          c.fillStyle = fg; c.fillText(it[0], x, H * .54); x += c.measureText(it[0]).width + 18;
          c.fillStyle = acc; c.fillText(it[1], x, H * .54); x += c.measureText(it[1]).width + 46; i++;
        }
      };
    }
    function chart(c, W, H, color) {
      c.strokeStyle = color; c.lineWidth = H * .018; c.lineJoin = 'round'; c.beginPath();
      var s = 3, y = H * .82;
      for (var i = 0; i <= 40; i++) { s = (s * 9301 + 49297) % 233280; y = Math.max(H * .3, Math.min(H * .9, y - H * .014 + (s / 233280 - .5) * H * .06)); var X = W * .06 + i / 40 * W * .88; if (i) c.lineTo(X, y); else c.moveTo(X, y); }
      c.stroke();
    }
    var LIME = '#D7FF3A', PINK = '#FF3D7F', GOLD = '#FFC233', BLUE = '#2B5BFF', INK = '#0A0B10';
    // premier carrefour, visible dès l'accueil
    addBoard(1, -150, 13, 18, 30, function (c, W, H) {
      c.fillStyle = PINK; c.fillRect(0, 0, W, H);
      fitTxt(c, 'KENZO', W / 2, H * .3, H * .2, W * .86, '#fff'); fitTxt(c, 'BECKER.', W / 2, H * .5, H * .2, W * .86, '#fff');
      fitTxt(c, 'PORTFOLIO 2026', W / 2, H * .72, H * .06, W * .8, INK);
      c.fillStyle = '#fff'; c.fillRect(W * .1, H * .84, W * .8, H * .012);
    }, PINK);
    addBoard(-1, -175, 9, 70, 5, tickerDraw(INK, '#fff', LIME, [['COMPÉTITEUR', '▲'], ['DÉTERMINÉ', '▲'], ['AMBITIEUX', '▲'], ['RIEN NE M’EST DÛ', '●'], ['TOUT RESTE À CONSTRUIRE', '▲']]), LIME, true);
    addBoard(-1, -240, 18, 26, 17, function (c, W, H) {
      c.fillStyle = '#0B1240'; c.fillRect(0, 0, W, H);
      chart(c, W, H, GOLD);
      fitTxt(c, '▲ RIEN NE M’EST DÛ.', W * .06, H * .16, H * .14, W * .86, '#fff', 'left');
    }, GOLD);
    addBoard(1, -265, 8, 24, 12, function (c, W, H) {
      c.fillStyle = LIME; c.fillRect(0, 0, W, H);
      fitTxt(c, 'TOUT RESTE', W / 2, H * .34, H * .3, W * .9, INK); fitTxt(c, 'À CONSTRUIRE.', W / 2, H * .68, H * .3, W * .9, INK);
    }, LIME);
    addBoard(1, -330, 30, 16, 22, function (c, W, H) {
      c.fillStyle = INK; c.fillRect(0, 0, W, H);
      fitTxt(c, '30 000 €', W / 2, H * .38, H * .24, W * .88, GOLD);
      fitTxt(c, 'CHIFFRE D’AFFAIRES CUMULÉ', W / 2, H * .6, H * .055, W * .84, '#fff');
      fitTxt(c, 'KB COMPAGNY', W / 2, H * .72, H * .08, W * .84, GOLD);
    }, GOLD);
    addBoard(-1, -360, 32, 20, 26, function (c, W, H) {
      c.fillStyle = LIME; c.fillRect(0, 0, W, H);
      fitTxt(c, 'SCROLL-UP', W / 2, H * .3, H * .17, W * .88, INK);
      fitTxt(c, '5 · 15 · 30 MIN', W / 2, H * .52, H * .1, W * .84, PINK);
      fitTxt(c, 'ET SI L’ENVIE DE SCROLLER', W / 2, H * .7, H * .05, W * .86, INK);
      fitTxt(c, 'SERVAIT À CRÉER ?', W / 2, H * .77, H * .05, W * .86, INK);
    }, LIME);
    addBoard(1, -430, 15, 80, 5, tickerDraw(BLUE, '#fff', LIME, [['KB COMPAGNY', '500+ VENTES'], ['SCROLL-UP', '5 · 15 · 30 MIN'], ['ÉTOILE 3×3', '5 PARTENARIATS'], ['FLUNCH', 'IA × RH'], ['BUT GACO', '2E ANNÉE']]), BLUE, true);
    addBoard(-1, -470, 12, 18, 14, function (c, W, H) {
      c.fillStyle = GOLD; c.fillRect(0, 0, W, H);
      fitTxt(c, '500+', W / 2, H * .4, H * .42, W * .86, INK); fitTxt(c, 'VENTES RÉALISÉES', W / 2, H * .78, H * .1, W * .86, INK);
    }, GOLD);
    // deuxième carrefour, plus haut sur l'avenue
    addBoard(-1, -880, 36, 22, 26, function (c, W, H) {
      c.fillStyle = BLUE; c.fillRect(0, 0, W, H);
      fitTxt(c, 'ÉTOILE 3×3', W / 2, H * .26, H * .14, W * .86, '#fff');
      fitTxt(c, 'V2', W / 2, H * .58, H * .4, W * .86, '#FFD400');
      fitTxt(c, 'LE CLUB EST PARTANT', W / 2, H * .86, H * .07, W * .84, '#fff');
    }, BLUE);
    addBoard(1, -940, 44, 20, 24, function (c, W, H) {
      c.fillStyle = PINK; c.fillRect(0, 0, W, H);
      fitTxt(c, 'DANS DIX ANS', W / 2, H * .25, H * .1, W * .86, '#fff');
      fitTxt(c, '2036', W / 2, H * .55, H * .34, W * .86, '#fff');
    }, PINK);
    addBoard(-1, -1010, 60, 90, 6, tickerDraw(INK, GOLD, '#fff', [['STAGE BANQUE ET ASSURANCES', '8 SEMAINES'], ['19 AVRIL → 12 JUIN 2027', '▲'], ['RIMOGNE', 'PERMIS B'], ['MOBILE DANS LES ARDENNES', '●']]), GOLD, true);

    function drawBoards() { boards.forEach(function (b) { var c = b.cv.getContext('2d'); b.draw(c, b.cv.width, b.cv.height); b.tex.needsUpdate = true; }); }
    drawBoards();
    if (document.fonts && document.fonts.load) document.fonts.load('100px Anton').then(drawBoards, function () {});

    /* ---------- caméra ---------- */
    var cp = new THREE.Vector3(0, 3.2, 40), lk = new THREE.Vector3(0, 10, -100), tmp = new THREE.Vector3();
    function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

    return {
      renderer: renderer,
      resize: function (W, H) { renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); },
      frame: function (now, travel, mx, my) {
        var t = now / 1000;
        U.uTime.value = RM ? 12 : t;
        // trajet : au ras de l'avenue, puis on décolle entre les tours, puis au-dessus des toits
        var lift = smooth(.08, .3, travel), lift2 = smooth(.42, .64, travel), top = smooth(.8, .99, travel);
        var rise = top;
        var tz = 34 - travel * 1480;
        var ty = 3.4 + lift * 34 + lift2 * 30 + top * 105 + Math.sin(t * .7) * .15 * (1 - lift);
        var sway = Math.sin(travel * 9.5) * (2.2 + lift * 6) * (1 - top * .6);
        var tx = sway + mx * (3 + lift * 6 + top * 20);
        if (RM) cp.set(tx, ty, tz); else { cp.x += (tx - cp.x) * .06; cp.y += (ty - cp.y) * .06; cp.z += (tz - cp.z) * .07; }
        cam.position.copy(cp);
        tmp.set(cp.x * .5 + mx * 8, cp.y * (.66 - top * .06) + 7 - my * (5 + lift * 10), cp.z - 150 - top * 90);
        if (RM) lk.copy(tmp); else lk.lerp(tmp, .08);
        cam.lookAt(lk);
        if (!RM) cam.rotateZ(-(tx - cp.x) * .012 - Math.cos(travel * 9.5) * .018 * lift * (1 - top));
        U.uCamZ.value = cp.z;
        U.uFogD.value = .0017 - lift * .0002 - top * .0005;
        skyMesh.position.copy(cp);
        ground.position.set(cp.x, 0, Math.round(cp.z / 80) * 80);
        if (!RM) tickers.forEach(function (b, i) { b.mesh.material.uniforms.uOff.value = (t * (.035 + i * .006)) % 1; });
        renderer.render(scene, cam);
      }
    };
  };
})();
