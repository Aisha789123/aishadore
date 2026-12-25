gsap.registerPlugin(ScrollTrigger);
let landed = false;
function startLanding() {
  if (landed) return; landed = true;
  document.getElementById("landing").hidden = false;
  const film = Film();
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches && !/[?&]rec/.test(location.search)) {
    window.lenis = new Lenis({ lerp: .11 });
    lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll("[data-make]").forEach((b) => (b.onclick = () => Studio.open({ to: film.env.name.value, gift: b.dataset.make || undefined })));
}
function route() {
  const g = GiftLink.read();
  if (g) { document.title = `${g.to}, this is for you`; if (!landed) document.getElementById("landing").hidden = true; document.fonts.ready.then(() => Receive.open(g)); }
  else startLanding();
}
addEventListener("hashchange", () => { if (GiftLink.read()) route(); });
route();
