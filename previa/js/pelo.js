/* Pelo: milhares de fios na GPU (OGL, instanciado). O pente alinha os fios e o texto aparece no pelo. */
window.Pelo = function (sec, canvas, pente) {
  const { Renderer, Program, Mesh, Geometry, Texture } = OGL; const cena = sec.querySelector('.escova__cena');
  let rd; const mob = () => innerWidth < 761;
  try { rd = new Renderer({ canvas, alpha: false, antialias: !mob(), depth: false, dpr: Math.min(devicePixelRatio || 1, mob() ? 1.75 : 1.5) }); } catch (e) { return null; }
  const gl = rd.gl; if (!gl || !rd.isWebgl2) return null; gl.clearColor(.62, .40, .23, 1);
  let W, H, malha, CW = 96, CH = 64, cp, tex, sujo = true, vis = false, prog = 0, alvoP = 0, px = 0, py = 0, vx = 0, vy = 0, mao = null, ang = 0, ultima = -9999;
  const uni = { tC: { value: null }, tM: { value: null }, uS: { value: [1, 1] }, uT: { value: 0 }, uL: { value: 60 }, uE: { value: 5 } };
  const pg = new Program(gl, { uniforms: uni, depthTest: false, depthWrite: false, cullFace: false, vertex: `#version 300 es
precision highp float; in vec2 position; in vec2 aP; in vec4 aR; uniform sampler2D tC; uniform vec2 uS; uniform highp float uL; uniform float uT,uE; out vec3 vC; out float vX,vK,vT; out vec2 vP; out float vR;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
void main(){ float t=position.y; vec2 u=aP/uS; vec4 c=texture(tC,clamp(u,0.,1.)); float k=smoothstep(.10+.25*aR.x,.70+.25*aR.x,c.r); vec2 dir=normalize((c.gb-.5)*2.+vec2(0.,.02));
 /* sem pentear: mechas onduladas, cada uma para um lado */
 float m=n(aP*.0085)+.5*n(aP*.021+9.); float base=1.5708+(m-.75)*4.6+(aR.x-.5)*.75; vec2 bag=vec2(cos(base),sin(base)); float fio=(aR.x-.5)*.11;
 vec2 pen=vec2(dir.x*cos(fio)-dir.y*sin(fio),dir.x*sin(fio)+dir.y*cos(fio)); vec2 d=normalize(mix(bag,pen,k)+1e-4);
 float len=uL*(.70+.6*aR.y)*mix(.92,1.1,k); vec2 no=vec2(-d.y,d.x); float onda=(n(aP*.013+31.)-.5)*3.2+(aR.z-.5)*.8; float vento=sin(uT*1.2+aP.x*.008+aP.y*.004)*.05;
 float curva=mix(onda,(aR.z-.5)*.10,k)+vento;
 vec2 p=aP+d*len*(t-abs(curva)*.12*t*t)+no*len*curva*.62*t*t; p+=no*position.x*uE*(.7+.6*aR.w)*(1.-t*t*t*.94);
 vec3 raiz=vec3(.66,.42,.24),meio=vec3(.90,.68,.45),ponta=vec3(1.,.90,.75); float v=(aR.w-.5)*.13+(n(aP*.03+5.)-.5)*.10;
 vec3 cor=t<.5?mix(raiz,meio,t*2.):mix(meio,ponta,t*2.-1.); cor*=1.+v; cor*=mix(.80+.30*n(aP*.0085+2.),1.,k);
 vC=cor; vX=position.x; vK=k; vT=t; vP=p; vR=aR.y-.5; vec2 q=p/uS*2.-1.; gl_Position=vec4(q.x,-q.y,0.,1.); }`, fragment: `#version 300 es
precision highp float; in vec3 vC; in float vX,vK,vT,vR; in vec2 vP; uniform sampler2D tM; uniform vec2 uS; uniform float uL; out vec4 o;
void main(){ float ink=smoothstep(.35,.65,texture(tM,(vP+vec2(0.,vR*uL*.17))/uS).a)*vK; float br=exp(-pow((vT-.55)*3.6,2.))*vK;
 vec3 c=vC+br*vec3(.10,.09,.07); vec3 e=mix(vec3(.17,.06,.02),vec3(.36,.145,.06),vT)*(1.+vR*.5)+br*vec3(.07,.035,.015); c=mix(c,e,ink); o=vec4(c*(1.-abs(vX+.22)*.26),1.); }` });
  function letras(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }), ls = mob() ? ['Um de', 'cada', 'vez'] : ['Um de', 'cada vez'];
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const st = mob() ? 'condensed ' : ''; let fs = h * (mob() ? .19 : .36); x.font = `900 ${st}${fs}px Anybody`; const larg = Math.max(...ls.map(l => x.measureText(l).width)); fs *= Math.min(1.25, w * (mob() ? .93 : .88) / larg); x.font = `900 ${st}${fs}px Anybody`;
    const lh = fs * .90, y0 = h * (mob() ? .47 : .47) - lh * ls.length / 2 + fs * .76; ls.forEach((l, i) => x.fillText(l, w / 2, y0 + i * lh)); return c;
  }
  function monta() {
    W = cena.clientWidth; H = cena.clientHeight; rd.setSize(W, H); canvas.style.width = canvas.style.height = '';
    CH = Math.round(CW * H / W); cp = new Float32Array(CW * CH * 3); const u8 = new Uint8Array(CW * CH * 4); tex = new Texture(gl, { image: u8, width: CW, height: CH, generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR, flipY: false }); uni.tC.value = tex;
    const area = W * H, qt = Math.min(mob() ? 17000 : 42000, Math.round(area / (mob() ? 18 : 27) / (nivel > 1 ? 2 : 1))), cel = Math.sqrt(area / qt), nx = Math.ceil(W / cel) + 7, ny = Math.ceil(H / cel) + 12, n = nx * ny;
    const L = mob() ? 58 : 84, mw = Math.round(W / 2), mh = Math.round(H / 2), P = new Float32Array(n * 2), Rn = new Float32Array(n * 4);
    uni.tM.value = new Texture(gl, { image: letras(mw, mh), generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR, flipY: false, premultiplyAlpha: false });
    let i = 0; for (let j = ny - 1; j >= 0; j--) for (let k = 0; k < nx; k++, i++) {           /* de baixo para cima: o de cima cobre a raiz do de baixo */
      const x = (k - 3 + Math.random()) * cel, y = (j - 9 + Math.random()) * cel; P[i * 2] = x; P[i * 2 + 1] = y; for (let q = 0; q < 4; q++) Rn[i * 4 + q] = Math.random();
    }
    const seg = 6, v = [], ix = []; for (let s = 0; s <= seg; s++) { v.push(-.5, s / seg, .5, s / seg); if (s < seg) { const a = s * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    malha = new Mesh(gl, { geometry: new Geometry(gl, { position: { size: 2, data: new Float32Array(v) }, index: { data: new Uint16Array(ix) }, aP: { instanced: 1, size: 2, data: P }, aR: { instanced: 1, size: 4, data: Rn } }), program: pg, frustumCulled: false });
    uni.uS.value = [W, H]; uni.uL.value = L; uni.uE.value = mob() ? 3.6 : 4.2; sujo = true; larguraPente = pente.offsetWidth; alturaPente = pente.offsetHeight || larguraPente * .4;
  }
  let lento = 16, ruim = 0, nivel = 0, larguraPente = 300, alturaPente = 120;
  function penteia(x0, y0, x1, y1, meia, dx, dy) {
    const g = W / CW, n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (g * .8))); let mudou = false;
    for (let s = 1; s <= n; s++) {
      const cx = x0 + (x1 - x0) * s / n, cy = y0 + (y1 - y0) * s / n, a = Math.max(0, Math.floor((cx - meia) / g)), b = Math.min(CW - 1, Math.ceil((cx + meia) / g)), c = Math.max(0, Math.floor((cy - 26) / g)), d = Math.min(CH - 1, Math.ceil((cy + 26) / g));
      for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const o = (j * CW + i) * 3, borda = Math.min(1, (meia - Math.abs(i * g - cx)) / 30 + .15); if (borda <= 0) continue; cp[o] = Math.min(1, cp[o] + .42 * borda); cp[o + 1] += (dx - cp[o + 1]) * .45; cp[o + 2] += (dy - cp[o + 2]) * .45; mudou = true; }
    } if (mudou) { sujo = true; Som.toca('escova'); }
  }
  function sobe() { const im = tex.image; for (let i = 0, n = CW * CH; i < n; i++) { im[i * 4] = cp[i * 3] * 255; im[i * 4 + 1] = (cp[i * 3 + 1] * .5 + .5) * 255; im[i * 4 + 2] = ((cp[i * 3] > .01 ? cp[i * 3 + 2] : 1) * .5 + .5) * 255; im[i * 4 + 3] = 255; } tex.needsUpdate = true; sujo = false; }
  /* caminho automatico, pelo scroll: passadas de cima para baixo */
  function rota(p) {
    const lp = larguraPente, faixas = mob() ? 1 : Math.max(2, Math.ceil(W / (lp * .9))), f = Math.min(faixas - .0001, p * faixas), k = Math.floor(f), t = f - k, passo = W / faixas;
    const desce = Math.min(1, t / (faixas === 1 ? 1 : .8)), e = desce * desce * (3 - 2 * desce), v = t > .8 && faixas > 1 ? (t - .8) / .2 : 0, ev = v * v * (3 - 2 * v);
    return [passo * (k + .5) + (k < faixas - 1 ? passo * ev : 0), -alturaPente + (H + alturaPente * 1.9) * e - (k < faixas - 1 ? (H + alturaPente * 1.9) * ev : 0), v > 0 && k < faixas - 1];
  }
  const deEv = (x, y) => { const r = cena.getBoundingClientRect(); mao = [x - r.left, y - r.top]; ultima = performance.now(); };
  cena.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && prog > .04) deEv(e.clientX, e.clientY); });
  cena.addEventListener('pointerleave', () => { ultima = -9999; });
  cena.addEventListener('touchmove', e => { deEv(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }, { rootMargin: '10% 0px' }).observe(sec);
  ScrollTrigger.create({ trigger: sec, start: 'top 45%', end: 'bottom bottom+=12%', onUpdate: s => { alvoP = s.progress; }, onRefresh: s => { alvoP = s.progress; }, onLeaveBack: () => { if (cp) { cp.fill(0); sujo = true; } prog = ultP = 0; ultRota = null; } });
  let montado = false; const inicia = () => { if (montado) return; montado = true; document.fonts.load('900 80px Anybody', 'Um de cada vez').then(() => { monta(); const r = rota(0); px = r[0]; py = r[1]; sec.classList.add('vivo'); pronto = true; }); }; let pronto = false, ultRota = null;
  new IntersectionObserver(e => { if (e[0].isIntersecting) inicia(); }, { rootMargin: '150% 0px' }).observe(sec);
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw || !pronto) return; lw = innerWidth; monta(); ultRota = null; ultP = 0; rastro(prog); });
  let ultP = 0;
  function rastro(p) { const d = p - ultP, n = Math.min(400, Math.ceil(Math.abs(d) / .004)); let r = ultRota || (ultRota = rota(ultP)); for (let i = 1; i <= n; i++) r = risca(ultP + d * i / n); ultP = p; return r; }
  function risca(p) { const r = rota(p); if (ultRota && !r[2] && !ultRota[2] && r[1] > ultRota[1] - 1 && Math.abs(r[0] - ultRota[0]) < 60) penteia(ultRota[0], ultRota[1] + alturaPente * .3, r[0], r[1] + alturaPente * .3, larguraPente * .5, 0, 1); ultRota = r; return r; }
  gsap.ticker.add((t, ms) => {
    if (!vis || !pronto) return; const dt = Math.min(ms / 1000, .05); prog += (alvoP - prog) * (1 - Math.exp(-9 * dt));
    let ax, ay; const r = rastro(prog), manual = performance.now() - ultima < 900;
    if (manual) { ax = mao[0]; ay = mao[1]; } else { ax = r[0]; ay = r[1]; }
    const ox = px, oy = py, f = manual ? 1 - Math.exp(-16 * dt) : 1 - Math.exp(-12 * dt); px += (ax - px) * f; py += (ay - py) * f; vx = px - ox; vy = py - oy;
    const vel = Math.hypot(vx, vy); if (manual && vel > .6) penteia(ox, oy + alturaPente * .3, px, py + alturaPente * .3, larguraPente * .5, vx / vel * .8, Math.max(.25, vy / vel));
    const alvoA = Math.max(-16, Math.min(16, vx * .9)); ang += (alvoA - ang) * .14; pente.style.transform = `translate3d(${px - larguraPente / 2}px,${py - alturaPente / 2}px,0) rotate(${ang}deg)`;
    if (sujo) sobe(); uni.uT.value = t; rd.render({ scene: malha });
    /* celular fraco: primeiro menos pixels, depois menos fios */
    if (ms < 200 && (lento = lento * .96 + ms * .04) > 24 && ++ruim > 45 && nivel < 2) { nivel++; ruim = 0; lento = 16; if (nivel === 1) { rd.dpr = 1; rd.setSize(W, H); canvas.style.width = canvas.style.height = ''; } else { monta(); ultRota = null; ultP = 0; rastro(prog); } }
  });
  return { debug: () => ({ prog, W, H, n: malha && malha.geometry.attributes.aP.data.length / 2 }) };
};
