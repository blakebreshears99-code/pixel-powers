// Pixel flags: one sprite sheet from your own HOI4 install (tools/import_hoi4.py), a row per nation and a
// column per ideology. paint(el, nationIndex, ideology, scale) sizes el to the flag and draws it with crisp
// pixels; it returns false (and leaves el empty) on maps without flags, so callers keep their colour plate.
(function () {
  const IDEO_COLOUR = { fascist: "#5a4632", democratic: "#3a6fc0", communist: "#b02a24", nonaligned: "#8a8070" };
  function paint(el, id, ideology, scale = 3) {
    const WM = window.WORLDMAP, F = WM && WM.flags;
    if (!el) return false;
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
  window.PPFlags = { paint, tint, has: () => !!(window.WORLDMAP && window.WORLDMAP.flags) };
})();
