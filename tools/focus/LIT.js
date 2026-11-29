'use strict';

// LIT focus tree (generated from tree-LIT.fixed2.json).
module.exports = {
  tag: "LIT",
  focuses: [
    {
      id: "lit_smetana_rule", name: "The Smetona Government", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-crown",
      year: 1936,
      modifiers: { stability: 0.03 },
      text: "Antanas Smetona leads an independent Lithuania that has grown from a fragile republic into a stronger, more centralised state, with the army and the civil service tightened against the growing threats of the era."
    },
    {
      id: "lit_modernisation", name: "Modernisation of the State", days: 70, x: 0, y: 1, branch: "political",
      icon: "f-fist",
      requires: ["lit_smetana_rule"],
      year: 1937,
      modifiers: { popGrowth: 0.02, civOutput: 0.02 },
      text: "Administrative reforms, expanded education and a stronger central bureaucracy bring order to the young republic and lay the groundwork for the changes to come."
    },
    {
      id: "lit_constitution_1938", name: "The June 28 Constitution", days: 70, x: 0, y: 2, branch: "political",
      icon: "f-fist",
      requires: ["lit_modernisation"],
      year: 1938,
      modifiers: { stability: 0.02 },
      text: "A new constitution concentrates power in the executive and weakens parliament, a step Smetona takes to steady the state against the pressure of foreign powers."
    },
    {
      id: "lit_soviet_ultimatum", name: "The Soviet Ultimatum", days: 70, x: 0, y: 3, branch: "political",
      icon: "f-flag",
      requires: ["lit_constitution_1938"],
      year: 1939,
      modifiers: { stability: -0.02 },
      text: "The Soviet Union demands the stationing of Soviet troops on Lithuanian soil. The Lithuanian government is forced to accept, a humiliating step that marks the beginning of the end of independence."
    },
    {
      id: "lit_soviet_occupation", name: "Soviet Occupation", days: 70, x: 0, y: 4, branch: "political",
      actions: [{ type: "event", target: "self", event: "lit_ev_smetona_leaves" }],
      icon: "f-flag",
      requires: ["lit_soviet_ultimatum"],
      year: 1940,
      modifiers: { stability: -0.03 },
      text: "The Soviet Union occupies Lithuania, and a Soviet puppet regime is installed in Vilnius. The republic is absorbed into the Lithuanian Soviet Socialist Republic, ending its sovereignty."
    },
    {
      id: "lit_gov_in_exile", name: "The Supreme Committee", days: 70, x: 0, y: 5, branch: "political",
      actions: [{ type: "event", target: "self", event: "lit_ev_legion_boycott" }],
      icon: "f-flag",
      requires: ["lit_soviet_occupation"],
      year: 1943,
      modifiers: { stability: 0.02 },
      text: "In November 1943 underground parties form the Supreme Committee for the Liberation of Lithuania, claiming to speak for the occupied nation."
    },
    {
      id: "lit_independence_restored", name: "Soviet Re-Occupation", days: 70, x: 0, y: 6, branch: "political",
      icon: "f-crown",
      requires: ["lit_gov_in_exile"],
      year: 1945,
      modifiers: { stability: -0.02 },
      text: "When the war ends, the Soviet Union reasserts control over Lithuania. The country remains under Soviet occupation as part of the Soviet bloc, and independence is never restored."
    },
    {
      id: "lit_agriculture", name: "Agricultural Modernisation", days: 70, x: 4, y: 0, branch: "economy",
      icon: "f-house",
      requires: ["lit_smetana_rule"],
      year: 1936,
      modifiers: { civOutput: 0.03, popGrowth: 0.02 },
      text: "The Lithuanian countryside is the backbone of the economy; modernisation of farming and the export of grain and livestock strengthens the state."
    },
    {
      id: "lit_industry_1938", name: "Industry and Trade", days: 70, x: 4, y: 1, branch: "economy",
      icon: "f-factory",
      requires: ["lit_agriculture"],
      year: 1938,
      modifiers: { civOutput: 0.03, ppPerDay: 0.01 },
      text: "Small factories, timber processing and the growing trade with Europe give Lithuania a more diversified and resilient economy."
    },
    {
      id: "lit_soviet_economy", name: "The Soviet Economy", days: 70, x: 4, y: 2, branch: "economy",
      icon: "f-factory",
      requires: ["lit_soviet_occupation"],
      year: 1940,
      modifiers: { civOutput: 0.02, manpowerRate: 0.02 },
      text: "Under Soviet rule the economy is reorganised into a planned system, with collectivisation of the land and centralised industry replacing the free market."
    },
    {
      id: "lit_wartime_production", name: "Wartime Production", days: 70, x: 4, y: 3, branch: "economy",
      icon: "f-gears",
      requires: ["lit_soviet_economy"],
      year: 1943,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "The occupied country's industry is turned to support the war effort, with factories producing equipment for the armies that pass through."
    },
    {
      id: "lit_reconstruction", name: "Reconstruction", days: 70, x: 4, y: 4, branch: "economy",
      icon: "f-house",
      requires: ["lit_wartime_production"],
      year: 1945,
      modifiers: { civBuild: 0.03, popGrowth: 0.02 },
      text: "After the war the country looks to rebuild what was lost, restoring agriculture, industry and the civic life that the conflict disrupted."
    },
    {
      id: "lit_army", name: "The Lithuanian Army", days: 70, x: 8, y: 0, branch: "army",
      icon: "f-rifle",
      requires: ["lit_smetana_rule"],
      year: 1936,
      modifiers: { milOutput: 0.03, manpowerRate: 0.02 },
      text: "The Lithuanian Army is raised to defend the young republic, with units stationed along the border to guard against the threats of the great powers."
    },
    {
      id: "lit_military_modernisation", name: "Military Modernisation", days: 70, x: 8, y: 1, branch: "army",
      icon: "f-rifle",
      requires: ["lit_army"],
      year: 1938,
      modifiers: { milOutput: 0.03, trainingTime: -0.02 },
      text: "The army receives modern rifles, light artillery and better training, preparing it for the conflicts that the era brings."
    },
    {
      id: "lit_defence_vilnius", name: "Defence of Vilnius", days: 70, x: 8, y: 2, branch: "army",
      icon: "f-fort",
      requires: ["lit_military_modernisation"],
      year: 1939,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "The capital and the surrounding region are fortified to resist any invasion, with fortifications and reserves concentrated on the western and northern borders."
    },
    {
      id: "lit_air_force", name: "The Air Force", days: 70, x: 12, y: 0, branch: "air",
      icon: "f-plane",
      requires: ["lit_smetana_rule"],
      year: 1936,
      modifiers: { researchSpeed: 0.02 },
      text: "A small air force is raised to provide air cover and reconnaissance, with a few fighters and light aircraft for the republic."
    },
    {
      id: "lit_air_training", name: "Air Training and Airfields", days: 70, x: 12, y: 1, branch: "air",
      icon: "f-radar",
      requires: ["lit_air_force"],
      year: 1938,
      modifiers: { civOutput: 0.02, researchSpeed: 0.02 },
      text: "New airfields and expanded pilot training give the air force a more capable and responsive force."
    },
    {
      id: "lit_exile_aviation", name: "Lost Wings", days: 70, x: 12, y: 2, branch: "air",
      icon: "f-plane",
      requires: ["lit_gov_in_exile"],
      year: 1943,
      modifiers: { researchSpeed: 0.02, milOutput: 0.02 },
      text: "The Lithuanian air force is gone; its aircraft were taken over by the Red Army in 1940 and its pilots scattered."
    },
    {
      id: "lit_air_defence", name: "Air Defence Network", days: 70, x: 12, y: 3, branch: "air",
      icon: "f-radar",
      requires: ["lit_gov_in_exile"],
      year: 1944,
      modifiers: { milOutput: 0.02, researchSpeed: 0.02 },
      text: "Antiaircraft guns and early-warning stations are laid out to guard the coasts and the capital against air raids."
    },
    {
      id: "lit_industry", name: "The Industrial Base", days: 70, x: 16, y: 0, branch: "industry",
      icon: "f-gears",
      requires: ["lit_smetana_rule"],
      year: 1936,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Timber, paper and light manufacturing form the core of the Lithuanian industry, with new plants and infrastructure built up."
    },
    {
      id: "lit_soviet_industry", name: "Soviet Industry", days: 70, x: 16, y: 1, branch: "industry",
      icon: "f-factory",
      requires: ["lit_soviet_occupation"],
      year: 1940,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "The Soviet Union builds heavy industry in the occupied country, with steel, machinery and armaments plants integrated into the Soviet economy."
    },
    {
      id: "lit_post_war_industry", name: "Post-War Industry", days: 70, x: 16, y: 3, branch: "industry",
      icon: "f-factory",
      requires: ["lit_independence_restored"],
      year: 1945,
      modifiers: { civBuild: 0.03, civOutput: 0.03 },
      text: "When the war ends, the country rebuilds its industrial base, with new factories and infrastructure to serve the state that follows."
    },
    {"id": "lit_political_crossroads", "name": "The Crossroads", "days": 35, "x": 22, "y": 1, "branch": "political", "requires": ["lit_smetana_rule"], "year": 1937, "modifiers": {"stability": -0.02}, "reward": {"civ": 1}, "text": "The 1937 political crisis in interwar Lithuania forces the nation to choose between authoritarian nationalism, fascism, democratic renewal or communist resistance.", "icon": "f-star"},
    {"id": "lit_smet_first", "name": "The Nationalist Union", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["lit_political_crossroads"], "excludes": ["lit_fasc_first", "lit_dem_first", "lit_comm_first"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Antanas Smetona consolidates the Lithuanian Nationalist Union, tightening the authoritarian grip on the state.", "icon": "f-flag"},
    {"id": "lit_smet_second", "name": "The 1938 Constitution", "days": 35, "x": 18, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["lit_smet_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "The authoritarian 1938 constitution is adopted, strengthening the executive and curbing the Seimas under the Tautininkai state.", "icon": "f-flag"},
    {"id": "lit_smet_third", "name": "The Tautininkai State", "days": 35, "x": 19, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["lit_smet_second"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"mil": 1}, "text": "The Tautininkai (national-people's) state model is consolidated, aligning society behind the nationalist authoritarian regime.", "icon": "f-crown"},
    {"id": "lit_smet_final", "name": "The Nationalist State", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["lit_smet_third"], "year": 1939, "modifiers": {"stability": 0.05}, "reward": {"ideology": "nonaligned", "spirit": {"id": "lit_smet_spirit", "name": "National Unity", "text": "A consolidated non-aligned nationalist state binds society and the army together.", "modifiers": {"stability": 0.03, "ppPerDay": 0.02}}}, "text": "Lithuania emerges as a consolidated non-aligned nationalist state, with the Tautininkai ideology binding society and the army.", "icon": "f-flag"},
    {"id": "lit_fasc_first", "name": "The Iron Wolf", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "fascist", "requires": ["lit_political_crossroads"], "excludes": ["lit_smet_first", "lit_dem_first", "lit_comm_first"], "year": 1937, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "Augustinas Voldemaras builds the Iron Wolf movement, linking youth and paramilitary groups to a radical nationalist cause.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "lit_ev_voldemaras"}]},
    {"id": "lit_fasc_second", "name": "The Wolf Legions", "days": 35, "x": 20, "y": 3, "branch": "political", "path": "fascist", "requires": ["lit_fasc_first"], "year": 1938, "modifiers": {"milOutput": 0.02, "trainingTime": 0.02}, "reward": {"mil": 1}, "text": "Paramilitary wolf legions are organized, expanding youth conscription and martial training in Lithuania.", "icon": "f-fist"},
    {"id": "lit_fasc_third", "name": "The Fascist State", "days": 35, "x": 21, "y": 4, "branch": "political", "path": "fascist", "requires": ["lit_fasc_second"], "year": 1938, "modifiers": {"stability": 0.02, "milOutput": 0.02}, "reward": {"mil": 1}, "text": "Radical nationalist forces push fascist-style reorganization of the state, centralized and militarized.", "icon": "f-fist"},
    {"id": "lit_fasc_final", "name": "The Iron Wolf State", "days": 70, "x": 21, "y": 5, "branch": "political", "path": "fascist", "requires": ["lit_fasc_third"], "year": 1939, "modifiers": {"milOutput": 0.05}, "reward": {"ideology": "fascist", "spirit": {"id": "lit_fasc_spirit", "name": "Iron Will", "text": "A militarized fascist-style state shapes society and the armed forces.", "modifiers": {"milOutput": 0.04, "stability": 0.02}}}, "text": "Lithuania embraces a fascist-style militarized state, with the Iron Wolf ideology shaping society and the armed forces.", "icon": "f-fist"},
    {"id": "lit_dem_first", "name": "The Democratic Renewal", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "democratic", "requires": ["lit_political_crossroads"], "excludes": ["lit_smet_first", "lit_fasc_first", "lit_comm_first"], "year": 1937, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 1}, "text": "The Christian Democrats and Peasant Populists organize democratic renewal movements across Lithuania.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "lit_ev_opposition_cabinet"}]},
    {"id": "lit_dem_second", "name": "The Free Seimas", "days": 35, "x": 23, "y": 3, "branch": "political", "path": "democratic", "requires": ["lit_dem_first"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 1}, "text": "Pressure builds for a freely elected Seimas, restoring legislative life in Lithuania.", "icon": "f-ballot"},
    {"id": "lit_dem_third", "name": "The Coalition Government", "days": 35, "x": 24, "y": 4, "branch": "political", "path": "democratic", "requires": ["lit_dem_second"], "year": 1938, "modifiers": {"stability": 0.02, "civOutput": 0.02}, "reward": {"civ": 1}, "text": "A coalition of Christian Democrats and Peasant Populists forms a freely elected government.", "icon": "f-ballot"},
    {"id": "lit_dem_final", "name": "The Democratic Lithuania", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "democratic", "requires": ["lit_dem_third"], "year": 1939, "modifiers": {"civOutput": 0.05}, "reward": {"ideology": "democratic", "spirit": {"id": "lit_dem_spirit", "name": "Liberty", "text": "A freely elected republic restores Seimas and representative government in open debate.", "modifiers": {"civOutput": 0.04, "stability": 0.02}}}, "text": "Lithuania becomes a freely elected democratic republic, with the Seimas and representative government restored.", "icon": "f-ballot"},
    {"id": "lit_comm_first", "name": "The Underground Party", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "communist", "requires": ["lit_political_crossroads"], "excludes": ["lit_smet_first", "lit_fasc_first", "lit_dem_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "The Communist Party of Lithuania reorganizes underground, linking workers and youth in Kaunas.", "icon": "f-star"},
    {"id": "lit_comm_second", "name": "The Kaunas Workers", "days": 35, "x": 25, "y": 3, "branch": "political", "path": "communist", "requires": ["lit_comm_first"], "year": 1938, "modifiers": {"ppPerDay": 0.03, "civOutput": 0.02}, "reward": {"civ": 1}, "text": "The Kaunas workers organize strikes and factory committees under the underground party.", "icon": "f-star"},
    {"id": "lit_comm_third", "name": "The Workers' Movement", "days": 35, "x": 26, "y": 4, "branch": "political", "path": "communist", "requires": ["lit_comm_second"], "year": 1938, "modifiers": {"ppPerDay": 0.03, "stability": -0.02}, "reward": {"civ": 1}, "text": "The workers' movement spreads across the countryside and industry, challenging the ruling order.", "icon": "f-star"},
    {"id": "lit_comm_final", "name": "The Communist State", "days": 70, "x": 26, "y": 5, "branch": "political", "path": "communist", "requires": ["lit_comm_third"], "year": 1939, "modifiers": {"ppPerDay": 0.05}, "reward": {"ideology": "communist", "spirit": {"id": "lit_comm_spirit", "name": "Revolution", "text": "Workers' movement and the underground party shape the communist order.", "modifiers": {"ppPerDay": 0.04, "stability": -0.02}}}, "text": "Lithuania falls under communist rule, with the workers' movement and the underground party shaping the new order.", "icon": "f-star"},
    {"id": "lit_ind_first", "name": "Pienocentras Dairy Cooperatives", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["lit_smetana_rule"], "year": 1937, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 1, "infra": 1}, "text": "The Pienocentras dairy cooperatives expand milk processing and cooperative agriculture in interwar Lithuania.", "icon": "f-factory", "actions": [{"type": "event", "target": "self", "event": "lit_ev_butter_markets"}]},
    {"id": "lit_ind_second", "name": "Flax and Linen", "days": 35, "x": 28, "y": 2, "branch": "industry", "requires": ["lit_ind_first"], "year": 1937, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 1}, "text": "Flax and linen cultivation and processing expand across Lithuanian farms and mills.", "icon": "f-gears"},
    {"id": "lit_ind_third", "name": "Lietukis Farm Cooperative", "days": 35, "x": 29, "y": 3, "branch": "industry", "requires": ["lit_ind_second"], "year": 1938, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Lietukis, the farmers' trading cooperative, buys grain and sells fertiliser and machinery on better terms for the villages.", "icon": "f-gears"},
    {"id": "lit_ind_fourth", "name": "Klaipeda Harbour", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["lit_ind_third"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"infra": 2}, "text": "The Klaipeda harbour is developed for trade and freight, linking Lithuania to international markets.", "icon": "f-ship"},
    {"id": "lit_ind_fifth", "name": "Kaunas Light Industry", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["lit_ind_fourth"], "year": 1938, "modifiers": {"civBuild": 0.03}, "reward": {"civ": 1, "tech": ["tools_1"]}, "text": "Kaunas light industry expands textile and consumer-goods factories, employing workers in the capital region.", "icon": "f-factory"},
    {"id": "lit_ind_sixth", "name": "Peat and Power", "days": 35, "x": 28, "y": 6, "branch": "industry", "requires": ["lit_ind_fifth"], "year": 1939, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1, "tech": ["synth_fuel"]}, "text": "Peat mining and power generation are expanded to supply industry and cities with energy.", "icon": "f-gears"},
    {"id": "lit_ind_seventh", "name": "The Railway Network", "days": 35, "x": 29, "y": 7, "branch": "industry", "requires": ["lit_ind_sixth"], "year": 1939, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2, "tech": ["construction_1"]}, "text": "The railway network is modernized and extended, linking cities, ports and industrial districts.", "icon": "f-rail"},
    {"id": "lit_ind_eighth", "name": "Kaunas Fortress and Army Workshops", "days": 70, "x": 29, "y": 8, "branch": "industry", "requires": ["lit_ind_seventh"], "year": 1940, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2, "infra": 1, "tech": ["mt_1"]}, "text": "The Kaunas fortress and army workshops are reinforced, producing equipment and munitions for the armed forces.", "icon": "f-factory"},
    {"id": "lit_army_riflemen", "name": "The Riflemen's Union", "days": 35, "x": 8, "y": 3, "branch": "army", "path": "army", "requires": ["lit_defence_vilnius"], "year": 1937, "modifiers": {"manpowerRate": 0.03}, "reward": {"mil": 1}, "text": "Expands the Riflemen's Union into a larger volunteer reserve, raising trained manpower for the defence of Lithuania.", "icon": "f-star"},
    {"id": "lit_army_war_school", "name": "War School Expansion", "days": 70, "x": 8, "y": 4, "branch": "army", "path": "army", "requires": ["lit_army_riflemen"], "year": 1938, "modifiers": {"trainingTime": -0.02}, "reward": {"mil": 1}, "text": "Deepens the War School in Kaunas, training more officers to command infantry and support the regular army.", "icon": "f-gears"},
    {"id": "lit_army_fortress", "name": "Kaunas Fortress Modernisation", "days": 70, "x": 9, "y": 5, "branch": "army", "path": "army", "requires": ["lit_army_war_school"], "year": 1939, "modifiers": {"milBuild": 0.03}, "reward": {"infra": 2}, "text": "Modernises the Kaunas fortress, strengthening fixed positions around the capital and its defences.", "icon": "f-fist"},
    {"id": "lit_army_weapons", "name": "Light Infantry and Machine Guns", "days": 35, "x": 8, "y": 6, "branch": "army", "path": "army", "requires": ["lit_army_fortress"], "year": 1940, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "Buys light infantry weapons and machine guns abroad, improving the basic equipment of frontline units.", "icon": "f-gears"},
    {"id": "lit_army_divisions", "name": "Three Infantry Divisions", "days": 70, "x": 9, "y": 7, "branch": "army", "path": "army", "requires": ["lit_army_weapons"], "year": 1940, "modifiers": {"manpowerRate": 0.02}, "reward": {"mil": 2}, "text": "Reorganises the three infantry divisions, giving them clearer structure and a more effective modern layout.", "icon": "f-flag"},
    {"id": "lit_army_mobilization", "name": "General Mobilisation Plan", "days": 70, "x": 8, "y": 8, "branch": "army", "path": "army", "requires": ["lit_army_divisions"], "year": 1941, "modifiers": {"ppPerDay": 0.03}, "reward": {"mil": 2}, "text": "Draws up a general mobilisation plan so the army can be reinforced quickly in an emergency.", "icon": "f-star"},
    {"id": "lit_dip_baltic_entente", "name": "Baltic Entente", "days": 35, "x": 30, "y": 1, "branch": "diplomacy", "path": "diplomacy", "requires": ["lit_smetana_rule"], "year": 1936, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "Strengthens the 1934 Baltic Entente with Latvia and Estonia as a regional mutual-defence alignment.", "icon": "f-ballot"},
    {"id": "lit_dip_league", "name": "League of Nations Appeals", "days": 35, "x": 30, "y": 2, "branch": "diplomacy", "path": "diplomacy", "requires": ["lit_dip_baltic_entente"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Pushes appeals to the League of Nations, asking international bodies to back Lithuania's demands.", "icon": "f-eye"},
    {"id": "lit_dip_poland", "name": "Polish Relations", "days": 35, "x": 31, "y": 3, "branch": "diplomacy", "path": "diplomacy", "requires": ["lit_dip_league"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 2}, "text": "Reopens relations with Poland after the March 1938 ultimatum forces Lithuania to normalise ties.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "lit_ev_polish_ultimatum"}]},
    {"id": "lit_dip_klaipeda", "name": "The Klaipėda Question", "days": 70, "x": 30, "y": 4, "branch": "diplomacy", "path": "diplomacy", "requires": ["lit_dip_poland"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"civ": 2}, "text": "Germany's March 1939 ultimatum takes the Klaipėda region and Lithuania's only port; Kaunas negotiates free-zone rights to keep its trade moving.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "lit_ev_memel_ultimatum"}]},
    {"id": "lit_dip_neutrality", "name": "Neutrality Law", "days": 35, "x": 31, "y": 5, "branch": "diplomacy", "path": "diplomacy", "requires": ["lit_dip_klaipeda"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "Adopts the 1939 neutrality law, committing Lithuania to stay out of foreign wars.", "icon": "f-flag"},
    {"id": "lit_dip_vilnius", "name": "Vilnius Question Settled", "days": 70, "x": 30, "y": 6, "branch": "diplomacy", "path": "diplomacy", "requires": ["lit_dip_neutrality"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Settles the Vilnius question: the October 1939 treaty returns Vilnius, but Soviet garrisons remain on Lithuanian soil.", "icon": "f-eye", "actions": [{"type": "event", "target": "self", "event": "lit_ev_vilnius_administration"}]},
    {"id": "lit_navy_klaipeda", "name": "The Klaipėda Port", "days": 35, "x": 33, "y": 1, "branch": "navy", "path": "navy", "requires": ["lit_smetana_rule"], "year": 1936, "modifiers": {"civOutput": 0.03}, "reward": {"infra": 2}, "text": "Develops the port of Klaipėda, Lithuania's only Baltic outlet, as a base for its navy.", "icon": "f-ship"},
    {"id": "lit_navy_smetona", "name": "Prezidentas Smetona", "days": 35, "x": 33, "y": 2, "branch": "navy", "path": "navy", "requires": ["lit_navy_klaipeda"], "year": 1937, "modifiers": {"milBuild": 0.02}, "reward": {"mil": 2}, "text": "Maintains the Prezidentas Smetona, a former German minesweeper bought in 1927, as a presidential patrol ship.", "icon": "f-ship"},
    {"id": "lit_navy_coastal_watch", "name": "Coastal Watch", "days": 35, "x": 33, "y": 3, "branch": "navy", "path": "navy", "requires": ["lit_navy_smetona"], "year": 1938, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "Organises a coastal watch along Lithuania's short Baltic coast, from Palanga to the Curonian Spit.", "icon": "f-ship"}
  ],
};
