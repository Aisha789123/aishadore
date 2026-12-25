/* The things on stage: envelope, bouquet, cake, letter, petals.
   Every object has set-functions that take 0..1, so scroll and time can both drive it. */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (p, a, b) => clamp((p - a) / (b - a));
const make = (tag, cls, html) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (html) el.innerHTML = html;
  return el;
};
const isTall = () => innerWidth / innerHeight <= 0.8;

/* ---------- envelope ---------- */
function Envelope({ input = false, sealTag = "div" } = {}) {
  const el = make("div", "env", `
    <div class="env-shadow"></div>
    <div class="env-tilt"><div class="env-3d">
      <div class="env-front env-shell">
        <img src="img/front.webp" alt="">
        <span class="env-for">For</span>
        <span class="env-stamp"><i></i><b>Aishadore</b></span>
      </div>
      <div class="env-back">
        <div class="env-shell">
          <img class="env-inside env-face" src="img/inside.webp" alt="">
          <div class="env-dark env-face"></div>
          <div class="env-glow"></div>
        </div>
        <div class="env-slot"></div>
        <div class="env-shell">
          <img class="env-pocket env-face" src="img/pocket.webp" alt="">
          <img class="env-flapshade" src="img/flap-shadow.webp" alt="">
          <div class="env-flap"><img class="out" src="img/flap-out.webp" alt=""><img class="in" src="img/flap-in.webp" alt=""></div>
        </div>
      </div>
    </div></div>`);
  const $ = (s) => el.querySelector(s);
  const shade = $(".env-flapshade"), shadow = $(".env-shadow"), front = $(".env-front"), flap = $(".env-flap"), out = $(".out"), inn = $(".in");
  const name = make(input ? "input" : "span", "env-name");
  name.dir = "auto";
  if (input) { name.maxLength = 28; name.setAttribute("aria-label", "Who is it for?"); name.autocomplete = "off"; name.spellcheck = false; }
  front.append(name);
  const seal = make(sealTag, "env-seal", '<img class="whole" src="img/seal.webp" alt=""><img class="l" src="img/seal-l.webp" alt="" style="opacity:0"><img class="r" src="img/seal-r.webp" alt="" style="opacity:0">');
  if (sealTag === "button") seal.setAttribute("aria-label", "Break the seal");
  el.querySelectorAll(".env-shell")[2].append(seal);

  const fitName = (text) => {
    const n = Math.max([...text].length, 1);
    name.style.fontSize = Math.min(12.5, 172 / Math.max(n, 6)) + "cqw";
  };
  const api = {
    el, seal, name, slot: $(".env-slot"), body: $(".env-3d"), tilt: $(".env-tilt"),
    shells: el.querySelectorAll(".env-shell,.env-shadow"), glow: $(".env-glow"),
    whole: seal.children[0], left: seal.children[1], right: seal.children[2],
    setName(t) { input ? (name.value = t) : (name.textContent = t); fitName(t || name.placeholder || ""); },
    fitName,
    flap: 0,
    setFlap(p) {
      api.flap = p;
      // the flap bends a touch past flat and settles behind whatever rises out
      flap.style.transform = `translateZ(${10 - 11 * span(p, .25, .8)}px) rotateX(${180 * p}deg)`;
      out.style.filter = `brightness(${1 + .35 * Math.sin(Math.min(p, .5) * Math.PI)})`;
      shade.style.opacity = .85 * (1 - span(p, 0, .4)); shade.style.transform = `translateZ(9px) scaleY(${1 + p * .5})`;
      inn.style.filter = `brightness(${.62 + .38 * span(p, .5, 1)})`;
    },
    setSealWhole(on) { api.whole.style.opacity = on ? 1 : 0; api.left.style.opacity = api.right.style.opacity = on ? 0 : 1; },
  };
  api.setFlap(0);
  // the shadow on the wall narrows while the envelope turns
  const sync = () => { if (!el.isConnected) { if (api.seen) gsap.ticker.remove(sync); return; } api.seen = true; shadow.style.scale = `${Math.max(.05, Math.abs(Math.cos(gsap.getProperty(api.body, "rotationY") * Math.PI / 180)))} 1`; };
  gsap.ticker.add(sync);
  return api;
}

/* ---------- bouquet ---------- */
const FLOWERS = [[468,165,108],[283,262,100],[524,254,64],[620,218,70],[746,243,62],[421,300,77],[593,343,108],[762,370,77],[151,333,59],[270,375,72],[420,414,92],[854,430,60],[183,432,50],[660,447,69],[134,500,56],[281,500,100],[546,488,78],[766,514,78],[402,553,86],[660,563,76],[521,642,118],[314,642,58],[714,660,78]];
function Bouquet({ shadow = true } = {}) {
  const el = make("div", "bouquet");
  const inner = make("div", "in");
  if (shadow) { const s = make("img", "shadow"); s.src = "img/bloom-shadow.webp"; s.alt = ""; inner.append(s); }
  const buds = make("img"); buds.src = "img/buds.webp"; buds.alt = "";
  const full = make("img"); full.src = "img/bloom.webp"; full.alt = ""; full.style.opacity = 0;
  inner.append(buds);
  const fl = FLOWERS.map(([x, y], i) => {
    const f = make("i", "fl");
    f.style.left = (x - 122) / 10.24 + "%";
    f.style.top = (y - 122) / 15.36 + "%";
    f.style.backgroundPosition = `${(i % 5) * 25}% ${Math.floor(i / 5) * 25}%`;
    inner.append(f);
    const d = Math.hypot(x - 512, y - 400) / 420;
    return { f, at: clamp(d * .42 + ((i * 7) % 5) * .035, 0, .56), turn: i % 2 ? -34 : 30 };
  });
  inner.append(full); el.append(inner);
  let last = -1;
  const api = { el, inner, set(p) {
    if (p === last) return; last = p;
    for (const o of fl) {
      const q = span(p, o.at, o.at + .4), e = 1 - Math.pow(1 - q, 2.4);
      o.f.style.opacity = span(q, 0, .22);
      o.f.style.transform = `rotate(${o.turn * (1 - e)}deg) scale(${.36 + .64 * e})`;
      o.f.style.filter = q < 1 ? `brightness(${.84 + .16 * e})` : "none";
    }
    full.style.opacity = span(p, .9, 1);
    inner.style.transform = `scale(${1 + .035 * p})`;
  } };
  api.set(0);
  return api;
}

/* ---------- cake ---------- */
const WICKS = [442, 501, 562, 622, 683];
function Cake({ tag = "i" } = {}) {
  const el = make("div", "cake", '<div class="floor"></div><img src="img/cake-off.webp" alt=""><img class="lit" src="img/cake-on.webp" alt=""><div class="aura"></div>');
  const lit = el.querySelector(".lit"), aura = el.querySelector(".aura");
  const flames = WICKS.map((x, i) => {
    const f = make(tag, "flame", "<i></i>");
    if (tag === "button") f.setAttribute("aria-label", `Blow out candle ${i + 1}`);
    f.style.left = (x - 29) / 11.22 + "%";
    f.firstChild.style.backgroundPosition = `${i * 25}% 0`;
    f.firstChild.style.animationDelay = `${-i * .37}s`;
    f.firstChild.style.animationDuration = `${.9 + (i * 3 % 5) * .13}s`;
    const s = make("img", "smoke"); s.src = "img/smoke.webp"; s.alt = "";
    s.style.left = x / 11.22 - 42 * .427 + "%";
    if (i % 2) s.style.scale = "-1 1", s.style.left = x / 11.22 - 42 * .573 + "%";
    el.append(s, f);
    return { f, s, v: 1 };
  });
  const api = { el, flames,
    // v: 1 burning, 0 out. smoke: 0..1 life of the wisp
    flame(i, v, smoke = 0) {
      const o = flames[i]; o.v = v;
      o.f.style.opacity = span(v, 0, .3); o.f.style.transform = `scale(${.4 + .6 * v},${v})`;
      o.s.style.opacity = Math.sin(clamp(smoke) * Math.PI) * .75;
      o.s.style.transform = `translateY(${8 - 14 * smoke}%) scaleY(${.35 + .75 * smoke})`;
      const sum = flames.reduce((a, b) => a + b.v, 0) / 5;
      lit.style.opacity = sum; aura.style.opacity = sum;
      el.style.setProperty("--light", sum);
      return sum;
    } };
  for (let i = 0; i < 5; i++) api.flame(i, 1);
  return api;
}

/* ---------- letter ---------- */
function Letter({ shadow = true } = {}) {
  const el = make("div", "letter");
  const sh = make("div", "shadow"); if (shadow) el.append(sh);
  const panels = [1, 2, 3].map((n) => { const p = make("div", "p p" + n, `<div class="fr"><div class="ink"></div></div><div class="bk"></div>`); el.append(p); return p; });
  const inks = panels.map((p) => p.querySelector(".ink"));
  let words = [], total = 1, last = -1;
  const api = { el, panels, inks,
    write({ to, msg, from }) {
      const build = (ink) => {
        ink.textContent = "";
        const list = [];
        const add = (parent, text) => text.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { parent.append(t); return; }
          const w = make("span", "w"); w.textContent = t; parent.append(w); list.push(w);
        });
        const block = (cls, text) => { if (!text) return; const s = make("span", cls); s.dir = "auto"; add(s, text); ink.append(s); };
        if (to) block("to", /[\u0600-\u06ff]/.test(to) ? to + "،" : `Dear ${to},`);
        String(msg || "").split(/\n/).forEach((line) => { const s = make("span"); s.dir = "auto"; s.style.display = "block"; s.style.minHeight = "1em"; add(s, line); ink.append(s); });
        block("sig", from);
        return list;
      };
      const lists = inks.map(build);
      // largest hand that still fits the sheet
      const h = inks[0].clientHeight, W = el.clientWidth;
      let size = W * .078;
      if (h) for (; size > W * .026; size *= .95) { inks[0].style.fontSize = size + "px"; if (inks[0].scrollHeight <= h + 2 && inks[0].scrollWidth <= inks[0].clientWidth + size) break; }
      inks.forEach((k) => (k.style.fontSize = size + "px"));
      let at = 0;
      words = lists[0].map((w, i) => { const n = w.textContent.length + 1; const o = { els: lists.map((l) => l[i]), a: at, b: (at += n), rtl: getComputedStyle(w).direction === "rtl", s: -1 }; return o; });
      total = Math.max(at, 1); const keep = last < 0 ? 0 : last; last = -1; api.ink(keep);
    },
    get length() { return total; },
    ink(p) {
      if (p === last) return; last = p;
      const c = p * total;
      for (const w of words) {
        const q = span(c, w.a, w.b);
        if (q === w.s) continue; w.s = q;
        const m = q >= 1 ? "none" : q <= 0 ? "linear-gradient(transparent,transparent)" : `linear-gradient(${w.rtl ? "to left" : "to right"},#000 ${q * 112 - 12}%,transparent ${q * 112}%)`;
        for (const e of w.els) { e.style.webkitMaskImage = m; e.style.maskImage = m; }
      }
    },
    fold(p) { // 0 flat, 1 folded in three
      const a = span(p, 0, .62), b = span(p, .38, 1);
      panels[2].style.transform = `translateZ(${1 * a}px) rotateX(${179.7 * a}deg)`;
      panels[0].style.transform = `translateZ(${2 * b}px) rotateX(${-179.5 * b}deg)`;
      sh.style.opacity = 1 - p;
    } };
  return api;
}

/* ---------- petals ---------- */
const PETALS = Array.from({ length: 8 }, (_, i) => { const m = new Image(); m.src = `img/petal${i}.webp`; return m; });
function Petals(canvas) {
  const cx = canvas.getContext("2d");
  let W = 0, H = 0, list = [], raf = 0, t0 = 0;
  const api = { rate: 0, wind: 0,
    size() { const r = Math.min(devicePixelRatio || 1, 1.75); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * r; canvas.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); },
    add(near = Math.random() < .08, x = Math.random() * 1.2 - .1, y = -.15) {
      const u = Math.min(W, H * 1.2);
      list.push({ m: PETALS[Math.random() * 8 | 0], x: x * W, y: y * H, s: near ? u * (.13 + Math.random() * .1) : u * (.028 + Math.random() * .04),
        near, v: (near ? .5 : .13 + Math.random() * .1) * H, a: Math.random() * 6.3, w: (Math.random() - .5) * 2.4, f: Math.random() * 6.3, fw: 1 + Math.random() * 1.8, sway: 20 + Math.random() * 40 });
    },
    burst(n) { for (let i = 0; i < n; i++) api.add(i % 3 === 0, Math.random() * 1.2 - .1, -.1 - Math.random() * .7); },
    step(dt) {
      if (api.rate > 0 && list.length < 60 && Math.random() < api.rate * dt) api.add();
      if (!list.length) { if (api.drawn) { cx.clearRect(0, 0, W, H); api.drawn = false; } return; }
      cx.clearRect(0, 0, W, H); api.drawn = true;
      for (const p of list) {
        p.f += p.fw * dt; p.a += p.w * dt; p.y += p.v * dt * (1 + .25 * Math.sin(p.f)); p.x += (Math.cos(p.f * .8) * p.sway + api.wind * W * (p.near ? 1.4 : .6)) * dt;
        if (!p.m.width) continue;
        const h = p.s * p.m.height / p.m.width;
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.scale(1, .35 + .65 * Math.abs(Math.cos(p.f)));
        if (p.near) { cx.globalAlpha = .94; }
        cx.drawImage(p.m, -p.s / 2, -h / 2, p.s, h); cx.restore();
      }
      list = list.filter((p) => p.y < H * 1.25 && p.x > -W * .5 && p.x < W * 1.5);
    },
    start() { api.size(); cancelAnimationFrame(raf); t0 = performance.now(); const loop = (t) => { api.step(Math.min(.05, (t - t0) / 1000)); t0 = t; raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); },
    stop() { cancelAnimationFrame(raf); list = []; cx.clearRect(0, 0, W, H); } };
  addEventListener("resize", () => api.size());
  return api;
}

/* envelope leans toward the pointer */
function leanTo(env, zone, power = 9) {
  if (matchMedia("(hover:none)").matches || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const rx = gsap.quickTo(env.tilt, "rotationX", { duration: .9, ease: "power3" }), ry = gsap.quickTo(env.tilt, "rotationY", { duration: .9, ease: "power3" });
  zone.addEventListener("pointermove", (e) => { ry((e.clientX / innerWidth - .5) * power * 2); rx((.5 - e.clientY / innerHeight) * power * 1.4); });
}
