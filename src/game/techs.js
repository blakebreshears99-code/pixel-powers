// Research tree, HOI4-style: tabs, branches laid out by year, equipment generations, exclusive doctrines.
// Each tech: { id, name, category (tab), col (branch column in the tab), year, days, requires (all),
//   requiresAny (one of), excludes (rival paths), modifiers (economy keys, applied now),
//   equipment { id, name, kind, stats } (for Production), combat (battle bonuses, applied with the army) }.
// Techs dated before the start year count as researched (src/game/game.js), so 1934/1935 entries are the 1936 baseline.
(function (root) {
  const T = (id, name, category, col, year, days, requires = [], o = {}) => ({ id, name, category, col, year, days, requires, ...o });
  const eq = (id, name, kind, stats) => ({ equipment: { id, name, kind, stats } });

  const TECHS = [
    // ---------------- Infantry ----------------
    T("inf_eq_0", "Infantry Equipment 1918", "infantry", 0, 1934, 100, [], eq("infantry_equipment_0", "Rifles M1918", "infantry", { soft: 3, hard: 0.5, defense: 20, cost: 0.4 })),
    T("inf_eq_1", "Infantry Equipment I", "infantry", 0, 1936, 140, ["inf_eq_0"], eq("infantry_equipment_1", "Rifles M1936", "infantry", { soft: 4, hard: 0.8, defense: 24, cost: 0.43 })),
    T("inf_eq_2", "Infantry Equipment II", "infantry", 0, 1939, 160, ["inf_eq_1"], eq("infantry_equipment_2", "Rifles M1939", "infantry", { soft: 5, hard: 1, defense: 28, cost: 0.5 })),
    T("inf_eq_3", "Infantry Equipment III", "infantry", 0, 1942, 180, ["inf_eq_2"], eq("infantry_equipment_3", "Assault Rifles M1942", "infantry", { soft: 6, hard: 1.2, defense: 32, cost: 0.58 })),
    T("support_wpn_1", "Support Weapons I", "infantry", 1, 1936, 120, ["inf_eq_0"], { combat: "+5% infantry soft attack" }),
    T("support_wpn_2", "Support Weapons II", "infantry", 1, 1939, 140, ["support_wpn_1"], { combat: "+5% infantry soft attack" }),
    T("night_vision", "Night Fighting Drill", "infantry", 1, 1941, 150, ["support_wpn_2"], { combat: "-10% bad-weather penalty on attacks (night and poor visibility drill)" }),
    T("motorised", "Motorised Infantry", "infantry", 2, 1936, 120, ["inf_eq_0"], eq("truck", "Lorries", "transport", { speed: 12, cost: 2.5 })),
    T("mechanised", "Mechanised Infantry", "infantry", 2, 1940, 180, ["motorised"], eq("apc", "Half-tracks", "transport", { speed: 10, soft: 8, defense: 12, cost: 8 })),

    // ---------------- Artillery ----------------
    T("art_0", "Artillery 1918", "artillery", 0, 1934, 100, [], eq("artillery_0", "Field Gun M1918", "artillery", { soft: 25, hard: 2, cost: 3.5 })),
    T("art_1", "Interwar Artillery", "artillery", 0, 1936, 140, ["art_0"], eq("artillery_1", "Field Howitzer M1936", "artillery", { soft: 28, hard: 2.5, cost: 3.5 })),
    T("art_2", "Improved Artillery", "artillery", 0, 1939, 160, ["art_1"], eq("artillery_2", "Field Howitzer M1939", "artillery", { soft: 32, hard: 3, cost: 4 })),
    T("art_3", "Advanced Artillery", "artillery", 0, 1942, 180, ["art_2"], eq("artillery_3", "Field Howitzer M1942", "artillery", { soft: 36, hard: 3.5, cost: 4.5 })),
    T("at_1", "Anti-Tank Gun I", "artillery", 1, 1936, 120, ["art_0"], eq("anti_tank_1", "37mm Anti-Tank Gun", "anti_tank", { hard: 15, piercing: 60, cost: 4 })),
    T("at_2", "Anti-Tank Gun II", "artillery", 1, 1939, 150, ["at_1"], eq("anti_tank_2", "50mm Anti-Tank Gun", "anti_tank", { hard: 24, piercing: 90, cost: 5 })),
    T("aa_1", "Anti-Air Gun I", "artillery", 2, 1936, 120, ["art_0"], eq("anti_air_1", "20mm Flak", "anti_air", { air: 12, cost: 4 })),
    T("aa_2", "Anti-Air Gun II", "artillery", 2, 1940, 150, ["aa_1"], eq("anti_air_2", "40mm Flak", "anti_air", { air: 20, cost: 5 })),

    // ---------------- Armour ----------------
    T("lt_0", "Great War Tank", "armor", 0, 1934, 100, [], eq("light_tank_0", "Tankette", "tank", { soft: 6, hard: 2, armour: 8, speed: 6, cost: 6 })),
    T("lt_1", "Light Tank I", "armor", 0, 1936, 150, ["lt_0"], eq("light_tank_1", "Light Tank M1936", "tank", { soft: 9, hard: 5, armour: 15, speed: 8, cost: 7 })),
    T("lt_2", "Light Tank II", "armor", 0, 1939, 160, ["lt_1"], eq("light_tank_2", "Light Tank M1939", "tank", { soft: 11, hard: 8, armour: 20, speed: 9, cost: 8 })),
    T("mt_1", "Medium Tank I", "armor", 1, 1938, 170, ["lt_1"], eq("medium_tank_1", "Medium Tank M1938", "tank", { soft: 14, hard: 15, armour: 40, speed: 6, cost: 12 })),
    T("mt_2", "Medium Tank II", "armor", 1, 1941, 180, ["mt_1"], eq("medium_tank_2", "Medium Tank M1941", "tank", { soft: 18, hard: 22, armour: 60, speed: 7, cost: 14 })),
    T("ht_1", "Heavy Tank I", "armor", 2, 1938, 170, ["lt_1"], eq("heavy_tank_1", "Heavy Tank M1938", "tank", { soft: 18, hard: 22, armour: 70, speed: 4, cost: 20 })),
    T("ht_2", "Heavy Tank II", "armor", 2, 1942, 180, ["ht_1"], eq("heavy_tank_2", "Heavy Tank M1942", "tank", { soft: 22, hard: 32, armour: 100, speed: 4, cost: 25 })),

    // ---------------- Land doctrine: pick ONE school (rivals exclude each other) ----------------
    T("doc_root", "Field Service Regulations", "doctrine", 1, 1934, 100, [], { combat: "+5% organisation" }),
    T("doc_armour", "Armoured Spearhead", "doctrine", 0, 1936, 160, ["doc_root"], { excludes: ["doc_fire", "doc_plan", "doc_mass"], combat: "+10% tank attack, +10% division speed" }),
    T("doc_armour_2", "Deep Thrust", "doctrine", 0, 1939, 180, ["doc_armour"], { combat: "+15% breakthrough for armour" }),
    T("doc_fire", "Firepower Doctrine", "doctrine", 1, 1936, 160, ["doc_root"], { excludes: ["doc_armour", "doc_plan", "doc_mass"], combat: "+10% artillery attack, -5% manpower losses" }),
    T("doc_fire_2", "Combined Fire Plan", "doctrine", 1, 1939, 180, ["doc_fire"], { combat: "+15% support weapon attack" }),
    T("doc_plan", "Deep Planning", "doctrine", 2, 1936, 160, ["doc_root"], { excludes: ["doc_armour", "doc_fire", "doc_mass"], modifiers: { stability: 0.03 }, combat: "+15% planning bonus, +10% entrenchment" }),
    T("doc_plan_2", "Fortified Front", "doctrine", 2, 1939, 180, ["doc_plan"], { combat: "+15% defence" }),
    T("doc_mass", "Human Wave", "doctrine", 3, 1936, 160, ["doc_root"], { excludes: ["doc_armour", "doc_fire", "doc_plan"], modifiers: { manpowerRate: 0.005 }, combat: "+15% infantry organisation recovery" }),
    T("doc_mass_2", "Mass Mobilisation", "doctrine", 3, 1939, 180, ["doc_mass"], { modifiers: { manpowerRate: 0.005 }, combat: "-10% reinforcement cost" }),

    // ---------------- Naval ----------------
    T("dd_0", "Early Destroyer", "naval", 0, 1934, 100, [], eq("destroyer_0", "Destroyer M1922", "ship", { attack: 6, torpedo: 18, armour: 0, speed: 32, cost: 280 })),
    T("dd_1", "Destroyer I", "naval", 0, 1936, 150, ["dd_0"], eq("destroyer_1", "Destroyer M1936", "ship", { attack: 8, torpedo: 22, speed: 34, cost: 320 })),
    T("dd_2", "Destroyer II", "naval", 0, 1940, 170, ["dd_1"], eq("destroyer_2", "Destroyer M1940", "ship", { attack: 10, torpedo: 28, speed: 35, cost: 360 })),
    T("cl_0", "Early Cruiser", "naval", 1, 1934, 100, [], eq("cruiser_0", "Light Cruiser M1922", "ship", { attack: 18, armour: 6, speed: 30, cost: 900 })),
    T("cl_1", "Cruiser I", "naval", 1, 1936, 160, ["cl_0"], eq("cruiser_1", "Light Cruiser M1936", "ship", { attack: 22, armour: 8, speed: 32, cost: 1000 })),
    T("cl_2", "Cruiser II", "naval", 1, 1940, 180, ["cl_1"], eq("cruiser_2", "Heavy Cruiser M1940", "ship", { attack: 30, armour: 14, speed: 32, cost: 1300 })),
    T("bb_0", "Early Battleship", "naval", 2, 1934, 100, [], eq("battleship_0", "Battleship M1922", "ship", { attack: 50, armour: 40, speed: 23, cost: 5000 })),
    T("bb_1", "Battleship I", "naval", 2, 1937, 170, ["bb_0"], eq("battleship_1", "Fast Battleship M1937", "ship", { attack: 60, armour: 50, speed: 28, cost: 6000 })),
    T("cv_1", "Carrier I", "naval", 3, 1938, 180, ["bb_0"], eq("carrier_1", "Fleet Carrier M1938", "ship", { air: 40, armour: 8, speed: 31, cost: 4500 })),
    T("ss_0", "Early Submarine", "naval", 4, 1934, 100, [], eq("submarine_0", "Submarine M1922", "ship", { torpedo: 20, visibility: 6, speed: 16, cost: 220 })),
    T("ss_1", "Submarine I", "naval", 4, 1936, 150, ["ss_0"], eq("submarine_1", "Submarine M1936", "ship", { torpedo: 26, visibility: 5, speed: 17, cost: 250 })),
    T("ss_2", "Submarine II", "naval", 4, 1940, 170, ["ss_1"], eq("submarine_2", "Ocean Submarine M1940", "ship", { torpedo: 32, visibility: 4, speed: 18, cost: 280 })),

    // ---------------- Air (planes) + air doctrine (pick ONE) ----------------
    T("ftr_0", "Biplane Fighter", "air", 0, 1934, 100, [], eq("fighter_0", "Biplane Fighter", "plane", { air_attack: 10, agility: 40, speed: 380, cost: 18 })),
    T("ftr_1", "Fighter I", "air", 0, 1936, 150, ["ftr_0"], eq("fighter_1", "Monoplane Fighter M1936", "plane", { air_attack: 14, agility: 45, speed: 480, cost: 22 })),
    T("ftr_2", "Fighter II", "air", 0, 1939, 170, ["ftr_1"], eq("fighter_2", "Fighter M1939", "plane", { air_attack: 20, agility: 50, speed: 560, cost: 25 })),
    T("ftr_3", "Fighter III", "air", 0, 1942, 180, ["ftr_2"], eq("fighter_3", "Fighter M1942", "plane", { air_attack: 26, agility: 52, speed: 640, cost: 28 })),
    T("cas_1", "Close Support Aircraft", "air", 1, 1936, 150, ["ftr_0"], eq("cas_1", "Dive Bomber M1936", "plane", { ground_attack: 14, speed: 380, cost: 22 })),
    T("cas_2", "Close Support Aircraft II", "air", 1, 1940, 170, ["cas_1"], eq("cas_2", "Dive Bomber M1940", "plane", { ground_attack: 20, speed: 420, cost: 25 })),
    T("bmb_1", "Medium Bomber I", "air", 2, 1936, 160, ["ftr_0"], eq("bomber_1", "Medium Bomber M1936", "plane", { ground_attack: 8, strategic: 6, speed: 400, cost: 32 })),
    T("bmb_2", "Heavy Bomber I", "air", 2, 1940, 180, ["bmb_1"], eq("bomber_2", "Heavy Bomber M1940", "plane", { strategic: 18, speed: 420, cost: 50 })),
    T("air_root", "Air Staff College", "air", 4, 1934, 100, [], { combat: "+5% air mission efficiency" }),
    T("air_superiority", "Control of the Skies", "air", 3, 1937, 160, ["air_root"], { excludes: ["air_strategic", "air_support"], combat: "+10% fighter attack" }),
    T("air_strategic", "Strategic Bombing", "air", 4, 1937, 160, ["air_root"], { excludes: ["air_superiority", "air_support"], combat: "+15% strategic bombing damage" }),
    T("air_support", "Army Co-operation", "air", 5, 1937, 160, ["air_root"], { excludes: ["air_superiority", "air_strategic"], combat: "+15% close air support" }),

    // ---------------- Industry: pick a production philosophy ----------------
    T("tools_1", "Basic Machine Tools", "industry", 1, 1936, 120, [], { modifiers: { milOutput: 0.05 } }),
    T("tools_2", "Improved Machine Tools", "industry", 1, 1938, 150, ["tools_1"], { modifiers: { milOutput: 0.05 } }),
    T("tools_3", "Advanced Machine Tools", "industry", 1, 1941, 180, ["tools_2"], { modifiers: { milOutput: 0.05 } }),
    T("dispersed_1", "Dispersed Industry", "industry", 0, 1937, 150, ["tools_1"], { excludes: ["concentrated_1"], modifiers: { civOutput: 0.05, stability: 0.02 } }),
    T("dispersed_2", "Dispersed Industry II", "industry", 0, 1940, 170, ["dispersed_1"], { modifiers: { civOutput: 0.05 } }),
    T("concentrated_1", "Concentrated Industry", "industry", 2, 1937, 150, ["tools_1"], { excludes: ["dispersed_1"], modifiers: { milOutput: 0.1 } }),
    T("concentrated_2", "Concentrated Industry II", "industry", 2, 1940, 170, ["concentrated_1"], { modifiers: { milOutput: 0.1 } }),
    T("construction_1", "Construction Engineering I", "industry", 3, 1936, 120, [], { modifiers: { civOutput: 0.1 } }),
    T("construction_2", "Construction Engineering II", "industry", 3, 1939, 150, ["construction_1"], { modifiers: { civOutput: 0.1 } }),
    T("synth_fuel", "Synthetic Fuel", "industry", 3, 1941, 180, ["construction_2"], { combat: "fuel from coal (supply)" }),

    // ---------------- Electronics ----------------
    T("radio", "Radio", "electronics", 0, 1934, 100, [], { modifiers: { researchSpeed: 0.02 } }),
    T("radio_detection", "Radio Detection", "electronics", 0, 1937, 150, ["radio"], { combat: "+10% air defence spotting" }),
    T("radar", "Decimetric Radar", "electronics", 0, 1940, 180, ["radio_detection"], { combat: "+15% naval spotting" }),
    T("computing_1", "Mechanical Computing", "electronics", 1, 1936, 140, ["radio"], { modifiers: { researchSpeed: 0.03 } }),
    T("computing_2", "Calculating Machines", "electronics", 1, 1939, 170, ["computing_1"], { modifiers: { researchSpeed: 0.04 } }),
    T("cipher_1", "Cipher Machines", "electronics", 2, 1937, 150, ["radio"], { modifiers: { stability: 0.02 }, combat: "+10% encryption" }),
    T("cipher_2", "Codebreaking Bureau", "electronics", 2, 1940, 170, ["cipher_1"], { modifiers: { ppPerDay: 0.1 }, combat: "+10% decryption" }),
  ];
  const FIELDS = { infantry: "Infantry", artillery: "Artillery", armor: "Armour", doctrine: "Land doctrine", naval: "Naval",
    air: "Air", industry: "Industry", electronics: "Electronics" };
  const api = { TECHS, FIELDS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PP_TECHS = api;
})(typeof window !== "undefined" ? window : globalThis);
