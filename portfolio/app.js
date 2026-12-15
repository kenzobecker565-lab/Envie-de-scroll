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

  /* ================= Ouverture ================= */
  var bell = $('#bell');
  function ready() { document.body.classList.add('ready'); }
  function runBell() {
    var seen = false;
    try { seen = sessionStorage.getItem('kb-bell') === '1'; sessionStorage.setItem('kb-bell', '1'); } catch (e) {}
    if (RM || seen || !bell) { if (bell) bell.classList.add('done'); requestAnimationFrame(ready); return; }
    var bars = $('#bell-bars'), n = $('#bell-n'), clock = $('#bell-clock'), word = $('#bell-word');
    var nb = W < 640 ? 26 : 48, hs = [], v = .15;
    for (var i = 0; i < nb; i++) {
      v = clamp(v + (Math.random() - .38) * .14, .05, 1);
      var b = document.createElement('i'); if (Math.random() < .22) b.className = 'dn';
      bars.appendChild(b); hs.push(v * (.35 + .65 * i / nb));
    }
    var bi = $$('i', bars), t0 = performance.now(), dur = 1500, finished = false;
    function finish() {
      if (finished) return; finished = true;
      bell.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 750, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' })
        .onfinish = function () { bell.classList.add('done'); };
      setTimeout(ready, 250);
    }
    $('.bell-skip', bell).addEventListener('click', finish);
    bell.addEventListener('click', finish);
    (function tick(now) {
      if (finished) return;
      var t = clamp((now - t0) / dur, 0, 1), e = ease(t);
      n.textContent = String(Math.round(e * 100)).padStart(3, '0');
      var secs = Math.floor(e * 30);
      clock.textContent = '09:00:' + String(secs).padStart(2, '0');
      bi.forEach(function (b, k) { b.style.transform = 'scaleY(' + clamp(e * 1.4 - k / nb * .4, 0, 1) * hs[k] + ')'; });
      if (t < 1) requestAnimationFrame(tick);
      else {
        word.animate([{ opacity: 0, transform: 'scale(1.6) rotate(-4deg)' }, { opacity: 1, transform: 'scale(1) rotate(-4deg)' }], { duration: 380, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'forwards' });
        n.animate([{ opacity: 1 }, { opacity: .12 }], { duration: 300, fill: 'forwards' });
        setTimeout(finish, 820);
      }
    })(t0);
  }

  /* ================= Accueil ================= */
  $$('.hero-name .hl').forEach(function (hl) { splitChars(hl); });
  var heroPin = $('.hero-pin'), hero = $('#top');

  /* ================= Bandeaux ================= */
  var TAPES = {
    a: [['Compétiteur', '▲'], ['Déterminé', '▲'], ['Ambitieux', '▲'], ['Rien ne m’est dû', '●'], ['Tout reste à construire', '▲']],
    b: [['KB Compagny', '500+ ventes'], ['Scroll-Up', '5 · 15 · 30 min'], ['Étoile 3×3', '5 partenariats'], ['Flunch', 'IA × RH'], ['BUT GACO', '2ᵉ année']],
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

  /* ================= Qui suis-je : mots qui s’allument ================= */
  var whoBig = $('#who-big'), whoWords = [], whoMarks = [];
  (function () {
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(whoBig);
    whoWords = $$('.w', whoBig);
    whoMarks = $$('mark', whoBig).map(function (m) { var ws = $$('.w', m); return { el: m, last: whoWords.indexOf(ws[ws.length - 1]) }; });
  })();
  var whoPin = $('.who-pin');

  /* ================= Motivation ================= */
  var drive = $('.drive'), drivePin = $('.drive-pin');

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

  /* ================= ADN : prisme ================= */
  var prism = $('#prism'), stage = $('#prism-stage'), rotY = 0, rotV = 0, drag = null, target = null;
  var faceBtns = $$('.prism-keys button'), prismIdle = performance.now(), prismVisible = false;
  function faceOf(a) { return ((Math.round(-a / 120) % 3) + 3) % 3; }
  if (stage) {
    stage.setAttribute('data-cur', 'Tourner');
    stage.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      drag = { x: e.clientX, r: rotY, t: performance.now() }; target = null; rotV = 0; prismIdle = 0;
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var nr = drag.r + (e.clientX - drag.x) * .45;
      rotV = nr - rotY; rotY = nr;
    });
    var up = function () { if (!drag) return; drag = null; };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    faceBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = +b.getAttribute('data-face');
        var base = Math.round(rotY / 360) * 360;
        var cands = [base - f * 120, base - f * 120 + 360, base - f * 120 - 360];
        cands.sort(function (a, c) { return Math.abs(a - rotY) - Math.abs(c - rotY); });
        target = cands[0]; rotV = 0; prismIdle = 0;
      });
    });
  }
  function stepPrism() {
    if (!prism) return;
    if (!drag) {
      if (target !== null) { rotY = lerp(rotY, target, .12); if (Math.abs(rotY - target) < .05) { rotY = target; target = null; } }
      else if (Math.abs(rotV) > .02) { rotY += rotV; rotV *= .94; }
      else if (!RM) {
        var snap = Math.round(rotY / 120) * 120; rotY = lerp(rotY, snap, .06);
        if (prismIdle && performance.now() - prismIdle > 2600 && prismVisible) { target = snap - 120; prismIdle = performance.now() + 900; }
      }
    }
    prism.style.transform = 'rotateX(-8deg) rotateY(' + rotY.toFixed(2) + 'deg)';
    var f = faceOf(rotY);
    faceBtns.forEach(function (b, k) { b.classList.toggle('on', k === f); });
  }
  var adnBg = $$('.adn-bg span'), adn = $('#adn');

  /* ================= Parcours ================= */
  var roadPin = $('#road-pin'), roadTrack = $('#road-track'), roadList = $('#road-list'), roadLine = $('#road-line'), roadArea = $('#road-area'), roadSvg = $('#road-curve'), roadProg = $('#road-prog');
  var roadLen = 0, roadDist = 0, rps = [];
  (function buildRoad() {
    if (!roadList) return;
    roadList.innerHTML = S.timeline.map(function (it) {
      var pos = it.lvl > .5 ? 'below' : 'above';
      return '<li class="rp" style="--l:' + it.lvl + '"><span class="rp-dot"></span><div class="rp-card ' + pos + '">' +
        '<p class="rp-k"><span>' + esc(it.date) + '</span><span>' + esc(it.kind) + '</span></p>' +
        '<h3>' + esc(it.title) + '</h3><p class="rp-place">' + esc(it.place) + '</p><p>' + esc(it.text) + '</p>' +
        (it.deal ? '<button class="rp-open" type="button" data-deal="' + it.deal + '">Ouvrir le dossier →</button>' : '') +
        '</div></li>';
    }).join('') + '<li class="road-end"><p>Prochaine étape : <span>la banque.</span></p></li>';
    rps = $$('.rp', roadList);
    var cv = S.contact && S.contact.cv;
    if (cv) $('#road-cv').innerHTML = '<a class="btn btn-ghost mag" href="' + esc(cv) + '" download><span>Télécharger mon CV PDF</span></a>';
  })();
  function layoutRoad() {
    if (!roadTrack || RM) return;
    var tw = roadTrack.scrollWidth, th = roadTrack.clientHeight;
    roadDist = Math.max(0, tw - W);
    roadPin.style.height = (roadDist + H) + 'px';
    roadSvg.setAttribute('viewBox', '0 0 ' + tw + ' ' + th);
    roadSvg.style.width = tw + 'px';
    var base = rps.length ? rps[0].offsetLeft : 0;
    var pts = rps.map(function (li) { var l = +li.style.getPropertyValue('--l'); return [li.offsetLeft + roadList.offsetLeft, (1 - l) * th]; });
    if (!pts.length) return;
    var start = [0, th * .96];
    var all = [start].concat(pts);
    var last = pts[pts.length - 1];
    all.push([last[0] + Math.min(520, W * .8), th * .02]);
    var seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var d = 'M' + all[0][0] + ',' + all[0][1];
    for (var i = 1; i < all.length; i++) {
      var a = all[i - 1], b = all[i];
      for (var k = 1; k <= 4; k++) {
        var t = k / 5;
        var y = lerp(a[1], b[1], t) + (rnd() - .5) * 46;
        d += ' L' + lerp(a[0], b[0], t).toFixed(1) + ',' + clamp(y, 4, th - 4).toFixed(1);
      }
      d += ' L' + b[0].toFixed(1) + ',' + b[1].toFixed(1);
    }
    roadLine.setAttribute('d', d);
    roadArea.setAttribute('d', d + ' L' + all[all.length - 1][0] + ',' + th + ' L0,' + th + ' Z');
    roadLen = roadLine.getTotalLength ? roadLine.getTotalLength() : 4000;
    roadLine.style.strokeDasharray = roadLen;
    void base;
  }
  function stepRoad() {
    if (!roadPin || RM) return;
    var r = roadPin.getBoundingClientRect();
    var p = roadDist ? clamp(-r.top / roadDist, 0, 1) : 0;
    roadTrack.style.transform = 'translate3d(' + (-p * roadDist).toFixed(1) + 'px,0,0)';
    roadLine.style.strokeDashoffset = roadLen * (1 - clamp(p * 1.08 + .06, 0, 1));
    roadArea.style.opacity = clamp(p * 3, 0, 1);
    if (roadProg) roadProg.style.transform = 'scaleX(' + p + ')';
    var cx = W * .6;
    rps.forEach(function (li) { var b = li.getBoundingClientRect(); li.classList.toggle('on', b.left < cx); });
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

  /* ================= IA : terminal ================= */
  var term = $('#term');
  var TERM = [
    ['tp', '$ '], ['', 'nouvel outil repéré sur les réseaux\n'],
    ['tc', '→ '], ['', 'à quoi peut-il servir pour mes projets ?\n'],
    ['tc', '→ '], ['', 'premier essai\n'],
    ['tc', '→ '], ['', 'ce qui manque : identifié\n'],
    ['tc', '→ '], ['', 'je recommence\n\n'],
    ['tp', '$ '], ['', 'défi « créer une application entière avec l’IA »\n'],
    ['tk', '? '], ['', 'commencer à dessiner en cinq minutes, en quelques gestes\n'],
    ['tc', '→ '], ['', 'de l’idée aux premiers écrans\n\n'],
    ['tp', '✓ '], ['', 'essayer · corriger · aller plus loin']
  ];
  function runTerm() {
    if (!term) return;
    if (RM) { term.innerHTML = TERM.map(function (s) { return s[0] ? '<span class="' + s[0] + '">' + esc(s[1]) + '</span>' : esc(s[1]); }).join('') + '<span class="caret"></span>'; return; }
    var seg = 0, ch = 0, done = '';
    (function type() {
      if (seg >= TERM.length) { term.innerHTML = done + '<span class="caret"></span>'; return; }
      var s = TERM[seg]; ch++;
      var part = s[1].slice(0, ch);
      var cur = s[0] ? '<span class="' + s[0] + '">' + esc(part) + '</span>' : esc(part);
      term.innerHTML = done + cur + '<span class="caret"></span>';
      if (ch >= s[1].length) { done += cur; seg++; ch = 0; setTimeout(type, s[1].indexOf('\n') > -1 ? 260 : 60); }
      else setTimeout(type, 18 + Math.random() * 30);
    })();
  }
  if (term) watch(term.closest('.term'), runTerm);

  /* ================= Compétences ================= */
  var GLYPH = {
    pink: '<svg viewBox="0 0 44 44"><path d="M6 10h32v20H20l-8 7v-7H6z"/><path d="M14 19h16M14 24h10"/></svg>',
    gold: '<svg viewBox="0 0 44 44"><path d="M6 38h32"/><path d="M11 32V24M19 32V18M27 32V22M35 32V8"/><path d="M8 20l10-8 8 6 12-12"/></svg>',
    blue: '<svg viewBox="0 0 44 44"><path d="M10 40V6"/><path d="M10 7h24l-5 7 5 7H10"/></svg>',
    lime: '<svg viewBox="0 0 44 44"><path d="M24 4L10 25h11l-3 15 16-23H23z"/></svg>'
  };
  var skGrid = $('#sk-grid');
  if (skGrid) {
    skGrid.innerHTML = S.skills.map(function (s, i) {
      return '<article class="sk sk-' + s.color + ' r tilt" style="--d:' + (i % 2) * .1 + 's"><span class="sk-glyph" aria-hidden="true">' + (GLYPH[s.color] || '') + '</span>' +
        '<h3>' + esc(s.name) + '</h3><p>' + esc(s.text) + '</p><span class="sk-proof">' + esc(s.proof) + '</span></article>';
    }).join('');
  }

  /* ================= Contact ================= */
  var FLAPC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  $$('.flap').forEach(function (f) {
    var txt = f.getAttribute('data-text');
    f.innerHTML = txt.split('').map(function (c) { return c === ' ' ? '<b class="sp"></b>' : '<b>' + c + '</b>'; }).join('');
    watch(f, function () {
      if (RM) return;
      $$('b:not(.sp)', f).forEach(function (b, k) {
        var final = b.textContent, n = 0, max = 8 + k * 3;
        var iv = setInterval(function () {
          b.textContent = n >= max ? final : FLAPC[Math.floor(Math.random() * FLAPC.length)];
          if (n++ >= max) clearInterval(iv);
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

  /* ================= Révélations à observer ================= */
  $$('.r').forEach(function (el) { watch(el); });

  /* ================= Navigation ================= */
  var nav = $('#nav'), links = $$('.nav-links a'), burger = $('#burger'), navLinks = $('#nav-links');
  var secIds = ['apropos', 'adn', 'parcours', 'projets', 'ia', 'competences', 'contact'];
  var secs = secIds.map(function (id) { return document.getElementById(id); });
  burger.addEventListener('click', function () {
    var o = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(o)); navLinks.classList.toggle('open', o);
    doc.style.overflow = o ? 'hidden' : '';
  });
  links.forEach(function (a) { a.addEventListener('click', function () { if (navLinks.classList.contains('open')) burger.click(); }); });
  var meterPts = (function () { var p = [], v = 20, s = 3; for (var i = 0; i <= 40; i++) { s = (s * 9301 + 49297) % 233280; v = clamp(v + (s / 233280 - .32) * 4.4, 1, 22); p.push(v); } return p; })();
  var meterLine = $('#meter-line'), meterV = $('#meter-v');
  function stepNav(p) {
    var y = sy;
    nav.classList.toggle('solid', y > H * .5);
    if (!navLinks.classList.contains('open')) nav.classList.toggle('hide', vel > 2 && y > H && !dealOpen);
    if (vel < -2) nav.classList.remove('hide');
    var cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < H * .45) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
    var n = Math.max(1, Math.round(p * 40)), pts = [];
    for (var i = 0; i <= n; i++) pts.push((i * 2) + ',' + (24 - meterPts[i]).toFixed(1));
    meterLine.setAttribute('points', pts.join(' '));
    meterV.textContent = Math.round(p * 100) + ' %';
  }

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
      wireDeal(d);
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
    wireDeal(d);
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

  /* ================= Scène 3D ================= */
  var G = null;
  function initGL() {
    var canvas = $('#gl');
    if (!window.THREE || !canvas) return null;
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' }); }
    catch (e) { return null; }
    if (!renderer || !renderer.getContext()) return null;
    var small = W < 760;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
    renderer.setSize(W, H, false);
    var BG = new THREE.Color('#07080D');
    renderer.setClearColor(BG, 1);
    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(small ? 70 : 58, W / H, .1, 900);
    var L = 620;

    // sol quadrillé
    var groundMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uFog: { value: BG } },
      vertexShader: 'varying vec3 vW; varying float vD; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; vec4 mv=viewMatrix*w; vD=-mv.z; gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'uniform vec3 uFog; uniform float uTime; varying vec3 vW; varying float vD;' +
        'float grid(vec2 p, float s){ vec2 g = abs(fract(p/s-.5)-.5)/fwidth(p/s); return 1.-min(min(g.x,g.y),1.); }' +
        'void main(){ float g = grid(vW.xz, 6.)*.55 + grid(vW.xz, 30.)*.6;' +
        'float lane = smoothstep(4.,0.,abs(vW.x))*.25;' +
        'vec3 c = mix(vec3(.17,.36,1.), vec3(.84,1.,.23), smoothstep(-50.,-600.,vW.z));' +
        'vec3 col = c*g*.55 + vec3(1.,.76,.2)*lane*.35;' +
        'float f = smoothstep(30.,260.,vD); gl_FragColor = vec4(mix(col, uFog, f), 1.); }',
      extensions: { derivatives: true }
    });
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(400, L + 400), groundMat);
    ground.rotation.x = -Math.PI / 2; ground.position.z = -L / 2 + 40;
    scene.add(ground);

    // chandeliers (immeubles)
    var N = small ? 420 : 1000;
    var box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0);
    var bMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uFog: { value: BG }, uGrow: { value: 0 } },
      vertexShader: 'uniform float uGrow; varying vec3 vC; varying float vY; varying float vH; varying vec2 vUv; varying float vD; varying float vTop;' +
        'void main(){ vec3 p = position; float h = length(instanceMatrix[1].xyz);' +
        'vec4 w = modelMatrix*instanceMatrix*vec4(p,1.); ' +
        'vC = instanceColor; vY = p.y; vH = h; vUv = uv; vTop = step(.5, normal.y);' +
        'vec4 mv = viewMatrix*w; vD = -mv.z; gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'uniform vec3 uFog; uniform float uTime; varying vec3 vC; varying float vY; varying float vH; varying vec2 vUv; varying float vD; varying float vTop;' +
        'void main(){ float wy = vY*vH; float g = .07 + .93*pow(vY, 2.4);' +
        'float win = step(.55, fract(wy*.9)) * step(.25, fract(vUv.x*4.)) * .22 * (1.-vTop);' +
        'float scan = smoothstep(.0,.04, .04-abs(fract(wy*.035 - uTime*.08)-.5)) * .9;' +
        'float edge = (1.-smoothstep(0.,.05, min(vUv.x, 1.-vUv.x))) * (1.-vTop);' +
        'vec3 c = vC*(g*.75 + win*g + scan*g) + vC*edge*(.35+.9*g);' +
        'if (vTop>.5) c = vC*1.35 + .15;' +
        'float f = smoothstep(25., 300., vD); gl_FragColor = vec4(mix(c, uFog, f), 1.); }'
    });
    var city = new THREE.InstancedMesh(box, bMat, N);
    var pal = [new THREE.Color('#2B5BFF'), new THREE.Color('#2EE6FF'), new THREE.Color('#D7FF3A'), new THREE.Color('#FF3D7F'), new THREE.Color('#FFC233'), new THREE.Color('#3A47D9')];
    var weights = [.28, .18, .16, .16, .12, .1];
    function pick() { var r = Math.random(), a = 0; for (var k = 0; k < pal.length; k++) { a += weights[k]; if (r < a) return pal[k]; } return pal[0]; }
    var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
    for (var i = 0; i < N; i++) {
      var side = Math.random() < .5 ? -1 : 1;
      var z = 40 - Math.random() * (L + 160);
      var dist = Math.pow(Math.random(), 1.6);
      var x = side * (7 + dist * 120);
      var gz = clamp(-z / L, 0, 1.3);
      var h = (1.5 + Math.random() * 7 + Math.pow(Math.random(), 4) * 30) * (1 + gz * 2.6) * (1 + dist * 1.2);
      var wv = 1.4 + Math.random() * 3.2;
      v.set(x, 0, z); sc.set(wv, h, wv * (.6 + Math.random() * .8));
      m4.compose(v, q, sc); city.setMatrixAt(i, m4);
      col.copy(pick()).multiplyScalar(.55 + Math.random() * .5);
      city.setColorAt(i, col);
    }
    city.instanceMatrix.needsUpdate = true;
    scene.add(city);

    // la courbe dorée
    var pts = [], seed = 11;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var steps = 70;
    for (var s = 0; s <= steps; s++) {
      var t = s / steps;
      var y = 1.2 + Math.pow(t, 1.35) * 64 + (s % 2 ? 1 : -1) * (rnd() * 2.6) * (.4 + t);
      pts.push(new THREE.Vector3(Math.sin(t * 9) * 2.2, Math.max(.6, y), 20 - t * L));
    }
    var curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .2);
    var lineMat = function (rad, alpha) {
      return new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uRev: { value: 0 }, uA: { value: alpha }, uTime: { value: 0 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'uniform float uRev; uniform float uA; uniform float uTime; varying vec2 vUv;' +
          'void main(){ if (vUv.x > uRev) discard; vec3 a = vec3(.18,.9,1.), b = vec3(.84,1.,.23), c = vec3(1.,.76,.2);' +
          'vec3 col = mix(mix(a,b,smoothstep(0.,.5,vUv.x)), c, smoothstep(.5,1.,vUv.x));' +
          'float head = smoothstep(uRev-.03, uRev, vUv.x);' +
          'float pulse = .5+.5*sin(vUv.x*300. - uTime*6.);' +
          'gl_FragColor = vec4(col*(1.+head*2.) * (.85+.15*pulse), uA); }'
      });
    };
    var tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 900, .16, 8, false), lineMat(.16, 1));
    var glow = new THREE.Mesh(new THREE.TubeGeometry(curve, 600, .7, 8, false), lineMat(.7, .16));
    scene.add(tube); scene.add(glow);

    // halo (texture)
    function glowTex(c1) {
      var cv = document.createElement('canvas'); cv.width = cv.height = 128;
      var x = cv.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, c1); gr.addColorStop(.25, c1.replace('1)', '.45)')); gr.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(cv);
    }
    var head = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,230,140,1)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    head.scale.set(9, 9, 1); scene.add(head);
    var sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,61,127,1)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55, fog: false }));
    sun.scale.set(520, 260, 1); scene.add(sun);
    var sun2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,194,51,1)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .5 }));
    sun2.scale.set(220, 120, 1); scene.add(sun2);

    // poussière de données
    var PN = small ? 700 : 1600, pg = new THREE.BufferGeometry(), pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 3);
    for (var k = 0; k < PN; k++) {
      pp[k * 3] = (Math.random() - .5) * 200; pp[k * 3 + 1] = Math.random() * 90; pp[k * 3 + 2] = 40 - Math.random() * (L + 100);
      var cc = pal[k % 5]; pc[k * 3] = cc.r; pc[k * 3 + 1] = cc.g; pc[k * 3 + 2] = cc.b;
    }
    pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
    var dust = new THREE.Points(pg, new THREE.PointsMaterial({ size: small ? .5 : .4, vertexColors: true, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(dust);

    // chiffres flottants (faits réels du portfolio)
    var labels = [];
    function addLabel(text, color, z, x, y) {
      var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
      var c = cv.getContext('2d');
      c.font = '170px Anton, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.shadowColor = color; c.shadowBlur = 30; c.fillStyle = color; c.fillText(text, 512, 132);
      var tex = new THREE.CanvasTexture(cv);
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .85 }));
      sp.position.set(x, y, z); sp.scale.set(26, 6.5, 1); scene.add(sp); labels.push(sp);
    }
    function buildLabels() {
      labels.forEach(function (l) { scene.remove(l); }); labels = [];
      var curveY = function (t) { return curve.getPointAt(clamp(t, 0, 1)).y; };
      [['500+ VENTES', '#D7FF3A', .14, -18], ['30 000 €', '#FFC233', .27, 20], ['20 → 5', '#2EE6FF', .41, -20], ['V2', '#FF3D7F', .55, 18], ['5 · 15 · 30 MIN', '#D7FF3A', .69, -22], ['2036', '#FFC233', .84, 20]]
        .forEach(function (a) { addLabel(a[0], a[1], 20 - a[2] * L, a[3], curveY(a[2]) + 7); });
    }
    if (document.fonts && document.fonts.load) document.fonts.load('170px Anton').then(buildLabels, buildLabels); else buildLabels();

    var cp = { x: 0, y: 4, z: 34 }, look = new THREE.Vector3();
    return {
      renderer: renderer, scene: scene, cam: cam, curve: curve, tube: tube, glow: glow, head: head, sun: sun, sun2: sun2, city: city, ground: ground, dust: dust, L: L, cp: cp, look: look,
      mats: [groundMat, bMat, tube.material, glow.material], small: small,
      resize: function () { renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); },
      frame: function (time, p, hp) {
        var t = time / 1000;
        // progression : l’accueil fait déjà monter la courbe
        var prog = clamp(.04 + hp * .06 + p * .9, 0, 1);
        var rev = RM ? 1 : prog;
        tube.material.uniforms.uRev.value = rev; glow.material.uniforms.uRev.value = rev;
        tube.material.uniforms.uTime.value = t; glow.material.uniforms.uTime.value = t;
        bMat.uniforms.uTime.value = t; groundMat.uniforms.uTime.value = t;
        var hpt = curve.getPointAt(clamp(prog, 0, 1));
        head.position.copy(hpt);
        head.scale.setScalar(7 + Math.sin(t * 4) * 1.2);
        var ahead = curve.getPointAt(clamp(prog + .06, 0, 1));
        // caméra : derrière la tête de la courbe, un peu au-dessus, avec la souris
        var tx = hpt.x + (this.small ? 0 : -8) + mouse.nx * 4;
        var ty = hpt.y + 5 + (1 - hp) * -2 - mouse.ny * 2;
        var tz = hpt.z + 30 - hp * 8;
        if (RM) { cp.x = tx; cp.y = ty; cp.z = tz; }
        else { cp.x = lerp(cp.x, tx, .06); cp.y = lerp(cp.y, ty, .06); cp.z = lerp(cp.z, tz, .08); }
        cam.position.set(cp.x, cp.y, cp.z);
        look.set(lerp(hpt.x, ahead.x, .5), lerp(hpt.y, ahead.y, .6) + 2, ahead.z);
        cam.lookAt(look);
        cam.rotation.z += Math.sin(t * .3) * .01;
        sun.position.set(0, hpt.y + 30, cam.position.z - 420);
        sun2.position.set(0, hpt.y + 8, cam.position.z - 380);
        dust.rotation.y = Math.sin(t * .05) * .02;
        renderer.render(scene, cam);
      }
    };
  }

  /* ================= Boucle ================= */
  var docH = 1;
  function measure() {
    W = window.innerWidth; H = window.innerHeight;
    docH = Math.max(1, document.documentElement.scrollHeight - H);
    measureTapes(); layoutRoad();
    if (G) G.resize();
  }
  var glOn = true;
  function loop(now) {
    requestAnimationFrame(loop);
    sy = window.scrollY || window.pageYOffset || 0;
    vel = lerp(vel, sy - lastSy, .25); lastSy = sy;
    var p = clamp(sy / docH, 0, 1);

    // accueil
    var hr = hero.getBoundingClientRect();
    var hp = clamp(-hr.top / Math.max(1, hr.height - H), 0, 1);
    if (!RM) heroPin.style.setProperty('--hp', hp.toFixed(4));

    // bandeaux
    if (!RM) tapes.forEach(function (t) {
      t.x += t.dir * (1.1 + Math.min(Math.abs(vel), 60) * .35);
      if (t.w) { if (t.x < -t.w) t.x += t.w; if (t.x > 0) t.x -= t.w; }
      t.el.style.transform = 'translate3d(' + t.x.toFixed(1) + 'px,0,0)';
    });

    // qui suis-je
    if (!RM && whoPin) {
      var wr = whoPin.getBoundingClientRect();
      var wp = clamp((-wr.top + H * .35) / Math.max(1, wr.height - H * .6), 0, 1);
      var lit = Math.floor(wp * (whoWords.length + 2));
      for (var i = 0; i < whoWords.length; i++) whoWords[i].classList.toggle('lit', i < lit);
      whoMarks.forEach(function (m) { m.el.classList.toggle('lit', m.last < lit); });
    }
    // motivation
    if (!RM && drive) {
      var dr = drive.getBoundingClientRect();
      drivePin.style.setProperty('--dp', clamp(-dr.top / Math.max(1, dr.height - H), 0, 1).toFixed(4));
    }
    // ADN
    stepPrism();
    if (adn) prismVisible = (function () { var b = stage.getBoundingClientRect(); return b.top < H * .8 && b.bottom > H * .2; })();
    if (!RM && adn) {
      var ar = adn.getBoundingClientRect();
      if (ar.bottom > 0 && ar.top < H) adnBg.forEach(function (s, k) { s.style.setProperty('--ax', ((ar.top - H / 2) * (k % 2 ? .4 : -.4)).toFixed(1)); });
    }
    stepRoad();
    stepStack();
    stepNav(p);

    // curseur
    if (FINE && !RM) { cx = lerp(cx, mouse.x, .22); cy = lerp(cy, mouse.y, .22); cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)'; }

    // 3D : visible surtout à l’accueil, en filigrane ailleurs
    if (G) {
      var vis = !dealOpen && !document.hidden;
      var op = hp < 1 ? 1 : .3;
      if (dealOpen) op = 0;
      G.renderer.domElement.style.opacity = op;
      if (vis && (glOn || !RM)) { G.frame(now, p, hp); glOn = false; }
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
  runBell();
  requestAnimationFrame(loop);
  if (/^#dossier-/.test(location.hash)) setTimeout(route, 300);
})();
