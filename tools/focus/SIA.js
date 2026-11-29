'use strict';

// SIA focus tree (generated from tree-SIA.fixed2.json).
module.exports = {
  tag: "SIA",
  focuses: [
    {
      id: "sia_pre_war", name: "Neutral Foundation", days: 70, x: 6, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02 },
      text: "Siam settles into cautious neutrality in 1936, modernising its institutions and military while watching the gathering storm in Europe and the Pacific."
    },
    {
      id: "sia_army_modernisation", name: "Modern Army", days: 70, x: 0, y: 1, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["sia_pre_war"],
      year: 1937,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The Royal Thai Army is reorganised and modernised, purchasing rifles and artillery and training regiments for defensive operations in the northern borderlands."
    },
    {
      id: "sia_industrialisation", name: "Industrial Modernisation", days: 70, x: 6, y: 1, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["sia_pre_war"],
      year: 1937,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Investment flows into factories, railways and the rice trade so the home front can support a larger state and a larger army."
    },
    {
      id: "sia_air_force", name: "Build the Air Force", days: 70, x: 8, y: 1, branch: "air", path: "air",
      icon: "f-plane",
      requires: ["sia_industrialisation"],
      year: 1938,
      modifiers: { researchSpeed: 0.02 },
      text: "The Royal Thai Air Force is expanded with new fighter, reconnaissance and transport squadrons based at fields along the Chao Phraya and in the north."
    },
    {
      id: "sia_navy", name: "Royal Navy", days: 70, x: 4, y: 1, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["sia_army_modernisation"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "The Royal Thai Navy rebuilds its river fleet along the Chao Phraya and the southern coasts, adding patrol boats and coastal defence guns."
    },
    {
      id: "sia_rail", name: "Railway Expansion", days: 70, x: 8, y: 2, branch: "industry", path: "industry",
      icon: "f-rail",
      requires: ["sia_industrialisation"],
      year: 1938,
      modifiers: { ppPerDay: 0.03, civOutput: 0.02 },
      text: "The railway network is extended toward the northern and western borders, shortening supply lines and moving troops and rice more quickly."
    },
    {
      id: "sia_defence_line", name: "Rebuild the Frontier", days: 70, x: 0, y: 2, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["sia_army_modernisation"],
      year: 1939,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "Fortresses, observation posts and wire are added along the northern and western borders to deter invasion and protect the rice provinces."
    },
    {
      id: "sia_indochina_crisis", name: "The French Indochina Crisis", days: 70, x: 6, y: 2, branch: "diplomacy", path: "diplomacy",
      icon: "f-map",
      requires: ["sia_pre_war"],
      year: 1940,
      modifiers: { stability: -0.02 },
      text: "Japan occupies northern French Indochina in 1940. Siam, caught between Japan and France, leans toward Tokyo and protects its own northern borders."
    },
    {
      id: "sia_corridor", name: "The Franco-Thai War", days: 70, x: 4, y: 3, branch: "political", path: "political",
      icon: "f-map",
      requires: ["sia_indochina_crisis"],
      year: 1941,
      modifiers: { stability: 0.02 },
      text: "Siam fights France for its lost provinces in the Franco-Thai War, and in May 1941 Japanese mediation awards it territory in Laos and Cambodia."
    },
    {
      id: "sia_align_japan", name: "Align with Japan", days: 70, x: 2, y: 3, branch: "political", path: "political",
      actions: [{ type: "event", target: "self", event: "sia_ev_japanese_landings" }],
      icon: "f-swords",
      requires: ["sia_indochina_crisis"],
      excludes: ["sia_hold_neutrality"],
      year: 1941,
      modifiers: { milOutput: 0.03, stability: -0.03 },
      text: "Siam signs an alliance with Japan, binding the kingdom to the Japanese war effort in the Pacific and accepting Japanese garrisons at home."
    },
    {
      id: "sia_hold_neutrality", name: "Hold Neutrality", days: 70, x: 10, y: 3, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["sia_indochina_crisis"],
      excludes: ["sia_align_japan"],
      year: 1941,
      modifiers: { stability: 0.03 },
      text: "Siam refuses to formalise an alliance with Japan, insisting on strict neutrality and seeking to play the great powers off against one another."
    },
    {
      id: "sia_burma_railway", name: "The Burma Railway", days: 70, x: 2, y: 4, branch: "industry", path: "industry",
      icon: "f-rail",
      requires: ["sia_align_japan"],
      year: 1943,
      modifiers: { ppPerDay: 0.03, manpowerRate: 0.01 },
      text: "Japanese-directed labourers and crews build the Burma Railway through Siam, a vast and brutal project that reshapes the countryside and the labour force."
    },
    {
      id: "sia_occupation", name: "Deepening Occupation", days: 70, x: 6, y: 4, branch: "political", path: "political",
      actions: [{ type: "event", target: "self", event: "sia_ev_war_declaration" }],
      icon: "f-crown",
      requires: ["sia_align_japan"],
      year: 1942,
      modifiers: { stability: -0.03, civOutput: -0.02 },
      text: "Japanese garrisons grow and control tightens over Siam's cities, economy and press. With the young King abroad, the regency and the bureaucracy find it ever harder to resist."
    },
    {
      id: "sia_neutral_economy", name: "Neutral Trade", days: 70, x: 10, y: 4, branch: "economy", path: "economy",
      icon: "f-coin",
      requires: ["sia_hold_neutrality"],
      year: 1942,
      modifiers: { civOutput: 0.03, ppPerDay: 0.02 },
      text: "Keeping its distance from the alliance, Siam opens its ports to both sides and tries to profit from the war while avoiding any formal commitment."
    },
    {
      id: "sia_army_occupied", name: "The Phayap Army", days: 70, x: 0, y: 4, branch: "army", path: "army",
      icon: "f-soldier",
      requires: ["sia_align_japan"],
      year: 1943,
      modifiers: { manpowerRate: 0.01, milOutput: 0.02 },
      text: "The Thai Phayap Army marches into Burma's Shan States in 1942 as Japan's ally, while the rest of the army keeps order at home."
    },
    {
      id: "sia_free_thailand", name: "The Free Thailand Movement", days: 70, x: 4, y: 5, branch: "political", path: "political",
      actions: [{ type: "event", target: "self", event: "sia_ev_phibun_falls" }],
      icon: "f-fist",
      requires: ["sia_occupation"],
      year: 1944,
      modifiers: { stability: 0.03, manpowerRate: 0.01 },
      text: "A clandestine movement led by disaffected officers and diplomats rises against the Japanese, building a resistance network and seeking Allied support."
    },
    {
      id: "sia_bombing", name: "Allied Bombing", days: 70, x: 6, y: 5, branch: "military", path: "military",
      icon: "f-bomber",
      requires: ["sia_align_japan"],
      year: 1945,
      modifiers: { civOutput: -0.02, ppPerDay: -0.02 },
      text: "Allied bombers strike Bangkok's railways, docks and power stations, disrupting the Japanese war effort and bringing the war to the capital."
    },
    {
      id: "sia_resistance_arms", name: "Arm the Resistance", days: 70, x: 2, y: 5, branch: "military", path: "military",
      icon: "f-rifle",
      requires: ["sia_free_thailand"],
      year: 1944,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "Allied agents smuggle weapons and radio sets into Siam, arming the resistance and strengthening its capacity to disrupt Japanese logistics."
    },
    {
      id: "sia_homefront", name: "Rationing and Rises", days: 70, x: 8, y: 5, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["sia_occupation"],
      year: 1944,
      modifiers: { civOutput: 0.02, popGrowth: 0.01 },
      text: "The home front is organised with rationing and civil defence, while the cost of war and Japanese extraction squeezes ordinary Thais."
    },
    {
      id: "sia_surrender", name: "The Japanese Surrender", days: 35, x: 6, y: 6, branch: "military", path: "military",
      actions: [{ type: "event", target: "self", event: "sia_ev_peace_proclamation" }],
      icon: "f-swords",
      requires: ["sia_align_japan"],
      year: 1945,
      modifiers: { stability: -0.03 },
      text: "Japan surrenders in August 1945. Thai units disperse, the Japanese garrison collapses, and the country is thrown into a short period of uncertainty."
    },
    {
      id: "sia_purge", name: "The Purge", days: 70, x: 4, y: 6, branch: "political", path: "political",
      icon: "f-speech",
      requires: ["sia_surrender"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "The new government purges Japanese collaborators from the civil service, the military and the press, and restores the old order in a rapid, uneasy cleanup."
    },
    {
      id: "sia_postwar", name: "Rebuild Siam", days: 70, x: 8, y: 6, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["sia_surrender"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war Siam turns to rebuilding the railways, refineries and cities damaged by bombing and war, preparing for a long recovery."
    },
    {
      id: "sia_neutral_postwar", name: "Post-War Neutrality", days: 70, x: 10, y: 6, branch: "diplomacy", path: "diplomacy",
      icon: "f-dove",
      requires: ["sia_hold_neutrality"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "Siam emerges from the war as a neutral kingdom, rebuilding its diplomatic position and refusing to be drawn into any new bloc."
    },
    {"id": "sia_political_crossroads", "name": "The Political Crossroads", "days": 35, "x": 15, "y": 1, "branch": "political", "requires": ["sia_pre_war"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "The post-1932 political crisis forces Siam to choose a course between constitutional monarchy, military nationalism, civilian democracy and communist mobilisation.", "icon": "f-eye"},
    {"id": "sia_khana_first", "name": "The Phraya Phahon Cabinet", "days": 35, "x": 11, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["sia_political_crossroads"], "excludes": ["sia_fasc_first", "sia_dem_first", "sia_comm_first"], "year": 1937, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "A civilian cabinet under Phraya Phahon Sihabandhu consolidates the constitutional monarchy and quiet diplomacy with Britain, France and Japan.", "icon": "f-crown"},
    {"id": "sia_khana_second", "name": "The Balancing Diplomatic Line", "days": 35, "x": 11, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["sia_khana_first"], "year": 1938, "modifiers": {"ppPerDay": 0.03}, "reward": {"infra": 1}, "text": "Siam leans on Britain and France while staying neutral toward Japan, keeping trade routes open without committing to a bloc.", "icon": "f-flag"},
    {"id": "sia_khana_third", "name": "The People's Party Settlement", "days": 35, "x": 12, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["sia_khana_second"], "year": 1939, "modifiers": {"stability": 0.02, "civOutput": 0.02}, "reward": {"civ": 2}, "text": "The People's Party and the monarchy settle a constitutional order in which Siam stays at peace and inside the non-aligned world.", "icon": "f-crown"},
    {"id": "sia_khana_final", "name": "The Non-Aligned Crown", "days": 70, "x": 12, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["sia_khana_third"], "year": 1939, "modifiers": {"stability": 0.04, "ppPerDay": 0.03}, "reward": {"ideology": "nonaligned", "spirit": {"id": "sia_khana_spirit", "name": "The Neutral Crown", "text": "A constitutional crown keeps Siam neutral, balancing Britain, France and Japan while civilian affairs run steadily.", "modifiers": {"stability": 0.03, "civOutput": 0.02}}}, "text": "Siam emerges as a neutral constitutional monarchy, balancing Britain, France and Japan without joining a war bloc.", "icon": "f-crown"},
    {"id": "sia_fasc_first", "name": "The Cultural Mandates", "days": 35, "x": 13, "y": 2, "branch": "political", "path": "fascist", "requires": ["sia_political_crossroads"], "excludes": ["sia_khana_first", "sia_dem_first", "sia_comm_first"], "year": 1937, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Plaek Phibunsongkhram's government pushes cultural mandates and military nationalism, aligning the country with a patriotic, anti-colonial line.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "sia_ev_cultural_mandates"}]},
    {"id": "sia_fasc_second", "name": "Military Nationalism", "days": 35, "x": 13, "y": 3, "branch": "political", "path": "fascist", "requires": ["sia_fasc_first"], "year": 1938, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 1}, "text": "The armed forces expand under a nationalist ideology, with state control over culture and industry in the name of Siam.", "icon": "f-fist"},
    {"id": "sia_fasc_third", "name": "Renaming the Country", "days": 35, "x": 14, "y": 4, "branch": "political", "path": "fascist", "requires": ["sia_fasc_second"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"civ": 1, "rename": {"name": "Kingdom of Thailand", "short": "Thailand"}}, "text": "In 1939 Siam is renamed Thailand, completing the national-cultural transformation of the country.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "sia_ev_new_name"}]},
    {"id": "sia_fasc_final", "name": "The Indochina War and Japan Alliance", "days": 70, "x": 14, "y": 5, "branch": "political", "path": "fascist", "requires": ["sia_fasc_third"], "year": 1940, "modifiers": {"milOutput": 0.04, "manpowerRate": 0.03}, "reward": {"ideology": "fascist", "spirit": {"id": "sia_fasc_spirit", "name": "The Thai Patriot", "text": "Patriotic officers and soldiers fight French Indochina and follow Japan as an allied war partner.", "modifiers": {"milOutput": 0.03, "stability": 0.02}}}, "text": "Thailand wages war with French Indochina in 1940-41 and signs an alliance with Japan, entering the conflict on its side.", "icon": "f-fist"},
    {"id": "sia_dem_first", "name": "The Civilian Wing", "days": 35, "x": 16, "y": 2, "branch": "political", "path": "democratic", "requires": ["sia_political_crossroads"], "excludes": ["sia_khana_first", "sia_fasc_first", "sia_comm_first"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1}, "text": "Pridi Banomyong and the civilian wing organise an opposition that pushes for elected rule instead of military or monarchy control.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "sia_ev_pridi_taxes"}]},
    {"id": "sia_dem_second", "name": "The Elected National Assembly", "days": 35, "x": 16, "y": 3, "branch": "political", "path": "democratic", "requires": ["sia_dem_first"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"infra": 1}, "text": "A fully elected National Assembly replaces the old ruling structure, giving Siam a civilian representative government.", "icon": "f-ballot"},
    {"id": "sia_dem_third", "name": "The Progressive Reforms", "days": 35, "x": 17, "y": 4, "branch": "political", "path": "democratic", "requires": ["sia_dem_second"], "year": 1939, "modifiers": {"civBuild": 0.03, "researchSpeed": 0.02}, "reward": {"civ": 2}, "text": "The elected assembly carries out social and fiscal reforms and expands education and public works.", "icon": "f-gears"},
    {"id": "sia_dem_final", "name": "The Democratic Assembly", "days": 70, "x": 17, "y": 5, "branch": "political", "path": "democratic", "requires": ["sia_dem_third"], "year": 1940, "modifiers": {"stability": 0.04, "civOutput": 0.03}, "reward": {"ideology": "democratic", "spirit": {"id": "sia_dem_spirit", "name": "The Elected Citizen", "text": "Citizens elect a civilian government, and assembly debate carries the daily life of Siam.", "modifiers": {"civOutput": 0.03, "stability": 0.02}}}, "text": "Siam becomes a fully elected democracy with a civilian government and a representative national assembly.", "icon": "f-ballot"},
    {"id": "sia_comm_first", "name": "The Communist Party of Siam", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "communist", "requires": ["sia_political_crossroads"], "excludes": ["sia_khana_first", "sia_fasc_first", "sia_dem_first"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "The small, illegal Communist Party of Siam organises among Bangkok's dockers and rice-mill workers.", "icon": "f-fist"},
    {"id": "sia_comm_second", "name": "The Bangkok Labour Movement", "days": 35, "x": 18, "y": 3, "branch": "political", "path": "communist", "requires": ["sia_comm_first"], "year": 1938, "modifiers": {"manpowerRate": 0.03}, "reward": {"mil": 1}, "text": "Bangkok labour militancy grows, with strikes, unions and a workers' movement that reshapes the capital.", "icon": "f-gears"},
    {"id": "sia_comm_third", "name": "Worker Networks", "days": 35, "x": 19, "y": 4, "branch": "political", "path": "communist", "requires": ["sia_comm_second"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"infra": 1}, "text": "Chinese and Vietnamese worker networks spread across Siam, organising transport and factory labour.", "icon": "f-factory"},
    {"id": "sia_comm_final", "name": "The Workers' State", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "communist", "requires": ["sia_comm_third"], "year": 1940, "modifiers": {"stability": 0.04, "milOutput": 0.02}, "reward": {"ideology": "communist", "spirit": {"id": "sia_comm_spirit", "name": "The Workers' Soldier", "text": "Communist party mobilizes labour and factories, and workers are trained as soldiers in a militant state.", "modifiers": {"milOutput": 0.03, "manpowerRate": 0.02}}}, "text": "Siam becomes a workers' state under the Communist Party, with labour mobilisation and a militant industrial base.", "icon": "f-fist"},
    {"id": "sia_ind_rice", "name": "Rice Exports through Bangkok", "days": 35, "x": 21, "y": 1, "branch": "industry", "requires": ["sia_pre_war"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Siam expands rice exports through Bangkok, turning agriculture into its main economic engine.", "icon": "f-factory", "actions": [{"type": "event", "target": "self", "event": "sia_ev_rice_trade"}]},
    {"id": "sia_ind_teak", "name": "Teak Forests in the North", "days": 35, "x": 22, "y": 2, "branch": "industry", "requires": ["sia_ind_rice"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"infra": 1}, "text": "The northern teak forests are tapped for timber exports, adding a second major export to rice.", "icon": "f-gears"},
    {"id": "sia_ind_tin", "name": "Tin Mining in the South", "days": 35, "x": 21, "y": 3, "branch": "industry", "requires": ["sia_ind_teak"], "year": 1938, "modifiers": {"civOutput": 0.03}, "reward": {"tech": ["tools_1"]}, "text": "Tin mines in the south open up, feeding metal and tool production that supports industrial growth.", "icon": "f-gears"},
    {"id": "sia_ind_rubber", "name": "Rubber Plantations", "days": 35, "x": 22, "y": 4, "branch": "industry", "requires": ["sia_ind_tin"], "year": 1939, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "Rubber plantations expand across the country, diversifying exports beyond rice and timber.", "icon": "f-gears"},
    {"id": "sia_ind_rail", "name": "The Royal State Railways", "days": 35, "x": 21, "y": 5, "branch": "industry", "requires": ["sia_ind_rubber"], "year": 1939, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "The Royal State Railways extend rail links across Siam, tying provinces to Bangkok and ports.", "icon": "f-rail"},
    {"id": "sia_ind_port", "name": "The Bangkok Port", "days": 35, "x": 22, "y": 6, "branch": "industry", "requires": ["sia_ind_rail"], "year": 1940, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "The Bangkok port is modernised, making the capital a major transhipment point for rice, rubber and tin.", "icon": "f-ship"},
    {"id": "sia_ind_cement", "name": "The Siam Cement Company", "days": 35, "x": 21, "y": 7, "branch": "industry", "requires": ["sia_ind_port"], "year": 1940, "modifiers": {"civBuild": 0.03, "researchSpeed": 0.02}, "reward": {"tech": ["construction_1"], "civ": 1}, "text": "The Siam Cement Company builds cement plants, anchoring domestic construction and infrastructure.", "icon": "f-factory"},
    {"id": "sia_ind_warships", "name": "Coastal-Defence Warships", "days": 70, "x": 22, "y": 8, "branch": "industry", "requires": ["sia_ind_cement"], "year": 1941, "modifiers": {"milBuild": 0.04}, "reward": {"mil": 2, "tech": ["aa_1"]}, "text": "Coastal-defence warships are bought from Japan and Italy, strengthening Siam's navy on its coasts.", "icon": "f-ship"},
    {"id": "sia_army_yuwachon", "name": "The Yuwachon Corps", "days": 35, "x": 24, "y": 1, "branch": "army", "path": "army", "requires": ["sia_army_modernisation"], "year": 1937, "modifiers": {"manpowerRate": 0.03}, "reward": {"mil": 1}, "text": "Conscription and the Yuwachon youth corps strengthen manpower for the Royal Thai Army.", "icon": "f-flag"},
    {"id": "sia_army_vickers", "name": "The Vickers Tanks", "days": 70, "x": 24, "y": 2, "branch": "army", "path": "army", "requires": ["sia_army_yuwachon"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "Acquisition of Vickers 6-ton tanks from Britain gives the army heavier armour.", "icon": "f-fist"},
    {"id": "sia_army_artillery", "name": "Artillery for the Divisions", "days": 70, "x": 24, "y": 3, "branch": "army", "path": "army", "requires": ["sia_army_vickers"], "year": 1939, "modifiers": {"milBuild": 0.03}, "reward": {"tech": ["art_1"]}, "text": "Artillery for the divisions supports the army's firepower in the field.", "icon": "f-gears"},
    {"id": "sia_army_north_east", "name": "The Army of the Northeast", "days": 70, "x": 24, "y": 4, "branch": "army", "path": "army", "requires": ["sia_army_artillery"], "year": 1940, "modifiers": {"milOutput": 0.04}, "reward": {"mil": 2}, "text": "The north-east army takes position against French Indochina ahead of the Franco-Thai War.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "sia_ev_lost_territories"}]},
    {"id": "sia_army_lessons", "name": "Lessons of the War", "days": 35, "x": 24, "y": 5, "branch": "army", "path": "army", "requires": ["sia_army_north_east"], "year": 1941, "modifiers": {"trainingTime": -0.03}, "reward": {"mil": 1}, "text": "Lessons from the Franco-Thai War improve training and readiness.", "icon": "f-eye", "actions": [{"type": "event", "target": "self", "event": "sia_ev_tokyo_mediation"}]},
    {"id": "sia_air_royal_thai", "name": "The Royal Thai Air Force", "days": 35, "x": 26, "y": 1, "branch": "air", "path": "air", "requires": ["sia_air_force"], "year": 1937, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "The Royal Siamese Aeronautical Service is renamed the Royal Thai Air Force.", "icon": "f-star"},
    {"id": "sia_air_hawk75n", "name": "Hawk 75N Fighters", "days": 70, "x": 26, "y": 2, "branch": "air", "path": "air", "requires": ["sia_air_royal_thai"], "year": 1938, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "Curtiss Hawk and Hawk 75N fighters arrive from the United States.", "icon": "f-gears"},
    {"id": "sia_air_don_mueang", "name": "The Don Mueang Base", "days": 35, "x": 26, "y": 3, "branch": "air", "path": "air", "requires": ["sia_air_hawk75n"], "year": 1939, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "The Don Mueang air base expands the air force's operating capacity.", "icon": "f-factory"},
    {"id": "sia_air_raids", "name": "Raids in the Indochina War", "days": 70, "x": 26, "y": 4, "branch": "air", "path": "air", "requires": ["sia_air_don_mueang"], "year": 1940, "modifiers": {"milOutput": 0.04}, "reward": {"mil": 1}, "text": "Thai bombers raid French bases in Laos and Cambodia during the Franco-Thai War, the air force's first real campaign.", "icon": "f-fist"},
    {"id": "sia_navy_coastal", "name": "Coastal Defence Ships", "days": 70, "x": 28, "y": 1, "branch": "navy", "path": "navy", "requires": ["sia_navy"], "year": 1938, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 1}, "text": "The coastal defence ships Thonburi and Sri Ayudhya arrive from Japan.", "icon": "f-ship"},
    {"id": "sia_navy_matchanu", "name": "Matchanu-Class Submarines", "days": 70, "x": 28, "y": 2, "branch": "navy", "path": "navy", "requires": ["sia_navy_coastal"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Four Matchanu-class submarines from Japan expand the navy's underwater reach.", "icon": "f-ship"},
    {"id": "sia_navy_torpedo_boats", "name": "Italian Torpedo Boats", "days": 35, "x": 28, "y": 3, "branch": "navy", "path": "navy", "requires": ["sia_navy_matchanu"], "year": 1940, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "The torpedo boats built in Italy in the late 1930s give the navy fast craft for the shallow Gulf of Siam.", "icon": "f-ship"},
    {"id": "sia_navy_ko_chang", "name": "Lessons of Ko Chang", "days": 35, "x": 28, "y": 4, "branch": "navy", "path": "navy", "requires": ["sia_navy_torpedo_boats"], "year": 1941, "modifiers": {"trainingTime": -0.03}, "reward": {"mil": 1}, "text": "The defeat at Ko Chang is reviewed; the navy learns from the loss.", "icon": "f-eye"},
    {"id": "sia_dip_treaties", "name": "Treaty Revisions", "days": 35, "x": 30, "y": 1, "branch": "diplomacy", "path": "diplomacy", "requires": ["sia_pre_war"], "year": 1937, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "The 1937-38 treaty revisions end the last unequal-treaty rights of Western powers.", "icon": "f-ballot"},
    {"id": "sia_dip_pacts", "name": "Non-Aggression Pacts", "days": 35, "x": 30, "y": 2, "branch": "diplomacy", "path": "diplomacy", "requires": ["sia_dip_treaties"], "year": 1940, "modifiers": {"stability": 0.03}, "reward": {"civ": 2}, "text": "In June 1940 Siam signs non-aggression pacts with Britain, France and Japan.", "icon": "f-ballot"}
  ],
};
