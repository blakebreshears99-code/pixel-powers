// Pixel flags: one sprite sheet from your own HOI4 install (tools/import_hoi4.py), a row per nation and a
// column per ideology. paint(el, nationIndex, ideology, scale) sizes el to the flag and draws it with crisp
// pixels; it returns false (and leaves el empty) on maps without flags, so callers keep their colour plate.
(function () {
  // flags a focus can give a nation (game nation .flag), drawn instead of the imported one: original art, safe to ship
  const CUSTOM = {
    winter_throne: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 200'><defs><linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='%23ffffff'/><stop offset='1' stop-color='%23e3ebf2'/></linearGradient><g id='a'><path d='M150 100V34' stroke='%2314202e' stroke-width='9' stroke-linecap='square'/><path d='M150 58l-15-15M150 58l15-15M150 76l-12-12M150 76l12-12' stroke='%2314202e' stroke-width='6' stroke-linecap='square' fill='none'/><path d='M150 26l-7 10h14z' fill='%2314202e'/></g></defs><rect width='300' height='200' fill='url%28%23s%29'/><rect width='300' height='22' fill='%2314202e'/><rect y='22' width='300' height='5' fill='%238fbbe0'/><rect y='178' width='300' height='22' fill='%2314202e'/><rect y='173' width='300' height='5' fill='%238fbbe0'/><use href='%23a'/><use href='%23a' transform='rotate%2860 150 100%29'/><use href='%23a' transform='rotate%28120 150 100%29'/><use href='%23a' transform='rotate%28180 150 100%29'/><use href='%23a' transform='rotate%28240 150 100%29'/><use href='%23a' transform='rotate%28300 150 100%29'/><circle cx='150' cy='100' r='25' fill='%2314202e'/><circle cx='150' cy='100' r='21' fill='none' stroke='%238fbbe0' stroke-width='2'/><path d='M136 110h28l3-20-9 8-8-13-8 13-9-8z' fill='%23d9b45a' stroke='%23f3dc93' stroke-width='1.5' stroke-linejoin='round'/><rect x='136' y='111' width='28' height='4' fill='%23d9b45a'/><circle cx='150' cy='83' r='2.5' fill='%23f3dc93'/></svg>",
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
