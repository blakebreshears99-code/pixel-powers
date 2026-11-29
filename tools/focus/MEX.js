'use strict';

// MEX focus tree (generated from tree-MEX.fixed2.json).
module.exports = {
  tag: "MEX",
  focuses: [
    {
      id: "mex_pre_war", name: "The Post-Revolutionary State", days: 70, x: 8, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02, manpowerRate: 0.01 },
      text: "Mexico enters the 1930s as the heir of the Revolution, a country with a strong centre state, a new constitution and a large public sector. The government is wealthy, the people ambitious, and the country's relationship with the United States both intimate and contested."
    },
    {
      id: "mex_oil", name: "The Oil Economy", days: 70, x: 0, y: 1, branch: "economy", path: "economy",
      icon: "f-oil",
      requires: ["mex_pre_war"],
      year: 1936,
      modifiers: { civOutput: 0.03, ppPerDay: 0.02 },
      text: "Oil is Mexico's great export and the state's great lever. The foreign companies that have run the fields for a generation now find themselves at the centre of a political struggle that will reshape the economy and the country's place in the world."
    },
    {
      id: "mex_army", name: "The Mexican Army", days: 70, x: 4, y: 1, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["mex_pre_war"],
      year: 1937,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The army is rebuilt and professionalised, with new barracks, new rifles and an officer corps that is trained to the high standards of the post-revolutionary state."
    },
    {
      id: "mex_industry", name: "Industrialisation", days: 70, x: 12, y: 1, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["mex_oil"],
      year: 1937,
      modifiers: { civOutput: 0.03, milOutput: 0.01 },
      text: "Factories for steel, cement and light industry are built in Mexico City and the industrial cities, beginning a long process of industrialisation that will make Mexico one of the more industrialised nations in the region."
    },
    {
      id: "mex_oil_nationalization", name: "The Oil Nationalisation", days: 70, x: 0, y: 2, branch: "economy", path: "economy",
      actions: [{ type: "event", target: "self", event: "mex_ev_expropriation" }],
      icon: "f-oil",
      requires: ["mex_oil"],
      year: 1938,
      modifiers: { civOutput: 0.02, ppPerDay: 0.02, stability: 0.02 },
      text: "In 1938 the state takes control of the oil fields, ending the era of the foreign companies. The decision is a source of national pride and of deep resentment from abroad, and it defines Mexico's economic policy for decades."
    },
    {
      id: "mex_military_modern", name: "Modernise the Forces", days: 70, x: 4, y: 2, branch: "army", path: "army",
      icon: "f-tank",
      requires: ["mex_army"],
      year: 1938,
      modifiers: { milOutput: 0.02, trainingTime: -0.02 },
      text: "The army buys new equipment, trains its officers and builds depots across the country, preparing for a war that everyone believes is still a long way off."
    },
    {
      id: "mex_coast", name: "Defend the Coast", days: 70, x: 10, y: 2, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["mex_army"],
      year: 1938,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "Fortifications and observation posts are built along the long coastline, protecting the ports of Veracruz and Tampico from the sea and from the growing submarine threat."
    },
    {
      id: "mex_neutrality", name: "Neutrality", days: 70, x: 8, y: 2, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["mex_pre_war"],
      year: 1939,
      modifiers: { stability: 0.03 },
      text: "Mexico keeps its distance from the war in Europe, trading with all sides and refusing to take a side, while the oil trade with the United States grows larger and larger."
    },
    {
      id: "mex_railways", name: "The Railway Network", days: 70, x: 14, y: 2, branch: "industry", path: "industry",
      icon: "f-rail",
      requires: ["mex_industry"],
      year: 1939,
      modifiers: { ppPerDay: 0.03, civOutput: 0.02 },
      text: "Railways are built through the interior, linking the oil fields to the ports and the mines to the cities, making it possible to move goods and troops across the vast country."
    },
    {
      id: "mex_education", name: "Schools and Universities", days: 70, x: 4, y: 3, branch: "political", path: "political",
      icon: "f-book",
      requires: ["mex_pre_war"],
      year: 1939,
      modifiers: { popGrowth: 0.01, stability: 0.02 },
      text: "The state builds schools and universities, creating a class of educated Mexicans who will shape the politics and the economy of the next generation."
    },
    {
      id: "mex_oil_embargo", name: "The Embargo", days: 70, x: 0, y: 3, branch: "economy", path: "economy",
      actions: [{ type: "event", target: "self", event: "mex_ev_barter_oil" }],
      icon: "f-coin",
      requires: ["mex_oil_nationalization"],
      year: 1940,
      modifiers: { civOutput: -0.02, stability: -0.02 },
      text: "The foreign powers respond to the nationalisation with an embargo and with economic pressure, straining the economy and the government. The state steps in to stabilise the market, but the problem is only a symptom of a larger crisis."
    },
    {
      id: "mex_american_aid", name: "American Aid", days: 70, x: 2, y: 3, branch: "diplomacy", path: "diplomacy",
      actions: [{ type: "event", target: "self", event: "mex_ev_global_settlement" }],
      icon: "f-handshake",
      requires: ["mex_oil_nationalization"],
      year: 1940,
      modifiers: { ppPerDay: 0.03, civOutput: 0.02 },
      text: "The United States offers loans and technical assistance to Mexico in exchange for continued cooperation, and the country accepts, knowing that the alliance will only strengthen in the years to come."
    },
    {
      id: "mex_mil_expansion", name: "Expand the Army", days: 70, x: 8, y: 3, branch: "army", path: "army",
      icon: "f-soldier",
      requires: ["mex_military_modern"],
      year: 1940,
      modifiers: { manpowerRate: 0.01, milOutput: 0.02 },
      text: "The army continues to grow, with new regiments, new weapons and a more professional officer corps. The officers begin to talk openly of Mexico's place in the war."
    },
    {
      id: "mex_steel", name: "The Steel Industry", days: 70, x: 12, y: 3, branch: "economy", path: "economy",
      icon: "f-steel",
      requires: ["mex_industry"],
      year: 1941,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "A new steel works at Monclova joins the old Monterrey foundry, and Mexico produces more of its own steel. This is a major step toward industrial self-sufficiency, and it is the basis for a modern armed forces."
    },
    {
      id: "mex_u_boat_attack", name: "The U-boat Attacks", days: 35, x: 6, y: 4, branch: "military", path: "military",
      actions: [{ type: "event", target: "self", event: "mex_ev_potrero" }],
      icon: "f-ship",
      requires: ["mex_neutrality"],
      year: 1942,
      modifiers: { stability: -0.03, manpowerRate: 0.02 },
      text: "In May 1942 German U-boats sink the Mexican tankers Potrero del Llano and Faja de Oro in the Gulf of Mexico, killing Mexican sailors. The attacks shatter the illusion of neutrality and force a national decision."
    },
    {
      id: "mex_declaration_of_war", name: "Declaration of War", days: 35, x: 10, y: 4, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["mex_u_boat_attack"],
      year: 1942,
      modifiers: { stability: 0.03, milOutput: 0.03 },
      text: "At the end of May 1942, President Ávila Camacho asks Congress to declare war on Germany, Italy and Japan, and it agrees. Mexico is now at war with the Axis, and the country will pay for it in blood and in oil."
    },
    {
      id: "mex_war_economy", name: "The War Economy", days: 70, x: 14, y: 4, branch: "economy", path: "economy",
      actions: [{ type: "event", target: "self", event: "mex_ev_braceros" }],
      icon: "f-factory",
      requires: ["mex_declaration_of_war"],
      year: 1942,
      modifiers: { milOutput: 0.03, civOutput: -0.02, ppPerDay: 0.02 },
      text: "The economy is reorganised for the war. Factories run on full shift, resources are directed to the front, and the population lives under the shadow of the war effort."
    },
    {
      id: "mex_lend_lease", name: "Lend-Lease", days: 70, x: 4, y: 5, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["mex_declaration_of_war"],
      year: 1943,
      modifiers: { milOutput: 0.03, ppPerDay: 0.02 },
      text: "Lend-Lease brings American aircraft, trucks and equipment, and parts of the army and air force begin to modernise."
    },
    {
      id: "mex_army_field", name: "The Army in the Field", days: 70, x: 8, y: 5, branch: "army", path: "army",
      actions: [{ type: "event", target: "self", event: "mex_ev_escuadron_201" }],
      icon: "f-swords",
      requires: ["mex_mil_expansion"],
      year: 1943,
      modifiers: { manpowerRate: 0.02, trainingTime: -0.02, milOutput: 0.02 },
      text: "Mexico's Escuadrón 201 trains in the United States and flies P-47s in the Philippines in 1945, a symbol of Mexico's commitment to the Allied cause."
    },
    {
      id: "mex_home_front", name: "The Home Front", days: 70, x: 2, y: 5, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["mex_war_economy"],
      year: 1943,
      modifiers: { civOutput: 0.02, popGrowth: -0.01 },
      text: "The home front is organised under the war, with rationing, civil defence and a population that lives under the shadow of the war and the long hours of the factories."
    },
    {
      id: "mex_oil_blockade", name: "The Oil Embargo", days: 70, x: 12, y: 5, branch: "economy", path: "economy",
      icon: "f-oil",
      requires: ["mex_war_economy"],
      year: 1944,
      modifiers: { civOutput: -0.02, ppPerDay: 0.02 },
      text: "The oil trade is disrupted by the embargo and war controls, and the country must find new ways to export its wealth and to fund the war effort."
    },
    {
      id: "mex_air_defence", name: "Air Defence", days: 70, x: 10, y: 5, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["mex_army"],
      year: 1944,
      modifiers: { researchSpeed: 0.02, milOutput: 0.02 },
      text: "Anti-air guns and radar are built along the coast and the cities to protect against the growing air raids and the possibility of an Axis attack from the sea."
    },
    {
      id: "mex_navy", name: "The Mexican Navy", days: 70, x: 0, y: 5, branch: "military", path: "military",
      icon: "f-ship",
      requires: ["mex_coast"],
      year: 1944,
      modifiers: { milOutput: 0.02 },
      text: "The small navy adds patrol ships and gunboats, and the ports of Veracruz and Tampico become centres of a coastal force that will escort the oil trade and the war convoys."
    },
    {
      id: "mex_allied_victory", name: "The Allied Victory", days: 70, x: 10, y: 6, branch: "diplomacy", path: "diplomacy",
      icon: "f-dove",
      requires: ["mex_declaration_of_war"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "With the Axis defeated in Europe and the Pacific, the pressure on Mexico eases, and the country turns its attention to the post-war order and its place in the new world."
    },
    {
      id: "mex_rebuild", name: "Rebuild Mexico", days: 70, x: 14, y: 6, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["mex_allied_victory"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war, Mexico turns to rebuilding the ports, railways and cities, preparing for a long recovery and a new era as a major power in Latin America."
    },
    {
      id: "mex_democracy", name: "The Democratic Continuation", days: 70, x: 6, y: 6, branch: "political", path: "political",
      icon: "f-ballot",
      requires: ["mex_allied_victory"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "The war ends, and the ruling party, renamed the PRI in 1946, keeps its hold through managed elections as the post-war era begins."
    },

    // Cold War branch (1946-1955)
    {
      id: "mex_coldwar_settlement", name: "The Postwar Settlement", days: 70, x: 16, y: 8, branch: "political",
      icon: "f-flag", requiresAny: ["mex_railways","mex_education","mex_oil_embargo","mex_american_aid","mex_steel","mex_lend_lease","mex_army_field","mex_home_front","mex_oil_blockade","mex_air_defence","mex_navy","mex_rebuild","mex_democracy"], year: 1946,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "With the war in the west settled and the coasts safe, the republic lays out the plan for the postwar years, weighing its place in the new world order against the long tradition of the shared border and the great oil that lies beneath the soil.",
    },
    {
      id: "mex_democratic_transition", name: "The Democratic Transition", days: 70, x: 8, y: 8, branch: "political",
      icon: "f-flag", year: 1946,
      modifiers: {"stability":0.02,"ppPerDay":0.01},
      text: "The old party order steps aside for a new generation of leaders, and the country chooses its direction in a free election, opening the door to the long postwar years ahead.",
    },
    {
      id: "mex_oas_council", name: "The Inter-American Council", days: 70, x: 0, y: 9, branch: "diplomacy",
      icon: "f-handshake", requiresAny: ["mex_coldwar_settlement","mex_democratic_transition"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The ministers of the western hemisphere gather in Washington to found a new council of nations, with Mexico speaking with the weight of her oil and her border, and the council settles its disputes through negotiation.",
    },
    {
      id: "mex_hemispheric_defence", name: "Hemispheric Defence", days: 70, x: 0, y: 10, branch: "diplomacy",
      icon: "f-handshake", requires: ["mex_oas_council"], year: 1948,
      modifiers: {"stability":0.01,"milOutput":0.01},
      text: "The armies of the hemisphere commit to the defence of the shared border, and the bases of the northern states are opened to joint exercises, binding Mexico to the security of the whole western hemisphere.",
    },
    {
      id: "mex_diplomatic_lobby", name: "The Diplomatic Lobby", days: 70, x: 0, y: 11, branch: "diplomacy",
      icon: "f-handshake", requires: ["mex_hemispheric_defence"], year: 1949,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The ambassadors of the republic move through the courts of the new world order, and the treaties of the southern states are settled with the north, so that Mexico's place in the hemisphere is never left to chance.",
    },
    {
      id: "mex_import_substitution", name: "Import Substitution", days: 70, x: 4, y: 9, branch: "economy",
      icon: "f-factory", requiresAny: ["mex_coldwar_settlement","mex_democratic_transition"], year: 1946,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The government takes up the craft of import substitution, turning the customs and the tariffs to the protection of the home factories, so that the country builds its own steel and its own cloth and is no longer bound to the old powers.",
    },
    {
      id: "mex_pemex_expansion", name: "The Growth of Pemex", days: 70, x: 4, y: 10, branch: "economy",
      icon: "f-oil", requires: ["mex_import_substitution"], year: 1947,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The state oil company takes up the drilling of the new wells, and the engineers of the republic are put to work on the petroleum that sleeps beneath the gulf, so that Mexico's wealth stays within the country.",
    },
    {
      id: "mex_mechanization", name: "The Mexican Miracle", days: 70, x: 4, y: 11, branch: "economy",
      icon: "f-factory", requires: ["mex_pemex_expansion"], year: 1948,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The economy of the republic begins to rise, and the factories of the south and the oil of the gulf draw in the capital of the nation, so that Mexico enters the long years of the postwar boom.",
    },
    {
      id: "mex_pri_founding", name: "The Founding of the PRI", days: 70, x: 8, y: 9, branch: "political",
      icon: "f-flag", requiresAny: ["mex_coldwar_settlement","mex_democratic_transition"], year: 1946,
      modifiers: {"stability":0.02,"ppPerDay":0.01},
      text: "The party of the revolution is reborn under a new name, and the men of the old movement and the men of the new order gather under one banner, so that the government of the republic is carried by a single hand.",
    },
    {
      id: "mex_pri_mobilization", name: "The Mobilization of the Party", days: 70, x: 8, y: 10, branch: "political",
      icon: "f-flag", requires: ["mex_pri_founding"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The party of the revolution spreads its branches through the cities and the towns, and the workers and the farmers of the country are brought under its banner, so that the government of the republic is carried by the whole of the people.",
    },
    {
      id: "mex_labor_laws", name: "The Labor Laws", days: 70, x: 8, y: 11, branch: "political",
      icon: "f-flag", requires: ["mex_pri_mobilization"], year: 1949,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The government extends the rights of the worker, with the eight-hour day, the minimum wage, and the union that is recognized by law, and the factories of the south are bound to the welfare of the nation.",
    },
    {
      id: "mex_army_reform", name: "Army Reform", days: 70, x: 12, y: 9, branch: "army",
      icon: "f-soldier", requiresAny: ["mex_coldwar_settlement","mex_democratic_transition"], year: 1946,
      modifiers: {"milOutput":0.01,"trainingTime":-0.01},
      text: "The American arms and training teams arrive in the capital, and the army is equipped with the modern rifles and jeeps, replacing the war-worn weapons of the long campaign with the new equipment of the postwar world.",
    },
    {
      id: "mex_military_academy", name: "The Military Academy", days: 70, x: 12, y: 10, branch: "army",
      icon: "f-soldier", requires: ["mex_army_reform"], year: 1948,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The officers of the republic are gathered at the academy to learn the new ways of war, and the soldiers of the border are trained to guard the long frontier against the northern powers.",
    },
    {
      id: "mex_military_industrial", name: "The Military Industry", days: 70, x: 12, y: 11, branch: "army",
      icon: "f-soldier", requires: ["mex_military_academy"], year: 1949,
      modifiers: {"milBuild":0.01,"stability":0.01},
      text: "The arsenals of the republic are opened to the new manufacture, and the guns and the tanks of the army are made within the country, so that the army is no longer dependent on the imports of the old powers.",
    },
    {
      id: "mex_air_force_rebuild", name: "The Air Force Rebuild", days: 70, x: 16, y: 9, branch: "air",
      icon: "f-airplane", requiresAny: ["mex_coldwar_settlement","mex_democratic_transition"], year: 1946,
      modifiers: {"milBuild":0.01,"trainingTime":-0.01},
      text: "The airfields of the war are reopened, and the air force is equipped with the American trainers and transport planes, and the pilots who flew the long campaign now train the next generation at home.",
    },
    {
      id: "mex_jet_program", name: "The Jet Program", days: 70, x: 16, y: 10, branch: "air",
      icon: "f-airplane", requires: ["mex_air_force_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"researchSpeed":0.01},
      text: "The best pilots of the air force fly west to learn the new jet aircraft, and the country's airfields are fitted with the new hangars and the long runways that the jets will need.",
    },
    {
      id: "mex_air_watch", name: "The Air Defence", days: 70, x: 16, y: 11, branch: "air",
      icon: "f-radar", requires: ["mex_jet_program"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The radar of the republic is spread across the borders of the country, so that the fleet of the western hemisphere is never left without an eye on the sky, and the air fields of the north are guarded by the new gun batteries.",
    },
      {
      id: "mex_aleman_industrialization", name: "The Alemán Administration", days: 70, x: 9, y: 9, branch: "political",
      icon: "f-ballot", requires: ["mex_pri_founding"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "Miguel Alemán Valdés inaugurates an era of civilian leadership, directing state finance toward heavy industry.",
    },
    {
      id: "mex_ciudad_universitaria", name: "Ciudad Universitaria Project", days: 70, x: 9, y: 10, branch: "economy",
      icon: "f-flask", requires: ["mex_aleman_industrialization"], year: 1948,
      modifiers: {"researchSpeed":0.01,"civOutput":0.01},
      text: "A monumental university campus is built in Mexico City, centralizing engineering, medicine, and scientific study.",
    },
    {
      id: "mex_nacional_financiera", name: "Nacional Financiera Credits", days: 70, x: 9, y: 11, branch: "economy",
      icon: "f-bank", requires: ["mex_ciudad_universitaria"], year: 1949,
      modifiers: {"civOutput":0.01,"milBuild":0.01},
      text: "State development banking channels national savings directly into steel manufacturing and industrial machinery.",
    },
    {
      id: "mex_papaloapan_commission", name: "Papaloapan River Basin Plan", days: 70, x: 5, y: 9, branch: "economy",
      icon: "f-water", requires: ["mex_pemex_expansion"], year: 1947,
      modifiers: {"civOutput":0.01,"civBuild":0.01},
      text: "Hydroelectric dams and drainage canals tame southern tropical rivers, opening fertile soils to mechanized agriculture.",
    },
    {
      id: "mex_poza_rica_refinery", name: "Poza Rica Natural Gas Network", days: 70, x: 5, y: 10, branch: "economy",
      icon: "f-oil", requires: ["mex_papaloapan_commission"], year: 1948,
      modifiers: {"civBuild":0.01,"civOutput":0.01},
      text: "Pipelines capture petroleum casing gas from Veracruz fields, pumping cheap fuel directly to highland factories.",
    },
    {
      id: "mex_altos_hornos_expansion", name: "Altos Hornos de Monclova", days: 70, x: 5, y: 11, branch: "economy",
      icon: "f-steel", requires: ["mex_poza_rica_refinery"], year: 1949,
      modifiers: {"civOutput":0.01,"milBuild":0.01},
      text: "Expanded blast furnaces in Coahuila convert northern coal and iron deposits into self-sufficient structural steel.",
    },
    {
      id: "mex_coastal_naval_zones", name: "Gulf and Pacific Naval Zones", days: 70, x: 1, y: 9, branch: "navy",
      icon: "f-anchor", requires: ["mex_oas_council"], year: 1948,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "Naval stations at Veracruz, Tampico, and Salina Cruz receive modern patrol cutters to enforce territorial waters.",
    },
    {
      id: "mex_tamiahua_patrols", name: "Coastal Escort Flotillas", days: 70, x: 1, y: 10, branch: "navy",
      icon: "f-ship", requires: ["mex_coastal_naval_zones"], year: 1949,
      modifiers: {"milOutput":0.01,"milBuild":0.01},
      text: "Patrol craft armed with anti-submarine depth charges secure Gulf offshore oil terminals against sabotage.",
    },
    {
      id: "mex_zapadores_battalions", name: "Military Engineers Corps", days: 70, x: 13, y: 9, branch: "army",
      icon: "f-soldier", requires: ["mex_army_reform"], year: 1948,
      modifiers: {"civBuild":0.01,"milBuild":0.01},
      text: "Army sappers build border outposts, airfields, and mountain roads, integrating military readiness with public works.",
    },
    {
      id: "mex_air_transport_fleet", name: "Tactical Air Transport Wing", days: 70, x: 17, y: 9, branch: "air",
      icon: "f-airplane", requires: ["mex_air_force_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"milBuild":0.01},
      text: "Twin-engine cargo transports provide rapid airlift capability to remote state capitals and border garrisons.",
    },
    {"id": "mex_political_crossroads", "name": "Cárdenas Exiles Calles", "days": 35, "x": 22, "y": 1, "branch": "political", "requires": ["mex_pre_war"], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Cárdenas sends Plutarco Elías Calles into exile in April 1936, ending Calles's hold on the revolutionary state and opening Mexico's political future.", "icon": "f-star"},
    {"id": "mex_dem_first", "name": "The Land Reform", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "democratic", "requires": ["mex_political_crossroads"], "excludes": ["mex_comm_first", "mex_fasc_first", "mex_gen_first"], "year": 1936, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Landless peasants receive ejidos redistributed from large estates, mobilising rural communities.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "mex_ev_la_laguna"}]},
    {"id": "mex_dem_second", "name": "The CTM Labour Federation", "days": 35, "x": 18, "y": 3, "branch": "political", "path": "democratic", "requires": ["mex_dem_first"], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Vicente Lombardo Toledano builds the CTM, a nationwide labour confederation organising Mexican workers.", "icon": "f-fist"},
    {"id": "mex_dem_third", "name": "The Party of the Mexican Revolution", "days": 35, "x": 19, "y": 4, "branch": "political", "path": "democratic", "requires": ["mex_dem_second"], "year": 1938, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "The PRM absorbs the old revolutionary forces into a single governing party in 1938.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "mex_ev_spanish_refugees"}]},
    {"id": "mex_dem_final", "name": "Ávila Camacho's Election", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "democratic", "requires": ["mex_dem_third"], "year": 1940, "modifiers": {"stability": 0.02}, "reward": {"ideology": "democratic", "spirit": {"id": "mex_spirit_dem", "name": "Democratic Revolution", "text": "Democracy extends into the next decade, with government and civilian life steady.", "modifiers": {"stability": 0.03, "civOutput": 0.02}}}, "text": "Manuel Ávila Camacho is elected in 1940, extending the democratic revolutionary path into the next decade.", "icon": "f-ballot"},
    {"id": "mex_comm_first", "name": "The Communist Party", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "communist", "requires": ["mex_political_crossroads"], "excludes": ["mex_dem_first", "mex_fasc_first", "mex_gen_first"], "year": 1936, "modifiers": {"ppPerDay": 0.04}, "reward": {"civ": 1}, "text": "Hernán Laborde's Mexican Communist Party grows, drawing workers and peasants into radical politics.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "mex_ev_trotsky_arrives"}]},
    {"id": "mex_comm_second", "name": "The Radical Unions", "days": 35, "x": 21, "y": 3, "branch": "political", "path": "communist", "requires": ["mex_comm_first"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Union militancy and socialist rhetoric spread through the labour movement.", "icon": "f-fist"},
    {"id": "mex_comm_third", "name": "The Socialist Programme", "days": 35, "x": 20, "y": 4, "branch": "political", "path": "communist", "requires": ["mex_comm_second"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "A socialist reconstruction of land and industry is proposed across the country.", "icon": "f-gears"},
    {"id": "mex_comm_final", "name": "The Socialist Mexico", "days": 70, "x": 21, "y": 5, "branch": "political", "path": "communist", "requires": ["mex_comm_third"], "year": 1940, "modifiers": {"ppPerDay": 0.03}, "reward": {"ideology": "communist", "spirit": {"id": "mex_spirit_comm", "name": "Socialist Struggle", "text": "State-run industry and collectivised agriculture shape a socialist order across the country.", "modifiers": {"ppPerDay": 0.03, "civOutput": 0.02}}}, "text": "Mexico becomes a socialist state with state-run industry and collectivised agriculture.", "icon": "f-star"},
    {"id": "mex_fasc_first", "name": "The Gold Shirts", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "fascist", "requires": ["mex_political_crossroads"], "excludes": ["mex_dem_first", "mex_comm_first", "mex_gen_first"], "year": 1936, "modifiers": {"ppPerDay": 0.03}, "reward": {"mil": 1}, "text": "Nicolás Rodríguez's Gold Shirts, banned in 1936, try to rebuild a nationalist, anti-communist street movement from exile.", "icon": "f-fist"},
    {"id": "mex_fasc_second", "name": "The Sinarquist Movement", "days": 35, "x": 24, "y": 3, "branch": "political", "path": "fascist", "requires": ["mex_fasc_first"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "The Sinarquists organise nationalist and anti-communist cells across Mexico in 1937.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "mex_ev_sinarquist_tactics"}]},
    {"id": "mex_fasc_third", "name": "The Nationalist Unions", "days": 35, "x": 23, "y": 4, "branch": "political", "path": "fascist", "requires": ["mex_fasc_second"], "year": 1939, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "Nationalist unions align industry and workers with the state, against communism.", "icon": "f-gears"},
    {"id": "mex_fasc_final", "name": "The Axis-Aligned Mexico", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "fascist", "requires": ["mex_fasc_third"], "year": 1940, "modifiers": {"milOutput": 0.02}, "reward": {"ideology": "fascist", "spirit": {"id": "mex_spirit_fasc", "name": "Nationalist Order", "text": "A nationalist, anti-communist Mexico aligns with the Axis powers in firm solidarity.", "modifiers": {"milOutput": 0.03, "stability": 0.02}}}, "text": "A nationalist, anti-communist Mexico aligns with the Axis powers.", "icon": "f-star"},
    {"id": "mex_gen_first", "name": "A General's Alternative", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["mex_political_crossroads"], "excludes": ["mex_dem_first", "mex_comm_first", "mex_fasc_first"], "year": 1937, "modifiers": {"stability": 0.03}, "reward": {"mil": 1}, "text": "Conservative officers and businessmen, wary of Cárdenas's reforms, start looking for a general to restore order.", "icon": "f-crown"},
    {"id": "mex_gen_second", "name": "Order and Business Confidence", "days": 35, "x": 26, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["mex_gen_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Easing taxes and guarding property, the generals' movement wins over Monterrey business and urban middle classes.", "icon": "f-factory", "actions": [{"type": "event", "target": "self", "event": "mex_ev_cedillo"}]},
    {"id": "mex_gen_third", "name": "The Almazán Campaign", "days": 35, "x": 25, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["mex_gen_second"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "General Juan Andreu Almazán campaigns for the presidency, gathering conservatives, veterans and business behind his movement.", "icon": "f-eye"},
    {"id": "mex_gen_final", "name": "The Conservative Government", "days": 70, "x": 26, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["mex_gen_third"], "year": 1940, "modifiers": {"stability": 0.03}, "reward": {"ideology": "nonaligned", "spirit": {"id": "mex_spirit_gen", "name": "Conservative Order", "text": "A conservative general's government keeps order, business confidence and neutrality.", "modifiers": {"stability": 0.03, "civOutput": 0.02}}}, "text": "A conservative general's government rules Mexico, promising order, business confidence and strict neutrality in the world war.", "icon": "f-crown"},
    {"id": "mex_ind_railways", "name": "The Nationalisation of the Railways", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["mex_pre_war"], "year": 1937, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2, "civ": 1}, "text": "The railway network is nationalised in 1937, bringing transport under state control.", "icon": "f-rail", "actions": [{"type": "event", "target": "self", "event": "mex_ev_railway_workers"}]},
    {"id": "mex_ind_fundidora", "name": "The Fundidora Steelworks", "days": 35, "x": 29, "y": 2, "branch": "industry", "requires": ["mex_ind_railways"], "year": 1938, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 1, "civ": 1}, "text": "The Fundidora works at Monterrey expand steel production for the Mexican economy.", "icon": "f-factory"},
    {"id": "mex_ind_monterrey", "name": "The Glass and Cement Industry", "days": 35, "x": 28, "y": 3, "branch": "industry", "requires": ["mex_ind_fundidora"], "year": 1939, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2, "infra": 1}, "text": "Monterrey's glass and cement industry expands to serve construction and industry.", "icon": "f-gears"},
    {"id": "mex_ind_highway", "name": "The Laredo Highway", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["mex_ind_monterrey"], "year": 1940, "modifiers": {"civBuild": 0.02}, "reward": {"infra": 2, "tech": ["construction_1"]}, "text": "The Pan-American Highway from Laredo to Mexico City, opened in 1936, is paved and extended, linking the capital with the north.", "icon": "f-rail"},
    {"id": "mex_ind_mines", "name": "The Silver and Lead Mines", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["mex_ind_highway"], "year": 1940, "modifiers": {"milOutput": 0.02}, "reward": {"civ": 1, "mil": 1}, "text": "Silver and lead mines expand output for the war economy.", "icon": "f-factory"},
    {"id": "mex_ind_irrigation", "name": "The National Irrigation Dams", "days": 35, "x": 29, "y": 6, "branch": "industry", "requires": ["mex_ind_mines"], "year": 1941, "modifiers": {"civOutput": 0.03}, "reward": {"infra": 2, "civ": 1}, "text": "The National Irrigation Commission's dams bring water to dry lands.", "icon": "f-eye"},
    {"id": "mex_ind_refinery", "name": "The Azcapotzalco Refinery", "days": 35, "x": 28, "y": 7, "branch": "industry", "requires": ["mex_ind_irrigation"], "year": 1941, "modifiers": {"civBuild": 0.02}, "reward": {"civ": 1, "tech": ["synth_fuel"]}, "text": "The Azcapotzalco refinery expands fuel production.", "icon": "f-gears"},
    {"id": "mex_ind_arms", "name": "The National Arms Factory", "days": 35, "x": 29, "y": 8, "branch": "industry", "requires": ["mex_ind_refinery"], "year": 1941, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2, "tech": ["art_1"]}, "text": "The national arms factory begins producing weapons for the Mexican armed forces.", "icon": "f-factory"}
  ],
};
