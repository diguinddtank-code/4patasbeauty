(function () {
  const $ = (s, c) => (c || document).querySelector(s), $$ = (s, c) => [...(c || document).querySelectorAll(s)];
  const mov = document.documentElement.classList.contains('mov') && window.gsap;
  $$('[data-wa]').forEach(a => { a.href = 'https://wa.me/5588993511902?text=' + encodeURIComponent(a.dataset.wa); });
  const bs = $('#som'); bs.addEventListener('click', () => { const l = Som.alterna(); bs.setAttribute('aria-pressed', l); });

  /* aberto agora? hora de Quixeramobim, nao a do visitante */
  (function () {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Fortaleza', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()), g = t => f.find(p => p.type === t).value;
    const d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), h = +g('hour') + g('minute') / 60, hs = { 2: [9, 18], 3: [9, 18], 4: [8, 18], 5: [8, 18], 6: [9, 17] }, dias = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], e = $('#aberto');
    $$('#horas div').forEach(x => x.classList.toggle('hoje', x.dataset.d.split(',').includes(String(d))));
    if (hs[d] && h >= hs[d][0] && h < hs[d][1]) e.textContent = `Aberto agora, até as ${hs[d][1]}h`;
    else if (hs[d] && h < hs[d][0]) e.textContent = `Abre hoje às ${hs[d][0]}h`;
    else { let n = (d + 1) % 7, k = 1; while (!hs[n]) { n = (n + 1) % 7; k++; } e.textContent = `Abre ${k === 1 ? 'amanhã' : dias[n]} às ${hs[n][0]}h`; }
  })();

  if (!mov) { document.documentElement.classList.remove('mov'); document.documentElement.classList.add('sem-gl'); if (window.gsap) Provador($('#provador'), false); window.__pronto = true; return; }

  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase); ScrollTrigger.config({ ignoreMobileResize: true });
  const dedo = matchMedia('(hover:none)').matches;
  const lenis = window.__lenis = new Lenis({ lerp: .11, smoothWheel: true, syncTouch: false, anchors: true }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  const topo = $('#barra'); let yAnt = 0; lenis.on('scroll', () => { const y = window.scrollY; if (Math.abs(y - yAnt) < 6) return; topo.classList.toggle('desce', y > yAnt && y > innerHeight * .6); yAnt = y; });

  /* ---------- 1. espuma ---------- */
  const heroi = $('#inicio'), cao = $('#cao-hero'), h1 = $('#t-inicio'), dica = $('#dica'), pe = $('.espuma__pe'), txt = $('.espuma__texto');
  const esp = window.Espuma(heroi, $('#tela-espuma')); window.__espuma = esp; gsap.set(cao, { xPercent: -50, x: 0 });
  const letras = () => { h1.style.visibility = 'visible'; const s = new SplitText(h1, { type: 'words,chars' }); gsap.from(s.chars, { scaleY: 0, scaleX: 1.35, transformOrigin: '50% 100%', duration: 1.15, ease: 'elastic.out(1,.5)', stagger: .035 }); gsap.fromTo(pe, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .7, delay: .45, ease: 'power3.out' }); };
  if (esp) {
    const casa = () => { const r = heroi.getBoundingClientRect(), c = cao.getBoundingClientRect(), t = txt.getBoundingClientRect(); esp.base = 1 - (t.top - r.top) / r.height + .035; esp.face = [(c.left - r.left + c.width * .5) / r.width, 1 - (c.top - r.top + c.height * .33) / r.height, Math.min(innerWidth < 761 ? .27 : .42, c.height * .37 / r.height)]; }; const refaz = () => { casa(); }; addEventListener('resize', () => setTimeout(refaz, 60)); cao.complete ? casa() : cao.addEventListener('load', casa);
    gsap.ticker.add((t, ms) => esp.passo(t, ms / 1000));
    /* a primeira passada: a mao que limpa o rosto */
    const passa = (pts, dur) => { const o = { p: 0 }, c = pts.length - 1; return gsap.to(o, { p: 1, duration: dur, ease: 'power1.inOut', onStart: () => esp.solta(), onUpdate: () => { const f = o.p * c, i = Math.min(c - 1, f | 0), k = f - i, a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(c, i + 2)], m = q => .5 * (2 * b[q] + (d[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * k * k + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * k * k * k); esp.passa(m(0), m(1)); }, onComplete: () => esp.solta() }); };
    const comeca = () => {
      casa(); const [fx, fy, fr] = esp.face, w = fr / (heroi.clientWidth / heroi.clientHeight);
      const tl = gsap.timeline({ delay: .35 });
      tl.add(passa([[fx - w * 1.5, fy + fr * .3], [fx - w * .5, fy + fr * .55], [fx + w * .7, fy + fr * .2], [fx + w * .9, fy - fr * .1], [fx - w * .2, fy + fr * .05], [fx - w * .9, fy - fr * .3], [fx + w * .1, fy - fr * .55], [fx + w * 1.4, fy - fr * .35]], 1.5))
        .to(esp, { abre: 1, duration: 1.1, ease: 'power2.inOut' }, .75)
        .fromTo(cao, { scale: 1.07, transformOrigin: '50% 40%' }, { scale: 1, duration: 1.7, ease: 'power3.out' }, .2)
        .add(letras, .95).add(() => { esp.vivo = true; }, 1.2)
        .fromTo(dica, { autoAlpha: 0, scale: .4 }, { autoAlpha: 1, scale: 1, duration: .9, ease: 'elastic.out(1,.5)' }, 2.1);
    };
    esp.aoTocar = () => { if (!esp.tocou) { esp.tocou = 1; gsap.to(dica, { autoAlpha: 0, scale: .8, duration: .4, delay: 1.4 }); } };
    const go = () => Promise.all([document.fonts.ready, cao.decode().catch(() => {})]).then(comeca); esp.pronto ? go() : (esp.aoCarregar = go);
    /* o cachorro acompanha de leve quem mexe */
    if (!dedo) { const gx = gsap.quickTo(cao, 'x', { duration: .9, ease: 'power3' }), gr = gsap.quickTo(cao, 'rotation', { duration: 1.1, ease: 'power3' }); heroi.addEventListener('pointermove', e => { const k = e.clientX / innerWidth - .5; gx(k * 22); gr(k * 1.8); }); }
  } else { document.documentElement.classList.add('sem-gl'); dica.remove(); letras(); }

  /* ---------- cenas ---------- */
  window.__gaiola = Gaiola($('#gaiola')); window.__bancada = Bancada($('#bancada')); window.__pelo = Pelo($('#escova'), $('#tela-pelo'), $('#pente'));
  const pv = window.__prov = Provador($('#provador'), true);
  ScrollTrigger.create({ trigger: '#palco', start: 'top 55%', once: true, onEnter: () => gsap.fromTo('#modelo', { yPercent: 100 }, { yPercent: 0, duration: 1.1, ease: 'back.out(1.35)' }) }); gsap.set('#modelo', { xPercent: -50, x: 0, yPercent: 100 });

  /* titulos que nascem do chao, por letra */
  const brota = (el, o) => { const s = new SplitText(el, { type: 'words,chars' }); gsap.from(s.chars, { scaleY: 0, scaleX: 1.3, transformOrigin: '50% 100%', duration: 1, ease: 'elastic.out(1,.55)', stagger: .022, scrollTrigger: { trigger: el, start: 'top 84%', once: true }, ...o }); };
  document.fonts.ready.then(() => {
    brota('#t-provador'); brota('#t-fim');
    /* a fala da Magna: a letra engorda conforme se le */
    const q = new SplitText('#t-falas', { type: 'words' }); gsap.fromTo(q.words, { opacity: .16 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#t-falas', start: 'top 78%', end: 'bottom 52%', scrub: .5 } });
    $$('.falas__mais li, .falas__nota').forEach(l => gsap.from(l, { y: 46, autoAlpha: 0, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: l, start: 'top 88%', once: true } }));
    gsap.fromTo('.falas__cacau img', { rotation: -5, y: 70 }, { rotation: 3, y: -20, ease: 'none', transformOrigin: '50% 100%', scrollTrigger: { trigger: '#falas', start: 'top bottom', end: 'bottom top', scrub: .8 } });
    /* final: ele emerge da espuma */
    const f = gsap.timeline({ scrollTrigger: { trigger: '.fim__banho', start: 'top 92%', end: 'bottom 85%', scrub: .7 } });
    gsap.set('.fim__cao', { xPercent: -50, x: 0, y: 0 }); f.fromTo('.fim__cao', { yPercent: 62, rotation: -4 }, { yPercent: 0, rotation: 0, ease: 'power2.out' }, 0).fromTo('.fim__banco:last-child', { yPercent: 16, xPercent: -3 }, { yPercent: 0, xPercent: 2, ease: 'sine.out' }, 0).fromTo('.fim__banco--t', { yPercent: 6, xPercent: 3 }, { yPercent: 0, xPercent: -2, ease: 'sine.out' }, 0);
    ScrollTrigger.refresh();
  });
  addEventListener('load', () => ScrollTrigger.refresh());
  window.__pronto = true;
})();
