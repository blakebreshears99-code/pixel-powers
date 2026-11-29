'use strict';

// BEL focus tree (generated from tree-BEL.fixed2.json; political paths and industry branch drafted by Inkling, batch 59).
module.exports = {
  tag: "BEL",
  focuses: [
    {
      id: "bel_return_to_neutrality", name: "Return to Independent Neutrality", days: 70, x: 0, y: 0, branch: "political",
      actions: [{ type: "event", target: "self", event: "bel_ev_policy_of_independence" }],
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02 },
      reward: { civ: 2 },
      text: "Belgium re-affirms its independent neutrality, balancing between the great powers while steeling itself for a war that is closing in on the continent."
    },
    {
      id: "bel_kw_line", name: "Strengthen the K-W Line", days: 60, x: 1, y: 1, branch: "military",
      icon: "f-factory",
      requires: ["bel_return_to_neutrality"],
      year: 1936,
      modifiers: { milOutput: 0.01 },
      reward: { mil: 2 },
      text: "Concrete bunkers and machine-gun nests are added along the K-W Line, the first great chain of fortresses to face an advance from the east."
    },
    {
      id: "bel_albert_canal_forts", name: "Albert Canal Fortifications", days: 60, x: 1, y: 2, branch: "military",
      icon: "f-factory",
      requires: ["bel_kw_line"],
      year: 1937,
      modifiers: { milOutput: 0.01 },
      reward: { mil: 2 },
      text: "The waterway that separates Belgium from France is lined with new forts, making the approach to Brussels a gauntlet of fire."
    },
    {
      id: "bel_eben_emael", name: "Eben-Emael Fortress", days: 60, x: 1, y: 3, branch: "military",
      icon: "f-factory",
      requires: ["bel_albert_canal_forts"],
      year: 1937,
      modifiers: { milOutput: 0.01 },
      reward: { tech: ["art_1"] },
      text: "The hilltop fortress of Eben-Emael is rebuilt and deepened, its command posts hidden beneath the earth to guard the southern approaches to Brussels."
    },
    {
      id: "bel_congo_resources", name: "Congo's Resources", days: 70, x: 1, y: 4, branch: "economy",
      icon: "f-factory",
      requires: ["bel_eben_emael"],
      year: 1938,
      modifiers: { civOutput: 0.02 },
      reward: { infra: 1 },
      text: "The colonial administration opens the mineral wealth of the Belgian Congo to the war effort, sending rubber, copper and uranium to the home front."
    },
    {
      id: "bel_army_mobilization", name: "Army Mobilisation", days: 70, x: 1, y: 5, branch: "army",
      icon: "f-soldier",
      requires: ["bel_congo_resources"],
      year: 1938,
      modifiers: { manpowerRate: 0.002, trainingTime: -0.02 },
      reward: { mil: 2 },
      text: "General Baudin's plan is put into practice: reserves are called up, depots filled and training ground begins in earnest across the whole kingdom."
    },
    {
      id: "bel_leopold_vs_gov", name: "The King's Dilemma", days: 60, x: 1, y: 6, branch: "political",
      icon: "f-speech",
      requires: ["bel_army_mobilization"],
      year: 1939,
      modifiers: { stability: -0.01 },
      reward: { spirit: {"id": "bel_leopold_vs_gov_spirit", "name": "Strained Unity", "modifiers": {"stability": 0.02}, "text": "A fractured path to war leaves a difficult political legacy."} },
      text: "Leopold III and the government pull in opposite directions over the road to war. The kingdom must choose whose cause it will fight for."
    },
    {
      id: "bel_king_alone", name: "The King's Rule", days: 60, x: 4, y: 6, branch: "political",
      icon: "f-crown",
      requires: ["bel_leopold_vs_gov"],
      excludes: ["bel_govt_control"],
      year: 1939,
      modifiers: { stability: -0.01 },
      reward: { spirit: {"id": "bel_king_alone_spirit", "name": "King's Authority", "modifiers": {"stability": 0.03}, "text": "Personal rule concentrates authority but strains institutions."} },
      text: "Leopold III dissolves the parliament and takes personal control of the state. The crown commands the army, and the old monarchy endures."
    },
    {
      id: "bel_govt_control", name: "Government in Command", days: 60, x: 5, y: 6, branch: "political",
      icon: "f-ballot",
      requires: ["bel_leopold_vs_gov"],
      excludes: ["bel_king_alone"],
      year: 1939,
      modifiers: { stability: 0.01 },
      reward: { spirit: {"id": "bel_govt_control_spirit", "name": "Government Command", "modifiers": {"stability": 0.04, "civOutput": 0.02}, "text": "An elected government in command restores order and civic output."} },
      text: "The cabinet prevails. Leopold III is set aside, and the elected government assumes full authority to lead Belgium through the coming storm."
    },
    {
      id: "bel_exile_outlook", name: "The Road to Exile", days: 45, x: 1, y: 7, branch: "political",
      actions: [{ type: "event", target: "self", event: "bel_ev_london_or_home" }],
      icon: "f-flag",
      requires: ["bel_leopold_vs_gov"],
      excludes: ["bel_king_alone", "bel_govt_control"],
      year: 1940,
      modifiers: { stability: -0.01 },
      reward: { spirit: {"id": "bel_exile_outlook_spirit", "name": "Road to Exile", "modifiers": {"stability": 0.02, "ppPerDay": 0.03}, "text": "Bracing for occupation keeps resolve high for the exile government."} },
      text: "With Brussels in the path of the inevitable, the kingdom prepares for the worst. The crown and the cabinet brace themselves for a government in exile."
    },
    {
      id: "bel_military_industry", name: "Military Industry", days: 70, x: 4, y: 1, branch: "industry",
      icon: "f-factory",
      requires: ["bel_kw_line"],
      year: 1936,
      modifiers: { milOutput: 0.02 },
      reward: { tech: ["tools_1"] },
      text: "The factories of the industrial belt turn their output to war: rifles, ammunition and shells in increasing numbers."
    },
    {
      id: "bel_air_defence", name: "Air Defence", days: 70, x: 4, y: 2, branch: "air",
      icon: "f-plane",
      requires: ["bel_military_industry"],
      year: 1937,
      modifiers: { milOutput: 0.01 },
      reward: { tech: ["aa_1"] },
      text: "Fighter squadrons are raised and anti-aircraft batteries sited around the capital to contest the skies over Brussels."
    },
    {
      id: "bel_navy_reform", name: "Navy Reform", days: 70, x: 4, y: 3, branch: "navy",
      icon: "f-ship",
      requires: ["bel_air_defence"],
      year: 1938,
      modifiers: { manpowerRate: 0.001 },
      reward: { tech: ["dd_0"] },
      text: "The coastguard and destroyer flotilla are reorganised under a single command, ready to defend the coasts of the North Sea and the Channel."
    },
    {
      id: "bel_industrial_drive", name: "Industrial Drive", days: 70, x: 5, y: 5, branch: "industry",
      icon: "f-factory",
      requires: ["bel_army_mobilization"],
      year: 1938,
      modifiers: { milOutput: 0.02, civOutput: 0.01 },
      reward: { tech: ["construction_1"] },
      text: "A national industrial drive puts every mill, mine and works on the war effort, with new factories rising on the banks of the Esch and the Sambre."
    },
    {
      id: "bel_railway_network", name: "Railway Network", days: 70, x: 5, y: 7, branch: "industry",
      icon: "f-factory",
      requires: ["bel_industrial_drive"],
      year: 1939,
      modifiers: { civOutput: 0.01 },
      reward: { infra: 1 },
      text: "The railways are rebuilt and double-tracked to move troops and materiel quickly from the fortresses to the front."
    },
    {
      id: "bel_synthetic_fuel", name: "Synthetic Fuel", days: 70, x: 5, y: 8, branch: "economy",
      icon: "f-factory",
      requires: ["bel_railway_network"],
      year: 1940,
      modifiers: { civOutput: 0.02 },
      reward: { tech: ["synth_fuel"] },
      text: "Experimental plants begin to turn coal into fuel, easing the strain on the petroleum that Belgium does not have of its own."
    },
    {
      id: "bel_merchant_marine", name: "Belgian Merchant Marine", days: 70, x: 6, y: 5, branch: "navy",
      icon: "f-ship",
      requires: ["bel_army_mobilization"],
      year: 1938,
      modifiers: { manpowerRate: 0.001 },
      reward: { tech: ["cv_1"] },
      text: "The merchant fleet is expanded and placed under naval command, its convoys vital to the supply lines of the Allied war effort."
    },
    {
      id: "bel_coastal_defence", name: "Coastal Defence", days: 70, x: 6, y: 6, branch: "navy",
      icon: "f-ship",
      requires: ["bel_merchant_marine"],
      year: 1939,
      modifiers: { milOutput: 0.01 },
      reward: { mil: 1 },
      text: "Harbour coasts and beaches are fortified with new batteries and mines, making the approach to Belgian ports a hazard for any enemy fleet."
    },
    {
      id: "bel_exile_navy", name: "The Navy Awaits", days: 45, x: 6, y: 7, branch: "navy",
      icon: "f-ship",
      requires: ["bel_coastal_defence"],
      year: 1940,
      modifiers: { manpowerRate: 0.001 },
      reward: { spirit: {"id": "bel_exile_navy_spirit", "name": "Fleet Awaits", "modifiers": {"milOutput": 0.04}, "text": "A prepared fleet under foreign colors projects strength abroad."} },
      text: "The surviving fleet prepares to sail under a foreign flag, its crews trained for a war that may be fought on the other side of the sea."
    },
    {
      id: "bel_military_training", name: "Military Training", days: 70, x: 7, y: 5, branch: "army",
      icon: "f-soldier",
      requires: ["bel_army_mobilization"],
      year: 1938,
      modifiers: { trainingTime: -0.02 },
      reward: { mil: 1 },
      text: "New training grounds are built and the army's officers' corps expanded, raising the standard of the Belgian soldier."
    },
    {
      id: "bel_mechanised_divisions", name: "Mechanised Divisions", days: 70, x: 7, y: 6, branch: "army",
      icon: "f-tank",
      requires: ["bel_military_training"],
      year: 1939,
      modifiers: { milOutput: 0.01 },
      reward: { tech: ["mt_1"] },
      text: "Belgium's first true tank divisions are formed, their crews trained in the open fields of the Walloon countryside."
    },
    {
      id: "bel_exile_army", name: "The Army Awaits", days: 45, x: 7, y: 7, branch: "army",
      icon: "f-soldier",
      requires: ["bel_mechanised_divisions"],
      year: 1940,
      modifiers: { manpowerRate: 0.002 },
      reward: { spirit: {"id": "bel_exile_army_spirit", "name": "Soldiers Abroad", "modifiers": {"manpowerRate": 0.04, "trainingTime": -0.03}, "text": "Regiments training abroad maintain combat readiness."} },
      text: "Belgian regiments prepare to fight on foreign soil, training with the forces that will one day carry them home to a free Belgium."
    },
    {
      id: "bel_home_defence", name: "Home Defence", days: 60, x: 2, y: 0, branch: "military",
      icon: "f-shelter",
      requires: ["bel_return_to_neutrality"],
      year: 1937,
      modifiers: { civOutput: 0.01 },
      reward: { civ: 1 },
      text: "Civil defence is organised and the population is trained for the hardships of war, with air-raid shelters and first-aid stations in every town."
    },
    {
      id: "bel_diplomatic_isolation", name: "Diplomatic Isolation", days: 60, x: 3, y: 0, branch: "diplomacy",
      actions: [{ type: "event", target: "self", event: "bel_ev_independence_policy" }],
      icon: "f-handshake",
      requires: ["bel_return_to_neutrality"],
      year: 1937,
      modifiers: { stability: 0.02 },
      reward: { civ: 1 },
      text: "Belgium's neutrality is recognised by the great powers, though the isolation does little to prevent the coming storm."
    },
    {"id": "bel_political_crossroads", "name": "The Political Crossroads", "days": 70, "x": 12, "y": 1, "branch": "political", "requires": ["bel_return_to_neutrality"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Belgium's political forces compete for control as neutrality is reaffirmed and the 1936 elections approach.", "icon": "f-star"},
    {"id": "bel_dem_first", "name": "National Unity Government", "days": 35, "x": 9, "y": 2, "branch": "political", "path": "democratic", "requires": ["bel_political_crossroads"], "excludes": ["bel_fasc_first", "bel_comm_first", "bel_king_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Paul-Henri Spaak forms a national-unity government to defend parliamentary democracy.", "icon": "f-ballot"},
    {"id": "bel_dem_second", "name": "Defence of Parliament", "days": 35, "x": 10, "y": 3, "branch": "political", "path": "democratic", "requires": ["bel_dem_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Democratic parties shore up parliamentary institutions against extremist pressure.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "bel_ev_army_language"}]},
    {"id": "bel_dem_third", "name": "The Reform Program", "days": 35, "x": 9, "y": 4, "branch": "political", "path": "democratic", "requires": ["bel_dem_second"], "year": 1938, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1, "infra": 1}, "text": "A reform program modernizes the civil service and public administration.", "icon": "f-ballot"},
    {"id": "bel_dem_final", "name": "The Democratic Settlement", "days": 70, "x": 10, "y": 5, "branch": "political", "path": "democratic", "requires": ["bel_dem_third"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"ideology": "democratic", "spirit": {"id": "bel_sp_democratic", "name": "Democratic Spirit", "text": "A parliamentary democracy holds steady and endures into the war years.", "modifiers": {"civOutput": 0.04, "stability": 0.02}}, "civ": 1}, "text": "Belgium consolidates a parliamentary democracy that endures into the war years.", "icon": "f-ballot"},
    {"id": "bel_fasc_first", "name": "The Rexist Rally", "days": 35, "x": 11, "y": 2, "branch": "political", "path": "fascist", "requires": ["bel_political_crossroads"], "excludes": ["bel_dem_first", "bel_comm_first", "bel_king_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"mil": 1}, "text": "Leon Degrelle's Rexist movement fills halls in Brussels and Wallonia with its campaign against the old parties.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "bel_ev_brussels_byelection"}]},
    {"id": "bel_fasc_second", "name": "VNV Ascendancy", "days": 35, "x": 12, "y": 3, "branch": "political", "path": "fascist", "requires": ["bel_fasc_first"], "year": 1938, "modifiers": {"ppPerDay": 0.02}, "reward": {"mil": 1}, "text": "The Flemish VNV gains seats and influence over the state apparatus.", "icon": "f-fist"},
    {"id": "bel_fasc_third", "name": "Rex's Cult of the Leader", "days": 35, "x": 11, "y": 4, "branch": "political", "path": "fascist", "requires": ["bel_fasc_second"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "The Rexist movement builds a cult of leadership around its charismatic figure.", "icon": "f-fist"},
    {"id": "bel_fasc_final", "name": "The Rexist Order", "days": 70, "x": 12, "y": 5, "branch": "political", "path": "fascist", "requires": ["bel_fasc_third"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"ideology": "fascist", "spirit": {"id": "bel_sp_fascist", "name": "Rexist Spirit", "text": "Authoritarian rule builds a Rexist order around strong authority and tightened control.", "modifiers": {"milOutput": 0.04, "stability": 0.02}}, "mil": 1}, "text": "Belgium shifts toward a Rexist order built on authoritarian rule.", "icon": "f-fist"},
    {"id": "bel_comm_first", "name": "Walloon Industrial Strikes", "days": 35, "x": 13, "y": 2, "branch": "political", "path": "communist", "requires": ["bel_political_crossroads"], "excludes": ["bel_dem_first", "bel_fasc_first", "bel_king_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Communist-led industrial strikes erupt in the Walloon industrial belt.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "bel_ev_june_strike"}]},
    {"id": "bel_comm_second", "name": "The Workers' Councils", "days": 35, "x": 14, "y": 3, "branch": "political", "path": "communist", "requires": ["bel_comm_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"infra": 1}, "text": "Workers' councils organize production and daily life in the industrial regions.", "icon": "f-star"},
    {"id": "bel_comm_third", "name": "The Red Proclamation", "days": 35, "x": 13, "y": 4, "branch": "political", "path": "communist", "requires": ["bel_comm_second"], "year": 1938, "modifiers": {"ppPerDay": 0.02}, "reward": {"mil": 1}, "text": "The Communist Party declares its program for the working class.", "icon": "f-star"},
    {"id": "bel_comm_final", "name": "The Communist Republic", "days": 70, "x": 14, "y": 5, "branch": "political", "path": "communist", "requires": ["bel_comm_third"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"ideology": "communist", "spirit": {"id": "bel_sp_communist", "name": "Communist Spirit", "text": "The workers' movement takes over and Belgium turns communist under workers' direction.", "modifiers": {"ppPerDay": 0.04, "stability": 0.02}}, "civ": 1}, "text": "Belgium takes a communist turn under the workers' movement.", "icon": "f-star"},
    {"id": "bel_king_first", "name": "Leopold's Personal Authority", "days": 35, "x": 15, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["bel_political_crossroads"], "excludes": ["bel_dem_first", "bel_fasc_first", "bel_comm_first"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "King Leopold III asserts his personal authority over the state.", "icon": "f-crown"},
    {"id": "bel_king_second", "name": "Armed Neutrality", "days": 35, "x": 16, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["bel_king_first"], "year": 1938, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "Belgium arms itself while remaining neutral in European tensions.", "icon": "f-crown", "actions": [{"type": "event", "target": "self", "event": "bel_ev_royal_command"}]},
    {"id": "bel_king_third", "name": "The King's Sovereignty", "days": 35, "x": 15, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["bel_king_second"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"infra": 1}, "text": "The monarch consolidates personal rule while the state holds the line.", "icon": "f-crown"},
    {"id": "bel_king_final", "name": "Neutral Belgium", "days": 70, "x": 16, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["bel_king_third"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"ideology": "nonaligned", "spirit": {"id": "bel_sp_nonaligned", "name": "Neutral Spirit", "text": "The King holds armed neutrality, and the country waits under his personal authority.", "modifiers": {"stability": 0.04, "milOutput": 0.02}}, "mil": 1}, "text": "Belgium holds to armed neutrality under the King's personal authority.", "icon": "f-crown"},
    {"id": "bel_ind_steel", "name": "Liege-Charleroi Steel", "days": 70, "x": 17, "y": 1, "branch": "industry", "requires": ["bel_return_to_neutrality"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2, "mil": 1}, "text": "Steel production expands in the Liege and Charleroi basins.", "icon": "f-factory"},
    {"id": "bel_ind_port", "name": "Antwerp Port", "days": 35, "x": 18, "y": 2, "branch": "industry", "requires": ["bel_ind_steel"], "year": 1937, "reward": {"infra": 1}, "text": "The port of Antwerp expands its docks and warehousing capacity.", "icon": "f-ship"},
    {"id": "bel_ind_congo", "name": "Congo Copper and Rubber", "days": 35, "x": 17, "y": 3, "branch": "industry", "requires": ["bel_ind_port"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 2}, "text": "Belgium strengthens Congo copper and rubber exports.", "icon": "f-gears", "actions": [{"type": "event", "target": "self", "event": "bel_ev_katanga_copper"}]},
    {"id": "bel_ind_canal", "name": "The Albert Canal", "days": 35, "x": 18, "y": 4, "branch": "industry", "requires": ["bel_ind_congo"], "year": 1938, "reward": {"infra": 1, "civ": 1}, "text": "The Albert Canal is modernized for heavy freight traffic.", "icon": "f-ship", "actions": [{"type": "event", "target": "self", "event": "bel_ev_albert_canal"}]},
    {"id": "bel_ind_rail", "name": "Rail Electrification", "days": 35, "x": 17, "y": 5, "branch": "industry", "requires": ["bel_ind_canal"], "year": 1938, "reward": {"infra": 1}, "text": "Belgian rail lines are electrified to speed freight and passenger service.", "icon": "f-rail"},
    {"id": "bel_ind_munitions", "name": "Munitions and Arms", "days": 35, "x": 18, "y": 6, "branch": "industry", "requires": ["bel_ind_rail"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "Belgian factories ramp up munitions and arms production.", "icon": "f-factory"},
    {"id": "bel_ind_coal", "name": "Borinage Coal and Energy", "days": 35, "x": 17, "y": 7, "branch": "industry", "requires": ["bel_ind_munitions"], "year": 1939, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 2}, "text": "The Borinage basin expands coal output and power generation.", "icon": "f-factory"},
    {"id": "bel_ind_textile", "name": "Textile and Chemical Industry", "days": 35, "x": 18, "y": 8, "branch": "industry", "requires": ["bel_ind_coal"], "year": 1940, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1, "infra": 1}, "text": "Textile and chemical plants expand across Flanders and Wallonia.", "icon": "f-gears"},
    {"id": "bel_air_gladiators", "name": "Gladiators from Britain", "days": 35, "x": 20, "y": 1, "branch": "air", "path": "air", "requires": ["bel_air_defence"], "year": 1937, "modifiers": {"researchSpeed": 0.02}, "reward": {"mil": 1}, "text": "Purchases Gloster Gladiator fighters from Britain to strengthen Belgium's air defence.", "icon": "f-star"},
    {"id": "bel_air_r31", "name": "Renard R.31 Reconnaissance", "days": 35, "x": 20, "y": 2, "branch": "air", "path": "air", "requires": ["bel_air_gladiators"], "year": 1938, "modifiers": {"researchSpeed": 0.02}, "reward": {"mil": 1}, "text": "Expands the use of Renard R.31 reconnaissance planes to monitor activity along the eastern border.", "icon": "f-eye"},
    {"id": "bel_air_battle", "name": "Fairey Battle Bombers", "days": 70, "x": 20, "y": 3, "branch": "air", "path": "air", "requires": ["bel_air_r31"], "year": 1939, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 2}, "text": "Fields Fairey Battle bombers to strike enemy lines from Belgian airfields.", "icon": "f-star"},
    {"id": "bel_air_hurricanes", "name": "Gosselies Hurricanes", "days": 70, "x": 20, "y": 4, "branch": "air", "path": "air", "requires": ["bel_air_battle"], "year": 1939, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "Builds Hawker Hurricanes under licence at Avions Fairey in Gosselies.", "icon": "f-gears"},
    {"id": "bel_air_cr42", "name": "Fiat CR.42 Fighters", "days": 70, "x": 20, "y": 5, "branch": "air", "path": "air", "requires": ["bel_air_hurricanes"], "year": 1940, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "Acquires Fiat CR.42 fighters from Italy to bolster the air force.", "icon": "f-star"},
    {"id": "bel_dip_independent", "name": "Independent Policy", "days": 35, "x": 22, "y": 1, "branch": "diplomacy", "path": "diplomacy", "requires": ["bel_return_to_neutrality"], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Leopold III announces Belgium's return to an independent policy and ends the military alliance with France.", "icon": "f-crown"},
    {"id": "bel_dip_locarno", "name": "Locarno Release", "days": 35, "x": 22, "y": 2, "branch": "diplomacy", "path": "diplomacy", "requires": ["bel_dip_independent"], "year": 1937, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "Britain and France release Belgium from its Locarno obligations while still promising to defend it.", "icon": "f-ballot"},
    {"id": "bel_dip_germany", "name": "German Reassurance", "days": 35, "x": 22, "y": 3, "branch": "diplomacy", "path": "diplomacy", "requires": ["bel_dip_locarno"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Germany declares in October 1937 that it will respect Belgian inviolability.", "icon": "f-eye"},
    {"id": "bel_dip_oslo", "name": "Oslo Group Cooperation", "days": 70, "x": 22, "y": 4, "branch": "diplomacy", "path": "diplomacy", "requires": ["bel_dip_germany"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"civ": 2}, "text": "Belgium cooperates with the Oslo Group of small neutral states to protect its neutral position.", "icon": "f-flag"},
    {"id": "bel_dip_peace", "name": "Peace Offer with Netherlands", "days": 70, "x": 22, "y": 5, "branch": "diplomacy", "path": "diplomacy", "requires": ["bel_dip_oslo"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"civ": 2}, "text": "Leopold and Queen Wilhelmina of the Netherlands offer to mediate peace in November 1939.", "icon": "f-crown"},
    {"id": "bel_army_chasseurs", "name": "Chasseurs Ardennais", "days": 35, "x": 24, "y": 1, "branch": "army", "path": "army", "requires": ["bel_army_mobilization"], "year": 1937, "modifiers": {"milBuild": 0.02}, "reward": {"mil": 1}, "text": "Reinforces the Chasseurs Ardennais in the Ardennes to guard the eastern border.", "icon": "f-fist"},
    {"id": "bel_army_47mm", "name": "47 mm Anti-Tank Gun", "days": 35, "x": 24, "y": 2, "branch": "army", "path": "army", "requires": ["bel_army_chasseurs"], "year": 1938, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1, "tech": ["art_1"]}, "text": "Equips the army with the 47 mm anti-tank gun to counter mechanised attacks.", "icon": "f-gears"},
    {"id": "bel_army_t13", "name": "T-13 Tank Destroyers", "days": 70, "x": 24, "y": 3, "branch": "army", "path": "army", "requires": ["bel_army_47mm"], "year": 1939, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "Deploys T-13 tank destroyers to break up enemy armoured advances.", "icon": "f-gears"},
    {"id": "bel_army_frontier", "name": "Frontier Cyclist Units", "days": 35, "x": 24, "y": 4, "branch": "army", "path": "army", "requires": ["bel_army_t13"], "year": 1939, "modifiers": {"manpowerRate": 0.02}, "reward": {"mil": 1}, "text": "Organises cyclist and frontier units along the eastern border to respond quickly to incursions.", "icon": "f-flag"},
    {"id": "bel_army_mobilisation", "name": "The 1939 Mobilisation", "days": 70, "x": 24, "y": 5, "branch": "army", "path": "army", "requires": ["bel_army_frontier"], "year": 1939, "modifiers": {"manpowerRate": 0.03}, "reward": {"mil": 2}, "text": "Belgium mobilises about 600,000 men in 1939 and holds them on the frontiers through the winter of the Phoney War.", "icon": "f-star"}
  ],
};
