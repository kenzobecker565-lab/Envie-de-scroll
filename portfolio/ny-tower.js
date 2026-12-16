/* La tour KB : socle de pierre qui enjambe l'avenue (nom en lettres d'or, tunnels),
   tour de verre à ailettes champagne, entrée vitrée à portes coulissantes et hall
   en marbre noir, acier brossé et laque bleu nuit, avec le monogramme et les indicateurs clés. */
(function () {
  'use strict';
  var NY = window.NY = window.NY || {};
  var SERIF = '"Archivo", "Arial Black", sans-serif', DISP = '"Anton", Impact, sans-serif', SANS = '"Archivo", Helvetica, Arial, sans-serif', MONO = '"JetBrains Mono", Menlo, monospace';

  NY.tower = function (ctx, city) {
    var THREE = ctx.THREE, scene = ctx.scene, U = ctx.U, L = NY.L, C = NY.COMMON;
    var P = L.PODIUM, T = L.TOWER, LB = L.LOBBY;
    var api = { update: [] };
    var S = { door: { value: 0 }, name: { value: 0 }, kpi: { value: 0 }, sweep: { value: -1 } };
    api.S = S;
    var V3 = function (x, y, z) { return new THREE.Vector3(x, y, z); };

    /* ================= socle ================= */
    var FRONT = P.z1, BACK = P.z0;
    var portal = 'float portal(vec2 q){ float ax = abs(q.x); if (ax < 1.2 || ax > 14.0) return 0.0; float cx = 7.6; float dx = ax - cx; if (q.y < 4.6) return 1.0; return step(dx * dx + (q.y - 4.6) * (q.y - 4.6), 6.4 * 6.4); }';
    var podMat = new THREE.ShaderMaterial({
      uniforms: NY.uni(U, { uFront: { value: FRONT }, uBack: { value: BACK }, uGlassX: { value: new THREE.Vector2(LB.x0 + 4, LB.x1 - 4) } }),
      extensions: { derivatives: true },
      vertexShader: 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: C + '\n' + NY.FACADE + '\n' + portal + '\nuniform float uFront; uniform float uBack; uniform vec2 uGlassX; varying vec3 vW; varying vec3 vN;\n' +
        'void main(){\n' +
        ' vec3 n = vN; vec3 V = normalize(vW - cameraPosition);\n' +
        ' bool front = n.z > 0.5, back = n.z < -0.5;\n' +
        ' if ((front || back) && portal(vec2(vW.x, vW.y)) > 0.5) discard;\n' +
        ' if (front && vW.x > uGlassX.x && vW.x < uGlassX.y && vW.y < 14.0) discard;\n' +
        ' vec3 stone = vec3(0.075, 0.07, 0.068);\n' +
        ' vec3 amb = uMid * 0.7 + uTop * 0.5 + uHor * 0.2 * (1.0 - uNight);\n' +
        ' if (n.y > 0.5) { gl_FragColor = vec4(applyFog(stone * 0.3 * amb, vW), 1.0); return; }\n' +
        ' vec2 Tv = vec2(-n.z, n.x); float u = dot(vW.xz, Tv); float v = vW.y;\n' +
        ' float cw = 5.6, fh = 4.6;\n' +
        ' vec2 cell = vec2(floor(u / cw), floor((v - 14.0) / fh)); vec2 f = vec2(fract(u / cw), fract((v - 14.0) / fh));\n' +
        ' float win = step(0.3, f.x) * step(f.x, 0.7) * step(0.18, f.y) * step(f.y, 0.86) * step(15.0, v) * step(v, 44.0);\n' +
        ' if (front && v > 13.0 && v < 44.0 && abs(vW.x) < 24.0) win = 0.0;\n' +
        ' float rust = step(v, 13.2) * (1.0 - 0.45 * (1.0 - step(0.06, fract(v / 1.1))) - 0.35 * (1.0 - step(0.03, fract(u / 2.2 + floor(v / 1.1) * 0.5))));\n' +
        ' float cornice = step(13.2, v) * step(v, 14.4) + step(46.5, v) * step(v, 48.2) + step(50.8, v);\n' +
        ' float pil = 1.0 - 0.2 * step(0.92, fract(u / cw + 0.04));\n' +
        ' vec3 wall = stone * (amb * (0.7 + 0.5 * cornice) + uSun * uSunI * 0.5 * max(dot(n, uSunDir), 0.0));\n' +
        ' wall *= (v < 13.2 ? rust : 1.0) * pil * (0.88 + 0.24 * vnoise(vec2(u, v) * 0.5));\n' +
        ' wall += reflCity(reflect(V, n)) * (0.04 + 0.5 * pow(max(1.0 - max(dot(-V, n), 0.0), 0.0), 4.0)) * 0.6;\n' +
        ' wall += vec3(0.2, 0.36, 0.5) * (0.22 * exp(-v / 6.0) + 0.5 * exp(-abs(v - 47.0) / 2.0) + 0.25 * exp(-abs(v - 33.0) / 9.0)) * (0.5 + 0.7 * uNight);\n' +
        ' wall += vec3(0.45, 0.7, 0.9) * 0.08 * pow(max(dot(reflect(V, n), normalize(vec3(-uSunDir.x, 0.3, -uSunDir.z))), 0.0), 6.0) * uSunI;\n' +
        ' float r = h21(cell + n.xz * 7.0);\n' +
        ' vec3 Rr = reflect(V, n); float F = 0.04 + 0.96 * pow(max(1.0 - max(dot(-V, n), 0.0), 0.0), 5.0);\n' +
        ' vec3 inner = r > 0.45 && uDetail > 0.5 ? office(vec2((f.x - 0.3) / 0.4, (f.y - 0.18) / 0.68), vec3(dot(V.xz, Tv), V.y, -dot(V, n)), cw * 0.4, fh * 0.68, r, 0.0) : vec3(0.01);\n' +
        ' vec3 pane = inner * 0.8 + reflCity(Rr) * mix(0.25, 1.0, F);\n' +
        ' vec3 col = mix(wall, pane, win);\n' +
        ' gl_FragColor = vec4(applyFog(col, vW), 1.0);\n' +
        '}'
    });
    var pod = new THREE.Mesh(new THREE.BoxGeometry(P.x1 - P.x0, P.h, P.z1 - P.z0), podMat);
    pod.position.set((P.x0 + P.x1) / 2, P.h / 2, (P.z0 + P.z1) / 2); scene.add(pod);

    // tunnels de l'avenue sous le socle
    var tunMat = new THREE.ShaderMaterial({
      uniforms: U, side: THREE.BackSide,
      vertexShader: 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: C + '\nvarying vec3 vW; varying vec3 vN;\nvoid main(){\n' +
        ' vec3 c = vec3(0.05, 0.045, 0.04) * (0.8 + 0.2 * step(0.04, fract(vW.z / 1.2))) * (0.7 + 0.3 * step(0.05, fract(vW.y / 0.6)));\n' +
        ' if (vN.y > 0.5) { float lt = (1.0 - smoothstep(0.15, 0.35, abs(fract(vW.z / 6.0) - 0.5) * 6.0)) * (1.0 - smoothstep(0.3, 0.5, abs(mod(abs(vW.x), 12.8) - 6.4))); c = vec3(0.03) + vec3(1.8, 3.0, 4.0) * lt; }\n' +
        ' c += vec3(0.4, 0.72, 1.0) * 0.5 * exp(-max(vW.y, 0.0) / 6.0) * (0.6 + 0.4 * sin(vW.z * 1.047));\n' +
        ' c *= 0.35 + 0.65 * smoothstep(' + (BACK + 2) + '.0, ' + (FRONT - 8) + '.0, vW.z);\n' +
        ' gl_FragColor = vec4(c, 1.0);\n}'
    });
    [-1, 1].forEach(function (sd) {
      var t = new THREE.Mesh(new THREE.BoxGeometry(12.8, 11.2, FRONT - BACK + .2), tunMat);
      t.position.set(sd * 7.6, 5.55, (FRONT + BACK) / 2); scene.add(t);
    });

    /* ================= nom en lettres d'or sur le socle ================= */
    function letters(text, w, h, font, gap) {
      var lines = [].concat(text);
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      var tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8; tex.minFilter = THREE.LinearMipmapLinearFilter;
      function draw() {
        var c = cv.getContext('2d'); c.clearRect(0, 0, w, h);
        var lh = h / lines.length, size = lh * (gap || .74);
        function setF(sz) { c.font = font.replace('#', sz); if (c.letterSpacing !== undefined) c.letterSpacing = (sz * (/Anton/.test(font) ? .04 : .12)) + 'px'; }
        setF(size);
        var tw = 0; lines.forEach(function (l) { tw = Math.max(tw, c.measureText(l).width); });
        if (tw > w * .96) { size *= w * .96 / tw; setF(size); }
        c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
        lines.forEach(function (l, i) { c.fillText(l, w / 2 + size * .06, lh * (i + .54)); });
        tex.needsUpdate = true;
      }
      draw();
      return { tex: tex, draw: draw };
    }
    var GOLDMAT = [
      'vec3 goldEnv(vec3 R){ float y = R.y; vec3 e = mix(vec3(0.02, 0.035, 0.05), vec3(0.48, 0.78, 1.0) * 1.6, smoothstep(-0.2, 0.5, y)); e += vec3(0.8, 1.25, 1.6) * pow(max(1.0 - abs(y - 0.18) * 7.0, 0.0), 3.0); return e; }'
    ].join('\n');
    var nameL = letters(['KENZO', 'BECKER'], 1536, 1024, '400 #px ' + DISP, .8);
    var nameW = 33, nameH = nameW * 1024 / 1536;
    var nameMat = new THREE.ShaderMaterial({
      uniforms: NY.uni(U, { map: { value: nameL.tex }, uOn: S.name, uPx: { value: new THREE.Vector2(1 / 1536, 1 / 1024) }, uSweep: S.sweep }),
      transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: C + '\n' + GOLDMAT + '\nuniform sampler2D map; uniform float uOn; uniform vec2 uPx; uniform float uSweep; varying vec2 vUv; varying vec3 vW;\n' +
        'void main(){ float a = texture2D(map, vUv).a;\n' +
        ' float ax = texture2D(map, vUv + vec2(uPx.x * 2.0, 0.0)).a - texture2D(map, vUv - vec2(uPx.x * 2.0, 0.0)).a;\n' +
        ' float ay = texture2D(map, vUv + vec2(0.0, uPx.y * 2.0)).a - texture2D(map, vUv - vec2(0.0, uPx.y * 2.0)).a;\n' +
        ' vec3 n = normalize(vec3(-ax * 1.6, -ay * 1.6, 1.0));\n' +
        ' vec3 V = normalize(vW - cameraPosition); vec3 R = reflect(V, n);\n' +
        ' float on = smoothstep(vUv.x - 0.12, vUv.x + 0.02, uOn * 1.15);\n' +
        ' vec3 gold = vec3(0.86, 0.93, 1.0);\n' +
        ' vec3 col = gold * goldEnv(R) * (0.08 + 0.92 * on) * 0.9 + gold * vec3(0.9, 0.95, 1.0) * 1.5 * on;\n' +
        ' float sw = exp(-(((vUv.x - uSweep) * 9.0 - (vUv.y - 0.5) * 2.0) * ((vUv.x - uSweep) * 9.0 - (vUv.y - 0.5) * 2.0))); col += vec3(1.4, 2.0, 2.4) * sw * on;\n' +
        ' gl_FragColor = vec4(applyFog(col, vW) * a, a); }'
    });
    nameMat.blending = THREE.CustomBlending; nameMat.blendSrc = THREE.OneFactor; nameMat.blendDst = THREE.OneMinusSrcAlphaFactor;
    var nameMesh = new THREE.Mesh(new THREE.PlaneGeometry(nameW, nameH), nameMat);
    nameMesh.position.set(0, 27, FRONT + .35); nameMesh.renderOrder = 3; scene.add(nameMesh);
    // halo chaud sur la pierre derrière les lettres
    var halo = new THREE.Mesh(new THREE.PlaneGeometry(nameW * 2.2, nameH * 1.9), new THREE.ShaderMaterial({
      uniforms: NY.uni(U, { uOn: S.name }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uOn; uniform vec3 uAcc; varying vec2 vUv; void main(){ vec2 q = (vUv - 0.5) * vec2(1.6, 2.4); float a = exp(-dot(q, q) * 2.6) * 0.28 * smoothstep(0.0, 1.0, uOn); vec3 t = uAcc * min(0.6 / max(dot(uAcc, vec3(0.2126, 0.7152, 0.0722)), 1e-3), 6.0); gl_FragColor = vec4(mix(vec3(0.34, 0.66, 1.0), t, 0.7) * a, 1.0); }'
    }));
    halo.position.set(0, 27, FRONT + .25); halo.renderOrder = 2; scene.add(halo);

    /* ================= la tour ================= */
    function chamfer(w, d, c) {
      var s = new THREE.Shape(), x = w / 2, y = d / 2;
      s.moveTo(-x + c, -y); s.lineTo(x - c, -y); s.lineTo(x, -y + c); s.lineTo(x, y - c); s.lineTo(x - c, y); s.lineTo(-x + c, y); s.lineTo(-x, y - c); s.lineTo(-x, -y + c); s.closePath();
      return s;
    }
    var TIERS = [[68, 48, 7, P.h, 250, 0], [58, 40, 6, 250, 340, 0], [46, 32, 5, 340, 398, 0], [34, 24, 4, 398, 432, 1], [20, 14, 3, 432, 454, 2]];
    var tcx = (T.x0 + T.x1) / 2, tcz = (T.z0 + T.z1) / 2;
    // ouvertures dans la façade (porte du laboratoire, porte du bureau), actives en phase 3
    var holes = { a: { value: new THREE.Vector4(0, 0, 0, 0) }, b: { value: new THREE.Vector4(0, 0, 0, 0) }, on: { value: 0 }, lat: { value: 1 } };
    api.holes = holes;
    var towerMat = new THREE.ShaderMaterial({
      uniforms: NY.uni(U, { uHoleA: holes.a, uHoleB: holes.b, uHoleOn: holes.on, uLat: holes.lat }), extensions: { derivatives: true },
      vertexShader: 'attribute float part; varying vec3 vW; varying vec3 vN; varying float vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vP = part; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: C + '\n' + NY.FACADE + '\nuniform vec4 uHoleA; uniform vec4 uHoleB; uniform float uHoleOn; uniform float uLat; varying vec3 vW; varying vec3 vN; varying float vP;\n' +
        'bool inHole(vec4 h){ return vW.x > h.x && vW.x < h.y && vW.y > h.z && vW.y < h.w; }\n' +
        'void main(){\n' +
        ' vec3 n = normalize(vN); vec3 V = normalize(vW - cameraPosition); float dist = length(vW - cameraPosition);\n' +
        ' if (uHoleOn > 0.5 && n.z > 0.5 && ((abs(vW.z - (' + (tcz + 24) + '.0)) < 0.6 && inHole(uHoleA)) || (abs(vW.z - (' + (tcz + 12) + '.0)) < 0.6 && inHole(uHoleB)))) discard;\n' +
        ' vec3 amb = uMid * 0.7 + uTop * 0.5 + uHor * 0.2 * (1.0 - uNight);\n' +
        ' if (n.y > 0.5) { gl_FragColor = vec4(applyFog(vec3(0.02) * amb + vec3(0.002), vW), 1.0); return; }\n' +
        ' if (n.y < -0.5) { gl_FragColor = vec4(applyFog(vec3(0.45, 0.75, 1.0) * 0.6, vW), 1.0); return; }\n' +
        ' vec2 Tv = normalize(vec2(-n.z, n.x)); float u = dot(vW.xz, Tv); float v = vW.y;\n' +
        ' float cw = 1.5, fh = 4.2;\n' +
        ' vec2 cell = vec2(floor(u / cw), floor(v / fh)); vec2 f = vec2(fract(u / cw), fract(v / fh));\n' +
        ' float fin = smoothstep(0.42, 0.455, abs(f.x - 0.5));\n' +
        ' float slab = step(f.y, 0.14);\n' +
        ' vec3 R = reflect(V, normalize(n + vec3(Tv.x, 0.0, Tv.y) * (h21(cell) - 0.5) * 0.03));\n' +
        ' float F = 0.04 + 0.96 * pow(max(1.0 - max(dot(-V, n), 0.0), 0.0), 5.0);\n' +
        ' float r = h21(cell + vec2(n.x * 5.0, n.z * 3.0));\n' +
        ' float zone = step(0.35, h21(vec2(floor(v / 25.0), floor(u / 12.0))));\n' +
        ' float lit = step(0.52, r) * zone;\n' +
        ' vec3 inner = lit > 0.5 && uDetail > 0.5 ? office(f, vec3(dot(V.xz, Tv), V.y, -dot(V, n)), cw, fh, r, step(0.7, fract(r * 13.0)) * 0.6) : vec3(0.0);\n' +
        ' vec3 glass = inner * 0.6 + reflCity(R) * mix(0.42, 1.0, F) * vec3(0.92, 0.97, 1.0);\n' +
        ' vec3 champ = vec3(0.36, 0.56, 0.72);\n' +
        ' vec3 finC = champ * (amb * 1.2 + uSun * uSunI * 1.6 * max(dot(n, uSunDir), 0.0) + vec3(0.4, 0.7, 1.0) * 0.35 * uNight) + champ * reflCity(R) * 0.5;\n' +
        ' finC += champ * vec3(0.45, 0.75, 1.0) * 2.2 * pow(max(dot(R, normalize(vec3(-uSunDir.x, 0.25, -uSunDir.z))), 0.0), 18.0) * uSunI;\n' +
        ' vec3 col = mix(glass, finC, max(fin * 0.85, slab * 0.6));\n' +
        ' float px = max(fwidth(u) / cw, fwidth(v) / fh);\n' +
        ' vec3 avg = mix(reflCity(R) * 0.6 + vec3(0.45, 0.75, 1.0) * 0.12 * zone, finC, 0.22);\n' +
        ' col = mix(col, avg, smoothstep(0.25, 0.6, px));\n' +
        ' if (vP > 0.5) { float lat = step(0.55, fract(u / 3.0)) * step(0.3, fract(v / 3.0)); col = mix(col, mix(vec3(0.42, 0.76, 1.0), accN(uAcc, 0.7), 0.75) * (0.35 + 0.9 * uNight) * uLat, lat * 0.8); }\n' +
        ' if (vP > 1.5) col = mix(vec3(0.48, 0.78, 1.0), accN(uAcc, 0.72), 0.75) * (0.45 + 0.9 * uNight) * (0.75 + 0.25 * step(0.5, fract(v / 2.0))) * mix(1.0, uLat, 0.6);\n' +
        ' col += mix(vec3(0.4, 0.7, 1.0), accN(uAcc2, 0.66), 0.7) * 0.9 * exp(-(v - ' + P.h + '.0) / 10.0) * step(' + P.h + '.0, v) * (0.4 + uNight) * (0.15 + 0.85 * smoothstep(8.0, 60.0, dist));\n' +
        ' gl_FragColor = vec4(applyFog(col, vW), 1.0);\n' +
        '}'
    });
    var tParts = [];
    TIERS.forEach(function (t) {
      var g = new THREE.ExtrudeGeometry(chamfer(t[0], t[1], t[2]), { depth: t[4] - t[3], bevelEnabled: false, steps: 1 });
      g.rotateX(-Math.PI / 2); g.translate(tcx, t[3], tcz);
      g.computeVertexNormals();
      tParts.push({ g: g, part: t[5] });
    });
    var tower = new THREE.Mesh(NY.merge(tParts), towerMat); scene.add(tower);
    var spire = new THREE.Mesh(new THREE.CylinderGeometry(.35, 2.2, 70, 8), new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: C + '\nvarying vec3 vW; void main(){ gl_FragColor = vec4(applyFog(mix(vec3(0.5, 0.8, 1.0), accN(uAcc, 0.75), 0.7) * (0.5 + 1.0 * uNight) * (0.7 + 0.3 * step(0.5, fract(vW.y / 4.0))), vW), 1.0); }'
    }));
    spire.position.set(tcx, 454 + 35, tcz); scene.add(spire);
    // monogramme KB lumineux sur les quatre faces de la lanterne
    var mono = letters('KB', 512, 512, '400 #px ' + DISP);
    var monoMat = new THREE.ShaderMaterial({
      uniforms: NY.uni(U, { map: { value: mono.tex } }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: C + '\nuniform sampler2D map; varying vec2 vUv; varying vec3 vW; void main(){ float a = texture2D(map, vUv).a; gl_FragColor = vec4(mix(vec3(0.5, 0.8, 1.0), accN(uAcc, 0.75), 0.6) * a * (1.2 + 2.2 * uNight) * (1.0 - fogAmt(vW) * 0.7), 1.0); }'
    });
    [[0, 0, 24 / 2 + .3], [Math.PI, 0, -24 / 2 - .3], [Math.PI / 2, 34 / 2 + .3, 0], [-Math.PI / 2, -34 / 2 - .3, 0]].forEach(function (f) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), monoMat);
      m.position.set(tcx + f[1], 416, tcz + f[2]); m.rotation.y = f[0]; m.renderOrder = 3; scene.add(m);
      if (!api.monoFront) api.monoFront = m;
    });

    /* ================= marquise et entrée ================= */
    var ex = (LB.x0 + LB.x1) / 2;             // axe de l'entrée
    api.entrance = { x: ex, z: FRONT };
    var brass = 'vec3 brassC(vec3 R, vec3 base){ float y = R.y; vec3 e = mix(vec3(0.02, 0.025, 0.03), vec3(0.55, 0.8, 1.0) * 1.3, smoothstep(-0.3, 0.6, y)) + vec3(1.1, 1.6, 2.0) * pow(max(1.0 - abs(y - 0.3) * 5.0, 0.0), 4.0); return base * e; }';
    var canopy = new THREE.Mesh(new THREE.BoxGeometry(22, .7, 7), new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: C + '\n' + brass + '\nvarying vec3 vW; varying vec3 vN; void main(){ vec3 V = normalize(vW - cameraPosition); vec3 R = reflect(V, vN); vec3 c;\n' +
        ' if (vN.y < -0.5) { vec2 q = fract(vec2(vW.x / 2.2, vW.z / 2.3)); float spot = 1.0 - smoothstep(0.05, 0.12, length(q - 0.5)); c = vec3(0.02) + vec3(3.0, 4.6, 6.0) * spot; }\n' +
        ' else if (abs(vN.y) < 0.5) c = brassC(R, vec3(0.36, 0.66, 0.9)); else c = vec3(0.01);\n' +
        ' gl_FragColor = vec4(applyFog(c, vW), 1.0); }'
    }));
    canopy.position.set(ex, 6.6, FRONT + 3.5); scene.add(canopy);
    var canGlow = city.glowLayer(18, false), canStreak = city.streakLayer(6, false);
    for (var ci = 0; ci < 18; ci++) { var gx = ex - 9.9 + (ci % 9) * 2.2 + 1.1, gz = FRONT + 1.2 + Math.floor(ci / 9) * 2.3; canGlow.P.set([gx, 6.2, gz], ci * 3); canGlow.Cc.set([3.6, 4.3, 5.2, .12], ci * 4); }
    for (var cj = 0; cj < 6; cj++) { canStreak.P.set([ex - 7.5 + cj * 3, 6.2, FRONT + 2], cj * 3); canStreak.Cc.set([.6, .95, 1.3, 1.2], cj * 4); }

    /* ================= hall ================= */
    var lobby = new THREE.Group(), mirror = new THREE.Group();
    lobby.name = 'lobby'; scene.add(lobby); scene.add(mirror);
    mirror.scale.y = -1;
    var LH = LB.h, X0 = LB.x0, X1 = LB.x1, Z0 = LB.z0, Z1 = LB.z1;
    var DOORW = 3.5, DOORH = 5.4;
    // lumières du hall (le shader évalue l'éclairage de façon analytique)
    var LOBBYGL = [
      'uniform float uM; uniform float uDoor;',
      'varying vec3 vW; varying vec3 vN; varying vec2 vUv;',
      'vec3 segL(vec3 p, vec3 a, vec3 b){ vec3 ab = b - a; float t = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0); return a + ab * t; }',
      'vec3 lobbyLight(vec3 p, vec3 n, vec3 Vd, vec3 alb, float rough, float metal){',
      '  vec3 V = -Vd; vec3 acc = vec3(0.0); vec3 spec = vec3(0.0);',
      '  float shin = mix(8.0, 260.0, 1.0 - rough);',
      '  vec3 f0 = mix(vec3(0.04), alb, metal);',
      '  for (int i = 0; i < 3; i++) {',
      '    float x = ' + (ex - 9) + '.0 + float(i) * 9.0;',
      '    vec3 q = segL(p, vec3(x, 9.2, ' + (Z1 - 8) + '.0), vec3(x, 9.2, ' + (Z0 + 12) + '.0));',
      '    vec3 l = q - p; float d2 = dot(l, l); l *= inversesqrt(max(d2, 1e-4));',
      '    float att = 26.0 / (d2 + 6.0);',
      '    vec3 lc = vec3(0.86, 0.92, 1.0);',
      '    acc += lc * att * max(dot(n, l), 0.0);',
      '    vec3 h = normalize(l + V); spec += lc * att * pow(max(dot(n, h), 0.0), shin) * (shin + 8.0) / 25.0;',
      '  }',
      '  vec3 cove = mix(vec3(0.42, 0.7, 1.0), accN(uAcc, 0.66), 0.8) * (0.55 * smoothstep(' + (LH - 7) + '.0, ' + LH + '.0, p.y) + 0.25 * max(n.y, 0.0) + 0.2);',
      '  acc += cove * (0.45 + 0.35 * max(-n.y, 0.0));',
      '  vec3 sp = vec3(' + ex + '.0, 14.0, ' + (Z0 + 7) + '.0); vec3 ls = sp - p; float ds = length(ls); ls /= ds;',
      '  float cone = smoothstep(0.82, 0.95, dot(-ls, normalize(vec3(0.0, -0.7, -0.75))));',
      '  acc += vec3(0.9, 0.95, 1.0) * cone * 160.0 / (ds * ds) * max(dot(n, ls), 0.0);',
      '  vec3 hs = normalize(ls + V); spec += vec3(0.9, 0.95, 1.0) * cone * 160.0 / (ds * ds) * pow(max(dot(n, hs), 0.0), shin) * (shin + 8.0) / 25.0;',
      '  float fz = clamp((p.z - ' + (Z0) + '.0) / ' + (Z1 - Z0) + '.0, 0.0, 1.0);',
      '  acc += (uHor * 0.5 + uMid) * 0.35 * pow(max(fz, 0.0), 3.0) * (0.5 + 0.5 * max(n.z, 0.0));',
      '  vec3 F = f0 + (1.0 - f0) * pow(max(1.0 - max(dot(n, V), 0.0), 0.0), 5.0);',
      '  return alb * acc * (1.0 - metal) + spec * F;',
      '}',
      'vec3 lobbyEnv(vec3 R){ float y = R.y; vec3 e = mix(vec3(0.012, 0.016, 0.02), vec3(0.17, 0.26, 0.35), smoothstep(-0.4, 0.8, y)); e += vec3(1.1, 1.7, 2.2) * pow(max(1.0 - abs(y - 0.55) * 6.0, 0.0), 4.0); e += vec3(0.4, 0.6, 0.8) * pow(max(R.z, 0.0), 6.0); return e; }',
      'vec3 marble(vec2 p, float dark){',
      '  float n = fbm(p * 0.22); float t = fbm(p * 0.9 + n * 3.0);',
      '  float v1 = 1.0 - smoothstep(0.0, 0.035, abs(sin((p.x * 0.35 + p.y * 0.18 + n * 6.0) * 1.3)));',
      '  float v2 = 1.0 - smoothstep(0.0, 0.02, abs(sin((p.x * 0.8 - p.y * 0.5 + t * 7.0) * 1.1)));',
      '  vec3 base = mix(vec3(0.012, 0.011, 0.012), vec3(0.03, 0.028, 0.027), t) * dark;',
      '  return base + vec3(0.24, 0.42, 0.55) * v1 * 0.35 + vec3(0.6) * v2 * 0.08 * dark;',
      '}'
    ].join('\n');
    var LVS = 'uniform float uM; varying vec3 vW; varying vec3 vN; varying vec2 vUv;\n' +
      'void main(){ vec4 w = modelMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * w; w.y *= uM; vW = w.xyz; vec3 nn = normalize(mat3(modelMatrix) * normal); nn.y *= uM; vN = nn; vUv = uv; }';
    var mats = [];
    function lmat(body, extra, opts) {
      var make = function (m) {
        var u = NY.uni(U, extra || {}); u.uM = { value: m }; u.uDoor = S.door;
        var mt = new THREE.ShaderMaterial(Object.assign({
          uniforms: u, side: THREE.DoubleSide,
          vertexShader: LVS,
          fragmentShader: C + '\n' + LOBBYGL + '\n' + (opts && opts.pre || '') + '\nvoid main(){ vec3 camP = cameraPosition * vec3(1.0, uM, 1.0); vec3 Vd = normalize(vW - camP); vec3 n = normalize(vN); if (dot(n, Vd) > 0.0 && ' + (opts && opts.flip ? 'true' : 'false') + ') n = -n;\n' + body + '\n}'
        }, opts && opts.mat || {}));
        mats.push(mt);
        return mt;
      };
      return [make(1), make(-1)];
    }
    function add(geo, pair, x, y, z, ry, noMirror) {
      var a = new THREE.Mesh(geo, pair[0]); a.position.set(x, y, z); if (ry) a.rotation.y = ry; lobby.add(a);
      if (!noMirror) { var b = new THREE.Mesh(geo, pair[1]); b.position.set(x, y, z); if (ry) b.rotation.y = ry; mirror.add(b); }
      return a;
    }
    var W = X1 - X0, D = Z1 - Z0;
    // murs latéraux : noyer et filets de laiton
    var walnut = lmat(
      ' vec3 p = vW; float u = p.z; float grain = fbm(vec2(u * 0.6, p.y * 6.0)) * 0.6 + fbm(vec2(u * 3.0, p.y * 0.3)) * 0.4;\n' +
      ' vec3 alb = mix(vec3(0.016, 0.035, 0.07), vec3(0.035, 0.08, 0.16), grain);\n' +
      ' float reveal = 1.0 - step(0.012, fract(u / 3.2)) ; float base = step(p.y, 0.25);\n' +
      ' float metal = 0.0; float rough = 0.45;\n' +
      ' if (reveal > 0.5 || base > 0.5) { alb = vec3(0.34, 0.62, 0.85); metal = 1.0; rough = 0.25; }\n' +
      ' vec3 c = lobbyLight(p, n, Vd, alb, rough, metal) + (metal > 0.5 ? alb * lobbyEnv(reflect(Vd, n)) * 0.4 : vec3(0.0));\n' +
      ' gl_FragColor = vec4(c, 1.0);', null, { flip: true });
    add(new THREE.PlaneGeometry(D, LH), walnut, X0, LH / 2, (Z0 + Z1) / 2, Math.PI / 2);
    add(new THREE.PlaneGeometry(D, LH), walnut, X1, LH / 2, (Z0 + Z1) / 2, -Math.PI / 2);
    // mur du fond : marbre noir à veines dorées, en plaques appariées
    var backM = lmat(
      ' vec3 p = vW; vec2 q = vec2(abs(p.x - ' + ex + '.0), p.y);\n' +
      ' vec3 alb = marble(q * 1.4, 1.0); float seam = 1.0 - step(0.01, fract(p.x / 4.0)) ; alb = mix(alb, vec3(0.25, 0.45, 0.6), seam * 0.6);\n' +
      ' vec3 c = lobbyLight(p, n, Vd, alb, 0.15, 0.0) + lobbyEnv(reflect(Vd, n)) * 0.06;\n' +
      ' gl_FragColor = vec4(c, 1.0);', null, { flip: true });
    add(new THREE.PlaneGeometry(W, LH), backM, ex, LH / 2, Z0, 0);
    // plafond à caissons, gorges lumineuses et lignes de lumière
    var ceil = lmat(
      ' vec3 p = vW; vec2 g = fract(vec2(p.x / 4.0, p.z / 4.0)); float rib = 1.0 - step(0.06, g.x) * step(g.x, 0.94) * step(0.06, g.y) * step(g.y, 0.94);\n' +
      ' vec3 alb = mix(vec3(0.022, 0.026, 0.03), vec3(0.04, 0.06, 0.08), rib);\n' +
      ' float edge = min(min(p.x - ' + X0 + '.0, ' + X1 + '.0 - p.x), min(p.z - ' + Z0 + '.0, ' + Z1 + '.0 - p.z));\n' +
      ' vec3 c = lobbyLight(p, n, Vd, alb, 0.6, 0.0) + mix(vec3(0.42, 0.7, 1.0), accN(uAcc, 0.66), 0.85) * 2.4 * (1.0 - smoothstep(0.0, 1.2, edge));\n' +
      ' vec2 dl = fract(vec2(p.x / 4.0, p.z / 4.0)) - 0.5; c += vec3(3.0, 4.6, 6.0) * (1.0 - smoothstep(0.05, 0.08, length(dl)));\n' +
      ' gl_FragColor = vec4(c, 1.0);', null, { flip: true });
    add(new THREE.PlaneGeometry(W, D), ceil, ex, LH, (Z0 + Z1) / 2, 0).rotation.x = Math.PI / 2;
    mirror.children[mirror.children.length - 1].rotation.x = Math.PI / 2;
    // mur de façade intérieur, autour de la verrière
    var frontIn = lmat(
      ' vec3 p = vW; if (p.x > ' + (X0 + 4) + '.0 && p.x < ' + (X1 - 4) + '.0 && p.y < 14.0) discard;\n' +
      ' vec3 alb = vec3(0.018, 0.03, 0.05); vec3 c = lobbyLight(p, n, Vd, alb, 0.4, 0.0); gl_FragColor = vec4(c, 1.0);', null, { flip: true });
    add(new THREE.PlaneGeometry(W, LH), frontIn, ex, LH / 2, Z1 - .02, 0);
    // sol en marbre noir poli : il laisse voir le reflet du hall
    var floorMat = new THREE.ShaderMaterial({
      uniforms: NY.uni(U, { uM: { value: 1 }, uDoor: S.door }), transparent: true, depthWrite: true,
      vertexShader: LVS,
      fragmentShader: C + '\n' + LOBBYGL + '\nvoid main(){ vec3 p = vW; vec3 Vd = normalize(vW - cameraPosition); vec3 n = vec3(0.0, 1.0, 0.0);\n' +
        ' vec2 tile = fract(p.xz / 2.4); float seam = 1.0 - step(0.008, tile.x) * step(tile.x, 0.992) * step(0.008, tile.y) * step(tile.y, 0.992);\n' +
        ' vec3 alb = marble(p.xz * 1.2 + floor(p.xz / 2.4) * 7.0, 1.0);\n' +
        ' float rr = length(p.xz - vec2(' + ex + '.0, ' + (Z0 + 26) + '.0)); float ring = (1.0 - smoothstep(0.03, 0.07, abs(rr - 6.0))) + (1.0 - smoothstep(0.02, 0.05, abs(rr - 6.5)));\n' +
        ' float band = 1.0 - smoothstep(0.04, 0.08, abs(min(min(p.x - ' + (X0 + 2.2) + ', ' + (X1 - 2.2) + ' - p.x), p.z - ' + (Z0 + 2.2) + ')));\n' +
        ' float metal = clamp(ring + band, 0.0, 1.0) * 0.7;\n' +
        ' alb = mix(alb, vec3(0.34, 0.62, 0.85), metal);\n' +
        ' vec3 c = lobbyLight(p, n, Vd, alb, mix(0.2, 0.3, metal), metal) + (metal > 0.5 ? alb * lobbyEnv(reflect(Vd, n)) * 0.5 : vec3(0.0));\n' +
        ' c *= 1.0 - seam * 0.5;\n' +
        ' float F = 0.06 + 0.94 * pow(max(1.0 - max(-Vd.y, 0.0), 0.0), 5.0);\n' +
        ' float refl = mix(0.2, 0.72, F) * (1.0 - metal * 0.6) * (1.0 - seam * 0.6) * (0.85 + 0.15 * fbm3(p.xz * 0.8));\n' +
        ' gl_FragColor = vec4(c, 1.0 - refl); }'
    });
    floorMat.blending = THREE.CustomBlending; floorMat.blendSrc = THREE.OneFactor; floorMat.blendDst = THREE.OneMinusSrcAlphaFactor;
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(ex, 0, (Z0 + Z1) / 2); floor.renderOrder = 1; lobby.add(floor);
    mats.push(floorMat);
    // le parvis devant l'entrée : même marbre, sans reflet
    // colonnes : marbre noir, bagues et filets de laiton
    var colM = lmat(
      ' vec3 p = vW; float ring = step(p.y, 0.6) + step(' + (LH - .8) + ', p.y) + step(0.47, abs(fract(p.y / 3.0) - 0.5));\n' +
      ' vec3 alb = marble(vec2(p.x + p.z, p.y) * 1.6, 1.0); float metal = 0.0; float rough = 0.12;\n' +
      ' if (ring > 0.5) { alb = vec3(0.35, 0.63, 0.86); metal = 1.0; rough = 0.22; }\n' +
      ' vec3 R = reflect(Vd, n); vec3 c = lobbyLight(p, n, Vd, alb, rough, metal) + (metal > 0.5 ? alb * lobbyEnv(R) * 0.7 : lobbyEnv(R) * 0.05);\n' +
      ' gl_FragColor = vec4(c, 1.0);');
    var colG = new THREE.BoxGeometry(1.7, LH, 1.7);
    [[ex - 13, Z1 - 8], [ex + 13, Z1 - 8], [ex - 13, Z1 - 44], [ex + 13, Z1 - 44]].forEach(function (c) { add(colG, colM, c[0], LH / 2, c[1]); });
    // banque d'accueil : onyx rétroéclairé, dessus en marbre, chant en laiton
    var deskZ = Z0 + 14;
    var onyx = lmat(
      ' vec3 p = vW; vec3 c;\n' +
      ' if (n.z > 0.5) { float v = fbm(vec2(p.x * 0.7, p.y * 2.2)) ; float vein = fbm(vec2(p.x * 2.0 + v * 4.0, p.y * 5.0)); c = mix(vec3(0.26, 0.58, 1.0), accN(uAcc2, 0.55), 0.7) * pow(max(v, 0.0), 1.6) * (0.4 + 1.2 * vein) * 1.1; c *= 0.55 + 0.45 * smoothstep(0.0, 0.3, p.y); }\n' +
      ' else if (n.y > 0.5) { vec3 alb = marble(p.xz * 2.0, 1.0); c = lobbyLight(p, n, Vd, alb, 0.1, 0.0) + lobbyEnv(reflect(Vd, n)) * 0.1; }\n' +
      ' else { vec3 alb = vec3(0.35, 0.63, 0.86); c = lobbyLight(p, n, Vd, alb, 0.25, 1.0) + alb * lobbyEnv(reflect(Vd, n)) * 0.6; }\n' +
      ' gl_FragColor = vec4(c, 1.0);');
    add(new THREE.BoxGeometry(16, 1.12, 2.2), onyx, ex, .56, deskZ);
    // portes d'ascenseur en laiton et indicateurs d'étage
    var elev = lmat(
      ' vec3 p = vW; vec3 alb = vec3(0.33, 0.62, 0.86); float seam = 1.0 - step(0.02, abs(fract((p.x - 0.0) / 3.2 + 0.5) - 0.5) * 3.2);\n' +
      ' float lines = 0.85 + 0.15 * step(0.5, fract(p.y * 1.6));\n' +
      ' vec3 c = (lobbyLight(p, n, Vd, alb, 0.3, 1.0) + alb * lobbyEnv(reflect(Vd, n)) * 0.55) * lines * (1.0 - seam * 0.8);\n' +
      ' gl_FragColor = vec4(c, 1.0);');
    [ex - 20, ex + 20].forEach(function (x) { add(new THREE.BoxGeometry(3.2, 4.4, .12), elev, x, 2.2, Z0 + .07); });
    // banquettes de cuir
    var leather = lmat(
      ' vec3 p = vW; vec3 alb = vec3(0.014, 0.018, 0.025) * (0.85 + 0.3 * fbm3(p.xz * 3.0 + p.y)); vec3 c = lobbyLight(p, n, Vd, alb, 0.5, 0.0); gl_FragColor = vec4(c, 1.0);');
    [[X0 + 3.5, Z1 - 22], [X1 - 3.5, Z1 - 22]].forEach(function (b) { add(new THREE.BoxGeometry(1.5, .48, 7), leather, b[0], .24, b[1]); });
    // suspensions linéaires
    var pend = lmat(' vec3 c = n.y < -0.5 ? vec3(5.6, 6.2, 7.0) : vec3(0.34, 0.62, 0.85) * 0.6; gl_FragColor = vec4(c, 1.0);');
    for (var pi = 0; pi < 3; pi++) add(new THREE.BoxGeometry(.18, .12, Z1 - Z0 - 20), pend, ex - 9 + pi * 9, 9.2, (Z1 - 8 + Z0 + 12) / 2);
    var pGlow = city.glowLayer(30, false);
    for (var pk = 0; pk < 30; pk++) { var px = ex - 9 + (pk % 3) * 9, pz = Z1 - 9 - Math.floor(pk / 3) * 3.2; pGlow.P.set([px, 9.1, pz], pk * 3); pGlow.Cc.set([.7, 1.15, 1.6, .5], pk * 4); }

    /* --- monogramme KB en relief doré sur le mur du fond --- */
    var monoL = letters('KB', 1024, 1024, '400 #px ' + DISP);
    var monoW = 11;
    var mMat = new THREE.ShaderMaterial({
      uniforms: NY.uni(U, { map: { value: monoL.tex }, uPx: { value: new THREE.Vector2(1 / 1024, 1 / 1024) }, uSweep: S.sweep, uM: { value: 1 } }),
      transparent: true, depthWrite: false,
      vertexShader: LVS,
      fragmentShader: C + '\n' + LOBBYGL + '\nuniform sampler2D map; uniform vec2 uPx; uniform float uSweep;\n' +
        'void main(){ float a = texture2D(map, vUv).a; if (a < 0.01) discard;\n' +
        ' float ax = texture2D(map, vUv + vec2(uPx.x * 3.0, 0.0)).a - texture2D(map, vUv - vec2(uPx.x * 3.0, 0.0)).a;\n' +
        ' float ay = texture2D(map, vUv + vec2(0.0, uPx.y * 3.0)).a - texture2D(map, vUv - vec2(0.0, uPx.y * 3.0)).a;\n' +
        ' vec3 n = normalize(vec3(-ax * 2.2, -ay * 2.2, 1.0));\n' +
        ' vec3 Vd = normalize(vW - cameraPosition); vec3 R = reflect(Vd, n); vec3 gold = vec3(0.38, 0.72, 1.0);\n' +
        ' vec3 c = lobbyLight(vW, n, Vd, gold, 0.18, 1.0) + gold * lobbyEnv(R) * 0.9;\n' +
        ' float sw = exp(-(((vUv.x - uSweep) * 6.0 - (vUv.y - 0.5) * 2.0) * ((vUv.x - uSweep) * 6.0 - (vUv.y - 0.5) * 2.0))); c += vec3(1.6, 2.4, 3.0) * sw;\n' +
        ' gl_FragColor = vec4(c * a, a); }'
    });
    mMat.blending = THREE.CustomBlending; mMat.blendSrc = THREE.OneFactor; mMat.blendDst = THREE.OneMinusSrcAlphaFactor;
    var monoMesh = new THREE.Mesh(new THREE.PlaneGeometry(monoW, monoW), mMat);
    monoMesh.position.set(ex, 8.6, Z0 + .08); monoMesh.renderOrder = 2; lobby.add(monoMesh);
    mats.push(mMat);
    // signature sous le monogramme
    var sig = letters('RIEN NE M’EST DÛ · TOUT RESTE À CONSTRUIRE', 2048, 96, '700 #px ' + SERIF);
    var sigMat = new THREE.ShaderMaterial({
      uniforms: NY.uni(U, { map: { value: sig.tex } }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ float a = texture2D(map, vUv).a; gl_FragColor = vec4(vec3(0.42, 0.72, 0.95) * a * 0.9, 1.0); }'
    });
    var sigMesh = new THREE.Mesh(new THREE.PlaneGeometry(16, .75), sigMat);
    sigMesh.position.set(ex, 3.55, Z0 + .09); lobby.add(sigMesh);

    /* --- écrans des indicateurs clés, encadrés de laiton --- */
    var KPI = NY.KPI || [];
    var kpiBoards = [];
    function kpiBoard(k, x, z, ry) {
      var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620;
      var tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8;
      var m = new THREE.ShaderMaterial({
        uniforms: NY.uni(U, { map: { value: tex } }),
        vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: 'uniform sampler2D map; varying vec2 vUv; varying vec3 vW; void main(){ vec3 c = texture2D(map, vUv).rgb; c = pow(max(c, 0.0), vec3(2.2)) * 1.5; float px = 0.86 + 0.14 * step(0.2, fract(vUv.x * 450.0)) * step(0.2, fract(vUv.y * 310.0)); gl_FragColor = vec4(c * px, 1.0); }'
      });
      var w = 7, h = w * 620 / 900;
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      mesh.position.set(x, 4.3, z); mesh.rotation.y = ry; lobby.add(mesh);
      var frame = new THREE.Mesh(new THREE.BoxGeometry(w + .36, h + .36, .1), elev[0]);
      frame.position.copy(mesh.position); frame.rotation.y = ry; frame.translateZ(-.07); lobby.add(frame);
      var fr2 = new THREE.Mesh(frame.geometry, elev[1]); fr2.position.copy(frame.position); fr2.rotation.y = ry; mirror.add(fr2);
      var scr2 = new THREE.Mesh(mesh.geometry, m); scr2.position.copy(mesh.position); scr2.rotation.y = ry; mirror.add(scr2);
      var b = { k: k, cv: cv, tex: tex, shown: -1 };
      kpiBoards.push(b);
      return b;
    }
    function drawKpi(b, t) {
      var c = b.cv.getContext('2d'), Wc = b.cv.width, Hc = b.cv.height, k = b.k;
      c.fillStyle = '#050C26'; c.fillRect(0, 0, Wc, Hc);
      var g = c.createLinearGradient(0, 0, 0, Hc); g.addColorStop(0, 'rgba(76,125,255,.10)'); g.addColorStop(1, 'rgba(76,125,255,0)'); c.fillStyle = g; c.fillRect(0, 0, Wc, Hc);
      c.strokeStyle = 'rgba(76,125,255,.55)'; c.lineWidth = 2; c.strokeRect(26, 26, Wc - 52, Hc - 52);
      c.fillStyle = '#FFD23F'; c.font = '500 26px ' + MONO; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      if (c.letterSpacing !== undefined) c.letterSpacing = '4px';
      c.fillText(k.tag.toUpperCase(), 64, 92);
      if (c.letterSpacing !== undefined) c.letterSpacing = '0px';
      var e = 1 - Math.pow(1 - NY.clamp(t, 0, 1), 3);
      var val = k.n != null ? k.pre + Math.round(k.n * e).toLocaleString('fr-FR').replace(/ /g, ' ') + k.suf : k.txt;
      var size = 190; c.font = '400 ' + size + 'px ' + DISP;
      while (c.measureText(val).width > Wc - 128 && size > 60) { size -= 6; c.font = '400 ' + size + 'px ' + DISP; }
      c.fillStyle = '#FFFFFF'; c.fillText(val, 60, 330);
      c.fillStyle = '#FFD23F'; c.beginPath(); c.moveTo(Wc - 110, 140); c.lineTo(Wc - 80, 98); c.lineTo(Wc - 50, 140); c.closePath(); c.fill();
      c.fillStyle = 'rgba(244,246,251,.88)'; c.font = '500 40px ' + SANS;
      var words = k.label.split(' '), line = '', y = 430;
      words.forEach(function (wd) { var test = line ? line + ' ' + wd : wd; if (c.measureText(test).width > Wc - 130) { c.fillText(line, 64, y); line = wd; y += 52; } else line = test; });
      c.fillText(line, 64, y);
      // ligne de progression
      c.strokeStyle = '#FFD23F'; c.lineWidth = 3; c.beginPath(); c.moveTo(64, Hc - 70); c.lineTo(64 + (Wc - 128) * e, Hc - 70); c.stroke();
      b.tex.needsUpdate = true;
    }
    if (KPI.length) {
      var slots = [[X0 + .14, Z1 - 12, Math.PI / 2], [X0 + .14, Z1 - 24, Math.PI / 2], [X0 + .14, Z1 - 36, Math.PI / 2], [X1 - .14, Z1 - 16, -Math.PI / 2], [X1 - .14, Z1 - 30, -Math.PI / 2]];
      KPI.slice(0, 5).forEach(function (k, i) { var s = slots[i]; kpiBoard(k, s[0], s[1], s[2]); });
    }
    var kpiT0 = null;
    function drawAllKpi(t) { kpiBoards.forEach(function (b, i) { drawKpi(b, t - i * .12); }); }
    drawAllKpi(0);
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('400 100px "Anton"'), document.fonts.load('700 100px "Archivo"'), document.fonts.load('500 40px "Archivo"'), document.fonts.load('500 26px "JetBrains Mono"')]).then(function () { nameL.draw(); mono.draw(); monoL.draw(); sig.draw(); drawAllKpi(kpiT0 == null ? 0 : 1); }, function () {});

    /* --- verrière d'entrée, montants de laiton, portes coulissantes --- */
    var glassMat = new THREE.ShaderMaterial({
      uniforms: NY.uni(U, { uM: { value: 1 }, uDoor: S.door }), transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: LVS,
      fragmentShader: C + '\n' + NY.FACADE + '\nuniform float uM; varying vec3 vW; varying vec3 vN; varying vec2 vUv;\n' +
        'void main(){ vec3 Vd = normalize(vW - cameraPosition); vec3 n = vec3(0.0, 0.0, 1.0); if (Vd.z > 0.0) n = -n;\n' +
        ' float F = 0.06 + 0.94 * pow(max(1.0 - abs(Vd.z), 0.0), 5.0);\n' +
        ' vec3 R = reflect(Vd, n); vec3 rc = Vd.z < 0.0 ? reflCity(R) : vec3(0.16, 0.25, 0.35) * (0.5 + 0.5 * smoothstep(-0.2, 0.6, R.y));\n' +
        ' float a = clamp(F * 0.9 + 0.07, 0.0, 1.0);\n' +
        ' gl_FragColor = vec4(rc * a + vec3(0.004, 0.006, 0.008), a); }'
    });
    glassMat.blending = THREE.CustomBlending; glassMat.blendSrc = THREE.OneFactor; glassMat.blendDst = THREE.OneMinusSrcAlphaFactor;
    var gx0 = X0 + 4, gx1 = X1 - 4, front = Z1;
    // panneaux fixes de part et d'autre des portes, imposte au-dessus
    var gw = gx1 - gx0;
    [[gx0, ex - DOORW], [ex + DOORW, gx1]].forEach(function (s) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(s[1] - s[0], 14), glassMat); m.position.set((s[0] + s[1]) / 2, 7, front - .05); m.renderOrder = 7; lobby.add(m);
    });
    var tran = new THREE.Mesh(new THREE.PlaneGeometry(DOORW * 2, 14 - DOORH), glassMat); tran.position.set(ex, DOORH + (14 - DOORH) / 2, front - .05); tran.renderOrder = 7; lobby.add(tran);
    var doorL = new THREE.Mesh(new THREE.PlaneGeometry(DOORW, DOORH), glassMat), doorR = doorL.clone();
    doorL.renderOrder = doorR.renderOrder = 7; lobby.add(doorL); lobby.add(doorR);
    // monogramme gravé sur les portes
    var etch = new THREE.ShaderMaterial({
      uniforms: NY.uni(U, { map: { value: monoL.tex } }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ float a = texture2D(map, vUv).a; gl_FragColor = vec4(vec3(0.38, 0.68, 0.9) * a * 0.55, 1.0); }'
    });
    var etL = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), etch), etR = etL.clone();
    doorL.add(etL); doorR.add(etR); etL.position.set(DOORW / 2 - .7, -.3, .02); etR.position.set(-DOORW / 2 + .7, -.3, .02);
    // montants
    var mullG = new THREE.BoxGeometry(.16, 14, .22), mullions = [];
    var brassMat = elev;
    for (var mx = gx0; mx <= gx1 + .01; mx += (gw) / 8) { if (Math.abs(mx - ex) < DOORW + .2) continue; mullions.push(add(mullG, brassMat, mx, 7, front - .05, 0, true)); }
    add(new THREE.BoxGeometry(gw, .22, .26), brassMat, ex, DOORH + .1, front - .05, 0, true);
    var doorFrameL = add(new THREE.BoxGeometry(.12, DOORH, .14), brassMat, 0, DOORH / 2, front - .1, 0, true);
    var doorFrameR = add(new THREE.BoxGeometry(.12, DOORH, .14), brassMat, 0, DOORH / 2, front - .1, 0, true);
    function placeDoors(o) {
      var off = o * (DOORW - .25);
      doorL.position.set(ex - DOORW / 2 - off, DOORH / 2, front - .12);
      doorR.position.set(ex + DOORW / 2 + off, DOORH / 2, front - .12);
      doorFrameL.position.x = ex - off - .06; doorFrameR.position.x = ex + off + .06;
    }
    placeDoors(0);

    /* ================= mise à jour ================= */
    var sweepT = -10;
    api.playSweep = function (t) { sweepT = t; };
    api.kpiStart = function (now) { if (kpiT0 == null) kpiT0 = now; };
    var lastDoor = -1;
    api.update.push(function (dt, t, now) {
      if (S.door.value !== lastDoor) { placeDoors(S.door.value); lastDoor = S.door.value; }
      S.sweep.value = ctx.rm ? -1 : -0.3 + (t - sweepT) * .55;
      if (kpiT0 != null) {
        var k = (now - kpiT0) / 1700;
        if (k < 1.7) drawAllKpi(ctx.rm ? 1 : k);
        else if (!api._kpiDone) { drawAllKpi(1); api._kpiDone = true; }
      }
      var cp = ctx.cam.position;
      var near = cp.x > X0 - 120 && cp.x < X1 + 120 && cp.z > Z0 - 160 && cp.z < Z1 + 900 && cp.y < 260;
      lobby.visible = near; mirror.visible = near;
    });
    api.inside = function (p) { return p.x > X0 && p.x < X1 && p.z > Z0 && p.z < Z1 - .2 && p.y < LH; };
    return api;
  };
})();
