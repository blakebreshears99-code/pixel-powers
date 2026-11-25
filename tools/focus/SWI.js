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
      text: "Switzerland enters the 1930s as a federal republic of twenty-six cantons, a neutral state with a long tradition of armed neutrality and a prosperous economy based on banking, precision industry and agriculture. The country is rich, orderly and deeply divided by its cantons and its languages."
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
      id: "swi_redoubd", name: "The National Redoubd", days: 70, x: 4, y: 2, branch: "military", path: "military",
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
      text: "The Swiss steel industry expands, with new mills and refineries, making it self-sufficient in the most important metal of war."
    },
    {
      id: "swi_mobilization", name: "General Mobilisation", days: 70, x: 8, y: 4, branch: "army", path: "army",
      icon: "f-soldier",
      requires: ["swi_milice"],
      year: 1940,
      modifiers: { manpowerRate: 0.02, milOutput: 0.02 },
      text: "In August 1939 the Swiss army is fully mobilised, with over 200,000 men under arms, and the country prepares itself for the possibility of an invasion from Germany or Italy."
    },
    {
      id: "swi_german_attack", name: "The German Blitz", days: 35, x: 0, y: 4, branch: "military", path: "military",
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
      id: "swi_navy", name: "The Swiss Navy", days: 70, x: 0, y: 6, branch: "military", path: "military",
      icon: "f-ship",
      requires: ["swi_air_defence"],
      year: 1944,
      modifiers: { milOutput: 0.02 },
      text: "The Swiss Navy is maintained on the alpine lakes, with patrol boats and small craft that can protect the shores of Lake Geneva and Lake Lucerne against any attack."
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
    }
  ],
};
