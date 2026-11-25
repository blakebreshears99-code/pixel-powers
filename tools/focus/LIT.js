'use strict';

// LIT focus tree (generated from tree-LIT.fixed2.json).
module.exports = {
  tag: "LIT",
  focuses: [
    {
      id: "lit_smetana_rule", name: "The Smetana Government", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-crown",
      year: 1936,
      modifiers: { stability: 0.03 },
      text: "Antanas Smetana leads an independent Lithuania that has grown from a fragile republic into a stronger, more centralised state, with the army and the civil service tightened against the growing threats of the era."
    },
    {
      id: "lit_modernisation", name: "Modernisation of the State", days: 70, x: 0, y: 1, branch: "political",
      icon: "f-fist",
      requires: ["lit_smetana_rule"],
      year: 1937,
      modifiers: { popGrowth: 0.02, civOutput: 0.02 },
      text: "Administrative reforms, expanded education and a stronger central bureaucracy bring order to the young republic and lay the groundwork for the changes to come."
    },
    {
      id: "lit_constitution_1938", name: "The June 28 Constitution", days: 70, x: 0, y: 2, branch: "political",
      icon: "f-fist",
      requires: ["lit_modernisation"],
      year: 1938,
      modifiers: { stability: 0.02 },
      text: "A new constitution concentrates power in the executive and weakens parliament, a step Smetana takes to steady the state against the pressure of foreign powers."
    },
    {
      id: "lit_soviet_ultimatum", name: "The Soviet Ultimatum", days: 70, x: 0, y: 3, branch: "political",
      icon: "f-flag",
      requires: ["lit_constitution_1938"],
      year: 1939,
      modifiers: { stability: -0.02 },
      text: "The Soviet Union demands the stationing of Soviet troops on Lithuanian soil. The Lithuanian government is forced to accept, a humiliating step that marks the beginning of the end of independence."
    },
    {
      id: "lit_soviet_occupation", name: "Soviet Occupation", days: 70, x: 0, y: 4, branch: "political",
      icon: "f-flag",
      requires: ["lit_soviet_ultimatum"],
      year: 1940,
      modifiers: { stability: -0.03 },
      text: "The Soviet Union occupies Lithuania, and a Soviet puppet regime is installed in Vilnius. The republic is absorbed into the Lithuanian Soviet Socialist Republic, ending its sovereignty."
    },
    {
      id: "lit_gov_in_exile", name: "The Government in Exile", days: 70, x: 0, y: 5, branch: "political",
      icon: "f-flag",
      requires: ["lit_soviet_occupation"],
      year: 1943,
      modifiers: { stability: 0.02 },
      text: "After the war drags on, a government in exile is formed in the United States in 1943, claiming to be the legitimate authority of a free Lithuania."
    },
    {
      id: "lit_independence_restored", name: "Soviet Re-Occupation", days: 70, x: 0, y: 6, branch: "political",
      icon: "f-crown",
      requires: ["lit_gov_in_exile"],
      year: 1945,
      modifiers: { stability: -0.02 },
      text: "When the war ends, the Soviet Union reasserts control over Lithuania. The country remains under Soviet occupation as part of the Soviet bloc, and independence is never restored."
    },
    {
      id: "lit_agriculture", name: "Agricultural Modernisation", days: 70, x: 4, y: 0, branch: "economy",
      icon: "f-house",
      requires: ["lit_smetana_rule"],
      year: 1936,
      modifiers: { civOutput: 0.03, popGrowth: 0.02 },
      text: "The Lithuanian countryside is the backbone of the economy; modernisation of farming and the export of grain and livestock strengthens the state."
    },
    {
      id: "lit_industry_1938", name: "Industry and Trade", days: 70, x: 4, y: 1, branch: "economy",
      icon: "f-factory",
      requires: ["lit_agriculture"],
      year: 1938,
      modifiers: { civOutput: 0.03, ppPerDay: 0.01 },
      text: "Small factories, timber processing and the growing trade with Europe give Lithuania a more diversified and resilient economy."
    },
    {
      id: "lit_soviet_economy", name: "The Soviet Economy", days: 70, x: 4, y: 2, branch: "economy",
      icon: "f-factory",
      requires: ["lit_soviet_occupation"],
      year: 1940,
      modifiers: { civOutput: 0.02, manpowerRate: 0.02 },
      text: "Under Soviet rule the economy is reorganised into a planned system, with collectivisation of the land and centralised industry replacing the free market."
    },
    {
      id: "lit_wartime_production", name: "Wartime Production", days: 70, x: 4, y: 3, branch: "economy",
      icon: "f-gears",
      requires: ["lit_soviet_economy"],
      year: 1943,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "The occupied country's industry is turned to support the war effort, with factories producing equipment for the armies that pass through."
    },
    {
      id: "lit_reconstruction", name: "Reconstruction", days: 70, x: 4, y: 4, branch: "economy",
      icon: "f-house",
      requires: ["lit_wartime_production"],
      year: 1945,
      modifiers: { civBuild: 0.03, popGrowth: 0.02 },
      text: "After the war the country looks to rebuild what was lost, restoring agriculture, industry and the civic life that the conflict disrupted."
    },
    {
      id: "lit_army", name: "The Lithuanian Army", days: 70, x: 8, y: 0, branch: "army",
      icon: "f-rifle",
      requires: ["lit_smetana_rule"],
      year: 1936,
      modifiers: { milOutput: 0.03, manpowerRate: 0.02 },
      text: "The Lithuanian Army is raised to defend the young republic, with units stationed along the border to guard against the threats of the great powers."
    },
    {
      id: "lit_military_modernisation", name: "Military Modernisation", days: 70, x: 8, y: 1, branch: "army",
      icon: "f-rifle",
      requires: ["lit_army"],
      year: 1938,
      modifiers: { milOutput: 0.03, trainingTime: -0.02 },
      text: "The army receives modern rifles, light artillery and better training, preparing it for the conflicts that the era brings."
    },
    {
      id: "lit_defence_vilnius", name: "Defence of Vilnius", days: 70, x: 8, y: 2, branch: "army",
      icon: "f-fort",
      requires: ["lit_military_modernisation"],
      year: 1939,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "The capital and the surrounding region are fortified to resist any invasion, with fortifications and reserves concentrated on the western and northern borders."
    },
    {
      id: "lit_air_force", name: "The Air Force", days: 70, x: 12, y: 0, branch: "air",
      icon: "f-plane",
      requires: ["lit_smetana_rule"],
      year: 1936,
      modifiers: { researchSpeed: 0.02 },
      text: "A small air force is raised to provide air cover and reconnaissance, with a few fighters and light aircraft for the republic."
    },
    {
      id: "lit_air_training", name: "Air Training and Airfields", days: 70, x: 12, y: 1, branch: "air",
      icon: "f-radar",
      requires: ["lit_air_force"],
      year: 1938,
      modifiers: { civOutput: 0.02, researchSpeed: 0.02 },
      text: "New airfields and expanded pilot training give the air force a more capable and responsive force."
    },
    {
      id: "lit_exile_aviation", name: "Exile Aviation", days: 70, x: 12, y: 2, branch: "air",
      icon: "f-plane",
      requires: ["lit_gov_in_exile"],
      year: 1943,
      modifiers: { researchSpeed: 0.02, milOutput: 0.02 },
      text: "During the occupation, a small air unit is maintained in exile to support the resistance and preserve the tradition of the Lithuanian air service."
    },
    {
      id: "lit_air_defence", name: "Air Defence Network", days: 70, x: 12, y: 3, branch: "air",
      icon: "f-radar",
      requires: ["lit_gov_in_exile"],
      year: 1944,
      modifiers: { milOutput: 0.02, researchSpeed: 0.02 },
      text: "Antiaircraft guns and early-warning stations are laid out to guard the coasts and the capital against air raids."
    },
    {
      id: "lit_industry", name: "The Industrial Base", days: 70, x: 16, y: 0, branch: "industry",
      icon: "f-gears",
      requires: ["lit_smetana_rule"],
      year: 1936,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Timber, paper and light manufacturing form the core of the Lithuanian industry, with new plants and infrastructure built up."
    },
    {
      id: "lit_soviet_industry", name: "Soviet Industry", days: 70, x: 16, y: 1, branch: "industry",
      icon: "f-factory",
      requires: ["lit_soviet_occupation"],
      year: 1940,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "The Soviet Union builds heavy industry in the occupied country, with steel, machinery and armaments plants integrated into the Soviet economy."
    },
    {
      id: "lit_post_war_industry", name: "Post-War Industry", days: 70, x: 16, y: 3, branch: "industry",
      icon: "f-factory",
      requires: ["lit_independence_restored"],
      year: 1945,
      modifiers: { civBuild: 0.03, civOutput: 0.03 },
      text: "When the war ends, the country rebuilds its industrial base, with new factories and infrastructure to serve the state that follows."
    }
  ],
};
