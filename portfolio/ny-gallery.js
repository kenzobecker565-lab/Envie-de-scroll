/* Mon ADN : une galerie sombre sous la tour, trois sculptures sur socle.
   Le roi d'échecs (compétiteur), le diamant qui sort de la roche (déterminé), l'escalier doré (ambitieux).
   Sol noir poli avec reflets, projecteurs, grands mots en contour au mur. */
(function () {
  'use strict';
  var NY = window.NY = window.NY || {};

  NY.GAL = { y: -900, x: [-24, 0, 24], z: -2 };

  NY.gallery = function (ctx) {
    var THREE = ctx.THREE, scene = ctx.scene, U = ctx.U, C = NY.COMMON;
    var FY = NY.GAL.y, SX = NY.GAL.x, SZ = NY.GAL.z;
    var RX = 46, RZ0 = -22, RZ1 = 26, RH = 19;
    var focus = { value: new THREE.Vector3(1, 0, 0) }, glow = { value: 0 };
    var group = new THREE.Group(), mirror = new THREE.Group();
    group.name = 'gallery'; scene.add(group); scene.add(mirror);

    /* ---------- éclairage analytique commun ---------- */
    var GL = [
      'uniform float uM; uniform vec3 uFocus; uniform float uPulse;',
      'varying vec3 vW; varying vec3 vN;',
      'const float FY = ' + FY.toFixed(1) + ';',
      'float n3d(vec3 p){ return fbm3(p.xy + p.z * 1.37) * 0.6 + fbm3(p.yz * 1.1 - p.x * 0.7) * 0.4; }',
      // trois projecteurs au plafond, un par sculpture ; celui de la sculpture regardée est plus fort
      'vec3 spotsAt(vec3 p, vec3 n, vec3 V, float shin, out vec3 spec){',
      '  vec3 acc = vec3(0.0); spec = vec3(0.0);',
      '  for (int i = 0; i < 3; i++) {',
      '    float fi = float(i); float sx = ' + SX[0].toFixed(1) + ' + fi * ' + (SX[1] - SX[0]).toFixed(1) + ';',
      '    float k = i == 0 ? uFocus.x : (i == 1 ? uFocus.y : uFocus.z);',
      '    vec3 col = i == 2 ? vec3(1.0, 0.86, 0.62) : vec3(0.82, 0.9, 1.0);',
      '    vec3 sp = vec3(sx, FY + 17.5, ' + (SZ + 4).toFixed(1) + '); vec3 l = sp - p; float d = length(l); l /= d;',
      '    float cone = smoothstep(0.86, 0.97, dot(-l, normalize(vec3(0.0, -1.0, -0.22))));',
      '    float I = (0.35 + 0.95 * k) * 230.0 / (d * d + 8.0) * cone;',
      '    acc += col * I * max(dot(n, l), 0.0);',
      '    vec3 h = normalize(l + V); spec += col * I * pow(max(dot(n, h), 0.0), shin) * (shin + 8.0) / 22.0;',
      '  }',
      '  // bandeaux LED bleus sur les murs latéraux',
      '  acc += vec3(0.08, 0.16, 0.42) * (0.25 + 0.35 * abs(n.x)) * 0.6;',
      '  return acc;',
      '}',
      // studio : plafonnier, bandes bleues, filet jaune à l'horizon
      'vec3 studio(vec3 R){',
      '  vec3 e = mix(vec3(0.006, 0.01, 0.024), vec3(0.03, 0.05, 0.12), smoothstep(-0.5, 0.6, R.y));',
      '  e += vec3(2.2, 2.4, 2.7) * pow(max(R.y, 0.0), 24.0);',
      '  e += mix(vec3(0.25, 0.5, 1.6), accN(uAcc, 0.5), 0.8) * pow(max(abs(R.x), 0.0), 12.0) * smoothstep(-0.2, 0.3, R.y);',
      '  e += vec3(1.4, 1.0, 0.3) * pow(max(1.0 - abs(R.y - 0.05) * 9.0, 0.0), 6.0) * 0.35;',
      '  e += vec3(0.6, 0.8, 1.2) * pow(max(R.z, 0.0), 16.0) * 0.6;',
      '  return e;',
      '}'
    ].join('\n');
    var VS = 'uniform float uM; varying vec3 vW; varying vec3 vN;\n' +
      'void main(){ vec4 w = modelMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * w;\n' +
      ' w.y = FY0 + (w.y - FY0) * uM; vW = w.xyz; vec3 nn = normalize(mat3(modelMatrix) * normal); nn.y *= uM; vN = nn; }';
    VS = 'const float FY0 = ' + FY.toFixed(1) + ';\n' + VS;
    var HEAD = 'void main(){ vec3 cp = cameraPosition; cp.y = FY + (cp.y - FY) * uM; vec3 p = vW; vec3 Vd = normalize(p - cp); vec3 V = -Vd; vec3 n = normalize(vN); if (dot(n, V) < 0.0) n = -n;\n';
    var mats = [];
    function gmat(body, extra, opts) {
      function make(m) {
        var u = NY.uni(U, extra || {}); u.uM = { value: m }; u.uFocus = focus; u.uPulse = glow;
        var mt = new THREE.ShaderMaterial(Object.assign({ uniforms: u, side: THREE.DoubleSide, vertexShader: VS,
          fragmentShader: C + '\n' + GL + '\n' + (opts && opts.pre || '') + '\n' + HEAD + body + '\n}' }, opts && opts.mat || {}));
        mats.push(mt); return mt;
      }
      return [make(1), make(-1)];
    }
    function add(geo, pair, x, y, z, rot, noMirror) {
      var a = new THREE.Mesh(geo, pair[0]); a.position.set(x, FY + y, z); if (rot) a.rotation.set(rot[0], rot[1], rot[2]); group.add(a);
      if (!noMirror) { var b = new THREE.Mesh(geo, pair[1]); b.position.set(x, FY - y, z); b.scale.y = -1; if (rot) b.rotation.set(-rot[0], rot[1], -rot[2]); mirror.add(b); }
      return a;
    }
    function flat(g) { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g; }

    /* ---------- salle ---------- */
    var wallMat = gmat(
      ' vec3 alb = vec3(0.012, 0.016, 0.03) * (0.8 + 0.4 * n3d(p * 0.6));\n' +
      ' vec3 sp; vec3 c = alb * spotsAt(p, n, V, 10.0, sp) * 1.4;\n' +
      ' // filets LED verticaux bleus et ligne jaune au pied des murs\n' +
      ' float u = abs(n.x) > 0.5 ? p.z : p.x; float led = 1.0 - smoothstep(0.02, 0.07, abs(fract(u / 8.0) - 0.5) * 8.0);\n' +
      ' c += mix(vec3(0.25, 0.5, 2.4), accN(uAcc2, 0.6), 0.85) * led * smoothstep(' + (FY + 1).toFixed(1) + ', ' + (FY + 3).toFixed(1) + ', p.y) * (1.0 - smoothstep(' + (FY + RH - 4).toFixed(1) + ', ' + (FY + RH - 1).toFixed(1) + ', p.y)) * 0.55;\n' +
      ' c += vec3(2.4, 1.7, 0.3) * (1.0 - smoothstep(0.0, 0.08, abs(p.y - (FY + 0.35)))) * 0.8;\n' +
      ' gl_FragColor = vec4(c, 1.0);'
    );
    add(new THREE.PlaneGeometry(RZ1 - RZ0, RH), wallMat, -RX, RH / 2, (RZ0 + RZ1) / 2, [0, Math.PI / 2, 0]);
    add(new THREE.PlaneGeometry(RZ1 - RZ0, RH), wallMat, RX, RH / 2, (RZ0 + RZ1) / 2, [0, -Math.PI / 2, 0]);
    add(new THREE.PlaneGeometry(RX * 2, RH), wallMat, 0, RH / 2, RZ1, [0, Math.PI, 0]);

    // mur du fond : les trois mots en contour, celui qu'on regarde s'allume
    var wcv = document.createElement('canvas'); wcv.width = 4096; wcv.height = 512;
    var wtex = new THREE.CanvasTexture(wcv); wtex.anisotropy = 8; wtex.minFilter = THREE.LinearMipmapLinearFilter;
    function drawWords() {
      var c = wcv.getContext('2d'); c.clearRect(0, 0, wcv.width, wcv.height);
      var words = ['COMPÉTITEUR', 'DÉTERMINÉ', 'AMBITIEUX'];
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      words.forEach(function (w, i) {
        var cx = wcv.width * ((SX[i] + RX) / (2 * RX)), size = 440;
        c.font = '400 ' + size + 'px "Anton", Impact, sans-serif';
        while (c.measureText(w).width > wcv.width * .225 && size > 120) { size -= 10; c.font = '400 ' + size + 'px "Anton", Impact, sans-serif'; }
        c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,1)'; c.strokeText(w, cx, wcv.height / 2);
      });
      wtex.needsUpdate = true;
    }
    drawWords();
    if (document.fonts && document.fonts.load) document.fonts.load('400 100px "Anton"').then(drawWords, function () {});
    var backMat = gmat(
      ' vec3 alb = vec3(0.01, 0.014, 0.028) * (0.85 + 0.3 * n3d(p * 0.5));\n' +
      ' vec3 sp; vec3 c = alb * spotsAt(p, n, V, 10.0, sp) * 1.4;\n' +
      ' vec2 uv = vec2((p.x + ' + RX.toFixed(1) + ') / ' + (2 * RX).toFixed(1) + ', (p.y - ' + (FY + 5.5).toFixed(1) + ') / 11.0);\n' +
      ' float a = (uv.y > 0.0 && uv.y < 1.0) ? texture2D(tW, uv).a : 0.0;\n' +
      ' float k = uFocus.x * exp(-(((p.x - ' + SX[0].toFixed(1) + ') / 12.0) * ((p.x - ' + SX[0].toFixed(1) + ') / 12.0))) + uFocus.y * exp(-(((p.x - ' + SX[1].toFixed(1) + ') / 12.0) * ((p.x - ' + SX[1].toFixed(1) + ') / 12.0))) + uFocus.z * exp(-(((p.x - ' + SX[2].toFixed(1) + ') / 12.0) * ((p.x - ' + SX[2].toFixed(1) + ') / 12.0)));\n' +
      ' c += a * mix(accN(uAcc, 0.06), mix(vec3(0.6, 0.85, 2.6), accN(uAcc, 0.95), 0.85), k);\n' +
      ' gl_FragColor = vec4(c, 1.0);',
      { tW: { value: wtex } }, { pre: 'uniform sampler2D tW;' }
    );
    add(new THREE.PlaneGeometry(RX * 2, RH), backMat, 0, RH / 2, RZ0, null);

    // plafond : caissons sombres et trois fentes lumineuses
    var ceilMat = gmat(
      ' vec3 c = vec3(0.004, 0.006, 0.012);\n' +
      ' for (int i = 0; i < 3; i++) { float sx = ' + SX[0].toFixed(1) + ' + float(i) * ' + (SX[1] - SX[0]).toFixed(1) + '; vec2 q = abs(p.xz - vec2(sx, ' + (SZ + 4).toFixed(1) + ')); float r = max(q.x - 2.2, q.y - 0.5); c += vec3(3.0, 3.2, 3.6) * (1.0 - step(0.0, r)) + accN(uAcc2, 0.33) * exp(-max(r, 0.0) * 1.2) * 0.25; }\n' +
      ' vec2 g = abs(fract(p.xz / 6.0) - 0.5); c += vec3(0.04, 0.07, 0.16) * (1.0 - smoothstep(0.47, 0.49, max(g.x, g.y))) * 0.0 + vec3(0.03, 0.05, 0.12) * smoothstep(0.47, 0.5, max(g.x, g.y));\n' +
      ' gl_FragColor = vec4(c, 1.0);'
    );
    add(new THREE.PlaneGeometry(RX * 2, RZ1 - RZ0), ceilMat, 0, RH, (RZ0 + RZ1) / 2, [Math.PI / 2, 0, 0]);

    /* ---------- socles en marbre noir ---------- */
    var plinthMat = gmat(
      ' vec3 alb = vec3(0.014, 0.016, 0.022) + vec3(0.05, 0.08, 0.14) * (1.0 - smoothstep(0.0, 0.05, abs(sin((p.x * 0.6 + p.y * 0.9 + p.z * 0.4 + n3d(p * 0.7) * 5.0) * 1.4)))) * 0.5;\n' +
      ' vec3 sp; vec3 d = spotsAt(p, n, V, 140.0, sp);\n' +
      ' vec3 c = alb * d + sp * 0.35 + studio(reflect(Vd, n)) * 0.05;\n' +
      ' c += vec3(2.6, 1.9, 0.35) * (1.0 - smoothstep(0.0, 0.05, abs(p.y - (FY + 0.18)))) * 1.2;\n' +
      ' gl_FragColor = vec4(c, 1.0);'
    );
    var PH = 1.3;
    SX.forEach(function (x) { add(new THREE.BoxGeometry(6.4, PH, 6.4), plinthMat, x, PH / 2, SZ, null); });

    /* ---------- 1 · le roi d'échecs, acier poli ---------- */
    var prof = [[0, 0], [1.95, 0], [1.95, .32], [1.7, .46], [1.72, .7], [1.32, .92], [1.08, 1.18], [.88, 1.6], [.72, 2.4], [.63, 3.2], [.64, 3.55], [1.1, 3.76], [1.14, 3.92], [.74, 4.04], [.78, 4.18], [1.02, 4.58], [1.2, 5.0], [1.1, 5.16], [.42, 5.26], [0, 5.3]];
    var kingGeo = new THREE.LatheGeometry(prof.map(function (q) { return new THREE.Vector2(q[0], q[1]); }), 64);
    var chrome = gmat(
      ' vec3 sp; vec3 d = spotsAt(p, n, V, 320.0, sp);\n' +
      ' vec3 R = reflect(Vd, n); float F = 0.55 + 0.45 * pow(max(1.0 - max(dot(n, V), 0.0), 0.0), 4.0);\n' +
      ' vec3 c = vec3(0.82, 0.88, 1.0) * studio(R) * F * 1.15 + sp * vec3(0.9, 0.95, 1.0) * 0.9 + d * 0.03;\n' +
      ' c += mix(vec3(0.3, 0.5, 1.5), accN(uAcc, 0.5), 0.8) * pow(max(1.0 - max(dot(n, V), 0.0), 0.0), 3.0) * 0.25;\n' +
      ' gl_FragColor = vec4(c, 1.0);'
    );
    var KS = 1.25, ky = PH;
    add(kingGeo, chrome, SX[0], ky, SZ, [0, 0, 0]).scale.setScalar(KS);
    mirror.children[mirror.children.length - 1].scale.set(KS, -KS, KS);
    var crossV = new THREE.BoxGeometry(.34, 1.25, .34), crossH = new THREE.BoxGeometry(1.0, .34, .34);
    add(crossV, chrome, SX[0], ky + 5.3 * KS + .62, SZ, null);
    add(crossH, chrome, SX[0], ky + 5.3 * KS + .72, SZ, null);

    /* ---------- 2 · le diamant qui sort de la roche ---------- */
    var rockGeo = new THREE.IcosahedronGeometry(2.5, 4);
    (function () {
      var pa = rockGeo.attributes.position, v = new THREE.Vector3();
      function n3(x, y, z) { return Math.sin(x * 1.7 + Math.sin(z * 1.3)) * Math.cos(y * 1.9 + x * .7) * .5 + Math.sin(z * 2.3 + y * 1.1) * .25 + Math.sin(x * 4.1 + z * 3.7 + y * 2.9) * .12; }
      for (var i = 0; i < pa.count; i++) {
        v.fromBufferAttribute(pa, i);
        var s = 1 + .22 * n3(v.x, v.y, v.z) + .08 * n3(v.x * 2.3, v.y * 2.1, v.z * 2.7);
        v.multiplyScalar(s); v.y *= .5; if (v.y < -.6) v.y = -.6 - (v.y + .6) * .15;
        pa.setXYZ(i, v.x, v.y, v.z);
      }
      rockGeo = flat(rockGeo);
    })();
    var DPOS = new THREE.Vector3(SX[1] + .2, FY + PH + 3.1, SZ + .3);
    var rockMat = gmat(
      ' vec3 sp; vec3 d = spotsAt(p, n, V, 30.0, sp);\n' +
      ' float g = n3d(p * 1.6); vec3 alb = mix(vec3(0.02, 0.022, 0.03), vec3(0.07, 0.075, 0.09), g);\n' +
      ' vec3 c = alb * d * 1.3 + sp * 0.06 + vec3(0.1, 0.2, 0.6) * pow(max(1.0 - max(dot(n, V), 0.0), 0.0), 3.0) * 0.18;\n' +
      ' // fissures lumineuses autour du diamant\n' +
      ' float dd = length(p - uD); float nz = n3d(p * 1.3); float cr = 1.0 - smoothstep(0.0, 0.014, abs(nz - 0.5));\n' +
      ' c += vec3(0.75, 0.88, 1.2) * cr * exp(-dd * 1.1) * (1.6 + uPulse * 1.2) + vec3(0.2, 0.35, 0.9) * exp(-dd * 1.8) * 0.35;\n' +
      ' gl_FragColor = vec4(c, 1.0);',
      { uD: { value: DPOS } }, { pre: 'uniform vec3 uD;' }
    );
    add(rockGeo, rockMat, SX[1], PH + .9, SZ, [0, .4, 0]);
    // taille brillant : couronne, rondiste, pavillon
    var dprof = [[0, -1.55], [1.62, -.02], [1.66, .1], [1.08, .66], [0, .66]];
    var diaGeo = flat(new THREE.LatheGeometry(dprof.map(function (q) { return new THREE.Vector2(q[0], q[1]); }), 16));
    var diaMat = gmat(
      ' vec3 R = reflect(Vd, n); float cosT = max(dot(n, V), 0.0); float F = 0.17 + 0.83 * pow(max(1.0 - cosT, 0.0), 5.0);\n' +
      ' vec3 tr = refract(Vd, n, 1.0 / 2.42);\n' +
      ' vec3 inner = vec3(studio(normalize(tr + vec3(0.06, 0.0, 0.0))).r, studio(tr).g, studio(normalize(tr - vec3(0.06, 0.0, 0.0))).b);\n' +
      ' vec3 sp; vec3 d = spotsAt(p, n, V, 900.0, sp);\n' +
      ' float spark = pow(max(dot(R, normalize(vec3(0.3, 1.0, 0.2))), 0.0), 60.0) * (0.6 + 0.4 * sin(uTime * 3.0 + p.x * 9.0 + p.z * 7.0));\n' +
      ' vec3 c = inner * 2.4 * (1.0 - F) + studio(R) * F * 2.0 + sp * 2.2 + vec3(1.2, 1.25, 1.4) * spark * 3.0;\n' +
      ' c += vec3(0.5, 0.7, 1.4) * 0.12 + vec3(0.9, 0.95, 1.2) * uPulse * 0.25;\n' +
      ' gl_FragColor = vec4(c, 1.0);'
    );
    var dia = add(diaGeo, diaMat, DPOS.x, DPOS.y - FY, DPOS.z, [.22, .3, -.18]); dia.scale.setScalar(1.15);
    var diaM = mirror.children[mirror.children.length - 1];

    /* ---------- 3 · l'escalier doré qui monte vers la lumière ---------- */
    var gold = gmat(
      ' vec3 sp; vec3 d = spotsAt(p, n, V, 260.0, sp);\n' +
      ' vec3 R = reflect(Vd, n); float F = 0.6 + 0.4 * pow(max(1.0 - max(dot(n, V), 0.0), 0.0), 4.0);\n' +
      ' vec3 g = vec3(1.0, 0.74, 0.26);\n' +
      ' vec3 c = g * studio(R) * F * 1.25 + g * sp * 1.1 + g * d * 0.08;\n' +
      ' c += g * 1.6 * smoothstep(' + (FY + 9).toFixed(1) + ', ' + (FY + 16).toFixed(1) + ', p.y) * (0.6 + 0.4 * uPulse);\n' +
      ' gl_FragColor = vec4(c, 1.0);'
    );
    var stepGeo = new THREE.BoxGeometry(3.3, .24, 1.25);
    var STEPS = 24;
    for (var i = 0; i < STEPS; i++) {
      var a = 1.9 + i * .36, y = PH + .35 + i * .56;
      var sx = SX[2] + Math.cos(a) * 1.95, sz = SZ + Math.sin(a) * 1.95;
      var st = add(stepGeo, gold, sx, y, sz, [0, -a, 0]);
      if (st && mirror.children.length) mirror.children[mirror.children.length - 1].rotation.y = -a;
    }
    // fût central doré
    add(new THREE.CylinderGeometry(.34, .34, STEPS * .56 + .6, 24), gold, SX[2], PH + (STEPS * .56 + .6) / 2, SZ, null);
    // colonne de lumière au-dessus de l'escalier
    var beamMat = new THREE.ShaderMaterial({
      uniforms: { uPulse: glow, uTime: U.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uPulse; uniform float uTime; varying vec2 vUv; void main(){ float e = pow(max(sin(vUv.x * 3.14159), 0.0), 3.0); float a = e * smoothstep(0.0, 1.0, vUv.y) * (0.05 + 0.07 * uPulse); gl_FragColor = vec4(vec3(1.0, 0.82, 0.45) * a, 1.0); }'
    });
    var beam = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.4, 12, 32, 1, true), beamMat);
    beam.position.set(SX[2], FY + 13, SZ); group.add(beam);
    // cônes de lumière des projecteurs
    var coneMat = new THREE.ShaderMaterial({
      uniforms: { uFocus: focus }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; varying float vI; attribute float aI; void main(){ vUv = uv; vI = aI; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 uFocus; varying vec2 vUv; varying float vI; void main(){ float k = vI < 0.5 ? uFocus.x : (vI < 1.5 ? uFocus.y : uFocus.z); float e = ((sin(vUv.x * 3.14159)) * (sin(vUv.x * 3.14159))); float a = e * pow(max(vUv.y, 0.0), 1.6) * (0.012 + 0.05 * k); gl_FragColor = vec4(vec3(0.75, 0.85, 1.0) * a, 1.0); }'
    });
    SX.forEach(function (x, i) {
      var g = new THREE.CylinderGeometry(.6, 5.2, 16.5, 32, 1, true);
      var ai = new Float32Array(g.attributes.position.count).fill(i); g.setAttribute('aI', new THREE.BufferAttribute(ai, 1));
      var m = new THREE.Mesh(g, coneMat); m.position.set(x, FY + 17.5 - 8.25, SZ + 2.2); m.rotation.x = -.22; group.add(m);
    });

    /* ---------- sol noir poli : on voit le reflet de la salle ---------- */
    var floorMat = new THREE.ShaderMaterial({
      uniforms: NY.uni(U, { uM: { value: 1 }, uFocus: focus, uPulse: glow }), transparent: true, depthWrite: true,
      vertexShader: VS,
      fragmentShader: C + '\n' + GL + '\n' + HEAD +
        ' n = vec3(0.0, 1.0, 0.0);\n' +
        ' vec2 tile = fract(p.xz / 4.0); float seam = 1.0 - step(0.006, tile.x) * step(tile.x, 0.994) * step(0.006, tile.y) * step(tile.y, 0.994);\n' +
        ' vec3 alb = vec3(0.008, 0.01, 0.016) * (0.8 + 0.4 * fbm3(p.xz * 0.4));\n' +
        ' vec3 sp; vec3 c = alb * spotsAt(p, n, V, 60.0, sp) * 1.5 + sp * 0.1;\n' +
        ' c += accN(uAcc, 0.45) * seam * 0.03;\n' +
        ' float F = 0.05 + 0.95 * pow(max(1.0 - max(-Vd.y, 0.0), 0.0), 5.0);\n' +
        ' float refl = mix(0.38, 0.8, F) * (1.0 - seam * 0.5);\n' +
        ' gl_FragColor = vec4(c, 1.0 - refl); }'
    });
    floorMat.blending = THREE.CustomBlending; floorMat.blendSrc = THREE.OneFactor; floorMat.blendDst = THREE.OneMinusSrcAlphaFactor;
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(RX * 2, RZ1 - RZ0), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, FY, (RZ0 + RZ1) / 2); floor.renderOrder = 2; group.add(floor);

    // poussière dans les faisceaux
    var NP = 260, pp = new Float32Array(NP * 3), rnd = NY.rng(7);
    for (var k = 0; k < NP; k++) { var si = k % 3; pp[k * 3] = SX[si] + (rnd() - .5) * 7; pp[k * 3 + 1] = FY + 2 + rnd() * 15; pp[k * 3 + 2] = SZ + 2 + (rnd() - .5) * 6; }
    var dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    var dust = new THREE.Points(dg, new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'uniform float uTime; varying float vA; void main(){ vec3 p = position; p.y += sin(uTime * 0.3 + p.x * 2.0) * 0.4; p.x += sin(uTime * 0.2 + p.z * 3.0) * 0.3; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = 70.0 / -mv.z; vA = 0.5 + 0.5 * sin(uTime + p.y * 4.0); }',
      fragmentShader: 'varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float a = exp(-dot(q, q) * 18.0) * 0.18 * vA; gl_FragColor = vec4(vec3(0.8, 0.88, 1.0) * a, 1.0); }'
    }));
    dust.frustumCulled = false; group.add(dust);

    group.visible = mirror.visible = false;
    var t0 = 0;
    return {
      group: group, mirror: mirror,
      setVisible: function (v) { group.visible = mirror.visible = v; },
      // f : position du regard dans la galerie, de 0 (roi) à 2 (escalier)
      update: function (dt, t, f) {
        var fx = Math.max(0, 1 - Math.abs(f - 0)), fy = Math.max(0, 1 - Math.abs(f - 1)), fz = Math.max(0, 1 - Math.abs(f - 2));
        focus.value.set(fx, fy, fz);
        glow.value = .5 + .5 * Math.sin(t * 1.3);
        dia.rotation.y = .3 + t * .25; diaM.rotation.y = dia.rotation.y;
        void t0;
      }
    };
  };
})();
