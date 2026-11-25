'use strict';

// Historical path is wartime_succession. Alternatives: parliamentary_federation, royal_neutrality, state_renewal, workers_partisans.
module.exports = {
  tag: "YUG",
  focuses: [
    // Economy
    {
      id: "yug_industrial_sites", name: "Survey the Banovina Works", days: 35, x: 1, y: 0, branch: "economy",
      icon: "f-factory",
      modifiers: {}, reward: { infra: 1 },
      text: "Federal engineers ask each province for a list of rail-served sites with spare generating capacity.",
    },
    {
      id: "yug_zenica_furnaces", name: "New Furnaces at Zenica", days: 70, x: 1, y: 1, branch: "economy",
      icon: "f-steel", requires: ["yug_industrial_sites"],
      modifiers: {}, reward: { civ: 1, mil: 1 },
      text: "The Bosnian steelworks install furnaces that expand supply for both builders and armament plants.",
    },
    {
      id: "yug_bosna_freight", name: "Freight Along the Bosna", days: 35, x: 1, y: 2, branch: "economy",
      icon: "f-rail", requires: ["yug_zenica_furnaces"],
      modifiers: {}, reward: { infra: 1 },
      text: "Junctions in the Bosna valley gain holding tracks for coal and steel trains.",
    },
    {
      id: "yug_works_housing", name: "Housing at the Works", days: 35, x: 1, y: 3, branch: "economy",
      icon: "f-factory", requires: ["yug_bosna_freight", "yug_zagreb_power"],
      modifiers: {}, reward: { civ: 1 },
      text: "Industrial municipalities build housing within commuting distance of the expanding works.",
    },
    {
      id: "yug_zagreb_power", name: "Enlarge Zagreb's Power Grid", days: 35, x: 0, y: 1, branch: "economy",
      icon: "f-factory", requires: ["yug_industrial_sites"],
      modifiers: {}, reward: { civ: 1 },
      text: "Power distributors extend service to shops that previously relied on individual generators.",
    },
    {
      id: "yug_ljubljana_tools", name: "Tools from Ljubljana", days: 35, x: 0, y: 2, branch: "economy",
      icon: "f-gears", requires: ["yug_zagreb_power"],
      modifiers: {}, reward: { tech: ["tools_1"] },
      text: "Regional manufacturers agree to share gauges when producing parts for federal orders.",
    },
    {
      id: "yug_slovene_chemical", name: "Modernize the Chemical Lines", days: 35, x: 0, y: 3, branch: "economy",
      icon: "f-factory", requires: ["yug_ljubljana_tools"], year: 1938,
      modifiers: {}, reward: { civ: 1 },
      text: "Chemical firms add capacity for industrial dyes and fertilizers.",
    },
    {
      id: "yug_provincial_technical", name: "Technical Grants", days: 35, x: 0, y: 4, branch: "economy",
      icon: "f-book", requires: ["yug_slovene_chemical"],
      modifiers: { researchSpeed: 0.035 },
      text: "Bursaries give trade schools outside the capital funds to place students in working factories.",
    },
    {
      id: "yug_bor_copper", name: "Bor Copper Shipments", days: 35, x: 2, y: 1, branch: "economy",
      icon: "f-mine", requires: ["yug_industrial_sites"],
      modifiers: {}, reward: { civ: 1 },
      text: "Rail dispatchers give the Bor mines a more reliable schedule for moving copper to smelters.",
    },
    {
      id: "yug_kragujevac_machines", name: "Kragujevac Machine Orders", days: 35, x: 2, y: 2, branch: "economy",
      icon: "f-gears", requires: ["yug_bor_copper"],
      modifiers: {}, reward: { mil: 2 },
      text: "The state purchases tools for the main Serbian armament works.",
    },
    {
      id: "yug_morava_connectors", name: "Connect the Morava Towns", days: 35, x: 2, y: 3, branch: "economy",
      icon: "f-factory", requires: ["yug_kragujevac_machines"],
      modifiers: {}, reward: { infra: 1 },
      text: "Road work connects small suppliers to the larger workshops along the Morava.",
    },
    {
      id: "yug_distributed_orders", name: "Orders to Inland Suppliers", days: 35, x: 2, y: 4, branch: "economy",
      icon: "f-factory", requires: ["yug_morava_connectors", "yug_works_housing"], year: 1940,
      modifiers: {}, reward: { tech: ["dispersed_2"] },
      text: "Revised contract sizes give small provincial workshops a share of state procurement.",
    },

    // Military
    {
      id: "yug_district_ledgers", name: "Audit Army Districts", days: 35, x: 5, y: 0, branch: "military",
      icon: "f-soldier",
      modifiers: {}, reward: { tech: ["doc_plan"] },
      text: "The general staff compares district rolls with the stores actually available to reserve units.",
    },
    {
      id: "yug_armory_refit", name: "Refit the State Armory", days: 35, x: 5, y: 1, branch: "military",
      icon: "f-rifle", requires: ["yug_district_ledgers"],
      modifiers: {}, reward: { mil: 1, tech: ["inf_eq_1"] },
      text: "State armory staff consolidate work on rifles that regional depots can service.",
    },
    {
      id: "yug_rolling_reserves", name: "A Regional Reserve Roster", days: 35, x: 5, y: 2, branch: "military",
      icon: "f-soldier", requires: ["yug_armory_refit"],
      modifiers: { manpowerRate: 0.004 },
      text: "The army links reservists to nearby training companies to reduce delays during call-up.",
    },
    {
      id: "yug_district_commands", name: "District Command Courses", days: 35, x: 5, y: 3, branch: "military",
      icon: "f-book", requires: ["yug_rolling_reserves", "yug_dinaric_schools"], year: 1939,
      modifiers: {}, reward: { tech: ["doc_plan_2"] },
      text: "Officers train together on mobilization schedules that cross provincial boundaries.",
    },
    {
      id: "yug_dinaric_schools", name: "Dinaric Engineer Schools", days: 35, x: 4, y: 1, branch: "military",
      icon: "f-book", requires: ["yug_district_ledgers"],
      modifiers: {}, reward: { tech: ["support_wpn_1"] },
      text: "Army schools prepare engineers for service in districts that lack good roads.",
    },
    {
      id: "yug_mountain_transport", name: "Pack Transport Depots", days: 35, x: 4, y: 2, branch: "military",
      icon: "f-anchor", requires: ["yug_dinaric_schools"],
      modifiers: {}, reward: { infra: 1 },
      text: "The hill districts pool pack animals and wagons through regional depots.",
    },
    {
      id: "yug_field_guns", name: "Standardize the Field Guns", days: 35, x: 6, y: 1, branch: "military",
      icon: "f-gun", requires: ["yug_district_ledgers"],
      modifiers: {}, reward: { mil: 1, tech: ["art_1"] },
      text: "Procurement officers concentrate orders on guns that fit the army's ammunition stocks.",
    },
    {
      id: "yug_army_radio", name: "Belgrade Signals Board", days: 35, x: 6, y: 2, branch: "military",
      icon: "f-radar", requires: ["yug_field_guns"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "Army radio detachments agree on a standard inventory for divisional networks.",
    },

    // Navy
    {
      id: "yug_boka_returns", name: "Boka Fleet Survey", days: 35, x: 9, y: 0, branch: "navy",
      icon: "f-ship",
      modifiers: {}, reward: { infra: 1 },
      text: "Bay stations list which berths and workshops can support ships through the year.",
    },
    {
      id: "yug_split_shipyard", name: "Split Yard Expansion", days: 35, x: 9, y: 1, branch: "navy",
      icon: "f-anchor", requires: ["yug_boka_returns"],
      modifiers: {}, reward: { mil: 1 },
      text: "New building space lets the yard handle both commercial repair and naval orders.",
    },
    {
      id: "yug_adria_destroyers", name: "Adriatic Destroyer Trials", days: 35, x: 9, y: 2, branch: "navy",
      icon: "f-ship", requires: ["yug_split_shipyard"], year: 1939,
      modifiers: {}, reward: { tech: ["dd_1"] },
      text: "Crews put locally built destroyers into service with a shared training schedule.",
    },
    {
      id: "yug_dalmatian_shipping", name: "Dalmatian Shipping Notices", days: 35, x: 8, y: 1, branch: "navy",
      icon: "f-anchor", requires: ["yug_boka_returns"],
      modifiers: { ppPerDay: 0.025 },
      text: "Coastal captains receive common port notices from customs and naval authorities.",
    },
    {
      id: "yug_island_repair", name: "Island Service Stations", days: 35, x: 8, y: 2, branch: "navy",
      icon: "f-anchor", requires: ["yug_dalmatian_shipping"],
      modifiers: {}, reward: { infra: 1 },
      text: "Small service stations ease the strain on the fleet's main Adriatic bases.",
    },
    {
      id: "yug_submarine_school", name: "Boka Submarine School", days: 35, x: 9, y: 3, branch: "navy",
      icon: "f-book", requiresAny: ["yug_adria_destroyers", "yug_island_repair"],
      modifiers: {}, reward: { tech: ["ss_1"] },
      text: "The flotilla gives its maintenance crews and trainee officers a permanent school.",
    },

    // Air
    {
      id: "yug_zemun_airframes", name: "Zemun Aircraft Registry", days: 35, x: 13, y: 0, branch: "air",
      icon: "f-plane",
      modifiers: { researchSpeed: 0.025 },
      text: "Inspectors register which factories can build aircraft and which can supply engines and instruments.",
    },
    {
      id: "yug_rogozarski_trials", name: "Rogožarski Test Flights", days: 35, x: 13, y: 1, branch: "air",
      icon: "f-plane", requires: ["yug_zemun_airframes"],
      modifiers: {}, reward: { tech: ["ftr_1"] },
      text: "Test pilots compare domestic fighter prototypes against available imports.",
    },
    {
      id: "yug_ik3_batches", name: "An Initial IK-3 Batch", days: 35, x: 13, y: 2, branch: "air",
      icon: "f-plane", requires: ["yug_rogozarski_trials"], year: 1940,
      modifiers: {}, reward: { tech: ["ftr_2"] },
      text: "The new domestic fighter goes into limited service while factories learn to build it in quantity.",
    },
    {
      id: "yug_kraljevo_works", name: "Kraljevo Assembly Lines", days: 35, x: 12, y: 1, branch: "air",
      icon: "f-plane", requires: ["yug_zemun_airframes"],
      modifiers: {}, reward: { tech: ["bmb_1"] },
      text: "The inland aircraft works prepares assembly lines for licensed bomber designs.",
    },
    {
      id: "yug_reserve_landing", name: "Provincial Landing Grounds", days: 35, x: 12, y: 2, branch: "air",
      icon: "f-plane", requires: ["yug_kraljevo_works"],
      modifiers: {}, reward: { infra: 1 },
      text: "Provincial stations reserve ground for tactical flights away from the main factories.",
    },
    {
      id: "yug_belgrade_alarms", name: "Belgrade Warning Service", days: 35, x: 13, y: 3, branch: "air",
      icon: "f-radar", requires: ["yug_ik3_batches", "yug_reserve_landing"], year: 1940,
      modifiers: {}, reward: { tech: ["radio_detection"] },
      text: "Airport and municipal observers pass warnings to a single air defense office.",
    },

    // wartime_succession
    {
      id: "yug_regency_council", name: "Retain the Yugoslav Regency", days: 35, x: 17, y: 0, branch: "political", path: "wartime_succession",
      icon: "f-flag", excludes: ["yug_federal_conference", "yug_palace_neutralists", "yug_state_renewal", "yug_workers_partisans"],
      modifiers: {}, reward: { ideology: "nonaligned" },
      text: "The regency holds the cabinet together while its neighbours come under pressure.",
    },
    {
      id: "yug_croatian_autonomy_bill", name: "Grant Croatian Autonomy", days: 35, x: 16, y: 1, branch: "political", path: "wartime_succession",
      icon: "f-ballot", requires: ["yug_regency_council"], excludes: ["yug_unitary_regency"],
      modifiers: {}, reward: { spirit: { id: "yug_croatian_autonomy_bill_spirit", name: "Grant Croatian Autonomy", modifiers: { stability: 0.045, civOutput: 0.02 } } },
      text: "The cabinet offers Croatia control over a separate regional administration.",
    },
    {
      id: "yug_unitary_regency", name: "Preserve Central Authority", days: 35, x: 18, y: 1, branch: "political", path: "wartime_succession",
      icon: "f-crown", requires: ["yug_regency_council"], excludes: ["yug_croatian_autonomy_bill"],
      modifiers: {}, reward: { spirit: { id: "yug_unitary_regency_spirit", name: "Preserve Central Authority", modifiers: { ppPerDay: 0.045, milOutput: 0.025 } } },
      text: "The regency keeps the army and administration under the central cabinet.",
    },
    {
      id: "yug_tripartite_debate", name: "Debate the Tripartite Pact", days: 35, x: 17, y: 2, branch: "diplomacy", path: "wartime_succession",
      icon: "f-map", requiresAny: ["yug_croatian_autonomy_bill", "yug_unitary_regency"], year: 1941,
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "yug_ev_belgrade_march" }],
      text: "The regency reviews the plan to align with Berlin and hears objections from the army.",
    },
    {
      id: "yug_officers_take_power", name: "Back the March Coup", days: 35, x: 16, y: 3, branch: "political", path: "wartime_succession",
      icon: "f-soldier", requires: ["yug_tripartite_debate"], excludes: ["yug_ratify_tripartite_treaty"],
      modifiers: { manpowerRate: 0.004 }, reward: { ideology: "democratic" },
      text: "Officers depose the regency and seek support against a German attack.",
    },
    {
      id: "yug_ratify_tripartite_treaty", name: "Ratify the Tripartite Pact", days: 35, x: 18, y: 3, branch: "political", path: "wartime_succession",
      icon: "f-flag", requires: ["yug_tripartite_debate"], excludes: ["yug_officers_take_power"],
      modifiers: { ppPerDay: 0.035 },
      text: "The regency expects German alignment to secure the country against invasion.",
    },
    {
      id: "yug_british_staff_mission", name: "Join the British Alliance", days: 35, x: 16, y: 4, branch: "diplomacy", path: "wartime_succession",
      icon: "f-handshake", requires: ["yug_officers_take_power"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "ENG" }],
      text: "The new cabinet commits Yugoslavia to the British alliance after the coup.",
    },
    {
      id: "yug_tripartite_signature", name: "Join the German Alliance", days: 35, x: 18, y: 4, branch: "diplomacy", path: "wartime_succession",
      icon: "f-handshake", requires: ["yug_ratify_tripartite_treaty"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "GER" }],
      text: "The regency places Yugoslavia in Berlin’s alliance under the terms of its pact.",
    },

    // parliamentary_federation
    {
      id: "yug_federal_conference", name: "Convene the Federal Congress", days: 35, x: 22, y: 0, branch: "political", path: "parliamentary_federation",
      icon: "f-ballot", excludes: ["yug_regency_council", "yug_palace_neutralists", "yug_state_renewal", "yug_workers_partisans"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "Federal delegates form a cabinet to settle the relationship between the provinces and Belgrade.",
    },
    {
      id: "yug_federal_chamber", name: "Create a Federal Chamber", days: 35, x: 21, y: 1, branch: "political", path: "parliamentary_federation",
      icon: "f-ballot", requires: ["yug_federal_conference"], excludes: ["yug_provincial_treasuries"],
      modifiers: {}, reward: { spirit: { id: "yug_federal_chamber_spirit", name: "Create a Federal Chamber", modifiers: { stability: 0.045, ppPerDay: 0.02 } } },
      text: "The provinces gain equal votes on matters affecting the federation.",
    },
    {
      id: "yug_provincial_treasuries", name: "Decentralize the Budget", days: 35, x: 23, y: 1, branch: "political", path: "parliamentary_federation",
      icon: "f-coin", requires: ["yug_federal_conference"], excludes: ["yug_federal_chamber"],
      modifiers: {}, reward: { spirit: { id: "yug_provincial_treasuries_spirit", name: "Decentralize the Budget", modifiers: { civOutput: 0.05, stability: 0.02 } } },
      text: "Provincial assemblies receive independent revenue for civil works.",
    },
    {
      id: "yug_settle_federal_statutes", name: "Debate the Croatian Accord", days: 35, x: 22, y: 2, branch: "diplomacy", path: "parliamentary_federation",
      icon: "f-map", requiresAny: ["yug_federal_chamber", "yug_provincial_treasuries"], year: 1939,
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "yug_ev_croatian_settlement" }],
      text: "The federation chooses whether the Croatian bargain should apply to the other regions.",
    },
    {
      id: "yug_southern_federal_vote", name: "Authorize a Balkan Alliance", days: 35, x: 21, y: 3, branch: "political", path: "parliamentary_federation",
      icon: "f-map", requires: ["yug_settle_federal_statutes"], excludes: ["yug_french_federal_vote"],
      modifiers: { ppPerDay: 0.03 },
      text: "Federal delegates authorize a joint defence alliance for the southern routes.",
    },
    {
      id: "yug_french_federal_vote", name: "Renew French Defence Ties", days: 35, x: 23, y: 3, branch: "political", path: "parliamentary_federation",
      icon: "f-shield", requires: ["yug_settle_federal_statutes"], excludes: ["yug_southern_federal_vote"],
      modifiers: { stability: 0.035 },
      text: "Federal delegates pursue support from the old French ally.",
    },
    {
      id: "yug_found_south_balkan_pact", name: "Found the South Balkan Pact", days: 35, x: 21, y: 4, branch: "diplomacy", path: "parliamentary_federation",
      icon: "f-handshake", requires: ["yug_southern_federal_vote"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "South Balkan Pact" }, { type: "event", target: "GRE", event: "yug_ev_adriatic_planning" }],
      text: "Belgrade founds a regional alliance and offers Greece a seat.",
    },
    {
      id: "yug_ratify_french_assistance", name: "Join the French Alliance", days: 35, x: 23, y: 4, branch: "diplomacy", path: "parliamentary_federation",
      icon: "f-handshake", requires: ["yug_french_federal_vote"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "FRA" }],
      text: "The federation ratifies an alliance with France.",
    },

    // royal_neutrality
    {
      id: "yug_palace_neutralists", name: "Appoint a Neutral Cabinet", days: 35, x: 25, y: 0, branch: "political", path: "royal_neutrality",
      icon: "f-flag", excludes: ["yug_regency_council", "yug_federal_conference", "yug_state_renewal", "yug_workers_partisans"],
      modifiers: {}, reward: { ideology: "nonaligned" },
      text: "The palace appoints ministers committed to keeping Yugoslavia out of a European war.",
    },
    {
      id: "yug_royal_export_compacts", name: "Diversify Export Markets", days: 35, x: 24, y: 1, branch: "political", path: "royal_neutrality",
      icon: "f-coin", requires: ["yug_palace_neutralists"], excludes: ["yug_fortify_neutral_frontiers"],
      modifiers: {}, reward: { spirit: { id: "yug_royal_export_compacts_spirit", name: "Diversify Export Markets", modifiers: { civOutput: 0.045, ppPerDay: 0.02 } } },
      text: "State lenders help exporters find markets beyond the German clearing system.",
    },
    {
      id: "yug_fortify_neutral_frontiers", name: "Fortify the Frontiers", days: 35, x: 26, y: 1, branch: "political", path: "royal_neutrality",
      icon: "f-fort", requires: ["yug_palace_neutralists"], excludes: ["yug_royal_export_compacts"],
      modifiers: {}, reward: { spirit: { id: "yug_fortify_neutral_frontiers_spirit", name: "Fortify the Frontiers", modifiers: { milOutput: 0.045, manpowerRate: 0.003 } } },
      text: "Reserves and depots move closer to likely frontier approaches.",
    },
    {
      id: "yug_negotiate_danube_transit", name: "Secure Danube Transit", days: 35, x: 25, y: 2, branch: "diplomacy", path: "royal_neutrality",
      icon: "f-rail", requiresAny: ["yug_royal_export_compacts", "yug_fortify_neutral_frontiers"],
      modifiers: {},
      actions: [{ type: "event", target: "ROM", event: "yug_ev_danube_transit" }],
      text: "Yugoslavia proposes a guarantee and transit agreement to Romania.",
    },
    {
      id: "yug_adriatic_neutrality_note", name: "Approve Adriatic Neutrality", days: 35, x: 24, y: 3, branch: "political", path: "royal_neutrality",
      icon: "f-dove", requires: ["yug_negotiate_danube_transit"], excludes: ["yug_neutral_balkan_defence"],
      modifiers: { stability: 0.045 },
      text: "The palace seeks a border understanding with Italy while keeping a separate foreign policy.",
    },
    {
      id: "yug_neutral_balkan_defence", name: "Approve Regional Defence", days: 35, x: 26, y: 3, branch: "political", path: "royal_neutrality",
      icon: "f-shield", requires: ["yug_negotiate_danube_transit"], excludes: ["yug_adriatic_neutrality_note"],
      modifiers: { ppPerDay: 0.035 },
      text: "The cabinet makes an exception to neutrality for a pact with local partners.",
    },
    {
      id: "yug_independent_adriatic_policy", name: "Keep Yugoslavia Neutral", days: 35, x: 24, y: 4, branch: "diplomacy", path: "royal_neutrality",
      icon: "f-dove", requires: ["yug_adriatic_neutrality_note"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "event", target: "ITA", event: "yug_ev_italian_frontier" }],
      text: "Belgrade leaves existing alliances and proposes a border agreement to Italy.",
    },
    {
      id: "yug_balkan_defence_association", name: "Found the Balkan Association", days: 35, x: 26, y: 4, branch: "diplomacy", path: "royal_neutrality",
      icon: "f-handshake", requires: ["yug_neutral_balkan_defence"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Balkan Defence Association" }, { type: "guarantee", target: "ROM" }],
      text: "Yugoslavia creates a regional defence association and guarantees Romania.",
    },

    // state_renewal
    {
      id: "yug_state_renewal", name: "The State Renewal Cabinet", days: 35, x: 27, y: 0, branch: "political", path: "state_renewal",
      icon: "f-fist", excludes: ["yug_regency_council", "yug_federal_conference", "yug_palace_neutralists", "yug_workers_partisans"],
      modifiers: {},
      reward: { ideology: "fascist", spirit: { id: "yug_state_renewal_spirit", name: "State Renewal Directorate", modifiers: { milOutput: 0.04, stability: -0.015 } } },
      actions: [{ type: "event", target: "self", event: "yug_ev_state_renewal" }],
      text: "Zbor organizers and army hardliners take advantage of a regency deadlock to claim emergency power.",
    },
    {
      id: "yug_state_renewal_bans", name: "Replace Provincial Governors", days: 35, x: 27, y: 1, branch: "political", path: "state_renewal",
      icon: "f-eye", requires: ["yug_state_renewal"], excludes: ["yug_state_renewal_orders"],
      modifiers: { ppPerDay: 0.035 },
      text: "The government sends loyal commissioners to revise provincial budgets and appointments.",
    },
    {
      id: "yug_state_renewal_orders", name: "Bind the Mine Operators", days: 35, x: 28, y: 1, branch: "political", path: "state_renewal",
      icon: "f-mine", requires: ["yug_state_renewal"], excludes: ["yug_state_renewal_bans"],
      modifiers: { civOutput: 0.03 },
      text: "The cabinet grants selected owners export contracts in return for state control of coal sales.",
    },
    {
      id: "yug_state_renewal_german", name: "Accept German Staff Talks", days: 35, x: 27, y: 2, branch: "political", path: "state_renewal",
      icon: "f-soldier", requiresAny: ["yug_state_renewal_bans", "yug_state_renewal_orders"], excludes: ["yug_state_renewal_adriatic"],
      modifiers: { researchSpeed: 0.025 },
      text: "Belgrade seeks arms contracts and offers Germany a role in planning the northern frontier.",
    },
    {
      id: "yug_state_renewal_adriatic", name: "Organize an Adriatic Command", days: 35, x: 28, y: 2, branch: "political", path: "state_renewal",
      icon: "f-anchor", requiresAny: ["yug_state_renewal_bans", "yug_state_renewal_orders"], excludes: ["yug_state_renewal_german"],
      modifiers: { milOutput: 0.03 },
      text: "The cabinet convenes a separate military council around Adriatic supply routes.",
    },
    {
      id: "yug_state_renewal_berlin", name: "Join the German Alliance", days: 70, x: 27, y: 3, branch: "diplomacy", path: "state_renewal",
      icon: "f-handshake", requires: ["yug_state_renewal_german"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "GER" }],
      text: "The state renewal cabinet joins the German faction and accepts joint military planning.",
    },
    {
      id: "yug_state_renewal_coast", name: "Found the Littoral League", days: 70, x: 28, y: 3, branch: "diplomacy", path: "state_renewal",
      icon: "f-flag", requires: ["yug_state_renewal_adriatic"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Adriatic Littoral League" }],
      text: "Belgrade charters a regional bloc under its own coastal command.",
    },

    // workers_partisans
    {
      id: "yug_workers_partisans", name: "The Federal Workers' Council", days: 35, x: 29, y: 0, branch: "political", path: "workers_partisans",
      icon: "f-star", excludes: ["yug_regency_council", "yug_federal_conference", "yug_palace_neutralists", "yug_state_renewal"],
      modifiers: {},
      reward: { ideology: "communist", spirit: { id: "yug_workers_partisans_spirit", name: "Federal Workers' Council", modifiers: { civOutput: 0.035, ppPerDay: 0.02 } }, rename: { name: "Yugoslav Federation of Workers' Councils", short: "Workers' Yugoslavia" } },
      actions: [{ type: "event", target: "self", event: "yug_ev_workers_partisans" }],
      text: "Underground party organizers rally unions and mutinous garrisons behind a new federal workers' government.",
    },
    {
      id: "yug_workers_partisans_factories", name: "Elect the Foundry Committees", days: 35, x: 29, y: 1, branch: "political", path: "workers_partisans",
      icon: "f-steel", requires: ["yug_workers_partisans"], excludes: ["yug_workers_partisans_villages"],
      modifiers: { milOutput: 0.03 },
      text: "Foundry delegates gain a voice in how heavy industry serves the new federal government.",
    },
    {
      id: "yug_workers_partisans_villages", name: "Recognize Village Assemblies", days: 35, x: 30, y: 1, branch: "political", path: "workers_partisans",
      icon: "f-house", requires: ["yug_workers_partisans"], excludes: ["yug_workers_partisans_factories"],
      modifiers: { stability: 0.03 },
      text: "Village assemblies take responsibility for granaries, roads and local administration.",
    },
    {
      id: "yug_workers_partisans_soviet", name: "Request Soviet Recognition", days: 35, x: 29, y: 2, branch: "political", path: "workers_partisans",
      icon: "f-handshake", requiresAny: ["yug_workers_partisans_factories", "yug_workers_partisans_villages"], excludes: ["yug_workers_partisans_regional"],
      modifiers: { researchSpeed: 0.025 },
      text: "Belgrade seeks Soviet recognition, arms and a formal defence treaty.",
    },
    {
      id: "yug_workers_partisans_regional", name: "Convene the Sava Congress", days: 35, x: 30, y: 2, branch: "political", path: "workers_partisans",
      icon: "f-rail", requiresAny: ["yug_workers_partisans_factories", "yug_workers_partisans_villages"], excludes: ["yug_workers_partisans_soviet"],
      modifiers: { ppPerDay: 0.035 },
      text: "Federal delegates invite regional labour groups to plan an independent supply and defence council.",
    },
    {
      id: "yug_workers_partisans_moscow", name: "Join the Soviet Alliance", days: 70, x: 29, y: 3, branch: "diplomacy", path: "workers_partisans",
      icon: "f-handshake", requires: ["yug_workers_partisans_soviet"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "SOV" }],
      text: "The federal council accepts the mutual defence treaty and joins Moscow's alliance.",
    },
    {
      id: "yug_workers_partisans_sava", name: "Found the Sava Federation", days: 70, x: 30, y: 3, branch: "diplomacy", path: "workers_partisans",
      icon: "f-flag", requires: ["yug_workers_partisans_regional"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Sava Workers' Federation" }],
      text: "Belgrade sets up an independent workers' bloc under a federal council.",
    },
  ],
};
