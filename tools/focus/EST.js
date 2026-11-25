'use strict';

// EST focus tree (generated from tree-EST.fixed2.json).
module.exports = {
  tag: "EST",
  focuses: [
    {
      id: "est_kallas_rule", name: "The Kallas Government", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-crown",
      year: 1936,
      modifiers: { stability: 0.03 },
      text: "Jaan Kallas leads an independent Estonia, a young republic that balances the ambitions of the great powers while it builds its institutions and its identity."
    },
    {
      id: "est_education", name: "Education and Culture", days: 70, x: 0, y: 1, branch: "political",
      icon: "f-fist",
      requires: ["est_kallas_rule"],
      year: 1937,
      modifiers: { popGrowth: 0.02, civOutput: 0.02 },
      text: "Expansion of schools and universities strengthens the Estonian nation, giving the republic the educated populace and institutions it needs to survive the coming storm."
    },
    {
      id: "est_soviet_ultimatum", name: "The Soviet Ultimatum", days: 70, x: 0, y: 2, branch: "political",
      icon: "f-flag",
      requires: ["est_education"],
      year: 1940,
      modifiers: { stability: -0.02 },
      text: "The Soviet Union demands the stationing of Soviet troops in Estonia. The government is forced to accept, a humiliating step that marks the beginning of the end of independence."
    },
    {
      id: "est_soviet_occupation", name: "Soviet Occupation", days: 70, x: 0, y: 3, branch: "political",
      icon: "f-flag",
      requires: ["est_soviet_ultimatum"],
      year: 1940,
      modifiers: { stability: -0.03 },
      text: "The Soviet Union occupies Estonia, and a Soviet puppet regime is installed in Tallinn. The republic is absorbed into the Estonian Soviet Socialist Republic, ending its sovereignty."
    },
    {
      id: "est_german_invasion", name: "The German Invasion", days: 70, x: 0, y: 4, branch: "political",
      icon: "f-flag",
      requires: ["est_soviet_occupation"],
      year: 1941,
      modifiers: { stability: -0.02 },
      text: "In 1941 the German army sweeps through Estonia, overrunning the Soviet garrison. A puppet government is installed, and the country is drawn into the war on the Axis side."
    },
    {
      id: "est_resistance", name: "The Resistance Movement", days: 70, x: 0, y: 5, branch: "political",
      icon: "f-swords",
      requires: ["est_german_invasion"],
      year: 1943,
      modifiers: { stability: 0.02 },
      text: "Under occupation, a resistance movement grows up to fight the occupiers, with sabotage, intelligence and armed action against the enemy."
    },
    {
      id: "est_liberation", name: "Liberation and Aftermath", days: 70, x: 0, y: 6, branch: "political",
      icon: "f-crown",
      requires: ["est_german_invasion"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "As the war ends and the Soviet front advances, Estonia is reoccupied and the post-war order is settled. The country looks forward to a new beginning after the devastation of the war."
    },
    {
      id: "est_forestry", name: "Forestry and Timber", days: 70, x: 4, y: 0, branch: "economy",
      icon: "f-house",
      requires: ["est_kallas_rule"],
      year: 1936,
      modifiers: { civOutput: 0.03, popGrowth: 0.02 },
      text: "The Estonian forests are a vital resource; management and export of timber bring wealth to the republic and underpin much of its industry."
    },
    {
      id: "est_industry_1938", name: "Industry and Trade", days: 70, x: 4, y: 1, branch: "economy",
      icon: "f-factory",
      requires: ["est_forestry"],
      year: 1938,
      modifiers: { civOutput: 0.03, ppPerDay: 0.01 },
      text: "Small factories, ship repair and the growing trade with Europe give Estonia a more diversified and resilient economy."
    },
    {
      id: "est_soviet_economy", name: "The Soviet Economy", days: 70, x: 4, y: 2, branch: "economy",
      icon: "f-factory",
      requires: ["est_soviet_occupation"],
      year: 1940,
      modifiers: { civOutput: 0.02, manpowerRate: 0.02 },
      text: "Under Soviet rule the economy is reorganised into a planned system, with collectivisation of the land and centralised industry replacing the free market."
    },
    {
      id: "est_wartime_production", name: "Wartime Production", days: 70, x: 4, y: 3, branch: "economy",
      icon: "f-gears",
      requires: ["est_soviet_economy"],
      year: 1943,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "The occupied country's industry is turned to support the war effort, with factories producing equipment for the armies that pass through."
    },
    {
      id: "est_reconstruction", name: "Reconstruction", days: 70, x: 4, y: 4, branch: "economy",
      icon: "f-house",
      requires: ["est_wartime_production"],
      year: 1945,
      modifiers: { civBuild: 0.03, popGrowth: 0.02 },
      text: "After the war the country looks to rebuild what was lost, restoring agriculture, industry and the civic life that the conflict disrupted."
    },
    {
      id: "est_army", name: "The Estonian Army", days: 70, x: 8, y: 0, branch: "army",
      icon: "f-rifle",
      requires: ["est_kallas_rule"],
      year: 1936,
      modifiers: { milOutput: 0.03, manpowerRate: 0.02 },
      text: "The Estonian Army is raised to defend the young republic, with units stationed along the border to guard against the threats of the great powers."
    },
    {
      id: "est_military_modernisation", name: "Military Modernisation", days: 70, x: 8, y: 1, branch: "army",
      icon: "f-rifle",
      requires: ["est_army"],
      year: 1938,
      modifiers: { milOutput: 0.03, trainingTime: -0.02 },
      text: "The army receives modern rifles, light artillery and better training, preparing it for the conflicts that the era brings."
    },
    {
      id: "est_defence_tallinn", name: "Defence of Tallinn", days: 70, x: 8, y: 2, branch: "army",
      icon: "f-fort",
      requires: ["est_military_modernisation"],
      year: 1939,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "The capital and the surrounding region are fortified to resist any invasion, with fortifications and reserves concentrated on the western and northern borders."
    },
    {
      id: "est_resistance_arming", name: "Armed Resistance", days: 70, x: 8, y: 3, branch: "army",
      icon: "f-swords",
      requires: ["est_german_invasion"],
      year: 1941,
      modifiers: { milOutput: 0.02, trainingTime: -0.02 },
      text: "Under occupation, partisans and irregular units form up to fight the occupiers, with weapons and supplies gathered in secret for the war of liberation."
    },
    {
      id: "est_liberation_ops", name: "Liberation Operations", days: 70, x: 8, y: 4, branch: "army",
      icon: "f-swords",
      requires: ["est_resistance_arming"],
      year: 1944,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "As the front moves through Estonia, Soviet forces and resistance push out the occupiers, reclaiming the country for the freedom."
    },
    {
      id: "est_air_force", name: "The Air Force", days: 70, x: 12, y: 0, branch: "air",
      icon: "f-plane",
      requires: ["est_kallas_rule"],
      year: 1936,
      modifiers: { researchSpeed: 0.02 },
      text: "A small air force is raised to provide air cover and reconnaissance, with a few fighters and light aircraft for the republic."
    },
    {
      id: "est_air_training", name: "Air Training and Airfields", days: 70, x: 12, y: 1, branch: "air",
      icon: "f-radar",
      requires: ["est_air_force"],
      year: 1938,
      modifiers: { civOutput: 0.02, researchSpeed: 0.02 },
      text: "New airfields and expanded pilot training give the air force a more capable and responsive force."
    },
    {
      id: "est_air_defence", name: "Air Defence Network", days: 70, x: 12, y: 2, branch: "air",
      icon: "f-radar",
      requires: ["est_german_invasion"],
      year: 1941,
      modifiers: { milOutput: 0.02, researchSpeed: 0.02 },
      text: "Antiaircraft guns and early-warning stations are laid out to guard the coasts and the capital against air raids."
    },
    {
      id: "est_air_liberation", name: "Liberation Aviation", days: 70, x: 12, y: 3, branch: "air",
      icon: "f-plane",
      requires: ["est_liberation_ops"],
      year: 1944,
      modifiers: { milOutput: 0.02, researchSpeed: 0.02 },
      text: "When the war turns, the air force is reassembled to support the liberation of the country, with fighters and reconnaissance aircraft in service."
    },
    {
      id: "est_industry", name: "The Industrial Base", days: 70, x: 16, y: 0, branch: "industry",
      icon: "f-gears",
      requires: ["est_kallas_rule"],
      year: 1936,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Timber, paper and light manufacturing form the core of the Estonian industry, with new plants and infrastructure built up."
    },
    {
      id: "est_soviet_industry", name: "Soviet Industry", days: 70, x: 16, y: 1, branch: "industry",
      icon: "f-factory",
      requires: ["est_soviet_occupation"],
      year: 1940,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "The Soviet Union builds heavy industry in the occupied country, with steel, machinery and armaments plants integrated into the Soviet economy."
    },
    {
      id: "est_resistance_industry", name: "Resistance and Supply", days: 70, x: 16, y: 2, branch: "industry",
      icon: "f-gears",
      requires: ["est_resistance_arming"],
      year: 1943,
      modifiers: { milOutput: 0.02, civBuild: 0.02 },
      text: "The resistance network develops its own small-scale production and supply lines, with workshops and depots operating in secret."
    },
    {
      id: "est_post_war_industry", name: "Post-War Industry", days: 70, x: 16, y: 3, branch: "industry",
      icon: "f-factory",
      requiresAny: ["est_liberation", "est_german_invasion"],
      year: 1945,
      modifiers: { civBuild: 0.03, civOutput: 0.03 },
      text: "When the war ends, the country rebuilds its industrial base, with new factories and infrastructure to serve the free state that follows."
    }
  ],
};
