'use strict';

// SWI focus tree (generated from tree-SWI.fixed2.json).
module.exports = {
  tag: "SWI",
  focuses: [
    {
      id: "swi_pre_war", name: "The Neutral State", days: 70, x: 8, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02, manpowerRate: 0.01 },
      text: "Switzerland enters the 1930s as a federal republic of twenty-two cantons, a neutral state with a long tradition of armed neutrality and a prosperous economy based on banking, precision industry and agriculture. The country is rich, orderly and divided by its cantons and its languages."
    },
    {
      id: "swi_milice", name: "The Swiss Militia", days: 70, x: 4, y: 1, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["swi_pre_war"],
      year: 1936,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The Swiss citizen army is rebuilt, with every able male citizen conscripted and trained to fight, and the barracks and the arsenals are filled with the weapons of the next war."
    },
    {
      id: "swi_banking", name: "The Banking Centre", days: 70, x: 0, y: 1, branch: "economy", path: "economy",
      icon: "f-coin",
      requires: ["swi_pre_war"],
      year: 1936,
      modifiers: { civOutput: 0.02, ppPerDay: 0.02 },
      text: "Swiss banks become the centre of European finance, with the money of empires and of governments deposited in Geneva and Zurich, and the country's wealth grows from the secret of its neutrality."
    },
    {
      id: "swi_industry", name: "Industrialisation", days: 70, x: 12, y: 1, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["swi_pre_war"],
      year: 1937,
      modifiers: { civOutput: 0.03, milOutput: 0.01 },
      text: "The Swiss industrial cities of Geneva, Lausanne, Basel and Zurich grow, with new factories for watches, steel, chemicals and precision machinery, making Switzerland one of the most industrialised nations in the world."
    },
    {
      id: "swi_redoubd", name: "Fortifying the Alps", days: 70, x: 4, y: 2, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["swi_milice"],
      year: 1938,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "The Alps are turned into a fortress. Barracks, artillery batteries and observation posts are built in the mountains, creating a line of defences that no army can break through, and making Switzerland unassailable."
    },
    {
      id: "swi_railways", name: "The Mountain Railways", days: 70, x: 14, y: 2, branch: "industry", path: "industry",
      icon: "f-rail",
      requires: ["swi_industry"],
      year: 1938,
      modifiers: { ppPerDay: 0.03, civOutput: 0.02 },
      text: "Railways are built through the mountains, linking the cantons and the passes, making it possible to move goods and troops across the country in a matter of hours rather than days."
    },
    {
      id: "swi_neutrality", name: "Neutrality", days: 70, x: 8, y: 2, branch: "political", path: "political",
      actions: [{ type: "event", target: "self", event: "swi_ev_national_redoubt" }],
      icon: "f-dove",
      requires: ["swi_pre_war"],
      year: 1939,
      modifiers: { stability: 0.03 },
      text: "Switzerland confirms its neutrality in the face of the war in Europe, refusing to take a side and trading with all powers, while the country prepares itself for the possibility that the war will come to its borders."
    },
    {
      id: "swi_education", name: "Schools and Universities", days: 70, x: 4, y: 3, branch: "political", path: "political",
      icon: "f-book",
      requires: ["swi_pre_war"],
      year: 1939,
      modifiers: { popGrowth: 0.01, stability: 0.02 },
      text: "The cantons build new schools and universities, creating a well-educated population that will serve in the army and in the industry of the next generation."
    },
    {
      id: "swi_precision", name: "Precision Industry", days: 70, x: 0, y: 3, branch: "economy", path: "economy",
      icon: "f-coin",
      requires: ["swi_industry"],
      year: 1938,
      modifiers: { civOutput: 0.03, ppPerDay: 0.01 },
      text: "The Swiss watchmakers and engineers refine their craft, producing watches, instruments and machinery of unmatched precision that are exported to every corner of the world."
    },
    {
      id: "swi_air_defence", name: "Air Defence", days: 70, x: 12, y: 3, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["swi_milice"],
      year: 1939,
      modifiers: { researchSpeed: 0.02, milOutput: 0.02 },
      text: "Anti-air guns and radar are built across the country to protect against the growing threat from the air, and the Swiss army takes to the skies with its new aircraft."
    },
    {
      id: "swi_steel", name: "The Steel Industry", days: 70, x: 12, y: 4, branch: "economy", path: "economy",
      icon: "f-steel",
      requires: ["swi_industry"],
      year: 1940,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Swiss steelworks such as Von Roll and Georg Fischer run at full tilt, but the country still depends on iron and coal imported through Germany and Italy."
    },
    {
      id: "swi_mobilization", name: "General Mobilisation", days: 70, x: 8, y: 4, branch: "army", path: "army",
      icon: "f-soldier",
      requires: ["swi_milice"],
      year: 1940,
      modifiers: { manpowerRate: 0.02, milOutput: 0.02 },
      text: "On 2 September 1939 the Swiss army is fully mobilised, with some 430,000 men under arms, and the country prepares for a possible invasion from Germany or Italy."
    },
    {
      id: "swi_german_attack", name: "The German Blitz", days: 35, x: 0, y: 4, branch: "military", path: "military",
      actions: [{ type: "event", target: "self", event: "swi_ev_air_battles" }],
      icon: "f-swords",
      requires: ["swi_redoubd"],
      year: 1940,
      modifiers: { stability: 0.03 },
      text: "In the summer of 1940 Germany considers an invasion of Switzerland, but the strength of the Swiss defences in the mountains makes the attack impossible, and the German army turns its attention elsewhere."
    },
    {
      id: "swi_war_economy", name: "The War Economy", days: 70, x: 14, y: 4, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["swi_neutrality"],
      year: 1941,
      modifiers: { milOutput: 0.03, civOutput: -0.02, ppPerDay: 0.02 },
      text: "The economy is reorganised for the war. Factories run on full shift, resources are directed to the front, and the population lives under the shadow of the war effort."
    },
    {
      id: "swi_rationing", name: "Rationing and Civil Defence", days: 70, x: 2, y: 5, branch: "economy", path: "economy",
      actions: [{ type: "event", target: "self", event: "swi_ev_plan_wahlen" }],
      icon: "f-house",
      requires: ["swi_war_economy"],
      year: 1942,
      modifiers: { civOutput: 0.02, popGrowth: -0.01 },
      text: "Food and fuel are rationed, civil defence is organised in every town, and the population adapts to a life under the shadow of the war."
    },
    {
      id: "swi_mil_expansion", name: "Expand the Army", days: 70, x: 6, y: 5, branch: "army", path: "army",
      icon: "f-soldier",
      requires: ["swi_mobilization"],
      year: 1942,
      modifiers: { manpowerRate: 0.01, milOutput: 0.02 },
      text: "The Swiss army continues to grow, with new regiments, new weapons and a more professional officer corps, preparing for the possibility that the war will come to its borders."
    },
    {
      id: "swi_italian_front", name: "The Italian Front", days: 70, x: 10, y: 5, branch: "military", path: "military",
      icon: "f-tank",
      requires: ["swi_redoubd"],
      year: 1942,
      modifiers: { milOutput: 0.03 },
      text: "The border with Italy becomes a line of contact, with Swiss troops deployed in the south to guard against an Italian invasion, while the German army remains at bay in the north."
    },
    {
      id: "swi_diplomacy", name: "The Diplomacy of Neutrality", days: 70, x: 4, y: 6, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["swi_neutrality"],
      year: 1943,
      modifiers: { ppPerDay: 0.03, stability: 0.02 },
      text: "Switzerland works tirelessly to keep its neutrality recognised by all powers, and the country's banks and industry become a centre of diplomacy for the entire continent."
    },
    {
      id: "swi_resistance", name: "The Citizen Army", days: 70, x: 12, y: 6, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["swi_mobilization"],
      year: 1943,
      modifiers: { stability: 0.02, manpowerRate: 0.01 },
      text: "The Swiss citizen army is strengthened in the towns and cities, with troops prepared to defend the country should its neutrality be broken and the country have to fight for itself."
    },
    {
      id: "swi_home_front", name: "The Home Front", days: 70, x: 8, y: 6, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["swi_war_economy"],
      year: 1944,
      modifiers: { civOutput: 0.02, ppPerDay: 0.02 },
      text: "The home front is organised under the war, with the population living under the shadow of the war and the long hours of the factories."
    },
    {
      id: "swi_navy", name: "Lake Patrol Boats", days: 70, x: 0, y: 6, branch: "military", path: "military",
      icon: "f-ship",
      requires: ["swi_air_defence"],
      year: 1944,
      modifiers: { milOutput: 0.02 },
      text: "Landlocked Switzerland has no navy, but army motorboat companies patrol Lake Geneva, Lake Constance and Lake Lugano along the frontier."
    },
    {
      id: "swi_relief", name: "Relief and Aid", days: 70, x: 14, y: 6, branch: "diplomacy", path: "diplomacy",
      icon: "f-dove",
      requires: ["swi_diplomacy"],
      year: 1944,
      modifiers: { stability: 0.02, ppPerDay: 0.01 },
      text: "The Red Cross and the Swiss medical corps become centres of relief work, sending doctors and supplies to the occupied and bombed countries, and Switzerland's reputation for mercy grows throughout Europe."
    },
    {
      id: "swi_allied_victory", name: "The Allied Victory", days: 70, x: 8, y: 7, branch: "diplomacy", path: "diplomacy",
      icon: "f-dove",
      requires: ["swi_neutrality"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "With the Axis defeated in Europe and the Pacific, the pressure on Switzerland eases, and the country turns its attention to the post-war order and its place in the new world."
    },
    {
      id: "swi_rebuild", name: "Rebuild Switzerland", days: 70, x: 12, y: 7, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["swi_allied_victory"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war, Switzerland turns to rebuilding the cities, railways and industries, preparing for a new era as a stable and prosperous member of the new world order."
    },
    {
      id: "swi_federation", name: "The Federal System", days: 70, x: 4, y: 7, branch: "political", path: "political",
      icon: "f-ballot",
      requires: ["swi_allied_victory"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "The war ends, and Switzerland returns to its long tradition of federal politics. The cantons remain autonomous, and the country chooses its leaders in free elections."
    },
    {"id": "swi_political_crossroads", "name": "The Crossroads", "days": 35, "x": 20, "y": 1, "branch": "political", "requires": ["swi_pre_war"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Switzerland at a political crossroads in 1937, between consensus democracy, frontist nationalism, left-wing radicalism and armed neutrality.", "icon": "f-flag"},
    {"id": "swi_dem_first", "name": "The Labour Peace", "days": 35, "x": 16, "y": 2, "branch": "political", "path": "democratic", "requires": ["swi_political_crossroads"], "excludes": ["swi_fasc_first", "swi_comm_first", "swi_guisan_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "The Federal Council pushes consensus government and the 1937 labour peace agreement in the metal industry, easing industrial tensions.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "swi_ev_labour_peace"}]},
    {"id": "swi_dem_second", "name": "Spiritual National Defence", "days": 35, "x": 17, "y": 3, "branch": "political", "path": "democratic", "requires": ["swi_dem_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "The Spiritual National Defence builds civic national identity and discipline that complement cantonal defence planning.", "icon": "f-flag"},
    {"id": "swi_dem_third", "name": "Direct Democracy", "days": 35, "x": 16, "y": 4, "branch": "political", "path": "democratic", "requires": ["swi_dem_second"], "year": 1939, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 2}, "text": "Referendums and initiatives keep citizens tied to decisions, strengthening democratic legitimacy and stability.", "icon": "f-ballot"},
    {"id": "swi_dem_final", "name": "The Consensus State", "days": 70, "x": 17, "y": 5, "branch": "political", "path": "democratic", "requires": ["swi_dem_third"], "year": 1940, "modifiers": {"stability": 0.03}, "reward": {"ideology": "democratic", "spirit": {"id": "swi_spirit_consensus", "name": "Consensus", "text": "Cantons and parties negotiate in a durable democratic state, keeping war involvement limited.", "modifiers": {"stability": 0.02}}}, "text": "A consensus state where cantons and parties negotiate, yielding durable democratic stability and limited war involvement.", "icon": "f-star"},
    {"id": "swi_fasc_first", "name": "The Fronts' Spring", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "fascist", "requires": ["swi_political_crossroads"], "excludes": ["swi_dem_first", "swi_comm_first", "swi_guisan_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"mil": 1}, "text": "The National Front and the Fronts' Spring of 1933 mobilize nationalist movements against minority and leftist interests.", "icon": "f-fist"},
    {"id": "swi_fasc_second", "name": "The Frontist Movements", "days": 35, "x": 19, "y": 3, "branch": "political", "path": "fascist", "requires": ["swi_fasc_first"], "year": 1938, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "Frontist movements organize youth and workers behind a militant, corporatist national line.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "swi_ev_petition_200"}]},
    {"id": "swi_fasc_third", "name": "Accommodation with Germany", "days": 35, "x": 18, "y": 4, "branch": "political", "path": "fascist", "requires": ["swi_fasc_second"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Accommodation with Nazi Germany trades sovereignty and autonomy for economic and political alignment.", "icon": "f-flag"},
    {"id": "swi_fasc_final", "name": "The Frontist State", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "fascist", "requires": ["swi_fasc_third"], "year": 1940, "modifiers": {"milOutput": 0.02}, "reward": {"ideology": "fascist", "spirit": {"id": "swi_spirit_front", "name": "The Front", "text": "Society militarizes behind the National Front, aligning with Germany rather than keeping distance from war.", "modifiers": {"milOutput": 0.03}}}, "text": "A frontist state aligns with Germany, militarizing society behind the National Front.", "icon": "f-star"},
    {"id": "swi_comm_first", "name": "Left Socialists in Geneva", "days": 35, "x": 21, "y": 2, "branch": "political", "path": "communist", "requires": ["swi_political_crossroads"], "excludes": ["swi_dem_first", "swi_fasc_first", "swi_guisan_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Leon Nicole's left socialists in Geneva organize radical workers against the consensus government.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "swi_ev_geneva_left"}]},
    {"id": "swi_comm_second", "name": "The Communist Party of Switzerland", "days": 35, "x": 22, "y": 3, "branch": "political", "path": "communist", "requires": ["swi_comm_first"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 1}, "text": "The Communist Party of Switzerland grows through industrial and student networks.", "icon": "f-flag"},
    {"id": "swi_comm_third", "name": "General-Strike Tradition", "days": 35, "x": 21, "y": 4, "branch": "political", "path": "communist", "requires": ["swi_comm_second"], "year": 1939, "modifiers": {"stability": -0.02}, "reward": {"mil": 1}, "text": "The 1918 general-strike tradition is revived, challenging employers and the state.", "icon": "f-fist"},
    {"id": "swi_comm_final", "name": "The Class-Struggle State", "days": 70, "x": 22, "y": 5, "branch": "political", "path": "communist", "requires": ["swi_comm_third"], "year": 1940, "modifiers": {"ppPerDay": 0.02}, "reward": {"ideology": "communist", "spirit": {"id": "swi_spirit_class", "name": "Class Struggle", "text": "Workers and parties are mobilized against capitalist rule, and class conflict fills the political air.", "modifiers": {"ppPerDay": 0.03}}}, "text": "A class-struggle state mobilizes workers and parties against capitalist rule.", "icon": "f-star"},
    {"id": "swi_guisan_first", "name": "Armed Neutrality", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "guisan", "requires": ["swi_political_crossroads"], "excludes": ["swi_dem_first", "swi_fasc_first", "swi_comm_first"], "year": 1937, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "General Henri Guisan and the armed-neutrality doctrine prepare Swiss defence while refusing war.", "icon": "f-flag"},
    {"id": "swi_guisan_second", "name": "The Rutli Report", "days": 35, "x": 24, "y": 3, "branch": "political", "path": "guisan", "requires": ["swi_guisan_first"], "year": 1939, "modifiers": {"milBuild": 0.02}, "reward": {"mil": 1}, "text": "The Rutli report directs the national redoubt and the reserve system for defence in the Alps.", "icon": "f-eye", "actions": [{"type": "event", "target": "self", "event": "swi_ev_rutli"}]},
    {"id": "swi_guisan_third", "name": "The National Redoubt", "days": 35, "x": 23, "y": 4, "branch": "political", "path": "guisan", "requires": ["swi_guisan_second"], "year": 1940, "modifiers": {"milOutput": 0.02}, "reward": {"infra": 1}, "text": "The National Redoubt in the Alps concentrates forces and reserves to hold the passes.", "icon": "f-flag"},
    {"id": "swi_guisan_final", "name": "The Alpine Fortress", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "guisan", "requires": ["swi_guisan_third"], "year": 1941, "modifiers": {"stability": 0.02}, "reward": {"ideology": "nonaligned", "spirit": {"id": "swi_spirit_redoubt", "name": "The Redoubt", "text": "The Alpine redoubt holds neutrality, balancing armed defence against foreign war without alliance.", "modifiers": {"milOutput": 0.03}}}, "text": "The Alpine redoubt holds neutrality, balancing armed defence against foreign war without alliance.", "icon": "f-star"},
    {"id": "swi_ind_first", "name": "Precision Engineering", "days": 35, "x": 26, "y": 1, "branch": "industry", "requires": ["swi_pre_war"], "year": 1936, "modifiers": {"civBuild": 0.02}, "reward": {"tech": ["tools_1"], "mil": 1}, "text": "Precision engineering at Oerlikon and Sulzer builds machine tools and precision components for industry.", "icon": "f-gears"},
    {"id": "swi_ind_second", "name": "Electrical Machinery", "days": 35, "x": 27, "y": 2, "branch": "industry", "requires": ["swi_ind_first"], "year": 1937, "modifiers": {"civBuild": 0.02}, "reward": {"infra": 2}, "text": "Brown Boveri expands electrical machinery and power-generation equipment.", "icon": "f-factory"},
    {"id": "swi_ind_third", "name": "Basel Chemistry", "days": 35, "x": 26, "y": 3, "branch": "industry", "requires": ["swi_ind_second"], "year": 1938, "modifiers": {"civBuild": 0.03}, "reward": {"civ": 2}, "text": "The Basel firms Ciba, Geigy and Sandoz expand chemical and pharmaceutical production.", "icon": "f-factory"},
    {"id": "swi_ind_fourth", "name": "Watchmaking", "days": 35, "x": 27, "y": 4, "branch": "industry", "requires": ["swi_ind_third"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 1}, "text": "Swiss watchmaking reinforces precision manufacturing and export competence.", "icon": "f-eye"},
    {"id": "swi_ind_fifth", "name": "Alpine Hydroelectric Dams", "days": 35, "x": 26, "y": 5, "branch": "industry", "requires": ["swi_ind_fourth"], "year": 1939, "modifiers": {"civBuild": 0.02}, "reward": {"infra": 2}, "text": "Alpine hydroelectric dams secure cheap power and boost infrastructure.", "icon": "f-gears"},
    {"id": "swi_ind_sixth", "name": "Gotthard Electrification", "days": 35, "x": 27, "y": 6, "branch": "industry", "requires": ["swi_ind_fifth"], "year": 1940, "modifiers": {"civBuild": 0.02}, "reward": {"infra": 2}, "text": "Electrification of the Gotthard railway modernizes transalpine transport.", "icon": "f-rail"},
    {"id": "swi_ind_seventh", "name": "Banking and Trade", "days": 35, "x": 26, "y": 7, "branch": "industry", "requires": ["swi_ind_sixth"], "year": 1940, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 2}, "text": "Swiss banking and trade preserve neutrality through finance and international exchange.", "icon": "f-ship"},
    {"id": "swi_ind_eighth", "name": "Food Self-Sufficiency", "days": 70, "x": 27, "y": 8, "branch": "industry", "requires": ["swi_ind_seventh"], "year": 1941, "modifiers": {"milOutput": 0.01}, "reward": {"civ": 3}, "text": "The Wahlen plan pushes wartime food self-sufficiency to sustain the population.", "icon": "f-flag"},
    {"id": "swi_army_defence_loan", "name": "The Defence Loan", "days": 35, "x": 29, "y": 1, "branch": "army", "path": "army", "requires": ["swi_milice"], "year": 1936, "modifiers": {"milBuild": 0.02}, "reward": {"mil": 1}, "text": "The 1936 national defence loan is heavily oversubscribed, funding the growth of the Swiss army.", "icon": "f-star"},
    {"id": "swi_army_troop_org", "name": "New Troop Organisation", "days": 70, "x": 29, "y": 2, "branch": "army", "path": "army", "requires": ["swi_army_defence_loan"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "The 1938 troop organisation restructures the Swiss army for a longer service and quicker mobilisation.", "icon": "f-flag"},
    {"id": "swi_army_oerlikon", "name": "Oerlikon Cannons", "days": 70, "x": 29, "y": 3, "branch": "army", "path": "army", "requires": ["swi_army_troop_org"], "year": 1939, "modifiers": {"milBuild": 0.04}, "reward": {"mil": 2, "tech": ["aa_1"]}, "text": "Oerlikon produces 20 mm cannons for the Swiss army, strengthening its anti-aircraft capacity.", "icon": "f-gears"},
    {"id": "swi_army_guisan", "name": "General Guisan", "days": 35, "x": 29, "y": 4, "branch": "army", "path": "army", "requires": ["swi_army_oerlikon"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"spirit": {"id": "swi_spirit_guisan", "name": "Guisan's Spirit", "text": "Parliament elects the general, and confidence in the army rises across the country.", "modifiers": {"stability": 0.02}}, "mil": 1}, "text": "Parliament elects Henri Guisan general in August 1939, raising confidence in the army.", "icon": "f-crown"},
    {"id": "swi_army_mobilisation", "name": "The Great Mobilisation", "days": 70, "x": 29, "y": 5, "branch": "army", "path": "army", "requires": ["swi_army_guisan"], "year": 1939, "modifiers": {"manpowerRate": 0.04}, "reward": {"mil": 3}, "text": "The general mobilisation of September 1939 brings about 430,000 men under arms to guard the frontiers.", "icon": "f-fist"},
    {"id": "swi_air_dubendorf", "name": "Dübendorf Base", "days": 35, "x": 31, "y": 1, "branch": "air", "path": "air", "requires": ["swi_pre_war"], "year": 1937, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "The Dübendorf air base expands, giving the Swiss air force a stronger operational footing.", "icon": "f-rail"},
    {"id": "swi_air_bf109", "name": "Bf 109 Fighters", "days": 70, "x": 31, "y": 2, "branch": "air", "path": "air", "requires": ["swi_air_dubendorf"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Switzerland buys Messerschmitt Bf 109 fighters from Germany in 1938-39, the most modern aircraft in its air force.", "icon": "f-star"},
    {"id": "swi_air_d3800", "name": "D-3800 Fighters", "days": 70, "x": 31, "y": 3, "branch": "air", "path": "air", "requires": ["swi_air_bf109"], "year": 1939, "modifiers": {"milBuild": 0.04}, "reward": {"mil": 2}, "text": "Morane-Saulnier D-3800 fighters are built under licence, strengthening home air production.", "icon": "f-factory"},
    {"id": "swi_air_airspace", "name": "Defend Airspace", "days": 35, "x": 31, "y": 4, "branch": "air", "path": "air", "requires": ["swi_air_d3800"], "year": 1940, "modifiers": {"ppPerDay": 0.03}, "reward": {"spirit": {"id": "swi_spirit_air_defence", "name": "Air Defence Spirit", "text": "Air defence stays close to daily life, with fighters alert over Swiss territory.", "modifiers": {"ppPerDay": 0.02}}, "mil": 1}, "text": "In May-June 1940 Swiss fighters clash with German aircraft over Swiss territory to defend airspace.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "swi_ev_airspace_protest"}]},
    {"id": "swi_dip_motta", "name": "Motta's Foreign Policy", "days": 35, "x": 33, "y": 1, "branch": "diplomacy", "path": "diplomacy", "requires": ["swi_pre_war"], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Giuseppe Motta guides foreign policy, keeping Switzerland neutral amid rising tensions.", "icon": "f-star"},
    {"id": "swi_dip_neutrality", "name": "Integral Neutrality", "days": 35, "x": 33, "y": 2, "branch": "diplomacy", "path": "diplomacy", "requires": ["swi_dip_motta"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "In May 1938 the League of Nations releases Switzerland from sanctions, restoring integral neutrality.", "icon": "f-flag"},
    {"id": "swi_dip_spiritual", "name": "Spiritual Defence", "days": 35, "x": 33, "y": 3, "branch": "diplomacy", "path": "diplomacy", "requires": ["swi_dip_neutrality"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"spirit": {"id": "swi_spirit_defence", "name": "Spiritual Defence", "text": "A spiritual national defence promotes Swiss identity and unity among the people.", "modifiers": {"stability": 0.02}}}, "text": "The spiritual national defence promotes Swiss identity and unity among the people.", "icon": "f-star"},
    {"id": "swi_dip_landi", "name": "The 1939 Landi", "days": 35, "x": 33, "y": 4, "branch": "diplomacy", "path": "diplomacy", "requires": ["swi_dip_spiritual"], "year": 1939, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "The 1939 Landi exhibition in Zurich draws millions and lifts national morale.", "icon": "f-crown"},
    {"id": "swi_dip_refugees", "name": "Closing the Borders", "days": 35, "x": 33, "y": 5, "branch": "diplomacy", "path": "diplomacy", "requires": ["swi_dip_landi"], "year": 1938, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Bern restricts refugee entry, and from 1938 German Jews' passports carry a \"J\" stamp introduced at Swiss request.", "icon": "f-eye"},
    {"id": "swi_dip_trade", "name": "Trade with Both Sides", "days": 70, "x": 33, "y": 6, "branch": "diplomacy", "path": "diplomacy", "requires": ["swi_dip_refugees"], "year": 1940, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Trade agreements with both warring sides keep Swiss commerce open during the war.", "icon": "f-factory", "actions": [{"type": "event", "target": "self", "event": "swi_ev_reichsbank_gold"}]}
  ],
};
