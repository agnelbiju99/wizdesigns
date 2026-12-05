/* Christmas look for the store, until 1 Jan 2027, 12:00 AM IST (then it does nothing). Adds, on top of the normal design:
   - gentle snowfall (fewer flakes on phones, paused when the tab is hidden, off for "reduce motion")
   - Kerala paper-star lanterns (nakshatram) hanging over the homepage hero, swaying and glowing
   - a string of twinkling fairy lights under the top bar
   - a small Santa hat on the W logo
   - a red ribbon corner on product cards, and a "Christmas" line in the hero
   On product pages it stays light: snow and the Santa hat only, so the buy box stays clean.
   Nothing about prices or buying changes. Remove the <script> tag to turn it all off. */
(function () {
  if (Date.now() >= Date.parse("2026-12-31T18:30:00Z")) return;
  const home = !!document.querySelector(".hero2");
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = `
  .xm-snow{position:fixed;inset:0;pointer-events:none;z-index:40;filter:blur(.4px)}
  .xm-stars{position:absolute;left:0;right:0;top:-8px;height:0;pointer-events:none;z-index:1}
  .hero2{position:relative}
  .xm-star{position:absolute;top:0;transform-origin:50% 0;animation:xmSway 5.5s ease-in-out infinite}
  .xm-star .str{display:block;margin:0 auto;width:1px;background:linear-gradient(rgba(255,255,255,.05),rgba(255,255,255,.35))}
  .xm-star svg{display:block;filter:drop-shadow(0 0 10px rgba(255,180,80,.55)) drop-shadow(0 0 22px rgba(255,120,60,.25));animation:xmGlow 3.2s ease-in-out infinite}
  @keyframes xmSway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
  @keyframes xmGlow{0%,100%{opacity:.88}50%{opacity:1}}
  .xm-lights{position:relative;height:22px;margin:-6px 0 6px;pointer-events:none}
  .xm-lights svg{position:absolute;left:0;top:0;width:100%;height:22px;overflow:visible}
  .xm-lights i{position:absolute;width:7px;height:10px;border-radius:50% 50% 45% 45%;transform:translate(-50%,0);animation:xmTw 1.8s ease-in-out infinite}
  @keyframes xmTw{0%,100%{opacity:1;filter:brightness(1.15)}50%{opacity:.35;filter:brightness(.7)}}
  .brand{position:relative}
  .xm-hat{position:absolute;left:-7px;top:-13px;width:26px;height:22px;transform:rotate(-18deg);pointer-events:none}
  .xm-line{display:inline-flex;align-items:center;gap:8px;margin:2px 0 14px;font-size:13.5px;color:#F3D7A0}
  .xm-line b{color:#FF8E8E;font-weight:700}
  .xm-line a{color:inherit;text-decoration:underline;text-decoration-color:rgba(255,142,142,.5);text-underline-offset:3px}
  .gcard{position:relative}
  .gcard .xm-rib{position:absolute;right:-1px;top:-1px;width:46px;height:46px;pointer-events:none;z-index:3;border-top-right-radius:inherit;overflow:hidden}
  .gcard .xm-rib:before{content:"";position:absolute;right:-17px;top:9px;width:70px;height:10px;transform:rotate(45deg);
    background:linear-gradient(90deg,#B3122E,#E0314D 50%,#B3122E);box-shadow:0 2px 6px rgba(0,0,0,.35)}
  .gcard .xm-rib:after{content:"";position:absolute;right:5px;top:5px;width:12px;height:12px;border-radius:50%;
    background:radial-gradient(circle at 35% 35%,#FF6B7F,#B3122E);box-shadow:0 0 0 2px rgba(255,255,255,.12)}
  .h2-title em{background-image:linear-gradient(100deg,#F7DE9A,#E8C46A 40%,#FFF3CF 50%,#E8C46A 60%,#C99A3F);background-size:220% 100%;
    -webkit-background-clip:text;background-clip:text;color:transparent;animation:xmShine 6s linear infinite}
  @keyframes xmShine{0%{background-position:120% 0}100%{background-position:-120% 0}}
  @media (prefers-reduced-motion:reduce){.xm-star,.xm-star svg,.xm-lights i,.h2-title em{animation:none}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // ---- paper-star lanterns over the hero ----
  const star = (size, c1, c2) => `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <defs><radialGradient id="g${size}${c1.slice(1)}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#FFF7D6"/><stop offset=".45" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
    <path d="M50 3l13 31 33 3-25 22 8 33-29-17-29 17 8-33L4 37l33-3z" fill="url(#g${size}${c1.slice(1)})" stroke="rgba(255,255,255,.55)" stroke-width="1.5"/>
    <path d="M50 3v94M4 37l92 0M21 92l58-55M79 92L21 37" stroke="rgba(255,255,255,.22)" stroke-width="1"/>
    <path d="M38 90c2 6 4 9 4 9M50 82v16M62 90c-2 6-4 9-4 9" stroke="${c2}" stroke-width="2" stroke-linecap="round"/></svg>`;
  const hero = document.querySelector(".hero2");
  if (hero && home) {
    const wrap = document.createElement("div"); wrap.className = "xm-stars"; wrap.setAttribute("aria-hidden", "true");
    const phone = innerWidth < 700;
    const stars = phone ? [
      { x: "83%", len: 4, size: 34, c: ["#FFC65C", "#E0731E"], d: "0s" },
      { x: "93%", len: 22, size: 26, c: ["#FF7A7A", "#B3122E"], d: "-1.6s" }
    ] : [
      { x: "78%", len: 36, size: 54, c: ["#FFC65C", "#E0731E"], d: "0s" },
      { x: "92%", len: 86, size: 40, c: ["#FF7A7A", "#B3122E"], d: "-1.6s" },
      { x: "64%", len: 104, size: 30, c: ["#9FE3B8", "#1F8A4C"], d: "-3s" }
    ];
    wrap.innerHTML = stars.map((s) => `<div class="xm-star" style="left:${s.x};animation-delay:${s.d}"><span class="str" style="height:${s.len}px"></span>${star(s.size, s.c[0], s.c[1])}</div>`).join("");
    hero.prepend(wrap);
    const pill = hero.querySelector("#orders-pill");
    const line = document.createElement("p"); line.className = "xm-line";
    line.innerHTML = '🎄 <span>Christmas is coming. <a href="#best" class="xm-gift"><b>Gift an app</b></a> to someone you love.</span>';
    const sub = hero.querySelector(".h2-sub"); if (sub) sub.after(line);
  }

  // ---- fairy lights under the top bar ----
  const top = document.querySelector(".topbar");
  if (top && home) {
    const L = document.createElement("div"); L.className = "xm-lights"; L.setAttribute("aria-hidden", "true");
    const colors = ["#FF5A5F", "#FFD166", "#4ADE80", "#60A5FA", "#F472B6"];
    let h = '<svg preserveAspectRatio="none" viewBox="0 0 100 22"><path d="M0 2 Q12.5 16 25 4 T50 4 T75 4 T100 2" fill="none" stroke="rgba(255,255,255,.22)" stroke-width=".6" vector-effect="non-scaling-stroke"/></svg>';
    const n = 18;
    for (let i = 1; i < n; i++) {
      const x = (i / n) * 100;
      const seg = (x % 25) / 25, y = 4 + Math.sin(seg * Math.PI) * 7;
      h += `<i style="left:${x}%;top:${y}px;background:${colors[i % colors.length]};box-shadow:0 0 8px ${colors[i % colors.length]};animation-delay:${(i * 0.37) % 1.8}s"></i>`;
    }
    L.innerHTML = h; top.after(L);
  }

  // ---- Santa hat on the logo ----
  document.querySelectorAll(".topbar .brand").forEach((b) => {
    const m = b.querySelector(".logo-mark"); const w = m ? m.getBoundingClientRect().width : 28;
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", "xm-hat"); s.setAttribute("viewBox", "0 0 40 34"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<path d="M5 26C8 12 18 3 30 5c4 1 6 5 5 9-6-4-12-3-15 4z" fill="#D7263D"/><path d="M5 26c-1-2 0-4 2-4h24c2 0 3 2 2 4-1 2-2 3-4 3H9c-2 0-3-1-4-3z" fill="#fff"/><circle cx="35" cy="15" r="4.2" fill="#fff"/>';
    s.style.width = Math.round(w * 0.78) + "px"; s.style.height = Math.round(w * 0.66) + "px";
    const br = b.getBoundingClientRect(), mr = m ? m.getBoundingClientRect() : br;
    const ox = mr.left - br.left, oy = mr.top - br.top;
    s.style.left = Math.round(ox - w * 0.18) + "px"; s.style.top = Math.round(oy - w * 0.36) + "px";
    b.prepend(s);
  });

  // ---- ribbon corner on product cards ----
  const rib = () => home && document.querySelectorAll(".gcard:not([data-xm])").forEach((c) => { c.dataset.xm = "1"; const r = document.createElement("span"); r.className = "xm-rib"; r.setAttribute("aria-hidden", "true"); c.appendChild(r); });
  rib(); setTimeout(rib, 1500);

  // ---- snowfall ----
  if (reduce) return;
  const cv = document.createElement("canvas"); cv.className = "xm-snow"; cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, flakes = [], dpr = Math.min(2, window.devicePixelRatio || 1);
  function size() {
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = W < 600 ? 34 : 70;
    flakes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() * 2.2, v: 0.25 + Math.random() * 0.7, a: Math.random() * 6.28, o: 0.35 + Math.random() * 0.45 }));
  }
  size(); addEventListener("resize", size);
  let run = true;
  document.addEventListener("visibilitychange", () => { run = document.visibilityState === "visible"; if (run) requestAnimationFrame(frame); });
  function frame() {
    if (!run) return;
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.v; f.a += 0.012; f.x += Math.sin(f.a) * 0.35;
      if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fillStyle = "rgba(255,255,255," + f.o + ")"; ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
