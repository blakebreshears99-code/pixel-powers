'use strict';

// LAT focus tree (generated from tree-LAT.fixed2.json).
module.exports = {
  tag: "LAT",
  focuses: [
    {
      id: "lat_banks_rule", name: "The Latvian Republic", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-crown",
      year: 1936,
      modifiers: { stability: 0.03 },
      text: "Latvia is an independent republic in the late 1930s, a young state that balances the competing pressures of the great powers while it builds its own identity and institutions."
    },
    {
      id: "lat_state_building", name: "Building the State", days: 70, x: 0, y: 1, branch: "political",
      icon: "f-fist",
      requires: ["lat_banks_rule"],
      year: 1937,
      modifiers: { popGrowth: 0.02, civOutput: 0.02 },
      text: "The government strengthens the civil service, the courts and the schools, giving the republic the institutional backbone it needs to survive the coming storm."
    },
    {
      id: "lat_german_pact", name: "The Molotov-Ribbentrop Pact", days: 70, x: 0, y: 2, branch: "political",
      icon: "f-flag",
      requires: ["lat_state_building"],
      year: 1939,
      modifiers: { stability: 0.02 },
      text: "The Molotov-Ribbentrop Pact draws Latvia into a secret protocol, and for the moment it buys a fragile reprieve while the great powers' ambitions close in from every side."
    },
    {
      id: "lat_latgale", name: "The Soviet Ultimatum", days: 70, x: 0, y: 3, branch: "political",
      icon: "f-flag",
      requires: ["lat_german_pact"],
      year: 1939,
      modifiers: { stability: -0.02 },
      text: "The Soviet Union issues an ultimatum demanding that Soviet troops be stationed in the eastern part of the country, and the republic, squeezed between the great powers, can only accept."
    },
    {
      id: "lat_soviet_occupation", name: "Soviet Occupation", days: 70, x: 0, y: 4, branch: "political",
      icon: "f-flag",
      requires: ["lat_latgale"],
      year: 1940,
      modifiers: { stability: -0.03 },
      text: "In 1940 the Soviet Union occupies the rest of Latvia, and a Soviet puppet regime is installed in Riga. The republic is absorbed into the Latvian Soviet Socialist Republic."
    },
    {
      id: "lat_german_occupation", name: "The German Invasion", days: 70, x: 0, y: 5, branch: "political",
      icon: "f-flag",
      requires: ["lat_soviet_occupation"],
      year: 1941,
      modifiers: { stability: -0.02 },
      text: "In 1941 the German army sweeps through Latvia, overrunning the Soviet garrison. A puppet government is installed, and the country is drawn into the war on the Axis side."
    },
    {
      id: "lat_legion", name: "The Latvian Legion", days: 70, x: 0, y: 6, branch: "political",
      icon: "f-swords",
      requires: ["lat_german_occupation"],
      year: 1944,
      modifiers: { stability: 0.02 },
      text: "The Latvian Legion serves alongside Germany on the Eastern Front, a controversial body that draws men from the occupied country to fight in the German war, most notably in the late 1944 final battles after the collapse of the German army."
    },
    {
      id: "lat_liberation", name: "Liberation and Aftermath", days: 70, x: 0, y: 7, branch: "political",
      icon: "f-crown",
      requires: ["lat_german_occupation"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "As the war ends and the Soviet front advances, Latvia is reoccupied and the post-war order is settled. The country looks forward to a new beginning after the devastation of the war."
    },
    {
      id: "lat_livestock", name: "Livestock and Agriculture", days: 70, x: 4, y: 0, branch: "economy",
      icon: "f-house",
      requires: ["lat_banks_rule"],
      year: 1936,
      modifiers: { civOutput: 0.03, popGrowth: 0.02 },
      text: "The Latvian countryside is rich in livestock and grain, and the export of meat and produce gives the republic a solid economic base."
    },
    {
      id: "lat_ports", name: "The Ports of Riga", days: 70, x: 4, y: 1, branch: "economy",
      icon: "f-rail",
      requires: ["lat_livestock"],
      year: 1938,
      modifiers: { civOutput: 0.03, ppPerDay: 0.01 },
      text: "Riga and Liepāja are the main ports, and their expansion brings trade and industry to the coast, strengthening the republic's links with Europe."
    },
    {
      id: "lat_soviet_economy", name: "The Soviet Economy", days: 70, x: 4, y: 2, branch: "economy",
      icon: "f-factory",
      requires: ["lat_soviet_occupation"],
      year: 1940,
      modifiers: { civOutput: 0.02, manpowerRate: 0.02 },
      text: "Under Soviet rule the economy is reorganised into a planned system, with collectivisation and centralised industry replacing the free market."
    },
    {
      id: "lat_wartime_production", name: "Wartime Production", days: 70, x: 4, y: 3, branch: "economy",
      icon: "f-gears",
      requires: ["lat_soviet_economy"],
      year: 1943,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "The occupied country's industry is turned to support the war effort, with factories producing equipment for the armies that fight through."
    },
    {
      id: "lat_reconstruction", name: "Reconstruction", days: 70, x: 4, y: 4, branch: "economy",
      icon: "f-house",
      requires: ["lat_wartime_production"],
      year: 1945,
      modifiers: { civBuild: 0.03, popGrowth: 0.02 },
      text: "After the war the country looks to rebuild what was lost, restoring agriculture, industry and the civic life that the conflict disrupted."
    },
    {
      id: "lat_army", name: "The Latvian Army", days: 70, x: 8, y: 0, branch: "army",
      icon: "f-rifle",
      requires: ["lat_banks_rule"],
      year: 1936,
      modifiers: { milOutput: 0.03, manpowerRate: 0.02 },
      text: "The Latvian Army is raised to defend the republic, with units stationed along the borders to guard against the threats of the great powers."
    },
    {
      id: "lat_military_modernisation", name: "Military Modernisation", days: 70, x: 8, y: 1, branch: "army",
      icon: "f-rifle",
      requires: ["lat_army"],
      year: 1938,
      modifiers: { milOutput: 0.03, trainingTime: -0.02 },
      text: "The army receives modern rifles, light artillery and better training, preparing it for the conflicts that the era brings."
    },
    {
      id: "lat_defence_riga", name: "Defence of Riga", days: 70, x: 8, y: 2, branch: "army",
      icon: "f-fort",
      requires: ["lat_military_modernisation"],
      year: 1939,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "The capital and the surrounding region are fortified to resist any invasion, with fortifications and reserves concentrated on the western and northern borders."
    },
    {
      id: "lat_resistance", name: "The Resistance", days: 70, x: 8, y: 3, branch: "army",
      icon: "f-swords",
      requires: ["lat_german_occupation"],
      year: 1941,
      modifiers: { milOutput: 0.02, trainingTime: -0.02 },
      text: "Under occupation, a resistance movement grows up to fight the occupiers, with sabotage and intelligence work against the enemy."
    },
    {
      id: "lat_liberation_ops", name: "Liberation Operations", days: 70, x: 8, y: 4, branch: "army",
      icon: "f-swords",
      requires: ["lat_resistance"],
      year: 1944,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "As the front moves through Latvia, resistance and regular forces combine to push out the occupiers, reclaiming the country."
    },
    {
      id: "lat_air_force", name: "The Air Force", days: 70, x: 12, y: 0, branch: "air",
      icon: "f-plane",
      requires: ["lat_banks_rule"],
      year: 1936,
      modifiers: { researchSpeed: 0.02 },
      text: "A small air force is raised to provide air cover and reconnaissance, with a few fighters and light aircraft for the republic."
    },
    {
      id: "lat_air_training", name: "Air Training and Airfields", days: 70, x: 12, y: 1, branch: "air",
      icon: "f-radar",
      requires: ["lat_air_force"],
      year: 1938,
      modifiers: { civOutput: 0.02, researchSpeed: 0.02 },
      text: "New airfields and expanded pilot training give the air force a more capable and responsive force."
    },
    {
      id: "lat_air_defence", name: "Air Defence Network", days: 70, x: 12, y: 2, branch: "air",
      icon: "f-radar",
      requires: ["lat_german_occupation"],
      year: 1941,
      modifiers: { milOutput: 0.02, researchSpeed: 0.02 },
      text: "Antiaircraft guns and early-warning stations are laid out to guard the coasts and the capital against air raids."
    },
    {
      id: "lat_air_liberation", name: "Liberation Aviation", days: 70, x: 12, y: 3, branch: "air",
      icon: "f-plane",
      requires: ["lat_liberation_ops"],
      year: 1944,
      modifiers: { milOutput: 0.02, researchSpeed: 0.02 },
      text: "When the war turns, the air force is reassembled to support the liberation of the country, with fighters and reconnaissance aircraft in service."
    },
    {
      id: "lat_industry", name: "The Industrial Base", days: 70, x: 16, y: 0, branch: "industry",
      icon: "f-gears",
      requires: ["lat_banks_rule"],
      year: 1936,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Timber, paper and light manufacturing form the core of the Latvian industry, with new plants and infrastructure built up."
    },
    {
      id: "lat_soviet_industry", name: "Soviet Industry", days: 70, x: 16, y: 1, branch: "industry",
      icon: "f-factory",
      requires: ["lat_soviet_occupation"],
      year: 1940,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "The Soviet Union builds heavy industry in the occupied country, with steel, machinery and armaments plants integrated into the Soviet economy."
    },
    {
      id: "lat_war_industry", name: "War Industry", days: 70, x: 16, y: 2, branch: "industry",
      icon: "f-gears",
      requires: ["lat_wartime_production"],
      year: 1943,
      modifiers: { milOutput: 0.03, civBuild: 0.02 },
      text: "The war effort drives the expansion of military production, with new plants for munitions and vehicles built to meet the demands of the conflict."
    },
    {
      id: "lat_post_war_industry", name: "Post-War Industry", days: 70, x: 16, y: 3, branch: "industry",
      icon: "f-factory",
      requires: ["lat_liberation"],
      year: 1945,
      modifiers: { civBuild: 0.03, civOutput: 0.03 },
      text: "When the war ends, the country rebuilds its industrial base, with new factories and infrastructure to serve the state that follows."
    }
  ],
};
