'use strict';

// BRA focus tree (generated from tree-BRA.fixed2.json).
module.exports = {
  tag: "BRA",
  focuses: [
    {
      id: "bra_pre_war", name: "The Vargas Era", days: 70, x: 8, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02, manpowerRate: 0.01 },
      text: "Brazil begins the 1930s under Getulio Vargas, whose populist dictatorship has brought industrialisation, a modernised army and a sense of national purpose. The country is rich in rubber and coffee, but isolated in a continent that is still largely at peace."
    },
    {
      id: "bra_rubber", name: "The Rubber Industry", days: 70, x: 0, y: 1, branch: "economy", path: "economy",
      icon: "f-oil",
      requires: ["bra_pre_war"],
      year: 1936,
      modifiers: { civOutput: 0.03, ppPerDay: 0.02 },
      text: "Brazil's Amazon rubber, long overtaken by the Asian plantations, still employs thousands of tappers in the north. If war cuts the Asian supply, the wild trees could matter again."
    },
    {
      id: "bra_army", name: "The Brazilian Army", days: 70, x: 4, y: 1, branch: "army", path: "army",
      actions: [{ type: "event", target: "self", event: "bra_ev_estado_novo" }],
      icon: "f-rifle",
      requires: ["bra_pre_war"],
      year: 1937,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The army is expanded and modernised, with new rifles, artillery and a growing officer corps that has begun to see itself as the guardian of the republic."
    },
    {
      id: "bra_industry", name: "Industrialisation", days: 70, x: 12, y: 1, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["bra_rubber"],
      year: 1937,
      modifiers: { civOutput: 0.03, milOutput: 0.01 },
      text: "Factories for steel, cement and light industry are built in Rio and São Paulo, beginning a long process of industrialisation that will make Brazil one of the most industrialised nations in the south."
    },
    {
      id: "bra_rubber_diplomacy", name: "Rubber Diplomacy", days: 70, x: 2, y: 2, branch: "diplomacy", path: "diplomacy",
      actions: [{ type: "event", target: "self", event: "bra_ev_washington_accords" }],
      icon: "f-handshake",
      requires: ["bra_rubber"],
      year: 1938,
      modifiers: { stability: 0.03, ppPerDay: 0.02 },
      text: "With Europe at war and Asian rubber at risk, Brazil offers its Amazon rubber to win the support of the United States. American loans and guarantees are exchanged for the promise to keep the rubber flowing."
    },
    {
      id: "bra_military_modern", name: "Modernise the Forces", days: 70, x: 6, y: 2, branch: "army", path: "army",
      icon: "f-tank",
      requires: ["bra_army"],
      year: 1938,
      modifiers: { milOutput: 0.02, trainingTime: -0.02 },
      text: "The army buys new equipment, trains its officers and builds depots across the country, preparing for a war that everyone believes is still a long way off."
    },
    {
      id: "bra_coastal_defence", name: "Defend the Coast", days: 70, x: 10, y: 2, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["bra_army"],
      year: 1938,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "Fortifications and observation posts are built along the long coastline, protecting the ports of Rio, São Paulo and the oil fields from the sea."
    },
    {
      id: "bra_neutrality", name: "Neutrality", days: 70, x: 8, y: 2, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["bra_pre_war"],
      year: 1939,
      modifiers: { stability: 0.03 },
      text: "Brazil keeps its distance from the war in Europe, trading with all sides and refusing to take a side, while the rubber trade with the Allies grows larger and larger."
    },
    {
      id: "bra_railways", name: "The Railway Network", days: 70, x: 14, y: 2, branch: "industry", path: "industry",
      icon: "f-rail",
      requires: ["bra_industry"],
      year: 1939,
      modifiers: { ppPerDay: 0.03, civOutput: 0.02 },
      text: "Railways are built through the interior, linking the rubber forests to the ports and the mines to the cities, making it possible to move goods and troops across the vast country."
    },
    {
      id: "bra_education", name: "Schools and Universities", days: 70, x: 4, y: 3, branch: "political", path: "political",
      icon: "f-book",
      requires: ["bra_pre_war"],
      year: 1939,
      modifiers: { popGrowth: 0.01, stability: 0.02 },
      text: "The state builds schools and universities, creating a class of educated Brazilians who will shape the politics and the economy of the next generation."
    },
    {
      id: "bra_rubber_crisis", name: "The Rubber Crisis", days: 70, x: 0, y: 3, branch: "economy", path: "economy",
      icon: "f-coin",
      requires: ["bra_rubber_diplomacy"],
      year: 1940,
      modifiers: { civOutput: -0.02, stability: -0.02 },
      text: "The price of rubber falls and the harvest is in short supply, straining the economy and the government. The state steps in to stabilise the market, but the problem is only a symptom of a larger crisis."
    },
    {
      id: "bra_american_aid", name: "American Aid", days: 70, x: 2, y: 3, branch: "diplomacy", path: "diplomacy",
      actions: [{ type: "event", target: "self", event: "bra_ev_natal_bases" }],
      icon: "f-handshake",
      requires: ["bra_rubber_diplomacy"],
      year: 1940,
      modifiers: { ppPerDay: 0.03, civOutput: 0.02 },
      text: "The United States offers loans and technical assistance to Brazil in exchange for continued cooperation, and the country accepts, knowing that the alliance will only strengthen in the years to come."
    },
    {
      id: "bra_mil_expansion", name: "Expand the Army", days: 70, x: 8, y: 3, branch: "army", path: "army",
      icon: "f-soldier",
      requires: ["bra_military_modern"],
      year: 1940,
      modifiers: { manpowerRate: 0.01, milOutput: 0.02 },
      text: "The army continues to grow, with new regiments, new weapons and a more professional officer corps. The officers begin to talk openly of Brazil's place in the war."
    },
    {
      id: "bra_industrialisation2", name: "The Steel Industry", days: 70, x: 12, y: 3, branch: "economy", path: "economy",
      icon: "f-steel",
      requires: ["bra_industry"],
      year: 1941,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "The first steel mills are built, and Brazil begins to produce its own steel. This is a major step toward industrial self-sufficiency, and it is the basis for a modern armed forces."
    },
    {
      id: "bra_u_boat_attack", name: "The U-boat Attacks", days: 35, x: 6, y: 4, branch: "military", path: "military",
      icon: "f-ship",
      requires: ["bra_neutrality"],
      year: 1942,
      modifiers: { stability: -0.03, manpowerRate: 0.02 },
      text: "From February 1942 German and Italian submarines sink Brazilian merchant ships, killing Brazilian sailors and passengers. The attacks shatter the illusion of neutrality and force a national decision."
    },
    {
      id: "bra_declaration_of_war", name: "Declaration of War", days: 35, x: 10, y: 4, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["bra_u_boat_attack"],
      year: 1942,
      modifiers: { stability: 0.03, milOutput: 0.03 },
      text: "On 22 August 1942, after a wave of sinkings off its own coast, President Vargas declares war on Germany and Italy. Brazil is now at war with the Axis, and the country will pay for it in blood and in steel."
    },
    {
      id: "bra_war_economy", name: "The War Economy", days: 70, x: 14, y: 4, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["bra_declaration_of_war"],
      year: 1942,
      modifiers: { milOutput: 0.03, civOutput: -0.02, ppPerDay: 0.02 },
      text: "The economy is reorganised for the war. Factories run on full shift, resources are directed to the front, and the population lives under the shadow of the war effort."
    },
    {
      id: "bra_expeditionary_force", name: "The Expeditionary Force", days: 70, x: 8, y: 5, branch: "army", path: "army",
      actions: [{ type: "event", target: "self", event: "bra_ev_feb_to_italy" }],
      icon: "f-swords",
      requires: ["bra_mil_expansion"],
      year: 1943,
      modifiers: { manpowerRate: 0.02, trainingTime: -0.02, milOutput: 0.02 },
      text: "The Brazilian Expeditionary Force is sent to Italy, where it will fight in the hills and the plains against the Axis, becoming a symbol of Brazil's commitment to the Allied cause."
    },
    {
      id: "bra_home_front", name: "The Home Front", days: 70, x: 4, y: 5, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["bra_war_economy"],
      year: 1943,
      modifiers: { civOutput: 0.02, popGrowth: -0.01 },
      text: "The home front is organised under the war, with rationing, civil defence and a population that lives under the shadow of the war and the long hours of the factories."
    },
    {
      id: "bra_navy", name: "The Brazilian Navy", days: 70, x: 10, y: 3, branch: "military", path: "military",
      icon: "f-ship",
      requires: ["bra_coastal_defence"],
      year: 1939,
      modifiers: { milOutput: 0.02 },
      text: "The navy is modernised with new cruisers and destroyers, and the ports of Rio and Recife become centres of a maritime force that will escort the rubber trade and, later, the war convoys."
    },
    {
      id: "bra_air_defence", name: "Air Defence", days: 70, x: 12, y: 5, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["bra_army"],
      year: 1943,
      modifiers: { researchSpeed: 0.02, milOutput: 0.02 },
      text: "Anti-air guns and radar are built along the coast and the cities to protect against the growing air raids and the possibility of an Axis attack from the sea."
    },
    {
      id: "bra_allied_victory", name: "The Allied Victory", days: 70, x: 10, y: 6, branch: "diplomacy", path: "diplomacy",
      icon: "f-dove",
      requires: ["bra_declaration_of_war"],
      year: 1944,
      modifiers: { stability: 0.03 },
      text: "With the Axis defeated in Europe, the pressure on Brazil eases, and the country turns its attention to the post-war order and its place in the new world."
    },
    {
      id: "bra_election", name: "The 1945 Election", days: 70, x: 6, y: 6, branch: "political", path: "political",
      icon: "f-ballot",
      requires: ["bra_allied_victory"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "Vargas calls an election for 1945, the first in many years. The military, which had supported him, steps back, and the country chooses a civilian president, marking the end of the dictatorship."
    },
    {
      id: "bra_vargas_resignation", name: "Vargas Resigns", days: 70, x: 8, y: 7, branch: "political", path: "political",
      icon: "f-crown",
      requires: ["bra_election"],
      year: 1945,
      modifiers: { stability: -0.02, manpowerRate: -0.01 },
      text: "In October 1945, facing the loss of the election and the pressure of the military, Vargas resigns the presidency and goes into exile. His departure ends the Vargas era and opens a new chapter in Brazilian history."
    },
    {
      id: "bra_rebuild", name: "Rebuild Brazil", days: 70, x: 14, y: 7, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["bra_allied_victory"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war, Brazil turns to rebuilding the ports, railways and cities, preparing for a long recovery and a new era as a major power in South America."
    },

    // Cold War branch (1946-1955)
    {
      id: "bra_coldwar_settlement", name: "The Postwar Settlement", days: 70, x: 16, y: 8, branch: "political",
      icon: "f-flag", requiresAny: ["bra_railways","bra_education","bra_rubber_crisis","bra_american_aid","bra_industrialisation2","bra_expeditionary_force","bra_home_front","bra_navy","bra_air_defence","bra_vargas_resignation","bra_rebuild"], year: 1946,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "With the state's emergency government dissolved and the coast secure, Brazil lays out the plan for the postwar years, weighing her place in the new world order against the long tradition of the Rio treaty and the great river's trade.",
    },
    {
      id: "bra_vargas_return", name: "The Government Returns", days: 70, x: 8, y: 8, branch: "political",
      icon: "f-flag", year: 1946,
      modifiers: {"stability":0.02,"ppPerDay":0.01},
      text: "The president, having stepped down from the state's dictatorship, returns to a country in flux, facing the task of rebuilding the nation and choosing its place in the new world order.",
    },
    {
      id: "bra_rio_treaty", name: "The Rio Treaty", days: 70, x: 0, y: 9, branch: "diplomacy",
      icon: "f-handshake", requiresAny: ["bra_vargas_return","bra_coldwar_settlement"], year: 1946,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "Brazil leads the drafting of a treaty of friendship, commerce and mutual assistance among the nations of the western hemisphere, binding her to a new system of collective defence that keeps the northern border and the south free from outside domination.",
    },
    {
      id: "bra_hemispheric_defence", name: "Hemispheric Defence", days: 70, x: 0, y: 10, branch: "diplomacy",
      icon: "f-handshake", requires: ["bra_rio_treaty"], year: 1947,
      modifiers: {"stability":0.01,"milOutput":0.01},
      text: "The army of the hemisphere commits to the defence of the shared border, and the bases of the southern states are opened to joint exercises, binding Brazil to the security of the whole western hemisphere.",
    },
    {
      id: "bra_interamerican_council", name: "The Inter-American Council", days: 70, x: 0, y: 11, branch: "diplomacy",
      icon: "f-handshake", requires: ["bra_hemispheric_defence"], year: 1949,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The ministers of the western hemisphere meet in Rio to discuss the new world order, with Brazil speaking with the weight of the south and her river trade, and the councils settle their disputes through negotiation.",
    },
    {
      id: "bra_resource_policy", name: "The National Resource Policy", days: 70, x: 4, y: 9, branch: "economy",
      icon: "f-oil", requiresAny: ["bra_vargas_return","bra_coldwar_settlement"], year: 1947,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The government takes the first steps to bring the country's oil and mineral wealth under national control, laying the groundwork for a state company that will develop the petroleum reserves for the benefit of the nation.",
    },
    {
      id: "bra_petrobras", name: "Petrobras", days: 70, x: 4, y: 10, branch: "economy",
      icon: "f-oil", requires: ["bra_resource_policy"], year: 1948,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The state oil company is created, and the engineers and geologists of the country are put to work drilling for the petroleum that sleeps beneath the coast, beginning a long campaign to make Brazil self-reliant in oil.",
    },
    {
      id: "bra_refinery", name: "The Refinery at Maua", days: 70, x: 4, y: 11, branch: "economy",
      icon: "f-factory", requires: ["bra_petrobras"], year: 1949,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The first great refinery is built on the coast, and the crude oil of the nation is turned into fuel and asphalt, freeing Brazil from the imports that had bound her economy to the old powers.",
    },
    {
      id: "bra_constitution", name: "The 1946 Constitution", days: 70, x: 8, y: 9, branch: "political",
      icon: "f-flag", requiresAny: ["bra_vargas_return","bra_coldwar_settlement"], year: 1946,
      modifiers: {"stability":0.02,"ppPerDay":0.01},
      text: "The assembly of the republic drafts a new constitution, abolishing the dictatorship and restoring the powers of the people, with a bill of rights and a system of government that promises freedom of speech and the press.",
    },
    {
      id: "bra_second_term", name: "The Return of Vargas", days: 70, x: 8, y: 10, branch: "political",
      icon: "f-flag", requires: ["bra_constitution"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The president, having served one term, returns to the office after a decisive election, and the workers and the military of the country rally behind him for a second term in the leadership of the nation.",
    },
    {
      id: "bra_welfare_state", name: "The Welfare State", days: 70, x: 8, y: 11, branch: "political",
      icon: "f-flag", requires: ["bra_second_term"], year: 1949,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The government extends the rights of the worker, with the eight-hour day, the minimum wage, and the pension for the old, and the factories of the south are bound to the welfare of the nation.",
    },
    {
      id: "bra_army_modernization", name: "Army Modernization", days: 70, x: 12, y: 9, branch: "army",
      icon: "f-soldier", requiresAny: ["bra_vargas_return","bra_coldwar_settlement"], year: 1946,
      modifiers: {"milOutput":0.01,"trainingTime":-0.01},
      text: "American arms and training teams arrive in the capital, and the army is equipped with modern rifles and jeeps, replacing the war-worn weapons of the long campaign in the north with the new equipment of the postwar world.",
    },
    {
      id: "bra_jungle_forces", name: "The Jungle Forces", days: 70, x: 12, y: 10, branch: "army",
      icon: "f-soldier", requires: ["bra_army_modernization"], year: 1948,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The army of the river is trained for the jungle, and the forces of the south are equipped with the equipment that can survive the wet and the heat, so that the border of the continent is kept free from outside threats.",
    },
    {
      id: "bra_national_guard", name: "The National Guard", days: 70, x: 12, y: 11, branch: "army",
      icon: "f-soldier", requires: ["bra_jungle_forces"], year: 1949,
      modifiers: {"milBuild":0.01,"stability":0.01},
      text: "The guard of the capital is raised, and the troops of the cities are trained to keep the order, binding the army to the protection of the republic and the peace of the streets.",
    },
    {
      id: "bra_air_force_rebuild", name: "The Air Force Rebuild", days: 70, x: 16, y: 9, branch: "air",
      icon: "f-airplane", requiresAny: ["bra_vargas_return","bra_coldwar_settlement"], year: 1946,
      modifiers: {"milBuild":0.01,"trainingTime":-0.01},
      text: "The airfields of the war are reopened, and the air force is equipped with American trainers and transport planes, and the pilots who flew the long campaign now train the next generation at home.",
    },
    {
      id: "bra_jet_program", name: "The Jet Program", days: 70, x: 16, y: 10, branch: "air",
      icon: "f-airplane", requires: ["bra_air_force_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"researchSpeed":0.01},
      text: "The best pilots of the air force fly west to learn the new jet aircraft, and the country's airfields are fitted with the new hangars and the long runways that the jets will need.",
    },
    {
      id: "bra_coastal_watch", name: "The Coastal Defence", days: 70, x: 16, y: 11, branch: "air",
      icon: "f-radar", requires: ["bra_jet_program"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The coasts of the nation are fortified, and the radar of the south is spread across the shores, so that the fleet of the western hemisphere is never left without an eye on the water.",
    },
      {
      id: "bra_volta_redonda_expansion", name: "CSN Volta Redonda Expansion", days: 70, x: 5, y: 9, branch: "economy",
      icon: "f-steel", requires: ["bra_resource_policy"], year: 1947,
      modifiers: {"civOutput":0.01,"milBuild":0.01},
      text: "The national steel company doubles rolling mill capacity, supplying rails and structural beams across the nation.",
    },
    {
      id: "bra_sao_francisco_hydro", name: "Paulo Afonso Hydroelectric", days: 70, x: 5, y: 10, branch: "economy",
      icon: "f-water", requires: ["bra_volta_redonda_expansion"], year: 1948,
      modifiers: {"civOutput":0.01,"civBuild":0.01},
      text: "Dams on the São Francisco river deliver electricity to the north-east, stimulating regional industries.",
    },
    {
      id: "bra_valle_do_rio_doce", name: "Vale Iron Ore Expansion", days: 70, x: 5, y: 11, branch: "economy",
      icon: "f-mine", requires: ["bra_sao_francisco_hydro"], year: 1949,
      modifiers: {"civBuild":0.01,"civOutput":0.01},
      text: "Modernized rail haulage moves rich Itabira hematite ores directly to Vitória docks for global export.",
    },
    {
      id: "bra_dutra_anti_extremism", name: "Constitutional Legality", days: 70, x: 9, y: 9, branch: "political",
      icon: "f-ballot", requires: ["bra_constitution"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "President Dutra reinforces constitutional safeguards and maintains social order amid regional post-war tensions.",
    },
    {
      id: "bra_salte_plan", name: "Plano SALTE", days: 70, x: 9, y: 10, branch: "economy",
      icon: "f-gears", requires: ["bra_dutra_anti_extremism"], year: 1948,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "A targeted investment initiative funds national health, food production, transport links, and energy generation.",
    },
    {
      id: "bra_highway_integration", name: "Rodovia Presidente Dutra", days: 70, x: 9, y: 11, branch: "economy",
      icon: "f-rail", requires: ["bra_salte_plan"], year: 1949,
      modifiers: {"civBuild":0.01,"civOutput":0.01},
      text: "A modern paved highway links Rio de Janeiro and São Paulo, unifying Brazil’s two largest industrial engines.",
    },
    {
      id: "bra_resende_military_academy", name: "Academia Militar das Agulhas Negras", days: 70, x: 13, y: 9, branch: "army",
      icon: "f-soldier", requires: ["bra_army_modernization"], year: 1947,
      modifiers: {"milBuild":0.01,"trainingTime":-0.01},
      text: "Cadets train at the premier military academy in Resende, mastering modern staff organization and tactics.",
    },
    {
      id: "bra_fab_gloster_meteor", name: "FAB Gloster Meteor Acquisition", days: 70, x: 17, y: 9, branch: "air",
      icon: "f-airplane", requires: ["bra_air_force_rebuild"], year: 1948,
      modifiers: {"milOutput":0.01,"researchSpeed":0.01},
      text: "Purchasing British twin-jet fighters introduces supersonic combat capability to the Brazilian air force.",
    },
    {
      id: "bra_navy_fletcher_destroyers", name: "Fleet Modernization Program", days: 70, x: 1, y: 9, branch: "navy",
      icon: "f-ship", requires: ["bra_rio_treaty"], year: 1948,
      modifiers: {"milOutput":0.01,"milBuild":0.01},
      text: "Transfer of escort destroyers and fleet refits ensure sovereignty over the South Atlantic maritime approaches.",
    },
    {
      id: "bra_marambaia_amphibious", name: "Marine Amphibious Training", days: 70, x: 1, y: 10, branch: "army",
      icon: "f-anchor", requires: ["bra_navy_fletcher_destroyers"], year: 1949,
      modifiers: {"milOutput":0.01,"milBuild":0.01},
      text: "Marine battalions drill amphibious landings along coastal islands to protect offshore terminals and harbours.",
    },
    {"id": "bra_political_crossroads", "name": "The State of War", "days": 35, "x": 22, "y": 1, "branch": "political", "requires": ["bra_pre_war"], "year": 1936, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "After the failed November 1935 uprising, Brazil is placed in a state of war and the government tightens control over the parties and the press.", "icon": "f-flag"},
    {"id": "bra_estado_first", "name": "The Cohen Plan", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["bra_political_crossroads"], "excludes": ["bra_dem_first", "bra_fasc_first", "bra_comm_first"], "year": 1937, "modifiers": {"stability": -0.03}, "reward": {"civ": 1}, "text": "Vargas presents the forged Cohen Plan as proof of communist conspiracy and uses it to justify repression and prepare the Estado Novo.", "icon": "f-fist"},
    {"id": "bra_estado_second", "name": "The Estado Novo Coup", "days": 35, "x": 19, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["bra_estado_first"], "year": 1937, "modifiers": {"stability": -0.02, "milOutput": 0.02}, "reward": {"mil": 1}, "text": "On 10 November 1937 Vargas seizes power, suspends the constitution and cancels the election due in 1938.", "icon": "f-crown"},
    {"id": "bra_estado_third", "name": "Crushing the Integralist Revolt", "days": 35, "x": 18, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["bra_estado_second"], "year": 1938, "modifiers": {"stability": -0.02, "milBuild": 0.03}, "reward": {"mil": 1}, "text": "The government suppresses the green-shirt putsch of May 1938 and ends the Integralist challenge.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "bra_ev_after_putsch"}]},
    {"id": "bra_estado_final", "name": "The DIP Propaganda Department", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["bra_estado_third"], "year": 1939, "modifiers": {"civOutput": 0.02}, "reward": {"ideology": "nonaligned", "spirit": {"id": "bra_spirit_estado", "name": "Estado Novo Spirit", "text": "News and propaganda pass through Vargas's centralized department under his authority.", "modifiers": {"stability": 0.02}}}, "text": "The Department of Information and Press centralizes news and propaganda under Vargas's authority.", "icon": "f-eye", "actions": [{"type": "event", "target": "self", "event": "bra_ev_trade_partner"}]},
    {"id": "bra_dem_first", "name": "The Democratic Platform", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "democratic", "requires": ["bra_political_crossroads"], "excludes": ["bra_estado_first", "bra_fasc_first", "bra_comm_first"], "year": 1936, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 1}, "text": "The 1934 constitution is kept and the parties prepare for the presidential election due in January 1938.", "icon": "f-ballot"},
    {"id": "bra_dem_second", "name": "The Salles Oliveira Campaign", "days": 35, "x": 21, "y": 3, "branch": "political", "path": "democratic", "requires": ["bra_dem_first"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1}, "text": "Armando de Salles Oliveira of São Paulo and José Américo de Almeida campaign openly for the January 1938 presidential election.", "icon": "f-flag"},
    {"id": "bra_dem_third", "name": "The January 1938 Election", "days": 35, "x": 20, "y": 4, "branch": "political", "path": "democratic", "requires": ["bra_dem_second"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 1}, "text": "The presidential election is held in January 1938 with candidates from São Paulo and Minas Gerais.", "icon": "f-ballot"},
    {"id": "bra_dem_final", "name": "A Democratic Republic", "days": 70, "x": 21, "y": 5, "branch": "political", "path": "democratic", "requires": ["bra_dem_third"], "year": 1938, "modifiers": {"civOutput": 0.03}, "reward": {"ideology": "democratic", "spirit": {"id": "bra_spirit_dem", "name": "Democratic Spirit", "text": "A democratic president keeps the constitutional order in place and holds the Republic's rules.", "modifiers": {"civOutput": 0.02}}}, "text": "A democratic president takes office and the constitutional order is preserved.", "icon": "f-star"},
    {"id": "bra_fasc_first", "name": "The Green Shirts", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "fascist", "requires": ["bra_political_crossroads"], "excludes": ["bra_estado_first", "bra_dem_first", "bra_comm_first"], "year": 1936, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Plínio Salgado's Brazilian Integralist Action, already a mass movement of green shirts, organises its nuclei across the country.", "icon": "f-fist"},
    {"id": "bra_fasc_second", "name": "Salgado for President", "days": 35, "x": 24, "y": 3, "branch": "political", "path": "fascist", "requires": ["bra_fasc_first"], "year": 1937, "modifiers": {"milOutput": 0.04}, "reward": {"mil": 1}, "text": "Salgado declares his candidacy for the 1938 election, and Integralist militias parade to show their strength in the cities.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "bra_ev_salgado_route"}]},
    {"id": "bra_fasc_third", "name": "The March on Rio", "days": 35, "x": 23, "y": 4, "branch": "political", "path": "fascist", "requires": ["bra_fasc_second"], "year": 1938, "modifiers": {"stability": 0.02, "milOutput": 0.02}, "reward": {"mil": 1}, "text": "Green-shirted militias and sympathetic officers force the government to hand power to the Integralists.", "icon": "f-crown"},
    {"id": "bra_fasc_final", "name": "The Integralist Republic", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "fascist", "requires": ["bra_fasc_third"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"ideology": "fascist", "spirit": {"id": "bra_spirit_fasc", "name": "Integralist Spirit", "text": "The Integralist regime bans old parties and brings press, youth and unions under its control.", "modifiers": {"milOutput": 0.02}}}, "text": "The Integralist regime bans the old parties and brings the press, youth and unions under its control.", "icon": "f-fist"},
    {"id": "bra_comm_first", "name": "The Rebuilding of the Party", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "communist", "requires": ["bra_political_crossroads"], "excludes": ["bra_estado_first", "bra_dem_first", "bra_fasc_first"], "year": 1936, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Luís Carlos Prestes and the outlawed Communist Party rebuild after the failed 1935 uprising.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "bra_ev_party_strategy"}]},
    {"id": "bra_comm_second", "name": "The National Liberation Alliance", "days": 35, "x": 26, "y": 3, "branch": "political", "path": "communist", "requires": ["bra_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.04}, "reward": {"civ": 1}, "text": "The National Liberation Alliance links workers and revolutionaries in an underground front.", "icon": "f-fist"},
    {"id": "bra_comm_third", "name": "The People's Uprising", "days": 35, "x": 25, "y": 4, "branch": "political", "path": "communist", "requires": ["bra_comm_second"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "With the Alliance's network rebuilt, the communists launch a new uprising in the cities and the northeast.", "icon": "f-eye"},
    {"id": "bra_comm_final", "name": "A Communist Brazil", "days": 70, "x": 26, "y": 5, "branch": "political", "path": "communist", "requires": ["bra_comm_third"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"ideology": "communist", "spirit": {"id": "bra_spirit_comm", "name": "Revolutionary Spirit", "text": "Prestes's movement wins the uprising and establishes a workers' state.", "modifiers": {"stability": 0.02}}}, "text": "The uprising wins; Prestes's movement establishes a workers' state in Brazil.", "icon": "f-star"},
    {"id": "bra_ind_itabira", "name": "Itabira Iron Ore", "days": 70, "x": 28, "y": 1, "branch": "industry", "requires": ["bra_pre_war"], "year": 1936, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "The Itabira iron ore mines in Minas Gerais supply the steel industry with ore.", "icon": "f-factory", "actions": [{"type": "event", "target": "self", "event": "bra_ev_steel_bargain"}]},
    {"id": "bra_ind_textile", "name": "São Paulo Textiles", "days": 70, "x": 29, "y": 2, "branch": "industry", "requires": ["bra_ind_itabira"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Textile and machine works expand in São Paulo, raising industrial output.", "icon": "f-factory", "actions": [{"type": "event", "target": "self", "event": "bra_ev_coffee_surplus"}]},
    {"id": "bra_ind_railway", "name": "Central do Brasil Railway", "days": 35, "x": 28, "y": 3, "branch": "industry", "requires": ["bra_ind_textile"], "year": 1937, "modifiers": {"civBuild": 0.02}, "reward": {"infra": 2}, "text": "The Central do Brasil railway expands the network linking São Paulo, Minas Gerais and Rio.", "icon": "f-rail"},
    {"id": "bra_ind_council", "name": "The National Petroleum Council", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["bra_ind_railway"], "year": 1938, "modifiers": {"researchSpeed": 0.03}, "reward": {"tech": ["synth_fuel"]}, "text": "The 1938 National Petroleum Council coordinates oil exploration and refining.", "icon": "f-gears"},
    {"id": "bra_ind_lobato", "name": "Oil at Lobato", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["bra_ind_council"], "year": 1939, "modifiers": {"civBuild": 0.02}, "reward": {"civ": 1, "infra": 1}, "text": "Oil is found at Lobato in Bahia, opening a new energy source.", "icon": "f-gears"},
    {"id": "bra_ind_arsenal", "name": "The Rio Navy Arsenal", "days": 70, "x": 29, "y": 6, "branch": "industry", "requires": ["bra_ind_lobato"], "year": 1939, "modifiers": {"milBuild": 0.04}, "reward": {"mil": 2}, "text": "The Navy Arsenal in Rio builds destroyers for the Brazilian fleet.", "icon": "f-ship"},
    {"id": "bra_ind_galeao", "name": "The Galeão Air Factory", "days": 70, "x": 28, "y": 7, "branch": "industry", "requires": ["bra_ind_arsenal"], "year": 1940, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1, "tech": ["art_1"]}, "text": "The Galeão naval aircraft factory in Rio begins building trainer aircraft under licence, the start of a Brazilian aircraft industry.", "icon": "f-gears"},
    {"id": "bra_ind_light", "name": "The Light Hydro Plants", "days": 70, "x": 29, "y": 8, "branch": "industry", "requires": ["bra_ind_galeao"], "year": 1941, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "The Light company expands its hydroelectric plants near São Paulo, raising power for the city's factories.", "icon": "f-star"}
  ],
};
