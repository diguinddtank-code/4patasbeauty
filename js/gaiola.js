/* A gaiola: varas de aco com ponteira de cobre, travessas aparafusadas e um cadeado.
   O cadeado abre, cai, e a gaiola inteira desmonta com peso de verdade (matter-js). */
window.Gaiola = function (sec) {
  const { Engine, Bodies, Body, Composite, Events, Sleeping } = Matter;
  const $ = s => sec.querySelector(s), box = $('#barras'), cena = $('.gaiola__cena'), cor = $('.gaiola__cor'), a = $('.gaiola__a'), b = $('.gaiola__b'), p = $('.gaiola__p'), grupo = $('.gaiola__caes'), caes = sec.querySelectorAll('.gaiola__caes img');
  let eng, itens = [], cad, alca, W, H, solto = false, rodando = false, acc = 0, tl;
  function monta() {
    box.textContent = ''; itens = []; W = cena.clientWidth; H = cena.clientHeight; const mob = W < 761;
    eng = Engine.create({ enableSleeping: true, positionIterations: 8 }); eng.gravity.y = 1.6;
    const n = mob ? 6 : Math.max(8, Math.round(W / 128)), vao = W / n, esp = mob ? 17 : 24, tr = mob ? 24 : 34;
    const poe = (tipo, x, y, w, h, op) => {
      const el = document.createElement('b'), corpo = Bodies.rectangle(x, y, w, h, { restitution: .24, friction: .55, frictionAir: .006, density: .004, collisionFilter: { group: -1 }, ...op });
      el.className = tipo; el.style.width = w + 'px'; el.style.height = h + 'px'; box.appendChild(el); corpo.sleepThreshold = 40; const it = { el, corpo, w, h, x, y, tipo }; itens.push(it); Composite.add(eng.world, corpo); Body.setStatic(corpo, true); return it;
    };
    /* as varas passam da tela em cima e embaixo: parada, a gaiola nao mostra ponta nenhuma */
    for (let i = 0; i < n; i++) poe('vara', (i + .5) * vao, H * .5, esp, H * 1.16);
    const r = cena.getBoundingClientRect(), ta = a.getBoundingClientRect(), tc = grupo.getBoundingClientRect(), alto = Math.max(ta.bottom - r.top + tr, Math.min(H * .44, (ta.bottom - r.top) * .45 + (tc.top - r.top) * .55));
    for (const y of [alto, H - tr * .72]) {
      const t = poe('travessa', W / 2, y, W * 1.1, tr);
      for (let i = 0; i < n; i++) { const c = document.createElement('i'); c.style.left = (i + .5) * vao + W * .05 + 'px'; c.style.width = esp * 1.95 + 'px'; t.el.appendChild(c); }
    }
    const lw = mob ? 92 : 124, lh = lw * 4 / 3; cad = poe('cadeado', n % 2 ? W / 2 + vao / 2 : W / 2, alto + lh * .30, lw, lh, { restitution: .42, density: .02 });
    cad.el.innerHTML = '<u></u><s></s>'; alca = cad.el.firstChild;
    Composite.add(eng.world, Bodies.rectangle(W / 2, H + 38, W * 1.8, 80, { isStatic: true, friction: .8 }));
    Events.on(eng, 'collisionStart', e => { for (const q of e.pairs) { const v = Math.max(q.bodyA.speed, q.bodyB.speed); if (v > 5) Som.toca('barra', Math.min(1, v / 22)); } });
    desenha();
  }
  function desenha() { for (const i of itens) { const c = i.corpo; i.el.style.transform = `translate3d(${c.position.x - i.w / 2}px,${c.position.y - i.h / 2}px,0) rotate(${c.angle}rad)`; } }
  function repouso() {
    tl && tl.kill(); solto = rodando = false;
    gsap.set(cor, { xPercent: -50, yPercent: 50, x: 0, y: 0, scale: 0 }); gsap.set(caes, { filter: 'grayscale(.85) brightness(.62)', y: 0, scaleX: 1, scaleY: 1 }); gsap.set(a, { autoAlpha: 1, scaleY: 1, scaleX: 1, y: 0 }); gsap.set(b, { autoAlpha: 0 }); gsap.set(p, { autoAlpha: 0, y: 24 });
    monta();
  }
  const larga = (i, vx, vy, va) => { if (!solto) return; Body.setStatic(i.corpo, false); Sleeping.set(i.corpo, false); Body.setVelocity(i.corpo, { x: vx, y: vy }); Body.setAngularVelocity(i.corpo, va); };
  function solta() {
    if (solto) return; solto = true; const R = gsap.utils.random, grade = itens.filter(i => i !== cad);
    tl = gsap.timeline()
      /* o cadeado treme e estala */
      .to(cad.el.children, { rotation: 5, transformOrigin: '50% 12%', duration: .07, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 0)
      .add(() => Som.toca('corte'), .42)
      .to(alca, { y: -cad.h * .17, rotation: 0, duration: .16, ease: 'back.out(3)' }, .42)
      .to(alca, { rotation: 24, transformOrigin: '74% 60%', duration: .28, ease: 'back.out(2.2)' }, .5)
      .add(() => { rodando = true; acc = 0; larga(cad, R(1.5, 3), -6, .05); }, .72)
      /* a grade perde a firmeza */
      .add(() => Som.toca('puxa'), .74)
      .to(grade.map(i => i.el), { marginLeft: () => R(-5, 5), duration: .05, repeat: 6, yoyo: true, repeatRefresh: true, ease: 'sine.inOut', stagger: { each: .006, from: 'center' } }, .74)
      .to(a, { scaleY: 1.12, scaleX: .96, transformOrigin: '50% 100%', duration: .4, ease: 'power2.in' }, .74)
      .add(() => gsap.utils.shuffle(grade.slice()).forEach((i, k) => gsap.delayedCall(k * .04, () => {
        i.el.style.marginLeft = 0; if (i.tipo === 'travessa') return larga(i, R(-1, 1), -2, R(-.012, .012));
        const lado = i.x < W / 2 ? -1 : 1; larga(i, lado * R(2, 6), -R(2, 5), lado * R(.016, .04));
      })), 1.14)
      .to(a, { scaleY: .1, scaleX: 1.25, autoAlpha: 0, duration: .2, ease: 'power3.in' }, 1.16)
      .fromTo(cor, { scale: 0 }, { scale: 4, duration: 1.15, ease: 'power3.inOut' }, 1.12)
      .to(caes, { filter: 'grayscale(0) brightness(1)', duration: .6, stagger: .07 }, 1.34)
      .to(caes, { keyframes: [{ scaleY: .93, scaleX: 1.04, duration: .13, ease: 'power2.out' }, { y: () => -H * .055, scaleY: 1.05, scaleX: .97, duration: .27, ease: 'power2.out' }, { y: 0, duration: .25, ease: 'power2.in' }, { scaleY: .95, scaleX: 1.03, duration: .08 }, { scaleY: 1, scaleX: 1, duration: .5, ease: 'elastic.out(1,.45)' }], transformOrigin: '50% 100%', stagger: .1 }, 1.5)
      .fromTo(b, { autoAlpha: 0, scaleY: .15, scaleX: 1.35, transformOrigin: '50% 100%' }, { autoAlpha: 1, scaleY: 1, scaleX: 1, duration: 1.05, ease: 'elastic.out(1,.5)' }, 1.36)
      .to(p, { autoAlpha: 1, y: 0, duration: .6, ease: 'power3.out' }, 1.7);
  }
  /* cutucar as pecas caidas */
  cena.addEventListener('pointerdown', e => {
    if (!rodando) return; const r = cena.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    for (const i of itens) { const c = i.corpo, dx = c.position.x - x, dy = c.position.y - y; if (!c.isStatic && Math.abs(dy) < 130 && Math.abs(dx) < Math.max(i.h, i.w) * .6) { Sleeping.set(c, false); Body.setVelocity(c, { x: gsap.utils.random(-6, 6), y: -gsap.utils.random(8, 15) }); Body.setAngularVelocity(c, gsap.utils.random(-.06, .06)); } }
  });
  let vis = false; new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(sec);
  gsap.ticker.add((t, ms) => {
    if (!rodando || !vis || itens.every(i => i.corpo.isSleeping)) return;
    acc = Math.min(acc + ms, 50); while (acc >= 16.6) { Engine.update(eng, 16.6); acc -= 16.6; } desenha();
  });
  repouso(); document.fonts.ready.then(() => { if (!solto) repouso(); });
  ScrollTrigger.create({ trigger: sec, start: 'top top-=22%', end: 'bottom bottom', onEnter: solta, onEnterBack: solta });
  ScrollTrigger.create({ trigger: sec, start: 'top 60%', onLeaveBack: repouso });
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; const s = solto; repouso(); if (s) solta(); });
  return { solta, repouso, debug: () => itens.map(i => [i.tipo, Math.round(i.corpo.position.x), Math.round(i.corpo.position.y)]) };
};
