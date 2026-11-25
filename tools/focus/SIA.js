'use strict';

// SIA focus tree (generated from tree-SIA.fixed2.json).
module.exports = {
  tag: "SIA",
  focuses: [
    {
      id: "sia_pre_war", name: "Neutral Foundation", days: 70, x: 6, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02 },
      text: "Siam settles into cautious neutrality in 1936, modernising its institutions and military while watching the gathering storm in Europe and the Pacific."
    },
    {
      id: "sia_army_modernisation", name: "Modern Army", days: 70, x: 0, y: 1, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["sia_pre_war"],
      year: 1937,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The Royal Thai Army is reorganised and modernised, purchasing rifles and artillery and training regiments for defensive operations in the northern borderlands."
    },
    {
      id: "sia_industrialisation", name: "Industrial Modernisation", days: 70, x: 6, y: 1, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["sia_pre_war"],
      year: 1937,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Investment flows into factories, railways and the rice trade so the home front can support a larger state and a larger army."
    },
    {
      id: "sia_air_force", name: "Build the Air Force", days: 70, x: 8, y: 1, branch: "air", path: "air",
      icon: "f-plane",
      requires: ["sia_industrialisation"],
      year: 1938,
      modifiers: { researchSpeed: 0.02 },
      text: "The Royal Thai Air Force is expanded with new fighter, reconnaissance and transport squadrons based at fields along the Chao Phraya and in the north."
    },
    {
      id: "sia_navy", name: "Royal Navy", days: 70, x: 4, y: 1, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["sia_army_modernisation"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "The Royal Thai Navy rebuilds its river fleet along the Chao Phraya and the southern coasts, adding patrol boats and coastal defence guns."
    },
    {
      id: "sia_rail", name: "Railway Expansion", days: 70, x: 8, y: 2, branch: "industry", path: "industry",
      icon: "f-rail",
      requires: ["sia_industrialisation"],
      year: 1938,
      modifiers: { ppPerDay: 0.03, civOutput: 0.02 },
      text: "The railway network is extended toward the northern and western borders, shortening supply lines and moving troops and rice more quickly."
    },
    {
      id: "sia_defence_line", name: "Rebuild the Frontier", days: 70, x: 0, y: 2, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["sia_army_modernisation"],
      year: 1939,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "Fortresses, observation posts and wire are added along the northern and western borders to deter invasion and protect the rice provinces."
    },
    {
      id: "sia_indochina_crisis", name: "The French Indochina Crisis", days: 70, x: 6, y: 2, branch: "diplomacy", path: "diplomacy",
      icon: "f-map",
      requires: ["sia_pre_war"],
      year: 1940,
      modifiers: { stability: -0.02 },
      text: "Japan occupies northern French Indochina in 1940. Siam, caught between Japan and France, leans toward Tokyo and protects its own northern borders."
    },
    {
      id: "sia_corridor", name: "The Northern Border Dispute", days: 70, x: 4, y: 3, branch: "political", path: "political",
      icon: "f-map",
      requires: ["sia_indochina_crisis"],
      year: 1941,
      modifiers: { stability: 0.02 },
      text: "Siam is in a tense standoff with French Indochina over the disputed northern border, with both sides massing troops and diplomats negotiating a settlement."
    },
    {
      id: "sia_align_japan", name: "Align with Japan", days: 70, x: 2, y: 3, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["sia_indochina_crisis"],
      excludes: ["sia_hold_neutrality"],
      year: 1941,
      modifiers: { milOutput: 0.03, stability: -0.03 },
      text: "Siam signs an alliance with Japan, binding the kingdom to the Japanese war effort in the Pacific and accepting Japanese garrisons at home."
    },
    {
      id: "sia_hold_neutrality", name: "Hold Neutrality", days: 70, x: 10, y: 3, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["sia_indochina_crisis"],
      excludes: ["sia_align_japan"],
      year: 1941,
      modifiers: { stability: 0.03 },
      text: "Siam refuses to formalise an alliance with Japan, insisting on strict neutrality and seeking to play the great powers off against one another."
    },
    {
      id: "sia_burma_railway", name: "The Burma Railway", days: 70, x: 2, y: 4, branch: "industry", path: "industry",
      icon: "f-rail",
      requires: ["sia_align_japan"],
      year: 1943,
      modifiers: { ppPerDay: 0.03, manpowerRate: 0.01 },
      text: "Japanese-directed labourers and crews build the Burma Railway through Siam, a vast and brutal project that reshapes the countryside and the labour force."
    },
    {
      id: "sia_occupation", name: "Deepening Occupation", days: 70, x: 6, y: 4, branch: "political", path: "political",
      icon: "f-crown",
      requires: ["sia_align_japan"],
      year: 1942,
      modifiers: { stability: -0.03, civOutput: -0.02 },
      text: "Japanese garrisons grow and control tightens over Siam's cities, economy and press. The throne and the bureaucracy find it increasingly difficult to resist."
    },
    {
      id: "sia_neutral_economy", name: "Neutral Trade", days: 70, x: 10, y: 4, branch: "economy", path: "economy",
      icon: "f-coin",
      requires: ["sia_hold_neutrality"],
      year: 1942,
      modifiers: { civOutput: 0.03, ppPerDay: 0.02 },
      text: "Keeping its distance from the alliance, Siam opens its ports to both sides and tries to profit from the war while avoiding any formal commitment."
    },
    {
      id: "sia_army_occupied", name: "Army Under the Japanese", days: 70, x: 0, y: 4, branch: "army", path: "army",
      icon: "f-soldier",
      requires: ["sia_align_japan"],
      year: 1943,
      modifiers: { manpowerRate: 0.01, milOutput: 0.02 },
      text: "Thai units are drawn into Japanese service, fighting in Burma and Malaya and in the home islands, while the regular army is kept for internal security."
    },
    {
      id: "sia_free_thailand", name: "The Free Thailand Movement", days: 70, x: 4, y: 5, branch: "political", path: "political",
      icon: "f-fist",
      requires: ["sia_occupation"],
      year: 1944,
      modifiers: { stability: 0.03, manpowerRate: 0.01 },
      text: "A clandestine movement led by disaffected officers and diplomats rises against the Japanese, building a resistance network and seeking Allied support."
    },
    {
      id: "sia_bombing", name: "Allied Bombing", days: 70, x: 6, y: 5, branch: "military", path: "military",
      icon: "f-bomber",
      requires: ["sia_align_japan"],
      year: 1945,
      modifiers: { civOutput: -0.02, ppPerDay: -0.02 },
      text: "American air forces begin bombing Siam's refineries, railways and industrial targets, disrupting the Japanese war effort in the region."
    },
    {
      id: "sia_resistance_arms", name: "Arm the Resistance", days: 70, x: 2, y: 5, branch: "military", path: "military",
      icon: "f-rifle",
      requires: ["sia_free_thailand"],
      year: 1944,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "Allied agents smuggle weapons and radio sets into Siam, arming the resistance and strengthening its capacity to disrupt Japanese logistics."
    },
    {
      id: "sia_homefront", name: "Rationing and Rises", days: 70, x: 8, y: 5, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["sia_occupation"],
      year: 1944,
      modifiers: { civOutput: 0.02, popGrowth: 0.01 },
      text: "The home front is organised with rationing and civil defence, while the cost of war and Japanese extraction squeezes ordinary Thais."
    },
    {
      id: "sia_surrender", name: "The Japanese Surrender", days: 35, x: 6, y: 6, branch: "military", path: "military",
      icon: "f-swords",
      requires: ["sia_align_japan"],
      year: 1945,
      modifiers: { stability: -0.03 },
      text: "Japan surrenders in August 1945. Thai units disperse, the Japanese garrison collapses, and the country is thrown into a short period of uncertainty."
    },
    {
      id: "sia_purge", name: "The Purge", days: 70, x: 4, y: 6, branch: "political", path: "political",
      icon: "f-speech",
      requires: ["sia_surrender"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "The new government purges Japanese collaborators from the civil service, the military and the press, and restores the old order in a rapid, uneasy cleanup."
    },
    {
      id: "sia_postwar", name: "Rebuild Siam", days: 70, x: 8, y: 6, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["sia_surrender"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war Siam turns to rebuilding the railways, refineries and cities damaged by bombing and war, preparing for a long recovery."
    },
    {
      id: "sia_neutral_postwar", name: "Post-War Neutrality", days: 70, x: 10, y: 6, branch: "diplomacy", path: "diplomacy",
      icon: "f-dove",
      requires: ["sia_hold_neutrality"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "Siam emerges from the war as a neutral kingdom, rebuilding its diplomatic position and refusing to be drawn into any new bloc."
    }
  ],
};
