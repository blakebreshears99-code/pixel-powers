'use strict';

// MAN focus tree (generated from tree-MAN.fixed2.json).
module.exports = {
  tag: "MAN",
  focuses: [
    {
      id: "man_pre_war", name: "State Consolidation", days: 70, x: 6, y: 0, branch: "political",
      icon: "f-crown",
      year: 1936,
      modifiers: { stability: 0.02 },
      text: "Manchukuo consolidates its position as a Japanese-backed state, strengthening the bureaucracy, the court of Emperor Puyi and the garrison of the Imperial Japanese Army in Manchuria."
    },
    {
      id: "man_five_year_plan", name: "The Five-Year Plan", days: 70, x: 6, y: 1, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["man_pre_war"],
      year: 1937,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "A state-led industrial plan directs investment into heavy industry, steel and chemicals, turning Manchuria into the industrial heart of the Japanese empire."
    },
    {
      id: "man_railways", name: "The Manchurian Railway", days: 70, x: 8, y: 1, branch: "industry", path: "industry",
      icon: "f-rail",
      requires: ["man_pre_war"],
      year: 1937,
      modifiers: { ppPerDay: 0.03, civOutput: 0.02 },
      text: "The railway network is extended across the region, moving troops, ore and coal faster and tightening the strategic position of the garrison."
    },
    {
      id: "man_army", name: "Modern Armed Forces", days: 70, x: 0, y: 1, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["man_pre_war"],
      year: 1937,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The Manchukuo army is reorganised, armed and trained under Japanese direction, with regiments prepared for operations against Chinese forces in the south."
    },
    {
      id: "man_air_force", name: "The Air Force", days: 70, x: 10, y: 1, branch: "air", path: "air",
      icon: "f-plane",
      requires: ["man_five_year_plan"],
      year: 1938,
      modifiers: { researchSpeed: 0.02 },
      text: "A Manchukuo air arm is formed with Japanese instructors, building up fighter and reconnaissance squadrons to support the army and the railways."
    },
    {
      id: "man_chemicals", name: "The Chemical Industry", days: 70, x: 6, y: 2, branch: "economy", path: "economy",
      icon: "f-flask",
      requires: ["man_five_year_plan"],
      year: 1938,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "State-run chemical plants produce explosives, fertiliser and industrial chemicals, giving Manchuria a modern industrial base and a strategic role in the war economy."
    },
    {
      id: "man_mining", name: "Coal and Iron", days: 70, x: 4, y: 2, branch: "industry", path: "industry",
      icon: "f-mine",
      requires: ["man_railways"],
      year: 1938,
      modifiers: { civOutput: 0.02, ppPerDay: 0.02 },
      text: "The coal and iron mines of the region are expanded and modernised, supplying fuel and steel to the railways and the factories."
    },
    {
      id: "man_border_defence", name: "Defend the Southern Frontier", days: 70, x: 0, y: 2, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["man_army"],
      year: 1939,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "Fortifications, observation posts and garrisons are built along the southern border, where the Chinese war effort is gathering strength."
    },
    {
      id: "man_japanese_policy", name: "Tie to Japan", days: 70, x: 6, y: 3, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["man_pre_war"],
      year: 1939,
      modifiers: { stability: -0.02, milOutput: 0.02 },
      text: "Manchukuo deepens its dependence on Japan: Japanese advisors take control of the economy and the army, and the state becomes a tool of the imperial war effort."
    },
    {
      id: "man_enter_china_war", name: "The War Against China Continues", days: 70, x: 4, y: 3, branch: "military", path: "military",
      icon: "f-swords",
      requires: ["man_border_defence", "man_japanese_policy"],
      year: 1941,
      modifiers: { manpowerRate: 0.01, stability: -0.02 },
      text: "The Manchukuo army deepens its commitment to the war against China, fighting alongside Japanese forces in the south since 1932 and now committing the state fully to the axis war."
    },
    {
      id: "man_war_economy", name: "The War Economy", days: 70, x: 6, y: 4, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["man_enter_china_war"],
      year: 1942,
      modifiers: { milOutput: 0.03, civOutput: -0.02 },
      text: "Production is reorganised for war: factories run on full shift, labour is conscripted, and civilian supply shrinks as resources go to the front."
    },
    {
      id: "man_rail_garrison", name: "Railway Garrison", days: 70, x: 8, y: 4, branch: "industry", path: "industry",
      icon: "f-rail",
      requires: ["man_railways"],
      year: 1942,
      modifiers: { ppPerDay: 0.03, manpowerRate: 0.01 },
      text: "The railways are fortified against sabotage, with guards and repair crews posted along the main lines so that supply can reach the southern front."
    },
    {
      id: "man_chemicals_war", name: "Explosives for the Front", days: 70, x: 4, y: 4, branch: "military", path: "military",
      icon: "f-flask",
      requires: ["man_chemicals"],
      year: 1942,
      modifiers: { milOutput: 0.03 },
      text: "The chemical plants shift fully to war production, making explosives, fuel and munitions for the armies of Japan and Manchukuo."
    },
    {
      id: "man_china_push", name: "The Southern Advance", days: 70, x: 2, y: 4, branch: "military", path: "military",
      icon: "f-tank",
      requires: ["man_enter_china_war"],
      year: 1943,
      modifiers: { manpowerRate: 0.01, milOutput: 0.02 },
      text: "Manchukuo units press south into occupied China, hoping to seize territory and resources while the war against China grinds on."
    },
    {
      id: "man_homefront", name: "Rationing in the Cities", days: 70, x: 8, y: 5, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["man_war_economy"],
      year: 1943,
      modifiers: { civOutput: -0.02, popGrowth: -0.01 },
      text: "The cities of Manchukuo face shortages. Rationing is imposed, prices rise, and the population lives under the shadow of a war it did not choose."
    },
    {
      id: "man_resistance", name: "The Resistance", days: 70, x: 2, y: 5, branch: "military", path: "military",
      icon: "f-fist",
      requires: ["man_china_push"],
      year: 1944,
      modifiers: { manpowerRate: -0.01, stability: -0.02 },
      text: "Chinese guerrillas and local rebels harass the railways and the towns, forcing the garrison to divert troops and resources to internal security."
    },
    {
      id: "man_air_defence", name: "Air Defence", days: 70, x: 10, y: 5, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["man_air_force"],
      year: 1944,
      modifiers: { researchSpeed: 0.02, milOutput: 0.02 },
      text: "Anti-air guns and radar are built along the railways and the factories to protect the industrial base from Chinese and later American air raids."
    },
    {
      id: "man_soviet_invasion", name: "The Soviet Invasion", days: 35, x: 8, y: 6, branch: "military", path: "military",
      icon: "f-tank",
      requires: ["man_war_economy"],
      year: 1945,
      modifiers: { stability: -0.03, civOutput: -0.03 },
      text: "In August 1945 the Soviet Union invades Manchukuo. The puppet army is outflanked and the state begins to collapse."
    },
    {
      id: "man_chinese_liberation", name: "The Chinese Offensive", days: 35, x: 4, y: 6, branch: "military", path: "military",
      icon: "f-rifle",
      requires: ["man_soviet_invasion"],
      year: 1945,
      modifiers: { stability: -0.03, manpowerRate: -0.01 },
      text: "Chinese forces push into the south of the region, cutting off the southern border and forcing the remnants of the Manchukuo army to fall back toward the core."
    },
    {
      id: "man_capitulation", name: "The Capitulation", days: 35, x: 6, y: 7, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["man_soviet_invasion"],
      year: 1945,
      modifiers: { stability: -0.03 },
      text: "The Manchukuo government surrenders to the Soviets. The emperor's court is dissolved, the garrison disbands, and the state ends."
    },
    {
      id: "man_rebuild", name: "The Aftermath", days: 70, x: 8, y: 7, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["man_capitulation"],
      year: 1945,
      modifiers: { civOutput: 0.02, ppPerDay: 0.02 },
      text: "After the collapse, the region is left in ruins. Railways, factories and cities must be repaired before life can go on, under new and uncertain rulers."
    },
    {
      id: "man_postwar_order", name: "The New Order", days: 70, x: 10, y: 7, branch: "political", path: "political",
      icon: "f-flag",
      requires: ["man_rebuild"],
      year: 1945,
      modifiers: { stability: 0.03 },
      reward: { spirit: {"id": "man_postwar_order_spirit", "name": "New Order", "modifiers": {"stability": 0.04, "civOutput": 0.03}, "text": "A rebuilt order stabilizes society and civilian output."}, civ: 1 },
      text: "With the old regime gone, a new order takes shape in the region. What it will be is left to the coming decades to decide."
    }
  ],
};
