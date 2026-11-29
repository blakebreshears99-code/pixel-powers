'use strict';

// DEN focus tree (generated from tree-DEN.fixed2.json).
module.exports = {
  tag: "DEN",
  focuses: [
    {
      id: "den_pre_war", name: "Neutral Foundation", days: 70, x: 6, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02 },
      text: "Denmark enters the 1930s as a neutral, prosperous kingdom. The government modernises its institutions and the military while keeping its close ties to Britain and staying out of Europe's widening conflicts."
    },
    {
      id: "den_rearmament", name: "Modern Army", days: 70, x: 0, y: 1, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["den_pre_war"],
      year: 1937,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The Royal Danish Army is reorganised and modernised, with new rifles, artillery and training regiments for the defence of the homeland."
    },
    {
      id: "den_industrial", name: "Industrial Modernisation", days: 70, x: 6, y: 1, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["den_pre_war"],
      year: 1937,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Investment flows into factories, ports and the shipyards of Copenhagen and Aarhus, strengthening the Danish economy for peace and for the possibility of war."
    },
    {
      id: "den_navy", name: "The Danish Navy", days: 70, x: 8, y: 1, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["den_rearmament"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "The Royal Danish Navy is rebuilt with new patrol boats, coastal defence guns and ships for the North Sea and the Baltic coast."
    },
    {
      id: "den_air", name: "The Air Force", days: 70, x: 10, y: 1, branch: "air", path: "air",
      icon: "f-plane",
      requires: ["den_industrial"],
      year: 1938,
      modifiers: { researchSpeed: 0.02 },
      text: "The Royal Danish Air Force expands with fighter, reconnaissance and transport squadrons based at fields around Copenhagen and the coast."
    },
    {
      id: "den_rail", name: "Railway Expansion", days: 70, x: 8, y: 2, branch: "industry", path: "industry",
      icon: "f-rail",
      requires: ["den_industrial"],
      year: 1938,
      modifiers: { ppPerDay: 0.03, civOutput: 0.02 },
      text: "The railway network is extended and modernised, shortening supply lines and moving troops and goods more quickly across the country."
    },
    {
      id: "den_coastal_defence", name: "Coastal Defence", days: 70, x: 0, y: 2, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["den_rearmament"],
      year: 1939,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "Fortresses, observation posts and coastal guns are built along the North Sea and Baltic coasts to deter invasion and protect the ports."
    },
    {
      id: "den_economy", name: "Economic Growth", days: 70, x: 6, y: 2, branch: "economy", path: "economy",
      icon: "f-coin",
      requires: ["den_industrial"],
      year: 1939,
      modifiers: { civOutput: 0.03, ppPerDay: 0.02 },
      text: "The Danish economy grows steadily in the late 1930s, with rising wages, expanding trade and a growing industrial base that will be under strain in the war years."
    },
    {
      id: "den_british_ally", name: "Ties to Britain", days: 70, x: 10, y: 2, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["den_pre_war"],
      year: 1939,
      modifiers: { stability: 0.03 },
      text: "Denmark keeps its close diplomatic ties with Britain, a natural ally in the face of German expansion and a partner for security in the North Sea."
    },
    {
      id: "den_invasion", name: "The German Invasion", days: 35, x: 6, y: 3, branch: "military", path: "military",
      actions: [{ type: "event", target: "self", event: "den_ev_ninth_of_april" }],
      icon: "f-tank",
      requires: ["den_pre_war"],
      year: 1940,
      modifiers: { stability: -0.03, civOutput: -0.02 },
      text: "On 9 April 1940 German forces invade Denmark. The kingdom surrenders within hours, and the German garrison takes over the country."
    },
    {
      id: "den_resistance", name: "Build the Resistance", days: 70, x: 4, y: 4, branch: "political", path: "political",
      icon: "f-fist",
      requires: ["den_invasion"],
      excludes: ["den_collaboration"],
      year: 1941,
      modifiers: { stability: 0.02, manpowerRate: 0.01 },
      text: "A clandestine Danish resistance rises against the occupation, building a network of spies, saboteurs and partisans under the cover of neutral diplomacy."
    },
    {
      id: "den_collaboration", name: "Cooperation with the Germans", days: 70, x: 8, y: 4, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["den_invasion"],
      excludes: ["den_resistance"],
      year: 1941,
      modifiers: { stability: 0.03, civOutput: 0.02 },
      text: "The Danish government cooperates with the occupation authorities, keeping the administration and the economy running under German direction."
    },
    {
      id: "den_garrison", name: "The German Garrison", days: 70, x: 6, y: 5, branch: "political", path: "political",
      icon: "f-crown",
      requires: ["den_invasion"],
      year: 1942,
      modifiers: { stability: -0.02, civOutput: -0.02 },
      text: "The German garrison grows, controlling the ports, the press and the cities. The Danish population lives under the shadow of the occupation."
    },
    {
      id: "den_sabotage", name: "Railway Sabotage", days: 70, x: 4, y: 5, branch: "military", path: "military",
      actions: [{ type: "event", target: "self", event: "den_ev_august_crisis" }],
      icon: "f-rail",
      requires: ["den_resistance"],
      year: 1943,
      modifiers: { milOutput: 0.02, stability: 0.02 },
      text: "Resistance members sabotage railways and communications, disrupting the German supply lines and the movement of troops and resources."
    },
    {
      id: "den_economy_occupied", name: "Economy Under Occupation", days: 70, x: 8, y: 5, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["den_garrison"],
      year: 1942,
      modifiers: { civOutput: -0.02, ppPerDay: -0.02 },
      text: "The Danish economy is run for the occupation. Resources are extracted, prices rise, and the population lives on rationing and the shadows of the garrison."
    },
    {
      id: "den_intelligence", name: "The Intelligence Network", days: 70, x: 2, y: 5, branch: "military", path: "military",
      actions: [{ type: "event", target: "self", event: "den_ev_scuttle_fleet" }],
      icon: "f-radar",
      requires: ["den_resistance"],
      year: 1943,
      modifiers: { researchSpeed: 0.02, stability: 0.02 },
      text: "The resistance builds a network of spies and informants, feeding information to the Allies and planning larger operations against the occupation."
    },
    {
      id: "den_may_arrest", name: "The August Rupture", days: 70, x: 6, y: 6, branch: "political", path: "political",
      icon: "f-speech",
      requires: ["den_garrison"],
      year: 1943,
      modifiers: { stability: -0.03 },
      text: "On 29 August 1943, after a summer of strikes and sabotage, the Germans declare martial law. The Danish government stops working rather than accept their demands, and the navy scuttles its ships."
    },
    {
      id: "den_uprising", name: "The People's Strike", days: 70, x: 4, y: 6, branch: "military", path: "military",
      icon: "f-fist",
      requires: ["den_sabotage"],
      year: 1944,
      modifiers: { manpowerRate: 0.01, stability: 0.03 },
      text: "In the summer of 1944 Copenhagen rises in the People's Strike, and the Freedom Council steps up sabotage and arms the resistance groups for the day of liberation."
    },
    {
      id: "den_air_defence", name: "Air Defence", days: 70, x: 10, y: 6, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["den_air"],
      year: 1944,
      modifiers: { researchSpeed: 0.02, milOutput: 0.02 },
      text: "Anti-air guns and radar are built along the coast and the cities to protect against the growing air raids of the occupation."
    },
    {
      id: "den_homefront", name: "The Home Front", days: 70, x: 8, y: 6, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["den_economy_occupied"],
      year: 1944,
      modifiers: { civOutput: 0.02, popGrowth: -0.01 },
      text: "The home front is organised under the occupation, with rationing, civil defence and a population that lives under the shadow of the garrison."
    },
    {
      id: "den_liberation", name: "The Liberation", days: 35, x: 6, y: 7, branch: "military", path: "military",
      icon: "f-swords",
      requires: ["den_invasion"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "On 5 May 1945 the German forces in Denmark surrender. The resistance comes out into the open, and the country is thrown into a brief period of relief and uncertainty."
    },
    {
      id: "den_purge", name: "The Purge", days: 70, x: 4, y: 7, branch: "political", path: "political",
      icon: "f-speech",
      requires: ["den_liberation"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "After the liberation, the new government investigates and purges collaborators from the civil service, the military and the press, in a rapid and sometimes uneven cleanup."
    },
    {
      id: "den_rebuild", name: "Rebuild Denmark", days: 70, x: 8, y: 7, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["den_liberation"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war Denmark turns to rebuilding the railways, ports and cities damaged by the occupation, preparing for a long recovery and a new era."
    },
    {
      id: "den_welfare", name: "The Welfare State", days: 70, x: 10, y: 7, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["den_rebuild"],
      year: 1945,
      modifiers: { popGrowth: 0.01, stability: 0.03 },
      text: "Denmark moves toward the modern welfare state, with social security, public housing and a strong labour movement, laying the foundations of the post-war Danish economy."
    },
    {"id": "den_political_crossroads", "name": "The Crossroads of 1937", "days": 35, "x": 16, "y": 1, "branch": "political", "requires": ["den_pre_war"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Denmark's parliamentary settlement holds, and the country stands at a crossroads of political paths as the storm clouds gather over Europe.", "icon": "f-flag"},
    {"id": "den_dem_first", "name": "The Kanslergade Compromise", "days": 35, "x": 12, "y": 2, "branch": "political", "path": "democratic", "requires": ["den_political_crossroads"], "excludes": ["den_fasc_first", "den_comm_first", "den_king_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Stauning's Social Democrat-Radical coalition consolidates the Kanslergade compromise and defends parliamentary government against extremist pressure.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "den_ev_kanslergade"}]},
    {"id": "den_dem_second", "name": "Parliamentary Defence League", "days": 35, "x": 13, "y": 3, "branch": "political", "path": "democratic", "requires": ["den_dem_first"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "Parliamentary institutions and civic associations are reinforced, keeping elections free and the state calm under external pressure.", "icon": "f-flag"},
    {"id": "den_dem_third", "name": "Social Democrat Land Reform", "days": 35, "x": 12, "y": 4, "branch": "political", "path": "democratic", "requires": ["den_dem_second"], "year": 1939, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1}, "text": "Land reform and agricultural support strengthen the rural vote and stabilise the democratic coalition ahead of the war.", "icon": "f-ballot"},
    {"id": "den_dem_final", "name": "The Parliamentary Settlement", "days": 70, "x": 13, "y": 5, "branch": "political", "path": "democratic", "requires": ["den_dem_third"], "year": 1939, "modifiers": {"ppPerDay": 0.04}, "reward": {"ideology": "democratic", "spirit": {"id": "den_spirit_democracy", "name": "Kanslergade Spirit", "text": "Parliamentary parties keep office through debate, trusting the settlement and civic routines of the war years.", "modifiers": {"stability": 0.02}}}, "text": "The democratic settlement endures, granting a lasting spirit of stable parliamentary government and civic trust during the war years.", "icon": "f-ballot"},
    {"id": "den_fasc_first", "name": "The DNSAP Rally", "days": 35, "x": 14, "y": 2, "branch": "political", "path": "fascist", "requires": ["den_political_crossroads"], "excludes": ["den_dem_first", "den_comm_first", "den_king_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"mil": 1}, "text": "Fritz Clausen's DNSAP courts the farm vote and the south Jutland Germans, promising order against the parliamentary parties.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "den_ev_uniform_ban"}]},
    {"id": "den_fasc_second", "name": "The Farmers' Bondepartiet Bloc", "days": 35, "x": 15, "y": 3, "branch": "political", "path": "fascist", "requires": ["den_fasc_first"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"civ": 1}, "text": "The farmers' Bondepartiet aligns with the DNSAP, promising a disciplined agrarian state and tighter control of rural life.", "icon": "f-flag"},
    {"id": "den_fasc_third", "name": "Schalburg's Volunteers", "days": 35, "x": 14, "y": 4, "branch": "political", "path": "fascist", "requires": ["den_fasc_second"], "year": 1939, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 1}, "text": "Christian Frederik von Schalburg gathers young activists into a disciplined volunteer corps loyal to the movement.", "icon": "f-fist"},
    {"id": "den_fasc_final", "name": "The National Socialist State", "days": 70, "x": 15, "y": 5, "branch": "political", "path": "fascist", "requires": ["den_fasc_third"], "year": 1940, "modifiers": {"milOutput": 0.04}, "reward": {"ideology": "fascist", "spirit": {"id": "den_spirit_dnsap", "name": "National Solidarity", "text": "One party holds power, and public life bends toward a state built around its authority.", "modifiers": {"ppPerDay": 0.03}}}, "text": "The DNSAP takes power and remakes Denmark as a one-party state.", "icon": "f-fist"},
    {"id": "den_comm_first", "name": "The Communist Party", "days": 35, "x": 17, "y": 2, "branch": "political", "path": "communist", "requires": ["den_political_crossroads"], "excludes": ["den_dem_first", "den_fasc_first", "den_king_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Aksel Larsen's Communist Party of Denmark organises workers and spreads revolutionary ideas in the ports and factories.", "icon": "f-star"},
    {"id": "den_comm_second", "name": "Dockworkers' Unrest", "days": 35, "x": 18, "y": 3, "branch": "political", "path": "communist", "requires": ["den_comm_first"], "year": 1938, "modifiers": {"manpowerRate": 0.03}, "reward": {"mil": 1}, "text": "Dockworkers and labour unrest disrupt the ports, mobilising mass labour and weakening the state's economic control.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "den_ev_harbour_strike"}]},
    {"id": "den_comm_third", "name": "Labour Solidarity Front", "days": 35, "x": 17, "y": 4, "branch": "political", "path": "communist", "requires": ["den_comm_second"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"civ": 2}, "text": "A labour solidarity front unites workers and smallholders, building popular organisation ahead of the war.", "icon": "f-star"},
    {"id": "den_comm_final", "name": "The Workers' State", "days": 70, "x": 18, "y": 5, "branch": "political", "path": "communist", "requires": ["den_comm_third"], "year": 1940, "modifiers": {"civOutput": 0.04}, "reward": {"ideology": "communist", "spirit": {"id": "den_spirit_labor", "name": "Labour Solidarity", "text": "Communist organizers mobilize labour, and workers channel production toward the state's goals.", "modifiers": {"civOutput": 0.02}}}, "text": "The communist path holds power, granting a lasting spirit of labour solidarity and productive mobilisation during the war years.", "icon": "f-star"},
    {"id": "den_king_first", "name": "Christian X's Neutrality", "days": 35, "x": 19, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["den_political_crossroads"], "excludes": ["den_dem_first", "den_fasc_first", "den_comm_first"], "year": 1937, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "King Christian X commits Denmark to strict neutrality, refusing alliance and keeping the realm out of the European storm.", "icon": "f-crown"},
    {"id": "den_king_second", "name": "The Non-Aggression Treaty", "days": 35, "x": 20, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["den_king_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "Denmark signs a non-aggression treaty with Germany (1939), the only Nordic country to accept Berlin's offer.", "icon": "f-crown"},
    {"id": "den_king_third", "name": "Cautious Cooperation", "days": 35, "x": 19, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["den_king_second"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Cautious cooperation with neighbouring states keeps Denmark neutral while preserving trade and diplomatic openings.", "icon": "f-flag"},
    {"id": "den_king_final", "name": "The Neutral Realm", "days": 70, "x": 20, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["den_king_third"], "year": 1940, "modifiers": {"stability": 0.04}, "reward": {"ideology": "nonaligned", "spirit": {"id": "den_spirit_neutrality", "name": "Steadfast Neutrality", "text": "The nonaligned path holds, and cautious statecraft shapes the war years.", "modifiers": {"stability": 0.02}}}, "text": "The non-aligned path holds, granting a lasting spirit of steadfast neutrality and cautious statecraft during the war years.", "icon": "f-crown"},
    {"id": "den_ind_bacon", "name": "Bacon and Dairy Exports", "days": 35, "x": 22, "y": 1, "branch": "industry", "requires": ["den_pre_war"], "year": 1936, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Bacon and dairy exports to Britain expand Denmark's rural economy and entrench its position as a major food supplier.", "icon": "f-factory"},
    {"id": "den_ind_coop", "name": "The Cooperative Movement", "days": 35, "x": 23, "y": 2, "branch": "industry", "requires": ["den_ind_bacon"], "year": 1937, "modifiers": {"civBuild": 0.03}, "reward": {"civ": 2}, "text": "The cooperative movement organises farmers and consumers, strengthening collective ownership and rural resilience.", "icon": "f-gears"},
    {"id": "den_ind_shipyards", "name": "Burmeister & Wain Shipyards", "days": 70, "x": 22, "y": 3, "branch": "industry", "requires": ["den_ind_coop"], "year": 1938, "modifiers": {"milBuild": 0.04}, "reward": {"mil": 2, "tech": ["construction_1"]}, "text": "Burmeister & Wain expands shipbuilding capacity, laying the groundwork for the merchant fleet and naval expansion.", "icon": "f-ship", "actions": [{"type": "event", "target": "self", "event": "den_ev_bw_orders"}]},
    {"id": "den_ind_fleet", "name": "The Merchant Fleet", "days": 35, "x": 23, "y": 4, "branch": "industry", "requires": ["den_ind_shipyards"], "year": 1939, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "The merchant fleet grows, carrying Danish food, fish and coal across the North Sea and the Baltic.", "icon": "f-ship"},
    {"id": "den_ind_cement", "name": "F.L. Smidth Cement", "days": 35, "x": 22, "y": 5, "branch": "industry", "requires": ["den_ind_fleet"], "year": 1939, "modifiers": {"civBuild": 0.04}, "reward": {"infra": 2}, "text": "F.L. Smidth cement production expands, improving construction capacity for ports, bridges and rail infrastructure.", "icon": "f-factory"},
    {"id": "den_ind_belt", "name": "Great Belt Ferries and Railways", "days": 70, "x": 23, "y": 6, "branch": "industry", "requires": ["den_ind_cement"], "year": 1940, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 3}, "text": "Great Belt ferries and railway links bind the islands together, boosting national infrastructure and transit.", "icon": "f-rail"},
    {"id": "den_ind_wind", "name": "Wind and Peat Power", "days": 35, "x": 22, "y": 7, "branch": "industry", "requires": ["den_ind_belt"], "year": 1940, "modifiers": {"researchSpeed": 0.03}, "reward": {"tech": ["synth_fuel"]}, "text": "Wind and peat power plants diversify Denmark's energy supply, enabling synthetic fuel production and cheaper domestic energy.", "icon": "f-gears"},
    {"id": "den_ind_fish", "name": "Fish Processing and Cold Storage", "days": 35, "x": 23, "y": 8, "branch": "industry", "requires": ["den_ind_wind"], "year": 1941, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Fish processing and cold-storage plants modernise the fishing industry, turning the catch into exportable food.", "icon": "f-factory"},
    {"id": "den_army_defence_act", "name": "The 1937 Defence Act", "days": 35, "x": 25, "y": 1, "branch": "army", "path": "army", "requires": ["den_rearmament"], "year": 1937, "modifiers": {"manpowerRate": 0.02}, "reward": {"mil": 1}, "text": "The 1937 Defence Act modestly reorganises the two divisions and the small corps, raising manpower recruitment.", "icon": "f-star"},
    {"id": "den_army_madsen_mg", "name": "Madsen Machine Guns", "days": 70, "x": 25, "y": 2, "branch": "army", "path": "army", "requires": ["den_army_defence_act"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "Infantry battalions equip with Madsen machine guns produced in Copenhagen to strengthen defence firepower.", "icon": "f-fist"},
    {"id": "den_army_madsen_cannon", "name": "Madsen 20 mm Cannons", "days": 70, "x": 25, "y": 3, "branch": "army", "path": "army", "requires": ["den_army_madsen_mg"], "year": 1939, "modifiers": {"milBuild": 0.03}, "reward": {"tech": ["aa_1"], "mil": 1}, "text": "Copenhagen-built 20 mm Madsen cannons are fielded as anti-tank and anti-aircraft guns.", "icon": "f-star"},
    {"id": "den_army_jutland_division", "name": "Jutland Border Division", "days": 70, "x": 25, "y": 4, "branch": "army", "path": "army", "requires": ["den_army_madsen_cannon"], "year": 1940, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 2}, "text": "The Jutland division is reinforced along the southern border with Germany to guard the frontier.", "icon": "f-flag"},
    {"id": "den_army_zealand_division", "name": "The Zealand Division", "days": 70, "x": 25, "y": 5, "branch": "army", "path": "army", "requires": ["den_army_jutland_division"], "year": 1940, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "The Zealand division is strengthened to guard Copenhagen and its surrounding area.", "icon": "f-flag"},
    {"id": "den_navy_dockyard", "name": "Copenhagen Naval Dockyard", "days": 70, "x": 27, "y": 1, "branch": "navy", "path": "navy", "requires": ["den_navy"], "year": 1937, "modifiers": {"milBuild": 0.03}, "reward": {"infra": 2}, "text": "The Naval Dockyard (Orlogsværftet) in Copenhagen expands shipbuilding and repair capacity for the small fleet.", "icon": "f-factory"},
    {"id": "den_navy_niels_juel", "name": "Refitting the Niels Juel", "days": 35, "x": 27, "y": 2, "branch": "navy", "path": "navy", "requires": ["den_navy_dockyard"], "year": 1938, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 2}, "text": "The coastal defence ship Niels Juel (1923) is maintained and modernised for coastal defence duty.", "icon": "f-ship"},
    {"id": "den_navy_dragen", "name": "Dragen Torpedo Boats", "days": 70, "x": 27, "y": 3, "branch": "navy", "path": "navy", "requires": ["den_navy_niels_juel"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "Dragen-class torpedo boats built around 1930 are kept ready to patrol and disrupt shipping in the straits.", "icon": "f-ship"},
    {"id": "den_navy_minelayers", "name": "Minelayers for the Straits", "days": 70, "x": 27, "y": 4, "branch": "navy", "path": "navy", "requires": ["den_navy_dragen"], "year": 1940, "modifiers": {"milBuild": 0.02}, "reward": {"mil": 1}, "text": "Minelayers are prepared to close the Danish straits and protect the approaches to Copenhagen.", "icon": "f-ship"},
    {"id": "den_navy_sea_forts", "name": "Copenhagen Sea Forts", "days": 35, "x": 27, "y": 5, "branch": "navy", "path": "navy", "requires": ["den_navy_minelayers"], "year": 1940, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "The sea forts guarding Copenhagen are reinforced to defend the capital against a naval threat.", "icon": "f-flag"},
    {"id": "den_dip_neutrality", "name": "Munch Neutrality Policy", "days": 35, "x": 29, "y": 1, "branch": "diplomacy", "path": "diplomacy", "requires": ["den_pre_war"], "year": 1936, "modifiers": {"stability": 0.03}, "reward": {"civ": 2}, "text": "Foreign minister P. Munch pursues a policy of strict neutrality with a small defence budget.", "icon": "f-ballot"},
    {"id": "den_dip_britain", "name": "Bacon and Butter Trade", "days": 35, "x": 29, "y": 2, "branch": "diplomacy", "path": "diplomacy", "requires": ["den_dip_neutrality"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 3}, "text": "Trade with Britain is sustained through exports of bacon and butter to a key market.", "icon": "f-gears", "actions": [{"type": "event", "target": "self", "event": "den_ev_bacon_quota"}]},
    {"id": "den_dip_nordic", "name": "Nordic Neutrality Rules", "days": 35, "x": 29, "y": 3, "branch": "diplomacy", "path": "diplomacy", "requires": ["den_dip_britain"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 1, "mil": 1}, "text": "Denmark coordinates with the other Nordic states on common rules of neutrality in 1938.", "icon": "f-ballot"},
    {"id": "den_dip_schleswig", "name": "Schleswig Border Question", "days": 35, "x": 29, "y": 4, "branch": "diplomacy", "path": "diplomacy", "requires": ["den_dip_nordic"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "The border with Germany, fixed by the 1920 Schleswig plebiscites, is monitored and defended diplomatically.", "icon": "f-eye"},
    {"id": "den_dip_germany_pact", "name": "Pact with Germany", "days": 35, "x": 29, "y": 5, "branch": "diplomacy", "path": "diplomacy", "requires": ["den_dip_schleswig"], "year": 1939, "modifiers": {"stability": 0.02, "ppPerDay": 0.02}, "reward": {"civ": 1, "mil": 1}, "text": "On 31 May 1939 Denmark signs a non-aggression pact with Germany, the only Nordic state to do so.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "den_ev_german_pact_offer"}]}
  ],
};
