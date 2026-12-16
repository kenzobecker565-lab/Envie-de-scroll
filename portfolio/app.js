/* Kenzo Becker — portfolio « séance ».
   Une ville néon en 3D (chandeliers boursiers + courbe dorée qui grimpe avec la page),
   typographie cinétique, bandeaux, parcours en courbe, dossiers projets plein écran. */
(function () {
  'use strict';

  var S = window.SITE || { timeline: [], skills: [], deals: [], contact: {} };
  var doc = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var RM = mq.matches;
  if (RM) doc.classList.add('rm');
  var FINE = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var W = window.innerWidth, H = window.innerHeight;
  var sy = window.scrollY || 0, lastSy = sy, vel = 0;
  var mouse = { x: 0, y: 0, nx: 0, ny: 0 };

  function img(path, w) { return 'img/' + path + '-' + (w || 1400) + '.webp'; }
  function srcset(path) { return img(path, 700) + ' 700w, ' + img(path, 1400) + ' 1400w'; }
  function splitChars(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split('').forEach(function (ch) {
            var s = document.createElement('span');
            s.className = 'ch'; s.style.setProperty('--i', i++);
            s.textContent = ch === ' ' ? ' ' : ch;
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
  }

  /* ================= Révélations ================= */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); if (e.target._onIn) e.target._onIn(); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 }) : null;
  function watch(el, fn) {
    if (fn) el._onIn = fn;
    if (io && !RM) io.observe(el); else { el.classList.add('in'); if (fn) fn(); }
  }

  /* ================= Ouverture : le tableau des départs de la ligne KB ================= */
  var ws = $('#ws'), introOn = false, introT0 = 0;
  function ready() { document.body.classList.add('ready'); }
  /* ---- volets : chaque case fait défiler quelques lettres avant de se poser ---- */
  var FCH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÉÀ0123456789', flaps = [];
  function flapCell(c, ch) { c.textContent = ch === ' ' ? ' ' : ch; c._v = ch; }
  function flap(box, txt, delay, stag, steps) {
    if (!box) return;
    var cs = box._c || (box._c = $$('i', box)), n = cs.length, now = performance.now();
    txt = String(txt).toUpperCase();
    while (txt.length < n) txt += ' ';
    cs.forEach(function (c, i) {
      var ch = txt.charAt(i);
      if (c._v === undefined) c._v = c.textContent === ' ' ? ' ' : c.textContent;
      flaps = flaps.filter(function (f) { return f.c !== c; });
      if (c._v === ch) return;
      if (RM) { flapCell(c, ch); return; }
      flaps.push({ c: c, ch: ch, n: (steps == null ? 4 : steps) + Math.floor(Math.random() * 3), at: now + (delay || 0) + i * (stag == null ? 28 : stag) });
    });
  }
  var flapOdd = false;
  function stepFlaps(now) {
    if (!flaps.length) return;
    flapOdd = !flapOdd;
    flaps = flaps.filter(function (f) {
      if (now < f.at) return true;
      var c = f.c;
      flapCell(c, f.n-- > 0 ? FCH.charAt(Math.floor(Math.random() * FCH.length)) : f.ch);
      c.classList.remove('f1', 'f2'); c.classList.add(flapOdd ? 'f1' : 'f2');
      f.at = now + 70;
      return f.n >= 0;
    });
  }
  var dbK = $('#db-k'), dbClock = $('#db-clock'), dbName = $$('.db-name .sf'), dbRows = $$('#db-rows li'), dbLast = '', dbState = [];
  function dbTime() {
    var d = new Date(), t = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    if (t !== dbLast) { dbLast = t; flap(dbClock, t, 0, 40, 3); }
  }
  function dbStatus(i, st, delay) {
    if (dbState[i] === st) return;
    dbState[i] = st;
    var r = dbRows[i]; if (!r) return;
    r.setAttribute('data-st', st);
    flap($('.db-s', r), { a: 'En approche', h: 'À l’heure', e: 'Embarquement' }[st].replace('’', '\''), delay || 0, 30, 3);
  }
  function endIntro(skip) {
    if (!introOn) return;
    introOn = false;
    if (G && skip) G.intro(false);
    ws.classList.add('out');
    setTimeout(function () { ws.classList.add('done'); }, 900);
    ready();
  }
  /* ---- écran d'entrée : on prépare New York, puis un clic lance le son et le départ ---- */
  var gateOn = false, gateT0 = 0, gateReady = false, gateP = 0, gateLast = 0;
  var wgP = $('#wg-p'), wgN = $('#wg-n'), wgT = $('#wg-t');
  var GSTEPS = [[0, 'Mise en service'], [.25, 'Ouverture des voies'], [.5, 'Signalisation'], [.75, 'Rames en approche'], [.92, 'Derniers contrôles']];
  function stepGate(now) {
    stepFlaps(now);
    if (!gateOn) return;
    dbTime();
    // jamais plus de 6 s d'attente : sur un appareil lent, la 3D finit pendant l'ouverture
    var target = G && G.progress && now - gateT0 < 6000 ? G.progress() : 1;
    // progression au temps réel (et non par image) : un appareil lent n'allonge pas l'attente
    var gdt = Math.min(.25, Math.max(0, (now - (gateLast || now)) / 1000)); gateLast = now;
    gateP += (target - gateP) * (RM ? 1 : 1 - Math.exp(-gdt * 7));
    if (target >= 1 && gateP > .985) gateP = 1;
    if (wgP) wgP.style.transform = 'scaleX(' + gateP.toFixed(3) + ')';
    if (wgN) wgN.textContent = Math.round(gateP * 100) + ' %';
    if (wgT) { var lab = GSTEPS[0][1]; GSTEPS.forEach(function (g) { if (gateP >= g[0]) lab = g[1]; }); if (gateP >= 1) lab = 'Voie libre'; if (wgT.textContent !== lab) wgT.textContent = lab; }
    // chaque chapitre passe « à l'heure » quand le chargement le dépasse (le tableau s'allume d'abord)
    if (now - gateT0 > 700) dbRows.forEach(function (r, i) { if (gateP >= (i + 1) / (dbRows.length + 1) || gateP >= 1) dbStatus(i, 'h'); });
    if (!gateReady && gateP >= 1 && now - gateT0 > 1500) {
      gateReady = true; ws.classList.add('ready');
      var b = $('#wg-snd'); if (b && !qv.open) try { b.focus({ preventScroll: true }); } catch (e) {}
    }
  }
  function setSound(on) {
    if (!window.KBSound || !KBSound.ok) return false;
    var v = KBSound.set(on);
    if (snd) { snd.setAttribute('aria-pressed', String(v)); snd.title = v ? 'Couper le son' : 'Activer le son'; snd.classList.toggle('on', v); }
    try { sessionStorage.setItem('kb-snd', v ? '1' : '0'); } catch (e) {}
    return v;
  }
  function enter(sound) {
    if (!gateOn || !gateReady) return;
    gateOn = false;
    try { sessionStorage.setItem('kb-ws', '1'); } catch (e) {}
    if (sound) { if (window.KBSound) KBSound.quietBell = true; setSound(true); if (window.KBSound) KBSound.quietBell = false; }
    ws.classList.remove('gate', 'ready');
    doc.style.overflow = '';
    if (RM) { ws.classList.add('out'); setTimeout(function () { ws.classList.add('done'); ws.setAttribute('aria-hidden', 'true'); }, 700); ready(); return; }
    ws.setAttribute('aria-hidden', 'true');
    // départ immédiat : le tableau se met à jour, puis les portes s'ouvrent sur New York
    ws.classList.add('dep');
    flap(dbK, 'Départ immédiat', 0, 26, 3);
    dbRows.forEach(function (r, i) { dbStatus(i, 'e', 120 + i * 70); });
    if (window.KBSound && KBSound.flap) KBSound.flap(1.1);
    startIntro();
  }
  function runIntro() {
    var seen = false;
    try { seen = sessionStorage.getItem('kb-ws') === '1'; } catch (e) {}
    // lien direct vers une section ou un dossier : on va droit au contenu
    if (!ws || seen || /[?&]nointro=1/.test(location.search) || /^#[\w-]+$/.test(location.hash)) {
      if (ws) { ws.classList.add('done'); ws.setAttribute('aria-hidden', 'true'); }
      requestAnimationFrame(ready);
      // déjà entré avec le son pendant cette visite : il reprend au premier geste
      var want = false; try { want = sessionStorage.getItem('kb-snd') === '1'; } catch (e) {}
      if (want && window.KBSound && KBSound.ok) {
        var resume = function () { ['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { window.removeEventListener(ev, resume, true); }); if (!KBSound.on) setSound(true); };
        ['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { window.addEventListener(ev, resume, true); });
      }
      return;
    }
    gateOn = true; gateT0 = performance.now();
    ws.classList.add('on', 'gate');
    doc.style.overflow = 'hidden';
    // le tableau s'allume : le nom, puis l'état de chaque départ
    flap(dbName[0], 'Kenzo', 150, 70, 6);
    flap(dbName[1], 'Becker', 380, 70, 6);
    dbRows.forEach(function (r, i) { dbStatus(i, 'a', 500 + i * 60); });
    dbTime();
    $('#wg-snd').addEventListener('click', function (e) { e.stopPropagation(); enter(true); });
    $('#wg-mute').addEventListener('click', function (e) { e.stopPropagation(); enter(false); });
    if (!window.KBSound || !KBSound.ok) { $('#wg-snd').hidden = true; $('#wg-mute').textContent = 'Embarquer'; }
  }
  function startIntro() {
    introOn = true; introT0 = performance.now();
    if (G) G.intro(true);
    $('#ws-skip').addEventListener('click', function (e) { e.stopPropagation(); endIntro(true); });
    ws.addEventListener('click', function () { endIntro(true); });
    window.addEventListener('keydown', function k(e) { if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'PageDown') { endIntro(true); window.removeEventListener('keydown', k); } });
    window.addEventListener('wheel', function w() { endIntro(true); window.removeEventListener('wheel', w); }, { passive: true });
    window.addEventListener('touchmove', function tm() { endIntro(true); window.removeEventListener('touchmove', tm); }, { passive: true });
  }
  var wsDing = false, wsWhoosh = false;
  function stepIntro(now) {
    if (!introOn) return;
    var k = (now - introT0) / 1000;
    if (G && G.introT != null) k = G.introT;
    ws.style.setProperty('--k', k.toFixed(3));
    // annonce, le tableau s'efface, les portes s'ouvrent, la 3D prend le relais
    if (k > .75 && !wsDing) { wsDing = true; if (window.KBSound) KBSound.ding(); }
    if (k > 1.25) ws.classList.add('open');
    if (k > 1.45 && !wsWhoosh) { wsWhoosh = true; if (window.KBSound) { KBSound.door(); KBSound.whoosh(2.6, true); } }
    if (k > 2.6) ws.classList.add('reveal');
    if (k > 4.8) ready();
    if (!G && k > 3.2) endIntro(false);
    if (G && (k > 5.7 || G.introT == null)) endIntro(false);
    if (now - introT0 > 9000) endIntro(false); // appareil lent : la cinématique ne s'éternise jamais
  }

  /* ================= Accueil ================= */
  var hero = $('#top');

  /* ================= Bandeaux ================= */
  var TAPES = {
    a: [['Compétiteur', '▲'], ['Déterminé', '▲'], ['Ambitieux', '▲']],
    b: [['KB Compagny', 'fondateur'], ['Scroll-Up', 'fondateur'], ['Étoile 3×3', 'chef de projet'], ['Flunch', 'stage'], ['BUT GACO', '2ᵉ année']],
    c: [['Scroll-Up', 'depuis sept. 2026'], ['KB Compagny', 'depuis mars 2026'], ['Étoile 3×3', '2026 – 2027'], ['Flunch', 'janv. – févr. 2026']],
    d: [['Stage banque et assurances', '8 semaines'], ['19 avril → 12 juin 2027', '▲'], ['Rimogne', 'Permis B'], ['Mobile dans les Ardennes', '●']]
  };
  var tapes = $$('.tape-in').map(function (el, k) {
    var items = TAPES[el.getAttribute('data-tape')] || [];
    var one = items.map(function (it) { return '<span>' + esc(it[0]) + ' <em>' + esc(it[1]) + '</em></span>'; }).join('');
    el.innerHTML = one + one + one + one;
    return { el: el, x: 0, dir: k % 2 ? 1 : -1, w: 0 };
  });
  function measureTapes() { tapes.forEach(function (t) { t.w = t.el.scrollWidth / 4; }); }

  /* ================= Chiffres clés : compteurs ================= */
  $$('[data-count]').forEach(function (b) {
    var n = +b.getAttribute('data-count'), pre = b.getAttribute('data-pre') || '', suf = b.getAttribute('data-suf') || '';
    var fmtN = function (v) { return pre + Math.round(v).toLocaleString('fr-FR').replace(/ /g, ' ') + suf; };
    b.textContent = fmtN(RM ? n : 0);
    watch(b, function () {
      if (RM) { b.textContent = fmtN(n); return; }
      b.textContent = fmtN(n); fitW(b, 18);
      var t0 = performance.now();
      (function tick(now) { var t = clamp((now - t0) / 1600, 0, 1); b.textContent = fmtN(n * ease(t)); if (t < 1) requestAnimationFrame(tick); })(t0);
    });
  });

  /* ================= Odomètre 2026 → 2036 ================= */
  $$('.odo-d').forEach(function (d) {
    var from = +d.getAttribute('data-from'), to = +d.getAttribute('data-to');
    var col = document.createElement('span');
    var html = '';
    for (var k = from; k <= to; k++) html += '<b>' + k + '</b>';
    col.innerHTML = html; d.appendChild(col); d._n = to - from; d._col = col;
  });
  var odo = $('#odo');
  if (odo) watch(odo, function () {
    setTimeout(function () { $$('.odo-d', odo).forEach(function (d) { d._col.style.transform = 'translateY(' + (-d._n) + 'em)'; }); }, 500);
  });


  /* ================= Parcours : la ligne KB, une station de métro par étape ================= */
  var ARR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var LIFT_T = [10.66, 10.94, 11.22, 11.5, 11.78, 12.06, 12.34, 12.62], LIFT_F = ['01', '02', '03', '04', '05', '06', '07', '56'];
  var MH_N = ['KB'].concat(LIFT_F), MH_NAME = ['Départ'];
  (function buildLift() {
    var box = $('#lift-floors');
    if (!box) return;
    var items = S.timeline.slice(0, 7).map(function (it) {
      return { date: it.date, kind: it.kind, title: it.title, place: it.place, text: it.text, deal: it.deal, stop: it.stop || it.title };
    });
    items.forEach(function (it) { MH_NAME.push(it.stop); }); MH_NAME.push('Labo IA');
    box.innerHTML = items.map(function (it, i) {
      return '<div class="lb-blk fl-blk fl-' + (i % 2 ? 'l' : 'r') + (it.end ? ' fl-end' : '') + '" data-t="' + LIFT_T[i] + '">' +
        '<article class="panel fl" data-n="' + LIFT_F[i] + '">' +
        '<p class="fl-top r"><span class="fl-n">Station ' + LIFT_F[i] + '</span><span>' + esc(it.date) + '</span><span>' + esc(it.kind) + '</span></p>' +
        '<h3 class="fl-h r">' + esc(it.title) + '</h3>' +
        '<p class="fl-place r">' + esc(it.place) + '</p>' +
        '<p class="fl-t r">' + esc(it.text) + '</p>' +
        (it.deal ? '<button class="btn btn-ghost fl-open r" type="button" data-deal="' + it.deal + '"><span>Ouvrir le dossier</span>' + ARR + '</button>' : '') +
        '</article></div>';
    }).join('');
    var cv = S.contact && S.contact.cv;
    if (cv) $('#road-cv').innerHTML = '<a class="btn btn-ghost mag" href="' + esc(cv) + '" download><span>Télécharger mon CV PDF</span></a>';
  })();
  var liftHud = $('#lift-hud'), lhN = $('#lh-n'), lhP = $('#lh-p'), lhV = $('#lh-v'), mhK = $('#mh-k'), mhName = $('#mh-name'), mhLine = $('#mh-line'), lhF = '', lhS = -1;
  var mhDots = [];
  if (mhLine) for (var di = 0; di < 9; di++) { var dot = document.createElement('s'); dot.style.left = (di / 8 * 100) + '%'; mhLine.appendChild(dot); mhDots.push(dot); }
  function stepLift(vt) {
    if (!liftHud) return;
    var on = vt > 10.1 && vt < 12.72;
    liftHud.classList.toggle('on', on);
    if (!on) return;
    var a = 0; while (a < LIFT_T.length && vt >= LIFT_T[a] - .08) a++;
    var mv = !!(G && (G.liftSpd || 0) > .05 && a < 8);
    var st = mv ? a + 1 : a, key = st + (mv ? 'm' : 's');
    if (key !== lhF) {
      lhF = key;
      lhN.textContent = MH_N[st]; mhName.textContent = MH_NAME[st] || '';
      mhK.textContent = mv ? 'Prochain arrêt' : st === 0 ? 'Départ' : st === 8 ? 'Terminus' : 'Station';
      if (!RM) { lhN.classList.remove('tick'); void lhN.offsetWidth; lhN.classList.add('tick'); }
      mhDots.forEach(function (d, i) { d.classList.toggle('on', i <= a); d.classList.toggle('nx', mv && i === st); });
    }
    var sp = G ? Math.min(99, Math.round(Math.abs(G.liftVel || 0) * 1.1)) : 0;
    if (sp !== lhS && lhV) { lhV.textContent = sp + ' km/h'; lhS = sp; }
    liftHud.style.setProperty('--spd', G ? (G.liftSpd || 0).toFixed(3) : 0);
    liftHud.classList.toggle('mv', mv);
    var M = window.NY && NY.METRO, fr = M ? (M.stopZ(0) - M.zAt(vt)) / (M.gap * 8) : a / 8;
    lhP.style.transform = 'scaleX(' + clamp(fr, 0, 1).toFixed(3) + ')';
  }

  /* ================= Chromatique : la couleur du chapitre teinte toute l'interface ================= */
  var chOut = { a: [0, 0, 0], b: [0, 0, 0] }, chKey = '', chProg = -1;
  function stepChroma(vt) {
    if (!window.NY || !NY.chroma) return;
    NY.chroma(vt || 0, chOut);
    var a = chOut.a.map(Math.round), b = chOut.b.map(Math.round), k = a.join(' ') + '|' + b.join(' ');
    if (k !== chKey) {
      chKey = k;
      var rs = doc.style;
      rs.setProperty('--a', a.join(' ')); rs.setProperty('--b', b.join(' '));
      // texte posé sur la couleur : sombre si elle est claire, blanc sinon
      var lum = (.2126 * a[0] + .7152 * a[1] + .0722 * a[2]) / 255;
      rs.setProperty('--on', lum > .5 ? '#08081C' : '#FFFFFF');
    }
    var pr = Math.round(clamp((vt || 0) / 15.95, 0, 1) * 1000) / 1000;
    if (pr !== chProg) { chProg = pr; doc.style.setProperty('--prog', pr); }
  }

  /* ================= Mon ADN : l'affiche suit la caméra, un mot par sculpture ================= */
  var edA = $('#ed-adn'), edW = edA ? $$('.ed-w', edA) : [], edN = $('#ed-n'), edI = 0;
  function stepAdn(vt) {
    if (!edA) return;
    var i = vt < 6.78 ? 0 : vt < 7.25 ? 1 : 2;
    if (i === edI) return;
    edI = i;
    edW.forEach(function (w, k) { w.classList.toggle('on', k === i); });
    if (edN) edN.textContent = 'Trait 0' + (i + 1) + ' / 03';
  }

  /* ================= Projets : pile de dossiers ================= */
  var stack = $('#stack'), cards = [];
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  function planHTML(anim) {
    var days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'], ppl = ['A', 'B', 'C', 'D', 'E'];
    var pat = ['acrcaar', 'caarcra', 'racaacr', 'arcacar', 'carrcar'];
    var out = '<div class="plan' + (anim ? ' anim' : '') + '" aria-hidden="true"><span class="ph"></span>' + days.map(function (d) { return '<span class="ph">' + d + '</span>'; }).join('');
    var n = 0;
    ppl.forEach(function (p, r) {
      out += '<span class="ph">' + p + '</span>';
      for (var c = 0; c < 7; c++) {
        var k = (pat[r] || 'acr')[c] || 'r';
        if (k !== 'a' && k !== 'c') k = 'r';
        out += '<span class="cell p-' + k + '" style="--n:' + (n++) + '">' + (k === 'a' ? 'AC' : k === 'c' ? 'CA' : '–') + '</span>';
      }
    });
    return out + '</div>';
  }
  (function buildStack() {
    if (!stack) return;
    stack.innerHTML = S.deals.map(function (d, i) {
      var right = d.cover
        ? '<img src="' + img(d.cover[0], 1400) + '" srcset="' + srcset(d.cover[0]) + '" sizes="(max-width:1080px) 100vw, 45vw" alt="' + esc(d.cover[3]) + '" loading="lazy" decoding="async">'
        : '<div class="dc-art">' + planHTML(true) + '</div>';
      return '<article class="dc" style="--i:' + i + ';--c:' + d.color + ';--k:' + d.ink + '" data-cur="Ouvrir" data-id="' + d.id + '">' +
        '<div class="dc-l"><p class="dc-top"><span>' + esc(d.kicker) + '</span><span>' + esc(d.when) + '</span></p>' +
        '<h3 class="dc-name">' + esc(d.name) + '</h3>' +
        '<p class="dc-hook">' + esc(d.hook) + '</p>' +
        '<p class="dc-key"><b>' + esc(d.key.v) + '</b><span>' + esc(d.key.l) + '</span></p>' +
        '<button class="dc-open" type="button" data-deal="' + d.id + '">Ouvrir le dossier ' + ARROW + '</button></div>' +
        '<div class="dc-r">' + right + (d.cover ? '' : '<p class="plan-cap sr">Illustration</p>') + '</div></article>';
    }).join('');
    cards = $$('.dc', stack);
    cards.forEach(function (c) {
      c.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        openDeal(c.getAttribute('data-id'), e.clientX, e.clientY, true);
      });
      var pl = $('.plan.anim', c); if (pl) watch(c, function () { pl.classList.add('go'); });
    });
  })();
  /* ================= Projets : un panneau par écran de Times Square ================= */
  (function buildTimes() {
    var box = $('#ts-panels'), jump = $('#ts-jump');
    if (!box) return;
    var order = ['scroll-up', 'kb-compagny', 'etoile', 'flunch'], ts = [8.5, 8.85, 9.2, 9.55];
    var byId = {}; S.deals.forEach(function (d) { byId[d.id] = d; });
    var list = order.map(function (id) { return byId[id]; }).filter(Boolean);
    S.deals.forEach(function (d) { if (order.indexOf(d.id) < 0) list.push(d); });
    box.innerHTML = list.map(function (d, i) {
      var t = ts[Math.min(i, ts.length - 1)] + (i >= ts.length ? (i - ts.length + 1) * .05 : 0);
      var thumb = d.cover
        ? '<img class="tp-img" src="' + img(d.cover[0], 700) + '" alt="' + esc(d.cover[3]) + '" loading="lazy" decoding="async">'
        : '<div class="tp-img tp-plan">' + planHTML(false) + '</div>';
      return '<div class="lb-blk tp-blk tp-' + (i % 2 ? 'r' : 'l') + '" data-t="' + t + '">' +
        '<article class="panel tp" style="--c:' + d.color + ';--k:' + d.ink + '" data-id="' + d.id + '">' + thumb +
        '<p class="tp-top r"><span class="tp-tag">' + esc(d.kicker) + '</span><span>' + esc(d.when) + '</span></p>' +
        '<h3 class="tp-name r">' + esc(d.name) + '</h3>' +
        '<p class="tp-hook r">' + esc(d.hook) + '</p>' +
        '<p class="tp-key r"><b>' + esc(d.key.v) + '</b><span>' + esc(d.key.l) + '</span></p>' +
        (d.id === 'flunch' ? '<p class="tp-note r">Prototype · données fictives</p>' : '') +
        '<button class="btn btn-gold tp-open r" type="button" data-deal="' + d.id + '"><span>Ouvrir le dossier</span>' + ARROW + '</button>' +
        '</article></div>';
    }).join('');
    if (jump) jump.innerHTML = list.map(function (d) {
      return '<button type="button" data-deal="' + d.id + '" style="--c:' + d.color + '"><i></i><b>' + esc(d.name) + '</b><small>' + esc(d.kicker) + '</small></button>';
    }).join('');
  })();
  function stepStack() {
    if (RM) return;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], r = c.getBoundingClientRect();
      var nx = cards[i + 1];
      var ov = 0;
      if (nx) { var nr = nx.getBoundingClientRect(); ov = clamp(1 - (nr.top - r.top) / (r.height), 0, 1); }
      c.style.setProperty('--sc', (1 - ov * .07).toFixed(4));
      c.style.setProperty('--br', (1 - ov * .45).toFixed(3));
      c.style.setProperty('--py', clamp((H - r.top) / (H + r.height), 0, 1).toFixed(3));
    }
  }

  /* ================= Le labo IA : une idée, un prompt, un résultat =================
     La couverture tape ses demandes dans une barre de prompt (les touches des outils s'enfoncent à chaque lettre).
     Le fil montre sept réalisations : la demande s'écrit, puis le résultat est posé sur la pile de réponses
     et l'écran correspondant s'allume dans le labo 3D. Les demandes résument l'objectif de chaque réalisation. */
  var PROD = [
    { k: 'Développement d’applications', s: 'Appli', p: 'Scroll-Up', q: 'Une appli qui transforme le scroll en création.', img: 'scroll_up/01-dessin-piano-ecriture-trois-ecrans-scroll-up', alt: 'Trois écrans de l’application Scroll-Up : dessin, piano, écriture', c: '#D7FF3A' },
    { k: 'Création de sites internet', s: 'Site', p: 'Ce portfolio', q: 'Un portfolio où l’on voyage dans New York.', img: 'ambiance/portfolio-site', alt: 'Page d’accueil de ce portfolio', c: '#FF3D8E' },
    { k: 'Conception de logos', s: 'Logo', p: 'Scroll-Up', q: 'Un logo qui monte, comme la progression.', img: 'scroll_up/02-logo-scroll-up-ruban-ascendant-et-icone', alt: 'Logo Scroll-Up : ruban ascendant et icône', fit: 1, c: '#FFD23F' },
    { k: 'Motion design', s: '3D', p: 'Ce portfolio · ville 3D', q: 'Times Square en 3D, en mouvement.', img: 'ambiance/portfolio-3d', alt: 'Times Square en 3D dans ce portfolio', c: '#2EE6A6' },
    { k: 'Automatisation de documents', s: 'Planning', p: 'Flunch · prototype', q: 'Un planning de la semaine que la RH peut ajuster.', plan: 1, note: 'Prototype · données fictives', c: '#FF8A3D' },
    { k: 'Visuels commerciaux', s: 'Visuel', p: 'KB Compagny', q: 'Une photo qui montre la coupe du pantalon.', img: 'kb_compagny/05-pantalon-taupe-ample-sur-mocassins', alt: 'Visuel de vente KB Compagny : pantalon taupe ample', fit: 1, c: '#B98BFF' },
    { k: 'Présentations professionnelles', s: 'Diapos', p: 'Scroll-Up', q: 'Des diapositives pour présenter Scroll-Up.', img: 'scroll_up/10-scroll-up-04', alt: 'Diapositive de présentation Scroll-Up', c: '#4F7BFF' }
  ];
  function labPick(i) { if (window.NY && NY.SKY && NY.SKY.labPick) NY.SKY.labPick(i); }

  // couverture : la barre de prompt
  (function promptBar() {
    var el = $('#ia-typed'), keys = $$('.ia-keys li'); if (!el) return;
    var ASK = ['Code une appli.', 'Dessine un logo.', 'Planifie la semaine.', 'Monte une ville en 3D.', 'Rédige mon annonce.'];
    if (RM || !('IntersectionObserver' in window)) return;
    var on = false, i = 0, n = ASK[0].length, mode = 'hold', next = 0, kp = null;
    function press() {
      if (kp) kp.classList.remove('dn');
      kp = keys[Math.floor(Math.random() * keys.length)]; if (kp) kp.classList.add('dn');
    }
    function tick(now) {
      if (!on) { if (kp) kp.classList.remove('dn'); return; }
      requestAnimationFrame(tick);
      if (now < next) return;
      var w = ASK[i];
      if (mode === 'type') { n++; el.textContent = w.slice(0, n); press(); next = now + 55 + Math.random() * 45; if (n >= w.length) { mode = 'hold'; next = now + 1500; el.parentNode.parentNode.classList.add('sent'); } }
      else if (mode === 'hold') { mode = 'del'; el.parentNode.parentNode.classList.remove('sent'); if (kp) kp.classList.remove('dn'); }
      else { n = Math.max(0, n - 2); el.textContent = w.slice(0, n); next = now + 22; if (!n) { i = (i + 1) % ASK.length; mode = 'type'; next = now + 260; } }
    }
    new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting;
      if (v && !on) { on = true; next = performance.now() + 700; requestAnimationFrame(tick); } else if (!v) on = false;
    }, { threshold: .3 }).observe(el.closest('.lb-blk'));
  })();

  // le fil : demande → résultat
  (function buildFil() {
    var box = $('#ia-fil'); if (!box) return;
    var pile = $('#ia-pile'), q = $('#ia-q'), nEl = $('#ia-n'), tag = $('#ia-tag'), tabs = $('#ia-tabs'), btn = $('#ia-play');
    pile.innerHTML = PROD.map(function (d, i) {
      var media = d.plan ? '<div class="ia-med ia-plan">' + planHTML(false) + '</div>'
        : '<div class="ia-med' + (d.fit ? ' ia-fit' : '') + '"><img src="' + img(d.img, 1400) + '" srcset="' + srcset(d.img) + '" sizes="(max-width: 900px) 92vw, 560px" alt="' + esc(d.alt) + '" loading="lazy" decoding="async"></div>';
      return '<figure class="ia-card" style="--kc:' + d.c + ';--r:' + ((i % 2 ? 1 : -1) * (2 + (i * 7) % 5)) + 'deg">' + media +
        '<figcaption><span>Résultat</span><b>' + esc(d.p) + '</b>' + (d.note ? '<em>' + esc(d.note) + '</em>' : '') + '</figcaption></figure>';
    }).join('');
    tabs.innerHTML = PROD.map(function (d, i) {
      return '<li><button type="button" style="--kc:' + d.c + '" aria-label="' + esc(d.k + ' · ' + d.p) + '"><i>' + String(i + 1).padStart(2, '0') + '</i>' + esc(d.s) + '</button></li>';
    }).join('');
    var cards = $$('.ia-card', pile), tb = $$('button', tabs);
    var cur = -1, typed = 0, tT = 0, playing = !RM, vis = false, raf = 0, hold = 0;
    function show(i, instant) {
      cur = i; var d = PROD[i];
      box.style.setProperty('--kc', d.c);
      nEl.textContent = String(i + 1).padStart(2, '0') + ' / 07 · La demande';
      tag.innerHTML = '<b>' + esc(d.k) + '</b>';
      // barre des réalisations trop large (téléphone) : l'onglet actif reste visible, sans faire défiler la page
      var bt = tb[i], ow = tabs.clientWidth;
      if (tabs.scrollWidth > ow + 2) tabs.scrollTo({ left: Math.max(0, bt.offsetLeft - tabs.offsetLeft - (ow - bt.offsetWidth) / 2), behavior: instant || RM ? 'auto' : 'smooth' });
      tb.forEach(function (b, k) { b.classList.toggle('on', k === i); b.classList.toggle('seen', k < i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      cards.forEach(function (c, k) { c.classList.remove('top'); c.classList.toggle('dealt', k < i); c.style.zIndex = k < i ? k + 1 : 0; });
      box.classList.remove('done');
      typed = instant ? d.q.length : 0; q.textContent = instant ? d.q : '';
      if (instant) land();
      labPick(i);
    }
    function land() { var c = cards[cur]; c.classList.add('dealt', 'top'); c.style.zIndex = 20; box.classList.add('done'); hold = performance.now(); }
    function loop(now) {
      raf = 0; if (!vis) return;
      raf = requestAnimationFrame(loop);
      var d = PROD[cur];
      if (typed < d.q.length) {
        if (now - tT > 34) { tT = now; typed = Math.min(d.q.length, typed + (d.q.charAt(typed) === ' ' ? 2 : 1)); q.textContent = d.q.slice(0, typed); if (typed >= d.q.length) land(); }
      } else if (playing && now - hold > 2600) {
        if (cur < PROD.length - 1) show(cur + 1); else { playing = false; setBtn(); }
      }
    }
    function setBtn() {
      var end = !playing && cur === PROD.length - 1 && box.classList.contains('done');
      btn.classList.toggle('paused', !playing); btn.classList.toggle('again', end);
      btn.setAttribute('aria-label', playing ? 'Mettre en pause' : end ? 'Revoir depuis le début' : 'Reprendre');
    }
    function wake() { if (vis && !raf) raf = requestAnimationFrame(loop); }
    tb.forEach(function (b, i) { b.addEventListener('click', function () { playing = false; setBtn(); show(i, RM); wake(); }); });
    btn.addEventListener('click', function () {
      if (!playing && cur === PROD.length - 1 && box.classList.contains('done')) { playing = true; show(0, RM); }
      else playing = !playing;
      hold = performance.now(); setBtn(); wake();
    });
    if (RM) { playing = false; show(0, true); setBtn(); return; }
    show(0); setBtn();
    // le fil se joue quand il est à l'écran et s'arrête sinon : il ne retient jamais le défilement
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      vis = es[0].isIntersecting && es[0].intersectionRatio > .4;
      if (vis) { labPick(cur); wake(); }
    }, { threshold: [0, .4, .7] }).observe(box.closest('.lb-blk'));
    else { vis = true; wake(); }
  })();

  /* ================= Compétences : trois postes du bureau ================= */
  (function buildOffice() {
    var box = $('#off-groups'); if (!box) return;
    var groups = S.skillGroups || [{ k: 'Compétences', h: '' }], ts = [14.2, 14.45, 14.7];
    // une main de cartes par poste : chaque compétence est une carte, avec son numéro, son signe et son monogramme
    var SUIT = ['◆', '●', '▲'], num = 0;
    var CC = ['#FF6A4D', '#FFD23F', '#2ED3E6', '#FF3D8E', '#FFB23D', '#8B8BFF', '#4FE3B0', '#B98BFF', '#FF8A3D'];
    function mono(n) {
      var w = n.split(/[\s’']+/).filter(function (x) { return x.length > 2; });
      return esc((w.length > 1 ? w[0][0] + w[1][0] : n.slice(0, 2)).toUpperCase());
    }
    box.innerHTML = groups.map(function (g, gi) {
      var list = S.skills.filter(function (k) { return (k.g || 0) === gi; });
      return '<div class="lb-blk sk-blk sk-' + (gi % 2 ? 'l' : 'r') + '" data-t="' + ts[gi] + '"><article class="panel skp">' +
        '<p class="gal-n r"><span>Compétences</span><span>' + esc(g.k) + '</span><span>Chap. 06</span></p><h3 class="skp-h r">' + esc(g.h) + '</h3>' +
        '<p class="skp-hint" aria-hidden="true"><span class="h-fine">Survolez, puis cliquez pour retourner une carte</span><span class="h-touch">Touchez une carte pour la retourner</span></p>' +
        '<ul class="skp-l skh" aria-label="' + esc(g.h) + '">' + list.map(function (k, j) {
          var no = String(++num).padStart(2, '0'), ix = '<span>' + no + '</span><em>' + SUIT[gi % 3] + '</em>';
          return '<li class="r skc" style="--cc:' + CC[(num - 1) % CC.length] + ';--k:' + (j - (list.length - 1) / 2) + '"><div class="skc-in">' +
            '<div class="skc-f"><i class="skc-ix" aria-hidden="true">' + ix + '</i><i class="skc-ix skc-ix2" aria-hidden="true">' + ix + '</i>' +
            '<i class="skc-turn" aria-hidden="true">↻</i><span class="skc-mono" aria-hidden="true">' + mono(k.name) + '</span>' +
            '<b>' + esc(k.name) + '</b><span class="skc-pf">' + esc(k.proof) + '</span><i class="skc-foil" aria-hidden="true"></i></div>' +
            '<div class="skc-b"><span class="skc-bk" aria-hidden="true">' + SUIT[gi % 3] + ' ' + no + ' · Ce que j’ai fait</span>' +
            '<span class="skc-bn" aria-hidden="true">' + esc(k.name) + '</span><p>' + esc(k.text) + '</p><i class="skc-wm" aria-hidden="true">' + SUIT[gi % 3] + '</i></div>' +
            '</div><button class="skc-btn" type="button" aria-pressed="false" aria-label="Retourner la carte ' + esc(k.name) + '"></button></li>';
        }).join('') + '</ul></article></div>';
    }).join('');
    // retourner une carte (clic, toucher, clavier) ; reflet holographique et inclinaison sous la souris
    $$('.skc', box).forEach(function (c) {
      var btn = $('.skc-btn', c);
      btn.addEventListener('click', function () {
        var on = !c.classList.contains('flip');
        c.classList.toggle('flip', on); c.classList.add('seen'); btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (!FINE || RM) return;
      c.addEventListener('pointermove', function (e) {
        var b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
        c.style.setProperty('--ry', ((x - .5) * 22).toFixed(1) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 18).toFixed(1) + 'deg');
        c.style.setProperty('--fx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--fy', (y * 100).toFixed(1) + '%');
      });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    });
  })();

  /* ================= Contact ================= */
  var FLAPC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  $$('.flap').forEach(function (f) {
    var txt = f.getAttribute('data-text');
    f.innerHTML = txt.split('').map(function (c) { return c === ' ' ? '<b class="sp"></b>' : '<b>' + c + '</b>'; }).join('');
    watch(f, function () {
      if (RM) return;
      $$('b:not(.sp)', f).forEach(function (b, k) {
        var final = b.textContent, end = performance.now() + (8 + k * 3) * 45;
        var iv = setInterval(function () {
          var done = performance.now() >= end;
          b.textContent = done ? final : FLAPC[Math.floor(Math.random() * FLAPC.length)];
          if (done) clearInterval(iv);
        }, 45);
      });
    });
  });
  (function () {
    var c = S.contact || {}, out = '';
    if (c.email) out += '<a class="btn btn-lime mag" href="mailto:' + esc(c.email) + '"><span>' + esc(c.email) + '</span>' + ARROW + '</a>';
    if (c.phone) out += '<a class="btn btn-pink mag" href="tel:' + esc(c.phone.replace(/\s+/g, '')) + '"><span>' + esc(c.phone) + '</span></a>';
    if (c.linkedin) out += '<a class="btn btn-ghost mag" href="' + esc(c.linkedin) + '" target="_blank" rel="noopener"><span>LinkedIn</span></a>';
    if (c.cv) out += '<a class="btn btn-ghost mag" href="' + esc(c.cv) + '" download><span>Télécharger mon CV PDF</span></a>';
    var el = $('#contact-cta'); if (el) el.innerHTML = out;
  })();

  /* ================= Cartes animées : chaque décor a sa façon de poser ses textes =================
     hall : la carte pivote comme une porte · chiffres et galerie : distribuées comme des cartes à jouer
     métro : la plaque de station tombe et s'imprime · labo : balayage holographique
     bureau : les compétences s'ouvrent en éventail · ailleurs : la carte se lève vers nous.
     Elles rejouent à chaque passage ; un reflet balaie la carte, qui s'incline sous la souris. */
  var fxItems = [], fxHold = false;
  // entrée : la carte se pose · sortie : elle s'efface du côté où elle quitte l'écran (vers le haut si on descend)
  function fxSet(el, on, up) {
    var c = el.classList;
    if (on) { if (!c.contains('fx-in')) { c.add('fx-in'); c.remove('fx-out'); } }
    else if (c.contains('fx-in')) { c.remove('fx-in'); c.add('fx-out'); c.toggle('fx-o-dn', !up); }
  }
  // fin de diapo : chaque carte reprend l'état que lui donne l'écran ; celles qui sont loin retrouvent leur
  // entrée d'origine (porte, donne, plaque…), celle qu'on vient de quitter garde sa sortie pour un retour en arrière
  function fxSync() {
    fxItems.forEach(function (it) {
      var r = it.blk.getBoundingClientRect(), vis = Math.min(r.bottom, H) - Math.max(r.top, 0);
      if (vis > 0 && vis / Math.max(1, r.height) >= .18) fxSet(it.el, true);
      else if (vis <= 0) {
        fxSet(it.el, false, r.top < 0);
        if (r.bottom < -H * .5 || r.top > H * 1.5) it.el.classList.remove('fx-out', 'fx-o-dn');
      }
    });
  }
  function fxAt(y) {
    var c = y + H / 2;
    for (var i = 0; i < fxItems.length; i++) {
      var it = fxItems[i], r = it.blk.getBoundingClientRect(), t = r.top + sy;
      if (t <= c && c <= t + r.height) return it.el;
    }
    return null;
  }
  (function cardFx() {
    if (!('IntersectionObserver' in window)) return;
    function kind(blk) {
      var c = blk.classList;
      if (c.contains('lb-kpi') || /\bgal-/.test(blk.className)) return 'deal';
      if (c.contains('lb-cards')) return 'stack';
      if (c.contains('lb-who') || c.contains('lb-drive') || c.contains('lb-vision')) return 'door';
      if (c.contains('fl-blk')) return 'drop';
      if (/\blab-/.test(blk.className)) return 'type';
      if (c.contains('sk-blk')) return 'fan';
      return 'rise';
    }
    // titres : un mot après l'autre (les mots restent des mots : rien ne change pour le calage du texte)
    function words(el, start) {
      var i = start || 0;
      (function walk(n) {
        Array.prototype.slice.call(n.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            if (!c.nodeValue.trim()) return;
            var f = document.createDocumentFragment();
            c.nodeValue.split(/(\s+)/).forEach(function (w) {
              if (!w) return;
              if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return; }
              var sp = document.createElement('span'); sp.className = 'fw'; sp.style.setProperty('--i', i++); sp.textContent = w; f.appendChild(sp);
            });
            c.parentNode.replaceChild(f, c);
          } else if (c.nodeType === 1 && !c.classList.contains('fw')) {
            // texte en dégradé (or) : on l'anime d'un bloc pour garder le dégradé intact
            var cs = getComputedStyle(c), clip = cs.webkitBackgroundClip || cs.backgroundClip;
            if (clip === 'text') { c.classList.add('fw'); c.style.setProperty('--i', i++); } else walk(c);
          }
        });
      })(el);
      return i;
    }
    // au doigt et à la barre de défilement, l'observateur décide ; pendant une diapo, c'est elle (voir « Diapos »)
    var fxIO = new IntersectionObserver(function (es) {
      if (fxHold) return;
      es.forEach(function (e) {
        var el = e.target._fxp || e.target;
        if (e.isIntersecting && e.intersectionRatio >= .18) fxSet(el, true);
        else if (!e.isIntersecting) fxSet(el, false, e.boundingClientRect.top < 0);
      });
    }, { threshold: [0, .18, .4] });
    function track(blk, el) { blk._fxp = el; fxItems.push({ blk: blk, el: el }); fxIO.observe(blk); }
    $$('.lobby .lb-blk').forEach(function (blk) {
      var pn = blk.querySelector('.panel, .trl'); if (!pn || pn._fx) return;
      pn._fx = 1;
      var k = kind(blk);
      pn.classList.toggle('r', false);
      pn.classList.add('fx', 'fx-' + k);
      // côté de la charnière : là où la carte touche le bord de l'écran
      if (blk.classList.contains('fl-l') || blk.classList.contains('sk-l') || blk.classList.contains('tp-l') || pn.classList.contains('panel-r') || blk.classList.contains('gal-d')) pn.classList.add('fx-rgt');
      if (!RM) { var sh = document.createElement('i'); sh.className = 'fx-sh'; sh.setAttribute('aria-hidden', 'true'); pn.appendChild(sh); }
      var n = 0;
      $$('h2:not(.sr), h3:not(.sr), .lift-h, .lab-h, .off-h, .contact-h, .fl-h, .gal-h', pn).forEach(function (h) { n = words(h, n); });
      // les éléments d'une carte arrivent l'un après l'autre
      var kids = $$(k === 'fan' ? '.skp-l > li' : k === 'stack' ? '.wc' : '.kpis > li, .gal-proof, .fl-open, .ia-keys li, .ia-sug li, .ia-bar', pn);
      kids.forEach(function (c, i) { c.classList.toggle('r', false); c.classList.add('fx-c'); c.style.setProperty('--j', i); });
      if (RM) { pn.classList.add('fx-in'); return; }
      // on observe le bloc, pas la carte : la carte, encore déplacée ou masquée, ne serait jamais « visible »
      track(blk, pn);
      if (FINE) {
        pn.addEventListener('pointermove', function (e) {
          var b = pn.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
          pn.style.setProperty('--ty', (x * 7).toFixed(2)); pn.style.setProperty('--tx', (-y * 6).toFixed(2));
          pn.style.setProperty('--gx', ((x + .5) * 100).toFixed(1) + '%'); pn.style.setProperty('--gy', ((y + .5) * 100).toFixed(1) + '%');
          pn.classList.add('fx-hov');
        });
        pn.addEventListener('pointerleave', function () { pn.style.setProperty('--tx', 0); pn.style.setProperty('--ty', 0); pn.classList.toggle('fx-hov', false); });
      }
    });
    // les grandes phrases du sommet arrivent aussi mot à mot
    $$('.roof-k').forEach(function (el) { words(el, 0); el.classList.add('fx-words'); if (RM) el.classList.add('fx-in'); else track(el, el); });
    $$('.sig').forEach(function (el) { el.classList.add('fx-lines'); if (RM) el.classList.add('fx-in'); else track(el, el); });
    // les affiches éditoriales (Qui suis-je, Mon ADN) et la couverture s'effacent elles aussi dans le sens de la marche
    if (!RM) $$('.lobby .ed').forEach(function (a) { var blk = a.closest('.lb-blk'); if (blk) track(blk, a); });
    var cv = $('.cv'); if (cv && hero && !RM) { cv.classList.add('fx-in'); track(hero, cv); }
  })();

  /* ================= Révélations à observer ================= */
  $$('.r').forEach(function (el) { watch(el); });

  /* ================= Navigation ================= */
  var nav = $('#nav'), links = $$('.nav-links a'), burger = $('#burger'), navLinks = $('#nav-links');
  var secIds = ['apropos', 'adn', 'projets', 'parcours', 'ia', 'competences', 'contact'];
  var secs = secIds.map(function (id) { return document.getElementById(id); });
  burger.addEventListener('click', function () {
    var o = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(o)); navLinks.classList.toggle('open', o);
    doc.style.overflow = o ? 'hidden' : '';
  });
  links.forEach(function (a) { a.addEventListener('click', function () { if (navLinks.classList.contains('open')) burger.click(); }); });
  /* sommaire : rail des chapitres (ordinateur), barre précédent / suivant (mobile), touches 1 à 7.
     Un saut de chapitre passe par un bref fondu de couleur : la caméra se pose directement sur la bonne scène. */
  var rail = $$('#rail a'), mbN = $('#mb-n'), mbT = $('#mb-t'), chNames = ['Accueil'].concat(rail.map(function (a) { return a.querySelector('span').textContent; })), navCur = -2;
  function chapterY(i) {
    if (i < 0) return 0;
    var s = secs[i], m = s && s.querySelector('[data-t]'); if (!s) return 0;
    var el = m || s, r = el.getBoundingClientRect();
    return Math.max(0, r.top + sy + (m ? r.height / 2 - H / 2 : -(parseFloat(getComputedStyle(doc).scrollPaddingTop) || 0)));
  }
  function goTo(i) {
    i = clamp(i, -1, secs.length - 1);
    var id = i < 0 ? 'top' : secIds[i];
    var jump = function () {
      window.scrollTo(0, chapterY(i));
      if (G && G.snap) try { G.snap(); } catch (e) {}
      try { history.replaceState(null, '', '#' + id); } catch (e) {}
      var f = i < 0 ? $('#hero-name') : secs[i];
      if (f) { if (!f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1'); try { f.focus({ preventScroll: true }); } catch (e) {} }
    };
    if (RM || !wipe.animate || Math.abs(chapterY(i) - sy) < H * 1.5) { jump(); return; }
    wipe.style.setProperty('--wc', 'rgb(' + getComputedStyle(doc).getPropertyValue('--a').trim().split(/\s+/).join(',') + ')');
    wipe.getAnimations().forEach(function (an) { an.cancel(); });
    wipe.style.clipPath = 'none';
    wipe.animate([{ opacity: 0 }, { opacity: .92 }], { duration: 170, easing: 'ease-in', fill: 'forwards' }).onfinish = function () {
      jump();
      requestAnimationFrame(function () {
        wipe.animate([{ opacity: .92 }, { opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' }).onfinish = function () { wipe.getAnimations().forEach(function (an) { an.cancel(); }); wipe.style.clipPath = ''; };
      });
    };
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var id = a.getAttribute('href').slice(1), k = id === 'top' ? -1 : secIds.indexOf(id);
    if (k < -1 || (k === -1 && id !== 'top')) return;
    e.preventDefault(); goTo(k);
  });
  $('#mb-p').addEventListener('click', function () { goTo((navCur < -1 ? -1 : navCur) - 1); });
  $('#mb-nx').addEventListener('click', function () { goTo((navCur < -1 ? -1 : navCur) + 1); });
  $('#mb-c').addEventListener('click', function () { burger.click(); });
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || dealOpen || (qv && qv.open) || (lb && lb.open) || (ws && ws.classList.contains('on') && !ws.classList.contains('done'))) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (/^[0-7]$/.test(e.key)) { e.preventDefault(); goTo(+e.key - 1); }
  });
  /* repères mesurés une fois (au chargement et au redimensionnement) : plus aucune lecture de mise en page
     à chaque image. Pour chaque chapitre : son haut et le centre de chacun de ses panneaux (ses « étapes »). */
  var secTop = [], secSteps = [], prog = $('#prog-i'), progBox = $('#prog'), mbS = $('#mb-s'), mbar = $('#mbar'), stepKey = '';
  function measureNav() {
    secTop = secs.map(function (s) { return s ? s.getBoundingClientRect().top + sy : 1e9; });
    secSteps = secs.map(function (s) {
      return s ? $$('[data-t]', s).map(function (b) { var r = b.getBoundingClientRect(); return r.top + sy + r.height / 2; }) : [];
    });
    // repères de chapitre sur la barre de progression
    if (progBox) {
      $$('s', progBox).forEach(function (e) { e.remove(); });
      secTop.forEach(function (t, i) { if (i && t < 1e9) { var e = document.createElement('s'); e.style.left = (clamp((t - H * .45) / docH, 0, 1) * 100).toFixed(2) + '%'; progBox.appendChild(e); } });
    }
  }
  function stepNav(p) {
    var y = sy;
    nav.classList.toggle('solid', y > H * .5);
    if (!navLinks.classList.contains('open')) nav.classList.toggle('hide', vel > 2 && y > H && !dealOpen);
    if (vel < -2) nav.classList.remove('hide');
    if (prog) prog.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    var cur = -1;
    for (var i = 0; i < secTop.length; i++) if (secTop[i] - y < H * .45) cur = i;
    // étape dans le chapitre : panneau dépassé le plus proche (l'ADN compte ses trois traits)
    var n = 0, k = 0;
    if (cur >= 0) {
      var st = secSteps[cur] || [], c = y + H * .5;
      if (secIds[cur] === 'adn') { n = 3; k = edI; }
      else if (st.length > 1) { n = st.length; for (var j = 0; j < st.length; j++) if (st[j] - H * .3 <= c) k = j; }
    }
    var sk = cur + ':' + k + '/' + n;
    if (sk !== stepKey) {
      stepKey = sk;
      var sp = n ? (k + 1) / n : 0;
      if (mbS) mbS.textContent = n ? (k + 1) + '/' + n : '';
      if (mbar) mbar.style.setProperty('--sp', sp.toFixed(3));
      rail.forEach(function (a, i) { a.style.setProperty('--sp', i === cur ? (n ? sp : 1).toFixed(3) : i < cur ? 1 : 0); });
    }
    if (cur === navCur) return;
    navCur = cur;
    links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
    rail.forEach(function (a, i) { a.classList.toggle('on', i === cur); a.classList.toggle('past', i < cur); if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    mbN.textContent = String(cur + 1).padStart(2, '0'); mbT.textContent = chNames[cur + 1];
    $('#mb-p').disabled = cur < 0; $('#mb-nx').disabled = cur >= secs.length - 1;
  }

  /* ================= Diapos : un panneau à la fois (souris, pavé tactile, clavier) =================
     Un cran de molette, un geste du pavé tactile, ↓ / ↑, Page suivante, Espace amènent le panneau suivant
     (ou précédent) au centre de l'écran ; le voyage 3D se joue pendant le glissé. Un panneau plus haut
     que l'écran se lit d'abord en défilement normal jusqu'à son bord. Au doigt : défilement libre.
     La barre de défilement, les touches Début / Fin et les chiffres 0 à 7 restent disponibles. */
  var stops = [], slide = null, lastWheel = 0, slideEnd = 0, slideQ = 0, navD = 0;
  // sens de la marche, lu par les entrées (une carte jamais vue arrive du haut quand on remonte)
  function navDir(d) { if (d === navD) return; navD = d; doc.classList.toggle('nav-up', d < 0); doc.classList.toggle('nav-dn', d > 0); }
  function measureStops() {
    var list = [{ y: 0, top: 0, bot: H }];
    $$('.st-blk, .lb-blk:not(.ed-blk), .snap-pt').forEach(function (el) {
      var r = el.getBoundingClientRect(), mid = r.top + sy + r.height / 2;
      if (!r.height && !el.classList.contains('snap-pt')) return;
      // hauteur lue sur le contenu (le bloc lui-même fait toujours au moins un écran)
      var top = mid, bot = mid;
      Array.prototype.forEach.call(el.children, function (c) {
        var q = c.getBoundingClientRect(); if (!q.height) return;
        top = Math.min(top, q.top + sy); bot = Math.max(bot, q.bottom + sy);
      });
      list.push({ y: clamp(mid - H / 2, 0, docH), top: top, bot: bot });
    });
    list.push({ y: docH, top: docH, bot: docH + H });
    list.sort(function (a, b) { return a.y - b.y; });
    stops = list.filter(function (s, i) { return !i || s.y - list[i - 1].y > 40; });
  }
  function slideOff(keys) {
    return RM || (!keys && !FINE) || dealOpen || (qv && qv.open) || (lb && lb.open) || navLinks.classList.contains('open') || gateOn || introOn || doc.style.overflow === 'hidden';
  }
  // panneau plus haut que l'écran : on le lit jusqu'au bord avant de passer au suivant
  function tallLeft(dir) {
    var c = sy + H / 2;
    for (var i = 0; i < stops.length; i++) {
      var s = stops[i];
      if (s.bot - s.top > H - 24 && s.top <= c && c <= s.bot) return dir > 0 ? s.bot > sy + H + 4 : s.top < sy - 4;
    }
    return false;
  }
  function slideTo(dir) {
    var t = null, i;
    if (dir > 0) { for (i = 0; i < stops.length; i++) if (stops[i].y > sy + 6) { t = stops[i]; break; } }
    else { for (i = stops.length - 1; i >= 0; i--) if (stops[i].y < sy - 6) { t = stops[i]; break; } }
    if (!t) return;
    var d = Math.abs(t.y - sy) / H;
    slide = { from: sy, to: t.y, t0: performance.now(), dur: 640 + Math.min(1, Math.max(0, d - 1)) * 420, dir: dir, set: sy, out: fxAt(sy), inn: fxAt(t.y), fired: false };
    // la carte quittée part tout de suite, dans le sens de la marche ; la suivante se pose pendant le glissé
    navDir(dir);
    fxHold = true;
    if (slide.out && slide.out !== slide.inn) fxSet(slide.out, false, dir > 0);
  }
  function slideDone() { slide = null; fxHold = false; fxSync(); }
  function stepSlide(now) {
    if (!slide) return;
    var y0 = window.scrollY || window.pageYOffset || 0;
    // la barre de défilement ou un saut de chapitre a repris la main : on s'efface
    if (Math.abs(y0 - slide.set) > 3) { slideQ = 0; slideDone(); return; }
    var k = clamp((now - slide.t0) / slide.dur, 0, 1), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    slide.set = Math.round(slide.from + (slide.to - slide.from) * e);
    window.scrollTo(0, slide.set);
    // la carte d'arrivée démarre au tiers du glissé : elle finit de se poser juste après l'arrêt
    if (!slide.fired && k >= .35) { slide.fired = true; if (slide.inn) fxSet(slide.inn, true); }
    if (k >= 1) { slideDone(); slideEnd = now; if (slideQ) { var q = slideQ; slideQ = 0; slideTo(q); } }
  }
  window.addEventListener('wheel', function (e) {
    if (slideOff(false) || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (e.target.closest && e.target.closest('.deal, .qv, .lb, .gal-strip, .nav-links')) return;
    var dir = e.deltaY > 0 ? 1 : -1, now = performance.now();
    if (!slide && tallLeft(dir)) { lastWheel = now; return; }
    e.preventDefault();
    // un cran de molette (pas entier, grand) compte toujours ; un geste du pavé tactile compte une fois,
    // on ignore son élan jusqu'à ce qu'il retombe
    var notch = e.deltaMode === 1 || (Math.abs(e.deltaY) >= 80 && e.deltaY % 1 === 0);
    var fresh = now - lastWheel > 170;
    lastWheel = now;
    if (slide) { if (notch && dir === slide.dir && now - slide.t0 > 180) slideQ = dir; return; }
    if (fresh || (notch && now - slideEnd > 60)) slideTo(dir);
  }, { passive: false });
  document.addEventListener('keydown', function (e) {
    if (slideOff(true) || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    var t = e.target;
    if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    var k = e.key, dir = k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey) ? 1 : k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey) ? -1 : 0;
    if (!dir) return;
    if (k === ' ' && t && t.closest && t.closest('button, a, summary, [role="button"]')) return;
    if (!slide && tallLeft(dir)) return;
    e.preventDefault();
    if (slide) slideQ = dir; else slideTo(dir);
  });

  /* ================= Curseur et aimant ================= */
  var cur = $('#cur'), curT = $('#cur-t'), cx = 0, cy = 0;
  if (FINE && !RM) {
    doc.classList.add('has-cursor');
    window.addEventListener('pointerover', function (e) {
      var t = e.target.closest && e.target.closest('[data-cur], a, button');
      var label = t && t.getAttribute('data-cur');
      cur.classList.toggle('on', !!t);
      curT.textContent = label || '';
      curT.style.display = label ? '' : 'none';
    });
  }
  var mags = [];
  function bindMag(root) {
    if (!FINE || RM) return;
    $$('.mag', root).forEach(function (m) {
      if (m._mag) return; m._mag = 1;
      m.addEventListener('pointermove', function (e) {
        var b = m.getBoundingClientRect();
        m.style.transform = 'translate(' + ((e.clientX - b.left - b.width / 2) * .25).toFixed(1) + 'px,' + ((e.clientY - b.top - b.height / 2) * .35).toFixed(1) + 'px)';
      });
      m.addEventListener('pointerleave', function () { m.style.transform = ''; });
    });
  }
  function bindTilt(root) {
    if (!FINE || RM) return;
    $$('.tilt', root).forEach(function (t) {
      if (t._tilt) return; t._tilt = 1;
      t.addEventListener('pointermove', function (e) {
        var b = t.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
        t.style.transform = 'rotateY(' + ((x - .5) * 10).toFixed(2) + 'deg) rotateX(' + ((.5 - y) * 10).toFixed(2) + 'deg) translateZ(0)';
        t.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); t.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
      t.addEventListener('pointerleave', function () { t.style.transform = ''; });
    });
  }
  bindMag(document); bindTilt(document);
  window.addEventListener('pointermove', function (e) {
    mouse.x = e.clientX; mouse.y = e.clientY;
    mouse.nx = e.clientX / W * 2 - 1; mouse.ny = e.clientY / H * 2 - 1;
  }, { passive: true });

  /* ================= Dossiers projets ================= */
  var deal = $('#deal'), dealScroll = $('#deal-scroll'), dealX = $('#deal-x'), dealProg = $('#deal-prog'), wipe = $('#wipe');
  var dealOpen = null, pushed = false, lastFocus = null, busy = false;
  function dealById(id) { for (var i = 0; i < S.deals.length; i++) if (S.deals[i].id === id) return S.deals[i]; return null; }

  function renderDeal(d) {
    var i = S.deals.indexOf(d), nx = S.deals[(i + 1) % S.deals.length];
    var h = '<header class="dl-hero"><span class="dl-bgword" aria-hidden="true">' + esc(d.name) + '</span>' +
      '<p class="dl-meta"><span>' + esc(d.kicker) + '</span><span>' + esc(d.when) + '</span></p>' +
      '<h2 class="dl-name" id="deal-title" tabindex="-1">' + esc(d.name) + (d.dot ? '<span aria-hidden="true">' + d.dot + '</span>' : '') + '</h2>' +
      '<p class="dl-hook"><b>' + esc(d.hook) + '</b></p></header>';
    h += '<div class="dl-body"><div class="dl-wrap">';
    h += '<div class="dl-intro"><p class="dl-role r"><b>' + esc(d.role[0]) + '</b><span>' + esc(d.role[1]) + '</span></p><div class="dl-intro-p">' +
      d.intro.map(function (p) { return '<p class="r">' + esc(p) + '</p>'; }).join('') + '</div></div>';
    d.blocks.forEach(function (b) { h += block(b, d); });
    h += '</div><button class="dl-next" type="button" data-deal="' + nx.id + '" style="--nc:' + nx.color + ';--nk:' + nx.ink + '" data-cur="Suivant"><small>Dossier suivant</small><b>' + esc(nx.name) + ' →</b></button></div>';
    return h;
  }
  function kick(b) { return b.k ? '<p class="blk-k r"><span>' + esc(b.k) + '</span></p>' : ''; }
  function block(b) {
    switch (b.t) {
      case 'lead':
        return '<section class="blk blk-lead">' + kick(b) + '<h3 class="blk-h r">' + esc(b.h) + '</h3><div class="blk-p">' +
          b.p.map(function (p) { return '<p class="r">' + esc(p) + '</p>'; }).join('') + '</div></section>';
      case 'points':
        return '<section class="blk">' + kick(b) + (b.h ? '<h3 class="blk-h r">' + esc(b.h) + '</h3>' : '') + (b.intro ? '<p class="blk-intro r">' + esc(b.intro) + '</p>' : '') +
          '<div class="pts">' + b.items.map(function (it) { return '<article class="pt r"><h4>' + esc(it.h) + '</h4><p>' + esc(it.p) + '</p></article>'; }).join('') + '</div></section>';
      case 'stats':
        return '<section class="blk"><div class="sts" style="--n:' + b.items.length + '">' + b.items.map(function (s, k) {
          var v = s.txt ? esc(s.txt) : '<span class="cnt" data-n="' + s.n + '" data-suf="' + esc(s.suf) + '">' + fmt(s.n) + esc(s.suf) + '</span>';
          return '<div class="st r" style="--d:' + k * .08 + 's"><b>' + v + '</b><span>' + esc(s.l) + '</span></div>';
        }).join('') + '</div>' + (b.note ? '<p class="sts-note r">' + esc(b.note) + '</p>' : '') + '</section>';
      case 'quote':
        return '<section class="blk qt">' + kick(b) + '<blockquote class="r">« ' + esc(b.q).split(' ').map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ') + ' »</blockquote></section>';
      case 'win':
        return '<section class="blk win r"><canvas aria-hidden="true"></canvas><div class="win-big">' + esc(b.big) + '</div><div>' + kick(b) + '<h3>' + esc(b.h) + '</h3>' +
          b.p.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div></section>';
      case 'big':
        return '<section class="blk">' + kick(b) + '<div class="bigv r"><b>' + esc(b.big) + '</b><h3>' + esc(b.h) + '</h3></div></section>';
      case 'gallery':
        return '<section class="blk"><div class="gal-strip" tabindex="0" aria-label="Galerie, faites défiler horizontalement">' + b.items.map(function (g, k) {
          return '<button class="gal-it" type="button" data-g="' + k + '" data-cur="Voir" style="aspect-ratio:' + g[1] + '/' + g[2] + '"><img src="' + img(g[0], 700) + '" srcset="' + srcset(g[0]) + '" sizes="60vw" alt="' + esc(g[3]) + '" loading="lazy" decoding="async" width="' + g[1] + '" height="' + g[2] + '"></button>';
        }).join('') + '</div><p class="gal-cap">' + esc(b.caption) + '</p></section>';
      case 'sessions':
        var C = 2 * Math.PI * 150;
        return '<section class="blk ses"><div class="dial r" aria-hidden="true"><svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="150" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="18"/>' +
          '<circle class="ring" cx="200" cy="200" r="150" style="stroke-dasharray:0 ' + C + '"/>' +
          '<g class="ticks"><text x="200" y="30" text-anchor="middle">60</text><text x="378" y="205" text-anchor="middle">15</text><text x="200" y="384" text-anchor="middle">30</text><text x="22" y="205" text-anchor="middle">45</text></g></svg>' +
          '<div class="dial-c"><div><b class="dial-n">5</b><span>minutes</span></div></div></div>' +
          '<div><div class="ses-tabs" role="group" aria-label="Durée de la séance">' + b.items.map(function (s, k) {
            return '<button type="button" aria-pressed="' + (k === 0) + '" data-k="' + k + '">' + s.min + ' min</button>';
          }).join('') + '</div><p class="ses-name" aria-live="polite">' + esc(b.items[0].name) + '</p><p class="ses-text">' + esc(b.items[0].text) + '</p><p class="ses-cap">' + esc(b.caption) + '</p></div></section>';
      case 'planning':
        return '<section class="blk dl-plan r">' + planHTML(true) + '<p class="plan-cap">AC : accueil · CA : caisse · – : repos — ' + esc(b.caption) + '</p></section>';
    }
    return '';
  }
  function fmt(n) { return Math.round(n).toLocaleString('fr-FR'); }

  function wireDeal(d) {
    // compteurs
    $$('.cnt', dealScroll).forEach(function (c) {
      var n = +c.getAttribute('data-n'), suf = c.getAttribute('data-suf');
      c.textContent = '0' + suf;
      c.closest('.st')._onIn = function () {
        if (RM) { c.textContent = fmt(n) + suf; return; }
        var t0 = performance.now(), dur = 1600;
        (function f(now) { var t = clamp((now - t0) / dur, 0, 1); c.textContent = fmt(n * ease(t)) + suf; if (t < 1) requestAnimationFrame(f); })(t0);
      };
    });
    // séances
    var ses = $('.ses', dealScroll);
    if (ses) {
      var items = d.blocks.filter(function (b) { return b.t === 'sessions'; })[0].items;
      var ring = $('.ring', ses), C = 2 * Math.PI * 150, nEl = $('.dial-n', ses), nm = $('.ses-name', ses), tx = $('.ses-text', ses), btns = $$('.ses-tabs button', ses), auto = null;
      var setK = function (k) {
        var s = items[k];
        ring.style.strokeDasharray = (C * s.min / 60).toFixed(1) + ' ' + C.toFixed(1);
        nEl.textContent = s.min; nm.textContent = s.name; tx.textContent = s.text;
        btns.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === k)); });
      };
      btns.forEach(function (b) { b.addEventListener('click', function () { clearInterval(auto); setK(+b.getAttribute('data-k')); }); });
      $('.dial', ses)._onIn = function () {
        setK(0);
        if (!RM) { var k = 0; auto = setInterval(function () { if (!dealOpen) return clearInterval(auto); k = (k + 1) % items.length; setK(k); }, 3200); }
      };
    }
    // planning
    $$('.dl-plan', dealScroll).forEach(function (p) { p._onIn = function () { $('.plan', p).classList.add('go'); }; });
    // victoire : confettis
    $$('.win', dealScroll).forEach(function (w) { w._onIn = function () { confetti($('canvas', w), d); }; });
    // galerie
    $$('.gal-strip', dealScroll).forEach(function (strip) {
      var g = d.blocks.filter(function (b) { return b.t === 'gallery'; })[0].items;
      var down = null, moved = false;
      strip.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = { x: e.clientX, s: strip.scrollLeft }; moved = false; });
      window.addEventListener('pointermove', function (e) {
        if (!down) return; var dx = e.clientX - down.x;
        if (Math.abs(dx) > 5) { moved = true; strip.classList.add('drag'); }
        strip.scrollLeft = down.s - dx;
      });
      window.addEventListener('pointerup', function () { down = null; strip.classList.remove('drag'); });
      $$('.gal-it', strip).forEach(function (b) {
        b.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; return; } openLb(g, +b.getAttribute('data-g')); });
      });
    });
    bindMag(deal); bindTilt(deal);
    $$('.r', dealScroll).forEach(function (el) {
      if (dealIO) dealIO.observe(el);
      else { el.classList.add('in'); if (el._onIn) el._onIn(); }
    });
  }

  function confetti(cv, d) {
    if (RM || !cv) return;
    var ctx = cv.getContext('2d'), b = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = b.width * dpr; cv.height = b.height * dpr; ctx.scale(dpr, dpr);
    var cols = [d.ink, d.accent, '#ffffff', '#FF3D7F', '#2B5BFF'], ps = [];
    for (var i = 0; i < 140; i++) ps.push({ x: b.width * (.2 + Math.random() * .2), y: b.height * .6, vx: (Math.random() * 1.2 - .2) * 13, vy: -6 - Math.random() * 13, r: Math.random() * 6, vr: Math.random() * .4 - .2, w: 5 + Math.random() * 8, h: 3 + Math.random() * 6, c: cols[i % cols.length] });
    var t0 = performance.now();
    (function f(now) {
      var t = (now - t0) / 1000; ctx.clearRect(0, 0, b.width, b.height);
      ps.forEach(function (p) { p.vy += .38; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = clamp(3 - t, 0, 1); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); });
      if (t < 3) requestAnimationFrame(f); else ctx.clearRect(0, 0, b.width, b.height);
    })(t0);
  }

  function setVars(el, d) { el.style.setProperty('--c', d.color); el.style.setProperty('--k', d.ink); el.style.setProperty('--a', d.accent); }
  function animWipe(color, x, y, inOut, cb) {
    if (RM || !wipe.animate) { cb(); return; }
    wipe.style.setProperty('--wc', color);
    var R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 20;
    var from = 'circle(0px at ' + x + 'px ' + y + 'px)', to = 'circle(' + R + 'px at ' + x + 'px ' + y + 'px)';
    var a = wipe.animate([{ clipPath: inOut ? from : to }, { clipPath: inOut ? to : from }], { duration: inOut ? 700 : 600, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' });
    a.onfinish = function () { cb(); if (!inOut) { a.cancel(); } };
    return a;
  }
  function openDeal(id, x, y, push) {
    var d = dealById(id); if (!d || busy) return;
    if (x == null) { x = W / 2; y = H / 2; }
    busy = true;
    if (!dealOpen) lastFocus = document.activeElement;
    if (push) { try { history.pushState({ deal: id }, '', '#dossier-' + id); pushed = true; } catch (e) {} }
    var show = function () {
      setVars(deal, d); setVars(wipe, d);
      dealScroll.innerHTML = renderDeal(d);
      $$('.dl-name', dealScroll).forEach(function (n) { splitChars(n); });
      deal.hidden = false; deal.classList.remove('show');
      dealScroll.scrollTop = 0;
      doc.style.overflow = 'hidden';
      dealOpen = d;
      wireDeal(d); fitAll(dealScroll);
      requestAnimationFrame(function () { requestAnimationFrame(function () { deal.classList.add('show'); }); });
      var t = $('#deal-title'); if (t) t.focus({ preventScroll: true });
      if (!RM && wipe.animate) {
        wipe.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = function () { wipe.getAnimations().forEach(function (a) { a.cancel(); }); busy = false; };
      } else busy = false;
    };
    if (RM) { show(); return; }
    wipe.style.opacity = 1;
    animWipe(d.color, x, y, true, show);
  }
  function closeDeal(viaHistory) {
    if (!dealOpen || busy) return;
    var d = dealOpen;
    var done = function () {
      deal.hidden = true; deal.classList.remove('show'); dealScroll.innerHTML = '';
      doc.style.overflow = ''; dealOpen = null;
      if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
      busy = false;
    };
    if (!viaHistory) {
      if (pushed) { pushed = false; try { history.back(); return; } catch (e) {} }
      else { try { history.replaceState(null, '', location.pathname + location.search + '#projets'); } catch (e) {} }
    }
    if (RM || !deal.animate) { done(); return; }
    busy = true;
    var b = dealX.getBoundingClientRect();
    deal.animate([{ clipPath: 'circle(150% at ' + (b.left + b.width / 2) + 'px ' + (b.top + b.height / 2) + 'px)' }, { clipPath: 'circle(0px at ' + (b.left + b.width / 2) + 'px ' + (b.top + b.height / 2) + 'px)' }], { duration: 650, easing: 'cubic-bezier(.76,0,.24,1)' }).onfinish = done;
    void d;
  }
  function route() {
    var m = /^#dossier-([\w-]+)$/.exec(location.hash);
    if (m) { if (!dealOpen || dealOpen.id !== m[1]) { if (dealOpen) { dealOpen = null; busy = false; } openDeal(m[1], W / 2, H / 2, false); } }
    else if (dealOpen) { pushed = false; closeDeal(true); }
  }
  window.addEventListener('popstate', route);
  window.addEventListener('hashchange', route);
  dealX.addEventListener('click', function () { closeDeal(false); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-deal]');
    if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (qv && qv.open) qv.close(); // depuis la vue rapide
    var id = t.getAttribute('data-deal');
    if (dealOpen) {
      if (dealOpen.id === id) return;
      var d = dealById(id);
      try { history.replaceState({ deal: id }, '', '#dossier-' + id); } catch (err) {}
      var r = t.getBoundingClientRect();
      busy = true;
      animWipe(d.color, r.left + r.width / 2, r.top + r.height / 2, true, function () { busy = false; dealOpen = null; deal.hidden = true; openDealDirect(id); });
    } else openDeal(id, e.clientX, e.clientY, true);
  }, true);
  function openDealDirect(id) {
    var d = dealById(id); if (!d) return;
    setVars(deal, d);
    dealScroll.innerHTML = renderDeal(d);
    $$('.dl-name', dealScroll).forEach(function (n) { splitChars(n); });
    deal.hidden = false; deal.classList.remove('show'); dealScroll.scrollTop = 0; dealOpen = d;
    wireDeal(d); fitAll(dealScroll);
    requestAnimationFrame(function () { requestAnimationFrame(function () { deal.classList.add('show'); }); });
    var t = $('#deal-title'); if (t) t.focus({ preventScroll: true });
    if (wipe.animate) wipe.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = function () { wipe.getAnimations().forEach(function (a) { a.cancel(); }); };
  }
  dealScroll.addEventListener('scroll', function () {
    var m = dealScroll.scrollHeight - dealScroll.clientHeight;
    dealProg.style.transform = 'scaleX(' + (m > 0 ? dealScroll.scrollTop / m : 0) + ')';
  }, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (lb.open) return;
    if (e.key === 'Escape' && dealOpen) { e.preventDefault(); closeDeal(false); }
    if (e.key === 'Tab' && dealOpen) {
      var f = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', deal).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // les apparitions du dossier observent le conteneur qui défile
  var dealIO = (RM || !('IntersectionObserver' in window)) ? null : new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); if (e.target._onIn) e.target._onIn(); dealIO.unobserve(e.target); } });
  }, { root: dealScroll, threshold: .1 });

  /* ================= Visionneuse ================= */
  var lb = $('#lb'), lbImg = $('#lb-img'), lbCap = $('#lb-cap'), lbList = [], lbI = 0;
  function showLb() { var g = lbList[lbI]; lbImg.src = img(g[0], 1400); lbImg.alt = g[3]; lbCap.textContent = g[3] + ' · ' + (lbI + 1) + ' / ' + lbList.length; }
  function openLb(list, i) { lbList = list; lbI = i; showLb(); if (lb.showModal) lb.showModal(); else lb.setAttribute('open', ''); }
  $('#lb-prev').addEventListener('click', function () { lbI = (lbI - 1 + lbList.length) % lbList.length; showLb(); });
  $('#lb-next').addEventListener('click', function () { lbI = (lbI + 1) % lbList.length; showLb(); });
  $('#lb-x').addEventListener('click', function () { lb.close ? lb.close() : lb.removeAttribute('open'); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') $('#lb-prev').click();
    if (e.key === 'ArrowRight') $('#lb-next').click();
  });

  /* ================= Scène 3D : New York (ny-*.js) ================= */
  var G = null;
  function initGL() {
    var c = $('#gl');
    if (!window.THREE || !window.NY || !NY.start || !c) return null;
    try { return NY.start(c, { small: W < 760, rm: RM }); } catch (e) { if (window.console) console.warn(e); return null; }
  }

  /* ================= Vue rapide ================= */
  var qv = $('#qv'), qvIn = $('#qv-in');
  function contactLinks(cls) {
    var c = S.contact || {}, out = '';
    if (c.cv) out += '<a class="btn btn-gold ' + cls + '" href="' + esc(c.cv) + '" download><span>Télécharger mon CV</span></a>';
    if (c.email) out += '<a class="btn btn-ghost ' + cls + '" href="mailto:' + esc(c.email) + '"><span>Envoyer un mail</span></a>';
    if (c.linkedin) out += '<a class="btn btn-ghost ' + cls + '" href="' + esc(c.linkedin) + '" target="_blank" rel="noopener"><span>LinkedIn</span></a>';
    if (c.phone) out += '<a class="btn btn-ghost ' + cls + '" href="tel:' + esc(c.phone.replace(/\s+/g, '')) + '"><span>' + esc(c.phone) + '</span></a>';
    return out;
  }
  if (qv && qvIn) {
    qvIn.innerHTML =
      '<p class="qv-k">Vue rapide</p><h2 id="qv-h" class="qv-h">Kenzo Becker</h2>' +
      '<p class="qv-sum">19 ans · Étudiant en deuxième année de BUT GACO · Entrepreneur. Je recherche un <strong>stage de huit semaines en banque et assurances</strong>, du <strong>19 avril au 12 juin 2027</strong>.</p>' +
      '<ul class="qv-kpis"><li><b>30 000 €</b><span>CA cumulé · KB Compagny</span></li><li><b>500+</b><span>ventes réalisées</span></li><li><b>6 000 €</b><span>meilleur mois</span></li><li><b>20 → 5</b><span>entreprises prospectées, partenariats</span></li></ul>' +
      '<h3 class="qv-t">Les dossiers</h3><div class="qv-deals">' + S.deals.map(function (d) {
        return '<button type="button" class="qv-deal" data-deal="' + esc(d.id) + '" style="--c:' + d.color + ';--k:' + d.ink + '"><b>' + esc(d.name) + '</b><span>' + esc(d.key.v) + ' · ' + esc(d.key.l) + '</span></button>';
      }).join('') + '</div>' +
      '<h3 class="qv-t">Compétences</h3><ul class="qv-sk">' + S.skills.map(function (k) { return '<li><b>' + esc(k.name) + '</b><span>' + esc(k.proof) + '</span></li>'; }).join('') + '</ul>' +
      '<h3 class="qv-t">Contact</h3><p class="qv-facts">Rimogne · Permis B · Mobile dans les Ardennes</p>' +
      '<div class="qv-cta">' + (contactLinks('') || '') + '<a class="btn btn-ghost" href="#contact" data-qv-close><span>Aller au contact</span></a></div>';
    // les boutons .qv-deal passent par le gestionnaire [data-deal] global
    $$('[data-qv-close]', qvIn).forEach(function (a) { a.addEventListener('click', function () { qv.close(); }); });
    $('#qv-x').addEventListener('click', function () { qv.close(); });
    qv.addEventListener('click', function (e) { if (e.target === qv) qv.close(); });
    $$('[data-qv], #qv-open').forEach(function (b) { b.addEventListener('click', function () { if (introOn) endIntro(true); if (qv.showModal) qv.showModal(); else qv.setAttribute('open', ''); }); });
  }
  (function () { var c = $('#hero-cta'), cv = (S.contact || {}).cv; if (c && cv) c.insertAdjacentHTML('beforeend', '<a class="btn btn-ghost mag" href="' + esc(cv) + '" download><span>Mon CV</span></a>'); })();

  /* ================= Son ================= */
  var snd = $('#snd');
  if (snd) {
    if (!window.KBSound || !KBSound.ok) snd.hidden = true;
    snd.addEventListener('click', function () { setSound(!KBSound.on); });
  }

  /* ================= Textes qui tiennent dans leur cadre ================= */
  var FIT = '.cv-name, .adn-h > span, .st-h > *, .st-in, .drive-h, .kpi-h, .vision-h, .adn-h, .road-h, .deals-h, .dc-name, .ia-h, .ia-h3, .ia-fh, .skills-h, .contact-h, .sk h3, .use h3, .wc-k, .rp-card h3, .road-end p, .pf b, .dl-name, .dl-hook, .blk-h, .ses-name, .win-big, .win h3, .bigv b, .bigv h3, .qt blockquote, .dl-next b, .st b, .pt h4, .dl-role b, .kpis b, .qv-h, .gal-h, .gal-s, .tp-name, .tp-key b, .lift-h, .fl-h, .lab-h, .lab-h3, .off-h, .skp-h, .skp-l b, .tr-big, .sig span';
  function fitW(el, min) {
    el.style.fontSize = '';
    if (!el.clientWidth) return;
    var fs = parseFloat(getComputedStyle(el).fontSize), g = 0;
    while (el.scrollWidth > el.clientWidth + 1 && fs > (min || 14) && g++ < 50) { fs *= .94; el.style.fontSize = fs.toFixed(1) + 'px'; }
  }
  function fitH(box, el, min) {
    if (!box || !el || !box.clientHeight) return;
    var fs = parseFloat(getComputedStyle(el).fontSize), g = 0;
    while (box.scrollHeight > box.clientHeight + 1 && fs > (min || 20) && g++ < 50) { fs *= .94; el.style.fontSize = fs.toFixed(1) + 'px'; }
  }
  function fitAll(root) {
    $$(FIT, root || document).forEach(function (el) { fitW(el); });
    if (!root || root === document) {
      $$('.dc-l').forEach(function (l) { fitH(l, $('.dc-name', l), 30); fitH(l, $('.dc-hook', l), 14); fitH(l, $('.dc-key b', l), 22); });
    } else {
      var hh = $('.dl-hero', root); if (hh) fitH(hh, $('.dl-name', hh), 40);
    }
  }

  /* ================= Défilement → position de la caméra ================= */
  var marks = [];
  function measureMarks() {
    marks = $$('[data-t]').map(function (el) {
      var r = el.getBoundingClientRect(), top = r.top + sy;
      var a = el.id === 'top' ? top + H * .5 : top + r.height * .5;
      return { y: a, t: +el.getAttribute('data-t') };
    }).sort(function (a, b) { return a.y - b.y; });
  }
  function scrollT() {
    if (!marks.length) return 0;
    var y = sy + H * .5;
    if (y <= marks[0].y) return marks[0].t;
    for (var i = 1; i < marks.length; i++) {
      if (y <= marks[i].y) { var a = marks[i - 1], b = marks[i]; return a.t + (b.t - a.t) * (y - a.y) / Math.max(1, b.y - a.y); }
    }
    return marks[marks.length - 1].t;
  }

  /* ================= Boucle ================= */
  var docH = 1;
  function measure() {
    W = window.innerWidth; H = window.innerHeight; sy = window.scrollY || window.pageYOffset || 0;
    docH = Math.max(1, document.documentElement.scrollHeight - H);
    fitAll(document); if (dealOpen) fitAll(dealScroll);
    measureTapes(); measureMarks(); measureNav(); measureStops();
    if (G) G.resize(W, H);
  }
  var glFirst = true, glReady = false, lastT = -1, scrollAt = 0, scrimV = 0, scrim = $('#scrim'), lastDoor = 0, wasCut = 0, wasMv = false, wasPass = false, lastWh = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    stepSlide(now);
    sy = window.scrollY || window.pageYOffset || 0;
    if (sy !== lastSy) { scrollAt = now; if (!slide && Math.abs(sy - lastSy) > 1) navDir(sy > lastSy ? 1 : -1); }
    vel = lerp(vel, sy - lastSy, .25); lastSy = sy;
    var p = clamp(sy / docH, 0, 1);
    var T = scrollT();
    stepGate(now);
    stepIntro(now);

    // bandeaux
    if (!RM) tapes.forEach(function (t) {
      t.x += t.dir * (1.1 + Math.min(Math.abs(vel), 60) * .35);
      if (t.w) { if (t.x < -t.w) t.x += t.w; if (t.x > 0) t.x -= t.w; }
      t.el.style.transform = 'translate3d(' + t.x.toFixed(1) + 'px,0,0)';
    });
    stepStack();
    stepNav(p);

    // curseur
    if (FINE && !RM) { cx = lerp(cx, mouse.x, .22); cy = lerp(cy, mouse.y, .22); cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)'; }

    // voile : absent dans la rue et le hall (les textes ont leur propre verre), présent ensuite
    var vt = G ? G.T : T;
    // les textes des dernières scènes ont leur propre verre : pas de voile, sauf au-dessus du pied de page
    var st = 0;
    scrimV = lerp(scrimV, st, RM ? 1 : .08);
    scrim.style.opacity = scrimV.toFixed(3);
    doc.classList.toggle('in-lobby', vt > 3.25);
    stepLift(vt);
    stepChroma(vt);
    stepAdn(vt);

    // 3D : la rue, l'entrée, le hall, puis l'ascension
    // dossier ouvert : la 3D est en pause, mais sa préparation continue derrière
    if (G && (!dealOpen || !G.ready()) && !document.hidden) {
      // animations réduites : on ne redessine qu'au défilement, sauf pendant la préparation et juste après
      var rdy = G.ready();
      // la préparation 3D restante attend un temps mort (ni défilement, ni ouverture, ni dossier)
      G.busy = introOn || now - scrollAt < 350; G.boost = gateOn; G.glide = !!slide;
      if (!RM || !rdy || !glReady || Math.abs(T - lastT) > .002 || glFirst || G.introT != null) { G.frame(now, T, RM ? 0 : mouse.nx, RM ? 0 : mouse.ny); glFirst = false; lastT = T; }
      glReady = rdy;
      if (window.KBSound && KBSound.on) {
        KBSound.scene(G.T, (G.seg === 1 || G.seg === 3 || (G.seg === 4 && G.T < 15.05) || G.tower.inside(G.ctx.cam.position)) ? 1 : 0, now);
        var door = (G.T > 2.85 && G.T < 3.4) || (G.T > 10.36 && G.T < 10.46) || (G.T > 12.72 && G.T < 12.84) || (G.T > 14.9 && G.T < 15.04) ? 1 : 0; if (door && !lastDoor) KBSound.door(); lastDoor = door;
        if (G.lift && KBSound.lift) {
          // élan de la cabine (avec hystérésis : pas de « ding » en rafale)
          var ls = G.seg === 3 ? (G.liftSpd || 0) : 0, mv = wasMv ? ls > .025 : ls > .07;
          KBSound.lift(mv, ls);
          if (mv && !wasMv && now - lastWh > 700) { KBSound.whoosh(.9, true); lastWh = now; }
          if (!mv && wasMv && G.seg === 3) KBSound.ding();
          wasMv = mv;
        }
        // métro : souffle quand la rame d'en face croise la nôtre
        if (window.NY && NY.METRO) { var dpz = NY.METRO.zs(1) - NY.METRO.zAt(G.T), pass = G.seg === 3 && dpz > 62 && dpz < 82; if (pass && !wasPass) KBSound.whoosh(1.4, true); wasPass = pass; }
        var cut = G.seg || 0; if (cut !== wasCut) KBSound.whoosh(1.3, cut > wasCut); wasCut = cut;
      }
    }
  }

  /* ================= Démarrage ================= */
  try { G = initGL(); } catch (e) { G = null; }
  if (!G) doc.classList.add('no-gl');
  measure();
  window.addEventListener('resize', function () { clearTimeout(measure._t); measure._t = setTimeout(measure, 120); });
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if (mq.addEventListener) mq.addEventListener('change', function () { location.reload(); });
  runIntro();
  requestAnimationFrame(loop);
  if (/^#dossier-/.test(location.hash)) setTimeout(route, 300);
  window.__kb = { T: function () { return G ? G.T : scrollT(); }, G: function () { return G; } };
})();
