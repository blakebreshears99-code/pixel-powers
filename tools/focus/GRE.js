'use strict';

// Historical path is royal_government. Alternatives: venizelist_compromise, national_directorate, workers_amnesty.
module.exports = {
  tag: "GRE",
  focuses: [
    // Economy
    {
      id: "gre_public_works_survey", name: "Athens Public Works Survey", days: 35, x: 1, y: 0, branch: "economy",
      icon: "f-factory",
      modifiers: {}, reward: { infra: 1 },
      text: "Ministries review which port and railway projects can be completed with equipment already available.",
    },
    {
      id: "gre_piraeus_quays", name: "Extend the Piraeus Quays", days: 70, x: 1, y: 1, branch: "economy",
      icon: "f-anchor", requires: ["gre_public_works_survey"],
      modifiers: {}, reward: { civ: 2 },
      text: "The port authority prepares space for the larger cargoes now entering the Athens market.",
    },
    {
      id: "gre_attica_grid", name: "Tie the Attica Power Lines", days: 35, x: 1, y: 2, branch: "economy",
      icon: "f-factory", requires: ["gre_piraeus_quays"],
      modifiers: {}, reward: { infra: 1 },
      text: "Urban power companies share distribution capacity with workshops beyond Athens.",
    },
    {
      id: "gre_port_rail", name: "Piraeus Freight Connectors", days: 35, x: 1, y: 3, branch: "economy",
      icon: "f-rail", requires: ["gre_attica_grid", "gre_salonika_sidings"],
      modifiers: {}, reward: { infra: 2 },
      text: "Freight designers arrange through movements between the city's quays and the main northbound line.",
    },
    {
      id: "gre_salonika_sidings", name: "Salonica Rail Yards", days: 35, x: 0, y: 1, branch: "economy",
      icon: "f-factory", requires: ["gre_public_works_survey"],
      modifiers: {}, reward: { civ: 1 },
      text: "Freight operators gain more room to sort wagons before releasing them toward the frontier.",
    },
    {
      id: "gre_macedonian_irrigation", name: "Macedonian Drainage Works", days: 35, x: 0, y: 2, branch: "economy",
      icon: "f-factory", requires: ["gre_salonika_sidings"],
      modifiers: {}, reward: { civ: 1 },
      text: "Drainage and irrigation projects return low ground to dependable cultivation.",
    },
    {
      id: "gre_cooperative_grain", name: "County Grain Cooperatives", days: 35, x: 0, y: 3, branch: "economy",
      icon: "f-factory", requires: ["gre_macedonian_irrigation"],
      modifiers: { civOutput: 0.035 },
      text: "Farmers pool enough grain to negotiate freight rates and storage contracts in advance.",
    },
    {
      id: "gre_thessaly_roads", name: "Thessaly Market Roads", days: 35, x: 0, y: 4, branch: "economy",
      icon: "f-rail", requires: ["gre_cooperative_grain"],
      modifiers: {}, reward: { infra: 1 },
      text: "Provincial roads connect farm districts to rail stations and larger wholesale markets.",
    },
    {
      id: "gre_eleusis_tool_shops", name: "Eleusis Tool Shops", days: 35, x: 2, y: 1, branch: "economy",
      icon: "f-factory", requires: ["gre_public_works_survey"],
      modifiers: {}, reward: { mil: 1 },
      text: "Contractors around the gulf receive orders for metal parts previously purchased abroad.",
    },
    {
      id: "gre_powder_contract", name: "Athens Powder Works Order", days: 35, x: 2, y: 2, branch: "economy",
      icon: "f-gun", requires: ["gre_eleusis_tool_shops"],
      modifiers: {}, reward: { mil: 1 },
      text: "The state keeps local ammunition capacity available with a longer run of contracts.",
    },
    {
      id: "gre_machine_training", name: "Apprentices on the Shop Floor", days: 35, x: 2, y: 3, branch: "economy",
      icon: "f-book", requires: ["gre_powder_contract"],
      modifiers: { researchSpeed: 0.035 },
      text: "Small manufacturers share training places for apprentices entering the metal trades.",
    },
    {
      id: "gre_inland_repair", name: "Inland Railway Repair Teams", days: 35, x: 2, y: 4, branch: "economy",
      icon: "f-rail", requires: ["gre_machine_training", "gre_port_rail"], year: 1940,
      modifiers: {}, reward: { tech: ["dispersed_2"] },
      text: "Rail managers equip smaller inland shops to handle repairs when the main yards are unavailable.",
    },

    // Military
    {
      id: "gre_papagos_staff", name: "The Mobilization Tables", days: 35, x: 5, y: 0, branch: "military",
      icon: "f-soldier",
      modifiers: {}, reward: { tech: ["doc_plan"] },
      text: "The general staff revises the assignment of reservists to depots serving the northern frontier.",
    },
    {
      id: "gre_rifle_arsenals", name: "Refit the Army Arsenals", days: 35, x: 5, y: 1, branch: "military",
      icon: "f-rifle", requires: ["gre_papagos_staff"],
      modifiers: {}, reward: { mil: 1, tech: ["inf_eq_1"] },
      text: "District stores replace worn equipment and repair rifles of different origins.",
    },
    {
      id: "gre_epirus_reserves", name: "Epirus Reserve Companies", days: 35, x: 5, y: 2, branch: "military",
      icon: "f-soldier", requires: ["gre_rifle_arsenals"],
      modifiers: { manpowerRate: 0.004 },
      text: "Mobilization centers assign reservists to units serving close to their home districts.",
    },
    {
      id: "gre_mountain_command", name: "A Northern Army Command", days: 35, x: 5, y: 3, branch: "military",
      icon: "f-soldier", requires: ["gre_epirus_reserves", "gre_mountain_supply"], year: 1939,
      modifiers: {}, reward: { tech: ["doc_plan_2"] },
      text: "Northern commands share a mobilization plan that accounts for the pressure on mountain roads.",
    },
    {
      id: "gre_mountain_supply", name: "Pindus Pack Transport", days: 35, x: 4, y: 1, branch: "military",
      icon: "f-anchor", requires: ["gre_papagos_staff"],
      modifiers: {}, reward: { infra: 1 },
      text: "Army transport officers create standing contracts for pack animals in villages near the passes.",
    },
    {
      id: "gre_field_artillery", name: "Mountain Gun Schools", days: 35, x: 4, y: 2, branch: "military",
      icon: "f-book", requires: ["gre_mountain_supply"],
      modifiers: {}, reward: { tech: ["art_1"] },
      text: "Artillery courses train gunners on the lighter equipment available to mountain formations.",
    },
    {
      id: "gre_frontier_works", name: "Survey the Rupel Sector", days: 35, x: 6, y: 1, branch: "military",
      actions: [{ type: "event", target: "self", event: "gre_ev_metaxas_line" }],
      icon: "f-fort", requires: ["gre_papagos_staff"], year: 1936,
      modifiers: {}, reward: { infra: 1 },
      text: "Army engineers compare existing forts with plans for an extended frontier defense line.",
    },
    {
      id: "gre_fort_signals", name: "Signals Between the Forts", days: 35, x: 6, y: 2, branch: "military",
      icon: "f-radar", requires: ["gre_frontier_works"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "Fortress detachments train operators to maintain contact when civilian telephone service fails.",
    },

    // Navy
    {
      id: "gre_salamis_arsenal", name: "Dockyard Time at Salamis", days: 35, x: 9, y: 0, branch: "navy",
      icon: "f-anchor",
      modifiers: {}, reward: { infra: 1 },
      text: "The fleet assigns separate berths for repair work and ships preparing to sail.",
    },
    {
      id: "gre_destroyer_program", name: "Order Destroyer Replacements", days: 35, x: 9, y: 1, branch: "navy",
      icon: "f-ship", requires: ["gre_salamis_arsenal"], year: 1938,
      modifiers: {}, reward: { tech: ["dd_1"] },
      text: "New destroyers ordered abroad share machinery that Greek yard crews can learn to service.",
    },
    {
      id: "gre_merchant_office", name: "An Aegean Shipping Office", days: 35, x: 9, y: 2, branch: "navy",
      icon: "f-anchor", requires: ["gre_destroyer_program"],
      modifiers: { ppPerDay: 0.03 },
      text: "Merchant offices share schedules with fleet officers planning escorts in the Aegean.",
    },
    {
      id: "gre_submarine_overhaul", name: "Overhaul the Submarine Force", days: 35, x: 8, y: 1, branch: "navy",
      icon: "f-sub", requires: ["gre_salamis_arsenal"],
      modifiers: {}, reward: { tech: ["ss_1"] },
      text: "Crews practice repair and upkeep to keep the small submarine force available.",
    },
    {
      id: "gre_island_tenders", name: "Stores for Island Stations", days: 35, x: 8, y: 2, branch: "navy",
      icon: "f-anchor", requires: ["gre_submarine_overhaul"],
      modifiers: {}, reward: { infra: 1 },
      text: "Naval tenders make regular deliveries to islands that otherwise depend on merchant sailings.",
    },
    {
      id: "gre_fleet_dispatch", name: "A Shared Fleet Dispatch", days: 35, x: 9, y: 3, branch: "navy",
      icon: "f-ship", requires: ["gre_merchant_office", "gre_island_tenders"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "Naval staff maintain one picture of departures and patrols across several harbors.",
    },

    // Air
    {
      id: "gre_tatoi_fields", name: "Tatoi Training Flights", days: 35, x: 13, y: 0, branch: "air",
      icon: "f-book",
      modifiers: { researchSpeed: 0.025 },
      text: "The air service expands the training schedule for new pilots and observers.",
    },
    {
      id: "gre_fighter_acceptance", name: "Accept the New Fighters", days: 35, x: 13, y: 1, branch: "air",
      icon: "f-plane", requires: ["gre_tatoi_fields"], year: 1937,
      modifiers: {}, reward: { tech: ["ftr_1"] },
      text: "New imported fighters replace older types in the active squadrons.",
    },
    {
      id: "gre_fighter_observers", name: "Attica Air Watch Stations", days: 35, x: 13, y: 2, branch: "air",
      icon: "f-radar", requires: ["gre_fighter_acceptance"], year: 1938,
      modifiers: {}, reward: { tech: ["radio_detection"] },
      text: "Civilian watch stations share reports with the squadrons defending the capital.",
    },
    {
      id: "gre_landing_grounds", name: "Lease Provincial Airfields", days: 35, x: 12, y: 1, branch: "air",
      icon: "f-plane", requires: ["gre_tatoi_fields"],
      modifiers: {}, reward: { infra: 1 },
      text: "Training fields outside Attica receive basic servicing sheds and stores.",
    },
    {
      id: "gre_bomber_mechanics", name: "Train the Bomber Fitters", days: 35, x: 12, y: 2, branch: "air",
      icon: "f-bomber", requires: ["gre_landing_grounds"], year: 1939,
      modifiers: {}, reward: { tech: ["bmb_1"] },
      text: "Mechanics study manuals and work alongside the crews accepting twin-engine aircraft.",
    },
    {
      id: "gre_joint_duty_staff", name: "An Air Liaison Staff", days: 35, x: 13, y: 3, branch: "air",
      icon: "f-plane", requires: ["gre_fighter_observers", "gre_bomber_mechanics"], year: 1940,
      modifiers: {}, reward: { tech: ["air_support"] },
      text: "Army liaison officers join an air staff that can redirect flights to threatened sectors.",
    },

    // royal_government
    {
      id: "gre_metaxas_ministry", name: "Retain the Metaxas Cabinet", days: 35, x: 17, y: 0, branch: "political", path: "royal_government",
      actions: [{ type: "event", target: "self", event: "gre_ev_fourth_of_august" }],
      icon: "f-flag", excludes: ["gre_coalition_vote", "gre_national_directorate", "gre_workers_amnesty"],
      modifiers: {}, reward: { ideology: "nonaligned" },
      text: "The king relies on Metaxas to run the government and prepare for external pressure.",
    },
    {
      id: "gre_direct_state_procurement", name: "Expand State Procurement", days: 35, x: 16, y: 1, branch: "political", path: "royal_government",
      icon: "f-gears", requires: ["gre_metaxas_ministry"], excludes: ["gre_protect_regional_supply"],
      modifiers: {}, reward: { spirit: { id: "gre_direct_state_procurement_spirit", name: "Expand State Procurement", text: "National purchasing offices control army orders, and procurement moves toward central command.", modifiers: { milOutput: 0.045, ppPerDay: 0.02 } } },
      text: "The government gives national purchasing offices control of army orders.",
    },
    {
      id: "gre_protect_regional_supply", name: "Protect Regional Supply", days: 35, x: 18, y: 1, branch: "political", path: "royal_government",
      icon: "f-house", requires: ["gre_metaxas_ministry"], excludes: ["gre_direct_state_procurement"],
      modifiers: {}, reward: { spirit: { id: "gre_protect_regional_supply_spirit", name: "Protect Regional Supply", text: "Relief and provisioning stay with local authorities, while the cabinet shields ordinary supply from national strain.", modifiers: { stability: 0.045, civOutput: 0.02 } } },
      text: "The cabinet keeps relief and provisioning under local authorities.",
    },
    {
      id: "gre_october_ultimatum_cabinet", name: "Convene the Ohi Cabinet", days: 35, x: 17, y: 2, branch: "diplomacy", path: "royal_government",
      icon: "f-map", requiresAny: ["gre_direct_state_procurement", "gre_protect_regional_supply"], year: 1940,
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "gre_ev_october_cabinet" }],
      text: "Athens sets mobilization priorities as the Italian envoy presents his demands.",
    },
    {
      id: "gre_reject_italian_access", name: "Reject Italy’s Ultimatum", days: 35, x: 16, y: 3, branch: "political", path: "royal_government",
      icon: "f-shield", requires: ["gre_october_ultimatum_cabinet"], excludes: ["gre_draft_harbour_compromise"],
      modifiers: { milOutput: 0.035 },
      text: "The government denies Italy military access and asks Britain for support.",
    },
    {
      id: "gre_draft_harbour_compromise", name: "Draft a Harbour Compromise", days: 35, x: 18, y: 3, branch: "political", path: "royal_government",
      icon: "f-anchor", requires: ["gre_october_ultimatum_cabinet"], excludes: ["gre_reject_italian_access"],
      modifiers: { stability: 0.035 },
      text: "The cabinet authorizes a counteroffer restricted to commercial shipping.",
    },
    {
      id: "gre_join_british_defence", name: "Join Britain and Resist Italy", days: 35, x: 16, y: 4, branch: "diplomacy", path: "royal_government",
      icon: "f-handshake", requires: ["gre_reject_italian_access"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "ENG" }, { type: "event", target: "ITA", event: "gre_ev_reject_bases" }],
      text: "Greece joins the British alliance before sending its refusal to Rome.",
    },
    {
      id: "gre_offer_harbour_compromise", name: "Offer Italy Port Access", days: 35, x: 18, y: 4, branch: "diplomacy", path: "royal_government",
      icon: "f-dove", requires: ["gre_draft_harbour_compromise"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "event", target: "ITA", event: "gre_ev_limited_access" }],
      text: "Athens stays outside the alliances and sends Italy a counterproposal.",
    },

    // venizelist_compromise
    {
      id: "gre_coalition_vote", name: "Elect the Venizelists", days: 35, x: 22, y: 0, branch: "political", path: "venizelist_compromise",
      icon: "f-ballot", excludes: ["gre_metaxas_ministry", "gre_national_directorate", "gre_workers_amnesty"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "The coalition restores a cabinet responsible to an elected parliament.",
    },
    {
      id: "gre_restore_parliament", name: "Restore Parliament", days: 35, x: 21, y: 1, branch: "political", path: "venizelist_compromise",
      icon: "f-ballot", requires: ["gre_coalition_vote"], excludes: ["gre_civil_military_council"],
      modifiers: {}, reward: { spirit: { id: "gre_restore_parliament_spirit", name: "Restore Parliament", text: "Parliament regains authority over decrees and the next finance bill, and debate returns to law.", modifiers: { stability: 0.05, ppPerDay: 0.02 } } },
      text: "Parliament regains authority over decrees and the next finance bill.",
    },
    {
      id: "gre_civil_military_council", name: "Create a Civil Defence Council", days: 35, x: 23, y: 1, branch: "political", path: "venizelist_compromise",
      icon: "f-house", requires: ["gre_coalition_vote"], excludes: ["gre_restore_parliament"],
      modifiers: {}, reward: { spirit: { id: "gre_civil_military_council_spirit", name: "Create a Civil Defence Council", text: "Civilian ministers and army officers share defence contracts, and contracts move with both hands.", modifiers: { milOutput: 0.035, civOutput: 0.025 } } },
      text: "Civilian ministers and army officers share management of defence contracts.",
    },
    {
      id: "gre_turkish_border_guarantee", name: "Seek a Thracian Accord", days: 35, x: 22, y: 2, branch: "diplomacy", path: "venizelist_compromise",
      icon: "f-map", requiresAny: ["gre_restore_parliament", "gre_civil_military_council"],
      modifiers: {},
      actions: [{ type: "event", target: "TUR", event: "gre_ev_thrace_agreement" }],
      text: "Athens offers Turkey inspections and asks Ankara to guarantee the border settlement.",
    },
    {
      id: "gre_salonica_treaty_vote", name: "Authorize a Balkan Alliance", days: 35, x: 21, y: 3, branch: "political", path: "venizelist_compromise",
      icon: "f-ballot", requires: ["gre_turkish_border_guarantee"], excludes: ["gre_republican_neutrality_act"],
      modifiers: { ppPerDay: 0.035 },
      text: "Parliament approves a defence pact centered on the southern Balkan railways.",
    },
    {
      id: "gre_republican_neutrality_act", name: "Authorize Greek Neutrality", days: 35, x: 23, y: 3, branch: "political", path: "venizelist_compromise",
      icon: "f-dove", requires: ["gre_turkish_border_guarantee"], excludes: ["gre_salonica_treaty_vote"],
      modifiers: { stability: 0.035 },
      text: "Parliament limits military commitments to bilateral pledges.",
    },
    {
      id: "gre_found_salonica_pact", name: "Found the Salonica Pact", days: 35, x: 21, y: 4, branch: "diplomacy", path: "venizelist_compromise",
      icon: "f-handshake", requires: ["gre_salonica_treaty_vote"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Salonica Pact" }, { type: "event", target: "YUG", event: "gre_ev_salonica_alliance" }],
      text: "Greece establishes a regional alliance and invites Yugoslavia to join it.",
    },
    {
      id: "gre_neutral_parliamentary_greece", name: "Keep Greece Neutral", days: 35, x: 23, y: 4, branch: "diplomacy", path: "venizelist_compromise",
      icon: "f-dove", requires: ["gre_republican_neutrality_act"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "guarantee", target: "TUR" }],
      text: "Greece stays outside the alliances and guarantees the Turkish frontier.",
    },

    // national_directorate
    {
      id: "gre_national_directorate", name: "The Athens Directorate", days: 35, x: 24, y: 0, branch: "political", path: "national_directorate",
      icon: "f-fist", excludes: ["gre_metaxas_ministry", "gre_coalition_vote", "gre_workers_amnesty"],
      modifiers: {},
      reward: { ideology: "fascist", spirit: { id: "gre_national_directorate_spirit", name: "Athens Directorate", text: "Militant nationalists and sympathetic officers sideline the palace, and ministries fall under Athens control.", modifiers: { milOutput: 0.04, stability: -0.015 } }, rename: { name: "Hellenic National Directorate", short: "Hellenic State" } },
      actions: [{ type: "event", target: "self", event: "gre_ev_national_directorate" }],
      text: "An alliance of militant nationalists and sympathetic officers sidelines the palace and takes control of the ministries.",
    },
    {
      id: "gre_national_directorate_youth", name: "Nationalize Youth Service", days: 35, x: 24, y: 1, branch: "political", path: "national_directorate",
      icon: "f-soldier", requires: ["gre_national_directorate"], excludes: ["gre_national_directorate_exports"],
      modifiers: { manpowerRate: 0.003 },
      text: "A compulsory service organization draws recruits away from the old party associations.",
    },
    {
      id: "gre_national_directorate_exports", name: "License the Export Houses", days: 35, x: 25, y: 1, branch: "political", path: "national_directorate",
      icon: "f-ship", requires: ["gre_national_directorate"], excludes: ["gre_national_directorate_youth"],
      modifiers: { civOutput: 0.03 },
      text: "Athens gives favored shippers exclusive licenses in return for accepting state direction.",
    },
    {
      id: "gre_national_directorate_rome", name: "Receive the Italian Mission", days: 35, x: 24, y: 2, branch: "political", path: "national_directorate",
      icon: "f-anchor", requiresAny: ["gre_national_directorate_youth", "gre_national_directorate_exports"], excludes: ["gre_national_directorate_islands"],
      modifiers: { researchSpeed: 0.025 },
      text: "The directorate seeks Italian naval training and offers access to Greek harbors.",
    },
    {
      id: "gre_national_directorate_islands", name: "Organize an Aegean Patrol", days: 35, x: 25, y: 2, branch: "political", path: "national_directorate",
      icon: "f-ship", requiresAny: ["gre_national_directorate_youth", "gre_national_directorate_exports"], excludes: ["gre_national_directorate_rome"],
      modifiers: { milOutput: 0.03 },
      text: "The fleet sets out its own patrol schedules as the basis for an independent regional command.",
    },
    {
      id: "gre_national_directorate_italy", name: "Join the Italian Alliance", days: 70, x: 24, y: 3, branch: "diplomacy", path: "national_directorate",
      icon: "f-handshake", requires: ["gre_national_directorate_rome"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "ITA" }],
      text: "Athens accedes to Rome's alliance and opens selected ports to the common fleet.",
    },
    {
      id: "gre_national_directorate_aegean", name: "Found the Aegean League", days: 70, x: 25, y: 3, branch: "diplomacy", path: "national_directorate",
      icon: "f-flag", requires: ["gre_national_directorate_islands"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Aegean Directorate League" }],
      text: "The directorate establishes a separate bloc under an Athens naval council.",
    },

    // workers_amnesty
    {
      id: "gre_workers_amnesty", name: "The Thessaloniki Congress", days: 35, x: 26, y: 0, branch: "political", path: "workers_amnesty",
      icon: "f-star", excludes: ["gre_metaxas_ministry", "gre_coalition_vote", "gre_national_directorate"],
      modifiers: {},
      reward: { ideology: "communist", spirit: { id: "gre_workers_amnesty_spirit", name: "Workers' Amnesty", text: "Tobacco unions and rural organizers enter a workers' government, and amnesty turns strike settlement into power.", modifiers: { civOutput: 0.035, ppPerDay: 0.02 } }, rename: { name: "Hellenic Republic of Workers' Councils", short: "Red Greece" } },
      actions: [{ type: "event", target: "self", event: "gre_ev_workers_amnesty" }],
      text: "A strike settlement and a political amnesty bring tobacco unions and rural organizers into a workers' government.",
    },
    {
      id: "gre_workers_amnesty_tobacco", name: "Recognize the Tobacco Unions", days: 35, x: 26, y: 1, branch: "political", path: "workers_amnesty",
      icon: "f-factory", requires: ["gre_workers_amnesty"], excludes: ["gre_workers_amnesty_villages"],
      modifiers: { civOutput: 0.03 },
      text: "Factory committees take part in the inspection of contracts across Macedonia.",
    },
    {
      id: "gre_workers_amnesty_villages", name: "Recognize Village Councils", days: 35, x: 27, y: 1, branch: "political", path: "workers_amnesty",
      icon: "f-house", requires: ["gre_workers_amnesty"], excludes: ["gre_workers_amnesty_tobacco"],
      modifiers: { stability: 0.03 },
      text: "Rural councils receive authority to administer leases and seed credit.",
    },
    {
      id: "gre_workers_amnesty_black_sea", name: "Seek Black Sea Credit", days: 35, x: 26, y: 2, branch: "political", path: "workers_amnesty",
      icon: "f-coin", requiresAny: ["gre_workers_amnesty_tobacco", "gre_workers_amnesty_villages"], excludes: ["gre_workers_amnesty_rail"],
      modifiers: { researchSpeed: 0.025 },
      text: "Athens asks Moscow for industrial credit and proposes a defence convention.",
    },
    {
      id: "gre_workers_amnesty_rail", name: "Link Balkan Railway Unions", days: 35, x: 27, y: 2, branch: "political", path: "workers_amnesty",
      icon: "f-rail", requiresAny: ["gre_workers_amnesty_tobacco", "gre_workers_amnesty_villages"], excludes: ["gre_workers_amnesty_black_sea"],
      modifiers: { ppPerDay: 0.035 },
      text: "Greek rail delegates propose a joint schedule for supplies moving through the Balkans.",
    },
    {
      id: "gre_workers_amnesty_moscow", name: "Join the Soviet Alliance", days: 70, x: 26, y: 3, branch: "diplomacy", path: "workers_amnesty",
      icon: "f-handshake", requires: ["gre_workers_amnesty_black_sea"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "SOV" }],
      text: "The strike cabinet signs the Soviet defence convention and enters Moscow's alliance.",
    },
    {
      id: "gre_workers_amnesty_balkan", name: "Found the Balkan Labour Pact", days: 70, x: 27, y: 3, branch: "diplomacy", path: "workers_amnesty",
      icon: "f-flag", requires: ["gre_workers_amnesty_rail"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Balkan Labour Pact" }],
      text: "The government creates a regional workers' alliance centered on the northern rail corridor.",
    },

    // Cold War branch (1946-1955)
    {
      id: "gre_postwar_reconstruction", name: "Post-War Reconstruction", days: 70, x: 1, y: 10, branch: "economy",
      icon: "f-factory", year: 1946,
      modifiers: {"civOutput":0.01,"civBuild":0.02},
      text: "A national reconstruction program repairs destroyed transport arteries, power networks, and village infrastructure across Greece.",
    },
    {
      id: "gre_civil_war_question", name: "The National Division Question", days: 70, x: 16, y: 10, branch: "political",
      icon: "f-scales", requiresAny: ["gre_join_british_defence","gre_offer_harbour_compromise","gre_found_salonica_pact","gre_neutral_parliamentary_greece","gre_national_directorate_italy","gre_national_directorate_aegean","gre_workers_amnesty_moscow","gre_workers_amnesty_balkan","gre_inland_repair","gre_mountain_command"], year: 1946,
      modifiers: {"stability":0.01},
      text: "Athens confronts ideological fragmentation and rural unrest, charting a course between national reconciliation and internal security.",
    },
    {
      id: "gre_army_reorganization", name: "Hellenic Army Reorganisation", days: 70, x: 5, y: 10, branch: "military",
      icon: "f-soldier", requires: ["gre_postwar_reconstruction"], year: 1946,
      modifiers: {"trainingTime":-0.01,"manpowerRate":0.004},
      text: "Peacetime military reforms professionalise brigade commands and reorganise division depots.",
    },
    {
      id: "gre_truman_doctrine", name: "The Truman Doctrine", days: 70, x: 16, y: 11, branch: "diplomacy",
      icon: "f-handshake", requires: ["gre_civil_war_question"], year: 1947,
      modifiers: {"ppPerDay":0.015,"civOutput":0.01},
      text: "The United States pledges decisive financial and military assistance to safeguard Hellenic sovereignty against regional subversion.",
    },
    {
      id: "gre_us_military_mission", name: "Joint US Military Advisory Group", days: 70, x: 5, y: 11, branch: "military",
      icon: "f-gun", requires: ["gre_army_reorganization"], year: 1947,
      modifiers: {"milOutput":0.01,"trainingTime":-0.01},
      text: "American advisers assist in revamping tactics, logistics, and weapons standardization for frontline units.",
    },
    {
      id: "gre_piraeus_port_rebuilding", name: "Rebuild Piraeus and Salonica", days: 70, x: 1, y: 11, branch: "economy",
      icon: "f-anchor", requires: ["gre_postwar_reconstruction"], year: 1947,
      modifiers: {"civOutput":0.015,"civBuild":0.01},
      text: "Restoration of war-wrecked quays and dry docks restores vital international shipping lines to Piraeus and Thessaloniki.",
    },
    {
      id: "gre_aegean_naval_command", name: "Aegean Fleet Renewal", days: 70, x: 9, y: 10, branch: "navy",
      icon: "f-ship", requires: ["gre_army_reorganization"], year: 1947,
      modifiers: {"milOutput":0.01},
      text: "Surplus escort vessels and minesweepers re-establish naval security and island patrols across the Aegean Sea.",
    },
    {
      id: "gre_marshall_plan_aid", name: "Marshall Plan Implementation", days: 70, x: 1, y: 12, branch: "economy",
      icon: "f-coin", requires: ["gre_piraeus_port_rebuilding"], year: 1948,
      modifiers: {"civOutput":0.02,"civBuild":0.01},
      text: "Capital grants under the European Recovery Program modernise agricultural methods, hydro projects, and electrical grids.",
    },
    {
      id: "gre_mountain_counter_insurgency", name: "Mountain Tactics Doctrine", days: 70, x: 5, y: 12, branch: "military",
      icon: "f-rifle", requires: ["gre_us_military_mission"], year: 1948,
      modifiers: {"milOutput":0.015,"stability":0.01},
      text: "Elite mountain raider squadrons master rugged terrain operations to suppress mountain insurgencies and pacify the highlands.",
    },
    {
      id: "gre_hellenic_air_force", name: "Hellenic Air Force Expansion", days: 70, x: 13, y: 10, branch: "air",
      icon: "f-plane", requires: ["gre_us_military_mission"], year: 1948,
      modifiers: {"milOutput":0.01,"researchSpeed":0.01},
      text: "Allied aircraft deliveries replace obsolete inventory, equipping fighter-bomber wings at Larissa and Eleusis.",
    },
    {
      id: "gre_internal_pacification", name: "National Reconciliation & Order", days: 70, x: 16, y: 12, branch: "political",
      icon: "f-shield", requires: ["gre_truman_doctrine"], year: 1949,
      modifiers: {"stability":0.02,"ppPerDay":0.01},
      text: "With peace restored, emergency measures yield to civic reconstruction, refugee resettlement, and stable governance.",
    },
    {
      id: "gre_agricultural_mechanization", name: "Thessalian Agricultural Yields", days: 70, x: 1, y: 13, branch: "economy",
      icon: "f-farm", requires: ["gre_marshall_plan_aid"], year: 1949,
      modifiers: {"civOutput":0.01,"popGrowth":0.01},
      text: "Imported tractors, fertilizers, and river management bring Thessalian plains back to bountiful peacetime yields.",
    },
    {
      id: "gre_hellenic_arms_industry", name: "Pyrkal Ordnance Revival", days: 70, x: 5, y: 13, branch: "industry",
      icon: "f-factory", requires: ["gre_mountain_counter_insurgency"], year: 1949,
      modifiers: {"milOutput":0.01,"milBuild":0.01},
      text: "The historic Pyrkal munitions facilities expand output of small arms cartridges, mortars, and light field equipment.",
    },
    {
      id: "gre_balkan_cooperation", name: "Mediterranean Security Ties", days: 70, x: 16, y: 13, branch: "diplomacy",
      icon: "f-handshake", requires: ["gre_internal_pacification"], year: 1950,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "Athens repairs relations with neighboring non-aligned and western-aligned states to stabilize the southern Balkans.",
    },
    {
      id: "gre_nato_accession", name: "Accession to NATO", days: 70, x: 16, y: 14, branch: "diplomacy",
      icon: "f-flag", requires: ["gre_balkan_cooperation"], year: 1952,
      modifiers: {"stability":0.015,"milOutput":0.01},
      text: "Greece formally signs the North Atlantic Treaty in 1952, anchoring national defence in the western mutual alliance.",
    },
  ],
};
