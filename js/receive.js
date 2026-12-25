/* What the other person sees. They turn it, break the seal and find what is inside. */
const Receive = (() => {
  const root = document.getElementById("receive"), $ = (s) => root.querySelector(s);
  const hint = $(".r-hint"), blowBtn = $(".r-blow"), end = $(".r-end");
  let petals, env, data, trial = false, tl, mic, state = "";

  const say = (t) => { gsap.killTweensOf(hint); gsap.to(hint, { autoAlpha: 0, duration: .25, onComplete: () => { hint.textContent = t; if (t) gsap.to(hint, { autoAlpha: 1, duration: .6 }); } }); };
  const dark = (on) => root.classList.toggle("dark", on);

  function open(g, opt = {}) {
    data = g; trial = !!opt.trial; state = "front"; stopMic(); tl?.kill();
    root.hidden = false; document.body.classList.add("locked"); window.lenis?.stop();
    const tall = isTall(), W = root.clientWidth, H = root.clientHeight;
    const S = (k, v) => root.style.setProperty(k, v + "px");
    S("--ew", tall ? W * .88 : Math.min(W * .54, H * .95)); S("--bw", tall ? Math.min(W * .98, H * .5) : H * .62); S("--cw", tall ? Math.min(W * .9, H * .52) : H * .6); S("--lw", tall ? Math.min(W * .9, H * .57) : H * .63);
    [".r-env", ".r-cake", ".r-note"].forEach((s) => ($(s).textContent = ""));
    gsap.set([$(".world-night"), $(".world-desk")], { opacity: 0 }); gsap.set($(".world-rose"), { opacity: 1, scale: 1.06 }); dark(false);
    end.hidden = true; blowBtn.hidden = true; hint.textContent = "";
    petals ||= Petals($(".petals")); petals.start(); petals.rate = 1.2; gsap.set($(".petals"), { opacity: 1 });
    env = Envelope({ sealTag: "button" }); $(".r-env").append(env.el); env.setName(g.to); env.seal.tabIndex = -1; leanTo(env, root, 7);
    env.front = env.el.querySelector(".env-front"); env.front.style.cursor = "pointer";
    env.front.onclick = turn; root.onkeydown = (e) => { if (state === "front" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); turn(); } };
    root.tabIndex = -1; root.focus({ preventScroll: true });
    gsap.set(env.el, { y: tall ? -H * .05 : -H * .04 });
    gsap.from(env.el, { y: H * .9, rotation: -8, duration: 1.7, ease: "power3.out" });
    gsap.to(env.slot.parentNode, { duration: 0 });
    say(""); gsap.delayedCall(1.3, () => state === "front" && say("Turn it over."));
    holdButton(env.seal, 850, (p) => { gsap.set(env.seal, { rotation: Math.sin(p * 46) * 5 * p, scale: 1 - .05 * p }); }, crack);
  }
  function turn(e) {
    if (state !== "front") return; state = "back"; env.seal.tabIndex = 0; env.seal.style.pointerEvents = "auto";
    gsap.to(env.body, { rotationY: 180, duration: 1.4, ease: "power2.inOut", onComplete: () => { if (!e) env.seal.focus({ preventScroll: true }); } });
    say("Hold the seal until it breaks.");
  }
  function crack() {
    if (state !== "back") return; state = "open"; env.seal.dataset.off = 1; env.seal.blur(); navigator.vibrate?.([20, 40, 30]); say("");
    const H = root.clientHeight, ew = env.el.offsetWidth; env.setSealWhole(false); gsap.set(env.seal, { rotation: 0, scale: 1 });
    gsap.to(env.left, { z: 50, x: -ew * .15, rotation: -120, duration: 1.1, ease: "none" }); gsap.to(env.left, { y: H, duration: 1.1, ease: "power2.in" });
    gsap.to(env.right, { z: 50, x: ew * .19, rotation: 150, duration: 1.2, ease: "none" }); gsap.to(env.right, { y: H, duration: 1.2, ease: "power2.in" });
    gsap.to(env.tilt, { rotationX: 0, rotationY: 0, duration: .5 });
    const o = { v: 0 }; tl = gsap.timeline();
    tl.to(o, { v: 1, duration: 1.4, ease: "power2.inOut", onUpdate: () => env.setFlap(o.v) }, .75).to(env.el, { y: H * .14, duration: 1.4, ease: "power2.inOut" }, .45);
    ({ flowers, cake, letter })[data.gift](tl, H, ew);
  }

  function note(delay = 0) { // the message card beside flowers or cake
    const tall = isTall(), W = root.clientWidth, H = root.clientHeight, L = Letter();
    const w = tall ? Math.min(W * .74, H * .34) : Math.min(W * .33, H * .58); L.el.style.setProperty("--lw", w + "px");
    $(".r-note").append(L.el); L.write(data); L.ink(0);
    gsap.set(L.el, { left: "50%", top: "50%", marginLeft: -w / 2, marginTop: -w * .6786, x: tall ? 0 : W * .22, y: tall ? H * .14 : 0, rotation: tall ? -2 : 3 });
    const i = { v: 0 };
    return gsap.timeline({ delay }).from(L.el, { y: H * 1.1, rotation: 14, duration: 1.4, ease: "power3.out" })
      .to(i, { v: 1, duration: clamp(L.length * .045, 2, 16), ease: "none", onUpdate: () => L.ink(i.v) }, 1.2).call(finish);
  }
  function flowers(t, H, ew) {
    const B = Bouquet(), tall = isTall(), W = root.clientWidth; env.slot.append(B.el);
    const eh = ew * .6355, s0 = eh * .9 / B.el.offsetHeight, o = { v: 0 };
    gsap.set(B.el, { scale: s0, y: eh * .02, z: 1 });
    t.to(B.el, { y: -eh * .62, scale: s0 * 1.15, duration: 1.1, ease: "power2.out" }, 1.5)
      .to(env.shells, { y: H * 1.2, duration: 1.5, ease: "power2.in" }, 2.3).to(env.el, { y: 0, duration: 1.5, ease: "power2.inOut" }, 2.3)
      .to(B.el, { y: 0, scale: tall ? 1.02 : 1, duration: 1.7, ease: "power2.inOut" }, 2.3)
      .call(() => { petals.rate = 5; }, null, 4)
      .to(o, { v: 1, duration: 5, ease: "none", onUpdate: () => B.set(o.v) }, 3.9)
      .to(B.el, tall ? { y: -H * .17, scale: .84, duration: 1.6, ease: "power2.inOut" } : { x: -W * .2, duration: 1.6, ease: "power2.inOut" }, 9.6)
      .call(() => { petals.rate = 1; note(); }, null, 10);
  }
  function cake(t, H, ew) {
    const C = Cake({ tag: "button" }), tall = isTall(), W = root.clientWidth; $(".r-cake").append(C.el);
    const cw = C.el.offsetWidth; for (let i = 0; i < 5; i++) C.flame(i, 0);
    gsap.set(C.el, { left: W / 2 - cw / 2, top: H * (tall ? .77 : .8) - cw * 1.2496 * .955, autoAlpha: 0 });
    petals.rate = 0;
    t.to(env.glow, { opacity: 1, duration: 1 }, 1)
      .call(() => dark(true), null, 1.8)
      .to($(".world-night"), { opacity: 1, duration: 1.8 }, 1.3)
      .to(env.el, { y: H * 1.3, duration: 1.5, ease: "power2.in" }, 2)
      .to(C.el, { autoAlpha: 1, duration: 1.6 }, 2.7);
    [2, 1, 3, 0, 4].forEach((i, k) => { const o = { v: 0 }; t.to(o, { v: 1, duration: .5, ease: "back.out(2)", onUpdate: () => C.flame(i, clamp(o.v, 0, 1.15)) }, 3.7 + k * .28); });
    t.call(() => { state = "wish"; say("Make a wish, then touch the flames."); if (navigator.mediaDevices?.getUserMedia) { blowBtn.hidden = false; hint.style.bottom = `calc(max(5svh,22px) + 78px)`; } }, null, 5.4);
    const outOne = (i) => {
      if (state !== "wish" || C.flames[i].gone) return; C.flames[i].gone = 1; const o = { f: 1, s: 0 };
      gsap.to(o, { f: 0, duration: .28, ease: "power2.in", onUpdate: () => C.flame(i, o.f, o.s) });
      gsap.to(o, { s: 1, duration: 2.6, delay: .2, ease: "power1.out", onUpdate: () => C.flame(i, o.f, o.s) });
      if (C.flames.every((f) => f.gone)) allOut();
    };
    C.flames.forEach((f, i) => (f.f.onclick = () => outOne(i)));
    const allOut = () => { state = "note"; stopMic(); blowBtn.hidden = true; say("");
      gsap.to(C.el, tall ? { y: -H * .275, scale: .66, duration: 1.8, delay: 1.7, ease: "power2.inOut" } : { x: -W * .21, duration: 1.8, delay: 1.7, ease: "power2.inOut" });
      note(2.2).call(() => {}); hint.style.bottom = ""; };
    blowBtn.onclick = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        const ac = new (window.AudioContext || webkitAudioContext)(), an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an);
        const buf = new Float32Array(1024); let held = 0, base = .01, last = performance.now();
        mic = { stream, ac, on: true }; blowBtn.hidden = true; say("Now blow.");
        const listen = (now) => { if (!mic?.on) return; const dt = now - last; last = now; an.getFloatTimeDomainData(buf); let s = 0; for (const x of buf) s += x * x; const r = Math.sqrt(s / 1024);
          const loud = r > Math.max(.055, base * 3.5); if (!loud) base = base * .96 + r * .04; held = loud ? held + dt : Math.max(0, held - dt * .5);
          if (held > 200) { held = 40; const k = [4, 3, 2, 1, 0].find((i) => !C.flames[i].gone); if (k !== undefined) outOne(k); } requestAnimationFrame(listen); };
        requestAnimationFrame(listen);
      } catch { blowBtn.hidden = true; say("Touch the flames instead."); }
    };
  }
  function letter(t, H, ew) {
    const L = Letter(), i = { v: 0 }, f = { v: 1 }, eh = ew * .6355; env.slot.append(L.el); L.write(data); L.ink(0); L.fold(1);
    const lw = L.el.offsetWidth, ls = Math.min(ew * .86 / lw, eh * .92 / (lw * 1.3573 * .344)); petals.rate = 0;
    gsap.set(L.el, { scale: ls, y: eh * .12, z: 1 });
    t.to(L.el, { y: -eh * .75, duration: 1.2, ease: "power2.out" }, 1.6).to($(".world-desk"), { opacity: 1, duration: 1.6 }, 2.3).to($(".petals"), { opacity: 0, duration: 1.2 }, 2.3)
      .to(env.shells, { y: H * 1.2, duration: 1.4, ease: "power2.in" }, 2.5).to(env.el, { y: 0, duration: 1.5, ease: "power2.inOut" }, 2.5)
      .to(L.el, { y: -H * .035, scale: 1, rotation: -1, duration: 1.7, ease: "power2.inOut" }, 2.8)
      .to(f, { v: 0, duration: 1.7, ease: "power2.inOut", onUpdate: () => L.fold(f.v) }, 3.1).call(() => dark(true), null, 3)
      .to(i, { v: 1, duration: clamp(L.length * .055, 3, 22), ease: "none", onUpdate: () => L.ink(i.v) }, 5).call(finish);
  }
  function finish() { state = "done"; end.hidden = false; $(".reply").textContent = trial ? "Back to your gift" : "Send one back"; gsap.from(end, { autoAlpha: 0, y: 20, duration: .8 }); }
  function stopMic() { if (!mic) return; mic.on = false; mic.stream.getTracks().forEach((t) => t.stop()); mic.ac.close(); mic = null; }
  function close() { gsap.globalTimeline.getChildren(true, true, true).filter((t) => t.targets?.().some?.((n) => n instanceof Element && root.contains(n))).forEach((t) => t.kill()); stopMic(); petals?.stop(); root.hidden = true; if (!Studio.isOpen) { document.body.classList.remove("locked"); window.lenis?.start(); } }
  $(".again").onclick = () => open(data, { trial });
  $(".reply").onclick = () => { if (trial) return close(); const to = data.from; history.replaceState(null, "", location.pathname + location.search); startLanding(); close(); Studio.open({ to }); };
  return { open, close };
})();
