'use strict';

// SAF focus tree (generated from tree-SAF.fixed2.json).
module.exports = {
  tag: "SAF",
  focuses: [
    {
      id: "saf_war_vote", name: "Smuts' War Vote", days: 35, x: 0, y: 0, branch: "political",
      icon: "f-ballot",
      excludes: ["saf_neutrality"],
      year: 1939,
      modifiers: { stability: 0.03 },
      text: "James Henderson carries the cabinet over to enter the war, and South Africa declares the conflict with Britain's declared enemies."
    },
    {
      id: "saf_neutrality", name: "Cabinet Neutrality", days: 35, x: 0, y: 1, branch: "political",
      icon: "f-ballot",
      excludes: ["saf_war_vote"],
      year: 1939,
      modifiers: { stability: 0.03 },
      text: "The Cabinet refuses to enter the war, keeping South Africa out of the conflict and relying on its own defences and trade."
    },
    {
      id: "saf_wartime_gov", name: "Wartime Government", days: 35, x: 0, y: 2, branch: "political",
      icon: "f-fist",
      requires: ["saf_war_vote"],
      year: 1940,
      modifiers: {  },
      text: "The cabinet is reorganised for the war effort, with new ministries for war production and defence."
    },
    {
      id: "saf_home_front", name: "Home Front Mobilisation", days: 35, x: 0, y: 3, branch: "political",
      icon: "f-fist",
      requires: ["saf_wartime_gov"],
      year: 1942,
      modifiers: { stability: 0.02 },
      text: "The states coordinate civil defence and industrial mobilisation as the war stretches on."
    },
    {
      id: "saf_cabinet_allied", name: "Allied Cabinet Consultations", days: 35, x: 0, y: 4, branch: "political",
      icon: "f-map",
      requires: ["saf_home_front"],
      year: 1943,
      modifiers: {  },
      text: "South African ministers sit with the Allied leadership to coordinate the war in Africa and the Atlantic."
    },
    {
      id: "saf_neutral_trade", name: "Neutral Trade Policy", days: 35, x: 0, y: 5, branch: "political",
      icon: "f-money",
      requires: ["saf_neutrality"],
      year: 1940,
      modifiers: { civOutput: 0.03 },
      text: "South Africa maintains trade with all parties, selling gold and raw materials to both the Axis and the Allies."
    },
    {
      id: "saf_neutral_defence", name: "Defence by Isolation", days: 35, x: 0, y: 6, branch: "political",
      icon: "f-shield",
      requires: ["saf_neutral_trade"],
      year: 1941,
      modifiers: {  },
      text: "The army is held at readiness to defend the borders rather than fight overseas, with the navy patrolling the coast."
    },
    {
      id: "saf_neutral_ending", name: "Isolation Preserved", days: 35, x: 0, y: 7, branch: "political",
      icon: "f-star",
      requires: ["saf_neutral_defence"],
      year: 1945,
      modifiers: {  },
      reward: { spirit: {"id": "saf_neutral_ending_spirit", "name": "Isolation Preserved", "modifiers": {"stability": 0.04, "civOutput": 0.03}, "text": "Staying neutral preserves economy and stability."}, civ: 2 },
      text: "The war ends with South Africa untouched, its neutrality preserved and its economy undisturbed."
    },
    {
      id: "saf_gold_industry", name: "Gold and Mining Industry", days: 70, x: 4, y: 0, branch: "industry",
      icon: "f-factory",
      year: 1936,
      modifiers: { civOutput: 0.03 },
      text: "The Witwatersrand and the northern mines are consolidated, and new shafts are sunk to feed the war economy."
    },
    {
      id: "saf_railways", name: "Railway Expansion", days: 70, x: 4, y: 1, branch: "industry",
      icon: "f-rail",
      requires: ["saf_gold_industry"],
      year: 1937,
      modifiers: {  },
      reward: { infra: 1 },
      text: "New lines and upgrades carry troops and supplies across the interior, linking the mines to the ports."
    },
    {
      id: "saf_chemicals", name: "Chemical and Fuel Plants", days: 70, x: 4, y: 2, branch: "industry",
      icon: "f-flask",
      requires: ["saf_railways"],
      year: 1938,
      modifiers: { civOutput: 0.03 },
      text: "Chemical works expand to supply explosives, dyes and fuels, reducing the country's import needs."
    },
    {
      id: "saf_war_industry", name: "War Industry Conversion", days: 70, x: 4, y: 3, branch: "industry",
      icon: "f-factory",
      requires: ["saf_chemicals", "saf_war_vote"],
      year: 1939,
      modifiers: { milOutput: 0.03 },
      text: "Factories are converted for armament production, with munitions and light vehicles produced at home."
    },
    {
      id: "saf_rationing", name: "Home Front Rationing", days: 35, x: 4, y: 4, branch: "economy",
      icon: "f-house",
      requires: ["saf_war_industry"],
      year: 1941,
      modifiers: { civOutput: 0.03, stability: 0.02 },
      text: "Food and fuel are rationed to keep the army supplied and the population fed."
    },
    {
      id: "saf_ranching", name: "Agricultural Output", days: 35, x: 4, y: 5, branch: "economy",
      icon: "f-house",
      requires: ["saf_rationing"],
      year: 1942,
      modifiers: { civOutput: 0.03 },
      text: "The farming states expand output to feed the army and the ports, with new irrigation on the farms."
    },
    {
      id: "saf_coal", name: "Coal and Steel Works", days: 70, x: 4, y: 6, branch: "economy",
      icon: "f-factory",
      requires: ["saf_ranching"],
      year: 1943,
      modifiers: { milOutput: 0.03 },
      text: "Coal and steel works expand to supply the railways, the mines and the army's needs."
    },
    {
      id: "saf_peak_production", name: "Peak War Production", days: 35, x: 4, y: 7, branch: "economy",
      icon: "f-factory",
      requires: ["saf_coal"],
      year: 1944,
      modifiers: { milOutput: 0.03, civOutput: 0.03 },
      text: "The South African economy reaches its peak, with every mine and factory contributing to the war."
    },
    {
      id: "saf_army_expansion", name: "Army Expansion", days: 70, x: 8, y: 0, branch: "army",
      icon: "f-soldier",
      year: 1936,
      modifiers: { manpowerRate: 0.02 },
      text: "The South African Army grows with new regiments and brigades raised across the states."
    },
    {
      id: "saf_training", name: "Training and Equipment", days: 70, x: 8, y: 1, branch: "army",
      icon: "f-rifle",
      requires: ["saf_army_expansion"],
      year: 1937,
      modifiers: { manpowerRate: 0.01 },
      text: "New training camps and equipment standardise the army for the modern war."
    },
    {
      id: "saf_mechanised", name: "Mechanised Forces", days: 70, x: 8, y: 2, branch: "army",
      icon: "f-tank",
      requires: ["saf_training", "saf_war_vote"],
      year: 1939,
      modifiers: {  },
      text: "Tank and armoured units are raised to fight in the open fields of the African campaigns."
    },
    {
      id: "saf_east_africa", name: "East African Campaign", days: 70, x: 8, y: 3, branch: "army",
      icon: "f-rifle",
      requires: ["saf_mechanised"],
      year: 1940,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "saf_east_africa_spirit", "name": "East African Campaign", "modifiers": {"milOutput": 0.04, "trainingTime": -0.03}, "text": "East African campaigning hardens South African divisions."} },
      text: "South African divisions march into Kenya and East Africa, securing the colonies and the coasts."
    },
    {
      id: "saf_north_africa", name: "North African Campaign", days: 70, x: 8, y: 4, branch: "army",
      icon: "f-rifle",
      requires: ["saf_east_africa"],
      year: 1941,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "saf_north_africa_spirit", "name": "Suez Defense", "modifiers": {"milOutput": 0.04, "manpowerRate": 0.03}, "text": "Defending Egypt and the Suez approaches strengthens the force."} },
      text: "South African divisions enter the North African campaign, defending Egypt and the approaches to the Suez Canal against the advance from the east."
    },
    {
      id: "saf_tobruk", name: "Tobruk 1942", days: 70, x: 8, y: 5, branch: "army",
      icon: "f-rifle",
      requires: ["saf_north_africa"],
      year: 1942,
      modifiers: {  },
      reward: { mil: 2, spirit: {"id": "saf_tobruk_spirit", "name": "Tobruk 1942", "modifiers": {"milOutput": 0.05, "trainingTime": -0.04}, "text": "The Tobruk stand builds battle-hardened resolve."} },
      text: "The South African forces help hold Tobruk and push the enemy back across the desert, in one of the war's great stands."
    },
    {
      id: "saf_counter_offensive", name: "Desert Counter-Offensive", days: 70, x: 8, y: 6, branch: "army",
      icon: "f-soldier",
      requires: ["saf_tobruk"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1, infra: 1 },
      text: "The offensive drives the enemy deep into Tunisia, securing the eastern approaches to the Middle East."
    },
    {
      id: "saf_final_campaign", name: "Final African Campaign", days: 35, x: 8, y: 7, branch: "army",
      icon: "f-rifle",
      requires: ["saf_counter_offensive"],
      year: 1945,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "saf_final_campaign_spirit", "name": "Africa Cleared", "modifiers": {"milOutput": 0.04, "civOutput": 0.02}, "text": "The last campaigns clear Africa and lift output."} },
      text: "The last campaigns push the enemy out of Africa, and South African troops stand among the victors."
    },
    {
      id: "saf_air_force", name: "Air Force Establishment", days: 70, x: 12, y: 0, branch: "air",
      icon: "f-plane",
      year: 1936,
      modifiers: { researchSpeed: 0.02 },
      text: "The air force is raised with squadrons stationed across the country to guard the coasts and the borders."
    },
    {
      id: "saf_airfields", name: "Coastal Airfields", days: 35, x: 12, y: 1, branch: "air",
      icon: "f-plane",
      requires: ["saf_air_force"],
      year: 1938,
      modifiers: {  },
      reward: { infra: 1 },
      text: "Airfields are built along the coast to support air operations over the sea and the desert."
    },
    {
      id: "saf_bombers", name: "Bomber Development", days: 70, x: 12, y: 2, branch: "air",
      icon: "f-bomber",
      requires: ["saf_airfields"],
      year: 1941,
      modifiers: {  },
      reward: { tech: ["air_strategic"] },
      text: "Medium and heavy bombers are developed to strike the enemy bases in the desert and along the coast."
    },
    {
      id: "saf_fighters", name: "Fighter Expansions", days: 70, x: 12, y: 3, branch: "air",
      icon: "f-bomber",
      requires: ["saf_bombers"],
      year: 1942,
      modifiers: {  },
      reward: { tech: ["ftr_2"] },
      text: "Fighter strength is built up to contest the air over the coasts and the desert theatre."
    },
    {
      id: "saf_aa", name: "Coastal Air Defence", days: 35, x: 12, y: 4, branch: "air",
      icon: "f-radar",
      requires: ["saf_fighters"],
      year: 1943,
      modifiers: {  },
      reward: { tech: ["aa_2"] },
      text: "Anti-aircraft guns and early warning stations are placed along the coasts to protect the ports."
    },
    {
      id: "saf_air_superiority", name: "Air Superiority Over the Coast", days: 35, x: 12, y: 5, branch: "air",
      icon: "f-plane",
      requires: ["saf_aa"],
      year: 1945,
      modifiers: {  },
      reward: { tech: ["air_superiority"] },
      text: "The air force achieves air superiority over the coasts and the desert, securing the sea lanes for the convoys."
    },
    {
      id: "saf_navy_base", name: "Naval Base Development", days: 70, x: 16, y: 0, branch: "navy",
      icon: "f-anchor",
      year: 1936,
      modifiers: {  },
      reward: { infra: 1 },
      text: "The ports at Cape Town and Durban are developed into major naval bases, with dry docks and fuel depots."
    },
    {
      id: "saf_cape_sea", name: "Cape Sea Routes", days: 35, x: 16, y: 1, branch: "navy",
      icon: "f-ship",
      requires: ["saf_navy_base"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "The sea routes around the Cape of Good Hope are secured, with new escort convoys protecting the merchant shipping."
    },
    {
      id: "saf_escort", name: "Convoy Escort Force", days: 35, x: 16, y: 2, branch: "navy",
      icon: "f-ship",
      requires: ["saf_cape_sea", "saf_war_vote"],
      year: 1939,
      modifiers: {  },
      reward: { tech: ["dd_2"] },
      text: "Destroyers and corvettes are assigned to escort the convoys around the Cape, protecting the lifelines of the empire."
    },
    {
      id: "saf_cruisers", name: "Cruiser and Battleship Build", days: 70, x: 16, y: 3, branch: "navy",
      icon: "f-ship",
      requires: ["saf_escort"],
      year: 1941,
      modifiers: {  },
      reward: { mil: 1, tech: ["bb_1"] },
      text: "New cruisers and battleships are built to challenge the enemy's naval power in the Indian and South Atlantic Oceans."
    },
    {
      id: "saf_submarine_hunt", name: "Anti-Submarine Warfare", days: 35, x: 16, y: 4, branch: "navy",
      icon: "f-ship",
      requires: ["saf_cruisers"],
      year: 1942,
      modifiers: {  },
      reward: { tech: ["dd_2"] },
      text: "Anti-submarine patrols and sonar stations are established to hunt the U-boats threatening the sea lanes."
    },
    {
      id: "saf_amphibious", name: "Coastal Escort Expansion", days: 70, x: 16, y: 5, branch: "navy",
      icon: "f-ship",
      requires: ["saf_submarine_hunt"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1 },
      text: "New corvettes and destroyers are assigned to escort convoys around the Cape and into the Indian Ocean, protecting the sea lanes that feed the war effort."
    },
    {
      id: "saf_navy_victory", name: "Naval Victory in the Indian Ocean", days: 35, x: 16, y: 6, branch: "navy",
      icon: "f-anchor",
      requires: ["saf_amphibious"],
      year: 1945,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "saf_navy_victory_spirit", "name": "Cape Secured", "modifiers": {"stability": 0.03, "ppPerDay": 0.03}, "text": "Secured routes around the Cape ease recovery."} },
      text: "The final naval engagements secure the sea routes around the Cape and the Indian Ocean, and the South African fleet stands among the victors."
    }
  ],
};
