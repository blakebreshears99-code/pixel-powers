'use strict';

// NZL focus tree (generated from tree-NZL.fixed2.json).
module.exports = {
  tag: "NZL",
  focuses: [
    {
      id: "nzl_labor_government", name: "Government of Labour", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-ballot",
      year: 1936,
      modifiers: { stability: 0.02 },
      text: "Samuel Langs' Labour government holds the premiership into the war, steering domestic policy toward security of work and social welfare even as the skies darken."
    },
    {
      id: "nzl_social_security", name: "Social Security Expansion", days: 70, x: 0, y: 1, branch: "political",
      icon: "f-house",
      requires: ["nzl_labor_government"],
      year: 1937,
      modifiers: { civOutput: 0.03 },
      text: "The Labour government extends public works, unemployment insurance and pension relief, easing the strain of the depression on households."
    },
    {
      id: "nzl_war_council", name: "War Council", days: 35, x: 0, y: 2, branch: "political",
      icon: "f-flag",
      requires: ["nzl_social_security"],
      year: 1939,
      modifiers: { stability: 0.01 },
      text: "A wartime council of ministers is convened to coordinate defence planning with the Commonwealth and the British government."
    },
    {
      id: "nzl_labour_wartime", name: "National Takes Power", days: 35, x: 0, y: 3, branch: "political",
      icon: "f-flag",
      requires: ["nzl_war_council"],
      year: 1940,
      modifiers: { stability: 0.03, manpowerRate: 0.01 },
      text: "Joe Clark becomes Prime Minister as the war deepens, bringing a firm hand to domestic mobilisation and welfare."
    },
    {
      id: "nzl_home_guard", name: "Home Guard", days: 35, x: 0, y: 4, branch: "political",
      icon: "f-fist",
      requires: ["nzl_labour_wartime"],
      year: 1941,
      modifiers: { manpowerRate: 0.01 },
      text: "Civilian volunteers are organised into the Home Guard to guard against invasion and free regular troops for overseas service."
    },
    {
      id: "nzl_civil_defence", name: "Civil Defence", days: 35, x: 0, y: 5, branch: "political",
      icon: "f-flag",
      requires: ["nzl_home_guard"],
      year: 1942,
      modifiers: { stability: 0.02 },
      text: "Air raid precautions, first-aid networks and blackout discipline are organised across the country."
    },
    {
      id: "nzl_postwar_plan", name: "Post-War Reconstruction Plan", days: 35, x: 0, y: 6, branch: "political",
      icon: "f-star",
      requires: ["nzl_civil_defence"],
      year: 1945,
      modifiers: {  },
      reward: { spirit: {"id": "nzl_postwar_plan_spirit", "name": "Reconstruction Blueprint", "modifiers": {"civOutput": 0.04, "stability": 0.03}, "text": "A rebuilding plan raises civic output and stability."}, civ: 1 },
      text: "The government drafts a blueprint for rebuilding homes, farms and industry after the war, keeping the home front hopeful."
    },
    {
      id: "nzl_farm_production", name: "Farm Production", days: 70, x: 4, y: 0, branch: "economy",
      icon: "f-wheat",
      year: 1936,
      modifiers: { civOutput: 0.03 },
      text: "New Zealand's farms keep feeding the Empire, with wool, dairy and meat shipping out to Britain and the Commonwealth."
    },
    {
      id: "nzl_dairy_industry", name: "Dairy Industry", days: 35, x: 4, y: 1, branch: "economy",
      icon: "f-wheat",
      requires: ["nzl_farm_production"],
      year: 1937,
      modifiers: { civOutput: 0.03, stability: 0.01 },
      text: "Cooperative dairies expand their processing and export capacity, keeping the milk trade flowing through the war."
    },
    {
      id: "nzl_mining", name: "Mining and Minerals", days: 70, x: 4, y: 2, branch: "economy",
      icon: "f-steel",
      requires: ["nzl_dairy_industry"],
      year: 1938,
      modifiers: { civOutput: 0.03, ppPerDay: 0.01 },
      text: "Gold, silver and tungsten mines in the south are expanded to fund the war effort and supply the Commonwealth."
    },
    {
      id: "nzl_railway_network", name: "Railway Network", days: 70, x: 4, y: 3, branch: "economy",
      icon: "f-rail",
      requires: ["nzl_mining"],
      year: 1939,
      modifiers: { civOutput: 0.03 },
      text: "The North Island trunk line is repaired and electrified sections added, moving troops and supplies to the ports."
    },
    {
      id: "nzl_food_exports", name: "Food Exports to Britain", days: 35, x: 4, y: 4, branch: "economy",
      icon: "f-wheat",
      requires: ["nzl_railway_network"],
      year: 1940,
      modifiers: { civOutput: 0.03, stability: 0.01 },
      text: "New Zealand commits its surplus grain, meat and dairy to the British war economy, binding the Dominion to London."
    },
    {
      id: "nzl_war_industry", name: "War Production", days: 70, x: 4, y: 5, branch: "industry",
      icon: "f-factory",
      requires: ["nzl_food_exports"],
      year: 1941,
      modifiers: { milOutput: 0.03 },
      text: "Small arms, ammunition and vehicle plants are established to supply the NZEF and the Commonwealth forces."
    },
    {
      id: "nzl_shipyards", name: "Shipyard Expansion", days: 70, x: 4, y: 6, branch: "industry",
      icon: "f-factory",
      requires: ["nzl_war_industry"],
      year: 1942,
      modifiers: { milOutput: 0.03, ppPerDay: 0.01 },
      text: "New Zealand's shipyards build and repair merchant vessels and naval craft for the sea lanes of the war."
    },
    {
      id: "nzl_rationing", name: "Wartime Rationing", days: 35, x: 4, y: 7, branch: "economy",
      icon: "f-house",
      requires: ["nzl_shipyards"],
      year: 1943,
      modifiers: { stability: 0.02 },
      text: "A rationing board distributes food, fuel and cloth to the home front, keeping supply steady as the war drags on."
    },
    {
      id: "nzl_peak_production", name: "Peak War Production", days: 35, x: 4, y: 8, branch: "industry",
      icon: "f-factory",
      requires: ["nzl_rationing"],
      year: 1944,
      modifiers: { milOutput: 0.03, civOutput: 0.03 },
      text: "Every factory, farm and shipyard works at full tilt, supplying the Allied war machine at record levels."
    },
    {
      id: "nzl_army_expansion", name: "Army Expansion", days: 70, x: 8, y: 0, branch: "army",
      icon: "f-rifle",
      year: 1936,
      modifiers: { manpowerRate: 0.02 },
      text: "New regiments are raised across the country and the Second New Zealand Expeditionary Force begins training for overseas service."
    },
    {
      id: "nzl_infantry_equipment", name: "Infantry Modernisation", days: 70, x: 8, y: 1, branch: "army",
      icon: "f-rifle",
      requires: ["nzl_army_expansion"],
      year: 1937,
      modifiers: { milOutput: 0.03 },
      text: "The NZ infantry standardises on the latest rifles and field equipment, reducing the gaps with the British army."
    },
    {
      id: "nzl_nzef_greece", name: "The Greek Expedition", days: 70, x: 8, y: 2, branch: "army",
      icon: "f-rifle",
      requires: ["nzl_infantry_equipment"],
      year: 1941,
      modifiers: { stability: 0.02 },
      text: "The NZEF crosses the Mediterranean to Greece in 1941, fighting through winter and mountain passes to hold the front."
    },
    {
      id: "nzl_nzef_crete", name: "The Greek Withdrawal", days: 70, x: 8, y: 3, branch: "army",
      icon: "f-flag",
      requires: ["nzl_nzef_greece"],
      year: 1941,
      modifiers: { stability: -0.02 },
      text: "The NZEF is evacuated from Greece in the summer of 1941 and transferred to the North African campaign."
    },
    {
      id: "nzl_nzef_north_africa", name: "North African Campaign", days: 70, x: 8, y: 4, branch: "army",
      icon: "f-rifle",
      requires: ["nzl_nzef_crete"],
      year: 1942,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "nzl_nzef_north_africa_spirit", "name": "North African Campaign", "modifiers": {"milOutput": 0.04, "trainingTime": -0.04}, "text": "Campaigning in North Africa toughens the NZEF."} },
      text: "The NZEF fights in North Africa, helping to hold the vital supply lines to the Middle East and the Mediterranean."
    },
    {
      id: "nzl_nzef_italy", name: "The Italian Campaign", days: 70, x: 8, y: 5, branch: "army",
      icon: "f-rifle",
      requires: ["nzl_nzef_north_africa"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "nzl_nzef_italy_spirit", "name": "Italian Campaign", "modifiers": {"milOutput": 0.04, "manpowerRate": 0.03}, "text": "Fighting up the peninsula builds endurance and manpower."} },
      text: "In 1943 the NZEF lands in Italy and fights up the peninsula, taking the cost of the campaign but holding the line."
    },
    {
      id: "nzl_tank_unit", name: "New Zealand Tank Battalion", days: 70, x: 8, y: 6, branch: "army",
      icon: "f-tank",
      requires: ["nzl_infantry_equipment"],
      year: 1942,
      modifiers: { milOutput: 0.03 },
      text: "A dedicated tank battalion is raised to protect the army's flanks and support its infantry in the field."
    },
    {
      id: "nzl_doctrine", name: "Defensive Doctrine", days: 70, x: 8, y: 7, branch: "army",
      icon: "f-map",
      requires: ["nzl_nzef_greece"],
      year: 1942,
      modifiers: {  },
      reward: { tech: ["doc_plan"] },
      text: "The army adopts a defensive doctrine, emphasising fortifications and the use of the ground to offset any enemy advantage."
    },
    {
      id: "nzl_pacific_defence", name: "Pacific War Preparation", days: 70, x: 8, y: 8, branch: "army",
      icon: "f-flag",
      requires: ["nzl_nzef_italy"],
      year: 1943,
      modifiers: { manpowerRate: 0.01 },
      text: "After Pearl Harbor, New Zealand prepares for war in the Pacific, raising new regiments and planning for the defence of the islands."
    },
    {
      id: "nzl_air_force", name: "Royal New Zealand Air Force", days: 70, x: 12, y: 0, branch: "air",
      icon: "f-plane",
      year: 1936,
      modifiers: { researchSpeed: 0.02 },
      text: "The RNZAF is raised with new fighter and bomber squadrons to defend the islands and support the army."
    },
    {
      id: "nzl_airfields", name: "Airfields and Training", days: 70, x: 12, y: 1, branch: "air",
      icon: "f-plane",
      requires: ["nzl_air_force"],
      year: 1937,
      modifiers: { civOutput: 0.02 },
      text: "New airfields are built across the country and pilot training is expanded to keep the RNZAF strong."
    },
    {
      id: "nzl_fighter_squadron", name: "Fighter Squadron Expansion", days: 70, x: 12, y: 2, branch: "air",
      icon: "f-plane",
      requires: ["nzl_airfields"],
      year: 1940,
      modifiers: { milOutput: 0.03 },
      text: "New fighter squadrons are raised to defend the coasts and provide close air support to the army."
    },
    {
      id: "nzl_bomber_force", name: "Bomber Force", days: 70, x: 12, y: 3, branch: "air",
      icon: "f-plane",
      requires: ["nzl_fighter_squadron"],
      year: 1941,
      modifiers: { milOutput: 0.03 },
      text: "A bomber force is raised to strike enemy shipping and installations in the Pacific and the Atlantic."
    },
    {
      id: "nzl_air_defence", name: "Coastal Air Defence", days: 70, x: 12, y: 4, branch: "air",
      icon: "f-plane",
      requires: ["nzl_bomber_force"],
      year: 1942,
      modifiers: {  },
      reward: { tech: ["aa_2"] },
      text: "Anti-aircraft guns and early warning radar are deployed along the coasts to protect the islands."
    },
    {
      id: "nzl_pacific_theatre", name: "Pacific Theatre", days: 70, x: 12, y: 5, branch: "air",
      icon: "f-plane",
      requires: ["nzl_air_defence"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1, spirit: {"id": "nzl_pacific_theatre_spirit", "name": "Pacific Commitment", "modifiers": {"milOutput": 0.04, "trainingTime": -0.03}, "text": "Committed Pacific forces remain combat-ready."} },
      text: "New Zealand commits forces and aircraft to the Pacific war, helping to secure the sea lanes to Australia."
    },
    {
      id: "nzl_carrier_force", name: "Contributing to the Pacific Escort", days: 70, x: 16, y: 0, branch: "navy",
      icon: "f-ship",
      requires: ["nzl_air_force"],
      year: 1942,
      modifiers: { milOutput: 0.03 },
      text: "New Zealand's corvettes and escort ships are committed to convoy protection in the Pacific, keeping the sea lanes to Australia open."
    },
    {
      id: "nzl_naval_base", name: "Naval Base Development", days: 70, x: 16, y: 1, branch: "navy",
      icon: "f-ship",
      year: 1936,
      modifiers: { civOutput: 0.03 },
      reward: { infra: 1 },
      text: "Ports in Auckland and Wellington are developed into major naval bases, housing the Royal New Zealand Navy."
    },
    {
      id: "nzl_destroyer", name: "Destroyer Force", days: 70, x: 16, y: 2, branch: "navy",
      icon: "f-ship",
      requires: ["nzl_naval_base"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "New destroyers are built to escort convoys and protect the sea lanes to Britain and Australia."
    },
    {
      id: "nzl_submarine", name: "Submarine Force", days: 70, x: 16, y: 3, branch: "navy",
      icon: "f-ship",
      requires: ["nzl_destroyer"],
      year: 1940,
      modifiers: { milOutput: 0.03 },
      text: "New Zealand raises a submarine force to patrol the Pacific and threaten enemy shipping."
    },
    {
      id: "nzl_escort_force", name: "Escort Force", days: 70, x: 16, y: 4, branch: "navy",
      icon: "f-ship",
      requires: ["nzl_submarine"],
      year: 1942,
      modifiers: { milOutput: 0.03 },
      text: "Corvettes and frigates are built to escort convoys through the Pacific and protect the supply lines to the Pacific theatre."
    },
    {
      id: "nzl_pacific_victory", name: "Victory in the Pacific", days: 35, x: 16, y: 5, branch: "navy",
      icon: "f-star",
      requires: ["nzl_escort_force"],
      year: 1945,
      modifiers: {  },
      reward: { spirit: {"id": "nzl_pacific_victory_spirit", "name": "Pacific Victory", "modifiers": {"stability": 0.04, "civOutput": 0.03}, "text": "Victory brings stability and civilian recovery."}, mil: 1 },
      text: "As the Pacific war turns, New Zealand's forces contribute to the final campaigns, and the islands look to the peace that follows."
    }
  ],
};
