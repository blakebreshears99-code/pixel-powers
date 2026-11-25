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
      icon: "f-coin",
      requires: ["mex_oil_nationalization"],
      year: 1940,
      modifiers: { civOutput: -0.02, stability: -0.02 },
      text: "The foreign powers respond to the nationalisation with an embargo and with economic pressure, straining the economy and the government. The state steps in to stabilise the market, but the problem is only a symptom of a larger crisis."
    },
    {
      id: "mex_american_aid", name: "American Aid", days: 70, x: 2, y: 3, branch: "diplomacy", path: "diplomacy",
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
      text: "The first steel mills are built, and Mexico begins to produce its own steel. This is a major step toward industrial self-sufficiency, and it is the basis for a modern armed forces."
    },
    {
      id: "mex_u_boat_attack", name: "The U-boat Attacks", days: 35, x: 6, y: 4, branch: "military", path: "military",
      icon: "f-ship",
      requires: ["mex_neutrality"],
      year: 1942,
      modifiers: { stability: -0.03, manpowerRate: 0.02 },
      text: "In May 1942 German U-boats attack Mexican ports and merchant ships, sinking several merchant vessels and killing Mexican sailors. The attacks shatter the illusion of neutrality and force a national decision."
    },
    {
      id: "mex_declaration_of_war", name: "Declaration of War", days: 35, x: 10, y: 4, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["mex_u_boat_attack"],
      year: 1942,
      modifiers: { stability: 0.03, milOutput: 0.03 },
      text: "On 5 November 1942, President Ávila Camacho declares war on Germany and Japan. Mexico is now at war with the Axis, and the country will pay for it in blood and in oil."
    },
    {
      id: "mex_war_economy", name: "The War Economy", days: 70, x: 14, y: 4, branch: "economy", path: "economy",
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
      text: "The United States floods Mexico with American equipment, aircraft, trucks and supplies, and the country's army is transformed into a modern force in a matter of years."
    },
    {
      id: "mex_army_field", name: "The Army in the Field", days: 70, x: 8, y: 5, branch: "army", path: "army",
      icon: "f-swords",
      requires: ["mex_mil_expansion"],
      year: 1943,
      modifiers: { manpowerRate: 0.02, trainingTime: -0.02, milOutput: 0.02 },
      text: "The Mexican Army is sent to fight in Central America and the Pacific, where it will serve as a symbol of Mexico's commitment to the Allied cause."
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
      text: "The navy is modernised with new cruisers and destroyers, and the ports of Veracruz and Tampico become centres of a maritime force that will escort the oil trade and the war convoys."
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
      text: "The war ends, and Mexico returns to its long tradition of democratic politics. The country chooses its leaders in free elections, and the post-war era begins."
    }
  ],
};
