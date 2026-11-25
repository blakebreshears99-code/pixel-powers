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
      text: "Brazil is the world's leading rubber exporter, and the tapping of the trees in the north is a pillar of the economy. The companies that control the harvest will soon find themselves at the centre of the war."
    },
    {
      id: "bra_army", name: "The Brazilian Army", days: 70, x: 4, y: 1, branch: "army", path: "army",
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
      icon: "f-handshake",
      requires: ["bra_rubber"],
      year: 1938,
      modifiers: { stability: 0.03, ppPerDay: 0.02 },
      text: "With Europe at war, Brazil uses its position as the world's leading rubber exporter to win the support of the United States. American loans and guarantees are exchanged for the promise to keep the rubber flowing."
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
      text: "In February 1942 German U-boats attack Brazilian ports and merchant ships, sinking vessels and killing Brazilian sailors. The attacks shatter the illusion of neutrality and force a national decision."
    },
    {
      id: "bra_declaration_of_war", name: "Declaration of War", days: 35, x: 10, y: 4, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["bra_u_boat_attack"],
      year: 1942,
      modifiers: { stability: 0.03, milOutput: 0.03 },
      text: "On 1 July 1942, President Vargas declares war on Germany, Italy and Japan. Brazil is now at war with the Axis, and the country will pay for it in blood and in steel."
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
    }
  ],
};
