'use strict';

// BEL focus tree (generated from tree-BEL.fixed2.json).
module.exports = {
  tag: "BEL",
  focuses: [
    {
      id: "bel_return_to_neutrality", name: "Return to Independent Neutrality", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02 },
      reward: { civ: 2 },
      text: "Belgium re-affirms its independent neutrality, balancing between the great powers while steeling itself for a war that is closing in on the continent."
    },
    {
      id: "bel_kw_line", name: "Strengthen the K-W Line", days: 60, x: 1, y: 1, branch: "military",
      icon: "f-factory",
      requires: ["bel_return_to_neutrality"],
      year: 1936,
      modifiers: { milOutput: 0.01 },
      reward: { mil: 2 },
      text: "Concrete bunkers and machine-gun nests are added along the K-W Line, the first great chain of fortresses to face an advance from the east."
    },
    {
      id: "bel_albert_canal_forts", name: "Albert Canal Fortifications", days: 60, x: 1, y: 2, branch: "military",
      icon: "f-factory",
      requires: ["bel_kw_line"],
      year: 1937,
      modifiers: { milOutput: 0.01 },
      reward: { mil: 2 },
      text: "The waterway that separates Belgium from France is lined with new forts, making the approach to Brussels a gauntlet of fire."
    },
    {
      id: "bel_eben_emael", name: "Eben-Emael Fortress", days: 60, x: 1, y: 3, branch: "military",
      icon: "f-factory",
      requires: ["bel_albert_canal_forts"],
      year: 1937,
      modifiers: { milOutput: 0.01 },
      reward: { tech: ["art_1"] },
      text: "The hilltop fortress of Eben-Emael is rebuilt and deepened, its command posts hidden beneath the earth to guard the southern approaches to Brussels."
    },
    {
      id: "bel_congo_resources", name: "Congo's Resources", days: 70, x: 1, y: 4, branch: "economy",
      icon: "f-factory",
      requires: ["bel_eben_emael"],
      year: 1938,
      modifiers: { civOutput: 0.02 },
      reward: { infra: 1 },
      text: "The colonial administration opens the mineral wealth of the Belgian Congo to the war effort, sending rubber, copper and uranium to the home front."
    },
    {
      id: "bel_army_mobilization", name: "Army Mobilisation", days: 70, x: 1, y: 5, branch: "army",
      icon: "f-soldier",
      requires: ["bel_congo_resources"],
      year: 1938,
      modifiers: { manpowerRate: 0.002, trainingTime: -0.02 },
      reward: { mil: 2 },
      text: "General Baudin's plan is put into practice: reserves are called up, depots filled and training ground begins in earnest across the whole kingdom."
    },
    {
      id: "bel_leopold_vs_gov", name: "The King's Dilemma", days: 60, x: 1, y: 6, branch: "political",
      icon: "f-speech",
      requires: ["bel_army_mobilization"],
      year: 1939,
      modifiers: { stability: -0.01 },
      reward: { spirit: 2 },
      text: "Leopold III and the government pull in opposite directions over the road to war. The kingdom must choose whose cause it will fight for."
    },
    {
      id: "bel_king_alone", name: "The King's Rule", days: 60, x: 4, y: 6, branch: "political",
      icon: "f-crown",
      requires: ["bel_leopold_vs_gov"],
      excludes: ["bel_govt_control"],
      year: 1939,
      modifiers: { stability: -0.01 },
      reward: { spirit: 2 },
      text: "Leopold III dissolves the parliament and takes personal control of the state. The crown commands the army, and the old monarchy endures."
    },
    {
      id: "bel_govt_control", name: "Government in Command", days: 60, x: 5, y: 6, branch: "political",
      icon: "f-ballot",
      requires: ["bel_leopold_vs_gov"],
      excludes: ["bel_king_alone"],
      year: 1939,
      modifiers: { stability: 0.01 },
      reward: { spirit: 2 },
      text: "The cabinet prevails. Leopold III is set aside, and the elected government assumes full authority to lead Belgium through the coming storm."
    },
    {
      id: "bel_exile_outlook", name: "The Road to Exile", days: 45, x: 1, y: 7, branch: "political",
      icon: "f-flag",
      requires: ["bel_leopold_vs_gov"],
      excludes: ["bel_king_alone", "bel_govt_control"],
      year: 1940,
      modifiers: { stability: -0.01 },
      reward: { spirit: 2 },
      text: "With Brussels in the path of the inevitable, the kingdom prepares for the worst. The crown and the cabinet brace themselves for a government in exile."
    },
    {
      id: "bel_military_industry", name: "Military Industry", days: 70, x: 4, y: 1, branch: "industry",
      icon: "f-factory",
      requires: ["bel_kw_line"],
      year: 1936,
      modifiers: { milOutput: 0.02 },
      reward: { tech: ["tools_1"] },
      text: "The factories of the industrial belt turn their output to war: rifles, ammunition and shells in increasing numbers."
    },
    {
      id: "bel_air_defence", name: "Air Defence", days: 70, x: 4, y: 2, branch: "air",
      icon: "f-plane",
      requires: ["bel_military_industry"],
      year: 1937,
      modifiers: { milOutput: 0.01 },
      reward: { tech: ["aa_1"] },
      text: "Fighter squadrons are raised and anti-aircraft batteries sited around the capital to contest the skies over Brussels."
    },
    {
      id: "bel_navy_reform", name: "Navy Reform", days: 70, x: 4, y: 3, branch: "navy",
      icon: "f-ship",
      requires: ["bel_air_defence"],
      year: 1938,
      modifiers: { manpowerRate: 0.001 },
      reward: { tech: ["dd_0"] },
      text: "The coastguard and destroyer flotilla are reorganised under a single command, ready to defend the coasts of the North Sea and the Channel."
    },
    {
      id: "bel_industrial_drive", name: "Industrial Drive", days: 70, x: 5, y: 5, branch: "industry",
      icon: "f-factory",
      requires: ["bel_army_mobilization"],
      year: 1938,
      modifiers: { milOutput: 0.02, civOutput: 0.01 },
      reward: { tech: ["construction_1"] },
      text: "A national industrial drive puts every mill, mine and works on the war effort, with new factories rising on the banks of the Esch and the Sambre."
    },
    {
      id: "bel_railway_network", name: "Railway Network", days: 70, x: 5, y: 7, branch: "industry",
      icon: "f-factory",
      requires: ["bel_industrial_drive"],
      year: 1939,
      modifiers: { civOutput: 0.01 },
      reward: { infra: 1 },
      text: "The railways are rebuilt and double-tracked to move troops and materiel quickly from the fortresses to the front."
    },
    {
      id: "bel_synthetic_fuel", name: "Synthetic Fuel", days: 70, x: 5, y: 8, branch: "economy",
      icon: "f-factory",
      requires: ["bel_railway_network"],
      year: 1940,
      modifiers: { civOutput: 0.02 },
      reward: { tech: ["synth_fuel"] },
      text: "Experimental plants begin to turn coal into fuel, easing the strain on the petroleum that Belgium does not have of its own."
    },
    {
      id: "bel_merchant_marine", name: "Belgian Merchant Marine", days: 70, x: 6, y: 5, branch: "navy",
      icon: "f-ship",
      requires: ["bel_army_mobilization"],
      year: 1938,
      modifiers: { manpowerRate: 0.001 },
      reward: { tech: ["cv_1"] },
      text: "The merchant fleet is expanded and placed under naval command, its convoys vital to the supply lines of the Allied war effort."
    },
    {
      id: "bel_coastal_defence", name: "Coastal Defence", days: 70, x: 6, y: 6, branch: "navy",
      icon: "f-ship",
      requires: ["bel_merchant_marine"],
      year: 1939,
      modifiers: { milOutput: 0.01 },
      reward: { mil: 1 },
      text: "Harbour coasts and beaches are fortified with new batteries and mines, making the approach to Belgian ports a hazard for any enemy fleet."
    },
    {
      id: "bel_exile_navy", name: "The Navy Awaits", days: 45, x: 6, y: 7, branch: "navy",
      icon: "f-ship",
      requires: ["bel_coastal_defence"],
      year: 1940,
      modifiers: { manpowerRate: 0.001 },
      reward: { spirit: 2 },
      text: "The surviving fleet prepares to sail under a foreign flag, its crews trained for a war that may be fought on the other side of the sea."
    },
    {
      id: "bel_military_training", name: "Military Training", days: 70, x: 7, y: 5, branch: "army",
      icon: "f-soldier",
      requires: ["bel_army_mobilization"],
      year: 1938,
      modifiers: { trainingTime: -0.02 },
      reward: { mil: 1 },
      text: "New training grounds are built and the army's officers' corps expanded, raising the standard of the Belgian soldier."
    },
    {
      id: "bel_mechanised_divisions", name: "Mechanised Divisions", days: 70, x: 7, y: 6, branch: "army",
      icon: "f-tank",
      requires: ["bel_military_training"],
      year: 1939,
      modifiers: { milOutput: 0.01 },
      reward: { tech: ["mt_1"] },
      text: "Belgium's first true tank divisions are formed, their crews trained in the open fields of the Walloon countryside."
    },
    {
      id: "bel_exile_army", name: "The Army Awaits", days: 45, x: 7, y: 7, branch: "army",
      icon: "f-soldier",
      requires: ["bel_mechanised_divisions"],
      year: 1940,
      modifiers: { manpowerRate: 0.002 },
      reward: { spirit: 2 },
      text: "Belgian regiments prepare to fight on foreign soil, training with the forces that will one day carry them home to a free Belgium."
    },
    {
      id: "bel_home_defence", name: "Home Defence", days: 60, x: 2, y: 0, branch: "military",
      icon: "f-shelter",
      requires: ["bel_return_to_neutrality"],
      year: 1937,
      modifiers: { civOutput: 0.01 },
      reward: { civ: 1 },
      text: "Civil defence is organised and the population is trained for the hardships of war, with air-raid shelters and first-aid stations in every town."
    },
    {
      id: "bel_diplomatic_isolation", name: "Diplomatic Isolation", days: 60, x: 3, y: 0, branch: "diplomacy",
      icon: "f-handshake",
      requires: ["bel_return_to_neutrality"],
      year: 1937,
      modifiers: { stability: 0.02 },
      reward: { civ: 1 },
      text: "Belgium's neutrality is recognised by the great powers, though the isolation does little to prevent the coming storm."
    }
  ],
};
