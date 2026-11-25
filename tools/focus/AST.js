'use strict';

// AST focus tree (generated from tree-AST.fixed2.json).
module.exports = {
  tag: "AST",
  focuses: [
    {
      id: "ast_menzies_rearm", name: "Menzies' Rearmament Decree", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-ballot",
      year: 1936,
      modifiers: { manpowerRate: 0.01 },
      text: "The government directs a rapid expansion of army and air strength, with budgets approved for new brigades, training camps and aircraft production."
    },
    {
      id: "ast_defence_pact", name: "Imperial Defence Pact", days: 35, x: 0, y: 1, branch: "political",
      icon: "f-shield",
      requires: ["ast_menzies_rearm"],
      year: 1937,
      modifiers: { stability: 0.03 },
      text: "New Zealand and Australia confirm commitments to joint defence of the Pacific, and shared training exercises begin along the coast."
    },
    {
      id: "ast_cabinet_security", name: "Cabinet Security Committee", days: 35, x: 0, y: 2, branch: "political",
      icon: "f-fist",
      requires: ["ast_defence_pact"],
      year: 1938,
      modifiers: {  },
      text: "A standing committee coordinates civil defence, migration, and the security of ports and airfields across the states."
    },
    {
      id: "ast_war_cabinet", name: "Wartime Cabinet Reorganised", days: 35, x: 0, y: 3, branch: "political",
      icon: "f-fist",
      requires: ["ast_cabinet_security"],
      year: 1940,
      modifiers: {  },
      text: "As the war stretches on, the cabinet reshuffles to place experienced hands on the military and economic portfolios."
    },
    {
      id: "ast_pivot_to_us", name: "Curtin's Pivot to America", days: 70, x: 0, y: 4, branch: "political",
      icon: "f-flag",
      requires: ["ast_war_cabinet"],
      year: 1942,
      modifiers: { stability: 0.03 },
      text: "With Singapore fallen, Australia turns to the United States for security guarantees and bases across the Pacific."
    },
    {
      id: "ast_home_defence", name: "Home Front Mobilisation", days: 35, x: 0, y: 5, branch: "political",
      icon: "f-fist",
      requires: ["ast_pivot_to_us"],
      year: 1943,
      modifiers: {  },
      text: "State and federal governments direct civilian industries toward war needs and prepare the home front for a long conflict."
    },
    {
      id: "ast_allied_command", name: "Allied Pacific Command", days: 35, x: 0, y: 6, branch: "political",
      icon: "f-map",
      requires: ["ast_home_defence"],
      year: 1944,
      modifiers: {  },
      text: "Australian forces are integrated into the broader Allied command structure, with joint staffs in Sydney and Brisbane."
    },
    {
      id: "ast_victory_alliance", name: "Allied Victory in the Pacific", days: 35, x: 0, y: 7, branch: "political",
      icon: "f-star",
      requires: ["ast_allied_command"],
      year: 1945,
      modifiers: {  },
      reward: { spirit: 2, civ: 2 },
      text: "The final campaigns conclude with Japanese surrender, and Australia secures its place in the post-war Pacific order."
    },
    {
      id: "ast_war_industry", name: "War Industry Planning", days: 70, x: 4, y: 0, branch: "industry",
      icon: "f-gears",
      year: 1936,
      modifiers: { researchSpeed: 0.03 },
      text: "Industrialists and the government sit down to plan a peacetime industrial base that can convert to wartime production at a click."
    },
    {
      id: "ast_shipping_lines", name: "Strengthening the Shipping Lines", days: 35, x: 4, y: 1, branch: "economy",
      icon: "f-rail",
      requires: ["ast_war_industry"],
      year: 1937,
      modifiers: {  },
      reward: { infra: 1 },
      text: "The government contracts new tankers and freighters to protect the sea routes that feed the Pacific colonies."
    },
    {
      id: "ast_arms_factories", name: "Arms Factories", days: 35, x: 4, y: 2, branch: "industry",
      icon: "f-factory",
      requires: ["ast_war_industry"],
      year: 1938,
      modifiers: { milOutput: 0.05 },
      text: "Machine shops and foundries in Sydney, Brisbane and Melbourne convert to small arms and ammunition production."
    },
    {
      id: "ast_steel_and_alloy", name: "Steel and Alloy Plants", days: 70, x: 4, y: 3, branch: "industry",
      icon: "f-factory",
      requires: ["ast_arms_factories"],
      year: 1939,
      modifiers: { milOutput: 0.05, civOutput: 0.03 },
      text: "New steel and alloy works open to supply artillery, armour and the railways that move the army."
    },
    {
      id: "ast_synthetic_fuel", name: "Synthetic Fuel Program", days: 70, x: 4, y: 4, branch: "industry",
      icon: "f-flask",
      requires: ["ast_steel_and_alloy"],
      year: 1941,
      modifiers: {  },
      reward: { tech: ["synth_fuel"] },
      text: "Investment in synthetic fuel plants reduces dependence on imported oil for aircraft and naval power."
    },
    {
      id: "ast_home_front_rationing", name: "Home Front Rationing", days: 35, x: 4, y: 5, branch: "economy",
      icon: "f-house",
      requires: ["ast_synthetic_fuel"],
      year: 1942,
      modifiers: { civOutput: 0.03, stability: 0.02 },
      text: "Food, fuel and materials are rationed to free up production for the war effort while keeping the civilian supply steady."
    },
    {
      id: "ast_rail_expansion", name: "Rail Expansion Program", days: 70, x: 4, y: 6, branch: "economy",
      icon: "f-rail",
      requires: ["ast_home_front_rationing"],
      year: 1943,
      modifiers: {  },
      reward: { infra: 1 },
      text: "New lines and upgraded freight capacity move troops and supplies across the vast interior to the northern coasts."
    },
    {
      id: "ast_war_production", name: "Peak War Production", days: 35, x: 4, y: 7, branch: "economy",
      icon: "f-factory",
      requires: ["ast_rail_expansion"],
      year: 1944,
      modifiers: { milOutput: 0.05, civOutput: 0.05 },
      text: "The national economy reaches its peak, with every factory and mine contributing to the Allied war effort."
    },
    {
      id: "ast_2nd_aif", name: "2nd Australian Imperial Force", days: 70, x: 8, y: 0, branch: "army",
      icon: "f-soldier",
      year: 1939,
      modifiers: { manpowerRate: 0.02 },
      text: "A second expeditionary force is raised, with full-time training, to serve alongside the ANZACs in the next war."
    },
    {
      id: "ast_2nd_aif_training", name: "Training Camps for the AIF", days: 35, x: 8, y: 1, branch: "army",
      icon: "f-soldier",
      requires: ["ast_2nd_aif"],
      year: 1939,
      modifiers: {  },
      reward: { infra: 1 },
      text: "A network of training camps is built to prepare brigades for overseas service and to standardise equipment and tactics."
    },
    {
      id: "ast_tobruk", name: "Defence of Tobruk", days: 70, x: 8, y: 2, branch: "army",
      icon: "f-rifle",
      requires: ["ast_2nd_aif_training"],
      year: 1941,
      modifiers: {  },
      reward: { mil: 2, spirit: 1 },
      text: "The 2nd AIF joins the stand at Tobruk, and Australian infantry hold the line against a numerically superior enemy."
    },
    {
      id: "ast_kokoda", name: "Kokoda Campaign", days: 70, x: 8, y: 3, branch: "army",
      icon: "f-rifle",
      requires: ["ast_tobruk"],
      year: 1942,
      modifiers: {  },
      reward: { mil: 2, spirit: 1 },
      text: "Australian forces hold the Kokoda Track against the Japanese attempt to reach Port Moresby, in one of the fiercest campaigns of the war."
    },
    {
      id: "ast_new_guinea", name: "New Guinea Landings", days: 70, x: 8, y: 4, branch: "army",
      icon: "f-soldier",
      requires: ["ast_kokoda"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1, infra: 1 },
      text: "Allied forces land in New Guinea, opening the counter-offensive that will push Japan out of the region."
    },
    {
      id: "ast_borneo", name: "Borneo Campaign", days: 70, x: 8, y: 5, branch: "army",
      icon: "f-soldier",
      requires: ["ast_new_guinea"],
      year: 1944,
      modifiers: {  },
      reward: { mil: 1 },
      text: "Landing parties seize islands and airstrips in Borneo, cutting off the Japanese southern flank."
    },
    {
      id: "ast_brisbane_command", name: "Brisbane Command", days: 35, x: 8, y: 6, branch: "army",
      icon: "f-map",
      requires: ["ast_borneo"],
      year: 1944,
      modifiers: {  },
      text: "A joint army, navy and air command is established in Brisbane to coordinate the defense of the Pacific."
    },
    {
      id: "ast_final_offensive", name: "Final Pacific Offensive", days: 35, x: 8, y: 7, branch: "army",
      icon: "f-rifle",
      requires: ["ast_brisbane_command"],
      year: 1945,
      modifiers: {  },
      reward: { mil: 1, spirit: 1 },
      text: "The last major campaigns drive Japanese forces from the islands, securing the coast and the sea routes."
    },
    {
      id: "ast_empire_air", name: "Empire Air Training Scheme", days: 70, x: 12, y: 0, branch: "air",
      icon: "f-plane",
      year: 1936,
      modifiers: { researchSpeed: 0.02 },
      text: "A scheme to train pilots for the Royal Australian Air Force and partner air forces, with new airfields and instructor planes."
    },
    {
      id: "ast_airfields", name: "New Airfields", days: 35, x: 12, y: 1, branch: "air",
      icon: "f-plane",
      requires: ["ast_empire_air"],
      year: 1938,
      modifiers: {  },
      reward: { infra: 1 },
      text: "A network of airfields is built across the mainland and the islands to support air operations and rapid reinforcement."
    },
    {
      id: "ast_darwin", name: "Darwin Raid", days: 35, x: 12, y: 2, branch: "air",
      icon: "f-radar",
      requires: ["ast_airfields"],
      year: 1941,
      modifiers: {  },
      reward: { tech: ["radar"] },
      text: "The Japanese attack on Darwin forces a hard look at the defence of the north coast. Air and naval patrols are tightened."
    },
    {
      id: "ast_fighters", name: "Fighter Squadron Expansion", days: 70, x: 12, y: 3, branch: "air",
      icon: "f-bomber",
      requires: ["ast_darwin"],
      year: 1942,
      modifiers: {  },
      reward: { tech: ["ftr_2"] },
      text: "The RAAF builds up its fighter strength to contest air superiority over the approaches to the continent."
    },
    {
      id: "ast_strategic_air", name: "Strategic Air Power", days: 70, x: 12, y: 4, branch: "air",
      icon: "f-bomber",
      requires: ["ast_fighters"],
      year: 1943,
      modifiers: {  },
      reward: { tech: ["air_strategic"] },
      text: "Long-range bombers and transport aircraft are developed to strike deep into Japanese territory and sustain the islands."
    },
    {
      id: "ast_coastal_defence", name: "Coastal Air Defence", days: 35, x: 12, y: 5, branch: "air",
      icon: "f-radar",
      requires: ["ast_strategic_air"],
      year: 1944,
      modifiers: {  },
      reward: { tech: ["aa_2"] },
      text: "Anti-aircraft and early warning stations are placed along the coasts to protect the ports and supply lines."
    },
    {
      id: "ast_air_victory", name: "Air Superiority Over the Pacific", days: 35, x: 12, y: 6, branch: "air",
      icon: "f-plane",
      requires: ["ast_coastal_defence"],
      year: 1945,
      modifiers: {  },
      reward: { tech: ["air_superiority"] },
      text: "The RAAF and its allies achieve air superiority over the major Pacific theatre, protecting the islands and the convoys."
    },
    {
      id: "ast_navy_base", name: "Hobart Naval Base", days: 70, x: 16, y: 0, branch: "navy",
      icon: "f-anchor",
      year: 1937,
      modifiers: {  },
      reward: { infra: 1 },
      text: "Hobart is developed into a major naval base, with dry docks, fuel depots and radar stations for the southern Pacific."
    },
    {
      id: "ast_escort", name: "Convoy Escort Force", days: 35, x: 16, y: 1, branch: "navy",
      icon: "f-ship",
      requires: ["ast_navy_base"],
      year: 1939,
      modifiers: { milOutput: 0.03 },
      text: "Destroyers and corvettes are assigned to escort convoys along the sea lanes to protect merchant shipping."
    },
    {
      id: "ast_submarine_hunt", name: "Submarine Hunt", days: 35, x: 16, y: 2, branch: "navy",
      icon: "f-ship",
      requires: ["ast_escort"],
      year: 1940,
      modifiers: {  },
      reward: { tech: ["dd_2"] },
      text: "Anti-submarine patrols and sonar stations are established to hunt the U-boats and Japanese subs threatening the sea lanes."
    },
    {
      id: "ast_carrier", name: "Carrier Strike Force", days: 70, x: 16, y: 3, branch: "navy",
      icon: "f-ship",
      requires: ["ast_submarine_hunt"],
      year: 1941,
      modifiers: {  },
      reward: { mil: 1, tech: ["bb_1"] },
      text: "A carrier and its escort screen are assembled to project air power across the wide Pacific."
    },
    {
      id: "ast_pacific_fleet", name: "Pacific Fleet Expansion", days: 70, x: 16, y: 4, branch: "navy",
      icon: "f-ship",
      requires: ["ast_carrier"],
      year: 1942,
      modifiers: {  },
      reward: { mil: 2 },
      text: "The fleet is expanded with new battleships, cruisers and escorts to challenge Japanese naval power in the Pacific."
    },
    {
      id: "ast_amphibious", name: "Amphibious Warfare", days: 70, x: 16, y: 5, branch: "navy",
      icon: "f-ship",
      requires: ["ast_pacific_fleet"],
      year: 1943,
      modifiers: {  },
      reward: { mil: 1 },
      text: "Landing craft, assault troopers and amphibious doctrine are developed to seize the islands one by one."
    },
    {
      id: "ast_navy_victory", name: "Naval Victory in the Pacific", days: 35, x: 16, y: 6, branch: "navy",
      icon: "f-anchor",
      requires: ["ast_amphibious"],
      year: 1945,
      modifiers: {  },
      reward: { mil: 1, spirit: 1 },
      text: "The final naval engagements sink the last of the Japanese battle fleet and secure the sea routes for the peace."
    }
  ],
};
