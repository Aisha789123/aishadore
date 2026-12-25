/* The gift travels inside the link itself, after the #. That part of a link is never sent to a server. */
const KINDS = ["flowers", "cake", "letter"];
const GiftLink = {
  pack(g) {
    const bytes = new TextEncoder().encode(JSON.stringify([1, KINDS.indexOf(g.gift), g.to, g.from, g.msg]));
    let s = ""; bytes.forEach((b) => (s += String.fromCharCode(b)));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },
  unpack(code) {
    try {
      const s = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
      const a = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, (c) => c.charCodeAt(0))));
      if (!Array.isArray(a) || a[0] !== 1 || !KINDS[a[1]]) return null;
      const text = (v, n) => String(v ?? "").slice(0, n);
      return { gift: KINDS[a[1]], to: text(a[2], 28), from: text(a[3], 28), msg: text(a[4], 600) };
    } catch { return null; }
  },
  url(g) { return location.href.split("#")[0].split("?")[0] + "#g=" + GiftLink.pack(g); },
  read() { const m = location.hash.match(/^#g=([\w-]+)/); return m ? GiftLink.unpack(m[1]) : null; },
};
