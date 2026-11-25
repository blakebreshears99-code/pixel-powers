'use strict';

// IRE focus tree (generated from tree-IRE.fixed2.json).
module.exports = {
  tag: "IRE",
  focuses: [
    {
      id: "ire_de_valera_rule", name: "De Valera's Rule", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-crown",
      year: 1936,
      modifiers: { stability: 0.03 },
      text: "Eamon De Valera leads an independent Ireland that has moved beyond the old party politics into a strong one-party state, with the constitution of 1937 reshaping the country's relationship to Britain."
    },
    {
      id: "ire_constitution_1937", name: "The 1937 Constitution", days: 70, x: 0, y: 1, branch: "political",
      icon: "f-fist",
      requires: ["ire_de_valera_rule"],
      year: 1937,
      modifiers: { stability: 0.02 },
      text: "The new constitution removes the formal link to the British Crown and declares the state to be Irish, laying the groundwork for a fully sovereign republic."
    },
    {
      id: "ire_english_southern_irish", name: "English and Southern Irish", days: 70, x: 0, y: 2, branch: "political",
      icon: "f-flag",
      requires: ["ire_constitution_1937"],
      year: 1938,
      modifiers: { popGrowth: 0.02 },
      text: "The country's two communities, the English-speaking south and the Irish-speaking west, are drawn into a national consensus as the shadow of the approaching war grows."
    },
    {
      id: "ire_emergency_powers", name: "Emergency Powers", days: 70, x: 0, y: 3, branch: "political",
      icon: "f-fist",
      requires: ["ire_english_southern_irish"],
      year: 1939,
      modifiers: { stability: 0.02, milOutput: 0.03 },
      text: "When the war reaches Europe, De Valera declares a state of emergency and brings military authority to bear over the entire country, preparing for a war that will not be fought on Irish soil."
    },
    {
      id: "ire_neutrality", name: "Neutrality in the War", days: 70, x: 0, y: 4, branch: "political",
      icon: "f-flag",
      requires: ["ire_emergency_powers"],
      year: 1939,
      modifiers: { stability: 0.02 },
      text: "Ireland declares itself neutral and refuses to join the Allied or Axis blocs, a stance that keeps the country out of the fighting but brings the skies and the coast under threat."
    },
    {
      id: "ire_second_white", name: "The Lend-Lease Controversy", days: 70, x: 0, y: 5, branch: "political",
      icon: "f-flag",
      requires: ["ire_neutrality"],
      year: 1941,
      modifiers: { stability: 0.03 },
      text: "In 1941, after the U-boat campaign and the landings in North Africa, the United States extends Lend-Lease to Ireland, but De Valera resists the gesture and the country keeps its neutrality, with the aid kept quiet to avoid an alliance."
    },
    {
      id: "ire_republic_referendum", name: "Road to a Republic", days: 70, x: 0, y: 6, branch: "political",
      icon: "f-crown",
      requires: ["ire_second_white"],
      year: 1949,
      modifiers: { stability: 0.02 },
      text: "The final step toward full independence: the state declares itself a republic by act in December 1949, a decision that breaks the last formal link to Britain and leaves the 1937 constitution in force."
    },
    {
      id: "ire_war_economy", name: "The War Economy", days: 70, x: 4, y: 0, branch: "economy",
      icon: "f-factory",
      requires: ["ire_emergency_powers"],
      year: 1939,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Ireland mobilises its industry for the war effort, expanding steel, rubber and munitions production to support the national defence and the trade with the neutral bloc."
    },
    {
      id: "ire_rubber_and_iron", name: "Rubber and Iron", days: 70, x: 4, y: 1, branch: "economy",
      icon: "f-steel",
      requires: ["ire_war_economy"],
      year: 1940,
      modifiers: { civOutput: 0.03 },
      text: "Ireland imports rubber, iron and other critical raw materials for the war effort, building up domestic storage to withstand any long blockade."
    },
    {
      id: "ire_agricultural_rations", name: "Agricultural Rations", days: 70, x: 4, y: 2, branch: "economy",
      icon: "f-house",
      requires: ["ire_war_economy"],
      year: 1941,
      modifiers: { popGrowth: 0.02, civOutput: 0.02 },
      text: "The country's farms are redirected toward military and civilian needs, with rations introduced to keep the population fed through the war years."
    },
    {
      id: "ire_rail_and_road", name: "Rail and Road", days: 70, x: 4, y: 3, branch: "economy",
      icon: "f-rail",
      requires: ["ire_rubber_and_iron"],
      year: 1942,
      modifiers: { civBuild: 0.02, civOutput: 0.02 },
      text: "The railway and road network is upgraded to handle the increased military and civilian traffic, with new lines and bridges built to connect the coasts and the interior."
    },
    {
      id: "ire_lend_lease", name: "Lend-Lease for Ireland", days: 70, x: 4, y: 4, branch: "economy",
      icon: "f-factory",
      requires: ["ire_agricultural_rations"],
      year: 1942,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Under the pressure of the war, Ireland accepts aid from the United States and Britain, a concession to the Allies that is kept quiet to preserve the country's neutrality."
    },
    {
      id: "ire_industries_1943", name: "Industries of the Late War", days: 70, x: 4, y: 5, branch: "economy",
      icon: "f-factory",
      requires: ["ire_rail_and_road"],
      year: 1943,
      modifiers: { civOutput: 0.03, milOutput: 0.03 },
      text: "By 1943 the Irish industrial base is substantially larger than in 1939, with new factories for munitions, transport and shipbuilding, giving the country a real war economy."
    },
    {
      id: "ire_defence_organise", name: "Defence Organised", days: 70, x: 8, y: 0, branch: "army",
      icon: "f-rifle",
      requires: ["ire_emergency_powers"],
      year: 1939,
      modifiers: { milOutput: 0.03, manpowerRate: 0.02 },
      text: "The Irish Army is reorganised under a new command structure, with units raised in the west and the south to guard the coast and the approaches to the island."
    },
    {
      id: "ire_coastal_defence", name: "Coastal Defence", days: 70, x: 8, y: 1, branch: "army",
      icon: "f-fort",
      requires: ["ire_defence_organise"],
      year: 1940,
      modifiers: { milOutput: 0.03 },
      text: "Guns and searchlights are installed along the Irish coast to deter any enemy raid or invasion, with the ports and airfields put under active guard."
    },
    {
      id: "ire_tanks_1941", name: "Tanks for the Post-War Army", days: 70, x: 8, y: 2, branch: "army",
      icon: "f-tank",
      requires: ["ire_industry_1944"],
      year: 1945,
      modifiers: { milOutput: 0.02, trainingTime: -0.02 },
      text: "With the war ending, the first armoured units of the post-war army are planned and raised, with tanks and half-tracks bought from the post-war supply lines to guard the rear areas and the approaches to the capital."
    },
    {
      id: "ire_navy", name: "The Naval Service", days: 70, x: 8, y: 3, branch: "navy",
      icon: "f-plane",
      requires: ["ire_defence_organise"],
      year: 1941,
      modifiers: { milOutput: 0.02 },
      text: "The Irish Naval Service is expanded to patrol the coasts and the approaches to the island, with new patrol vessels and a small flotilla of destroyers."
    },
    {
      id: "ire_air_defence", name: "Air Defence", days: 70, x: 8, y: 4, branch: "air",
      icon: "f-radar",
      requires: ["ire_defence_organise"],
      year: 1942,
      modifiers: { milOutput: 0.02, researchSpeed: 0.02 },
      text: "The Irish Air Service is equipped with fighters and antiaircraft guns to guard the coasts and the capital, with radar stations built at the main airfields."
    },
    {
      id: "ire_resistance", name: "The IRA", days: 70, x: 8, y: 5, branch: "military",
      icon: "f-swords",
      requires: ["ire_air_defence"],
      year: 1943,
      modifiers: { milOutput: 0.02, stability: -0.02 },
      text: "In unoccupied Ireland the internal security issue comes to the fore: the IRA campaign in the countryside keeps the army and the police on constant alert, and the campaign weighs on the country's stability."
    },
    {
      id: "ire_industry_1944", name: "Industry and Armament", days: 70, x: 12, y: 0, branch: "industry",
      icon: "f-gears",
      requires: ["ire_industries_1943"],
      year: 1944,
      modifiers: { milOutput: 0.03, civOutput: 0.03 },
      text: "The war industry is at its peak, with new plants for shells, aircraft and transport, and the labour force drawn from the factories and the farms."
    },
    {
      id: "ire_shipbuilding", name: "Shipbuilding", days: 70, x: 12, y: 1, branch: "industry",
      icon: "f-factory",
      requires: ["ire_industry_1944"],
      year: 1944,
      modifiers: { milOutput: 0.03, milBuild: 0.02 },
      text: "New shipyards are opened to build patrol vessels, trawlers and small warships, with the docks and dry-docks expanded to handle the growing order book."
    },
    {
      id: "ire_radar_network", name: "Radar Network", days: 70, x: 12, y: 2, branch: "industry",
      icon: "f-radar",
      requires: ["ire_shipbuilding"],
      year: 1945,
      modifiers: { researchSpeed: 0.03 },
      text: "A radar network is built along the coasts and the approaches to the capital, with early-warning stations and a central plotting room at the capital."
    },
    {
      id: "ire_chemicals", name: "Chemicals and Ammunition", days: 70, x: 12, y: 3, branch: "industry",
      icon: "f-flask",
      requires: ["ire_radar_network"],
      year: 1945,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "New chemical plants produce explosives, dyes and medicines, and the ammunition depots at the main ports are filled with shell and cartridge production for the war effort."
    },
    {
      id: "ire_rebuild_plan", name: "The Post-War Rebuild Plan", days: 70, x: 12, y: 4, branch: "industry",
      icon: "f-house",
      requires: ["ire_chemicals"],
      year: 1945,
      modifiers: { civBuild: 0.03, popGrowth: 0.02 },
      text: "The government lays out a plan for rebuilding the country after the war, with new housing, schools and factories to replace what the conflict has damaged and to serve the next generation."
    },
    {
      id: "ire_post_war", name: "The Post-War State", days: 70, x: 16, y: 0, branch: "political",
      icon: "f-crown",
      requires: ["ire_industry_1944"],
      year: 1945,
      modifiers: { stability: 0.03, civOutput: 0.03 },
      text: "When the war ends, Ireland is a sovereign state with a modernised economy and a small but capable army. The path to a republic remains open, and the country turns to rebuilding."
    }
  ],
};
