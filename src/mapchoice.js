// Which world to play on when a HOI4 import (local/hoi4) is installed: ours or the imported one.
// ?map=own / ?map=hoi4 in the address chooses, and the choice is remembered on this device.
(function () {
  let pick = null;
  try {
    const q = new URLSearchParams(location.search).get("map");
    if (q === "own" || q === "hoi4") localStorage.setItem("pp.map", q);
    pick = localStorage.getItem("pp.map");
  } catch (e) { /* storage blocked: use whatever loaded */ }
  if (pick === "own" && window.PP_OWN_MAP && window.WORLDMAP !== window.PP_OWN_MAP) window.WORLDMAP = window.PP_OWN_MAP;
})();
