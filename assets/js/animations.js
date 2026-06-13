/* ==========================================================================
   Toolmandi — animation engine (vanilla JS, no dependencies)
   - Animated particle canvas backdrop
   - Scroll progress bar + sticky navbar state
   - IntersectionObserver scroll-reveal + stagger
   - Parallax + scroll-linked hero "video" layer swap
   - Count-up stats, cursor glow, button ripple, scroll-spy nav
   Respects prefers-reduced-motion.
   ========================================================================== */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---- 1. Scroll progress + navbar ------------------------------------- */
  const progress = $(".scroll-progress");
  const nav = $(".nav");
  function onScroll() {
    const h = document.documentElement;
    const sc = h.scrollTop;
    const max = h.scrollHeight - h.clientHeight;
    if (progress) progress.style.width = (max > 0 ? (sc / max) * 100 : 0) + "%";
    if (nav) nav.classList.toggle("scrolled", sc > 40);
    updateParallax(sc);
    updateHeroLayers(sc);
    spyNav(sc);
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---- 2. Scroll reveal + stagger -------------------------------------- */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.classList.add("in");
        // stagger children
        if (el.hasAttribute("data-stagger")) {
          $$(":scope > *", el).forEach((child, i) => {
            child.style.transitionDelay = i * 70 + "ms";
          });
        }
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    $$("[data-reveal],[data-stagger]").forEach((el) => io.observe(el));
  } else {
    $$("[data-reveal],[data-stagger]").forEach((el) => el.classList.add("in"));
  }

  /* ---- 3. Parallax ----------------------------------------------------- */
  const parallaxEls = $$("[data-parallax]");
  function updateParallax(sc) {
    if (reduce) return;
    parallaxEls.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.2;
      el.style.transform = `translate3d(0, ${sc * speed * -0.1}px, 0)`;
    });
  }

  /* ---- 4. Hero "video" layer swap on scroll ---------------------------- */
  const heroLayers = $$(".hero-layer");
  const heroStage = $(".hero-video-stage");
  function updateHeroLayers(sc) {
    if (!heroLayers.length || !heroStage) return;
    const hero = $(".hero");
    const heroH = hero ? hero.offsetHeight : window.innerHeight;
    // progress through the first ~2 viewport heights
    const t = Math.min(1, sc / (heroH * 1.4));
    const idx = Math.min(heroLayers.length - 1, Math.floor(t * heroLayers.length));
    heroLayers.forEach((l, i) => l.classList.toggle("active", i === idx));
    // gentle zoom on the active layer
    if (!reduce && heroLayers[idx]) {
      heroLayers[idx].style.transform = `scale(${1 + t * 0.12})`;
    }
  }

  /* ---- 5. Count-up stats ----------------------------------------------- */
  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const dur = 1600;
    const start = performance.now();
    el.classList.add("counting");
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = (target % 1 ? val.toFixed(1) : Math.floor(val).toLocaleString()) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else { el.textContent = (target % 1 ? target.toFixed(1) : target.toLocaleString()) + suffix; el.classList.remove("counting"); }
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.5 });
    $$("[data-count]").forEach((el) => co.observe(el));
  } else {
    $$("[data-count]").forEach((el) => { el.textContent = el.dataset.count + (el.dataset.suffix || ""); });
  }

  /* ---- 6. Cursor glow + ripple ----------------------------------------- */
  const glow = $(".cursor-glow");
  if (glow && !reduce && matchMedia("(pointer:fine)").matches) {
    let gx = 0, gy = 0, cx = 0, cy = 0;
    window.addEventListener("mousemove", (e) => { gx = e.clientX; gy = e.clientY; });
    (function follow() {
      cx += (gx - cx) * 0.12; cy += (gy - cy) * 0.12;
      glow.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(follow);
    })();
  } else if (glow) { glow.style.display = "none"; }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn");
    if (!btn || reduce) return;
    const r = document.createElement("span");
    r.className = "ripple";
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    r.style.width = r.style.height = size + "px";
    r.style.left = e.clientX - rect.left - size / 2 + "px";
    r.style.top = e.clientY - rect.top - size / 2 + "px";
    btn.appendChild(r);
    setTimeout(() => r.remove(), 600);
  });

  /* ---- 7. Scroll-spy nav ----------------------------------------------- */
  const spyTargets = $$("section[id]");
  const spyLinks = new Map();
  $$('.nav-links a[href^="#"]').forEach((a) => spyLinks.set(a.getAttribute("href").slice(1), a));
  function spyNav(sc) {
    let current = "";
    spyTargets.forEach((s) => { if (sc >= s.offsetTop - 140) current = s.id; });
    spyLinks.forEach((a, id) => a.classList.toggle("spy-active", id === current));
  }

  /* ---- 8. Animated particle backdrop ----------------------------------- */
  const canvas = $("#bg-canvas");
  if (canvas && !reduce) {
    const ctx = canvas.getContext("2d");
    let w, h, parts = [];
    const COLORS = ["#7c3aed", "#06b6d4", "#ec4899", "#a855f7"];
    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(90, Math.floor((w * h) / 18000));
      parts = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.8 + 0.6, c: COLORS[(Math.random() * COLORS.length) | 0],
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath(); ctx.fillStyle = p.c; ctx.globalAlpha = 0.7;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        for (let j = i + 1; j < parts.length; j++) {
          const q = parts[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy);
          if (d < 120) {
            ctx.globalAlpha = (1 - d / 120) * 0.18;
            ctx.strokeStyle = p.c; ctx.lineWidth = 0.6;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }
    window.addEventListener("resize", resize);
    resize(); draw();
  } else if (canvas) { canvas.style.display = "none"; }

  // initial paint
  onScroll();
})();
