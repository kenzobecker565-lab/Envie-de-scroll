/* Portfolio Kenzo Becker — rendu et interactions. Les données sont dans data.js. */
{
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byId = Object.fromEntries(S.projects.map((p) => [p.id, p]));

  /* Image : deux tailles en WebP, dimensions réservées. */
  const img = (f, w, h, alt, cls = '', eager = false) =>
    `<img class="${cls}" src="img/${f}-700.webp" srcset="img/${f}-700.webp 700w, img/${f}-1400.webp 1400w" sizes="(max-width: 860px) 90vw, 45vw" width="${w}" height="${h}" alt="${esc(alt)}" ${eager ? '' : 'loading="lazy"'} decoding="async">`;
  const gal = (p, i) => p.gallery[i];

  /* ---------- Accueil : mur de visuels qui défile ---------- */
  const wallPicks = [
    ['scroll_up/05-scroll-up-du-scroll-a-la-creation', 'etoile/02-affiche-3x3-etoile', 'lacoste/01-01-couverture', 'kb_compagny/02-pantalon-rouge-raye-porte-coupe-droite'],
    ['affaire_classee/03-la-cantiniere-face-au-jugement-1', 'scroll_up/03-mascotte-minuton-au-chronometre-dore', 'etoile/04-tournoi-3x3-a-charleville-mezieres', 'lacoste/02-02-tracabilite'],
    ['scroll_up/04-minuton-tinvite-a-tester-scroll-up', 'kb_compagny/04-pantalon-tailleur-taupe-en-vue-a-plat', 'affaire_classee/07-registre-falsifie-3-800-pour-9-enfants', 'etoile/03-letoile-organise-son-tournoi-33-1']
  ];
  $('#wall').innerHTML = wallPicks.map((col) => {
    const imgs = col.map((f) => `<img src="img/${f}-700.webp" alt="" width="700" height="875" decoding="async">`).join('');
    return `<div class="wall-col">${imgs}${imgs}</div>`;
  }).join('');

  /* ---------- Navigation : fond au défilement, section active ---------- */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 40 || !$('#case').hidden);
  addEventListener('scroll', onScroll, { passive: true });
  const navLinks = $$('.nav nav a');
  const sectionObs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      navLinks.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id ? 'true' : 'false'));
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['a-propos', 'parcours', 'projets', 'competences', 'ambitions', 'contact'].forEach((id) => sectionObs.observe($('#' + id)));

  /* ---------- À propos : trois mots ---------- */
  const word = $('#word'), wordText = $('#word-text'), pick = $('#word-pick');
  let wi = 0, wordTimer = null;
  pick.innerHTML = S.values.map((v, i) => `<button type="button" aria-pressed="${i === 0}" data-i="${i}">${esc(v.word)}</button>`).join('');
  const showWord = (i) => {
    wi = i;
    word.textContent = S.values[i].word;
    wordText.textContent = S.values[i].text;
    word.classList.remove('swap'); void word.offsetWidth; word.classList.add('swap');
    $$('button', pick).forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
  };
  pick.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    clearInterval(wordTimer); wordTimer = null;
    showWord(+b.dataset.i);
  });
  if (!reduced) {
    const aboutObs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !wordTimer && wordTimer !== false) wordTimer = setInterval(() => showWord((wi + 1) % S.values.length), 2800);
      if (!e.isIntersecting && wordTimer) { clearInterval(wordTimer); wordTimer = null; }
    });
    aboutObs.observe($('#a-propos'));
    pick.addEventListener('click', () => { wordTimer = false; aboutObs.disconnect(); });
  }
  $('#passions').innerHTML = S.passions.map((p) => `<li>${esc(p)}</li>`).join('');

  /* ---------- Parcours : frise en pistes ---------- */
  const T = S.timeline;
  const NOW = 23.5; // mi-décembre 2026
  const span = T.to - T.from;
  const pct = (m) => ((m - T.from) / span) * 100;
  const ticks = [[0, '2025', 1], [3, 'avr.'], [6, 'juil.'], [9, 'oct.'], [12, '2026', 1], [15, 'avr.'], [18, 'juil.'], [21, 'oct.']];
  const MONTH_PX = (900 - 170) / span; // largeur utile approximative à la largeur minimale
  let html = `<div class="g-axis">${ticks.map(([m, l, y]) => `<span class="g-tick${y ? ' year' : ''}" style="left:${pct(m)}%">${l}</span>`).join('')}</div>`;
  T.tracks.forEach((tr) => {
    const items = T.items.map((it, idx) => ({ ...it, idx })).filter((it) => it.track === tr.id);
    const slots = [];
    items.forEach((it) => {
      const end = it.end ?? NOW;
      const effEnd = Math.max(end, it.start + (it.title.length * 7.6 + 30) / MONTH_PX);
      let s = slots.findIndex((last) => last <= it.start);
      if (s === -1) { s = slots.length; slots.push(0); }
      slots[s] = effEnd + 0.3;
      it.slot = s;
    });
    const h = Math.max(92, slots.length * 48 + 12);
    html += `<div class="g-row"><div class="g-label">${esc(tr.label)}</div><div class="g-lane" style="height:${h}px">` +
      items.map((it) => {
        const end = it.end ?? NOW;
        const cls = [it.end == null ? 'ongoing' : '', it.status === 'Reporté' ? 'postponed' : ''].join(' ');
        return `<button type="button" class="g-bar ${cls}" data-i="${it.idx}" aria-pressed="false" style="left:${pct(it.start)}%;width:${pct(end) - pct(it.start)}%;min-width:max-content;top:${6 + it.slot * 48}px">${esc(it.title)}</button>`;
      }).join('') +
      `</div></div>`;
  });
  html += `<div class="g-future" style="left:calc(var(--lab) + (100% - var(--lab)) * ${pct(NOW) / 100})"></div>`;
  html += `<div class="g-now" style="left:calc(var(--lab) + (100% - var(--lab)) * ${pct(NOW) / 100})"><span>Aujourd’hui</span></div>`;
  const gantt = $('#gantt');
  gantt.innerHTML = html;
  const detail = $('#tl-detail');
  const showItem = (i) => {
    const it = T.items[i];
    const warn = it.status === 'Reporté';
    detail.innerHTML = `<div class="d-side"><span class="d-date">${esc(it.date)}</span><span class="status${warn ? ' warn' : ''}">${esc(it.status)}</span></div>
      <div><h3>${esc(it.title)}</h3><p style="margin-top:10px;max-width:62ch">${esc(it.text)}</p>
      ${it.project ? `<p style="margin-top:12px"><a class="d-link" href="#projet-${it.project}">Voir l’étude de cas →</a></p>` : ''}</div>`;
    $$('.g-bar', gantt).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
  };
  gantt.addEventListener('click', (e) => { const b = e.target.closest('.g-bar'); if (b) showItem(+b.dataset.i); });
  showItem(2);
  $('#tl-next').textContent = T.next;

  /* ---------- Projets : un univers par projet ---------- */
  $('#proj-index').innerHTML = S.projects.map((p) => `<li><a href="#projet-${p.id}" style="--c:${p.theme.bg}"><i></i>${esc(p.name)}</a></li>`).join('');
  const flowHTML = (p) => `<div class="flow">
      <div class="flow-col before"><h4>Aujourd’hui</h4><ol>${p.process.before.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
      <div class="flow-col after"><h4>Avec l’automatisation</h4><ol>${p.process.after.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
    </div><p class="flow-note">${esc(p.process.note)}</p>`;
  $('#proj-list').innerHTML = S.projects.map((p) => {
    const t = p.theme;
    const f = p.figures[0];
    let art;
    if (p.gallery.length >= 3) {
      const [a, b, c] = [gal(p, 0), gal(p, 1), gal(p, 2)];
      art = `<div class="proj-art">${img(a[0], a[1], a[2], a[3], 'a1')}${img(b[0], b[1], b[2], b[3], 'a2')}${img(c[0], c[1], c[2], c[3], 'a3')}</div>`;
    } else if (p.process) {
      art = `<div>${flowHTML(p)}</div>`;
    } else art = '<div></div>';
    return `<article class="proj" id="p-${p.id}" style="--pb:${t.bg};--pi:${t.ink};--pa:${t.accent}" aria-labelledby="pn-${p.id}">
      <div class="proj-in">
        <div class="reveal">
          <p class="proj-role">${esc(p.role)} · ${esc(p.meta[0])}</p>
          <h3 class="proj-name" id="pn-${p.id}">${esc(p.name)}</h3>
          <p class="proj-tag">${esc(p.tagline)}</p>
          <p class="proj-teaser">${esc(p.teaser)}</p>
          <p class="proj-fig"><b>${esc(f.value)}${f.unit ? ' ' + esc(f.unit) : ''}</b><span>${esc(f.label)}</span></p>
          <a class="proj-cta" href="#projet-${p.id}">Voir l’étude de cas <span aria-hidden="true">→</span></a>
        </div>
        ${art}
      </div>
    </article>`;
  }).join('');

  /* ---------- Compétences : constellation + liste filtrable ---------- */
  const short = { gestion: 'Gestion', marketing: 'Marketing', projet: 'Gestion de projet', ia: 'IA', com: 'Communication', entrepreneuriat: 'Entrepreneuriat' };
  const C = 300, RD = 250, RP = 138;
  const pos = (i, n, r, off = -90) => { const a = ((off + (360 / n) * i) * Math.PI) / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  const dP = S.skills.map((_, i) => pos(i, S.skills.length, RD));
  const pP = Object.fromEntries(S.projects.map((p, i) => [p.id, pos(i, S.projects.length, RP, -60)]));
  let svg = `<svg viewBox="-170 -50 940 700" role="presentation">`;
  S.skills.forEach((s, i) => s.projects.forEach((pid) => {
    svg += `<line class="link" data-d="${s.id}" data-p="${pid}" x1="${dP[i][0]}" y1="${dP[i][1]}" x2="${pP[pid][0]}" y2="${pP[pid][1]}"/>`;
  }));
  svg += `<circle class="core" cx="${C}" cy="${C}" r="56"/><text class="core-t" x="${C}" y="${C + 12}" text-anchor="middle">KB</text>`;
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
  $('#constel').innerHTML = svg + '</svg>';

  const filter = $('#comp-filter');
  filter.innerHTML = `<button type="button" data-d="" aria-pressed="true">Tous</button>` +
    S.skills.map((s) => `<button type="button" data-d="${s.id}" aria-pressed="false">${esc(short[s.id])}</button>`).join('');
  $('#comp-items').innerHTML = S.skills.map((s) => `<li data-d="${s.id}">
      <h3>${esc(s.name)}</h3><p>${esc(s.items)}</p>
      <div class="links">${s.projects.map((pid) => `<a href="#projet-${pid}" style="--c:${byId[pid].theme.bg}"><i></i>${esc(byId[pid].name)}</a>`).join('')}</div>
    </li>`).join('');
  const setDomain = (d) => {
    $$('button', filter).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.d === d)));
    $$('#comp-items li').forEach((li) => li.classList.toggle('off', !!d && li.dataset.d !== d));
    highlight(d);
  };
  const highlight = (d) => {
    const on = new Set(d ? S.skills.find((s) => s.id === d).projects : []);
    $$('#constel .link').forEach((l) => l.classList.toggle('on', l.dataset.d === d));
    $$('#constel .dom').forEach((g) => g.classList.toggle('on', g.dataset.d === d));
    $$('#constel .pro').forEach((g) => g.classList.toggle('dim', !!d && !on.has(g.dataset.p)));
  };
  filter.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setDomain(b.dataset.d); });
  const constel = $('#constel');
  constel.addEventListener('click', (e) => { const g = e.target.closest('.dom'); if (g) setDomain(g.dataset.d); });
  constel.addEventListener('mouseover', (e) => { const g = e.target.closest('.dom'); if (g) highlight(g.dataset.d); });
  constel.addEventListener('mouseleave', () => highlight($('button[aria-pressed="true"]', filter).dataset.d));
  $('#tools').innerHTML = S.tools.map((t) => `<li>${esc(t)}</li>`).join('');
  $('#soft').innerHTML = S.softSkills.map((t) => `<li>${esc(t)}</li>`).join('');

  /* ---------- Ambitions ---------- */
  const laneName = { bank: 'Banque', ent: 'Entrepreneuriat', both: 'Banque et entrepreneuriat' };
  $('#climb').innerHTML = S.ambitions.map((a) => `<li class="reveal"><h3>${esc(a.when)}</h3><ul>${a.steps.map(([t, l]) =>
    `<li><span class="lane-dot ${l}" role="img" aria-label="${laneName[l]}"></span>${esc(t)}</li>`).join('')}</ul></li>`).join('');

  /* ---------- Contact : seuls les liens renseignés s'affichent ---------- */
  const c = S.contact, links = [];
  if (c.linkedin) links.push(`<li><a href="${esc(c.linkedin)}" rel="noopener" target="_blank">LinkedIn</a></li>`);
  if (c.email) links.push(`<li><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>`);
  if (c.cv) links.push(`<li><a href="${esc(c.cv)}" target="_blank" rel="noopener">Mon CV</a></li>`);
  if (c.cvVideo) links.push(`<li><a href="${esc(c.cvVideo)}" target="_blank" rel="noopener">Mon CV vidéo</a></li>`);
  $('#contact-links').innerHTML = links.join('');

  /* ---------- Étude de cas ---------- */
  const home = $('#home'), caseEl = $('#case');
  const renderCase = (p) => {
    const t = p.theme, i = S.projects.indexOf(p);
    const prev = S.projects[(i - 1 + S.projects.length) % S.projects.length];
    const next = S.projects[(i + 1) % S.projects.length];
    caseEl.style.cssText = `--pb:${t.bg};--pi:${t.ink};--pa:${t.accent};--ps:${t.soft}`;
    const cover = p.gallery[0];
    const extras = [];
    if (p.progress) {
      const v = Math.round((p.progress.now / p.progress.goal) * 100);
      extras.push(`<div class="extra"><h3>Vers 10 000 abonnés</h3>
        <div class="bar-row"><div class="lab"><span>${p.progress.now.toLocaleString('fr-FR')} abonnés (déclaré)</span><span>${v} %</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${v}%"></div></div></div>
        <p class="xnote">${esc(p.progress.label)}</p></div>`);
    }
    if (p.bars) {
      extras.push(`<div class="extra"><h3>${esc(p.bars.title)}</h3>${p.bars.rows.map(([l, v]) =>
        `<div class="bar-row"><div class="lab"><span>${esc(l)}</span><span>${String(v).replace('.', ',')} %</span></div><div class="bar-track"><div class="bar-fill" style="width:${v}%"></div></div></div>`).join('')}
        <p class="xnote">${esc(p.bars.note)}</p></div>`);
    }
    if (p.process) extras.push(`<div class="extra"><h3>${esc(p.process.title)}</h3>${flowHTML(p)}</div>`);

    caseEl.innerHTML = `
      <header class="case-hero">
        <div class="case-hero-in">
          <div>
            <a class="back" href="#projets"><span aria-hidden="true">←</span> Tous les projets</a>
            <h1 id="case-title">${esc(p.name)}</h1>
            <p class="case-tag">${esc(p.tagline)}</p>
            <ul class="case-meta"><li>${esc(p.role)}</li>${p.meta.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
          </div>
          ${cover ? `<div class="case-cover">${img(cover[0], cover[1], cover[2], cover[3], '', true)}</div>` : ''}
        </div>
      </header>
      <section class="case-figs" aria-label="Chiffres clés">
        <ul>${p.figures.map((f) => `<li><b>${esc(f.value)}${f.unit ? `<small>${esc(f.unit)}</small>` : ''}</b><span>${esc(f.label)}</span></li>`).join('')}</ul>
        ${p.figuresNote ? `<p class="fnote">${esc(p.figuresNote)}</p>` : ''}
      </section>
      <div class="case-body">
        <div class="case-body-in">
          <aside class="case-aside"><h2>Compétences mobilisées</h2><ul>${p.skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></aside>
          <div>
            ${p.disclaimer ? `<p class="disclaimer">${esc(p.disclaimer)}</p>` : ''}
            ${p.sections.map((s) => `<section class="case-sec"><h2>${esc(s.h)}</h2>${(s.p || []).map((x) => `<p>${esc(x)}</p>`).join('')}${s.list ? `<ul>${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</section>`).join('')}
            ${extras.join('')}
          </div>
        </div>
      </div>
      ${p.gallery.length ? `<section class="gallery" aria-labelledby="gal-t"><div class="gallery-in">
        <h2 id="gal-t">Les visuels</h2>${p.galleryNote ? `<p class="gnote">${esc(p.galleryNote)}</p>` : ''}
        <div class="masonry">${p.gallery.map((g, k) => `<button type="button" data-k="${k}" aria-label="Agrandir : ${esc(g[3])}">${img(g[0], g[1], g[2], g[3])}</button>`).join('')}</div>
      </div></section>` : ''}
      <nav class="case-nav" aria-label="Autres projets">
        <a href="#projet-${prev.id}" style="--c:${prev.theme.bg};--t:${prev.theme.ink}"><small>← Projet précédent</small><strong>${esc(prev.name)}</strong></a>
        <a href="#projet-${next.id}" style="--c:${next.theme.bg};--t:${next.theme.ink}"><small>Projet suivant →</small><strong>${esc(next.name)}</strong></a>
      </nav>
      <a class="case-all" href="#projets">Retour à tous les projets</a>`;
    caseEl.setAttribute('aria-labelledby', 'case-title');
    $$('.masonry button', caseEl).forEach((b) => b.addEventListener('click', () => openLb(p, +b.dataset.k, b)));
  };

  const baseTitle = document.title;
  const route = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    const m = h.match(/^projet-(.+)$/);
    const p = m && byId[m[1]];
    if (p) {
      renderCase(p);
      home.hidden = true; caseEl.hidden = false;
      document.title = `${p.name} — Kenzo Becker`;
      scrollTo({ top: 0, behavior: 'instant' });
      caseEl.focus({ preventScroll: true });
    } else {
      const wasCase = !caseEl.hidden;
      caseEl.hidden = true; home.hidden = false; caseEl.innerHTML = '';
      document.title = baseTitle;
      if (wasCase) {
        const target = h && document.getElementById(h);
        requestAnimationFrame(() => target ? target.scrollIntoView({ behavior: 'instant' }) : scrollTo({ top: 0, behavior: 'instant' }));
      }
    }
    onScroll();
  };
  addEventListener('hashchange', route);
  route();

  /* ---------- Visionneuse (clavier, boutons, glissement) ---------- */
  const lb = $('#lightbox'), lbImg = $('#lb-img'), lbCap = $('#lb-cap');
  let lbP = null, lbK = 0, lbFrom = null;
  const lbShow = (k) => {
    const n = lbP.gallery.length; lbK = (k + n) % n;
    const g = lbP.gallery[lbK];
    lbImg.src = `img/${g[0]}-1400.webp`; lbImg.width = g[1]; lbImg.height = g[2]; lbImg.alt = g[3];
    lbCap.textContent = `${g[3]} · ${lbK + 1} / ${n}`;
  };
  const openLb = (p, k, from) => { lbP = p; lbFrom = from; lbShow(k); lb.showModal(); };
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

  /* ---------- Apparitions au défilement ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach((el) => revealObs.observe(el));
  } else $$('.reveal').forEach((el) => el.classList.add('in'));
}
