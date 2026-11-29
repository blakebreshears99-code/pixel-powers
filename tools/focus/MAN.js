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
      id: "man_border_defence", name: "Defend the Soviet Frontier", days: 70, x: 0, y: 2, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["man_army"],
      year: 1939,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "Fortifications, observation posts and garrisons are built along the northern and western frontiers facing the Soviet Union and Mongolia, where border clashes keep breaking out."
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
      id: "man_enter_china_war", name: "Guard the Rear", days: 70, x: 4, y: 3, branch: "military", path: "military",
      icon: "f-swords",
      requires: ["man_border_defence", "man_japanese_policy"],
      year: 1941,
      modifiers: { manpowerRate: 0.01, stability: -0.02 },
      text: "Manchukuo troops guard the rear of Japan's war in China, holding Jehol and the railway zones so that Japanese divisions can be sent south."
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
      id: "man_china_push", name: "Guarding the Great Wall", days: 70, x: 2, y: 4, branch: "military", path: "military",
      icon: "f-tank",
      requires: ["man_enter_china_war"],
      year: 1943,
      modifiers: { manpowerRate: 0.01, milOutput: 0.02 },
      text: "Manchukuo units are thrown against guerrillas in Jehol and along the Great Wall, freeing Japanese troops for the Pacific."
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
      actions: [{ type: "event", target: "self", event: "man_ev_puyi_flight" }],
      icon: "f-tank",
      requires: ["man_war_economy"],
      year: 1945,
      modifiers: { stability: -0.03, civOutput: -0.03 },
      text: "In August 1945 the Soviet Union invades Manchukuo. The puppet army is outflanked and the state begins to collapse."
    },
    {
      id: "man_chinese_liberation", name: "The Collapse in the South", days: 35, x: 4, y: 6, branch: "military", path: "military",
      icon: "f-rifle",
      requires: ["man_soviet_invasion"],
      year: 1945,
      modifiers: { stability: -0.03, manpowerRate: -0.01 },
      text: "Soviet and Mongolian columns cross the Greater Khingan from the west, and Chinese communist forces follow them into the south of the region as Japan surrenders."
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
    },
    {"id": "man_political_crossroads", "name": "The Manchurian Crossroads", "days": 35, "x": 15, "y": 1, "branch": "political", "path": "shared", "requires": ["man_pre_war"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Manchuria faces a choice of political direction as the occupation deepens in 1937.", "icon": "f-eye"},
    {"id": "man_fasc_first", "name": "The Concordia Association", "days": 35, "x": 11, "y": 2, "branch": "political", "path": "fascist", "requires": ["man_political_crossroads"], "excludes": ["man_qing_first", "man_dem_first", "man_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Japan's Concordia Association consolidates control over Manchukuo's administration.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "man_ev_concordia"}]},
    {"id": "man_fasc_second", "name": "Kwantung Army Supremacy", "days": 35, "x": 12, "y": 3, "branch": "political", "path": "fascist", "requires": ["man_fasc_first"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "The Kwantung Army expands its command over the region's security and industry.", "icon": "f-star"},
    {"id": "man_fasc_third", "name": "Puyi as Imperial Figurehead", "days": 35, "x": 11, "y": 4, "branch": "political", "path": "fascist", "requires": ["man_fasc_second"], "year": 1938, "modifiers": {"stability": -0.02}, "reward": {"civ": 1}, "text": "Emperor Puyi is kept as a ceremonial figurehead while real power rests with Japan.", "icon": "f-crown"},
    {"id": "man_fasc_final", "name": "The Manchukuo Imperial Cult", "days": 70, "x": 12, "y": 5, "branch": "political", "path": "fascist", "requires": ["man_fasc_third"], "year": 1939, "modifiers": {"ppPerDay": 0.04, "milOutput": 0.02}, "reward": {"ideology": "fascist", "spirit": {"id": "man_fasc_spirit", "name": "Manchukuo Loyalty", "text": "A loyal, militarized Manchukuo is bound by imperial cult and Concordia unity.", "modifiers": {"milOutput": 0.02, "ppPerDay": 0.02}}}, "text": "The imperial cult and Concordia unity forge a loyal, militarized Manchukuo.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "man_ev_state_shrine"}]},
    {"id": "man_qing_first", "name": "Puyi's Qing Restoration", "days": 35, "x": 13, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["man_political_crossroads"], "excludes": ["man_fasc_first", "man_dem_first", "man_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Puyi asserts his claim to restore the Qing dynasty in Manchuria.", "icon": "f-crown", "actions": [{"type": "event", "target": "self", "event": "man_ev_qing_rites"}]},
    {"id": "man_qing_second", "name": "A Sovereign Manchu Empire", "days": 35, "x": 14, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["man_qing_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Manchuria moves toward a self-governing Manchu empire.", "icon": "f-flag"},
    {"id": "man_qing_third", "name": "Loosening the Kwantung Grip", "days": 35, "x": 13, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["man_qing_second"], "year": 1939, "modifiers": {"stability": 0.02, "trainingTime": 0.02}, "reward": {"mil": 1}, "text": "The Kwantung Army's direct grip on Manchuria loosens.", "icon": "f-eye"},
    {"id": "man_qing_final", "name": "The Qing Restoration Realized", "days": 70, "x": 14, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["man_qing_third"], "year": 1940, "modifiers": {"stability": 0.03, "ppPerDay": 0.02}, "reward": {"ideology": "nonaligned", "spirit": {"id": "man_qing_spirit", "name": "Qing Sovereignty", "text": "Manchuria stands as a sovereign Manchu empire outside foreign domination.", "modifiers": {"stability": 0.02, "civOutput": 0.02}}}, "text": "Manchuria stands as a sovereign Manchu empire outside foreign domination.", "icon": "f-crown"},
    {"id": "man_dem_first", "name": "Constitutionalist Assemblies", "days": 35, "x": 16, "y": 2, "branch": "political", "path": "democratic", "requires": ["man_political_crossroads"], "excludes": ["man_fasc_first", "man_qing_first", "man_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Chinese constitutionalists organize assemblies in the northeast.", "icon": "f-ballot"},
    {"id": "man_dem_second", "name": "Northeast Autonomy", "days": 35, "x": 17, "y": 3, "branch": "political", "path": "democratic", "requires": ["man_dem_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "The northeast gains administrative autonomy within a constitutional frame.", "icon": "f-flag"},
    {"id": "man_dem_third", "name": "The Constitutional Northeast", "days": 35, "x": 16, "y": 4, "branch": "political", "path": "democratic", "requires": ["man_dem_second"], "year": 1939, "modifiers": {"stability": 0.02, "trainingTime": 0.02}, "reward": {"civ": 2}, "text": "A constitutional order spreads across the northeast.", "icon": "f-ballot"},
    {"id": "man_dem_final", "name": "Reunion with Constitutional China", "days": 70, "x": 17, "y": 5, "branch": "political", "path": "democratic", "requires": ["man_dem_third"], "year": 1940, "modifiers": {"stability": 0.03, "civOutput": 0.02}, "reward": {"ideology": "democratic", "spirit": {"id": "man_dem_spirit", "name": "Constitutional Unity", "text": "The northeast reunites with a constitutional China, and life moves toward union.", "modifiers": {"stability": 0.02, "civOutput": 0.02}}}, "text": "The northeast reunites with a constitutional China.", "icon": "f-ballot"},
    {"id": "man_comm_first", "name": "The Northeast Anti-Japanese United Army", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "communist", "requires": ["man_political_crossroads"], "excludes": ["man_fasc_first", "man_qing_first", "man_dem_first"], "year": 1937, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "The Northeast Anti-Japanese United Army forms under communist direction.", "icon": "f-fist"},
    {"id": "man_comm_second", "name": "Yang Jingyu's Guerrillas", "days": 35, "x": 19, "y": 3, "branch": "political", "path": "communist", "requires": ["man_comm_first"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Guerrilla fighters under Yang Jingyu press the occupation from within.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "man_ev_guerrilla_winter"}]},
    {"id": "man_comm_third", "name": "The Chinese Communist Underground", "days": 35, "x": 18, "y": 4, "branch": "political", "path": "communist", "requires": ["man_comm_second"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"mil": 1}, "text": "The Chinese Communist underground deepens its network across the northeast.", "icon": "f-eye"},
    {"id": "man_comm_final", "name": "The Northeast Liberation", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "communist", "requires": ["man_comm_third"], "year": 1940, "modifiers": {"milOutput": 0.04, "ppPerDay": 0.02}, "reward": {"ideology": "communist", "spirit": {"id": "man_comm_spirit", "name": "Anti-Japanese Unity", "text": "The northeast rises in armed revolt against occupation, and the struggle continues.", "modifiers": {"milOutput": 0.03, "ppPerDay": 0.02}}}, "text": "The northeast rises in armed revolt against the occupation.", "icon": "f-fist"},
    {"id": "man_ind_anshan", "name": "Showa Steel Works at Anshan", "days": 35, "x": 21, "y": 1, "branch": "industry", "requires": ["man_pre_war"], "year": 1936, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "The Showa steel works at Anshan begin industrial production.", "icon": "f-factory"},
    {"id": "man_ind_fushun", "name": "Fushun Coal Mines and Shale Oil", "days": 35, "x": 22, "y": 2, "branch": "industry", "requires": ["man_ind_anshan"], "year": 1937, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "The Fushun coal mines and shale oil fields expand Manchuria's energy base.", "icon": "f-factory"},
    {"id": "man_ind_railway", "name": "South Manchuria Railway", "days": 35, "x": 21, "y": 3, "branch": "industry", "requires": ["man_ind_fushun"], "year": 1937, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "The South Manchuria Railway links the region's industrial centers.", "icon": "f-rail"},
    {"id": "man_ind_maidc", "name": "Manchuria Industrial Development Company", "days": 35, "x": 22, "y": 4, "branch": "industry", "requires": ["man_ind_railway"], "year": 1938, "modifiers": {"civBuild": 0.04}, "reward": {"civ": 2}, "text": "The Manchuria Industrial Development Company consolidates industrial investment.", "icon": "f-gears", "actions": [{"type": "event", "target": "self", "event": "man_ev_mid_company"}]},
    {"id": "man_ind_plan", "name": "The Five-Year Industrial Plan", "days": 70, "x": 21, "y": 5, "branch": "industry", "requires": ["man_ind_maidc"], "year": 1939, "modifiers": {"civBuild": 0.04}, "reward": {"tech": ["tools_1"]}, "text": "A Five-Year Industrial Plan drives coordinated industrial expansion.", "icon": "f-gears", "actions": [{"type": "event", "target": "self", "event": "man_ev_colonists"}]},
    {"id": "man_ind_dalian", "name": "Dalian (Dairen) Harbour", "days": 35, "x": 22, "y": 6, "branch": "industry", "requires": ["man_ind_plan"], "year": 1939, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "Dalian (Dairen) harbour becomes a key export and import port.", "icon": "f-ship"},
    {"id": "man_ind_soybean", "name": "Soybean Exports", "days": 35, "x": 21, "y": 7, "branch": "industry", "requires": ["man_ind_dalian"], "year": 1940, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Soybean exports from the northeast sustain Manchukuo's trade.", "icon": "f-flag"},
    {"id": "man_ind_fengman", "name": "Fengman Hydroelectric Dam on the Sungari", "days": 70, "x": 22, "y": 8, "branch": "industry", "requires": ["man_ind_soybean"], "year": 1941, "modifiers": {"civBuild": 0.04}, "reward": {"infra": 3}, "text": "The Fengman hydroelectric dam on the Sungari powers the region.", "icon": "f-gears"},
    {"id": "man_army_advisers", "name": "Kwantung Army Advisers", "days": 35, "x": 24, "y": 1, "branch": "army", "path": "army", "requires": ["man_army"], "year": 1936, "modifiers": {"trainingTime": -0.03}, "reward": {"mil": 1}, "text": "Japanese Kwantung Army advisers standardize training and command, keeping the Manchukuo army closely tied to Japanese control.", "icon": "f-fist"},
    {"id": "man_army_academy", "name": "Fengtian Military Academy", "days": 70, "x": 24, "y": 2, "branch": "army", "path": "army", "requires": ["man_army_advisers"], "year": 1937, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 1}, "text": "The Fengtian (Mukden) military academy trains officers, extending Japanese-style command and staff education.", "icon": "f-gears"},
    {"id": "man_army_hsingan", "name": "Hsingan Mongol Cavalry", "days": 70, "x": 24, "y": 3, "branch": "army", "path": "army", "requires": ["man_army_academy"], "year": 1938, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "The Hsingan Mongol cavalry, raised in the early 1930s, is expanded for mounted warfare on the open western steppe.", "icon": "f-star"},
    {"id": "man_army_campaigns", "name": "Anti-Guerrilla Campaigns", "days": 35, "x": 24, "y": 4, "branch": "army", "path": "army", "requires": ["man_army_hsingan"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Repeated campaigns against anti-Japanese guerrillas, mainly the Northeast Anti-Japanese United Army, in Manchuria.", "icon": "f-eye", "actions": [{"type": "event", "target": "self", "event": "man_ev_collective_hamlets"}]},
    {"id": "man_army_nomonhan", "name": "Nomonhan Lessons", "days": 70, "x": 24, "y": 5, "branch": "army", "path": "army", "requires": ["man_army_campaigns"], "year": 1939, "modifiers": {"researchSpeed": 0.03}, "reward": {"spirit": {"id": "man_spirit_nomonhan", "name": "Nomonhan Lessons", "text": "Lessons of the Nomonhan fight sharpen air and mobile defence.", "modifiers": {"stability": 0.02}}}, "text": "Lessons of the 1939 Nomonhan (Khalkhin Gol) fight against Soviet forces sharpen air and mobile defence.", "icon": "f-star"},
    {"id": "man_army_conscription", "name": "1940 Conscription Law", "days": 70, "x": 24, "y": 6, "branch": "army", "path": "army", "requires": ["man_army_nomonhan"], "year": 1940, "modifiers": {"manpowerRate": 0.03}, "reward": {"mil": 2}, "text": "The 1940 conscription law expands Manchukuo manpower for the army and its Kwantung-trained units.", "icon": "f-flag"},
    {"id": "man_army_brigades", "name": "New Infantry Brigades", "days": 70, "x": 25, "y": 7, "branch": "army", "path": "army", "requires": ["man_army_conscription"], "year": 1941, "modifiers": {"milBuild": 0.02}, "reward": {"mil": 3}, "text": "New infantry brigades are raised under Kwantung advisers to strengthen the regular force.", "icon": "f-fist"},
    {"id": "man_air_airways", "name": "Manchukuo National Airways", "days": 35, "x": 27, "y": 2, "branch": "air", "path": "air", "requires": ["man_air_force"], "year": 1937, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "Manchukuo National Airways, flying since 1932, serves as a reserve of pilots and aircraft for the force.", "icon": "f-star"},
    {"id": "man_air_japanese_aircraft", "name": "Japanese-Aircraft Air Force", "days": 70, "x": 27, "y": 3, "branch": "air", "path": "air", "requires": ["man_air_airways"], "year": 1938, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 1}, "text": "The small air force formed from 1937 with Japanese aircraft and advisers is expanded.", "icon": "f-gears"},
    {"id": "man_air_airfields", "name": "Hsinking and Harbin Airfields", "days": 70, "x": 27, "y": 4, "branch": "air", "path": "air", "requires": ["man_air_japanese_aircraft"], "year": 1939, "modifiers": {"milBuild": 0.02}, "reward": {"infra": 2}, "text": "Airfields at Hsinking and Harbin are expanded to support the air force's operations.", "icon": "f-flag"},
    {"id": "man_air_industry_defence", "name": "Anshan and Fushun Air Defence", "days": 70, "x": 27, "y": 5, "branch": "air", "path": "air", "requires": ["man_air_airfields"], "year": 1941, "modifiers": {"stability": 0.02}, "reward": {"mil": 1, "tech": ["aa_1"]}, "text": "Air defence of the Anshan and Fushun industrial areas protects factories and workers from attack.", "icon": "f-eye"},
    {"id": "man_dip_protocol", "name": "Japan-Manchukuo Protocol", "days": 35, "x": 29, "y": 1, "branch": "diplomacy", "path": "diplomacy", "requires": ["man_pre_war"], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"spirit": {"id": "man_spirit_protocol", "name": "Japanese Control", "text": "Foreign policy stays bound to Japan, with army and air force under Japanese direction.", "modifiers": {"stability": 0.02}}}, "text": "The 1932 Japan-Manchukuo Protocol binds foreign policy to Japan and Japanese control of the army and air force.", "icon": "f-crown"},
    {"id": "man_dip_italy", "name": "Recognition by Italy", "days": 35, "x": 29, "y": 2, "branch": "diplomacy", "path": "diplomacy", "requires": ["man_dip_protocol"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 2}, "text": "Italy recognises Manchukuo in 1937, the first European great power to do so, as Rome draws closer to Tokyo.", "icon": "f-flag"},
    {"id": "man_dip_germany", "name": "Recognition by Germany", "days": 35, "x": 29, "y": 3, "branch": "diplomacy", "path": "diplomacy", "requires": ["man_dip_italy"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"civ": 2}, "text": "Germany recognises Manchukuo in 1938, aligning it with the Axis bloc.", "icon": "f-flag"},
    {"id": "man_dip_pact", "name": "Anti-Comintern Pact", "days": 70, "x": 29, "y": 4, "branch": "diplomacy", "path": "diplomacy", "requires": ["man_dip_germany"], "year": 1939, "modifiers": {"researchSpeed": 0.02}, "reward": {"spirit": {"id": "man_spirit_anticomintern", "name": "Anti-Comintern", "text": "Manchukuo presents itself as an anti-communist partner, with politics aligned against communist states.", "modifiers": {"stability": 0.02}}}, "text": "Manchukuo joins the Anti-Comintern Pact in 1939, aligning against communist states.", "icon": "f-ballot"}
  ],
};
