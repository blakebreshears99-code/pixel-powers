'use strict';

// Historical path is armed_neutrality. Alternatives: early_pluralism, balkan_compact, state_directorate, rail_coal_congress.
module.exports = {
  tag: "TUR",
  focuses: [
    // Economy
    {
      id: "tur_state_investments", name: "Review the Industrial Plan", days: 35, x: 1, y: 0, branch: "economy",
      icon: "f-factory",
      modifiers: {}, reward: { infra: 1 },
      text: "Ankara checks which plants in its industrial plan can operate on domestic coal and electricity.",
    },
    {
      id: "tur_karabuk_contract", name: "An Agreement for Karabük", days: 70, x: 1, y: 1, branch: "economy",
      icon: "f-factory", requires: ["tur_state_investments"], year: 1937,
      modifiers: {}, reward: { civ: 2 },
      text: "A British-backed project begins work on an integrated steel plant near coal and rail links.",
    },
    {
      id: "tur_karabuk_furnaces", name: "Open the Karabük Steelworks", days: 35, x: 1, y: 2, branch: "economy",
      icon: "f-steel", requires: ["tur_karabuk_contract"], year: 1939,
      modifiers: {}, reward: { mil: 2 },
      text: "The first steelmaking capacity gives state engineering shops a domestic supplier.",
    },
    {
      id: "tur_eastern_freight", name: "Onto the Eastern Railway", days: 35, x: 1, y: 3, branch: "economy",
      icon: "f-rail", requires: ["tur_karabuk_furnaces", "tur_divrigi_ore"], year: 1939,
      modifiers: {}, reward: { infra: 2 },
      text: "Rail planners allocate wagons for ore and construction material moving across Anatolia.",
    },
    {
      id: "tur_sumerbank_credit", name: "Sümerbank Factory Credit", days: 35, x: 0, y: 1, branch: "economy",
      icon: "f-coin", requires: ["tur_state_investments"],
      modifiers: {}, reward: { civ: 1 },
      text: "State credit expands shops able to purchase raw materials from Anatolian farmers.",
    },
    {
      id: "tur_kayseri_textiles", name: "Kayseri Textile Works", days: 35, x: 0, y: 2, branch: "economy",
      icon: "f-factory", requires: ["tur_sumerbank_credit"],
      modifiers: {}, reward: { civ: 1 },
      text: "The inland textile plant receives power and transport improvements to reach more provincial markets.",
    },
    {
      id: "tur_provincial_workbenches", name: "Provincial Tool Benches", days: 35, x: 0, y: 3, branch: "economy",
      icon: "f-factory", requires: ["tur_kayseri_textiles"], year: 1938,
      modifiers: {}, reward: { tech: ["tools_2"] },
      text: "New machine tools let regional workshops make replacement parts for state factories.",
    },
    {
      id: "tur_village_training", name: "Trade Courses for Villages", days: 35, x: 0, y: 4, branch: "economy",
      icon: "f-book", requires: ["tur_provincial_workbenches"], year: 1940,
      modifiers: { researchSpeed: 0.035 },
      text: "Village institutes add workshop practice to their teacher training.",
    },
    {
      id: "tur_etibank_surveys", name: "Etibank Mineral Surveys", days: 35, x: 2, y: 1, branch: "economy",
      icon: "f-mine", requires: ["tur_state_investments"],
      modifiers: {}, reward: { infra: 1 },
      text: "State geologists estimate reserves near coal, iron and chrome transport routes.",
    },
    {
      id: "tur_divrigi_ore", name: "Open the Divriği Ore Route", days: 35, x: 2, y: 2, branch: "economy",
      icon: "f-mine", requires: ["tur_etibank_surveys"], year: 1938,
      modifiers: {}, reward: { civ: 1 },
      text: "Mine management builds a reliable link from the iron pits to the railway.",
    },
    {
      id: "tur_zonguldak_loading", name: "Zonguldak Loading Plant", days: 35, x: 2, y: 3, branch: "economy",
      icon: "f-factory", requires: ["tur_divrigi_ore"],
      modifiers: {}, reward: { civ: 1 },
      text: "Improved loading equipment moves more coal between the pits and the Black Sea harbor.",
    },
    {
      id: "tur_grid_accounts", name: "Balance the Industrial Grid", days: 35, x: 2, y: 4, branch: "economy",
      icon: "f-factory", requires: ["tur_zonguldak_loading", "tur_eastern_freight"],
      modifiers: { civOutput: 0.04 },
      text: "Electricity planners offer steady rates to factories willing to schedule their largest loads.",
    },

    // Military
    {
      id: "tur_army_district_reports", name: "Anatolian Army Returns", days: 35, x: 5, y: 0, branch: "military",
      icon: "f-soldier",
      modifiers: {}, reward: { tech: ["doc_plan"] },
      text: "Army districts report how much equipment they can issue when the next reserve classes arrive.",
    },
    {
      id: "tur_kirikkale_rifles", name: "Kırıkkale Armory Orders", days: 35, x: 5, y: 1, branch: "military",
      icon: "f-rifle", requires: ["tur_army_district_reports"],
      modifiers: {}, reward: { mil: 1, tech: ["inf_eq_1"] },
      text: "The ordnance office makes the inland workshops responsible for standard rifle contracts.",
    },
    {
      id: "tur_regional_musters", name: "Regional Muster Depots", days: 35, x: 5, y: 2, branch: "military",
      icon: "f-soldier", requires: ["tur_kirikkale_rifles"],
      modifiers: { manpowerRate: 0.004 },
      text: "Provincial stations retain enough equipment to train reserve formations close to home.",
    },
    {
      id: "tur_field_groups", name: "Train the Field Groups", days: 35, x: 5, y: 3, branch: "military",
      icon: "f-soldier", requires: ["tur_regional_musters", "tur_army_transport"], year: 1939,
      modifiers: {}, reward: { tech: ["doc_plan_2"] },
      text: "Divisional exercises link reserve call-up schedules with movement on the rail network.",
    },
    {
      id: "tur_field_foundries", name: "Standard Field Gun Orders", days: 35, x: 4, y: 1, branch: "military",
      icon: "f-gun", requires: ["tur_army_district_reports"],
      modifiers: {}, reward: { mil: 1, tech: ["art_1"] },
      text: "State foundries take regular orders for equipment previously bought as one-off imports.",
    },
    {
      id: "tur_army_transport", name: "Centralize Army Transport", days: 35, x: 4, y: 2, branch: "military",
      icon: "f-anchor", requires: ["tur_field_foundries"],
      modifiers: {}, reward: { tech: ["motorised"] },
      text: "The army concentrates spare trucks and trained mechanics at central transport depots.",
    },
    {
      id: "tur_thracian_surveys", name: "Thracian Defense Surveys", days: 70, x: 6, y: 1, branch: "military",
      icon: "f-soldier", requires: ["tur_army_district_reports"],
      modifiers: {}, reward: { infra: 1 },
      text: "Staff engineers review road approaches and cantonments in European Turkey.",
    },
    {
      id: "tur_frontier_wireless", name: "Frontier Wireless Schools", days: 35, x: 6, y: 2, branch: "military",
      icon: "f-radar", requires: ["tur_thracian_surveys"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "The gendarmerie and army share radio classes for personnel assigned to remote districts.",
    },

    // Navy
    {
      id: "tur_golcuk_berths", name: "Gölcük Berth Improvements", days: 35, x: 9, y: 0, branch: "navy",
      icon: "f-anchor",
      modifiers: {}, reward: { infra: 1 },
      text: "Repair berths on the Gulf of Izmit take more work that once had to be contracted overseas.",
    },
    {
      id: "tur_fleet_repair", name: "Overhaul the Fleet Shops", days: 35, x: 9, y: 1, branch: "navy",
      icon: "f-ship", requires: ["tur_golcuk_berths"],
      modifiers: {}, reward: { mil: 1 },
      text: "The naval yard acquires equipment for the heavy work that keeps older vessels in service.",
    },
    {
      id: "tur_escort_orders", name: "Order New Destroyers", days: 35, x: 9, y: 2, branch: "navy",
      icon: "f-ship", requires: ["tur_fleet_repair"],
      modifiers: {}, reward: { tech: ["dd_1"] },
      text: "Fleet planners negotiate orders for ships sized to operate in both the Straits and open water.",
    },
    {
      id: "tur_straits_launches", name: "Straits Station Launches", days: 35, x: 8, y: 1, branch: "navy",
      icon: "f-ship", requires: ["tur_golcuk_berths"],
      modifiers: {}, reward: { infra: 1 },
      text: "Station launches keep pilots and official messages moving between the two shores.",
    },
    {
      id: "tur_submarine_service", name: "Train Marmara Sub Crews", days: 35, x: 8, y: 2, branch: "navy",
      icon: "f-book", requires: ["tur_straits_launches"],
      modifiers: {}, reward: { tech: ["ss_1"] },
      text: "The navy establishes common watch and maintenance routines for crews training in the Marmara.",
    },
    {
      id: "tur_sea_dispatch", name: "A Sea Traffic Office", days: 35, x: 9, y: 3, branch: "navy",
      icon: "f-anchor", requires: ["tur_escort_orders", "tur_submarine_service"],
      modifiers: { ppPerDay: 0.025 },
      text: "Naval and merchant officers share passage records for both entrances to the Straits.",
    },

    // Air
    {
      id: "tur_turkish_air_league", name: "The Air League's Schools", days: 35, x: 13, y: 0, branch: "air",
      icon: "f-book",
      modifiers: { researchSpeed: 0.025 },
      text: "Civil flying schools establish a supply of instructors and mechanics for the air arm.",
    },
    {
      id: "tur_kayseri_aircraft", name: "Kayseri Aircraft Orders", days: 35, x: 13, y: 1, branch: "air",
      icon: "f-plane", requires: ["tur_turkish_air_league"],
      modifiers: {}, reward: { tech: ["ftr_1"] },
      text: "Kayseri workshops maintain imported fighters and learn what parts can be made locally.",
    },
    {
      id: "tur_etimesgut_factory", name: "Etimesgut Aircraft Shops", days: 35, x: 13, y: 2, branch: "air",
      icon: "f-plane", requires: ["tur_kayseri_aircraft"], year: 1941,
      modifiers: {}, reward: { mil: 1 },
      text: "A new factory near Ankara adds airframe jobs and a training ground for fitters.",
    },
    {
      id: "tur_flight_grounds", name: "Central Landing Grounds", days: 35, x: 12, y: 1, branch: "air",
      icon: "f-plane", requires: ["tur_turkish_air_league"],
      modifiers: {}, reward: { infra: 1 },
      text: "The air staff identifies fields that can serve as inland training grounds away from main stations.",
    },
    {
      id: "tur_thrace_observers", name: "Thracian Watch Stations", days: 35, x: 12, y: 2, branch: "air",
      icon: "f-radar", requires: ["tur_flight_grounds"], year: 1938,
      modifiers: {}, reward: { tech: ["radio_detection"] },
      text: "Civil observers and the air force cooperate on warning coverage in Thrace.",
    },
    {
      id: "tur_home_fighter_control", name: "Central Fighter Control", days: 35, x: 13, y: 3, branch: "air",
      icon: "f-plane", requires: ["tur_etimesgut_factory", "tur_thrace_observers"], year: 1942,
      modifiers: {}, reward: { tech: ["air_superiority"] },
      text: "The air staff brings training fields and active squadrons into a common alert network.",
    },

    // armed_neutrality
    {
      id: "tur_kemalist_cabinet", name: "Retain the Kemalist Cabinet", days: 35, x: 17, y: 0, branch: "political", path: "armed_neutrality",
      icon: "f-flag", excludes: ["tur_assembly_reformers", "tur_regional_caucus", "tur_state_directorate", "tur_rail_coal_congress"],
      modifiers: {}, reward: { ideology: "nonaligned" },
      text: "The government pursues sovereignty over the Straits while avoiding an exclusive foreign alignment.",
    },
    {
      id: "tur_civilian_straits_commission", name: "Put Civilians at the Straits", days: 35, x: 16, y: 1, branch: "political", path: "armed_neutrality",
      icon: "f-anchor", requires: ["tur_kemalist_cabinet"], excludes: ["tur_military_straits_command"],
      modifiers: {}, reward: { spirit: { id: "tur_civilian_straits_commission_spirit", name: "Put Civilians at the Straits", modifiers: { civOutput: 0.045, stability: 0.02 } } },
      text: "Port officials manage commercial inspections and report to the cabinet.",
    },
    {
      id: "tur_military_straits_command", name: "Give the Navy Strait Command", days: 35, x: 18, y: 1, branch: "political", path: "armed_neutrality",
      icon: "f-ship", requires: ["tur_kemalist_cabinet"], excludes: ["tur_civilian_straits_commission"],
      modifiers: {}, reward: { spirit: { id: "tur_military_straits_command_spirit", name: "Give the Navy Strait Command", modifiers: { milOutput: 0.045, ppPerDay: 0.025 } } },
      text: "A naval command puts the coastal batteries and patrols under common direction.",
    },
    {
      id: "tur_montreux_convention", name: "Implement Montreux", days: 35, x: 17, y: 2, branch: "diplomacy", path: "armed_neutrality",
      icon: "f-map", requiresAny: ["tur_civilian_straits_commission", "tur_military_straits_command"],
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "tur_ev_montreux_rules" }],
      text: "Ankara sets inspection priorities after recovering control of the Straits.",
    },
    {
      id: "tur_adopt_armed_neutrality", name: "Adopt Armed Neutrality", days: 35, x: 16, y: 3, branch: "political", path: "armed_neutrality",
      icon: "f-dove", requires: ["tur_montreux_convention"], excludes: ["tur_allied_assistance_mandate"],
      modifiers: { stability: 0.04 },
      text: "The cabinet keeps the Straits under Turkish control and avoids a permanent alignment.",
    },
    {
      id: "tur_allied_assistance_mandate", name: "Authorize Allied Membership", days: 35, x: 18, y: 3, branch: "political", path: "armed_neutrality",
      icon: "f-shield", requires: ["tur_montreux_convention"], excludes: ["tur_adopt_armed_neutrality"], year: 1945,
      modifiers: { ppPerDay: 0.035 },
      text: "The assembly authorizes full alignment with Britain as the war draws to a close.",
    },
    {
      id: "tur_defend_straits_neutrality", name: "Keep the Straits Neutral", days: 35, x: 16, y: 4, branch: "diplomacy", path: "armed_neutrality",
      icon: "f-anchor", requires: ["tur_adopt_armed_neutrality"],
      modifiers: { milOutput: 0.04 },
      actions: [{ type: "leave_faction" }],
      text: "Turkey stays outside the alliances and reinforces independent coastal patrols.",
    },
    {
      id: "tur_allied_accession", name: "Join the British Alliance", days: 35, x: 18, y: 4, branch: "diplomacy", path: "armed_neutrality",
      icon: "f-handshake", requires: ["tur_allied_assistance_mandate"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "ENG" }],
      text: "Ankara gives up wartime neutrality and enters the British alliance.",
    },

    // early_pluralism
    {
      id: "tur_assembly_reformers", name: "Empower Assembly Reformers", days: 35, x: 22, y: 0, branch: "political", path: "early_pluralism",
      icon: "f-ballot", excludes: ["tur_kemalist_cabinet", "tur_regional_caucus", "tur_state_directorate", "tur_rail_coal_congress"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "A parliamentary coalition opens the government to organized opposition.",
    },
    {
      id: "tur_local_election_rules", name: "Open Local Elections", days: 35, x: 21, y: 1, branch: "political", path: "early_pluralism",
      icon: "f-ballot", requires: ["tur_assembly_reformers"], excludes: ["tur_parliamentary_budget_board"],
      modifiers: {}, reward: { spirit: { id: "tur_local_election_rules_spirit", name: "Open Local Elections", modifiers: { stability: 0.045, ppPerDay: 0.02 } } },
      text: "Independent lists can contest municipal elections under revised rules.",
    },
    {
      id: "tur_parliamentary_budget_board", name: "Open State Accounts", days: 35, x: 23, y: 1, branch: "political", path: "early_pluralism",
      icon: "f-book", requires: ["tur_assembly_reformers"], excludes: ["tur_local_election_rules"],
      modifiers: {}, reward: { spirit: { id: "tur_parliamentary_budget_board_spirit", name: "Open State Accounts", modifiers: { civOutput: 0.035, researchSpeed: 0.025 } } },
      text: "Assembly committees gain authority over state industry and military estimates.",
    },
    {
      id: "tur_assembly_succession", name: "Settle the Succession Rules", days: 35, x: 22, y: 2, branch: "diplomacy", path: "early_pluralism",
      icon: "f-ballot", requiresAny: ["tur_local_election_rules", "tur_parliamentary_budget_board"], year: 1938,
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "tur_ev_succession_vote" }],
      text: "The assembly debates how to nominate a successor after Atatürk.",
    },
    {
      id: "tur_mediterranean_vote", name: "Seek British Protection", days: 35, x: 21, y: 3, branch: "political", path: "early_pluralism",
      icon: "f-shield", requires: ["tur_assembly_succession"], excludes: ["tur_regional_guarantees_vote"],
      modifiers: { ppPerDay: 0.035 },
      text: "The assembly authorizes a Mediterranean defence mission to London.",
    },
    {
      id: "tur_regional_guarantees_vote", name: "Approve Guarantees", days: 35, x: 23, y: 3, branch: "political", path: "early_pluralism",
      icon: "f-map", requires: ["tur_assembly_succession"], excludes: ["tur_mediterranean_vote"],
      modifiers: { stability: 0.035 },
      text: "The coalition limits military commitments to named neighbours.",
    },
    {
      id: "tur_sign_british_agreement", name: "Join the British Alliance", days: 35, x: 21, y: 4, branch: "diplomacy", path: "early_pluralism",
      icon: "f-handshake", requires: ["tur_mediterranean_vote"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "ENG" }, { type: "event", target: "ENG", event: "tur_ev_anglo_turkish_credit" }],
      text: "Ankara joins Britain and asks for defence credit to reinforce the Straits.",
    },
    {
      id: "tur_independent_parliament", name: "Keep Turkish Command", days: 35, x: 23, y: 4, branch: "diplomacy", path: "early_pluralism",
      icon: "f-dove", requires: ["tur_regional_guarantees_vote"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "guarantee", target: "GRE" }],
      text: "Turkey leaves any existing alliance and issues a defensive guarantee to Greece.",
    },

    // balkan_compact
    {
      id: "tur_regional_caucus", name: "Empower the Regional Caucus", days: 35, x: 25, y: 0, branch: "political", path: "balkan_compact",
      icon: "f-flag", excludes: ["tur_kemalist_cabinet", "tur_assembly_reformers", "tur_state_directorate", "tur_rail_coal_congress"],
      modifiers: {}, reward: { ideology: "nonaligned" },
      text: "The cabinet gives Turkey’s regional specialists control of foreign policy.",
    },
    {
      id: "tur_western_frontier_board", name: "Fund Western Border Works", days: 35, x: 24, y: 1, branch: "political", path: "balkan_compact",
      icon: "f-fort", requires: ["tur_regional_caucus"], excludes: ["tur_eastern_road_credit"],
      modifiers: {}, reward: { spirit: { id: "tur_western_frontier_board_spirit", name: "Fund Western Border Works", modifiers: { milOutput: 0.04, stability: 0.025 } } },
      text: "The caucus funds communications and reserve depots in Thrace.",
    },
    {
      id: "tur_eastern_road_credit", name: "Fund Eastern Trade Roads", days: 35, x: 26, y: 1, branch: "political", path: "balkan_compact",
      icon: "f-rail", requires: ["tur_regional_caucus"], excludes: ["tur_western_frontier_board"],
      modifiers: {}, reward: { spirit: { id: "tur_eastern_road_credit_spirit", name: "Fund Eastern Trade Roads", modifiers: { civOutput: 0.045, ppPerDay: 0.02 } } },
      text: "The caucus extends credit to trade routes and frontier markets in the east.",
    },
    {
      id: "tur_regional_border_guarantee", name: "Guarantee the Iraqi Frontier", days: 35, x: 25, y: 2, branch: "diplomacy", path: "balkan_compact",
      icon: "f-shield", requiresAny: ["tur_western_frontier_board", "tur_eastern_road_credit"], year: 1937,
      modifiers: {},
      actions: [{ type: "guarantee", target: "IRQ" }],
      text: "Turkey promises to defend Iraq and proposes joint consultation on border incidents.",
    },
    {
      id: "tur_western_compact_charter", name: "Approve a Balkan Compact", days: 35, x: 24, y: 3, branch: "political", path: "balkan_compact",
      icon: "f-map", requires: ["tur_regional_border_guarantee"], excludes: ["tur_saadabad_charter"],
      modifiers: { stability: 0.035 },
      text: "The caucus authorizes an alliance focused on Thrace and the Aegean.",
    },
    {
      id: "tur_saadabad_charter", name: "Approve a Saadabad Pact", days: 35, x: 26, y: 3, branch: "political", path: "balkan_compact",
      icon: "f-map", requires: ["tur_regional_border_guarantee"], excludes: ["tur_western_compact_charter"],
      modifiers: { ppPerDay: 0.035 },
      text: "The caucus proposes to turn eastern nonaggression arrangements into a defence pact.",
    },
    {
      id: "tur_balkan_compact", name: "Found the Balkan Compact", days: 35, x: 24, y: 4, branch: "diplomacy", path: "balkan_compact",
      icon: "f-handshake", requires: ["tur_western_compact_charter"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Balkan Compact" }, { type: "event", target: "GRE", event: "tur_ev_aegean_pact" }],
      text: "Turkey founds the Balkan Compact and invites Greece to take a seat.",
    },
    {
      id: "tur_saadabad_defence_pact", name: "Found the Saadabad Pact", days: 35, x: 26, y: 4, branch: "diplomacy", path: "balkan_compact",
      icon: "f-handshake", requires: ["tur_saadabad_charter"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Saadabad Defence Pact" }, { type: "event", target: "PER", event: "tur_ev_saadabad" }],
      text: "Turkey forms an eastern defence pact and invites Iran to sign its charter.",
    },

    // state_directorate
    {
      id: "tur_state_directorate", name: "The Ankara Directorate", days: 35, x: 27, y: 0, branch: "political", path: "state_directorate",
      icon: "f-fist", excludes: ["tur_kemalist_cabinet", "tur_assembly_reformers", "tur_regional_caucus", "tur_rail_coal_congress"],
      modifiers: {},
      reward: { ideology: "fascist", spirit: { id: "tur_state_directorate_spirit", name: "Ankara Directorate", modifiers: { milOutput: 0.04, stability: -0.015 } }, rename: { name: "Turkish Directorate of National Service", short: "Ankara Directorate" } },
      actions: [{ type: "event", target: "self", event: "tur_ev_state_directorate" }],
      text: "A nationalist faction exploits a succession dispute to form an emergency directorate with allied officers.",
    },
    {
      id: "tur_state_directorate_corporations", name: "Set Up State Corporations", days: 35, x: 27, y: 1, branch: "political", path: "state_directorate",
      icon: "f-factory", requires: ["tur_state_directorate"], excludes: ["tur_state_directorate_service"],
      modifiers: { civOutput: 0.03 },
      text: "State corporations gain control over industrial permits and redirect orders to approved companies.",
    },
    {
      id: "tur_state_directorate_service", name: "Mandate National Service", days: 35, x: 28, y: 1, branch: "political", path: "state_directorate",
      icon: "f-soldier", requires: ["tur_state_directorate"], excludes: ["tur_state_directorate_corporations"],
      modifiers: { manpowerRate: 0.003 },
      text: "District offices place police and reserve registers under the directorate's authority.",
    },
    {
      id: "tur_state_directorate_german", name: "Negotiate German Supply Terms", days: 35, x: 27, y: 2, branch: "political", path: "state_directorate",
      icon: "f-steel", requiresAny: ["tur_state_directorate_corporations", "tur_state_directorate_service"], excludes: ["tur_state_directorate_straits"],
      modifiers: { researchSpeed: 0.025 },
      text: "Ankara offers strategic exports in return for German armaments and joint military planning.",
    },
    {
      id: "tur_state_directorate_straits", name: "Draft a Straits Charter", days: 35, x: 28, y: 2, branch: "political", path: "state_directorate",
      icon: "f-anchor", requiresAny: ["tur_state_directorate_corporations", "tur_state_directorate_service"], excludes: ["tur_state_directorate_german"],
      modifiers: { milOutput: 0.03 },
      text: "The cabinet sets out regional rules for supply access and patrols under Turkish command.",
    },
    {
      id: "tur_state_directorate_berlin", name: "Accede to Berlin's Pact", days: 70, x: 27, y: 3, branch: "diplomacy", path: "state_directorate",
      icon: "f-handshake", requires: ["tur_state_directorate_german"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "GER" }],
      text: "The directorate formalizes its exchange with Germany by joining its alliance.",
    },
    {
      id: "tur_state_directorate_regional", name: "Found the Straits League", days: 70, x: 28, y: 3, branch: "diplomacy", path: "state_directorate",
      icon: "f-flag", requires: ["tur_state_directorate_straits"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Straits Directorate League" }],
      text: "Ankara creates a separate regional coalition with a Turkish-led maritime board.",
    },

    // rail_coal_congress
    {
      id: "tur_rail_coal_congress", name: "The Rail and Coal Congress", days: 35, x: 29, y: 0, branch: "political", path: "rail_coal_congress",
      icon: "f-star", excludes: ["tur_kemalist_cabinet", "tur_assembly_reformers", "tur_regional_caucus", "tur_state_directorate"],
      modifiers: {},
      reward: { ideology: "communist", spirit: { id: "tur_rail_coal_congress_spirit", name: "Rail and Coal Congress", modifiers: { civOutput: 0.035, ppPerDay: 0.02 } }, rename: { name: "Anatolian Workers' Republic", short: "Red Anatolia" } },
      actions: [{ type: "event", target: "self", event: "tur_ev_rail_coal_congress" }],
      text: "Railway and mine unions form a joint workers' government after soldiers refuse to break the strikes.",
    },
    {
      id: "tur_rail_coal_congress_coal", name: "Seat the Zonguldak Miners", days: 35, x: 29, y: 1, branch: "political", path: "rail_coal_congress",
      icon: "f-mine", requires: ["tur_rail_coal_congress"], excludes: ["tur_rail_coal_congress_land"],
      modifiers: { milOutput: 0.03 },
      text: "Coal councils elect production delegates and audit deliveries to the railway depots.",
    },
    {
      id: "tur_rail_coal_congress_land", name: "Recognize Village Cooperatives", days: 35, x: 30, y: 1, branch: "political", path: "rail_coal_congress",
      icon: "f-house", requires: ["tur_rail_coal_congress"], excludes: ["tur_rail_coal_congress_coal"],
      modifiers: { stability: 0.03 },
      text: "Village cooperatives take responsibility for shared tools and local grain distribution.",
    },
    {
      id: "tur_rail_coal_congress_soviet", name: "Open the Caucasus Supply Line", days: 35, x: 29, y: 2, branch: "political", path: "rail_coal_congress",
      icon: "f-rail", requiresAny: ["tur_rail_coal_congress_coal", "tur_rail_coal_congress_land"], excludes: ["tur_rail_coal_congress_eastern"],
      modifiers: { researchSpeed: 0.025 },
      text: "The congress seeks Soviet equipment and joint planning for traffic through the eastern passes.",
    },
    {
      id: "tur_rail_coal_congress_eastern", name: "Convene an Anatolian Congress", days: 35, x: 30, y: 2, branch: "political", path: "rail_coal_congress",
      icon: "f-handshake", requiresAny: ["tur_rail_coal_congress_coal", "tur_rail_coal_congress_land"], excludes: ["tur_rail_coal_congress_soviet"],
      modifiers: { ppPerDay: 0.035 },
      text: "Delegates prepare an independent regional workers' treaty around eastern rail markets.",
    },
    {
      id: "tur_rail_coal_congress_moscow", name: "Join the Soviet Alliance", days: 70, x: 29, y: 3, branch: "diplomacy", path: "rail_coal_congress",
      icon: "f-handshake", requires: ["tur_rail_coal_congress_soviet"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "SOV" }],
      text: "Ankara signs a military assistance treaty and enters the Soviet alliance.",
    },
    {
      id: "tur_rail_coal_congress_blacksea", name: "Found Black Sea Labour Union", days: 70, x: 30, y: 3, branch: "diplomacy", path: "rail_coal_congress",
      icon: "f-flag", requires: ["tur_rail_coal_congress_eastern"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Black Sea Labour Union" }],
      text: "The congress establishes an independent bloc for workers' governments around the Black Sea.",
    },

    // Cold War branch (1946-1955)
    {
      id: "tur_marshall_aid", name: "Truman Doctrine Aid", days: 70, x: 1, y: 10, branch: "economy",
      icon: "f-bank", requiresAny: ["tur_economy_wartime_plan","tur_west_coast_tinplate","tur_anchorage_program","tur_village_training"], year: 1946,
      modifiers: {"ppPerDay":0.01,"civOutput":0.01},
      text: "Washington extends its Truman Doctrine to Anatolia, and American loans and equipment arrive in the ports of Izmir and Trabzon, steadying a treasury that had been bled dry by the war.",
    },
    {
      id: "tur_investment_reform", name: "Investment Reforms", days: 70, x: 1, y: 11, branch: "economy",
      icon: "f-gears", requires: ["tur_marshall_aid"], year: 1947,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The new government opens its banks to American capital, and foreign engineers begin surveying the copper and oil regions of the east, promising a decade of steady investment.",
    },
    {
      id: "tur_five_year_industrial_plan", name: "Five-Year Industrial Plan", days: 70, x: 1, y: 12, branch: "economy",
      icon: "f-factory", requires: ["tur_investment_reform"], year: 1948,
      modifiers: {"civOutput":0.02,"milOutput":0.01},
      text: "The planners lay out a five-year programme for steel, cement and railways, and the new factories of the west begin to hum, cutting the country's dependence on foreign imports.",
    },
    {
      id: "tur_export_earnings", name: "Export Earnings", days: 70, x: 1, y: 13, branch: "economy",
      icon: "f-coin", requires: ["tur_five_year_industrial_plan"], year: 1949,
      modifiers: {"ppPerDay":0.01,"civOutput":0.01},
      text: "The new ports and rail spurs move copper, oil and grain to world markets, and the state treasury fills with foreign currency, freeing the treasury to fund new programmes.",
    },
    {
      id: "tur_army_modernization", name: "Army Modernization", days: 70, x: 5, y: 10, branch: "army",
      icon: "f-soldier", requiresAny: ["tur_last_stand","tur_general_staff","tur_annihilation_regiment","tur_field_groups"], year: 1946,
      modifiers: {"milOutput":0.01,"trainingTime":-0.01},
      text: "American arms and training teams arrive in Ankara, and the army is equipped with modern rifles, jeeps and radio sets, replacing the war-worn weapons of the republic's early years.",
    },
    {
      id: "tur_korean_division", name: "Korean Division", days: 70, x: 5, y: 11, branch: "army",
      icon: "f-soldier", requires: ["tur_army_modernization"], year: 1947,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The republic commits one of its best divisions to the United Nations force in Korea, and the soldiers of Turkey fight in the far north, earning a place at the table of the great powers.",
    },
    {
      id: "tur_greece_defence_pact", name: "Greece Defence Pact", days: 70, x: 5, y: 12, branch: "army",
      icon: "f-flag", requires: ["tur_korean_division"], year: 1948,
      modifiers: {"milBuild":0.01,"stability":0.01},
      text: "Ankara and Athens sign a mutual defence treaty, and the two small armies, which have guarded the same straits for a generation, agree to stand together against any threat to the eastern Mediterranean.",
    },
    {
      id: "tur_multi_party_transition", name: "Multi-Party Transition", days: 70, x: 17, y: 10, branch: "political",
      icon: "f-ballot", requiresAny: ["tur_renewed_constitution","tur_general_mobilization","tur_wartime_cabinet","tur_defend_straits_neutrality"], year: 1946,
      modifiers: {"stability":0.02,"ppPerDay":0.01},
      text: "The single-party era ends, and the first multi-party elections are held in 1946, opening a new era in which rival parties, from the left to the right, compete for the country's future.",
    },
    {
      id: "tur_election_1950", name: "Election of 1950", days: 70, x: 17, y: 11, branch: "political",
      icon: "f-ballot", requires: ["tur_multi_party_transition"], year: 1948,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The opposition parties, led by Demirel's Democratic Party, win a landslide in 1950, and a new government takes office, promising to curb the power of the old party machine and open up the economy.",
    },
    {
      id: "tur_nato_admission", name: "NATO Admission", days: 70, x: 17, y: 12, branch: "diplomacy",
      icon: "f-flag", requires: ["tur_election_1950"], year: 1949,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "Ankara signs the North Atlantic Treaty, and Turkey becomes a founding member of the western alliance, bringing the straits, the Aegean and the eastern flank under the umbrella of collective defence.",
    },
    {
      id: "tur_black_sea_fleet", name: "Black Sea Fleet", days: 70, x: 9, y: 10, branch: "navy",
      icon: "f-ship", requiresAny: ["tur_black_sea_patrol","tur_straits_command","tur_coastal_patrols","tur_sea_dispatch"], year: 1946,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The naval yards at Istanbul and Trabzon rebuild a modern patrol fleet for the Black Sea, and the strait commands, which guarded the Dardanelles through the war, again control the waters between the Bosphorus and the Caucasus.",
    },
    {
      id: "tur_mediterranean_trader", name: "Mediterranean Trade Line", days: 70, x: 9, y: 11, branch: "navy",
      icon: "f-ship", requires: ["tur_black_sea_fleet"], year: 1947,
      modifiers: {"milBuild":0.01,"civOutput":0.01},
      text: "The merchant fleet takes up its regular service on the Mediterranean, and the ships of the republic, which had been idle for so long, again carry grain, olive oil and textiles to the ports of Europe and the Levant.",
    },
    {
      id: "tur_air_force_rebuild", name: "Air Force Rebuild", days: 70, x: 13, y: 10, branch: "air",
      icon: "f-plane", requiresAny: ["tur_capital_airshield","tur_reserve_air_force","tur_fighter_replacement","tur_home_fighter_control"], year: 1946,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The air force rebuilds its squadrons with American trainers and fighters, and the new pilots take to the skies to guard the republic's skies against any attack from the air.",
    },
    {
      id: "tur_jet_program", name: "Jet Training Program", days: 70, x: 13, y: 11, branch: "air",
      icon: "f-rocket", requires: ["tur_air_force_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"researchSpeed":0.02},
      text: "The air force sends its best pilots to the United States to learn to fly jets, and the first jet aircraft arrive in Turkey, bringing the republic's air force into the age of supersonic flight.",
    },
    {
      id: "tur_airbase_network", name: "Airbase Network", days: 70, x: 13, y: 12, branch: "air",
      icon: "f-plane", requires: ["tur_jet_program"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The republic spreads a network of airfields across the Anatolian plateau and the Aegean islands, so that the new jets can be positioned anywhere in the country within the hour, and the coasts are covered from the straits to the Mediterranean.",
    },
  ],
};
