'use strict';

// Historical path is burgos. Alternatives: republican_coalition, workers_federation, crown_mediation.
module.exports = {
  tag: "SPR",
  focuses: [
    // Economy
    {
      id: "spr_works_accounts", name: "Survey the Public Works", days: 35, x: 1, y: 0, branch: "economy",
      icon: "f-factory",
      modifiers: {}, reward: { infra: 1 },
      text: "Engineers compare the rail lines and dams already planned by provincial offices.",
    },
    {
      id: "spr_rail_gauges", name: "Unify Rail Freight Rates", days: 70, x: 1, y: 1, branch: "economy",
      icon: "f-rail", requires: ["spr_works_accounts"],
      modifiers: {}, reward: { infra: 2 },
      text: "Transfer stations improve handling where Spanish and French railway gauges meet.",
    },
    {
      id: "spr_wagon_pools", name: "Pool the Freight Wagons", days: 35, x: 1, y: 2, branch: "economy",
      icon: "f-rail", requires: ["spr_rail_gauges"],
      modifiers: {}, reward: { civ: 1 },
      text: "Rail companies agree to share wagons when damaged routes interrupt standing schedules.",
    },
    {
      id: "spr_cement_allocations", name: "A National Cement Schedule", days: 35, x: 1, y: 3, branch: "economy",
      icon: "f-factory", requires: ["spr_wagon_pools", "spr_waterworks"],
      modifiers: { civOutput: 0.035 },
      text: "Public contractors submit schedules so cement reaches priority bridges and canals first.",
    },
    {
      id: "spr_basque_rolling_mills", name: "Nervión Rolling Mills", days: 35, x: 0, y: 1, branch: "economy",
      icon: "f-steel", requires: ["spr_works_accounts"],
      modifiers: {}, reward: { civ: 1 },
      text: "Metal firms near Bilbao expand their supply of standardized sections and sheet.",
    },
    {
      id: "spr_eibar_subcontracts", name: "Small Shops of Eibar", days: 35, x: 0, y: 2, branch: "economy",
      icon: "f-factory", requires: ["spr_basque_rolling_mills"],
      modifiers: {}, reward: { mil: 1 },
      text: "Orders for standard components keep small arms workshops on a regular schedule.",
    },
    {
      id: "spr_asturian_coal", name: "Repair the Asturian Pits", days: 35, x: 0, y: 3, branch: "economy",
      icon: "f-mine", requires: ["spr_basque_rolling_mills"],
      modifiers: {}, reward: { civ: 1 },
      text: "Mining crews repair damaged plant and reopen sidings to the coast.",
    },
    {
      id: "spr_reinforced_workshops", name: "Permanent Machine Shops", days: 35, x: 0, y: 4, branch: "economy",
      icon: "f-gears", requires: ["spr_eibar_subcontracts", "spr_asturian_coal"], year: 1938,
      modifiers: {}, reward: { mil: 1, tech: ["tools_2"] },
      text: "Successful subcontractors gain larger premises and standardized machine tools.",
    },
    {
      id: "spr_waterworks", name: "The Ebro Waterworks", days: 70, x: 2, y: 1, branch: "economy",
      icon: "f-factory", requires: ["spr_works_accounts"],
      modifiers: {}, reward: { infra: 1 },
      text: "Hydraulic engineers bring irrigation and power works into one investment plan.",
    },
    {
      id: "spr_catalan_toolmakers", name: "Catalan Toolmakers", days: 35, x: 2, y: 2, branch: "economy",
      icon: "f-factory", requires: ["spr_waterworks"],
      modifiers: {}, reward: { mil: 1 },
      text: "Barcelona workshops adapt civilian equipment to take contracts during the emergency.",
    },
    {
      id: "spr_valencia_power", name: "Valencia Power Extensions", days: 35, x: 2, y: 3, branch: "economy",
      icon: "f-factory", requires: ["spr_catalan_toolmakers"], year: 1937,
      modifiers: {}, reward: { civ: 1 },
      text: "The grid improves service to the coastal towns that have taken in new workers and shops.",
    },
    {
      id: "spr_trade_school", name: "Industrial Evening Courses", days: 35, x: 2, y: 4, branch: "economy",
      icon: "f-book", requires: ["spr_valencia_power"],
      modifiers: { researchSpeed: 0.035 },
      text: "Machine shops share instructors with technical schools in the port districts.",
    },

    // Military
    {
      id: "spr_mixed_staff", name: "A Permanent Field Staff", days: 35, x: 5, y: 0, branch: "military",
      icon: "f-soldier",
      modifiers: {}, reward: { tech: ["doc_plan"] },
      text: "The army brings regular officers and newly raised units under common staff procedures.",
    },
    {
      id: "spr_rifle_inspection", name: "Common Rifle Inspection", days: 35, x: 5, y: 1, branch: "military",
      icon: "f-rifle", requires: ["spr_mixed_staff"],
      modifiers: {}, reward: { mil: 1, tech: ["inf_eq_1"] },
      text: "Depot inspectors sort incompatible rifles into groups with a reliable ammunition supply.",
    },
    {
      id: "spr_battery_staff", name: "A Battery for Each Brigade", days: 35, x: 5, y: 2, branch: "military",
      icon: "f-soldier", requires: ["spr_rifle_inspection"],
      modifiers: {}, reward: { tech: ["art_1"] },
      text: "The army gives field brigades permanent gun crews and artillery liaison officers.",
    },
    {
      id: "spr_map_courses", name: "Brigade Map Courses", days: 35, x: 5, y: 3, branch: "military",
      icon: "f-book", requires: ["spr_battery_staff", "spr_truck_park"], year: 1939,
      modifiers: {}, reward: { tech: ["doc_plan_2"] },
      text: "Officers train on common map references used by dispatch riders and gun crews.",
    },
    {
      id: "spr_field_columns", name: "Train the Field Columns", days: 35, x: 4, y: 1, branch: "military",
      icon: "f-soldier", requires: ["spr_mixed_staff"],
      modifiers: { manpowerRate: 0.004 },
      text: "Recruit depots rotate new companies through a short common training program.",
    },
    {
      id: "spr_truck_park", name: "Motor Repair Parks", days: 35, x: 4, y: 2, branch: "military",
      icon: "f-gears", requires: ["spr_field_columns"],
      modifiers: {}, reward: { tech: ["motorised"] },
      text: "Transport columns share a central inventory of civilian trucks and spare parts.",
    },
    {
      id: "spr_sappers", name: "Expand the Engineer Schools", days: 35, x: 6, y: 1, branch: "military",
      icon: "f-book", requires: ["spr_mixed_staff"],
      modifiers: {}, reward: { tech: ["support_wpn_1"] },
      text: "Regular engineer detachments take on bridge inspection and field works for the brigades.",
    },
    {
      id: "spr_spare_radios", name: "Brigade Radio Stores", days: 35, x: 6, y: 2, branch: "military",
      icon: "f-radar", requires: ["spr_sappers"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "Signals officers stock replacement sets for units whose equipment came from many sources.",
    },

    // Navy
    {
      id: "spr_dockyard_rolls", name: "Count the Yard Crews", days: 35, x: 9, y: 0, branch: "navy",
      icon: "f-anchor",
      modifiers: { ppPerDay: 0.025 },
      text: "Naval stations review the personnel and tugs available to keep their berths usable.",
    },
    {
      id: "spr_cartagena_repair", name: "Cartagena Repair Berths", days: 35, x: 9, y: 1, branch: "navy",
      icon: "f-anchor", requires: ["spr_dockyard_rolls"],
      modifiers: {}, reward: { infra: 1 },
      text: "The Mediterranean base reopens repair berths that can take damaged escort ships.",
    },
    {
      id: "spr_churruca_trials", name: "Trials off Cartagena", days: 35, x: 9, y: 2, branch: "navy",
      icon: "f-anchor", requires: ["spr_cartagena_repair"],
      modifiers: {}, reward: { tech: ["dd_1"] },
      text: "The fleet runs acceptance trials for destroyers built in the Cartagena yards.",
    },
    {
      id: "spr_ferrol_logistics", name: "Ferrol Stores and Tugs", days: 35, x: 8, y: 1, branch: "navy",
      icon: "f-anchor", requires: ["spr_dockyard_rolls"],
      modifiers: {}, reward: { infra: 1 },
      text: "The Atlantic yard separates civilian harbor work from fleet servicing.",
    },
    {
      id: "spr_submarine_trades", name: "Retain the Submarine Crews", days: 35, x: 8, y: 2, branch: "navy",
      icon: "f-sub", requires: ["spr_ferrol_logistics"],
      modifiers: {}, reward: { tech: ["ss_1"] },
      text: "The navy retains specialist teams to keep its submarine service running.",
    },
    {
      id: "spr_strait_dispatch", name: "A Strait Shipping Office", days: 35, x: 9, y: 3, branch: "navy",
      icon: "f-anchor", requiresAny: ["spr_churruca_trials", "spr_submarine_trades"],
      modifiers: { stability: 0.025 },
      text: "The naval staff gives merchant captains a common office for passage notices.",
    },

    // Air
    {
      id: "spr_flying_register", name: "Rebuild the Pilot Register", days: 35, x: 13, y: 0, branch: "air",
      icon: "f-plane",
      modifiers: { researchSpeed: 0.025 },
      text: "Flight schools and units compile a new register as personnel shift between commands.",
    },
    {
      id: "spr_mixed_airframes", name: "Refit Imported Fighters", days: 35, x: 13, y: 1, branch: "air",
      icon: "f-anchor", requires: ["spr_flying_register"],
      modifiers: {}, reward: { tech: ["ftr_1"] },
      text: "Maintenance crews separate incompatible parts and manuals for aircraft bought abroad.",
    },
    {
      id: "spr_air_maintenance", name: "Albacete Repair Depots", days: 35, x: 13, y: 2, branch: "air",
      icon: "f-plane", requires: ["spr_mixed_airframes"], year: 1937,
      modifiers: {}, reward: { mil: 1 },
      text: "Aircraft mechanics gather repair tools and spare engines at inland fields.",
    },
    {
      id: "spr_air_observers", name: "Frontline Air Reconnaissance", days: 35, x: 12, y: 1, branch: "air",
      icon: "f-plane", requires: ["spr_flying_register"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "Observer posts report aircraft movements to regional air headquarters.",
    },
    {
      id: "spr_fighter_control", name: "Central Fighter Dispatch", days: 35, x: 13, y: 3, branch: "air",
      icon: "f-plane", requires: ["spr_air_maintenance", "spr_air_observers"], year: 1937,
      modifiers: {}, reward: { tech: ["air_superiority"] },
      text: "Duty officers assign ready squadrons from a shared record of aircraft and pilots.",
    },
    {
      id: "spr_transport_stations", name: "Link the Air Stations", days: 35, x: 14, y: 2, branch: "air",
      icon: "f-plane", requires: ["spr_mixed_airframes"],
      modifiers: {}, reward: { infra: 1 },
      text: "Airfields cooperate on ferrying personnel and replacement equipment.",
    },

    // burgos
    {
      id: "spr_burgos_junta", name: "Recognize the Burgos Junta", days: 35, x: 17, y: 0, branch: "political", path: "burgos",
      icon: "f-fist", excludes: ["spr_cortes_mandate", "spr_union_congress", "spr_crown_mediation"],
      modifiers: {}, reward: { ideology: "fascist" },
      text: "The Nationalist command takes over the government and reorganizes the army around Burgos.",
    },
    {
      id: "spr_unify_nationalist_command", name: "Unify the Nationalist Army", days: 35, x: 16, y: 1, branch: "political", path: "burgos",
      icon: "f-soldier", requires: ["spr_burgos_junta"], excludes: ["spr_empower_provincial_juntas"],
      modifiers: {}, reward: { spirit: { id: "spr_unify_nationalist_command_spirit", name: "Unify the Nationalist Army", modifiers: { milOutput: 0.045, stability: -0.015 } } },
      text: "The junta combines the competing army commands under one general staff.",
    },
    {
      id: "spr_empower_provincial_juntas", name: "Empower Local Juntas", days: 35, x: 18, y: 1, branch: "political", path: "burgos",
      icon: "f-house", requires: ["spr_burgos_junta"], excludes: ["spr_unify_nationalist_command"],
      modifiers: {}, reward: { spirit: { id: "spr_empower_provincial_juntas_spirit", name: "Empower Local Juntas", modifiers: { stability: 0.045, civOutput: 0.02 } } },
      text: "Civil governors and conservative associations keep control of provincial relief.",
    },
    {
      id: "spr_burgos_command_settlement", name: "Nationalist Victory", days: 35, x: 17, y: 2, branch: "diplomacy", path: "burgos",
      icon: "f-flag", requiresAny: ["spr_unify_nationalist_command", "spr_empower_provincial_juntas"], year: 1939,
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "spr_ev_burgos_settlement" }],
      text: "The Nationalist authorities choose who will govern after their victory.",
    },
    {
      id: "spr_keep_out_of_world_war", name: "Declare Armed Neutrality", days: 35, x: 16, y: 3, branch: "political", path: "burgos",
      icon: "f-dove", requires: ["spr_burgos_command_settlement"], excludes: ["spr_accept_axis_terms"],
      modifiers: { stability: 0.035 },
      text: "The government keeps the army ready while it restores food and fuel imports.",
    },
    {
      id: "spr_accept_axis_terms", name: "Approve Axis Membership", days: 35, x: 18, y: 3, branch: "political", path: "burgos",
      icon: "f-handshake", requires: ["spr_burgos_command_settlement"], excludes: ["spr_keep_out_of_world_war"], year: 1940,
      modifiers: { milOutput: 0.03 },
      text: "The authorities accept a formal commitment to the German alliance.",
    },
    {
      id: "spr_iberian_neutrality", name: "Keep Spain Neutral", days: 35, x: 16, y: 4, branch: "diplomacy", path: "burgos",
      icon: "f-dove", requires: ["spr_keep_out_of_world_war"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "guarantee", target: "POR" }, { type: "event", target: "POR", event: "spr_ev_lisbon" }],
      text: "Spain leaves existing alliances and offers Portugal a reciprocal guarantee.",
    },
    {
      id: "spr_send_axis_mission", name: "Join the German Alliance", days: 35, x: 18, y: 4, branch: "diplomacy", path: "burgos",
      icon: "f-handshake", requires: ["spr_accept_axis_terms"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "GER" }],
      text: "The Burgos government commits Spain to the German alliance.",
    },

    // republican_coalition
    {
      id: "spr_cortes_mandate", name: "Back the Cortes", days: 35, x: 22, y: 0, branch: "political", path: "republican_coalition",
      icon: "f-ballot", excludes: ["spr_burgos_junta", "spr_union_congress", "spr_crown_mediation"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "The elected Cortes retains authority over the Republican war effort.",
    },
    {
      id: "spr_restore_regional_statutes", name: "Restore Regional Autonomy", days: 35, x: 21, y: 1, branch: "political", path: "republican_coalition",
      icon: "f-ballot", requires: ["spr_cortes_mandate"], excludes: ["spr_republican_field_command"],
      modifiers: {}, reward: { spirit: { id: "spr_restore_regional_statutes_spirit", name: "Restore Regional Autonomy", modifiers: { stability: 0.055, ppPerDay: 0.02 } } },
      text: "The Republic restores regional powers to keep its wartime coalition together.",
    },
    {
      id: "spr_republican_field_command", name: "Centralize Army Command", days: 35, x: 23, y: 1, branch: "political", path: "republican_coalition",
      icon: "f-soldier", requires: ["spr_cortes_mandate"], excludes: ["spr_restore_regional_statutes"],
      modifiers: {}, reward: { spirit: { id: "spr_republican_field_command_spirit", name: "Centralize Army Command", modifiers: { milOutput: 0.04, manpowerRate: 0.003 } } },
      text: "The Cortes gives the general staff control of regional field formations.",
    },
    {
      id: "spr_republican_reconstruction", name: "Republican Victory", days: 35, x: 22, y: 2, branch: "diplomacy", path: "republican_coalition",
      icon: "f-flag", requiresAny: ["spr_restore_regional_statutes", "spr_republican_field_command"], year: 1939,
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "spr_ev_republic_settlement" }],
      text: "The surviving Republic convenes its ministries to settle who runs the postwar economy.",
    },
    {
      id: "spr_ratify_london_ties", name: "Seek Atlantic Protection", days: 35, x: 21, y: 3, branch: "political", path: "republican_coalition",
      icon: "f-shield", requires: ["spr_republican_reconstruction"], excludes: ["spr_ratify_iberian_ties"],
      modifiers: { milOutput: 0.025 },
      text: "The Cortes authorizes a treaty with Britain to protect Atlantic approaches.",
    },
    {
      id: "spr_ratify_iberian_ties", name: "Prioritize Iberian Defence", days: 35, x: 23, y: 3, branch: "political", path: "republican_coalition",
      icon: "f-map", requires: ["spr_republican_reconstruction"], excludes: ["spr_ratify_london_ties"],
      modifiers: { stability: 0.035 },
      text: "The Cortes authorizes a defence treaty focused on the peninsula.",
    },
    {
      id: "spr_republican_allies", name: "Join the British Alliance", days: 35, x: 21, y: 4, branch: "diplomacy", path: "republican_coalition",
      icon: "f-handshake", requires: ["spr_ratify_london_ties"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "ENG" }],
      text: "The Republic joins the British alliance to defend Atlantic shipping.",
    },
    {
      id: "spr_iberian_defence_compact", name: "Found the Iberian Compact", days: 35, x: 23, y: 4, branch: "diplomacy", path: "republican_coalition",
      icon: "f-handshake", requires: ["spr_ratify_iberian_ties"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Iberian Defence Compact" }, { type: "event", target: "POR", event: "spr_ev_iberian" }],
      text: "Madrid founds an independent Iberian defence bloc and invites Portugal to join.",
    },

    // workers_federation
    {
      id: "spr_union_congress", name: "Convene the Workers Congress", days: 35, x: 27, y: 0, branch: "political", path: "workers_federation",
      icon: "f-star", excludes: ["spr_burgos_junta", "spr_cortes_mandate", "spr_crown_mediation"],
      modifiers: {}, reward: { ideology: "communist" },
      text: "Militia delegates form a government under the workers’ congress.",
    },
    {
      id: "spr_municipal_collectives", name: "Recognize Local Collectives", days: 35, x: 26, y: 1, branch: "political", path: "workers_federation",
      icon: "f-fist", requires: ["spr_union_congress"], excludes: ["spr_national_workers_planning"],
      modifiers: {}, reward: { spirit: { id: "spr_municipal_collectives_spirit", name: "Recognize Local Collectives", modifiers: { stability: 0.045, civOutput: 0.03 } } },
      text: "Workplace assemblies take responsibility for hiring and municipal supply.",
    },
    {
      id: "spr_national_workers_planning", name: "Create a Workers Plan Board", days: 35, x: 28, y: 1, branch: "political", path: "workers_federation",
      icon: "f-gears", requires: ["spr_union_congress"], excludes: ["spr_municipal_collectives"],
      modifiers: {}, reward: { spirit: { id: "spr_national_workers_planning_spirit", name: "Create a Workers Plan Board", modifiers: { milOutput: 0.045, ppPerDay: 0.025 } } },
      text: "The congress pools strategic factories under a national planning board.",
    },
    {
      id: "spr_workers_victory", name: "Settle the Workers Victory", days: 35, x: 27, y: 2, branch: "diplomacy", path: "workers_federation",
      icon: "f-flag", requiresAny: ["spr_municipal_collectives", "spr_national_workers_planning"], year: 1939,
      modifiers: {}, reward: { rename: { name: "Spanish Workers' Federation", short: "Workers' Spain" } },
      actions: [{ type: "event", target: "self", event: "spr_ev_workers_congress" }],
      text: "The congress settles the ownership of factories after its victory in the civil war.",
    },
    {
      id: "spr_seek_soviet_war_support", name: "Approve a Soviet Treaty", days: 35, x: 26, y: 3, branch: "political", path: "workers_federation",
      icon: "f-star", requires: ["spr_workers_victory"], excludes: ["spr_local_revolution_doctrine"],
      modifiers: { milOutput: 0.025 },
      text: "The congress authorizes military alignment with Moscow.",
    },
    {
      id: "spr_local_revolution_doctrine", name: "Keep the Revolution Local", days: 35, x: 28, y: 3, branch: "political", path: "workers_federation",
      icon: "f-dove", requires: ["spr_workers_victory"], excludes: ["spr_seek_soviet_war_support"],
      modifiers: { stability: 0.035 },
      text: "The congress keeps the revolution at home and rules out permanent alliances.",
    },
    {
      id: "spr_workers_soviet_pact", name: "Join the Soviet Alliance", days: 35, x: 26, y: 4, branch: "diplomacy", path: "workers_federation",
      icon: "f-handshake", requires: ["spr_seek_soviet_war_support"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "SOV" }],
      text: "The new government ratifies an alliance with the Soviet Union.",
    },
    {
      id: "spr_independent_council_republic", name: "Keep Council Rule", days: 35, x: 28, y: 4, branch: "diplomacy", path: "workers_federation",
      icon: "f-dove", requires: ["spr_local_revolution_doctrine"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "event", target: "POR", event: "spr_ev_lisbon" }],
      text: "The councils leave existing alliances and reassure Lisbon through a border pledge.",
    },

    // crown_mediation
    {
      id: "spr_crown_mediation", name: "The Crown Mediation Council", days: 35, x: 29, y: 0, branch: "political", path: "crown_mediation",
      icon: "f-shield", excludes: ["spr_burgos_junta", "spr_cortes_mandate", "spr_union_congress"],
      modifiers: {},
      reward: { ideology: "nonaligned", spirit: { id: "spr_crown_mediation_spirit", name: "Crown Mediation Council", modifiers: { stability: 0.04, ppPerDay: 0.015 } }, rename: { name: "Spanish Regency", short: "Regency Spain" } },
      actions: [{ type: "event", target: "self", event: "spr_ev_crown_mediation" }],
      text: "Senior officers and provincial delegates accept a caretaker council after winning a ceasefire between rival political militias.",
    },
    {
      id: "spr_crown_mediation_cortes", name: "Convene a Provincial Cortes", days: 35, x: 29, y: 1, branch: "political", path: "crown_mediation",
      icon: "f-ballot", requires: ["spr_crown_mediation"], excludes: ["spr_crown_mediation_officers"],
      modifiers: { stability: 0.03 },
      text: "Delegates from the provinces agree on interim civilian administration and a schedule for regional consultations.",
    },
    {
      id: "spr_crown_mediation_officers", name: "Appoint a Neutral Staff", days: 35, x: 30, y: 1, branch: "political", path: "crown_mediation",
      icon: "f-shield", requires: ["spr_crown_mediation"], excludes: ["spr_crown_mediation_cortes"],
      modifiers: { manpowerRate: 0.003 },
      text: "Officers from rival commands join a single staff charged with upholding the ceasefire.",
    },
    {
      id: "spr_crown_mediation_ports", name: "Reserve the Home Garrisons", days: 35, x: 29, y: 2, branch: "political", path: "crown_mediation",
      icon: "f-fort", requiresAny: ["spr_crown_mediation_cortes", "spr_crown_mediation_officers"], excludes: ["spr_crown_mediation_iberia"],
      modifiers: { milOutput: 0.03 },
      text: "The council assigns its reconciled garrisons to domestic border posts and port defence.",
    },
    {
      id: "spr_crown_mediation_iberia", name: "Open Talks with Lisbon", days: 35, x: 30, y: 2, branch: "political", path: "crown_mediation",
      icon: "f-handshake", requiresAny: ["spr_crown_mediation_cortes", "spr_crown_mediation_officers"], excludes: ["spr_crown_mediation_ports"],
      modifiers: { ppPerDay: 0.035 },
      text: "Spanish delegates propose cooperation on cross-border supply and coastal warning.",
    },
    {
      id: "spr_crown_mediation_neutral", name: "Proclaim Spanish Neutrality", days: 70, x: 29, y: 3, branch: "diplomacy", path: "crown_mediation",
      icon: "f-dove", requires: ["spr_crown_mediation_ports"],
      modifiers: {},
      actions: [{ type: "leave_faction" }],
      text: "The council withdraws from foreign alliances and forbids overseas troop commitments.",
    },
    {
      id: "spr_crown_mediation_peninsula", name: "Found the Peninsula Accord", days: 70, x: 30, y: 3, branch: "diplomacy", path: "crown_mediation",
      icon: "f-flag", requires: ["spr_crown_mediation_iberia"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Peninsula Defence Accord" }, { type: "guarantee", target: "POR" }],
      text: "Madrid charters a regional defence pact and offers Portugal a guarantee.",
    },

    // Cold War branch (1946-1955)
    {
      id: "spr_autarky", name: "Autarky", days: 70, x: 1, y: 10, branch: "economy",
      icon: "f-gears", requiresAny: ["spr_postwar_economy","spr_factory_recovery","spr_reconstruction_works","spr_iberian_neutrality"], year: 1946,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "With the ports closed and the old trade routes broken, the regime turns inward, urging every factory to produce for the home market and the army, and Spain begins its long experiment in self-sufficiency.",
    },
    {
      id: "spr_import_substitution", name: "Import Substitution", days: 70, x: 1, y: 11, branch: "economy",
      icon: "f-factory", requires: ["spr_autarky"], year: 1947,
      modifiers: {"civOutput":0.02},
      text: "Domestic industry is pushed to replace foreign goods, from shoes to machinery, and the workshops of Catalonia and Basque Country begin to supply the army with what used to arrive on foreign ships.",
    },
    {
      id: "spr_steel_and_cement", name: "Steel and Cement", days: 70, x: 1, y: 12, branch: "economy",
      icon: "f-factory", requires: ["spr_import_substitution"], year: 1948,
      modifiers: {"civOutput":0.01,"milOutput":0.01},
      text: "New blast furnaces and cement plants rise in the asturian hills, and the foundations are laid for a country that can build its own roads, ports and bunkers without waiting on foreign engineers.",
    },
    {
      id: "spr_postwar_isolation", name: "Post-War Isolation", days: 70, x: 17, y: 10, branch: "diplomacy",
      icon: "f-flag", requiresAny: ["spr_return_neutrality","spr_strict_neutrality","spr_hendaye_meeting","spr_iberian_neutrality"], year: 1946,
      modifiers: {"stability":0.02},
      text: "The world still treats Spain as an enemy state, and the regime accepts the isolation, building its identity around the closed borders and the old Catholic and royal order that the war had broken.",
    },
    {
      id: "spr_pact_of_madrid", name: "Pact of Madrid", days: 70, x: 17, y: 11, branch: "diplomacy",
      icon: "f-flag", requires: ["spr_postwar_isolation"], year: 1948,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "In 1953 the president meets the president of the United States in Madrid, and the great power takes Spain's hand, opening the door to American loans, weapons and a seat at the table of the West.",
    },
    {
      id: "spr_concordat", name: "The Concordat", days: 70, x: 17, y: 12, branch: "diplomacy",
      icon: "f-flag", requires: ["spr_pact_of_madrid"], year: 1949,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The Concordat settles the terms of the new alliance, American arms and engineers take up residence in the peninsular bases, and Spain's isolated decades finally come to an end.",
    },
    {
      id: "spr_army_reform", name: "Army Reform", days: 70, x: 5, y: 10, branch: "army",
      icon: "f-soldier", requiresAny: ["spr_last_defense","spr_home_defense","spr_blue_division","spr_iberian_neutrality"], year: 1946,
      modifiers: {"milOutput":0.01,"trainingTime":-0.01},
      text: "The officer corps is reformed and the barracks put in order, and the army, which had guarded the borders for a generation, begins to train for the modern war of the atomic age.",
    },
    {
      id: "spr_modern_army", name: "Modern Army", days: 70, x: 5, y: 11, branch: "army",
      icon: "f-soldier", requires: ["spr_army_reform"], year: 1947,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "New rifles, jeeps and artillery roll into the depots of Madrid and Seville, and the army becomes the modern force that the Concordat will rely on for the bases on the peninsula.",
    },
    {
      id: "spr_coastal_fleet", name: "Coastal Guard", days: 70, x: 9, y: 10, branch: "navy",
      icon: "f-ship", requiresAny: ["spr_neutral_shipping","spr_mediterranean_patrol","spr_wolfram_shipping","spr_iberian_neutrality"], year: 1946,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The patrol fleet that guarded the Mediterranean through the war is refit, and the ships of the coast again watch the ports of the peninsula against any threat from the sea.",
    },
    {
      id: "spr_mediterranean_escort", name: "Mediterranean Escort", days: 70, x: 9, y: 11, branch: "navy",
      icon: "f-ship", requires: ["spr_coastal_fleet"], year: 1947,
      modifiers: {"milBuild":0.01,"civOutput":0.01},
      text: "The escort group takes up its stations in the strait and the bay of Algeciras, and the merchant ships that carried wolfram and oil again sail under the protection of their own fleet.",
    },
    {
      id: "spr_anti_air_defence", name: "Anti-Air Defence", days: 70, x: 13, y: 10, branch: "air",
      icon: "f-plane", requiresAny: ["spr_sky_neutrality","spr_rescue_flight","spr_anti_air_network","spr_iberian_neutrality"], year: 1946,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The radar stations and anti-air batteries that guarded the sky during the war are extended to the new bases, and the peninsula becomes a fortress against the jets of the coming decade.",
    },
    {
      id: "spr_jet_escort", name: "Jet Escort", days: 70, x: 13, y: 11, branch: "air",
      icon: "f-rocket", requires: ["spr_anti_air_defence"], year: 1948,
      modifiers: {"milBuild":0.01,"researchSpeed":0.02},
      text: "The first jets arrive in the republic's squadrons, and the pilots who flew the old fighters in the war now fly the new aircraft over the coasts of the peninsula.",
    },
    {
      id: "spr_republican_economy", name: "Republican Economy", days: 70, x: 23, y: 10, branch: "economy",
      icon: "f-gears", requiresAny: ["spr_iberian_defence_compact","spr_return_neutrality","spr_postwar_economy","spr_iberian_neutrality"], year: 1946,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The republic that was driven from power in the north begins again in the provinces, pooling the resources of the communes and building an economy that belongs to the workers and the land.",
    },
    {
      id: "spr_republican_cooperation", name: "Cooperation with London", days: 70, x: 23, y: 11, branch: "diplomacy",
      icon: "f-flag", requires: ["spr_republican_economy"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The republic extends its hand to the western powers, and with their help the republic opens its ports and markets, preparing the way for a Europe that is free and independent.",
    },
    {
      id: "spr_republican_militia", name: "Republican Militia", days: 70, x: 23, y: 12, branch: "army",
      icon: "f-soldier", requires: ["spr_republican_economy"], year: 1948,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The militias of the revolution are trained as a regular army, and the republic builds its own forces to defend the borders of a free Spain.",
    },
  ],
};
