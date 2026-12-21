/* 4 Patas Beauty · motion
   Mesma estratégia do site MaidIntel (lib/gsap.ts + SiteMotion.tsx), em JS puro:
   - a página só MARCA elementos (data-rv, data-rv-head, data-rv-stage/person/pop, data-rv-door);
   - o CSS esconde antes do paint (html.js-motion) e o herói sobe só com CSS, sem esperar JS;
   - GSAP + ScrollTrigger revelam; Lenis no ticker do GSAP; loops só rodam quando estão na tela;
   - prefers-reduced-motion: nada anima, tudo já está lá. */
(function () {
  "use strict";

  var WA_NUMBER = "5588993511902";

  /* Links de WhatsApp com mensagem pronta (funciona mesmo sem GSAP). */
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(a.getAttribute("data-wa"));
  });

  /* Nav compacta ao rolar + WhatsApp flutuante depois do herói (sem depender do GSAP). */
  var nav = document.getElementById("nav");
  var waFloat = document.querySelector(".wa-float");
  var hero = document.querySelector(".hero");
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 10);
    if (hero) nav.classList.toggle("on-hero", y < hero.offsetHeight - 70);
    if (waFloat && hero) waFloat.classList.toggle("is-on", y > hero.offsetHeight * 0.6);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* O WhatsApp flutuante some quando já existe um botão de WhatsApp na tela
     (passe do spa, convite final, rodapé), para não cobrir nada. */
  if (waFloat && "IntersectionObserver" in window) {
    var away = new Set();
    var watch = document.querySelectorAll(".pass-wrap, .final, .footer, .where__info");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) away.add(e.target); else away.delete(e.target); });
      waFloat.classList.toggle("is-away", away.size > 0);
    }, { rootMargin: "0px 0px -18% 0px" });
    watch.forEach(function (el) { io.observe(el); });
  }

  var MOTION_OK = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
  var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };

  /* =====================================================================
     Carrossel no celular: scroll nativo com snap (inércia do próprio sistema),
     cards crescem ao chegar na posição, contador + barra de progresso.
     ===================================================================== */
  document.querySelectorAll("[data-carousel]").forEach(function (c) {
    var track = c.querySelector("[data-track]");
    var items = [].slice.call(track.children);
    var cur = c.querySelector("[data-cur]"), tot = c.querySelector("[data-total]"), bar = c.querySelector("[data-bar]");
    if (tot) tot.textContent = pad2(items.length);
    var queued = false, styled = false;
    /* p = progresso 0..1. No modo nativo vem do scrollLeft; no modo fixado (ScrollTrigger) vem da rolagem da página. */
    function update(pin) {
      queued = false;
      var pinned = c.classList.contains("is-hpin");
      var max = track.scrollWidth - track.clientWidth;
      if (max < 4) {
        if (styled) { items.forEach(function (it) { it.style.transform = ""; it.style.opacity = ""; }); styled = false; }
        return;
      }
      var p = pinned ? (typeof pin === "number" ? pin : 0) : track.scrollLeft / max;
      p = Math.min(1, Math.max(0, p));
      if (bar) bar.style.transform = "scaleX(" + (1 / items.length + (1 - 1 / items.length) * p).toFixed(4) + ")";
      var pl = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      var best = 0, bd = Infinity;
      items.forEach(function (it, i) {
        var d = (it.offsetLeft - pl - p * max) / it.offsetWidth;
        if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
        if (MOTION_OK) {
          styled = true;
          var k = Math.min(Math.abs(d), 1);
          it.style.transform = "scale(" + (1 - k * 0.07).toFixed(4) + ")";
          it.style.opacity = (1 - k * 0.4).toFixed(3);
        }
      });
      if (p > 0.98) best = items.length - 1;
      if (cur) cur.textContent = pad2(best + 1);
    }
    c.__update = update;
    c.__dist = function () { return Math.max(0, track.scrollWidth - track.clientWidth); };
    var req = function () {
      if (queued || c.classList.contains("is-hpin")) return;
      queued = true;
      requestAnimationFrame(function () { update(); });
    };
    track.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    update();
  });

  /* =====================================================================
     Esteira de avaliações: anda sozinha, desacelera no mouse/toque,
     arrasta com o dedo com inércia e volta a andar sozinha.
     ===================================================================== */
  (function belt() {
    var b = document.querySelector("[data-belt]");
    if (!b) return;
    var track = b.querySelector("[data-belt-track]");
    if (!MOTION_OK) { b.style.overflowX = "auto"; return; }
    [].slice.call(track.children).forEach(function (li) {
      var c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c);
    });
    var x = 0, speed = 0.5, cur = speed, vel = 0, half = 1, paused = false, drag = false, sx = 0, sx0 = 0, lastX = 0, last = 0, seen = false, resume;
    function measure() { half = track.scrollWidth / 2 || 1; }
    measure(); window.addEventListener("resize", measure); window.addEventListener("load", measure);
    function tick(t) {
      var dt = last ? Math.min((t - last) / 16.67, 3) : 1; last = t;
      if (b.classList.contains("is-hpin")) { x = 0; if (seen) requestAnimationFrame(tick); else last = 0; return; }
      if (!drag) {
        cur += ((paused ? 0 : speed) - cur) * 0.05;
        x -= cur * dt + vel * dt;
        vel *= Math.pow(0.93, dt); if (Math.abs(vel) < 0.02) vel = 0;
      }
      while (x <= -half) x += half;
      while (x > 0) x -= half;
      track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
      if (seen) requestAnimationFrame(tick); else last = 0;
    }
    new IntersectionObserver(function (e) {
      var was = seen; seen = e[0].isIntersecting;
      if (seen && !was) requestAnimationFrame(tick);
    }).observe(b);
    b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") paused = true; });
    b.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") paused = false; });
    b.addEventListener("pointerdown", function (e) {
      if (b.classList.contains("is-hpin")) return;
      drag = true; paused = true; vel = 0; sx = lastX = e.clientX; sx0 = x; clearTimeout(resume);
      b.classList.add("is-drag");
    });
    b.addEventListener("pointermove", function (e) {
      if (!drag) return;
      x = sx0 + (e.clientX - sx);
      vel = -(e.clientX - lastX); lastX = e.clientX;
    });
    function end(e) {
      if (!drag) return;
      drag = false; b.classList.remove("is-drag");
      vel = Math.max(-40, Math.min(40, vel));
      if (e.pointerType !== "mouse") resume = setTimeout(function () { paused = false; }, 1400);
    }
    b.addEventListener("pointerup", end);
    b.addEventListener("pointercancel", end);
    b.addEventListener("dragstart", function (e) { e.preventDefault(); });
  })();

  /* =====================================================================
     Monte o dia de spa: o passe se preenche ao vivo e vira mensagem pronta.
     ===================================================================== */
  (function builder() {
    var root = document.querySelector("[data-builder]");
    if (!root) return;
    var form = root.querySelector("form"), pass = root.querySelector("[data-pass]"), cta = root.querySelector("[data-builder-cta]");
    var hid = pass.querySelector("[data-hidra]");
    var out = function (k) { return pass.querySelector('[data-out="' + k + '"]'); };
    var val = function (n) { var el = form.querySelector('[name="' + n + '"]:checked'); return el ? el.value : ""; };
    var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    function set(k, text) {
      var el = out(k);
      if (el.textContent === text) return;
      el.textContent = text;
      if (window.gsap && MOTION_OK) window.gsap.fromTo(el, { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" });
    }
    function update() {
      var svc = val("svc"), porte = val("porte"), acab = val("acab"), nome = form.nome.value.trim();
      set("svc", svc); set("porte", cap(porte)); set("acab", cap(acab));
      out("nome").textContent = nome || "Seu pet";
      pass.classList.toggle("is-named", !!nome);
      var banho = form.querySelector('[name="svc"]:checked').hasAttribute("data-banho");
      hid.classList.toggle("is-off", !banho);
      var msg = "Olá! Vim pelo site e montei o dia de spa do meu pet:\n" +
        (nome ? "Nome: " + nome + "\n" : "") +
        "Cuidado: " + svc + "\nTamanho: " + porte + "\nCharme no final: " + acab +
        "\nPode me passar o valor e os horários disponíveis?";
      cta.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
    }
    form.addEventListener("input", update);
    form.addEventListener("change", function (e) {
      update();
      if (e.target.type === "radio" && window.gsap && MOTION_OK)
        window.gsap.fromTo(pass, { rotate: -1.6 }, { rotate: 0, duration: 1, ease: "elastic.out(1, .35)" });
    });
    form.addEventListener("submit", function (e) { e.preventDefault(); form.nome.blur(); });
    update();
  })();

  /* =====================================================================
     Instagram: tocar num post abre ele grande; dois toques na foto curtem.
     ===================================================================== */
  (function igPosts() {
    var dlg = document.querySelector("[data-post-dialog]");
    if (!dlg || !dlg.showModal) return;
    var img = dlg.querySelector("[data-post-img]"), cap = dlg.querySelector("[data-post-cap]");
    var like = dlg.querySelector("[data-like]"), burst = dlg.querySelector(".post__burst"), media = dlg.querySelector(".post__media");
    var card = dlg.querySelector(".post__card");
    document.querySelectorAll("[data-post]").forEach(function (b) {
      b.addEventListener("click", function () {
        img.src = b.getAttribute("data-img");
        img.alt = b.querySelector("img").alt;
        cap.textContent = b.getAttribute("data-cap");
        like.classList.remove("is-on");
        dlg.showModal();
        if (window.__lenis) window.__lenis.stop();
        if (window.gsap && MOTION_OK) window.gsap.fromTo(card, { scale: 0.9, y: 30, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" });
      });
    });
    dlg.addEventListener("close", function () { if (window.__lenis) window.__lenis.start(); });
    window.addEventListener("pageshow", function () { if (window.__lenis && !dlg.open) window.__lenis.start(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.querySelector("[data-close]").addEventListener("click", function () { dlg.close(); });
    function heart() {
      like.classList.add("is-on");
      if (!window.gsap || !MOTION_OK) return;
      var g = window.gsap;
      g.killTweensOf(burst);
      g.timeline()
        .fromTo(burst, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.35, ease: "back.out(2.4)" })
        .to(burst, { scale: 1.15, autoAlpha: 0, duration: 0.3, delay: 0.45 });
      g.fromTo(like, { scale: 0.5 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
    }
    var lastTap = 0;
    media.addEventListener("dblclick", heart);
    media.addEventListener("pointerup", function (e) {
      if (e.pointerType === "mouse") return;
      var now = Date.now(); if (now - lastTap < 320) heart(); lastTap = now;
    });
    like.addEventListener("click", function () { if (like.classList.contains("is-on")) like.classList.remove("is-on"); else heart(); });
  })();

  var html = document.documentElement;
  var gsap = window.gsap;
  if (!gsap || !window.ScrollTrigger) { html.classList.remove("js-motion"); return; }

  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(window.SplitText);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });
  ScrollTrigger.config({ ignoreMobileResize: true });
  window.__motionReady = true;

  var MQ = {
    motion: "(prefers-reduced-motion: no-preference)",
    desktop: "(min-width: 1024px)"
  };
  var ease = "power3.out";
  var $$ = function (sel, root) { return gsap.utils.toArray((root || document).querySelectorAll(sel)); };

  /* Loops infinitos que só rodam enquanto o elemento está visível (whileSeen da MaidIntel). */
  function whileSeen(el) {
    var list = [], on = true;
    var io = new IntersectionObserver(function (e) {
      on = e[0].isIntersecting;
      list.forEach(function (a) { on ? a.resume() : a.pause(); });
    });
    io.observe(el);
    return { add: function (a) { list.push(a); if (!on) a.pause(); return a; } };
  }

  /* Lenis dirigido pelo ticker do GSAP para o ScrollTrigger ficar em sincronia. */
  var lenis = null;
  if (window.Lenis && window.matchMedia(MQ.motion).matches) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      var el = id.length > 1 && document.querySelector(id);
      if (!el && id !== "#topo") return;
      e.preventDefault();
      var target = id === "#topo" ? 0 : el;
      if (lenis) lenis.scrollTo(target, { offset: -76, duration: 1.4 });
      else window.scrollTo({ top: target === 0 ? 0 : el.getBoundingClientRect().top + scrollY - 76, behavior: "smooth" });
    });
  });


  /* =====================================================================
     Herói: fundo de ambiente (troca suave + zoom lento) e cards dos clientes
     ===================================================================== */
  (function hero() {
    var el = document.querySelector("[data-hero]");
    if (!el || !window.matchMedia(MQ.motion).matches) return;
    var slides = $$("[data-slide]", el);
    var cards = el.querySelector("[data-hero-cards]");
    var copy = el.querySelector("[data-hero-copy]");
    var onScreen = true, loops = [];
    var keep = function (a) { loops.push(a); if (!onScreen) a.pause(); return a; };

    /* Fundo: crossfade a cada 6 s com zoom lento contínuo. */
    var cur = 0, HOLD = 6;
    gsap.set(slides, { autoAlpha: 0 });
    gsap.set(slides[0], { autoAlpha: 1 });
    function kenburns(s) { return gsap.fromTo(s.querySelector("img"), { scale: 1.12 }, { scale: 1, duration: HOLD + 2, ease: "none" }); }
    var kb = keep(kenburns(slides[0]));
    function next() {
      var prev = slides[cur];
      cur = (cur + 1) % slides.length;
      var nx = slides[cur];
      gsap.set(nx, { zIndex: 2 }); gsap.set(prev, { zIndex: 1 });
      gsap.to(nx, { autoAlpha: 1, duration: 1.8, ease: "power2.inOut", onComplete: function () { gsap.set(prev, { autoAlpha: 0 }); } });
      loops.splice(loops.indexOf(kb), 1); kb = keep(kenburns(nx));
    }
    keep(gsap.timeline({ repeat: -1 }).call(next, null, HOLD));

    /* Cards: entram em sequência e depois flutuam de leve, em sentidos opostos. */
    if (cards) {
      var tl = gsap.timeline({ delay: 0.45 });
      tl.fromTo(cards.querySelectorAll("[data-rv-person]"), { yPercent: 16, autoAlpha: 0, rotate: function (i) { return i ? 4 : -4; } },
        { yPercent: 0, autoAlpha: 1, rotate: 0, duration: 1.2, stagger: 0.16, ease: "power3.out" });
      tl.fromTo(cards.querySelectorAll("[data-rv-pop]"), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: "back.out(1.6)" }, 0.7);
      tl.add(function () {
        $$(".pcard", cards).forEach(function (c, i) {
          keep(gsap.to(c, { y: i ? 8 : -8, duration: 3 + i * 0.5, ease: "sine.inOut", yoyo: true, repeat: -1 }));
        });
      });
    }

    new IntersectionObserver(function (e) {
      onScreen = e[0].isIntersecting;
      loops.forEach(function (a) { onScreen ? a.resume() : a.pause(); });
    }).observe(el);

    /* Rolagem: o texto sobe e apaga, os cards sobem mais rápido, o fundo desce (profundidade). */
    gsap.to(copy, { y: -60, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom 25%", scrub: 0.5 } });
    if (cards) gsap.to(cards, { yPercent: -10, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.5 } });
    gsap.to(slides, { yPercent: 14, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.5 } });

    /* Desktop: cards e fundo seguem o mouse, cada um numa profundidade. */
    if (cards && window.matchMedia("(pointer: fine)").matches) {
      var cx = gsap.quickTo(cards, "x", { duration: 1, ease: "power3" }), cy = gsap.quickTo(cards, "y", { duration: 1, ease: "power3" });
      var bx = gsap.quickTo(slides, "x", { duration: 1.6, ease: "power3" }), by = gsap.quickTo(slides, "y", { duration: 1.6, ease: "power3" });
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        cx(px * 18); cy(py * 12); bx(px * -16); by(py * -10);
      });
    }
  })();

  var mm = gsap.matchMedia();

  mm.add(MQ.motion, function () {
    /* Cabeçalhos de seção: filhos sobem em onda. */
    $$("[data-rv-head]").forEach(function (h) {
      gsap.fromTo(h.children, { y: 24, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.08, ease: ease,
        scrollTrigger: { trigger: h, start: "top 86%", once: true }
      });
    });

    /* Cards e blocos em lotes (ScrollTrigger.batch). */
    var cards = $$("[data-rv]");
    gsap.set(cards, { y: 36, autoAlpha: 0 });
    ScrollTrigger.batch(cards, {
      start: "top 90%", once: true,
      onEnter: function (els) { gsap.to(els, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.1, ease: ease, overwrite: true }); }
    });

    /* Faixa infinita (só roda na tela). */
    var mq = document.querySelector(".marquee__track");
    if (mq) whileSeen(mq).add(gsap.to(mq, { xPercent: -50, duration: 38, ease: "none", repeat: -1 }));

    /* "Aqui não tem": cada palavra é riscada ao entrar. */
    $$("[data-strike]").forEach(function (list) {
      var lines = list.querySelectorAll(".strike i");
      var words = list.querySelectorAll(".strike");
      gsap.set(lines, { scaleX: 0 });
      gsap.timeline({ scrollTrigger: { trigger: list, start: "top 75%", once: true } })
        .from(words, { y: 30, autoAlpha: 0, duration: 0.7, stagger: 0.09 })
        .to(lines, { scaleX: 1, duration: 0.55, stagger: 0.16, ease: "power2.inOut" }, 0.5)
        .to(words, { color: "#9c857a", duration: 0.4, stagger: 0.16 }, 0.75);
    });

    /* Passo a passo: a linha dourada acompanha a rolagem. */
    $$("[data-steps]").forEach(function (steps) {
      var fill = steps.querySelector(".steps__fill");
      gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: steps, start: "top 70%", end: "bottom 60%", scrub: 0.5 } });
      $$(".step", steps).forEach(function (s) {
        var n = s.querySelector(".step__n");
        ScrollTrigger.create({
          trigger: s, start: "top 62%",
          onEnter: function () { gsap.to(n, { backgroundColor: "#c99479", color: "#1b1715", borderColor: "#c99479", duration: 0.4 }); },
          onLeaveBack: function () { gsap.to(n, { backgroundColor: "#2a2421", color: "#e6c3ad", borderColor: "rgba(230,195,173,.35)", duration: 0.4 }); }
        });
      });
    });

    /* Manifesto: as palavras acendem com a rolagem (SplitText). */
    var words = document.querySelector("[data-words]");
    if (words && window.SplitText) {
      var split = new window.SplitText(words, { type: "words" });
      gsap.fromTo(split.words, { opacity: 0.16 }, {
        opacity: 1, stagger: 0.08, ease: "none",
        scrollTrigger: { trigger: words, start: "top 80%", end: "bottom 45%", scrub: 0.6 }
      });
    }

    /* Instagram: o "celular" sobe, os posts aparecem em grade e os números contam. */
    var ig = document.querySelector("[data-ig]");
    if (ig) {
      gsap.fromTo(ig, { y: 70, autoAlpha: 0, rotate: -1.5 }, { y: 0, autoAlpha: 1, rotate: 0, duration: 1.1, ease: ease, scrollTrigger: { trigger: ig, start: "top 88%", once: true } });
      gsap.fromTo(ig.querySelectorAll(".ig__grid li"), { scale: 0.82, autoAlpha: 0 }, {
        scale: 1, autoAlpha: 1, duration: 0.7, ease: "back.out(1.4)", stagger: { each: 0.07, grid: [3, 3], from: "start" },
        scrollTrigger: { trigger: ig.querySelector(".ig__grid"), start: "top 88%", once: true }
      });
      $$("[data-count]", ig).forEach(function (el) {
        var n = +el.getAttribute("data-count"), o = { v: 0 };
        gsap.to(o, { v: n, duration: 1.8, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString("pt-BR"); } });
      });
    }

    /* Google: a nota conta até 5,0 e as estrelas acendem uma a uma. */
    var num = document.querySelector("[data-score-num]");
    if (num) {
      var so = { v: 0 }, st = { trigger: num, start: "top 85%", once: true };
      gsap.to(so, { v: 5, duration: 1.6, ease: "power2.out", scrollTrigger: st, onUpdate: function () { num.textContent = so.v.toFixed(1).replace(".", ","); } });
      gsap.fromTo(".reviews__side .stars i", { scale: 0, rotate: -120 }, { scale: 1, rotate: 0, duration: 0.7, stagger: 0.1, ease: "back.out(2.6)", scrollTrigger: { trigger: num, start: "top 85%", once: true } });
    }

    /* Porta final: o convite cresce enquanto você chega (scrub). */
    $$("[data-rv-door]").forEach(function (d) {
      gsap.set(d, { autoAlpha: 1 });
      gsap.fromTo(d, { scale: 0.9, y: 40, borderRadius: 80 }, {
        scale: 1, y: 0, borderRadius: 40, ease: "none",
        scrollTrigger: { trigger: d.closest("section") || d, start: "top bottom", end: "top 30%", scrub: 0.6 }
      });
      var pet = d.querySelector(".door__pet");
      if (pet) gsap.fromTo(pet, { yPercent: 30 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: d, start: "top bottom", end: "center center", scrub: 0.6 } });
    });
  });

  /* =====================================================================
     Celular: as seções com rolagem lateral viram ScrollTrigger fixado.
     A faixa para na tela e, enquanto você rola para baixo, os cards
     andam para o lado (scrub), com encaixe suave em cada card.
     ===================================================================== */
  function nearest(list, v) {
    return list.reduce(function (a, b) { return Math.abs(b - v) < Math.abs(a - v) ? b : a; });
  }
  function hpin(opts) {
    /* opts: box (o que fica fixo), track (o que anda), items, dist(), onProgress(p), priority */
    var stops = function () {
      var d = opts.dist() || 1, pl = parseFloat(getComputedStyle(opts.track).paddingLeft) || 0;
      return opts.items.map(function (it) { return Math.min(1, Math.max(0, (it.offsetLeft - pl) / d)); });
    };
    var report = function () { opts.onProgress(gsap.getProperty(opts.track, "x") / -(opts.dist() || 1)); };
    gsap.set(opts.track, { x: 0 });
    return gsap.to(opts.track, {
      x: function () { return -opts.dist(); }, ease: "none",
      onUpdate: report,
      scrollTrigger: {
        trigger: opts.box, start: "center center+=34", end: function () { return "+=" + Math.round(opts.dist() * 1.15); },
        pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: opts.priority,
        snap: { snapTo: function (v) { return nearest(stops(), v); }, duration: { min: 0.25, max: 0.6 }, delay: 0.06, ease: "power2.inOut", inertia: false },
        onRefresh: report
      }
    });
  }

  mm.add(MQ.motion + " and (min-width: 900px)", function () {
    var pl = $$(".pillar");
    if (pl.length) gsap.fromTo(pl, { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.12, ease: ease, clearProps: "transform", scrollTrigger: { trigger: pl[0].parentNode, start: "top 85%", once: true } });
  });

  mm.add(MQ.motion + " and (max-width: 899px)", function () {
    var carousels = $$("[data-carousel]");
    carousels.forEach(function (c, i) {
      var track = c.querySelector("[data-track]");
      c.classList.add("is-hpin");
      track.scrollLeft = 0;
      hpin({ box: c, track: track, items: [].slice.call(track.children), dist: c.__dist, onProgress: c.__update, priority: 20 - i });
    });

    var belt = document.querySelector("[data-belt]");
    if (belt) {
      var bt = belt.querySelector("[data-belt-track]");
      var reviews = [].slice.call(bt.children).filter(function (li) { return !li.hasAttribute("aria-hidden"); });
      var bbar = belt.querySelector("[data-belt-bar]"), bcur = belt.querySelector("[data-belt-cur]"), btot = belt.querySelector("[data-belt-total]");
      if (btot) btot.textContent = pad2(reviews.length);
      belt.classList.add("is-hpin");
      var bdist = function () { return Math.max(0, bt.scrollWidth - bt.parentNode.clientWidth); };
      hpin({
        box: belt, track: bt, items: reviews, dist: bdist, priority: 1,
        onProgress: function (p) {
          p = Math.min(1, Math.max(0, p || 0));
          if (bbar) bbar.style.transform = "scaleX(" + (1 / reviews.length + (1 - 1 / reviews.length) * p).toFixed(4) + ")";
          if (bcur) bcur.textContent = pad2(Math.min(reviews.length, Math.round(p * (reviews.length - 1)) + 1));
        }
      });
    }

    ScrollTrigger.sort();

    return function () {
      carousels.forEach(function (c) { c.classList.remove("is-hpin"); c.__update(); });
      if (belt) belt.classList.remove("is-hpin");
    };
  });

  /* Fotos carregadas depois mudam alturas: recalcula. */
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
