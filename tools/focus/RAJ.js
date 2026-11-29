'use strict';

// RAJ focus tree (generated from tree-RAJ.fixed2.json).
module.exports = {
  tag: "RAJ",
  focuses: [
    {
      id: "raj_act_1935", name: "Government of India Act 1935", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-ballot",
      year: 1936,
      modifiers: { stability: 0.03 },
      text: "The new constitution takes effect, devolving power to provincial governments and creating a framework for self-government across the Dominion."
    },
    {
      id: "raj_provincial_elections", name: "Provincial Elections", days: 35, x: 0, y: 1, branch: "political",
      icon: "f-ballot",
      requires: ["raj_act_1935"],
      year: 1937,
      modifiers: { stability: 0.02 },
      text: "The first provincial elections under the new Act see the Congress and the Muslim League compete for power across the provinces."
    },
    {
      id: "raj_indian_state", name: "Indian State Service", days: 70, x: 0, y: 2, branch: "political",
      icon: "f-fist",
      requires: ["raj_provincial_elections"],
      year: 1938,
      modifiers: {  },
      text: "A large Indian civil service is expanded to administer the provinces, balancing British control with local authority."
    },
    {
      id: "raj_cabinet_crisis", name: "Wartime Cabinet Crisis", days: 35, x: 0, y: 3, branch: "political",
      icon: "f-fist",
      requires: ["raj_indian_state"],
      year: 1940,
      modifiers: {  },
      text: "As the war spreads, the Viceroy and the British government clash over how much authority to grant Indian leaders."
    },
    {
      id: "raj_quit_india", name: "Quit India Movement", days: 70, x: 0, y: 4, branch: "political",
      actions: [{ type: "event", target: "self", event: "raj_ev_quit_india_arrests" }],
      icon: "f-flag",
      requires: ["raj_cabinet_crisis"],
      year: 1942,
      modifiers: { stability: -0.03 },
      text: "The Congress launches a nationwide call for British withdrawal, sparking massive protests and a harsh crackdown."
    },
    {
      id: "raj_reconciliation", name: "The Gandhi-Jinnah Talks", days: 35, x: 0, y: 5, branch: "political",
      icon: "f-flag",
      requires: ["raj_quit_india"],
      year: 1943,
      modifiers: { stability: 0.03 },
      text: "Released from prison in 1944, Gandhi meets Jinnah in Bombay to settle the shape of a future India, but the Congress and the Muslim League cannot agree."
    },
    {
      id: "raj_defence_council", name: "Indian Defence Council", days: 35, x: 0, y: 6, branch: "political",
      actions: [{ type: "event", target: "self", event: "raj_ev_bengal_famine" }],
      icon: "f-map",
      requires: ["raj_reconciliation"],
      year: 1944,
      modifiers: {  },
      text: "A joint council of Indian and British officers coordinates the war effort and the defence of the subcontinent."
    },
    {
      id: "raj_liberation", name: "Indian National Liberation", days: 35, x: 0, y: 7, branch: "political",
      icon: "f-star",
      requires: ["raj_defence_council"],
      year: 1945,
      modifiers: {  },
      reward: { spirit: {"id": "raj_liberation_spirit", "name": "Self-Determination", "modifiers": {"stability": 0.03, "ppPerDay": 0.04}, "text": "Movement toward self-determination strengthens the state."}, civ: 2 },
      text: "The long struggle reaches its climax as India moves toward self-determination, reshaping the empire for good."
    },
    {
      id: "raj_industry", name: "Industrial Planning", days: 70, x: 4, y: 0, branch: "industry",
      icon: "f-gears",
      year: 1936,
      modifiers: { researchSpeed: 0.03 },
      text: "Industrialists and planners map out the heavy industry needed to equip and sustain the Indian army."
    },
    {
      id: "raj_textiles", name: "Textile Mills", days: 35, x: 4, y: 1, branch: "industry",
      icon: "f-factory",
      requires: ["raj_industry"],
      year: 1937,
      modifiers: {  },
      reward: { infra: 1 },
      text: "The cotton and jute mills of Bengal and the North West are expanded and mechanised for wartime output."
    },
    {
      id: "raj_ordnance", name: "Ordnance Works", days: 35, x: 4, y: 2, branch: "industry",
      icon: "f-factory",
      requires: ["raj_textiles"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "New ordnance factories in Allahabad and Calcutta begin producing small arms, ammunition and light artillery."
    },
    {
      id: "raj_steel", name: "Steel and Alloy Works", days: 70, x: 4, y: 3, branch: "industry",
      icon: "f-factory",
      requires: ["raj_ordnance"],
      year: 1939,
      modifiers: { milOutput: 0.03, civOutput: 0.03 },
      text: "Steel and alloy plants open to supply artillery, armour and the railways that move the army across the subcontinent."
    },
    {
      id: "raj_rubber", name: "Rubber and Synthetic Fuel", days: 70, x: 4, y: 4, branch: "industry",
      icon: "f-flask",
      requires: ["raj_steel"],
      year: 1941,
      modifiers: {  },
      reward: { tech: ["synth_fuel"] },
      text: "Investment in rubber tapping and synthetic fuel plants reduces dependence on imports for the war machine."
    },
    {
      id: "raj_rationing", name: "Home Front Rationing", days: 35, x: 4, y: 5, branch: "economy",
      icon: "f-house",
      requires: ["raj_rubber"],
      year: 1942,
      modifiers: { civOutput: 0.03, stability: 0.02 },
      text: "Food, fuel and raw materials are rationed to feed the army and keep the civilian supply steady."
    },
    {
      id: "raj_railway", name: "Railway Expansion", days: 70, x: 4, y: 6, branch: "economy",
      icon: "f-rail",
      requires: ["raj_rationing"],
      year: 1943,
      modifiers: {  },
      reward: { infra: 1 },
      text: "New lines and upgraded freight capacity move troops and supplies to the borders and to the Hump air route."
    },
    {
      id: "raj_peak_production", name: "Peak War Production", days: 35, x: 4, y: 7, branch: "economy",
      icon: "f-factory",
      requires: ["raj_railway"],
      year: 1944,
      modifiers: { milOutput: 0.03, civOutput: 0.03 },
      text: "The Indian economy reaches its peak, with every factory and mine contributing to the Allied war effort."
    },
    {
      id: "raj_indian_army", name: "Indian Army Expansion", days: 70, x: 8, y: 0, branch: "army",
      icon: "f-soldier",
      year: 1936,
      modifiers: { manpowerRate: 0.02 },
      text: "The Indian Army grows by hundreds of thousands, with new regiments raised across the provinces to serve the empire."
    },
    {
      id: "raj_chatfield", name: "Chatfield Modernisation", days: 70, x: 8, y: 1, branch: "army",
      icon: "f-rifle",
      requires: ["raj_indian_army"],
      year: 1937,
      modifiers: { manpowerRate: 0.01 },
      text: "General O. M. Chatfield modernises the army, standardising equipment, training and logistics for the new war."
    },
    {
      id: "raj_training_camps", name: "Training Camps", days: 35, x: 8, y: 2, branch: "army",
      icon: "f-soldier",
      requires: ["raj_chatfield"],
      year: 1939,
      modifiers: {  },
      reward: { infra: 1 },
      text: "A network of training camps prepares brigades for service in Burma, France and the Middle East."
    },
    {
      id: "raj_burma_1942", name: "Burma Front", days: 70, x: 8, y: 3, branch: "army",
      icon: "f-rifle",
      requires: ["raj_training_camps"],
      year: 1942,
      modifiers: {  },
      reward: { mil: 2, spirit: {"id": "raj_burma_1942_spirit", "name": "Burma Front", "modifiers": {"milOutput": 0.04, "manpowerRate": 0.03}, "text": "Divisions in Burma build hardened field strength."} },
      text: "Indian divisions advance into Burma, tying down the Japanese and supporting the British forces in the northeast."
    },
    {
      id: "raj_imphal", name: "Battle of Imphal", days: 70, x: 8, y: 4, branch: "army",
      icon: "f-rifle",
      requires: ["raj_burma_1942"],
      year: 1942,
      modifiers: {  },
      reward: { mil: 2, spirit: {"id": "raj_imphal_spirit", "name": "Stand at Imphal", "modifiers": {"milOutput": 0.05, "trainingTime": -0.04}, "text": "The Imphal stand hardens the fighting force."} },
      text: "The decisive stand at Imphal halts the Japanese advance into the Indian heartland and saves the supply lines."
    },
    {
      id: "raj_kohima", name: "Battle of Kohima", days: 70, x: 8, y: 5, branch: "army",
      icon: "f-rifle",
      requires: ["raj_imphal"],
      year: 1942,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "raj_kohima_spirit", "name": "Kohima Hold", "modifiers": {"milOutput": 0.04, "stability": 0.02}, "text": "Holding Kohima keeps the line and resolve."} },
      text: "The fierce fighting at Kohima holds the road to Imphal open, in one of the bloodiest battles of the war."
    },
    {
      id: "raj_burma_counter", name: "Burma Counter-Offensive", days: 70, x: 8, y: 6, branch: "army",
      icon: "f-soldier",
      requires: ["raj_kohima"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1, infra: 1 },
      text: "Indian and Allied forces drive the Japanese back into the jungles, resecuring the borders and the oil fields."
    },
    {
      id: "raj_final_burma", name: "Final Burma Campaign", days: 35, x: 8, y: 7, branch: "army",
      icon: "f-rifle",
      requires: ["raj_burma_counter"],
      year: 1945,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "raj_final_burma_spirit", "name": "Burma Liberated", "modifiers": {"milOutput": 0.04, "civOutput": 0.02}, "text": "Driving Japan from Burma frees output and resolve."} },
      text: "The last campaigns push the Japanese out of Burma, securing the northern frontier for the peace."
    },
    {
      id: "raj_air_force", name: "Indian Air Force", days: 70, x: 12, y: 0, branch: "air",
      icon: "f-plane",
      year: 1936,
      modifiers: { researchSpeed: 0.02 },
      text: "The Royal Indian Air Force is raised, with squadrons stationed in the north to guard the borders and the air routes."
    },
    {
      id: "raj_airfields", name: "Border Airfields", days: 35, x: 12, y: 1, branch: "air",
      icon: "f-plane",
      requires: ["raj_air_force"],
      year: 1938,
      modifiers: {  },
      reward: { infra: 1 },
      text: "Airfields are built along the northern and eastern borders to support air operations and rapid reinforcement."
    },
    {
      id: "raj_bomber", name: "Bomber Development", days: 70, x: 12, y: 2, branch: "air",
      icon: "f-bomber",
      requires: ["raj_airfields"],
      year: 1941,
      modifiers: {  },
      reward: { tech: ["air_strategic"] },
      text: "Medium and heavy bombers are developed to strike the Japanese bases deep in Burma and along the coast."
    },
    {
      id: "raj_fighter", name: "Fighter Squadron Expansion", days: 70, x: 12, y: 3, branch: "air",
      icon: "f-bomber",
      requires: ["raj_bomber"],
      year: 1942,
      modifiers: {  },
      reward: { tech: ["ftr_2"] },
      text: "Fighter strength is built up to contest air superiority over the borders and the Hump route."
    },
    {
      id: "raj_air_defence", name: "Coastal and Border Air Defence", days: 35, x: 12, y: 4, branch: "air",
      icon: "f-radar",
      requires: ["raj_fighter"],
      year: 1943,
      modifiers: {  },
      reward: { tech: ["aa_2"] },
      text: "Anti-aircraft and early warning stations are placed along the coasts and borders to protect the ports and supply lines."
    },
    {
      id: "raj_hump_air", name: "Hump Air Supply Base", days: 70, x: 12, y: 5, branch: "air",
      icon: "f-plane",
      requires: ["raj_air_defence"],
      year: 1943,
      modifiers: {  },
      reward: { infra: 1, mil: 1 },
      text: "The Hump air route over the Himalayas becomes the lifeline to China, with a network of airfields and supply depots."
    },
    {
      id: "raj_air_victory", name: "Air Superiority Over the Borders", days: 35, x: 12, y: 6, branch: "air",
      icon: "f-plane",
      requires: ["raj_hump_air"],
      year: 1945,
      modifiers: {  },
      reward: { tech: ["air_superiority"] },
      text: "The Indian Air Force and its allies achieve air superiority over the major theatre, protecting the borders and the convoys."
    },
    {
      id: "raj_coastal_defence", name: "Coastal Naval Base", days: 70, x: 16, y: 0, branch: "navy",
      icon: "f-anchor",
      year: 1936,
      modifiers: {  },
      reward: { infra: 1 },
      text: "Bombay and Calcutta are developed into major naval bases, with dry docks, fuel depots and radar stations."
    },
    {
      id: "raj_escort", name: "Convoy Escort Force", days: 35, x: 16, y: 1, branch: "navy",
      icon: "f-ship",
      requires: ["raj_coastal_defence"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "Destroyers and corvettes are assigned to escort convoys along the sea lanes to protect merchant shipping."
    },
    {
      id: "raj_submarine_hunt", name: "Submarine Hunt", days: 35, x: 16, y: 2, branch: "navy",
      icon: "f-ship",
      requires: ["raj_escort"],
      year: 1939,
      modifiers: {  },
      reward: { tech: ["dd_2"] },
      text: "Anti-submarine patrols and sonar stations are established to hunt the U-boats and Japanese subs threatening the sea lanes."
    },
    {
      id: "raj_carrier", name: "Naval Expansion", days: 70, x: 16, y: 3, branch: "navy",
      icon: "f-ship",
      requires: ["raj_submarine_hunt"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1 },
      text: "The Royal Indian Navy expands with new cruisers, destroyers and corvettes, strengthening the fleet's patrol and escort duties in the Indian Ocean."
    },
    {
      id: "raj_pacific_fleet", name: "Indian Ocean Fleet", days: 70, x: 16, y: 4, branch: "navy",
      icon: "f-ship",
      requires: ["raj_carrier"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 2 },
      text: "The fleet is expanded with new cruisers, destroyers and escorts to challenge Japanese naval power in the Indian Ocean."
    },
    {
      id: "raj_amphibious", name: "Coastal and River Operations", days: 70, x: 16, y: 5, branch: "navy",
      icon: "f-ship",
      requires: ["raj_pacific_fleet"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1 },
      text: "Naval vessels and river craft support the Burma campaign, patrolling the coasts and moving troops along the rivers that feed the Indian front."
    },
    {
      id: "raj_navy_victory", name: "Victory in the Bay of Bengal", days: 35, x: 16, y: 6, branch: "navy",
      icon: "f-anchor",
      requires: ["raj_amphibious"],
      year: 1945,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "raj_navy_victory_spirit", "name": "Bay of Bengal Secured", "modifiers": {"stability": 0.03, "ppPerDay": 0.03}, "text": "Secured Indian Ocean routes ease recovery and influence."} },
      text: "The decisive naval action of the war, the Battle of the Bay of Bengal, repels the Japanese advance and secures the sea routes for the peace."
    },

    // Cold War branch (1946-1955)
    {
      id: "raj_postwar_settlement", name: "The Postwar Settlement", days: 70, x: 8, y: 8, branch: "political",
      icon: "f-flag", requiresAny: ["raj_liberation","raj_peak_production","raj_final_burma","raj_air_victory","raj_navy_victory"], year: 1946,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "With the war ended and the army standing down, the subcontinent turns its eyes to the peace, and the new government lays out a plan for the postwar world, choosing India's place at the table of the great powers.",
    },
    {
      id: "raj_reconstruction", name: "Rebuilding the Nation", days: 70, x: 4, y: 9, branch: "economy",
      icon: "f-factory", requires: ["raj_postwar_settlement"], year: 1946,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The railways and factories that fed the war effort are turned to peace, and the provinces open their doors to veterans returning from the long campaigns, rebuilding the villages the war had left behind.",
    },
    {
      id: "raj_agriculture_reform", name: "The Agriculture Reform", days: 70, x: 4, y: 10, branch: "economy",
      icon: "f-farm", requires: ["raj_reconstruction"], year: 1947,
      modifiers: {"civOutput":0.01,"popGrowth":0.01},
      text: "The plains open their grain to world markets again, and the new rural programs bring canals and electricity to the villages that the war had overlooked, binding the country together in peace.",
    },
    {
      id: "raj_railway_reform", name: "The Railway Reform", days: 70, x: 4, y: 11, branch: "economy",
      icon: "f-rail", requires: ["raj_agriculture_reform"], year: 1948,
      modifiers: {"civOutput":0.01},
      text: "The great rail lines of the subcontinent are rebuilt for the peace, and new engines and rolling stock are turned out of the yards, binding the provinces to one another on the tracks that the war had nearly broken.",
    },
    {
      id: "raj_stable_finances", name: "Stable Finances", days: 70, x: 4, y: 12, branch: "economy",
      icon: "f-bank", requires: ["raj_railway_reform"], year: 1948,
      modifiers: {"ppPerDay":0.01,"civOutput":0.01},
      text: "The national debt of the war years begins to come down, and the banks of Bombay and Calcutta settle into a new confidence, opening their ledgers to a steady stream of foreign capital.",
    },
    {
      id: "raj_army_modernization", name: "Army Modernization", days: 70, x: 8, y: 9, branch: "army",
      icon: "f-soldier", requires: ["raj_postwar_settlement"], year: 1946,
      modifiers: {"milOutput":0.01,"trainingTime":-0.01},
      text: "American arms and training teams arrive in Delhi, and the army is equipped with modern rifles and jeeps, replacing the war-worn weapons of the campaigns that have just ended.",
    },
    {
      id: "raj_peacekeeping_force", name: "The Peacekeeping Force", days: 70, x: 8, y: 10, branch: "army",
      icon: "f-soldier", requires: ["raj_army_modernization"], year: 1947,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The army commits one of its best brigades to the United Nations, and the soldiers of the subcontinent train in the plains, ready to stand at the gates of peace and keep the order that the great powers have promised.",
    },
    {
      id: "raj_defence_pact", name: "The Defence Pact", days: 70, x: 8, y: 11, branch: "army",
      icon: "f-flag", requires: ["raj_peacekeeping_force"], year: 1949,
      modifiers: {"milBuild":0.01,"stability":0.01},
      text: "Delhi and Washington sign a mutual defence treaty, and the two nations agree to stand together along the long frontier, sharing their forces and their radar so that no surprise can fall on the subcontinent again.",
    },
    {
      id: "raj_navy_rebuild", name: "The Navy Rebuild", days: 70, x: 12, y: 9, branch: "navy",
      icon: "f-ship", requires: ["raj_postwar_settlement"], year: 1946,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The ships that patrolled the western sea in the war years are refitted in the yards of Bombay and Calcutta, and a new fleet of modern frigates and destroyers is laid down for the long peace that follows.",
    },
    {
      id: "raj_coastal_patrol", name: "The Coastal Patrol", days: 70, x: 12, y: 10, branch: "navy",
      icon: "f-ship", requires: ["raj_navy_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01},
      text: "The fleet is spread along the long coast, and the navy establishes a permanent patrol of the approaches, guarding the shipping lanes and the radar stations that watch the sea.",
    },
    {
      id: "raj_air_rebuild", name: "The Air Force Rebuild", days: 70, x: 16, y: 9, branch: "air",
      icon: "f-airplane", requires: ["raj_postwar_settlement"], year: 1946,
      modifiers: {"milBuild":0.01,"trainingTime":-0.01},
      text: "The airfields of the war are reopened, and the air force is equipped with American trainers and transport planes, and the pilots who flew the long campaign now train the next generation at home.",
    },
    {
      id: "raj_jet_training", name: "The Jet Training Program", days: 70, x: 16, y: 10, branch: "air",
      icon: "f-airplane", requires: ["raj_air_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"researchSpeed":0.01},
      text: "The best pilots of the air force fly to learn the new jet aircraft, and the country's airfields are fitted with the new hangars and the long runways that the jets will need.",
    },
    {
      id: "raj_airbase_network", name: "The Airbase Network", days: 70, x: 16, y: 11, branch: "air",
      icon: "f-radar", requires: ["raj_jet_training"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "A network of airfields is spread across the subcontinent, from the northwest to the far south, so that the new jets can be anywhere in the hour and the radar of the country is never left without an eye.",
    },
    {
      id: "raj_commonwealth_council", name: "The Commonwealth Council", days: 70, x: 0, y: 9, branch: "diplomacy",
      icon: "f-handshake", requires: ["raj_postwar_settlement"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The subcontinent takes a leading role in the Commonwealth, and the ministers of the British Empire meet at London to discuss the new world order, with India speaking with the weight of the south.",
    },
    {
      id: "raj_north_atlantic_pact", name: "The North Atlantic Pact", days: 70, x: 0, y: 10, branch: "diplomacy",
      icon: "f-flag", requires: ["raj_commonwealth_council"], year: 1949,
      modifiers: {"stability":0.01,"milOutput":0.01},
      text: "Delhi joins the new North Atlantic alliance, and the fleets and airfields of the dominion are opened to the combined defence of the west, binding the subcontinent to the alliance of the great powers.",
    },
    {
      id: "raj_full_independence", name: "Full Independence", days: 70, x: 0, y: 11, branch: "political",
      icon: "f-crown", requires: ["raj_north_atlantic_pact"], year: 1949,
      modifiers: {"stability":0.02,"ppPerDay":0.01},
      text: "The last links to the old empire are cut, and India declares itself a fully independent nation, with its own foreign policy and its own seat at the table of the great powers.",
    },
      {
      id: "raj_damodar_valley", name: "Damodar Valley Project", days: 70, x: 5, y: 9, branch: "economy",
      icon: "f-water", requires: ["raj_reconstruction"], year: 1947,
      modifiers: {"civOutput":0.01,"civBuild":0.01},
      text: "A multi-purpose river valley corporation brings flood control, power generation, and canal transport to Bihar and Bengal.",
    },
    {
      id: "raj_five_year_plan_foundations", name: "National Planning Commission", days: 70, x: 5, y: 10, branch: "economy",
      icon: "f-gears", requires: ["raj_damodar_valley"], year: 1948,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "Centralized economic planners establish resource priorities and agricultural capital investment to prevent regional famines.",
    },
    {
      id: "raj_fertilizer_sindri", name: "Sindri Fertilizer Complex", days: 70, x: 5, y: 11, branch: "economy",
      icon: "f-factory", requires: ["raj_five_year_plan_foundations"], year: 1949,
      modifiers: {"civOutput":0.01,"civBuild":0.01},
      text: "A giant state chemical complex produces ammonium sulphate, multiplying crop yields across the Gangetic plain.",
    },
    {
      id: "raj_ordnance_factories_expansion", name: "Ordnance Factories Reorganization", days: 70, x: 9, y: 9, branch: "army",
      icon: "f-factory", requires: ["raj_army_modernization"], year: 1947,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "Ishapore and Cossipore factories standardize small arms and mountain artillery production for the post-independence army.",
    },
    {
      id: "raj_national_cadet_corps", name: "National Cadet Corps", days: 70, x: 9, y: 10, branch: "army",
      icon: "f-soldier", requires: ["raj_ordnance_factories_expansion"], year: 1948,
      modifiers: {"milBuild":0.01,"trainingTime":-0.01},
      text: "Youth military training in schools and colleges builds a trained reserve pool of disciplined junior officers.",
    },
    {
      id: "raj_regimental_traditions", name: "Regimental Integration", days: 70, x: 9, y: 11, branch: "army",
      icon: "f-crown", requires: ["raj_national_cadet_corps"], year: 1949,
      modifiers: {"milBuild":0.01,"stability":0.01},
      text: "Historic regiments restructure recruitment across caste and regional lines while preserving high combat cohesion.",
    },
    {
      id: "raj_hal_vampire_assembly", name: "Hindustan Aircraft Vampire Line", days: 70, x: 17, y: 9, branch: "air",
      icon: "f-airplane", requires: ["raj_air_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"researchSpeed":0.01},
      text: "Bangalore facilities assemble de Havilland Vampire jet fighters, bringing jet aviation technology to South Asia.",
    },
    {
      id: "raj_palam_air_station", name: "Central Air Command", days: 70, x: 17, y: 10, branch: "air",
      icon: "f-radar", requires: ["raj_hal_vampire_assembly"], year: 1949,
      modifiers: {"milOutput":0.01,"milBuild":0.01},
      text: "Air command centers at Palam and Agra integrate regional radar plots with forward tactical transport wings.",
    },
    {
      id: "raj_ins_delhi_commission", name: "INS Delhi Commissioning", days: 70, x: 13, y: 9, branch: "navy",
      icon: "f-ship", requires: ["raj_navy_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The Leander-class cruiser joins the naval service as flagship, anchoring blue-water patrols across the Arabian Sea.",
    },
    {
      id: "raj_naval_dockyard_bombay", name: "Bombay Naval Dockyard Expansion", days: 70, x: 13, y: 10, branch: "navy",
      icon: "f-anchor", requires: ["raj_ins_delhi_commission"], year: 1949,
      modifiers: {"milBuild":0.01,"milBuild":0.01},
      text: "Graving docks and engineering workshops at Bombay are enlarged to refit cruisers and modern fleet destroyers locally.",
    },
    {"id": "raj_political_crossroads", "name": "Linlithgow's Viceroyalty", "days": 35, "x": 22, "y": 1, "branch": "political", "requires": ["raj_act_1935"], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Lord Linlithgow arrives as Viceroy in April 1936 to bring in the 1935 Act, as Congress, the Muslim League and the left prepare for the 1937 elections.", "icon": "f-crown"},
    {"id": "raj_viceroy_first", "name": "Elections in the Provinces", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["raj_political_crossroads"], "excludes": ["raj_dem_first", "raj_fasc_first", "raj_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Linlithgow's government runs the 1937 provincial elections, with Congress winning several provinces.", "icon": "f-crown", "actions": [{"type": "event", "target": "self", "event": "raj_ev_ministries"}]},
    {"id": "raj_viceroy_second", "name": "The Viceroy's Rule", "days": 35, "x": 19, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["raj_viceroy_first"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "Linlithgow's government consolidates authority while Congress ministries govern provincial governments.", "icon": "f-crown"},
    {"id": "raj_viceroy_third", "name": "India at War", "days": 35, "x": 19, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["raj_viceroy_second"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "In September 1939 Linlithgow declares war for India without consulting Indian leaders.", "icon": "f-crown", "actions": [{"type": "event", "target": "self", "event": "raj_ev_war_declaration"}]},
    {"id": "raj_viceroy_final", "name": "The August Offer", "days": 70, "x": 18, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["raj_viceroy_third"], "year": 1940, "modifiers": {"stability": 0.02}, "reward": {"ideology": "nonaligned", "spirit": {"id": "raj_spirit_viceroy", "name": "Viceroy's Mandate", "text": "After revolt, the Viceroy holds power while promising dominion status after the war.", "modifiers": {"stability": 0.03, "ppPerDay": 0.02}}}, "text": "After the Congress ministries resign in protest, Linlithgow's August Offer of 1940 promises dominion status after the war while the Viceroy keeps control.", "icon": "f-crown"},
    {"id": "raj_dem_first", "name": "Congress in Power", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "democratic", "requires": ["raj_political_crossroads"], "excludes": ["raj_viceroy_first", "raj_fasc_first", "raj_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "The Indian National Congress takes office in the provinces in 1937.", "icon": "f-ballot"},
    {"id": "raj_dem_second", "name": "Constituent Assembly", "days": 35, "x": 21, "y": 3, "branch": "political", "path": "democratic", "requires": ["raj_dem_first"], "year": 1938, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Congress presses for a constituent assembly to draw a new Indian constitution.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "raj_ev_constituent_assembly"}]},
    {"id": "raj_dem_third", "name": "Dominion Demand", "days": 35, "x": 21, "y": 4, "branch": "political", "path": "democratic", "requires": ["raj_dem_second"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Congress intensifies its demand for dominion self-government and a free India.", "icon": "f-ballot"},
    {"id": "raj_dem_final", "name": "The Dominion Path", "days": 70, "x": 20, "y": 5, "branch": "political", "path": "democratic", "requires": ["raj_dem_third"], "year": 1940, "modifiers": {"stability": 0.02}, "reward": {"ideology": "democratic", "spirit": {"id": "raj_spirit_congress", "name": "Congress Resolve", "text": "An elected Congress government rules from the centre, making India a self-governing dominion that chooses its own course.", "modifiers": {"stability": 0.03, "civOutput": 0.02}}}, "text": "An elected Congress government takes power at the centre and India becomes a self-governing dominion, choosing its own course in the war.", "icon": "f-ballot"},
    {"id": "raj_fasc_first", "name": "Bose Steps Forward", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "fascist", "requires": ["raj_political_crossroads"], "excludes": ["raj_viceroy_first", "raj_dem_first", "raj_comm_first"], "year": 1937, "modifiers": {"milOutput": 0.02}, "reward": {"civ": 1}, "text": "Subhas Chandra Bose's growing influence in Congress sets the stage for a break.", "icon": "f-fist"},
    {"id": "raj_fasc_second", "name": "Congress President", "days": 35, "x": 24, "y": 3, "branch": "political", "path": "fascist", "requires": ["raj_fasc_first"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Bose is elected Congress president in 1938 and pushes an assertive line.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "raj_ev_tripuri"}]},
    {"id": "raj_fasc_third", "name": "Forward Bloc", "days": 35, "x": 23, "y": 4, "branch": "political", "path": "fascist", "requires": ["raj_fasc_second"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Bose founds the Forward Bloc in 1939, breaking with Gandhi and the Congress leadership.", "icon": "f-fist"},
    {"id": "raj_fasc_final", "name": "Axis Gamble", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "fascist", "requires": ["raj_fasc_third"], "year": 1940, "modifiers": {"milOutput": 0.03}, "reward": {"ideology": "fascist", "spirit": {"id": "raj_spirit_bose", "name": "Bose's Resolve", "text": "A one-party state rules by decree, with Axis backing and British rule ended by force.", "modifiers": {"stability": 0.02, "milOutput": 0.03}}}, "text": "Bose's Forward Bloc, with Axis backing, takes power by force, ends British rule and governs by decree as a one-party state.", "icon": "f-fist"},
    {"id": "raj_comm_first", "name": "Peasant Sabha", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "communist", "requires": ["raj_political_crossroads"], "excludes": ["raj_viceroy_first", "raj_dem_first", "raj_fasc_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "The All India Kisan Sabha spreads in the countryside while the Communist Party grows under P. C. Joshi.", "icon": "f-star"},
    {"id": "raj_comm_second", "name": "Left Wing Gathers", "days": 35, "x": 26, "y": 3, "branch": "political", "path": "communist", "requires": ["raj_comm_first"], "year": 1938, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "The Congress Socialist Party's left wing and trade-union organizing deepen in 1938.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "raj_ev_kisan_march"}]},
    {"id": "raj_comm_third", "name": "Mass Mobilization", "days": 35, "x": 26, "y": 4, "branch": "political", "path": "communist", "requires": ["raj_comm_second"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Peasant and worker mobilization intensifies across the provinces in 1939.", "icon": "f-star"},
    {"id": "raj_comm_final", "name": "The Left Ascendant", "days": 70, "x": 25, "y": 5, "branch": "political", "path": "communist", "requires": ["raj_comm_third"], "year": 1940, "modifiers": {"ppPerDay": 0.03}, "reward": {"ideology": "communist", "spirit": {"id": "raj_spirit_left", "name": "Masses Resolve", "text": "Peasants and workers rise under the Communist Party, ending British rule and forming a people's government.", "modifiers": {"stability": 0.02, "ppPerDay": 0.03}}}, "text": "A communist-led rising of peasants and workers ends British rule and sets up a people's government under the Communist Party.", "icon": "f-star"},
    {"id": "raj_ind_steel", "name": "Tata Steel Expands", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["raj_act_1935"], "year": 1936, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Tata Steel at Jamshedpur expands output for war and civilian use.", "icon": "f-factory"},
    {"id": "raj_ind_cotton", "name": "Cotton Mills Grow", "days": 35, "x": 29, "y": 2, "branch": "industry", "requires": ["raj_ind_steel"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Bombay and Ahmedabad cotton mills expand textile output.", "icon": "f-factory"},
    {"id": "raj_ind_jute", "name": "Jute Mills Expand", "days": 35, "x": 28, "y": 3, "branch": "industry", "requires": ["raj_ind_cotton"], "year": 1938, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Bengal jute mills expand output.", "icon": "f-factory"},
    {"id": "raj_ind_rifle", "name": "Ishapore Rifles", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["raj_ind_jute"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "The Ishapore rifle factory expands military production.", "icon": "f-gears"},
    {"id": "raj_ind_gun", "name": "Cossipore Guns", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["raj_ind_rifle"], "year": 1940, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 3}, "text": "The Cossipore gun and shell works expand armament production.", "icon": "f-gears"},
    {"id": "raj_ind_rail", "name": "Jamalpur Workshops", "days": 35, "x": 29, "y": 6, "branch": "industry", "requires": ["raj_ind_gun"], "year": 1940, "modifiers": {"civOutput": 0.02}, "reward": {"infra": 2}, "text": "Railway workshops at Jamalpur expand rolling stock and repair capacity.", "icon": "f-rail"},
    {"id": "raj_ind_air", "name": "Hindustan Aircraft", "days": 35, "x": 28, "y": 7, "branch": "industry", "requires": ["raj_ind_rail"], "year": 1940, "modifiers": {"researchSpeed": 0.03}, "reward": {"mil": 1, "tech": ["art_1"]}, "text": "Hindustan Aircraft is founded at Bangalore in December 1940.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "raj_ev_hindustan_aircraft"}]},
    {"id": "raj_ind_ship", "name": "Scindia Shipyard", "days": 35, "x": 29, "y": 8, "branch": "industry", "requires": ["raj_ind_air"], "year": 1941, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 2}, "text": "The Scindia Steam Navigation Company begins its shipyard at Vizagapatam in 1941, India's first for large ocean-going ships.", "icon": "f-ship"}
  ],
};
