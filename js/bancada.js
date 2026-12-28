/* A bancada: cinco pecas modeladas e renderizadas no Blender, giradas quadro a quadro pelo scroll. */
window.Bancada = function (sec) {
  const cv = sec.querySelector('.frente'), cx = cv.getContext('2d'), pv = sec.querySelector('.parede'), px = pv.getContext('2d', { alpha: false }), passos = [...sec.querySelectorAll('.passo')], N = 24, K = passos.length;
  const cores = ['#ffd447', '#9fe0d6', '#1668e3', '#13201f', '#ff6a1a'], nomes = passos.map(p => p.dataset.peca);
  const quadros = nomes.map(() => []); let W, H, dpr, mob, alvo = 0, pos = 0, vis = false, carregou = false, ativo = -1, parts = [], giro = 0, ultP = -1;
  function carrega() {
    if (carregou) return; carregou = true;
    /* primeiro o esqueleto de todas (1 a cada 4), depois o resto */
    const ordem = []; for (const passo of [4, 1]) for (let k = 0; k < K; k++) for (let i = 0; i < N; i += passo) if (passo === 4 || i % 4) ordem.push([k, i]);
    let vivos = 0; const prox = () => { while (vivos < 6 && ordem.length) { const [k, i] = ordem.shift(), im = new Image(); vivos++; im.onload = im.onerror = () => { vivos--; if (im.naturalWidth) { quadros[k][i] = im; } prox(); }; im.src = `img/pecas/${nomes[k]}/${String(i).padStart(2, '0')}.webp`; } }; prox();
  }
  const quadro = (k, i) => { const q = quadros[k]; for (let d = 0; d < N; d++) { if (q[i - d]) return q[i - d]; if (q[i + d]) return q[i + d]; } return null; };
  function mede() { W = cv.clientWidth; H = cv.clientHeight; mob = W < 761; dpr = Math.min(devicePixelRatio || 1, mob ? 2 : 1.6); cv.width = W * dpr; cv.height = H * dpr; pv.width = W; pv.height = H; ultP = -1; }
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), sua = t => t * t * (3 - 2 * t), volta = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  const R = (a, b) => a + Math.random() * (b - a);
  /* bocal de cada peca, em fracao do quadro */
  const bocal = { chuveiro: [.40, .30], frasco: [.30, .27], secador: [.20, .38], tesoura: [.52, .30], laco: [.5, .45] };
  function nasce(n, x, y, s, dt) {
    const q = Math.min(3, dt * 60); /* mesma quantidade em tela de 60 ou 120 Hz */
    if (parts.length > (mob ? 80 : 150)) return;
    if (n === 'chuveiro') { for (let i = 0; i < (mob ? 1 : 2) * q; i++) if (Math.random() < .9) parts.push({ t: 'gota', x: x + R(-.13, .13) * s, y: y + R(-.05, .1) * s, vx: R(-150, -40), vy: R(120, 260), g: 900, v: R(.6, .95), r: R(2.5, 6) }); }
    else if (n === 'frasco') { if (Math.random() < .022 * q) parts.push({ t: 'gel', x, y, vx: 0, vy: 20, g: 520, v: 1.6, r: R(8, 14) }); }
    else if (n === 'secador') { if (Math.random() < q * .9) parts.push({ t: 'vento', x, y: y + R(-.08, .08) * s, vx: R(-900, -560), vy: R(-26, 26), g: 0, v: .7, r: R(40, 120), f: R(0, 6) }); }
    else if (n === 'tesoura') { if (Math.random() < (mob ? .15 : .26) * q) parts.push({ t: 'pelo', x: x + R(-.06, .06) * s, y: y + R(-.1, .1) * s, vx: R(-120, 120), vy: R(-160, -20), g: 330, v: 1.8, r: R(14, 30), a: R(0, 6), va: R(-5, 5), c: ['#f3d3a2', '#d9a066', '#fff'][Math.random() * 3 | 0] }); }
  }
  function festa(x, y, s) { for (let i = 0; i < (mob ? 26 : 46); i++) { const a = R(0, 6.28), v = R(200, 780); parts.push({ t: 'fita', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260, g: 800, v: R(1.3, 2.2), r: R(8, 17), a: R(0, 6), va: R(-9, 9), c: ['#f0418f', '#fff', '#ffd447', '#1668e3'][i % 4] }); } }
  function pinta(dt) {
    const f = cl(pos, 0, .9999) * K, k = Math.floor(f), t = f - k, n = nomes[k];
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    const s = mob ? Math.min(W * 1.12, H * .66) : Math.min(H * .86, W * .62), cxo = W / 2, cyo = H * (mob ? .57 : .61);
    if (pos !== ultP) { ultP = Math.abs(alvo - pos) < 1e-5 ? pos : -1;
    /* parede: a cor da proxima etapa cresce em circulo de dentro da peca */
    px.fillStyle = cores[k]; px.fillRect(0, 0, W, H);
    const troca = k < K - 1 ? sua(cl((t - .86) / .14, 0, 1)) : 0;
    if (troca > 0) { px.fillStyle = cores[k + 1]; px.beginPath(); px.arc(cxo, cyo, troca * Math.hypot(W, H) * .62, 0, 7); px.fill(); }
    /* luz do estudio */
    const lg = px.createRadialGradient(cxo, cyo, 0, cxo, cyo, s * .62); lg.addColorStop(0, k === 3 ? 'rgba(255,220,190,.20)' : 'rgba(255,255,255,.42)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); px.fillStyle = lg; px.fillRect(0, 0, W, H);
    }
    /* entra de baixo passando do ponto; sai por cima, com recuo antes */
    const e = k === 0 ? 1 : volta(cl(t / .2, 0, 1)), sr = cl((t - .8) / .2, 0, 1), sai = k === K - 1 ? 0 : (sr * sr * 1.12 - .12 * Math.sin(Math.min(1, sr * 2.4) * Math.PI));
    const y = cyo + (1 - e) * H * .95 - sai * H * 1.0, est = 1 + (1 - cl(t / .2, 0, 1)) * (k ? .1 : 0) + sr * .06, ang = (1 - e) * .35 + sai * -.22 + Math.sin(giro * 1.1) * .012;
    const im = quadro(k, Math.round(sua(cl((t - .02) / .86, 0, 1)) * (N - 1))); const by = y + Math.sin(giro * 1.4) * s * .008;
    const [bx, bb] = bocal[n], ox = cxo + (bx - .5) * s, oy = by + (bb - .5) * s, trabalho = t > .3 && t < .82;
    if (trabalho && dt) nasce(n, ox, oy, s, dt);
    for (const p of parts) if (p.t === 'gota' || p.t === 'vento') part(p);
    if (im) { cx.save(); cx.translate(cxo, by); cx.rotate(ang); cx.scale(1 / Math.sqrt(est), est); cx.imageSmoothingQuality = 'high'; cx.drawImage(im, -s / 2, -s / 2, s, s); cx.restore(); }
    for (const p of parts) if (p.t !== 'gota' && p.t !== 'vento') part(p);
    for (const p of parts) { p.v -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t === 'fita') { p.vx *= .985; p.vy *= .985; } if (p.a != null) p.a += p.va * dt; }
    parts = parts.filter(p => p.v > 0 && p.y < H + 60 && p.x > -200);
    Som.agua(vis && trabalho && (n === 'chuveiro' || n === 'secador'), n === 'secador' ? 900 : 2800); if (trabalho && dt && n === 'tesoura' && Math.random() < .03) Som.toca('corte');
    if (k === 4 && t > .32 && !pinta.f) { pinta.f = 1; festa(cxo, cyo, s); Som.toca('laco'); } if (k < 4) pinta.f = 0;
    texto(k, t);
  }
  function part(p) {
    const al = Math.min(1, p.v * 2.5); cx.globalAlpha = al;
    if (p.t === 'gota') { cx.strokeStyle = '#fff'; cx.lineCap = 'round'; cx.lineWidth = p.r; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * .022, p.y - p.vy * .022); cx.stroke(); }
    else if (p.t === 'gel') { cx.fillStyle = '#fff7f1'; cx.beginPath(); cx.ellipse(p.x, p.y, p.r * .8, p.r * (1 + Math.min(.6, p.vy / 700)), 0, 0, 7); cx.fill(); }
    else if (p.t === 'vento') { cx.globalAlpha = al * .8; cx.strokeStyle = '#fff'; cx.lineCap = 'round'; cx.lineWidth = 3; cx.beginPath(); for (let i = 0; i <= 8; i++) { const x = p.x + p.r * i / 8, y = p.y + Math.sin(p.f + i * .75 + p.x * .02) * 6; i ? cx.lineTo(x, y) : cx.moveTo(x, y); } cx.stroke(); }
    else if (p.t === 'pelo') { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.strokeStyle = p.c; cx.lineCap = 'round'; cx.lineWidth = 2.4; for (let i = -1; i < 2; i++) { cx.beginPath(); cx.moveTo(0, i * 3); cx.quadraticCurveTo(p.r * .5, i * 7 - 6, p.r, i * 8); cx.stroke(); } cx.restore(); }
    else { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.scale(1, Math.cos(p.a * 1.7)); cx.fillStyle = p.c; cx.fillRect(-p.r / 2, -p.r / 5, p.r, p.r / 2.5); cx.restore(); }
    cx.globalAlpha = 1;
  }
  let splits = [];
  function texto(k, t) {
    const novo = t > .97 && k < K - 1 ? -1 : k; if (novo === ativo) return;
    const velho = ativo; ativo = novo;
    if (velho >= 0) { const o = passos[velho]; gsap.killTweensOf([splits[velho].chars, o.querySelector('p')]); gsap.to(splits[velho].chars, { yPercent: -40, scaleY: 0, transformOrigin: '50% 0%', duration: .28, ease: 'power2.in', stagger: .012, onComplete: () => { if (ativo !== velho) gsap.set(o, { visibility: 'hidden' }); } }); gsap.to(o.querySelector('p'), { autoAlpha: 0, duration: .2 }); }
    if (novo >= 0) { const o = passos[novo]; gsap.set(o, { visibility: 'visible' }); gsap.killTweensOf([splits[novo].chars, o.querySelector('p')]); gsap.fromTo(splits[novo].chars, { yPercent: 0, scaleY: 0, scaleX: 1.3, transformOrigin: '50% 100%' }, { scaleY: 1, scaleX: 1, duration: .95, ease: 'elastic.out(1,.55)', stagger: .032 }); gsap.fromTo(o.querySelector('p'), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .5, delay: .22, ease: 'power3.out' }); }
  }
  splits = passos.map(p => new SplitText(p.querySelector('h2'), { type: 'chars' }));
  mede(); let lw = innerWidth, lh = innerHeight; addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 140) return; lw = innerWidth; lh = innerHeight; mede(); });
  new IntersectionObserver(e => { if (e[0].isIntersecting) carrega(); }, { rootMargin: '250% 0px' }).observe(sec);
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (!vis) Som.agua(false); }).observe(sec);
  ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: s => { alvo = s.progress; }, onRefresh: s => { alvo = s.progress; } });
  gsap.ticker.add((t, ms) => { if (!vis) return; const dt = Math.min(ms / 1000, .05); giro += dt; pos += (alvo - pos) * (1 - Math.exp(-11 * dt)); pinta(dt); });
  return { debug: () => ({ pos, ativo, parts: parts.length, q: quadros.map(q => q.filter(Boolean).length) }) };
};
