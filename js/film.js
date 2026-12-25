/* The landing page: one continuous shot, driven by scroll. */
function Film() {
  const film = document.getElementById("film"), stage = film.querySelector(".stage");
  const q = (s) => stage.querySelector(s);
  const env = Envelope({ input: true }), env2 = Envelope();
  const bouquet = Bouquet(), cake = Cake(), letter = Letter();
  q("#film-env").append(env.el); q("#film-env2").append(env2.el); q("#film-cake").append(cake.el);
  env.slot.append(bouquet.el); env2.slot.append(letter.el);
  const petals = Petals(q(".petals"));
  leanTo(env, stage);

  // the envelope asks for a name by writing a few itself
  const names = ["Noor", "Zaid", "Aroosha", "Ibrahim", "Momina", "Zohaan", "Anoosha", "Muhammad", "Eman", "Ismail", "Farah", "Ilyas", "Shabnam"];
  let ni = 1, typed = false, timer = 0;
  const demo = () => {
    if (typed) return;
    const word = names[ni++ % names.length]; let k = 0;
    const tick = () => {
      if (typed) return;
      env.name.placeholder = word.slice(0, k); env.fitName(word);
      if (k++ < word.length) timer = setTimeout(tick, 110); else timer = setTimeout(demo, 1500);
    }; tick();
  };
  env.name.placeholder = names[0]; env.fitName(names[0]); timer = setTimeout(demo, 2200);
  env.name.addEventListener("focus", () => { typed = true; clearTimeout(timer); env.name.placeholder = "Their name"; env.fitName(env.name.value || "Their name"); });
  env.name.addEventListener("input", () => env.fitName(env.name.value || "Their name"));
  env.name.addEventListener("blur", () => { if (!env.name.value) { typed = false; demo(); } });
  env.name.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); Studio.open({ to: env.name.value }); } });

  let tl, petalRate = 0;
  function build() {
    tl?.scrollTrigger?.kill(); tl?.kill();
    const tall = isTall(), W = stage.clientWidth, H = stage.clientHeight;
    const ew = tall ? Math.min(W * .87, H * .44) : Math.min(W * .47, H * .84);
    const bw = tall ? Math.min(W * .98, H * .52) : H * .655;
    const cw = tall ? Math.min(W * .86, H * .5) : H * .74;
    const lw = tall ? Math.min(W * .84, H * .52) : H * .66;
    stage.style.setProperty("--ew", ew + "px"); stage.style.setProperty("--bw", bw + "px"); stage.style.setProperty("--cw", cw + "px"); stage.style.setProperty("--lw", lw + "px");
    letter.write({ to: "Momina", msg: "You were there on the worst day of my year. You brought soup, and you did not ask me anything.\nI never thanked you properly. So here it is, on paper.", from: "Aisha" });
    const eh = ew * .6355, s0 = eh * .9 / (bw * 1.5), ls = Math.min(ew * .86 / lw, eh * .92 / (lw * 1.3573 * .344));
    const right = tall ? 0 : W * .225, low = tall ? H * .1 : 0;
    gsap.set([env.el, env2.el, env.body, env2.body, bouquet.el, letter.el, cake.el, ".say", ".wordmark", ".hero-foot", env.shells, env2.shells, env.seal, env2.seal, env.left, env.right], { clearProps: "transform,opacity,visibility" });
    env.setSealWhole(true); env.setFlap(0); env2.setFlap(1); letter.fold(0); letter.ink(0); bouquet.set(0);
    for (let i = 0; i < 5; i++) cake.flame(i, 0);
    gsap.set(env.seal, { z: 14 }); gsap.set(env2.seal, { z: 14, autoAlpha: 0, scale: 1.7 });
    gsap.set(env.el, { y: tall ? -H * .02 : H * .075, rotation: -2.5 }); gsap.set(bouquet.el, { scale: s0, y: eh * .02, z: 1, autoAlpha: 0 });
    gsap.set(cake.el, { left: "50%", top: tall ? H * .93 - cw * 1.2496 * .955 : H * .97 - cw * 1.2496 * .955, x: -cw / 2 - (tall ? 0 : W * .2), autoAlpha: 0 });
    gsap.set(env2.body, { rotationY: 180 }); gsap.set(env2.shells, { y: H * 1.2 }); gsap.set(env2.el, { autoAlpha: 0 });
    gsap.set(letter.el, { x: right, y: -H * 1.2, rotation: 7, z: 1 });
    gsap.set(".say", { autoAlpha: 0 });
    if (!tall) gsap.set([".say-flowers", ".say-cake", ".say-letter"], { yPercent: -50 });

    const st = { v: 0 }, drive = (from, to, fn, ease = "none") => { const o = { v: from }; return { o, vars: { v: to, ease, onUpdate: () => fn(o.v) } }; };
    const go = (from, to, fn, at, dur, ease) => { const d = drive(from, to, fn, ease); tl.to(d.o, { ...d.vars, duration: dur }, at); };
    const say = (sel, a, b) => { tl.fromTo(sel, { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: .9, ease: "power3.out" }, a); if (b) tl.to(sel, { autoAlpha: 0, y: -60, duration: .6, ease: "power2.in" }, b); };

    tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: film, start: "top top", end: "bottom bottom", scrub: true } });
    // 1. it turns over
    tl.to(".hero-foot", { autoAlpha: 0, y: 40, duration: .7 }, .1)
      .to(".wordmark", { y: -H * .75, duration: 1.8, ease: "power2.in" }, .2)
      .to(env.el, { y: 0, rotation: 0, scale: tall ? 1.02 : 1.16, duration: 2 }, .2)
      .to(env.body, { rotationY: 180, duration: 2.1 }, .3)
      .to("#film .world-rose", { scale: 1.09, duration: 7, ease: "none" }, 0)
    // 2. the seal gives
      .to(env.seal, { keyframes: { rotation: [0, -4, 5, -6, 4, 0] }, duration: .8, ease: "none" }, 2.5);
    go(0, 1, (v) => env.setSealWhole(v < .5), 3.3, .02);
    tl.to(env.left, { z: 50, x: -ew * .16, y: H * .9, rotation: -110, duration: 1.5, ease: "power2.in" }, 3.34)
      .to(env.right, { z: 50, x: ew * .2, y: H * .95, rotation: 140, duration: 1.6, ease: "power2.in" }, 3.34)
      .set(bouquet.el, { autoAlpha: 1 }, 3.6);
    go(0, 1, env.setFlap, 3.9, 1.3, "power2.inOut");
    tl.to(env.el, { y: H * .17, scale: tall ? 1 : 1.05, duration: 1.6 }, 3.6)
    // 3. flowers
      .to(bouquet.el, { y: -eh * .62, scale: s0 * 1.15, duration: 1.2, ease: "power2.out" }, 5)
      .to(env.shells, { y: H * 1.15, duration: 1.9, ease: "power2.in" }, 5.6)
      .to(env.el, { y: 0, scale: 1, duration: 1.9 }, 5.6)
      .to(bouquet.el, { x: right, y: tall ? H * .11 : H * .02, scale: 1, duration: 2, ease: "power2.inOut" }, 5.6);
    say(".say-flowers", 7.2, 11.2);
    go(0, 1, bouquet.set, 7.2, 3.2, "none");
    go(0, 1, (v) => { petals.rate = v > .02 && v < .98 ? 5 : 0; }, 7.4, 4.2);
    // 4. lights out, cake in
    tl.to(bouquet.el, { y: -H * 1.35, rotation: -9, duration: 1.7, ease: "power2.in" }, 11.2)
      .to("#film .world-night", { opacity: 1, duration: 1.4 }, 11.7)
      .fromTo("#film .world-night", { scale: 1.12 }, { scale: 1, duration: 6, ease: "none" }, 11.7)
      .fromTo(cake.el, { autoAlpha: 0, y: H * .3 }, { autoAlpha: 1, y: 0, duration: 1.5, ease: "power3.out" }, 12.4);
    go(0, 1, (v) => { for (let i = 0; i < 5; i++) cake.flame(i, span(v, i * .16, i * .16 + .2)); }, 13.4, 1.4);
    say(".say-cake", 13.6, 17.9);
    go(0, 1, (v) => { if (v > 0) [4, 3, 2, 1, 0].forEach((i, k) => cake.flame(i, 1 - span(v, k * .1, k * .1 + .12), span(v, k * .1 + .08, k * .1 + .58))); }, 15.7, 2.2);
    // 5. the letter
    tl.to(cake.el, { autoAlpha: 0, duration: 1.1 }, 18)
      .to("#film .world-desk", { opacity: 1, duration: 1.5 }, 18)
      .fromTo("#film .petals", { opacity: 1 }, { opacity: 0, duration: 1.2 }, 18)
      .fromTo("#film .world-desk", { scale: 1.16 }, { scale: 1, duration: 9, ease: "none" }, 18)
      .set(env2.el, { autoAlpha: 1 }, 18.2)
      .to(letter.el, { y: tall ? H * .1 : 0, rotation: tall ? 0 : 2.5, duration: 1.7, ease: "power3.out" }, 18.5);
    say(".say-letter", 19.6, 23.7);
    go(0, 1, letter.ink, 19.9, 3.6);
    // 6. back in the envelope
    const F = 24;
    tl.to(letter.el, { x: 0, y: tall ? -H * .16 : -H * .19, rotation: 0, scale: ls, duration: 1.8 }, F);
    go(0, 1, letter.fold, F, 1.8, "power1.inOut");
    tl.to(env2.shells, { y: 0, duration: 1.8, ease: "power3.out" }, F + .9)
      .to(env2.el, { y: tall ? H * .04 : H * .13, duration: 1.8 }, F + .9)
      .to(letter.el, { y: eh * .12, duration: 1.1, ease: "power2.inOut" }, F + 2.5);
    go(1, 0, env2.setFlap, F + 3.4, 1.2, "power2.inOut");
    tl.to(env2.el, { y: tall ? -H * .08 : -H * .1, duration: 1.3 }, F + 3.5)
      .to(env2.seal, { autoAlpha: 1, scale: 1, duration: .5, ease: "power4.in" }, F + 4.6)
      .to(env2.body, { rotationX: 7, duration: .12, ease: "power1.out" }, F + 5.1)
      .to(env2.body, { rotationX: 0, duration: .5, ease: "back.out(3)" }, F + 5.22);
    say(".say-end", F + 5.2);
    tl.to({}, { duration: .9 });
    // redraw at the current scroll position after a rebuild
    ScrollTrigger.refresh();
  }
  let w = innerWidth, wait;
  addEventListener("resize", () => { if (Math.abs(innerWidth - w) < 2) return; clearTimeout(wait); wait = setTimeout(() => { w = innerWidth; build(); }, 180); });
  document.fonts.ready.then(build);
  petals.start();
  new IntersectionObserver(([e]) => { e.isIntersecting ? petals.start() : petals.stop(); }).observe(stage);
  return { env };
}
