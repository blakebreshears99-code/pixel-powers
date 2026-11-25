'use strict';

// Historical path is united_front. Alternatives: provincial_federation, civilian_constitution, blue_shirt_directorate, red_reconstruction.
module.exports = {
  tag: "CHI",
  focuses: [
    // Economy
    {
      id: "chi_resources_commission", name: "Survey Resources", days: 35, x: 1, y: 0, branch: "economy",
      icon: "f-factory",
      modifiers: {}, reward: { infra: 1 },
      text: "Nanjing sends engineers to count plants and power sources across the interior.",
    },
    {
      id: "chi_inland_siting", name: "Sites Up the Yangtze", days: 70, x: 1, y: 1, branch: "economy",
      icon: "f-factory", requires: ["chi_resources_commission"],
      modifiers: {}, reward: { civ: 2 },
      text: "Surveyors lease ground above the river ports for inland industrial projects.",
    },
    {
      id: "chi_factory_evacuation", name: "Relocate Coastal Industry", days: 70, x: 1, y: 2, branch: "economy",
      icon: "f-factory", requires: ["chi_inland_siting"], year: 1937,
      modifiers: {}, reward: { civ: 2, mil: 1 },
      text: "Factory managers load machine tools onto upriver barges as the coastal cities come under attack.",
    },
    {
      id: "chi_chongqing_arsenals", name: "Chongqing Arsenal Belt", days: 70, x: 1, y: 3, branch: "economy",
      icon: "f-rifle", requires: ["chi_factory_evacuation"], year: 1938,
      modifiers: {}, reward: { mil: 2 },
      text: "Relocated shops reopen in separate districts around the wartime capital.",
    },
    {
      id: "chi_wartime_labs", name: "Laboratories in Sichuan", days: 35, x: 1, y: 4, branch: "economy",
      icon: "f-flask", requires: ["chi_chongqing_arsenals", "chi_hunan_power"], year: 1939,
      modifiers: {}, reward: { researchSlot: 1 },
      text: "Relocated institutes share workshops with colleges in the interior.",
    },
    {
      id: "chi_southwest_road", name: "The Southwest Road Plan", days: 35, x: 0, y: 1, branch: "economy",
      icon: "f-rail", requires: ["chi_resources_commission"],
      modifiers: {}, reward: { infra: 2 },
      text: "Road crews concentrate on links between Sichuan and the southwestern border provinces.",
    },
    {
      id: "chi_kunming_terminal", name: "Kunming Freight Terminal", days: 35, x: 0, y: 2, branch: "economy",
      icon: "f-rail", requires: ["chi_southwest_road"], year: 1938,
      modifiers: {}, reward: { civ: 1 },
      text: "Cargo from the Burmese frontier changes vehicles at new depots outside Kunming.",
    },
    {
      id: "chi_salvage_workshops", name: "Truck Rebuild Shops", days: 35, x: 0, y: 3, branch: "economy",
      icon: "f-factory", requires: ["chi_kunming_terminal"], year: 1938,
      modifiers: {}, reward: { mil: 1 },
      text: "Civilian garages pool damaged vehicles for a state repair program.",
    },
    {
      id: "chi_wartime_grain", name: "Provincial Grain Offices", days: 35, x: 0, y: 4, branch: "economy",
      icon: "f-factory", requires: ["chi_salvage_workshops"], year: 1941,
      modifiers: { civOutput: 0.04, stability: -0.02 },
      text: "Provincial quotas ration the food available to inland towns as prices rise.",
    },
    {
      id: "chi_hunan_power", name: "Hunan Power Surveys", days: 35, x: 2, y: 1, branch: "economy",
      icon: "f-factory", requires: ["chi_resources_commission"],
      modifiers: {}, reward: { infra: 1 },
      text: "Technicians inspect small generating stations that can anchor provincial industrial districts.",
    },
    {
      id: "chi_cooperative_credit", name: "Credit for Cooperatives", days: 35, x: 2, y: 2, branch: "economy",
      icon: "f-coin", requires: ["chi_hunan_power"], year: 1938,
      modifiers: {}, reward: { civ: 1 },
      text: "Small workshops receive pooled credit through provincial production cooperatives.",
    },
    {
      id: "chi_dispersed_shops", name: "Village Workshop Contracts", days: 35, x: 2, y: 3, branch: "economy",
      icon: "f-factory", requires: ["chi_cooperative_credit", "chi_factory_evacuation"], year: 1940,
      modifiers: {}, reward: { civ: 1, tech: ["dispersed_2"] },
      text: "The government places simple orders with inland shops far from the largest plants.",
    },

    // Military
    {
      id: "chi_whampoa_cadres", name: "The Whampoa Cadres", days: 35, x: 5, y: 0, branch: "military",
      icon: "f-soldier",
      modifiers: {}, reward: { tech: ["doc_mass"] },
      text: "Academy officers develop a common training program for recruits drawn from different provinces.",
    },
    {
      id: "chi_central_divisions", name: "Refit Central Divisions", days: 70, x: 5, y: 1, branch: "military",
      icon: "f-soldier", requires: ["chi_whampoa_cadres"],
      modifiers: {}, reward: { mil: 2, tech: ["inf_eq_1"] },
      text: "The central army pools imported and domestic rifles at permanent depots.",
    },
    {
      id: "chi_shanghai_lessons", name: "Rebuild Coastal Divisions", days: 35, x: 5, y: 2, branch: "military",
      icon: "f-soldier", requires: ["chi_central_divisions"], year: 1938,
      modifiers: { manpowerRate: 0.006 },
      text: "Training battalions rebuild units that lost much of their strength around Shanghai.",
    },
    {
      id: "chi_staff_colleges", name: "Inland Staff Courses", days: 35, x: 5, y: 3, branch: "military",
      icon: "f-book", requires: ["chi_shanghai_lessons", "chi_field_signals"], year: 1939,
      modifiers: {}, reward: { tech: ["doc_mass_2"] },
      text: "Wartime courses bring provincial officers into the same command and supply system.",
    },
    {
      id: "chi_nanjing_artillery", name: "Nanjing Gun Contracts", days: 35, x: 4, y: 1, branch: "military",
      icon: "f-gun", requires: ["chi_whampoa_cadres"],
      modifiers: {}, reward: { mil: 1, tech: ["art_1"] },
      text: "The ordnance department standardizes inspection for guns ordered from different arsenals.",
    },
    {
      id: "chi_field_signals", name: "Field Signals Detachments", days: 35, x: 4, y: 2, branch: "military",
      icon: "f-radar", requires: ["chi_nanjing_artillery"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "Signals detachments take responsibility for messages between otherwise independent formations.",
    },
    {
      id: "chi_provincial_intake", name: "Provincial Draft Rosters", days: 35, x: 6, y: 1, branch: "military",
      icon: "f-soldier", requires: ["chi_whampoa_cadres"],
      modifiers: { manpowerRate: 0.004 },
      text: "County officials send names and railroad capacity estimates to regional recruiting boards.",
    },
    {
      id: "chi_ramgarh_school", name: "Ramgarh Training Mission", days: 35, x: 6, y: 3, branch: "military",
      icon: "f-book", requires: ["chi_provincial_intake", "chi_field_signals"], year: 1942,
      modifiers: {}, reward: { tech: ["inf_eq_3"] },
      text: "Chinese troops training in India standardize equipment and drill with Allied instructors.",
    },

    // Navy
    {
      id: "chi_river_commands", name: "Yangtze River Commands", days: 35, x: 9, y: 0, branch: "navy",
      icon: "f-anchor",
      modifiers: { ppPerDay: 0.025 },
      text: "Separate river stations begin sending daily reports to a common naval headquarters.",
    },
    {
      id: "chi_jiangnan_repairs", name: "Jiangnan Repair Teams", days: 35, x: 9, y: 1, branch: "navy",
      icon: "f-gears", requires: ["chi_river_commands"],
      modifiers: {}, reward: { mil: 1 },
      text: "Civilian fitters join the dockyard repair teams as replacement orders slow.",
    },
    {
      id: "chi_river_launches", name: "Upper River Launches", days: 35, x: 9, y: 2, branch: "navy",
      icon: "f-ship", requires: ["chi_jiangnan_repairs"],
      modifiers: {}, reward: { infra: 1 },
      text: "Small service craft keep mail and stores moving past congested river ports.",
    },
    {
      id: "chi_coastal_squadrons", name: "Coastal Squadron Review", days: 35, x: 8, y: 1, branch: "navy",
      icon: "f-ship", requires: ["chi_river_commands"],
      modifiers: {}, reward: { tech: ["cl_1"] },
      text: "Staff officers review the readiness of the few modern ships available to the fleet.",
    },
    {
      id: "chi_upstream_berths", name: "Berths Beyond Wuhan", days: 35, x: 8, y: 2, branch: "navy",
      icon: "f-anchor", requires: ["chi_coastal_squadrons"], year: 1938,
      modifiers: { stability: 0.02 },
      text: "The navy arranges berths farther upriver as bases around Wuhan become untenable.",
    },
    {
      id: "chi_lake_dispatch", name: "Lake Poyang Dispatch", days: 35, x: 9, y: 3, branch: "navy",
      icon: "f-anchor", requiresAny: ["chi_river_launches", "chi_upstream_berths"],
      modifiers: { researchSpeed: 0.025 },
      text: "Fleet offices coordinate military and civilian schedules through the lake harbors.",
    },

    // Air
    {
      id: "chi_hangzhou_school", name: "Hangzhou Flight School", days: 35, x: 13, y: 0, branch: "air",
      icon: "f-book",
      modifiers: { researchSpeed: 0.025 },
      text: "Cadets and mechanics train together at the central aviation school.",
    },
    {
      id: "chi_coastal_fighters", name: "Mixed Fighter Squadrons", days: 35, x: 13, y: 1, branch: "air",
      icon: "f-plane", requires: ["chi_hangzhou_school"],
      modifiers: {}, reward: { tech: ["ftr_1"] },
      text: "Squadrons reorganize around the different aircraft available from foreign orders.",
    },
    {
      id: "chi_kunming_maintenance", name: "Kunming Engine Repairs", days: 35, x: 13, y: 2, branch: "air",
      icon: "f-gears", requires: ["chi_coastal_fighters"], year: 1938,
      modifiers: {}, reward: { mil: 1 },
      text: "New inland shops overhaul engines that otherwise have to travel abroad for service.",
    },
    {
      id: "chi_soviet_aircraft", name: "Aircraft via Lanzhou", days: 35, x: 12, y: 1, branch: "air",
      icon: "f-plane", requires: ["chi_hangzhou_school"], year: 1937,
      modifiers: {}, reward: { tech: ["bmb_1"] },
      text: "Aircraft from the Soviet Union reach inland stations where Chinese crews can train on them.",
    },
    {
      id: "chi_volunteer_airmen", name: "American Volunteer Pilots", days: 35, x: 14, y: 3, branch: "air",
      icon: "f-plane", requires: ["chi_kunming_maintenance"], year: 1941,
      modifiers: {}, reward: { tech: ["ftr_2"] },
      text: "Contract pilots arrive to protect supply links and Chinese cities.",
    },
    {
      id: "chi_air_warning", name: "Chongqing Warning Posts", days: 35, x: 13, y: 4, branch: "air",
      icon: "f-radar", requires: ["chi_volunteer_airmen", "chi_soviet_aircraft"], year: 1942,
      modifiers: {}, reward: { tech: ["radio_detection"] },
      text: "Hilltop observation teams share a warning system for the city and its airfields.",
    },

    // united_front
    {
      id: "chi_xian_bargain", name: "Maintain Nationalist Rule", days: 35, x: 17, y: 0, branch: "political", path: "united_front",
      icon: "f-flag", excludes: ["chi_provincial_parley", "chi_civilian_rights_league", "chi_blue_shirt_directorate", "chi_red_reconstruction"],
      modifiers: {}, reward: { ideology: "nonaligned" },
      text: "The Nationalist government remains in office and seeks an end to civil fighting.",
    },
    {
      id: "chi_xian_truce", name: "Pause the Civil War", days: 35, x: 16, y: 1, branch: "political", path: "united_front",
      icon: "f-dove", requires: ["chi_xian_bargain"], excludes: ["chi_central_division_command"],
      modifiers: {}, reward: { spirit: { id: "chi_xian_truce_spirit", name: "Pause the Civil War", modifiers: { stability: 0.05, manpowerRate: 0.003 } } },
      text: "The army suspends its campaigns against the Communists to prepare a national front.",
    },
    {
      id: "chi_central_division_command", name: "Keep Nationalist Command", days: 35, x: 18, y: 1, branch: "political", path: "united_front",
      icon: "f-soldier", requires: ["chi_xian_bargain"], excludes: ["chi_xian_truce"],
      modifiers: {}, reward: { spirit: { id: "chi_central_division_command_spirit", name: "Keep Nationalist Command", modifiers: { milOutput: 0.045, ppPerDay: 0.02 } } },
      text: "The central divisions keep their own chain of command in any joint campaign.",
    },
    {
      id: "chi_organize_united_front", name: "Form the Chinese United Front", days: 35, x: 17, y: 2, branch: "diplomacy", path: "united_front",
      icon: "f-handshake", requiresAny: ["chi_xian_truce", "chi_central_division_command"], year: 1937,
      modifiers: {},
      actions: [{ type: "faction_create", name: "Chinese United Front" }, { type: "event", target: "PRC", event: "chi_ev_xian_terms" }],
      text: "Nanjing founds the United Front and asks the Communists to coordinate defence against Japan.",
    },
    {
      id: "chi_inland_war_council", name: "Defend from the Interior", days: 35, x: 16, y: 3, branch: "political", path: "united_front",
      icon: "f-fort", requires: ["chi_organize_united_front"], excludes: ["chi_allied_war_mission"], year: 1938,
      modifiers: { milOutput: 0.04 },
      text: "The war council prepares to continue resistance from the upper Yangtze.",
    },
    {
      id: "chi_allied_war_mission", name: "Seek an Allied War Mission", days: 35, x: 18, y: 3, branch: "political", path: "united_front",
      icon: "f-handshake", requires: ["chi_organize_united_front"], excludes: ["chi_inland_war_council"], year: 1941,
      modifiers: { researchSpeed: 0.03 },
      text: "A delegation seeks integration with Allied planning against Japan.",
    },
    {
      id: "chi_wuhan_withdrawal_plan", name: "Sustain the United Front", days: 35, x: 16, y: 4, branch: "diplomacy", path: "united_front",
      icon: "f-flag", requires: ["chi_inland_war_council"],
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "chi_ev_wuhan_evacuation" }],
      text: "The army shifts reserves inland while the cabinet allocates evacuation shipping from Wuhan.",
    },
    {
      id: "chi_anglo_american_supply", name: "Join the British Alliance", days: 35, x: 18, y: 4, branch: "diplomacy", path: "united_front",
      icon: "f-handshake", requires: ["chi_allied_war_mission"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "ENG" }],
      text: "China transfers its alliance commitment to Britain to coordinate the war against Japan.",
    },

    // provincial_federation
    {
      id: "chi_provincial_parley", name: "Convene the Provinces", days: 35, x: 22, y: 0, branch: "political", path: "provincial_federation",
      icon: "f-flag", excludes: ["chi_xian_bargain", "chi_civilian_rights_league", "chi_blue_shirt_directorate", "chi_red_reconstruction"],
      modifiers: {}, reward: { ideology: "nonaligned" },
      text: "The provincial delegations negotiate a federal settlement with Nanjing.",
    },
    {
      id: "chi_council_of_provinces", name: "Give Provinces Equal Votes", days: 35, x: 21, y: 1, branch: "political", path: "provincial_federation",
      icon: "f-ballot", requires: ["chi_provincial_parley"], excludes: ["chi_federal_garrison_bill"],
      modifiers: {}, reward: { spirit: { id: "chi_council_of_provinces_spirit", name: "Give Provinces Equal Votes", modifiers: { stability: 0.04, ppPerDay: 0.035 } } },
      text: "Every province gets a veto over changes to federal revenue sharing.",
    },
    {
      id: "chi_federal_garrison_bill", name: "Pool Provincial Garrisons", days: 35, x: 23, y: 1, branch: "political", path: "provincial_federation",
      icon: "f-soldier", requires: ["chi_provincial_parley"], excludes: ["chi_council_of_provinces"],
      modifiers: {}, reward: { spirit: { id: "chi_federal_garrison_bill_spirit", name: "Pool Provincial Garrisons", modifiers: { milOutput: 0.035, manpowerRate: 0.004 } } },
      text: "Provincial commanders set aside reserve formations for common defence.",
    },
    {
      id: "chi_burma_road_conference", name: "Secure the Yunnan Route", days: 35, x: 22, y: 2, branch: "diplomacy", path: "provincial_federation",
      icon: "f-rail", requiresAny: ["chi_council_of_provinces", "chi_federal_garrison_bill"], year: 1937,
      modifiers: {},
      actions: [{ type: "event", target: "YUN", event: "chi_ev_yunnan" }],
      text: "Nanjing asks Yunnan to arrange a southern route for imported supplies.",
    },
    {
      id: "chi_federal_defense_council", name: "Authorize a Federal Alliance", days: 35, x: 21, y: 3, branch: "political", path: "provincial_federation",
      icon: "f-shield", requires: ["chi_burma_road_conference"], excludes: ["chi_provincial_standstill"],
      modifiers: { ppPerDay: 0.035 },
      text: "The provinces authorize a joint council to negotiate military commitments.",
    },
    {
      id: "chi_provincial_standstill", name: "Authorize Talks with Japan", days: 35, x: 23, y: 3, branch: "political", path: "provincial_federation",
      icon: "f-dove", requires: ["chi_burma_road_conference"], excludes: ["chi_federal_defense_council"], year: 1938,
      modifiers: { stability: 0.035 },
      text: "The provincial council seeks an armistice to protect its inland supply routes.",
    },
    {
      id: "chi_guangxi_compromise", name: "Found a Chinese Federation", days: 35, x: 21, y: 4, branch: "diplomacy", path: "provincial_federation",
      icon: "f-handshake", requires: ["chi_federal_defense_council"],
      modifiers: {}, reward: { rename: { name: "Federated Provinces of China", short: "Federal China" } },
      actions: [{ type: "faction_create", name: "Chinese Provincial Federation" }, { type: "event", target: "GXC", event: "chi_ev_guangxi" }],
      text: "The federal council founds a defensive bloc and invites Guangxi to ratify the charter.",
    },
    {
      id: "chi_nanjing_armistice", name: "Offer Japan an Armistice", days: 35, x: 23, y: 4, branch: "diplomacy", path: "provincial_federation",
      icon: "f-dove", requires: ["chi_provincial_standstill"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "event", target: "JAP", event: "chi_ev_truce" }],
      text: "The federal government stays outside the alliances and sends Japan ceasefire terms.",
    },

    // civilian_constitution
    {
      id: "chi_civilian_rights_league", name: "Back the Civil Rights League", days: 35, x: 25, y: 0, branch: "political", path: "civilian_constitution",
      icon: "f-ballot", excludes: ["chi_xian_bargain", "chi_provincial_parley", "chi_blue_shirt_directorate", "chi_red_reconstruction"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "A coalition of civic associations demands a cabinet responsible to an elected assembly.",
    },
    {
      id: "chi_assembly_elections", name: "Elect an Assembly", days: 35, x: 24, y: 1, branch: "political", path: "civilian_constitution",
      icon: "f-ballot", requires: ["chi_civilian_rights_league"], excludes: ["chi_civilian_audit"],
      modifiers: {}, reward: { spirit: { id: "chi_assembly_elections_spirit", name: "Elect an Assembly", modifiers: { stability: 0.045, ppPerDay: 0.02 } } },
      text: "The government calls open elections in districts able to hold a ballot.",
    },
    {
      id: "chi_civilian_audit", name: "Audit the Army Budget", days: 35, x: 26, y: 1, branch: "political", path: "civilian_constitution",
      icon: "f-book", requires: ["chi_civilian_rights_league"], excludes: ["chi_assembly_elections"],
      modifiers: {}, reward: { spirit: { id: "chi_civilian_audit_spirit", name: "Audit the Army Budget", modifiers: { civOutput: 0.035, milOutput: 0.025 } } },
      text: "A civilian commission reviews military contracts and gives the assembly access to the accounts.",
    },
    {
      id: "chi_purchase_commission", name: "Seek Soviet Aircraft Credit", days: 35, x: 25, y: 2, branch: "diplomacy", path: "civilian_constitution",
      icon: "f-plane", requiresAny: ["chi_assembly_elections", "chi_civilian_audit"], year: 1937,
      modifiers: {},
      actions: [{ type: "event", target: "SOV", event: "chi_ev_soviet_credit" }],
      text: "The civilian cabinet seeks aircraft and pilot training through a Soviet credit agreement.",
    },
    {
      id: "chi_pacific_cooperation_bill", name: "Approve Pacific Cooperation", days: 35, x: 24, y: 3, branch: "political", path: "civilian_constitution",
      icon: "f-handshake", requires: ["chi_purchase_commission"], excludes: ["chi_chinese_independence_bill"], year: 1941,
      modifiers: { researchSpeed: 0.03 },
      text: "The assembly empowers the cabinet to seek a common Pacific defence policy.",
    },
    {
      id: "chi_chinese_independence_bill", name: "Keep Chinese Command", days: 35, x: 26, y: 3, branch: "political", path: "civilian_constitution",
      icon: "f-dove", requires: ["chi_purchase_commission"], excludes: ["chi_pacific_cooperation_bill"],
      modifiers: { stability: 0.04 },
      text: "The assembly keeps military decisions within its own constitutional authority.",
    },
    {
      id: "chi_american_credit", name: "Join the US Alliance", days: 35, x: 24, y: 4, branch: "diplomacy", path: "civilian_constitution",
      icon: "f-handshake", requires: ["chi_pacific_cooperation_bill"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "USA" }],
      text: "The assembly ratifies an American alliance while keeping civil control of the army.",
    },
    {
      id: "chi_independent_china", name: "Defend China Independently", days: 35, x: 26, y: 4, branch: "diplomacy", path: "civilian_constitution",
      icon: "f-shield", requires: ["chi_chinese_independence_bill"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "guarantee", target: "YUN" }],
      text: "The government leaves existing alliances and promises to protect the Yunnan supply route.",
    },

    // blue_shirt_directorate
    {
      id: "chi_blue_shirt_directorate", name: "Empower the Blue Shirts", days: 35, x: 27, y: 0, branch: "political", path: "blue_shirt_directorate",
      icon: "f-fist", excludes: ["chi_xian_bargain", "chi_provincial_parley", "chi_civilian_rights_league", "chi_red_reconstruction"],
      modifiers: {},
      reward: { ideology: "fascist", spirit: { id: "chi_blue_shirt_directorate_spirit", name: "Blue Shirt Directorate", modifiers: { milOutput: 0.04, stability: -0.015 } }, rename: { name: "Chinese National Directorate", short: "National China" } },
      actions: [{ type: "event", target: "self", event: "chi_ev_blue_shirt_directorate" }],
      text: "The Nanjing cabinet grants the Blue Shirts emergency authority over the party and provincial administrations.",
    },
    {
      id: "chi_blue_shirt_directorate_cadres", name: "Install Party Cadres", days: 35, x: 27, y: 1, branch: "political", path: "blue_shirt_directorate",
      icon: "f-eye", requires: ["chi_blue_shirt_directorate"], excludes: ["chi_blue_shirt_directorate_arsenals"],
      modifiers: { ppPerDay: 0.035 },
      text: "Nanjing sends loyal officials to review provincial appointments and tax rolls.",
    },
    {
      id: "chi_blue_shirt_directorate_arsenals", name: "Give Officers the Arsenals", days: 35, x: 28, y: 1, branch: "political", path: "blue_shirt_directorate",
      icon: "f-gun", requires: ["chi_blue_shirt_directorate"], excludes: ["chi_blue_shirt_directorate_cadres"],
      modifiers: { milOutput: 0.03 },
      text: "Army commanders take custody of provincial arms contracts and supply depots.",
    },
    {
      id: "chi_blue_shirt_directorate_advisers", name: "Expand the German Mission", days: 35, x: 27, y: 2, branch: "political", path: "blue_shirt_directorate",
      icon: "f-soldier", requiresAny: ["chi_blue_shirt_directorate_cadres", "chi_blue_shirt_directorate_arsenals"], excludes: ["chi_blue_shirt_directorate_river"],
      modifiers: { researchSpeed: 0.025 },
      text: "German advisers gain access to staff colleges and central arsenal plans.",
    },
    {
      id: "chi_blue_shirt_directorate_river", name: "Prepare a Yangtze Charter", days: 35, x: 28, y: 2, branch: "political", path: "blue_shirt_directorate",
      icon: "f-ship", requiresAny: ["chi_blue_shirt_directorate_cadres", "chi_blue_shirt_directorate_arsenals"], excludes: ["chi_blue_shirt_directorate_advisers"],
      modifiers: { civOutput: 0.03 },
      text: "The directorate proposes common river patrols and customs inspections to neighboring governments.",
    },
    {
      id: "chi_blue_shirt_directorate_german", name: "Enter the German Alliance", days: 70, x: 27, y: 3, branch: "diplomacy", path: "blue_shirt_directorate",
      icon: "f-handshake", requires: ["chi_blue_shirt_directorate_advisers"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "GER" }],
      text: "Nanjing follows the advisers' treaty with a formal alliance with Berlin.",
    },
    {
      id: "chi_blue_shirt_directorate_yangtze", name: "Found the Yangtze League", days: 70, x: 28, y: 3, branch: "diplomacy", path: "blue_shirt_directorate",
      icon: "f-flag", requires: ["chi_blue_shirt_directorate_river"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Yangtze Defence League" }],
      text: "Nanjing charters an independent regional bloc based on river trade and defence.",
    },

    // red_reconstruction
    {
      id: "chi_red_reconstruction", name: "The Reconstruction Congress", days: 35, x: 29, y: 0, branch: "political", path: "red_reconstruction",
      icon: "f-star", excludes: ["chi_xian_bargain", "chi_provincial_parley", "chi_civilian_rights_league", "chi_blue_shirt_directorate"],
      modifiers: {},
      reward: { ideology: "communist", spirit: { id: "chi_red_reconstruction_spirit", name: "Reconstruction Councils", modifiers: { civOutput: 0.035, ppPerDay: 0.02 } }, rename: { name: "Chinese Workers' Republic", short: "Red China" } },
      actions: [{ type: "event", target: "self", event: "chi_ev_red_reconstruction" }],
      text: "An expanded truce lets rural councils and urban unions form a revolutionary coalition in central China.",
    },
    {
      id: "chi_red_reconstruction_tenant", name: "Cut Tenant Rents", days: 35, x: 29, y: 1, branch: "political", path: "red_reconstruction",
      icon: "f-house", requires: ["chi_red_reconstruction"], excludes: ["chi_red_reconstruction_rail"],
      modifiers: { stability: 0.03 },
      text: "Village committees publish enforceable rent schedules to bring smallholders into the coalition.",
    },
    {
      id: "chi_red_reconstruction_rail", name: "Organize Railway Locals", days: 35, x: 30, y: 1, branch: "political", path: "red_reconstruction",
      icon: "f-rail", requires: ["chi_red_reconstruction"], excludes: ["chi_red_reconstruction_tenant"],
      modifiers: { civOutput: 0.03 },
      text: "Rail unions take joint responsibility for payroll and traffic along the trunk lines.",
    },
    {
      id: "chi_red_reconstruction_frontier", name: "Open the Soviet Supply Route", days: 35, x: 29, y: 2, branch: "political", path: "red_reconstruction",
      icon: "f-map", requiresAny: ["chi_red_reconstruction_tenant", "chi_red_reconstruction_rail"], excludes: ["chi_red_reconstruction_coops"],
      modifiers: { milOutput: 0.03 },
      text: "The coalition asks Moscow to supply trucks and workshops along the northwestern routes.",
    },
    {
      id: "chi_red_reconstruction_coops", name: "Link the Peasant Coops", days: 35, x: 30, y: 2, branch: "political", path: "red_reconstruction",
      icon: "f-handshake", requiresAny: ["chi_red_reconstruction_tenant", "chi_red_reconstruction_rail"], excludes: ["chi_red_reconstruction_frontier"],
      modifiers: { ppPerDay: 0.035 },
      text: "County cooperatives send delegates to negotiate an independent Asian workers' congress.",
    },
    {
      id: "chi_red_reconstruction_moscow", name: "Join Moscow's Alliance", days: 70, x: 29, y: 3, branch: "diplomacy", path: "red_reconstruction",
      icon: "f-handshake", requires: ["chi_red_reconstruction_frontier"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "SOV" }],
      text: "The coalition turns the Soviet supply arrangement into a formal military alliance.",
    },
    {
      id: "chi_red_reconstruction_peasants", name: "Found the Producers' League", days: 70, x: 30, y: 3, branch: "diplomacy", path: "red_reconstruction",
      icon: "f-flag", requires: ["chi_red_reconstruction_coops"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Asian Producers' League" }],
      text: "The congress founds an Asian workers' and farmers' alliance independent of Moscow.",
    },
  ],
};
