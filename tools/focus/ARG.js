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
      text: "In July 1943 the military stages a coup, ending Perón's ministry and beginning a period of military rule."
    },
    {
      id: "arg_war_economy", name: "The War Economy", days: 70, x: 14, y: 4, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["arg_shift"],
      year: 1943,
      modifiers: { milOutput: 0.03, civOutput: -0.02, ppPerDay: 0.02 },
      text: "The economy is reorganised for the war. Factories run on full shift, resources are directed to the front, and the population lives under the shadow of the war effort."
    },
    {
      id: "arg_expeditionary_force", name: "The Expeditionary Force", days: 70, x: 4, y: 5, branch: "army", path: "army",
      icon: "f-swords",
      requires: ["arg_mil_expansion"],
      year: 1943,
      modifiers: { manpowerRate: 0.02, trainingTime: -0.02, milOutput: 0.02 },
      text: "The Argentine Expeditionary Force is sent to Italy, where it will fight in the hills and the plains against the Axis, becoming a symbol of Argentina's commitment to the Allied cause."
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
      text: "In February 1945, President Ortiz declares war on Germany and Italy."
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
      text: "In November 1945 the country votes. Perón wins the election, becoming president for the first time. The military steps back, and the country returns to civilian rule."
    },
    {
      id: "arg_rebuild", name: "Rebuild Argentina", days: 70, x: 14, y: 6, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["arg_allied_victory"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war, Argentina turns to rebuilding the ports, railways and cities, preparing for a long recovery and a new era as a major power in South America."
    }
  ],
};
