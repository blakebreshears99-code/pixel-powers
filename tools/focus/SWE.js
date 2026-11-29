'use strict';

// SWE focus tree (generated from tree-SWE.fixed2.json).
module.exports = {
  tag: "SWE",
  focuses: [
    {
      id: "swe_pre_war", name: "Neutral Re-Armament", days: 70, x: 6, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02, milOutput: 0.02 },
      text: "Sweden maintains its long tradition of neutrality but begins a steady re-armament under King Gustav V, preparing for a possible war in the Baltic."
    },
    {
      id: "swe_rearm", name: "Re-Arm the Nation", days: 70, x: 2, y: 1, branch: "military", path: "military",
      icon: "f-fist",
      requires: ["swe_pre_war"],
      year: 1937,
      modifiers: { milOutput: 0.03, manpowerRate: 0.01 },
      text: "The army, navy and air force are all expanded and modernised, with new units and equipment to defend the coast and the Baltic."
    },
    {
      id: "swe_industry", name: "Industrial Base", days: 70, x: 10, y: 1, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["swe_pre_war"],
      year: 1937,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "Sweden invests in its industry and infrastructure, strengthening the economic base that will support the armed forces and the home front."
    },
    {
      id: "swe_army", name: "Modern Army", days: 70, x: 0, y: 2, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["swe_rearm"],
      year: 1937,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The Swedish army is reorganised and modernised, with new infantry and armoured units trained for defensive operations along the coasts."
    },
    {
      id: "swe_navy", name: "Baltic Fleet", days: 70, x: 4, y: 2, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["swe_rearm"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "The Royal Swedish Navy orders new destroyers and coastal craft, and plans larger cruisers, to guard the Baltic and the west coast."
    },
    {
      id: "swe_air", name: "Swedish Air Force", days: 70, x: 8, y: 2, branch: "air", path: "air",
      icon: "f-plane",
      requires: ["swe_industry"],
      year: 1939,
      modifiers: { researchSpeed: 0.02 },
      text: "The Swedish Air Force is expanded with new fighter and bomber squadrons, based at airfields along the coasts and in the north."
    },
    {
      id: "swe_coastal_fort", name: "Coastal Fortifications", days: 70, x: 2, y: 3, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["swe_rearm"],
      year: 1939,
      modifiers: { milOutput: 0.03 },
      text: "New fortresses and batteries are built along the Swedish coast and in the straits, creating a ring of defence around the main ports."
    },
    {
      id: "swe_iron_ore", name: "The Iron Ore", days: 70, x: 8, y: 3, branch: "economy", path: "economy",
      icon: "f-steel",
      requires: ["swe_industry"],
      year: 1939,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "Sweden's iron ore from the Kiruna region in northern Sweden becomes a strategic resource, prized by both the Allies and Germany for the war effort."
    },
    {
      id: "swe_forestry", name: "Forestry and Timber", days: 70, x: 10, y: 3, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["swe_industry"],
      year: 1939,
      modifiers: { civOutput: 0.02, popGrowth: 0.02 },
      text: "Sweden develops its forestry and timber exports, a key part of the economy that supports both civilian and military needs."
    },
    {
      id: "swe_steel", name: "Steel Production", days: 70, x: 8, y: 4, branch: "industry", path: "industry",
      icon: "f-steel",
      requires: ["swe_iron_ore"],
      year: 1940,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "Sweden expands steel production to meet the needs of the armed forces and the war economy, with new mills and refineries."
    },
    {
      id: "swe_baltic", name: "Baltic Politics", days: 35, x: 6, y: 3, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["swe_pre_war"],
      year: 1940,
      modifiers: { stability: 0.02 },
      text: "Sweden navigates the politics of the Baltic Sea, balancing relations with Germany, Britain and the neutral states of the region."
    },
    {
      id: "swe_scandinavia", name: "Scandinavian Relations", days: 35, x: 10, y: 4, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["swe_baltic"],
      year: 1940,
      modifiers: { stability: 0.02 },
      text: "Sweden works to maintain relations with Denmark and Norway, keeping the Scandinavian countries as close as possible during the rising tensions."
    },
    {
      id: "swe_iron_crisis", name: "The Iron Ore Crisis", days: 70, x: 6, y: 4, branch: "political", path: "political",
      actions: [{ type: "event", target: "self", event: "swe_ev_transit_agreement" }],
      icon: "f-swords",
      requires: ["swe_baltic"],
      year: 1941,
      modifiers: { stability: -0.03, ppPerDay: -0.02 },
      text: "Germany needs ever more Swedish iron ore. Cut off from Western markets, Sweden keeps the ore trains running to the German ports under heavy pressure."
    },
    {
      id: "swe_neutrality", name: "Maintain Strict Neutrality", days: 70, x: 2, y: 5, branch: "political", path: "political",
      actions: [{ type: "event", target: "self", event: "swe_ev_midsummer_crisis" }],
      icon: "f-dove",
      requires: ["swe_iron_crisis"],
      excludes: ["swe_join_allies"],
      year: 1941,
      modifiers: { stability: 0.03, researchSpeed: 0.02 },
      text: "Sweden holds firm to its neutrality despite German pressure, refusing to enter the war and keeping the country out of the conflict."
    },
    {
      id: "swe_join_allies", name: "Declare War on Germany", days: 70, x: 10, y: 5, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["swe_iron_crisis"],
      excludes: ["swe_neutrality"],
      year: 1941,
      modifiers: { stability: -0.03, milOutput: 0.03 },
      text: "Sweden breaks its neutrality and declares war on Germany, entering the conflict on the side of the Allies."
    },
    {
      id: "swe_defend_coast", name: "Defend the Coasts", days: 70, x: 4, y: 5, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["swe_coastal_fort"],
      year: 1941,
      modifiers: { milOutput: 0.03 },
      text: "Sweden strengthens the coastal defences and prepares the navy and air force for possible German or Allied operations in the Baltic."
    },
    {
      id: "swe_air_defence", name: "Air Defence", days: 70, x: 8, y: 5, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["swe_air"],
      year: 1942,
      modifiers: { milOutput: 0.02 },
      text: "Sweden builds up its air defence with anti-aircraft guns and radar, protecting the coasts and the main airfields from the enemy."
    },
    {
      id: "swe_ore_export", name: "Ore Exports", days: 70, x: 11, y: 5, branch: "economy", path: "economy",
      icon: "f-steel",
      requires: ["swe_steel"],
      year: 1942,
      modifiers: { civOutput: 0.02, ppPerDay: 0.02 },
      text: "Sweden continues to export iron ore, balancing trade with Germany and the Allies while trying to keep the country supplied and neutral."
    },
    {
      id: "swe_homefront", name: "Home Front", days: 70, x: 12, y: 5, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["swe_industry"],
      year: 1942,
      modifiers: { civOutput: 0.02, popGrowth: 0.02 },
      text: "The Swedish home front is organised with rationing, civil defence and work to keep the population fed and protected during the war."
    },
    {
      id: "swe_navy_baltic", name: "Navy in the Baltic", days: 70, x: 4, y: 6, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["swe_navy"],
      year: 1942,
      modifiers: { milOutput: 0.03 },
      text: "The Swedish Navy operates in the Baltic Sea, protecting shipping and the coasts while avoiding direct conflict with the greater powers."
    },
    {
      id: "swe_army_ready", name: "Army Ready", days: 70, x: 0, y: 6, branch: "army", path: "army",
      icon: "f-soldier",
      requires: ["swe_army"],
      year: 1942,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The Swedish army is kept at a high state of readiness, with units trained and equipped for defensive operations in the event of invasion."
    },
    {
      id: "swe_resistance_idea", name: "Prepare for Invasion", days: 70, x: 2, y: 6, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["swe_neutrality"],
      year: 1943,
      modifiers: { stability: 0.02 },
      text: "Sweden prepares for the possibility of invasion, organising civil defence and raising the readiness of the army to defend the country."
    },
    {
      id: "swe_long_neutral", name: "The Long Neutral War", days: 70, x: 6, y: 6, branch: "political", path: "political",
      actions: [{ type: "event", target: "self", event: "swe_ev_danish_jews" }],
      icon: "f-dove",
      requires: ["swe_neutrality"],
      year: 1943,
      modifiers: { stability: 0.02, ppPerDay: 0.02 },
      text: "Sweden endures the long war as a neutral state, balancing its relations with the belligerents and keeping the country supplied and stable."
    },
    {
      id: "swe_blockade", name: "Scaling Back German Trade", days: 70, x: 10, y: 6, branch: "economy", path: "economy",
      actions: [{ type: "event", target: "self", event: "swe_ev_end_transit" }],
      icon: "f-coin",
      requires: ["swe_ore_export"],
      year: 1943,
      modifiers: { civOutput: -0.02, ppPerDay: -0.02 },
      text: "The Allies press Sweden to cut its iron ore and ball-bearing exports to Germany, and from 1943 Stockholm begins to scale them back as Germany weakens."
    },
    {
      id: "swe_war_economy", name: "War Economy", days: 70, x: 12, y: 6, branch: "industry", path: "industry",
      icon: "f-factory",
      requires: ["swe_industry"],
      year: 1944,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "Sweden organises a wartime economy, rationing resources and directing industry to support the home front and the armed forces."
    },
    {
      id: "swe_nuclear_idea", name: "Scientific Research", days: 70, x: 8, y: 6, branch: "air", path: "air",
      icon: "f-flask",
      requires: ["swe_air"],
      year: 1944,
      modifiers: { researchSpeed: 0.03 },
      text: "Swedish industry and universities expand their scientific and industrial research, strengthening the technological base that supports the war effort."
    },
    {
      id: "swe_anti_air", name: "Expand Air Defence", days: 70, x: 11, y: 6, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["swe_air_defence"],
      year: 1944,
      modifiers: { milOutput: 0.02 },
      text: "Sweden expands its air defence network, adding more radar stations and anti-aircraft guns to protect the coasts and airfields."
    },
    {
      id: "swe_war_end", name: "The War Ends", days: 35, x: 6, y: 7, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["swe_long_neutral"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "The war in Europe ends. Sweden, having maintained its neutrality, emerges from the conflict and turns to reconstruction."
    },
    {
      id: "swe_reconstruction", name: "Reconstruction", days: 70, x: 8, y: 7, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["swe_war_end"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "Sweden focuses on rebuilding the country and its economy after the war, investing in industry, infrastructure and social welfare."
    },

    // Cold War branch (1946-1955)
    {
      id: "swe_coldwar_settlement", name: "The Postwar Settlement", days: 70, x: 8, y: 8, branch: "political",
      icon: "f-flag", requiresAny: ["swe_forestry","swe_scandinavia","swe_defend_coast","swe_join_allies","swe_army_ready","swe_homefront","swe_navy_baltic","swe_blockade","swe_resistance_idea","swe_anti_air","swe_nuclear_idea","swe_war_economy","swe_reconstruction","swe_war_end"], year: 1946,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "With the guns silent and the occupation never fully come upon her, Sweden lays out the plan for the postwar years, weighing her place in the new world order against the long tradition of armed neutrality.",
    },
    {
      id: "swe_folkhemmet", name: "The Folkhemmet Program", days: 70, x: 4, y: 9, branch: "economy",
      icon: "f-house", requires: ["swe_coldwar_settlement"], year: 1946,
      modifiers: {"civOutput":0.01,"popGrowth":0.02},
      text: "The new postwar government extends the welfare state, opening housing, pensions and public works to every citizen and binding the scattered towns of the south and north into a single prosperous nation.",
    },
    {
      id: "swe_industrial_reform", name: "Industrial Reform", days: 70, x: 4, y: 10, branch: "economy",
      icon: "f-factory", requires: ["swe_folkhemmet"], year: 1947,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The wartime industries are turned to the peacetime needs of the nation, and the great works of the south and the mines of the north are reborn under modern management and a steady flow of public capital.",
    },
    {
      id: "swe_stable_finances", name: "Stable Finances", days: 70, x: 4, y: 11, branch: "economy",
      icon: "f-bank", requires: ["swe_industrial_reform"], year: 1948,
      modifiers: {"ppPerDay":0.01,"civOutput":0.01},
      text: "The national debt of the war years begins to come down, and the banks of Stockholm settle into a new confidence, opening their ledgers to a steady stream of foreign capital.",
    },
    {
      id: "swe_army_modernization", name: "Army Modernization", days: 70, x: 8, y: 9, branch: "army",
      icon: "f-soldier", requires: ["swe_coldwar_settlement"], year: 1946,
      modifiers: {"milOutput":0.01,"trainingTime":-0.01},
      text: "American arms and training teams arrive at the barracks, and the army is equipped with modern rifles and jeeps, replacing the war-worn weapons of the long campaign against the occupier.",
    },
    {
      id: "swe_defence_commitment", name: "The Defence Commitment", days: 70, x: 8, y: 10, branch: "army",
      icon: "f-soldier", requires: ["swe_army_modernization"], year: 1947,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The army commits one of its best divisions to the United Nations in Korea, and the soldiers of the north fight in the far east, earning a place at the table of the great powers.",
    },
    {
      id: "swe_nordic_defence_union", name: "The Nordic Defence Union", days: 70, x: 8, y: 11, branch: "military",
      icon: "f-flag", requires: ["swe_defence_commitment"], excludes: ["swe_neutrality_pact"], year: 1949,
      modifiers: {"milBuild":0.01,"stability":0.01},
      text: "The Scandinavian nations open their coasts and bases to the combined defence of the north, binding Sweden to the western alliance and ending the long tradition of armed neutrality.",
    },
    {
      id: "swe_air_force_rebuild", name: "The Air Force Rebuild", days: 70, x: 12, y: 9, branch: "air",
      icon: "f-airplane", requires: ["swe_coldwar_settlement"], year: 1946,
      modifiers: {"milBuild":0.01,"trainingTime":-0.01},
      text: "The airfields of the war are reopened, and the air force is equipped with American trainers and transport planes, and the pilots who flew the long campaign now train the next generation at home.",
    },
    {
      id: "swe_saab_jet_program", name: "The Saab Jet Program", days: 70, x: 12, y: 10, branch: "air",
      icon: "f-airplane", requires: ["swe_air_force_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"researchSpeed":0.01},
      text: "The best engineers of the country build the first Swedish jet in the foundries of the south, and the airforce is equipped with a homegrown fighter that will carry the national colour into the skies.",
    },
    {
      id: "swe_airbase_network", name: "The Airbase Network", days: 70, x: 12, y: 11, branch: "air",
      icon: "f-radar", requires: ["swe_saab_jet_program"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "A network of airfields is spread across the country, so that the new jets can be anywhere in the hour and the radar of the country is never left without an eye.",
    },
    {
      id: "swe_navy_rebuild", name: "The Navy Rebuild", days: 70, x: 16, y: 9, branch: "navy",
      icon: "f-ship", requires: ["swe_coldwar_settlement"], year: 1946,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The ships that guarded the Baltic in the war years are refitted in the yards of Gothenburg, and a new fleet of modern frigates and destroyers is laid down for the long peace that follows.",
    },
    {
      id: "swe_merchant_fleet", name: "The Merchant Fleet", days: 70, x: 16, y: 10, branch: "navy",
      icon: "f-ship", requires: ["swe_navy_rebuild"], year: 1948,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The merchant ships that carried the war supplies resume their regular service in the Baltic and the North Sea, and the new ports of the country are opened to the trade that binds the north to the world.",
    },
    {
      id: "swe_neutrality_pact", name: "The Neutrality Pact", days: 70, x: 0, y: 9, branch: "diplomacy",
      icon: "f-dove", requires: ["swe_coldwar_settlement"], excludes: ["swe_nordic_defence_union"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The government signs a pact of armed neutrality with its Scandinavian neighbours, and the coast and the coasts are kept unoccupied by any great power, holding the balance in the new world order.",
    },
    {
      id: "swe_scandinavian_council", name: "The Scandinavian Council", days: 70, x: 0, y: 10, branch: "diplomacy",
      icon: "f-handshake", requires: ["swe_neutrality_pact"], year: 1949,
      modifiers: {"stability":0.01,"milOutput":0.01},
      text: "The nations of the north take a leading role in the Scandinavian council, and the ministers of the kingdom meet to discuss the new world order, with Sweden speaking with the weight of the north.",
    },
    {
      id: "swe_north_sea_trade", name: "North Sea Trade", days: 70, x: 0, y: 11, branch: "economy",
      icon: "f-ship", requires: ["swe_scandinavian_council"], year: 1949,
      modifiers: {"ppPerDay":0.01,"civOutput":0.01},
      text: "The ports of the coast are opened to the trade of the North Sea, and the merchants of the country carry the goods of the world across the water, binding the north to the wealth of the west.",
    },
      {
      id: "swe_harpsund_accord", name: "Harpsund Consultation", days: 70, x: 5, y: 9, branch: "political",
      icon: "f-ballot", requires: ["swe_folkhemmet"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "Informal regular conferences between government, trade unions, and industrialists preserve industrial peace and stability.",
    },
    {
      id: "swe_hydroelectric_expansion", name: "Stornorrfors Hydro Project", days: 70, x: 5, y: 10, branch: "economy",
      icon: "f-water", requires: ["swe_harpsund_accord"], year: 1948,
      modifiers: {"civOutput":0.01,"civBuild":0.01},
      text: "Harnessing the northern rivers through subterranean turbine halls delivers cheap power to smelting and engineering works.",
    },
    {
      id: "swe_lkab_ore_modernization", name: "Kiruna Underground Extraction", days: 70, x: 5, y: 11, branch: "economy",
      icon: "f-mine", requires: ["swe_hydroelectric_expansion"], year: 1949,
      modifiers: {"civBuild":0.01,"civOutput":0.01},
      text: "Electrified rail lines and modern deep-mining shafts accelerate high-grade iron ore shipments to Baltic and export docks.",
    },
    {
      id: "swe_bofors_automatic_cannon", name: "Bofors 40mm and 57mm Upgrades", days: 70, x: 9, y: 9, branch: "army",
      icon: "f-gun", requires: ["swe_army_modernization"], year: 1947,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "Advanced radar-guided anti-aircraft and naval gun carriages secure international renown and armed forces modernization.",
    },
    {
      id: "swe_total_defence_concept", name: "Total Defence Doctrine", days: 70, x: 9, y: 10, branch: "army",
      icon: "f-fort", requires: ["swe_bofors_automatic_cannon"], year: 1948,
      modifiers: {"milBuild":0.01,"stability":0.01},
      text: "Civil protection, underground storage bunkers, and whole-society mobilization plans ensure prolonged resistance in isolation.",
    },
    {
      id: "swe_stridsvagn_modernization", name: "Armoured Force Modernization", days: 70, x: 9, y: 11, branch: "army",
      icon: "f-tank", requires: ["swe_total_defence_concept"], year: 1949,
      modifiers: {"milBuild":0.01,"milBuild":0.01},
      text: "Domestic tank upgrades incorporate sloped armour and high-velocity guns suited for broken Scandinavian forest terrain.",
    },
    {
      id: "swe_saab_29_tunnan", name: "Saab 29 Tunnan Development", days: 70, x: 13, y: 9, branch: "air",
      icon: "f-airplane", requires: ["swe_air_force_rebuild"], year: 1948,
      modifiers: {"milOutput":0.01,"researchSpeed":0.01},
      text: "Swept-wing jet fighter designs take flight at Linköping, putting the Swedish air force at the forefront of European jet tech.",
    },
    {
      id: "swe_bas_60_preparations", name: "Dispersed Road Base System", days: 70, x: 13, y: 10, branch: "air",
      icon: "f-radar", requires: ["swe_saab_29_tunnan"], year: 1949,
      modifiers: {"milBuild":0.01,"milBuild":0.01},
      text: "Public motorways are reinforced with underground fuel depots and revetments to serve as emergency landing strips.",
    },
    {
      id: "swe_goteborg_destroyers", name: "Halland Class Destroyer Keels", days: 70, x: 17, y: 9, branch: "navy",
      icon: "f-ship", requires: ["swe_navy_rebuild"], year: 1948,
      modifiers: {"milOutput":0.01,"milBuild":0.01},
      text: "Götaverken and Eriksberg shipyards lay down heavily armed destroyer hulls suited to Baltic littoral warfare.",
    },
    {
      id: "swe_coastal_artillery_bunkers", name: "Granit Coastal Fortress Batteries", days: 70, x: 17, y: 10, branch: "navy",
      icon: "f-fort", requires: ["swe_goteborg_destroyers"], year: 1949,
      modifiers: {"milBuild":0.01,"milBuild":0.01},
      text: "Armoured artillery turrets blasted deep into granite skerries bar enemy surface fleets from entering Stockholm archipelago.",
    },
    {"id": "swe_political_crossroads", "name": "Sweden's Political Course", "days": 35, "x": 22, "y": 1, "branch": "political", "requires": ["swe_pre_war"], "year": 1936, "modifiers": {"stability": 0.01}, "reward": {"civ": 1}, "text": "With Hansson's Social Democrats returned in the 1936 election, Sweden weighs its political direction as Europe rearms.", "icon": "f-flag"},
    {"id": "swe_dem_first", "name": "Social Democrat Welfare Programme", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "democratic", "requires": ["swe_political_crossroads"], "excludes": ["swe_comm_first", "swe_fasc_first", "swe_crown_first"], "year": 1936, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Social Democrats build the folkhemmet, expanding welfare and economic stability.", "icon": "f-ballot"},
    {"id": "swe_dem_second", "name": "Saltsjöbaden Agreement", "days": 35, "x": 19, "y": 3, "branch": "political", "path": "democratic", "requires": ["swe_dem_first"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"civ": 2}, "text": "Unions and employers sign the 1938 Saltsjöbaden agreement, reducing industrial conflict.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "swe_ev_saltsjobaden"}]},
    {"id": "swe_dem_third", "name": "Social Insurance Expansion", "days": 35, "x": 18, "y": 4, "branch": "political", "path": "democratic", "requires": ["swe_dem_second"], "year": 1939, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 1}, "text": "Welfare and social insurance coverage grows across Swedish society.", "icon": "f-ballot"},
    {"id": "swe_dem_final", "name": "National Unity Government", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "democratic", "requires": ["swe_dem_third"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"ideology": "democratic", "spirit": {"id": "swe_spirit_folkhem", "name": "Folkhemmet", "text": "Parties sit together, and welfare work binds the people into one country.", "modifiers": {"stability": 0.03}}}, "text": "A national unity government forms in December 1939, uniting parties behind the welfare state.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "swe_ev_winter_war"}]},
    {"id": "swe_comm_first", "name": "Radical Unions", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "communist", "requires": ["swe_political_crossroads"], "excludes": ["swe_dem_first", "swe_fasc_first", "swe_crown_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Linderot's Communist Party organises radical trade unions among workers.", "icon": "f-fist"},
    {"id": "swe_comm_second", "name": "Workers' Organisation", "days": 35, "x": 21, "y": 3, "branch": "political", "path": "communist", "requires": ["swe_comm_first"], "year": 1938, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Worker organisations spread across Swedish industrial towns and factories.", "icon": "f-fist"},
    {"id": "swe_comm_third", "name": "Popular Mobilisation", "days": 35, "x": 20, "y": 4, "branch": "political", "path": "communist", "requires": ["swe_comm_second"], "year": 1939, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "The workers' movement gains visible influence in the political debate.", "icon": "f-fist"},
    {"id": "swe_comm_final", "name": "Workers' Sweden", "days": 70, "x": 21, "y": 5, "branch": "political", "path": "communist", "requires": ["swe_comm_third"], "year": 1940, "modifiers": {"ppPerDay": 0.03}, "reward": {"ideology": "communist", "spirit": {"id": "swe_spirit_workers", "name": "Workers' Sweden", "text": "Unions and the Communist Party take the centre of politics, and working life is organized around them.", "modifiers": {"ppPerDay": 0.03}}}, "text": "A workers' Sweden emerges, with unions and the Communist Party at the centre of politics.", "icon": "f-fist"},
    {"id": "swe_fasc_first", "name": "Lindholm's Movement", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "fascist", "requires": ["swe_political_crossroads"], "excludes": ["swe_dem_first", "swe_comm_first", "swe_crown_first"], "year": 1937, "modifiers": {"stability": -0.02}, "reward": {"mil": 1}, "text": "Lindholm's National Socialist Workers' Party starts out as a small fringe movement.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "swe_ev_uniform_ban"}]},
    {"id": "swe_fasc_second", "name": "Fringe Recruitment", "days": 35, "x": 24, "y": 3, "branch": "political", "path": "fascist", "requires": ["swe_fasc_first"], "year": 1938, "modifiers": {"stability": -0.02}, "reward": {"mil": 1}, "text": "The fringe movement recruits supporters in the outskirts of Swedish towns.", "icon": "f-star"},
    {"id": "swe_fasc_third", "name": "German Ties", "days": 35, "x": 23, "y": 4, "branch": "political", "path": "fascist", "requires": ["swe_fasc_second"], "year": 1939, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "The movement seeks ties with Nazi Germany and its allies.", "icon": "f-star"},
    {"id": "swe_fasc_final", "name": "National Socialist Alignment", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "fascist", "requires": ["swe_fasc_third"], "year": 1940, "modifiers": {"milOutput": 0.03}, "reward": {"ideology": "fascist", "spirit": {"id": "swe_spirit_order", "name": "Order and Unity", "text": "National Socialist ties spread through society, and the movement leans into alignment with Germany.", "modifiers": {"milOutput": 0.02}}}, "text": "National Socialist ties take hold, and the movement aligns with Germany.", "icon": "f-star"},
    {"id": "swe_crown_first", "name": "Royal Authority", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["swe_political_crossroads"], "excludes": ["swe_dem_first", "swe_comm_first", "swe_fasc_first"], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Gustaf V's royal authority guides a cabinet of officials and the Farmers' League.", "icon": "f-crown"},
    {"id": "swe_crown_second", "name": "Officials' Cabinet", "days": 35, "x": 26, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["swe_crown_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "A cabinet of officials and the Farmers' League governs without party majorities.", "icon": "f-crown"},
    {"id": "swe_crown_third", "name": "Armed Neutrality", "days": 35, "x": 25, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["swe_crown_second"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"mil": 1}, "text": "Strict armed neutrality is adopted above the parties.", "icon": "f-crown", "actions": [{"type": "event", "target": "self", "event": "swe_ev_transit"}]},
    {"id": "swe_crown_final", "name": "Neutrality Preserved", "days": 70, "x": 26, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["swe_crown_third"], "year": 1940, "modifiers": {"stability": 0.03}, "reward": {"ideology": "nonaligned", "spirit": {"id": "swe_spirit_neutrality", "name": "Neutrality", "text": "Ministers trade with both camps, the army stands guard at the frontiers, and the press weighs every word.", "modifiers": {"stability": 0.02}}}, "text": "Sweden holds strict armed neutrality above the parties through the war years.", "icon": "f-crown"},
    {"id": "swe_ind_first", "name": "LKAB Iron Mines", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["swe_pre_war"], "year": 1936, "modifiers": {"milOutput": 0.02}, "reward": {"civ": 2}, "text": "The LKAB iron mines at Kiruna and Malmberget expand ore output.", "icon": "f-factory", "actions": [{"type": "event", "target": "self", "event": "swe_ev_iron_ore"}]},
    {"id": "swe_ind_second", "name": "Ore Railway to Narvik", "days": 35, "x": 29, "y": 2, "branch": "industry", "requires": ["swe_ind_first"], "year": 1937, "modifiers": {"civBuild": 0.02}, "reward": {"infra": 2}, "text": "The ore railway to Narvik and Luleå carries Swedish iron ore to the coast.", "icon": "f-rail"},
    {"id": "swe_ind_third", "name": "Bofors Guns", "days": 35, "x": 28, "y": 3, "branch": "industry", "requires": ["swe_ind_second"], "year": 1937, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "Bofors guns at Karlskoga expand Swedish artillery production.", "icon": "f-gears"},
    {"id": "swe_ind_fourth", "name": "SKF Ball Bearings", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["swe_ind_third"], "year": 1937, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 1}, "text": "SKF ball bearings in Gothenburg strengthen Swedish industry.", "icon": "f-gears"},
    {"id": "swe_ind_fifth", "name": "Saab Aircraft", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["swe_ind_fourth"], "year": 1938, "modifiers": {"milBuild": 0.02}, "reward": {"tech": ["art_1"]}, "text": "Saab, founded in 1937, builds Swedish military aircraft so the air force no longer depends on foreign designs.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "swe_ev_saab_design"}]},
    {"id": "swe_ind_sixth", "name": "Volvo Trucks", "days": 35, "x": 29, "y": 6, "branch": "industry", "requires": ["swe_ind_fifth"], "year": 1939, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 1}, "text": "Volvo trucks expand Swedish transport and logistics capacity.", "icon": "f-factory"},
    {"id": "swe_ind_seventh", "name": "Shipyards", "days": 35, "x": 28, "y": 7, "branch": "industry", "requires": ["swe_ind_sixth"], "year": 1939, "modifiers": {"milBuild": 0.02}, "reward": {"mil": 1, "infra": 1}, "text": "Götaverken and Kockums shipyards expand naval and commercial output.", "icon": "f-ship"},
    {"id": "swe_ind_eighth", "name": "Norrland Hydropower", "days": 35, "x": 29, "y": 8, "branch": "industry", "requires": ["swe_ind_seventh"], "year": 1940, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2, "tech": ["construction_1"]}, "text": "Norrland hydroelectric power expands Swedish electricity supply.", "icon": "f-gears"}
  ],
};
