'use strict';

// NOR focus tree (generated from tree-NOR.fixed2.json).
module.exports = {
  tag: "NOR",
  focuses: [
    {
      id: "nor_pre_war", name: "Wary Neutrality", days: 70, x: 8, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02 },
      text: "After the 1934 elections Norway settles into a cautious neutral stance, keeping close ties with Britain while trying to avoid provoking Germany."
    },
    {
      id: "nor_defense_policy", name: "Rebuild the Defence Line", days: 70, x: 4, y: 1, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["nor_pre_war"],
      year: 1937,
      modifiers: { milOutput: 0.03 },
      text: "The cabinet orders a large-scale rebuild of the coastal defence line, adding new batteries and fortresses along the western and northern coasts."
    },
    {
      id: "nor_british_ties", name: "Closeness with Britain", days: 35, x: 12, y: 1, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["nor_pre_war"],
      year: 1938,
      modifiers: { stability: 0.02 },
      text: "Norway's trade and merchant fleet tie it closely to Britain, though the government avoids any commitment that could compromise its neutrality."
    },
    {
      id: "nor_industrialisation", name: "Industrial Modernisation", days: 70, x: 8, y: 2, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["nor_pre_war"],
      year: 1937,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Investment is poured into industry and infrastructure so the economy can support a larger armed forces and the home front."
    },
    {
      id: "nor_army_modernisation", name: "Modern Army", days: 70, x: 2, y: 2, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["nor_defense_policy"],
      year: 1937,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The Royal Norwegian Army is reorganised and modernised, with new units trained for defensive operations in mountainous terrain."
    },
    {
      id: "nor_navy_modernisation", name: "Royal Navy Rebuild", days: 70, x: 6, y: 2, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["nor_defense_policy"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "The Royal Norwegian Navy rebuilds its fleet with new destroyers and coastal patrol craft, prepared for the North Sea and the northern waters."
    },
    {
      id: "nor_air_force", name: "Build the Air Force", days: 70, x: 10, y: 2, branch: "air", path: "air",
      icon: "f-plane",
      requires: ["nor_industrialisation"],
      year: 1939,
      modifiers: { researchSpeed: 0.02 },
      text: "The Royal Norwegian Air Force is expanded with new fighter and reconnaissance squadrons based at coastal airfields."
    },
    {
      id: "nor_armour", name: "A Tank for Testing", days: 70, x: 2, y: 3, branch: "army", path: "army",
      icon: "f-tank",
      requires: ["nor_army_modernisation"],
      year: 1939,
      modifiers: { milOutput: 0.03 },
      text: "The army buys a single Swedish Landsverk tank to test armour in Norwegian terrain; the rest of the army remains infantry, artillery and ski troops."
    },
    {
      id: "nor_coastal_defence", name: "Fortress Norway", days: 70, x: 6, y: 3, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["nor_defense_policy"],
      year: 1939,
      modifiers: { milOutput: 0.02, stability: 0.02 },
      text: "The coastal batteries and fortresses are completed, creating a dense ring of defence around the most important harbours and straits."
    },
    {
      id: "nor_oil", name: "Hydroelectric Industry", days: 70, x: 10, y: 3, branch: "economy", path: "economy",
      icon: "f-oil",
      requires: ["nor_industrialisation"],
      year: 1939,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "Cheap hydroelectric power drives Norsk Hydro's fertiliser works and the aluminium and ferro-alloy smelters, Norway's most valuable industrial exports."
    },
    {
      id: "nor_invasion", name: "German Invasion", days: 35, x: 8, y: 4, branch: "political", path: "political",
      actions: [{ type: "event", target: "self", event: "nor_ev_kings_no" }],
      icon: "f-swords",
      requires: ["nor_pre_war"],
      year: 1940,
      modifiers: { stability: -0.03 },
      text: "In April 1940 Germany invades neutral Norway and seizes the ports. After two months of fighting, the King and the government leave for Britain."
    },
    {
      id: "nor_exile_gov", name: "Government in Exile", days: 70, x: 6, y: 5, branch: "political", path: "political",
      actions: [{ type: "event", target: "self", event: "nor_ev_to_london" }],
      icon: "f-speech",
      requires: ["nor_invasion"],
      year: 1940,
      modifiers: { stability: 0.02, researchSpeed: 0.02 },
      text: "The Norwegian government continues to operate from London, directing the war effort and rallying the home front from abroad."
    },
    {
      id: "nor_resistance", name: "Build the Resistance", days: 70, x: 4, y: 6, branch: "political", path: "political",
      actions: [{ type: "event", target: "self", event: "nor_ev_milorg" }],
      icon: "f-fist",
      requires: ["nor_exile_gov"],
      year: 1941,
      modifiers: { stability: 0.03, manpowerRate: 0.01 },
      text: "Norway forms a resistance network in the occupied territories, organising sabotage, intelligence and the supply of arms to the fighters."
    },
    {
      id: "nor_quisling", name: "Quisling Regime", days: 70, x: 12, y: 6, branch: "political", path: "political",
      icon: "f-crown",
      requires: ["nor_exile_gov"],
      year: 1941,
      modifiers: { stability: -0.02, manpowerRate: 0.01 },
      text: "The collaborationist regime of Vidkun Quisling takes control of occupied Norway, working with Germany against the Norwegian people."
    },
    {
      id: "nor_resistance_sabotage", name: "Sabotage Campaign", days: 70, x: 4, y: 7, branch: "military", path: "military",
      icon: "f-fist",
      requires: ["nor_resistance"],
      year: 1942,
      modifiers: { milOutput: 0.02, stability: 0.02 },
      text: "The resistance launches a campaign of sabotage against German railways, ports and industry, slowing the enemy's war effort."
    },
    {
      id: "nor_intelligence", name: "Resistance Intelligence", days: 70, x: 6, y: 7, branch: "diplomacy", path: "diplomacy",
      icon: "f-eye",
      requires: ["nor_resistance"],
      year: 1942,
      modifiers: { researchSpeed: 0.02 },
      text: "The resistance builds a reliable intelligence network, gathering and passing information to the Allied forces in Europe."
    },
    {
      id: "nor_resource_loss", name: "Resource Loss", days: 70, x: 10, y: 5, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["nor_invasion"],
      year: 1941,
      modifiers: { civOutput: -0.02, ppPerDay: -0.02 },
      text: "German forces take Norway's fish, aluminium, iron ore and heavy water for their own war effort, weakening the Norwegian economy."
    },
    {
      id: "nor_navy_fight", name: "Navy in the North", days: 70, x: 8, y: 6, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["nor_navy_modernisation"],
      year: 1941,
      modifiers: { milOutput: 0.03 },
      text: "The surviving Royal Norwegian Navy fights in the North Sea and around the Norwegian coasts, protecting shipping and harassing the enemy."
    },
    {
      id: "nor_army_occupied", name: "The Disbanded Army", days: 70, x: 2, y: 6, branch: "army", path: "army",
      icon: "f-soldier",
      requires: ["nor_army_modernisation"],
      year: 1941,
      modifiers: { manpowerRate: 0.01 },
      text: "The Norwegian army is disbanded after the surrender of June 1940. Its officers are sent home, and in 1943 many are arrested and taken to camps in Germany."
    },
    {
      id: "nor_supply_lines", name: "Supply the Front", days: 70, x: 10, y: 6, branch: "economy", path: "economy",
      actions: [{ type: "event", target: "self", event: "nor_ev_shetland_bus" }],
      icon: "f-rail",
      requires: ["nor_invasion"],
      year: 1942,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "Fishing boats from Shetland and Allied air drops bring weapons, radios and agents to the resistance along the Norwegian coast."
    },
    {
      id: "nor_coastal_defence2", name: "Forces in Scotland", days: 70, x: 0, y: 7, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["nor_coastal_defence"],
      year: 1943,
      modifiers: { milOutput: 0.03 },
      text: "Norwegian forces in exile train in Scotland for the return, building up a brigade, commandos and naval crews."
    },
    {
      id: "nor_anti_air", name: "Norwegian Squadrons in the RAF", days: 70, x: 10, y: 7, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["nor_air_force"],
      year: 1943,
      modifiers: { milOutput: 0.02 },
      text: "Norwegian fighter squadrons 331 and 332 fly Spitfires with the Royal Air Force over the Channel and the North Sea."
    },
    {
      id: "nor_homefront", name: "Homes and Rationing", days: 70, x: 11, y: 6, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["nor_resource_loss"],
      year: 1943,
      modifiers: { civOutput: 0.02, popGrowth: 0.02 },
      text: "The home front is organised with rationing, civil defence and work to keep the civilian population fed and protected under occupation."
    },
    {
      id: "nor_nuclear_knowledge", name: "The Heavy Water", days: 70, x: 12, y: 7, branch: "air", path: "air",
      icon: "f-flask",
      requires: ["nor_air_force"],
      year: 1940,
      modifiers: { researchSpeed: 0.03 },
      text: "In March 1940 French agents carry Norsk Hydro's stock of heavy water from Vemork out of Norway, keeping it from Germany's atomic research."
    },
    {
      id: "nor_soviet_aid", name: "The Red Army in Finnmark", days: 70, x: 8, y: 5, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["nor_exile_gov"],
      year: 1945,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "In October 1944 the Red Army crosses into Finnmark and frees Kirkenes, while the retreating Germans burn the far north."
    },
    {
      id: "nor_resistance_uprising", name: "The Resistance Campaign", days: 70, x: 14, y: 7, branch: "military", path: "military",
      icon: "f-fist",
      requires: ["nor_resistance_sabotage"],
      year: 1944,
      modifiers: { milOutput: 0.03, stability: 0.03 },
      text: "The resistance continues its campaign of sabotage against German railways, ports and industry, and passes intelligence to the Allied forces."
    },
    {
      id: "nor_liberation", name: "Liberation of Norway", days: 35, x: 8, y: 7, branch: "political", path: "political",
      icon: "f-star",
      requires: ["nor_exile_gov"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "On 8 May 1945 the German forces in Norway surrender without a fight. The resistance takes over, and King Haakon returns on 7 June."
    },
    {
      id: "nor_postwar", name: "Rebuild Norway", days: 70, x: 2, y: 7, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["nor_liberation"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war, Norway focuses on rebuilding the country, repairing the damage of occupation and preparing for a peaceful future."
    },

    // Cold War branch (1946-1955)
    {
      id: "nor_coldwar_settlement", name: "The Postwar Settlement", days: 70, x: 16, y: 8, branch: "political",
      icon: "f-flag", requiresAny: ["nor_british_ties","nor_armour","nor_oil","nor_nuclear_knowledge","nor_army_occupied","nor_navy_fight","nor_quisling","nor_intelligence","nor_supply_lines","nor_anti_air","nor_coastal_defence2","nor_homefront","nor_resistance_uprising","nor_postwar","nor_soviet_aid"], year: 1946,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "With the occupation ended and the coast secured, Norway lays out the plan for the postwar years, weighing her place in the new world order against the long tradition of the northern defence pact.",
    },
    {
      id: "nor_return_from_exile", name: "The Government Returns", days: 70, x: 8, y: 8, branch: "political",
      icon: "f-flag", year: 1946,
      modifiers: {"stability":0.02,"ppPerDay":0.01},
      text: "The crown and the cabinet, having ruled from London through the long years of occupation, return to Oslo to face the task of rebuilding the nation and choosing its place in the new world order.",
    },
    {
      id: "nor_lapland_reconstruction", name: "The Lapland Rebuild", days: 70, x: 4, y: 9, branch: "economy",
      icon: "f-factory", requiresAny: ["nor_return_from_exile","nor_coldwar_settlement"], year: 1946,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The northern provinces of Finnmark and Lapland, long scarred by the war against Germany, are reopened and the railways and ports of the far north are rebuilt for the peace.",
    },
    {
      id: "nor_railway_reform", name: "The Railway Reform", days: 70, x: 4, y: 10, branch: "economy",
      icon: "f-rail", requires: ["nor_lapland_reconstruction"], year: 1947,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The great rail lines of the north are rebuilt for the peace, and the mines and forests of the interior are reopened to the trade that binds the country to the world.",
    },
    {
      id: "nor_stable_finances", name: "Stable Finances", days: 70, x: 4, y: 11, branch: "economy",
      icon: "f-bank", requires: ["nor_railway_reform"], year: 1948,
      modifiers: {"ppPerDay":0.01,"civOutput":0.01},
      text: "The national debt of the war years begins to come down, and the banks of Oslo settle into a new confidence, opening their ledgers to a steady stream of foreign capital.",
    },
    {
      id: "nor_army_modernization", name: "Army Modernization", days: 70, x: 8, y: 9, branch: "army",
      icon: "f-soldier", requiresAny: ["nor_return_from_exile","nor_coldwar_settlement"], year: 1946,
      modifiers: {"milOutput":0.01,"trainingTime":-0.01},
      text: "American arms and training teams arrive in Oslo, and the army is equipped with modern rifles and jeeps, replacing the war-worn weapons of the long campaign against the occupier.",
    },
    {
      id: "nor_nato_membership", name: "The North Atlantic Pact", days: 70, x: 8, y: 10, branch: "military",
      icon: "f-flag", requires: ["nor_army_modernization"], excludes: ["nor_nordic_neutrality"], year: 1947,
      modifiers: {"milBuild":0.01,"stability":0.01},
      text: "Norway joins the new North Atlantic defence arrangement, and the fleets and airfields of the country are opened to the combined defence of the western sea, binding Norway to the alliance of the west.",
    },
    {
      id: "nor_nato_commitment", name: "The NATO Commitment", days: 70, x: 8, y: 11, branch: "army",
      icon: "f-soldier", requires: ["nor_nato_membership"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The army commits one of its best divisions to the United Nations and to the alliance in the north, and the soldiers of Norway fight alongside their western neighbours, earning a place at the table of the great powers.",
    },
    {
      id: "nor_air_force_rebuild", name: "The Air Force Rebuild", days: 70, x: 12, y: 9, branch: "air",
      icon: "f-airplane", requiresAny: ["nor_return_from_exile","nor_coldwar_settlement"], year: 1946,
      modifiers: {"milBuild":0.01,"trainingTime":-0.01},
      text: "The airfields of the war are reopened, and the air force is equipped with American trainers and transport planes, and the pilots who flew the long campaign now train the next generation at home.",
    },
    {
      id: "nor_jet_program", name: "The Jet Program", days: 70, x: 12, y: 10, branch: "air",
      icon: "f-airplane", requires: ["nor_air_force_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"researchSpeed":0.01},
      text: "The best pilots of the air force fly west to learn the new jet aircraft, and the country's airfields are fitted with the new hangars and the long runways that the jets will need.",
    },
    {
      id: "nor_airbase_network", name: "The Airbase Network", days: 70, x: 12, y: 11, branch: "air",
      icon: "f-radar", requires: ["nor_jet_program"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "A network of airfields is spread across the country and the islands of the north, so that the new jets can be anywhere in the hour and the radar of the country is never left without an eye.",
    },
    {
      id: "nor_merchant_fleet", name: "The Merchant Fleet", days: 70, x: 16, y: 9, branch: "navy",
      icon: "f-ship", requiresAny: ["nor_return_from_exile","nor_coldwar_settlement"], year: 1946,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The merchant ships that carried the war supplies resume their regular service in the North Sea, and the new ports of the country are opened to the trade that binds the north to the world.",
    },
    {
      id: "nor_navy_rebuild", name: "The Navy Rebuild", days: 70, x: 16, y: 10, branch: "navy",
      icon: "f-ship", requires: ["nor_merchant_fleet"], year: 1948,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The ships that guarded the coast in the war years are refitted in the yards of Bergen, and a new fleet of modern frigates and destroyers is laid down for the long peace that follows.",
    },
    {
      id: "nor_arctic_patrol", name: "The Arctic Patrol", days: 70, x: 16, y: 11, branch: "navy",
      icon: "f-ship", requires: ["nor_navy_rebuild"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The fleets of the north are put on a long patrol of the Arctic sea, and the coasts of the north are kept safe from any power that would threaten the freedom of the nation.",
    },
    {
      id: "nor_nordic_neutrality", name: "The Nordic Neutrality", days: 70, x: 0, y: 9, branch: "diplomacy",
      icon: "f-dove", requiresAny: ["nor_return_from_exile","nor_coldwar_settlement"], excludes: ["nor_nato_membership"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "Norway signs a pact of armed neutrality with its Scandinavian neighbours, and the coast and the coasts are kept unoccupied by any great power, holding the balance in the new world order.",
    },
    {
      id: "nor_scandinavian_council", name: "The Scandinavian Council", days: 70, x: 0, y: 10, branch: "diplomacy",
      icon: "f-handshake", requires: ["nor_nordic_neutrality"], year: 1949,
      modifiers: {"stability":0.01,"milOutput":0.01},
      text: "The nations of the north take a leading role in the Scandinavian council, and the ministers of the kingdom meet to discuss the new world order, with Norway speaking with the weight of the north.",
    },
    {
      id: "nor_finnmark_ties", name: "The Finnmark Ties", days: 70, x: 0, y: 11, branch: "diplomacy",
      icon: "f-handshake", requires: ["nor_scandinavian_council"], year: 1949,
      modifiers: {"ppPerDay":0.01,"civOutput":0.01},
      text: "The border with Finland is opened to trade and to the free movement of people, and the long history of the two nations is renewed in the spirit of the north.",
    },
      {
      id: "nor_gerhardsen_cabinet", name: "Gerhardsen Labour Reconstruction", days: 70, x: 5, y: 9, branch: "political",
      icon: "f-ballot", requires: ["nor_lapland_reconstruction"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "Prime Minister Einar Gerhardsen unites labour and capital in a joint program of state-guided national reconstruction.",
    },
    {
      id: "nor_ardal_aluminum", name: "Årdal Smelting Works", days: 70, x: 5, y: 10, branch: "economy",
      icon: "f-factory", requires: ["nor_gerhardsen_cabinet"], year: 1948,
      modifiers: {"civOutput":0.01,"civBuild":0.01},
      text: "Harnessing immense fjord waterfall hydro power creates a major export aluminum industry in Western Norway.",
    },
    {
      id: "nor_norsk_jernverk", name: "Mo i Rana Steelworks", days: 70, x: 5, y: 11, branch: "economy",
      icon: "f-steel", requires: ["nor_ardal_aluminum"], year: 1949,
      modifiers: {"civOutput":0.01,"milBuild":0.01},
      text: "Parliament votes to erect a national steel mill in Nordland to supply domestic shipbuilding and heavy infrastructure.",
    },
    {
      id: "nor_heimevernet_expansion", name: "Heimevernet Home Guard", days: 70, x: 9, y: 9, branch: "army",
      icon: "f-soldier", requires: ["nor_army_modernization"], year: 1947,
      modifiers: {"milBuild":0.01,"trainingTime":-0.01},
      text: "Wartime Milorg resistance fighters form the backbone of a nationwide rapid-mobilization territorial home guard.",
    },
    {
      id: "nor_brigade_nord", name: "Brigade Nord Establishment", days: 70, x: 9, y: 10, branch: "army",
      icon: "f-soldier", requires: ["nor_heimevernet_expansion"], year: 1948,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "A permanent mechanized brigade deploys above the Arctic Circle to defend Troms and Finnmark against northern threats.",
    },
    {
      id: "nor_winter_warfare_doctrine", name: "Arctic Mountain School", days: 70, x: 9, y: 11, branch: "army",
      icon: "f-snow", requires: ["nor_brigade_nord"], year: 1949,
      modifiers: {"milBuild":0.01,"milBuild":0.01},
      text: "Ski patrols and mountain survival tactics become mandatory training for all field formations across rugged northern terrain.",
    },
    {
      id: "nor_sola_air_station", name: "Sola and Gardermoen Expansion", days: 70, x: 13, y: 9, branch: "air",
      icon: "f-radar", requires: ["nor_air_force_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"milBuild":0.01},
      text: "Heavy all-weather runways and radar plotting rooms enable rapid reception of allied air wings in emergencies.",
    },
    {
      id: "nor_vampire_squadrons", name: "Vampire Jet Interceptors", days: 70, x: 13, y: 10, branch: "air",
      icon: "f-airplane", requires: ["nor_sola_air_station"], year: 1949,
      modifiers: {"milOutput":0.01,"researchSpeed":0.01},
      text: "British de Havilland jet fighters re-equip fighter wings at Rygge, giving Norway supersonic-era air interception speed.",
    },
    {
      id: "nor_fjord_patrol_craft", name: "Fjord Torpedo Boat Flotillas", days: 70, x: 17, y: 9, branch: "navy",
      icon: "f-sub", requires: ["nor_merchant_fleet"], year: 1948,
      modifiers: {"milOutput":0.01,"milBuild":0.01},
      text: "Fast motor torpedo boats hide among island skerries to mount devastating ambushes against amphibious landings.",
    },
    {
      id: "nor_haakonsvern_naval_base", name: "Bergen Coastal Base Upgrades", days: 70, x: 17, y: 10, branch: "navy",
      icon: "f-anchor", requires: ["nor_fjord_patrol_craft"], year: 1949,
      modifiers: {"milBuild":0.01,"milBuild":0.01},
      text: "Hardened submarine pens and coastal maintenance slips ensure fleet survival against naval bombardment.",
    },
    {"id": "nor_political_crossroads", "name": "Norway After the 1936 Election", "days": 35, "x": 22, "y": 1, "branch": "political", "requires": ["nor_pre_war"], "year": 1936, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Labour keeps power in the 1936 election while Nasjonal Samling wins under 2%; Norway weighs its course as Europe rearms.", "icon": "f-flag"},
    {"id": "nor_dem_first", "name": "Nygaardsvold's Labour Government", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "democratic", "requires": ["nor_political_crossroads"], "excludes": ["nor_comm_first", "nor_fasc_first", "nor_nat_first"], "year": 1936, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Nygaardsvold's Labour government governs Norway, backed by farmers and trade unions rather than fringe parties.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "nor_ev_trotsky"}]},
    {"id": "nor_dem_second", "name": "Renewing the Crisis Agreement", "days": 35, "x": 18, "y": 3, "branch": "political", "path": "democratic", "requires": ["nor_dem_first"], "year": 1937, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "Labour renews its 1935 Crisis Agreement with the Farmers' Party, keeping a stable majority for relief work and farm support.", "icon": "f-flag"},
    {"id": "nor_dem_third", "name": "Koht's Neutrality Policy", "days": 35, "x": 19, "y": 4, "branch": "political", "path": "democratic", "requires": ["nor_dem_second"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "Koht keeps Norway neutral, watching the European war without involvement and keeping good relations with Britain and France.", "icon": "f-eye", "actions": [{"type": "event", "target": "self", "event": "nor_ev_defence_budget"}]},
    {"id": "nor_dem_final", "name": "The King and the Storting", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "democratic", "requires": ["nor_dem_third"], "year": 1939, "modifiers": {"ppPerDay": 0.02}, "reward": {"ideology": "democratic", "spirit": {"id": "nor_spirit_democracy", "name": "Norwegian Democracy", "text": "King and Storting act as one, keeping constitutional rule, neutrality and steadiness even when invasion looms.", "modifiers": {"stability": 0.03}}}, "text": "Haakon VII and the Storting stand together for constitutional rule and neutrality, a bond that will hold even under invasion.", "icon": "f-crown"},
    {"id": "nor_comm_first", "name": "Furubotn's Communist Challenge", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "communist", "requires": ["nor_political_crossroads"], "excludes": ["nor_dem_first", "nor_fasc_first", "nor_nat_first"], "year": 1936, "modifiers": {"ppPerDay": 0.04}, "reward": {"civ": 1}, "text": "Peder Furubotn's Communist Party grows among miners and dockworkers, promising a radical workers' Norway.", "icon": "f-fist"},
    {"id": "nor_comm_second", "name": "Miners and Dockworkers", "days": 35, "x": 20, "y": 3, "branch": "political", "path": "communist", "requires": ["nor_comm_first"], "year": 1937, "modifiers": {"manpowerRate": 0.03}, "reward": {"mil": 1}, "text": "The miners and dockworkers organize, pressing for militant, class-based politics.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "nor_ev_kirkenes_strike"}]},
    {"id": "nor_comm_third", "name": "The Radical Workers' Bloc", "days": 35, "x": 21, "y": 4, "branch": "political", "path": "communist", "requires": ["nor_comm_second"], "year": 1938, "modifiers": {"civOutput": 0.03}, "reward": {"infra": 1}, "text": "A radical workers' bloc pushes Norway toward a state run by labour interests.", "icon": "f-fist"},
    {"id": "nor_comm_final", "name": "A Workers' Norway", "days": 70, "x": 21, "y": 5, "branch": "political", "path": "communist", "requires": ["nor_comm_third"], "year": 1939, "modifiers": {"civOutput": 0.02}, "reward": {"ideology": "communist", "spirit": {"id": "nor_spirit_workers", "name": "The Workers' Spirit", "text": "Labour leaders set the pace, and workers and allies carry daily life under a worker-led order.", "modifiers": {"civOutput": 0.03}}}, "text": "A workers' Norway is established - power passes to the labour movement and its allies.", "icon": "f-fist"},
    {"id": "nor_fasc_first", "name": "Quisling's Fringe Party", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "fascist", "requires": ["nor_political_crossroads"], "excludes": ["nor_dem_first", "nor_comm_first", "nor_nat_first"], "year": 1936, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Vidkun Quisling's Nasjonal Samling runs as a fringe party under 2%, seeking German backing.", "icon": "f-star"},
    {"id": "nor_fasc_second", "name": "Nasjonal Samling's Rise", "days": 35, "x": 23, "y": 3, "branch": "political", "path": "fascist", "requires": ["nor_fasc_first"], "year": 1937, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "Nasjonal Samling gains ground by promising order and closer ties with Germany.", "icon": "f-star"},
    {"id": "nor_fasc_third", "name": "German Backing Sought", "days": 35, "x": 24, "y": 4, "branch": "political", "path": "fascist", "requires": ["nor_fasc_second"], "year": 1938, "modifiers": {"milBuild": 0.02}, "reward": {"mil": 1}, "text": "The party seeks German backing, offering Norway's industries and ports in exchange for protection.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "nor_ev_quisling_contacts"}]},
    {"id": "nor_fasc_final", "name": "The Fascist Alignment", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "fascist", "requires": ["nor_fasc_third"], "year": 1939, "modifiers": {"milOutput": 0.02}, "reward": {"ideology": "fascist", "spirit": {"id": "nor_spirit_national", "name": "National Strength", "text": "Politics and industry bend toward the fascist movement, under German influence.", "modifiers": {"milOutput": 0.03}}}, "text": "Norway aligns with the fascist movement, accepting German influence over politics and industry.", "icon": "f-star"},
    {"id": "nor_nat_first", "name": "The Fatherland League", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["nor_political_crossroads"], "excludes": ["nor_dem_first", "nor_comm_first", "nor_fasc_first"], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"infra": 1}, "text": "The Fatherland League and Farmers' Party build a coalition of national concentration outside party lines.", "icon": "f-flag"},
    {"id": "nor_nat_second", "name": "The Farmers' Party in the Centre", "days": 35, "x": 25, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["nor_nat_first"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "The Farmers' Party anchors a broad non-partisan cabinet standing above party disputes.", "icon": "f-ballot"},
    {"id": "nor_nat_third", "name": "Cabinet of National Concentration", "days": 35, "x": 26, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["nor_nat_second"], "year": 1938, "modifiers": {"trainingTime": 0.02}, "reward": {"infra": 1}, "text": "A non-party cabinet of national concentration is formed under the King, putting defence first.", "icon": "f-crown"},
    {"id": "nor_nat_final", "name": "Defence Above the Parties", "days": 70, "x": 26, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["nor_nat_third"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"ideology": "nonaligned", "spirit": {"id": "nor_spirit_concentration", "name": "National Concentration", "text": "A united people keeps parties quiet, putting sovereignty and survival ahead of ordinary differences.", "modifiers": {"stability": 0.02, "trainingTime": 0.02}}}, "text": "Defence above the parties: a united Norway focused on sovereignty and survival.", "icon": "f-crown"},
    {"id": "nor_ind_ofoten_railway", "name": "The Ofoten Railway", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["nor_pre_war"], "year": 1936, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "The Ofoten iron-ore railway carries ore from northern mines toward Narvik, opening the north's resources.", "icon": "f-rail"},
    {"id": "nor_ind_sydvaranger_mine", "name": "The Sydvaranger Mine", "days": 35, "x": 28, "y": 2, "branch": "industry", "requires": ["nor_ind_ofoten_railway"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "The Sydvaranger iron mine at Kirkenes, worked since 1906, expands its output of iron concentrate for export and home industry.", "icon": "f-gears"},
    {"id": "nor_ind_hydro_fertiliser", "name": "Hydro's Fertiliser Works", "days": 35, "x": 29, "y": 3, "branch": "industry", "requires": ["nor_ind_sydvaranger_mine"], "year": 1938, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Norsk Hydro builds fertiliser works at Rjukan and Herøya, turning water power into industrial output.", "icon": "f-factory", "actions": [{"type": "event", "target": "self", "event": "nor_ev_heavy_water"}]},
    {"id": "nor_ind_hydro_power", "name": "Hydroelectric Power for the Fjords", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["nor_ind_hydro_fertiliser"], "year": 1939, "modifiers": {"civBuild": 0.02}, "reward": {"infra": 2}, "text": "Hydroelectric power is harnessed to drive the fjord industries and light the nation.", "icon": "f-gears"},
    {"id": "nor_ind_raufoss", "name": "The Raufoss Munitions Works", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["nor_ind_hydro_power"], "year": 1940, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "The Raufoss munitions factory produces shells and weapons for Norway's defence.", "icon": "f-factory"},
    {"id": "nor_ind_kongsberg", "name": "The Kongsberg Weapons Works", "days": 35, "x": 28, "y": 6, "branch": "industry", "requires": ["nor_ind_raufoss"], "year": 1940, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "The Kongsberg weapons factory expands production of rifles and guns for the Norwegian army and navy.", "icon": "f-gears"},
    {"id": "nor_ind_aluminium", "name": "The Aluminium Smelting Works", "days": 35, "x": 29, "y": 7, "branch": "industry", "requires": ["nor_ind_kongsberg"], "year": 1941, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 2}, "text": "The aluminium smelters produce aluminium for industry and later war production.", "icon": "f-factory"},
    {"id": "nor_ind_merchant_marine", "name": "The Norwegian Merchant Marine", "days": 70, "x": 29, "y": 8, "branch": "industry", "requires": ["nor_ind_aluminium"], "year": 1941, "modifiers": {"civOutput": 0.02}, "reward": {"mil": 1, "infra": 1}, "text": "The merchant fleet is organized as a national asset, carrying trade and supplies across the seas.", "icon": "f-ship", "actions": [{"type": "event", "target": "self", "event": "nor_ev_nortraship"}]}
  ],
};
