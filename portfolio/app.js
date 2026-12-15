/* Portfolio Kenzo Becker — rendu, 3D et animations. Les données sont dans data.js.
   Bibliothèques facultatives : Three.js (spirale 3D), GSAP + ScrollTrigger (animations au défilement).
   Sans elles, ou si le système demande moins d'animations, le site reste complet et lisible. */
{
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const G = !reduced && window.gsap && window.ScrollTrigger ? window.gsap : null;
  if (G) { G.registerPlugin(ScrollTrigger); document.documentElement.style.scrollBehavior = 'auto'; }
  const byId = Object.fromEntries(S.projects.map((p) => [p.id, p]));
  const root = document.documentElement;

  const img = (f, w, h, alt, cls = '', eager = false, sizes = '(max-width: 860px) 90vw, 45vw') =>
    `<img class="${cls}" src="img/${f}-700.webp" srcset="img/${f}-700.webp 700w, img/${f}-1400.webp 1400w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" ${eager ? '' : 'loading="lazy"'} decoding="async">`;

  /* Découpe un texte en mots masqués (pour les révélations). */
  $$('.split-words').forEach((el) => {
    const words = el.textContent.trim().split(/ +/);
    el.innerHTML = words.map((w) => `<span class="w"><span>${esc(w)}</span></span>`).join(' ');
  });
  $$('.hero-name .split').forEach((el) => { el.innerHTML = [...el.textContent].map((c) => `<span class="ch">${esc(c)}</span>`).join(''); });

  /* ================= Accueil : spirale 3D ================= */
  const heroPicks = [
    ['scroll_up/05-scroll-up-du-scroll-a-la-creation', 1122, 1402, 'scroll-up'],
    ['kb_compagny/03-pantalon-rouge-raye-pose-a-plat', 1122, 1402, 'kb-compagny'],
    ['affaire_classee/03-la-cantiniere-face-au-jugement-1', 941, 1672, 'affaire-classee'],
    ['lacoste/01-01-couverture', 1080, 1350, 'lacoste'],
    ['kb_compagny/02-pantalon-rouge-raye-porte-coupe-droite', 1122, 1402, 'kb-compagny'],
    ['scroll_up/03-mascotte-minuton-au-chronometre-dore', 1254, 1254, 'scroll-up'],
    ['scroll_up/06-scroll-up-essayage-de-tenues-minuton', 1536, 1024, 'scroll-up'],
    ['affaire_classee/01-aide-ou-infraction', 941, 1672, 'affaire-classee'],
    ['lacoste/02-02-tracabilite', 1080, 1350, 'lacoste'],
    ['scroll_up/04-minuton-tinvite-a-tester-scroll-up', 1122, 1402, 'scroll-up'],
    ['kb_compagny/04-pantalon-tailleur-taupe-en-vue-a-plat', 1122, 1402, 'kb-compagny'],
    ['affaire_classee/07-registre-falsifie-3-800-pour-9-enfants', 941, 1672, 'affaire-classee'],
    ['etoile/03-letoile-organise-son-tournoi-33-1', 1122, 1402, 'etoile'],
    ['lacoste/04-04-actions', 1080, 1350, 'lacoste'],
    ['scroll_up/01-dessin-piano-ecriture-trois-ecrans-scroll-up', 1536, 1024, 'scroll-up'],
    ['affaire_classee/05-neuf-concepts-de-logos-autour-du-verdict', 1254, 1254, 'affaire-classee'],
    ['kb_compagny/05-pantalon-taupe-ample-sur-mocassins', 1122, 1402, 'kb-compagny'],
    ['lacoste/17-reparation-de-polos-et-seconde-main', 1536, 1024, 'lacoste']
  ];
  const hero = $('#accueil');
  const heroFallback = () => {
    const fb = $('#hero-fallback');
    const cols = [heroPicks.slice(0, 4), heroPicks.slice(4, 8), heroPicks.slice(8, 12)];
    fb.innerHTML = cols.map((c) => `<div>${c.map(([f, w, h]) => `<img src="img/${f}-700.webp" width="${w}" height="${h}" alt="" decoding="async">`).join('')}</div>`).join('');
    fb.classList.add('on');
  };
  let heroHover = null;
  const hero3D = () => {
    const T = window.THREE;
    if (!T) return heroFallback();
    const canvas = $('#gl');
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
    catch (e) { return heroFallback(); }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.outputEncoding = T.sRGBEncoding;
    const scene = new T.Scene();
    scene.fog = new T.Fog(0x09090b, 8.5, 17);
    const camera = new T.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 11.5);
    const helix = new T.Group();
    const spin = new T.Group();
    helix.add(spin);
    scene.add(helix);

    const small = innerWidth < 720;
    const list = small ? heroPicks.slice(0, 12) : heroPicks;
    const R = 3.3, H = 1.95, step = (Math.PI * 2) / 6.4, dy = 0.6;
    const loader = new T.TextureLoader();
    const back = new T.MeshBasicMaterial({ color: 0x15151b, side: T.BackSide });
    const cards = [];
    let loaded = 0, draw = null;
    const done = () => { if (++loaded === list.length) { canvas.classList.add('ready'); if (reduced && draw) draw(0); } };
    list.forEach(([f, w, h, pid], i) => {
      const pw = Math.min(H * (w / h), 2.9);
      const geo = new T.PlaneGeometry(pw, H, 24, 1);
      const pos = geo.attributes.position;
      for (let k = 0; k < pos.count; k++) {
        const a = pos.getX(k) / R;
        pos.setX(k, R * Math.sin(a));
        pos.setZ(k, R * Math.cos(a) - R);
      }
      const tex = loader.load(`img/${f}-700.webp`, done, undefined, done);
      tex.encoding = T.sRGBEncoding;
      tex.anisotropy = 4;
      const front = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex }));
      const holder = new T.Group();
      holder.add(front, new T.Mesh(geo, back));
      const a = i * step;
      holder.position.set(Math.sin(a) * R, (i - (list.length - 1) / 2) * dy, Math.cos(a) * R);
      holder.rotation.y = a;
      holder.userData = { pid, s: 1 };
      front.userData.holder = holder;
      spin.add(holder);
      cards.push(front);
    });

    // Poussière d'étoiles bleue
    const N = small ? 260 : 520;
    const pts = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 2 + Math.random() * 8, a = Math.random() * Math.PI * 2;
      pts[i * 3] = Math.cos(a) * r; pts[i * 3 + 1] = (Math.random() - 0.5) * 16; pts[i * 3 + 2] = Math.sin(a) * r - 2;
    }
    const pg = new T.BufferGeometry();
    pg.setAttribute('position', new T.BufferAttribute(pts, 3));
    const dust = new T.Points(pg, new T.PointsMaterial({ color: 0x6f86ff, size: 0.04, transparent: true, opacity: 0.85 }));
    scene.add(dust);

    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const desk = w >= 900;
      helix.position.x = desk ? 3.2 : 0.9;
      helix.userData.y0 = desk ? 0 : 2.6;
      helix.scale.setScalar(desk ? 1 : 0.62);
      if (reduced && draw) draw(0);
    };
    size();
    new ResizeObserver(size).observe(canvas);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0, nx: 0, ny: 0, in: false };
    const ray = new T.Raycaster();
    hero.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.ny = -((e.clientY - r.top) / r.height) * 2 + 1;
      mouse.tx = mouse.nx; mouse.ty = mouse.ny; mouse.in = true;
    });
    const setHover = (h) => {
      if (heroHover === h) return;
      heroHover = h;
      canvas.style.cursor = h ? 'pointer' : '';
      cursorSet(h ? byId[h.userData.pid].name : null);
    };
    hero.addEventListener('pointerleave', () => { mouse.in = false; mouse.tx = 0; mouse.ty = 0; setHover(null); });
    hero.addEventListener('click', (e) => {
      if (heroHover && !e.target.closest('a')) go('#projet-' + heroHover.userData.pid, e.clientX, e.clientY);
    });

    let t = 0, last = performance.now(), running = false, rafId = 0;
    draw = (dt) => {
      t += dt;
      const p = clamp(scrollY / hero.offsetHeight, 0, 1);
      const intro = reduced ? 1 : 1 - (1 - clamp(t / 2.4, 0, 1)) ** 3;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      spin.rotation.y = t * 0.11 + p * 2.6 + (1 - intro) * 2.2;
      helix.rotation.x = -0.08 + mouse.y * 0.12;
      helix.rotation.z = -0.14 + mouse.x * 0.06;
      helix.position.y = (helix.userData.y0 || 0) + p * 3.2 + Math.sin(t * 0.6) * 0.08;
      spin.scale.setScalar(0.72 + 0.28 * intro);
      dust.rotation.y = t * 0.02 + p;
      dust.position.y = p * 2;
      camera.position.x = mouse.x * 0.7;
      camera.position.y = mouse.y * 0.45;
      camera.lookAt(0, 0, 0);
      let hit = null;
      if (fine && mouse.in && !reduced) {
        ray.setFromCamera({ x: mouse.nx, y: mouse.ny }, camera);
        const hits = ray.intersectObjects(cards, false);
        if (hits.length) hit = hits[0].object.userData.holder;
      }
      setHover(hit);
      spin.children.forEach((hd) => {
        hd.userData.s += ((hd === hit ? 1.14 : 1) - hd.userData.s) * 0.12;
        hd.scale.setScalar(hd.userData.s);
      });
      renderer.render(scene, camera);
    };
    if (reduced) { draw(0); return; }
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      draw(dt);
      if (running) rafId = requestAnimationFrame(loop);
    };
    const start = () => { if (running) return; running = true; last = performance.now(); rafId = requestAnimationFrame(loop); };
    const stop = () => { running = false; cancelAnimationFrame(rafId); };
    let heroSeen = false;
    new IntersectionObserver(([e]) => { heroSeen = e.isIntersecting; heroSeen && !document.hidden ? start() : stop(); }).observe(hero);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : heroSeen && start()));
  };

  /* ================= Rubans qui réagissent au défilement ================= */
  const rib = (id, words, dir) => {
    const el = $(id);
    const chunk = words.map((w, i) => (i % 4 === 2 ? `<span><i>${esc(w)}</i></span>` : `<span>${esc(w)}</span>`)).join('');
    el.innerHTML = chunk + chunk;
    return { el, x: 0, dir };
  };
  const ribbons = [
    rib('#rib1', ['Compétiteur', '—', 'Autonome', '—', 'Polyvalent', '—', 'Compétiteur', '—', 'Autonome', '—', 'Polyvalent', '—'], -1),
    rib('#rib2', S.projects.flatMap((p) => [p.name, '·']).concat(S.projects.flatMap((p) => [p.name, '·'])), 1)
  ];
  if (!reduced) {
    let boost = 0, lastRY = scrollY, ribOn = false;
    addEventListener('scroll', () => { boost = clamp(boost + Math.abs(scrollY - lastRY) * 0.06, 0, 14); lastRY = scrollY; }, { passive: true });
    const tick = () => {
      ribbons.forEach((r) => {
        const half = r.el.scrollWidth / 2;
        r.x += (0.6 + boost) * r.dir;
        if (r.x <= -half) r.x += half;
        if (r.x >= 0) r.x -= half;
        r.el.style.transform = `translate3d(${r.x}px,0,0)`;
      });
      boost *= 0.92;
      if (ribOn) requestAnimationFrame(tick);
    };
    ribbons[1].x = -200;
    new IntersectionObserver(([e]) => { const was = ribOn; ribOn = e.isIntersecting; if (ribOn && !was) requestAnimationFrame(tick); }).observe($('.ribbons'));
  }

  /* ================= À propos : prisme 3D ================= */
  const prism = $('#prism'), wordText = $('#word-text'), pick = $('#word-pick');
  let wi = 0, angle = 0, autoWord = null, userPicked = false;
  pick.innerHTML = S.values.map((v, i) => `<button type="button" aria-pressed="${i === 0}" data-i="${i}">${esc(v.word)}</button>`).join('');
  const showWord = (i) => {
    angle += ((i - wi + 3) % 3) * 120;
    wi = i;
    prism.style.transform = `translateZ(calc(var(--h) * -.2887)) rotateX(${angle}deg)`;
    wordText.textContent = S.values[i].text;
    $$('button', pick).forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
  };
  pick.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    userPicked = true; clearInterval(autoWord);
    showWord(+b.dataset.i);
  });
  if (!reduced) {
    new IntersectionObserver(([e]) => {
      clearInterval(autoWord);
      if (e.isIntersecting && !userPicked) autoWord = setInterval(() => showWord((wi + 1) % 3), 2600);
    }).observe($('#a-propos'));
  }
  $('#passions').innerHTML = S.passions.map((p) => `<li>${esc(p)}</li>`).join('');

  /* ================= Parcours : frise ================= */
  const TL = S.timeline, NOW = 23.5, span = TL.to - TL.from;
  const pct = (m) => ((m - TL.from) / span) * 100;
  const ticks = [[0, '2025', 1], [3, 'avr.'], [6, 'juil.'], [9, 'oct.'], [12, '2026', 1], [15, 'avr.'], [18, 'juil.'], [21, 'oct.']];
  const MONTH_PX = (900 - 170) / span;
  let gh = `<div class="g-axis">${ticks.map(([m, l, y]) => `<span class="g-tick${y ? ' year' : ''}" style="left:${pct(m)}%">${l}</span>`).join('')}</div>`;
  TL.tracks.forEach((tr) => {
    const items = TL.items.map((it, idx) => ({ ...it, idx })).filter((it) => it.track === tr.id);
    const slots = [];
    items.forEach((it) => {
      const end = it.end ?? NOW;
      const eff = Math.max(end, it.start + (it.title.length * 7.6 + 30) / MONTH_PX);
      let s = slots.findIndex((l) => l <= it.start);
      if (s === -1) { s = slots.length; slots.push(0); }
      slots[s] = eff + 0.3; it.slot = s;
    });
    gh += `<div class="g-row"><div class="g-label">${esc(tr.label)}</div><div class="g-lane" style="height:${Math.max(92, slots.length * 48 + 12)}px">` +
      items.map((it) => {
        const end = it.end ?? NOW;
        const cls = [it.end == null ? 'ongoing' : '', it.status === 'Reporté' ? 'postponed' : ''].join(' ');
        return `<button type="button" class="g-bar ${cls}" data-i="${it.idx}" aria-pressed="false" style="left:${pct(it.start)}%;width:${pct(end) - pct(it.start)}%;min-width:max-content;top:${6 + it.slot * 48}px">${esc(it.title)}</button>`;
      }).join('') + `</div></div>`;
  });
  gh += `<div class="g-future" style="left:calc(var(--lab) + (100% - var(--lab)) * ${pct(NOW) / 100})"></div>`;
  gh += `<div class="g-now" style="left:calc(var(--lab) + (100% - var(--lab)) * ${pct(NOW) / 100})"><span>Aujourd’hui</span></div>`;
  const gantt = $('#gantt');
  gantt.innerHTML = gh;
  const detail = $('#tl-detail');
  const showItem = (i) => {
    const it = TL.items[i];
    detail.innerHTML = `<div class="d-side"><span class="d-date">${esc(it.date)}</span><span class="status${it.status === 'Reporté' ? ' warn' : ''}">${esc(it.status)}</span></div>
      <div><h3>${esc(it.title)}</h3><p style="margin-top:10px;max-width:62ch">${esc(it.text)}</p>
      ${it.project ? `<p style="margin-top:12px"><a class="d-link" href="#projet-${it.project}">Voir l’étude de cas →</a></p>` : ''}</div>`;
    $$('.g-bar', gantt).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
  };
  gantt.addEventListener('click', (e) => { const b = e.target.closest('.g-bar'); if (b) showItem(+b.dataset.i); });
  showItem(2);
  $('#tl-next').textContent = TL.next;

  /* ================= Projets : panneaux 3D ================= */
  $('#proj-index').innerHTML = S.projects.map((p) => `<li><a href="#projet-${p.id}" style="--c:${p.theme.bg}"><i></i>${esc(p.name)}</a></li>`).join('');
  const flowHTML = (p) => `<div class="flow">
      <div class="flow-col before"><h4>Aujourd’hui</h4><ol>${p.process.before.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
      <div class="flow-col after"><h4>Avec l’automatisation</h4><ol>${p.process.after.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
    </div><p class="flow-note">${esc(p.process.note)}</p>`;
  $('#htrack').innerHTML = S.projects.map((p) => {
    const t = p.theme, f = p.figures[0];
    let art;
    if (p.gallery.length >= 3) {
      const [a, b, c] = p.gallery;
      art = `<div class="stage" data-tilt=".stage-in" data-cursor="Ouvrir" data-href="#projet-${p.id}"><div class="stage-rot"><div class="stage-in">
        <div class="l l1">${img(a[0], a[1], a[2], a[3])}</div><div class="l l2">${img(b[0], b[1], b[2], b[3])}</div><div class="l l3">${img(c[0], c[1], c[2], c[3])}</div>
      </div></div></div>`;
    } else {
      art = `<div class="stage" data-tilt=".stage-in"><div class="stage-rot"><div class="stage-in free">${flowHTML(p)}</div></div></div>`;
    }
    return `<article class="panel" id="p-${p.id}" style="--pb:${t.bg};--pi:${t.ink};--pa:${t.accent}" aria-labelledby="pn-${p.id}">
      <span class="panel-ghost" aria-hidden="true">${esc(p.name)}</span>
      <div class="panel-in">
        <div class="panel-text">
          <p class="proj-role">${esc(p.role)} · ${esc(p.meta[0])}</p>
          <h3 class="proj-name" id="pn-${p.id}">${esc(p.name)}</h3>
          <p class="proj-tag">${esc(p.tagline)}</p>
          <p class="proj-teaser">${esc(p.teaser)}</p>
          <p class="proj-fig"><b>${esc(f.value)}${f.unit ? ' ' + esc(f.unit) : ''}</b><span>${esc(f.label)}</span></p>
          <a class="proj-cta magnet" href="#projet-${p.id}">Voir l’étude de cas <span aria-hidden="true">→</span></a>
        </div>
        ${art}
      </div>
    </article>`;
  }).join('');
  $$('.stage[data-href]').forEach((s) => s.addEventListener('click', (e) => go(s.dataset.href, e.clientX, e.clientY)));

  /* ================= Compétences : constellation ================= */
  const short = { gestion: 'Gestion', marketing: 'Marketing', projet: 'Gestion de projet', ia: 'IA', com: 'Communication', entrepreneuriat: 'Entrepreneuriat' };
  const C = 300, RD = 250, RP = 138;
  const pos = (i, n, r, off = -90) => { const a = ((off + (360 / n) * i) * Math.PI) / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  const dP = S.skills.map((_, i) => pos(i, S.skills.length, RD));
  const pP = Object.fromEntries(S.projects.map((p, i) => [p.id, pos(i, S.projects.length, RP, -60)]));
  let svg = `<svg viewBox="-170 -50 940 700" role="presentation"><circle class="orbit" cx="${C}" cy="${C}" r="${RD}"/><circle class="orbit o2" cx="${C}" cy="${C}" r="${RP}"/>`;
  S.skills.forEach((s, i) => s.projects.forEach((pid) => {
    svg += `<line class="link" data-d="${s.id}" x1="${dP[i][0]}" y1="${dP[i][1]}" x2="${pP[pid][0]}" y2="${pP[pid][1]}"/>`;
  }));
  svg += `<circle class="core-halo" cx="${C}" cy="${C}" r="56"/><circle class="core" cx="${C}" cy="${C}" r="56"/><text class="core-t" x="${C}" y="${C + 12}" text-anchor="middle">KB</text>`;
  S.projects.forEach((p) => {
    const [x, y] = pP[p.id];
    svg += `<g class="pro" data-p="${p.id}"><circle cx="${x}" cy="${y}" r="17" fill="${p.theme.bg}" stroke="#09090B" stroke-width="1.5"/><text x="${x}" y="${y > C ? y + 42 : y - 28}" text-anchor="middle" paint-order="stroke" stroke="#F5F5F2" stroke-width="5">${esc(p.name)}</text></g>`;
  });
  S.skills.forEach((s, i) => {
    const [x, y] = dP[i];
    const anchor = x > C + 20 ? 'start' : x < C - 20 ? 'end' : 'middle';
    const dx = anchor === 'start' ? 28 : anchor === 'end' ? -28 : 0;
    const dy = anchor === 'middle' ? (y < C ? -32 : 46) : 9;
    svg += `<g class="dom" data-d="${s.id}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="19"/><text x="${x + dx}" y="${y + dy}" text-anchor="${anchor}">${esc(short[s.id])}</text></g>`;
  });
  const constel = $('#constel');
  constel.innerHTML = svg + '</svg>';
  const filter = $('#comp-filter');
  filter.innerHTML = `<button type="button" data-d="" aria-pressed="true">Tous</button>` + S.skills.map((s) => `<button type="button" data-d="${s.id}" aria-pressed="false">${esc(short[s.id])}</button>`).join('');
  $('#comp-items').innerHTML = S.skills.map((s) => `<li data-d="${s.id}"><h3>${esc(s.name)}</h3><p>${esc(s.items)}</p>
      <div class="links">${s.projects.map((pid) => `<a href="#projet-${pid}" style="--c:${byId[pid].theme.bg}"><i></i>${esc(byId[pid].name)}</a>`).join('')}</div></li>`).join('');
  const highlight = (d) => {
    const on = new Set(d ? S.skills.find((s) => s.id === d).projects : []);
    $$('.link', constel).forEach((l) => l.classList.toggle('on', l.dataset.d === d));
    $$('.dom', constel).forEach((g) => g.classList.toggle('on', g.dataset.d === d));
    $$('.pro', constel).forEach((g) => g.classList.toggle('dim', !!d && !on.has(g.dataset.p)));
  };
  const setDomain = (d) => {
    $$('button', filter).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.d === d)));
    $$('#comp-items li').forEach((li) => li.classList.toggle('off', !!d && li.dataset.d !== d));
    highlight(d);
    if (G) ScrollTrigger.refresh();
  };
  filter.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setDomain(b.dataset.d); });
  constel.addEventListener('click', (e) => { const g = e.target.closest('.dom'); if (g) setDomain(g.dataset.d); });
  constel.addEventListener('mouseover', (e) => { const g = e.target.closest('.dom'); if (g) highlight(g.dataset.d); });
  constel.addEventListener('mouseleave', () => highlight($('button[aria-pressed="true"]', filter).dataset.d));
  $('#constel-wrap').dataset.tilt = '.constel';
  $('#tools').innerHTML = S.tools.map((t) => `<li>${esc(t)}</li>`).join('');
  $('#soft').innerHTML = S.softSkills.map((t) => `<li>${esc(t)}</li>`).join('');

  /* ================= Ambitions, finale, contact ================= */
  const laneName = { bank: 'Banque', ent: 'Entrepreneuriat', both: 'Banque et entrepreneuriat' };
  $('#climb').innerHTML = S.ambitions.map((a) => `<li data-tilt=""><h3>${esc(a.when)}</h3><ul>${a.steps.map(([t, l]) =>
    `<li><span class="lane-dot ${l}" role="img" aria-label="${laneName[l]}"></span>${esc(t)}</li>`).join('')}</ul></li>`).join('');
  $$('#finale .fl').forEach((el) => { el.innerHTML = el.textContent.trim().split(/ +/).map((w) => `<span class="fw">${esc(w)}</span>`).join(' '); });
  const c = S.contact, links = [];
  if (c.linkedin) links.push(`<li><a class="magnet" href="${esc(c.linkedin)}" rel="noopener" target="_blank">LinkedIn</a></li>`);
  if (c.email) links.push(`<li><a class="magnet" href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>`);
  if (c.cv) links.push(`<li><a class="magnet" href="${esc(c.cv)}" target="_blank" rel="noopener">Mon CV</a></li>`);
  if (c.cvVideo) links.push(`<li><a class="magnet" href="${esc(c.cvVideo)}" target="_blank" rel="noopener">Mon CV vidéo</a></li>`);
  $('#contact-links').innerHTML = links.join('');

  /* ================= Curseur, aimants, inclinaison 3D ================= */
  const cur = $('#cursor'), curLabel = $('#cursor-label');
  let cx = -100, cy = -100, px = -100, py = -100, forced = null;
  function cursorSet(label) {
    forced = label;
    if (!fine) return;
    cur.classList.toggle('big', !!label);
    curLabel.textContent = label || '';
  }
  if (fine && !reduced) {
    addEventListener('pointermove', (e) => {
      cx = e.clientX; cy = e.clientY; cur.classList.add('on');
      if (forced) return;
      const t = e.target.closest('[data-cursor]');
      cur.classList.toggle('big', !!t);
      curLabel.textContent = t ? t.dataset.cursor : '';
    }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('on'));
    const follow = () => {
      px += (cx - px) * 0.2; py += (cy - py) * 0.2;
      cur.style.transform = `translate3d(${px}px,${py}px,0)`;
      requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);

    document.addEventListener('pointermove', (e) => {
      const m = e.target.closest('.magnet');
      $$('.magnet.pull').forEach((x) => { if (x !== m) { x.classList.remove('pull'); x.style.transform = ''; } });
      if (!m) return;
      const r = m.getBoundingClientRect();
      m.classList.add('pull');
      m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    }, { passive: true });

    document.addEventListener('pointermove', (e) => {
      const host = e.target.closest('[data-tilt]');
      $$('[data-tilt].tilting').forEach((h) => {
        if (h === host) return;
        h.classList.remove('tilting');
        const tt = h.dataset.tilt ? $(h.dataset.tilt, h) : h;
        tt.style.removeProperty('--rx'); tt.style.removeProperty('--ry');
      });
      if (!host) return;
      const target = host.dataset.tilt ? $(host.dataset.tilt, host) : host;
      if (!target) return;
      host.classList.add('tilting');
      const r = host.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      target.style.setProperty('--rx', `${(0.5 - y) * 16}deg`);
      target.style.setProperty('--ry', `${(x - 0.5) * 22}deg`);
      $$('.l', target).forEach((l) => { l.style.setProperty('--gx', `${x * 100}%`); l.style.setProperty('--gy', `${y * 100}%`); });
    }, { passive: true });
  }

  /* ================= Barre de progression et navigation ================= */
  const nav = $('#nav'), bar = $('#progress');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle('solid', y > 40 || !$('#case').hidden);
    if (y > 400 && y > lastY + 2) nav.classList.add('away');
    else if (y < lastY - 2 || y <= 400) nav.classList.remove('away');
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('away'));
  const navLinks = $$('.nav nav a');
  const sectionObs = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) navLinks.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id ? 'true' : 'false'));
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['a-propos', 'parcours', 'projets', 'competences', 'ambitions', 'contact'].forEach((id) => sectionObs.observe($('#' + id)));

  /* ================= Animations au défilement (GSAP) ================= */
  const homeAnims = () => {
    if (!G) return;
    G.from('.hero-name .ch', { yPercent: 115, rotate: 6, duration: 1.3, ease: 'expo.out', stagger: 0.05, delay: 0.25 });
    G.from(['.hero-kicker', '.hero-claim', '.hero-status', '.hero-cta', '.hero-hint', '.hero-down'], { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09, delay: 0.7 });
    G.to('#hero-in', { yPercent: -14, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    $$('#home .split-words').forEach((el) => G.from($$('.w > span', el), { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.035, scrollTrigger: { trigger: el, start: 'top 88%' } }));
    $$('#home .reveal').forEach((el) => G.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } }));
    G.from('.passions li', { scale: 0.4, opacity: 0, rotate: -12, duration: 0.9, ease: 'back.out(2)', stagger: 0.08, scrollTrigger: { trigger: '.passions', start: 'top 92%' } });
    G.from('.prism-wrap', { rotateX: -80, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.prism-wrap', start: 'top 88%' } });
    G.from('.g-bar', { scaleX: 0, transformOrigin: '0 50%', duration: 1.2, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '#gantt', start: 'top 85%' } });
    G.from('.g-now', { scaleY: 0, transformOrigin: '50% 0', duration: 1.2, ease: 'expo.out', delay: 0.4, scrollTrigger: { trigger: '#gantt', start: 'top 85%' } });
    G.from('#constel .dom, #constel .pro', { scale: 0, transformOrigin: '50% 50%', duration: 0.8, ease: 'back.out(2.2)', stagger: 0.05, scrollTrigger: { trigger: '#constel', start: 'top 82%' } });
    G.from('#constel .link', { opacity: 0, duration: 1, stagger: 0.02, scrollTrigger: { trigger: '#constel', start: 'top 82%' } });
    G.from('#comp-items li', { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '#comp-items', start: 'top 88%' } });
    G.from('.tags li', { y: 20, opacity: 0, duration: 0.6, stagger: 0.03, scrollTrigger: { trigger: '.tags', start: 'top 92%' } });
    G.from('#climb > li', { y: 120, rotateX: -35, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.15, scrollTrigger: { trigger: '#climb', start: 'top 88%' } });
    const path = $('#climb-path'), len = path.getTotalLength();
    G.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.climb-wrap', start: 'top 85%', end: 'bottom 55%', scrub: true } });
    G.fromTo('#finale .fw', { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '#finale', start: 'top 80%', end: 'bottom 60%', scrub: true } });
    G.fromTo('.contact-orb', { rotate: -30, scale: 0.8 }, { rotate: 30, scale: 1.05, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom top', scrub: true } });

    // Projets : défilement horizontal en 3D sur grand écran
    const mm = G.matchMedia();
    mm.add('(min-width: 900px)', () => {
      root.classList.add('hz');
      const track = $('#htrack');
      const dist = () => track.scrollWidth - innerWidth;
      const tween = G.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#hscroll', pin: true, scrub: 0.9, end: () => '+=' + dist(), invalidateOnRefresh: true } });
      $$('.panel').forEach((p, i) => {
        const st = { trigger: p, containerAnimation: tween, scrub: true };
        G.fromTo($('.panel-ghost', p), { xPercent: 15 }, { xPercent: -35, ease: 'none', scrollTrigger: { ...st, start: 'left right', end: 'right left' } });
        const rot = $('.stage-rot', p);
        if (i > 0) {
          G.fromTo(rot, { rotateY: -38, rotateX: 8, z: -260 }, { rotateY: 0, rotateX: 0, z: 0, ease: 'none', scrollTrigger: { ...st, start: 'left right', end: 'left left' } });
          G.fromTo($('.panel-text', p), { x: 160, opacity: 0.2 }, { x: 0, opacity: 1, ease: 'none', scrollTrigger: { ...st, start: 'left right', end: 'left 20%' } });
        }
        G.fromTo(rot, { rotateY: 0 }, { rotateY: 32, z: -200, immediateRender: false, ease: 'none', scrollTrigger: { ...st, start: 'left left', end: 'right left' } });
      });
      return () => root.classList.remove('hz');
    });
    mm.add('(max-width: 899px)', () => {
      $$('.panel').forEach((p) => G.from($('.stage-rot', p), { rotateY: -30, rotateX: 10, opacity: 0, transformPerspective: 1200, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 75%' } }));
    });
  };

  /* ================= Transitions entre les vues ================= */
  const wipe = $('#wipe');
  let busy = false;
  function go(hash, x = innerWidth / 2, y = innerHeight / 2) {
    if (reduced || busy || !wipe.animate) { location.hash = hash; return; }
    const m = hash.match(/^#projet-(.+)$/);
    const color = m && byId[m[1]] ? byId[m[1]].theme.bg : '#09090B';
    busy = true;
    wipe.style.background = color;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const a = wipe.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)` }], { duration: 650, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
    a.onfinish = () => {
      if (location.hash === hash) route(); else location.hash = hash;
      setTimeout(() => {
        const b = wipe.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: 750, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
        b.onfinish = () => { a.cancel(); b.cancel(); busy = false; };
      }, 60);
    };
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const h = a.getAttribute('href');
    const toCase = /^#projet-/.test(h);
    const fromCase = !$('#case').hidden;
    if (toCase || fromCase) { e.preventDefault(); go(h, e.clientX || innerWidth / 2, e.clientY || innerHeight / 2); return; }
    // Défilement doux géré ici : le « scroll-behavior: smooth » du CSS perturbe le calcul des sections épinglées.
    const target = h.length > 1 && document.getElementById(h.slice(1));
    if (G && target && !a.classList.contains('skip')) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
      history.pushState(null, '', h);
    }
  });

  /* ================= Étude de cas ================= */
  const home = $('#home'), caseEl = $('#case');
  let caseCtx = null;
  const countUp = (el) => {
    const m = el.dataset.v.match(/^(≈ )?(\d[\d\s ]*)$/);
    if (!m || reduced) return;
    const n = parseInt(m[2].replace(/\D/g, ''), 10), pre = m[1] || '';
    const t0 = performance.now(), D = 1600;
    const step = (now) => {
      const k = clamp((now - t0) / D, 0, 1), e = 1 - (1 - k) ** 4;
      el.firstChild.nodeValue = pre + Math.round(n * e).toLocaleString('fr-FR');
      if (k < 1) requestAnimationFrame(step); else el.firstChild.nodeValue = el.dataset.v;
    };
    requestAnimationFrame(step);
  };
  const coverflow = (p) => {
    const flow = $('.coverflow', caseEl); if (!flow) return;
    const items = $$('button', flow), cap = $('.gal-cap', caseEl);
    let cur = -1, raf = 0;
    const update = () => {
      raf = 0;
      // Positions de mise en page (sans les transformations 3D) pour un centrage exact.
      const mid = flow.scrollLeft + flow.clientWidth / 2;
      let best = 0, bd = 1e9;
      items.forEach((b, i) => {
        const d = (b.offsetLeft + b.offsetWidth / 2 - mid) / b.offsetWidth;
        if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
        const ad = Math.min(Math.abs(d), 3);
        if (!reduced) {
          b.firstElementChild.style.transform = `rotateY(${clamp(-d * 40, -60, 60)}deg) translateZ(${-ad * 150}px) scale(${1 - Math.min(ad, 2) * 0.06})`;
          b.firstElementChild.style.opacity = String(1 - Math.min(ad, 2.5) * 0.25);
        }
        b.style.zIndex = String(100 - Math.round(ad * 10));
      });
      if (best !== cur) { cur = best; cap.textContent = `${p.gallery[cur][3]} · ${cur + 1} / ${items.length}`; }
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(update); };
    flow.addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    const goTo = (i) => { const b = items[clamp(i, 0, items.length - 1)]; flow.scrollTo({ left: b.offsetLeft - (flow.clientWidth - b.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' }); };
    items.forEach((b, i) => b.addEventListener('click', () => (i === cur ? openLb(p, i, b) : goTo(i))));
    $('.gal-prev', caseEl).addEventListener('click', () => goTo(cur - 1));
    $('.gal-next', caseEl).addEventListener('click', () => goTo(cur + 1));
    flow.addEventListener('keydown', (e) => {
      if (e.target !== flow) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(cur - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(cur + 1); }
    });
    update();
  };

  const renderCase = (p) => {
    const t = p.theme, i = S.projects.indexOf(p);
    const prev = S.projects[(i - 1 + S.projects.length) % S.projects.length];
    const next = S.projects[(i + 1) % S.projects.length];
    caseEl.style.cssText = `--pb:${t.bg};--pi:${t.ink};--pa:${t.accent};--ps:${t.soft}`;
    const g = p.gallery;
    const extras = [];
    if (p.progress) {
      const v = Math.round((p.progress.now / p.progress.goal) * 100);
      extras.push(`<div class="extra reveal"><h3>Vers 10 000 abonnés</h3><div class="bar-row"><div class="lab"><span>${p.progress.now.toLocaleString('fr-FR')} abonnés (déclaré)</span><span>${v} %</span></div><div class="bar-track"><div class="bar-fill" style="width:${v}%"></div></div></div><p class="xnote">${esc(p.progress.label)}</p></div>`);
    }
    if (p.bars) extras.push(`<div class="extra reveal"><h3>${esc(p.bars.title)}</h3>${p.bars.rows.map(([l, v]) => `<div class="bar-row"><div class="lab"><span>${esc(l)}</span><span>${String(v).replace('.', ',')} %</span></div><div class="bar-track"><div class="bar-fill" style="width:${v}%"></div></div></div>`).join('')}<p class="xnote">${esc(p.bars.note)}</p></div>`);
    if (p.process && g.length) extras.push(`<div class="extra reveal"><h3>${esc(p.process.title)}</h3>${flowHTML(p)}</div>`);
    const heroArt = g.length >= 3
      ? `<div class="stack3d" data-tilt=".stack3d-in"><div class="stack3d-in">
          <div class="s s1">${img(g[1][0], g[1][1], g[1][2], '', '', true)}</div><div class="s s2">${img(g[2][0], g[2][1], g[2][2], '', '', true)}</div>
          <div class="s s0">${img(g[0][0], g[0][1], g[0][2], g[0][3], '', true)}</div></div></div>`
      : p.process ? `<div class="stack3d" data-tilt=".stack3d-in"><div class="stack3d-in" style="aspect-ratio:auto">${flowHTML(p)}</div></div>` : '';
    const nextCover = next.gallery[0];
    caseEl.innerHTML = `
      <header class="case-hero">
        <div class="case-hero-in">
          <div>
            <a class="back" href="#projets"><span aria-hidden="true">←</span> Tous les projets</a>
            <h1 id="case-title" aria-label="${esc(p.name)}">${p.name.split(' ').map((w) => `<span class="wd" aria-hidden="true">${[...w].map((ch) => `<span class="ch">${esc(ch)}</span>`).join('')}</span>`).join(' ')}</h1>
            <p class="case-tag">${esc(p.tagline)}</p>
            <ul class="case-meta"><li>${esc(p.role)}</li>${p.meta.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
          </div>
          ${heroArt}
        </div>
      </header>
      <section class="case-figs" aria-label="Chiffres clés">
        <ul>${p.figures.map((f) => `<li><b data-v="${esc(f.value)}">${esc(f.value)}${f.unit ? `<small>${esc(f.unit)}</small>` : ''}</b><span>${esc(f.label)}</span></li>`).join('')}</ul>
        ${p.figuresNote ? `<p class="fnote">${esc(p.figuresNote)}</p>` : ''}
      </section>
      <div class="case-body">
        <div class="case-body-in">
          <aside class="case-aside"><h2>Compétences mobilisées</h2><ul>${p.skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></aside>
          <div>
            ${p.disclaimer ? `<p class="disclaimer">${esc(p.disclaimer)}</p>` : ''}
            ${p.sections.map((s) => `<section class="case-sec reveal"><h2>${esc(s.h)}</h2>${(s.p || []).map((x) => `<p>${esc(x)}</p>`).join('')}${s.list ? `<ul>${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</section>`).join('')}
            ${extras.join('')}
          </div>
        </div>
      </div>
      ${g.length ? `<section class="gallery" aria-labelledby="gal-t">
        <div class="gallery-head"><div><h2 id="gal-t">Les visuels</h2>${p.galleryNote ? `<p class="gnote">${esc(p.galleryNote)}</p>` : ''}</div>
          <div class="gal-ctrl"><button type="button" class="gal-prev" aria-label="Visuel précédent">←</button><button type="button" class="gal-next" aria-label="Visuel suivant">→</button></div></div>
        <div class="coverflow" tabindex="0" role="group" aria-label="Carrousel des visuels : flèches gauche et droite pour naviguer">${g.map((x, k) => `<button type="button" data-cursor="Agrandir" aria-label="Agrandir : ${esc(x[3])}">${img(x[0], x[1], x[2], x[3], '', k < 3, '(max-width: 600px) 70vw, 340px')}</button>`).join('')}</div>
        <p class="gal-cap" aria-live="polite"></p>
      </section>` : ''}
      <a class="case-next" href="#projet-${next.id}" style="--c:${next.theme.bg};--t:${next.theme.ink}" data-cursor="Suivant">
        <small>Projet suivant →</small><strong>${esc(next.name)}</strong>
        ${nextCover ? img(nextCover[0], nextCover[1], nextCover[2], '', '', false, '300px') : ''}
      </a>
      <nav class="case-prev-all" aria-label="Autres projets"><a href="#projet-${prev.id}">← ${esc(prev.name)}</a><a href="#projets">Tous les projets</a></nav>`;
    caseEl.setAttribute('aria-labelledby', 'case-title');
    coverflow(p);
    const figObs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { countUp(e.target); figObs.unobserve(e.target); } }), { threshold: 0.6 });
    $$('.case-figs b', caseEl).forEach((b) => figObs.observe(b));
    if (G) {
      caseCtx = G.context(() => {
        G.from($$('h1 .ch', caseEl), { yPercent: 115, duration: 1.2, ease: 'expo.out', stagger: 0.035, delay: 0.35 });
        G.from([$('.case-tag', caseEl), ...$$('.case-meta li', caseEl), $('.back', caseEl)], { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.05, delay: 0.6 });
        const st = $('.stack3d', caseEl);
        if (st) G.from(st, { rotateY: -70, rotateX: 20, z: -400, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.4, transformPerspective: 1300 });
        $$('.reveal', caseEl).forEach((el) => G.from(el, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } }));
        $$('.bar-fill', caseEl).forEach((el) => G.from(el, { scaleX: 0, transformOrigin: '0 50%', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 95%' } }));
        const gal = $('.gallery h2', caseEl);
        if (gal) G.from(gal, { yPercent: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: gal, start: 'top 92%' } });
        G.from($('.case-next strong', caseEl), { xPercent: -12, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: $('.case-next', caseEl), start: 'top 88%' } });
      }, caseEl);
    }
  };

  const baseTitle = document.title;
  let homeReady = false;
  const route = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    const m = h.match(/^projet-(.+)$/);
    const p = m && byId[m[1]];
    if (caseCtx) { caseCtx.revert(); caseCtx = null; }
    if (p) {
      home.hidden = true; caseEl.hidden = false;
      renderCase(p);
      document.title = `${p.name} — Kenzo Becker`;
      scrollTo({ top: 0, behavior: 'instant' });
      caseEl.focus({ preventScroll: true });
      if (G) ScrollTrigger.refresh();
    } else {
      const wasCase = !caseEl.hidden;
      caseEl.hidden = true; home.hidden = false; caseEl.innerHTML = '';
      document.title = baseTitle;
      if (!homeReady) { homeReady = true; homeAnims(); }
      if (G) ScrollTrigger.refresh();
      if (wasCase) {
        const target = h && document.getElementById(h);
        if (target) target.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
      }
    }
    onScroll();
  };
  addEventListener('hashchange', route);

  /* ================= Visionneuse ================= */
  const lb = $('#lightbox'), lbImg = $('#lb-img'), lbCap = $('#lb-cap');
  let lbP = null, lbK = 0, lbFrom = null;
  const lbShow = (k) => {
    const n = lbP.gallery.length; lbK = (k + n) % n;
    const g = lbP.gallery[lbK];
    lbImg.src = `img/${g[0]}-1400.webp`; lbImg.width = g[1]; lbImg.height = g[2]; lbImg.alt = g[3];
    lbCap.textContent = `${g[3]} · ${lbK + 1} / ${n}`;
    if (!reduced && lbImg.animate) lbImg.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.16,1,.3,1)' });
  };
  function openLb(p, k, from) { lbP = p; lbFrom = from; lbShow(k); lb.showModal(); }
  lb.addEventListener('close', () => lbFrom?.focus());
  $('#lb-close').addEventListener('click', () => lb.close());
  $('#lb-prev').addEventListener('click', () => lbShow(lbK - 1));
  $('#lb-next').addEventListener('click', () => lbShow(lbK + 1));
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); lbShow(lbK - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); lbShow(lbK + 1); }
  });
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  let sx = null;
  lb.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  lb.addEventListener('pointerup', (e) => {
    if (sx == null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50 && e.pointerType !== 'mouse') lbShow(lbK + (dx < 0 ? 1 : -1));
  });

  /* ================= Démarrage ================= */
  hero3D();
  route();
  if (G && wipe.animate && !location.hash.startsWith('#projet-')) {
    wipe.style.background = '#3557FF';
    wipe.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 900, easing: 'cubic-bezier(.7,0,.3,1)', delay: 80, fill: 'backwards' });
  }
  addEventListener('load', () => G && ScrollTrigger.refresh());
}
