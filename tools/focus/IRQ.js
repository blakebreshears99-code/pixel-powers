'use strict';

// IRQ focus tree (generated from tree-IRQ.fixed2.json).
module.exports = {
  tag: "IRQ",
  focuses: [
    {
      id: "irq_pre_war", name: "The Young Kingdom", days: 70, x: 6, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02 },
      text: "Iraq enters 1936 as a young kingdom, independent since 1932, under King Ghazi, whose reign began in 1933, with power tempered by the British treaty and the oil companies that run the nation’s wealth."
    },
    {
      id: "irq_oil", name: "The Oil Economy", days: 70, x: 6, y: 1, branch: "economy", path: "economy",
      icon: "f-oil",
      requires: ["irq_pre_war"],
      year: 1937,
      modifiers: { civOutput: 0.03, ppPerDay: 0.02 },
      text: "The oil fields of Basra and the northern regions are the foundation of Iraqi wealth, with the great companies controlling production, the pipes and the money that flows out of the country."
    },
    {
      id: "irq_army", name: "The Iraqi Army", days: 70, x: 0, y: 1, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["irq_pre_war"],
      year: 1937,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The army is expanded and modernised under British advisors, with new rifles, artillery and a growing officer corps that will become the centre of the country's political life."
    },
    {
      id: "irq_railways", name: "The Railway Network", days: 70, x: 8, y: 1, branch: "industry", path: "industry",
      icon: "f-rail",
      requires: ["irq_oil"],
      year: 1937,
      modifiers: { ppPerDay: 0.03, civOutput: 0.02 },
      text: "Railways are built across the desert and the plains, linking Baghdad to Basra and to the northern border, moving goods, troops and oil to the ports."
    },
    {
      id: "irq_education", name: "Schools and Universities", days: 70, x: 4, y: 1, branch: "political", path: "political",
      icon: "f-book",
      requires: ["irq_pre_war"],
      year: 1938,
      modifiers: { popGrowth: 0.01, stability: 0.02 },
      text: "The kingdom builds schools, a university and a modern civil service, creating a class of educated Arabs who will shape the politics of the next generation."
    },
    {
      id: "irq_industry", name: "Factory Building", days: 70, x: 8, y: 2, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["irq_oil"],
      year: 1938,
      modifiers: { civOutput: 0.03, milOutput: 0.01 },
      text: "Factories are built for textiles, cement and light industry, beginning a process of industrialisation that is slow but real, funded by the oil revenues."
    },
    {
      id: "irq_coastal_defence", name: "Defend the Coast", days: 70, x: 0, y: 2, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["irq_army"],
      year: 1938,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "Fortifications and observation posts are built along the Persian Gulf coast, protecting the ports of Basra and the oil terminals from the sea."
    },
    {
      id: "irq_british_ties", name: "Ties to Britain", days: 70, x: 10, y: 2, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["irq_pre_war"],
      year: 1938,
      modifiers: { stability: 0.03 },
      text: "The kingdom keeps its close relationship with Britain, whose troops, advisors and oil companies are woven into every part of the state."
    },
    {
      id: "irq_tribal_loyalty", name: "Loyalty of the Tribes", days: 70, x: 4, y: 2, branch: "political", path: "political",
      icon: "f-map",
      requires: ["irq_pre_war"],
      year: 1939,
      modifiers: { stability: 0.02, manpowerRate: 0.01 },
      text: "The royal family works to keep the loyalty of the desert tribes, paying stipends and granting autonomy in exchange for support in the difficult political seasons."
    },
    {
      id: "irq_political_turmoil", name: "The Nuri al-Sa’ad Government", days: 70, x: 6, y: 3, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["irq_british_ties"],
      year: 1939,
      modifiers: { stability: -0.03 },
      text: "The late 1930s are the era of Nuri al-Sa’ad as prime minister, with growing tension between the monarchy and Britain as the young king tries to assert Iraq’s own hand in its foreign affairs."
    },
    {
      id: "irq_free_officers", name: "The Radical Officers", days: 70, x: 4, y: 3, branch: "political", path: "political",
      icon: "f-fist",
      requires: ["irq_army", "irq_political_turmoil"],
      year: 1940,
      modifiers: { stability: 0.02, manpowerRate: 0.01 },
      text: "A group of young officers, known as the Radical Officers, rise within the army, advocating reform and a stronger Iraqi state, and winning the support of the radical wing of the Nationalist Party and a frustrated middle class."
    },
    {
      id: "irq_axis_ties", name: "The Axis Question", days: 70, x: 8, y: 3, branch: "diplomacy", path: "diplomacy",
      icon: "f-swords",
      requires: ["irq_political_turmoil"],
      year: 1940,
      modifiers: { stability: -0.02, milOutput: 0.02 },
      text: "With Europe at war, Iraq faces a choice. Rumours of German support reach Baghdad, and the Radical Officers are tempted by the prospect of breaking the British grip and turning Iraq away from the western powers."
    },
    {
      id: "irq_uprising", name: "The 1941 Uprising", days: 35, x: 6, y: 4, branch: "military", path: "military",
      actions: [{ type: "event", target: "self", event: "irq_ev_habbaniya" }],
      icon: "f-tank",
      requires: ["irq_free_officers", "irq_axis_ties"],
      year: 1941,
      modifiers: { stability: -0.03, manpowerRate: 0.02 },
      text: "In April 1941 the Golden Square officers seize power and make Rashid Ali al-Gaylani prime minister. The regent Abd al-Ilah flees, and the new government looks to Germany for help."
    },
    {
      id: "irq_british_intervention", name: "The British Intervention", days: 35, x: 8, y: 4, branch: "military", path: "military",
      actions: [{ type: "event", target: "self", event: "irq_ev_german_aircraft" }],
      icon: "f-tank",
      requires: ["irq_uprising"],
      year: 1941,
      modifiers: { stability: -0.02, civOutput: -0.02 },
      text: "Britain sends an expeditionary force to Baghdad in response to the uprising. The war in Iraq is short but bloody, and the British defeat the rebel forces and restore the government."
    },
    {
      id: "irq_occupation", name: "The Occupation", days: 70, x: 6, y: 5, branch: "political", path: "political",
      icon: "f-crown",
      requires: ["irq_british_intervention"],
      year: 1941,
      modifiers: { stability: -0.02, manpowerRate: -0.01 },
      text: "After the defeat, the regent Abd al-Ilah returns, Nuri al-Said forms a pro-British government and the Golden Square officers are hunted down. British troops stay in the country."
    },
    {
      id: "irq_oil_control", name: "Oil Under Control", days: 70, x: 8, y: 5, branch: "economy", path: "economy",
      icon: "f-oil",
      requires: ["irq_occupation"],
      year: 1942,
      modifiers: { civOutput: -0.02, ppPerDay: -0.02 },
      text: "The oil companies are placed under the supervision of the British government, and the profits of the oil fields are directed to fund the war effort against the axis."
    },
    {
      id: "irq_reshape_army", name: "Rebuild the Army", days: 70, x: 0, y: 5, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["irq_occupation"],
      year: 1942,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "After the uprising, the army is reorganised under British command, with new regiments, new weapons and a more professional officer corps."
    },
    {
      id: "irq_war_economy", name: "The War Economy", days: 70, x: 10, y: 5, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["irq_oil_control"],
      year: 1942,
      modifiers: { milOutput: 0.03, civOutput: -0.02 },
      text: "The economy is reorganised for the war. Factories run on full shift, resources are directed to the front, and the population lives under the shadow of the occupation."
    },
    {
      id: "irq_resistance", name: "The Nationalist Movement", days: 70, x: 4, y: 5, branch: "political", path: "political",
      icon: "f-fist",
      requires: ["irq_occupation"],
      year: 1943,
      modifiers: { stability: -0.02, manpowerRate: 0.01 },
      text: "The Nationalist Party becomes a major force in Iraqi politics, with the radical wing pushing for a stronger Iraqi state and civil unrest in the cities. The movement works for sovereignty through politics and protest rather than armed resistance."
    },
    {
      id: "irq_coastal_defence_war", name: "Fortify the Coast", days: 70, x: 12, y: 5, branch: "military", path: "military",
      actions: [{ type: "event", target: "self", event: "irq_ev_war_on_axis" }],
      icon: "f-fort",
      requires: ["irq_reshape_army"],
      year: 1943,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "With the axis threats growing, the coast is fortified further, and the ports are protected against the possibility of a German or Italian attack from the sea."
    },
    {
      id: "irq_homefront", name: "The Home Front", days: 70, x: 6, y: 6, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["irq_war_economy"],
      year: 1943,
      modifiers: { civOutput: 0.02, popGrowth: -0.01 },
      text: "The home front is organised under the occupation, with rationing, civil defence and a population that lives under the shadow of the garrison and the war."
    },
    {
      id: "irq_sabotage", name: "Infrastructure Tensions", days: 70, x: 4, y: 6, branch: "military", path: "military",
      icon: "f-rail",
      requires: ["irq_resistance"],
      year: 1943,
      modifiers: { milOutput: 0.02, stability: -0.02 },
      text: "The nationalist movement applies pressure on the infrastructure that runs the war effort, with strikes and protests over railway and oil transport. The British garrison keeps order, and the tension between the two sides is a constant strain on the country."
    },
    {
      id: "irq_intelligence", name: "Domestic Intelligence", days: 70, x: 2, y: 6, branch: "military", path: "military",
      icon: "f-radar",
      requires: ["irq_resistance"],
      year: 1944,
      modifiers: { researchSpeed: 0.02, stability: 0.02 },
      text: "The government builds a domestic intelligence service to monitor the nationalist movement and the radical officers, feeding information to the British and to the monarchy as they plan their response to the civil unrest."
    },
    {
      id: "irq_air_defence", name: "Air Defence", days: 70, x: 10, y: 6, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["irq_army"],
      year: 1944,
      modifiers: { researchSpeed: 0.02, milOutput: 0.02 },
      text: "Anti-air guns and radar are built along the coast and the cities to protect against the growing air raids of the occupation and the possibility of an axis attack."
    },
    {
      id: "irq_german_defeat", name: "The Axis Defeat", days: 70, x: 8, y: 6, branch: "diplomacy", path: "diplomacy",
      icon: "f-dove",
      requires: ["irq_war_wears_on"],
      year: 1944,
      modifiers: { stability: 0.03 },
      text: "As the Axis retreats in Europe, the pressure on Iraq eases, and nationalists begin to press for the British troops to leave."
    },
    {
      id: "irq_unity", name: "National Unity", days: 70, x: 4, y: 7, branch: "political", path: "political",
      icon: "f-flag",
      requires: ["irq_german_defeat", "irq_war_wears_on"],
      year: 1945,
      modifiers: { stability: 0.03, manpowerRate: 0.01 },
      text: "The country moves toward a period of national unity, with the king, the nationalist movement and the army working together to build a new Iraq for the post-war world."
    },
    {
      id: "irq_rebuild", name: "Rebuild Iraq", days: 70, x: 8, y: 7, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["irq_german_defeat"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war, Iraq turns to rebuilding the railways, ports and cities damaged by the occupation, preparing for a long recovery and a new era."
    },
    {
      id: "irq_independence", name: "The Arab League", days: 70, x: 10, y: 7, branch: "political", path: "political",
      icon: "f-handshake",
      requires: ["irq_rebuild"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "Iraq joins the Arab League in March 1945 and the new United Nations, and nationalists press to revise the 1930 treaty with Britain."
    },
    {
      id: "irq_ruling_govt_holds", name: "The Ruling Government Holds", days: 70, x: 4, y: 4, branch: "political", path: "political",
      icon: "f-crown",
      requires: ["irq_political_turmoil"],
      excludes: ["irq_uprising"],
      year: 1941,
      modifiers: { stability: 0.02 },
      text: "The monarchy and the Nuri al-Sa’ad government hold their ground against the pressure of the radical officers, and Iraq keeps its close ties to Britain through the war. The country is run under the existing order, with its oil, its army and its ties to London intact."
    },
    {
      id: "irq_war_wears_on", name: "The War Wears On", days: 70, x: 14, y: 6, branch: "diplomacy", path: "diplomacy",
      icon: "f-dove",
      requires: ["irq_political_turmoil"],
      year: 1944,
      modifiers: { stability: 0.02, ppPerDay: 0.02 },
      text: "The war in Europe grinds on and Iraq’s role as a supplier of oil and a military base grows. The British keep their hand on the country, and the question of full Iraqi independence is pushed further back, into the war’s final years."
    },
    {"id": "irq_political_crossroads", "name": "The Crossroads of Iraq", "days": 35, "x": 20, "y": 1, "branch": "political", "path": "root", "requires": ["irq_pre_war"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "The interwar Iraqi state stands at a crossroads; its ruling forces decide how Iraq governs itself.", "icon": "f-flag"},
    {"id": "irq_crown_first", "name": "The 1930 Treaty", "days": 35, "x": 16, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["irq_political_crossroads"], "excludes": ["irq_fasc_first", "irq_dem_first", "irq_comm_first"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "The Hashemite monarchy under King Ghazi maintains the 1930 treaty alignment with Britain while Iraq keeps its own administration.", "icon": "f-crown", "actions": [{"type": "event", "target": "self", "event": "irq_ev_treaty_bases"}]},
    {"id": "irq_crown_second", "name": "Nuri al-Said's Governments", "days": 35, "x": 17, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["irq_crown_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 1, "mil": 1}, "text": "Nuri al-Said's governments consolidate the central administration and keep Iraq out of the European war's orbit.", "icon": "f-crown"},
    {"id": "irq_crown_third", "name": "Abd al-Ilah's Regency", "days": 35, "x": 16, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["irq_crown_second"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "After King Ghazi's death, Abd al-Ilah al-Hashemi serves as regent for the young King Faisal II.", "icon": "f-crown", "actions": [{"type": "event", "target": "self", "event": "irq_ev_ghazi_death"}]},
    {"id": "irq_crown_final", "name": "The Hashemite State", "days": 70, "x": 17, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["irq_crown_third"], "year": 1940, "modifiers": {"stability": 0.03, "ppPerDay": 0.02}, "reward": {"ideology": "nonaligned", "spirit": {"id": "irq_spirit_crown", "name": "Hashemite Resolve", "text": "A nonaligned monarchy keeps steady under the regent and king.", "modifiers": {"stability": 0.02}}}, "text": "The Hashemite state endures as a nonaligned monarchy under regent Abd al-Ilah and King Faisal II.", "icon": "f-crown"},
    {"id": "irq_fasc_first", "name": "The Golden Square", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "fascist", "requires": ["irq_political_crossroads"], "excludes": ["irq_crown_first", "irq_dem_first", "irq_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Golden Square officers begin organizing a pro-Axis nationalist movement around military authority.", "icon": "f-fist"},
    {"id": "irq_fasc_second", "name": "The Futuwwa Youth Movement", "days": 35, "x": 19, "y": 3, "branch": "political", "path": "fascist", "requires": ["irq_fasc_first"], "year": 1939, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "The al-Futuwwa youth movement spreads the nationalist, pro-Axis message among students and soldiers.", "icon": "f-fist"},
    {"id": "irq_fasc_third", "name": "Rashid Ali's Rise", "days": 35, "x": 18, "y": 4, "branch": "political", "path": "fascist", "requires": ["irq_fasc_second"], "year": 1940, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "Rashid Ali al-Gaylani builds a following inside the army and prepares a coup against the Hashemite government.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "irq_ev_break_with_italy"}]},
    {"id": "irq_fasc_final", "name": "The Pro-Axis Coup", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "fascist", "requires": ["irq_fasc_third"], "year": 1941, "modifiers": {"ppPerDay": 0.03, "milOutput": 0.02}, "reward": {"ideology": "fascist", "spirit": {"id": "irq_spirit_fasc", "name": "Golden Square Resolve", "text": "A pro-Axis regime seeks German and Italian support while arms work grows.", "modifiers": {"milOutput": 0.02}}}, "text": "Rashid Ali al-Gaylani's 1941 coup installs a pro-Axis regime seeking German and Italian support.", "icon": "f-fist"},
    {"id": "irq_dem_first", "name": "The Ahali Group", "days": 35, "x": 21, "y": 2, "branch": "political", "path": "democratic", "requires": ["irq_political_crossroads"], "excludes": ["irq_crown_first", "irq_fasc_first", "irq_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "The Ahali group's social-democratic reformers begin organizing to widen Iraqi political participation.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "irq_ev_ahali_reforms"}]},
    {"id": "irq_dem_second", "name": "Kamil al-Chadirchi", "days": 35, "x": 22, "y": 3, "branch": "political", "path": "democratic", "requires": ["irq_dem_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Kamil al-Chadirchi carries the reform programme into parliament and public debate.", "icon": "f-ballot"},
    {"id": "irq_dem_third", "name": "The Bakr Sidqi Programme", "days": 35, "x": 21, "y": 4, "branch": "political", "path": "democratic", "requires": ["irq_dem_second"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 1}, "text": "The 1936 Bakr Sidqi government's reform programme gains support among the educated middle class.", "icon": "f-ballot"},
    {"id": "irq_dem_final", "name": "The Democratic Alternative", "days": 70, "x": 22, "y": 5, "branch": "political", "path": "democratic", "requires": ["irq_dem_third"], "year": 1940, "modifiers": {"stability": 0.03, "ppPerDay": 0.02}, "reward": {"ideology": "democratic", "spirit": {"id": "irq_spirit_dem", "name": "Reformist Resolve", "text": "Parliamentary rule institutionalizes a democratic-reformist bloc, with parties arguing openly.", "modifiers": {"civOutput": 0.02}}}, "text": "A democratic-reformist bloc wins the political contest, institutionalizing parliamentary rule.", "icon": "f-ballot"},
    {"id": "irq_comm_first", "name": "The Iraqi Communist Party", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "communist", "requires": ["irq_political_crossroads"], "excludes": ["irq_crown_first", "irq_fasc_first", "irq_dem_first"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "The Iraqi Communist Party under Yusuf Salman Yusuf ('Fahd') begins organizing the working class.", "icon": "f-star"},
    {"id": "irq_comm_second", "name": "Baghdad and Basra Workers", "days": 35, "x": 24, "y": 3, "branch": "political", "path": "communist", "requires": ["irq_comm_first"], "year": 1938, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Workers in Baghdad and Basra join the party's unions and strikes.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "irq_ev_basra_strike"}]},
    {"id": "irq_comm_third", "name": "The Party in the Streets", "days": 35, "x": 23, "y": 4, "branch": "political", "path": "communist", "requires": ["irq_comm_second"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "The party spreads through urban neighborhoods and among young radicals.", "icon": "f-star"},
    {"id": "irq_comm_final", "name": "The Popular Front", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "communist", "requires": ["irq_comm_third"], "year": 1940, "modifiers": {"stability": 0.03, "ppPerDay": 0.02}, "reward": {"ideology": "communist", "spirit": {"id": "irq_spirit_comm", "name": "Worker Resolve", "text": "The party and its allies challenge the old ruling order through a popular front.", "modifiers": {"ppPerDay": 0.02}}}, "text": "The party and its allies build a popular front that challenges the old ruling order.", "icon": "f-star"},
    {"id": "irq_ind_oil", "name": "Kirkuk Oil Fields", "days": 35, "x": 26, "y": 1, "branch": "industry", "requires": ["irq_pre_war"], "year": 1937, "modifiers": {"milBuild": 0.02}, "reward": {"infra": 2, "civ": 1}, "text": "The Kirkuk oil fields of the Iraq Petroleum Company expand production for the Iraqi state.", "icon": "f-factory", "actions": [{"type": "event", "target": "self", "event": "irq_ev_oil_royalties"}]},
    {"id": "irq_ind_pipe", "name": "Pipelines to Haifa and Tripoli", "days": 35, "x": 27, "y": 2, "branch": "industry", "requires": ["irq_ind_oil"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"infra": 2}, "text": "Pipelines carry Kirkuk crude to Haifa and Tripoli, opening Iraqi oil to external markets.", "icon": "f-gears"},
    {"id": "irq_ind_port", "name": "Port of Basra", "days": 35, "x": 26, "y": 3, "branch": "industry", "requires": ["irq_ind_pipe"], "year": 1938, "modifiers": {"civBuild": 0.02}, "reward": {"infra": 2}, "text": "The port of Basra modernizes, giving Iraq a functioning outlet on the Gulf.", "icon": "f-ship"},
    {"id": "irq_ind_rail", "name": "Baghdad Railway", "days": 70, "x": 27, "y": 4, "branch": "industry", "requires": ["irq_ind_port"], "year": 1940, "modifiers": {"civBuild": 0.02}, "reward": {"infra": 3}, "text": "The Baghdad railway is completed in 1940, linking the country's cities and oil districts.", "icon": "f-rail"},
    {"id": "irq_ind_kut", "name": "Kut Barrage and Irrigation", "days": 35, "x": 26, "y": 5, "branch": "industry", "requires": ["irq_ind_rail"], "year": 1939, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 2}, "text": "The Kut barrage and irrigation works raise the Tigris's surplus for fields and towns.", "icon": "f-gears"},
    {"id": "irq_ind_exports", "name": "Dates and Barley Exports", "days": 35, "x": 27, "y": 6, "branch": "industry", "requires": ["irq_ind_kut"], "year": 1939, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 2}, "text": "Dates and barley are shipped out as Iraq's traditional exports expand.", "icon": "f-factory"},
    {"id": "irq_ind_workshops", "name": "Mosul Workshops", "days": 35, "x": 26, "y": 7, "branch": "industry", "requires": ["irq_ind_exports"], "year": 1940, "modifiers": {"milBuild": 0.02}, "reward": {"mil": 2, "tech": ["tools_1"]}, "text": "Mosul workshops turn out tools and parts for the army and the economy.", "icon": "f-factory"},
    {"id": "irq_ind_arsenal", "name": "National Army Arsenal", "days": 70, "x": 27, "y": 8, "branch": "industry", "requires": ["irq_ind_workshops"], "year": 1941, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 3, "tech": ["aa_1"]}, "text": "A national arsenal equips the army and reduces dependence on foreign suppliers.", "icon": "f-gears"},
    {"id": "irq_air_royal_air_force", "name": "The Royal Iraqi Air Force", "days": 70, "x": 29, "y": 1, "branch": "air", "path": "air", "requires": ["irq_pre_war"], "year": 1936, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "The Royal Iraqi Air Force expands its fleet of British-built aircraft, strengthening Iraq's air power.", "icon": "f-star"},
    {"id": "irq_air_rashid_training", "name": "Training at Rashid", "days": 35, "x": 29, "y": 2, "branch": "air", "path": "air", "requires": ["irq_air_royal_air_force"], "year": 1937, "modifiers": {"trainingTime": -0.02}, "reward": {"mil": 1}, "text": "Pilots and ground crews train at the Rashid air base near Baghdad, building new air force personnel.", "icon": "f-eye"},
    {"id": "irq_air_breda_ba65", "name": "Breda Ba.65 Attack Planes", "days": 70, "x": 29, "y": 3, "branch": "air", "path": "air", "requires": ["irq_air_rashid_training"], "year": 1938, "modifiers": {"milOutput": 0.04}, "reward": {"mil": 2}, "text": "Italy delivers Breda Ba.65 attack planes, strengthening the Royal Iraqi Air Force's ground-attack capability.", "icon": "f-star"},
    {"id": "irq_air_northrop_8a", "name": "Northrop 8A Attack Planes", "days": 70, "x": 29, "y": 4, "branch": "air", "path": "air", "requires": ["irq_air_breda_ba65"], "year": 1940, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "The United States supplies Northrop 8A attack planes, giving the Royal Iraqi Air Force a modern ground-attack fleet.", "icon": "f-star"},
    {"id": "irq_army_conscription", "name": "Conscription Applied", "days": 35, "x": 31, "y": 1, "branch": "army", "path": "army", "requires": ["irq_army"], "year": 1936, "modifiers": {"manpowerRate": 0.04}, "reward": {"mil": 1}, "text": "The 1935 conscription law is applied, drawing new recruits into the Royal Iraqi Army.", "icon": "f-flag"},
    {"id": "irq_army_bakr_sidqi_coup", "name": "The Bakr Sidqi Coup", "days": 70, "x": 31, "y": 2, "branch": "army", "path": "army", "requires": ["irq_army_conscription"], "year": 1936, "modifiers": {"stability": -0.03}, "reward": {"mil": 1}, "text": "In October 1936 General Bakr Sidqi leads the Arab world's first modern military coup, and the army becomes the arbiter of Iraqi politics.", "icon": "f-fist"},
    {"id": "irq_army_golden_square", "name": "The Golden Square Officers", "days": 35, "x": 31, "y": 3, "branch": "army", "path": "army", "requires": ["irq_army_bakr_sidqi_coup"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "After Bakr Sidqi's assassination in August 1937, the Golden Square colonels keep great political influence.", "icon": "f-fist"},
    {"id": "irq_army_infantry_divisions", "name": "New Infantry Divisions", "days": 70, "x": 31, "y": 4, "branch": "army", "path": "army", "requires": ["irq_army_golden_square"], "year": 1939, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "New infantry divisions are formed, expanding the Royal Iraqi Army's ground force.", "icon": "f-flag"},
    {"id": "irq_navy_thornycroft_boats", "name": "Thornycroft Patrol Boats", "days": 35, "x": 33, "y": 1, "branch": "navy", "path": "navy", "requires": ["irq_pre_war"], "year": 1937, "modifiers": {"milBuild": 0.02}, "reward": {"mil": 1}, "text": "Thornycroft builds patrol boats in Britain for the river force patrolling the Shatt al-Arab at Basra.", "icon": "f-ship"},
    {"id": "irq_navy_shatt_al_arab", "name": "Shatt al-Arab Guard", "days": 70, "x": 33, "y": 2, "branch": "navy", "path": "navy", "requires": ["irq_navy_thornycroft_boats"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "The river force guards the Shatt al-Arab and the port of Basra, keeping Iraq's southern approaches secure.", "icon": "f-ship"}
  ],
};
