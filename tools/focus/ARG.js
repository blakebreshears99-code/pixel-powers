'use strict';

// ARG focus tree (generated from tree-ARG.fixed2.json).
module.exports = {
  tag: "ARG",
  focuses: [
    {
      id: "arg_pre_war", name: "The Neutral Republic", days: 70, x: 8, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02, manpowerRate: 0.01 },
      text: "Argentina enters the 1930s as a wealthy agricultural republic, with a strong centre state, a large merchant fleet and a population that has grown in confidence after the great depression of the 1930s. The country is rich in beef and grain, and isolated in a continent that is still largely at peace."
    },
    {
      id: "arg_agriculture", name: "The Agricultural Economy", days: 70, x: 0, y: 1, branch: "economy", path: "economy",
      icon: "f-wheat",
      requires: ["arg_pre_war"],
      year: 1936,
      modifiers: { civOutput: 0.03, ppPerDay: 0.02 },
      text: "Argentina is the world's leading exporter of beef and grain, and the pampas are the centre of the economy. The harvests of the south and the livestock of the plains make the country one of the wealthiest in Latin America."
    },
    {
      id: "arg_army", name: "The Argentine Army", days: 70, x: 4, y: 1, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["arg_pre_war"],
      year: 1937,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The army is rebuilt and professionalised, with new barracks, new rifles and an officer corps that is trained to the high standards of the post-revolutionary state."
    },
    {
      id: "arg_industry", name: "Industrialisation", days: 70, x: 12, y: 1, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["arg_agriculture"],
      year: 1937,
      modifiers: { civOutput: 0.03, milOutput: 0.01 },
      text: "Factories for steel, cement and light industry are built in Buenos Aires and the industrial cities, beginning a long process of industrialisation that will make Argentina one of the more industrialised nations in the south."
    },
    {
      id: "arg_oil", name: "The Oil Economy", days: 70, x: 0, y: 2, branch: "economy", path: "economy",
      icon: "f-oil",
      requires: ["arg_agriculture"],
      year: 1938,
      modifiers: { civOutput: 0.02, ppPerDay: 0.02 },
      text: "Oil is Argentina's growing export and the state's great lever. The foreign companies that have run the fields for a generation now find themselves at the centre of a political struggle that will reshape the economy."
    },
    {
      id: "arg_military_modern", name: "Modernise the Forces", days: 70, x: 4, y: 2, branch: "army", path: "army",
      icon: "f-tank",
      requires: ["arg_army"],
      year: 1938,
      modifiers: { milOutput: 0.02, trainingTime: -0.02 },
      text: "The army buys new equipment, trains its officers and builds depots across the country, preparing for a war that everyone believes is still a long way off."
    },
    {
      id: "arg_coast", name: "Defend the Coast", days: 70, x: 10, y: 2, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["arg_army"],
      year: 1938,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "Fortifications and observation posts are built along the long coastline, protecting the ports of Buenos Aires and the Río de la Plata from the sea."
    },
    {
      id: "arg_neutrality", name: "Neutrality", days: 70, x: 8, y: 2, branch: "political", path: "political",
      actions: [{ type: "event", target: "self", event: "arg_ev_break_relations" }],
      icon: "f-dove",
      requires: ["arg_pre_war"],
      year: 1939,
      modifiers: { stability: 0.03 },
      text: "Argentina keeps its distance from the war in Europe, trading with all sides and refusing to take a side, while the agricultural trade with the United States grows larger and larger."
    },
    {
      id: "arg_railways", name: "The Railway Network", days: 70, x: 14, y: 2, branch: "industry", path: "industry",
      icon: "f-rail",
      requires: ["arg_industry"],
      year: 1939,
      modifiers: { ppPerDay: 0.03, civOutput: 0.02 },
      text: "Railways are built through the interior, linking the pampas to the ports and the mines to the cities, making it possible to move goods and troops across the vast country."
    },
    {
      id: "arg_education", name: "Schools and Universities", days: 70, x: 4, y: 3, branch: "political", path: "political",
      icon: "f-book",
      requires: ["arg_pre_war"],
      year: 1939,
      modifiers: { popGrowth: 0.01, stability: 0.02 },
      text: "The state builds schools and universities, creating a class of educated Argentines who will shape the politics and the economy of the next generation."
    },
    {
      id: "arg_crisis", name: "The Agricultural Crisis", days: 70, x: 0, y: 3, branch: "economy", path: "economy",
      icon: "f-coin",
      requires: ["arg_agriculture"],
      year: 1940,
      modifiers: { civOutput: -0.02, stability: -0.02 },
      text: "The price of grain and beef falls and the harvest is in short supply, straining the economy and the government. The state steps in to stabilise the market, but the problem is only a symptom of a larger crisis."
    },
    {
      id: "arg_american_aid", name: "Relations with the United States", days: 70, x: 2, y: 3, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["arg_neutrality"],
      year: 1940,
      modifiers: { ppPerDay: 0.03, civOutput: 0.02 },
      text: "The United States offers loans and technical assistance to Argentina in exchange for continued cooperation, and the country accepts, knowing that the alliance will only strengthen in the years to come."
    },
    {
      id: "arg_mil_expansion", name: "Expand the Army", days: 70, x: 8, y: 3, branch: "army", path: "army",
      icon: "f-soldier",
      requires: ["arg_military_modern"],
      year: 1940,
      modifiers: { manpowerRate: 0.01, milOutput: 0.02 },
      text: "The army continues to grow, with new regiments, new weapons and a more professional officer corps. The officers begin to talk openly of Argentina's place in the war."
    },
    {
      id: "arg_steel", name: "The Steel Industry", days: 70, x: 12, y: 3, branch: "economy", path: "economy",
      icon: "f-steel",
      requires: ["arg_industry"],
      year: 1941,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "The first steel mills are built, and Argentina begins to produce its own steel. This is a major step toward industrial self-sufficiency, and it is the basis for a modern armed forces."
    },
    {
      id: "arg_shift", name: "The Shift in Policy", days: 70, x: 6, y: 4, branch: "diplomacy", path: "diplomacy",
      actions: [{ type: "event", target: "self", event: "arg_ev_rio_conference" }],
      icon: "f-handshake",
      requires: ["arg_neutrality"],
      year: 1942,
      modifiers: { stability: 0.02, ppPerDay: 0.02 },
      text: "With the war deepening, Argentina begins to move closer to the Allies, trading more with them and less with the Axis, while the government debates the question of taking a side."
    },
    {
      id: "arg_coup", name: "The 1943 Coup", days: 70, x: 10, y: 4, branch: "political", path: "political",
      icon: "f-crown",
      requires: ["arg_mil_expansion"],
      year: 1943,
      modifiers: { stability: -0.02, manpowerRate: 0.01 },
      text: "On 4 June 1943 the army overthrows President Ramón Castillo. Nationalist officers of the GOU lodge, among them Colonel Juan Perón, begin a period of military rule."
    },
    {
      id: "arg_war_economy", name: "The War Economy", days: 70, x: 14, y: 4, branch: "economy", path: "economy",
      actions: [{ type: "event", target: "self", event: "arg_ev_break_relations" }],
      icon: "f-factory",
      requires: ["arg_shift"],
      year: 1943,
      modifiers: { milOutput: 0.03, civOutput: -0.02, ppPerDay: 0.02 },
      text: "The economy is reorganised for the war. Factories run on full shift, resources are directed to the front, and the population lives under the shadow of the war effort."
    },
    {
      id: "arg_expeditionary_force", name: "The Army in Power", days: 70, x: 4, y: 5, branch: "army", path: "army",
      icon: "f-swords",
      requires: ["arg_mil_expansion"],
      year: 1943,
      modifiers: { manpowerRate: 0.02, trainingTime: -0.02, milOutput: 0.02 },
      text: "The military government enlarges the army and its arms works, keeping Argentina out of the fighting while it builds strength at home."
    },
    {
      id: "arg_home_front", name: "The Home Front", days: 70, x: 2, y: 5, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["arg_war_economy"],
      year: 1943,
      modifiers: { civOutput: 0.02, popGrowth: -0.01 },
      text: "The home front is organised under the war, with rationing, civil defence and a population that lives under the shadow of the war and the long hours of the factories."
    },
    {
      id: "arg_declaration_of_war", name: "Declaration of War", days: 35, x: 8, y: 5, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["arg_shift"],
      year: 1945,
      modifiers: { stability: 0.03, milOutput: 0.03 },
      text: "On 27 March 1945, with the war nearly over, President Edelmiro Farrell declares war on Germany and Japan."
    },
    {
      id: "arg_air_defence", name: "Air Defence", days: 70, x: 12, y: 5, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["arg_army"],
      year: 1944,
      modifiers: { researchSpeed: 0.02, milOutput: 0.02 },
      text: "Anti-air guns and radar are built along the coast and the cities to protect against the growing air raids and the possibility of an Axis attack from the sea."
    },
    {
      id: "arg_navy", name: "The Argentine Navy", days: 70, x: 0, y: 5, branch: "military", path: "military",
      icon: "f-ship",
      requires: ["arg_coast"],
      year: 1944,
      modifiers: { milOutput: 0.02 },
      text: "The navy is modernised with new cruisers and destroyers, and the ports of Buenos Aires and the Río de la Plata become centres of a maritime force that will escort the agricultural trade and the war convoys."
    },
    {
      id: "arg_allied_victory", name: "The Allied Victory", days: 70, x: 10, y: 6, branch: "diplomacy", path: "diplomacy",
      actions: [{ type: "event", target: "self", event: "arg_ev_seventeenth_october" }],
      icon: "f-dove",
      requires: ["arg_declaration_of_war"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "With the Axis defeated in Europe, the pressure on Argentina eases, and the country turns its attention to the post-war order and its place in the new world."
    },
    {
      id: "arg_election", name: "The 1945 Election", days: 70, x: 6, y: 6, branch: "political", path: "political",
      icon: "f-ballot",
      requires: ["arg_allied_victory"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "Freed after the mass rally of 17 October 1945, Perón runs for president and wins the February 1946 election. The military steps back, and the country returns to civilian rule."
    },
    {
      id: "arg_rebuild", name: "Rebuild Argentina", days: 70, x: 14, y: 6, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["arg_allied_victory"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war, Argentina turns to rebuilding the ports, railways and cities, preparing for a long recovery and a new era as a major power in South America."
    },

    // Cold War branch (1946-1955)
    {
      id: "arg_coldwar_settlement", name: "The Postwar Settlement", days: 70, x: 16, y: 8, branch: "political",
      icon: "f-flag", requiresAny: ["arg_oil","arg_railways","arg_education","arg_crisis","arg_american_aid","arg_steel","arg_coup","arg_expeditionary_force","arg_home_front","arg_air_defence","arg_navy","arg_election","arg_rebuild"], year: 1946,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "With the war in the west settled and the coast secure, the republic lays out the plan for the postwar years, weighing its place in the new world order against the long tradition of the river trade and the oil that lies beneath the pampas.",
    },
    {
      id: "arg_peron_presidency", name: "The Peron Presidency", days: 70, x: 8, y: 8, branch: "political",
      icon: "f-flag", year: 1946,
      modifiers: {"stability":0.02,"ppPerDay":0.01},
      text: "The president, having won the election by a landslide, returns to power with the support of the workers and the farmers, and the government of the republic takes up the task of rebuilding the nation and choosing its place in the new world order.",
    },
    {
      id: "arg_interamerican_council", name: "The Inter-American Council", days: 70, x: 0, y: 9, branch: "diplomacy",
      icon: "f-handshake", requiresAny: ["arg_coldwar_settlement","arg_peron_presidency"], year: 1946,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The ministers of the western hemisphere meet in Washington to discuss the new world order, with Argentina speaking with the weight of the south and her river trade, and the councils settle their disputes through negotiation.",
    },
    {
      id: "arg_hemispheric_defence", name: "Hemispheric Defence", days: 70, x: 0, y: 10, branch: "diplomacy",
      icon: "f-handshake", requires: ["arg_interamerican_council"], year: 1948,
      modifiers: {"stability":0.01,"milOutput":0.01},
      text: "The armies of the hemisphere commit to the defence of the shared border, and the bases of the southern states are opened to joint exercises, binding Argentina to the security of the whole western hemisphere.",
    },
    {
      id: "arg_five_year_plan", name: "The Five-Year Plan", days: 70, x: 4, y: 9, branch: "economy",
      icon: "f-factory", requiresAny: ["arg_coldwar_settlement","arg_peron_presidency"], year: 1946,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The government sets out the plan for the first five years of the new order, and the engineers and the planners of the country are put to work on the works that will build the nation, from the rail to the port.",
    },
    {
      id: "arg_railway_nationalisation", name: "The Railway Nationalisation", days: 70, x: 4, y: 10, branch: "economy",
      icon: "f-rail", requires: ["arg_five_year_plan"], year: 1947,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The government takes up the railways of the country, and the lines of the north and the ports of the south are brought under the control of the state, so that the wealth of the nation stays within the country.",
    },
    {
      id: "arg_industrialisation", name: "The Industrialisation", days: 70, x: 4, y: 11, branch: "economy",
      icon: "f-factory", requires: ["arg_railway_nationalisation"], year: 1948,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The factories of the republic are opened to the new manufacture, and the workers of the south are trained on the lines that will make Argentina self-reliant in the goods the old powers once supplied.",
    },
    {
      id: "arg_peron_policy", name: "The Peron Policy", days: 70, x: 8, y: 9, branch: "political",
      icon: "f-flag", requiresAny: ["arg_coldwar_settlement","arg_peron_presidency"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The president sets out the policy of the nation, with the rights of the worker and the power of the state, and the workers and the farmers of the country rally behind the government for the long postwar years.",
    },
    {
      id: "arg_labor_rights", name: "The Labor Rights", days: 70, x: 8, y: 10, branch: "political",
      icon: "f-flag", requires: ["arg_peron_policy"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The government extends the rights of the worker, with the eight-hour day, the minimum wage, and the pension for the old, and the factories of the south are bound to the welfare of the nation.",
    },
    {
      id: "arg_peron_continues", name: "Peron Continues", days: 70, x: 10, y: 11, branch: "political",
      icon: "f-flag", requires: ["arg_labor_rights"], excludes: ["arg_military_coup"], year: 1949,
      modifiers: {"stability":0.02,"ppPerDay":0.01},
      text: "The president holds on to power, and the workers and the farmers of the country rally behind him for the long postwar years, so that the government of the republic is carried by the hand of the leader.",
    },
    {
      id: "arg_military_coup", name: "The Revolution of Liberation", days: 70, x: 14, y: 11, branch: "political",
      icon: "f-flag", requires: ["arg_labor_rights"], excludes: ["arg_peron_continues"], year: 1949,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The military takes up the lead of the nation, and the president is forced to step down from power, so that the government of the republic is carried by the hand of the generals.",
    },
    {
      id: "arg_army_reform", name: "Army Reform", days: 70, x: 12, y: 9, branch: "army",
      icon: "f-soldier", requiresAny: ["arg_coldwar_settlement","arg_peron_presidency"], year: 1946,
      modifiers: {"milOutput":0.01,"trainingTime":-0.01},
      text: "The American arms and training teams arrive in the capital, and the army is equipped with modern rifles and jeeps, replacing the war-worn weapons of the long campaign in the north with the new equipment of the postwar world.",
    },
    {
      id: "arg_military_academy", name: "The Military Academy", days: 70, x: 12, y: 10, branch: "army",
      icon: "f-soldier", requires: ["arg_army_reform"], year: 1948,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The officers of the republic are gathered at the academy to learn the new ways of war, and the soldiers of the border are trained to guard the long frontier against the northern powers.",
    },
    {
      id: "arg_military_industrial", name: "The Military Industry", days: 70, x: 12, y: 11, branch: "army",
      icon: "f-soldier", requires: ["arg_military_academy"], year: 1949,
      modifiers: {"milBuild":0.01,"stability":0.01},
      text: "The arsenals of the republic are opened to the new manufacture, and the guns and the tanks of the army are made within the country, so that the army is no longer dependent on the imports of the old powers.",
    },
    {
      id: "arg_air_force_rebuild", name: "The Air Force Rebuild", days: 70, x: 16, y: 9, branch: "air",
      icon: "f-airplane", requiresAny: ["arg_coldwar_settlement","arg_peron_presidency"], year: 1946,
      modifiers: {"milBuild":0.01,"trainingTime":-0.01},
      text: "The airfields of the war are reopened, and the air force is equipped with American trainers and transport planes, and the pilots who flew the long campaign now train the next generation at home.",
    },
    {
      id: "arg_jet_program", name: "The Jet Program", days: 70, x: 16, y: 10, branch: "air",
      icon: "f-airplane", requires: ["arg_air_force_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"researchSpeed":0.01},
      text: "The best pilots of the air force fly west to learn the new jet aircraft, and the country's airfields are fitted with the new hangars and the long runways that the jets will need.",
    },
    {
      id: "arg_air_watch", name: "The Air Defence", days: 70, x: 16, y: 11, branch: "air",
      icon: "f-radar", requires: ["arg_jet_program"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The radar of the republic is spread across the borders of the country, so that the fleet of the western hemisphere is never left without an eye on the sky, and the air fields of the north are guarded by the new gun batteries.",
    },
      {
      id: "arg_iapi_monopoly", name: "IAPI Grain and Export Board", days: 70, x: 5, y: 9, branch: "economy",
      icon: "f-coin", requires: ["arg_five_year_plan"], year: 1947,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The state foreign trade institute centralizes agricultural exports, directing export earnings into urban industries.",
    },
    {
      id: "arg_somisa_steel", name: "SOMISA San Nicolás Steel Plant", days: 70, x: 5, y: 10, branch: "economy",
      icon: "f-steel", requires: ["arg_iapi_monopoly"], year: 1948,
      modifiers: {"civOutput":0.01,"milBuild":0.01},
      text: "A modern integrated steel complex on the Paraná River supplies steel plates for national shipyards and railcars.",
    },
    {
      id: "arg_gas_del_estado", name: "Comodoro Rivadavia Pipeline", days: 70, x: 5, y: 11, branch: "economy",
      icon: "f-oil", requires: ["arg_somisa_steel"], year: 1949,
      modifiers: {"civBuild":0.01,"civOutput":0.01},
      text: "A 1,600 km natural gas pipeline connects Patagonian oilfields to Buenos Aires, fueling heavy industry and homes.",
    },
    {
      id: "arg_eva_peron_foundation", name: "Eva Perón Social Foundation", days: 70, x: 9, y: 9, branch: "political",
      icon: "f-house", requires: ["arg_peron_policy"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "Social programs distribute medical aid, housing, and educational assistance to working-class families.",
    },
    {
      id: "arg_womens_suffrage", name: "Universal Suffrage Law", days: 70, x: 9, y: 10, branch: "political",
      icon: "f-ballot", requires: ["arg_eva_peron_foundation"], year: 1948,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "Passing the female suffrage bill enfranchises millions of new voters, vastly broadening democratic participation.",
    },
    {
      id: "arg_constitution_1949", name: "The 1949 Justicialist Constitution", days: 70, x: 9, y: 11, branch: "political",
      icon: "f-crown", requires: ["arg_womens_suffrage"], year: 1949,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "Constitutional reform enshrines labour rights, state ownership of natural resources, and presidential reelection.",
    },
    {
      id: "arg_dinfia_fma_pulqui", name: "FMA I.Ae. 27 Pulqui I Jet", days: 70, x: 17, y: 9, branch: "air",
      icon: "f-airplane", requires: ["arg_air_force_rebuild"], year: 1947,
      modifiers: {"researchSpeed":0.01,"milOutput":0.01},
      text: "The Córdoba military aircraft factory tests Latin America’s first indigenous jet fighter with European designers.",
    },
    {
      id: "arg_el_palomar_airbase", name: "VII Air Brigade Upgrades", days: 70, x: 17, y: 10, branch: "air",
      icon: "f-radar", requires: ["arg_dinfia_fma_pulqui"], year: 1948,
      modifiers: {"milBuild":0.01,"milBuild":0.01},
      text: "Airbase infrastructure outside Buenos Aires expands to support high-speed interceptor and tactical transport wings.",
    },
    {
      id: "arg_astillero_rio_santiago", name: "Río Santiago Shipyards", days: 70, x: 1, y: 9, branch: "navy",
      icon: "f-ship", requires: ["arg_interamerican_council"], year: 1948,
      modifiers: {"milBuild":0.01,"milBuild":0.01},
      text: "Naval engineering works at Ensenada build naval auxiliary transports and refit cruisers for South Atlantic duties.",
    },
    {
      id: "arg_mar_del_plata_submarines", name: "Mar del Plata Submarine Base", days: 70, x: 1, y: 10, branch: "navy",
      icon: "f-sub", requires: ["arg_astillero_rio_santiago"], year: 1949,
      modifiers: {"milOutput":0.01,"milOutput":0.01},
      text: "Submarine maintenance workshops and torpedo testing facilities enhance deep-water surveillance of Drake Passage.",
    },
    {"id": "arg_political_crossroads", "name": "The January 1936 General Strike", "days": 35, "x": 22, "y": 1, "branch": "political", "requires": ["arg_pre_war"], "year": 1936, "modifiers": {"stability": -0.02}, "reward": {"civ": 1}, "text": "The January 1936 general strike in Buenos Aires paralyzes the capital; the state must choose between managed compromise, open reform, or authoritarian direction.", "icon": "f-fist"},
    {"id": "arg_conc_first", "name": "The Concordancia Holds", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["arg_political_crossroads"], "excludes": ["arg_dem_first", "arg_fasc_first", "arg_comm_first"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Justo's conservative Concordancia keeps the Radicals out of power and order in the capital after the general strike.", "icon": "f-flag"},
    {"id": "arg_conc_second", "name": "The Patriotic Fraud Campaign", "days": 35, "x": 18, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["arg_conc_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Managed patriotic fraud elections favor the incumbent coalition; the opposition is sidelined while provincial loyalties are bought off.", "icon": "f-flag"},
    {"id": "arg_conc_third", "name": "Ortiz in the Palace", "days": 35, "x": 19, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["arg_conc_second"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "Roberto Ortiz's 1938 election holds the Concordancia together; the armed forces and the provinces remain loyal.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "arg_ev_ortiz_annuls"}]},
    {"id": "arg_conc_final", "name": "Castillo and Neutrality", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["arg_conc_third"], "year": 1940, "modifiers": {"stability": 0.02}, "reward": {"ideology": "nonaligned", "spirit": {"id": "arg_spirit_nonaligned", "name": "The Neutral Pact", "text": "A neutral president keeps trading with both sides while the Concordancia holds together.", "modifiers": {"stability": 0.03}}}, "text": "Ramón Castillo, acting president from 1940, keeps Argentina neutral in the war, trading with both sides while holding the Concordancia together.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "arg_ev_graf_spee"}]},
    {"id": "arg_dem_first", "name": "Alvear's List Rises", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "democratic", "requires": ["arg_political_crossroads"], "excludes": ["arg_conc_first", "arg_fasc_first", "arg_comm_first"], "year": 1937, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "Marcelo T. de Alvear's Radical Civic Union organizes urban voters and demands honest ballots and an end to electoral fraud.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "arg_ev_radical_vote"}]},
    {"id": "arg_dem_second", "name": "The Clean Election", "days": 35, "x": 20, "y": 3, "branch": "political", "path": "democratic", "requires": ["arg_dem_first"], "year": 1938, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "The Radical list pushes clean elections; municipal and provincial councils flip to reformist hands.", "icon": "f-ballot"},
    {"id": "arg_dem_third", "name": "The Reformist Legislature", "days": 35, "x": 21, "y": 4, "branch": "political", "path": "democratic", "requires": ["arg_dem_second"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "A reformist legislative agenda wins over workers and small farmers; the regime moves toward a Radical government.", "icon": "f-ballot"},
    {"id": "arg_dem_final", "name": "The Radical Parliament", "days": 70, "x": 21, "y": 5, "branch": "political", "path": "democratic", "requires": ["arg_dem_third"], "year": 1940, "modifiers": {"stability": 0.03}, "reward": {"ideology": "democratic", "spirit": {"id": "arg_spirit_democratic", "name": "The Civic Spirit", "text": "Clean ballots and expanded suffrage let a democratic parliament govern the Republic in the war years.", "modifiers": {"stability": 0.03, "ppPerDay": 0.02}}}, "text": "A Radical government takes office; clean ballots, expanded suffrage and a democratic parliament govern the Republic in the war years.", "icon": "f-ballot"},
    {"id": "arg_fasc_first", "name": "Fresco's Province", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "fascist", "requires": ["arg_political_crossroads"], "excludes": ["arg_conc_first", "arg_dem_first", "arg_comm_first"], "year": 1936, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Manuel Fresco admires Mussolini as governor of Buenos Aires province; nationalist youth groups multiply in the provincial capitals.", "icon": "f-fist"},
    {"id": "arg_fasc_second", "name": "The Alliance of Nationalist Youth", "days": 35, "x": 23, "y": 3, "branch": "political", "path": "fascist", "requires": ["arg_fasc_first"], "year": 1937, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "The Alliance of Nationalist Youth organizes workers and students; nationalist propaganda reaches the army's younger officers.", "icon": "f-fist"},
    {"id": "arg_fasc_third", "name": "The Nationalist Officer Corps", "days": 35, "x": 24, "y": 4, "branch": "political", "path": "fascist", "requires": ["arg_fasc_second"], "year": 1938, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 1}, "text": "Nationalist officers build a corporatist bloc inside the army, closer to Italy and Germany than to the Radicals.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "arg_ev_officers_lodge"}]},
    {"id": "arg_fasc_final", "name": "The Corporatist State", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "fascist", "requires": ["arg_fasc_third"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"ideology": "fascist", "spirit": {"id": "arg_spirit_fascist", "name": "The National Will", "text": "Nationalist authority shapes a corporatist state aligned with Italy and Germany.", "modifiers": {"milOutput": 0.03, "ppPerDay": 0.02}}}, "text": "A corporatist state takes shape under nationalist authority, aligned with Italy and Germany in the war years.", "icon": "f-fist"},
    {"id": "arg_comm_first", "name": "The Party in the Factories", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "communist", "requires": ["arg_political_crossroads"], "excludes": ["arg_conc_first", "arg_dem_first", "arg_fasc_first"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1}, "text": "Victorio Codovilla and Rodolfo Ghioldi's Communist Party, outlawed and harassed, builds cells in the industrial districts of Buenos Aires.", "icon": "f-star"},
    {"id": "arg_comm_second", "name": "The Construction Federation", "days": 35, "x": 25, "y": 3, "branch": "political", "path": "communist", "requires": ["arg_comm_first"], "year": 1938, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1}, "text": "Building on the 1935-36 construction strike, communists lead the new national federation of construction workers and win other unions.", "icon": "f-star"},
    {"id": "arg_comm_third", "name": "The Popular Front", "days": 35, "x": 26, "y": 4, "branch": "political", "path": "communist", "requires": ["arg_comm_second"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "A popular front of workers, Radicals and leftists forms; it pushes parliamentary reforms and labor legislation.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "arg_ev_popular_front"}]},
    {"id": "arg_comm_final", "name": "The Workers' Government", "days": 70, "x": 26, "y": 5, "branch": "political", "path": "communist", "requires": ["arg_comm_third"], "year": 1940, "modifiers": {"civOutput": 0.03}, "reward": {"ideology": "communist", "spirit": {"id": "arg_spirit_communist", "name": "The Popular Resolve", "text": "A workers' government lets the popular front consolidate and direct the Republic.", "modifiers": {"civOutput": 0.03, "ppPerDay": 0.02}}}, "text": "A workers' government takes office; the popular front consolidates and directs the Republic in the war years.", "icon": "f-star"},
    {"id": "arg_ind_ypf", "name": "YPF Expansion", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["arg_pre_war"], "year": 1936, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1, "tech": ["synth_fuel"]}, "text": "YPF, the state oil company founded in 1922, expands drilling and refining capacity at its La Plata refinery.", "icon": "f-gears"},
    {"id": "arg_ind_grain", "name": "The National Grain Board", "days": 35, "x": 29, "y": 2, "branch": "industry", "requires": ["arg_ind_ypf"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "The National Grain Board coordinates grain collection and export; the pampa harvests are brought to market.", "icon": "f-gears"},
    {"id": "arg_ind_meat", "name": "The Meat-Packing Plants", "days": 35, "x": 28, "y": 3, "branch": "industry", "requires": ["arg_ind_grain"], "year": 1938, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Buenos Aires meat-packing plants scale up slaughter and export; Argentine beef reaches European markets.", "icon": "f-gears", "actions": [{"type": "event", "target": "self", "event": "arg_ev_beef_treaty"}]},
    {"id": "arg_ind_highways", "name": "The Highway Directorate", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["arg_ind_meat"], "year": 1939, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "The National Highway Directorate lays paved roads linking the ports, capitals and rail hubs.", "icon": "f-rail"},
    {"id": "arg_ind_rio_tercero", "name": "Río Tercero", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["arg_ind_highways"], "year": 1940, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2, "tech": ["tools_1"]}, "text": "The Río Tercero military factory of 1937 operates and expands; it produces arms for the armed forces.", "icon": "f-factory"},
    {"id": "arg_ind_air", "name": "The Córdoba Aircraft Factory", "days": 35, "x": 29, "y": 6, "branch": "industry", "requires": ["arg_ind_rio_tercero"], "year": 1941, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2, "tech": ["tools_1"]}, "text": "The Military Aircraft Factory at Córdoba builds planes for the air force.", "icon": "f-factory"},
    {"id": "arg_ind_textile", "name": "Buenos Aires Textiles", "days": 35, "x": 28, "y": 7, "branch": "industry", "requires": ["arg_ind_air"], "year": 1941, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2, "tech": ["construction_1"]}, "text": "Buenos Aires textile mills expand weaving and dyeing; cloth output rises for domestic demand.", "icon": "f-factory"},
    {"id": "arg_ind_dir", "name": "The Military Factories Directorate", "days": 70, "x": 29, "y": 8, "branch": "industry", "requires": ["arg_ind_textile"], "year": 1941, "modifiers": {"milBuild": 0.04}, "reward": {"mil": 3}, "text": "The General Directorate of Military Factories of 1941 centralizes state arms production across the country.", "icon": "f-factory"}
  ],
};
