/* Mon ADN : une double hélice géante suspendue dans le vide, sous la tour (y = −900).
   Trois tronçons, un par trait : Compétiteur (bas), Déterminé (milieu), Ambitieux (haut).
   La caméra monte en spirale autour ; le tronçon dont parle l'affiche s'allume, un anneau-scanner le suit. */
(function () {
  'use strict';
  var NY = window.NY = window.NY || {};

  // y : plancher du décor ; seg : hauteurs des trois tronçons ; r : rayon de l'hélice
  NY.GAL = { y: -900, x: [0, 0, 0], z: -2, y0: 3, seg: 11, r: 4.2 };

  NY.gallery = function (ctx) {
    var THREE = ctx.THREE, scene = ctx.scene, U = ctx.U, C = NY.COMMON, G = NY.GAL;
    var FY = G.y, AZ = G.z, Y0 = G.y0, SH = G.seg, RAD = G.r, H = SH * 3;
    var focus = { value: new THREE.Vector3(1, 0, 0) }, scan = { value: Y0 + SH * .5 };
    var group = new THREE.Group(), mirror = new THREE.Group();
    group.name = 'gallery'; scene.add(group); scene.add(mirror);

    // couleurs des trois traits : chapitre (bleu électrique), magenta, or
    var GL = [
      'uniform vec3 uFocus; uniform float uScan;',
      'const float FY = ' + FY.toFixed(1) + '; const float Y0 = ' + Y0.toFixed(1) + '; const float SH = ' + SH.toFixed(1) + ';',
      'vec3 segCol(float s){ return s < 0.5 ? accN(uAcc, 0.55) : (s < 1.5 ? vec3(1.6, 0.16, 0.75) : vec3(1.7, 1.05, 0.22)); }',
      // poids d'éclairage d'un point selon sa hauteur : tronçon regardé plein feu, les autres en veille
      'float segOf(float y){ return clamp(floor((y - FY - Y0) / SH), 0.0, 2.0); }',
      'float litAt(float y){ float s = segOf(y); float k = s < 0.5 ? uFocus.x : (s < 1.5 ? uFocus.y : uFocus.z); return 0.16 + 0.84 * k; }',
      'float scanAt(float y){ return exp(-pow((y - FY - uScan) * 0.9, 2.0)); }'
    ].join('\n');
    function mat(vs, fs, opts) {
      var u = NY.uni(U, { uFocus: focus, uScan: scan });
      return new THREE.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: vs, fragmentShader: C + '\n' + GL + '\n' + fs }, opts || {}));
    }

    /* ---------- les deux brins ---------- */
    var TURN = 9.5;   // hauteur d'un tour complet
    function strand(ph) {
      var pts = [];
      for (var i = 0; i <= 160; i++) {
        var y = Y0 - .6 + (H + 1.2) * i / 160, a = ph + y / TURN * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * RAD, FY + y, AZ + Math.sin(a) * RAD));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 420, .42, 12, false);
    }
    var strandMat = mat(
      'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
      'varying vec3 vW; varying vec3 vN; void main(){\n' +
      ' vec3 V = normalize(cameraPosition - vW); vec3 n = normalize(vN);\n' +
      ' float s = segOf(vW.y); float L = litAt(vW.y); vec3 col = segCol(s);\n' +
      ' float rim = pow(1.0 - max(dot(n, V), 0.0), 2.2);\n' +
      ' float key = max(dot(n, normalize(vec3(0.4, 0.8, 0.5))), 0.0);\n' +
      ' vec3 c = vec3(0.012, 0.014, 0.03) + col * (0.06 + 0.22 * key) * L + col * rim * 1.5 * L;\n' +
      // pouls lumineux qui remonte le brin
      ' float pulse = pow(0.5 + 0.5 * sin(vW.y * 0.9 - uTime * 2.4), 10.0);\n' +
      ' c += col * pulse * 0.55 * L + vec3(1.2) * scanAt(vW.y) * 0.5;\n' +
      ' gl_FragColor = vec4(c, 1.0); }'
    );
    [0, Math.PI].forEach(function (ph) { group.add(new THREE.Mesh(strand(ph), strandMat)); });

    /* ---------- barreaux : les paires de bases, deux moitiés de couleurs différentes ---------- */
    var STEP = .78, NR = Math.floor(H / STEP);
    var rungGeo = new THREE.CylinderGeometry(.15, .15, RAD * 2 - .5, 10, 1, true);
    rungGeo.rotateZ(Math.PI / 2);
    var kind = new Float32Array(NR), rnd = NY.rng(19);
    var rungMat = mat(
      'attribute float aK; varying vec3 vW; varying vec3 vN; varying float vSide; varying float vK; void main(){\n' +
      ' vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vSide = position.x; vK = aK;\n' +
      ' vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
      'varying vec3 vW; varying vec3 vN; varying float vSide; varying float vK; void main(){\n' +
      ' vec3 V = normalize(cameraPosition - vW); vec3 n = normalize(vN);\n' +
      ' float s = segOf(vW.y); float L = litAt(vW.y); vec3 col = segCol(s);\n' +
      // A–T / C–G : chaque moitié prend une nuance propre, liseré blanc au centre
      ' float hs = step(0.0, vSide); float k = mod(vK + hs * 2.0, 4.0);\n' +
      ' vec3 base = k < 1.0 ? col : (k < 2.0 ? vec3(0.95) * 0.5 + col * 0.3 : (k < 3.0 ? col.zxy * 0.8 : vec3(0.15, 0.85, 1.2)));\n' +
      ' float rim = pow(1.0 - abs(dot(n, V)), 1.8);\n' +
      ' vec3 c = base * (0.18 + 0.9 * rim) * L + vec3(1.5) * (1.0 - smoothstep(0.04, 0.12, abs(vSide))) * L * 0.6;\n' +
      ' c += vec3(1.0) * scanAt(vW.y) * 0.35;\n' +
      ' gl_FragColor = vec4(c, 1.0); }'
    );
    var rungs = new THREE.InstancedMesh(rungGeo, rungMat, NR);
    var nodeGeo = new THREE.IcosahedronGeometry(.34, 1);
    var nodeMat = mat(
      'varying vec3 vW; void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      'varying vec3 vW; void main(){ float L = litAt(vW.y); vec3 col = segCol(segOf(vW.y)); gl_FragColor = vec4(mix(col, vec3(1.6), 0.45) * (0.25 + 1.1 * L), 1.0); }'
    );
    var nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, NR * 2);
    var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), vp = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    for (var i = 0; i < NR; i++) {
      var y = Y0 + STEP * (i + .5), a = y / TURN * Math.PI * 2;
      // pas de barreau sur les jointures entre tronçons : on lit trois blocs distincts
      var gap = Math.abs(((y - Y0) % SH)) < .5 || Math.abs(((y - Y0) % SH) - SH) < .5;
      e.set(0, -a, 0); q.setFromEuler(e);
      vp.set(0, FY + y, AZ);
      m4.compose(vp, q, gap ? new THREE.Vector3(0, 0, 0) : one); rungs.setMatrixAt(i, m4);
      kind[i] = Math.floor(rnd() * 4);
      for (var sd = 0; sd < 2; sd++) {
        var aa = a + sd * Math.PI;
        vp.set(Math.cos(aa) * RAD, FY + y, AZ + Math.sin(aa) * RAD);
        m4.compose(vp, q, one); nodes.setMatrixAt(i * 2 + sd, m4);
      }
    }
    rungGeo.setAttribute('aK', new THREE.InstancedBufferAttribute(kind, 1));
    rungs.frustumCulled = nodes.frustumCulled = false;
    group.add(rungs); group.add(nodes);

    /* ---------- anneau-scanner qui suit le tronçon actif ---------- */
    var ringMat = new THREE.ShaderMaterial({
      uniforms: NY.uni(U, {}), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: C + '\nvarying vec2 vUv; void main(){ float r = length(vUv - 0.5) * 2.0;\n' +
        ' float ring = exp(-pow((r - 0.86) * 40.0, 2.0)) + exp(-pow((r - 0.97) * 90.0, 2.0)) * 0.6;\n' +
        ' float tick = step(0.82, fract(atan(vUv.y - 0.5, vUv.x - 0.5) / 6.2832 * 48.0 + uTime * 0.05)) * smoothstep(0.9, 0.93, r) * (1.0 - smoothstep(0.95, 0.96, r));\n' +
        ' float disc = smoothstep(0.86, 0.0, r) * 0.05;\n' +
        ' gl_FragColor = vec4(mix(accN(uAcc, 0.8), vec3(1.0), 0.35) * (ring + tick * 0.5 + disc), 1.0); }'
    });
    var ring = new THREE.Mesh(new THREE.PlaneGeometry(RAD * 3.4, RAD * 3.4), ringMat);
    ring.rotation.x = -Math.PI / 2; ring.position.set(0, FY + Y0 + SH * .5, AZ); group.add(ring);

    /* ---------- décor : dôme sombre, grille au sol, poussière d'étoiles ---------- */
    var dome = new THREE.Mesh(new THREE.SphereGeometry(160, 40, 20), new THREE.ShaderMaterial({
      uniforms: NY.uni(U, {}), side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: C + '\nvarying vec3 vD; void main(){ vec3 d = normalize(vD);\n' +
        ' vec3 c = mix(vec3(0.02, 0.012, 0.07), vec3(0.004, 0.004, 0.02), smoothstep(-0.1, 0.8, d.y));\n' +
        ' c += accN(uAcc, 0.09) * exp(-abs(d.y) * 7.0) + vec3(0.22, 0.03, 0.14) * exp(-abs(d.y + 0.05) * 14.0) * 0.6;\n' +
        ' vec2 g = vec2(atan(d.z, d.x) * 80.0, d.y * 160.0); float st = step(0.996, h21(floor(g))) * smoothstep(-0.05, 0.3, d.y);\n' +
        ' c += vec3(0.8, 0.85, 1.0) * st * (0.5 + 0.5 * sin(uTime * 2.0 + h21(floor(g) + 3.1) * 40.0));\n' +
        ' gl_FragColor = vec4(c, 1.0); }'
    }));
    dome.position.set(0, FY + 18, AZ); dome.renderOrder = -1; group.add(dome);

    var grid = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.ShaderMaterial({
      uniforms: NY.uni(U, {}), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: C + '\nvarying vec3 vW; void main(){ vec2 p = vW.xz / 4.0; vec2 g = abs(fract(p) - 0.5) / fwidth(p);\n' +
        ' float l = 1.0 - min(min(g.x, g.y), 1.0); float d = length(vW.xz - vec2(0.0, ' + AZ.toFixed(1) + '));\n' +
        ' float fade = exp(-d * 0.035); float pool = exp(-d * 0.18);\n' +
        ' vec3 c = accN(uAcc, 0.5) * l * fade * 0.55 + vec3(1.4, 0.2, 0.8) * pool * 0.08;\n' +
        ' gl_FragColor = vec4(c, 1.0); }',
      extensions: { derivatives: true }
    }));
    grid.rotation.x = -Math.PI / 2; grid.position.set(0, FY, AZ); group.add(grid);

    var NP = 520, pp = new Float32Array(NP * 3), rr = NY.rng(7);
    for (var k = 0; k < NP; k++) {
      var ang = rr() * Math.PI * 2, rad = 7 + rr() * 26;
      pp[k * 3] = Math.cos(ang) * rad; pp[k * 3 + 1] = FY + rr() * (H + 14); pp[k * 3 + 2] = AZ + Math.sin(ang) * rad;
    }
    var dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    var dust = new THREE.Points(dg, new THREE.ShaderMaterial({
      uniforms: NY.uni(U, {}), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'uniform float uTime; varying float vA; void main(){ vec3 p = position; p.y += mod(uTime * 0.6 + p.x * 3.0, 6.0) - 3.0; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = 90.0 / -mv.z; vA = 0.5 + 0.5 * sin(uTime + p.z * 4.0); }',
      fragmentShader: C + '\nvarying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float a = exp(-dot(q, q) * 18.0) * 0.4 * vA; gl_FragColor = vec4(mix(accN(uAcc, 0.7), vec3(1.0), 0.5) * a, 1.0); }'
    }));
    dust.frustumCulled = false; group.add(dust);

    group.visible = mirror.visible = false;
    return {
      group: group, mirror: mirror,
      setVisible: function (v) { group.visible = mirror.visible = v; },
      // f : avancée dans l'affiche, de 0 (Compétiteur) à 2 (Ambitieux)
      update: function (dt, t, f) {
        focus.value.set(Math.max(0, 1 - Math.abs(f - 0) * 1.6), Math.max(0, 1 - Math.abs(f - 1) * 1.6), Math.max(0, 1 - Math.abs(f - 2) * 1.6));
        var target = Y0 + SH * (.5 + Math.round(f));
        scan.value += (target - scan.value) * Math.min(1, dt * 3.5);
        ring.position.y = FY + scan.value;
        ring.rotation.z = t * .2;
        group.rotation.y = 0;
      }
    };
  };
})();
