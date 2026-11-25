'use strict';

// POR focus tree (generated from tree-POR.fixed2.json).
module.exports = {
  tag: "POR",
  focuses: [
    {
      id: "por_neutrality", name: "Salazar's Unalignment", days: 70, x: 6, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02 },
      text: "Under the Estado Novo, Portugal pursues an unaligned foreign policy in 1936, protecting the empire's trade routes."
    },
    {
      id: "por_rearm", name: "Rearm the Nation", days: 70, x: 2, y: 1, branch: "military", path: "military",
      icon: "f-fist",
      requires: ["por_neutrality"],
      year: 1937,
      modifiers: { milOutput: 0.03, manpowerRate: 0.01 },
      text: "The military modernises its armament and fortifications, preparing for a possible conflict on the western frontier and in the Atlantic."
    },
    {
      id: "por_economy", name: "Modernise the Economy", days: 70, x: 10, y: 1, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["por_neutrality"],
      year: 1937,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "Investment in industry, transport and agriculture strengthens the home economy and prepares Portugal for the burdens of the coming war."
    },
    {
      id: "por_army", name: "Modern Army", days: 70, x: 0, y: 2, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["por_rearm"],
      year: 1937,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The Portuguese army is reorganised and equipped with new rifles, artillery and light tanks, trained for defensive operations in the coasts and mountains."
    },
    {
      id: "por_navy", name: "Royal Portuguese Navy", days: 70, x: 4, y: 2, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["por_rearm"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "The navy is rebuilt with new destroyers, patrol boats and coastal craft, to protect the coasts, the Atlantic lanes and the empire's shipping."
    },
    {
      id: "por_air", name: "Build the Air Force", days: 70, x: 8, y: 2, branch: "air", path: "air",
      icon: "f-plane",
      requires: ["por_economy"],
      year: 1938,
      modifiers: { researchSpeed: 0.02 },
      text: "The Portuguese Air Force is expanded with new fighters and reconnaissance aircraft, based at airfields along the coasts and in the interior."
    },
    {
      id: "por_industry", name: "Industrial Base", days: 70, x: 12, y: 2, branch: "industry", path: "industry",
      icon: "f-gears",
      requires: ["por_economy"],
      year: 1938,
      modifiers: { milOutput: 0.02, civOutput: 0.02 },
      text: "New factories and infrastructure are built to increase the country's industrial capacity and reduce dependence on imports."
    },
    {
      id: "por_coastal", name: "Coastal Fortifications", days: 70, x: 2, y: 3, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["por_rearm"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "The coast is fortified with new batteries and fortresses, protecting the main ports and the approaches to Lisbon."
    },
    {
      id: "por_fishing", name: "The Fishing Fleet", days: 70, x: 6, y: 3, branch: "economy", path: "economy",
      icon: "f-anchor",
      requires: ["por_economy"],
      year: 1939,
      modifiers: { civOutput: 0.02, popGrowth: 0.02 },
      text: "Portugal's historic fishing fleet is modernised, protecting the coastal fisheries that feed the nation and support the war economy."
    },
    {
      id: "por_cork", name: "Cork and Agriculture", days: 70, x: 10, y: 3, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["por_economy"],
      year: 1939,
      modifiers: { civOutput: 0.03, ppPerDay: 0.02 },
      text: "Cork, wine and agricultural exports are consolidated as a stable pillar of the Portuguese economy, providing wealth and stability for the home front."
    },
    {
      id: "por_phosphates", name: "Phosphate Mining", days: 70, x: 14, y: 3, branch: "industry", path: "industry",
      icon: "f-mine",
      requires: ["por_industry"],
      year: 1939,
      modifiers: { civOutput: 0.02 },
      text: "Portugal's phosphate deposits are developed, providing a valuable export and a resource for the war effort."
    },
    {
      id: "por_declare_neutrality", name: "Declare Neutrality", days: 35, x: 6, y: 4, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["por_neutrality"],
      year: 1939,
      modifiers: { stability: 0.02, ppPerDay: 0.02 },
      text: "When the war breaks out, Portugal formally declares its neutrality, seeking to keep the country out of the conflict while protecting its interests."
    },
    {
      id: "por_merchant_fleet", name: "Protect the Merchant Fleet", days: 70, x: 4, y: 5, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["por_declare_neutrality"],
      year: 1940,
      modifiers: { milOutput: 0.02, civOutput: 0.02 },
      text: "The Portuguese merchant fleet, a key part of the Atlantic trade, is protected by escort vessels and coastal patrols, keeping trade flowing."
    },
    {
      id: "por_battle_atlantic", name: "The Battle of the Atlantic", days: 70, x: 8, y: 5, branch: "navy", path: "navy",
      icon: "f-anchor",
      requires: ["por_declare_neutrality"],
      year: 1940,
      modifiers: { milOutput: 0.02 },
      text: "The Atlantic becomes a battlefield, and Portugal's coasts and shipping lanes are threatened by the enemy navy and submarines."
    },
    {
      id: "por_azores_crisis", name: "The Azores Crisis", days: 70, x: 6, y: 6, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["por_declare_neutrality"],
      year: 1941,
      modifiers: { stability: -0.03 },
      text: "Britain requests the use of the Azores islands as a naval base. Salazar's government is forced to choose between preserving neutrality and aiding the Allies."
    },
    {
      id: "por_refuse_azores", name: "Refuse the Azores", days: 70, x: 2, y: 7, branch: "political", path: "political",
      icon: "f-flag",
      requires: ["por_azores_crisis"],
      excludes: ["por_accept_azores"],
      year: 1941,
      modifiers: { stability: 0.03, ppPerDay: -0.02 },
      text: "Portugal firmly refuses to allow the use of the Azores, preserving its neutrality but straining relations with Britain."
    },
    {
      id: "por_accept_azores", name: "Grant Use of the Azores", days: 70, x: 10, y: 7, branch: "political", path: "political",
      icon: "f-handshake",
      requires: ["por_azores_crisis"],
      excludes: ["por_refuse_azores"],
      year: 1943,
      modifiers: { stability: 0.02, milOutput: 0.02 },
      text: "In June 1943 Portugal agrees to grant Terceira in the Azores to the Allies under the Portugal–US agreement, opening the island as a naval and air base in the final phase of the war."
    },
    {
      id: "por_gulf_guinea", name: "Gulf of Guinea Crisis", days: 70, x: 12, y: 6, branch: "diplomacy", path: "diplomacy",
      icon: "f-swords",
      requires: ["por_declare_neutrality"],
      year: 1941,
      modifiers: { stability: -0.02, civOutput: -0.02 },
      text: "German submarines attack Portuguese shipping in the Gulf of Guinea. Britain presses Portugal to allow patrols, but the government holds its line."
    },
    {
      id: "por_italy", name: "Contribution to the Military Government", days: 70, x: 1, y: 7, branch: "military", path: "military",
      icon: "f-swords",
      requires: ["por_declare_war"],
      year: 1945,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "After the war, Portugal contributes personnel and support to the Allied Military Government in Italy, cementing the country's place in the post-war order."
    },
    {
      id: "por_homefront", name: "Home Front", days: 70, x: 8, y: 6, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["por_economy"],
      year: 1942,
      modifiers: { civOutput: 0.02, popGrowth: 0.02 },
      text: "The home front is organised with rationing, civil defence and work to keep the population fed and protected during the war."
    },
    {
      id: "por_blockade", name: "The Shipping Crisis", days: 70, x: 10, y: 6, branch: "economy", path: "economy",
      icon: "f-coin",
      requires: ["por_fishing"],
      year: 1942,
      modifiers: { civOutput: -0.02, ppPerDay: -0.02 },
      text: "U-boats and other threats rake Portugal's merchant fleet, forcing the country to find new ways to supply the country and keep the war effort going."
    },
    {
      id: "por_war_economy", name: "War Economy", days: 70, x: 14, y: 6, branch: "industry", path: "industry",
      icon: "f-factory",
      requires: ["por_industry"],
      year: 1943,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "Portugal organises a wartime economy, rationing resources and directing industry to support the home front and the armed forces."
    },
    {
      id: "por_anti_air", name: "Air Defence", days: 70, x: 8, y: 7, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["por_air"],
      year: 1943,
      modifiers: { milOutput: 0.02 },
      text: "Portugal builds up its air defence with anti-aircraft guns and radar, protecting the coasts and the main airfields from the enemy."
    },
    {
      id: "por_navy_guard", name: "Navy in the Atlantic", days: 70, x: 4, y: 7, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["por_navy"],
      year: 1943,
      modifiers: { milOutput: 0.03 },
      text: "The Portuguese Navy operates in the Atlantic, protecting shipping and the coasts while avoiding direct conflict with the greater powers."
    },
    {
      id: "por_resistance", name: "Support the Resistance", days: 70, x: 2, y: 6, branch: "political", path: "political",
      icon: "f-fist",
      requires: ["por_declare_neutrality"],
      year: 1944,
      modifiers: { stability: 0.02, manpowerRate: 0.01 },
      text: "Portugal quietly supports resistance movements in the occupied territories, providing supplies and intelligence to the Allied cause."
    },
    {
      id: "por_long_neutral", name: "The Long Neutral War", days: 70, x: 6, y: 5, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["por_declare_neutrality"],
      year: 1944,
      modifiers: { stability: 0.02, ppPerDay: 0.02 },
      text: "Portugal endures the long war as a neutral state, balancing its relations with the belligerents and keeping the country supplied and stable."
    },
    {
      id: "por_declare_war", name: "Declare War on the Axis", days: 35, x: 3, y: 7, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["por_long_neutral"],
      excludes: ["por_stay_neutral"],
      year: 1945,
      modifiers: { stability: -0.02, milOutput: 0.03 },
      text: "In January 1945 Portugal declares war on Germany, joining the Allied side in the final months of the conflict. War on Japan follows in September 1945."
    },
    {
      id: "por_stay_neutral", name: "Maintain Neutrality to the End", days: 35, x: 9, y: 7, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["por_long_neutral"],
      excludes: ["por_declare_war"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "Portugal holds firm to its neutrality until the end of the war, emerging from the conflict as a neutral state with a complex legacy."
    },
    {
      id: "por_liberation_azores", name: "Liberation of the Azores", days: 70, x: 11, y: 7, branch: "navy", path: "navy",
      icon: "f-anchor",
      requires: ["por_declare_war"],
      year: 1945,
      modifiers: { milOutput: 0.02, stability: 0.02 },
      text: "With Portugal in the war, the Azores islands are secured in the final months of the conflict, protecting the Atlantic approaches and the approach to the home coast."
    },
    {
      id: "por_reconstruction", name: "Reconstruction", days: 70, x: 12, y: 7, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["por_declare_war"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war, Portugal focuses on rebuilding the country and its economy, investing in industry, infrastructure and social welfare."
    },
    {
      id: "por_postwar_politics", name: "Post-War Politics", days: 70, x: 14, y: 7, branch: "political", path: "political",
      icon: "f-speech",
      requires: ["por_stay_neutral"],
      year: 1945,
      modifiers: { stability: 0.02 },
      text: "After the war, Portugal faces the challenge of a changed political landscape, with pressure for reform and a new direction for the nation."
    }
  ],
};
