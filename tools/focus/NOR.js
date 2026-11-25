'use strict';

// NOR focus tree (generated from tree-NOR.fixed2.json).
module.exports = {
  tag: "NOR",
  focuses: [
    {
      id: "nor_pre_war", name: "Wary Neutrality", days: 70, x: 8, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02 },
      text: "After the 1934 elections Norway settles into a cautious neutral stance, keeping close ties with Britain while trying to avoid provoking Germany."
    },
    {
      id: "nor_defense_policy", name: "Rebuild the Defence Line", days: 70, x: 4, y: 1, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["nor_pre_war"],
      year: 1937,
      modifiers: { milOutput: 0.03 },
      text: "The cabinet orders a large-scale rebuild of the coastal defence line, adding new batteries and fortresses along the western and northern coasts."
    },
    {
      id: "nor_british_ties", name: "Closeness with Britain", days: 35, x: 12, y: 1, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["nor_pre_war"],
      year: 1938,
      modifiers: { stability: 0.02 },
      text: "Norway deepens its quiet alliance with Britain, exchanging intelligence and agreeing to lend a hand if Britain's interests are threatened."
    },
    {
      id: "nor_industrialisation", name: "Industrial Modernisation", days: 70, x: 8, y: 2, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["nor_pre_war"],
      year: 1937,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Investment is poured into industry and infrastructure so the economy can support a larger armed forces and the home front."
    },
    {
      id: "nor_army_modernisation", name: "Modern Army", days: 70, x: 2, y: 2, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["nor_defense_policy"],
      year: 1937,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The Royal Norwegian Army is reorganised and modernised, with new units trained for defensive operations in mountainous terrain."
    },
    {
      id: "nor_navy_modernisation", name: "Royal Navy Rebuild", days: 70, x: 6, y: 2, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["nor_defense_policy"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "The Royal Norwegian Navy rebuilds its fleet with new destroyers and coastal patrol craft, prepared for the North Sea and the northern waters."
    },
    {
      id: "nor_air_force", name: "Build the Air Force", days: 70, x: 10, y: 2, branch: "air", path: "air",
      icon: "f-plane",
      requires: ["nor_industrialisation"],
      year: 1939,
      modifiers: { researchSpeed: 0.02 },
      text: "The Royal Norwegian Air Force is expanded with new fighter and reconnaissance squadrons based at coastal airfields."
    },
    {
      id: "nor_armour", name: "Armour for the North", days: 70, x: 2, y: 3, branch: "army", path: "army",
      icon: "f-tank",
      requires: ["nor_army_modernisation"],
      year: 1939,
      modifiers: { milOutput: 0.03 },
      text: "Norway buys and begins to produce tanks and self-propelled guns for the defensive line, with new units raised to protect the coasts."
    },
    {
      id: "nor_coastal_defence", name: "Fortress Norway", days: 70, x: 6, y: 3, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["nor_defense_policy"],
      year: 1939,
      modifiers: { milOutput: 0.02, stability: 0.02 },
      text: "The coastal batteries and fortresses are completed, creating a dense ring of defence around the most important harbours and straits."
    },
    {
      id: "nor_oil", name: "North Sea Oil", days: 70, x: 10, y: 3, branch: "economy", path: "economy",
      icon: "f-oil",
      requires: ["nor_industrialisation"],
      year: 1939,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "Norway develops its oil and gas resources, securing a long-term energy source and a valuable export for the war economy."
    },
    {
      id: "nor_invasion", name: "German Invasion", days: 35, x: 8, y: 4, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["nor_pre_war"],
      year: 1940,
      modifiers: { stability: -0.03 },
      text: "In April 1940 Germany invades neutral Norway, seizing the ports and forcing the government into exile with Britain."
    },
    {
      id: "nor_exile_gov", name: "Government in Exile", days: 70, x: 6, y: 5, branch: "political", path: "political",
      icon: "f-speech",
      requires: ["nor_invasion"],
      year: 1940,
      modifiers: { stability: 0.02, researchSpeed: 0.02 },
      text: "The Norwegian government continues to operate from London, directing the war effort and rallying the home front from abroad."
    },
    {
      id: "nor_resistance", name: "Build the Resistance", days: 70, x: 4, y: 6, branch: "political", path: "political",
      icon: "f-fist",
      requires: ["nor_exile_gov"],
      year: 1941,
      modifiers: { stability: 0.03, manpowerRate: 0.01 },
      text: "Norway forms a resistance network in the occupied territories, organising sabotage, intelligence and the supply of arms to the fighters."
    },
    {
      id: "nor_quisling", name: "Quisling Regime", days: 70, x: 12, y: 6, branch: "political", path: "political",
      icon: "f-crown",
      requires: ["nor_exile_gov"],
      year: 1941,
      modifiers: { stability: -0.02, manpowerRate: 0.01 },
      text: "The collaborationist regime of Werner Quisling takes control of occupied Norway, working with Germany and betraying the Norwegian people."
    },
    {
      id: "nor_resistance_sabotage", name: "Sabotage Campaign", days: 70, x: 4, y: 7, branch: "military", path: "military",
      icon: "f-fist",
      requires: ["nor_resistance"],
      year: 1942,
      modifiers: { milOutput: 0.02, stability: 0.02 },
      text: "The resistance launches a campaign of sabotage against German railways, ports and industry, slowing the enemy's war effort."
    },
    {
      id: "nor_intelligence", name: "Resistance Intelligence", days: 70, x: 6, y: 7, branch: "diplomacy", path: "diplomacy",
      icon: "f-eye",
      requires: ["nor_resistance"],
      year: 1942,
      modifiers: { researchSpeed: 0.02 },
      text: "The resistance builds a reliable intelligence network, gathering and passing information to the Allied forces in Europe."
    },
    {
      id: "nor_resource_loss", name: "Resource Loss", days: 70, x: 10, y: 5, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["nor_invasion"],
      year: 1941,
      modifiers: { civOutput: -0.02, ppPerDay: -0.02 },
      text: "German forces extract Norway's oil, iron and other resources, weakening the Norwegian war economy while supporting the enemy."
    },
    {
      id: "nor_navy_fight", name: "Navy in the North", days: 70, x: 8, y: 6, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["nor_navy_modernisation"],
      year: 1941,
      modifiers: { milOutput: 0.03 },
      text: "The surviving Royal Norwegian Navy fights in the North Sea and around the Norwegian coasts, protecting shipping and harassing the enemy."
    },
    {
      id: "nor_army_occupied", name: "Army Under Occupation", days: 70, x: 2, y: 6, branch: "army", path: "army",
      icon: "f-soldier",
      requires: ["nor_army_modernisation"],
      year: 1941,
      modifiers: { manpowerRate: 0.01 },
      text: "Norwegian units that remain in the occupied territory are used for limited security duties, while the main army is scattered and in exile."
    },
    {
      id: "nor_supply_lines", name: "Supply the Front", days: 70, x: 10, y: 6, branch: "economy", path: "economy",
      icon: "f-rail",
      requires: ["nor_invasion"],
      year: 1942,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "Allied forces open supply lines to Norway, bringing in weapons and matériel that the resistance and remaining units can use."
    },
    {
      id: "nor_coastal_defence2", name: "Rebuild Coastal Defences", days: 70, x: 0, y: 7, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["nor_coastal_defence"],
      year: 1943,
      modifiers: { milOutput: 0.03 },
      text: "Norwegian engineers rebuild and strengthen the coastal batteries, restoring parts of the defence line for the eventual fighting."
    },
    {
      id: "nor_anti_air", name: "Anti-Aircraft Networks", days: 70, x: 10, y: 7, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["nor_air_force"],
      year: 1943,
      modifiers: { milOutput: 0.02 },
      text: "Norway builds up anti-aircraft guns and early-warning radar to protect the coastal cities and shipping lanes from the enemy air force."
    },
    {
      id: "nor_homefront", name: "Homes and Rationing", days: 70, x: 11, y: 6, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["nor_resource_loss"],
      year: 1943,
      modifiers: { civOutput: 0.02, popGrowth: 0.02 },
      text: "The home front is organised with rationing, civil defence and work to keep the civilian population fed and protected under occupation."
    },
    {
      id: "nor_nuclear_knowledge", name: "The Uranium Project", days: 70, x: 12, y: 7, branch: "air", path: "air",
      icon: "f-flask",
      requires: ["nor_air_force"],
      year: 1940,
      modifiers: { researchSpeed: 0.03 },
      text: "Norwegian uranium is shipped out to the Allies as part of the secret Uranium Project, contributing to early atomic research."
    },
    {
      id: "nor_soviet_aid", name: "Soviet Entry into the War", days: 70, x: 8, y: 5, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["nor_exile_gov"],
      year: 1945,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "In June 1945 the Soviet Union enters the war against Germany, opening land routes into Norway via Sweden and Finland for its own strategic purposes."
    },
    {
      id: "nor_resistance_uprising", name: "The Resistance Campaign", days: 70, x: 14, y: 7, branch: "military", path: "military",
      icon: "f-fist",
      requires: ["nor_resistance_sabotage"],
      year: 1944,
      modifiers: { milOutput: 0.03, stability: 0.03 },
      text: "The resistance continues its campaign of sabotage against German railways, ports and industry, and passes intelligence to the Allied forces."
    },
    {
      id: "nor_liberation", name: "Liberation of Norway", days: 35, x: 8, y: 7, branch: "political", path: "political",
      icon: "f-star",
      requires: ["nor_exile_gov"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "Allied forces liberate Norway from German occupation in May 1945. The war ends and the country is free again."
    },
    {
      id: "nor_postwar", name: "Rebuild Norway", days: 70, x: 2, y: 7, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["nor_liberation"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war, Norway focuses on rebuilding the country, repairing the damage of occupation and preparing for a peaceful future."
    }
  ],
};
