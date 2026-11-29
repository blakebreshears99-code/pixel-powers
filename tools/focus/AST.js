'use strict';

// AST focus tree (generated from tree-AST.fixed2.json).
module.exports = {
  tag: "AST",
  focuses: [
    {
      id: "ast_menzies_rearm", name: "Lyons's Rearmament Programme", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-ballot",
      year: 1936,
      modifiers: { manpowerRate: 0.01 },
      text: "The Lyons government's defence programme expands the army and air force, with budgets approved for new units, training camps and aircraft."
    },
    {
      id: "ast_defence_pact", name: "Imperial Defence Pact", days: 35, x: 0, y: 1, branch: "political",
      icon: "f-shield",
      requires: ["ast_menzies_rearm"],
      year: 1937,
      modifiers: { stability: 0.03 },
      text: "New Zealand and Australia confirm commitments to joint defence of the Pacific, and shared training exercises begin along the coast."
    },
    {
      id: "ast_cabinet_security", name: "Cabinet Security Committee", days: 35, x: 0, y: 2, branch: "political",
      icon: "f-fist",
      requires: ["ast_defence_pact"],
      year: 1938,
      modifiers: {  },
      text: "A standing committee coordinates civil defence, migration, and the security of ports and airfields across the states."
    },
    {
      id: "ast_war_cabinet", name: "Wartime Cabinet Reorganised", days: 35, x: 0, y: 3, branch: "political",
      actions: [{ type: "event", target: "self", event: "ast_ev_divisions_home" }],
      icon: "f-fist",
      requires: ["ast_cabinet_security"],
      year: 1940,
      modifiers: {  },
      text: "As the war stretches on, the cabinet reshuffles to place experienced hands on the military and economic portfolios."
    },
    {
      id: "ast_pivot_to_us", name: "Curtin's Pivot to America", days: 70, x: 0, y: 4, branch: "political",
      actions: [{ type: "event", target: "self", event: "ast_ev_look_to_america" }],
      icon: "f-flag",
      requires: ["ast_war_cabinet"],
      year: 1942,
      modifiers: { stability: 0.03 },
      text: "With Singapore fallen, Australia turns to the United States for security guarantees and bases across the Pacific."
    },
    {
      id: "ast_home_defence", name: "Home Front Mobilisation", days: 35, x: 0, y: 5, branch: "political",
      icon: "f-fist",
      requires: ["ast_pivot_to_us"],
      year: 1943,
      modifiers: {  },
      text: "State and federal governments direct civilian industries toward war needs and prepare the home front for a long conflict."
    },
    {
      id: "ast_allied_command", name: "Allied Pacific Command", days: 35, x: 0, y: 6, branch: "political",
      icon: "f-map",
      requires: ["ast_home_defence"],
      year: 1944,
      modifiers: {  },
      text: "Australian forces are integrated into the broader Allied command structure, with joint staffs in Sydney and Brisbane."
    },
    {
      id: "ast_victory_alliance", name: "Allied Victory in the Pacific", days: 35, x: 0, y: 7, branch: "political",
      icon: "f-star",
      requires: ["ast_allied_command"],
      year: 1945,
      modifiers: {  },
      reward: { spirit: {"id": "ast_victory_alliance_spirit", "name": "Pacific Ally", "modifiers": {"stability": 0.04, "civOutput": 0.03}, "text": "A post-war place in the Pacific strengthens stability and civilian output."}, civ: 2 },
      text: "The final campaigns conclude with Japanese surrender, and Australia secures its place in the post-war Pacific order."
    },
    {
      id: "ast_war_industry", name: "War Industry Planning", days: 70, x: 4, y: 0, branch: "industry",
      icon: "f-gears",
      year: 1936,
      modifiers: { researchSpeed: 0.03 },
      text: "Industrialists and the government sit down to plan a peacetime industrial base that can convert to wartime production at a click."
    },
    {
      id: "ast_shipping_lines", name: "Strengthening the Shipping Lines", days: 35, x: 4, y: 1, branch: "economy",
      icon: "f-rail",
      requires: ["ast_war_industry"],
      year: 1937,
      modifiers: {  },
      reward: { infra: 1 },
      text: "The government contracts new tankers and freighters to protect the sea routes that feed the Pacific colonies."
    },
    {
      id: "ast_arms_factories", name: "Arms Factories", days: 35, x: 4, y: 2, branch: "industry",
      icon: "f-factory",
      requires: ["ast_war_industry"],
      year: 1938,
      modifiers: { milOutput: 0.05 },
      text: "Machine shops and foundries in Sydney, Brisbane and Melbourne convert to small arms and ammunition production."
    },
    {
      id: "ast_steel_and_alloy", name: "Steel and Alloy Plants", days: 70, x: 4, y: 3, branch: "industry",
      icon: "f-factory",
      requires: ["ast_arms_factories"],
      year: 1939,
      modifiers: { milOutput: 0.05, civOutput: 0.03 },
      text: "New steel and alloy works open to supply artillery, armour and the railways that move the army."
    },
    {
      id: "ast_synthetic_fuel", name: "Synthetic Fuel Program", days: 70, x: 4, y: 4, branch: "industry",
      icon: "f-flask",
      requires: ["ast_steel_and_alloy"],
      year: 1941,
      modifiers: {  },
      reward: { tech: ["synth_fuel"] },
      text: "Investment in synthetic fuel plants reduces dependence on imported oil for aircraft and naval power."
    },
    {
      id: "ast_home_front_rationing", name: "Home Front Rationing", days: 35, x: 4, y: 5, branch: "economy",
      icon: "f-house",
      requires: ["ast_synthetic_fuel"],
      year: 1942,
      modifiers: { civOutput: 0.03, stability: 0.02 },
      text: "Food, fuel and materials are rationed to free up production for the war effort while keeping the civilian supply steady."
    },
    {
      id: "ast_rail_expansion", name: "Rail Expansion Program", days: 70, x: 4, y: 6, branch: "economy",
      icon: "f-rail",
      requires: ["ast_home_front_rationing"],
      year: 1943,
      modifiers: {  },
      reward: { infra: 1 },
      text: "New lines and upgraded freight capacity move troops and supplies across the vast interior to the northern coasts."
    },
    {
      id: "ast_war_production", name: "Peak War Production", days: 35, x: 4, y: 7, branch: "economy",
      icon: "f-factory",
      requires: ["ast_rail_expansion"],
      year: 1944,
      modifiers: { milOutput: 0.05, civOutput: 0.05 },
      text: "The national economy reaches its peak, with every factory and mine contributing to the Allied war effort."
    },
    {
      id: "ast_2nd_aif", name: "2nd Australian Imperial Force", days: 70, x: 8, y: 0, branch: "army",
      actions: [{ type: "event", target: "self", event: "ast_ev_melancholy_duty" }],
      icon: "f-soldier",
      year: 1939,
      modifiers: { manpowerRate: 0.02 },
      text: "A second expeditionary force is raised, with full-time training, to serve alongside the ANZACs in the next war."
    },
    {
      id: "ast_2nd_aif_training", name: "Training Camps for the AIF", days: 35, x: 8, y: 1, branch: "army",
      icon: "f-soldier",
      requires: ["ast_2nd_aif"],
      year: 1939,
      modifiers: {  },
      reward: { infra: 1 },
      text: "A network of training camps is built to prepare brigades for overseas service and to standardise equipment and tactics."
    },
    {
      id: "ast_tobruk", name: "Defence of Tobruk", days: 70, x: 8, y: 2, branch: "army",
      icon: "f-rifle",
      requires: ["ast_2nd_aif_training"],
      year: 1941,
      modifiers: {  },
      reward: { mil: 2, spirit: {"id": "ast_tobruk_spirit", "name": "The Rats of Tobruk", "modifiers": {"milOutput": 0.04, "trainingTime": -0.05}, "text": "Hard-won defensive resolve steadies training and military output."} },
      text: "The 2nd AIF joins the stand at Tobruk, and Australian infantry hold the line against a numerically superior enemy."
    },
    {
      id: "ast_kokoda", name: "Kokoda Campaign", days: 70, x: 8, y: 3, branch: "army",
      actions: [{ type: "event", target: "self", event: "ast_ev_divisions_home" }],
      icon: "f-rifle",
      requires: ["ast_tobruk"],
      year: 1942,
      modifiers: {  },
      reward: { mil: 2, spirit: {"id": "ast_kokoda_spirit", "name": "Kokoda Resolve", "modifiers": {"milOutput": 0.04, "manpowerRate": 0.03}, "text": "Holding the track builds endurance and manpower reserves."} },
      text: "Australian forces hold the Kokoda Track against the Japanese attempt to reach Port Moresby, in one of the fiercest campaigns of the war."
    },
    {
      id: "ast_new_guinea", name: "New Guinea Landings", days: 70, x: 8, y: 4, branch: "army",
      icon: "f-soldier",
      requires: ["ast_kokoda"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1, infra: 1 },
      text: "Allied forces land in New Guinea, opening the counter-offensive that will push Japan out of the region."
    },
    {
      id: "ast_borneo", name: "Borneo Campaign", days: 70, x: 8, y: 5, branch: "army",
      icon: "f-soldier",
      requires: ["ast_new_guinea"],
      year: 1944,
      modifiers: {  },
      reward: { mil: 1 },
      text: "In 1945 Australian divisions land at Tarakan, Labuan and Balikpapan in Borneo, retaking oilfields and airstrips from the Japanese."
    },
    {
      id: "ast_brisbane_command", name: "Brisbane Command", days: 35, x: 8, y: 6, branch: "army",
      icon: "f-map",
      requires: ["ast_borneo"],
      year: 1944,
      modifiers: {  },
      text: "A joint army, navy and air command is established in Brisbane to coordinate the defense of the Pacific."
    },
    {
      id: "ast_final_offensive", name: "Final Pacific Offensive", days: 35, x: 8, y: 7, branch: "army",
      icon: "f-rifle",
      requires: ["ast_brisbane_command"],
      year: 1945,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "ast_final_offensive_spirit", "name": "Drive to Victory", "modifiers": {"milOutput": 0.05, "trainingTime": -0.04}, "text": "The closing campaigns sharpen the edge of the fighting force."} },
      text: "The last major campaigns drive Japanese forces from the islands, securing the coast and the sea routes."
    },
    {
      id: "ast_empire_air", name: "Empire Air Training Scheme", days: 70, x: 12, y: 0, branch: "air",
      icon: "f-plane",
      year: 1936,
      modifiers: { researchSpeed: 0.02 },
      text: "A scheme to train pilots for the Royal Australian Air Force and partner air forces, with new airfields and instructor planes."
    },
    {
      id: "ast_airfields", name: "New Airfields", days: 35, x: 12, y: 1, branch: "air",
      icon: "f-plane",
      requires: ["ast_empire_air"],
      year: 1938,
      modifiers: {  },
      reward: { infra: 1 },
      text: "A network of airfields is built across the mainland and the islands to support air operations and rapid reinforcement."
    },
    {
      id: "ast_darwin", name: "Darwin Raid", days: 35, x: 12, y: 2, branch: "air",
      icon: "f-radar",
      requires: ["ast_airfields"],
      year: 1941,
      modifiers: {  },
      reward: { tech: ["radar"] },
      text: "On 19 February 1942 Japanese carrier aircraft bomb Darwin, forcing a hard look at the defence of the north coast. Air and naval patrols are tightened."
    },
    {
      id: "ast_fighters", name: "Fighter Squadron Expansion", days: 70, x: 12, y: 3, branch: "air",
      icon: "f-bomber",
      requires: ["ast_darwin"],
      year: 1942,
      modifiers: {  },
      reward: { tech: ["ftr_2"] },
      text: "The RAAF builds up its fighter strength to contest air superiority over the approaches to the continent."
    },
    {
      id: "ast_strategic_air", name: "Strategic Air Power", days: 70, x: 12, y: 4, branch: "air",
      icon: "f-bomber",
      requires: ["ast_fighters"],
      year: 1943,
      modifiers: {  },
      reward: { tech: ["air_strategic"] },
      text: "The RAAF receives Liberator bombers and transport aircraft to strike far into the Japanese-held islands and supply the forward bases."
    },
    {
      id: "ast_coastal_defence", name: "Coastal Air Defence", days: 35, x: 12, y: 5, branch: "air",
      icon: "f-radar",
      requires: ["ast_strategic_air"],
      year: 1944,
      modifiers: {  },
      reward: { tech: ["aa_2"] },
      text: "Anti-aircraft and early warning stations are placed along the coasts to protect the ports and supply lines."
    },
    {
      id: "ast_air_victory", name: "Air Superiority Over the Pacific", days: 35, x: 12, y: 6, branch: "air",
      icon: "f-plane",
      requires: ["ast_coastal_defence"],
      year: 1945,
      modifiers: {  },
      reward: { tech: ["air_superiority"] },
      text: "The RAAF and its allies achieve air superiority over the major Pacific theatre, protecting the islands and the convoys."
    },
    {
      id: "ast_navy_base", name: "Hobart Naval Base", days: 70, x: 16, y: 0, branch: "navy",
      icon: "f-anchor",
      year: 1937,
      modifiers: {  },
      reward: { infra: 1 },
      text: "Hobart is developed into a major naval base, with dry docks, fuel depots and radar stations for the southern Pacific."
    },
    {
      id: "ast_escort", name: "Convoy Escort Force", days: 35, x: 16, y: 1, branch: "navy",
      icon: "f-ship",
      requires: ["ast_navy_base"],
      year: 1939,
      modifiers: { milOutput: 0.03 },
      text: "Destroyers and corvettes are assigned to escort convoys along the sea lanes to protect merchant shipping."
    },
    {
      id: "ast_submarine_hunt", name: "Submarine Hunt", days: 35, x: 16, y: 2, branch: "navy",
      icon: "f-ship",
      requires: ["ast_escort"],
      year: 1940,
      modifiers: {  },
      reward: { tech: ["dd_2"] },
      text: "Anti-submarine patrols and sonar stations are established to hunt the U-boats and Japanese subs threatening the sea lanes."
    },
    {
      id: "ast_carrier", name: "The Cruiser Squadron", days: 70, x: 16, y: 3, branch: "navy",
      icon: "f-ship",
      requires: ["ast_submarine_hunt"],
      year: 1941,
      modifiers: {  },
      reward: { mil: 1, tech: ["bb_1"] },
      text: "The cruisers Australia, Canberra, Hobart, Perth and Sydney form the core of the fleet; in July 1940 HMAS Sydney sinks the Italian cruiser Bartolomeo Colleoni."
    },
    {
      id: "ast_pacific_fleet", name: "Corvettes and Frigates", days: 70, x: 16, y: 4, branch: "navy",
      icon: "f-ship",
      requires: ["ast_carrier"],
      year: 1942,
      modifiers: {  },
      reward: { mil: 2 },
      text: "Australian yards build dozens of Bathurst-class corvettes, frigates and destroyers to escort convoys around the continent and to New Guinea."
    },
    {
      id: "ast_amphibious", name: "Amphibious Warfare", days: 70, x: 16, y: 5, branch: "navy",
      icon: "f-ship",
      requires: ["ast_pacific_fleet"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1 },
      text: "Landing craft, assault troopers and amphibious doctrine are developed to seize the islands one by one."
    },
    {
      id: "ast_navy_victory", name: "Naval Victory in the Pacific", days: 35, x: 16, y: 6, branch: "navy",
      icon: "f-anchor",
      requires: ["ast_amphibious"],
      year: 1945,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "ast_navy_victory_spirit", "name": "Secured Seas", "modifiers": {"stability": 0.03, "ppPerDay": 0.03}, "text": "Secured sea routes ease recovery and daily influence gains."} },
      text: "Australian warships sail with the American and British fleets in the final campaigns, and HMAS Shropshire is in Tokyo Bay for the Japanese surrender."
    },

    // Cold War branch (1946-1955)
    {
      id: "ast_coldwar_settlement", name: "The Cold War Settlement", days: 70, x: 8, y: 8, branch: "political",
      icon: "f-flag", requiresAny: ["ast_victory_alliance","ast_war_production","ast_final_offensive","ast_air_victory","ast_navy_victory"], year: 1946,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "With the war ended and the fleet standing down, the Commonwealth of Australia turns its eyes to the peace, and the new government lays out a plan for the postwar world, choosing Australia's place in the new alliance of the west.",
    },
    {
      id: "ast_postwar_economy", name: "The Postwar Economy", days: 70, x: 4, y: 9, branch: "economy",
      icon: "f-factory", requires: ["ast_coldwar_settlement"], year: 1946,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The factories and farms that fed the war effort are turned to peace, and the new government opens the country's wheat and wool to world markets again, while the ports of Sydney and Brisbane fill with the ships of the rebuilding world.",
    },
    {
      id: "ast_renewal_programs", name: "The Renewal Programs", days: 70, x: 4, y: 10, branch: "economy",
      icon: "f-farm", requires: ["ast_postwar_economy"], year: 1947,
      modifiers: {"civOutput":0.01},
      text: "The war-worn villages of the interior are reopened, and the new rural programs bring roads and electricity to the outback, binding the scattered settlements of the continent into a single peacetime nation.",
    },
    {
      id: "ast_stable_finances", name: "Stable Finances", days: 70, x: 4, y: 11, branch: "economy",
      icon: "f-bank", requires: ["ast_renewal_programs"], year: 1948,
      modifiers: {"ppPerDay":0.01,"civOutput":0.01},
      text: "The national debt of the war years begins to come down, and the banks of Sydney and Melbourne settle into a new confidence, opening their ledgers to a steady stream of foreign capital.",
    },
    {
      id: "ast_army_modernization", name: "Army Modernization", days: 70, x: 8, y: 9, branch: "army",
      icon: "f-soldier", requires: ["ast_coldwar_settlement"], year: 1946,
      modifiers: {"milOutput":0.01,"trainingTime":-0.01},
      text: "American arms and training teams arrive in Canberra, and the army is equipped with modern rifles and jeeps, replacing the war-worn weapons of the long campaign in the west.",
    },
    {
      id: "ast_united_nations_force", name: "The United Nations Force", days: 70, x: 8, y: 10, branch: "army",
      icon: "f-soldier", requires: ["ast_army_modernization"], year: 1947,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The army commits one of its best divisions to the United Nations in Korea, and the soldiers of Australia fight in the far north, earning a place at the table of the great powers.",
    },
    {
      id: "ast_pacific_defence_pact", name: "The Defence Pact", days: 70, x: 8, y: 11, branch: "army",
      icon: "f-flag", requires: ["ast_united_nations_force"], year: 1949,
      modifiers: {"milBuild":0.01,"stability":0.01},
      text: "Canberra joins the new Pacific defence arrangement, and the fleets and airfields of the dominion are opened to the combined defence of the western sea, binding Australia to the alliance of the west.",
    },
    {
      id: "ast_air_force_rebuild", name: "The Air Force Rebuild", days: 70, x: 12, y: 9, branch: "air",
      icon: "f-airplane", requires: ["ast_coldwar_settlement"], year: 1946,
      modifiers: {"milBuild":0.01,"trainingTime":-0.01},
      text: "The airfields of the war are reopened, and the air force is equipped with American trainers and transport planes, and the pilots who flew the long campaign now train the next generation at home.",
    },
    {
      id: "ast_jet_program", name: "The Jet Program", days: 70, x: 12, y: 10, branch: "air",
      icon: "f-airplane", requires: ["ast_air_force_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"researchSpeed":0.01},
      text: "The best pilots of the air force fly west to learn the new jet aircraft, and the country's airfields are fitted with the new hangars and the long runways that the jets will need.",
    },
    {
      id: "ast_airbase_network", name: "The Airbase Network", days: 70, x: 12, y: 11, branch: "air",
      icon: "f-radar", requires: ["ast_jet_program"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "A network of airfields is spread across the continent and the islands, so that the new jets can be anywhere in the hour and the radar of the country is never left without an eye.",
    },
    {
      id: "ast_navy_rebuild", name: "The Navy Rebuild", days: 70, x: 16, y: 9, branch: "navy",
      icon: "f-ship", requires: ["ast_coldwar_settlement"], year: 1946,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The ships that guarded the western sea in the war years are refitted in the yards of Sydney and Fremantle, and a new fleet of modern frigates and destroyers is laid down for the long peace that follows.",
    },
    {
      id: "ast_merchant_fleet", name: "The Merchant Fleet", days: 70, x: 16, y: 10, branch: "navy",
      icon: "f-ship", requires: ["ast_navy_rebuild"], year: 1948,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The merchant ships that carried the war supplies resume their regular service in the western sea, and the new ports of the northern islands are opened to the trade that binds the continent to the world.",
    },
    {
      id: "ast_commonwealth_council", name: "The Commonwealth Council", days: 70, x: 0, y: 9, branch: "diplomacy",
      icon: "f-handshake", requires: ["ast_coldwar_settlement"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The dominion takes a leading role in the Commonwealth, and the ministers of the British Empire meet at London to discuss the new world order, with Australia speaking with the weight of the west.",
    },
    {
      id: "ast_pacific_alliance", name: "The Pacific Alliance", days: 70, x: 0, y: 10, branch: "diplomacy",
      icon: "f-flag", requires: ["ast_commonwealth_council"], year: 1949,
      modifiers: {"stability":0.01,"milOutput":0.01},
      text: "Canberra joins the new Pacific alliance, and the fleets and airfields of the dominion are opened to the combined defence of the western sea, binding Australia to the great powers of the west.",
    },
    {
      id: "ast_full_independence", name: "Full Independence", days: 70, x: 0, y: 11, branch: "political",
      icon: "f-crown", requires: ["ast_pacific_alliance"], year: 1949,
      modifiers: {"stability":0.02,"ppPerDay":0.01},
      text: "The last links to the old empire are cut, and Australia declares itself a fully independent nation, with its own foreign policy and its own seat at the table of the great powers.",
    },
      {
      id: "ast_snowy_mountains", name: "Snowy Mountains Scheme", days: 70, x: 5, y: 9, branch: "economy",
      icon: "f-water", requires: ["ast_postwar_economy"], year: 1947,
      modifiers: {"civOutput":0.01,"civBuild":0.01},
      text: "An ambitious hydroelectric and irrigation project diverts river water through the mountains to power south-eastern industry.",
    },
    {
      id: "ast_immigration_drive", name: "Populate or Perish", days: 70, x: 5, y: 10, branch: "political",
      icon: "f-ballot", requires: ["ast_snowy_mountains"], year: 1948,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "Large-scale assisted immigration from Europe expands the workforce and rapidly builds domestic industrial capacity.",
    },
    {
      id: "ast_manufacturing_subsidies", name: "Automotive Industry Act", days: 70, x: 5, y: 11, branch: "economy",
      icon: "f-factory", requires: ["ast_immigration_drive"], year: 1949,
      modifiers: {"civOutput":0.01,"milBuild":0.01},
      text: "Domestic production of civilian motor vehicles begins at Fishermens Bend, securing independent engineering capability.",
    },
    {
      id: "ast_woomera_range", name: "Woomera Rocket Range", days: 70, x: 9, y: 9, branch: "army",
      icon: "f-flask", requires: ["ast_army_modernization"], year: 1947,
      modifiers: {"researchSpeed":0.01,"milBuild":0.01},
      text: "A joint testing ground in the South Australian desert supports guided weapons, rocketry, and long-range ballistic research.",
    },
    {
      id: "ast_citizen_military_forces", name: "Citizen Military Forces Rebuild", days: 70, x: 9, y: 10, branch: "army",
      icon: "f-soldier", requires: ["ast_woomera_range"], year: 1948,
      modifiers: {"milBuild":0.01,"trainingTime":-0.01},
      text: "Part-time volunteer militia units are reconstituted across all states to maintain regional reinforcement capability.",
    },
    {
      id: "ast_jungle_warfare_school", name: "Canungra Jungle Training Centre", days: 70, x: 9, y: 11, branch: "army",
      icon: "f-tree", requires: ["ast_citizen_military_forces"], year: 1949,
      modifiers: {"milOutput":0.01,"milBuild":0.01},
      text: "Tactical lessons from New Guinea and Bougainville are embedded into permanent jungle warfare doctrine for Pacific deployments.",
    },
    {
      id: "ast_cac_winjeel", name: "Commonwealth Aircraft Corporation", days: 70, x: 13, y: 9, branch: "air",
      icon: "f-airplane", requires: ["ast_air_force_rebuild"], year: 1947,
      modifiers: {"milBuild":0.01,"researchSpeed":0.01},
      text: "Domestic aircraft designers establish local prototyping of advanced trainers and sub-contract jet airframes.",
    },
    {
      id: "ast_maritime_patrol_squadrons", name: "Long Range Maritime Patrol", days: 70, x: 13, y: 10, branch: "air",
      icon: "f-radar", requires: ["ast_cac_winjeel"], year: 1948,
      modifiers: {"milOutput":0.01,"milBuild":0.01},
      text: "Converted maritime reconnaissance bombers monitor the trade sea lanes from the Indian Ocean to the Coral Sea.",
    },
    {
      id: "ast_sydney_carrier_commission", name: "HMAS Sydney Commissioning", days: 70, x: 17, y: 9, branch: "navy",
      icon: "f-ship", requires: ["ast_navy_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The acquisition of a light fleet aircraft carrier introduces sovereign naval aviation and strike power to the fleet.",
    },
    {
      id: "ast_daring_class_orders", name: "Daring Class Escort Program", days: 70, x: 17, y: 10, branch: "navy",
      icon: "f-ship", requires: ["ast_sydney_carrier_commission"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "Cockatoo Island and Williamstown dockyards lay keels for heavy fleet destroyers equipped with automatic main armament.",
    },
    {"id": "ast_political_crossroads", "name": "Lyons and the Trade Diversion Dispute", "days": 35, "x": 22, "y": 0, "branch": "political", "requires": [], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Joseph Lyons's United Australia Party government raises tariffs on Japanese textiles in 1936, starting a trade war with Japan as Europe rearms.", "icon": "f-eye"},
    {"id": "ast_dem_first", "name": "Lyons' United Australia Party", "days": 35, "x": 18, "y": 1, "branch": "political", "path": "democratic", "requires": ["ast_political_crossroads"], "excludes": ["ast_comm_first", "ast_fasc_first", "ast_nat_first"], "year": 1936, "modifiers": {"stability": 0.02, "ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Joseph Lyons' United Australia Party holds power and manages the trade diversion dispute with Japan through debate and diplomacy.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "ast_ev_trade_diversion"}]},
    {"id": "ast_dem_second", "name": "Preparing for War", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "democratic", "requires": ["ast_dem_first"], "year": 1937, "modifiers": {"milBuild": 0.03, "stability": 0.02}, "reward": {"mil": 1}, "text": "Lyons' government pushes defence planning and rearmament as the Japan threat deepens, holding a broad coalition together.", "icon": "f-ballot"},
    {"id": "ast_dem_third", "name": "The 1938 Defence Debate", "days": 35, "x": 19, "y": 3, "branch": "political", "path": "democratic", "requires": ["ast_dem_second"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "Defence and conscription debates intensify in the Lyons government as war clouds gather over Asia.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "ast_ev_national_register"}]},
    {"id": "ast_dem_final", "name": "Menzies Declares War", "days": 70, "x": 19, "y": 4, "branch": "political", "path": "democratic", "requires": ["ast_dem_third"], "year": 1939, "modifiers": {"stability": 0.03, "milBuild": 0.02}, "reward": {"ideology": "democratic", "spirit": {"id": "ast_spirit_democracy", "name": "Democracy", "text": "A democratic government holds power and declares itself for Britain's war effort.", "modifiers": {"stability": 0.03}}}, "text": "After Lyons' death in April 1939, Robert Menzies becomes prime minister and declares war in September 1939.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "ast_ev_second_aif"}]},
    {"id": "ast_comm_first", "name": "The Communist Party of Australia", "days": 35, "x": 20, "y": 1, "branch": "political", "path": "communist", "requires": ["ast_political_crossroads"], "excludes": ["ast_dem_first", "ast_fasc_first", "ast_nat_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03, "civOutput": 0.02}, "reward": {"civ": 1}, "text": "The Communist Party of Australia, led by J. B. Miles and Lance Sharkey, organizes workers against war and imperialism.", "icon": "f-fist"},
    {"id": "ast_comm_second", "name": "The Port Kembla Pig Iron Refusal", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "communist", "requires": ["ast_comm_first"], "year": 1938, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Waterside workers at Port Kembla refuse to load pig iron for Japan, disrupting exports and spreading solidarity.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "ast_ev_dalfram"}]},
    {"id": "ast_comm_third", "name": "The Workers' Movement Swells", "days": 35, "x": 21, "y": 3, "branch": "political", "path": "communist", "requires": ["ast_comm_second"], "year": 1939, "modifiers": {"ppPerDay": 0.04, "civOutput": 0.02}, "reward": {"civ": 2}, "text": "Strikes and organizing spread across Australian cities as the workers' movement gains strength.", "icon": "f-fist"},
    {"id": "ast_comm_final", "name": "The Workers' Republic", "days": 70, "x": 21, "y": 4, "branch": "political", "path": "communist", "requires": ["ast_comm_third"], "year": 1940, "modifiers": {"civOutput": 0.04, "ppPerDay": 0.03}, "reward": {"ideology": "communist", "spirit": {"id": "ast_spirit_solidarity", "name": "Worker Solidarity", "text": "Workers take control of industry and the state in a workers' republic.", "modifiers": {"civOutput": 0.03}}}, "text": "The workers' movement takes control of industry and the state in a workers' republic.", "icon": "f-fist"},
    {"id": "ast_fasc_first", "name": "The New Guard's Remnants", "days": 35, "x": 23, "y": 1, "branch": "political", "path": "fascist", "requires": ["ast_political_crossroads"], "excludes": ["ast_dem_first", "ast_comm_first", "ast_nat_first"], "year": 1936, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Remnants of Eric Campbell's New Guard drift toward a nationalist revival, gathering followers in the early 1930s' wake.", "icon": "f-star"},
    {"id": "ast_fasc_second", "name": "The Publicist Circle", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "fascist", "requires": ["ast_fasc_first"], "year": 1937, "modifiers": {"milOutput": 0.03, "stability": 0.02}, "reward": {"mil": 1}, "text": "P. R. Stephensen's circle around The Publicist grows a nationalist movement among the young.", "icon": "f-star"},
    {"id": "ast_fasc_third", "name": "The Authoritarian Movement Grows", "days": 35, "x": 24, "y": 3, "branch": "political", "path": "fascist", "requires": ["ast_fasc_second"], "year": 1938, "modifiers": {"milOutput": 0.04, "stability": 0.02}, "reward": {"mil": 2}, "text": "Authoritarian groups gain followers and press for a strong, centralized state.", "icon": "f-star"},
    {"id": "ast_fasc_final", "name": "Terms with Japan", "days": 70, "x": 24, "y": 4, "branch": "political", "path": "fascist", "requires": ["ast_fasc_third"], "year": 1939, "modifiers": {"milOutput": 0.04, "stability": 0.03}, "reward": {"ideology": "fascist", "spirit": {"id": "ast_spirit_resolve", "name": "National Resolve", "text": "An authoritarian government seeks settlement with Japan rather than war on Britain's behalf.", "modifiers": {"milOutput": 0.03}}}, "text": "An authoritarian government takes power and seeks a settlement with Japan rather than war on Britain's behalf.", "icon": "f-star"},
    {"id": "ast_nat_first", "name": "Page's Country Party", "days": 35, "x": 25, "y": 1, "branch": "political", "path": "nonaligned", "requires": ["ast_political_crossroads"], "excludes": ["ast_dem_first", "ast_comm_first", "ast_fasc_first"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Earle Page's Country Party calls for defence above party politics and a national emergency government.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "ast_ev_page_menzies"}]},
    {"id": "ast_nat_second", "name": "Calls for a Non-Party Government", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["ast_nat_first"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "Country Party and non-party leaders press for a national emergency government that sets aside party lines.", "icon": "f-flag"},
    {"id": "ast_nat_third", "name": "The National Emergency Government", "days": 35, "x": 26, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["ast_nat_second"], "year": 1939, "modifiers": {"stability": 0.03, "milBuild": 0.02}, "reward": {"mil": 1}, "text": "A non-party national emergency government forms and puts defence above party politics.", "icon": "f-flag"},
    {"id": "ast_nat_final", "name": "Defence Above Party", "days": 70, "x": 26, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["ast_nat_third"], "year": 1940, "modifiers": {"stability": 0.03, "milBuild": 0.03}, "reward": {"ideology": "nonaligned", "spirit": {"id": "ast_spirit_selfreliance", "name": "Self-Reliance", "text": "A non-party government puts home defence first and loosens ties with London.", "modifiers": {"stability": 0.02}}}, "text": "A non-party government rules for the emergency, putting home defence first and loosening Australia's ties with London.", "icon": "f-flag"},
    {"id": "ast_ind_first", "name": "BHP's Newcastle Steelworks", "days": 35, "x": 28, "y": 0, "branch": "industry", "requires": [], "year": 1936, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "BHP's Newcastle steelworks expand output of steel for the Commonwealth.", "icon": "f-factory"},
    {"id": "ast_ind_second", "name": "The Port Kembla Steelworks", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["ast_ind_first"], "year": 1937, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 1, "tech": ["construction_1"]}, "text": "BHP's newly acquired Port Kembla steelworks expand, adding steel for shipbuilding and defence contracts.", "icon": "f-factory"},
    {"id": "ast_ind_third", "name": "The Lithgow Small Arms Factory", "days": 35, "x": 29, "y": 2, "branch": "industry", "requires": ["ast_ind_second"], "year": 1938, "modifiers": {"milBuild": 0.04}, "reward": {"mil": 2, "tech": ["mt_1"]}, "text": "The Lithgow Small Arms Factory scales up production of small arms.", "icon": "f-gears"},
    {"id": "ast_ind_fourth", "name": "The Maribyrnong Munitions Works", "days": 35, "x": 29, "y": 3, "branch": "industry", "requires": ["ast_ind_third"], "year": 1939, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "The Maribyrnong munitions works ramp up shell and explosive production.", "icon": "f-gears"},
    {"id": "ast_ind_fifth", "name": "The Wirraway Trainer", "days": 35, "x": 28, "y": 4, "branch": "industry", "requires": ["ast_ind_fourth"], "year": 1940, "modifiers": {"milBuild": 0.04}, "reward": {"mil": 2, "tech": ["art_1"]}, "text": "The Commonwealth Aircraft Corporation, building Wirraway trainers since 1939, expands its Fishermans Bend works for the air force.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "ast_ev_cac_design"}]},
    {"id": "ast_ind_sixth", "name": "The Cockatoo Island Dockyard", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["ast_ind_fifth"], "year": 1940, "modifiers": {"civBuild": 0.03, "milBuild": 0.02}, "reward": {"infra": 2, "mil": 1}, "text": "The Cockatoo Island dockyard expands naval ship repair and construction.", "icon": "f-ship"},
    {"id": "ast_ind_seventh", "name": "The Whyalla Blast Furnace and Shipyard", "days": 35, "x": 29, "y": 6, "branch": "industry", "requires": ["ast_ind_sixth"], "year": 1941, "modifiers": {"civBuild": 0.04}, "reward": {"infra": 2, "tech": ["construction_1"]}, "text": "The Whyalla blast furnace and shipyard open in 1941, supporting steel and shipbuilding.", "icon": "f-ship"},
    {"id": "ast_ind_eighth", "name": "General Motors-Holden's Vehicle Works", "days": 35, "x": 29, "y": 7, "branch": "industry", "requires": ["ast_ind_seventh"], "year": 1941, "modifiers": {"civBuild": 0.04}, "reward": {"civ": 2, "infra": 1}, "text": "General Motors-Holden's vehicle works scale up production of trucks and vehicles.", "icon": "f-gears"}
  ],
};
