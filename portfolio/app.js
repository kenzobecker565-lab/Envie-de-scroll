/* Portfolio Kenzo Becker — un univers 3D continu : défiler, c'est voyager. Les contenus sont dans data.js. */
{
  const S = window.SITE, P = S.projects;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const byId = Object.fromEntries(P.map((p) => [p.id, p]));
  const src = (f, w = 700) => `img/${f}-${w}.webp`;
  const img = (g, { cls = '', alt = g[3] || '', sizes = '(max-width: 760px) 90vw, 30vw', lazy = true } = {}) =>
    `<img class="${cls}" src="${src(g[0])}" srcset="${src(g[0])} 700w, ${src(g[0], 1400)} 1400w" sizes="${sizes}" width="${g[1]}" height="${g[2]}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''} decoding="async">`;
  const fig = (f) => `${f.value}${f.unit ? ' ' + f.unit : ''}`;
  document.documentElement.classList.add('js');

  /* Couleurs de chaque planète : [surface, bandes, taches] pour la 3D, [planète, accent lisible] pour l'interface. */
  const PAL = {
    'scroll-up': ['#4A22C8', '#FFD23F', '#B9A6FF'], 'kb-compagny': ['#6B431F', '#F2C46B', '#2A1A10'],
    etoile: ['#1238D8', '#FFD400', '#8FB6FF'], 'affaire-classee': ['#141C36', '#E3262E', '#F5F0E8'],
    lacoste: ['#0C5A3B', '#E9D9B5', '#06281A'], flunch: ['#B5101A', '#FFB0A8', '#3A0507'],
  };
  const UI = {
    'scroll-up': ['#7B55FF', '#FFD23F'], 'kb-compagny': ['#B07A45', '#F2C46B'], etoile: ['#2F5BFF', '#FFD400'],
    'affaire-classee': ['#E3262E', '#FF7A7F'], lacoste: ['#13865A', '#7FE3B4'], flunch: ['#E3262E', '#FF9A90'],
  };

  /* ---------- Contenus ---------- */
  const VALC = ['#5CF2FF', '#FF5FD2', '#FFD23F'];
  const valBtns = $('#values'), valText = $('#values-t');
  valBtns.innerHTML = S.values.map((v, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}" style="--c:${VALC[i]}">${esc(v.word)}</button>`).join('');
  valText.textContent = S.values[0].text;
  valBtns.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.dataset.i;
    $$('button', valBtns).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    valText.textContent = S.values[i].text;
    space?.setValue(i);
  });

  $('#sys').innerHTML = P.map((p) => `<li><a href="#p-${p.id}" style="--c:${UI[p.id][0]}"><i aria-hidden="true"></i>${esc(p.name)}</a></li>`).join('');
  $('#stations').innerHTML = P.map((p, i) => {
    const [pc, ac] = UI[p.id], f = p.figures[0];
    return `<article class="station ${i % 2 ? 'right' : 'left'}" id="p-${p.id}" aria-labelledby="pn-${p.id}" style="--pc:${pc};--ac:${ac};--pi:#fff">
      <div class="wrap"><div class="panel">
        <div class="p-orb" aria-hidden="true"></div>
        <p class="p-role r"><i aria-hidden="true"></i>${esc(p.role)} · ${esc(p.meta[0])}</p>
        <h3 class="p-name r" id="pn-${p.id}">${esc(p.name).replace(' ?', '&nbsp;?')}</h3>
        <p class="p-tag r">${esc(p.tagline)}</p>
        <p class="p-teaser r">${esc(p.teaser)}</p>
        <p class="p-fig r"><b>${esc(fig(f))}</b><span>${esc(f.label)}</span></p>
        <a class="explore r" href="#projet-${p.id}">Plonger dans le projet <span aria-hidden="true">→</span></a>
      </div></div></article>`;
  }).join('');

  const TR = { formation: ['Formation', '#5CF2FF'], entreprise: ['Entrepreneuriat', '#FF5FD2'], projets: ['Projets et expériences', '#FFD23F'] };
  const items = [...S.timeline.items].sort((a, b) => a.start - b.start);
  let lastYear = 0, tlHTML = '';
  items.forEach((it) => {
    const year = it.start < 12 ? 2025 : 2026;
    if (year !== lastYear) { tlHTML += `<li class="yr r" aria-hidden="true">${year}</li>`; lastYear = year; }
    const [label, color] = TR[it.track];
    tlHTML += `<li class="it r" data-t="${it.track}" style="--c:${color}"><div class="it-card glass">
      <p class="it-date">${esc(it.date)}</p><h3>${esc(it.title)}</h3>
      <p class="it-meta"><span>${esc(label)}</span><span${it.status === 'Reporté' ? ' class="warn"' : ''}>${esc(it.status)}</span></p>
      <p>${esc(it.text)}</p>${it.project ? `<a href="#projet-${it.project}">Plonger dans le projet →</a>` : ''}</div></li>`;
  });
  tlHTML += `<li class="next r">${esc(S.timeline.next)}</li>`;
  const tl = $('#tl');
  tl.innerHTML = tlHTML;
  const chips = $('#tl-chips');
  chips.innerHTML = `<button type="button" data-t="" aria-pressed="true">Tout</button>` + Object.entries(TR).map(([k, [l]]) => `<button type="button" data-t="${k}" aria-pressed="false">${esc(l)}</button>`).join('');
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const t = b.dataset.t;
    $$('button', chips).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$('.it', tl).forEach((li) => { li.hidden = !!t && li.dataset.t !== t; });
    space?.recompute();
  });

  const DC = ['#5CF2FF', '#FF5FD2', '#FFD23F', '#8B6CFF', '#5CFFB0', '#FF9F5C'];
  $('#domains').innerHTML = S.skills.map((s, i) => `<li class="dom glass r" style="--c:${DC[i]};--d:${i % 3}">
      <h3>${esc(s.name)}</h3><p>${esc(s.items)}</p>
      <div class="dom-p">${s.projects.map((id) => `<a href="#projet-${id}" style="--pc:${UI[id][0]}"><i aria-hidden="true"></i>${esc(byId[id].name)}</a>`).join('')}</div></li>`).join('');
  $('#tools').innerHTML = S.tools.map((t) => `<li>${esc(t)}</li>`).join('');
  $('#soft').innerHTML = S.softSkills.map((t) => `<li>${esc(t)}</li>`).join('');

  const LANE = { bank: 'Banque', ent: 'Entrepreneuriat', both: 'Banque et entrepreneuriat' };
  $('#stairs').innerHTML = S.ambitions.map((a, i) => `<li class="step glass r" style="--c:${VALC[i]};--d:${i}"><h3>${esc(a.when)}</h3>
      <ul>${a.steps.map(([t, l]) => `<li>${esc(t)}<span>${LANE[l]}</span></li>`).join('')}</ul></li>`).join('');

  const c = S.contact, links = [];
  if (c.linkedin) links.push(`<a href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`);
  if (c.email) links.push(`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`);
  if (c.cv) links.push(`<a href="${esc(c.cv)}" target="_blank" rel="noopener">Mon CV</a>`);
  if (c.cvVideo) links.push(`<a href="${esc(c.cvVideo)}" target="_blank" rel="noopener">Mon CV vidéo</a>`);
  $('#contact-links').innerHTML = links.map((l) => `<li>${l}</li>`).join('');

  /* ---------- Apparitions ---------- */
  const revObs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  const observeReveals = (root = document) => $$('.r:not(.in)', root).forEach((el) => revObs.observe(el));
  observeReveals();

  /* ---------- Navigation et jauge de profondeur ---------- */
  const CH = [['top', 'Départ'], ['moi', 'Moi'], ['projets', 'Projets'], ['parcours', 'Parcours'], ['competences', 'Compétences'], ['ambitions', 'Ambitions'], ['contact', 'Contact']];
  $('#depth-list').innerHTML = CH.map(([id, l]) => `<li data-id="${id}"><a href="#${id}" tabindex="-1"><span>${l}</span></a></li>`).join('');
  const navLinks = $$('.links a'), depthItems = $$('#depth-list li');
  const markNav = (id) => {
    navLinks.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + id)));
    depthItems.forEach((li) => li.classList.toggle('on', li.dataset.id === id));
  };
  const secObs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && $('#case').hidden) markNav(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
  CH.forEach(([id]) => secObs.observe(document.getElementById(id)));
  const depthMark = $('#depth-mark'), depthList = $('#depth-list');
  const onScrollHud = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    depthMark.style.setProperty('--y', `${(max > 0 ? scrollY / max : 0) * (depthList.offsetHeight - 24)}px`);
  };
  addEventListener('scroll', onScrollHud, { passive: true });

  /* ---------- Univers 3D ---------- */
  const space = (() => {
    const T = window.THREE;
    const canvas = $('#space');
    if (!T) return null;
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    if (!renderer.getContext()) return null;
    const small = matchMedia('(max-width: 760px)').matches;
    let pr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.6);
    renderer.setPixelRatio(pr);
    renderer.setClearColor(0x05051a, 1);
    const scene = new T.Scene();
    scene.fog = new T.FogExp2(0x05051a, 0.006);
    const camera = new T.PerspectiveCamera(50, 1, 0.1, 2000);
    scene.add(camera);
    const V = (x, y, z) => new T.Vector3(x, y, z);
    const uTime = { value: 0 }, uPx = { value: pr };

    const NOISE = `
      float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float noise(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
                   mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
      float fbm(vec3 p){ float v = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return v; }`;

    // Nébuleuse : une sphère immense qui suit la caméra ; ses couleurs changent au fil du voyage.
    const uProg = { value: 0 };
    const neb = new T.Mesh(new T.SphereGeometry(900, 48, 32), new T.ShaderMaterial({
      uniforms: { uTime, uProg }, side: T.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: NOISE + `
        uniform float uTime; uniform float uProg; varying vec3 vDir;
        void main(){
          vec3 d = normalize(vDir);
          float n = fbm(d * 2.2 + vec3(0.0, uTime * 0.01, uProg * 2.5));
          float m = fbm(d * 4.6 - vec3(uProg * 1.6, 0.0, uTime * 0.012));
          vec3 a = mix(vec3(0.26, 0.12, 0.66), vec3(0.04, 0.36, 0.58), smoothstep(0.25, 0.85, uProg));
          vec3 b = mix(vec3(0.72, 0.10, 0.50), vec3(0.96, 0.42, 0.22), smoothstep(0.5, 1.0, uProg));
          float c1 = smoothstep(0.42, 0.85, n);
          float c2 = smoothstep(0.5, 0.88, m) * c1;
          vec3 col = vec3(0.02, 0.02, 0.10) + a * c1 * 0.5 + b * c2 * 0.42;
          col += vec3(0.6, 0.7, 1.0) * pow(max(n - 0.62, 0.0), 2.0) * 0.8;
          col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0;
          gl_FragColor = vec4(col, 1.0);
        }`,
    }));
    neb.renderOrder = -1;
    scene.add(neb);

    // Halo doux réutilisable
    const glowTex = (() => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128;
      const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,.55)');
      gr.addColorStop(0.5, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      return new T.CanvasTexture(cv);
    })();
    const glow = (color, size, op = 1) => {
      const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
      s.scale.set(size, size, 1); return s;
    };

    // Points lumineux (étoiles, disque, galaxie) : un seul matériau qui scintille
    const pointMat = new T.ShaderMaterial({
      uniforms: { uTime, uPx }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: `attribute float aSize; attribute vec3 aColor; attribute float aPhase; uniform float uTime; uniform float uPx; varying vec3 vC; varying float vA;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = -mv.z;
          gl_PointSize = min(aSize * uPx * (240.0 / max(d, 0.1)), 12.0 * uPx);
          vA = (0.6 + 0.4 * sin(uTime * 1.6 + aPhase)) * smoothstep(0.4, 5.0, d) * (1.0 - smoothstep(380.0, 620.0, d));
          vC = aColor; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, r); gl_FragColor = vec4(vC, a * a * vA); }',
    });
    const cloud = (n, fn) => {
      const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n), ph = new Float32Array(n), tmp = new T.Color();
      for (let i = 0; i < n; i++) {
        const o = fn(i, tmp);
        pos.set(o.p, i * 3); col.set([tmp.r, tmp.g, tmp.b], i * 3); size[i] = o.s; ph[i] = Math.random() * 6.28;
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aColor', new T.BufferAttribute(col, 3));
      g.setAttribute('aSize', new T.BufferAttribute(size, 1)); g.setAttribute('aPhase', new T.BufferAttribute(ph, 1));
      const pts = new T.Points(g, pointMat); pts.frustumCulled = false; return pts;
    };
    const STARC = ['#FFFFFF', '#FFFFFF', '#CFE9FF', '#9FF5FF', '#FFC9F1', '#FFE7A8'];
    scene.add(cloud(small ? 2600 : 5200, (i, tc) => {
      const a = Math.random() * 6.283, r = 5 + Math.pow(Math.random(), 0.7) * 110;
      tc.set(STARC[i % STARC.length]);
      return { p: [Math.cos(a) * r, Math.sin(a) * r * 0.75, 40 - Math.random() * 720], s: 0.6 + Math.random() * 1.8 };
    }));

    // Lignes de vitesse : elles apparaissent quand on file à travers l'univers
    const WN = small ? 150 : 300, wPos = new Float32Array(WN * 6), wData = [];
    for (let i = 0; i < WN; i++) { const a = Math.random() * 6.283, r = 2.5 + Math.random() * 20; wData.push([Math.cos(a) * r, Math.sin(a) * r, -Math.random() * 120]); }
    const wGeo = new T.BufferGeometry(); wGeo.setAttribute('position', new T.BufferAttribute(wPos, 3));
    const wMat = new T.LineBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false });
    const warp = new T.LineSegments(wGeo, wMat); warp.frustumCulled = false; camera.add(warp);

    // Lumières (cristaux, lunes)
    scene.add(new T.HemisphereLight(0xc8ccff, 0x2a0a3a, 0.9));
    const key = new T.DirectionalLight(0xffffff, 1.1); key.position.set(-4, 6, 8); scene.add(key);

    /* Départ : une étoile vivante entourée d'un disque de lumière */
    const core = new T.Group(); scene.add(core);
    const coreMat = new T.ShaderMaterial({
      uniforms: { uTime },
      vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: NOISE + `uniform float uTime; varying vec3 vN; varying vec3 vP;
        void main(){
          float n = fbm(vP * 1.6 + vec3(uTime * 0.15, uTime * 0.1, 0.0));
          float n2 = fbm(vP * 4.0 - vec3(0.0, uTime * 0.2, uTime * 0.1));
          float f = pow(1.0 - abs(dot(normalize(vN), vec3(0.0, 0.0, 1.0))), 2.0);
          vec3 col = mix(vec3(1.0, 0.96, 0.82), vec3(1.0, 0.55, 0.25), smoothstep(0.35, 0.75, n * 0.7 + n2 * 0.5));
          col = mix(col, vec3(1.0, 0.3, 0.78), f);
          gl_FragColor = vec4(col * (0.85 + 0.45 * n2), 1.0);
        }`,
    });
    core.add(new T.Mesh(new T.SphereGeometry(1.35, 64, 48), coreMat));
    core.add(glow('#FFB36B', 6.5, 0.9), glow('#FF5FD2', 13, 0.45), glow('#8B6CFF', 26, 0.35));
    const diskTilt = new T.Group(); diskTilt.rotation.set(1.22, 0, 0.38); core.add(diskTilt);
    const DISKC = [new T.Color('#FFE3A0'), new T.Color('#FF5FD2'), new T.Color('#5CF2FF')];
    const disk = cloud(small ? 1600 : 3200, (i, tc) => {
      const k = Math.pow(Math.random(), 1.4), r = 2.3 + k * 5.8, a = Math.random() * 6.283;
      if (k < 0.5) tc.copy(DISKC[0]).lerp(DISKC[1], k * 2); else tc.copy(DISKC[1]).lerp(DISKC[2], (k - 0.5) * 2);
      return { p: [Math.cos(a) * r, (Math.random() - 0.5) * 0.12 * r, Math.sin(a) * r], s: 0.5 + Math.random() * 1.2 };
    });
    diskTilt.add(disk);

    /* Moi : trois cristaux, un par mot */
    const crystals = new T.Group(); scene.add(crystals);
    const CPOS = [[0, 2.2, 0], [2.6, -0.7, -2], [-0.5, -2.7, 1]];
    const crys = VALC.map((col, i) => {
      const g = new T.Group(); g.position.set(...CPOS[i]);
      const geo = new T.IcosahedronGeometry(1.05, 0);
      const mat = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25, metalness: 0.2, roughness: 0.12, flatShading: true });
      g.add(new T.Mesh(geo, mat));
      g.add(new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 })));
      const h = glow(col, 5, 0.5); g.add(h);
      crystals.add(g);
      return { g, mat, h, s: 1 };
    });
    let activeVal = 0;

    /* Projets : une planète par projet, avec ses visuels en orbite */
    const tl = new T.TextureLoader();
    const texJobs = [];
    const planetMat = (cols, seed) => new T.ShaderMaterial({
      uniforms: { uTime, uC1: { value: new T.Color(cols[0]) }, uC2: { value: new T.Color(cols[1]) }, uC3: { value: new T.Color(cols[2]) }, uSeed: { value: seed }, uHover: { value: 0 }, uLight: { value: V(-0.55, 0.5, 0.67).normalize() } },
      vertexShader: 'varying vec3 vN; varying vec3 vP; varying vec3 vW; void main(){ vP = position; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: NOISE + `uniform float uTime; uniform float uSeed; uniform float uHover; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform vec3 uLight;
        varying vec3 vN; varying vec3 vP; varying vec3 vW;
        void main(){
          vec3 p = normalize(vP);
          float w = fbm(p * 2.0 + uSeed);
          float bands = fbm(vec3(p.x * 1.2 + uTime * 0.02, p.y * 5.5 + w * 2.4, p.z * 1.2) + uSeed);
          float spots = fbm(p * 6.0 + uSeed * 2.0);
          vec3 col = mix(uC1, uC2, smoothstep(0.36, 0.74, bands));
          col = mix(col, uC3, smoothstep(0.6, 0.85, spots) * 0.65);
          vec3 N = normalize(vN); vec3 Vd = normalize(cameraPosition - vW);
          float dif = max(dot(N, uLight), 0.0);
          float fres = pow(1.0 - max(dot(N, Vd), 0.0), 2.4);
          gl_FragColor = vec4(col * (0.16 + 0.95 * dif) + uC2 * fres * (0.6 + uHover * 0.9), 1.0);
        }`,
    });
    const atmo = (color, r, power = 2.2, op = 1) => new T.Mesh(new T.SphereGeometry(r, 48, 32), new T.ShaderMaterial({
      uniforms: { uC: { value: new T.Color(color) }, uI: { value: op } }, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uC; uniform float uI; varying vec3 vN; void main(){ float i = pow(max(0.72 - dot(vN, vec3(0.0, 0.0, 1.0)), 0.0), ${power.toFixed(1)}); gl_FragColor = vec4(uC * i * uI, 1.0); }`,
    }));
    const ringMat = (color) => new T.ShaderMaterial({
      uniforms: { uC: { value: new T.Color(color) } }, side: T.DoubleSide, transparent: true, depthWrite: false,
      vertexShader: 'varying float vR; void main(){ vR = length(position.xy); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 uC; varying float vR; void main(){ float a = (0.45 + 0.55 * sin(vR * 19.0)) * smoothstep(3.0, 3.3, vR) * smoothstep(4.7, 4.25, vR); gl_FragColor = vec4(uC, a * 0.6); }',
    });
    const cardMat = (tex, aspect, color) => new T.ShaderMaterial({
      uniforms: { uTex: { value: tex }, uA: { value: aspect }, uC: { value: new T.Color(color) }, uOp: { value: 1 } }, transparent: true, side: T.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D uTex; uniform float uA; uniform vec3 uC; uniform float uOp; varying vec2 vUv;
        void main(){ vec2 q = (vUv - 0.5) * vec2(uA, 1.0); vec2 b = vec2(uA, 1.0) * 0.5 - 0.06;
          float d = length(max(abs(q) - b, 0.0)) - 0.06;
          float a = 1.0 - smoothstep(-0.004, 0.004, d);
          vec3 col = mix(texture2D(uTex, vUv).rgb, uC, smoothstep(-0.016, -0.008, d));
          gl_FragColor = vec4(col, a * uOp); }`,
    });

    const zP = (i) => -80 - i * 34;
    const planets = P.map((p, i) => {
      const cols = PAL[p.id], group = new T.Group(); scene.add(group);
      const mat = planetMat(cols, 1.3 + i * 2.7);
      const mesh = new T.Mesh(new T.SphereGeometry(2.1, 96, 64), mat); mesh.userData.pid = p.id;
      const spin = new T.Group(); spin.rotation.z = 0.25 * (i % 2 ? -1 : 1); spin.add(mesh); group.add(spin);
      const at = atmo(cols[1], 2.55, 2.4, 1.1); group.add(at);
      group.add(glow(UI[p.id][0], 11, 0.28));
      if (p.id === 'kb-compagny' || p.id === 'etoile') {
        const ring = new T.Mesh(new T.RingGeometry(3.0, 4.7, 128, 1), ringMat(cols[1])); ring.rotation.set(1.25, 0.2, 0); group.add(ring);
      }
      const moons = [];
      if (p.id === 'affaire-classee' || p.id === 'lacoste' || p.id === 'scroll-up') {
        const m = new T.Mesh(new T.SphereGeometry(0.2, 32, 24), new T.MeshStandardMaterial({ color: cols[2], roughness: 0.8 }));
        group.add(m); moons.push(m);
      }
      const cards = [];
      const pics = p.gallery.slice(0, 3);
      pics.forEach((g, k) => {
        const aspect = g[1] / g[2], h = aspect > 1.2 ? 1.15 : 1.55;
        const mat2 = cardMat(null, aspect, UI[p.id][1]);
        const m = new T.Mesh(new T.PlaneGeometry(h * aspect, h), mat2); m.userData.pid = p.id; m.visible = false;
        group.add(m); cards.push({ m, a: (k / pics.length) * 6.283, mat: mat2 });
        texJobs.push(() => new Promise((res) => tl.load(src(g[0]), (t) => { t.minFilter = T.LinearFilter; mat2.uniforms.uTex.value = t; m.visible = true; res(); }, undefined, res)));
      });
      if (!pics.length) {
        for (let k = 0; k < 4; k++) {
          const m = new T.Mesh(new T.BoxGeometry(0.55, 0.55, 0.55), new T.MeshStandardMaterial({ color: k % 2 ? '#FFFFFF' : cols[0], emissive: cols[0], emissiveIntensity: 0.3, roughness: 0.3 }));
          group.add(m); cards.push({ m, a: (k / 4) * 6.283, cube: true });
        }
      }
      return { p, group, spin, mesh, mat, at, cards, moons, hover: 0 };
    });

    /* Parcours : une constellation qui se dessine pendant qu'on avance */
    const constel = new T.Group(); scene.add(constel);
    const nodes = items.map((it, i) => {
      const t = i / Math.max(items.length - 1, 1);
      return V(4.5 + Math.sin(t * 7) * 2.2 + t * 2.5, 3.5 - t * 7 + Math.sin(t * 11) * 0.6, -280 - t * 46);
    });
    const curve = new T.CatmullRomCurve3(nodes);
    const cPts = curve.getPoints(240);
    const cGeo = new T.BufferGeometry().setFromPoints(cPts);
    const cLine = new T.Line(cGeo, new T.LineBasicMaterial({ color: 0x9ff5ff, transparent: true, opacity: 0.8, blending: T.AdditiveBlending, depthWrite: false }));
    constel.add(cLine);
    const trailC = [new T.Color('#5CF2FF'), new T.Color('#FF5FD2')];
    const trail = cloud(small ? 500 : 900, (i, tc) => {
      const n = small ? 500 : 900, q = curve.getPoint(i / (n - 1));
      tc.copy(trailC[0]).lerp(trailC[1], i / n);
      return { p: [q.x + (Math.random() - 0.5) * 0.35, q.y + (Math.random() - 0.5) * 0.35, q.z + (Math.random() - 0.5) * 0.35], s: 0.4 + Math.random() * 0.8 };
    });
    constel.add(trail);
    const nodeGlows = items.map((it, i) => { const s = glow(TR[it.track][1], 3.4, 0.95); s.position.copy(nodes[i]); constel.add(s); return s; });

    /* Compétences : une galaxie en spirale */
    const galaxy = new T.Group(); galaxy.position.set(0, -8, -382); galaxy.rotation.x = 0.32; scene.add(galaxy);
    const GIN = new T.Color('#FFE3A0'), GOUT = [new T.Color('#8B6CFF'), new T.Color('#5CF2FF'), new T.Color('#FF5FD2')];
    galaxy.add(cloud(small ? 3500 : 7000, (i, tc) => {
      const r = Math.pow(Math.random(), 1.6) * 17, br = ((i % 3) / 3) * 6.283, sp = r * 0.38;
      const rnd = () => Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * r * 0.28;
      tc.copy(GIN).lerp(GOUT[i % 3], clamp(r / 12, 0, 1));
      return { p: [Math.cos(br + sp) * r + rnd(), rnd() * 0.5, Math.sin(br + sp) * r + rnd()], s: 0.5 + Math.random() * 1.1 };
    }));
    galaxy.add(glow('#FFD9A0', 9, 0.8), glow('#8B6CFF', 30, 0.3));

    /* Ambitions : trois étoiles qui montent */
    const amb = new T.Group(); scene.add(amb);
    const APOS = [V(-5, -2, -452), V(1, 2.5, -461), V(7, 7, -472)];
    const ambStars = APOS.map((p, i) => {
      const g = new T.Group(); g.position.copy(p);
      g.add(new T.Mesh(new T.SphereGeometry(0.45, 32, 24), new T.MeshBasicMaterial({ color: '#ffffff', fog: false })));
      g.add(glow(VALC[i], 6 + i * 2.5, 0.9), glow('#ffffff', 2.4, 0.8));
      amb.add(g); return g;
    });
    amb.add(new T.Line(new T.BufferGeometry().setFromPoints(new T.CatmullRomCurve3(APOS).getPoints(80)), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, blending: T.AdditiveBlending })));

    /* Contact : un lever de planète */
    const horizon = new T.Group(); horizon.position.set(0, -69, -600); scene.add(horizon);
    const hMat = planetMat(['#24186E', '#5CF2FF', '#FF5FD2'], 9.1);
    horizon.add(new T.Mesh(new T.SphereGeometry(58, 128, 96), hMat));
    horizon.add(atmo('#7FE9FF', 64, 3.0, 1.1));
    const sunrise = glow('#FF8FE0', 90, 0.55); sunrise.position.set(0, 60, -40); horizon.add(sunrise);

    /* Mise en place selon l'écran */
    let portrait = false;
    const place = () => {
      core.position.set(portrait ? 0 : 3.8, portrait ? 3.0 : 1.3, -1);
      core.scale.setScalar(portrait ? 0.8 : 1);
      crystals.position.set(portrait ? 0 : 4.6, portrait ? 3.6 : 0, -30);
      crystals.scale.setScalar(portrait ? 0.62 : 1);
      planets.forEach((pl, i) => {
        const side = i % 2 ? -1 : 1;
        pl.group.position.set(portrait ? 0 : side * 4.1, portrait ? 2.7 : 0.1, zP(i));
        pl.group.scale.setScalar(portrait ? 0.82 : 1);
      });
      constel.position.set(portrait ? -5 : 0, portrait ? 2 : 0, 0);
    };
    const ST = {
      hero: () => [V(0, 0, portrait ? 17 : 15), V(0, portrait ? 0.8 : 0, 0)],
      moi: () => [V(0, 0.5, -14), V(portrait ? 0 : 0.8, portrait ? 1.6 : 0, -30)],
      head: () => [V(0, 2.2, -44), V(portrait ? 0 : -3.2, portrait ? 1.6 : 0.4, -115)],
      planet: (i) => (portrait ? [V(0, 0, zP(i) + 13), V(0, 1.2, zP(i))] : [V(0, 0, zP(i) + 10.5), V(0, 0, zP(i))]),
      parcours: () => [V(0, 0, -268), V(portrait ? 0 : 2.2, 0, -300)],
      comp: () => [V(0, 3, -345), V(0, -6, -381)],
      amb: () => [V(0, -1, -426), V(portrait ? 1.5 : 1, 2.5, -462)],
      contact: () => [V(0, 0, -522), V(0, portrait ? -0.8 : -2.6, -585)],
    };

    /* Le défilement pilote la caméra : chaque section a sa station */
    let anchors = [];
    const recompute = () => {
      if ($('#home').hidden) return;
      const list = [['#top', ST.hero()], ['#moi', ST.moi()], ['#proj-head', ST.head()], ...P.map((p, i) => ['#p-' + p.id, ST.planet(i)]), ['#parcours', ST.parcours()], ['#competences', ST.comp()], ['#ambitions', ST.amb()], ['#contact', ST.contact()]];
      let prev = -Infinity;
      anchors = list.map(([sel, st], k) => {
        const el = $(sel);
        const r = el.getBoundingClientRect(), H = innerHeight;
        let y = k === 0 ? 0 : r.top + scrollY + (r.height < H * 1.6 ? r.height / 2 - H / 2 : -H * 0.15);
        y = Math.max(y, prev + 1); prev = y;
        return { y, st, sel };
      });
    };
    const ss = (u) => u * u * (3 - 2 * u);
    let parcU = 0;
    const scrollStation = () => {
      const y = scrollY, A = anchors;
      if (!A.length) return ST.hero();
      const pi = A.findIndex((a) => a.sel === '#parcours');
      if (pi >= 0 && A[pi + 1]) parcU = clamp((y - A[pi].y) / (A[pi + 1].y - A[pi].y), 0, 1);
      if (y <= A[0].y) return A[0].st;
      for (let i = 0; i < A.length - 1; i++) {
        if (y < A[i + 1].y) {
          const e = ss(ss((y - A[i].y) / (A[i + 1].y - A[i].y)));
          return [A[i].st[0].clone().lerp(A[i + 1].st[0], e), A[i].st[1].clone().lerp(A[i + 1].st[1], e)];
        }
      }
      return A[A.length - 1].st;
    };

    /* Modes : accueil (défilement), étude de cas (planète en fond), plongée (transition) */
    let mode = 'home', casePid = null, diveT = 0;
    const caseStation = (pid) => {
      const pl = planets.find((x) => x.p.id === pid), c0 = pl.group.position;
      const k = clamp(scrollY / innerHeight, 0, 4);
      return portrait
        ? [V(c0.x, c0.y - 0.6 - k * 0.6, c0.z + 11 + k * 3), V(c0.x, c0.y - 1.3 - k * 0.6, c0.z)]
        : [V(c0.x - 4.1, c0.y + 0.2 - k * 0.5, c0.z + 9.5 + k * 3), V(c0.x - 4.1, c0.y + 0.2 - k * 0.5, c0.z)];
    };
    const camPos = V(0, 0, 15), camLook = V(0, 0, 0), tPos = V(), tLook = V();
    let fov = 50, tFov = 50, intro = reduced ? 1 : 0, introOn = false;
    const target = () => {
      let st;
      if (mode === 'case' && casePid) st = caseStation(casePid);
      else if (mode === 'dive' && casePid) { const c0 = planets.find((x) => x.p.id === casePid).group.position; st = [V(c0.x, c0.y, c0.z + 2.9), c0.clone()]; }
      else st = scrollStation();
      tPos.copy(st[0]); tLook.copy(st[1]);
    };
    const snap = () => { target(); camPos.copy(tPos); camLook.copy(tLook); };

    /* Survol et sélection d'une planète */
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    const pickables = planets.map((pl) => pl.mesh);
    const pick = (x, y) => {
      if (mode !== 'home') return null;
      ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(pickables, false)[0];
      return hit && hit.distance < 70 ? hit.object.userData.pid : null;
    };
    let hoverPid = null;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    /* Taille */
    const resize = () => {
      const w = innerWidth, h = innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      portrait = camera.aspect < 0.85;
      camera.updateProjectionMatrix();
      place(); recompute();
      if (reduced) { snap(); render(); }
    };

    /* Boucle */
    let last = performance.now(), vel = 0, slowFrames = 0, frames = 0;
    const prevPos = V(0, 0, 15);
    const easeOut = (k) => 1 - Math.pow(1 - k, 4);
    function render() {
      neb.position.copy(camera.position);
      renderer.render(scene, camera);
    }
    function update(dt) {
      if (!reduced) uTime.value += dt;
      target();
      if (reduced) { camPos.copy(tPos); camLook.copy(tLook); }
      else {
        const k = 1 - Math.exp(-dt * (mode === 'dive' ? 4.2 : 3.2));
        camPos.lerp(tPos, k); camLook.lerp(tLook, k);
      }
      mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
      let iz = 0;
      if (introOn && intro < 1) { intro = Math.min(1, intro + dt / 3.2); iz = (1 - easeOut(intro)) * 95; }
      else if (!introOn && !reduced && mode === 'home' && intro < 1) iz = 95;
      camera.position.set(camPos.x + mouse.x * 0.7, camPos.y + mouse.y * 0.45, camPos.z + iz);
      camera.lookAt(camLook.x + mouse.x * 0.25, camLook.y + mouse.y * 0.15, camLook.z + iz);
      fov += (tFov - fov) * (1 - Math.exp(-dt * 4));
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }

      // vitesse vers l'avant (positive quand on plonge)
      const v = dt > 0 ? (prevPos.z - camera.position.z) / dt : 0; prevPos.copy(camera.position);
      vel += (v - vel) * 0.2;
      if (!reduced) {
        const len = Math.min(0.3 + Math.abs(vel) * 0.07, 16);
        for (let i = 0; i < WN; i++) {
          const d = wData[i]; d[2] += vel * dt * 1.4 + dt * 1.5;
          if (d[2] > 2) d[2] -= 122; else if (d[2] < -120) d[2] += 122;
          wPos.set([d[0], d[1], d[2], d[0], d[1], d[2] - len * Math.sign(vel || 1)], i * 6);
        }
        wGeo.attributes.position.needsUpdate = true;
        wMat.opacity = clamp((Math.abs(vel) - 4) / 40, 0, 0.7);
      }
      const max = document.documentElement.scrollHeight - innerHeight;
      uProg.value = mode === 'home' ? clamp(scrollY / Math.max(max, 1), 0, 1) : clamp((80 - camPos.z) / 600, 0, 1) * 0.9;

      // animations des objets
      const t = uTime.value, cz = camera.position.z;
      core.rotation.y = t * 0.08;
      disk.rotation.y = -t * 0.06;
      crys.forEach((c, i) => {
        const on = i === activeVal;
        c.s += ((on ? 1.32 : 0.92) - c.s) * 0.08;
        c.g.scale.setScalar(c.s);
        c.g.rotation.set(t * (0.25 + i * 0.07) * (on ? 2 : 1), t * (0.35 + i * 0.05), 0);
        c.g.position.y = CPOS[i][1] + Math.sin(t * 0.8 + i * 2) * 0.25;
        c.mat.emissiveIntensity += ((on ? 0.75 : 0.18) - c.mat.emissiveIntensity) * 0.08;
        c.h.material.opacity = 0.25 + c.mat.emissiveIntensity * 0.6;
      });
      planets.forEach((pl, i) => {
        pl.spin.rotation.y = t * 0.12 + i;
        const base = portrait ? 0.82 : 1, dist = camera.position.distanceTo(pl.group.position);
        const vis = mode !== 'home' ? 1 : cz > -62 ? clamp((-12 - cz) / 16, 0, 1) : clamp((44 - dist) / 14, 0, 1);
        pl.group.scale.setScalar(base * (vis < 1 ? vis * vis * (3 - 2 * vis) : 1));
        pl.group.visible = mode === 'home' ? vis > 0.01 && cz > zP(i) - 30 : pl.p.id === casePid;
        pl.hover += ((hoverPid === pl.p.id ? 1 : 0) - pl.hover) * 0.1;
        pl.mat.uniforms.uHover.value = pl.hover;
        pl.at.material.uniforms.uI.value = 1.1 + pl.hover * 0.9;
        const gs = pl.group.scale.x;
        pl.cards.forEach((cd, k) => {
          const a = cd.a + t * 0.22, R = 3.1 + (k % 2) * 0.35;
          cd.m.position.set(Math.cos(a) * R, Math.sin(a * 1.3 + k) * 0.7 + (k - 1) * 0.5, Math.sin(a) * R * 0.75);
          if (cd.cube) cd.m.rotation.set(t * 0.6 + k, t * 0.8, 0);
          else {
            cd.m.quaternion.copy(camera.quaternion);
            cd.m.rotateZ(Math.sin(t * 0.5 + k) * 0.06);
            cd.mat.uniforms.uOp.value = clamp((60 - dist) / 25, 0, 1) * (mode === 'dive' ? 0.3 : 1);
          }
        });
        pl.moons.forEach((m, k) => { const a = t * 0.5 + k * 3; m.position.set(Math.cos(a) * 2.75, Math.sin(a) * 0.6, Math.sin(a) * 2.75); });
        void gs;
      });
      horizon.visible = cz < -400;
      core.visible = cz > -60;
      crystals.visible = cz < 8 && cz > -80;
      galaxy.visible = camera.position.z < -240 && camera.position.z > -470;
      galaxy.rotation.y = t * 0.03;
      ambStars.forEach((g, i) => { const s = 1 + Math.sin(t * 1.5 + i) * 0.08; g.scale.setScalar(s); });
      const n = cPts.length;
      cGeo.setDrawRange(0, Math.max(2, Math.round(n * clamp(mode === 'home' ? parcU * 1.25 : 1, 0, 1))));
      nodeGlows.forEach((s, i) => { s.material.opacity = (mode === 'home' ? clamp(parcU * 1.25 * nodes.length - i + 0.5, 0, 1) : 1) * 0.95; });
    }
    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      update(dt); render();
      frames++;
      if (dt > 0.034) slowFrames++;
      if (frames === 90 && slowFrames > 50 && pr > 1) { pr = 1; uPx.value = 1; renderer.setPixelRatio(1); resize(); }
      requestAnimationFrame(frame);
    }

    addEventListener('resize', resize);
    new ResizeObserver(() => recompute()).observe($('#home'));
    if (document.fonts) document.fonts.ready.then(recompute);
    resize();
    snap();

    if (reduced) {
      let q = false;
      const once = () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; update(0); render(); }); };
      addEventListener('scroll', once, { passive: true });
      update(0); render();
    } else {
      addEventListener('pointermove', (e) => {
        mouse.tx = (e.clientX / innerWidth - 0.5) * 2; mouse.ty = -(e.clientY / innerHeight - 0.5) * 2;
      }, { passive: true });
      requestAnimationFrame((n) => { last = n; frame(n); });
    }

    const loadAll = (onStep) => {
      let done = 0;
      return Promise.all(texJobs.map((j) => j().then(() => onStep(++done / texJobs.length))));
    };

    return {
      loadAll,
      pick,
      get hover() { return hoverPid; },
      setHover(pid) { hoverPid = pid; },
      setValue(i) { activeVal = i; if (reduced) { update(0); render(); } },
      recompute() { recompute(); if (reduced) { update(0); render(); } },
      intro() { if (!reduced && mode === 'home') introOn = true; else intro = 1; },
      skipIntro() { intro = 1; },
      dive(pid) { casePid = pid; mode = 'dive'; tFov = 82; },
      toCase(pid) { casePid = pid; mode = 'case'; intro = 1; tFov = 50; fov = 50; camera.fov = 50; camera.updateProjectionMatrix(); snap(); if (reduced) { update(0); render(); } },
      toHome() { mode = 'home'; casePid = null; tFov = 50; fov = 50; camera.fov = 50; camera.updateProjectionMatrix(); recompute(); snap(); if (reduced) { update(0); render(); } },
      caseScroll() { if (reduced) { update(0); render(); } },
    };
  })();
  if (!space) document.documentElement.classList.add('no-gl');

  /* ---------- Curseur ---------- */
  const cursor = $('#cursor'), cursorT = $('#cursor-t');
  const INTERACTIVE = 'a, button, input, label, select, textarea, summary, dialog, .panel, .glass, h1, h2, h3, p, li, blockquote, .nav';
  if (fine && !reduced) {
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    addEventListener('pointermove', (e) => {
      if (!document.documentElement.classList.contains('has-cursor')) { document.documentElement.classList.add('has-cursor'); cx = e.clientX; cy = e.clientY; }
      tx = e.clientX; ty = e.clientY;
      const overLink = !!e.target.closest('a, button');
      let pid = null;
      if (space && $('#case').hidden && !e.target.closest(INTERACTIVE)) pid = space.pick(e.clientX, e.clientY);
      space?.setHover(pid);
      document.body.style.cursor = pid ? 'pointer' : '';
      cursor.classList.toggle('label', !!pid);
      cursor.classList.toggle('link', overLink && !pid);
      if (pid) cursorT.textContent = 'Plonger';
    }, { passive: true });
    const loop = () => { cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2; cursor.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); };
    loop();
  }

  /* ---------- Transitions ---------- */
  const veil = $('#veil'), home = $('#home'), caseEl = $('#case');
  let busy = false;
  function go(hash, from = {}) {
    if (busy) return;
    const m = hash.match(/^#projet-(.+)$/), p = m && byId[m[1]];
    if (reduced || !veil.animate) { location.hash = hash; route(); return; }
    busy = true;
    veil.style.setProperty('--x', `${from.x ?? innerWidth / 2}px`);
    veil.style.setProperty('--y', `${from.y ?? innerHeight / 2}px`);
    veil.style.setProperty('--c', p ? UI[p.id][0] : '#2A1B7A');
    if (p && space) space.dive(p.id);
    const inA = veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: p ? 950 : 500, delay: p ? 200 : 0, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
    inA.onfinish = () => {
      if (location.hash !== hash) history.pushState(null, '', hash);
      route();
      requestAnimationFrame(() => {
        veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' }).onfinish = () => { busy = false; };
      });
    };
  }
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    const a = e.target.closest('a[href^="#"]');
    if (a) {
      const h = a.getAttribute('href');
      if (/^#projet-/.test(h)) { e.preventDefault(); go(h, { x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2 }); }
      else if (!caseEl.hidden && h.length > 1) { e.preventDefault(); go(h, { x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2 }); }
      return;
    }
    if (space && caseEl.hidden && !e.target.closest(INTERACTIVE)) {
      const pid = space.pick(e.clientX, e.clientY);
      if (pid) go('#projet-' + pid, { x: e.clientX, y: e.clientY });
    }
  });

  /* ---------- Étude de cas ---------- */
  const countUp = (el) => {
    const m = el.dataset.v.match(/^(≈ )?(\d[\d\s ]*)$/);
    if (!m || reduced) return;
    const n = parseInt(m[2].replace(/\D/g, ''), 10), t0 = performance.now() + 500;
    const step = (now) => {
      const k = clamp((now - t0) / 1600, 0, 1), e = 1 - (1 - k) ** 4;
      el.firstChild.nodeValue = k < 1 ? (m[1] || '') + Math.round(n * e).toLocaleString('fr-FR') : el.dataset.v;
      if (k < 1) requestAnimationFrame(step);
    };
    el.firstChild.nodeValue = (m[1] || '') + '0';
    requestAnimationFrame(step);
  };
  const flow = (p) => `<div class="flow">
      <div><h4>Aujourd’hui</h4><ol>${p.process.before.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
      <div><h4>Avec l’automatisation</h4><ol>${p.process.after.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
    </div>`;
  const renderCase = (p) => {
    const g = p.gallery, i = P.indexOf(p), [pc, ac] = UI[p.id];
    const prev = P[(i + P.length - 1) % P.length], next = P[(i + 1) % P.length];
    caseEl.style.cssText = `--pc:${pc};--ac:${ac}`;
    const extras = [];
    if (p.progress) {
      const v = Math.round((p.progress.now / p.progress.goal) * 100);
      extras.push(`<div class="extra glass r"><h3>Vers 10 000 abonnés</h3><div class="bar"><p class="bar-l"><span>${p.progress.now.toLocaleString('fr-FR')} abonnés (déclaré)</span><span>${v} %</span></p><div class="bar-t"><div class="bar-f" style="width:${v}%"></div></div></div><p class="xnote">${esc(p.progress.label)}</p></div>`);
    }
    if (p.bars) extras.push(`<div class="extra glass r"><h3>${esc(p.bars.title)}</h3>${p.bars.rows.map(([l, v]) => `<div class="bar"><p class="bar-l"><span>${esc(l)}</span><span>${String(v).replace('.', ',')} %</span></p><div class="bar-t"><div class="bar-f" style="width:${v}%"></div></div></div>`).join('')}<p class="xnote">${esc(p.bars.note)}</p></div>`);
    if (p.process) extras.push(`<div class="extra glass r"><h3>${esc(p.process.title)}</h3>${flow(p)}<p class="xnote">${esc(p.process.note)}</p></div>`);
    caseEl.innerHTML = `
      <header class="c-hero">
        <div class="wrap">
          <div>
            <div class="p-orb" aria-hidden="true"></div>
            <a class="back r" href="#p-${p.id}"><span aria-hidden="true">←</span> Retour dans l’univers</a>
            <p class="c-role r" style="--d:1"><i aria-hidden="true"></i>${esc(p.role)}</p>
            <h1 id="case-title" class="r" style="--d:2">${esc(p.name).replace(' ?', '&nbsp;?')}</h1>
            <p class="c-tag r" style="--d:3">${esc(p.tagline)}</p>
            <ul class="c-meta r" style="--d:4">${p.meta.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
          </div>
        </div>
      </header>
      <section class="wrap" aria-label="Chiffres clés">
        <ul class="c-figs">${p.figures.map((f, k) => `<li class="glass r" style="--d:${k}"><b data-v="${esc(f.value)}">${esc(f.value)}${f.unit ? `<small>${esc(f.unit)}</small>` : ''}</b><span>${esc(f.label)}</span></li>`).join('')}</ul>
        ${p.figuresNote ? `<p class="c-fnote">${esc(p.figuresNote)}</p>` : ''}
      </section>
      <div class="c-body">
        <div class="wrap c-grid">
          <aside class="c-side glass r"><h2>Compétences mobilisées</h2><ul>${p.skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></aside>
          <div class="c-main">
            ${p.disclaimer ? `<p class="disclaimer r">${esc(p.disclaimer)}</p>` : ''}
            ${p.sections.map((s) => `<section class="c-sec glass r"><h2>${esc(s.h)}</h2>${(s.p || []).map((x) => `<p>${esc(x)}</p>`).join('')}${s.list ? `<ul>${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</section>`).join('')}
            ${extras.join('')}
          </div>
        </div>
      </div>
      ${g.length ? `<section class="c-gal" aria-labelledby="gal-t"><div class="wrap">
        <h2 class="h2 r" id="gal-t">Les visuels</h2>${p.galleryNote ? `<p class="gnote r">${esc(p.galleryNote)}</p>` : ''}
        <div class="gal">${g.map((x, k) => `<button type="button" class="r" data-k="${k}" aria-label="Agrandir : ${esc(x[3])}">${img(x, { sizes: '(max-width: 600px) 90vw, 400px' })}</button>`).join('')}</div>
      </div></section>` : ''}
      <nav class="wrap c-next" aria-label="Autres projets">
        <a href="#projet-${prev.id}" style="--c2:${UI[prev.id][0]};--a2:${UI[prev.id][1]}"><small>← Planète précédente</small><strong>${esc(prev.name)}</strong></a>
        <a href="#projet-${next.id}" style="--c2:${UI[next.id][0]};--a2:${UI[next.id][1]}"><small>Planète suivante →</small><strong>${esc(next.name)}</strong></a>
      </nav>`;
    caseEl.setAttribute('aria-labelledby', 'case-title');
    $$('.gal button', caseEl).forEach((b) => b.addEventListener('click', () => openLb(p, +b.dataset.k, b)));
    caseEl.classList.add('enter');
    observeReveals(caseEl);
    $$('.c-figs b', caseEl).forEach(countUp);
  };

  const baseTitle = document.title;
  let current = null;
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    const m = h.match(/^projet-(.+)$/), p = m && byId[m[1]];
    const key = p ? 'case:' + p.id : 'home';
    if (key === current) return;
    const was = current; current = key;
    if (p) {
      home.hidden = true; caseEl.hidden = false;
      scrollTo({ top: 0, behavior: 'instant' });
      renderCase(p);
      document.title = `${p.name} · Kenzo Becker`;
      caseEl.focus({ preventScroll: true });
      markNav('projets');
      space?.toCase(p.id);
    } else {
      caseEl.hidden = true; caseEl.innerHTML = ''; home.hidden = false;
      document.title = baseTitle;
      if (was) {
        const t = h && document.getElementById(h);
        if (t) {
          const r = t.getBoundingClientRect();
          scrollTo({ top: r.top + scrollY + (t.classList.contains('station') ? (r.height - innerHeight) / 2 : 0), behavior: 'instant' });
        } else scrollTo({ top: 0, behavior: 'instant' });
        if (t) { const f = t.querySelector('h2, h3'); f?.setAttribute('tabindex', '-1'); f?.focus({ preventScroll: true }); }
      }
      space?.toHome();
    }
  }
  addEventListener('hashchange', route);
  addEventListener('popstate', route);
  addEventListener('scroll', () => { if (!caseEl.hidden) space?.caseScroll(); }, { passive: true });

  /* ---------- Visionneuse ---------- */
  const lb = $('#lb'), lbImg = $('#lb-img'), lbCap = $('#lb-cap');
  let lbP = null, lbK = 0, lbFrom = null;
  const lbShow = (k) => {
    const n = lbP.gallery.length; lbK = (k + n) % n;
    const g = lbP.gallery[lbK];
    lbImg.src = src(g[0], 1400); lbImg.width = g[1]; lbImg.height = g[2]; lbImg.alt = g[3];
    lbCap.textContent = `${g[3]} · ${lbK + 1} / ${n}`;
    if (!reduced && lbImg.animate) lbImg.animate([{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  function openLb(p, k, from) { lbP = p; lbFrom = from; lbShow(k); lb.showModal(); }
  lb.addEventListener('close', () => lbFrom?.focus());
  $('#lb-x').addEventListener('click', () => lb.close());
  $('#lb-p').addEventListener('click', () => lbShow(lbK - 1));
  $('#lb-n').addEventListener('click', () => lbShow(lbK + 1));
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); lbShow(lbK - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); lbShow(lbK + 1); }
  });
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  let sx = null;
  lb.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  lb.addEventListener('pointerup', (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50 && e.pointerType !== 'mouse') lbShow(lbK + (dx < 0 ? 1 : -1)); });

  /* ---------- Chargement puis départ ---------- */
  const loader = $('#loader'), ldN = $('#ld-n'), ldBar = $('#ld-bar');
  let shown = 0, goal = 0, finished = false;
  const finish = () => {
    if (finished) return; finished = true;
    loader.classList.add('done');
    document.body.classList.add('ready');
    if (current === 'home') space?.intro(); else space?.skipIntro();
    onScrollHud();
  };
  route();
  if (!space || reduced) { goal = 1; ldN.textContent = '100'; finish(); }
  else {
    const t0 = performance.now();
    space.loadAll((f) => { goal = f; }).then(() => { goal = 1; });
    setTimeout(() => { goal = 1; }, 6000);
    const tick = () => {
      shown += (goal - shown) * 0.12 + 0.002;
      shown = Math.min(shown, goal);
      ldN.textContent = Math.round(shown * 100);
      ldBar.style.width = `${shown * 100}%`;
      if (shown >= 0.995 && performance.now() - t0 > 900) { ldN.textContent = '100'; setTimeout(finish, 250); return; }
      requestAnimationFrame(tick);
    };
    tick();
  }
}
