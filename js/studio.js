/* Where a gift is made. The preview grows with every word. */
const Studio = (() => {
  const root = document.getElementById("studio"), form = root.querySelector("form"), pre = root.querySelector(".preview"), spot = root.querySelector(".preview-gift");
  const $ = (s) => root.querySelector(s);
  const parts = { write: $(".write"), sealing: $(".sealing"), send: $(".send") };
  let env, gift, kind = "flowers", grown = { v: 0 }, opener = null;

  const lines = {
    flowers: ["You did it. I knew you would.", "No reason. I just wanted you to have flowers today.", "Thank you for always picking up the phone.", "I was wrong, and I am sorry."],
    cake: ["Happy birthday! I am so glad you were born.", "Another year of you. Lucky us.", "Save me a slice. I mean it."],
    letter: ["I never told you this, but ", "I still think about the day we met.", "You probably forgot this. I did not."],
  };
  let lineAt = 0;
  const starter = $(".starter"), isLine = (t) => !t.trim() || Object.values(lines).flat().includes(t);
  starter.onclick = () => { form.msg.value = lines[kind][lineAt++ % lines[kind].length]; starter.textContent = "Another one"; form.msg.focus({ preventScroll: true }); form.msg.setSelectionRange(999, 999); grow(); };

  const values = () => ({ gift: kind, to: form.to.value.trim(), from: form.from.value.trim(), msg: form.msg.value.trim() });
  const show = (k) => Object.entries(parts).forEach(([n, el]) => (el.hidden = n !== k));

  function layout() {
    const W = pre.clientWidth, H = pre.clientHeight;
    pre.style.setProperty("--ew", Math.min(W * .8, (isTall() ? innerHeight * .44 : H) * 1.15) + "px");
    pre.style.setProperty("--bw", Math.min(W * .8, H * .62) + "px");
    pre.style.setProperty("--cw", Math.min(W * .85, H * .72) + "px");
    pre.style.setProperty("--lw", Math.min(W * .8, H * .68) + "px");
  }
  function mount() {
    spot.textContent = "";
    const W = pre.clientWidth, H = pre.clientHeight;
    pre.querySelector(".world-night").style.opacity = kind === "cake" ? 1 : 0;
    pre.querySelector(".world-desk").style.opacity = kind === "letter" ? 1 : 0;
    if (kind === "cake") { gift = Cake(); spot.append(gift.el); const cw = gift.el.offsetWidth; gsap.set(gift.el, { left: W / 2 - cw / 2, top: H * .97 - cw * 1.2496 * .955 }); }
    else { gift = kind === "flowers" ? Bouquet() : Letter(); spot.append(gift.el); gsap.set(gift.el, { left: W / 2 - gift.el.offsetWidth / 2, top: H / 2 - gift.el.offsetHeight / 2, rotation: kind === "letter" ? -1.5 : 0 }); }
    gsap.from(spot, { y: 40, autoAlpha: 0, duration: .7, ease: "power3.out" });
    grown.v = 0; grow();
  }
  function grow() {
    const v = values(), p = clamp(v.msg.length / 90);
    if (kind === "letter") { gift.write({ to: v.to || "you", msg: v.msg, from: v.from }); gift.ink(1); return; }
    gsap.to(grown, { v: p, duration: .9, ease: "power2.out", overwrite: true, onUpdate: () => {
      if (kind === "flowers") gift.set(grown.v); else for (let i = 0; i < 5; i++) gift.flame(i, span(grown.v, i * .18, i * .18 + .2));
    } });
    if (!p && kind === "flowers") gift.set(0);
    if (!p && kind === "cake") for (let i = 0; i < 5; i++) gift.flame(i, 0);
  }
  function open({ to = "", gift: g } = {}) {
    opener = document.activeElement; root.hidden = false; document.body.classList.add("locked"); window.lenis?.stop();
    if (!env) { env = Envelope({ sealTag: "div" }); $(".preview-env").append(env.el); }
    if (g) kind = g; form.elements.gift.value = kind;
    if (to) form.to.value = to;
    env.el.style.visibility = "hidden"; spot.style.opacity = 1; gsap.set(spot, { clearProps: "all" });
    root.style.transition = "none"; root.classList.remove("closing"); pre.dataset.off = 1; show("write"); layout(); mount(); root.style.transition = "";
    gsap.fromTo(root, { yPercent: 100 }, { yPercent: 0, duration: .8, ease: "power4.out", clearProps: "transform" });
    if (!isTall()) setTimeout(() => form.elements[form.to.value ? "msg" : "to"].focus({ preventScroll: true }), 700);
  }
  function close() { root.hidden = true; document.body.classList.remove("locked"); window.lenis?.start(); opener?.focus?.({ preventScroll: true }); }

  form.addEventListener("change", (e) => { if (e.target.name === "gift") { kind = e.target.value; lineAt = 0; mount(); } });
  form.addEventListener("input", (e) => { if (e.target.name === "gift") return; if (!form.msg.value) starter.textContent = "Give me a first line"; starter.style.visibility = isLine(form.msg.value) ? "" : "hidden"; grow(); });
  $(".close").onclick = close;
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
    if (e.key === "Tab") { const f = [...root.querySelectorAll("button,input,textarea,a[href]")].filter((n) => n.offsetParent); const a = f[0], b = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); } }
  });

  // the gift drops into the envelope, the flap folds down
  form.addEventListener("submit", (e) => {
    e.preventDefault(); const v = values(), H = isTall() ? innerHeight * .6 : pre.clientHeight;
    for (const f of ["to", "msg", "from"]) if (!v[f]) { form.elements[f].value = ""; form.elements[f].reportValidity(); return; }
    root.classList.add("closing"); delete pre.dataset.off; delete $(".hold").dataset.off; show("sealing"); env.setName(v.to); env.setFlap(1); env.setSealWhole(true);
    gsap.killTweensOf([env.el, env.body, env.seal, spot]);
    gsap.set(env.body, { rotationY: 180, rotationX: 0 }); gsap.set(env.seal, { autoAlpha: 0, scale: 1.7, z: 14 });
    const o = { v: 1 };
    gsap.timeline()
      .fromTo(env.el, { y: H, autoAlpha: 1 }, { y: H * .12, duration: 1, ease: "power3.out" })
      .to(spot, { scale: .3, y: H * .1, autoAlpha: 0, duration: .8, ease: "power2.in" }, .25)
      .to(o, { v: 0, duration: 1, ease: "power2.inOut", onUpdate: () => env.setFlap(o.v) }, 1.05)
      .to(env.el, { y: 0, duration: 1, ease: "power2.inOut" }, 1.05);
    $(".hold").focus({ preventScroll: true });
  });
  $(".back").onclick = () => { root.classList.remove("closing"); pre.dataset.off = 1; show("write"); gsap.to(env.el, { y: pre.clientHeight * 1.2, duration: .6, ease: "power2.in" }); gsap.to(spot, { scale: 1, y: 0, autoAlpha: 1, duration: .7, delay: .2, ease: "power3.out" }); };

  const pressing = (p) => {
    $(".hold").style.setProperty("--p", p);
    gsap.set(env.seal, { autoAlpha: span(p, 0, .3), scale: 1.7 - .55 * p });
  }, sealed = () => {
    pre.dataset.off = $(".hold").dataset.off = 1; $(".hold").style.setProperty("--p", 0); navigator.vibrate?.(30);
    const v = values(), url = GiftLink.url(v);
    $(".send h2").textContent = `Ready for ${v.to}.`; $(".url").value = url;
    $(".wa").href = "https://wa.me/?text=" + encodeURIComponent(`${v.to}, I sealed something for you. Open it here: ${url}`);
    $(".more").hidden = !navigator.share;
    gsap.timeline()
      .to(env.seal, { scale: 1, duration: .16, ease: "power4.in" })
      .to(env.body, { rotationX: 7, duration: .1 }).to(env.body, { rotationX: 0, duration: .5, ease: "back.out(3)" })
      .to(env.body, { rotationY: 0, duration: 1.3, ease: "power2.inOut" }, "+=.3")
      .call(() => { show("send"); $(".wa").focus({ preventScroll: true }); });
  };
  holdButton($(".hold"), 900, pressing, sealed); holdButton(pre, 900, pressing, sealed);
  $(".copy").onclick = async (e) => { const b = e.currentTarget; $(".url").select(); try { await navigator.clipboard.writeText($(".url").value); } catch { document.execCommand("copy"); } b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy link"), 1800); };
  $(".more").onclick = () => navigator.share({ title: "Aishadore", text: `${values().to}, I sealed something for you.`, url: $(".url").value }).catch(() => {});
  $(".try").onclick = () => Receive.open(values(), { trial: true });
  addEventListener("resize", () => { if (!root.hidden && !parts.write.hidden && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { layout(); mount(); } });
  return { open, close, get isOpen() { return !root.hidden; } };
})();

/* press and hold, with a keyboard equivalent. onProgress 0..1, onDone once full */
function holdButton(el, ms, onProgress, onDone) {
  let raf = 0, p = 0, down = false, t = 0;
  const loop = (now) => {
    const dt = now - t; t = now; p = clamp(p + (down ? dt : -dt * 2) / ms); onProgress(p);
    if (p >= 1) { down = false; p = 0; raf = 0; onDone(); return; }
    raf = down || p > 0 ? requestAnimationFrame(loop) : 0;
  };
  const start = () => { if (el.dataset.off) return; down = true; t = performance.now(); if (!raf) raf = requestAnimationFrame(loop); };
  const end = () => (down = false);
  el.addEventListener("pointerdown", (e) => { try { el.setPointerCapture(e.pointerId); } catch {} start(); });
  ["pointerup", "pointercancel"].forEach((n) => el.addEventListener(n, end));
  el.addEventListener("contextmenu", (e) => e.preventDefault());
  el.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); start(); } });
  el.addEventListener("keyup", end); el.addEventListener("blur", end);
}
