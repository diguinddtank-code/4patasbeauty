/* As barras da gaiola sao corpos de verdade (matter-js): tremem, soltam e caem com peso. */
window.Gaiola = function (sec) {
  const { Engine, Bodies, Body, Composite, Events, Sleeping } = Matter;
  const box = sec.querySelector('#barras'), cena = sec.querySelector('.gaiola__cena'), cor = sec.querySelector('.gaiola__cor');
  const a = sec.querySelector('.gaiola__a'), b = sec.querySelector('.gaiola__b'), p = sec.querySelector('.gaiola__p'), caes = sec.querySelectorAll('.gaiola__caes img');
  let eng, itens = [], W, H, solto = false, rodando = false, acc = 0, tl;
  function monta() {
    box.textContent = ''; itens = []; W = cena.clientWidth; H = cena.clientHeight; const mob = W < 761;
    eng = Engine.create({ enableSleeping: true, positionIterations: 8 }); eng.gravity.y = 1.5;
    const n = mob ? 6 : Math.round(W / 125), esp = mob ? 20 : 27, alt = H * .97;
    const poe = (x, y, w, h, ang) => {
      const el = document.createElement('b'), corpo = Bodies.rectangle(x, y, w, h, { restitution: .28, friction: .5, frictionAir: .006, density: .004, collisionFilter: { group: -1 }, angle: ang || 0, chamfer: { radius: w * .45 } });
      el.style.width = w + 'px'; el.style.height = h + 'px'; box.appendChild(el); corpo.sleepThreshold = 40; itens.push({ el, corpo, w, h, x, y, ang: ang || 0 }); Composite.add(eng.world, corpo); Body.setStatic(corpo, true);
    };
    for (let i = 0; i < n; i++) poe((i + .5) * W / n, H * .483, esp, alt);
    poe(W / 2, H * .245, esp * 1.15, W * 1.06, Math.PI / 2); poe(W / 2, H * .9, esp * 1.15, W * 1.06, Math.PI / 2);
    Composite.add(eng.world, Bodies.rectangle(W / 2, H + 38, W * 1.6, 80, { isStatic: true, friction: .8 }));
    Events.on(eng, 'collisionStart', e => { for (const q of e.pairs) { const v = Math.max(q.bodyA.speed, q.bodyB.speed); if (v > 5) Som.toca('barra', Math.min(1, v / 22)); } });
    desenha();
  }
  function desenha() { for (const i of itens) { const c = i.corpo; i.el.style.transform = `translate3d(${c.position.x - i.w / 2}px,${c.position.y - i.h / 2}px,0) rotate(${c.angle}rad)`; } }
  function repouso() {
    tl && tl.kill(); solto = rodando = false; monta();
    gsap.set(cor, { xPercent: -50, yPercent: 50, x: 0, y: 0, scale: 0 }); gsap.set(caes, { filter: 'grayscale(1) brightness(.5)', y: 0, scaleX: 1, scaleY: 1 }); gsap.set(a, { autoAlpha: 1, scaleY: 1, scaleX: 1, y: 0 }); gsap.set(b, { autoAlpha: 0 }); gsap.set(p, { autoAlpha: 0, y: 24 });
  }
  function solta() {
    if (solto) return; solto = true; Som.toca('puxa');
    tl = gsap.timeline()
      .to(itens.map(i => i.el), { marginLeft: () => gsap.utils.random(-5, 5), duration: .055, repeat: 7, yoyo: true, repeatRefresh: true, ease: 'sine.inOut', stagger: { each: .008, from: 'center' } }, 0)
      .to(a, { scaleY: 1.12, scaleX: .96, transformOrigin: '50% 100%', duration: .42, ease: 'power2.in' }, 0)
      .add(() => {
        rodando = true; acc = 0;
        gsap.utils.shuffle(itens.slice()).forEach((i, k) => gsap.delayedCall(k * .045, () => {
          if (!solto) return; i.el.style.marginLeft = 0; Body.setStatic(i.corpo, false); Sleeping.set(i.corpo, false);
          const lado = i.x < W / 2 ? -1 : 1; Body.setAngularVelocity(i.corpo, lado * gsap.utils.random(.012, .035)); Body.setVelocity(i.corpo, { x: lado * gsap.utils.random(1, 5), y: -gsap.utils.random(2, 5) });
        }));
      }, .48)
      .to(a, { scaleY: .1, scaleX: 1.25, autoAlpha: 0, duration: .2, ease: 'power3.in' }, .5)
      .fromTo(cor, { scale: 0 }, { scale: 4, duration: 1.15, ease: 'power3.inOut' }, .5)
      .to(caes, { filter: 'grayscale(0) brightness(1)', duration: .6, stagger: .07 }, .72)
      .to(caes, { keyframes: [{ scaleY: .93, scaleX: 1.04, duration: .13, ease: 'power2.out' }, { y: -46, scaleY: 1.05, scaleX: .97, duration: .27, ease: 'power2.out' }, { y: 0, duration: .25, ease: 'power2.in' }, { scaleY: .95, scaleX: 1.03, duration: .08 }, { scaleY: 1, scaleX: 1, duration: .5, ease: 'elastic.out(1,.45)' }], transformOrigin: '50% 100%', stagger: .1 }, .85)
      .fromTo(b, { autoAlpha: 0, scaleY: .15, scaleX: 1.35, transformOrigin: '50% 100%' }, { autoAlpha: 1, scaleY: 1, scaleX: 1, duration: 1.05, ease: 'elastic.out(1,.5)' }, .72)
      .to(p, { autoAlpha: 1, y: 0, duration: .6, ease: 'power3.out' }, 1.05);
  }
  /* cutucar as barras caidas */
  cena.addEventListener('pointerdown', e => {
    if (!rodando) return; const r = cena.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    for (const i of itens) { const c = i.corpo, dx = c.position.x - x, dy = c.position.y - y; if (Math.abs(dy) < 130 && Math.abs(dx) < i.h * .6) { Sleeping.set(c, false); Body.setVelocity(c, { x: gsap.utils.random(-6, 6), y: -gsap.utils.random(8, 15) }); Body.setAngularVelocity(c, gsap.utils.random(-.06, .06)); } }
  });
  let vis = false; new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(sec);
  gsap.ticker.add((t, ms) => {
    if (!rodando || !vis || itens.every(i => i.corpo.isSleeping)) return;
    acc = Math.min(acc + ms, 50); while (acc >= 16.6) { Engine.update(eng, 16.6); acc -= 16.6; } desenha();
  });
  repouso();
  ScrollTrigger.create({ trigger: sec, start: 'top top-=22%', end: 'bottom bottom', onEnter: solta, onEnterBack: solta });
  ScrollTrigger.create({ trigger: sec, start: 'top 60%', onLeaveBack: repouso });
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; const s = solto; repouso(); if (s) solta(); });
  return { solta, repouso };
};
