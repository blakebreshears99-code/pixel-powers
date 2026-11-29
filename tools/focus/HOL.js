'use strict';

// Historical path is neutral_to_exile. Alternatives: low_countries_compact, corporate_directorate, dockworkers_congress, crown_commission.
module.exports = {
  tag: "HOL",
  focuses: [
    // Economy
    {
      id: "hol_industrial_returns", name: "Survey Dutch Industry", days: 35, x: 1, y: 0, branch: "economy",
      icon: "f-factory",
      modifiers: {}, reward: { infra: 1 },
      text: "The economics ministry surveys factories with room to expand without delaying export orders.",
    },
    {
      id: "hol_rotterdam_docks", name: "New Rotterdam Freight Berths", days: 70, x: 1, y: 1, branch: "economy",
      icon: "f-anchor", requires: ["hol_industrial_returns"],
      modifiers: {}, reward: { civ: 2 },
      text: "The harbor authority prepares more berths for bulk cargo and coastal distribution.",
    },
    {
      id: "hol_rhine_warehouses", name: "Rhine Transit Warehouses", days: 35, x: 1, y: 2, branch: "economy",
      icon: "f-factory", requires: ["hol_rotterdam_docks"],
      modifiers: {}, reward: { civ: 1 },
      text: "Bonded warehouses reduce the time imported goods spend waiting at river transfer stations.",
    },
    {
      id: "hol_rail_water_transfer", name: "Standardize Barge Tariffs", days: 35, x: 1, y: 3, branch: "economy",
      icon: "f-coin", requires: ["hol_rhine_warehouses", "hol_lock_maintenance"],
      modifiers: { civOutput: 0.035 },
      text: "Railway and canal operators agree on common rates for cargo that travels by both modes.",
    },
    {
      id: "hol_lock_maintenance", name: "Maintain the Locks", days: 35, x: 0, y: 1, branch: "economy",
      icon: "f-factory", requires: ["hol_industrial_returns"],
      modifiers: {}, reward: { infra: 1 },
      text: "Water boards coordinate maintenance outside the busiest weeks for commercial navigation.",
    },
    {
      id: "hol_polder_reclamation", name: "Drain the Northeast Polder", days: 70, x: 0, y: 2, branch: "economy",
      icon: "f-factory", requires: ["hol_lock_maintenance"], year: 1937,
      modifiers: {}, reward: { civ: 1 },
      text: "Land reclamation brings new roads and agricultural ground into the Zuiderzee works.",
    },
    {
      id: "hol_agricultural_contracts", name: "Contracts for Reclaimed Land", days: 35, x: 0, y: 3, branch: "economy",
      icon: "f-factory", requires: ["hol_polder_reclamation"], year: 1942,
      modifiers: { civOutput: 0.04 },
      text: "Settlement plans give the new farms access to credit and common freight facilities.",
    },
    {
      id: "hol_regional_drainage", name: "Regional Drainage Shops", days: 35, x: 0, y: 4, branch: "economy",
      icon: "f-factory", requires: ["hol_agricultural_contracts"],
      modifiers: {}, reward: { infra: 1 },
      text: "Local workshops keep pumping machinery serviceable without drawing on coastal yards.",
    },
    {
      id: "hol_eindhoven_labs", name: "Eindhoven Industrial Labs", days: 35, x: 2, y: 1, branch: "economy",
      icon: "f-flask", requires: ["hol_industrial_returns"],
      modifiers: { researchSpeed: 0.035 },
      text: "Electrical works expand the laboratory staff that can turn production faults into design changes.",
    },
    {
      id: "hol_dutch_machine_tools", name: "Machine Tools for the Yards", days: 35, x: 2, y: 2, branch: "economy",
      icon: "f-gears", requires: ["hol_eindhoven_labs"], year: 1938,
      modifiers: {}, reward: { mil: 1, tech: ["tools_2"] },
      text: "Engineering suppliers standardize tool orders for firms taking naval and industrial contracts.",
    },
    {
      id: "hol_ijmuiden_steel", name: "IJmuiden Rolling Orders", days: 35, x: 2, y: 3, branch: "economy",
      icon: "f-factory", requires: ["hol_dutch_machine_tools"],
      modifiers: {}, reward: { civ: 1, mil: 1 },
      text: "Larger orders bring more local steel into the shipyards and the engineering trades.",
    },
    {
      id: "hol_amsterdam_power", name: "Reserve Industrial Power", days: 35, x: 2, y: 4, branch: "economy",
      icon: "f-factory", requires: ["hol_ijmuiden_steel", "hol_rail_water_transfer"],
      modifiers: {}, reward: { infra: 1 },
      text: "Utility planners reserve distribution capacity for workshops close to major transport links.",
    },

    // Military
    {
      id: "hol_militia_mobilization", name: "Review the Militia Classes", days: 35, x: 5, y: 0, branch: "military",
      icon: "f-soldier",
      modifiers: {}, reward: { tech: ["doc_plan"] },
      text: "The army reviews which reservists can reach their depots when civilian transport is disrupted.",
    },
    {
      id: "hol_hembrug_works", name: "Hembrug Depot Orders", days: 35, x: 5, y: 1, branch: "military",
      icon: "f-soldier", requires: ["hol_militia_mobilization"],
      modifiers: {}, reward: { mil: 1, tech: ["inf_eq_1"] },
      text: "The state works consolidate production orders for weapons and parts held in district depots.",
    },
    {
      id: "hol_field_gun_register", name: "Reconcile the Gun Registers", days: 35, x: 5, y: 2, branch: "military",
      icon: "f-gun", requires: ["hol_hembrug_works"],
      modifiers: {}, reward: { tech: ["art_1"] },
      text: "Army inspectors group artillery by ammunition and maintenance requirements.",
    },
    {
      id: "hol_grebbe_reserves", name: "A Grebbe Reserve Staff", days: 35, x: 5, y: 3, branch: "military",
      icon: "f-soldier", requires: ["hol_field_gun_register", "hol_waterline_staff"], year: 1939,
      modifiers: {}, reward: { tech: ["doc_plan_2"] },
      text: "Staff officers coordinate reserve formations assigned to the eastern approaches.",
    },
    {
      id: "hol_waterline_staff", name: "Survey the Waterline Works", days: 35, x: 4, y: 1, branch: "military",
      icon: "f-fort", requires: ["hol_militia_mobilization"],
      modifiers: {}, reward: { infra: 1 },
      text: "Army engineers review the locks and roads the water boards must keep accessible.",
    },
    {
      id: "hol_district_signal_posts", name: "District Signals Posts", days: 35, x: 4, y: 2, branch: "military",
      icon: "f-radar", requires: ["hol_waterline_staff"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "Field units practice the reporting procedures used by permanent defense offices.",
    },
    {
      id: "hol_reserve_trucks", name: "Contracts for Reserve Trucks", days: 35, x: 6, y: 1, branch: "military",
      icon: "f-soldier", requires: ["hol_militia_mobilization"],
      modifiers: {}, reward: { tech: ["motorised"] },
      text: "Commercial hauliers agree to release vehicles to the reserve depots under published terms.",
    },
    {
      id: "hol_replacement_battalions", name: "Training for the Next Intake", days: 35, x: 6, y: 2, branch: "military",
      icon: "f-book", requires: ["hol_reserve_trucks"],
      modifiers: { manpowerRate: 0.004 },
      text: "Reserve battalions retain instructors around the larger military districts.",
    },

    // Navy
    {
      id: "hol_den_helder_service", name: "Den Helder Repair Berths", days: 35, x: 9, y: 0, branch: "navy",
      icon: "f-anchor",
      modifiers: {}, reward: { infra: 1 },
      text: "Naval station crews keep more minor repairs in their own berths to free the major yards.",
    },
    {
      id: "hol_vlissingen_orders", name: "Vlissingen Yard Orders", days: 35, x: 9, y: 1, branch: "navy",
      icon: "f-anchor", requires: ["hol_den_helder_service"],
      modifiers: {}, reward: { mil: 1, tech: ["dd_1"] },
      text: "New destroyer orders preserve the skills the fleet needs to maintain its smaller vessels.",
    },
    {
      id: "hol_java_station", name: "A Java Service Station", days: 35, x: 9, y: 2, branch: "navy",
      icon: "f-anchor", requires: ["hol_vlissingen_orders"],
      modifiers: {}, reward: { infra: 1 },
      text: "The navy builds up repair capacity in the Indies so ships can remain on station longer.",
    },
    {
      id: "hol_submarine_contracts", name: "Order Submarines", days: 35, x: 8, y: 1, branch: "navy",
      icon: "f-sub", requires: ["hol_den_helder_service"],
      modifiers: {}, reward: { tech: ["ss_1"] },
      text: "The procurement staff orders boats that both home and overseas commands can support.",
    },
    {
      id: "hol_indies_sea_trials", name: "Submarine Trials off Java", days: 35, x: 8, y: 2, branch: "navy",
      icon: "f-sub", requires: ["hol_submarine_contracts"], year: 1940,
      modifiers: {}, reward: { tech: ["ss_2"] },
      text: "The overseas command adds training for crews accepting newer boats.",
    },
    {
      id: "hol_two_ocean_dispatch", name: "A Two-Ocean Dispatch Office", days: 35, x: 9, y: 3, branch: "navy",
      icon: "f-anchor", requires: ["hol_java_station", "hol_indies_sea_trials"],
      modifiers: { ppPerDay: 0.03 },
      text: "Naval planners give home and Indies commands a common record of serviceable ships and spare parts.",
    },

    // Air
    {
      id: "hol_fokker_prototypes", name: "Test Fokker Aircraft", days: 35, x: 13, y: 0, branch: "air",
      icon: "f-plane",
      modifiers: { researchSpeed: 0.025 },
      text: "The air arm creates an acceptance staff to examine competing fighter and reconnaissance designs.",
    },
    {
      id: "hol_fighter_orders", name: "A Domestic Fighter Order", days: 35, x: 13, y: 1, branch: "air",
      icon: "f-plane", requires: ["hol_fokker_prototypes"], year: 1937,
      modifiers: {}, reward: { tech: ["ftr_1"] },
      text: "The government orders a fighter series and reserves workshop capacity for replacement parts.",
    },
    {
      id: "hol_g1_flights", name: "Raise the Twin-Engine Flights", days: 35, x: 13, y: 2, branch: "air",
      icon: "f-plane", requires: ["hol_fighter_orders"], year: 1939,
      modifiers: {}, reward: { tech: ["ftr_2"] },
      text: "The air arm places a new twin-engine fighter in squadrons alongside the lighter machines.",
    },
    {
      id: "hol_coastal_observers", name: "Coastal Watch Posts", days: 35, x: 12, y: 1, branch: "air",
      icon: "f-plane", requires: ["hol_fokker_prototypes"], year: 1937,
      modifiers: {}, reward: { tech: ["radio_detection"] },
      text: "Civilian watch stations report aircraft movements to coastal defense offices.",
    },
    {
      id: "hol_reserve_airfields", name: "Survey Auxiliary Airfields", days: 35, x: 12, y: 2, branch: "air",
      icon: "f-plane", requires: ["hol_coastal_observers"],
      modifiers: {}, reward: { infra: 1 },
      text: "Training grounds gain servicing facilities that can support squadrons away from their main bases.",
    },
    {
      id: "hol_shared_control", name: "Air District Control Rooms", days: 35, x: 13, y: 3, branch: "air",
      icon: "f-plane", requires: ["hol_g1_flights", "hol_reserve_airfields"], year: 1940,
      modifiers: {}, reward: { tech: ["air_superiority"] },
      text: "Observers and squadrons share a duty staff to allocate ready fighters between threatened districts.",
    },

    // neutral_to_exile
    {
      id: "hol_colijn_ministry", name: "Retain the Colijn Ministry", days: 35, x: 17, y: 0, branch: "political", path: "neutral_to_exile",
      icon: "f-ballot", excludes: ["hol_border_cooperation", "hol_corporate_directorate", "hol_dockworkers_congress", "hol_crown_commission"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "The cabinet maintains neutrality and orders a review of the Dutch frontier defences.",
    },
    {
      id: "hol_waterline_priority", name: "Prioritize the Waterline", days: 35, x: 16, y: 1, branch: "political", path: "neutral_to_exile",
      icon: "f-fort", requires: ["hol_colijn_ministry"], excludes: ["hol_protect_overseas_accounts"],
      modifiers: {}, reward: { spirit: { id: "hol_waterline_priority_spirit", name: "Prioritize the Waterline", text: "Civil engineers and military stores serve the waterline command, and defence moves with civil works.", modifiers: { milOutput: 0.045, stability: 0.02 } } },
      text: "The cabinet puts civil engineers and military stores at the disposal of the waterline command.",
    },
    {
      id: "hol_protect_overseas_accounts", name: "Protect Overseas Accounts", days: 35, x: 18, y: 1, branch: "political", path: "neutral_to_exile",
      icon: "f-coin", requires: ["hol_colijn_ministry"], excludes: ["hol_waterline_priority"],
      modifiers: {}, reward: { spirit: { id: "hol_protect_overseas_accounts_spirit", name: "Protect Overseas Accounts", text: "Public payments continue if Dutch banks close, and overseas accounts stay protected.", modifiers: { civOutput: 0.045, ppPerDay: 0.02 } } },
      text: "The treasury arranges for public payments to continue if Dutch banks close.",
    },
    {
      id: "hol_frontier_emergency_cabinet", name: "Convene the Frontier Cabinet", days: 35, x: 17, y: 2, branch: "diplomacy", path: "neutral_to_exile",
      icon: "f-map", requiresAny: ["hol_waterline_priority", "hol_protect_overseas_accounts"], year: 1940,
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "hol_ev_invasion_cabinet" }],
      text: "The ministry sets priorities for evacuation and defence as pressure on the frontier mounts.",
    },
    {
      id: "hol_authorize_london_cabinet", name: "Plan a London Cabinet", days: 35, x: 16, y: 3, branch: "political", path: "neutral_to_exile",
      icon: "f-flag", requires: ["hol_frontier_emergency_cabinet"], excludes: ["hol_neutral_waterline_policy"],
      modifiers: { ppPerDay: 0.035 },
      text: "Ministers authorize a second seat of government and closer British support.",
    },
    {
      id: "hol_neutral_waterline_policy", name: "Retain Neutrality", days: 35, x: 18, y: 3, branch: "political", path: "neutral_to_exile",
      icon: "f-dove", requires: ["hol_frontier_emergency_cabinet"], excludes: ["hol_authorize_london_cabinet"],
      modifiers: { milOutput: 0.035 },
      text: "The cabinet reserves the waterline and the army for defence of Dutch territory.",
    },
    {
      id: "hol_join_british_allies", name: "Join the British Alliance", days: 35, x: 16, y: 4, branch: "diplomacy", path: "neutral_to_exile",
      icon: "f-handshake", requires: ["hol_authorize_london_cabinet"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "ENG" }, { type: "event", target: "ENG", event: "hol_ev_london_refuge" }],
      text: "The Netherlands joins Britain and requests facilities for its cabinet in case the capital falls.",
    },
    {
      id: "hol_armed_dutch_neutrality", name: "Maintain Dutch Neutrality", days: 35, x: 18, y: 4, branch: "diplomacy", path: "neutral_to_exile",
      icon: "f-dove", requires: ["hol_neutral_waterline_policy"],
      modifiers: { manpowerRate: 0.004 },
      actions: [{ type: "leave_faction" }],
      text: "The cabinet stays outside the alliances and prepares the national reserves.",
    },

    // low_countries_compact
    {
      id: "hol_border_cooperation", name: "Open Low Countries Talks", days: 35, x: 22, y: 0, branch: "political", path: "low_countries_compact",
      icon: "f-ballot", excludes: ["hol_colijn_ministry", "hol_corporate_directorate", "hol_dockworkers_congress", "hol_crown_commission"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "An elected coalition begins talks on common defence and shipping policy.",
    },
    {
      id: "hol_joint_basin_recovery", name: "Coordinate River Industry", days: 35, x: 21, y: 1, branch: "political", path: "low_countries_compact",
      icon: "f-rail", requires: ["hol_border_cooperation"], excludes: ["hol_maritime_defence_board"],
      modifiers: {}, reward: { spirit: { id: "hol_joint_basin_recovery_spirit", name: "Coordinate River Industry", text: "Power stations and inland freight keep common schedules, and river industry moves together.", modifiers: { civOutput: 0.045, stability: 0.02 } } },
      text: "The coalition sets common schedules for power stations and inland freight.",
    },
    {
      id: "hol_maritime_defence_board", name: "Create a Maritime Board", days: 35, x: 23, y: 1, branch: "political", path: "low_countries_compact",
      icon: "f-ship", requires: ["hol_border_cooperation"], excludes: ["hol_joint_basin_recovery"],
      modifiers: {}, reward: { spirit: { id: "hol_maritime_defence_board_spirit", name: "Create a Maritime Board", text: "Escort contracts and overseas harbour works sit under a common board, and maritime defence moves as one.", modifiers: { milOutput: 0.045, researchSpeed: 0.02 } } },
      text: "The government puts escort contracts and overseas harbour works under a common board.",
    },
    {
      id: "hol_indies_security_debate", name: "Plan Indies Defence", days: 35, x: 22, y: 2, branch: "diplomacy", path: "low_countries_compact",
      icon: "f-anchor", requiresAny: ["hol_joint_basin_recovery", "hol_maritime_defence_board"], year: 1938,
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "hol_ev_indies_priorities" }],
      text: "The cabinet allocates resources for Indies shipping and coastal protection.",
    },
    {
      id: "hol_ratify_low_countries_charter", name: "Approve Border Defence", days: 35, x: 21, y: 3, branch: "political", path: "low_countries_compact",
      icon: "f-map", requires: ["hol_indies_security_debate"], excludes: ["hol_ratify_pacific_charter"],
      modifiers: { stability: 0.035 },
      text: "The coalition authorizes a regional pact to protect the southern frontier.",
    },
    {
      id: "hol_ratify_pacific_charter", name: "Approve Pacific Defence", days: 35, x: 23, y: 3, branch: "political", path: "low_countries_compact",
      icon: "f-ship", requires: ["hol_indies_security_debate"], excludes: ["hol_ratify_low_countries_charter"],
      modifiers: { ppPerDay: 0.035 },
      text: "The coalition makes defence of the Indies its permanent alliance priority.",
    },
    {
      id: "hol_found_low_countries_compact", name: "Found the Low Countries Pact", days: 35, x: 21, y: 4, branch: "diplomacy", path: "low_countries_compact",
      icon: "f-handshake", requires: ["hol_ratify_low_countries_charter"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Low Countries Compact" }, { type: "event", target: "BEL", event: "hol_ev_low_countries" }],
      text: "The Netherlands creates a regional alliance and offers Belgium a founding seat.",
    },
    {
      id: "hol_found_pacific_defence", name: "Found a Pacific Pact", days: 35, x: 23, y: 4, branch: "diplomacy", path: "low_countries_compact",
      icon: "f-handshake", requires: ["hol_ratify_pacific_charter"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Pacific Defence Compact" }, { type: "event", target: "INS", event: "hol_ev_batavia" }],
      text: "The Netherlands creates a Pacific alliance and offers the Indies equal status in its council.",
    },

    // corporate_directorate
    {
      id: "hol_corporate_directorate", name: "The Hague Directorate", days: 35, x: 24, y: 0, branch: "political", path: "corporate_directorate",
      icon: "f-fist", excludes: ["hol_colijn_ministry", "hol_border_cooperation", "hol_dockworkers_congress", "hol_crown_commission"],
      modifiers: {},
      reward: { ideology: "fascist", spirit: { id: "hol_corporate_directorate_spirit", name: "The Hague Directorate", text: "Factory bosses and party offices run production as one command, with little room for workers to argue.", modifiers: { milOutput: 0.04, stability: -0.015 } }, rename: { name: "Netherlands Corporate State", short: "Dutch Directorate" } },
      actions: [{ type: "event", target: "self", event: "hol_ev_corporate_directorate" }],
      text: "A parliamentary breakdown brings the National Socialist Movement into office on emergency terms backed by industrial patrons.",
    },
    {
      id: "hol_corporate_directorate_commissars", name: "Appoint Port Commissioners", days: 35, x: 24, y: 1, branch: "political", path: "corporate_directorate",
      icon: "f-anchor", requires: ["hol_corporate_directorate"], excludes: ["hol_corporate_directorate_cartels"],
      modifiers: { ppPerDay: 0.035 },
      text: "Central authorities put loyal commissioners in charge of the strategic dock districts.",
    },
    {
      id: "hol_corporate_directorate_cartels", name: "Charter Metal Cartels", days: 35, x: 25, y: 1, branch: "political", path: "corporate_directorate",
      icon: "f-steel", requires: ["hol_corporate_directorate"], excludes: ["hol_corporate_directorate_commissars"],
      modifiers: { milOutput: 0.03 },
      text: "Metals firms receive protected orders to supply the directorate's rearmament program.",
    },
    {
      id: "hol_corporate_directorate_ruhr", name: "Tie Orders to Ruhr Steel", days: 35, x: 24, y: 2, branch: "political", path: "corporate_directorate",
      icon: "f-steel", requiresAny: ["hol_corporate_directorate_commissars", "hol_corporate_directorate_cartels"], excludes: ["hol_corporate_directorate_deltas"],
      modifiers: { milOutput: 0.03 },
      text: "The government looks to German steelmakers for long-term supplies and joint planning.",
    },
    {
      id: "hol_corporate_directorate_deltas", name: "Survey the Delta Routes", days: 35, x: 25, y: 2, branch: "political", path: "corporate_directorate",
      icon: "f-map", requiresAny: ["hol_corporate_directorate_commissars", "hol_corporate_directorate_cartels"], excludes: ["hol_corporate_directorate_ruhr"],
      modifiers: { researchSpeed: 0.025 },
      text: "The directorate draws up a regional port charter under its own customs authority.",
    },
    {
      id: "hol_corporate_directorate_berlin", name: "Enter Berlin's Alliance", days: 70, x: 24, y: 3, branch: "diplomacy", path: "corporate_directorate",
      icon: "f-handshake", requires: ["hol_corporate_directorate_ruhr"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "GER" }],
      text: "The Hague couples its supply contracts to accession to the German alliance.",
    },
    {
      id: "hol_corporate_directorate_delta", name: "Found the Delta League", days: 70, x: 25, y: 3, branch: "diplomacy", path: "corporate_directorate",
      icon: "f-flag", requires: ["hol_corporate_directorate_deltas"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Delta Directorate League" }],
      text: "The government launches an independent bloc organized around the North Sea river ports.",
    },

    // dockworkers_congress
    {
      id: "hol_dockworkers_congress", name: "The Dockworkers' Congress", days: 35, x: 26, y: 0, branch: "political", path: "dockworkers_congress",
      icon: "f-star", excludes: ["hol_colijn_ministry", "hol_border_cooperation", "hol_corporate_directorate", "hol_crown_commission"],
      modifiers: {},
      reward: { ideology: "communist", spirit: { id: "hol_dockworkers_congress_spirit", name: "Dockworkers' Congress", text: "Dock crews and municipal workers organize together, pressing for union power and higher civilian control.", modifiers: { civOutput: 0.035, ppPerDay: 0.02 } }, rename: { name: "Netherlands Labour Commonwealth", short: "Labour Netherlands" } },
      actions: [{ type: "event", target: "self", event: "hol_ev_dockworkers_congress" }],
      text: "A general strike on the docks draws enough support from municipal workers to bring a labour congress to power.",
    },
    {
      id: "hol_dockworkers_congress_port", name: "Elect Harbor Committees", days: 35, x: 26, y: 1, branch: "political", path: "dockworkers_congress",
      icon: "f-ship", requires: ["hol_dockworkers_congress"], excludes: ["hol_dockworkers_congress_rent"],
      modifiers: { civOutput: 0.03 },
      text: "The new congress places hiring halls and wharf schedules under elected worker boards.",
    },
    {
      id: "hol_dockworkers_congress_rent", name: "Settle the Rent Strike", days: 35, x: 27, y: 1, branch: "political", path: "dockworkers_congress",
      icon: "f-house", requires: ["hol_dockworkers_congress"], excludes: ["hol_dockworkers_congress_port"],
      modifiers: { stability: 0.03 },
      text: "Municipal delegates suspend evictions and set up arbitration for overdue rent.",
    },
    {
      id: "hol_dockworkers_congress_machine", name: "Seek Soviet Machinery", days: 35, x: 26, y: 2, branch: "political", path: "dockworkers_congress",
      icon: "f-gears", requiresAny: ["hol_dockworkers_congress_port", "hol_dockworkers_congress_rent"], excludes: ["hol_dockworkers_congress_conference"],
      modifiers: { researchSpeed: 0.025 },
      text: "The congress offers shipping capacity for Soviet engineering equipment and mutual assistance.",
    },
    {
      id: "hol_dockworkers_congress_conference", name: "Call a North Sea Congress", days: 35, x: 27, y: 2, branch: "political", path: "dockworkers_congress",
      icon: "f-handshake", requiresAny: ["hol_dockworkers_congress_port", "hol_dockworkers_congress_rent"], excludes: ["hol_dockworkers_congress_machine"],
      modifiers: { ppPerDay: 0.035 },
      text: "The coastal unions prepare an independent treaty for sharing freight and provisioning.",
    },
    {
      id: "hol_dockworkers_congress_moscow", name: "Join the Soviet Alliance", days: 70, x: 26, y: 3, branch: "diplomacy", path: "dockworkers_congress",
      icon: "f-handshake", requires: ["hol_dockworkers_congress_machine"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "SOV" }],
      text: "The workers' congress signs the mutual assistance treaty and joins Moscow's faction.",
    },
    {
      id: "hol_dockworkers_congress_maritime", name: "Found Maritime Labour Union", days: 70, x: 27, y: 3, branch: "diplomacy", path: "dockworkers_congress",
      icon: "f-flag", requires: ["hol_dockworkers_congress_conference"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "North Sea Maritime Labour Union" }],
      text: "The Hague opens an independent maritime workers' bloc to states along the North Sea.",
    },

    // crown_commission
    {
      id: "hol_crown_commission", name: "The Crown Commission", days: 35, x: 28, y: 0, branch: "political", path: "crown_commission",
      icon: "f-shield", excludes: ["hol_colijn_ministry", "hol_border_cooperation", "hol_corporate_directorate", "hol_dockworkers_congress"],
      modifiers: {},
      reward: { ideology: "nonaligned", spirit: { id: "hol_crown_commission_spirit", name: "Crown Commission", text: "Royal commissioners and careful parliamentarians hold the state together while parties remain divided.", modifiers: { stability: 0.04, ppPerDay: 0.015 } } },
      actions: [{ type: "event", target: "self", event: "hol_ev_crown_commission" }],
      text: "A caretaker royal commission takes office after party leaders fail to agree on neutrality and frontier spending.",
    },
    {
      id: "hol_crown_commission_dykes", name: "Back the Water Boards", days: 35, x: 28, y: 1, branch: "political", path: "crown_commission",
      icon: "f-gears", requires: ["hol_crown_commission"], excludes: ["hol_crown_commission_service"],
      modifiers: { civOutput: 0.03 },
      text: "Provincial boards take charge of sluice maintenance and stock local repair equipment.",
    },
    {
      id: "hol_crown_commission_service", name: "Convene the Civic Militia", days: 35, x: 29, y: 1, branch: "political", path: "crown_commission",
      icon: "f-shield", requires: ["hol_crown_commission"], excludes: ["hol_crown_commission_dykes"],
      modifiers: { manpowerRate: 0.003 },
      text: "The commission delegates home defence registration to town councils and reserve officers.",
    },
    {
      id: "hol_crown_commission_watch", name: "Prepare the Water Line Watch", days: 35, x: 28, y: 2, branch: "political", path: "crown_commission",
      icon: "f-fort", requiresAny: ["hol_crown_commission_dykes", "hol_crown_commission_service"], excludes: ["hol_crown_commission_pilotage"],
      modifiers: { milOutput: 0.03 },
      text: "Domestic crews train on the water lines without foreign officers or obligations.",
    },
    {
      id: "hol_crown_commission_pilotage", name: "Plan Shared River Pilotage", days: 35, x: 29, y: 2, branch: "political", path: "crown_commission",
      icon: "f-map", requiresAny: ["hol_crown_commission_dykes", "hol_crown_commission_service"], excludes: ["hol_crown_commission_watch"],
      modifiers: { researchSpeed: 0.025 },
      text: "The commission starts talks on rescue services and river navigation with Belgium.",
    },
    {
      id: "hol_crown_commission_neutral", name: "Declare Crown Neutrality", days: 70, x: 28, y: 3, branch: "diplomacy", path: "crown_commission",
      icon: "f-dove", requires: ["hol_crown_commission_watch"],
      modifiers: {},
      actions: [{ type: "leave_faction" }],
      text: "The commission ends alliance obligations and keeps the water line under Dutch command.",
    },
    {
      id: "hol_crown_commission_scheldt", name: "Found the Scheldt Accord", days: 70, x: 29, y: 3, branch: "diplomacy", path: "crown_commission",
      icon: "f-flag", requires: ["hol_crown_commission_pilotage"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Scheldt Accord" }, { type: "guarantee", target: "BEL" }],
      text: "The Netherlands establishes a regional pact and guarantees Belgian independence.",
    },

    // Cold War branch (1946-1955)
    {
      id: "hol_national_reconstruction", name: "Wederopbouw Reconstruction", days: 70, x: 1, y: 10, branch: "economy",
      icon: "f-factory", year: 1946,
      modifiers: {"civOutput":0.01,"civBuild":0.02},
      text: "A coordinated national recovery plan begins repairing flooded farmlands, ruined bridges, and battered urban centers.",
    },
    {
      id: "hol_indonesian_question", name: "The Indonesian Question", days: 70, x: 16, y: 10, branch: "political",
      icon: "f-scales", requiresAny: ["hol_join_british_allies","hol_armed_dutch_neutrality","hol_found_low_countries_compact","hol_found_pacific_defence","hol_corporate_directorate_berlin","hol_corporate_directorate_delta","hol_dockworkers_congress_moscow","hol_dockworkers_congress_maritime","hol_crown_commission_neutral","hol_crown_commission_scheldt","hol_regional_drainage","hol_grebbe_reserves","hol_two_ocean_dispatch"], year: 1946,
      modifiers: {"stability":0.01},
      text: "The government deliberates its post-war policy toward the East Indies, balancing diplomatic concessions against preservation of trade ties.",
    },
    {
      id: "hol_armed_forces_rebuild", name: "Armed Forces Reconstruction", days: 70, x: 5, y: 10, branch: "military",
      icon: "f-soldier", requires: ["hol_national_reconstruction"], year: 1946,
      modifiers: {"trainingTime":-0.01,"manpowerRate":0.004},
      text: "Returning veterans and wartime recruits are reorganised into standard modern divisions for homeland defence.",
    },
    {
      id: "hol_marshall_plan_funds", name: "Marshall Plan Recovery", days: 70, x: 1, y: 11, branch: "economy",
      icon: "f-coin", requires: ["hol_national_reconstruction"], year: 1947,
      modifiers: {"civOutput":0.015,"civBuild":0.01},
      text: "American recovery loans accelerate industrial modernisation, harbour repair, and import of high-grade raw materials.",
    },
    {
      id: "hol_linggadjati_negotiations", name: "Diplomatic Settlement in the Indies", days: 70, x: 16, y: 11, branch: "political",
      icon: "f-handshake", requires: ["hol_indonesian_question"], year: 1947,
      modifiers: {"ppPerDay":0.015,"stability":0.01},
      text: "Negotiations establish a structured diplomatic framework to address colonial devolution while safeguarding economic investments.",
    },
    {
      id: "hol_rotterdam_europort_restoration", name: "Restore Port of Rotterdam", days: 70, x: 9, y: 10, branch: "navy",
      icon: "f-anchor", requires: ["hol_national_reconstruction"], year: 1947,
      modifiers: {"civOutput":0.01,"milOutput":0.01},
      text: "Dredging and reconstruction clear the Maas estuary, reviving Rotterdam as the premiere trade gateway to northwestern Europe.",
    },
    {
      id: "hol_koninklijke_marine", name: "Royal Netherlands Navy Renewal", days: 70, x: 9, y: 11, branch: "navy",
      icon: "f-ship", requires: ["hol_rotterdam_europort_restoration"], year: 1947,
      modifiers: {"milOutput":0.01},
      text: "Commissioning modernised destroyers and escort carriers guarantees sea lane protection and colonial communication.",
    },
    {
      id: "hol_benelux_customs_union", name: "Benelux Customs Union", days: 70, x: 16, y: 12, branch: "diplomacy",
      icon: "f-handshake", requires: ["hol_linggadjati_negotiations"], year: 1948,
      modifiers: {"civOutput":0.015,"ppPerDay":0.01},
      text: "Belgium, the Netherlands, and Luxembourg establish a pioneer customs union eliminating tariffs and fostering economic solidarity.",
    },
    {
      id: "hol_brussels_treaty", name: "The Treaty of Brussels", days: 70, x: 16, y: 13, branch: "diplomacy",
      icon: "f-shield", requires: ["hol_benelux_customs_union"], year: 1948,
      modifiers: {"stability":0.015,"milOutput":0.01},
      text: "The Hague enters a collective Western European mutual defence alliance against external aggression.",
    },
    {
      id: "hol_eindhoven_philips_expansion", name: "Eindhoven Technology Hub", days: 70, x: 1, y: 12, branch: "industry",
      icon: "f-flask", requires: ["hol_marshall_plan_funds"], year: 1948,
      modifiers: {"researchSpeed":0.015,"civOutput":0.01},
      text: "The electronics and optics laboratories in Eindhoven expand research into telecommunications, radar, and consumer electronics.",
    },
    {
      id: "hol_fokker_revival", name: "Fokker Aviation Resumption", days: 70, x: 13, y: 10, branch: "air",
      icon: "f-plane", requires: ["hol_armed_forces_rebuild"], year: 1948,
      modifiers: {"milOutput":0.01,"researchSpeed":0.01},
      text: "Fokker aircraft plants resume production of training and transport aircraft for the post-war air service.",
    },
    {
      id: "hol_nato_charter", name: "Founding Member of NATO", days: 70, x: 16, y: 14, branch: "diplomacy",
      icon: "f-flag", requires: ["hol_brussels_treaty"], year: 1949,
      modifiers: {"stability":0.02,"milOutput":0.01},
      text: "The Netherlands signs the North Atlantic Treaty in Washington as a founding member, cementing its transatlantic defence commitment.",
    },
    {
      id: "hol_hague_round_table", name: "Hague Round Table Conference", days: 70, x: 18, y: 12, branch: "political",
      icon: "f-handshake", requires: ["hol_linggadjati_negotiations"], year: 1949,
      modifiers: {"ppPerDay":0.015,"stability":0.015},
      text: "The formal transfer of sovereignty concludes overseas conflict, enabling Dutch resources to concentrate fully on European development.",
    },
    {
      id: "hol_ijmuiden_steel_modernisation", name: "IJmuiden Steel Modernisation", days: 70, x: 1, y: 13, branch: "industry",
      icon: "f-steel", requires: ["hol_eindhoven_philips_expansion"], year: 1949,
      modifiers: {"milBuild":0.015,"milOutput":0.01},
      text: "Hoogovens expands blast furnaces and rolling mills along the North Sea Canal to supply shipbuilding and heavy industry.",
    },
    {
      id: "hol_zuiderzee_works_continuation", name: "Polder Drainage & Zuiderzee Works", days: 70, x: 1, y: 14, branch: "economy",
      icon: "f-farm", requires: ["hol_ijmuiden_steel_modernisation"], year: 1950,
      modifiers: {"popGrowth":0.01,"civOutput":0.015},
      text: "Massive land reclamation schemes drain fertile agricultural polders, expanding national territory and food security.",
    },
  ],
};
