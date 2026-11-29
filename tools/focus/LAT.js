'use strict';

// LAT focus tree (generated from tree-LAT.fixed2.json).
module.exports = {
  tag: "LAT",
  focuses: [
    {
      id: "lat_banks_rule", name: "The Latvian Republic", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-crown",
      year: 1936,
      modifiers: { stability: 0.03 },
      text: "Latvia is an independent republic in the late 1930s, a young state that balances the competing pressures of the great powers while it builds its own identity and institutions."
    },
    {
      id: "lat_state_building", name: "Building the State", days: 70, x: 0, y: 1, branch: "political",
      icon: "f-fist",
      requires: ["lat_banks_rule"],
      year: 1937,
      modifiers: { popGrowth: 0.02, civOutput: 0.02 },
      text: "The government strengthens the civil service, the courts and the schools, giving the republic the institutional backbone it needs to survive the coming storm."
    },
    {
      id: "lat_german_pact", name: "The Molotov-Ribbentrop Pact", days: 70, x: 0, y: 2, branch: "political",
      actions: [{ type: "event", target: "self", event: "lat_ev_baltic_germans" }],
      icon: "f-flag",
      requires: ["lat_state_building"],
      year: 1939,
      modifiers: { stability: 0.02 },
      text: "The Molotov-Ribbentrop Pact draws Latvia into a secret protocol, and for the moment it buys a fragile reprieve while the great powers' ambitions close in from every side."
    },
    {
      id: "lat_latgale", name: "The Soviet Ultimatum", days: 70, x: 0, y: 3, branch: "political",
      icon: "f-flag",
      requires: ["lat_german_pact"],
      year: 1939,
      modifiers: { stability: -0.02 },
      text: "In October 1939 Moscow demands a mutual assistance pact and military bases, and the republic, with no one to turn to, accepts Soviet garrisons on its soil."
    },
    {
      id: "lat_soviet_occupation", name: "Soviet Occupation", days: 70, x: 0, y: 4, branch: "political",
      actions: [{ type: "event", target: "self", event: "lat_ev_stay_in_place" }],
      icon: "f-flag",
      requires: ["lat_latgale"],
      year: 1940,
      modifiers: { stability: -0.03 },
      text: "In June 1940 the Soviet Union occupies Latvia, and a puppet regime is installed in Riga. The republic is absorbed into the Soviet Union that August."
    },
    {
      id: "lat_german_occupation", name: "The German Invasion", days: 70, x: 0, y: 5, branch: "political",
      icon: "f-flag",
      requires: ["lat_soviet_occupation"],
      year: 1941,
      modifiers: { stability: -0.02 },
      text: "In 1941 the German army sweeps through Latvia, overrunning the Soviet garrison. A puppet government is installed, and the country is drawn into the war on the Axis side."
    },
    {
      id: "lat_legion", name: "The Latvian Legion", days: 70, x: 0, y: 6, branch: "political",
      icon: "f-swords",
      requires: ["lat_german_occupation"],
      year: 1944,
      modifiers: { stability: 0.02 },
      text: "The Latvian Legion serves alongside Germany on the Eastern Front, a controversial body that draws men from the occupied country to fight in the German war, most notably in the late 1944 final battles after the collapse of the German army."
    },
    {
      id: "lat_liberation", name: "Liberation and Aftermath", days: 70, x: 0, y: 7, branch: "political",
      icon: "f-crown",
      requires: ["lat_german_occupation"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "As the war ends and the Soviet front advances, Latvia is reoccupied and the post-war order is settled. The country looks forward to a new beginning after the devastation of the war."
    },
    {
      id: "lat_livestock", name: "Livestock and Agriculture", days: 70, x: 4, y: 0, branch: "economy",
      icon: "f-house",
      requires: ["lat_banks_rule"],
      year: 1936,
      modifiers: { civOutput: 0.03, popGrowth: 0.02 },
      text: "The Latvian countryside is rich in livestock and grain, and the export of meat and produce gives the republic a solid economic base."
    },
    {
      id: "lat_ports", name: "The Ports of Riga", days: 70, x: 4, y: 1, branch: "economy",
      icon: "f-rail",
      requires: ["lat_livestock"],
      year: 1938,
      modifiers: { civOutput: 0.03, ppPerDay: 0.01 },
      text: "Riga and Liepāja are the main ports, and their expansion brings trade and industry to the coast, strengthening the republic's links with Europe."
    },
    {
      id: "lat_soviet_economy", name: "The Soviet Economy", days: 70, x: 4, y: 2, branch: "economy",
      icon: "f-factory",
      requires: ["lat_soviet_occupation"],
      year: 1940,
      modifiers: { civOutput: 0.02, manpowerRate: 0.02 },
      text: "Under Soviet rule the economy is reorganised into a planned system, with collectivisation and centralised industry replacing the free market."
    },
    {
      id: "lat_wartime_production", name: "Wartime Production", days: 70, x: 4, y: 3, branch: "economy",
      icon: "f-gears",
      requires: ["lat_soviet_economy"],
      year: 1943,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "The occupied country's industry is turned to support the war effort, with factories producing equipment for the armies that fight through."
    },
    {
      id: "lat_reconstruction", name: "Reconstruction", days: 70, x: 4, y: 4, branch: "economy",
      icon: "f-house",
      requires: ["lat_wartime_production"],
      year: 1945,
      modifiers: { civBuild: 0.03, popGrowth: 0.02 },
      text: "After the war the country looks to rebuild what was lost, restoring agriculture, industry and the civic life that the conflict disrupted."
    },
    {
      id: "lat_army", name: "The Latvian Army", days: 70, x: 8, y: 0, branch: "army",
      icon: "f-rifle",
      requires: ["lat_banks_rule"],
      year: 1936,
      modifiers: { milOutput: 0.03, manpowerRate: 0.02 },
      text: "The Latvian Army is raised to defend the republic, with units stationed along the borders to guard against the threats of the great powers."
    },
    {
      id: "lat_military_modernisation", name: "Military Modernisation", days: 70, x: 8, y: 1, branch: "army",
      icon: "f-rifle",
      requires: ["lat_army"],
      year: 1938,
      modifiers: { milOutput: 0.03, trainingTime: -0.02 },
      text: "The army receives modern rifles, light artillery and better training, preparing it for the conflicts that the era brings."
    },
    {
      id: "lat_defence_riga", name: "Defence of Riga", days: 70, x: 8, y: 2, branch: "army",
      icon: "f-fort",
      requires: ["lat_military_modernisation"],
      year: 1939,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "The capital and the surrounding region are fortified to resist any invasion, with fortifications and reserves concentrated on the western and northern borders."
    },
    {
      id: "lat_resistance", name: "The Resistance", days: 70, x: 8, y: 3, branch: "army",
      icon: "f-swords",
      requires: ["lat_german_occupation"],
      year: 1941,
      modifiers: { milOutput: 0.02, trainingTime: -0.02 },
      text: "Under occupation, a resistance movement grows up to fight the occupiers, with sabotage and intelligence work against the enemy."
    },
    {
      id: "lat_liberation_ops", name: "The Courland Pocket", days: 70, x: 8, y: 4, branch: "army",
      actions: [{ type: "event", target: "self", event: "lat_ev_central_council" }],
      icon: "f-swords",
      requires: ["lat_resistance"],
      year: 1944,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "In October 1944 the Red Army takes Riga, while German and Latvian Legion units hold out in the Courland Pocket until the end of the war."
    },
    {
      id: "lat_air_force", name: "The Air Force", days: 70, x: 12, y: 0, branch: "air",
      icon: "f-plane",
      requires: ["lat_banks_rule"],
      year: 1936,
      modifiers: { researchSpeed: 0.02 },
      text: "A small air force is raised to provide air cover and reconnaissance, with a few fighters and light aircraft for the republic."
    },
    {
      id: "lat_air_training", name: "Air Training and Airfields", days: 70, x: 12, y: 1, branch: "air",
      icon: "f-radar",
      requires: ["lat_air_force"],
      year: 1938,
      modifiers: { civOutput: 0.02, researchSpeed: 0.02 },
      text: "New airfields and expanded pilot training give the air force a more capable and responsive force."
    },
    {
      id: "lat_air_defence", name: "Air Defence Network", days: 70, x: 12, y: 2, branch: "air",
      icon: "f-radar",
      requires: ["lat_german_occupation"],
      year: 1941,
      modifiers: { milOutput: 0.02, researchSpeed: 0.02 },
      text: "Antiaircraft guns and early-warning stations are laid out to guard the coasts and the capital against air raids."
    },
    {
      id: "lat_air_liberation", name: "Pilots in Exile", days: 70, x: 12, y: 3, branch: "air",
      icon: "f-plane",
      requires: ["lat_liberation_ops"],
      year: 1944,
      modifiers: { milOutput: 0.02, researchSpeed: 0.02 },
      text: "Latvian airmen scatter: some are drawn into German service, others flee west, and the old Latvian air force is gone."
    },
    {
      id: "lat_industry", name: "The Industrial Base", days: 70, x: 16, y: 0, branch: "industry",
      icon: "f-gears",
      requires: ["lat_banks_rule"],
      year: 1936,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Timber, paper and light manufacturing form the core of the Latvian industry, with new plants and infrastructure built up."
    },
    {
      id: "lat_soviet_industry", name: "Soviet Industry", days: 70, x: 16, y: 1, branch: "industry",
      icon: "f-factory",
      requires: ["lat_soviet_occupation"],
      year: 1940,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "The Soviet Union builds heavy industry in the occupied country, with steel, machinery and armaments plants integrated into the Soviet economy."
    },
    {
      id: "lat_war_industry", name: "War Industry", days: 70, x: 16, y: 2, branch: "industry",
      icon: "f-gears",
      requires: ["lat_wartime_production"],
      year: 1943,
      modifiers: { milOutput: 0.03, civBuild: 0.02 },
      text: "The war effort drives the expansion of military production, with new plants for munitions and vehicles built to meet the demands of the conflict."
    },
    {
      id: "lat_post_war_industry", name: "Post-War Industry", days: 70, x: 16, y: 3, branch: "industry",
      icon: "f-factory",
      requires: ["lat_liberation"],
      year: 1945,
      modifiers: { civBuild: 0.03, civOutput: 0.03 },
      text: "When the war ends, the country rebuilds its industrial base, with new factories and infrastructure to serve the state that follows."
    },
    {"id": "lat_political_crossroads", "name": "The Crossroads", "days": 35, "x": 22, "y": 1, "branch": "political", "requires": ["lat_banks_rule"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Marks the moment when Latvia must decide how its post-1934 political order will be shaped.", "icon": "f-flag"},
    {"id": "lat_ulm_first", "name": "The Authoritarian Regime", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["lat_political_crossroads"], "excludes": ["lat_fasc_first", "lat_dem_first", "lat_comm_first"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Consolidates the authoritarian order after the 1934 coup, restoring Ulmanis' control and the corporatist chambers.", "icon": "f-crown"},
    {"id": "lat_ulm_second", "name": "The Leader's Rule", "days": 35, "x": 18, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["lat_ulm_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "Strengthens the authoritarian state led by Ulmanis, who serves as Leader and President, pacifying the political scene.", "icon": "f-crown"},
    {"id": "lat_ulm_third", "name": "The Corporatist Order", "days": 35, "x": 19, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["lat_ulm_second"], "year": 1938, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Organizes society through corporatist chambers, giving the authoritarian regime a broad base of support.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "lat_ev_ulmanis_buyouts"}]},
    {"id": "lat_ulm_final", "name": "Ulmanis' Order", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["lat_ulm_third"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"ideology": "nonaligned", "spirit": {"id": "lat_spirit_ulmanis", "name": "Ulmanis' Order", "text": "Latvia stays non-aligned under Ulmanis' authoritarian order, with politics kept firm and quiet.", "modifiers": {"stability": 0.03}}}, "text": "Completes the authoritarian order of Latvia, keeping the state non-aligned under Ulmanis' leadership.", "icon": "f-flag"},
    {"id": "lat_fasc_first", "name": "The Thunder Cross", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "fascist", "requires": ["lat_political_crossroads"], "excludes": ["lat_ulm_first", "lat_dem_first", "lat_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Recruits the Thunder Cross movement under Gustavs Celmins, building an ultranationalist mass base.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "lat_ev_thunder_cross"}]},
    {"id": "lat_fasc_second", "name": "Celmins' Grey Shirts", "days": 35, "x": 20, "y": 3, "branch": "political", "path": "fascist", "requires": ["lat_fasc_first"], "year": 1938, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "The Perkonkrusts' grey-shirted activists organise as a paramilitary force loyal to Gustavs Celmins.", "icon": "f-fist"},
    {"id": "lat_fasc_third", "name": "Militant Nation", "days": 35, "x": 21, "y": 4, "branch": "political", "path": "fascist", "requires": ["lat_fasc_second"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Turns ultranational activism into a disciplined movement shaping state policy.", "icon": "f-fist"},
    {"id": "lat_fasc_final", "name": "The Thunder Cross State", "days": 70, "x": 21, "y": 5, "branch": "political", "path": "fascist", "requires": ["lat_fasc_third"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"ideology": "fascist", "spirit": {"id": "lat_spirit_thunder_cross", "name": "Thunder Cross", "text": "A fascist direction shapes Latvia's politics and military forces day by day.", "modifiers": {"milOutput": 0.03}}}, "text": "Completes the fascist direction, with the Thunder Cross shaping Latvia's politics and military.", "icon": "f-fist"},
    {"id": "lat_dem_first", "name": "The Elected Saeima", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "democratic", "requires": ["lat_political_crossroads"], "excludes": ["lat_ulm_first", "lat_fasc_first", "lat_comm_first"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Rebuilds the democratic front led by the Social Democrats and the Farmers' Union to restore the elected Saeima.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "lat_ev_saeima_demand"}]},
    {"id": "lat_dem_second", "name": "Parliamentary Rule", "days": 35, "x": 23, "y": 3, "branch": "political", "path": "democratic", "requires": ["lat_dem_first"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 1}, "text": "Strengthens the parliamentary order and broadens democratic participation in the Saeima.", "icon": "f-ballot"},
    {"id": "lat_dem_third", "name": "Democratic Renewal", "days": 35, "x": 24, "y": 4, "branch": "political", "path": "democratic", "requires": ["lat_dem_second"], "year": 1938, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Restores democratic institutions, with political parties and elections regaining influence.", "icon": "f-ballot"},
    {"id": "lat_dem_final", "name": "Saeima Liberty", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "democratic", "requires": ["lat_dem_third"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"ideology": "democratic", "spirit": {"id": "lat_spirit_saeima", "name": "Saeima Liberty", "text": "The elected Saeima rules openly, and civilian life follows the assembly.", "modifiers": {"civOutput": 0.03}}}, "text": "Completes the democratic direction, with the elected Saeima ruling Latvia openly.", "icon": "f-ballot"},
    {"id": "lat_comm_first", "name": "The Underground", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "communist", "requires": ["lat_political_crossroads"], "excludes": ["lat_ulm_first", "lat_fasc_first", "lat_dem_first"], "year": 1937, "modifiers": {"ppPerDay": 0.04}, "reward": {"mil": 1}, "text": "Organizes the underground Communist Party of Latvia and the Riga factory workers.", "icon": "f-star"},
    {"id": "lat_comm_second", "name": "Worker Solidarity", "days": 35, "x": 25, "y": 3, "branch": "political", "path": "communist", "requires": ["lat_comm_first"], "year": 1938, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "Unites workers and the party into a disciplined underground force.", "icon": "f-star"},
    {"id": "lat_comm_third", "name": "The Revolutionary Movement", "days": 35, "x": 26, "y": 4, "branch": "political", "path": "communist", "requires": ["lat_comm_second"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Turns the movement into a broad revolutionary challenge to the state.", "icon": "f-star"},
    {"id": "lat_comm_final", "name": "Riga Workers", "days": 70, "x": 26, "y": 5, "branch": "political", "path": "communist", "requires": ["lat_comm_third"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"ideology": "communist", "spirit": {"id": "lat_spirit_workers", "name": "Riga Workers", "text": "Factory committees in the port and the rail yards answer to the party, and strikes are called from its offices.", "modifiers": {"milOutput": 0.03}}}, "text": "Completes the communist direction, with the Riga workers and party driving the state.", "icon": "f-star"},
    {"id": "lat_ind_vef", "name": "VEF Electrotechnics", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["lat_banks_rule"], "year": 1937, "modifiers": {"researchSpeed": 0.03}, "reward": {"tech": ["mt_1"]}, "text": "Expands VEF, the state electrotechnical factory that built radios, the Minox camera and aircraft.", "icon": "f-gears", "actions": [{"type": "event", "target": "self", "event": "lat_ev_vef_products"}]},
    {"id": "lat_ind_kegums", "name": "Kegums Hydroelectric Plant", "days": 35, "x": 28, "y": 2, "branch": "industry", "requires": ["lat_ind_vef"], "year": 1938, "modifiers": {"civBuild": 0.02}, "reward": {"infra": 2}, "text": "Develops the Kegums hydroelectric plant on the Daugava to power industry and cities.", "icon": "f-gears", "actions": [{"type": "event", "target": "self", "event": "lat_ev_kegums"}]},
    {"id": "lat_ind_port", "name": "Port of Riga", "days": 35, "x": 29, "y": 3, "branch": "industry", "requires": ["lat_ind_kegums"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"infra": 2, "civ": 1}, "text": "Upgrades the port of Riga to handle trade and naval traffic.", "icon": "f-ship"},
    {"id": "lat_ind_liepaja", "name": "Liepaja Naval Base", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["lat_ind_port"], "year": 1938, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "Strengthens Liepaja's naval base and metal works for the Baltic fleet.", "icon": "f-ship"},
    {"id": "lat_ind_timber", "name": "Timber and Plywood", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["lat_ind_liepaja"], "year": 1939, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Expands timber and plywood exports from Latvian forests.", "icon": "f-factory"},
    {"id": "lat_ind_butter", "name": "Butter and Bacon", "days": 35, "x": 28, "y": 6, "branch": "industry", "requires": ["lat_ind_timber"], "year": 1939, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 2, "infra": 1}, "text": "Boosts butter and bacon exports from Latvian agriculture.", "icon": "f-flag"},
    {"id": "lat_ind_rail", "name": "Riga Railway Carriage Works", "days": 35, "x": 29, "y": 7, "branch": "industry", "requires": ["lat_ind_butter"], "year": 1940, "modifiers": {"milBuild": 0.02}, "reward": {"mil": 1, "infra": 1}, "text": "Expands the railway carriage works in Riga to support transport and industry.", "icon": "f-rail"},
    {"id": "lat_ind_aizsargi", "name": "Aizsargi Arsenals", "days": 70, "x": 29, "y": 8, "branch": "industry", "requires": ["lat_ind_rail"], "year": 1941, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2, "tech": ["aa_1"]}, "text": "Strengthens the Aizsargi militia's arsenals for defense and rapid mobilization.", "icon": "f-fist"},
    {"id": "lat_army_aizsargi", "name": "The Aizsargi Expanded", "days": 35, "x": 31, "y": 1, "branch": "army", "path": "army", "requires": ["lat_defence_riga"], "year": 1937, "modifiers": {"manpowerRate": 0.03}, "reward": {"mil": 1}, "text": "The Aizsargi home guard is expanded, bringing thousands of volunteers into the army's militia system along the eastern border.", "icon": "f-fist"},
    {"id": "lat_army_tankettes", "name": "Vickers Tankettes from Britain", "days": 70, "x": 31, "y": 2, "branch": "army", "path": "army", "requires": ["lat_army_aizsargi"], "year": 1938, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2, "tech": ["mt_1"]}, "text": "British Vickers-Carden-Loyd tankettes arrive in the army, giving the Latvian infantry a mobile armored edge on the eastern frontier.", "icon": "f-gears"},
    {"id": "lat_army_eastern_lines", "name": "Defence Lines on the Eastern Border", "days": 70, "x": 31, "y": 3, "branch": "army", "path": "army", "requires": ["lat_army_tankettes"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"infra": 1}, "text": "Strong defence lines are built along the eastern border with Belarus and Russia, anchoring the army against a sudden attack.", "icon": "f-flag"},
    {"id": "lat_army_estonia_mobil", "name": "Mobilisation Plans with Estonia", "days": 35, "x": 31, "y": 4, "branch": "army", "path": "army", "requires": ["lat_army_eastern_lines"], "year": 1940, "modifiers": {"trainingTime": -0.03}, "reward": {"mil": 1}, "text": "Joint mobilisation plans with Estonia are drilled, letting the two armies move together in case of war.", "icon": "f-star"},
    {"id": "lat_navy_liepaja", "name": "The Naval Port of Liepāja", "days": 35, "x": 33, "y": 1, "branch": "navy", "path": "navy", "requires": ["lat_banks_rule"], "year": 1936, "modifiers": {"milBuild": 0.02}, "reward": {"infra": 1}, "text": "The naval port of Liepāja, the navy's main base, is expanded for the submarines, the minelayer and the gunboats.", "icon": "f-ship"},
    {"id": "lat_navy_submarines", "name": "Ronis and Spidola Patrols", "days": 35, "x": 33, "y": 2, "branch": "navy", "path": "navy", "requires": ["lat_navy_liepaja"], "year": 1937, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "The French-built submarines Ronis and Spidola are put on regular patrols along the coast, covering the western approaches to Liepāja.", "icon": "f-ship"},
    {"id": "lat_navy_virsaitis", "name": "Minelayer Virsaitis", "days": 35, "x": 33, "y": 3, "branch": "navy", "path": "navy", "requires": ["lat_navy_submarines"], "year": 1938, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 1}, "text": "The minelayer Virsaitis is kept ready for minelaying duties, guarding the entrance to Liepāja and the eastern approaches.", "icon": "f-ship"},
    {"id": "lat_navy_coastal", "name": "Coastal Batteries at Liepāja", "days": 70, "x": 33, "y": 4, "branch": "navy", "path": "navy", "requires": ["lat_navy_virsaitis"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"infra": 2}, "text": "The coastal batteries around Liepāja are strengthened to defend the port and the naval base against a surprise attack.", "icon": "f-flag"},
    {"id": "lat_navy_daugavgriva", "name": "The Daugavgrīva Fortress", "days": 70, "x": 33, "y": 5, "branch": "navy", "path": "navy", "requires": ["lat_navy_coastal"], "year": 1939, "modifiers": {"civBuild": 0.02}, "reward": {"infra": 2}, "text": "The Daugavgrīva fortress at the mouth of the Daugava is reinforced, guarding the approaches to Riga and the lower river.", "icon": "f-flag"},
    {"id": "lat_dip_munters", "name": "Munters's Foreign Policy", "days": 35, "x": 35, "y": 1, "branch": "diplomacy", "path": "diplomacy", "requires": ["lat_banks_rule"], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"spirit": {"id": "lat_esprit_munters", "name": "National Resolve", "text": "A careful neutrality keeps Germany and the Soviet Union at arm's length while Baltic alliances endure.", "modifiers": {"stability": 0.02}}}, "text": "Foreign minister Vilhelms Munters steers a careful neutrality between Germany and the Soviet Union while keeping the Baltic alliances alive.", "icon": "f-ballot"},
    {"id": "lat_dip_estonia", "name": "The Alliance with Estonia", "days": 35, "x": 35, "y": 2, "branch": "diplomacy", "path": "diplomacy", "requires": ["lat_dip_munters"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "The 1923 defence alliance with Estonia is strengthened, binding the two small Baltic states together against outside pressure.", "icon": "f-flag"},
    {"id": "lat_dip_entente", "name": "The Baltic Entente", "days": 35, "x": 35, "y": 3, "branch": "diplomacy", "path": "diplomacy", "requires": ["lat_dip_estonia"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"spirit": {"id": "lat_esprit_entente", "name": "Baltic Solidarity", "text": "Latvia, Estonia and Lithuania pool defence planning against the great powers.", "modifiers": {"stability": 0.02}}}, "text": "The Baltic Entente of 1934 is deepened, pooling the defence planning of Latvia, Estonia and Lithuania against the great powers.", "icon": "f-star"},
    {"id": "lat_dip_germany", "name": "Non-Aggression with Germany", "days": 35, "x": 35, "y": 4, "branch": "diplomacy", "path": "diplomacy", "requires": ["lat_dip_entente"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "A non-aggression pact with Germany is signed in June 1939, easing tensions on the Baltic frontier.", "icon": "f-ballot"},
    {"id": "lat_dip_germany_resettle", "name": "Resettlement of Baltic Germans", "days": 35, "x": 35, "y": 5, "branch": "diplomacy", "path": "diplomacy", "requires": ["lat_dip_germany"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Most Baltic Germans leave for the Reich in late 1939, ending centuries of German community life in Riga and Courland.", "icon": "f-eye"},
    {"id": "lat_dip_soviet", "name": "Soviet Bases in Liepāja and Ventspils", "days": 70, "x": 35, "y": 6, "branch": "diplomacy", "path": "diplomacy", "requires": ["lat_dip_germany_resettle"], "year": 1939, "modifiers": {"stability": -0.03}, "reward": {"civ": 1}, "text": "In October 1939 Latvia signs a mutual assistance pact giving the USSR bases at Liepāja and Ventspils, trading autonomy for a security guarantee.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "lat_ev_munters_moscow"}]}
  ],
};
