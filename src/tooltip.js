// One tooltip for the whole game: hover anything (or focus it with the keyboard) for half a second and a
// card explains it. Text comes from data-tip, else title, else aria-label. Any title attribute set anywhere is
// moved to data-tip as soon as it appears, so the browser's own slow, plain tooltip never shows.
// A first line written "Name - explanation" gets the name as the card's heading. Rich tooltips that already
// exist (laws, focuses: aria-describedby="lw-tip") are left to their own code.
(function () {
  "use strict";
  const DELAYS = { fast: 200, normal: 500, slow: 1000 }; // Options > Tooltips ("off": none)
  const delay = () => { const k = window.PPSettings && window.PPSettings.tips; return k === "off" ? -1 : DELAYS[k] || 500; };
  const tip = document.createElement("div");
  tip.id = "tt"; tip.setAttribute("role", "tooltip"); tip.hidden = true;
  let timer = 0, target = null, mouse = { x: 0, y: 0 };

  const strip = el => { const t = el.getAttribute("title"); if (t !== null) { if (t) el.dataset.tip = t; el.removeAttribute("title"); } };
  const stripAll = root => { if (root.nodeType !== 1) return; if (root.hasAttribute("title") && !(root instanceof SVGElement)) strip(root); root.querySelectorAll("[title]").forEach(el => { if (!(el instanceof SVGElement)) strip(el); }); };

  const textOf = el => el.dataset.tip || el.getAttribute("aria-label") || "";
  const candidate = el => {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      if (n.getAttribute && n.getAttribute("aria-describedby") === "lw-tip") return null; // has its own rich tooltip
      if (n.dataset && n.dataset.tip) return n;
      if (n.matches && n.matches("button, a[href], select, input, textarea, [role=button], [role=radio], [role=tab], [role=switch]") && n.getAttribute("aria-label")) return n;
    }
    return null;
  };

  function render(text) {
    tip.textContent = "";
    const lines = String(text).split("\n");
    let first = lines[0], head = null;
    const m = first.match(/^(.{2,40}?) [-–—] (.+)$/);
    if (m) { head = m[1]; first = m[2]; }
    else if (lines.length > 1 && first.length <= 48) { head = first; first = null; }
    if (head) { const h = document.createElement("b"); h.className = "tt-h"; h.textContent = head; tip.appendChild(h); }
    const body = (first !== null ? [first] : []).concat(lines.slice(1));
    for (const l of body) {
      if (!l.trim()) continue;
      const p = document.createElement("span"); p.className = "tt-l";
      // "+3%  Focus: Rhineland" (value, two spaces, source) -> a row: source left, value right, coloured by sign
      const kv = l.match(/^\s*([+−-]?\d[\d.,]*%?(?: [a-z]+)*)\s{2,}(.+)$/);
      if (kv) { const v = document.createElement("i"); v.textContent = kv[1]; v.className = /^[−-]/.test(kv[1]) ? "bad" : /^\+/.test(kv[1]) ? "good" : "plain";
        const k = document.createElement("span"); k.textContent = kv[2].charAt(0).toUpperCase() + kv[2].slice(1); p.classList.add("kv"); p.append(k, v); }
      else if (/^(Total|=)/.test(l.trim())) { p.classList.add("sum"); p.textContent = l.trim(); }
      else { const s = l.trim(); p.textContent = s.charAt(0).toUpperCase() + s.slice(1); }
      tip.appendChild(p);
    }
  }

  function place() {
    if (!target || !target.isConnected) return hide();
    const r = target.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, vw = innerWidth, vh = innerHeight, gap = 8;
    // below the thing you point at, never over it; above it if there is no room below
    let top = r.bottom + gap; if (top + h > vh - 4) top = Math.max(4, r.top - h - gap);
    let left = target.matches(":focus-visible") ? r.left : mouse.x - 12;
    left = Math.min(Math.max(4, left), vw - w - 4);
    tip.style.left = left + "px"; tip.style.top = top + "px";
  }
  function show() {
    if (!target || !target.isConnected) return;
    const t = textOf(target); if (!t) return;
    render(t); tip.hidden = false; place();
  }
  function hide() { clearTimeout(timer); timer = 0; tip.hidden = true; target = null; }
  function arm(el) { if (el === target) return; hide(); if (!el) return; const d = delay(); if (d < 0) return; target = el; timer = setTimeout(show, d); }

  function init() {
    document.body.appendChild(tip);
    stripAll(document.body);
    new MutationObserver(list => {
      for (const m of list) {
        if (m.type === "attributes") { if (!(m.target instanceof SVGElement)) strip(m.target); if (m.target === target && !tip.hidden) show(); }
        else m.addedNodes.forEach(stripAll);
      }
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["title", "data-tip"] });
    document.addEventListener("pointerover", e => { if (e.pointerType === "touch") return; arm(candidate(e.target)); }, true);
    document.addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true, capture: true });
    document.addEventListener("pointerout", e => { if (target && !(e.relatedTarget && target.contains(e.relatedTarget))) hide(); }, true);
    document.addEventListener("focusin", e => { if (e.target.matches && e.target.matches(":focus-visible")) arm(candidate(e.target)); });
    document.addEventListener("focusout", hide);
    for (const ev of ["pointerdown", "wheel", "keydown", "scroll"]) document.addEventListener(ev, e => { if (ev === "keydown" && e.key === "Shift") return; hide(); }, { capture: true, passive: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
