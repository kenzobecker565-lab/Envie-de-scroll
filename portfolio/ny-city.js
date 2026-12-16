/* Manhattan procédural : ciel et nuages, chaussée mouillée, gratte-ciel aux bureaux éclairés,
   circulation simulée avec feux de signalisation, lampadaires volumétriques, vapeur, écrans. */
(function () {
  'use strict';
  var NY = window.NY = window.NY || {};

  // trame commune à tous les décors
  NY.L = {
    AV: 265, ZP: 80, ROAD: 15, WALK: 19,
    ZMAX: 220, ZMIN: -2700,
    LANES: [2.2, 5.75, 9.3],          // voies de circulation (de part et d'autre de l'axe)
    PODIUM: { x0: -92, x1: 92, z0: -542, z1: -484, h: 52 },
    TOWER: { x0: -34, x1: 34, z0: -538, z1: -490 },
    LOBBY: { x0: 26, x1: 84, z0: -536, z1: -484, h: 15 },
    TUNNEL: -545
  };

  NY.city = function (ctx) {
    var THREE = ctx.THREE, scene = ctx.scene, U = ctx.U, L = NY.L, C = NY.COMMON;
    var rnd = NY.rng(20270419);
    var small = ctx.small;
    var KMIN = small ? -1 : -2, KMAX = small ? 0 : 1;
    var api = { update: [] };

    /* ================= ciel ================= */
    var skyMat = new THREE.ShaderMaterial({
      uniforms: U, side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
      fragmentShader: C + '\nvarying vec3 vD;\nvoid main(){\n' +
        ' vec3 d = normalize(vD); vec3 c = skyCol(d);\n' +
        ' float cov = 0.0;\n' +
        ' if (d.y > -0.05) {\n' +
        '   vec2 uv = d.xz / (d.y + 0.14) * 1.15 + vec2(uTime * 0.0045, uTime * 0.0018);\n' +
        '   float n = fbm(uv * 0.9); float n2 = fbm(uv * 3.1 + n * 1.7);\n' +
        '   cov = smoothstep(0.52, 0.86, n * 0.72 + n2 * 0.42) * smoothstep(-0.03, 0.1, d.y) * (1.0 - 0.55 * smoothstep(0.45, 0.95, d.y));\n' +
        '   float sunA = pow(max(dot(d, uSunDir), 0.0), 3.0);\n' +
        '   vec3 lit = uHor * 1.35 + uSun * sunA * 2.2 * uSunI;\n' +
        '   vec3 cl = mix(uMid * 0.42 + uHor * 0.25, lit, smoothstep(0.42, 0.0, d.y) * 0.85 + sunA * 0.4);\n' +
        '   cl = mix(cl, uGlow * 0.55 + uTop * 0.9, uNight * 0.85);\n' +
        '   cl *= 0.75 + 0.5 * n2;\n' +
        '   c = mix(c, cl, cov * 0.88);\n' +
        ' }\n' +
        ' vec2 g = floor(vec2(atan(d.z, d.x + 1e-6) * 340.0, d.y * 340.0));\n' +
        ' float st = step(0.9972, h21(g)) * smoothstep(0.2, 0.6, d.y) * (1.0 - cov) * (0.25 + uNight);\n' +
        ' c += st * 1.4 * (0.55 + 0.45 * sin(uTime * 1.7 + g.x * 3.1));\n' +
        ' gl_FragColor = vec4(c, 1.0);\n}'
    });
    var skyMesh = new THREE.Mesh(new THREE.SphereGeometry(3000, 64, 32), skyMat);
    skyMesh.frustumCulled = false; skyMesh.renderOrder = -10; scene.add(skyMesh);
    api.sky = skyMesh;

    /* ================= sol ================= */
    var groundMat = new THREE.ShaderMaterial({
      uniforms: NY.uni(U, { uHole: { value: new THREE.Vector4(L.LOBBY.x0 - 2, L.LOBBY.x1 + 2, L.LOBBY.z0 - 2, L.LOBBY.z1) } }),
      extensions: { derivatives: true },
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: C + '\nuniform vec4 uHole; varying vec3 vW;\n' +
        'void main(){\n' +
        ' vec2 p = vW.xz;\n' +
        ' if (p.x > uHole.x && p.x < uHole.y && p.y > uHole.z && p.y < uHole.w) discard;\n' +
        ' float ax = p.x - 265.0 * floor(p.x / 265.0 + 0.5); float A = abs(ax);\n' +
        ' float row = floor(p.y / 80.0); float zz = p.y - row * 80.0;\n' +
        ' bool av = A < 15.0; bool cr = zz > 3.0 && zz < 15.0; bool road = av || cr;\n' +
        ' float n1 = fbm3(p * 0.35); float n2 = vnoise(p * 5.0);\n' +
        ' vec3 alb; float wet;\n' +
        ' if (road) {\n' +
        '   alb = vec3(0.032, 0.033, 0.038) * (0.7 + 0.6 * n1) + n2 * 0.006;\n' +
        '   alb *= 0.82 + 0.3 * step(0.6, fbm3(p * 0.07 + 7.0));\n' +
        '   float paint = 0.0; vec3 pc = vec3(0.55);\n' +
        '   if (av && zz > 18.0) {\n' +
        '     float dash = step(0.42, fract(p.y / 9.0));\n' +
        '     for (int i = 0; i < 3; i++) { float lx = 3.97 + float(i) * 3.55; paint += (1.0 - smoothstep(0.06, 0.12, abs(A - lx))) * dash; }\n' +
        '     float yl = (1.0 - smoothstep(0.05, 0.1, abs(A - 0.18))) + (1.0 - smoothstep(0.05, 0.1, abs(A - 0.48)));\n' +
        '     paint = max(paint, 0.0); alb += vec3(0.6, 0.42, 0.06) * yl * (0.55 + 0.45 * n1);\n' +
        '   }\n' +
        '   if (av && (zz < 2.8 || zz > 15.4) && zz < 18.0) paint += step(0.45, fract(ax / 1.25)) * step(A, 14.6);\n' +
        '   if (av && abs(zz - 18.6) < 0.25 && ax > 0.4) paint += 1.0;\n' +
        '   if (av && abs(zz - 79.4) < 0.25 && ax < -0.4) paint += 1.0;\n' +
        '   if (!av && cr) { float d2 = step(0.45, fract(p.x / 9.0)) * (1.0 - smoothstep(0.06, 0.12, abs(zz - 9.0))); paint += d2 * 0.8; }\n' +
        '   alb = mix(alb, pc * (0.55 + 0.45 * n1), clamp(paint, 0.0, 1.0) * (0.55 + 0.45 * step(0.35, n2)));\n' +
        '   vec2 mh = vec2(5.75 * sign(ax + 0.001), row * 80.0 + 48.0); float md = length(vec2(ax, zz + row * 80.0) - mh);\n' +
        '   if (av && md < 0.48) alb = vec3(0.05, 0.045, 0.04) * (0.7 + 0.3 * step(0.5, fract(md * 9.0)));\n' +
        '   wet = 1.0;\n' +
        ' } else {\n' +
        '   vec2 sl = fract(p / 1.6); float seam = step(0.035, sl.x) * step(0.035, sl.y);\n' +
        '   alb = vec3(0.13, 0.125, 0.118) * (0.75 + 0.45 * h21(floor(p / 1.6))) * (0.72 + 0.28 * seam) * (0.85 + 0.3 * n1);\n' +
        '   float curb = (1.0 - smoothstep(0.0, 0.3, abs(A - 15.15))) + (1.0 - smoothstep(0.0, 0.3, abs(zz - 2.85))) + (1.0 - smoothstep(0.0, 0.3, abs(zz - 15.15)));\n' +
        '   alb += vec3(0.08) * clamp(curb, 0.0, 1.0);\n' +
        '   wet = 0.45;\n' +
        ' }\n' +
        ' vec3 amb = uMid * 0.55 + uHor * 0.18 + uTop * 0.4;\n' +
        ' vec3 col = alb * amb;\n' +
        ' float lzA = mod(p.y, 26.0) - 13.0, lzB = mod(p.y + 13.0, 26.0) - 13.0;\n' +
        ' float dA = (ax - 15.0) * (ax - 15.0) + lzA * lzA, dB = (ax + 15.0) * (ax + 15.0) + lzB * lzB;\n' +
        ' vec3 lamp = vec3(1.0, 0.62, 0.32) * (exp(-dA / 30.0) + exp(-dB / 30.0)) * 2.4;\n' +
        ' col += alb * lamp;\n' +
        ' float puddle = smoothstep(0.5, 0.7, fbm3(p * 0.2 + 3.0));\n' +
        ' float w = wet * (0.4 + 0.6 * puddle);\n' +
        ' vec3 V = normalize(vW - cameraPosition);\n' +
        ' vec3 R = vec3(V.x, -V.y, V.z);\n' +
        ' R.xz += (vec2(vnoise(p * 2.6), vnoise(p * 2.6 + 5.0)) - 0.5) * 0.08 * (1.0 - puddle);\n' +
        ' float F = 0.025 + 0.975 * pow(max(1.0 - max(-V.y, 0.0), 0.0), 5.0);\n' +
        ' vec3 sk = skyCol(normalize(vec3(R.x, max(R.y, 0.02), R.z)));\n' +
        ' float open = smoothstep(0.02, 0.25, R.y / (abs(R.x) + 0.04));\n' +
        ' vec2 g = vec2(atan(R.x, -R.z + 1e-6) * 180.0, R.y * 220.0);\n' +
        ' vec3 bref = vec3(0.004, 0.005, 0.008) + vec3(1.0, 0.62, 0.34) * step(0.86, h21(floor(g))) * 0.5 * smoothstep(0.0, 0.3, R.y);\n' +
        ' if (R.z < 0.0 && p.y > -484.0) { float tt = (-484.0 - p.y) / R.z; float hy = tt * R.y; float hx = p.x + R.x * tt;\n' +
        '   if (hy < 52.0 && abs(hx) < 92.0) { open = 0.0; bref = vec3(0.012, 0.01, 0.009) + vec3(0.5, 0.36, 0.2) * 0.25 * exp(-hy / 6.0); } }\n' +
        ' vec3 refl = mix(bref, sk, open);\n' +
        ' col = mix(col, refl, clamp(F * w * 1.2, 0.0, 1.0));\n' +
        ' gl_FragColor = vec4(applyFog(col, vW), 1.0);\n' +
        '}'
    });
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000), groundMat);
    ground.rotation.x = -Math.PI / 2; ground.renderOrder = -5;
    scene.add(ground);
    api.ground = ground;

    /* ================= immeubles ================= */
    var TONES = [[.13, .15, .24], [.17, .19, .29], [.32, .35, .42], [.27, .30, .37], [.20, .22, .27], [.24, .26, .32], [.05, .08, .15], [.07, .10, .18], [.40, .43, .50], [.14, .15, .19]]; // pierre bleu-gris, plus de brique rouge
    var Bx = [], reserved = [], roofs = [], tanks = [];
    var P = L.PODIUM;
    reserved.push([P.x0 - 4, P.x1 + 4, P.z0 - 2, P.z1 + 6]);
    if (NY.TS) NY.TS.reserve.forEach(function (r) { reserved.push(r); });
    function push(x, y0, z, w, h, d, tone, s, kind, top) { Bx.push([x, y0, z, w, h, d, tone[0], tone[1], tone[2], s, kind, top ? 1 : 0]); }
    function trim(x, y, z, w, d, tone, s, th) { push(x, y, z, w + .9, th || .75, d + .9, [tone[0] * 1.25, tone[1] * 1.25, tone[2] * 1.25], s, 9, 0); }
    function building(x, z, w, d, h, tone, s, kind) {
      var stone = kind === 0 || kind === 3;
      if (h > 95 && w > 14 && d > 14) {
        var t1 = h * (.42 + rnd() * .2);
        push(x, 0, z, w, t1, d, tone, s, kind, false);
        if (stone) trim(x, t1 - .75, z, w, d, tone, s, 1.1);
        var w2 = w * .8, d2 = d * .8;
        if (h > 180 && w2 > 12) {
          var t2 = h * (.72 + rnd() * .1);
          push(x, t1, z, w2, t2 - t1, d2, tone, s, kind, false);
          if (stone) trim(x, t2 - .75, z, w2, d2, tone, s, 1.0);
          push(x, t2, z, w2 * .72, h - t2, d2 * .72, tone, s, kind, true);
          if (stone) trim(x, h - .6, z, w2 * .72, d2 * .72, tone, s, .9);
        } else {
          push(x, t1, z, w2, h - t1, d2, tone, s, kind, true);
          if (stone) trim(x, h - .6, z, w2, d2, tone, s, .9);
        }
      } else {
        push(x, 0, z, w, h, d, tone, s, kind, true);
        if (stone) { trim(x, h - .7, z, w, d, tone, s, 1.0); if (h > 24 && rnd() < .7) trim(x, 4.6 + 3.6 * 2, z, w, d, tone, s, .5); }
      }
    }
    function midtown(z) {
      return .34 + 1.4 * Math.exp(-Math.pow((z + 900) / 420, 2)) + 1.2 * Math.exp(-Math.pow((z + 1900) / 380, 2)) + .55 * Math.exp(-Math.pow((z + 300) / 260, 2));
    }
    function hit(x0, x1, z0, z1) {
      for (var i = 0; i < reserved.length; i++) { var r = reserved[i]; if (x1 > r[0] && x0 < r[1] && z1 > r[2] && z0 < r[3]) return true; }
      return false;
    }
    // trajet de la caméra : on dégage les immeubles qu'elle frôlerait
    var path = NY.pathSamples ? NY.pathSamples() : [];
    function clampToPath(x0, x1, z0, z1, h) {
      for (var i = 0; i < path.length; i++) {
        var p = path[i]; if (p[1] < 20) continue;
        var dx = Math.max(x0 - p[0], 0, p[0] - x1), dz = Math.max(z0 - p[2], 0, p[2] - z1);
        if (Math.sqrt(dx * dx + dz * dz) < 34) h = Math.min(h, p[1] - 24);
      }
      return h;
    }
    var ZP = L.ZP, AV = L.AV;
    for (var row = Math.floor(L.ZMIN / ZP); row * ZP < L.ZMAX; row++) {
      var bz0 = row * ZP + 18, bz1 = row * ZP + ZP;
      for (var k = KMIN; k <= KMAX; k++) {
        var bx0 = k * AV + L.WALK, bx1 = (k + 1) * AV - L.WALK;
        var xs = [bx0], x = bx0;
        while (x < bx1 - 10) { var near = Math.min(x - bx0, bx1 - x) < 40; x += near ? 11 + rnd() * 15 : 18 + rnd() * 30; xs.push(Math.min(x, bx1)); }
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
            var h = 16 + Math.pow(rnd(), 2.2) * 150 * m + rnd() * 12;
            if (rnd() < .03 * m) h = 200 + rnd() * 220;
            if (frontage) h *= 1.1;
            h = clampToPath(lx0, lx1, lz0, lz1, h);
            if (h < 10) continue;
            var r = rnd();
            var kind = h > 120 && r < .62 ? 1 : (r < .1 ? 1 : (h > 60 && r > .78 ? 3 : 0));
            var tone = kind === 1 ? TONES[6 + Math.floor(rnd() * 2)] : kind === 3 ? TONES[[2, 3, 9][Math.floor(rnd() * 3)]] : TONES[Math.floor(rnd() * 6)];
            if (h > 140 && kind === 0 && rnd() < .5) tone = TONES[8];
            var gap = .4 + rnd() * .5, w = lx1 - lx0 - gap * 2, d = lz1 - lz0 - gap * 2;
            var cx = (lx0 + lx1) / 2, s = rnd();
            building(cx, cz, w, d, h, tone, s, kind);
            if (h > 140) roofs.push([cx, h + 1.5, cz, s]);
            if (h < 90 && kind !== 1 && rnd() < .4) tanks.push([cx + (rnd() - .5) * w * .4, h, cz + (rnd() - .5) * d * .4, .8 + rnd() * .5]);
          }
        }
      }
    }
    // deux tours emblématiques au loin : une Art déco éclairée et une tour de verre très fine
    var DECO = { x: 122, z: -1950 }, GLASS = { x: -118, z: -1430 };
    [[56, 0, 78], [46, 78, 240], [34, 240, 320], [24, 320, 362], [16, 362, 388]].forEach(function (t) { push(DECO.x, t[1], DECO.z, t[0], t[2] - t[1], t[0], TONES[8], .37, 2, t[2] === 388); });
    roofs.push([DECO.x, 470, DECO.z, .1]);
    [[38, 0, 300], [32, 300, 420], [24, 420, 452]].forEach(function (t) { push(GLASS.x, t[1], GLASS.z, t[0], t[2] - t[1], t[0], TONES[7], .81, 1, t[2] === 452); });
    roofs.push([GLASS.x, 455, GLASS.z, .6]);
    api.DECO = DECO;

    var box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0);
    var NB = Bx.length;
    var aPos = new Float32Array(NB * 3), aSize = new Float32Array(NB * 3), aTone = new Float32Array(NB * 3), aInfo = new Float32Array(NB * 3);
    Bx.forEach(function (b, i) {
      aPos.set([b[0], b[1], b[2]], i * 3); aSize.set([b[3], b[4], b[5]], i * 3);
      aTone.set([b[6], b[7], b[8]], i * 3); aInfo.set([b[9], b[10], b[11]], i * 3);
    });
    var bGeo = NY.instanced(box, { aPos: { array: aPos, size: 3 }, aSize: { array: aSize, size: 3 }, aTone: { array: aTone, size: 3 }, aInfo: { array: aInfo, size: 3 } }, NB);

    NY.FACADE = [
      // ville reflétée dans les vitrages : ciel, silhouettes d'immeubles et fenêtres allumées
      'vec3 reflCity(vec3 R){',
      '  vec3 s = skyCol(normalize(vec3(R.x, max(R.y, 0.0) * 0.85 + 0.02, R.z)));',
      '  float az = atan(R.x, -R.z + 1e-6);',
      '  float hb = 0.04 + 0.2 * h11(floor(az * 26.0) + 7.0) * (0.4 + 0.6 * h11(floor(az * 6.0)));',
      '  float b = 1.0 - smoothstep(hb - 0.004, hb + 0.004, R.y);',
      '  vec2 g = vec2(az * 240.0, R.y * 260.0);',
      '  vec3 bc = vec3(0.006, 0.007, 0.011) + uGlow * 0.04 + vec3(1.0, 0.66, 0.38) * step(0.8, h21(floor(g))) * step(0.25, fract(g.x)) * step(0.3, fract(g.y)) * 0.55;',
      '  return mix(s, bc, b);',
      '}',
      // intérieur de bureau vu à travers la fenêtre (interior mapping)
      'vec3 office(vec2 f, vec3 rd, float cw, float fh, float r, float cool){',
      '  float D = cw * 1.4 + 2.5;',
      '  vec3 p = vec3(f.x * cw, f.y * fh, 0.0);',
      '  vec3 rr = rd; rr.z = max(rr.z, 0.05);',
      '  float tx = ((rr.x > 0.0 ? cw : 0.0) - p.x) / (abs(rr.x) < 1e-4 ? 1e-4 : rr.x);',
      '  float ty = ((rr.y > 0.0 ? fh : 0.0) - p.y) / (abs(rr.y) < 1e-4 ? 1e-4 : rr.y);',
      '  float tz = (D - p.z) / rr.z;',
      '  float t = min(min(tx, ty), tz);',
      '  vec3 h = p + rr * t;',
      '  vec3 lc = mix(vec3(1.0, 0.74, 0.46), vec3(0.82, 0.92, 1.0), cool);',
      '  vec3 c;',
      '  if (t == tz) {',
      '    c = mix(vec3(0.42, 0.36, 0.3), vec3(0.3, 0.33, 0.38), cool) * 0.55;',
      '    float cell = floor(h.x / 1.7 + r * 9.0);',
      '    float person = step(0.55, h21(vec2(cell, r * 17.0)));',
      '    c *= 1.0 - 0.6 * step(h.y, 0.76);',
      '    float mon = step(0.82, h.y) * step(h.y, 1.22) * step(0.25, fract(h.x / 1.7 + r * 9.0)) * step(fract(h.x / 1.7 + r * 9.0), 0.62) * person;',
      '    c += vec3(0.35, 0.6, 1.0) * mon * 1.6;',
      '    float art = step(1.5, h.y) * step(h.y, 2.4) * step(0.7, h21(vec2(floor(h.x / 3.0), r * 5.0))) * step(0.15, fract(h.x / 3.0)) * step(fract(h.x / 3.0), 0.75);',
      '    c = mix(c, vec3(0.5, 0.25, 0.12) * (0.5 + h21(vec2(floor(h.x / 3.0), 2.0))), art);',
      '  } else if (t == ty) {',
      '    if (rr.y > 0.0) {',
      '      vec2 q = fract(vec2(h.x / 1.8, h.z / 2.4)); float panel = step(0.18, q.x) * step(q.x, 0.82) * step(0.32, q.y) * step(q.y, 0.68);',
      '      c = vec3(0.22) + vec3(3.2) * panel;',
      '    } else {',
      '      c = vec3(0.08, 0.075, 0.07) * (0.8 + 0.2 * vnoise(h.xz * 3.0));',
      '    }',
      '  } else {',
      '    c = mix(vec3(0.36, 0.32, 0.28), vec3(0.28, 0.3, 0.34), cool) * 0.45;',
      '    c *= 1.0 - 0.5 * step(h.y, 0.76);',
      '  }',
      '  return c * lc / (1.0 + h.z * 0.09);',
      '}'
    ].join('\n');

    var bMat = new THREE.ShaderMaterial({
      uniforms: U, extensions: { derivatives: true },
      vertexShader: 'attribute vec3 aPos; attribute vec3 aSize; attribute vec3 aTone; attribute vec3 aInfo;\n' +
        'varying vec3 vW; varying vec3 vN; varying vec3 vTone; varying vec3 vInfo; varying float vTop; varying float vBase;\n' +
        'void main(){ vec3 w = aPos + position * aSize; vW = w; vN = normal; vTone = aTone; vInfo = aInfo; vTop = aPos.y + aSize.y; vBase = aPos.y;\n' +
        ' gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
      fragmentShader: C + '\n' + NY.FACADE + '\nvarying vec3 vW; varying vec3 vN; varying vec3 vTone; varying vec3 vInfo; varying float vTop; varying float vBase;\n' +
        'void main(){\n' +
        ' vec3 n = vN; float s = vInfo.x; float kind = vInfo.y;\n' +
        ' vec3 V = normalize(vW - cameraPosition); float dist = length(vW - cameraPosition);\n' +
        ' vec3 amb = uMid * 0.7 + uTop * 0.5 + uHor * 0.25 * (1.0 - uNight);\n' +
        ' vec3 col;\n' +
        ' if (n.y > 0.5) {\n' +
        '   col = vTone * 0.35 * amb + vec3(0.004);\n' +
        '   col *= 0.75 + 0.25 * vnoise(vW.xz * 0.7);\n' +
        '   if (kind > 8.5) col = vTone * (amb * 0.45 + uHor * 0.08 * uSunI);\n' +
        ' } else if (n.y < -0.5) {\n' +
        '   col = vTone * 0.25 * amb;\n' +
        ' } else if (kind > 8.5) {\n' +
        '   float sh = smoothstep(vBase, vBase + 0.3, vW.y);\n' +
        '   col = vTone * amb * (0.45 + 0.55 * sh) + vTone * uHor * 0.3 * uSunI * max(dot(n, uSunDir), 0.0);\n' +
        '   col += vTone * vec3(1.0, 0.6, 0.3) * 0.5 * exp(-vW.y / 9.0);\n' +
        ' } else {\n' +
        '   vec2 Tv = vec2(-n.z, n.x);\n' +
        '   float u = dot(vW.xz, Tv); float v = vW.y;\n' +
        '   bool glass = kind > 0.5 && kind < 1.5; bool modern = kind > 2.5 && kind < 3.5;\n' +
        '   float fh = glass ? 4.0 : modern ? 3.9 : 3.6; float cw = glass ? 1.6 : modern ? 3.2 : 2.6;\n' +
        '   vec2 cell = vec2(floor(u / cw), floor(v / fh)); vec2 f = vec2(fract(u / cw), fract(v / fh));\n' +
        '   float wx0 = glass ? 0.04 : modern ? 0.08 : 0.22, wx1 = 1.0 - wx0, wy0 = glass ? 0.26 : modern ? 0.2 : 0.24, wy1 = glass ? 0.98 : modern ? 0.9 : 0.8;\n' +
        '   float win = step(wx0, f.x) * step(f.x, wx1) * step(wy0, f.y) * step(f.y, wy1);\n' +
        '   if (v < 5.0) win = 0.0;\n' +
        '   if (vTop - v < 1.4 && vInfo.z > 0.5) win = 0.0;\n' +
        '   vec2 nf = floor(n.xz + 0.5);\n' +
        '   float r = h21(cell + vec2(s * 61.0 + nf.x * 13.0, s * 37.0 + nf.y * 7.0));\n' +
        '   float litP = 0.16 + 0.38 * fract(s * 7.13) + uNight * 0.08;\n' +
        '   float zone = step(0.3, h21(vec2(floor(v / (fh * 3.0)), floor(u / (cw * 5.0))) + s * 3.1));\n' +
        '   float lit = step(1.0 - litP, r) * zone;\n' +
        '   float cool = step(0.62, fract(r * 31.0));\n' +
        '   float hi = smoothstep(15.0, 300.0, v);\n' +
        '   float sunF = max(dot(n, uSunDir), 0.0);\n' +
        '   vec3 wall = vTone * (amb * (0.75 + 0.45 * hi) + uSun * uSunI * 0.9 * sunF + uHor * 0.35 * hi * (1.0 - uNight) * (0.3 + 0.7 * abs(n.x)));\n' +
        '   wall += vTone * vec3(1.0, 0.58, 0.3) * 0.7 * exp(-v / 10.0);\n' +
        '   if (!glass) {\n' +
        '     float edge = smoothstep(0.0, 0.05, f.x - wx0) * smoothstep(0.0, 0.05, wx1 - f.x);\n' +
        '     float lintel = step(wy1, f.y) * step(f.y, wy1 + 0.05);\n' +
        '     float sill = step(wy0 - 0.045, f.y) * step(f.y, wy0);\n' +
        '     wall *= 1.0 - 0.35 * lintel * step(wx0, f.x) * step(f.x, wx1);\n' +
        '     wall *= 1.0 + 0.4 * sill * step(wx0 - 0.03, f.x) * step(f.x, wx1 + 0.03);\n' +
        '     float pier = modern ? 0.0 : step(0.5, fract(u / (cw * 2.0))) * 0.06;\n' +
        '     wall *= 1.0 - pier;\n' +
        '     float band = mod(cell.y, 6.0 + floor(s * 5.0)); wall *= 1.0 + 0.3 * step(band, 0.5) * step(0.82, f.y) - 0.25 * step(band, 0.5) * step(0.72, f.y) * step(f.y, 0.82);\n' +
        '     if (v < 9.0 && !modern) wall *= 0.9 + 0.1 * step(0.08, fract(v / 0.9));\n' +
        '     wall *= 0.9 + 0.2 * vnoise(vec2(u, v) * 0.6);\n' +
        '     win *= edge > 0.0 ? 1.0 : 0.0;\n' +
        '   } else {\n' +
        '     float mull = step(0.04, f.x) * step(f.x, 0.96);\n' +
        '     wall = mix(vec3(0.012, 0.016, 0.022), wall, 0.25);\n' +
        '     win *= mull;\n' +
        '   }\n' +
        '   vec3 pn = normalize(n + vec3(Tv.x, 0.0, Tv.y) * (h21(cell + 3.7) - 0.5) * 0.05 + vec3(0.0, (h21(cell + 9.1) - 0.5) * 0.035, 0.0));\n' +
        '   vec3 R = reflect(V, pn);\n' +
        '   float cosT = max(dot(-V, n), 0.0);\n' +
        '   float F = 0.04 + 0.96 * pow(max(1.0 - cosT, 0.0), 5.0);\n' +
        '   vec3 refl = reflCity(R);\n' +
        '   vec3 rd = vec3(dot(V.xz, Tv), V.y, -dot(V, n));\n' +
        '   vec3 inner = vec3(0.0);\n' +
        '   if (lit > 0.5 && uDetail > 0.5) inner = office(f, rd, cw, fh, r, cool);\n' +
        '   else if (lit > 0.5) inner = mix(vec3(1.0, 0.7, 0.42), vec3(0.8, 0.9, 1.0), cool) * 0.9;\n' +
        // fenêtres néon : une tour sur deux s'allume dans une couleur franche (l'une d'elles suit le chapitre)
        '   float nI = floor(fract(s * 13.7) * 5.0);\n' +
        '   vec3 nh = nI < 0.5 ? accN(uAcc, 0.5) : nI < 1.5 ? vec3(1.0, 0.16, 0.5) : nI < 2.5 ? vec3(0.12, 0.78, 1.0) : nI < 3.5 ? vec3(0.62, 0.3, 1.0) : vec3(1.0, 0.42, 0.12);\n' +
        '   float neonB = step(0.42, fract(s * 5.31)) * (0.55 + 0.45 * step(0.5, fract(r * 17.0)));\n' +
        '   inner = mix(inner, dot(inner, vec3(0.3333)) * nh * 2.4, neonB * 0.85);\n' +
        '   float blind = step(0.75, fract(r * 91.0)) * step(1.0 - fract(r * 53.0) * 0.7, f.y);\n' +
        '   inner = mix(inner, inner * 0.25 + vec3(0.06, 0.05, 0.04) * lit, blind);\n' +
        '   float tint = glass ? 0.55 : 0.85;\n' +
        '   vec3 pane = inner * tint + refl * mix(glass ? 0.55 : 0.32, 1.0, F) * (lit > 0.5 ? 0.35 : 1.0);\n' +
        '   vec3 detailed = mix(wall, pane, win);\n' +
        '   float px = max(fwidth(u) / cw, fwidth(v) / fh);\n' +
        '   float winFrac = (wx1 - wx0) * (wy1 - wy0);\n' +
        '   vec3 avgIn = mix(vec3(1.0, 0.7, 0.44), vec3(0.8, 0.9, 1.0), 0.4) * 0.55 * litP * zone;\n' +
        '   avgIn = mix(avgIn, dot(avgIn, vec3(0.3333)) * nh * 2.4, step(0.42, fract(s * 5.31)) * 0.65);\n' +
        '   vec3 avg = mix(wall, avgIn + refl * (glass ? 0.5 : 0.3), winFrac);\n' +
        '   col = mix(detailed, avg, max(smoothstep(0.08, 0.24, px), smoothstep(700.0, 1500.0, dist)));\n' +
        '   if (v < 4.6) {\n' +
        '     float shopId = floor(u / 7.0); float shop = step(0.3, h21(vec2(shopId, s * 31.0)));\n' +
        '     float fx = fract(u / 7.0);\n' +
        '     vec3 sc = mix(vec3(1.0, 0.72, 0.42), vec3(0.95, 0.9, 0.82), step(0.6, h21(vec2(shopId, 5.0)))) * (1.2 + 1.2 * h21(vec2(shopId, 3.0)));\n' +
        '     float glassS = shop * step(0.06, fx) * step(fx, 0.94) * step(0.5, v) * step(v, 3.6);\n' +
        '     col = mix(wall * 0.5, sc * (0.6 + 0.4 * step(0.5, fract(fx * 6.0 + 0.2))) + refl * F * 0.6, glassS);\n' +
        '     float signb = step(0.8, h21(vec2(shopId, s))) * step(3.75, v) * step(v, 4.35) * step(0.15, fx) * step(fx, 0.85);\n' +
        '     float sI = floor(h21(vec2(shopId, 8.0)) * 4.0);\n' +
        '     vec3 sgc = sI < 0.5 ? vec3(1.0, 0.2, 0.55) : sI < 1.5 ? vec3(0.15, 0.85, 1.0) : sI < 2.5 ? accN(uAcc, 0.6) : vec3(1.0, 0.7, 0.2);\n' +
        '     col += sgc * 2.6 * signb;\n' +
        '   }\n' +
        '   if (kind > 1.5 && kind < 2.5) col += vec3(1.0, 0.82, 0.55) * 1.4 * smoothstep(230.0, 390.0, v) * (0.5 + 0.5 * win);\n' +
        '   float crown = step(0.62, s) * step(130.0, vTop) * vInfo.z * smoothstep(vTop - 16.0, vTop - 2.0, v);\n' +
        '   float cI = floor(fract(s * 29.3) * 4.0);\n' +
        '   vec3 crc = cI < 0.5 ? vec3(1.0, 0.8, 0.5) : cI < 1.5 ? vec3(1.0, 0.25, 0.6) : cI < 2.5 ? vec3(0.2, 0.8, 1.0) : accN(uAcc2, 0.7);\n' +
        '   col += crc * crown * (0.3 + 1.8 * uNight) * (0.6 + 0.4 * win);\n' +
        ' }\n' +
        ' gl_FragColor = vec4(applyFog(col, vW), 1.0);\n' +
        '}'
    });
    var city = new THREE.Mesh(bGeo, bMat); city.frustumCulled = false;
    scene.add(city);
    api.buildings = city;

    /* flèche de la tour Art déco */
    var spire = new THREE.Mesh(new THREE.CylinderGeometry(.6, 3.2, 82, 8), new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: C + '\nvarying vec3 vW; void main(){ float b = 0.6 + 0.4 * step(0.5, fract(vW.y / 3.0)); gl_FragColor = vec4(applyFog(vec3(1.0, 0.8, 0.52) * b * 2.0, vW), 1.0); }'
    }));
    spire.position.set(DECO.x, 388 + 41, DECO.z); scene.add(spire);

    /* châteaux d'eau en bois */
    if (tanks.length) {
      var tGeo = NY.merge([
        { g: new THREE.CylinderGeometry(1.6, 1.6, 3.2, 12, 1), m: NY.mat4(0, 3.0, 0), part: 0 },
        { g: new THREE.ConeGeometry(1.85, 1.5, 12), m: NY.mat4(0, 5.35, 0), part: 1 },
        { g: new THREE.BoxGeometry(.18, 1.4, .18), m: NY.mat4(1, .7, 1), part: 2 },
        { g: new THREE.BoxGeometry(.18, 1.4, .18), m: NY.mat4(-1, .7, 1), part: 2 },
        { g: new THREE.BoxGeometry(.18, 1.4, .18), m: NY.mat4(1, .7, -1), part: 2 },
        { g: new THREE.BoxGeometry(.18, 1.4, .18), m: NY.mat4(-1, .7, -1), part: 2 }
      ]);
      var aT = new Float32Array(tanks.length * 4);
      tanks.forEach(function (t, i) { aT.set(t, i * 4); });
      var tm = new THREE.Mesh(NY.instanced(tGeo, { aT: { array: aT, size: 4 } }, tanks.length), new THREE.ShaderMaterial({
        uniforms: U,
        vertexShader: 'attribute vec4 aT; attribute float part; varying vec3 vW; varying vec3 vN; varying float vP; void main(){ vec3 w = aT.xyz + position * aT.w; vW = w; vN = normal; vP = part; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
        fragmentShader: C + '\nvarying vec3 vW; varying vec3 vN; varying float vP; void main(){ vec3 base = vP > 1.5 ? vec3(0.03) : vec3(0.16, 0.085, 0.045); float l = 0.4 + 0.5 * max(vN.y, 0.0) + 0.3 * abs(vN.x); float slat = 0.8 + 0.2 * step(0.5, fract(vW.y * 2.2)); vec3 c = base * l * slat * (uMid + uHor * 0.4 * uSunI + uTop); gl_FragColor = vec4(applyFog(c, vW), 1.0); }'
      }));
      tm.frustumCulled = false; scene.add(tm);
    }

    /* ================= lumières : halos et reflets sur la chaussée ================= */
    // halo face caméra (avec une fine traînée horizontale façon objectif anamorphique)
    function glowLayer(n, dynamic) {
      var base = new THREE.PlaneGeometry(2, 2);
      var aP = new Float32Array(n * 3), aC = new Float32Array(n * 4);
      var g = NY.instanced(base, { aP: { array: aP, size: 3 }, aC: { array: aC, size: 4 } }, n);
      if (dynamic) { g.attributes.aP.setUsage(THREE.DynamicDrawUsage); g.attributes.aC.setUsage(THREE.DynamicDrawUsage); }
      var m = new THREE.Mesh(g, new THREE.ShaderMaterial({
        uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: C + '\nattribute vec3 aP; attribute vec4 aC; varying vec2 vQ; varying vec3 vC; varying float vS;\n' +
          'void main(){ vec4 mv = viewMatrix * vec4(aP, 1.0); float d = -mv.z; vec4 c = projectionMatrix * mv;\n' +
          ' float s = max(aC.w, d * 0.0028); vS = aC.w / s;\n' +
          ' c.xy += position.xy * vec2(s * 3.0, s) * vec2(projectionMatrix[0][0], projectionMatrix[1][1]);\n' +
          ' vQ = position.xy * vec2(3.0, 1.0); vC = aC.rgb * (1.0 - fogAmt(aP) * 0.9) * (d < 0.5 ? 0.0 : 1.0);\n' +
          ' gl_Position = c; }',
        fragmentShader: 'varying vec2 vQ; varying vec3 vC; varying float vS;\n' +
          'void main(){ float r = length(vQ); float core = exp(-r * r * 9.0); float halo = exp(-r * r * 1.6) * 0.16;\n' +
          ' float flare = exp(-abs(vQ.y) * 26.0) * exp(-abs(vQ.x) * 0.9) * 0.08;\n' +
          ' gl_FragColor = vec4(vC * (core + halo + flare) * (0.35 + 0.65 * vS), 1.0); }'
      }));
      m.frustumCulled = false; m.renderOrder = 5; scene.add(m);
      return { mesh: m, P: aP, Cc: aC, g: g, n: n };
    }
    // traînée lumineuse sur l'asphalte mouillé, dans l'axe de la caméra
    function streakLayer(n, dynamic) {
      var base = new THREE.PlaneGeometry(2, 2);
      var aP = new Float32Array(n * 3), aC = new Float32Array(n * 4);
      var g = NY.instanced(base, { aP: { array: aP, size: 3 }, aC: { array: aC, size: 4 } }, n);
      if (dynamic) { g.attributes.aP.setUsage(THREE.DynamicDrawUsage); g.attributes.aC.setUsage(THREE.DynamicDrawUsage); }
      var m = new THREE.Mesh(g, new THREE.ShaderMaterial({
        uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
        vertexShader: C + '\nattribute vec3 aP; attribute vec4 aC; varying vec2 vQ; varying vec3 vC; varying vec3 vW;\n' +
          'void main(){ vec3 cp = cameraPosition; float h = max(aP.y, 0.05);\n' +
          ' vec3 m = vec3(aP.x, -h, aP.z); float k = cp.y / max(cp.y + h, 0.01); vec3 g = cp + (m - cp) * k; g.y = 0.03;\n' +
          ' vec2 dir = cp.xz - g.xz; float dd = length(dir); dir = dd > 0.001 ? dir / dd : vec2(0.0, 1.0);\n' +
          ' float len = (1.5 + dd * 0.22 + h * 1.6) * (cp.y > 0.2 ? 1.0 : 0.0); float wid = aC.w;\n' +
          ' vec2 side = vec2(-dir.y, dir.x);\n' +
          ' vec3 w = g + vec3(dir.x, 0.0, dir.y) * (position.y * 0.5 + 0.35) * len + vec3(side.x, 0.0, side.y) * position.x * wid;\n' +
          ' vQ = position.xy; vW = w; vC = aC.rgb * (1.0 - fogAmt(g));\n' +
          ' gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
        fragmentShader: C + '\nvarying vec2 vQ; varying vec3 vC; varying vec3 vW;\n' +
          'void main(){ float t = vQ.y * 0.5 + 0.5; float a = exp(-vQ.x * vQ.x * 5.0) * pow(max(1.0 - abs(vQ.y), 0.0), 1.3);\n' +
          ' float rip = 0.45 + 0.75 * vnoise(vec2(vW.x * 1.3, vW.z * 6.0)) * vnoise(vW.xz * 0.9);\n' +
          ' float puddle = smoothstep(0.45, 0.72, fbm3(vW.xz * 0.2 + 3.0));\n' +
          ' gl_FragColor = vec4(vC * a * rip * (0.35 + 0.75 * puddle) * 0.55, 1.0); }'
      }));
      m.frustumCulled = false; m.renderOrder = 4; scene.add(m);
      return { mesh: m, P: aP, Cc: aC, g: g, n: n };
    }
    api.glowLayer = glowLayer; api.streakLayer = streakLayer;

    /* ================= mobilier urbain : lampadaires et feux ================= */
    var lamps = [];
    for (var lz = Math.round(L.ZMAX / 26) * 26; lz > L.ZMIN; lz -= 26) { lamps.push([15.0, lz + 13, 1]); lamps.push([-15.0, lz, -1]); }
    lamps = lamps.filter(function (l) { return !(l[1] < P.z1 + 2 && l[1] > P.z0 - 2); });
    var lampCol = [1.0, .66, .36];
    (function () {
      var poleG = NY.merge([
        { g: new THREE.CylinderGeometry(.12, .17, 8.6, 8), m: NY.mat4(0, 4.3, 0), part: 0 },
        { g: new THREE.CylinderGeometry(.26, .3, .8, 8), m: NY.mat4(0, .4, 0), part: 0 },
        { g: new THREE.BoxGeometry(2.3, .12, .12), m: NY.mat4(-1.05, 8.5, 0), part: 0 },
        { g: new THREE.BoxGeometry(.9, .22, .5), m: NY.mat4(-2.15, 8.4, 0), part: 1 }
      ]);
      var aL = new Float32Array(lamps.length * 3);
      lamps.forEach(function (l, i) { aL.set([l[0] + l[2] * 2.15, l[1], l[2]], i * 3); });
      var m = new THREE.Mesh(NY.instanced(poleG, { aL: { array: aL, size: 3 } }, lamps.length), new THREE.ShaderMaterial({
        uniforms: U,
        vertexShader: 'attribute vec3 aL; attribute float part; varying vec3 vW; varying vec3 vN; varying float vP;\n' +
          'void main(){ vec3 p = position; p.x *= aL.z; vec3 w = vec3(aL.x, 0.0, aL.y) + p; vW = w; vN = normal; vP = part; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
        fragmentShader: C + '\nvarying vec3 vW; varying vec3 vN; varying float vP;\n' +
          'void main(){ vec3 c = vec3(0.012, 0.014, 0.016) * (1.0 + 2.0 * max(vN.y, 0.0)) + vec3(0.06, 0.04, 0.02) * exp(-vW.y / 3.0);\n' +
          ' if (vP > 0.5 && vN.y < -0.5) c = vec3(3.0, 1.9, 1.0);\n' +
          ' gl_FragColor = vec4(applyFog(c, vW), 1.0); }'
      }));
      m.frustumCulled = false; scene.add(m);
      // cônes de lumière volumétriques
      var cone = new THREE.CylinderGeometry(.25, 4.2, 8.2, 24, 1, true); cone.translate(0, -4.1, 0);
      var aCo = new Float32Array(lamps.length * 3);
      lamps.forEach(function (l, i) { aCo.set([l[0], 8.35, l[1]], i * 3); });
      var cm = new THREE.Mesh(NY.instanced(cone, { aCo: { array: aCo, size: 3 } }, lamps.length), new THREE.ShaderMaterial({
        uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        vertexShader: C + '\nattribute vec3 aCo; varying vec3 vW; varying vec3 vN; varying float vH;\n' +
          'void main(){ vec3 w = aCo + position; vW = w; vN = normalize(vec3(normal.x, 0.0, normal.z)); vH = -position.y / 8.2; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
        fragmentShader: C + '\nvarying vec3 vW; varying vec3 vN; varying float vH;\n' +
          'void main(){ vec3 V = normalize(cameraPosition - vW); float edge = pow(abs(dot(V, vN)), 1.6);\n' +
          ' float dust = 0.7 + 0.3 * vnoise(vec2(vW.y * 1.5 - uTime * 0.25, (vW.x + vW.z) * 1.2));\n' +
          ' float a = edge * pow(max(1.0 - vH, 0.0), 1.2) * smoothstep(0.0, 0.08, vH) * dust * 0.05 * (0.6 + 0.6 * uNight);\n' +
          ' gl_FragColor = vec4(vec3(1.0, 0.66, 0.36) * a * (1.0 - fogAmt(vW)), 1.0); }'
      }));
      cm.frustumCulled = false; cm.renderOrder = 6; scene.add(cm);
      api.cones = cm;
    })();
    var lampGlow = glowLayer(lamps.length * 2, false), lampStreak = streakLayer(lamps.length, false);
    lamps.forEach(function (l, i) {
      lampGlow.P.set([l[0], 8.2, l[1]], i * 3); lampGlow.Cc.set([lampCol[0] * 9, lampCol[1] * 9, lampCol[2] * 9, .45], i * 4);
      lampStreak.P.set([l[0], 8.2, l[1]], i * 3); lampStreak.Cc.set([lampCol[0] * 2.6, lampCol[1] * 2.6, lampCol[2] * 2.6, 1.4], i * 4);
    });
    // lampadaires des autres avenues : simples points lumineux
    var farLamps = [];
    for (var av = KMIN; av <= KMAX + 1; av++) { if (av === 0) continue; for (var fz = Math.round(L.ZMAX / 26) * 26; fz > L.ZMIN; fz -= 26) { farLamps.push([av * AV + 15, fz + 13]); farLamps.push([av * AV - 15, fz]); } }
    var farGlow = glowLayer(farLamps.length, false);
    farLamps.forEach(function (l, i) { farGlow.P.set([l[0], 8.2, l[1]], i * 3); farGlow.Cc.set([9, 5.9, 3.2, .45], i * 4); });

    /* feux de signalisation sur l'avenue principale */
    var ROWS = [];
    for (var rw = Math.ceil(L.TUNNEL / ZP) ; rw * ZP < L.ZMAX - 30; rw++) ROWS.push(rw);
    // ROWS contient les numéros de rangée ; le croisement occupe z ∈ [r*80+3, r*80+15]
    function phase(t, r) { var x = (t + r * 6.4) % 28; if (x < 0) x += 28; return x; }
    api.avenueState = function (t, r) { var x = phase(t, r); return x < 13 ? 0 : x < 16 ? 1 : 2; };      // 0 vert, 1 orange, 2 rouge
    api.crossState = function (t, r) { var x = phase(t, r); return x >= 17 && x < 24.5 ? 0 : x >= 24.5 && x < 27 ? 1 : 2; };
    (function () {
      var parts = [];
      // mât côté circulation qui s'éloigne (x > 0), bras au-dessus des voies, feux tournés vers +z
      parts.push({ g: new THREE.CylinderGeometry(.16, .2, 7.2, 8), m: NY.mat4(17.6, 3.6, 0), part: 0 });
      parts.push({ g: new THREE.BoxGeometry(15.4, .2, .2), m: NY.mat4(10.0, 6.95, 0), part: 0 });
      [3.9, 7.6, 11.3].forEach(function (x) { parts.push({ g: new THREE.BoxGeometry(.42, 1.15, .34), m: NY.mat4(x, 6.25, .05), part: 1 }); });
      parts.push({ g: new THREE.BoxGeometry(.38, 1.05, .3), m: NY.mat4(17.6, 3.2, .3), part: 1 });
      // mât côté circulation qui arrive (x < 0)
      parts.push({ g: new THREE.CylinderGeometry(.16, .2, 7.2, 8), m: NY.mat4(-17.6, 3.6, 18), part: 0 });
      parts.push({ g: new THREE.BoxGeometry(15.4, .2, .2), m: NY.mat4(-10.0, 6.95, 18), part: 0 });
      [-3.9, -7.6, -11.3].forEach(function (x) { parts.push({ g: new THREE.BoxGeometry(.42, 1.15, .34), m: NY.mat4(x, 6.25, 17.95), part: 1 }); });
      var g = NY.merge(parts);
      var aR = new Float32Array(ROWS.length);
      ROWS.forEach(function (r, i) { aR[i] = r * ZP; });
      var m = new THREE.Mesh(NY.instanced(g, { aR: { array: aR, size: 1 } }, ROWS.length), new THREE.ShaderMaterial({
        uniforms: U,
        vertexShader: 'attribute float aR; attribute float part; varying vec3 vW; varying vec3 vN; void main(){ vec3 w = position + vec3(0.0, 0.0, aR); vW = w; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
        fragmentShader: C + '\nvarying vec3 vW; varying vec3 vN; void main(){ vec3 c = vec3(0.01, 0.011, 0.012) * (1.0 + 2.5 * max(vN.y, 0.0)) + (uMid + uHor * 0.3) * 0.02; gl_FragColor = vec4(applyFog(c, vW), 1.0); }'
      }));
      m.frustumCulled = false; scene.add(m);
    })();
    var sigN = ROWS.length * 7;
    var sigGlow = glowLayer(sigN, true), sigStreak = streakLayer(sigN, true);
    var SIGC = [[.1, 1, .55], [1, .62, .05], [1, .06, .04]];
    function updateSignals(t) {
      var k = 0;
      ROWS.forEach(function (r) {
        var zs = r * ZP, sA = api.avenueState(t, r), sC = api.crossState(t, r);
        // trois feux au-dessus des voies (vers la caméra), un feu piéton/transversal, trois feux de dos
        [3.9, 7.6, 11.3].forEach(function (x) {
          var c = SIGC[sA], y = sA === 0 ? 5.9 : sA === 1 ? 6.25 : 6.6, vis = camPos.z > zs + .3 ? 1 : .04;
          sigGlow.P.set([x, y, zs + .25], k * 3); sigGlow.Cc.set([c[0] * 14 * vis, c[1] * 14 * vis, c[2] * 14 * vis, .24], k * 4);
          sigStreak.P.set([x, y, zs + .25], k * 3); sigStreak.Cc.set([c[0] * 1.3 * vis, c[1] * 1.3 * vis, c[2] * 1.3 * vis, .4], k * 4); k++;
        });
        var cc = SIGC[sC];
        sigGlow.P.set([17.6, 3.2, zs + .5], k * 3); sigGlow.Cc.set([cc[0] * 8, cc[1] * 8, cc[2] * 8, .18], k * 4);
        sigStreak.P.set([17.6, 3.2, zs + .5], k * 3); sigStreak.Cc.set([cc[0] * 1.5, cc[1] * 1.5, cc[2] * 1.5, .4], k * 4); k++;
        [-3.9, -7.6, -11.3].forEach(function (x) {
          sigGlow.P.set([x, 6.25, zs + 18.2], k * 3); sigGlow.Cc.set([0, 0, 0, .1], k * 4);
          sigStreak.P.set([x, 6.25, zs + 18.2], k * 3); sigStreak.Cc.set([0, 0, 0, .1], k * 4); k++;
        });
      });
      sigGlow.g.attributes.aC.needsUpdate = true; sigStreak.g.attributes.aC.needsUpdate = true;
      sigGlow.g.attributes.aP.needsUpdate = true; sigStreak.g.attributes.aP.needsUpdate = true;
    }

    /* ================= circulation ================= */
    var PAINTS = [[.62, .42, .02], [.62, .42, .02], [.62, .42, .02], [.012, .012, .014], [.012, .012, .014], [.012, .012, .014], [.2, .21, .23], [.03, .05, .1], [.18, .02, .025], [.5, .5, .52], [.05, .07, .06]];
    function newCar(taxiBias) {
      var taxi = rnd() < (taxiBias || .3);
      var p = taxi ? [.62, .42, .02] : PAINTS[3 + Math.floor(rnd() * (PAINTS.length - 3))];
      return { s: 0, v: 9 + rnd() * 3, v0: 11 + rnd() * 4, taxi: taxi, col: p, brake: 0, hazard: 0 };
    }
    var lanesA = [];  // avenue principale
    L.LANES.forEach(function (x) {
      [1, -1].forEach(function (side) {
        var dir = side > 0 ? -1 : 1;           // x > 0 : on s'éloigne (−z) ; x < 0 : on arrive (+z)
        var lane = { x: x * side, dir: dir, cars: [], from: dir < 0 ? L.ZMAX : L.TUNNEL, to: dir < 0 ? L.TUNNEL : L.ZMAX };
        var len = Math.abs(lane.to - lane.from), n = 17 + Math.floor(rnd() * 4);
        for (var i = 0; i < n; i++) { var c = newCar(); c.s = len * (i / n) + rnd() * 8; lane.cars.push(c); }
        lane.cars.sort(function (a, b) { return b.s - a.s; });
        lanesA.push(lane);
      });
    });
    var lanesC = [];  // rues transversales (sens unique)
    ROWS.forEach(function (r) {
      var dir = (r & 1) ? 1 : -1;
      var lane = { r: r, z: r * ZP + 8.2, dir: dir, cars: [], from: -150 * dir, to: 150 * dir };
      for (var i = 0; i < 6; i++) { var c = newCar(.4); c.s = 300 * (i / 6) + rnd() * 10; c.v0 = 8 + rnd() * 3; lane.cars.push(c); }
      lane.cars.sort(function (a, b) { return b.s - a.s; });
      lanesC.push(lane);
    });
    var parked = [];
    ROWS.forEach(function (r) {
      [4.6, 13.0].forEach(function (zz) {
        [-1, 1].forEach(function (sd) {
          for (var x = 24; x < 140; x += 6.2 + rnd() * 2.5) if (rnd() < .78) parked.push({ x: sd * x, z: r * ZP + zz, ang: (rnd() < .5 ? 1 : -1) * Math.PI / 2, col: PAINTS[3 + Math.floor(rnd() * (PAINTS.length - 3))], taxi: false, hazard: 0 });
        });
      });
    });
    // quelques taxis arrêtés le long du trottoir, feux de détresse allumés
    [[-12.6, -95], [12.6, -205], [12.6, -362], [-12.6, -300]].forEach(function (p) { parked.push({ x: p[0], z: p[1], ang: p[0] > 0 ? Math.PI : 0, col: [.62, .42, .02], taxi: true, hazard: 1 }); });

    var nDyn = 0; lanesA.forEach(function (l) { nDyn += l.cars.length; }); lanesC.forEach(function (l) { nDyn += l.cars.length; });
    var NC = nDyn + parked.length;
    // carrosserie : caisse, habitacle, vitres, roues, optiques
    var carG = (function () {
      var body = new THREE.BoxGeometry(1.86, .62, 4.62, 1, 1, 4); body.translate(0, .64, 0);
      var bp = body.getAttribute('position');
      for (var i = 0; i < bp.count; i++) { var y = bp.getY(i), z = bp.getZ(i); if (y > .9 && Math.abs(z) > 1.9) bp.setY(i, y - .12); }
      var cab = new THREE.BoxGeometry(1.6, .52, 2.3, 1, 1, 1); cab.translate(0, 1.2, -.25);
      var cp = cab.getAttribute('position');
      for (var j = 0; j < cp.count; j++) { if (cp.getY(j) > 1.3) { cp.setX(j, cp.getX(j) * .86); cp.setZ(j, (cp.getZ(j) + .25) * .7 - .3); } }
      cab.computeVertexNormals();
      var list = [{ g: body, part: 0 }, { g: cab, part: 1 }];
      [[.82, 1.5], [-.82, 1.5], [.82, -1.45], [-.82, -1.45]].forEach(function (w) {
        var c = new THREE.CylinderGeometry(.34, .34, .24, 12); c.rotateZ(Math.PI / 2); c.translate(w[0], .34, w[1]);
        list.push({ g: c, part: 2 });
      });
      list.push({ g: new THREE.BoxGeometry(1.5, .14, .06), m: NY.mat4(0, .82, 2.31), part: 3 });
      list.push({ g: new THREE.BoxGeometry(1.6, .12, .06), m: NY.mat4(0, .86, -2.31), part: 4 });
      list.push({ g: new THREE.BoxGeometry(.7, .2, .28), m: NY.mat4(0, 1.6, -.25), part: 5 });
      return NY.merge(list);
    })();
    var cA = new Float32Array(NC * 4), cB = new Float32Array(NC * 4), cC = new Float32Array(NC * 3);
    var carMesh = new THREE.Mesh(NY.instanced(carG, { aA: { array: cA, size: 4 }, aB: { array: cB, size: 4 }, aC: { array: cC, size: 3 } }, NC), new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: C + '\nattribute vec4 aA; attribute vec4 aB; attribute vec3 aC; attribute float part;\n' +
        'varying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vP; varying vec4 vB; varying vec3 vL;\n' +
        'void main(){ vec3 p = position; if (part > 4.5 && aB.y < 0.5) p *= 0.0;\n' +
        ' float c = cos(aA.z), s = sin(aA.z); vec3 r = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);\n' +
        ' vec3 nn = vec3(normal.x * c + normal.z * s, normal.y, -normal.x * s + normal.z * c);\n' +
        ' vec3 w = vec3(aA.x, 0.0, aA.y) + r; vW = w; vN = nn; vC = aC; vP = part; vB = aB; vL = position;\n' +
        ' gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
      fragmentShader: C + '\nvarying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vP; varying vec4 vB; varying vec3 vL;\n' +
        'void main(){ vec3 V = normalize(vW - cameraPosition); vec3 n = normalize(vN); vec3 R = reflect(V, n);\n' +
        ' float F = 0.05 + 0.95 * pow(max(1.0 - max(dot(-V, n), 0.0), 0.0), 5.0);\n' +
        ' vec3 sk = skyCol(normalize(vec3(R.x, abs(R.y) * 0.7 + 0.03, R.z)));\n' +
        ' float lampRef = pow(max(sin(vW.z * 0.2417 + vW.x * 0.1), 0.0), 30.0) * step(0.2, R.y);\n' +
        ' vec3 amb = uMid * 0.6 + uTop * 0.4 + vec3(1.0, 0.6, 0.3) * 0.25;\n' +
        ' vec3 col;\n' +
        ' if (vP < 0.5) { col = vC * amb * (0.5 + 0.5 * max(n.y, 0.0)) + (sk * 0.8 + vec3(1.2, 0.8, 0.45) * lampRef) * mix(0.06, 1.0, F) * 0.8; col *= 0.6 + 0.4 * smoothstep(0.3, 0.6, vL.y); }\n' +
        ' else if (vP < 1.5) { col = (n.y > 0.6) ? vC * amb * 0.8 + sk * F * 0.6 : vec3(0.004, 0.005, 0.008) + (sk * 0.9 + vec3(1.0, 0.7, 0.4) * lampRef) * mix(0.15, 1.0, F); }\n' +
        ' else if (vP < 2.5) col = vec3(0.006);\n' +
        ' else if (vP < 3.5) col = vec3(5.0, 4.6, 3.8);\n' +
        ' else if (vP < 4.5) { float hz = vB.z * step(0.5, fract(uTime * 1.4)); col = vec3(1.6, 0.05, 0.03) * (1.0 + vB.x * 2.5) + vec3(2.5, 1.2, 0.0) * hz; }\n' +
        ' else col = vec3(3.0, 2.6, 1.6);\n' +
        ' gl_FragColor = vec4(applyFog(col, vW), 1.0); }'
    }));
    carMesh.frustumCulled = false; scene.add(carMesh);
    var carGlow = glowLayer(NC * 4, true), carStreak = streakLayer(NC * 4, true);
    var camPos = ctx.cam.position;
    function writeCar(i, x, z, ang, c) {
      cA[i * 4] = x; cA[i * 4 + 1] = z; cA[i * 4 + 2] = ang; cA[i * 4 + 3] = 0;
      cB[i * 4] = c.brake; cB[i * 4 + 1] = c.taxi ? 1 : 0; cB[i * 4 + 2] = c.hazard || 0; cB[i * 4 + 3] = 0;
      cC[i * 3] = c.col[0]; cC[i * 3 + 1] = c.col[1]; cC[i * 3 + 2] = c.col[2];
      // optiques : deux phares, deux feux arrière
      var cs = Math.cos(ang), sn = Math.sin(ang);
      var fx = sn, fz = cs; // avant du véhicule (local +z)
      var tx = camPos.x - x, tz = camPos.z - z, tl = Math.sqrt(tx * tx + tz * tz) || 1; tx /= tl; tz /= tl;
      var front = Math.max(0, fx * tx + fz * tz), back = Math.max(0, -(fx * tx + fz * tz));
      var near = tl < 400 ? 1 : 0;
      for (var k = 0; k < 4; k++) {
        var lx = k & 1 ? .66 : -.66, lzz = k < 2 ? 2.34 : -2.34, ly = k < 2 ? .8 : .86;
        var wx = x + lx * cs + lzz * sn, wz = z - lx * sn + lzz * cs;
        var o = (i * 4 + k);
        carGlow.P[o * 3] = wx; carGlow.P[o * 3 + 1] = ly; carGlow.P[o * 3 + 2] = wz;
        carStreak.P[o * 3] = wx; carStreak.P[o * 3 + 1] = ly; carStreak.P[o * 3 + 2] = wz;
        var r, g, b, s, I;
        if (k < 2) { I = (.15 + 9 * Math.pow(front, 3)) * near; r = 1; g = .92; b = .78; s = .2; }
        else { I = (.35 + 3.2 * Math.pow(back, .7)) * (1 + c.brake * 2.2) * near; r = 1; g = .05; b = .03; s = .16; if (c.hazard && (performance.now() % 714) < 357) { I += 3; g = .5; } }
        carGlow.Cc[o * 4] = r * I; carGlow.Cc[o * 4 + 1] = g * I; carGlow.Cc[o * 4 + 2] = b * I; carGlow.Cc[o * 4 + 3] = s;
        var SI = k < 2 ? I * .32 : I * .3;
        carStreak.Cc[o * 4] = r * SI; carStreak.Cc[o * 4 + 1] = g * SI; carStreak.Cc[o * 4 + 2] = b * SI; carStreak.Cc[o * 4 + 3] = k < 2 ? .5 : .38;
      }
    }
    function idm(c, gap, dv, dt) {
      var s0 = 2.4, T = 1.15, a = 1.7, b = 2.6;
      var ss = s0 + Math.max(0, c.v * T + c.v * dv / (2 * Math.sqrt(a * b)));
      var acc = a * (1 - Math.pow(c.v / c.v0, 4) - Math.pow(ss / Math.max(gap, .1), 2));
      acc = Math.max(-9, acc);
      c.brake = NY.lerp(c.brake, acc < -.6 || c.v < .3 ? 1 : 0, .2);
      c.v = Math.max(0, c.v + acc * dt);
      c.s += c.v * dt;
    }
    function stepLane(lane, dt, t, isAve) {
      var len = Math.abs(lane.to - lane.from);
      for (var i = 0; i < lane.cars.length; i++) {
        var c = lane.cars[i], lead = i > 0 ? lane.cars[i - 1] : null;
        var gap = lead ? lead.s - c.s - 4.8 : 1e4, dv = lead ? c.v - lead.v : 0;
        // feu : ligne d'arrêt devant la voiture
        var pos = lane.from + lane.dir * c.s;
        if (isAve) {
          for (var k = 0; k < ROWS.length; k++) {
            var r = ROWS[k], stop = lane.dir < 0 ? r * ZP + 19 : r * ZP - 1;
            var ds = (stop - pos) * lane.dir - 2.4;
            if (ds > -1 && ds < 90) {
              var st = api.avenueState(t, r);
              if (st === 2 || (st === 1 && ds > c.v * c.v / 5.2)) { if (ds < gap) { gap = ds; dv = c.v; } }
            }
          }
        } else {
          var stopX = lane.dir > 0 ? -19 : 19, dsx = (stopX - pos) * lane.dir - 2.4;
          if (dsx > -1 && dsx < 70) { var sc = api.crossState(t, lane.r); if (sc === 2 || (sc === 1 && dsx > c.v * c.v / 5.2)) { if (dsx < gap) { gap = dsx; dv = c.v; } } }
        }
        idm(c, gap, dv, dt);
      }
      // la voiture de tête sort : elle repart en queue
      while (lane.cars.length && lane.cars[0].s > len) {
        var out = lane.cars.shift(); var last = lane.cars[lane.cars.length - 1];
        out.s = Math.min(0, last ? last.s - 14 - rnd() * 22 : 0); out.v = out.v0 * .8; lane.cars.push(out);
      }
    }
    var simT = 0;
    api.update.push(function (dt, t) {
      if (!ctx.rm) { simT += dt; }
      var T = simT;
      if (!ctx.rm) {
        var h = Math.min(dt, .05);
        lanesA.forEach(function (l) { stepLane(l, h, T, true); });
        lanesC.forEach(function (l) { stepLane(l, h, T, false); });
      }
      var i = 0;
      lanesA.forEach(function (l) { l.cars.forEach(function (c) { var z = l.from + l.dir * c.s; writeCar(i++, l.x, z, l.dir < 0 ? Math.PI : 0, c); }); });
      lanesC.forEach(function (l) { l.cars.forEach(function (c) { var x = l.from + l.dir * c.s; writeCar(i++, x, l.z, l.dir > 0 ? Math.PI / 2 : -Math.PI / 2, c); }); });
      parked.forEach(function (c) { c.brake = 0; writeCar(i++, c.x, c.z, c.ang, c); });
      var ga = carMesh.geometry.attributes; ga.aA.needsUpdate = true; ga.aB.needsUpdate = true; ga.aC.needsUpdate = true;
      carGlow.g.attributes.aP.needsUpdate = true; carGlow.g.attributes.aC.needsUpdate = true;
      carStreak.g.attributes.aP.needsUpdate = true; carStreak.g.attributes.aC.needsUpdate = true;
      updateSignals(T);
    });

    /* circulation lointaine (autres avenues) : points de phares calculés sur la carte graphique */
    (function () {
      var far = [];
      for (var a = KMIN; a <= KMAX + 1; a++) {
        if (a === 0) continue;
        [-9.3, -5.75, -2.2].forEach(function (o) { far.push([a * AV + o, 1]); });
        [2.2, 5.75, 9.3].forEach(function (o) { far.push([a * AV + o, -1]); });
      }
      var n = far.length * 26, A = new Float32Array(n * 4);
      var k3 = 0;
      far.forEach(function (l) { for (var i = 0; i < 26; i++) { A.set([l[0], rnd() * 1400, 9 + rnd() * 7, l[1]], k3 * 4); k3++; } });
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      g.setAttribute('aA', new THREE.BufferAttribute(A, 4));
      var pr = Math.min(window.devicePixelRatio || 1, 1.5);
      var m = new THREE.Points(g, new THREE.ShaderMaterial({
        uniforms: NY.uni(U, { uCamZ: { value: 0 }, uPR: { value: pr } }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: C + '\nattribute vec4 aA; uniform float uCamZ; uniform float uPR; varying vec3 vC;\n' +
          'void main(){ float z = uCamZ + 200.0 - mod(aA.y - aA.w * uTime * aA.z, 1400.0); vec3 w = vec3(aA.x, 0.75, z);\n' +
          ' vec4 mv = viewMatrix * vec4(w, 1.0); gl_PointSize = clamp(60.0 * uPR / max(-mv.z, 1.0), 1.0, 12.0);\n' +
          ' vC = (aA.w > 0.0 ? vec3(2.4, 2.2, 1.9) : vec3(2.2, 0.08, 0.05)) * (1.0 - fogAmt(w) * 0.9); gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(vC * a * a, 1.0); }'
      }));
      m.frustumCulled = false; scene.add(m);
      api.update.push(function () { m.material.uniforms.uCamZ.value = camPos.z; });
    })();

    /* balises rouges des toits */
    var beacon = glowLayer(roofs.length, true);
    roofs.forEach(function (r, i) { beacon.P.set([r[0], r[1], r[2]], i * 3); });
    api.update.push(function (dt, t) {
      roofs.forEach(function (r, i) { var on = ((t * .6 + r[3] * 7) % 1) < .45 ? 1 : .03; beacon.Cc.set([9 * on, .5 * on, .3 * on, .9], i * 4); });
      beacon.g.attributes.aC.needsUpdate = true;
    });

    /* ================= vapeur des bouches d'égout et cheminées orange et blanc ================= */
    var VENTS = [[-5.75, -112, 0], [5.75, -258, 0], [-2.2, -392, 0], [9.3, -150, 1], [-9.3, -330, 1], [-5.75, -452, 0]];
    (function () {
      var stacks = VENTS.filter(function (v) { return v[2]; });
      var sg = new THREE.CylinderGeometry(.55, .6, 2.6, 16, 6, true); sg.translate(0, 1.3, 0);
      var aS = new Float32Array(stacks.length * 3); stacks.forEach(function (s, i) { aS.set([s[0], 0, s[1]], i * 3); });
      var sm = new THREE.Mesh(NY.instanced(sg, { aS: { array: aS, size: 3 } }, stacks.length), new THREE.ShaderMaterial({
        uniforms: U, side: THREE.DoubleSide,
        vertexShader: 'attribute vec3 aS; varying vec3 vW; varying vec3 vN; void main(){ vec3 w = aS + position; vW = w; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
        fragmentShader: C + '\nvarying vec3 vW; varying vec3 vN; void main(){ float band = step(0.5, fract(vW.y / 0.52)); vec3 alb = mix(vec3(0.75, 0.16, 0.02), vec3(0.75), band);\n' +
          ' vec3 amb = uMid * 0.6 + uTop * 0.4 + vec3(1.0, 0.6, 0.3) * 0.6; vec3 c = alb * amb * (0.5 + 0.5 * abs(vN.x)); gl_FragColor = vec4(applyFog(c, vW), 1.0); }'
      }));
      sm.frustumCulled = false; scene.add(sm);
      var NP = 46, n = VENTS.length * NP;
      var aV = new Float32Array(n * 4);
      var k = 0;
      VENTS.forEach(function (v) { for (var i = 0; i < NP; i++) { aV.set([v[0], v[2] ? 2.6 : .05, v[1], i / NP + rnd() * .02], k * 4); k++; } });
      var pg = NY.instanced(new THREE.PlaneGeometry(2, 2), { aV: { array: aV, size: 4 } }, n);
      var pm = new THREE.Mesh(pg, new THREE.ShaderMaterial({
        uniforms: U, transparent: true, depthWrite: false,
        vertexShader: C + '\nattribute vec4 aV; varying vec2 vQ; varying float vA; varying vec3 vW; varying float vSeed;\n' +
          'void main(){ float life = fract(aV.w + uTime * 0.085); float sd = aV.w * 91.7;\n' +
          ' vec3 p = aV.xyz + vec3(sin(sd) * 0.4 + life * 3.5 + sin(life * 6.0 + sd) * 0.6, life * 13.0, cos(sd) * 0.4 + life * 1.2);\n' +
          ' float size = 0.7 + life * 5.5;\n' +
          ' vec4 mv = viewMatrix * vec4(p, 1.0); vec4 c = projectionMatrix * mv;\n' +
          ' float a = sin(life * 3.0); a = a * a; float ang = sd + life * 1.5; mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));\n' +
          ' vec2 o = rot * position.xy;\n' +
          ' c.xy += o * size * vec2(projectionMatrix[0][0], projectionMatrix[1][1]);\n' +
          ' vQ = position.xy; vA = a * (1.0 - life) * smoothstep(0.0, 0.08, life) * (1.0 - fogAmt(p)) * smoothstep(1.0, 6.0, -mv.z); vW = p; vSeed = sd;\n' +
          ' gl_Position = c; }',
        fragmentShader: C + '\nvarying vec2 vQ; varying float vA; varying vec3 vW; varying float vSeed;\n' +
          'void main(){ float r = length(vQ); float n = fbm3(vQ * 1.6 + vec2(vSeed, uTime * 0.15));\n' +
          ' float a = smoothstep(1.0, 0.1, r) * smoothstep(0.32, 0.75, n) * vA * 0.24;\n' +
          ' vec3 lit = vec3(1.0, 0.68, 0.42) * 0.4 * exp(-max(vW.y - 2.0, 0.0) / 9.0) + uMid * 0.45 + uTop * 0.35 + uHor * 0.08;\n' +
          ' gl_FragColor = vec4(lit * (0.75 + 0.5 * n), a); }'
      }));
      pm.frustumCulled = false; pm.renderOrder = 8; scene.add(pm);
      api.steam = pm;
    })();

    /* poussières en suspension autour de la caméra */
    (function () {
      var n = small ? 260 : 520, A = new Float32Array(n * 4);
      for (var i = 0; i < n; i++) A.set([rnd(), rnd(), rnd(), rnd()], i * 4);
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      g.setAttribute('aA', new THREE.BufferAttribute(A, 4));
      var pr = Math.min(window.devicePixelRatio || 1, 1.5);
      var m = new THREE.Points(g, new THREE.ShaderMaterial({
        uniforms: NY.uni(U, { uPR: { value: pr } }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: C + '\nattribute vec4 aA; uniform float uPR; varying float vI;\n' +
          'void main(){ vec3 box = vec3(60.0, 22.0, 60.0); vec3 p = aA.xyz * box + vec3(sin(uTime * 0.1 + aA.w * 6.0) * 2.0, -uTime * 0.25 * (0.3 + aA.w), cos(uTime * 0.13 + aA.w * 5.0) * 2.0);\n' +
          ' p = mod(p - cameraPosition + box * 0.5, box) + cameraPosition - box * 0.5;\n' +
          ' vec4 mv = viewMatrix * vec4(p, 1.0); float d = -mv.z; gl_PointSize = clamp(2.6 * uPR * 12.0 / max(d, 0.5), 0.0, 6.0);\n' +
          ' vI = smoothstep(0.5, 3.0, d) * (1.0 - smoothstep(14.0, 30.0, d)) * (0.4 + 0.6 * aA.w) * (cameraPosition.y < 40.0 ? 1.0 : 0.0);\n' +
          ' gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'varying float vI; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.82, 0.62) * smoothstep(0.5, 0.0, d) * vI * 0.5, 1.0); }'
      }));
      m.frustumCulled = false; m.renderOrder = 9; scene.add(m);
      api.dust = m;
    })();

    /* ================= écrans lumineux le long de l'avenue ================= */
    var boards = [], tickers = [];
    var SERIF = '"Archivo", "Arial Black", sans-serif', DISP = '"Anton", Impact, sans-serif', SANS = '"Archivo", Helvetica, Arial, sans-serif', MONO = '"JetBrains Mono", Menlo, monospace';
    var GOLD = '#FFD23F', IVORY = '#FFFFFF', OBS = '#08081C', NAVY = '#1B1550', EMER = '#4F6BFF', MET = '#A9A3C9';
    var boardStreak = streakLayer(12, false), bsN = 0;
    function addBoard(side, z, y, w, h, draw, glow, ticker) {
      var cv = document.createElement('canvas');
      var ppu = 40; cv.width = Math.min(2048, Math.round(w * ppu)); cv.height = Math.min(1024, Math.round(h * ppu));
      var tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8;
      if (ticker) tex.wrapS = THREE.RepeatWrapping;
      var mat = new THREE.ShaderMaterial({
        uniforms: NY.uni(U, { map: { value: tex }, uOff: { value: 0 }, uGain: { value: 1.6 } }),
        vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: C + '\nuniform sampler2D map; uniform float uOff; uniform float uGain; varying vec2 vUv; varying vec3 vW;\n' +
          'void main(){ vec3 c = texture2D(map, vec2(vUv.x + uOff, vUv.y)).rgb; c = pow(max(c, 0.0), vec3(2.2)) * uGain;\n' +
          ' float px = step(0.16, fract(vUv.x * 300.0)) * step(0.16, fract(vUv.y * 160.0)); c *= 0.78 + 0.22 * px;\n' +
          ' gl_FragColor = vec4(applyFog(c, vW), 1.0); }'
      });
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      var x = side * (L.WALK + .2);
      mesh.position.set(x, y + h / 2, z); mesh.rotation.y = -side * Math.PI / 2;
      scene.add(mesh);
      var gc = new THREE.Color(glow).convertSRGBToLinear();
      if (bsN < boardStreak.n) { boardStreak.P.set([x - side * 1, y + h * .35, z], bsN * 3); boardStreak.Cc.set([gc.r * 2.4, gc.g * 2.4, gc.b * 2.4, Math.min(w, 9) * .5], bsN * 4); bsN++; }
      var b = { cv: cv, tex: tex, draw: draw, mesh: mesh, w: w, h: h };
      boards.push(b); if (ticker) tickers.push(b);
      return b;
    }
    function fit(c, s, x, y, font, size, maxW, color, align) {
      c.font = font.replace('#', size); var w = c.measureText(s).width; if (w > maxW) { size = size * maxW / w; c.font = font.replace('#', size); }
      c.fillStyle = color; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y);
    }
    function frame(c, W, H, col) { c.strokeStyle = col; c.lineWidth = H * .006; c.strokeRect(W * .03, H * .03, W * .94, H * .94); }
    function tickerDraw(bg, fg, acc, items) {
      return function (c, W, H) {
        c.fillStyle = bg; c.fillRect(0, 0, W, H);
        c.font = '500 ' + (H * .44) + 'px ' + MONO; c.textBaseline = 'middle'; c.textAlign = 'left';
        var x = 24, i = 0;
        while (x < W) {
          var it = items[i % items.length];
          c.fillStyle = fg; c.fillText(it[0], x, H * .54); x += c.measureText(it[0]).width + 16;
          c.fillStyle = acc; c.fillText(it[1], x, H * .54); x += c.measureText(it[1]).width + 54; i++;
        }
      };
    }
    function chart(c, W, H, col) {
      c.strokeStyle = col; c.lineWidth = H * .012; c.lineJoin = 'round'; c.beginPath();
      var s = 7, y = H * .86;
      for (var i = 0; i <= 48; i++) { s = (s * 9301 + 49297) % 233280; y = Math.max(H * .38, Math.min(H * .92, y - H * .011 + (s / 233280 - .5) * H * .05)); var X = W * .06 + i / 48 * W * .88; if (i) c.lineTo(X, y); else c.moveTo(X, y); }
      c.stroke();
    }
    addBoard(1, -142, 14, 16, 26, function (c, W, H) {
      c.fillStyle = OBS; c.fillRect(0, 0, W, H); frame(c, W, H, GOLD);
      fit(c, 'ÉTOILE', W / 2, H * .3, '400 #px ' + DISP, H * .14, W * .8, IVORY);
      fit(c, 'DE CHARLEVILLE', W / 2, H * .45, '400 #px ' + DISP, H * .08, W * .8, IVORY);
      fit(c, '3×3', W / 2, H * .62, '400 #px ' + DISP, H * .2, W * .8, GOLD);
      fit(c, 'KENZO BECKER · 2026', W / 2, H * .86, '500 #px ' + MONO, H * .03, W * .8, MET);
    }, GOLD);
    addBoard(-1, -178, 9, 64, 4.4, tickerDraw(OBS, IVORY, GOLD, [['KENZO BECKER', '▲'], ['FONDATEUR · KB COMPAGNY', '▲'], ['FONDATEUR · SCROLL-UP', '▲'], ['CHEF DE PROJET · ÉTOILE 3×3', '●'], ['BUT GACO · 2ᵉ ANNÉE', '▲']]), GOLD, true);
    addBoard(-1, -262, 17, 26, 17, function (c, W, H) {
      c.fillStyle = NAVY; c.fillRect(0, 0, W, H);
      chart(c, W, H, EMER);
      fit(c, 'KB COMPAGNY', W * .06, H * .17, '400 #px ' + DISP, H * .17, W * .6, IVORY, 'left');
      fit(c, 'ACHAT-REVENTE · DEPUIS MARS 2026', W * .06, H * .3, '500 #px ' + MONO, H * .04, W * .86, GOLD, 'left');
    }, EMER);
    addBoard(1, -300, 30, 15, 20, function (c, W, H) {
      c.fillStyle = IVORY; c.fillRect(0, 0, W, H);
      fit(c, 'SCROLL', W / 2, H * .34, '400 #px ' + DISP, H * .26, W * .86, OBS);
      fit(c, 'UP', W / 2, H * .56, '400 #px ' + DISP, H * .2, W * .86, '#6A55E0');
      fit(c, 'CRÉER AU LIEU DE SCROLLER', W / 2, H * .72, '600 #px ' + SANS, H * .05, W * .8, OBS);
      fit(c, 'APPLICATION · 2026', W / 2, H * .8, '500 #px ' + MONO, H * .04, W * .8, '#6A55E0');
    }, IVORY);
    addBoard(1, -398, 11, 22, 13, function (c, W, H) {
      c.fillStyle = OBS; c.fillRect(0, 0, W, H); frame(c, W, H, GOLD);
      fit(c, 'Entrez.', W / 2, H * .38, '400 #px ' + DISP, H * .22, W * .84, IVORY);
      fit(c, 'la tour KB · 56 étages', W / 2, H * .66, '400 #px ' + DISP, H * .14, W * .84, GOLD);
    }, GOLD);
    addBoard(-1, -420, 26, 60, 4, tickerDraw(NAVY, IVORY, EMER, [['SCROLL-UP', 'DEPUIS SEPT. 2026'], ['KB COMPAGNY', 'DEPUIS MARS 2026'], ['ÉTOILE 3×3', '2026 – 2027'], ['FLUNCH', 'STAGE 2026'], ['BUT GACO', '2ᵉ ANNÉE']]), EMER, true);
    function drawBoards() { boards.forEach(function (b) { b.draw(b.cv.getContext('2d'), b.cv.width, b.cv.height); b.tex.needsUpdate = true; }); }
    drawBoards();
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('400 100px "Anton"'), document.fonts.load('700 100px "Archivo"'), document.fonts.load('500 40px "JetBrains Mono"')]).then(drawBoards, function () {});
    api.redraw = drawBoards;
    api.update.push(function (dt, t) { if (!ctx.rm) tickers.forEach(function (b, i) { b.mesh.material.uniforms.uOff.value = (t * (.02 + i * .004)) % 1; }); });

    api.setDetail = function (tier) {
      api.dust.visible = tier > 0; api.steam.visible = tier > 0; api.cones.visible = tier > 0;
    };
    return api;
  };
})();
