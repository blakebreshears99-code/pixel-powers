'use strict';

// SWE focus tree (generated from tree-SWE.fixed2.json).
module.exports = {
  tag: "SWE",
  focuses: [
    {
      id: "swe_pre_war", name: "Neutral Re-Armament", days: 70, x: 6, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02, milOutput: 0.02 },
      text: "Sweden maintains its long tradition of neutrality but begins a steady re-armament under King Gustav V, preparing for a possible war in the Baltic."
    },
    {
      id: "swe_rearm", name: "Re-Arm the Nation", days: 70, x: 2, y: 1, branch: "military", path: "military",
      icon: "f-fist",
      requires: ["swe_pre_war"],
      year: 1937,
      modifiers: { milOutput: 0.03, manpowerRate: 0.01 },
      text: "The army, navy and air force are all expanded and modernised, with new units and equipment to defend the coast and the Baltic."
    },
    {
      id: "swe_industry", name: "Industrial Base", days: 70, x: 10, y: 1, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["swe_pre_war"],
      year: 1937,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "Sweden invests in its industry and infrastructure, strengthening the economic base that will support the armed forces and the home front."
    },
    {
      id: "swe_army", name: "Modern Army", days: 70, x: 0, y: 2, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["swe_rearm"],
      year: 1937,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The Swedish army is reorganised and modernised, with new infantry and armoured units trained for defensive operations along the coasts."
    },
    {
      id: "swe_navy", name: "Baltic Fleet", days: 70, x: 4, y: 2, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["swe_rearm"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "The Royal Swedish Navy rebuilds its Baltic fleet with new cruisers, destroyers and coastal patrol craft to protect the western coast."
    },
    {
      id: "swe_air", name: "Swedish Air Force", days: 70, x: 8, y: 2, branch: "air", path: "air",
      icon: "f-plane",
      requires: ["swe_industry"],
      year: 1939,
      modifiers: { researchSpeed: 0.02 },
      text: "The Swedish Air Force is expanded with new fighter and bomber squadrons, based at airfields along the coasts and in the north."
    },
    {
      id: "swe_coastal_fort", name: "Coastal Fortifications", days: 70, x: 2, y: 3, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["swe_rearm"],
      year: 1939,
      modifiers: { milOutput: 0.03 },
      text: "New fortresses and batteries are built along the Swedish coast and in the straits, creating a ring of defence around the main ports."
    },
    {
      id: "swe_iron_ore", name: "The Iron Ore", days: 70, x: 8, y: 3, branch: "economy", path: "economy",
      icon: "f-steel",
      requires: ["swe_industry"],
      year: 1939,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "Sweden's iron ore from the Kiruna region in northern Sweden becomes a strategic resource, prized by both the Allies and Germany for the war effort."
    },
    {
      id: "swe_forestry", name: "Forestry and Timber", days: 70, x: 10, y: 3, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["swe_industry"],
      year: 1939,
      modifiers: { civOutput: 0.02, popGrowth: 0.02 },
      text: "Sweden develops its forestry and timber exports, a key part of the economy that supports both civilian and military needs."
    },
    {
      id: "swe_steel", name: "Steel Production", days: 70, x: 8, y: 4, branch: "industry", path: "industry",
      icon: "f-steel",
      requires: ["swe_iron_ore"],
      year: 1940,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "Sweden expands steel production to meet the needs of the armed forces and the war economy, with new mills and refineries."
    },
    {
      id: "swe_baltic", name: "Baltic Politics", days: 35, x: 6, y: 3, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["swe_pre_war"],
      year: 1940,
      modifiers: { stability: 0.02 },
      text: "Sweden navigates the politics of the Baltic Sea, balancing relations with Germany, Britain and the neutral states of the region."
    },
    {
      id: "swe_scandinavia", name: "Scandinavian Relations", days: 35, x: 10, y: 4, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["swe_baltic"],
      year: 1940,
      modifiers: { stability: 0.02 },
      text: "Sweden works to maintain relations with Denmark and Norway, keeping the Scandinavian countries as close as possible during the rising tensions."
    },
    {
      id: "swe_iron_crisis", name: "The Iron Ore Crisis", days: 70, x: 6, y: 4, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["swe_baltic"],
      year: 1941,
      modifiers: { stability: -0.03, ppPerDay: -0.02 },
      text: "Germany demands Swedish iron ore for the war effort. Sweden resists but is forced to negotiate under intense pressure from Germany."
    },
    {
      id: "swe_neutrality", name: "Maintain Strict Neutrality", days: 70, x: 2, y: 5, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["swe_iron_crisis"],
      excludes: ["swe_join_allies"],
      year: 1941,
      modifiers: { stability: 0.03, researchSpeed: 0.02 },
      text: "Sweden holds firm to its neutrality despite German pressure, refusing to enter the war and keeping the country out of the conflict."
    },
    {
      id: "swe_join_allies", name: "Declare War on Germany", days: 70, x: 10, y: 5, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["swe_iron_crisis"],
      excludes: ["swe_neutrality"],
      year: 1941,
      modifiers: { stability: -0.03, milOutput: 0.03 },
      text: "Sweden breaks its neutrality and declares war on Germany, entering the conflict on the side of the Allies."
    },
    {
      id: "swe_defend_coast", name: "Defend the Coasts", days: 70, x: 4, y: 5, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["swe_coastal_fort"],
      year: 1941,
      modifiers: { milOutput: 0.03 },
      text: "Sweden strengthens the coastal defences and prepares the navy and air force for possible German or Allied operations in the Baltic."
    },
    {
      id: "swe_air_defence", name: "Air Defence", days: 70, x: 8, y: 5, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["swe_air"],
      year: 1942,
      modifiers: { milOutput: 0.02 },
      text: "Sweden builds up its air defence with anti-aircraft guns and radar, protecting the coasts and the main airfields from the enemy."
    },
    {
      id: "swe_ore_export", name: "Ore Exports", days: 70, x: 11, y: 5, branch: "economy", path: "economy",
      icon: "f-steel",
      requires: ["swe_steel"],
      year: 1942,
      modifiers: { civOutput: 0.02, ppPerDay: 0.02 },
      text: "Sweden continues to export iron ore, balancing trade with Germany and the Allies while trying to keep the country supplied and neutral."
    },
    {
      id: "swe_homefront", name: "Home Front", days: 70, x: 12, y: 5, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["swe_industry"],
      year: 1942,
      modifiers: { civOutput: 0.02, popGrowth: 0.02 },
      text: "The Swedish home front is organised with rationing, civil defence and work to keep the population fed and protected during the war."
    },
    {
      id: "swe_navy_baltic", name: "Navy in the Baltic", days: 70, x: 4, y: 6, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["swe_navy"],
      year: 1942,
      modifiers: { milOutput: 0.03 },
      text: "The Swedish Navy operates in the Baltic Sea, protecting shipping and the coasts while avoiding direct conflict with the greater powers."
    },
    {
      id: "swe_army_ready", name: "Army Ready", days: 70, x: 0, y: 6, branch: "army", path: "army",
      icon: "f-soldier",
      requires: ["swe_army"],
      year: 1942,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The Swedish army is kept at a high state of readiness, with units trained and equipped for defensive operations in the event of invasion."
    },
    {
      id: "swe_resistance_idea", name: "Prepare for Invasion", days: 70, x: 2, y: 6, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["swe_neutrality"],
      year: 1943,
      modifiers: { stability: 0.02 },
      text: "Sweden prepares for the possibility of invasion, organising civil defence and raising the readiness of the army to defend the country."
    },
    {
      id: "swe_long_neutral", name: "The Long Neutral War", days: 70, x: 6, y: 6, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["swe_neutrality"],
      year: 1943,
      modifiers: { stability: 0.02, ppPerDay: 0.02 },
      text: "Sweden endures the long war as a neutral state, balancing its relations with the belligerents and keeping the country supplied and stable."
    },
    {
      id: "swe_blockade", name: "The Ore Embargo", days: 70, x: 10, y: 6, branch: "economy", path: "economy",
      icon: "f-coin",
      requires: ["swe_ore_export"],
      year: 1943,
      modifiers: { civOutput: -0.02, ppPerDay: -0.02 },
      text: "Germany pressures Sweden to cut off iron ore exports to the Allies, straining the economy and forcing it to find new ways to supply the country."
    },
    {
      id: "swe_war_economy", name: "War Economy", days: 70, x: 12, y: 6, branch: "industry", path: "industry",
      icon: "f-factory",
      requires: ["swe_industry"],
      year: 1944,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "Sweden organises a wartime economy, rationing resources and directing industry to support the home front and the armed forces."
    },
    {
      id: "swe_nuclear_idea", name: "Scientific Research", days: 70, x: 8, y: 6, branch: "air", path: "air",
      icon: "f-flask",
      requires: ["swe_air"],
      year: 1944,
      modifiers: { researchSpeed: 0.03 },
      text: "Swedish industry and universities expand their scientific and industrial research, strengthening the technological base that supports the war effort."
    },
    {
      id: "swe_anti_air", name: "Expand Air Defence", days: 70, x: 11, y: 6, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["swe_air_defence"],
      year: 1944,
      modifiers: { milOutput: 0.02 },
      text: "Sweden expands its air defence network, adding more radar stations and anti-aircraft guns to protect the coasts and airfields."
    },
    {
      id: "swe_war_end", name: "The War Ends", days: 35, x: 6, y: 7, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["swe_long_neutral"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "The war in Europe ends. Sweden, having maintained its neutrality, emerges from the conflict and turns to reconstruction."
    },
    {
      id: "swe_reconstruction", name: "Reconstruction", days: 70, x: 8, y: 7, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["swe_war_end"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "Sweden focuses on rebuilding the country and its economy after the war, investing in industry, infrastructure and social welfare."
    }
  ],
};
