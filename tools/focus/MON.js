'use strict';

// MON focus tree (generated from tree-MON.fixed2.json).
module.exports = {
  tag: "MON",
  focuses: [
    {
      id: "mon_choibalsan", name: "Choibalsan Rises", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-crown",
      year: 1936,
      modifiers: { stability: 0.02 },
      text: "Khorloogiin Choibalsan rises as Moscow's trusted man in Ulaanbaatar. The party's line on collectivisation and industrialisation is set, and the great purges of 1937-1939 are still to come."
    },
    {
      id: "mon_party_consolidation", name: "Party Consolidation", days: 70, x: 0, y: 1, branch: "political",
      icon: "f-fist",
      requires: ["mon_choibalsan"],
      year: 1937,
      modifiers: { stability: 0.02 },
      text: "The Mongolian People's Revolutionary Party tightens its grip on all institutions, leaving no room for dissent."
    },
    {
      id: "mon_people_state", name: "The People's State", days: 70, x: 0, y: 2, branch: "political",
      icon: "f-ballot",
      requires: ["mon_party_consolidation"],
      year: 1939,
      modifiers: { civOutput: 0.03 },
      text: "The new constitution and the drive to secularise and modernise the country bring a new era for Mongolia."
    },
    {
      id: "mon_wartime_cabinet", name: "Wartime Cabinet", days: 35, x: 0, y: 3, branch: "political",
      icon: "f-flag",
      requires: ["mon_people_state"],
      year: 1941,
      modifiers: { stability: 0.02 },
      text: "As the war in Europe and the tensions on the eastern border grow, the government is reorganised for a national crisis."
    },
    {
      id: "mon_home_front", name: "Home Front Mobilisation", days: 35, x: 0, y: 4, branch: "political",
      icon: "f-fist",
      requires: ["mon_wartime_cabinet"],
      year: 1943,
      modifiers: { manpowerRate: 0.01 },
      text: "Herd-keepers and farmers are drawn into war production, and the countryside works for the Soviet Union."
    },
    {
      id: "mon_reconstruction", name: "Post-War Reconstruction", days: 35, x: 0, y: 5, branch: "political",
      icon: "f-star",
      requires: ["mon_home_front"],
      year: 1945,
      modifiers: {  },
      reward: { spirit: {"id": "mon_reconstruction_spirit", "name": "Herds and Workshops Rebuilt", "modifiers": {"civOutput": 0.03, "stability": 0.02}, "text": "Peace lets Mongolia turn its war effort back to its herds, roads and first factories."}, civ: 1 },
      text: "With the war won, Mongolia looks to rebuild the country and secure a place among the post-war order."
    },
    {
      id: "mon_horse_breeding", name: "Horse Breeding and Herds", days: 70, x: 4, y: 0, branch: "economy",
      icon: "f-wheat",
      year: 1936,
      modifiers: { civOutput: 0.03 },
      text: "Mongolia's great herds of horses and cattle are managed for both domestic use and export to the Union."
    },
    {
      id: "mon_wool_industry", name: "Wool Industry", days: 70, x: 4, y: 1, branch: "economy",
      icon: "f-wheat",
      requires: ["mon_horse_breeding"],
      year: 1937,
      modifiers: { civOutput: 0.03, stability: 0.01 },
      text: "Herds are sheared at scale and the raw wool is processed and exported, a steady source of income for the war."
    },
    {
      id: "mon_coal_mining", name: "Coal and Mineral Mines", days: 70, x: 4, y: 2, branch: "economy",
      icon: "f-steel",
      requires: ["mon_wool_industry"],
      year: 1938,
      modifiers: { civOutput: 0.03, ppPerDay: 0.01 },
      text: "Coal seams in the east and mineral mines in the south are opened to fuel the growing industry."
    },
    {
      id: "mon_railway", name: "Railway Extension", days: 70, x: 4, y: 3, branch: "economy",
      icon: "f-rail",
      requires: ["mon_coal_mining"],
      year: 1939,
      modifiers: { civOutput: 0.03 },
      text: "Lines are pushed west towards the Union border, carrying troops, coal and livestock."
    },
    {
      id: "mon_livestock_exports", name: "Livestock Exports to the Union", days: 35, x: 4, y: 4, branch: "economy",
      icon: "f-wheat",
      requires: ["mon_railway"],
      year: 1941,
      modifiers: { civOutput: 0.03, stability: 0.01 },
      text: "Horses, cattle and wool flow across the border to feed the Soviet army and its economy."
    },
    {
      id: "mon_war_industry", name: "War Production", days: 70, x: 4, y: 5, branch: "industry",
      icon: "f-factory",
      requires: ["mon_livestock_exports"],
      year: 1942,
      modifiers: { milOutput: 0.03 },
      text: "Small plants make leather goods, ammunition and supplies for both the Mongolian army and its Soviet partners."
    },
    {
      id: "mon_army_expansion", name: "Army Expansion", days: 70, x: 8, y: 0, branch: "army",
      icon: "f-rifle",
      year: 1936,
      modifiers: { manpowerRate: 0.02 },
      text: "New regiments are raised in the steppe, and the army is reorganised for modern warfare."
    },
    {
      id: "mon_infantry", name: "Infantry Modernisation", days: 70, x: 8, y: 1, branch: "army",
      icon: "f-rifle",
      requires: ["mon_army_expansion"],
      year: 1937,
      modifiers: { milOutput: 0.03 },
      text: "The infantry is equipped with Soviet weapons and trained under Soviet advisors."
    },
    {
      id: "mon_mechanisation", name: "Mechanisation", days: 70, x: 8, y: 2, branch: "army",
      icon: "f-tank",
      requires: ["mon_infantry"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "Trucks and light armour are introduced to give the steppe army mobile strike power."
    },
    {
      id: "mon_khalkhin_gol", name: "The Khalkhin Gol Conflict", days: 70, x: 8, y: 3, branch: "army",
      icon: "f-swords",
      requires: ["mon_mechanisation"],
      year: 1939,
      modifiers: { stability: 0.03 },
      text: "In 1939 the Mongolian army, with Soviet tanks, fights the Japanese in the Khalkhin Gol valley. A decisive joint victory."
    },
    {
      id: "mon_tank_column", name: "Revolutionary Tank Column", days: 70, x: 8, y: 4, branch: "army",
      icon: "f-tank",
      requires: ["mon_khalkhin_gol"],
      year: 1941,
      modifiers: { milOutput: 0.03 },
      text: "Mongolians raise money for a tank column, 'Revolutionary Mongolia', which is handed to the Red Army."
    },
    {
      id: "mon_volunteer", name: "Soviet War Support", days: 70, x: 8, y: 5, branch: "army",
      icon: "f-flag",
      requires: ["mon_tank_column"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "mon_volunteer_spirit", "name": "Red Army Support", "modifiers": {"milOutput": 0.03, "manpowerRate": 0.04}, "text": "Units and supplies sent to the Red Army raise war output."} },
      text: "Mongolia sends horses, meat, wool and warm clothing to the Red Army, and its people pay for a tank column and an air squadron for the Eastern Front."
    },
    {
      id: "mon_japanese_war", name: "War Against Japan", days: 35, x: 8, y: 6, branch: "army",
      actions: [{ type: "event", target: "self", event: "mon_ev_war_on_japan" }],
      icon: "f-swords",
      requires: ["mon_volunteer"],
      year: 1945,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "mon_japanese_war_spirit", "name": "Manchuria Liberated", "modifiers": {"milOutput": 0.05, "trainingTime": -0.04}, "text": "War against Japan hardens the fighting force."} },
      text: "In August 1945 Mongolia declares war on Japan and its troops invade Manchuria from the west."
    },
    {
      id: "mon_air_force", name: "Mongolian Air Force", days: 70, x: 12, y: 0, branch: "air",
      icon: "f-plane",
      year: 1936,
      modifiers: { researchSpeed: 0.02 },
      text: "With Soviet trainers and advisors, the Mongolian air force is raised to guard the borders."
    },
    {
      id: "mon_airfields", name: "Airfields", days: 70, x: 12, y: 1, branch: "air",
      icon: "f-plane",
      requires: ["mon_air_force"],
      year: 1937,
      modifiers: { civOutput: 0.02 },
      text: "Fields are built along the borders to give the air force a reach over the open steppe."
    },
    {
      id: "mon_soviet_aid", name: "Soviet Air Aid", days: 70, x: 12, y: 2, branch: "air",
      icon: "f-plane",
      requires: ["mon_airfields"],
      year: 1939,
      modifiers: { milOutput: 0.03 },
      text: "Soviet aircraft and spare parts are sent to the Mongolian air force, with Soviet pilots attached."
    },
    {
      id: "mon_air_defence", name: "Air Defence", days: 70, x: 12, y: 3, branch: "air",
      icon: "f-plane",
      requires: ["mon_soviet_aid"],
      year: 1942,
      modifiers: {  },
      reward: { tech: ["aa_2"] },
      text: "Anti-aircraft guns and early warning are posted along the critical border sectors."
    },
    {
      id: "mon_patriotic_war", name: "Pacific Air Campaign", days: 35, x: 12, y: 4, branch: "air",
      icon: "f-plane",
      requires: ["mon_air_defence"],
      year: 1945,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "mon_patriotic_war_spirit", "name": "Pacific Air Campaign", "modifiers": {"milOutput": 0.04, "researchSpeed": 0.03}, "text": "Air participation in the final war sharpens capabilities."} },
      text: "Mongolian aircraft join the allied air campaigns over Manchuria in the final war against Japan."
    },
    {
      id: "mon_soviet_treaty", name: "The Mutual Assistance Protocol", days: 35, x: 16, y: 0, branch: "diplomacy",
      icon: "f-handshake",
      requires: ["mon_people_state"],
      year: 1939,
      modifiers: { stability: 0.03 },
      text: "The Mongolian-Soviet Protocol of Mutual Assistance, signed in March 1936, binds the two states, and Soviet troops are stationed on Mongolian soil."
    },
    {
      id: "mon_comintern", name: "The Comintern", days: 35, x: 16, y: 1, branch: "diplomacy",
      icon: "f-star",
      requires: ["mon_soviet_treaty"],
      year: 1940,
      modifiers: { stability: 0.02 },
      text: "Mongolia is a full member of the Comintern, and its foreign policy is shaped by the Union's line."
    },
    {
      id: "mon_japanese_tensions", name: "Japanese Tensions", days: 35, x: 16, y: 2, branch: "diplomacy",
      icon: "f-map",
      requires: ["mon_comintern"],
      year: 1941,
      modifiers: { stability: -0.02 },
      text: "Japan's ambitions in Manchuria and the Far East bring the borders to a flashpoint."
    },
    {
      id: "mon_soviet_alliance", name: "Alliance with the Union", days: 35, x: 16, y: 3, branch: "diplomacy",
      icon: "f-handshake",
      requires: ["mon_japanese_tensions"],
      year: 1943,
      modifiers: { stability: 0.03, manpowerRate: 0.01 },
      text: "Mongolia commits to a full alliance with the Soviet Union for the war, with Soviet guarantees of the border."
    },
    {
      id: "mon_postwar_order", name: "The Post-War Order", days: 35, x: 16, y: 4, branch: "diplomacy",
      actions: [{ type: "event", target: "self", event: "mon_ev_independence_vote" }],
      icon: "f-flag",
      requires: ["mon_soviet_alliance"],
      year: 1945,
      modifiers: {  },
      reward: { spirit: {"id": "mon_postwar_order_spirit", "name": "Post-War Settlement", "modifiers": {"stability": 0.04, "ppPerDay": 0.03}, "text": "A settled post-war place steadies the state and diplomacy."}, civ: 1 },
      text: "With Japan defeated, Mongolia signs the post-war settlement and secures its place in the new order."
    },
    {"id": "mon_political_crossroads", "name": "The Crossroads of Choice", "days": 35, "x": 22, "y": 1, "branch": "political", "requires": ["mon_choibalsan"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Sets the stage for Mongolia's political future after Choibalsan's party takes power.", "icon": "f-flag"},
    {"id": "mon_comm_first", "name": "The People's Revolutionary Party", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "communist", "requires": ["mon_political_crossroads"], "excludes": ["mon_dem_first", "mon_fasc_first", "mon_lama_first"], "year": 1937, "modifiers": {"milBuild": 0.03, "stability": 0.02}, "reward": {"mil": 1}, "text": "Choibalsan tightens the People's Revolutionary Party's hold on a state it has ruled since 1921, binding it closer to Moscow.", "icon": "f-fist"},
    {"id": "mon_comm_second", "name": "The Great Repression", "days": 35, "x": 19, "y": 3, "branch": "political", "path": "communist", "requires": ["mon_comm_first"], "year": 1938, "modifiers": {"stability": -0.03}, "reward": {"civ": 1}, "text": "In the 1937-39 Great Repression, monasteries and religious figures are suppressed and opponents purged.", "icon": "f-eye", "actions": [{"type": "event", "target": "self", "event": "mon_ev_great_repression"}]},
    {"id": "mon_comm_third", "name": "The Soviet Alliance", "days": 35, "x": 18, "y": 4, "branch": "political", "path": "communist", "requires": ["mon_comm_second"], "year": 1938, "modifiers": {"milBuild": 0.03, "researchSpeed": 0.02}, "reward": {"infra": 2}, "text": "Mongolia signs a defensive alliance with the USSR and commits to Soviet-aligned foreign policy.", "icon": "f-flag"},
    {"id": "mon_comm_final", "name": "Victory at Khalkhin Gol", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "communist", "requires": ["mon_comm_third"], "year": 1939, "modifiers": {"milBuild": 0.04, "stability": 0.02}, "reward": {"ideology": "communist", "spirit": {"id": "mon_spirit_khalkhin_gol", "name": "Khalkhin Gol Spirit", "text": "Soldiers feel steady against the frontier, and the Soviet alliance holds as a trusted shield.", "modifiers": {"milBuild": 0.03, "stability": 0.02}}}, "text": "Victory at Khalkhin Gol in 1939 repels Japanese forces and strengthens the Soviet alliance.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "mon_ev_zhukov_command"}]},
    {"id": "mon_dem_first", "name": "The Moderate Course", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "democratic", "requires": ["mon_political_crossroads"], "excludes": ["mon_comm_first", "mon_fasc_first", "mon_lama_first"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1}, "text": "Following Genden's and Amar's moderate course, the government slows collectivisation and resists Moscow's demands against the monasteries.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "mon_ev_genden_refuses"}]},
    {"id": "mon_dem_second", "name": "Protection of the Monasteries", "days": 35, "x": 21, "y": 3, "branch": "political", "path": "democratic", "requires": ["mon_dem_first"], "year": 1938, "modifiers": {"civOutput": 0.02, "stability": 0.02}, "reward": {"civ": 2}, "text": "Monasteries and lamas are protected; religious life continues alongside a new state.", "icon": "f-crown"},
    {"id": "mon_dem_third", "name": "The Great Khural", "days": 35, "x": 20, "y": 4, "branch": "political", "path": "democratic", "requires": ["mon_dem_second"], "year": 1938, "modifiers": {"civOutput": 0.03, "stability": 0.02}, "reward": {"civ": 1, "mil": 1}, "text": "A Great Khural convenes with meaningful power over policy and elections.", "icon": "f-ballot"},
    {"id": "mon_dem_final", "name": "The Protected Republic", "days": 70, "x": 21, "y": 5, "branch": "political", "path": "democratic", "requires": ["mon_dem_third"], "year": 1939, "modifiers": {"civOutput": 0.04, "stability": 0.02}, "reward": {"ideology": "democratic", "spirit": {"id": "mon_spirit_khural", "name": "Great Khural Spirit", "text": "Citizens live in a protected, moderate republic, arguing in elected bodies while belief and ritual are kept intact.", "modifiers": {"civOutput": 0.03, "stability": 0.02}}}, "text": "A protected, moderate republic endures with real representation and preserved religion.", "icon": "f-flag"},
    {"id": "mon_fasc_first", "name": "The Pan-Mongol Appeal", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "fascist", "requires": ["mon_political_crossroads"], "excludes": ["mon_comm_first", "mon_dem_first", "mon_lama_first"], "year": 1937, "modifiers": {"milBuild": 0.03, "ppPerDay": 0.02}, "reward": {"mil": 1}, "text": "Pan-Mongol forces argue Mongolia should unite with Japan's Mengjiang and resist outside pressure.", "icon": "f-fist"},
    {"id": "mon_fasc_second", "name": "The Greater Mongolia", "days": 35, "x": 24, "y": 3, "branch": "political", "path": "fascist", "requires": ["mon_fasc_first"], "year": 1938, "modifiers": {"milBuild": 0.04}, "reward": {"mil": 2}, "text": "A greater Mongolia is proclaimed, allied with Japan's Mengjiang region.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "mon_ev_de_wang"}]},
    {"id": "mon_fasc_third", "name": "Ties with Mengjiang", "days": 35, "x": 23, "y": 4, "branch": "political", "path": "fascist", "requires": ["mon_fasc_second"], "year": 1939, "modifiers": {"milBuild": 0.03, "researchSpeed": 0.02}, "reward": {"infra": 2}, "text": "Economic and military ties with Mengjiang deepen into a shared pan-Mongol sphere.", "icon": "f-star"},
    {"id": "mon_fasc_final", "name": "The United Mongolia", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "fascist", "requires": ["mon_fasc_third"], "year": 1939, "modifiers": {"milBuild": 0.04, "stability": 0.02}, "reward": {"ideology": "fascist", "spirit": {"id": "mon_spirit_greater_mongolia", "name": "Greater Mongolia Spirit", "text": "Mongolia is drawn toward a Japanese-aligned, pan-Mongol sphere, with politics widening beyond old borders.", "modifiers": {"milBuild": 0.03, "ppPerDay": 0.02}}}, "text": "A Japanese-aligned Mongolia is consolidated as part of a pan-Mongol sphere.", "icon": "f-star"},
    {"id": "mon_lama_first", "name": "The High Lamas' Call", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["mon_political_crossroads"], "excludes": ["mon_comm_first", "mon_dem_first", "mon_fasc_first"], "year": 1937, "modifiers": {"stability": 0.02, "civOutput": 0.02}, "reward": {"civ": 1}, "text": "High lamas call for restoration of Buddhist institutions and independence.", "icon": "f-crown"},
    {"id": "mon_lama_second", "name": "The Buddhist Restoration", "days": 35, "x": 26, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["mon_lama_first"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "The Buddhist revival restores monasteries and lamas as pillars of the state.", "icon": "f-crown", "actions": [{"type": "event", "target": "self", "event": "mon_ev_monastery_schools"}]},
    {"id": "mon_lama_third", "name": "Balancing the Powers", "days": 35, "x": 25, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["mon_lama_second"], "year": 1939, "modifiers": {"researchSpeed": 0.02, "stability": 0.02}, "reward": {"infra": 1}, "text": "Mongolia balances China, the USSR and Japan to preserve neutrality.", "icon": "f-eye"},
    {"id": "mon_lama_final", "name": "An Independent Mongolia", "days": 70, "x": 26, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["mon_lama_third"], "year": 1939, "modifiers": {"stability": 0.04, "civOutput": 0.02}, "reward": {"ideology": "nonaligned", "spirit": {"id": "mon_spirit_revival", "name": "Buddhist Revival Spirit", "text": "Buddhist-minded citizens keep their faith and local ways while living between rival great powers.", "modifiers": {"stability": 0.03, "civOutput": 0.02}}}, "text": "An independent, Buddhist-oriented Mongolia endures between the great powers.", "icon": "f-crown"},
    {"id": "mon_ind_first", "name": "The Ulaanbaatar Industrial Combine", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["mon_choibalsan"], "year": 1936, "modifiers": {"civOutput": 0.03, "researchSpeed": 0.02}, "reward": {"civ": 2, "tech": ["tools_1"]}, "text": "The Ulaanbaatar Industrial Combine processes wool and hides, laying the basis for light industry.", "icon": "f-factory"},
    {"id": "mon_ind_second", "name": "The Nalaikh Coal Mine", "days": 35, "x": 29, "y": 2, "branch": "industry", "requires": ["mon_ind_first"], "year": 1937, "modifiers": {"civOutput": 0.03, "stability": 0.01}, "reward": {"infra": 2}, "text": "The Nalaikh coal mine opens, supplying fuel for industry and rail.", "icon": "f-gears"},
    {"id": "mon_ind_third", "name": "The Nalaikh Railway", "days": 35, "x": 28, "y": 3, "branch": "industry", "requires": ["mon_ind_second"], "year": 1937, "modifiers": {"milBuild": 0.02, "civOutput": 0.02}, "reward": {"infra": 2}, "text": "The narrow-gauge Nalaikh railway links the mines to Ulaanbaatar.", "icon": "f-rail"},
    {"id": "mon_ind_fourth", "name": "The Road to Kyakhta", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["mon_ind_third"], "year": 1938, "modifiers": {"civOutput": 0.03}, "reward": {"infra": 1, "mil": 1}, "text": "A road to Kyakhta and the Soviet border opens trade with Russia.", "icon": "f-rail", "actions": [{"type": "event", "target": "self", "event": "mon_ev_kyakhta_road"}]},
    {"id": "mon_ind_fifth", "name": "The State Livestock Farms", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["mon_ind_fourth"], "year": 1938, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "State livestock farms organize herds for export and local consumption.", "icon": "f-flag"},
    {"id": "mon_ind_sixth", "name": "Wool and Hide Exports", "days": 35, "x": 29, "y": 6, "branch": "industry", "requires": ["mon_ind_fifth"], "year": 1939, "modifiers": {"civOutput": 0.04, "stability": 0.01}, "reward": {"civ": 2, "infra": 1}, "text": "Wool and hide exports to the USSR fund industry and trade.", "icon": "f-ship"},
    {"id": "mon_ind_seventh", "name": "The Ulaanbaatar Power Station", "days": 35, "x": 28, "y": 7, "branch": "industry", "requires": ["mon_ind_sixth"], "year": 1940, "modifiers": {"civOutput": 0.03, "researchSpeed": 0.02}, "reward": {"infra": 2, "tech": ["synth_fuel"]}, "text": "The Ulaanbaatar power station brings electricity to the capital.", "icon": "f-gears"},
    {"id": "mon_ind_eighth", "name": "The Army Workshops", "days": 70, "x": 29, "y": 8, "branch": "industry", "requires": ["mon_ind_seventh"], "year": 1941, "modifiers": {"milBuild": 0.04}, "reward": {"mil": 2, "tech": ["mt_1"]}, "text": "Army workshops produce equipment and repair vehicles for the Mongolian army.", "icon": "f-factory"},
    {"id": "mon_dip_protocol", "name": "The 1936 Protocol", "days": 35, "x": 31, "y": 1, "branch": "diplomacy", "path": "diplomacy", "requires": ["mon_choibalsan"], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "The 1936 Protocol of Mutual Assistance with the USSR deepens the Soviet-Mongol alliance and anchors Mongolia's security in Union support.", "icon": "f-flag"},
    {"id": "mon_dip_garrisons", "name": "Soviet Garrisons", "days": 70, "x": 31, "y": 2, "branch": "diplomacy", "path": "diplomacy", "requires": ["mon_dip_protocol"], "year": 1937, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "Soviet garrisons arrive across Mongolia, strengthening the frontier and tying the republic's defense to Union troops.", "icon": "f-star"},
    {"id": "mon_dip_manzhouli", "name": "Failed Manzhouli Talks", "days": 35, "x": 31, "y": 3, "branch": "diplomacy", "path": "diplomacy", "requires": ["mon_dip_garrisons"], "year": 1937, "modifiers": {"stability": 0.03}, "reward": {"spirit": {"id": "mon_spirit_border", "name": "Border Resolve", "text": "Men on the frontier stay alert, with talks failed and clashes feared along the unresolved border.", "modifiers": {"stability": 0.02}}}, "text": "Talks with Manchukuo at Manzhouli break down, leaving the eastern border dispute unresolved and clashes along the frontier likely.", "icon": "f-ballot"},
    {"id": "mon_dip_khalkhyn", "name": "Khalkhyn Gol Claims", "days": 70, "x": 31, "y": 4, "branch": "diplomacy", "path": "diplomacy", "requires": ["mon_dip_manzhouli"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Mongolia reaffirms its claims on the disputed Khalkhyn Gol border, hardening its position against Manchukuo.", "icon": "f-eye"},
    {"id": "mon_army_cavalry", "name": "Cavalry Divisions", "days": 35, "x": 33, "y": 1, "branch": "army", "path": "army", "requires": ["mon_army_expansion"], "year": 1936, "modifiers": {"milBuild": 0.04}, "reward": {"mil": 2}, "text": "Cavalry divisions expand across the steppe, giving the Mongolian army a fast mounted arm.", "icon": "f-fist"},
    {"id": "mon_army_instructors", "name": "Soviet Instructors", "days": 70, "x": 33, "y": 2, "branch": "army", "path": "army", "requires": ["mon_army_cavalry"], "year": 1937, "modifiers": {"trainingTime": -0.03}, "reward": {"mil": 1}, "text": "Soviet military instructors train officers and troops, raising the professionalism of the cavalry divisions.", "icon": "f-gears"},
    {"id": "mon_army_school", "name": "Sükhbaatar School", "days": 35, "x": 33, "y": 3, "branch": "army", "path": "army", "requires": ["mon_army_instructors"], "year": 1938, "modifiers": {"trainingTime": -0.03}, "reward": {"mil": 1}, "text": "The Sükhbaatar military school in Ulaanbaatar expands, training Mongolian officers to command alongside their Soviet advisers.", "icon": "f-star"},
    {"id": "mon_army_border", "name": "Eastern Border Guards", "days": 70, "x": 33, "y": 4, "branch": "army", "path": "army", "requires": ["mon_army_school"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"mil": 2}, "text": "Border guard posts on the eastern steppe harden the frontier against Manchukuo encroachment.", "icon": "f-eye"}
  ],
};
