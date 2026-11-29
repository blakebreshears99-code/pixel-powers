'use strict';

// ALB focus tree (generated from tree-ALB.fixed2.json).
module.exports = {
  tag: "ALB",
  focuses: [
    {
      id: "alb_pre_war", name: "The Kingdom of Albania", days: 70, x: 8, y: 0, branch: "political",
      icon: "f-crown",
      year: 1936,
      modifiers: { stability: 0.02, manpowerRate: 0.01 },
      text: "Albania enters the 1930s as a young kingdom, the first Albanian state since the Ottoman era ended. King Zog I rules from Tirana, the army is small and untrained, and the country's fate is increasingly shaped by the great powers that circle it, especially its neighbour Italy."
    },
    {
      id: "alb_italian_alliance", name: "The Italian Alliance", days: 70, x: 0, y: 1, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["alb_pre_war"],
      year: 1936,
      modifiers: { ppPerDay: 0.02, stability: 0.02 },
      text: "Albania signs a treaty of friendship with Italy, accepting Italian economic and military aid in exchange for political closeness. The deal brings money and equipment, but it binds the small kingdom to the fortunes of Rome."
    },
    {
      id: "alb_army", name: "The Albanian Army", days: 70, x: 4, y: 1, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["alb_pre_war"],
      year: 1936,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The small army is rebuilt, with new barracks, rifles and an officer corps trained in the Italian manner, preparing the country for the possibility that the war in Europe will reach its shores."
    },
    {
      id: "alb_industry", name: "Industrialisation", days: 70, x: 12, y: 1, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["alb_pre_war"],
      year: 1937,
      modifiers: { civOutput: 0.03, milOutput: 0.01 },
      text: "Factories for steel, cement and light industry are built in Tirana and the port cities, beginning a long process of industrialisation that is slow but steady in the small country."
    },
    {
      id: "alb_coast", name: "Defend the Coast", days: 70, x: 10, y: 2, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["alb_army"],
      year: 1938,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "Fortifications and observation posts are built along the Adriatic coastline, protecting the ports of Shkodër and the south against the Italian navy and the growing submarine threat."
    },
    {
      id: "alb_railways", name: "The Road Network", days: 70, x: 14, y: 2, branch: "industry", path: "industry",
      icon: "f-rail",
      requires: ["alb_industry"],
      year: 1938,
      modifiers: { ppPerDay: 0.03, civOutput: 0.02 },
      text: "Roads are cut through the interior, linking the ports to the cities and the mines, in a mountainous country that still has no railway."
    },
    {
      id: "alb_italian_invasion", name: "The Italian Invasion", days: 35, x: 0, y: 2, branch: "military", path: "military",
      actions: [{ type: "event", target: "self", event: "alb_ev_italian_ultimatum" }],
      icon: "f-swords",
      requires: ["alb_pre_war"],
      year: 1939,
      modifiers: { stability: -0.03, manpowerRate: 0.01 },
      text: "In April 1939 Italy invades Albania. King Zog flees to Greece, the small army is broken, and Victor Emmanuel III takes the Albanian crown. The occupation begins."
    },
    {
      id: "alb_puppet_regime", name: "The Puppet Regime", days: 70, x: 4, y: 2, branch: "political", path: "political",
      icon: "f-crown",
      requires: ["alb_italian_invasion"],
      year: 1939,
      modifiers: { stability: -0.02, civOutput: -0.02 },
      text: "The Italian-appointed government takes power in Tirana, enforcing Italian economic policy and the will of Rome. The regime is unpopular, and the country lives under a foreign flag for the rest of the war."
    },
    {
      id: "alb_education", name: "Schools and Universities", days: 70, x: 4, y: 3, branch: "political", path: "political",
      icon: "f-book",
      requires: ["alb_pre_war"],
      year: 1939,
      modifiers: { popGrowth: 0.01, stability: 0.02 },
      text: "The state builds schools and universities in the cities, creating a class of educated Albanians who will shape the politics and the economy of the next generation."
    },
    {
      id: "alb_steel", name: "Mines for Italy", days: 70, x: 12, y: 3, branch: "economy", path: "economy",
      icon: "f-steel",
      requires: ["alb_industry"],
      year: 1940,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Italian companies develop Albania's chrome, copper and oil for export to Italy. The country gains mines and roads, but the wealth flows to Rome."
    },
    {
      id: "alb_german_occupation", name: "The German Occupation", days: 35, x: 0, y: 3, branch: "military", path: "military",
      icon: "f-swords",
      requires: ["alb_puppet_regime"],
      year: 1941,
      modifiers: { stability: -0.03, milOutput: 0.02 },
      text: "In September 1943 Italy surrenders, and German troops pour into Albania to take its place. The country now lives under German occupation and a collaborating government in Tirana."
    },
    {
      id: "alb_wartime_economy", name: "The Wartime Economy", days: 70, x: 14, y: 3, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["alb_puppet_regime"],
      year: 1941,
      modifiers: { milOutput: 0.03, civOutput: -0.02, ppPerDay: 0.02 },
      text: "The economy is reorganised under the war and the occupation. Factories run on full shift, resources are directed to the occupiers, and the population lives under the shadow of the war effort."
    },
    {
      id: "alb_partisans", name: "The Partisans", days: 70, x: 4, y: 4, branch: "army", path: "army",
      actions: [{ type: "event", target: "self", event: "alb_ev_mukje" }],
      icon: "f-swords",
      requires: ["alb_german_occupation"],
      year: 1943,
      modifiers: { manpowerRate: 0.02, trainingTime: -0.02, milOutput: 0.02 },
      text: "From 1942 the Communist Party, led by Enver Hoxha, wages a guerrilla war in the mountains against the occupiers, and the resistance becomes the most important political force in the country."
    },
    {
      id: "alb_home_front", name: "The Home Front", days: 70, x: 2, y: 4, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["alb_wartime_economy"],
      year: 1943,
      modifiers: { civOutput: 0.02, popGrowth: -0.01 },
      text: "The home front is organised under the occupation, with rationing, civil defence and a population that lives under the shadow of the war and the long hours of the forced labour."
    },
    {
      id: "alb_liberation", name: "The Liberation", days: 35, x: 8, y: 4, branch: "military", path: "military",
      icon: "f-dove",
      requires: ["alb_partisans"],
      year: 1944,
      modifiers: { stability: 0.03 },
      text: "In November 1944 the partisans enter Tirana as the Germans withdraw from the Balkans. Albania is free of the occupiers, but it is a land of ruins, and the partisans will decide who rules it."
    },
    {
      id: "alb_navy", name: "The Albanian Navy", days: 70, x: 0, y: 4, branch: "military", path: "military",
      icon: "f-ship",
      requires: ["alb_coast", "alb_liberation"],
      year: 1944,
      modifiers: { milOutput: 0.02 },
      text: "The navy is reconstituted with small patrol vessels and coastal craft, to protect the ports and the coastline in the new era."
    },
    {
      id: "alb_air_defence", name: "Air Defence", days: 70, x: 12, y: 4, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["alb_army"],
      year: 1944,
      modifiers: { researchSpeed: 0.02, milOutput: 0.02 },
      text: "Anti-air guns and observation posts are built across the country to protect against the growing threat from the air, and the new government takes steps to rebuild the armed forces."
    },
    {
      id: "alb_rebuild", name: "Rebuild Albania", days: 70, x: 12, y: 5, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["alb_liberation"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war, Albania turns to rebuilding the cities, railways and industries, preparing for a long recovery and a new era as a free nation."
    },
    {
      id: "alb_coup", name: "The New Government", days: 70, x: 4, y: 5, branch: "political", path: "political",
      icon: "f-crown",
      requires: ["alb_partisans"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "The Communist Party, which has led the resistance, takes power in the new government. The country chooses a new path, and the era of the kingdom is over."
    },
    {
      id: "alb_diplomacy", name: "The Diplomacy of the New Era", days: 70, x: 8, y: 5, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["alb_liberation"],
      year: 1945,
      modifiers: { ppPerDay: 0.02, stability: 0.02 },
      text: "Albania works to secure its place in the post-war world, negotiating with the great powers for the future of the country and the region."
    },
    {
      id: "alb_education2", name: "Communist Education", days: 70, x: 0, y: 5, branch: "political", path: "political",
      icon: "f-book",
      requires: ["alb_coup"],
      year: 1945,
      modifiers: { manpowerRate: 0.02, stability: 0.02 },
      text: "The new government expands schools and universities along communist lines, creating a new class of Albanians who will shape the politics and the economy of the next generation."
    },
    {
      id: "alb_military_modern", name: "Modernise the Forces", days: 70, x: 14, y: 5, branch: "army", path: "army",
      icon: "f-tank",
      requires: ["alb_army"],
      year: 1945,
      modifiers: { milOutput: 0.02, trainingTime: -0.02 },
      text: "The new army is rebuilt, with new equipment, trained officers and a professional officer corps, preparing for the possibility of a new war in Europe."
    },
    {
      id: "alb_allied_victory", name: "The Allied Victory", days: 70, x: 8, y: 6, branch: "diplomacy", path: "diplomacy",
      icon: "f-dove",
      requires: ["alb_liberation"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "With the Axis defeated in Europe and the Pacific, the pressure on Albania eases, and the country turns its attention to the post-war order and its place in the new world."
    },
    {
      id: "alb_election", name: "The New Constitution", days: 70, x: 4, y: 6, branch: "political", path: "political",
      icon: "f-ballot",
      requires: ["alb_coup"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "The new government writes a new constitution for Albania, establishing the country as a republic and the basis for the political life of the next generation."
    },
    {
      id: "alb_future", name: "The Future of Albania", days: 70, x: 8, y: 7, branch: "political", path: "political",
      icon: "f-flag",
      requires: ["alb_allied_victory"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "Albania looks to the future as a small state on the edge of the Mediterranean, ruled by the Communist Party under Enver Hoxha."
    },
    {"id": "alb_political_crossroads", "name": "The Crossroads of Albania", "days": 35, "x": 20, "y": 1, "branch": "political", "requires": ["alb_pre_war"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Albanian statehood stands at a turning point in 1937 as the monarchy weighs Italian alignment, Yugoslav pressure and internal reform.", "icon": "f-flag"},
    {"id": "alb_zog_first", "name": "The Balance of the Hills", "days": 35, "x": 16, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["alb_political_crossroads"], "excludes": ["alb_fasc_first", "alb_dem_first", "alb_comm_first"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "King Zog I steers Albania between Italian and Yugoslav pressures while keeping the state formally non-aligned.", "icon": "f-crown"},
    {"id": "alb_zog_second", "name": "The British-Trained Gendarmerie", "days": 35, "x": 17, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["alb_zog_first"], "year": 1938, "modifiers": {"milBuild": 0.02}, "reward": {"mil": 1}, "text": "British officers train the gendarmerie, giving the monarchy a professional loyal garrison against internal unrest.", "icon": "f-flag"},
    {"id": "alb_zog_third", "name": "The Fier Uprising", "days": 35, "x": 16, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["alb_zog_second"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "The 1937 revolt at Fier in the south is put down, and Zog's government reasserts its authority over the provinces.", "icon": "f-eye", "actions": [{"type": "event", "target": "self", "event": "alb_ev_after_fier"}]},
    {"id": "alb_zog_final", "name": "The King's Stand", "days": 70, "x": 17, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["alb_zog_third"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"ideology": "nonaligned", "spirit": {"id": "alb_spirit_zog", "name": "Loyal Monarchy", "text": "The monarchy holds a non-aligned course, and loyalty keeps the country's independence steady.", "modifiers": {"stability": 0.03}}}, "text": "Albania holds its non-aligned course between Italy and the powers, preserving the monarchy's independence.", "icon": "f-crown"},
    {"id": "alb_fasc_first", "name": "The Roman Road", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "fascist", "requires": ["alb_political_crossroads"], "excludes": ["alb_zog_first", "alb_dem_first", "alb_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Albania deepens its political union with Italy, aligning its foreign posture with the fascist axis.", "icon": "f-fist"},
    {"id": "alb_fasc_second", "name": "The Albanian Fascist Party", "days": 35, "x": 19, "y": 3, "branch": "political", "path": "fascist", "requires": ["alb_fasc_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "The Albanian Fascist Party organizes support for closer Italian collaboration across the country.", "icon": "f-fist"},
    {"id": "alb_fasc_third", "name": "The Verlaci Circle", "days": 35, "x": 18, "y": 4, "branch": "political", "path": "fascist", "requires": ["alb_fasc_second"], "year": 1939, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Shefqet Verlaci's circle pushes fascist reforms and closer Italian control over Albanian affairs.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "alb_ev_verlaci"}]},
    {"id": "alb_fasc_final", "name": "The Fascist Pact", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "fascist", "requires": ["alb_fasc_third"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"ideology": "fascist", "spirit": {"id": "alb_spirit_fasc", "name": "Roman Order", "text": "The regime bends to Italy, trading independence for order and outside support.", "modifiers": {"milOutput": 0.03}}}, "text": "Albania completes its fascist alignment with Italy, trading independence for order and support.", "icon": "f-fist"},
    {"id": "alb_dem_first", "name": "The Noli Tradition", "days": 35, "x": 21, "y": 2, "branch": "political", "path": "democratic", "requires": ["alb_political_crossroads"], "excludes": ["alb_zog_first", "alb_fasc_first", "alb_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Fan Noli's reformist tradition resurfaces, calling for constitutional government in place of the monarchy.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "alb_ev_noli_return"}]},
    {"id": "alb_dem_second", "name": "The Exiled Opposition", "days": 35, "x": 22, "y": 3, "branch": "political", "path": "democratic", "requires": ["alb_dem_first"], "year": 1938, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "The exiled liberal opposition organizes abroad, preparing a constitutional challenge against Zog.", "icon": "f-eye"},
    {"id": "alb_dem_third", "name": "A Constitutional Parliament", "days": 35, "x": 21, "y": 4, "branch": "political", "path": "democratic", "requires": ["alb_dem_second"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "A constitutional parliament convenes, giving the liberal opposition legal standing within the state.", "icon": "f-ballot"},
    {"id": "alb_dem_final", "name": "The Republican Charter", "days": 70, "x": 22, "y": 5, "branch": "political", "path": "democratic", "requires": ["alb_dem_third"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"ideology": "democratic", "spirit": {"id": "alb_spirit_dem", "name": "Liberal Reform", "text": "Parliament and reform sit at the center of government, while citizens press for a democratic order.", "modifiers": {"civOutput": 0.03}}}, "text": "Albania takes a democratic course, with parliament and reform at the center of governance.", "icon": "f-ballot"},
    {"id": "alb_comm_first", "name": "The Korce and Shkoder Circles", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "communist", "requires": ["alb_political_crossroads"], "excludes": ["alb_zog_first", "alb_fasc_first", "alb_dem_first"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Communist groups in Korce and Shkoder organize a clandestine movement for the working class.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "alb_ev_communist_groups"}]},
    {"id": "alb_comm_second", "name": "The Enver Hoxha Network", "days": 35, "x": 24, "y": 3, "branch": "political", "path": "communist", "requires": ["alb_comm_first"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Enver Hoxha builds the communist network, linking rural and urban cells across the country.", "icon": "f-star"},
    {"id": "alb_comm_third", "name": "The Party in Formation", "days": 35, "x": 23, "y": 4, "branch": "political", "path": "communist", "requires": ["alb_comm_second"], "year": 1940, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "The communist movement consolidates into a disciplined party ahead of open founding.", "icon": "f-star"},
    {"id": "alb_comm_final", "name": "The Communist Party of Albania", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "communist", "requires": ["alb_comm_third"], "year": 1941, "modifiers": {"ppPerDay": 0.03}, "reward": {"ideology": "communist", "spirit": {"id": "alb_spirit_comm", "name": "Workers' Uprising", "text": "Party cells organise in the towns and the hills, and workers look to the party for a new order.", "modifiers": {"ppPerDay": 0.04}}}, "text": "The Communist Party of Albania is founded in 1941, anchoring the country's new alignment.", "icon": "f-star"},
    {"id": "alb_ind_oil", "name": "The Kucova Oil Field", "days": 35, "x": 26, "y": 1, "branch": "industry", "requires": ["alb_pre_war"], "year": 1936, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "The Kucova oil field is developed, giving Albania early fuel for industry and transport.", "icon": "f-gears", "actions": [{"type": "event", "target": "self", "event": "alb_ev_kucova_concession"}]},
    {"id": "alb_ind_bitumen", "name": "The Selenica Bitumen Mines", "days": 35, "x": 27, "y": 2, "branch": "industry", "requires": ["alb_ind_oil"], "year": 1937, "modifiers": {"civOutput": 0.02}, "reward": {"infra": 1}, "text": "Selenica bitumen mines supply fuel and industrial materials for local industry.", "icon": "f-gears"},
    {"id": "alb_ind_chrome", "name": "The Chrome Mines", "days": 35, "x": 26, "y": 3, "branch": "industry", "requires": ["alb_ind_bitumen"], "year": 1938, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "Chrome mining expands, providing raw material for military and industrial needs.", "icon": "f-gears"},
    {"id": "alb_ind_durres", "name": "Durres Harbour", "days": 70, "x": 27, "y": 4, "branch": "industry", "requires": ["alb_ind_chrome"], "year": 1938, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "Durres harbour is upgraded, improving trade and the defense of the Adriatic coast.", "icon": "f-ship"},
    {"id": "alb_ind_road", "name": "The Tirana-Durres Road", "days": 35, "x": 26, "y": 5, "branch": "industry", "requires": ["alb_ind_durres"], "year": 1939, "modifiers": {"civBuild": 0.02}, "reward": {"infra": 1}, "text": "A road links Tirana and Durres, connecting the capital with the main port.", "icon": "f-rail"},
    {"id": "alb_ind_vlore", "name": "Vlore's Port", "days": 35, "x": 27, "y": 6, "branch": "industry", "requires": ["alb_ind_road"], "year": 1939, "modifiers": {"civBuild": 0.02}, "reward": {"infra": 1}, "text": "Vlore's port is developed, adding a southern outlet for trade and coastal defense.", "icon": "f-ship"},
    {"id": "alb_ind_agri", "name": "Tobacco and Olive Farming", "days": 35, "x": 26, "y": 7, "branch": "industry", "requires": ["alb_ind_vlore"], "year": 1940, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Tobacco and olive farming expand, strengthening the country's agricultural base.", "icon": "f-factory"},
    {"id": "alb_ind_arsenal", "name": "The Royal Arsenal", "days": 70, "x": 27, "y": 8, "branch": "industry", "requires": ["alb_ind_agri"], "year": 1941, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "The royal army's arsenal is expanded, producing equipment for the national garrison.", "icon": "f-factory"},
    {"id": "alb_army_gendarmerie", "name": "Percy's Gendarmerie", "days": 35, "x": 29, "y": 1, "branch": "army", "path": "army", "requires": ["alb_army"], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "Expand the gendarmerie trained by General Jocelyn Percy's British officers, extending order into the mountain districts.", "icon": "f-flag"},
    {"id": "alb_army_instructors", "name": "Italian Instructors", "days": 70, "x": 29, "y": 2, "branch": "army", "path": "army", "requires": ["alb_army_gendarmerie"], "year": 1937, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 2}, "text": "Retain Italian military instructors, part of the loans and advisory ties since the Treaties of Tirana, to raise the army's training standards.", "icon": "f-gears"},
    {"id": "alb_army_clan_levies", "name": "Clan Levy Expansion", "days": 70, "x": 29, "y": 3, "branch": "army", "path": "army", "requires": ["alb_army_instructors"], "year": 1937, "modifiers": {"manpowerRate": 0.03}, "reward": {"mil": 1}, "text": "Draw on hill irregulars loyal to their clan chiefs, adding levies to the roughly 15,000-man army while keeping mountain loyalty.", "icon": "f-fist"},
    {"id": "alb_army_frontier_posts", "name": "Frontier Posts", "days": 35, "x": 29, "y": 4, "branch": "army", "path": "army", "requires": ["alb_army_clan_levies"], "year": 1938, "modifiers": {"stability": 0.02, "milBuild": 0.02}, "reward": {"mil": 1}, "text": "Strengthen frontier posts along the Yugoslav and Greek borders to secure the country's eastern and northern edges.", "icon": "f-eye"},
    {"id": "alb_army_coastal_defences", "name": "Coastal Defences", "days": 70, "x": 29, "y": 5, "branch": "army", "path": "army", "requires": ["alb_army_frontier_posts"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"infra": 2}, "text": "Fortify the coast at Durrës and Vlorë, the two ports an invasion from Italy would have to take.", "icon": "f-ship"},
    {"id": "alb_army_durres_stand", "name": "The Durrës Stand", "days": 35, "x": 29, "y": 6, "branch": "army", "path": "army", "requires": ["alb_army_coastal_defences"], "year": 1939, "modifiers": {"stability": 0.01}, "reward": {"spirit": {"id": "alb_durres_spirit", "name": "Memory of Durrës", "text": "The memory of the Durrës stand hardens into a fighting spirit that turns small forces into defenders.", "modifiers": {"milOutput": 0.02}}}, "text": "Stand at Durrës in April 1939, when a small force under Major Abaz Kupi resists the Italian landing before Zog flees to Greece.", "icon": "f-fist"},
    {"id": "alb_dip_loans", "name": "Renegotiating Italian Loans", "days": 35, "x": 31, "y": 1, "branch": "diplomacy", "path": "diplomacy", "requires": ["alb_pre_war"], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"civ": 2}, "text": "Renegotiate the Italian loans that have sustained the country since the Treaties of Tirana, easing reliance on foreign credit.", "icon": "f-ballot"},
    {"id": "alb_dip_svea_roads", "name": "The SVEA Roads", "days": 70, "x": 31, "y": 2, "branch": "diplomacy", "path": "diplomacy", "requires": ["alb_dip_loans"], "year": 1937, "modifiers": {"civOutput": 0.02}, "reward": {"infra": 2, "tech": ["construction_1"]}, "text": "Press the Italian-backed SVEA company to finish roads and the port of Durrës, the main infrastructure the country has at hand.", "icon": "f-rail"},
    {"id": "alb_dip_balancing", "name": "Balancing the Powers", "days": 35, "x": 31, "y": 3, "branch": "diplomacy", "path": "diplomacy", "requires": ["alb_dip_svea_roads"], "year": 1937, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "Balance Italy against Yugoslavia and Greece, keeping neighbours engaged without committing fully to either side.", "icon": "f-ballot"},
    {"id": "alb_dip_marriage", "name": "Marriage to Geraldine Apponyi", "days": 35, "x": 31, "y": 4, "branch": "diplomacy", "path": "diplomacy", "requires": ["alb_dip_balancing"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Use King Zog's April 1938 marriage to Countess Geraldine Apponyi of Hungary as a bridge to European goodwill.", "icon": "f-crown", "actions": [{"type": "event", "target": "self", "event": "alb_ev_royal_wedding"}]},
    {"id": "alb_dip_british_support", "name": "Seeking British Support", "days": 70, "x": 31, "y": 5, "branch": "diplomacy", "path": "diplomacy", "requires": ["alb_dip_marriage"], "year": 1938, "modifiers": {"researchSpeed": 0.02}, "reward": {"mil": 1}, "text": "With Percy's British officers gone in 1938, Tirana looks to London for support against growing Italian pressure.", "icon": "f-star"},
    {"id": "alb_dip_ultimatum", "name": "Answering the Ultimatum", "days": 35, "x": 31, "y": 6, "branch": "diplomacy", "path": "diplomacy", "requires": ["alb_dip_british_support"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"civ": 2}, "text": "Zog rejects Italy's March 1939 ultimatum, which would have made Albania a protectorate, and prepares to resist.", "icon": "f-flag"}
  ],
};
