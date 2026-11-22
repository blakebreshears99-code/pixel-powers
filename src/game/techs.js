// Research tree: 5 fields x 5 techs. Written and self-checked by Inkling 2 Mini (local/drafts/techs.js,
// techs.check.js: ranges, prerequisites, no cycles, allowed modifier keys, every tech reachable).
// Effects use only the game's modifier keys; "unlocks" names equipment for later phases.
// Techs dated before the start year count as researched (src/game/game.js).
(function (root) {
  const TECHS = [
    {"id": "bright_foundry", "name": "Bright Foundry", "category": "industry", "year": 1934, "days": 60, "requires": [], "modifiers": {"civOutput": 0.08}},
    {"id": "steel_beltline", "name": "Steel Beltline", "category": "industry", "year": 1936, "days": 75, "requires": ["bright_foundry"], "modifiers": {"civOutput": 0.1}},
    {"id": "power_grid", "name": "Power Grid", "category": "industry", "year": 1938, "days": 90, "requires": ["steel_beltline"], "modifiers": {"ppPerDay": 0.08}},
    {"id": "precision_machining", "name": "Precision Machining", "category": "industry", "year": 1939, "days": 120, "requires": ["power_grid"], "modifiers": {"milOutput": 0.08}},
    {"id": "industrial_mass_layout", "name": "Industrial Mass Layout", "category": "industry", "year": 1941, "days": 180, "requires": ["precision_machining"], "modifiers": {"civOutput": 0.1}},
    {"id": "armored_scouts", "name": "Armored Scouts", "category": "land", "year": 1934, "days": 70, "requires": [], "modifiers": {}, "unlocks": "light_tank"},
    {"id": "fortified_lines", "name": "Fortified Lines", "category": "land", "year": 1936, "days": 80, "requires": ["armored_scouts"], "modifiers": {"stability": 0.08}},
    {"id": "reinforced_infantry", "name": "Reinforced Infantry", "category": "land", "year": 1937, "days": 100, "requires": ["fortified_lines"], "modifiers": {"milOutput": 0.1}},
    {"id": "mobile_armor", "name": "Mobile Armor", "category": "land", "year": 1939, "days": 130, "requires": ["reinforced_infantry"], "modifiers": {}, "unlocks": "medium_tank"},
    {"id": "blitz_column", "name": "Blitz Column", "category": "land", "year": 1942, "days": 150, "requires": ["mobile_armor"], "modifiers": {"milOutput": 0.1}},
    {"id": "glider_craft", "name": "Glider Craft", "category": "air", "year": 1935, "days": 60, "requires": [], "modifiers": {}, "unlocks": "scout_squadron"},
    {"id": "radio_wings", "name": "Radio Wings", "category": "air", "year": 1937, "days": 75, "requires": ["glider_craft"], "modifiers": {"milOutput": 0.06}},
    {"id": "multiplier_engine", "name": "Multiplier Engine", "category": "air", "year": 1938, "days": 95, "requires": ["radio_wings"], "modifiers": {"milOutput": 0.09}},
    {"id": "night_hunter", "name": "Night Hunter", "category": "air", "year": 1940, "days": 140, "requires": ["multiplier_engine"], "modifiers": {"milOutput": 0.08}},
    {"id": "strike_formation", "name": "Strike Formation", "category": "air", "year": 1941, "days": 160, "requires": ["night_hunter"], "modifiers": {"milOutput": 0.1}},
    {"id": "iron_hull", "name": "Iron Hull", "category": "naval", "year": 1934, "days": 70, "requires": [], "modifiers": {}, "unlocks": "coastal_patrol_boat"},
    {"id": "sonar_ears", "name": "Sonar Ears", "category": "naval", "year": 1936, "days": 80, "requires": ["iron_hull"], "modifiers": {"milOutput": 0.07}},
    {"id": "heavy_shell", "name": "Heavy Shell", "category": "naval", "year": 1938, "days": 100, "requires": ["sonar_ears"], "modifiers": {"milOutput": 0.08}},
    {"id": "aircraft_deck", "name": "Aircraft Deck", "category": "naval", "year": 1939, "days": 140, "requires": ["heavy_shell"], "modifiers": {}, "unlocks": "small_fleet_air_wing"},
    {"id": "battleship_hull", "name": "Battleship Hull", "category": "naval", "year": 1942, "days": 170, "requires": ["aircraft_deck"], "modifiers": {"milOutput": 0.1}},
    {"id": "tube_signals", "name": "Tube Signals", "category": "electronics", "year": 1935, "days": 60, "requires": [], "modifiers": {"researchSpeed": 0.06}},
    {"id": "chain_wireless", "name": "Chain Wireless", "category": "electronics", "year": 1936, "days": 85, "requires": ["tube_signals"], "modifiers": {"civOutput": 0.07}},
    {"id": "guard_radar", "name": "Guard Radar", "category": "electronics", "year": 1937, "days": 110, "requires": ["chain_wireless"], "modifiers": {"stability": 0.06}},
    {"id": "atomic_trigger", "name": "Fire-Control Computer", "category": "electronics", "year": 1939, "days": 150, "requires": ["guard_radar"], "modifiers": {"milOutput": 0.08}},
    {"id": "fast_cipher", "name": "Fast Cipher", "category": "electronics", "year": 1941, "days": 160, "requires": ["atomic_trigger"], "modifiers": {"researchSpeed": 0.08}}
  ];
  const FIELDS = { industry: "Industry", land: "Land", air: "Air", naval: "Naval", electronics: "Electronics" };
  const api = { TECHS, FIELDS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PP_TECHS = api;
})(typeof window !== "undefined" ? window : globalThis);
