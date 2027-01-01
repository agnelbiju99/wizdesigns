/* New Year look for the store, for January 2027 (until 1 Feb 2027, 12:00 AM IST; then it does nothing). Adds, on top of
   the normal design:
   - soft gold fireworks over the homepage hero (a few bursts at a time, only while the hero is on screen)
   - a "Happy New Year 2027" line in the hero
   - a twinkling gold garland under the top bar on the homepage
   - a small gold sparkle on the W logo, and a gold ribbon corner on homepage product cards
   - a light gold glitter drifting down (fewer on phones, paused when the tab is hidden)
   "Reduce motion" turns off the fireworks, glitter and twinkling; the line, sparkle and ribbons stay.
   Nothing about prices or buying changes. To end it early or later, change END. Remove the <script> tag to turn it off. */
(function () {
  const END = Date.parse("2027-01-31T18:30:00Z");   // 1 Feb 2027, 12:00 AM IST
  if (Date.now() >= END) return;
  const home = !!document.querySelector(".hero2");
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const GOLD = ["#FFE7A3", "#E8C46A", "#FFF3CF", "#F5B94A"];
  const css = `
  .ny-glitter{position:fixed;inset:0;pointer-events:none;z-index:40}
  .hero2{position:relative;isolation:isolate}
  .ny-fw{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:-1}
  .ny-line{display:inline-flex;align-items:center;gap:8px;margin:2px 0 14px;font-size:13.5px;color:#F3D7A0}
  .ny-line b{color:#FFE7A3;font-weight:700}
  .ny-line a{color:inherit;text-decoration:underline;text-decoration-color:rgba(232,196,106,.55);text-underline-offset:3px}
  .ny-garland{position:relative;height:16px;margin:-4px 0 6px;pointer-events:none}
  .ny-garland:before{content:"";position:absolute;left:0;right:0;top:7px;height:1px;
    background:linear-gradient(90deg,transparent,rgba(232,196,106,.55) 15%,rgba(255,243,207,.7) 50%,rgba(232,196,106,.55) 85%,transparent)}
  .ny-garland i{position:absolute;top:4px;width:7px;height:7px;transform:translate(-50%,0) rotate(45deg);border-radius:1px;
    background:radial-gradient(circle at 35% 35%,#FFF7D6,#E8C46A 60%,#B8892F);box-shadow:0 0 8px rgba(255,214,120,.75);animation:nyTw 2.2s ease-in-out infinite}
  @keyframes nyTw{0%,100%{opacity:1;transform:translate(-50%,0) rotate(45deg) scale(1)}50%{opacity:.35;transform:translate(-50%,0) rotate(45deg) scale(.7)}}
  .brand{position:relative}
  .ny-spark{position:absolute;pointer-events:none;filter:drop-shadow(0 0 4px rgba(255,214,120,.85));animation:nySpin 4s ease-in-out infinite}
  @keyframes nySpin{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(.75) rotate(20deg)}}
  .gcard{position:relative}
  .gcard .ny-rib{position:absolute;right:-1px;top:-1px;width:46px;height:46px;pointer-events:none;z-index:3;border-top-right-radius:inherit;overflow:hidden}
  .gcard .ny-rib:before{content:"";position:absolute;right:-17px;top:9px;width:70px;height:10px;transform:rotate(45deg);
    background:linear-gradient(90deg,#B8892F,#F3D58A 50%,#B8892F);box-shadow:0 2px 6px rgba(0,0,0,.35)}
  .gcard .ny-rib:after{content:"";position:absolute;right:5px;top:5px;width:12px;height:12px;border-radius:50%;
    background:radial-gradient(circle at 35% 35%,#FFF7D6,#E8C46A 55%,#B8892F);box-shadow:0 0 0 2px rgba(255,255,255,.12),0 0 8px rgba(255,214,120,.5)}
  .h2-title em{background-image:linear-gradient(100deg,#F7DE9A,#E8C46A 40%,#FFF3CF 50%,#E8C46A 60%,#C99A3F);background-size:220% 100%;
    -webkit-background-clip:text;background-clip:text;color:transparent;animation:nyShine 6s linear infinite}
  @keyframes nyShine{0%{background-position:120% 0}100%{background-position:-120% 0}}
  @media (prefers-reduced-motion:reduce){.ny-garland i,.ny-spark,.h2-title em{animation:none}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // ---- the New Year line in the hero ----
  const hero = document.querySelector(".hero2");
  if (hero && home) {
    const line = document.createElement("p"); line.className = "ny-line";
    line.innerHTML = '✨ <span><b>Happy New Year 2027!</b> <a href="#best">Start the year with a plan</a>.</span>';
    const sub = hero.querySelector(".h2-sub"); if (sub) sub.after(line);
  }

  // ---- gold garland under the top bar ----
  const top = document.querySelector(".topbar");
  if (top && home) {
    const G = document.createElement("div"); G.className = "ny-garland"; G.setAttribute("aria-hidden", "true");
    const n = 16; let h = "";
    for (let i = 1; i < n; i++) h += `<i style="left:${(i / n) * 100}%;animation-delay:${((i * 0.53) % 2.2).toFixed(2)}s"></i>`;
    G.innerHTML = h; top.after(G);
  }

  // ---- gold sparkle on the logo ----
  document.querySelectorAll(".topbar .brand").forEach((b) => {
    const m = b.querySelector(".logo-mark"); const w = m ? m.getBoundingClientRect().width : 28;
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", "ny-spark"); s.setAttribute("viewBox", "0 0 20 20"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<path d="M10 0c.9 5.2 3.9 8.6 10 10-6.1 1.4-9.1 4.8-10 10-.9-5.2-3.9-8.6-10-10C6.1 8.6 9.1 5.2 10 0z" fill="#FFE7A3"/><circle cx="10" cy="10" r="2.2" fill="#FFF7D6"/>';
    const size = Math.round(w * 0.5); s.style.width = size + "px"; s.style.height = size + "px";
    const br = b.getBoundingClientRect(), mr = m ? m.getBoundingClientRect() : br;
    s.style.left = Math.round(mr.left - br.left + w - size * 0.45) + "px"; s.style.top = Math.round(mr.top - br.top - size * 0.5) + "px";
    b.prepend(s);
  });

  // ---- ribbon corner on homepage product cards ----
  const rib = () => home && document.querySelectorAll(".gcard:not([data-ny])").forEach((c) => { c.dataset.ny = "1"; const r = document.createElement("span"); r.className = "ny-rib"; r.setAttribute("aria-hidden", "true"); c.appendChild(r); });
  rib(); setTimeout(rib, 1500);

  if (reduce) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const phone = innerWidth < 700;
  let visible = document.visibilityState === "visible";
  const wake = [];   // restarts the animations when the tab comes back
  document.addEventListener("visibilitychange", () => { visible = document.visibilityState === "visible"; if (visible) wake.forEach((f) => f()); });

  // ---- fireworks over the hero (homepage only, only while the hero is on screen) ----
  if (hero && home) {
    const cv = document.createElement("canvas"); cv.className = "ny-fw"; cv.setAttribute("aria-hidden", "true");
    hero.prepend(cv);
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, parts = [], onScreen = true, last = 0, next = 600, raf = 0;
    const size = () => { W = hero.clientWidth; H = hero.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener("resize", size);
    function burst() {
      // keep bursts to the sides and top, away from the headline and buttons on the left
      const x = W * (phone ? 0.62 + Math.random() * 0.33 : 0.55 + Math.random() * 0.4), y = H * (0.12 + Math.random() * 0.3);
      const c = GOLD[(Math.random() * GOLD.length) | 0], n = phone ? 26 : 40;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + Math.random() * 0.2, v = 1.1 + Math.random() * 1.6;
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c, r: 1 + Math.random() * 1.3 });
      }
    }
    function frame(t) {
      raf = 0;
      if (!visible || !onScreen) return;
      if (t - last > next) { burst(); last = t; next = (phone ? 1800 : 1300) + Math.random() * 1000; }
      ctx.clearRect(0, 0, W, H);
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.018; p.vx *= 0.985; p.vy *= 0.985; p.life -= 0.012;
        ctx.globalAlpha = Math.max(0, p.life) * 0.85;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = p.c; ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    const go = () => { if (!raf && visible && onScreen) raf = requestAnimationFrame(frame); };
    if ("IntersectionObserver" in window) new IntersectionObserver((e) => { onScreen = e[0].isIntersecting; go(); }).observe(hero);
    wake.push(go);
    go();
  }

  // ---- light gold glitter, drifting down ----
  const gv = document.createElement("canvas"); gv.className = "ny-glitter"; gv.setAttribute("aria-hidden", "true");
  document.body.appendChild(gv);
  const g = gv.getContext("2d");
  let GW = 0, GH = 0, bits = [];
  function gsize() {
    GW = innerWidth; GH = innerHeight; gv.width = GW * dpr; gv.height = GH * dpr; gv.style.width = GW + "px"; gv.style.height = GH + "px";
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = home ? (GW < 600 ? 22 : 44) : (GW < 600 ? 12 : 24);
    bits = Array.from({ length: n }, () => ({ x: Math.random() * GW, y: Math.random() * GH, s: 1.2 + Math.random() * 2, v: 0.2 + Math.random() * 0.45,
      a: Math.random() * 6.28, spin: 0.01 + Math.random() * 0.03, c: GOLD[(Math.random() * GOLD.length) | 0], o: 0.3 + Math.random() * 0.4 }));
  }
  gsize(); addEventListener("resize", gsize);
  function gframe() {
    if (!visible) return;
    g.clearRect(0, 0, GW, GH);
    for (const b of bits) {
      b.y += b.v; b.a += b.spin; b.x += Math.sin(b.a) * 0.3;
      if (b.y > GH + 4) { b.y = -4; b.x = Math.random() * GW; }
      g.globalAlpha = b.o * (0.6 + 0.4 * Math.abs(Math.sin(b.a * 2)));   // a soft twinkle as it turns
      g.fillStyle = b.c; g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); g.restore();
    }
    g.globalAlpha = 1;
    requestAnimationFrame(gframe);
  }
  wake.push(() => requestAnimationFrame(gframe));
  requestAnimationFrame(gframe);
})();
