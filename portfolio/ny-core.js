/* Moteur 3D du portfolio « L'ascension » (Three.js r128).
   Noyau : rendu, post-traitement cinéma (bloom, profondeur de champ, étalonnage,
   grain, vignette), qualité adaptative et outils partagés par les décors. */
(function () {
  'use strict';
  var NY = window.NY = window.NY || {};

  /* ---------- couleurs des chapitres (interface et 3D) ----------
     rue et hall : cobalt · Mon ADN : violet · projets : magenta · ascension : corail
     labo IA : violet et lime · bureau : ambre · sommet : or. Fondu court autour de chaque passage. */
  NY.CHROMA = [
    [0, '#2F6BFF', '#6FB0FF'],
    [5.8, '#3B76FF', '#F2C14E'],
    [7.8, '#2F6BFF', '#8CC8FF'],
    [10.0, '#3B76FF', '#F2C14E'],
    [12.8, '#4A82FF', '#9FD0FF'],
    [13.86, '#2F6BFF', '#F2C14E'],
    [15.05, '#F2C14E', '#4A82FF']
  ];
  function hexRGB(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  var CH = NY.CHROMA.map(function (k) { return [k[0], hexRGB(k[1]), hexRGB(k[2])]; });
  NY.chroma = function (T, out) {
    out = out || { a: [0, 0, 0], b: [0, 0, 0] };
    for (var j = 0; j < 3; j++) { out.a[j] = CH[0][1][j]; out.b[j] = CH[0][2][j]; }
    for (var i = 1; i < CH.length; i++) {
      var w = (T - (CH[i][0] - .25)) / .5; w = w < 0 ? 0 : w > 1 ? 1 : w; w = w * w * (3 - 2 * w);
      if (w <= 0) break;
      for (j = 0; j < 3; j++) { out.a[j] += (CH[i][1][j] - out.a[j]) * w; out.b[j] += (CH[i][2][j] - out.b[j]) * w; }
    }
    return out;
  };

  /* ---------- GLSL partagé ---------- */
  NY.COMMON = [
    'uniform float uTime; uniform float uNight; uniform float uFogD; uniform float uSunI; uniform float uDetail;',
    'uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHor; uniform vec3 uSun; uniform vec3 uSunDir; uniform vec3 uGlow;',
    'uniform vec3 uAcc; uniform vec3 uAcc2;',
    // couleur du chapitre ramenée à une luminance donnée (les néons gardent leur puissance quelle que soit la teinte)
    'vec3 accN(vec3 c, float l){ return c * min(l / max(dot(c, vec3(0.2126, 0.7152, 0.0722)), 1e-3), 6.0); }',
    'float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }',
    'float h11(float p){ p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }',
    'float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }',
    'float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }',
    'float fbm3(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 3; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }',
    'vec3 skyCol(vec3 d){',
    '  float e = d.y;',
    '  vec3 c = mix(uHor, uMid, smoothstep(0.0, 0.26, e));',
    '  c = mix(c, uTop, smoothstep(0.2, 0.85, e));',
    '  c = mix(c, uHor * 0.3 + uGlow * 0.6, smoothstep(0.0, -0.2, e));',
    '  float s = max(dot(d, uSunDir), 0.0);',
    '  c += uSun * uSunI * (pow(max(s, 0.0), 900.0) * 26.0 + pow(max(s, 0.0), 64.0) * 0.8 + pow(max(s, 0.0), 7.0) * 0.22);',
    '  c += uGlow * exp(-abs(e) * 12.0) * 0.55;',
    '  return c;',
    '}',
    'float fogAmt(vec3 wp){ float d = length(wp - cameraPosition); float hf = exp(-max(wp.y, 0.0) * 0.0055); return 1.0 - exp(-d * uFogD * (0.3 + 0.7 * hf)); }',
    'vec3 fogCol(vec3 wp){ vec3 v = normalize(wp - cameraPosition); vec3 d = normalize(vec3(v.x, max(v.y, 0.0) * 0.35 + 0.012, v.z));',
    '  float e = d.y; vec3 c = mix(uHor, uMid, smoothstep(0.0, 0.26, e)); c = mix(c, uTop, smoothstep(0.2, 0.85, e));',
    '  float s = max(dot(d, uSunDir), 0.0); c += uSun * uSunI * pow(max(s, 0.0), 6.0) * 0.18 + uGlow * 0.4;',
    '  return c * 0.85; }',
    'vec3 applyFog(vec3 col, vec3 wp){ return mix(col, fogCol(wp), fogAmt(wp)); }'
  ].join('\n');

  /* ---------- outils ---------- */
  NY.rng = function (seed) {
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  };
  NY.lin = function (hex) { var c = new window.THREE.Color(hex); c.convertSRGBToLinear(); return c; };
  NY.smooth = function (a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  NY.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  NY.lerp = function (a, b, t) { return a + (b - a) * t; };

  // fusionne des géométries (non indexées) en une seule, avec un attribut « part » par géométrie
  NY.merge = function (list) {
    var THREE = window.THREE, pos = [], nor = [], uv = [], part = [];
    list.forEach(function (it) {
      var g = it.g.index ? it.g.toNonIndexed() : it.g;
      if (it.m) g.applyMatrix4(it.m);
      var p = g.getAttribute('position'), n = g.getAttribute('normal'), u = g.getAttribute('uv');
      for (var i = 0; i < p.count; i++) {
        pos.push(p.getX(i), p.getY(i), p.getZ(i));
        nor.push(n.getX(i), n.getY(i), n.getZ(i));
        uv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0);
        part.push(it.part || 0);
      }
    });
    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    out.setAttribute('part', new THREE.Float32BufferAttribute(part, 1));
    return out;
  };
  NY.mat4 = function (x, y, z, sx, sy, sz, ry) {
    var THREE = window.THREE, m = new THREE.Matrix4();
    m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry || 0, 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    return m;
  };
  // géométrie instanciée à partir d'une géométrie de base et d'attributs par instance
  NY.instanced = function (base, attrs, count) {
    var THREE = window.THREE, g = new THREE.InstancedBufferGeometry();
    if (base.index) g.setIndex(base.index);
    for (var k in base.attributes) g.setAttribute(k, base.attributes[k]);
    for (var a in attrs) g.setAttribute(a, new THREE.InstancedBufferAttribute(attrs[a].array, attrs[a].size));
    g.instanceCount = count;
    return g;
  };
  NY.uni = function (U, extra) { var o = {}; for (var k in U) o[k] = U[k]; for (var j in extra) o[j] = extra[j]; return o; };

  /* ---------- noyau de rendu ---------- */
  NY.core = function (canvas, opt) {
    var THREE = window.THREE;
    var qs = location.search || '';
    var forced = (qs.match(/[?&]q=(low|mid|high)/) || [])[1];
    var locked = /[?&]lock=1/.test(qs);
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' });
    } catch (e) { return null; }
    if (!renderer.getContext()) return null;
    var gl2 = renderer.capabilities.isWebGL2;
    var hf = gl2 && (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'));
    var tier = forced ? { low: 0, mid: 1, high: 2 }[forced] : (opt.small ? 1 : 2);
    if (!gl2 && tier > 1) tier = 1;
    renderer.setPixelRatio(1);
    renderer.setClearColor(0x05041a, 1);
    renderer.sortObjects = true;

    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(52, 1, 0.25, 7000);

    var U = {
      uTime: { value: 0 }, uNight: { value: 0 }, uFogD: { value: .0014 }, uSunI: { value: 1 }, uDetail: { value: tier > 0 ? 1 : 0 },
      uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHor: { value: new THREE.Color() },
      uSun: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3(.12, .045, -1).normalize() }, uGlow: { value: new THREE.Color() },
      uAcc: { value: new THREE.Color(.08, .15, 1) }, uAcc2: { value: new THREE.Color(.35, .15, 1) }
    };
    // palettes de l'heure bleue vers la nuit (linéaires)
    // heure bleue de Manhattan : bleu nuit en haut, bleu électrique, horizon clair et soleil doré ; la nuit garde un liseré bleu
    var DUSK = { top: NY.lin('#041040'), mid: NY.lin('#1a4fd0'), hor: NY.lin('#8cc4ff'), sun: NY.lin('#ffd89a'), glow: NY.lin('#2457e0') };
    var NIGHT = { top: NY.lin('#020823'), mid: NY.lin('#0b2a8a'), hor: NY.lin('#2f6bff'), sun: NY.lin('#9fd0ff'), glow: NY.lin('#1a48c8') };
    function setNight(n) {
      U.uNight.value = n;
      U.uTop.value.copy(DUSK.top).lerp(NIGHT.top, n);
      U.uMid.value.copy(DUSK.mid).lerp(NIGHT.mid, n);
      U.uHor.value.copy(DUSK.hor).lerp(NIGHT.hor, Math.min(1, n * 1.15));
      U.uSun.value.copy(DUSK.sun).lerp(NIGHT.sun, n);
      U.uGlow.value.copy(DUSK.glow).lerp(NIGHT.glow, n);
      U.uSunI.value = Math.max(0, 1 - n * 1.35);
      U.uSunDir.value.set(.12, .045 - n * .07, -1).normalize();
    }
    setNight(0);

    /* --- post-traitement --- */
    var type = hf ? THREE.HalfFloatType : THREE.UnsignedByteType;
    var rtOpt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: type, depthBuffer: false, stencilBuffer: false };
    function makeMain() {
      var o = Object.assign({}, rtOpt, { depthBuffer: true });
      var rt;
      if (tier === 2 && gl2 && THREE.WebGLMultisampleRenderTarget) { rt = new THREE.WebGLMultisampleRenderTarget(4, 4, o); rt.samples = 4; }
      else rt = new THREE.WebGLRenderTarget(4, 4, o);
      return rt;
    }
    var main = makeMain();
    var NL = 6, down = [], dof = [new THREE.WebGLRenderTarget(4, 4, rtOpt), new THREE.WebGLRenderTarget(4, 4, rtOpt)];
    for (var i = 0; i < NL; i++) down.push(new THREE.WebGLRenderTarget(4, 4, rtOpt));

    var VS = 'varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    var tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    var postScene = new THREE.Scene(), postCam = new THREE.Camera();
    var quad = new THREE.Mesh(tri); quad.frustumCulled = false; postScene.add(quad);
    function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(postScene, postCam); }

    var mPre = new THREE.ShaderMaterial({
      uniforms: { tIn: { value: null }, uPx: { value: new THREE.Vector2() }, uThr: { value: 1.0 }, uKnee: { value: .6 } },
      vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: 'uniform sampler2D tIn; uniform vec2 uPx; uniform float uThr; uniform float uKnee; varying vec2 vUv;\n' +
        'vec3 san(vec3 c){\n#if __VERSION__ >= 300\n if (any(isnan(c)) || any(isinf(c))) return vec3(0.0);\n#endif\n return min(max(c, vec3(0.0)), vec3(512.0)); }\n' +
        'vec3 tap(vec2 o){ vec3 c = san(texture2D(tIn, vUv + o * uPx).rgb); float l = max(c.r, max(c.g, c.b)); return c / (1.0 + l * 0.25); }\n' +
        'void main(){ vec3 c = (tap(vec2(-1.0, -1.0)) + tap(vec2(1.0, -1.0)) + tap(vec2(-1.0, 1.0)) + tap(vec2(1.0, 1.0))) * 0.25;\n' +
        ' float l = max(c.r, max(c.g, c.b)); float s = clamp(l - uThr + uKnee, 0.0, 2.0 * uKnee); s = s * s / (4.0 * uKnee + 1e-4);\n' +
        ' float w = max(s, l - uThr) / max(l, 1e-4); gl_FragColor = vec4(c * w, 1.0); }'
    });
    var mDown = new THREE.ShaderMaterial({
      uniforms: { tIn: { value: null }, uPx: { value: new THREE.Vector2() } },
      vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: 'uniform sampler2D tIn; uniform vec2 uPx; varying vec2 vUv;\n' +
        'void main(){ vec2 h = uPx; vec3 s = texture2D(tIn, vUv).rgb * 4.0 + texture2D(tIn, vUv - h).rgb + texture2D(tIn, vUv + h).rgb + texture2D(tIn, vUv + vec2(h.x, -h.y)).rgb + texture2D(tIn, vUv - vec2(h.x, -h.y)).rgb;\n' +
        ' gl_FragColor = vec4(s / 8.0, 1.0); }'
    });
    var mUp = new THREE.ShaderMaterial({
      uniforms: { tIn: { value: null }, uPx: { value: new THREE.Vector2() }, uW: { value: 1 } },
      vertexShader: VS, depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending,
      fragmentShader: 'uniform sampler2D tIn; uniform vec2 uPx; uniform float uW; varying vec2 vUv;\n' +
        'void main(){ vec2 h = uPx; vec3 s = texture2D(tIn, vUv + vec2(-2.0 * h.x, 0.0)).rgb + texture2D(tIn, vUv + vec2(-h.x, h.y)).rgb * 2.0 + texture2D(tIn, vUv + vec2(0.0, 2.0 * h.y)).rgb\n' +
        ' + texture2D(tIn, vUv + vec2(h.x, h.y)).rgb * 2.0 + texture2D(tIn, vUv + vec2(2.0 * h.x, 0.0)).rgb + texture2D(tIn, vUv + vec2(h.x, -h.y)).rgb * 2.0\n' +
        ' + texture2D(tIn, vUv + vec2(0.0, -2.0 * h.y)).rgb + texture2D(tIn, vUv + vec2(-h.x, -h.y)).rgb * 2.0;\n' +
        ' gl_FragColor = vec4(s / 12.0 * uW, 1.0); }'
    });
    var mComp = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: null }, tBloom: { value: null }, tBlur: { value: null }, uRes: { value: new THREE.Vector2() },
        uExpo: { value: 1 }, uBloom: { value: .9 }, uDof: { value: 0 }, uFocus: { value: .5 }, uFocusW: { value: .22 },
        uVig: { value: .55 }, uGrain: { value: .035 }, uCA: { value: .0025 }, uFade: { value: 1 }, uBars: { value: 0 },
        uSat: { value: 1.3 }, uWarm: { value: 0 }, uTint: { value: new THREE.Vector3(.31, .42, 1) }, uTint2: { value: new THREE.Vector3(.63, .42, 1) }, uT: { value: 0 }, uHasBloom: { value: 1 }
      },
      vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: [
        'uniform sampler2D tScene; uniform sampler2D tBloom; uniform sampler2D tBlur; uniform vec2 uRes;',
        'uniform float uExpo; uniform float uBloom; uniform float uDof; uniform float uFocus; uniform float uFocusW; uniform float uVig; uniform float uGrain; uniform float uCA;',
        'uniform float uFade; uniform float uBars; uniform float uSat; uniform float uWarm; uniform float uT; uniform float uHasBloom; uniform vec3 uTint; uniform vec3 uTint2; varying vec2 vUv;',
        'vec3 san(vec3 c){\n#if __VERSION__ >= 300\n if (any(isnan(c)) || any(isinf(c))) return vec3(0.0);\n#endif\n return min(max(c, vec3(0.0)), vec3(512.0)); }',
        'vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }',
        'float hh(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }',
        'void main(){',
        ' vec2 uv = vUv; vec2 d = uv - 0.5; float r2 = dot(d, d);',
        ' vec2 ca = d * uCA * (0.4 + r2 * 3.0);',
        ' vec3 col = san(vec3(texture2D(tScene, uv - ca).r, texture2D(tScene, uv).g, texture2D(tScene, uv + ca).b));',
        ' float m = uDof * clamp(smoothstep(uFocusW, uFocusW + 0.32, abs(uv.y - uFocus)) + smoothstep(0.18, 0.5, r2) * 0.6, 0.0, 1.0);',
        ' if (m > 0.001) { vec2 px = 1.0 / uRes * 2.0; vec3 b = texture2D(tBlur, uv).rgb * 0.4 + (texture2D(tBlur, uv + vec2(px.x, px.y)).rgb + texture2D(tBlur, uv - vec2(px.x, px.y)).rgb + texture2D(tBlur, uv + vec2(px.x, -px.y)).rgb + texture2D(tBlur, uv - vec2(px.x, -px.y)).rgb) * 0.15; col = mix(col, san(b), m); }',
        ' if (uHasBloom > 0.5) col += san(texture2D(tBloom, uv).rgb) * uBloom;',
        ' col *= uExpo;',
        ' col = aces(col);',
        ' col = pow(max(col, 0.0), vec3(1.0 / 2.2));',
        ' float l = dot(col, vec3(0.2126, 0.7152, 0.0722));',
        ' col = mix(vec3(l), col, uSat);',
        // étalonnage du chapitre : ombres teintées par la seconde couleur, lumières par la première
        ' col += uTint2 * 0.07 * (1.0 - l) * (1.0 - l);',
        ' col *= mix(vec3(1.0), uTint * 1.15 + 0.15, smoothstep(0.3, 0.95, l) * 0.26);',
        ' col *= 1.0 - uVig * smoothstep(0.12, 0.62, r2 * 1.6);',
        ' float g = hh(uv * uRes + fract(uT * 7.13) * 431.0) - 0.5; col += g * uGrain * (0.6 + 0.4 * (1.0 - l));',
        ' col += (hh(uv * uRes * 1.37) - 0.5) / 255.0;',
        ' col *= uFade;',
        ' float bar = 0.11 * uBars; if (uv.y < bar || uv.y > 1.0 - bar) col = vec3(0.0);',
        ' gl_FragColor = vec4(max(col, 0.0), 1.0);',
        '}'
      ].join('\n')
    });

    /* --- taille et qualité --- */
    var W = 4, H = 4, dyn = 1, cssW = 4, cssH = 4;
    function dpr() { return Math.min(window.devicePixelRatio || 1, tier === 2 ? 1.5 : tier === 1 ? 1.25 : 1); }
    function applySize() {
      var s = dpr() * dyn;
      W = Math.max(64, Math.round(cssW * s)); H = Math.max(64, Math.round(cssH * s));
      renderer.setSize(W, H, false);
      main.setSize(W, H);
      for (var i = 0; i < NL; i++) down[i].setSize(Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1)));
      dof[0].setSize(Math.max(2, W >> 1), Math.max(2, H >> 1)); dof[1].setSize(Math.max(2, W >> 2), Math.max(2, H >> 2));
      cam.aspect = cssW / cssH; cam.updateProjectionMatrix();
      mComp.uniforms.uRes.value.set(W, H);
    }
    function resize(w, h) { cssW = w; cssH = h; applySize(); }

    var ft = 16, acc = 0, nAcc = 0, lastEval = 0, listeners = [];
    function monitor(now, dt) {
      if (locked || !(dt > 0) || dt > 250) return;
      // la première mesure ne commence qu'une fois la scène lancée (pas pendant les téléchargements)
      if (!lastEval) { lastEval = now + 1200; return; }
      if (now < lastEval) return;
      acc += dt; nAcc++;
      if (now - lastEval < 1800 || nAcc < 20) return;
      ft = acc / nAcc; acc = 0; nAcc = 0; lastEval = now;
      var changed = false;
      if (ft > 34 && dyn > .6) { dyn = Math.max(.6, dyn - .14); changed = true; }
      else if (ft > 34 && tier > 0) { tier--; dyn = .85; changed = true; U.uDetail.value = tier > 0 ? 1 : .0; listeners.forEach(function (f) { f(tier); }); }
      else if (ft < 19 && dyn < 1) { dyn = Math.min(1, dyn + .08); changed = true; } // 60 Hz : 16,7 ms, la netteté revient
      if (changed) applySize();
    }

    function render(params) {
      var c = mComp.uniforms;
      renderer.setRenderTarget(main);
      renderer.render(scene, cam);
      var bloom = tier > 0;
      if (bloom) {
        var levels = tier === 2 ? NL : NL - 1;
        mPre.uniforms.tIn.value = main.texture; mPre.uniforms.uPx.value.set(1 / W, 1 / H);
        mPre.uniforms.uThr.value = params.thr != null ? params.thr : 1;
        pass(mPre, down[0]);
        for (var i = 1; i < levels; i++) {
          mDown.uniforms.tIn.value = down[i - 1].texture; mDown.uniforms.uPx.value.set(1 / down[i - 1].width, 1 / down[i - 1].height);
          pass(mDown, down[i]);
        }
        for (var j = levels - 2; j >= 0; j--) {
          mUp.uniforms.tIn.value = down[j + 1].texture; mUp.uniforms.uPx.value.set(.5 / down[j + 1].width, .5 / down[j + 1].height);
          renderer.autoClear = false; pass(mUp, down[j]); renderer.autoClear = true;
        }
      }
      var useDof = tier === 2 && params.dof > .01;
      if (useDof) {
        mDown.uniforms.tIn.value = main.texture; mDown.uniforms.uPx.value.set(1 / W, 1 / H); pass(mDown, dof[0]);
        mDown.uniforms.tIn.value = dof[0].texture; mDown.uniforms.uPx.value.set(1 / dof[0].width, 1 / dof[0].height); pass(mDown, dof[1]);
      }
      c.tScene.value = main.texture; c.tBloom.value = down[0].texture; c.tBlur.value = dof[1].texture;
      c.uHasBloom.value = bloom ? 1 : 0;
      c.uExpo.value = params.expo; c.uBloom.value = params.bloom; c.uDof.value = useDof ? params.dof : 0;
      c.uFocus.value = params.focus != null ? params.focus : .5;
      c.uFade.value = params.fade; c.uBars.value = params.bars || 0; c.uT.value = params.t;
      if (params.tint) c.uTint.value.fromArray(params.tint); if (params.tint2) c.uTint2.value.fromArray(params.tint2);
      c.uWarm.value = params.warm || 0; c.uVig.value = params.vig != null ? params.vig : .55;
      c.uGrain.value = tier === 0 ? .02 : .032;
      pass(mComp, null);
    }

    return {
      THREE: THREE, renderer: renderer, scene: scene, cam: cam, U: U, gl2: gl2,
      // petite cible au format du rendu principal : sert au préchauffage des matériaux
      warmTarget: function () { var r = makeMain(); r.setSize(8, 8); return r; },
      get tier() { return tier; }, get ft() { return ft; }, get dyn() { return dyn; },
      onTier: function (f) { listeners.push(f); },
      setNight: setNight, resize: resize, render: render, monitor: monitor,
      small: !!opt.small, rm: !!opt.rm
    };
  };
})();
