// Pixel flags: one sprite sheet from your own HOI4 install (tools/import_hoi4.py), a row per nation and a
// column per ideology. paint(el, nationIndex, ideology, scale) sizes el to the flag and draws it with crisp
// pixels; it returns false (and leaves el empty) on maps without flags, so callers keep their colour plate.
(function () {
  // flags a focus can give a nation (game nation .flag), drawn instead of the imported one: original art, safe to ship
  const CUSTOM = {
    winter_throne: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 200'><rect width='300' height='100' fill='%23ffffff'/><rect y='100' width='300' height='100' fill='%238fc3ea'/><path d='M112 124h76l8-54-25 21-21-35-21 35-25-21z' fill='%23d9b45a' stroke='%238a6a1e' stroke-width='3' stroke-linejoin='round'/><rect x='110' y='124' width='80' height='12' rx='2' fill='%23d9b45a' stroke='%238a6a1e' stroke-width='3'/><circle cx='150' cy='52' r='6' fill='%23d9b45a' stroke='%238a6a1e' stroke-width='2.5'/><circle cx='104' cy='66' r='5' fill='%23d9b45a' stroke='%238a6a1e' stroke-width='2.5'/><circle cx='196' cy='66' r='5' fill='%23d9b45a' stroke='%238a6a1e' stroke-width='2.5'/><circle cx='130' cy='130' r='3' fill='%23b0302a'/><circle cx='150' cy='130' r='3' fill='%232f5fa0'/><circle cx='170' cy='130' r='3' fill='%23b0302a'/></svg>",
  };
  const customOf = id => { const k = window.PPFlags && window.PPFlags.customOf && window.PPFlags.customOf(id); return k && CUSTOM[k] || null; };
  const IDEO_COLOUR = { fascist: "#5a4632", democratic: "#3a6fc0", communist: "#b02a24", nonaligned: "#8a8070" };
  function paint(el, id, ideology, scale = 3) {
    const WM = window.WORLDMAP, F = WM && WM.flags;
    if (!el) return false;
    const own = customOf(id);
    if (own) { const F0 = WM && WM.flags, w = (F0 ? F0.w : 12) * scale, h = (F0 ? F0.h : 8) * scale; el.hidden = false; el.style.width = w + "px"; el.style.height = h + "px";
      el.style.backgroundImage = "url(\"" + own + "\")"; el.style.backgroundSize = "100% 100%"; el.style.backgroundPosition = "0 0"; el.style.imageRendering = "auto"; return true; }
    if (!F || id == null || id < 0 || id >= WM.nations.length) { el.hidden = true; el.style.backgroundImage = ""; return false; }
    const col = Math.max(0, F.cols.indexOf(ideology));
    el.hidden = false;
    const dw = F.w * scale, dh = F.h * scale; // the same size on screen either way
    el.style.width = dw + "px"; el.style.height = dh + "px";
    // full-quality flags (tools/flags_hd.py) when they have been made, drawn smooth; else the pixel sheet, drawn crisp
    const hd = !!F.hd && !(window.PPSettings && window.PPSettings.flags === "pixel"); // Options > Flags
    el.style.backgroundImage = "url(" + (hd ? F.hd.file : F.file) + ")";
    el.style.imageRendering = hd ? "auto" : "";
    el.style.backgroundSize = F.cols.length * dw + "px " + WM.nations.length * dh + "px";
    el.style.backgroundPosition = -col * dw + "px " + -id * dh + "px";
    el.title = (WM.nations[id] || [])[0] || "";
    return true;
  }
  // a nation's map colour under a new government: its own colour pulled 40% toward the ideology's
  function tint(hex, ideology) {
    const t = IDEO_COLOUR[ideology]; if (!t) return hex;
    const a = parseInt(hex.slice(1), 16), b = parseInt(t.slice(1), 16), mix = (x, y) => Math.round(x * 0.6 + y * 0.4);
    const r = mix((a >> 16) & 255, (b >> 16) & 255), g = mix((a >> 8) & 255, (b >> 8) & 255), bl = mix(a & 255, b & 255);
    return "#" + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
  }
  const images = {};
  // a loaded Image of a nation's own flag for the map canvas, or null
  function customImage(id) { const src = customOf(id); if (!src) return null; let im = images[src]; if (!im) { im = images[src] = new Image(); im.src = src; } return im.complete && im.naturalWidth ? im : null; }
  window.PPFlags = { paint, tint, customImage, customOf: null, has: () => !!(window.WORLDMAP && window.WORLDMAP.flags) };
})();
