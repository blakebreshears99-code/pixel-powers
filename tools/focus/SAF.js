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
      text: "Jan Smuts carries the cabinet over to enter the war, and South Africa declares the conflict with Britain's declared enemies."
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
      actions: [{ type: "event", target: "self", event: "saf_ev_africa_oath" }],
      icon: "f-fist",
      requires: ["saf_war_vote"],
      year: 1940,
      modifiers: {  },
      text: "The cabinet is reorganised for the war effort, with new ministries for war production and defence."
    },
    {
      id: "saf_home_front", name: "Home Front Mobilisation", days: 35, x: 0, y: 3, branch: "political",
      actions: [{ type: "event", target: "self", event: "saf_ev_ossewabrandwag" }],
      icon: "f-fist",
      requires: ["saf_wartime_gov"],
      year: 1942,
      modifiers: { stability: 0.02 },
      text: "The provinces coordinate civil defence and industrial mobilisation as the war stretches on."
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
      text: "The farming provinces expand output to feed the army and the ports, with new irrigation on the farms."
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
      text: "The South African Army grows with new regiments and brigades raised across the provinces."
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
      text: "In June 1942 Rommel takes Tobruk, and the 2nd South African Division is captured with its garrison. The Union must replace its losses and hold the line at El Alamein."
    },
    {
      id: "saf_counter_offensive", name: "Desert Counter-Offensive", days: 70, x: 8, y: 6, branch: "army",
      icon: "f-soldier",
      requires: ["saf_tobruk"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1, infra: 1 },
      text: "The 1st South African Division fights at El Alamein, then returns home to re-form as an armoured division while the desert war moves into Tunisia."
    },
    {
      id: "saf_final_campaign", name: "The Italian Campaign", days: 35, x: 8, y: 7, branch: "army",
      icon: "f-rifle",
      requires: ["saf_counter_offensive"],
      year: 1945,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "saf_final_campaign_spirit", "name": "Africa Cleared", "modifiers": {"milOutput": 0.04, "civOutput": 0.02}, "text": "The last campaigns clear Africa and lift output."} },
      text: "The 6th South African Armoured Division fights up the length of Italy in 1944 and 1945, and South African troops stand among the victors."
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
      id: "saf_bombers", name: "Bomber Squadrons", days: 70, x: 12, y: 2, branch: "air",
      icon: "f-bomber",
      requires: ["saf_airfields"],
      year: 1941,
      modifiers: {  },
      reward: { tech: ["air_strategic"] },
      text: "The air force receives medium bombers from Britain and the United States to strike enemy bases in the desert and along the coast."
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
      id: "saf_cruisers", name: "Arm the Whalers", days: 70, x: 16, y: 3, branch: "navy",
      icon: "f-ship",
      requires: ["saf_escort"],
      year: 1941,
      modifiers: {  },
      reward: { mil: 1, tech: ["bb_1"] },
      text: "Requisitioned whalers and trawlers are armed as minesweepers and anti-submarine ships for the Seaward Defence Force."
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
      id: "saf_navy_victory", name: "The Cape Kept Open", days: 35, x: 16, y: 6, branch: "navy",
      icon: "f-anchor",
      requires: ["saf_amphibious"],
      year: 1945,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "saf_navy_victory_spirit", "name": "Cape Secured", "modifiers": {"stability": 0.03, "ppPerDay": 0.03}, "text": "Secured routes around the Cape ease recovery."} },
      text: "The small South African naval forces have kept the Cape ports open and the sea routes swept, and their crews return home among the victors."
    },
    {"id": "saf_political_crossroads", "name": "The 1937 Crossroads", "days": 70, "x": 22, "y": 1, "branch": "political", "requires": ["saf_war_vote"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1, "mil": 1}, "text": "The fusion United Party governs, but Afrikaner nationalists, Smuts' loyalists and the left pull the Union in different directions.", "icon": "f-star"},
    {"id": "saf_dem_first", "name": "The United Party Organizes", "days": 35, "x": 19, "y": 2, "branch": "political", "path": "democratic", "requires": ["saf_political_crossroads"], "excludes": ["saf_fasc_first", "saf_comm_first", "saf_neutral_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "The United Party mobilizes behind Jan Smuts' pro-Allied line, laying out a democratic war effort.", "icon": "f-ballot"},
    {"id": "saf_dem_second", "name": "The September Vote", "days": 35, "x": 18, "y": 3, "branch": "political", "path": "democratic", "requires": ["saf_dem_first"], "year": 1938, "modifiers": {"ppPerDay": 0.03, "stability": 0.02}, "reward": {"mil": 1}, "text": "Parliament votes in September 1939 to enter the war alongside Britain and Smuts leads the Union.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "saf_ev_war_vote"}]},
    {"id": "saf_dem_third", "name": "Smuts' Wartime Cabinet", "days": 35, "x": 19, "y": 4, "branch": "political", "path": "democratic", "requires": ["saf_dem_second"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "Smuts builds a broad wartime cabinet, widening participation while keeping democratic institutions intact.", "icon": "f-ballot"},
    {"id": "saf_dem_final", "name": "Smuts at the Head", "days": 70, "x": 18, "y": 5, "branch": "political", "path": "democratic", "requires": ["saf_dem_third"], "year": 1939, "modifiers": {"ppPerDay": 0.04}, "reward": {"ideology": "democratic", "spirit": {"id": "saf_spirit_dem", "name": "United Courage", "text": "Allied-minded citizens work under Smuts as a united democratic effort.", "modifiers": {"ppPerDay": 0.03, "stability": 0.02}}}, "text": "Smuts stands at the head of a united democratic war effort, carrying the Union into the Allied cause.", "icon": "f-star"},
    {"id": "saf_fasc_first", "name": "The Ox-Wagon Sentinel", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "fascist", "requires": ["saf_political_crossroads"], "excludes": ["saf_dem_first", "saf_comm_first", "saf_neutral_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"mil": 1}, "text": "The Ossewabrandwag and Greyshirts begin organizing a disciplined Afrikaner movement around Pirow's New Order.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "saf_ev_centenary_trek"}]},
    {"id": "saf_fasc_second", "name": "The Greyshirt March", "days": 35, "x": 21, "y": 3, "branch": "political", "path": "fascist", "requires": ["saf_fasc_first"], "year": 1938, "modifiers": {"milOutput": 0.03, "stability": -0.02}, "reward": {"mil": 1}, "text": "The Greyshirts press for a militarized Afrikaner New Order and sharpen disciplined grassroots formation.", "icon": "f-fist"},
    {"id": "saf_fasc_third", "name": "Pirow's New Order", "days": 35, "x": 20, "y": 4, "branch": "political", "path": "fascist", "requires": ["saf_fasc_second"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"mil": 1}, "text": "Oswald Pirow pushes the New Order outward, promising a disciplined, separate Afrikaner order.", "icon": "f-fist"},
    {"id": "saf_fasc_final", "name": "The New Order Takes Shape", "days": 70, "x": 21, "y": 5, "branch": "political", "path": "fascist", "requires": ["saf_fasc_third"], "year": 1939, "modifiers": {"milOutput": 0.04}, "reward": {"ideology": "fascist", "spirit": {"id": "saf_spirit_fasc", "name": "New Order Discipline", "text": "A disciplined, separate Afrikaner movement takes shape, standing apart from an Allied-aligned Union.", "modifiers": {"milOutput": 0.03, "stability": -0.02}}}, "text": "The New Order crystallizes: a disciplined, separate Afrikaner movement rather than an Allied-aligned Union.", "icon": "f-fist"},
    {"id": "saf_comm_first", "name": "The Mineworkers Unionize", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "communist", "requires": ["saf_political_crossroads"], "excludes": ["saf_dem_first", "saf_fasc_first", "saf_neutral_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "The Communist Party and mineworkers' unions begin organizing the industrial working class.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "saf_ev_rand_strike"}]},
    {"id": "saf_comm_second", "name": "The Communist Party Rises", "days": 35, "x": 24, "y": 3, "branch": "political", "path": "communist", "requires": ["saf_comm_first"], "year": 1938, "modifiers": {"ppPerDay": 0.03, "stability": 0.02}, "reward": {"civ": 1}, "text": "The Communist Party of South Africa organizes workers and spreads its militant political message.", "icon": "f-star"},
    {"id": "saf_comm_third", "name": "The Strike Wave", "days": 35, "x": 23, "y": 4, "branch": "political", "path": "communist", "requires": ["saf_comm_second"], "year": 1939, "modifiers": {"stability": -0.03, "civOutput": 0.03}, "reward": {"civ": 1}, "text": "Mineworkers and industrial workers press for militant action and sharper union demands.", "icon": "f-star"},
    {"id": "saf_comm_final", "name": "The Red Front Holds", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "communist", "requires": ["saf_comm_third"], "year": 1939, "modifiers": {"ppPerDay": 0.04}, "reward": {"ideology": "communist", "spirit": {"id": "saf_spirit_comm", "name": "Mineworker Solidarity", "text": "A working-class political bloc resists both the Allied war effort and the New Order from union halls and party offices.", "modifiers": {"ppPerDay": 0.03, "civOutput": 0.02}}}, "text": "The Red Front holds: a working-class political bloc that resists both the Allied war effort and the New Order.", "icon": "f-star"},
    {"id": "saf_neutral_first", "name": "Hertzog's Neutrality Motion", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["saf_political_crossroads"], "excludes": ["saf_dem_first", "saf_fasc_first", "saf_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "J.B.M. Hertzog's neutrality motion gathers support for keeping the Union out of Britain's war.", "icon": "f-flag"},
    {"id": "saf_neutral_second", "name": "The Purified National Party", "days": 35, "x": 26, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["saf_neutral_first"], "year": 1938, "modifiers": {"stability": 0.02, "ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "D.F. Malan's Purified National Party consolidates Afrikaner republicanism against Britain's war.", "icon": "f-flag"},
    {"id": "saf_neutral_third", "name": "The Afrikaner Republic", "days": 35, "x": 25, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["saf_neutral_second"], "year": 1939, "modifiers": {"stability": -0.02}, "reward": {"civ": 1}, "text": "Afrikaner republicanism presses for a separate, self-governing Union outside Britain's sphere.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "saf_ev_republic_campaign"}]},
    {"id": "saf_neutral_final", "name": "Out of Britain's War", "days": 70, "x": 26, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["saf_neutral_third"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"ideology": "nonaligned", "spirit": {"id": "saf_spirit_neutral", "name": "Afrikaner Sovereignty", "text": "Afrikaner republicanism governs the Union as its own sovereign path, keeping it out of Britain's war.", "modifiers": {"stability": 0.03, "ppPerDay": 0.02}}}, "text": "The Union stays out of Britain's war and asserts Afrikaner republicanism as its own sovereign path.", "icon": "f-flag"},
    {"id": "saf_ind_gold", "name": "Witwatersrand Gold", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["saf_war_vote"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Witwatersrand gold mining expands to fund the war effort and the Union's economy.", "icon": "f-gears"},
    {"id": "saf_ind_ischcor", "name": "ISCOR Steel Works", "days": 35, "x": 29, "y": 2, "branch": "industry", "requires": ["saf_ind_gold"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2, "infra": 1}, "text": "ISCOR steel works at Pretoria ramp up production for the war effort.", "icon": "f-factory", "actions": [{"type": "event", "target": "self", "event": "saf_ev_iscor_expansion"}]},
    {"id": "saf_ind_diamonds", "name": "Kimberley Diamonds", "days": 35, "x": 28, "y": 3, "branch": "industry", "requires": ["saf_ind_ischcor"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 2}, "text": "Kimberley diamond mines sustain exports that support the Union's economy.", "icon": "f-gears"},
    {"id": "saf_ind_coal", "name": "Coal for the Railways", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["saf_ind_diamonds"], "year": 1939, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "Coal output keeps the railway network moving through the war years.", "icon": "f-rail"},
    {"id": "saf_ind_ports", "name": "Durban and Cape Town Ports", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["saf_ind_coal"], "year": 1939, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "Durban and Cape Town ports expand shipping capacity for imports and exports.", "icon": "f-ship"},
    {"id": "saf_ind_rail", "name": "South African Railways", "days": 35, "x": 29, "y": 6, "branch": "industry", "requires": ["saf_ind_ports"], "year": 1940, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "The South African Railways reinforce freight and transport links across the Union.", "icon": "f-rail"},
    {"id": "saf_ind_escom", "name": "ESCOM Electricity", "days": 35, "x": 28, "y": 7, "branch": "industry", "requires": ["saf_ind_rail"], "year": 1940, "modifiers": {"researchSpeed": 0.03}, "reward": {"tech": ["construction_1"], "civ": 1}, "text": "ESCOM electricity extends power to industry and cities across the Union.", "icon": "f-gears"},
    {"id": "saf_ind_munitions", "name": "Defence Ordnance Munitions", "days": 70, "x": 29, "y": 8, "branch": "industry", "requires": ["saf_ind_escom"], "year": 1941, "modifiers": {"milBuild": 0.04}, "reward": {"mil": 3, "tech": ["mt_1"]}, "text": "Defence Ordnance works scale up munitions production for the war effort.", "icon": "f-factory", "actions": [{"type": "event", "target": "self", "event": "saf_ev_armoured_cars"}]}
  ],
};
