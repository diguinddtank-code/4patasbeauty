/* Espuma de verdade na tela: um campo de densidade simulado na GPU (OGL), que cede ao dedo,
   empilha na beira do traco, escorre e volta devagar. A textura e a foto de espuma. */
window.Espuma = function (sec, canvas) {
  const { Renderer, Program, Mesh, Triangle, Texture, RenderTarget } = OGL;
  let renderer; const mob = matchMedia('(max-width:760px)');
  try { renderer = new Renderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: false, depth: false, dpr: Math.min(devicePixelRatio || 1, mob.matches ? 1.5 : 1.75), powerPreference: 'high-performance' }); } catch (e) { return null; }
  const gl = renderer.gl; if (!gl || !renderer.isWebgl2) return null;
  const okF = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
  if (!okF) return null;
  gl.clearColor(0, 0, 0, 0);
  const geo = new Triangle(gl), vs = `#version 300 es
in vec2 uv; in vec2 position; out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position,0.,1.); }`;
  const ruido = `
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
float fb(vec2 p){ return n2(p)*.55+n2(p*2.1+7.)*.3+n2(p*4.3+3.)*.15; }`;
  let A, B, W = 2, H = 2;
  const alvo = (w, h) => new RenderTarget(gl, { width: w, height: h, type: gl.HALF_FLOAT, format: gl.RGBA, internalFormat: gl.RGBA16F, minFilter: gl.LINEAR, magFilter: gl.LINEAR, depth: false });
  const espTex = new Texture(gl, { wrapS: gl.REPEAT, wrapT: gl.REPEAT, generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR });

  const su = { tP: { value: null }, uA: { value: [-9, -9] }, uB: { value: [-9, -9] }, uR: { value: .1 }, uPow: { value: 0 }, uDt: { value: .016 }, uAsp: { value: 1 }, uBase: { value: .4 }, uFace: { value: [.5, .6, .3] }, uAbre: { value: 0 }, uT: { value: 0 }, uIni: { value: 1 } };
  const sim = new Mesh(gl, { geometry: geo, program: new Program(gl, { vertex: vs, depthTest: false, depthWrite: false, uniforms: su, fragment: `#version 300 es
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D tP; uniform vec2 uA,uB; uniform float uR,uPow,uDt,uAsp,uBase,uAbre,uT,uIni; uniform vec3 uFace;${ruido}
void main(){ vec2 s=vec2(uAsp,1.), p=vUv*s; float nz=fb(p*5.);
 float cai=.012*uDt*(.3+1.6*n2(p*vec2(9.,1.5)));                       /* escorre em filetes */
 float d=texture(tP,vUv+vec2(0.,cai)).r;
 float banco=smoothstep(uBase+.045,uBase-.05,vUv.y+(nz-.5)*.17);
 vec2 q=p-uFace.xy*s; q.y*=.86; float r=length(q)+(nz-.5)*.12;
 float meta=mix(1.,smoothstep(uFace.z*.92,uFace.z*1.28,r),uAbre); meta=max(meta,banco*1.15);
 float vel=mix(.035,2.4,banco); vel=mix(vel,1.6,step(meta,d)*uAbre*.55*(1.-banco));
 d+=(meta-d)*(1.-exp(-vel*uDt));
 vec2 a=uA*s,b=uB*s,ab=b-a; float t=clamp(dot(p-a,ab)/max(dot(ab,ab),1e-6),0.,1.); float sd=length(p-a-ab*t)+(nz-.5)*uR*.55;
 float tira=smoothstep(uR,uR*.42,sd)*uPow; float beira=smoothstep(uR*1.75,uR*1.15,sd)*smoothstep(uR*.85,uR*1.15,sd)*uPow;
 d=d*(1.-tira)+beira*.16*step(.08,d)*(1.5-min(d,1.5)); d=max(d,banco*.9*min(1.,uAbre*3.+uIni));
 if(uIni>.5) d=1.; o=vec4(clamp(d,0.,1.5),0.,0.,1.); }` }) });
  const ru = { tD: { value: null }, tE: { value: espTex }, uRes: { value: [1, 1] }, uPx: { value: 1 }, uTx: { value: [1, 1] }, uBase: { value: .4 } };
  const pinta = new Mesh(gl, { geometry: geo, program: new Program(gl, { vertex: vs, depthTest: false, depthWrite: false, transparent: false, uniforms: ru, fragment: `#version 300 es
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D tD,tE; uniform vec2 uRes,uTx; uniform float uPx,uBase;
float D(vec2 u){ return texture(tD,u).r; }
void main(){ vec2 px=vUv*uRes/uPx; float d=D(vUv);
 vec3 e=texture(tE,px/760.).rgb; float l=dot(e,vec3(.33)); float g=dot(texture(tE,px/210.+.37).rgb,vec3(.33));
 float alt=d+(l-.74)*.85+(g-.74)*.35; float a=smoothstep(.40,.56,alt);
 vec2 k=uTx*1.6; vec2 gr=vec2(D(vUv+vec2(k.x,0.))-D(vUv-vec2(k.x,0.)),D(vUv+vec2(0.,k.y))-D(vUv-vec2(0.,k.y)));
 float luz=clamp(dot(gr,vec2(-.62,.78))*-1.5,-.32,.26);                /* luz vem de cima, da esquerda */
 float corpo=smoothstep(.38,1.,alt); float ll=smoothstep(.50,.96,l)*.8+smoothstep(.55,.95,g)*.2; vec3 c=mix(vec3(.50,.63,.78),vec3(1.),ll);
 c=c*(.84+.17*corpo)+luz*.6; c=mix(c,vec3(1.),smoothstep(uBase+.03,uBase-.12,vUv.y)*.5);
 float s=smoothstep(.40,.85,D(vUv+vec2(-.005,.013))+(l-.74)*.4)*.30*(1.-a);
 vec3 som=vec3(.02,.09,.25); o=vec4(clamp(c,0.,1.)*a+som*s,a+s*(1.-a)); }` }) });

  const E = { abre: 0, base: .36, face: [.5, .62, .24], vivo: false, pronto: false };
  let ini = 3, fila = [], ant = null, ultimoToque = 0, rect, vis = true, lento = .016, ruim = 0;
  function mede() {
    rect = sec.getBoundingClientRect(); const w = rect.width, h = rect.height; if (!w) return;
    renderer.setSize(w, h); canvas.style.width = canvas.style.height = '';
    const nh = mob.matches ? 220 : 250, nw = Math.round(nh * w / h); if (nw !== W || nh !== H) { W = nw; H = nh; A = alvo(W, H); B = alvo(W, H); ini = 3; }
    su.uAsp.value = w / h; ru.uRes.value = [gl.drawingBufferWidth, gl.drawingBufferHeight]; ru.uPx.value = renderer.dpr * (mob.matches ? .8 : 1.15); ru.uTx.value = [1 / W, 1 / H];
    su.uR.value = mob.matches ? .062 : .085;
  }
  E.mede = mede;
  /* ponto em 0..1, y para cima */
  E.passa = (x, y, forca) => { const p = [x, y]; if (ant && Math.hypot(p[0] - ant[0], p[1] - ant[1]) < .6) fila.push([ant, p, forca == null ? 1 : forca]); ant = p; };
  E.solta = () => { ant = null; };
  const deEvento = (cx, cy) => { const r = sec.getBoundingClientRect(); E.passa((cx - r.left) / r.width, 1 - (cy - r.top) / r.height); ultimoToque = performance.now(); Som.toca('espuma'); if (Math.random() < .3) Som.toca('bolha'); E.aoTocar && E.aoTocar(); };
  sec.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && E.vivo) deEvento(e.clientX, e.clientY); });
  sec.addEventListener('pointerleave', E.solta);
  sec.addEventListener('touchstart', e => { E.solta(); }, { passive: true });
  sec.addEventListener('touchmove', e => { if (E.vivo) deEvento(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  sec.addEventListener('touchend', E.solta, { passive: true });
  E.parado = () => performance.now() - ultimoToque > 1500;

  E.passo = (t, dt) => {
    if (!vis || !A || !E.pronto) return;
    su.uT.value = t; su.uDt.value = Math.min(dt, .05); su.uAbre.value = E.abre; su.uBase.value = ru.uBase.value = E.base; su.uFace.value = E.face;
    const n = Math.max(1, Math.min(fila.length, 4)); if (fila.length > 24) fila.splice(0, fila.length - 24);
    for (let i = 0; i < n; i++) {
      const s = fila.shift(); if (s) { su.uA.value = s[0]; su.uB.value = s[1]; su.uPow.value = s[2]; } else su.uPow.value = 0;
      if (i) su.uDt.value = 0; su.uIni.value = ini > 0 ? 1 : 0; if (ini > 0) ini--;
      su.tP.value = A.texture; renderer.render({ scene: sim, target: B }); const x = A; A = B; B = x;
    }
    ru.tD.value = A.texture; renderer.render({ scene: pinta });
    if (E.vivo && dt < .2 && (lento = lento * .96 + dt * .04) > .024 && renderer.dpr > 1 && ++ruim > 45) { renderer.dpr = 1; lento = .016; mede(); }
  };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(sec);
  const im = new Image(); im.onload = () => { espTex.image = im; E.pronto = true; mede(); E.aoCarregar && E.aoCarregar(); }; im.src = 'img/espuma/espuma.webp';
  let lw = innerWidth, lh = innerHeight; addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 140) return; lw = innerWidth; lh = innerHeight; mede(); });
  mede(); return E;
};
