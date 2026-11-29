'use strict';

// NZL focus tree (generated from tree-NZL.fixed2.json).
module.exports = {
  tag: "NZL",
  focuses: [
    {
      id: "nzl_labor_government", name: "Government of Labour", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-ballot",
      year: 1936,
      modifiers: { stability: 0.02 },
      text: "Michael Joseph Savage's Labour government holds the premiership toward the war, steering domestic policy toward security of work and social welfare even as the skies darken."
    },
    {
      id: "nzl_social_security", name: "Social Security Expansion", days: 70, x: 0, y: 1, branch: "political",
      icon: "f-house",
      requires: ["nzl_labor_government"],
      year: 1937,
      modifiers: { civOutput: 0.03 },
      text: "The Labour government extends public works, unemployment insurance and pension relief, easing the strain of the depression on households."
    },
    {
      id: "nzl_war_council", name: "War Council", days: 35, x: 0, y: 2, branch: "political",
      actions: [{ type: "event", target: "self", event: "nzl_ev_where_britain_goes" }],
      icon: "f-flag",
      requires: ["nzl_social_security"],
      year: 1939,
      modifiers: { stability: 0.01 },
      text: "A wartime council of ministers is convened to coordinate defence planning with the Commonwealth and the British government."
    },
    {
      id: "nzl_labour_wartime", name: "Fraser Takes the Premiership", days: 35, x: 0, y: 3, branch: "political",
      icon: "f-flag",
      requires: ["nzl_war_council"],
      year: 1940,
      modifiers: { stability: 0.03, manpowerRate: 0.01 },
      text: "After Savage's death in March 1940, Peter Fraser becomes Labour Prime Minister, bringing a firm hand to domestic mobilisation and welfare."
    },
    {
      id: "nzl_home_guard", name: "Home Guard", days: 35, x: 0, y: 4, branch: "political",
      icon: "f-fist",
      requires: ["nzl_labour_wartime"],
      year: 1941,
      modifiers: { manpowerRate: 0.01 },
      text: "Civilian volunteers are organised into the Home Guard to guard against invasion and free regular troops for overseas service."
    },
    {
      id: "nzl_civil_defence", name: "Civil Defence", days: 35, x: 0, y: 5, branch: "political",
      icon: "f-flag",
      requires: ["nzl_home_guard"],
      year: 1942,
      modifiers: { stability: 0.02 },
      text: "Air raid precautions, first-aid networks and blackout discipline are organised across the country."
    },
    {
      id: "nzl_postwar_plan", name: "Post-War Reconstruction Plan", days: 35, x: 0, y: 6, branch: "political",
      icon: "f-star",
      requires: ["nzl_civil_defence"],
      year: 1945,
      modifiers: {  },
      reward: { spirit: {"id": "nzl_postwar_plan_spirit", "name": "Reconstruction Blueprint", "modifiers": {"civOutput": 0.04, "stability": 0.03}, "text": "A rebuilding plan raises civic output and stability."}, civ: 1 },
      text: "The government drafts a blueprint for rebuilding homes, farms and industry after the war, keeping the home front hopeful."
    },
    {
      id: "nzl_farm_production", name: "Farm Production", days: 70, x: 4, y: 0, branch: "economy",
      icon: "f-wheat",
      year: 1936,
      modifiers: { civOutput: 0.03 },
      text: "New Zealand's farms keep feeding the Empire, with wool, dairy and meat shipping out to Britain and the Commonwealth."
    },
    {
      id: "nzl_dairy_industry", name: "Dairy Industry", days: 35, x: 4, y: 1, branch: "economy",
      icon: "f-wheat",
      requires: ["nzl_farm_production"],
      year: 1937,
      modifiers: { civOutput: 0.03, stability: 0.01 },
      text: "Cooperative dairies expand their processing and export capacity, keeping the milk trade flowing through the war."
    },
    {
      id: "nzl_mining", name: "Mining and Minerals", days: 70, x: 4, y: 2, branch: "economy",
      icon: "f-steel",
      requires: ["nzl_dairy_industry"],
      year: 1938,
      modifiers: { civOutput: 0.03, ppPerDay: 0.01 },
      text: "Gold, silver and tungsten mines in the south are expanded to fund the war effort and supply the Commonwealth."
    },
    {
      id: "nzl_railway_network", name: "Railway Network", days: 70, x: 4, y: 3, branch: "economy",
      icon: "f-rail",
      requires: ["nzl_mining"],
      year: 1939,
      modifiers: { civOutput: 0.03 },
      text: "The North Island trunk line is repaired and electrified sections added, moving troops and supplies to the ports."
    },
    {
      id: "nzl_food_exports", name: "Food Exports to Britain", days: 35, x: 4, y: 4, branch: "economy",
      icon: "f-wheat",
      requires: ["nzl_railway_network"],
      year: 1940,
      modifiers: { civOutput: 0.03, stability: 0.01 },
      text: "New Zealand sells its meat, butter, cheese and wool to Britain under bulk contracts, binding the Dominion's farms to the British war economy."
    },
    {
      id: "nzl_war_industry", name: "War Production", days: 70, x: 4, y: 5, branch: "industry",
      icon: "f-factory",
      requires: ["nzl_food_exports"],
      year: 1941,
      modifiers: { milOutput: 0.03 },
      text: "Small arms, ammunition and vehicle plants are established to supply the NZEF and the Commonwealth forces."
    },
    {
      id: "nzl_shipyards", name: "Shipyard Expansion", days: 70, x: 4, y: 6, branch: "industry",
      icon: "f-factory",
      requires: ["nzl_war_industry"],
      year: 1942,
      modifiers: { milOutput: 0.03, ppPerDay: 0.01 },
      text: "New Zealand's shipyards build and repair merchant vessels and naval craft for the sea lanes of the war."
    },
    {
      id: "nzl_rationing", name: "Wartime Rationing", days: 35, x: 4, y: 7, branch: "economy",
      icon: "f-house",
      requires: ["nzl_shipyards"],
      year: 1943,
      modifiers: { stability: 0.02 },
      text: "A rationing board distributes food, fuel and cloth to the home front, keeping supply steady as the war drags on."
    },
    {
      id: "nzl_peak_production", name: "Peak War Production", days: 35, x: 4, y: 8, branch: "industry",
      icon: "f-factory",
      requires: ["nzl_rationing"],
      year: 1944,
      modifiers: { milOutput: 0.03, civOutput: 0.03 },
      text: "Every factory, farm and shipyard works at full tilt, supplying the Allied war machine at record levels."
    },
    {
      id: "nzl_army_expansion", name: "Army Expansion", days: 70, x: 8, y: 0, branch: "army",
      icon: "f-rifle",
      year: 1936,
      modifiers: { manpowerRate: 0.02 },
      text: "The Territorial Force is enlarged across the country, and plans are drawn up for an expeditionary force should war come."
    },
    {
      id: "nzl_infantry_equipment", name: "Infantry Modernisation", days: 70, x: 8, y: 1, branch: "army",
      icon: "f-rifle",
      requires: ["nzl_army_expansion"],
      year: 1937,
      modifiers: { milOutput: 0.03 },
      text: "The NZ infantry standardises on the latest rifles and field equipment, reducing the gaps with the British army."
    },
    {
      id: "nzl_nzef_greece", name: "The Greek Expedition", days: 70, x: 8, y: 2, branch: "army",
      icon: "f-rifle",
      requires: ["nzl_infantry_equipment"],
      year: 1941,
      modifiers: { stability: 0.02 },
      text: "In April 1941 the 2nd New Zealand Division fights in Greece beside British and Australian troops, then falls back under the German onslaught."
    },
    {
      id: "nzl_nzef_crete", name: "Crete and the Desert", days: 70, x: 8, y: 3, branch: "army",
      icon: "f-flag",
      requires: ["nzl_nzef_greece"],
      year: 1941,
      modifiers: { stability: -0.02 },
      text: "Evacuated from Greece, much of the division fights the German airborne assault on Crete in May 1941 before regrouping in Egypt for the desert war."
    },
    {
      id: "nzl_nzef_north_africa", name: "North African Campaign", days: 70, x: 8, y: 4, branch: "army",
      icon: "f-rifle",
      requires: ["nzl_nzef_crete"],
      year: 1942,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "nzl_nzef_north_africa_spirit", "name": "North African Campaign", "modifiers": {"milOutput": 0.04, "trainingTime": -0.04}, "text": "Campaigning in North Africa toughens the NZEF."} },
      text: "The NZEF fights in North Africa, helping to hold the vital supply lines to the Middle East and the Mediterranean."
    },
    {
      id: "nzl_nzef_italy", name: "The Italian Campaign", days: 70, x: 8, y: 5, branch: "army",
      actions: [{ type: "event", target: "self", event: "nzl_ev_division_stays" }],
      icon: "f-rifle",
      requires: ["nzl_nzef_north_africa"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "nzl_nzef_italy_spirit", "name": "Italian Campaign", "modifiers": {"milOutput": 0.04, "manpowerRate": 0.03}, "text": "Fighting up the peninsula builds endurance and manpower."} },
      text: "In 1943 the NZEF lands in Italy and fights up the peninsula, taking the cost of the campaign but holding the line."
    },
    {
      id: "nzl_tank_unit", name: "New Zealand Tank Battalion", days: 70, x: 8, y: 6, branch: "army",
      icon: "f-tank",
      requires: ["nzl_infantry_equipment"],
      year: 1942,
      modifiers: { milOutput: 0.03 },
      text: "A dedicated tank battalion is raised to protect the army's flanks and support its infantry in the field."
    },
    {
      id: "nzl_doctrine", name: "Defensive Doctrine", days: 70, x: 8, y: 7, branch: "army",
      icon: "f-map",
      requires: ["nzl_nzef_greece"],
      year: 1942,
      modifiers: {  },
      reward: { tech: ["doc_plan"] },
      text: "The army adopts a defensive doctrine, emphasising fortifications and the use of the ground to offset any enemy advantage."
    },
    {
      id: "nzl_pacific_defence", name: "Pacific War Preparation", days: 70, x: 8, y: 8, branch: "army",
      icon: "f-flag",
      requires: ["nzl_nzef_italy"],
      year: 1943,
      modifiers: { manpowerRate: 0.01 },
      text: "After Pearl Harbor, New Zealand prepares for war in the Pacific, raising new regiments and planning for the defence of the islands."
    },
    {
      id: "nzl_air_force", name: "Royal New Zealand Air Force", days: 70, x: 12, y: 0, branch: "air",
      icon: "f-plane",
      year: 1936,
      modifiers: { researchSpeed: 0.02 },
      text: "The Royal New Zealand Air Force becomes an independent service in 1937, raising new squadrons to defend the islands and train aircrew for the Empire."
    },
    {
      id: "nzl_airfields", name: "Airfields and Training", days: 70, x: 12, y: 1, branch: "air",
      icon: "f-plane",
      requires: ["nzl_air_force"],
      year: 1937,
      modifiers: { civOutput: 0.02 },
      text: "New airfields are built across the country and pilot training is expanded to keep the RNZAF strong."
    },
    {
      id: "nzl_fighter_squadron", name: "Fighter Squadron Expansion", days: 70, x: 12, y: 2, branch: "air",
      icon: "f-plane",
      requires: ["nzl_airfields"],
      year: 1940,
      modifiers: { milOutput: 0.03 },
      text: "New fighter squadrons are raised to defend the coasts and provide close air support to the army."
    },
    {
      id: "nzl_bomber_force", name: "Bomber Force", days: 70, x: 12, y: 3, branch: "air",
      icon: "f-plane",
      requires: ["nzl_fighter_squadron"],
      year: 1941,
      modifiers: { milOutput: 0.03 },
      text: "A bomber force is raised to strike enemy shipping and installations in the Pacific and the Atlantic."
    },
    {
      id: "nzl_air_defence", name: "Coastal Air Defence", days: 70, x: 12, y: 4, branch: "air",
      icon: "f-plane",
      requires: ["nzl_bomber_force"],
      year: 1942,
      modifiers: {  },
      reward: { tech: ["aa_2"] },
      text: "Anti-aircraft guns and early warning radar are deployed along the coasts to protect the islands."
    },
    {
      id: "nzl_pacific_theatre", name: "Pacific Theatre", days: 70, x: 12, y: 5, branch: "air",
      icon: "f-plane",
      requires: ["nzl_air_defence"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "nzl_pacific_theatre_spirit", "name": "Pacific Commitment", "modifiers": {"milOutput": 0.04, "trainingTime": -0.03}, "text": "Committed Pacific forces remain combat-ready."} },
      text: "New Zealand commits forces and aircraft to the Pacific war, helping to secure the sea lanes to Australia."
    },
    {
      id: "nzl_carrier_force", name: "Contributing to the Pacific Escort", days: 70, x: 16, y: 0, branch: "navy",
      icon: "f-ship",
      requires: ["nzl_air_force"],
      year: 1942,
      modifiers: { milOutput: 0.03 },
      text: "New Zealand's corvettes and escort ships are committed to convoy protection in the Pacific, keeping the sea lanes to Australia open."
    },
    {
      id: "nzl_naval_base", name: "Naval Base Development", days: 70, x: 16, y: 1, branch: "navy",
      icon: "f-ship",
      year: 1936,
      modifiers: { civOutput: 0.03 },
      reward: { infra: 1 },
      text: "Auckland and Wellington are developed as naval bases for the New Zealand Division of the Royal Navy, which becomes the Royal New Zealand Navy in 1941."
    },
    {
      id: "nzl_destroyer", name: "The Cruisers", days: 70, x: 16, y: 2, branch: "navy",
      icon: "f-ship",
      requires: ["nzl_naval_base"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "The cruisers Leander and Achilles form the core of New Zealand's naval force; Achilles fights the Graf Spee at the River Plate in December 1939."
    },
    {
      id: "nzl_submarine", name: "Minesweepers and Launches", days: 70, x: 16, y: 3, branch: "navy",
      icon: "f-ship",
      requires: ["nzl_destroyer"],
      year: 1940,
      modifiers: { milOutput: 0.03 },
      text: "New Zealand builds and crews minesweeping trawlers and Fairmile launches to keep its harbours and coastal waters clear."
    },
    {
      id: "nzl_escort_force", name: "Escort Force", days: 70, x: 16, y: 4, branch: "navy",
      icon: "f-ship",
      requires: ["nzl_submarine"],
      year: 1942,
      modifiers: { milOutput: 0.03 },
      text: "Corvettes and frigates are built to escort convoys through the Pacific and protect the supply lines to the Pacific theatre."
    },
    {
      id: "nzl_pacific_victory", name: "Victory in the Pacific", days: 35, x: 16, y: 5, branch: "navy",
      icon: "f-star",
      requires: ["nzl_escort_force"],
      year: 1945,
      modifiers: {  },
      reward: { spirit: {"id": "nzl_pacific_victory_spirit", "name": "Pacific Victory", "modifiers": {"stability": 0.04, "civOutput": 0.03}, "text": "Victory brings stability and civilian recovery."}, mil: 1 },
      text: "As the Pacific war turns, New Zealand's forces contribute to the final campaigns, and the islands look to the peace that follows."
    },
    {"id": "nzl_political_crossroads", "name": "The Crossroads", "days": 35, "x": 22, "y": 1, "branch": "political", "path": "root", "requires": ["nzl_labor_government"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "The Labour government faces a fork in the road as New Zealand's parties and movements compete for influence.", "icon": "f-eye"},
    {"id": "nzl_dem_first", "name": "The Savage Government", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "democratic", "requires": ["nzl_political_crossroads"], "excludes": ["nzl_fasc_first", "nzl_comm_first", "nzl_alone_first"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Labour under Michael Joseph Savage lays out its programme of welfare reform and social insurance.", "icon": "f-ballot"},
    {"id": "nzl_dem_second", "name": "The Social Security Act", "days": 35, "x": 19, "y": 3, "branch": "political", "path": "democratic", "requires": ["nzl_dem_first"], "year": 1938, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 2}, "text": "The 1938 Social Security Act gives a steady safety net to workers, families and aged New Zealanders.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "nzl_ev_social_security"}]},
    {"id": "nzl_dem_third", "name": "The Fraser Years", "days": 35, "x": 18, "y": 4, "branch": "political", "path": "democratic", "requires": ["nzl_dem_second"], "year": 1939, "modifiers": {"stability": 0.03, "ppPerDay": 0.02}, "reward": {"civ": 2, "infra": 1}, "text": "Peter Fraser takes over as prime minister and the Labour government deepens its social settlement.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "nzl_ev_exchange_crisis"}]},
    {"id": "nzl_dem_final", "name": "The Democratic Settlement", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "democratic", "requires": ["nzl_dem_third"], "year": 1940, "modifiers": {"stability": 0.04}, "reward": {"ideology": "democratic", "spirit": {"id": "nzl_spirit_dem", "name": "Labour Solidarity", "text": "Citizens live in a stable welfare-state democracy, treating the war as a shared public task.", "modifiers": {"stability": 0.03, "ppPerDay": 0.02}}}, "text": "New Zealand becomes a stable, welfare-state democracy that fights the war from a collective base.", "icon": "f-flag"},
    {"id": "nzl_fasc_first", "name": "The Legion Revived", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "fascist", "requires": ["nzl_political_crossroads"], "excludes": ["nzl_dem_first", "nzl_comm_first", "nzl_alone_first"], "year": 1937, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "The New Zealand Legion revives as a nationalist militia of farmers and businessmen against Labour.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "nzl_ev_legion_course"}]},
    {"id": "nzl_fasc_second", "name": "The National Government", "days": 35, "x": 21, "y": 3, "branch": "political", "path": "fascist", "requires": ["nzl_fasc_first"], "year": 1938, "modifiers": {"stability": -0.02, "milOutput": 0.03}, "reward": {"mil": 1}, "text": "Anti-Labour businessmen and farmers build a 'national government' above party lines.", "icon": "f-fist"},
    {"id": "nzl_fasc_third", "name": "The Strong Hand", "days": 35, "x": 20, "y": 4, "branch": "political", "path": "fascist", "requires": ["nzl_fasc_second"], "year": 1939, "modifiers": {"stability": -0.03, "milBuild": 0.03}, "reward": {"mil": 2}, "text": "A disciplined nationalist movement marginalises the Labour party and hardens discipline.", "icon": "f-fist"},
    {"id": "nzl_fasc_final", "name": "The Fascist Dominion", "days": 70, "x": 21, "y": 5, "branch": "political", "path": "fascist", "requires": ["nzl_fasc_third"], "year": 1940, "modifiers": {"milOutput": 0.04, "stability": -0.03}, "reward": {"ideology": "fascist", "spirit": {"id": "nzl_spirit_fasc", "name": "National Vigour", "text": "Citizens move with discipline under a strong leader, putting resources into national purposes.", "modifiers": {"milOutput": 0.03, "trainingTime": 0.02}}}, "text": "A disciplined, nationalist New Zealand mobilises its resources behind a strong leader.", "icon": "f-fist"},
    {"id": "nzl_comm_first", "name": "The Communist Party", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "communist", "requires": ["nzl_political_crossroads"], "excludes": ["nzl_dem_first", "nzl_fasc_first", "nzl_alone_first"], "year": 1937, "modifiers": {"stability": -0.02}, "reward": {"civ": 1}, "text": "The Communist Party of New Zealand grows among workers and the unemployed.", "icon": "f-star"},
    {"id": "nzl_comm_second", "name": "The Unemployed Movement", "days": 35, "x": 24, "y": 3, "branch": "political", "path": "communist", "requires": ["nzl_comm_first"], "year": 1938, "modifiers": {"stability": -0.03, "manpowerRate": 0.02}, "reward": {"civ": 1}, "text": "The unemployed workers' movement organizes strikes and protests against hardship.", "icon": "f-fist"},
    {"id": "nzl_comm_third", "name": "The Watersiders' Union", "days": 35, "x": 23, "y": 4, "branch": "political", "path": "communist", "requires": ["nzl_comm_second"], "year": 1939, "modifiers": {"stability": -0.03, "civOutput": 0.02}, "reward": {"infra": 1}, "text": "The watersiders' union becomes a powerful organised force in the ports and docks.", "icon": "f-ship", "actions": [{"type": "event", "target": "self", "event": "nzl_ev_watersiders"}]},
    {"id": "nzl_comm_final", "name": "The Workers' Republic", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "communist", "requires": ["nzl_comm_third"], "year": 1940, "modifiers": {"stability": -0.04, "manpowerRate": 0.03}, "reward": {"ideology": "communist", "spirit": {"id": "nzl_spirit_comm", "name": "Class Unity", "text": "Workers and leaders push a radical, state-directed economy, building the future from below.", "modifiers": {"manpowerRate": 0.03, "stability": -0.02}}}, "text": "A workers-led New Zealand builds a radical, state-directed economy.", "icon": "f-star"},
    {"id": "nzl_alone_first", "name": "Pacific Isolationism", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["nzl_political_crossroads"], "excludes": ["nzl_dem_first", "nzl_fasc_first", "nzl_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "A dominion that stays out of Britain's wars and keeps the Pacific a quiet zone.", "icon": "f-eye"},
    {"id": "nzl_alone_second", "name": "Independent Foreign Policy", "days": 35, "x": 26, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["nzl_alone_first"], "year": 1938, "modifiers": {"ppPerDay": 0.03, "stability": 0.02}, "reward": {"civ": 1}, "text": "New Zealand pursues its own foreign policy, independent of Britain's alliances.", "icon": "f-flag"},
    {"id": "nzl_alone_third", "name": "Defending the Islands", "days": 35, "x": 25, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["nzl_alone_second"], "year": 1939, "modifiers": {"trainingTime": 0.03, "milOutput": 0.03}, "reward": {"mil": 1}, "text": "The home islands are defended by local forces rather than overseas commitments.", "icon": "f-flag"},
    {"id": "nzl_alone_final", "name": "The Quiet Dominion", "days": 70, "x": 26, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["nzl_alone_third"], "year": 1939, "modifiers": {"stability": 0.03, "milOutput": 0.03}, "reward": {"ideology": "nonaligned", "spirit": {"id": "nzl_spirit_alone", "name": "Pacific Steadiness", "text": "The dominion stays self-reliant, guarding its islands and keeping clear of the great wars.", "modifiers": {"stability": 0.03, "ppPerDay": 0.02}}}, "text": "A self-reliant dominion defends its islands and stays out of the great wars.", "icon": "f-flag"},
    {"id": "nzl_ind_meat", "name": "Refrigerated Trade", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["nzl_labor_government"], "year": 1936, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2, "infra": 1}, "text": "Refrigerated meat and dairy exports to Britain expand the dominion's trade.", "icon": "f-factory"},
    {"id": "nzl_ind_price", "name": "The Guaranteed Price", "days": 35, "x": 29, "y": 2, "branch": "industry", "requires": ["nzl_ind_meat"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "A guaranteed price for dairy farmers stabilises farm incomes and confidence.", "icon": "f-gears", "actions": [{"type": "event", "target": "self", "event": "nzl_ev_guaranteed_price"}]},
    {"id": "nzl_ind_dams", "name": "Waikato Hydroelectric Dams", "days": 70, "x": 28, "y": 3, "branch": "industry", "requires": ["nzl_ind_price"], "year": 1938, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2, "tech": ["construction_1"]}, "text": "Hydroelectric dams on the Waikato River generate cheap power for towns and industry.", "icon": "f-gears"},
    {"id": "nzl_ind_housing", "name": "The State Housing Programme", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["nzl_ind_dams"], "year": 1938, "modifiers": {"civBuild": 0.04}, "reward": {"civ": 2, "infra": 1}, "text": "State housing builds homes for workers and families in the growing cities.", "icon": "f-factory", "actions": [{"type": "event", "target": "self", "event": "nzl_ev_state_houses"}]},
    {"id": "nzl_ind_railways", "name": "Railways Workshops", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["nzl_ind_housing"], "year": 1939, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2, "infra": 1}, "text": "New Zealand Railways workshops repair and build wagons and equipment.", "icon": "f-rail"},
    {"id": "nzl_ind_pine", "name": "Pine Forests and Kinleith", "days": 35, "x": 29, "y": 6, "branch": "industry", "requires": ["nzl_ind_railways"], "year": 1939, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2, "tech": ["tools_1"]}, "text": "Pine forests feed the Kinleith mill, turning timber into building material.", "icon": "f-factory"},
    {"id": "nzl_ind_harbours", "name": "Auckland and Wellington Harbours", "days": 70, "x": 28, "y": 7, "branch": "industry", "requires": ["nzl_ind_pine"], "year": 1940, "modifiers": {"milBuild": 0.03}, "reward": {"infra": 2, "mil": 1}, "text": "Harbour improvements at Auckland and Wellington strengthen shipping and defense.", "icon": "f-ship"},
    {"id": "nzl_ind_smallarms", "name": "Small-Arms and Ammunition Works", "days": 70, "x": 29, "y": 8, "branch": "industry", "requires": ["nzl_ind_harbours"], "year": 1941, "modifiers": {"milBuild": 0.04}, "reward": {"mil": 3, "tech": ["aa_1"]}, "text": "Small-arms and ammunition works supply the armed forces for the long war ahead.", "icon": "f-gears"}
  ],
};
