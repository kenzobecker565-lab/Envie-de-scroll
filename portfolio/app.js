/* Portfolio Kenzo Becker — rendu, scène 3D et transitions. Les contenus sont dans data.js. */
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
  const img = (g, { cls = '', alt = g[3] || '', sizes = '(max-width: 760px) 80vw, 30vw', lazy = true } = {}) =>
    `<img class="${cls}" src="${src(g[0])}" srcset="${src(g[0])} 700w, ${src(g[0], 1400)} 1400w" sizes="${sizes}" width="${g[1]}" height="${g[2]}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''} decoding="async">`;
  const fig = (f) => `${f.value}${f.unit ? ' ' + f.unit : ''}`;

  /* ---------- Bandeau défilant ---------- */
  const words = ['Gestion', 'Marketing', 'Entrepreneuriat', 'IA', 'Communication', 'Gestion de projet', 'Dessin', 'Basket-ball'];
  const run = words.map((w) => `<span>${esc(w)}</span>`).join('');
  $('#mq').innerHTML = run + run;

  /* ---------- Trois mots (prisme 3D) ---------- */
  const prism = $('#prism'), pick = $('#pick'), wordText = $('#word-text');
  let wi = 0, turn = 0, auto = null;
  pick.innerHTML = S.values.map((v, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${esc(v.word)}</button>`).join('');
  const showWord = (i) => {
    turn += ((i - wi + 3) % 3) * 120; wi = i;
    prism.style.transform = `translateZ(calc(var(--h) * -.2887)) rotateX(${turn}deg)`;
    wordText.textContent = S.values[i].text;
    $$('button', pick).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  };
  pick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { clearInterval(auto); auto = 'off'; showWord(+b.dataset.i); } });
  if (!reduced) {
    const wObs = new IntersectionObserver(([e]) => {
      if (auto === 'off') return;
      clearInterval(auto);
      auto = e.isIntersecting ? setInterval(() => showWord((wi + 1) % 3), 2600) : null;
    });
    wObs.observe($('.c-words'));
  }

  /* ---------- Projets ---------- */
  const flowMini = (p) => `<div class="flow-mini">
      <div><h4>Aujourd’hui</h4><ol>${p.process.before.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
      <div><h4>Avec l’automatisation</h4><ol>${p.process.after.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
    </div>`;
  const size = ['wide', '', '', '', '', 'full'];
  $('#grid').innerHTML = P.map((p, i) => {
    const t = p.theme, g = p.gallery, f = p.figures[0];
    const art = g.length >= 3
      ? `<div class="art">${img(g[1], { cls: 'l0', alt: '' })}${img(g[0], { cls: 'l1', alt: '' })}${img(g[2], { cls: 'l2', alt: '' })}</div>`
      : flowMini(p);
    return `<li class="${size[i]} rise"><a class="card" href="#projet-${p.id}" data-tilt style="--bg:${t.bg};--fg:${t.ink};--ac:${t.accent}">
      ${art}
      <div class="card-text">
        <p class="card-role">${esc(p.role)} · ${esc(p.meta[0])}</p>
        <h3>${esc(p.name)}</h3>
        <p class="card-tag">${esc(p.tagline)}</p>
        <p class="card-fig"><b>${esc(fig(f))}</b><span>${esc(f.label)}</span></p>
        <span class="card-go">Voir le projet</span>
      </div></a></li>`;
  }).join('');

  /* ---------- Parcours ---------- */
  const TR = { formation: ['Formation', 'var(--sun)'], entreprise: ['Entrepreneuriat', 'var(--coral)'], projets: ['Projets et expériences', 'var(--pink)'] };
  const items = [...S.timeline.items].sort((a, b) => a.start - b.start);
  let lastYear = 0, tlHTML = '';
  items.forEach((it) => {
    const year = it.start < 12 ? 2025 : 2026;
    if (year !== lastYear) { tlHTML += `<li class="yr">${year}</li>`; lastYear = year; }
    const [label, color] = TR[it.track];
    tlHTML += `<li class="it" data-t="${it.track}" style="--c:${color}"><span class="dot" aria-hidden="true"></span><div class="it-card">
      <p class="it-date">${esc(it.date)}</p><h3>${esc(it.title)}</h3>
      <p class="it-meta"><span>${esc(label)}</span><span class="st${it.status === 'Reporté' ? ' warn' : ''}">${esc(it.status)}</span></p>
      <p>${esc(it.text)}</p>${it.project ? `<a href="#projet-${it.project}">Voir le projet →</a>` : ''}</div></li>`;
  });
  tlHTML += `<li class="next">${esc(S.timeline.next)}</li>`;
  const tl = $('#tl');
  tl.innerHTML = tlHTML;
  const sides = () => { let k = 0; $$('.it', tl).forEach((li) => { if (li.hidden) return; li.classList.toggle('left', k % 2 === 0); li.classList.toggle('right', k % 2 === 1); k++; }); };
  sides();
  const chips = $('#tl-chips');
  chips.innerHTML = `<button type="button" data-t="" aria-pressed="true">Tout</button>` + Object.entries(TR).map(([k, [l]]) => `<button type="button" data-t="${k}" aria-pressed="false">${esc(l)}</button>`).join('');
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const t = b.dataset.t;
    $$('button', chips).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$('.it', tl).forEach((li) => { li.hidden = !!t && li.dataset.t !== t; });
    sides();
  });

  /* ---------- Compétences ---------- */
  const DC = [['var(--blue)', '#fff'], ['var(--coral)', 'var(--ink)'], ['var(--sun)', 'var(--ink)'], ['var(--pink)', 'var(--ink)'], ['var(--lilac)', 'var(--ink)'], ['var(--mint)', 'var(--ink)']];
  $('#domains').innerHTML = S.skills.map((s, i) => `<li class="dom rise" data-tilt style="--bg:${DC[i][0]};--fg:${DC[i][1]}">
      <h3>${esc(s.name)}</h3><p>${esc(s.items)}</p>
      <div class="dom-p">${s.projects.map((id) => `<a href="#projet-${id}" style="--c:${byId[id].theme.bg}"><i></i>${esc(byId[id].name)}</a>`).join('')}</div></li>`).join('');
  $('#tools').innerHTML = S.tools.map((t) => `<li>${esc(t)}</li>`).join('');
  $('#soft').innerHTML = S.softSkills.map((t) => `<li>${esc(t)}</li>`).join('');

  /* ---------- Ambitions ---------- */
  const LANE = { bank: 'Banque', ent: 'Entrepreneuriat', both: 'Banque et entrepreneuriat' };
  const SC = [['var(--sun)', '#C99A00'], ['var(--pink)', '#D9577F'], ['var(--lilac)', '#7E66E0']];
  $('#stairs').innerHTML = S.ambitions.map((a, i) => `<li class="step rise" data-tilt style="--bg:${SC[i][0]};--sh:${SC[i][1]}"><h3>${esc(a.when)}</h3>
      <ul>${a.steps.map(([t, l]) => `<li>${esc(t)}<br><span class="lane-${l}">${LANE[l]}</span></li>`).join('')}</ul></li>`).join('');

  /* ---------- Contact ---------- */
  const c = S.contact, links = [];
  if (c.linkedin) links.push(`<a href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`);
  if (c.email) links.push(`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`);
  if (c.cv) links.push(`<a href="${esc(c.cv)}" target="_blank" rel="noopener">Mon CV</a>`);
  if (c.cvVideo) links.push(`<a href="${esc(c.cvVideo)}" target="_blank" rel="noopener">Mon CV vidéo</a>`);
  $('#contact-links').innerHTML = links.map((l) => `<li>${l}</li>`).join('');
  const faces = ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)'];
  $('#cube').innerHTML = P.map((p, i) => `<div style="--c:${p.theme.bg};--t:${p.theme.ink};transform:${faces[i]} translateZ(calc(var(--s) / 2))">${esc(p.name)}</div>`).join('');

  /* ---------- Inclinaison 3D au survol ---------- */
  if (fine && !reduced) {
    let tilted = null;
    const reset = (el) => { el.classList.remove('tilting'); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); };
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest('[data-tilt]');
      if (tilted && tilted !== el) reset(tilted);
      tilted = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      const k = r.width > 600 ? 5 : 10;
      el.classList.add('tilting');
      el.style.setProperty('--rx', `${(0.5 - y) * k}deg`);
      el.style.setProperty('--ry', `${(x - 0.5) * k * 1.3}deg`);
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
    }, { passive: true });
  }

  /* ---------- Scène 3D de l'accueil ---------- */
  const scene3D = () => {
    const T = window.THREE, host = $('#scene'), canvas = $('#gl');
    const fallback = () => {
      canvas.hidden = true;
      const fb = $('#scene-fb');
      fb.innerHTML = P.map((p) => { const g = p.gallery[0]; return `<a href="#projet-${p.id}" style="--c:${p.theme.bg}">${g ? img(g, { alt: '', sizes: '200px' }) : ''}<span>${esc(p.name)}</span></a>`; }).join('');
      fb.hidden = false;
      $('.scene-hint').hidden = true;
    };
    if (!T) return fallback();
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (err) { return fallback(); }
    if (!renderer.getContext()) return fallback();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(35, 1, 0.1, 100);
    scene.add(new T.HemisphereLight(0xffffff, 0xffc94d, 0.85));
    const key = new T.DirectionalLight(0xffffff, 1.5); key.position.set(-5, 7, 9); scene.add(key);
    const rim = new T.DirectionalLight(0xffe0f0, 0.7); rim.position.set(6, -2, -4); scene.add(rim);

    const col = (h) => new T.Color(h).convertSRGBToLinear();
    const mat = (h, o = {}) => new T.MeshStandardMaterial({ color: col(h), roughness: 0.38, metalness: 0.05, ...o });
    const mesh = (geo, m, pos = [0, 0, 0], rot = [0, 0, 0]) => { const x = new T.Mesh(geo, m); x.position.set(...pos); x.rotation.set(...rot); return x; };
    const rounded = (w, h, r) => {
      const s = new T.Shape(), x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
    };
    const extrude = (shape, depth, bevel = 0.06) => { const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 16 }); g.center(); return g; };
    const loader = new T.TextureLoader();

    // Un objet par projet : son univers en un coup d'œil.
    const build = {
      'scroll-up': () => {
        const g = new T.Group();
        g.add(mesh(extrude(rounded(1.8, 3.5, 0.32), 0.18), mat('#5B2EE0')));
        const tex = loader.load(src('scroll_up/01-dessin-piano-ecriture-trois-ecrans-scroll-up'));
        tex.encoding = T.sRGBEncoding; tex.repeat.set(0.322, 0.94); tex.offset.set(0.339, 0.02);
        g.add(mesh(new T.PlaneGeometry(1.58, 3.2), new T.MeshBasicMaterial({ map: tex }), [0, 0, 0.16]));
        g.rotation.set(0.08, -0.38, 0.06);
        return { g, r: 1.9 };
      },
      'kb-compagny': () => {
        const g = new T.Group(), gold = mat('#F5B52E', { metalness: 0.35, roughness: 0.3 }), edge = mat('#D7901A', { metalness: 0.35, roughness: 0.35 });
        [[0, 0, 0], [0.06, 0.24, 0.02], [-0.05, 0.48, -0.03], [0.04, 0.72, 0.03]].forEach((p) => {
          g.add(mesh(new T.CylinderGeometry(0.85, 0.85, 0.22, 48), gold, p));
          g.add(mesh(new T.TorusGeometry(0.85, 0.035, 8, 48), edge, [p[0], p[1], p[2]], [Math.PI / 2, 0, 0]));
        });
        g.rotation.set(0.35, 0, -0.08);
        return { g, r: 1.3 };
      },
      etoile: () => {
        const g = new T.Group(), seam = mat('#2B1A10', { roughness: 0.7 });
        g.add(mesh(new T.SphereGeometry(1, 48, 32), mat('#F2811D', { roughness: 0.75 })));
        g.add(mesh(new T.TorusGeometry(1.005, 0.03, 8, 96), seam, [0, 0, 0], [Math.PI / 2, 0, 0]));
        g.add(mesh(new T.TorusGeometry(1.005, 0.03, 8, 96), seam));
        g.add(mesh(new T.TorusGeometry(0.78, 0.03, 8, 96), seam, [0.62, 0, 0], [0, Math.PI / 2, 0]));
        g.add(mesh(new T.TorusGeometry(0.78, 0.03, 8, 96), seam, [-0.62, 0, 0], [0, Math.PI / 2, 0]));
        g.rotation.set(0.4, 0.5, 0.2);
        return { g, r: 1.05 };
      },
      'affaire-classee': () => {
        const g = new T.Group(), red = mat('#E3262E'), dark = mat('#20222E'), wood = mat('#8B5A2B', { roughness: 0.6 });
        g.add(mesh(new T.CylinderGeometry(0.38, 0.38, 1.4, 36), red, [0, 0.35, 0], [0, 0, Math.PI / 2]));
        g.add(mesh(new T.CylinderGeometry(0.42, 0.42, 0.14, 36), dark, [0.66, 0.35, 0], [0, 0, Math.PI / 2]));
        g.add(mesh(new T.CylinderGeometry(0.42, 0.42, 0.14, 36), dark, [-0.66, 0.35, 0], [0, 0, Math.PI / 2]));
        g.add(mesh(new T.CylinderGeometry(0.1, 0.12, 2, 20), wood, [0, -0.62, 0]));
        g.add(mesh(new T.CylinderGeometry(0.6, 0.68, 0.24, 40), dark, [0.15, -1.6, 0.1], [0.25, 0, 0.5]));
        g.rotation.set(0.1, 0.3, -0.55);
        return { g, r: 1.4 };
      },
      lacoste: () => {
        const g = new T.Group(), s = new T.Shape();
        s.moveTo(0, -1.35); s.bezierCurveTo(1.25, -0.6, 1.05, 0.95, 0, 1.45); s.bezierCurveTo(-1.05, 0.95, -1.25, -0.6, 0, -1.35);
        g.add(mesh(extrude(s, 0.08, 0.05), mat('#1F9D63', { roughness: 0.45 })));
        g.add(mesh(new T.BoxGeometry(0.05, 2.4, 0.06), mat('#0F4A33'), [0, 0, 0.1]));
        [-0.5, 0, 0.5].forEach((y) => {
          g.add(mesh(new T.BoxGeometry(0.04, 0.7, 0.05), mat('#0F4A33'), [0.25, y + 0.15, 0.1], [0, 0, -0.9]));
          g.add(mesh(new T.BoxGeometry(0.04, 0.7, 0.05), mat('#0F4A33'), [-0.25, y + 0.15, 0.1], [0, 0, 0.9]));
        });
        g.add(mesh(new T.CylinderGeometry(0.05, 0.06, 0.7, 12), mat('#0F4A33'), [0, -1.65, 0]));
        g.rotation.set(0.2, -0.4, 0.5);
        return { g, r: 1.5 };
      },
      flunch: () => {
        const g = new T.Group();
        g.add(mesh(extrude(rounded(2.3, 0.9, 0.2), 0.16), mat('#FFFFFF'), [0, -0.9, 0], [-Math.PI / 2, 0, 0]));
        [[-0.7, 0.7], [0, 1.15], [0.7, 1.7]].forEach(([x, h], i) => g.add(mesh(new T.BoxGeometry(0.46, h, 0.46), mat(i === 2 ? '#16141C' : '#D7141A'), [x, -0.82 + h / 2, 0])));
        g.rotation.set(0.35, -0.5, 0);
        return { g, r: 0.95 };
      }
    };
    const LAYOUT = { 'scroll-up': [0, 0.7, 0.6], 'kb-compagny': [2.8, 2.1, -0.6], etoile: [-2.8, 2.05, -0.4], 'affaire-classee': [3, -1.35, 0.1], lacoste: [-2.9, -1.5, 0], flunch: [-0.1, -2.8, -0.4] };

    const world = new T.Group(); scene.add(world);
    // Ombre douce sous chaque objet
    const sc = document.createElement('canvas'); sc.width = sc.height = 128;
    const cx = sc.getContext('2d'), grd = cx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(120,80,0,.38)'); grd.addColorStop(1, 'rgba(120,80,0,0)');
    cx.fillStyle = grd; cx.fillRect(0, 0, 128, 128);
    const shadowMat = new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false });

    const objs = P.map((p, i) => {
      const { g, r } = build[p.id]();
      const holder = new T.Group(); holder.add(g);
      holder.userData = { pid: p.id, base: LAYOUT[p.id], r, phase: i * 1.3, spin: 0, s: 0, hover: 0 };
      holder.traverse((m) => { m.userData.pid = p.id; });
      const sh = mesh(new T.PlaneGeometry(r * 2, r * 0.5), shadowMat);
      holder.userData.shadow = sh;
      world.add(holder, sh);
      return holder;
    });
    // Confettis colorés
    const conf = ['#2F45FF', '#FF5A3C', '#FF8BB0', '#FFFFFF', '#B9A6FF', '#16141C'];
    const geos = [new T.SphereGeometry(0.16, 20, 14), new T.TorusGeometry(0.16, 0.06, 10, 24), new T.ConeGeometry(0.15, 0.3, 16), new T.BoxGeometry(0.24, 0.24, 0.24)];
    const bits = Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2, rr = 3.6 + (i % 3) * 0.6;
      const b = mesh(geos[i % 4], mat(conf[i % conf.length]), [Math.cos(a) * rr * 1.15, Math.sin(a) * rr * 0.85, -1.5 - (i % 4) * 0.6], [a, a * 2, 0]);
      b.userData.phase = i; world.add(b); return b;
    });

    // Étiquettes HTML posées sur chaque objet (cliquables et accessibles au clavier)
    const tags = $('#tags3d');
    tags.innerHTML = P.map((p) => `<a class="t3" href="#projet-${p.id}" data-p="${p.id}" style="--c:${p.theme.bg}"><i></i>${esc(p.name)}</a>`).join('');
    const tagEl = Object.fromEntries($$('.t3', tags).map((a) => [a.dataset.p, a]));
    let hoverPid = null;
    const setHover = (pid) => {
      if (hoverPid === pid) return;
      hoverPid = pid;
      canvas.classList.toggle('hot', !!pid);
      Object.entries(tagEl).forEach(([k, a]) => a.classList.toggle('on', k === pid));
      if (reduced) draw(0);
    };
    tags.addEventListener('pointerover', (e) => { const a = e.target.closest('.t3'); if (a) setHover(a.dataset.p); });
    tags.addEventListener('pointerout', (e) => { if (e.target.closest('.t3')) setHover(null); });
    tags.addEventListener('focusin', (e) => setHover(e.target.dataset.p));
    tags.addEventListener('focusout', () => setHover(null));

    let W = 1, H = 1, portrait = false;
    const resize = () => {
      W = host.clientWidth; H = host.clientHeight;
      if (!W || !H) return;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      portrait = camera.aspect < 1;
      const half = Math.tan((camera.fov * Math.PI) / 360);
      const needW = portrait ? 3.3 : 4.1, needH = 4.25;
      camera.position.z = Math.max(needH / half, needW / (half * camera.aspect));
      camera.updateProjectionMatrix();
      if (reduced) draw(0);
    };
    const ro = new ResizeObserver(resize); ro.observe(host);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0, nx: 0, ny: 0, on: false };
    const ray = new T.Raycaster();
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.ny = -((e.clientY - r.top) / r.height) * 2 + 1;
      mouse.tx = mouse.nx; mouse.ty = mouse.ny; mouse.on = true;
      if (reduced) { pickAt(); }
    });
    canvas.addEventListener('pointerleave', () => { mouse.on = false; mouse.tx = mouse.ty = 0; setHover(null); });
    const pickAt = () => {
      ray.setFromCamera({ x: mouse.nx, y: mouse.ny }, camera);
      const hit = ray.intersectObjects(objs, true)[0];
      setHover(hit ? hit.object.userData.pid : null);
    };
    canvas.addEventListener('click', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.ny = -((e.clientY - r.top) / r.height) * 2 + 1;
      pickAt();
      if (hoverPid) go('#projet-' + hoverPid, { x: e.clientX, y: e.clientY });
    });

    const v = new T.Vector3();
    const elastic = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 2 ** (-10 * k) * Math.sin((k * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1);
    let t = 0;
    function draw(dt) {
      t += dt;
      mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;
      world.rotation.y = mouse.x * 0.28; world.rotation.x = -mouse.y * 0.16;
      objs.forEach((o, i) => {
        const u = o.userData, [bx, by, bz] = u.base;
        const intro = reduced ? 1 : elastic(clamp((t - 0.15 - i * 0.1) / 1.3, 0, 1));
        u.hover += ((hoverPid === u.pid ? 1 : 0) - u.hover) * 0.12;
        const bob = reduced ? 0 : Math.sin(t * 0.9 + u.phase) * 0.16;
        o.position.set(bx * (portrait ? 0.74 : 1), by * (portrait ? 1.05 : 1) + bob + u.hover * 0.15, bz + u.hover * 0.8);
        o.scale.setScalar(intro * (1 + u.hover * 0.14));
        u.spin += dt * (0.25 + u.hover * 2.2);
        o.rotation.y = reduced ? 0 : Math.sin(u.spin + u.phase) * 0.35;
        const sh = u.shadow;
        sh.position.set(o.position.x, o.position.y - u.r - 0.35 - bob, o.position.z - 0.3);
        sh.scale.setScalar(intro * (1 - bob * 0.6));
        sh.material.opacity = 1;
      });
      bits.forEach((b) => { b.rotation.x += dt * 0.5; b.rotation.y += dt * 0.35; b.position.y += reduced ? 0 : Math.sin(t + b.userData.phase) * 0.002; });
      if (fine && mouse.on && !reduced) pickAt();
      renderer.render(scene, camera);
      // Place les étiquettes au-dessus des objets
      objs.forEach((o) => {
        v.set(0, o.userData.r * 1.02, 0); o.localToWorld(v); v.project(camera);
        const a = tagEl[o.userData.pid];
        a.style.transform = `translate(${((v.x + 1) / 2) * W}px, ${((1 - v.y) / 2) * H}px)`;
      });
    }
    resize();
    if (reduced) { draw(0); setTimeout(() => draw(0), 600); return; }
    let last = performance.now(), running = false, raf = 0, seen = true;
    const loop = (now) => { draw(Math.min(0.05, (now - last) / 1000)); last = now; if (running) raf = requestAnimationFrame(loop); };
    const start = () => { if (!running && seen && !document.hidden) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    const sObs = new IntersectionObserver(([e]) => { seen = e.isIntersecting; seen ? start() : stop(); });
    sObs.observe(host);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  };

  /* ---------- Navigation ---------- */
  const navLinks = $$('.links a');
  const markNav = (id) => navLinks.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + id)));
  const secObs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && $('#case').hidden) markNav(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
  ['moi', 'projets', 'parcours', 'competences', 'ambitions', 'contact'].forEach((id) => secObs.observe($('#' + id)));

  /* ---------- Transitions entre l'accueil et les études de cas ---------- */
  const veil = $('#veil');
  let busy = false;
  function go(hash, from = {}) {
    if (reduced || busy || !veil.animate) { location.hash = hash; return; }
    busy = true;
    const m = hash.match(/^#projet-(.+)$/), p = m && byId[m[1]];
    veil.style.background = p ? p.theme.bg : '#FFD23F';
    let k1, k2;
    if (from.rect) {
      const r = from.rect;
      k1 = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 28px)`;
      k2 = 'inset(0px 0px 0px 0px round 0px)';
    } else {
      const x = from.x ?? innerWidth / 2, y = from.y ?? innerHeight / 2;
      const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      k1 = `circle(0px at ${x}px ${y}px)`; k2 = `circle(${R}px at ${x}px ${y}px)`;
    }
    const a = veil.animate([{ clipPath: k1 }, { clipPath: k2 }], { duration: 640, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
    a.onfinish = () => {
      if (location.hash === hash) route(); else location.hash = hash;
      setTimeout(() => {
        const b = veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, easing: 'ease-out', fill: 'forwards' });
        b.onfinish = () => { a.cancel(); b.cancel(); busy = false; };
      }, 90);
    };
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    const h = a.getAttribute('href');
    if (/^#projet-/.test(h)) {
      e.preventDefault();
      const card = a.closest('.card, .c-next a');
      go(h, card ? { rect: card.getBoundingClientRect() } : { x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2 });
    } else if (!$('#case').hidden && h.length > 1) {
      e.preventDefault();
      go(h, { x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2 });
    }
  });

  /* ---------- Étude de cas ---------- */
  const home = $('#home'), caseEl = $('#case');
  const countUp = (el) => {
    const m = el.dataset.v.match(/^(≈ )?(\d[\d\s ]*)$/);
    if (!m || reduced) return;
    const n = parseInt(m[2].replace(/\D/g, ''), 10), t0 = performance.now();
    const step = (now) => {
      const k = clamp((now - t0) / 1500, 0, 1), e = 1 - (1 - k) ** 4;
      el.firstChild.nodeValue = k < 1 ? (m[1] || '') + Math.round(n * e).toLocaleString('fr-FR') : el.dataset.v;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const renderCase = (p) => {
    const t = p.theme, g = p.gallery, i = P.indexOf(p);
    const prev = P[(i + P.length - 1) % P.length], next = P[(i + 1) % P.length];
    caseEl.style.cssText = `--bg:${t.bg};--fg:${t.ink};--ac:${t.accent};--soft:${t.soft}`;
    const art = g.length >= 3
      ? `<div class="c-art" data-tilt>${img(g[1], { cls: 'l0', alt: '', lazy: false })}${img(g[2], { cls: 'l2', alt: '', lazy: false })}${img(g[0], { cls: 'l1', lazy: false, sizes: '(max-width: 900px) 60vw, 30vw' })}</div>`
      : `<div class="c-art" data-tilt style="height:auto">${flowMini(p)}</div>`;
    const extras = [];
    if (p.progress) {
      const v = Math.round((p.progress.now / p.progress.goal) * 100);
      extras.push(`<div class="extra"><h3>Vers 10 000 abonnés</h3><div class="bar"><p class="bar-l"><span>${p.progress.now.toLocaleString('fr-FR')} abonnés (déclaré)</span><span>${v} %</span></p><div class="bar-t"><div class="bar-f" style="width:${v}%"></div></div></div><p class="xnote">${esc(p.progress.label)}</p></div>`);
    }
    if (p.bars) extras.push(`<div class="extra"><h3>${esc(p.bars.title)}</h3>${p.bars.rows.map(([l, v]) => `<div class="bar"><p class="bar-l"><span>${esc(l)}</span><span>${String(v).replace('.', ',')} %</span></p><div class="bar-t"><div class="bar-f" style="width:${v}%"></div></div></div>`).join('')}<p class="xnote">${esc(p.bars.note)}</p></div>`);
    if (p.process && g.length) extras.push(`<div class="extra"><h3>${esc(p.process.title)}</h3>${flowMini(p)}<p class="xnote">${esc(p.process.note)}</p></div>`);
    if (p.process && !g.length) extras.push(`<div class="extra"><h3>${esc(p.process.title)}</h3><p class="xnote">${esc(p.process.note)}</p></div>`);
    const nc = next.gallery[0];
    caseEl.innerHTML = `
      <header class="c-hero">
        <div class="wrap">
          <div class="c-hero-in">
            <div>
              <a class="back" href="#projets" style="--i:0"><span aria-hidden="true">←</span> Tous les projets</a>
              <p class="c-role" style="--i:1">${esc(p.role)}</p>
              <h1 id="case-title" style="--i:2">${esc(p.name)}</h1>
              <p class="c-tag" style="--i:3">${esc(p.tagline)}</p>
              <ul class="c-meta" style="--i:4">${p.meta.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
            </div>
            ${art}
          </div>
          <ul class="c-figs" aria-label="Chiffres clés">${p.figures.map((f, k) => `<li style="--i:${k + 5}"><b data-v="${esc(f.value)}">${esc(f.value)}${f.unit ? `<small>${esc(f.unit)}</small>` : ''}</b><span>${esc(f.label)}</span></li>`).join('')}</ul>
          ${p.figuresNote ? `<p class="c-fnote">${esc(p.figuresNote)}</p>` : ''}
        </div>
      </header>
      <div class="band c-body">
        <div class="wrap c-grid">
          <aside class="c-side"><h2>Compétences mobilisées</h2><ul>${p.skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></aside>
          <div>
            ${p.disclaimer ? `<p class="disclaimer">${esc(p.disclaimer)}</p>` : ''}
            ${p.sections.map((s) => `<section class="c-sec"><h2>${esc(s.h)}</h2>${(s.p || []).map((x) => `<p>${esc(x)}</p>`).join('')}${s.list ? `<ul>${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</section>`).join('')}
            ${extras.join('')}
          </div>
        </div>
      </div>
      ${g.length ? `<section class="band c-gal" aria-labelledby="gal-t"><div class="wrap">
        <h2 class="h2" id="gal-t">Les visuels</h2>${p.galleryNote ? `<p class="gnote">${esc(p.galleryNote)}</p>` : ''}
        <div class="gal">${g.map((x, k) => `<button type="button" data-k="${k}" aria-label="Agrandir : ${esc(x[3])}">${img(x, { sizes: '(max-width: 600px) 90vw, 300px' })}</button>`).join('')}</div>
      </div></section>` : ''}
      <nav class="c-next" aria-label="Autres projets">
        <a href="#projet-${prev.id}" style="--c:${prev.theme.soft};--t:#16141C"><small>← Projet précédent</small><strong>${esc(prev.name)}</strong></a>
        <a class="n" href="#projet-${next.id}" style="--c:${next.theme.bg};--t:${next.theme.ink}"><small>Projet suivant →</small><strong>${esc(next.name)}</strong>${nc ? img(nc, { alt: '', sizes: '220px' }) : ''}</a>
      </nav>`;
    caseEl.setAttribute('aria-labelledby', 'case-title');
    $$('.gal button', caseEl).forEach((b) => b.addEventListener('click', () => openLb(p, +b.dataset.k, b)));
    caseEl.classList.remove('enter'); void caseEl.offsetWidth; caseEl.classList.add('enter');
    $$('.c-figs b', caseEl).forEach(countUp);
  };

  const baseTitle = document.title;
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    const m = h.match(/^projet-(.+)$/), p = m && byId[m[1]];
    if (p) {
      home.hidden = true; caseEl.hidden = false;
      renderCase(p);
      document.title = `${p.name} · Kenzo Becker`;
      scrollTo({ top: 0, behavior: 'instant' });
      caseEl.focus({ preventScroll: true });
      markNav('projets');
    } else {
      const was = !caseEl.hidden;
      caseEl.hidden = true; caseEl.innerHTML = ''; home.hidden = false;
      document.title = baseTitle;
      if (was) {
        const target = h && document.getElementById(h);
        if (target) target.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
      }
    }
  }
  addEventListener('hashchange', route);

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

  /* ---------- Démarrage ---------- */
  scene3D();
  route();
}
