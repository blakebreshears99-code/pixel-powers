'use strict';

// Historical path is horthy_regency. Alternatives: danube_crown, smallholder_compact, csepel_council.
module.exports = {
  tag: "HUN",
  focuses: [
    // Economy
    {
      id: "hun_production_returns", name: "Survey Budapest Industry", days: 35, x: 1, y: 0, branch: "economy",
      icon: "f-factory",
      modifiers: {}, reward: { infra: 1 },
      text: "Civil servants collect figures from factories that could expand without importing new machinery.",
    },
    {
      id: "hun_gyor_investment", name: "The Győr Appropriation", days: 70, x: 1, y: 1, branch: "economy",
      icon: "f-factory", requires: ["hun_production_returns"], year: 1938,
      modifiers: {}, reward: { civ: 1, mil: 2 },
      text: "A large state appropriation finances infrastructure and orders for the rearming army.",
    },
    {
      id: "hun_raba_toolrooms", name: "Rába Toolroom Contracts", days: 35, x: 1, y: 2, branch: "economy",
      icon: "f-gears", requires: ["hun_gyor_investment"], year: 1938,
      modifiers: {}, reward: { mil: 1, tech: ["tools_2"] },
      text: "Győr workshops extend their engineering business into larger orders for vehicles.",
    },
    {
      id: "hun_mavag_components", name: "MÁVAG Component Lines", days: 35, x: 1, y: 3, branch: "economy",
      icon: "f-gears", requires: ["hun_raba_toolrooms"], year: 1939,
      modifiers: {}, reward: { mil: 1 },
      text: "Budapest machine works take standardized orders that the vehicle plants cannot fill alone.",
    },
    {
      id: "hun_precision_lab", name: "A Precision Workshop Lab", days: 35, x: 1, y: 4, branch: "economy",
      icon: "f-flask", requires: ["hun_mavag_components", "hun_csepel_metals"],
      modifiers: { researchSpeed: 0.04 },
      text: "Engineers share measuring equipment and inspectors between the main metalworking firms.",
    },
    {
      id: "hun_csepel_metals", name: "Csepel Metal Contracts", days: 35, x: 0, y: 1, branch: "economy",
      icon: "f-steel", requires: ["hun_production_returns"],
      modifiers: {}, reward: { civ: 1 },
      text: "Manufacturers invest in furnaces and rolling lines on Csepel Island.",
    },
    {
      id: "hun_danube_barges", name: "Danube Barge Pools", days: 35, x: 0, y: 2, branch: "economy",
      icon: "f-factory", requires: ["hun_csepel_metals"],
      modifiers: {}, reward: { infra: 1 },
      text: "Commercial firms share cargo capacity to keep industrial fuel moving along the river.",
    },
    {
      id: "hun_grain_silos", name: "Silos at Rail Junctions", days: 35, x: 0, y: 3, branch: "economy",
      icon: "f-rail", requires: ["hun_danube_barges"],
      modifiers: {}, reward: { civ: 1 },
      text: "Grain dealers build stores beside junctions serving the central plains.",
    },
    {
      id: "hun_export_credits", name: "Export Credit Guarantees", days: 35, x: 0, y: 4, branch: "economy",
      icon: "f-anchor", requires: ["hun_grain_silos"],
      modifiers: { civOutput: 0.035 },
      text: "The treasury backs short credits for mills and workshops that can sell abroad.",
    },
    {
      id: "hun_oil_surveys", name: "Transdanubian Oil Surveys", days: 35, x: 2, y: 1, branch: "economy",
      icon: "f-oil", requires: ["hun_production_returns"],
      modifiers: {}, reward: { infra: 1 },
      text: "Survey crews map oil prospects in the hills west of Lake Balaton.",
    },
    {
      id: "hun_lispe_wells", name: "Connect the Lispe Wells", days: 35, x: 2, y: 2, branch: "economy",
      icon: "f-oil", requires: ["hun_oil_surveys"], year: 1937,
      modifiers: {}, reward: { civ: 1 },
      text: "A new local oil industry gains storage and connections to the national transport network.",
    },
    {
      id: "hun_technical_courses", name: "Millwright Training Courses", days: 35, x: 2, y: 3, branch: "economy",
      icon: "f-book", requires: ["hun_lispe_wells"], year: 1938,
      modifiers: { researchSpeed: 0.035 },
      text: "Regional schools train workers to repair equipment that once had to be sent back to Budapest.",
    },

    // Military
    {
      id: "hun_honved_returns", name: "The Honvéd Inspectors", days: 35, x: 5, y: 0, branch: "military",
      icon: "f-soldier",
      modifiers: {}, reward: { tech: ["doc_plan"] },
      text: "District inspectors report the serviceable equipment and reservists available to the army.",
    },
    {
      id: "hun_infantry_refit", name: "FÉG Rifle Contracts", days: 35, x: 5, y: 1, branch: "military",
      icon: "f-rifle", requires: ["hun_honved_returns"],
      modifiers: {}, reward: { mil: 1, tech: ["inf_eq_1"] },
      text: "The Budapest factory expands rifle deliveries on a schedule the army can support.",
    },
    {
      id: "hun_jansa_tables", name: "New Honvéd Establishments", days: 35, x: 5, y: 2, branch: "military",
      icon: "f-soldier", requires: ["hun_infantry_refit"], year: 1938,
      modifiers: { manpowerRate: 0.004 },
      text: "Staff planners expand regimental establishments as restrictions on rearmament are relaxed.",
    },
    {
      id: "hun_rapid_corps", name: "A Mobile Corps Staff", days: 35, x: 5, y: 3, branch: "military",
      icon: "f-soldier", requires: ["hun_jansa_tables", "hun_toldi_orders"], year: 1939,
      modifiers: {}, reward: { tech: ["doc_armour_2"] },
      text: "A permanent staff coordinates formations drawn from cavalry and motorized units.",
    },
    {
      id: "hun_ganz_trials", name: "Ganz Vehicle Trials", days: 35, x: 4, y: 1, branch: "military",
      icon: "f-soldier", requires: ["hun_honved_returns"],
      modifiers: {}, reward: { tech: ["motorised"] },
      text: "Army engineers test domestic engines and chassis for use on the road network.",
    },
    {
      id: "hun_toldi_orders", name: "Orders for the Toldi", days: 35, x: 4, y: 2, branch: "military",
      icon: "f-tank", requires: ["hun_ganz_trials"], year: 1939,
      modifiers: {}, reward: { tech: ["lt_2"] },
      text: "The army places regular orders for a domestic light tank adapted from a Swedish design.",
    },
    {
      id: "hun_river_engineers", name: "Danube Engineer Companies", days: 35, x: 6, y: 1, branch: "military",
      icon: "f-gears", requires: ["hun_honved_returns"],
      modifiers: {}, reward: { tech: ["support_wpn_1"] },
      text: "Army engineers inspect crossing equipment and give district units access to common stores.",
    },
    {
      id: "hun_field_transceivers", name: "Field Radio Orders", days: 35, x: 6, y: 2, branch: "military",
      icon: "f-radar", requires: ["hun_river_engineers"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "Signals detachments replace a mix of improvised sets with equipment they can maintain themselves.",
    },

    // Air
    {
      id: "hun_civil_flying_clubs", name: "Train Civilian Pilot Cadets", days: 35, x: 9, y: 0, branch: "air",
      icon: "f-book",
      modifiers: { researchSpeed: 0.025 },
      text: "Civil flying clubs train pilots who can transfer to the expanding air arm.",
    },
    {
      id: "hun_fighter_orders", name: "Reequip the Fighter Flights", days: 35, x: 9, y: 1, branch: "air",
      icon: "f-plane", requires: ["hun_civil_flying_clubs"],
      modifiers: {}, reward: { tech: ["ftr_1"] },
      text: "Imported fighters give the air arm a common type while domestic facilities are expanded.",
    },
    {
      id: "hun_open_air_service", name: "Recognize the Air Force", days: 35, x: 9, y: 2, branch: "air",
      icon: "f-plane", requires: ["hun_fighter_orders"], year: 1938,
      modifiers: { ppPerDay: 0.035 },
      text: "The formerly clandestine service assumes open responsibility for bases and training.",
    },
    {
      id: "hun_border_observers", name: "Western Warning Posts", days: 35, x: 8, y: 1, branch: "air",
      icon: "f-radar", requires: ["hun_civil_flying_clubs"], year: 1937,
      modifiers: {}, reward: { tech: ["radio_detection"] },
      text: "Observer posts connect reporting offices to the western air districts.",
    },
    {
      id: "hun_szolnok_fields", name: "Expand the Szolnok Fields", days: 35, x: 8, y: 2, branch: "air",
      icon: "f-plane", requires: ["hun_border_observers"], year: 1938,
      modifiers: {}, reward: { infra: 1 },
      text: "Runways and workshops are enlarged to serve more than a single air group.",
    },
    {
      id: "hun_danube_air_command", name: "Danube Air Command", days: 35, x: 9, y: 3, branch: "air",
      icon: "f-plane", requires: ["hun_open_air_service", "hun_szolnok_fields"], year: 1939,
      modifiers: {}, reward: { tech: ["air_support"] },
      text: "The air staff organizes permanent liaison with army units operating beyond their home districts.",
    },

    // horthy_regency
    {
      id: "hun_regents_cabinet", name: "Keep Horthy as Regent", days: 35, x: 13, y: 0, branch: "political", path: "horthy_regency",
      icon: "f-flag", excludes: ["hun_crown_delegation", "hun_smallholder_delegates", "hun_csepel_council"],
      modifiers: {}, reward: { ideology: "nonaligned" },
      text: "The regent retains control of the cabinet as the army pushes for rearmament.",
    },
    {
      id: "hun_military_procurement", name: "Empower the General Staff", days: 35, x: 12, y: 1, branch: "political", path: "horthy_regency",
      icon: "f-soldier", requires: ["hun_regents_cabinet"], excludes: ["hun_civil_regency_ministers"],
      modifiers: {}, reward: { spirit: { id: "hun_military_procurement_spirit", name: "Empower the General Staff", modifiers: { milOutput: 0.05, stability: -0.02 } } },
      text: "The regent puts rearmament contracts under army supervision.",
    },
    {
      id: "hun_civil_regency_ministers", name: "Retain Civilian Ministers", days: 35, x: 14, y: 1, branch: "political", path: "horthy_regency",
      icon: "f-house", requires: ["hun_regents_cabinet"], excludes: ["hun_military_procurement"],
      modifiers: {}, reward: { spirit: { id: "hun_civil_regency_ministers_spirit", name: "Retain Civilian Ministers", modifiers: { civOutput: 0.035, stability: 0.025 } } },
      text: "The regent keeps civilian ministers in charge of industry and trade.",
    },
    {
      id: "hun_review_vienna_award", name: "Review the Vienna Award", days: 35, x: 13, y: 2, branch: "diplomacy", path: "horthy_regency",
      icon: "f-map", requiresAny: ["hun_military_procurement", "hun_civil_regency_ministers"], year: 1938,
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "hun_ev_vienna_review" }],
      text: "The cabinet evaluates German arbitration of Hungarian territorial demands.",
    },
    {
      id: "hun_axis_dependency_bill", name: "Rely on Berlin", days: 35, x: 12, y: 3, branch: "political", path: "horthy_regency",
      icon: "f-flag", requires: ["hun_review_vienna_award"], excludes: ["hun_hungarian_nonbelligerence"], year: 1940,
      modifiers: { ppPerDay: 0.03 },
      text: "The regency accepts the military cost of relying on Berlin for revisions.",
    },
    {
      id: "hun_hungarian_nonbelligerence", name: "Maintain Nonbelligerence", days: 35, x: 14, y: 3, branch: "political", path: "horthy_regency",
      icon: "f-dove", requires: ["hun_review_vienna_award"], excludes: ["hun_axis_dependency_bill"], year: 1940,
      modifiers: { stability: 0.035 },
      text: "The cabinet keeps the army out of Berlin’s military commitments.",
    },
    {
      id: "hun_axis_entry", name: "Join the German Alliance", days: 35, x: 12, y: 4, branch: "diplomacy", path: "horthy_regency",
      icon: "f-handshake", requires: ["hun_axis_dependency_bill"],
      modifiers: {}, reward: { ideology: "fascist" },
      actions: [{ type: "faction_join", target: "GER" }],
      text: "Hungary accepts German alignment and joins Berlin’s alliance.",
    },
    {
      id: "hun_transylvanian_negotiation", name: "Negotiate with Romania", days: 35, x: 14, y: 4, branch: "diplomacy", path: "horthy_regency",
      icon: "f-dove", requires: ["hun_hungarian_nonbelligerence"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "event", target: "ROM", event: "hun_ev_transylvania" }],
      text: "Hungary withdraws from alliances and seeks a bilateral minority accord with Romania.",
    },

    // danube_crown
    {
      id: "hun_crown_delegation", name: "Convene the Crown Delegation", days: 35, x: 18, y: 0, branch: "political", path: "danube_crown",
      icon: "f-flag", excludes: ["hun_regents_cabinet", "hun_smallholder_delegates", "hun_csepel_council"],
      modifiers: {}, reward: { ideology: "nonaligned" },
      text: "Legitimists invite the Diet to reconsider the vacant throne.",
    },
    {
      id: "hun_constitutional_coronation", name: "Crown a Limited Monarch", days: 35, x: 17, y: 1, branch: "political", path: "danube_crown",
      icon: "f-crown", requires: ["hun_crown_delegation"], excludes: ["hun_royal_prerogative"],
      modifiers: {}, reward: { spirit: { id: "hun_constitutional_coronation_spirit", name: "Crown a Limited Monarch", modifiers: { stability: 0.045, ppPerDay: 0.025 } } },
      text: "The Crown must swear to govern with a ministry responsible to the Diet.",
    },
    {
      id: "hun_royal_prerogative", name: "Restore Royal Prerogative", days: 35, x: 19, y: 1, branch: "political", path: "danube_crown",
      icon: "f-crown", requires: ["hun_crown_delegation"], excludes: ["hun_constitutional_coronation"],
      modifiers: {}, reward: { spirit: { id: "hun_royal_prerogative_spirit", name: "Restore Royal Prerogative", modifiers: { ppPerDay: 0.055, milOutput: 0.02 } } },
      text: "The restored Crown gains direct authority over defence appointments.",
    },
    {
      id: "hun_succession_act", name: "Settle the Crown’s Powers", days: 35, x: 18, y: 2, branch: "diplomacy", path: "danube_crown",
      icon: "f-ballot", requiresAny: ["hun_constitutional_coronation", "hun_royal_prerogative"],
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "hun_ev_regency_debate" }],
      text: "The Diet chooses how to administer the restoration of the monarchy.",
    },
    {
      id: "hun_danube_charter_mandate", name: "Authorize a Danube Alliance", days: 35, x: 17, y: 3, branch: "political", path: "danube_crown",
      icon: "f-map", requires: ["hun_succession_act"], excludes: ["hun_crown_neutrality_act"],
      modifiers: { ppPerDay: 0.035 },
      text: "The Crown and the Diet agree to pursue a regional alliance on equal terms.",
    },
    {
      id: "hun_crown_neutrality_act", name: "Authorize a Customs Accord", days: 35, x: 19, y: 3, branch: "political", path: "danube_crown",
      icon: "f-coin", requires: ["hun_succession_act"], excludes: ["hun_danube_charter_mandate"],
      modifiers: { civOutput: 0.035 },
      text: "The Diet limits regional commitments to commercial arrangements.",
    },
    {
      id: "hun_danube_confederation", name: "Form the Danube Confederation", days: 35, x: 17, y: 4, branch: "diplomacy", path: "danube_crown",
      icon: "f-handshake", requires: ["hun_danube_charter_mandate"],
      modifiers: {}, reward: { rename: { name: "Danubian Crown Confederation", short: "Danubia" } },
      actions: [{ type: "faction_create", name: "Danube Confederation" }, { type: "event", target: "YUG", event: "hun_ev_danube" }],
      text: "Hungary establishes the Danube Confederation and offers Yugoslavia a founding seat.",
    },
    {
      id: "hun_danube_customs_accord", name: "Seek Austrian Trade Ties", days: 35, x: 19, y: 4, branch: "diplomacy", path: "danube_crown",
      icon: "f-dove", requires: ["hun_crown_neutrality_act"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "event", target: "AUS", event: "hun_ev_austrian_trade" }],
      text: "Hungary leaves its alliances and proposes an Austrian customs agreement.",
    },

    // smallholder_compact
    {
      id: "hun_smallholder_delegates", name: "Elect the Smallholders", days: 35, x: 23, y: 0, branch: "political", path: "smallholder_compact",
      icon: "f-ballot", excludes: ["hun_regents_cabinet", "hun_crown_delegation", "hun_csepel_council"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "Smallholder delegates form a ministry committed to opening the franchise.",
    },
    {
      id: "hun_farm_ownership_bill", name: "Expand Small Farm Ownership", days: 35, x: 22, y: 1, branch: "political", path: "smallholder_compact",
      icon: "f-house", requires: ["hun_smallholder_delegates"], excludes: ["hun_secret_ballot_act"],
      modifiers: {}, reward: { spirit: { id: "hun_farm_ownership_bill_spirit", name: "Expand Small Farm Ownership", modifiers: { stability: 0.045, civOutput: 0.025 } } },
      text: "The ministry grants credit for tenant farmers to buy their plots.",
    },
    {
      id: "hun_secret_ballot_act", name: "Introduce the Secret Ballot", days: 35, x: 24, y: 1, branch: "political", path: "smallholder_compact",
      icon: "f-ballot", requires: ["hun_smallholder_delegates"], excludes: ["hun_farm_ownership_bill"],
      modifiers: {}, reward: { spirit: { id: "hun_secret_ballot_act_spirit", name: "Introduce the Secret Ballot", modifiers: { ppPerDay: 0.045, stability: 0.025 } } },
      text: "Voters gain a secret ballot and equal rules in rural constituencies.",
    },
    {
      id: "hun_reassure_southern_border", name: "Guarantee Yugoslavia", days: 35, x: 23, y: 2, branch: "diplomacy", path: "smallholder_compact",
      icon: "f-shield", requiresAny: ["hun_farm_ownership_bill", "hun_secret_ballot_act"],
      modifiers: {},
      actions: [{ type: "guarantee", target: "YUG" }],
      text: "The new ministry removes pressure on its southern neighbour with a defensive pledge.",
    },
    {
      id: "hun_british_treaty_vote", name: "Vote for a British Alliance", days: 35, x: 22, y: 3, branch: "political", path: "smallholder_compact",
      icon: "f-ballot", requires: ["hun_reassure_southern_border"], excludes: ["hun_little_entente_bid"],
      modifiers: { stability: 0.035 },
      text: "The Diet endorses closer defence ties with Britain.",
    },
    {
      id: "hun_little_entente_bid", name: "Seek a Pact with Prague", days: 35, x: 24, y: 3, branch: "political", path: "smallholder_compact",
      icon: "f-handshake", requires: ["hun_reassure_southern_border"], excludes: ["hun_british_treaty_vote"],
      modifiers: { ppPerDay: 0.035 },
      text: "The Diet asks Prague to set aside the frontier dispute and coordinate defence.",
    },
    {
      id: "hun_join_british_defence", name: "Join the British Alliance", days: 35, x: 22, y: 4, branch: "diplomacy", path: "smallholder_compact",
      icon: "f-handshake", requires: ["hun_british_treaty_vote"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "ENG" }],
      text: "Hungary joins the British alliance under its elected government.",
    },
    {
      id: "hun_join_prague_defence", name: "Join the Prague Alliance", days: 35, x: 24, y: 4, branch: "diplomacy", path: "smallholder_compact",
      icon: "f-handshake", requires: ["hun_little_entente_bid"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "CZE" }],
      text: "Hungary places its regional defence commitments alongside Czechoslovakia.",
    },

    // csepel_council
    {
      id: "hun_csepel_council", name: "The Csepel Council", days: 35, x: 25, y: 0, branch: "political", path: "csepel_council",
      icon: "f-star", excludes: ["hun_regents_cabinet", "hun_crown_delegation", "hun_smallholder_delegates"],
      modifiers: {},
      reward: { ideology: "communist", spirit: { id: "hun_csepel_council_spirit", name: "Csepel Council", modifiers: { civOutput: 0.035, ppPerDay: 0.02 } }, rename: { name: "Hungarian Republic of Workers' Councils", short: "Red Hungary" } },
      actions: [{ type: "event", target: "self", event: "hun_ev_csepel_council" }],
      text: "A strike wave and a split in the regency bring metalworkers and agrarian organizers into a revolutionary cabinet.",
    },
    {
      id: "hun_csepel_council_works", name: "Give the Works to Councils", days: 35, x: 25, y: 1, branch: "political", path: "csepel_council",
      icon: "f-steel", requires: ["hun_csepel_council"], excludes: ["hun_csepel_council_estate"],
      modifiers: { milOutput: 0.03 },
      text: "Metalworkers elect plant boards with authority over hiring and production planning.",
    },
    {
      id: "hun_csepel_council_estate", name: "Break Up Idle Estates", days: 35, x: 26, y: 1, branch: "political", path: "csepel_council",
      icon: "f-house", requires: ["hun_csepel_council"], excludes: ["hun_csepel_council_works"],
      modifiers: { stability: 0.03 },
      text: "The council lets land committees lease idle acres to village cooperatives.",
    },
    {
      id: "hun_csepel_council_east", name: "Request Eastern Industrial Aid", days: 35, x: 25, y: 2, branch: "political", path: "csepel_council",
      icon: "f-gears", requiresAny: ["hun_csepel_council_works", "hun_csepel_council_estate"], excludes: ["hun_csepel_council_rail"],
      modifiers: { researchSpeed: 0.025 },
      text: "Budapest requests engineering assistance from Moscow and opens staff talks.",
    },
    {
      id: "hun_csepel_council_rail", name: "Link the Tisza Rail Unions", days: 35, x: 26, y: 2, branch: "political", path: "csepel_council",
      icon: "f-rail", requiresAny: ["hun_csepel_council_works", "hun_csepel_council_estate"], excludes: ["hun_csepel_council_east"],
      modifiers: { civOutput: 0.03 },
      text: "The rail unions prepare common schedules and a regional mutual aid charter.",
    },
    {
      id: "hun_csepel_council_soviet", name: "Join the Soviet Alliance", days: 70, x: 25, y: 3, branch: "diplomacy", path: "csepel_council",
      icon: "f-handshake", requires: ["hun_csepel_council_east"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "SOV" }],
      text: "The council accepts Moscow's assistance treaty and joins its alliance.",
    },
    {
      id: "hun_csepel_council_tisza", name: "Found the Tisza Labour Union", days: 70, x: 26, y: 3, branch: "diplomacy", path: "csepel_council",
      icon: "f-flag", requires: ["hun_csepel_council_rail"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Tisza Labour Union" }],
      text: "Budapest establishes an independent workers' bloc along the Tisza basin.",
    },

    // Cold War branch (1946-1955)
    {
      id: "hun_postwar_land_reform", name: "Postwar Land Reform", days: 70, x: 12, y: 14, branch: "economy",
      icon: "f-farm", requiresAny: ["hun_lake_balaton_stand","hun_fortress_budapest","hun_szent_laszlo_division","hun_operation_margarethe","hun_csepel_munitions","hun_production_returns"], year: 1946,
      modifiers: {"popGrowth":0.01,"stability":0.01},
      text: "The wartime estates are broken up and handed to the villages, and the farmers who fought the war finally work soil that is truly their own.",
    },
    {
      id: "hun_budapest_rebuild", name: "Rebuilding Budapest", days: 70, x: 12, y: 15, branch: "economy",
      icon: "f-factory", requires: ["hun_postwar_land_reform"], year: 1946,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "Crane crews climb the rubble of the ruined capital, restoring the parliament, the university, and the trams that once ran through the inner city.",
    },
    {
      id: "hun_rakosi_industrialization", name: "Rákosi's Industrialisation", days: 70, x: 12, y: 16, branch: "industry",
      icon: "f-factory", requires: ["hun_budapest_rebuild"], year: 1948,
      modifiers: {"milOutput":0.01,"civOutput":0.01},
      text: "The party plans a five-year drive for heavy industry, and the steel mills and machine works of the Danube basin begin to pour out tractors and locomotives.",
    },
    {
      id: "hun_new_course", name: "The New Course", days: 70, x: 12, y: 17, branch: "political",
      icon: "f-flag", requires: ["hun_rakosi_industrialization"], year: 1949,
      modifiers: {"stability":0.01},
      text: "After the death of Rákosi, Kádár speaks of 'socialism with a human face', and the party relaxes the harshest of the purges while keeping the five-year plan on the rails.",
    },
    {
      id: "hun_election_question_1947", name: "The Election Question", days: 70, x: 13, y: 14, branch: "political",
      icon: "f-scales", requires: ["hun_postwar_land_reform"], year: 1947,
      modifiers: {"stability":0.01},
      text: "The National Assembly convenes for the first free election after the war, and the parties prepare their platforms: the coalition of moderate parties, or the People's Republic backed by Moscow?",
    },
    {
      id: "hun_coalition_democracy", name: "Coalition Democracy", days: 70, x: 13, y: 15, branch: "political",
      icon: "f-flag", requires: ["hun_election_question_1947"], excludes: ["hun_people_s_republic"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The moderate parties hold the election, and a parliamentary cabinet takes power with promises of free speech, a free press, and a Hungary that votes for its own leaders.",
    },
    {
      id: "hun_people_s_republic", name: "The People's Republic", days: 70, x: 15, y: 15, branch: "political",
      icon: "f-flag", requires: ["hun_election_question_1947"], excludes: ["hun_coalition_democracy"], year: 1947,
      modifiers: {"stability":0.01,"milOutput":0.01},
      text: "The communists take power after the election, and the National Assembly is refounded as the People's Assembly, with every minister now sworn to the party line.",
    },
    {
      id: "hun_parliamentary_elections", name: "Parliamentary Elections", days: 70, x: 13, y: 16, branch: "political",
      icon: "f-scales", requires: ["hun_coalition_democracy"], year: 1949,
      modifiers: {"stability":0.01},
      text: "The cabinet holds regular elections for the first time in years, and the ballot box becomes the quiet centre of Hungarian politics.",
    },
    {
      id: "hun_cominform_entrance", name: "Entrance to the Cominform", days: 70, x: 15, y: 16, branch: "diplomacy",
      icon: "f-flag", requires: ["hun_people_s_republic"], year: 1948,
      modifiers: {"stability":0.01},
      text: "Budapest signs the Cominform charter, and the small country binds its foreign policy to the council of the eastern bloc.",
    },
    {
      id: "hun_eastern_security_pact", name: "Eastern Security Pact", days: 70, x: 15, y: 17, branch: "diplomacy",
      icon: "f-flag", requires: ["hun_cominform_entrance"], year: 1950,
      modifiers: {"stability":0.01,"milOutput":0.01},
      text: "Budapest joins the Warsaw Pact, and the old fortresses of the Danube basin become the first line of the new eastern wall.",
    },
    {
      id: "hun_military_reorganization", name: "Army Reorganisation", days: 70, x: 10, y: 14, branch: "military",
      icon: "f-military", requires: ["hun_postwar_land_reform"], year: 1946,
      modifiers: {"trainingTime":-0.01,"manpowerRate":0.004},
      text: "The demobilised divisions are folded into a smaller, better trained force, and the officers who survived the war begin to train the next generation.",
    },
    {
      id: "hun_heavy_divisions", name: "Heavy Divisional Upgrading", days: 70, x: 10, y: 15, branch: "military",
      icon: "f-military", requires: ["hun_military_reorganization"], year: 1949,
      modifiers: {"milOutput":0.01,"milBuild":0.01},
      text: "The armoured divisions are refitted with the heavy tanks that the eastern works can now produce, and the field units are given fresh guns for the western frontier.",
    },
    {
      id: "hun_danube_fleet", name: "Danube River Fleet", days: 70, x: 9, y: 14, branch: "navy",
      icon: "f-ship", requires: ["hun_postwar_land_reform"], year: 1947,
      modifiers: {"milOutput":0.01},
      text: "The old river craft are refitted as patrol and escort vessels, and the Danube becomes again a waterway guarded by a small but steady navy.",
    },
    {
      id: "hun_budapest_air_defence", name: "Budapest Air Defence", days: 70, x: 9, y: 15, branch: "air",
      icon: "f-airplane", requires: ["hun_military_reorganization"], year: 1948,
      modifiers: {"milOutput":0.01,"researchSpeed":0.01},
      text: "The flak batteries that protected the capital in the war are rebuilt and spread across the plain, and the city's skies are again watched for intruders.",
    },
    {
      id: "hun_economic_agreement_moscow", name: "Economic Agreement with Moscow", days: 70, x: 14, y: 14, branch: "diplomacy",
      icon: "f-bank", requires: ["hun_postwar_land_reform"], year: 1947,
      modifiers: {"ppPerDay":0.01,"civOutput":0.01},
      text: "Budapest signs the economic agreement with the eastern neighbours, and the railways and the ports are opened to a trade that serves the bloc.",
    },
  ],
};
