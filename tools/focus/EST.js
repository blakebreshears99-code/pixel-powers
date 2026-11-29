'use strict';

// EST focus tree (generated from tree-EST.fixed2.json).
module.exports = {
  tag: "EST",
  focuses: [
    {
      id: "est_kallas_rule", name: "The Päts Government", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-crown",
      year: 1936,
      modifiers: { stability: 0.03 },
      text: "Konstantin Päts leads an independent Estonia, a young republic that balances the ambitions of the great powers while it builds its institutions and its identity."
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
      actions: [{ type: "event", target: "self", event: "est_ev_june_ultimatum" }],
      icon: "f-flag",
      requires: ["est_education"],
      year: 1940,
      modifiers: { stability: -0.02 },
      text: "In June 1940 Moscow accuses Estonia of breaking the 1939 pact and demands a new government and the free entry of Soviet troops. President Päts accepts without resistance."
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
      id: "est_liberation_ops", name: "September 1944", days: 70, x: 8, y: 4, branch: "army",
      actions: [{ type: "event", target: "self", event: "est_ev_uluots_appeal" }],
      icon: "f-swords",
      requires: ["est_resistance_arming"],
      year: 1944,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "As the Germans withdraw in September 1944, Otto Tief proclaims a national government in Tallinn, but the Red Army takes the city days later and the occupation returns."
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
      id: "est_air_liberation", name: "Pilots in Exile", days: 70, x: 12, y: 3, branch: "air",
      icon: "f-plane",
      requires: ["est_liberation_ops"],
      year: 1944,
      modifiers: { milOutput: 0.02, researchSpeed: 0.02 },
      text: "Estonian airmen scatter: some fly in Finland's air force, others are drawn into German service, and the old Estonian air force is gone."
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
      text: "Soviet rule nationalises factories, banks and large farms in 1940, and Estonia's economy is tied to Moscow's plans."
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
      text: "When the war ends, Estonia's industry is rebuilt under Soviet rule, with new oil-shale plants sending gas to Leningrad."
    },
    {"id": "est_political_crossroads", "name": "The Political Crossroads", "days": 70, "x": 22, "y": 1, "branch": "political", "requires": ["est_kallas_rule"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Estonia stands at a political crossroads after the 1934 coup; the path chosen here shapes the country's next decade.", "icon": "f-flag"},
    {"id": "est_pats_first", "name": "The Era of Silence", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["est_political_crossroads"], "excludes": ["est_fasc_first", "est_dem_first", "est_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Konstantin Päts's authoritarian rule silences parliament and the press; stability rises as open politics is suppressed.", "icon": "f-eye"},
    {"id": "est_pats_second", "name": "The Patriotic League", "days": 35, "x": 19, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["est_pats_first"], "year": 1937, "modifiers": {"ppPerDay": 0.02}, "reward": {"mil": 1}, "text": "The Patriotic League (Isamaaliit) mobilises nationalist supporters around Päts's order, strengthening national unity.", "icon": "f-flag"},
    {"id": "est_pats_third", "name": "The 1938 Constitution", "days": 35, "x": 18, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["est_pats_second"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "The 1938 constitution restructures Estonia's state under a strong presidency while preserving a formal framework of rule.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "est_ev_amnesty"}]},
    {"id": "est_pats_final", "name": "President Päts", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["est_pats_third"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"ideology": "nonaligned", "spirit": {"id": "est_spirit_silence", "name": "The Era of Silence", "text": "President Päts holds a guarded, nonaligned line through surrounding turbulence.", "modifiers": {"stability": 0.04}}}, "text": "Konstantin Päts consolidates his presidency; Estonia keeps a guarded, nonaligned course amid the turbulence around it.", "icon": "f-crown"},
    {"id": "est_fasc_first", "name": "The Vaps Movement", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "fascist", "requires": ["est_political_crossroads"], "excludes": ["est_pats_first", "est_dem_first", "est_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.04}, "reward": {"mil": 1}, "text": "The Vaps movement, the League of Veterans of the War of Independence, mobilises veteran nationalists and raises the army's morale.", "icon": "f-fist"},
    {"id": "est_fasc_second", "name": "Artur Sirk", "days": 35, "x": 21, "y": 3, "branch": "political", "path": "fascist", "requires": ["est_fasc_first"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Artur Sirk draws the Vaps movement toward a hard-line nationalist line and strengthens Estonian military preparedness.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "est_ev_vaps_course"}]},
    {"id": "est_fasc_third", "name": "The Veterans' Rally", "days": 35, "x": 20, "y": 4, "branch": "political", "path": "fascist", "requires": ["est_fasc_second"], "year": 1938, "modifiers": {"ppPerDay": 0.03}, "reward": {"mil": 1}, "text": "Nationalist rallies of veterans and supporters push Estonia toward a militarised, right-leaning national vision.", "icon": "f-star"},
    {"id": "est_fasc_final", "name": "The Fascist Estonia", "days": 70, "x": 21, "y": 5, "branch": "political", "path": "fascist", "requires": ["est_fasc_third"], "year": 1939, "modifiers": {"milOutput": 0.04}, "reward": {"ideology": "fascist", "spirit": {"id": "est_spirit_vaps", "name": "The Vaps Spirit", "text": "Veterans and nationalism shape the army, and the course hardens against the turbulence.", "modifiers": {"milOutput": 0.03}}}, "text": "The Vaps movement hardens Estonia's national course; military output climbs while the army is built around veterans and nationalism.", "icon": "f-star"},
    {"id": "est_dem_first", "name": "Jaan Tonisson", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "democratic", "requires": ["est_political_crossroads"], "excludes": ["est_pats_first", "est_fasc_first", "est_comm_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "Jaan Tonisson leads the push to restore an elected Riigikogu, replacing authoritarian rule with open parliamentary politics.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "est_ev_tonisson_petition"}]},
    {"id": "est_dem_second", "name": "The Elected Riigikogu", "days": 35, "x": 24, "y": 3, "branch": "political", "path": "democratic", "requires": ["est_dem_first"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "An elected Riigikogu reconvenes; representative government returns and civic institutions regain their footing.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "est_ev_new_constitution"}]},
    {"id": "est_dem_third", "name": "The Democratic Settlement", "days": 35, "x": 23, "y": 4, "branch": "political", "path": "democratic", "requires": ["est_dem_second"], "year": 1938, "modifiers": {"civOutput": 0.03}, "reward": {"infra": 1}, "text": "A settled parliamentary system funds public works; infrastructure and civic life improve under elected rule.", "icon": "f-ballot"},
    {"id": "est_dem_final", "name": "The Democratic Republic", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "democratic", "requires": ["est_dem_third"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"ideology": "democratic", "spirit": {"id": "est_spirit_dem", "name": "The Elected Assembly", "text": "An elected Riigikogu anchors a civic republic, and citizens expect lawful debate and steady government.", "modifiers": {"stability": 0.03, "civOutput": 0.03}}}, "text": "Estonia settles into a democratic republic with an elected Riigikogu; stability and civic output rise.", "icon": "f-ballot"},
    {"id": "est_comm_first", "name": "The Communist Party", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "communist", "requires": ["est_political_crossroads"], "excludes": ["est_pats_first", "est_fasc_first", "est_dem_first"], "year": 1937, "modifiers": {"ppPerDay": 0.04}, "reward": {"mil": 1}, "text": "The underground Communist Party of Estonia works among Tallinn's workers, building a disciplined revolutionary base.", "icon": "f-fist"},
    {"id": "est_comm_second", "name": "The Tallinn Workers' Movement", "days": 35, "x": 26, "y": 3, "branch": "political", "path": "communist", "requires": ["est_comm_first"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "Workers' committees spread through Tallinn; industrial labour power and fighting spirit strengthen.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "est_ev_tallinn_strike"}]},
    {"id": "est_comm_third", "name": "The Revolutionary Cell", "days": 35, "x": 25, "y": 4, "branch": "political", "path": "communist", "requires": ["est_comm_second"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "Revolutionary cells organise the working class for sustained action; military output rises sharply.", "icon": "f-star"},
    {"id": "est_comm_final", "name": "The Workers' Uprising", "days": 70, "x": 26, "y": 5, "branch": "political", "path": "communist", "requires": ["est_comm_third"], "year": 1939, "modifiers": {"stability": -0.02}, "reward": {"ideology": "communist", "spirit": {"id": "est_spirit_comm", "name": "The Workers' Uprising", "text": "Tallinn turns hard left, with worker direction and militarized politics carrying the state while the ground feels unsteady.", "modifiers": {"milOutput": 0.03, "stability": -0.02}}}, "text": "The workers' uprising sweeps through Tallinn; military output and ideology shift hard left at the cost of stability.", "icon": "f-star"},
    {"id": "est_ind_shale_oil", "name": "Shale Oil at Kohtla-Jarve", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["est_kallas_rule"], "year": 1936, "modifiers": {"civOutput": 0.03}, "reward": {"tech": ["synth_fuel"], "infra": 1}, "text": "Mining and processing shale oil at Kohtla-Jarve builds synthetic fuel for Estonia's industry and fleet.", "icon": "f-factory", "actions": [{"type": "event", "target": "self", "event": "est_ev_shale_oil_buyers"}]},
    {"id": "est_ind_kreenholm", "name": "The Kreenholm Textile Mill", "days": 35, "x": 29, "y": 2, "branch": "industry", "requires": ["est_ind_shale_oil"], "year": 1936, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "The Kreenholm textile mill in Narva expands cloth production and supports national industry.", "icon": "f-factory"},
    {"id": "est_ind_shipyards", "name": "Tallinn's Shipyards", "days": 35, "x": 28, "y": 3, "branch": "industry", "requires": ["est_ind_kreenholm"], "year": 1937, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 1, "infra": 1}, "text": "Tallinn's shipyards expand hull-building and repair capacity for the navy and trade fleet.", "icon": "f-ship"},
    {"id": "est_ind_timber", "name": "Timber and Paper Mills", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["est_ind_shipyards"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1, "infra": 1}, "text": "Timber and paper mills across Estonia turn forest wealth into export goods and civilian output.", "icon": "f-gears"},
    {"id": "est_ind_dairy", "name": "Dairy and Bacon Exports", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["est_ind_timber"], "year": 1938, "modifiers": {"civOutput": 0.02}, "reward": {"civ": 1}, "text": "Dairy and bacon exports grow the agricultural base and bring in earnings for the state.", "icon": "f-flag"},
    {"id": "est_ind_harbour", "name": "Tallinn Harbour", "days": 35, "x": 29, "y": 6, "branch": "industry", "requires": ["est_ind_dairy"], "year": 1938, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "Tallinn's harbour deepens and widens its docks, sharply improving trade and naval logistics.", "icon": "f-ship"},
    {"id": "est_ind_railway", "name": "The Railway Network", "days": 35, "x": 28, "y": 7, "branch": "industry", "requires": ["est_ind_harbour"], "year": 1939, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2, "tech": ["construction_1"]}, "text": "A denser railway network links industry, ports and the army across Estonia.", "icon": "f-rail"},
    {"id": "est_ind_defence", "name": "The Defence League's Arms Workshops", "days": 70, "x": 29, "y": 8, "branch": "industry", "requires": ["est_ind_railway"], "year": 1939, "modifiers": {"milBuild": 0.04}, "reward": {"mil": 2, "tech": ["mt_1"]}, "text": "The Defence League's workshops turn out rifles and ammunition, hardening Estonia's self-defence.", "icon": "f-fist"},
    {"id": "est_navy_kalev", "name": "Kalev and Lembit", "days": 35, "x": 30, "y": 1, "branch": "navy", "path": "navy", "requires": ["est_kallas_rule"], "year": 1936, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 2}, "text": "Estonia orders the submarines Kalev and Lembit from Vickers-Armstrongs in Britain, minelaying boats to guard the Gulf of Finland.", "icon": "f-ship"},
    {"id": "est_navy_minelaying", "name": "Minelaying in the Gulf", "days": 70, "x": 30, "y": 2, "branch": "navy", "path": "navy", "requires": ["est_navy_kalev"], "year": 1937, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 1}, "text": "Minelaying in the Gulf of Finland blocks approaches to Tallinn and forces enemy fleets into dangerous, exposed waters.", "icon": "f-ship"},
    {"id": "est_navy_naissaar", "name": "Naissaar and Aegna Batteries", "days": 35, "x": 30, "y": 3, "branch": "navy", "path": "navy", "requires": ["est_navy_minelaying"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"mil": 1, "infra": 1}, "text": "Coastal batteries on Naissaar and Aegna islands guard the entrance to Tallinn and the Gulf of Finland.", "icon": "f-flag"},
    {"id": "est_navy_finnish_minefield", "name": "Joint Minefield with Finland", "days": 70, "x": 30, "y": 4, "branch": "navy", "path": "navy", "requires": ["est_navy_naissaar"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "A joint minefield plan with Finland spans the Gulf of Finland, closing it to enemy sea power.", "icon": "f-ship"},
    {"id": "est_navy_tallinn_base", "name": "Tallinn Naval Base", "days": 70, "x": 30, "y": 5, "branch": "navy", "path": "navy", "requires": ["est_navy_finnish_minefield"], "year": 1939, "modifiers": {"milOutput": 0.02, "civBuild": 0.02}, "reward": {"infra": 2, "spirit": {"id": "est_spirit_home_port", "name": "Home Port Pride", "text": "The navy anchors at Tallinn, and the capital's harbour becomes a secure home port.", "modifiers": {"milOutput": 0.02}}}, "text": "The navy anchors at the Tallinn base, turning the capital's harbour into a secure home port.", "icon": "f-ship"},
    {"id": "est_dip_latvia", "name": "Alliance with Latvia", "days": 35, "x": 32, "y": 1, "branch": "diplomacy", "path": "diplomacy", "requires": ["est_kallas_rule"], "year": 1936, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "The defence alliance with Latvia is renewed and strengthened, binding Estonia to its neighbour's security.", "icon": "f-flag"},
    {"id": "est_dip_baltic_entente", "name": "Baltic Entente", "days": 35, "x": 32, "y": 2, "branch": "diplomacy", "path": "diplomacy", "requires": ["est_dip_latvia"], "year": 1937, "modifiers": {"stability": 0.02, "researchSpeed": 0.02}, "reward": {"civ": 1}, "text": "The Baltic Entente with Latvia and Lithuania is expanded, pooling military planning and economic ties.", "icon": "f-ballot"},
    {"id": "est_dip_finland", "name": "Finland Ties", "days": 35, "x": 32, "y": 3, "branch": "diplomacy", "path": "diplomacy", "requires": ["est_dip_baltic_entente"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"mil": 1}, "text": "Kinship and cooperation with Finland grow, exchanging intelligence and defence experience across the border.", "icon": "f-eye"},
    {"id": "est_dip_league", "name": "League of Nations Appeals", "days": 35, "x": 32, "y": 4, "branch": "diplomacy", "path": "diplomacy", "requires": ["est_dip_finland"], "year": 1938, "modifiers": {"stability": 0.02, "ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Appeals to the League of Nations seek arbitration and guarantees against external pressure on Estonia.", "icon": "f-ballot"},
    {"id": "est_dip_germany", "name": "German Non-Aggression Pact", "days": 70, "x": 32, "y": 5, "branch": "diplomacy", "path": "diplomacy", "requires": ["est_dip_league"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"civ": 2}, "text": "A June 1939 non-aggression pact with Germany is signed, easing tension but leaving Estonia exposed to the USSR.", "icon": "f-flag"},
    {"id": "est_dip_soviet_bases", "name": "Soviet Bases Pact", "days": 70, "x": 32, "y": 6, "branch": "diplomacy", "path": "diplomacy", "requires": ["est_dip_germany"], "year": 1939, "modifiers": {"stability": -0.03}, "reward": {"mil": 1}, "text": "Under Soviet pressure in September 1939 Estonia signs a mutual assistance pact and accepts Soviet bases on its soil, at the cost of real sovereignty.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "est_ev_orzel"}]},
    {"id": "est_army_kaitseliit", "name": "Defence League Expansion", "days": 35, "x": 34, "y": 1, "branch": "army", "path": "army", "requires": ["est_defence_tallinn"], "year": 1937, "modifiers": {"manpowerRate": 0.03}, "reward": {"mil": 2}, "text": "The Defence League (Kaitseliit) is expanded, enlisting civilians as a volunteer militia alongside the regular army.", "icon": "f-fist"},
    {"id": "est_army_armoured_trains", "name": "Armoured Trains", "days": 35, "x": 34, "y": 2, "branch": "army", "path": "army", "requires": ["est_army_kaitseliit"], "year": 1938, "modifiers": {"milBuild": 0.02}, "reward": {"infra": 1, "mil": 1}, "text": "Armoured trains patrol the railways, moving troops and supplies along Estonia's lines of communication.", "icon": "f-rail"},
    {"id": "est_army_laidoner", "name": "Laidoner's Eastern Frontier Plan", "days": 70, "x": 34, "y": 3, "branch": "army", "path": "army", "requires": ["est_army_armoured_trains"], "year": 1939, "modifiers": {"milOutput": 0.03, "stability": 0.02}, "reward": {"mil": 2, "spirit": {"id": "est_spirit_frontier_guard", "name": "Frontier Guard", "text": "Eastern border posts stand ready, watching a Soviet threat while defence stays on the mind.", "modifiers": {"milOutput": 0.02}}}, "text": "Laidoner's frontier defence plan fortifies the eastern border against a Soviet threat.", "icon": "f-gears"}
  ],
};
