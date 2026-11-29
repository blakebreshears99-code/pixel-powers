'use strict';

// IRE focus tree (generated from tree-IRE.fixed2.json).
module.exports = {
  tag: "IRE",
  focuses: [
    {
      id: "ire_de_valera_rule", name: "De Valera's Rule", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-crown",
      year: 1936,
      modifiers: { stability: 0.03 },
      text: "Éamon de Valera leads an independent Ireland where his Fianna Fáil party dominates the Dáil, and a new constitution will soon reshape the country's relationship with Britain."
    },
    {
      id: "ire_constitution_1937", name: "The 1937 Constitution", days: 70, x: 0, y: 1, branch: "political",
      icon: "f-fist",
      requires: ["ire_de_valera_rule"],
      year: 1937,
      modifiers: { stability: 0.02 },
      text: "The new constitution, approved by referendum in July 1937, names the state Éire, creates an elected President and leaves the Crown only a role in foreign affairs."
    },
    {
      id: "ire_english_southern_irish", name: "The Gaeltacht", days: 70, x: 0, y: 2, branch: "political",
      icon: "f-flag",
      requires: ["ire_constitution_1937"],
      year: 1938,
      modifiers: { popGrowth: 0.02 },
      text: "The government promotes the Irish language, which survives as an everyday tongue only in the western Gaeltacht while English dominates the rest of the country."
    },
    {
      id: "ire_emergency_powers", name: "Emergency Powers", days: 70, x: 0, y: 3, branch: "political",
      actions: [{ type: "event", target: "self", event: "ire_ev_censorship" }],
      icon: "f-fist",
      requires: ["ire_english_southern_irish"],
      year: 1939,
      modifiers: { stability: 0.02, milOutput: 0.03 },
      text: "When the war reaches Europe, De Valera declares a state of emergency and brings military authority to bear over the entire country, preparing for a war that will not be fought on Irish soil."
    },
    {
      id: "ire_neutrality", name: "Neutrality in the War", days: 70, x: 0, y: 4, branch: "political",
      icon: "f-flag",
      requires: ["ire_emergency_powers"],
      year: 1939,
      modifiers: { stability: 0.02 },
      text: "Ireland declares itself neutral and refuses to join the Allied or Axis blocs, a stance that keeps the country out of the fighting but brings the skies and the coast under threat."
    },
    {
      id: "ire_second_white", name: "The Aiken Mission", days: 70, x: 0, y: 5, branch: "political",
      actions: [{ type: "event", target: "self", event: "ire_ev_belfast_blitz" }],
      icon: "f-flag",
      requires: ["ire_neutrality"],
      year: 1941,
      modifiers: { stability: 0.03 },
      text: "In 1941 Frank Aiken goes to Washington to ask for arms and ships, but Roosevelt refuses Lend-Lease to a neutral that will not help the Allies."
    },
    {
      id: "ire_republic_referendum", name: "Road to a Republic", days: 70, x: 0, y: 6, branch: "political",
      icon: "f-crown",
      requires: ["ire_second_white"],
      year: 1949,
      modifiers: { stability: 0.02 },
      text: "The final step toward full independence: the state declares itself a republic by act in December 1949, a decision that breaks the last formal link to Britain and leaves the 1937 constitution in force."
    },
    {
      id: "ire_war_economy", name: "The War Economy", days: 70, x: 4, y: 0, branch: "economy",
      actions: [{ type: "event", target: "self", event: "ire_ev_irish_shipping" }],
      icon: "f-factory",
      requires: ["ire_emergency_powers"],
      year: 1939,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Cut off from imports, Ireland strains to make what it can: the Haulbowline steel works opens, turf replaces coal and the state founds Irish Shipping in 1941."
    },
    {
      id: "ire_rubber_and_iron", name: "Rubber and Iron", days: 70, x: 4, y: 1, branch: "economy",
      icon: "f-steel",
      requires: ["ire_war_economy"],
      year: 1940,
      modifiers: { civOutput: 0.03 },
      text: "Ireland imports rubber, iron and other critical raw materials for the war effort, building up domestic storage to withstand any long blockade."
    },
    {
      id: "ire_agricultural_rations", name: "Agricultural Rations", days: 70, x: 4, y: 2, branch: "economy",
      icon: "f-house",
      requires: ["ire_war_economy"],
      year: 1941,
      modifiers: { popGrowth: 0.02, civOutput: 0.02 },
      text: "The country's farms are redirected toward military and civilian needs, with rations introduced to keep the population fed through the war years."
    },
    {
      id: "ire_rail_and_road", name: "Rail and Road", days: 70, x: 4, y: 3, branch: "economy",
      icon: "f-rail",
      requires: ["ire_rubber_and_iron"],
      year: 1942,
      modifiers: { civBuild: 0.02, civOutput: 0.02 },
      text: "The railway and road network is upgraded to handle the increased military and civilian traffic, with new lines and bridges built to connect the coasts and the interior."
    },
    {
      id: "ire_lend_lease", name: "Quiet Help for the Allies", days: 70, x: 4, y: 4, branch: "economy",
      icon: "f-factory",
      requires: ["ire_agricultural_rations"],
      year: 1942,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Ireland quietly helps the Allies with Atlantic weather reports, an air corridor over Donegal for flying boats, and the release of Allied airmen who land in the country."
    },
    {
      id: "ire_industries_1943", name: "The Lean Years", days: 70, x: 4, y: 5, branch: "economy",
      icon: "f-factory",
      requires: ["ire_rail_and_road"],
      year: 1943,
      modifiers: { civOutput: 0.03, milOutput: 0.03 },
      text: "Shortages of fuel and raw materials hold Irish industry back; turf, tillage and rationing keep the country going through the Emergency."
    },
    {
      id: "ire_defence_organise", name: "Defence Organised", days: 70, x: 8, y: 0, branch: "army",
      icon: "f-rifle",
      requires: ["ire_emergency_powers"],
      year: 1939,
      modifiers: { milOutput: 0.03, manpowerRate: 0.02 },
      text: "The Irish Army is reorganised under a new command structure, with units raised in the west and the south to guard the coast and the approaches to the island."
    },
    {
      id: "ire_coastal_defence", name: "Coastal Defence", days: 70, x: 8, y: 1, branch: "army",
      icon: "f-fort",
      requires: ["ire_defence_organise"],
      year: 1940,
      modifiers: { milOutput: 0.03 },
      text: "Guns and searchlights are installed along the Irish coast to deter any enemy raid or invasion, with the ports and airfields put under active guard."
    },
    {
      id: "ire_tanks_1941", name: "Tanks for the Post-War Army", days: 70, x: 8, y: 2, branch: "army",
      icon: "f-tank",
      requires: ["ire_industry_1944"],
      year: 1945,
      modifiers: { milOutput: 0.02, trainingTime: -0.02 },
      text: "With the war ending, the first armoured units of the post-war army are planned and raised, with tanks and half-tracks bought from the post-war supply lines to guard the rear areas and the approaches to the capital."
    },
    {
      id: "ire_navy", name: "The Marine Service", days: 70, x: 8, y: 3, branch: "navy",
      icon: "f-plane",
      requires: ["ire_defence_organise"],
      year: 1941,
      modifiers: { milOutput: 0.02 },
      text: "The Marine and Coastwatching Service patrols the coasts with a handful of old ships and motor torpedo boats."
    },
    {
      id: "ire_air_defence", name: "Air Defence", days: 70, x: 8, y: 4, branch: "air",
      icon: "f-radar",
      requires: ["ire_defence_organise"],
      year: 1942,
      modifiers: { milOutput: 0.02, researchSpeed: 0.02 },
      text: "The Irish Air Service is equipped with fighters and antiaircraft guns to guard the coasts and the capital, with radar stations built at the main airfields."
    },
    {
      id: "ire_resistance", name: "The IRA", days: 70, x: 8, y: 5, branch: "military",
      icon: "f-swords",
      requires: ["ire_air_defence"],
      year: 1943,
      modifiers: { milOutput: 0.02, stability: -0.02 },
      text: "The IRA tries to exploit the war, but de Valera's government hunts it down, interns hundreds at the Curragh and executes several of its men."
    },
    {
      id: "ire_industry_1944", name: "Stretched Thin", days: 70, x: 12, y: 0, branch: "industry",
      icon: "f-gears",
      requires: ["ire_industries_1943"],
      year: 1944,
      modifiers: { milOutput: 0.03, civOutput: 0.03 },
      text: "The Emergency economy is stretched thin; the army's ammunition and vehicles come from small state workshops and scarce purchases abroad."
    },
    {
      id: "ire_shipbuilding", name: "Irish Shipping", days: 70, x: 12, y: 1, branch: "industry",
      icon: "f-factory",
      requires: ["ire_industry_1944"],
      year: 1944,
      modifiers: { milOutput: 0.03, milBuild: 0.02 },
      text: "Irish Shipping keeps a small fleet of old merchant ships sailing to bring grain and supplies to the island despite the U-boats."
    },
    {
      id: "ire_radar_network", name: "The Lookout Posts", days: 70, x: 12, y: 2, branch: "industry",
      icon: "f-radar",
      requires: ["ire_shipbuilding"],
      year: 1945,
      modifiers: { researchSpeed: 0.03 },
      text: "The Coastwatching Service's lookout posts around the coast report every ship and aircraft, and giant EIRE signs on the headlands guide lost airmen."
    },
    {
      id: "ire_chemicals", name: "State Companies", days: 70, x: 12, y: 3, branch: "industry",
      icon: "f-flask",
      requires: ["ire_radar_network"],
      year: 1945,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "The government plans state companies for post-war industry, building on Irish Sugar, Irish Shipping and the turf boards."
    },
    {
      id: "ire_rebuild_plan", name: "The Post-War Rebuild Plan", days: 70, x: 12, y: 4, branch: "industry",
      icon: "f-house",
      requires: ["ire_chemicals"],
      year: 1945,
      modifiers: { civBuild: 0.03, popGrowth: 0.02 },
      text: "The government lays out a plan for the post-war years, with new housing, schools and factories for a country held back by the Emergency."
    },
    {
      id: "ire_post_war", name: "The Post-War State", days: 70, x: 16, y: 0, branch: "political",
      actions: [{ type: "event", target: "self", event: "ire_ev_reply_to_churchill" }],
      icon: "f-crown",
      requires: ["ire_industry_1944"],
      year: 1945,
      modifiers: { stability: 0.03, civOutput: 0.03 },
      text: "When the war ends, Ireland is a sovereign state with a modernised economy and a small but capable army. The path to a republic remains open, and the country turns to rebuilding."
    },
    {"id": "ire_political_crossroads", "name": "The Political Crossroads", "days": 70, "x": 22, "y": 1, "branch": "political", "requires": ["ire_de_valera_rule"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Fianna Fail's new constitution is being drafted, and Ireland's politics could still take four directions.", "icon": "f-flag"},
    {"id": "ire_dem_first", "name": "The 1937 Constitution", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "democratic", "requires": ["ire_political_crossroads"], "excludes": ["ire_fasc_first", "ire_comm_first", "ire_emerg_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "A new republican Constitution is enacted and the Dail governs as a democratic assembly.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "ire_ev_constitution_vote"}]},
    {"id": "ire_dem_second", "name": "The Anglo-Irish Agreement", "days": 35, "x": 19, "y": 3, "branch": "political", "path": "democratic", "requires": ["ire_dem_first"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"infra": 1}, "text": "The 1938 agreement with Britain ends the Economic War and returns the Treaty Ports to Irish control.", "icon": "f-ship"},
    {"id": "ire_dem_third", "name": "Dail Democracy", "days": 35, "x": 18, "y": 4, "branch": "political", "path": "democratic", "requires": ["ire_dem_second"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"civ": 2}, "text": "Democratic institutions consolidate under the Dail, strengthening civil life and popular support.", "icon": "f-ballot"},
    {"id": "ire_dem_final", "name": "Sovereign Democracy", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "democratic", "requires": ["ire_dem_third"], "year": 1940, "modifiers": {"stability": 0.04}, "reward": {"ideology": "democratic", "spirit": {"id": "ire_spirit_dail", "name": "Dail Democracy", "text": "Deputies and public institutions govern openly, keeping the republic steady.", "modifiers": {"stability": 0.03}}}, "text": "A stable democratic republic endures, with the Dail and public institutions governing Ireland.", "icon": "f-flag"},
    {"id": "ire_fasc_first", "name": "The Blueshirt Revival", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "fascist", "requires": ["ire_political_crossroads"], "excludes": ["ire_dem_first", "ire_comm_first", "ire_emerg_first"], "year": 1937, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Eoin O'Duffy's Blueshirts reorganise, asserting a militant nationalist movement.", "icon": "f-fist"},
    {"id": "ire_fasc_second", "name": "The National Corporate Party", "days": 35, "x": 21, "y": 3, "branch": "political", "path": "fascist", "requires": ["ire_fasc_first"], "year": 1938, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1}, "text": "A National Corporate Party promotes state-directed economic organization.", "icon": "f-gears"},
    {"id": "ire_fasc_third", "name": "The Irish Brigade in Spain", "days": 35, "x": 20, "y": 4, "branch": "political", "path": "fascist", "requires": ["ire_fasc_second"], "year": 1939, "modifiers": {"milOutput": 0.04}, "reward": {"mil": 2}, "text": "Irish volunteers serve in the brigade supporting the rebels in Spain.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "ire_ev_brigade_veterans"}]},
    {"id": "ire_fasc_final", "name": "The Corporate State", "days": 70, "x": 21, "y": 5, "branch": "political", "path": "fascist", "requires": ["ire_fasc_third"], "year": 1940, "modifiers": {"milOutput": 0.04}, "reward": {"ideology": "fascist", "spirit": {"id": "ire_spirit_corporate", "name": "Corporate Strength", "text": "A central corporate order steers industry and builds military capacity.", "modifiers": {"milOutput": 0.03}}}, "text": "A centrally directed corporate order takes root and strengthens military capacity.", "icon": "f-fist"},
    {"id": "ire_comm_first", "name": "The Republican Congress", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "communist", "requires": ["ire_political_crossroads"], "excludes": ["ire_dem_first", "ire_fasc_first", "ire_emerg_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"mil": 1}, "text": "A Republican Congress gathers republican and left-wing opinion.", "icon": "f-flag"},
    {"id": "ire_comm_second", "name": "Peadar O'Donnell and Frank Ryan", "days": 35, "x": 24, "y": 3, "branch": "political", "path": "communist", "requires": ["ire_comm_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Peadar O'Donnell and Frank Ryan organize republican left forces.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "ire_ev_frank_ryan"}]},
    {"id": "ire_comm_third", "name": "The Communist Party of Ireland", "days": 35, "x": 23, "y": 4, "branch": "political", "path": "communist", "requires": ["ire_comm_second"], "year": 1939, "modifiers": {"researchSpeed": 0.03}, "reward": {"civ": 2}, "text": "The Communist Party of Ireland is formed and takes root in urban working life.", "icon": "f-gears"},
    {"id": "ire_comm_final", "name": "The Party's Consolidation", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "communist", "requires": ["ire_comm_third"], "year": 1940, "modifiers": {"stability": 0.03}, "reward": {"ideology": "communist", "spirit": {"id": "ire_spirit_party", "name": "The Party's Spirit", "text": "The Communist Party anchors a left-wing ideological order across politics.", "modifiers": {"stability": 0.03}}}, "text": "The Communist Party consolidates, anchoring a left-wing ideological order.", "icon": "f-star"},
    {"id": "ire_emerg_first", "name": "The Emergency", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["ire_political_crossroads"], "excludes": ["ire_dem_first", "ire_fasc_first", "ire_comm_first"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "The Emergency is declared and neutrality is maintained under strict wartime powers.", "icon": "f-eye"},
    {"id": "ire_emerg_second", "name": "Emergency Powers", "days": 35, "x": 26, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["ire_emerg_first"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"mil": 1}, "text": "Emergency powers are extended, consolidating state control through the war years.", "icon": "f-eye"},
    {"id": "ire_emerg_third", "name": "Censorship and Internment", "days": 35, "x": 25, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["ire_emerg_second"], "year": 1940, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Censorship and internment are used to preserve order during the war.", "icon": "f-eye"},
    {"id": "ire_emerg_final", "name": "Neutrality in the War", "days": 70, "x": 26, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["ire_emerg_third"], "year": 1941, "modifiers": {"stability": 0.04}, "reward": {"ideology": "nonaligned", "spirit": {"id": "ire_spirit_neutral", "name": "Neutrality", "text": "Emergency powers keep Ireland outside the war while debate continues.", "modifiers": {"stability": 0.03}}}, "text": "Ireland remains neutral, governed by emergency powers through the war.", "icon": "f-flag"},
    {"id": "ire_ind_shannon", "name": "The Shannon Scheme", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["ire_de_valera_rule"], "year": 1937, "modifiers": {"researchSpeed": 0.03}, "reward": {"infra": 2}, "text": "The Shannon scheme at Ardnacrusha channels river power into industrial development.", "icon": "f-gears"},
    {"id": "ire_ind_sugar", "name": "The Irish Sugar Company", "days": 35, "x": 29, "y": 2, "branch": "industry", "requires": ["ire_ind_shannon"], "year": 1938, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1}, "text": "The Irish Sugar Company expands processing capacity and food output.", "icon": "f-factory"},
    {"id": "ire_ind_turf", "name": "The Turf Development Board", "days": 35, "x": 28, "y": 3, "branch": "industry", "requires": ["ire_ind_sugar"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"infra": 1}, "text": "The Turf Development Board expands energy supply and domestic fuel.", "icon": "f-gears", "actions": [{"type": "event", "target": "self", "event": "ire_ev_turf_fuel"}]},
    {"id": "ire_ind_aerlingus", "name": "Aer Lingus", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["ire_ind_turf"], "year": 1939, "modifiers": {"researchSpeed": 0.03}, "reward": {"infra": 1}, "text": "Aer Lingus is established as an Irish airline, improving transport infrastructure.", "icon": "f-ship"},
    {"id": "ire_ind_shipping", "name": "Irish Shipping Ltd", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["ire_ind_aerlingus"], "year": 1940, "modifiers": {"milOutput": 0.02}, "reward": {"infra": 2}, "text": "Irish Shipping Ltd builds a fleet for national trade and defence needs.", "icon": "f-ship", "actions": [{"type": "event", "target": "self", "event": "ire_ev_state_shipping"}]},
    {"id": "ire_ind_haulbowline", "name": "The Haulbowline Steel Works", "days": 35, "x": 29, "y": 6, "branch": "industry", "requires": ["ire_ind_shipping"], "year": 1940, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "The Haulbowline steel works produce material for military and industrial use.", "icon": "f-factory"},
    {"id": "ire_ind_ford", "name": "Cork's Ford Plant", "days": 35, "x": 28, "y": 7, "branch": "industry", "requires": ["ire_ind_haulbowline"], "year": 1940, "modifiers": {"civOutput": 0.04}, "reward": {"civ": 2}, "text": "Cork's Ford plant expands industrial production, especially for motor vehicles.", "icon": "f-gears"},
    {"id": "ire_ind_tariff", "name": "Tariff-Protected Industry", "days": 70, "x": 29, "y": 8, "branch": "industry", "requires": ["ire_ind_ford"], "year": 1941, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 3}, "text": "Tariff protection shields infant industries and strengthens civil output.", "icon": "f-flag"},
    {"id": "ire_dip_external_relations", "name": "The External Relations Act", "days": 35, "x": 31, "y": 1, "branch": "diplomacy", "path": "diplomacy", "requires": ["ire_de_valera_rule"], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "The External Relations Act of December 1936 limited the Crown to a role in foreign affairs, leaving Éire's external relations to the Irish government.", "icon": "f-flag"},
    {"id": "ire_dip_end_economic_war", "name": "Ending the Economic War", "days": 70, "x": 31, "y": 2, "branch": "diplomacy", "path": "diplomacy", "requires": ["ire_dip_external_relations"], "year": 1937, "modifiers": {"stability": 0.03}, "reward": {"civ": 1, "infra": 1}, "text": "The government pursued negotiations with Britain to end the Economic War of tariffs that had strained Irish-British relations since 1932.", "icon": "f-ballot"},
    {"id": "ire_dip_anglo_irish_agreements", "name": "The Anglo-Irish Agreements", "days": 70, "x": 31, "y": 3, "branch": "diplomacy", "path": "diplomacy", "requires": ["ire_dip_end_economic_war"], "year": 1938, "modifiers": {"stability": 0.03, "civOutput": 0.02}, "reward": {"civ": 2}, "text": "The April 1938 Anglo-Irish agreements ended the Economic War and returned the Treaty Ports of Cobh, Berehaven and Lough Swilly to Irish control.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "ire_ev_ports_settlement"}]},
    {"id": "ire_dip_league_of_nations", "name": "De Valera at the League of Nations", "days": 35, "x": 31, "y": 4, "branch": "diplomacy", "path": "diplomacy", "requires": ["ire_dip_anglo_irish_agreements"], "year": 1938, "modifiers": {"researchSpeed": 0.03}, "reward": {"civ": 1, "mil": 1}, "text": "Éamon de Valera chaired the League of Nations Assembly in 1938, presenting Éire's position on collective security and disarmament.", "icon": "f-star"},
    {"id": "ire_dip_neutrality_policy", "name": "A Policy of Neutrality", "days": 70, "x": 31, "y": 5, "branch": "diplomacy", "path": "diplomacy", "requires": ["ire_dip_league_of_nations"], "year": 1939, "modifiers": {"stability": 0.04}, "reward": {"civ": 2, "spirit": {"id": "ire_spirit_steadfastness", "name": "Steadfast Neutrality", "text": "Strict neutrality guides government, and Éire stays outside the conflict.", "modifiers": {"stability": 0.03}}}, "text": "The government prepared a policy of strict neutrality ahead of the war, committing Éire to remain outside the conflict.", "icon": "f-eye"},
    {"id": "ire_army_volunteer_force", "name": "Expanding the Volunteer Force", "days": 70, "x": 33, "y": 1, "branch": "army", "path": "army", "requires": ["ire_de_valera_rule"], "year": 1936, "modifiers": {"manpowerRate": 0.04}, "reward": {"mil": 2}, "text": "The Volunteer Force was expanded to grow the army beyond its roughly six thousand regulars.", "icon": "f-fist"},
    {"id": "ire_army_curragh_training", "name": "Training at the Curragh", "days": 35, "x": 33, "y": 2, "branch": "army", "path": "army", "requires": ["ire_army_volunteer_force"], "year": 1937, "modifiers": {"trainingTime": -0.03}, "reward": {"mil": 1}, "text": "The army deepened its training at the Curragh, preparing units for defence.", "icon": "f-gears"},
    {"id": "ire_army_landsverk_tanks", "name": "Landsverk Light Tanks", "days": 70, "x": 33, "y": 3, "branch": "army", "path": "army", "requires": ["ire_army_curragh_training"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2, "tech": ["mt_1"]}, "text": "A small number of Swedish Landsverk L60 light tanks was acquired to arm Irish mechanised units.", "icon": "f-star"},
    {"id": "ire_army_port_forts", "name": "Taking Over the Port Forts", "days": 70, "x": 33, "y": 4, "branch": "army", "path": "army", "requires": ["ire_army_landsverk_tanks"], "year": 1938, "modifiers": {"milBuild": 0.02}, "reward": {"mil": 1, "infra": 1}, "text": "In 1938 Éire took over the coastal forts at the Treaty Ports of Cobh, Berehaven and Lough Swilly.", "icon": "f-fist"},
    {"id": "ire_army_double_army", "name": "Doubling the Army in 1939", "days": 70, "x": 33, "y": 5, "branch": "army", "path": "army", "requires": ["ire_army_port_forts"], "year": 1939, "modifiers": {"manpowerRate": 0.05, "milBuild": 0.02}, "reward": {"mil": 3, "spirit": {"id": "ire_spirit_defence_readiness", "name": "Defence Readiness", "text": "Doubling the Defence Forces leaves an alert army ready for crisis.", "modifiers": {"milOutput": 0.02}}}, "text": "The Defence Forces were doubled in 1939 in anticipation of the war.", "icon": "f-fist"},
    {"id": "ire_air_baldonnel", "name": "Baldonnel Aerodrome", "days": 35, "x": 35, "y": 1, "branch": "air", "path": "air", "requires": ["ire_de_valera_rule"], "year": 1937, "modifiers": {"civBuild": 0.02}, "reward": {"infra": 1}, "text": "The Air Corps is consolidated at Baldonnel, its main aerodrome south-west of Dublin.", "icon": "f-gears"},
    {"id": "ire_air_avro_anson", "name": "Avro Anson Patrols", "days": 35, "x": 35, "y": 2, "branch": "air", "path": "air", "requires": ["ire_air_baldonnel"], "year": 1938, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "Avro Anson patrol aircraft were acquired to patrol the Irish coast and its Atlantic approaches.", "icon": "f-eye"},
    {"id": "ire_air_gloster_gladiator", "name": "Gloster Gladiator Fighters", "days": 70, "x": 35, "y": 3, "branch": "air", "path": "air", "requires": ["ire_air_avro_anson"], "year": 1939, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "Gloster Gladiator fighters were acquired to defend the air over Éire.", "icon": "f-star"},
    {"id": "ire_navy_harbour_defence", "name": "Harbour Defences", "days": 35, "x": 37, "y": 1, "branch": "navy", "path": "navy", "requires": ["ire_de_valera_rule"], "year": 1938, "modifiers": {"milBuild": 0.03}, "reward": {"infra": 1, "mil": 1}, "text": "Harbour defences were strengthened at Cobh and Berehaven, the former Treaty Ports now under Irish control.", "icon": "f-ship"},
    {"id": "ire_navy_marine_service", "name": "The Marine Service", "days": 70, "x": 37, "y": 2, "branch": "navy", "path": "navy", "requires": ["ire_navy_harbour_defence"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2, "spirit": {"id": "ire_spirit_sea_watch", "name": "Sea Watch", "text": "A Marine Service keeps a watch on the coast with patrol vessels.", "modifiers": {"stability": 0.02}}}, "text": "A Marine Service was formed in 1939 with a few patrol vessels such as the Muirchú.", "icon": "f-ship"}
  ],
};
