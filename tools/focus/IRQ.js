'use strict';

// IRQ focus tree (generated from tree-IRQ.fixed2.json).
module.exports = {
  tag: "IRQ",
  focuses: [
    {
      id: "irq_pre_war", name: "The Mandate", days: 70, x: 6, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02 },
      text: "Iraq begins the 1930s as a British mandate, a young kingdom under King Faisal II, whose reign began in 1933, with power tempered by the British high commissioner and the oil companies that run the nation’s wealth."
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
      icon: "f-tank",
      requires: ["irq_free_officers", "irq_axis_ties"],
      year: 1941,
      modifiers: { stability: -0.03, manpowerRate: 0.02 },
      text: "In April 1941 the Radical Officers stage an uprising, seizing power and inviting German advisors into Baghdad. The kingdom is thrown into civil war, and Britain moves within days to intervene."
    },
    {
      id: "irq_british_intervention", name: "The British Intervention", days: 35, x: 8, y: 4, branch: "military", path: "military",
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
      text: "After the defeat, the British take control of the government. The Free Officers are arrested, the monarchy is weakened, and the country is run under British direction."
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
      text: "With the axis defeated in Europe, the pressure on Iraq eases, and the British begin to talk of a transition to full Iraqi independence."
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
      id: "irq_independence", name: "The Road to Independence", days: 70, x: 10, y: 7, branch: "political", path: "political",
      icon: "f-handshake",
      requires: ["irq_rebuild"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "The treaty with Britain is signed, and Iraq moves toward full independence, a new chapter in the history of the Middle East that will be written in the decades to come."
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
    }
  ],
};
