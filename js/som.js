/* Som sintetizado na hora (WebAudio). Nasce desligado; so toca se a pessoa ligar. */
(function () {
  let ac, sai, ruido, agua = null, ligado = false;
  function abre() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const cp = ac.createDynamicsCompressor(); sai = ac.createGain(); sai.gain.value = .5; sai.connect(cp); cp.connect(ac.destination);
    ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); let b = 0;
    for (let i = 0; i < d.length; i++) { b = b * .6 + (Math.random() * 2 - 1) * .4; d[i] = b; }
  }
  const tom = (f0, f1, dur, vol, tipo, atraso) => {
    const t = ac.currentTime + (atraso || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(sai); o.start(t); o.stop(t + dur + .02);
  };
  const sopro = (f0, f1, dur, vol, q, atraso) => {
    const t = ac.currentTime + (atraso || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = ruido; s.loop = true; f.type = 'bandpass'; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .25); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(sai); s.start(t, Math.random() * .8); s.stop(t + dur + .02);
  };
  const r = (a, b) => a + Math.random() * (b - a); let ultimo = {};
  const freio = (n, ms) => { const t = performance.now(); if (t - (ultimo[n] || 0) < ms) return true; ultimo[n] = t; return false; };
  const sons = {
    bolha() { if (freio('b', 55)) return; const f = r(420, 900); tom(f, f * 2.1, .07, .13); },
    espuma() { if (freio('e', 90)) return; sopro(r(2600, 4200), r(1500, 2400), .16, .1, .8); },
    barra(v) { if (freio('c', 45)) return; const f = r(250, 340); [1, 2.76, 5.4, 8.93].forEach((m, i) => tom(f * m, f * m * .995, .9 / (i + 1), .14 * v / (i + 1), 'sine')); sopro(900, 300, .05, .3 * v); },
    puxa() { sopro(300, 1600, .4, .22, .7); },
    corte() { if (freio('t', 120)) return; sopro(5200, 3000, .05, .22, 2); sopro(6800, 4200, .05, .26, 2, .07); },
    escova() { if (freio('s', 130)) return; sopro(r(1500, 2200), r(2600, 3400), .18, .08, 1.4); },
    laco() { tom(520, 780, .1, .13); tom(780, 1170, .14, .12, 'sine', .08); }
  };
  window.Som = {
    toca(n, v) { if (ligado && ac) sons[n](v == null ? 1 : v); },
    agua(on, freq) {
      if (!ligado || !ac) on = false;
      if (on && !agua) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; s.loop = true; f.type = 'bandpass'; f.Q.value = .5; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(sai); s.start(); agua = { s, f, g }; }
      if (!agua) return;
      const t = ac.currentTime; if (on) agua.f.frequency.setTargetAtTime(freq || 2400, t, .1); agua.g.gain.setTargetAtTime(on ? .1 : 0, t, .15);
    },
    alterna() { if (!ac) abre(); if (ac.state === 'suspended') ac.resume(); ligado = !ligado; if (ligado) sons.laco(); else this.agua(false); return ligado; }
  };
})();
