// Research tree (interim): 5 fields x 5 techs, from Inkling's draft (local/drafts/research-tree.md).
// Effects use only the game's modifier keys (src/game/modifiers.js); "unlocks" names equipment for later phases.
// Techs dated 1935 or earlier count as researched at a 1936 start (see start1936.js).
(function (root) {
  const T = (id, name, category, year, days, requires, modifiers = {}, unlocks) =>
    ({ id, name, category, year, days, requires, modifiers, ...(unlocks ? { unlocks } : {}) });
  const TECHS = [
    T("bright_foundry", "Bright Foundry", "industry", 1935, 60, [], { civOutput: 0.05 }),
    T("steel_beltline", "Steel Beltline", "industry", 1936, 75, ["bright_foundry"], { civOutput: 0.05 }),
    T("power_grid", "Power Grid", "industry", 1937, 90, ["steel_beltline"], { milOutput: 0.05 }),
    T("precision_machining", "Precision Machining", "industry", 1939, 120, ["power_grid"], { milOutput: 0.05, civOutput: 0.05 }),
    T("mass_layout", "Industrial Mass Layout", "industry", 1941, 180, ["precision_machining"], { civOutput: 0.1 }),

    T("armored_scouts", "Armored Scouts", "land", 1935, 70, [], {}, "light_tank"),
    T("fortified_lines", "Fortified Lines", "land", 1936, 80, ["armored_scouts"], { stability: 0.02 }),
    T("reinforced_infantry", "Reinforced Infantry", "land", 1938, 100, ["fortified_lines"], { manpowerRate: 0.002 }),
    T("mobile_armor", "Mobile Armor", "land", 1940, 130, ["reinforced_infantry"], {}, "medium_tank"),
    T("blitz_column", "Blitz Column", "land", 1942, 150, ["mobile_armor"], { milOutput: 0.05 }),

    T("glider_craft", "Glider Craft", "air", 1935, 60, [], {}, "scout_plane"),
    T("radio_wings", "Radio Wings", "air", 1937, 75, ["glider_craft"], { researchSpeed: 0.03 }),
    T("multiplier_engine", "Multiplier Engine", "air", 1938, 95, ["radio_wings"], { milOutput: 0.03 }),
    T("night_hunter", "Night Hunter", "air", 1940, 140, ["multiplier_engine"], {}, "night_fighter"),
    T("strike_formation", "Strike Formation", "air", 1941, 160, ["night_hunter"], { milOutput: 0.05 }),

    T("iron_hull", "Iron Hull", "naval", 1935, 70, [], {}, "patrol_boat"),
    T("sonar_ears", "Sonar Ears", "naval", 1937, 80, ["iron_hull"], { researchSpeed: 0.02 }),
    T("heavy_shell", "Heavy Shell", "naval", 1938, 100, ["sonar_ears"], { milOutput: 0.03 }),
    T("aircraft_deck", "Aircraft Deck", "naval", 1939, 140, ["heavy_shell"], {}, "carrier"),
    T("battleship_hull", "Battleship Hull", "naval", 1942, 170, ["aircraft_deck"], {}, "battleship"),

    T("tube_signals", "Tube Signals", "electronics", 1935, 60, [], { researchSpeed: 0.05 }),
    T("chain_wireless", "Chain Wireless", "electronics", 1937, 85, ["tube_signals"], { ppPerDay: 0.1 }),
    T("guard_radar", "Guard Radar", "electronics", 1938, 110, ["chain_wireless"], { stability: 0.02 }),
    T("calculating_machine", "Calculating Machine", "electronics", 1940, 150, ["guard_radar"], { researchSpeed: 0.05 }),
    T("fast_cipher", "Fast Cipher", "electronics", 1941, 160, ["calculating_machine"], { ppPerDay: 0.15 }),
  ];
  const FIELDS = { industry: "Industry", land: "Land", air: "Air", naval: "Naval", electronics: "Electronics" };
  const api = { TECHS, FIELDS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PP_TECHS = api;
})(typeof window !== "undefined" ? window : globalThis);
