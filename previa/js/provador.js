/* Provador: a peca cai no pescoco, bate, balanca e assenta. */
window.Provador = function (sec, mov) {
  /* pescoco de cada cliente, em fracao da foto recortada: x, y, largura da peca, angulo */
  const pescoco = { malu: [.47, .455, .60, 0], zayra: [.50, .50, .62, 0], cacau: [.58, .435, .46, 2] };
  const desloca = { gravatinha: [0, 0, 1], laco: [0, .035, .92], bandana: [0, .075, 1.02] };
  const nomeP = { gravatinha: 'gravatinha', laco: 'laço', bandana: 'bandana' }, nomeE = { caju: 'de caju', vichy: 'xadrez', bolinha: 'de bolinha', patinha: 'de patinha' }, nomeC = { malu: 'Malú', zayra: 'Zayra', cacau: 'Cacau' };
  const est = { cao: 'malu', peca: 'gravatinha', pano: 'caju' }, foto = sec.querySelector('#modelo-foto'), peca = sec.querySelector('#modelo-peca'), pano = sec.querySelector('#pano'), wa = sec.querySelector('#provador-wa'), mod = sec.querySelector('#modelo');
  const pronto = src => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); };
  function poe() { const n = pescoco[est.cao], d = desloca[est.peca]; peca.style.left = (n[0] + d[0]) * 100 + '%'; peca.style.top = (n[1] + d[1]) * 100 + '%'; peca.style.width = n[2] * d[2] * 100 + '%'; gsap.set(peca, { xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: n[3] }); return n[3]; }
  function txt() { const n = `${nomeP[est.peca]} ${nomeE[est.pano]}`; wa.querySelector('span').textContent = `Agendar com ${n}`; wa.href = 'https://wa.me/5588993511902?text=' + encodeURIComponent(`Olá! Vim pelo site e quero agendar um banho. Gostei do visual com ${n}. Tem no dia?`); peca.alt = `${nomeC[est.cao]} com ${n}`; }
  let vez = 0;
  async function muda(q, v) {
    if (est[q] === v) return; est[q] = v; txt(); const eu = ++vez, sp = `img/acessorios/${est.peca}-${est.pano}.webp`, sc = `img/caes/${est.cao}.webp`;
    await Promise.all([pronto(sp), pronto(sc), pronto(`img/panos/${est.pano}.webp`)]); if (eu !== vez) return;
    const veste = () => { peca.src = sp; const a = poe(); Som.toca('laco'); if (!mov) return;
      gsap.killTweensOf(peca); gsap.timeline().fromTo(peca, { y: () => -peca.offsetHeight * .46, scaleY: 1.12, scaleX: .92, autoAlpha: 0, rotation: a - 9 }, { y: 0, autoAlpha: 1, duration: .24, ease: 'power2.in' }).to(peca, { scaleY: .82, scaleX: 1.12, duration: .07 }).to(peca, { scaleY: 1, scaleX: 1, duration: .8, ease: 'elastic.out(1.1,.4)' }).to(peca, { rotation: a, duration: 1.1, ease: 'elastic.out(1.2,.32)' }, .24); };
    if (q === 'pano') pano.style.backgroundImage = `url(img/panos/${v}.webp)`;
    if (q === 'cao' && mov) gsap.timeline().to(mod, { yPercent: 6, scaleY: .94, duration: .09 }).to(mod, { yPercent: 108, scaleY: 1.04, duration: .28, ease: 'power2.in' }).add(() => { foto.src = sc; foto.alt = `${nomeC[v]}, cliente da 4 Patas Beauty`; peca.src = sp; poe(); }).to(mod, { yPercent: 0, scaleY: 1, duration: .85, ease: 'back.out(1.5)' }, '+=.05');
    else { if (q === 'cao') foto.src = sc; veste(); }
  }
  for (const [id, q] of [['esc-cao', 'cao'], ['esc-peca', 'peca'], ['esc-pano', 'pano']]) {
    const g = sec.querySelector('#' + id), bs = [...g.querySelectorAll('button')];
    const marca = b => { bs.forEach(x => { const s = x === b; x.setAttribute('aria-checked', s); x.tabIndex = s ? 0 : -1; }); muda(q, b.dataset.v); };
    bs.forEach((b, i) => { b.tabIndex = i ? -1 : 0; if (q === 'pano') b.style.backgroundImage = `url(img/panos/${b.dataset.v}.webp)`; b.addEventListener('click', () => marca(b)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = bs[(i + d + bs.length) % bs.length]; n.focus(); marca(n); }); });
  }
  pano.style.backgroundImage = 'url(img/panos/caju.webp)'; poe(); txt();
  return { muda, est };
};
