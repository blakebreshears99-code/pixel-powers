'use strict';

// Historical path is wartime_republic. Alternatives: nordic_pact, lapua_successors, red_reconciliation, reserve_mandate.
module.exports = {
  tag: "FIN",
  focuses: [
    // Economy
    {
      id: "fin_forest_exports", name: "Survey the Forest Exports", days: 35, x: 1, y: 0, branch: "economy",
      icon: "f-anchor",
      modifiers: {}, reward: { infra: 1 },
      text: "Commercial offices count mill capacity and the rail connections serving the forest districts.",
    },
    {
      id: "fin_pulp_expansion", name: "Expand the Pulp Works", days: 70, x: 1, y: 1, branch: "economy",
      icon: "f-factory", requires: ["fin_forest_exports"],
      modifiers: {}, reward: { civ: 2 },
      text: "Mills invest export receipts in new pulp lines and storage.",
    },
    {
      id: "fin_kymi_power", name: "Kymi Power Agreement", days: 35, x: 1, y: 2, branch: "economy",
      icon: "f-factory", requires: ["fin_pulp_expansion"],
      modifiers: {}, reward: { infra: 1 },
      text: "River towns and industry agree on a common schedule for new power connections.",
    },
    {
      id: "fin_mill_technicians", name: "Train the Mill Technicians", days: 35, x: 1, y: 3, branch: "economy",
      icon: "f-factory", requires: ["fin_kymi_power", "fin_tampere_workshops"],
      modifiers: { researchSpeed: 0.035 },
      text: "Trade schools train mechanics to serve both forest mills and engineering firms.",
    },
    {
      id: "fin_tampere_workshops", name: "Tampere Machine Workshops", days: 35, x: 0, y: 1, branch: "economy",
      icon: "f-gears", requires: ["fin_forest_exports"],
      modifiers: {}, reward: { civ: 1, tech: ["tools_1"] },
      text: "State contracts give mechanical workshops a regular market outside the forest trade.",
    },
    {
      id: "fin_jyvaskyla_engineering", name: "Jyväskylä Tool Shops", days: 35, x: 0, y: 2, branch: "economy",
      icon: "f-gears", requires: ["fin_tampere_workshops"], year: 1938,
      modifiers: {}, reward: { mil: 1 },
      text: "Inland engineering plants accept orders once reserved for larger coastal suppliers.",
    },
    {
      id: "fin_vkt_orders", name: "Tourula Arms Contracts", days: 35, x: 0, y: 3, branch: "economy",
      icon: "f-factory", requires: ["fin_jyvaskyla_engineering"], year: 1938,
      modifiers: {}, reward: { mil: 1 },
      text: "The state rifle factory starts longer production runs on its new equipment.",
    },
    {
      id: "fin_valmet_oversight", name: "Coordinate the State Works", days: 35, x: 0, y: 4, branch: "economy",
      icon: "f-factory", requires: ["fin_vkt_orders"], year: 1945,
      modifiers: { milOutput: 0.035 },
      text: "The government brings state metalworking plants under common oversight to direct reconstruction orders.",
    },
    {
      id: "fin_northern_freight", name: "Northern Freight Routes", days: 35, x: 2, y: 1, branch: "economy",
      icon: "f-rail", requires: ["fin_forest_exports"],
      modifiers: {}, reward: { infra: 1 },
      text: "Road departments remove bottlenecks between northern railheads and remote settlements.",
    },
    {
      id: "fin_outokumpu_contracts", name: "Outokumpu Copper Orders", days: 35, x: 2, y: 2, branch: "economy",
      icon: "f-mine", requires: ["fin_northern_freight"],
      modifiers: {}, reward: { civ: 1 },
      text: "Copper shipments support domestic electrical manufacturing as well as export contracts.",
    },
    {
      id: "fin_rural_electric", name: "Connect the County Mills", days: 35, x: 2, y: 3, branch: "economy",
      icon: "f-factory", requires: ["fin_outokumpu_contracts"],
      modifiers: {}, reward: { civ: 1 },
      text: "Local mills join the distribution grid and gain power for more regular shifts.",
    },
    {
      id: "fin_winter_warehouses", name: "Winter Freight Warehouses", days: 35, x: 2, y: 4, branch: "economy",
      icon: "f-rail", requires: ["fin_rural_electric", "fin_kymi_power"],
      modifiers: { civOutput: 0.035 },
      text: "New stores hold spare machinery and fuel through breaks in winter transport.",
    },

    // Military
    {
      id: "fin_reserve_districts", name: "The Reserve District Rolls", days: 35, x: 5, y: 0, branch: "military",
      icon: "f-soldier",
      modifiers: {}, reward: { tech: ["doc_plan"] },
      text: "District officers compare civilian transport registers with the army's reserve call-up plans.",
    },
    {
      id: "fin_rifle_stocks", name: "Refit the Reserve Rifles", days: 35, x: 5, y: 1, branch: "military",
      icon: "f-rifle", requires: ["fin_reserve_districts"],
      modifiers: {}, reward: { mil: 1, tech: ["inf_eq_1"] },
      text: "Armories repair used rifles so more reservists can draw serviced equipment locally.",
    },
    {
      id: "fin_winter_training", name: "Cold Weather Training Days", days: 35, x: 5, y: 2, branch: "military",
      icon: "f-book", requires: ["fin_rifle_stocks"],
      modifiers: { manpowerRate: 0.004 },
      text: "Reserve courses include winter movement and camp routines before the next call-up.",
    },
    {
      id: "fin_isthmus_staff", name: "An Isthmus Command Staff", days: 35, x: 5, y: 3, branch: "military",
      icon: "f-soldier", requires: ["fin_winter_training", "fin_field_gun_review"], year: 1939,
      modifiers: {}, reward: { tech: ["doc_plan_2"] },
      text: "A common staff takes charge of reserves serving along the Karelian Isthmus.",
    },
    {
      id: "fin_field_gun_review", name: "Review the Field Guns", days: 35, x: 4, y: 1, branch: "military",
      icon: "f-gun", requires: ["fin_reserve_districts"],
      modifiers: {}, reward: { tech: ["art_1"] },
      text: "Inspectors classify artillery stocks to keep ammunition deliveries predictable.",
    },
    {
      id: "fin_winter_transport", name: "Regional Sled Workshops", days: 35, x: 4, y: 2, branch: "military",
      icon: "f-gears", requires: ["fin_field_gun_review"],
      modifiers: {}, reward: { infra: 1 },
      text: "Civilian wheelwrights and the army agree on common repair stocks for winter transport.",
    },
    {
      id: "fin_district_signals", name: "District Radio Drills", days: 35, x: 6, y: 1, branch: "military",
      icon: "f-radar", requires: ["fin_reserve_districts"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "Signals units test contact between district depots and temporary headquarters.",
    },
    {
      id: "fin_replacement_teams", name: "Form Replacement Companies", days: 35, x: 6, y: 2, branch: "military",
      icon: "f-soldier", requires: ["fin_district_signals"], year: 1939,
      modifiers: { manpowerRate: 0.003 },
      text: "Districts retain trained replacements to fill gaps without drawing on the newest intake.",
    },

    // Navy
    {
      id: "fin_turku_yards", name: "Turku Yard Time", days: 35, x: 9, y: 0, branch: "navy",
      icon: "f-anchor",
      modifiers: {}, reward: { infra: 1 },
      text: "The navy negotiates regular slips for minor repairs without interrupting commercial work.",
    },
    {
      id: "fin_archipelago_routes", name: "Charts for the Inner Routes", days: 35, x: 9, y: 1, branch: "navy",
      icon: "f-anchor", requires: ["fin_turku_yards"],
      modifiers: {}, reward: { tech: ["dd_1"] },
      text: "Officers prepare common passage charts for small vessels navigating the archipelago.",
    },
    {
      id: "fin_vesikko_training", name: "Crew Training on Vesikko", days: 35, x: 9, y: 2, branch: "navy",
      icon: "f-book", requires: ["fin_archipelago_routes"],
      modifiers: {}, reward: { tech: ["ss_1"] },
      text: "The submarine fleet develops a permanent intake for specialist engine-room and deck crews.",
    },
    {
      id: "fin_coastal_observers", name: "Island Watch Stations", days: 35, x: 8, y: 1, branch: "navy",
      icon: "f-radar", requires: ["fin_turku_yards"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "Island posts send navigation and shipping reports to naval authorities ashore.",
    },
    {
      id: "fin_icebreaker_access", name: "Cooperate with Icebreakers", days: 35, x: 8, y: 2, branch: "navy",
      icon: "f-anchor", requires: ["fin_coastal_observers"],
      modifiers: {}, reward: { infra: 1 },
      text: "Civil and naval authorities share notices on which harbors stay open in winter.",
    },
    {
      id: "fin_coastal_service", name: "A Common Coast Service", days: 35, x: 9, y: 3, branch: "navy",
      icon: "f-anchor", requires: ["fin_vesikko_training", "fin_icebreaker_access"],
      modifiers: { ppPerDay: 0.03 },
      text: "Fleet officers combine the clerical work of small stations that share the same harbors.",
    },

    // Air
    {
      id: "fin_lentokonetehdas", name: "The State Aircraft Works", days: 35, x: 13, y: 0, branch: "air",
      icon: "f-plane",
      modifiers: { researchSpeed: 0.025 },
      text: "The air force surveys the state plant's capacity to repair airframes bought abroad.",
    },
    {
      id: "fin_airframe_spares", name: "Stock the Mixed Airframes", days: 35, x: 13, y: 1, branch: "air",
      icon: "f-plane", requires: ["fin_lentokonetehdas"],
      modifiers: {}, reward: { tech: ["ftr_1"] },
      text: "Procurement officers stock spares from several suppliers for the small fighter arm.",
    },
    {
      id: "fin_brewster_intake", name: "Accept the Brewster Batch", days: 35, x: 13, y: 2, branch: "air",
      icon: "f-plane", requires: ["fin_airframe_spares"], year: 1940,
      modifiers: {}, reward: { tech: ["ftr_2"] },
      text: "Finnish mechanics convert new imported fighters for local service.",
    },
    {
      id: "fin_dispersed_fields", name: "Inland Landing Strips", days: 35, x: 12, y: 1, branch: "air",
      icon: "f-plane", requires: ["fin_lentokonetehdas"],
      modifiers: {}, reward: { infra: 1 },
      text: "Auxiliary strips give the force places to train and service aircraft away from its main fields.",
    },
    {
      id: "fin_winter_maintenance", name: "Winter Aircraft Shelters", days: 35, x: 12, y: 2, branch: "air",
      icon: "f-plane", requires: ["fin_dispersed_fields"],
      modifiers: { milOutput: 0.025 },
      text: "Portable shelters let mechanics keep working where permanent hangars are scarce.",
    },
    {
      id: "fin_fighter_control", name: "Joint Fighter Control", days: 35, x: 13, y: 3, branch: "air",
      icon: "f-plane", requires: ["fin_brewster_intake", "fin_winter_maintenance"], year: 1940,
      modifiers: {}, reward: { tech: ["air_superiority"] },
      text: "Fighter groups receive position reports and flight orders from one operations staff.",
    },

    // wartime_republic
    {
      id: "fin_red_earth_cabinet", name: "Keep the Red-Earth Cabinet", days: 35, x: 17, y: 0, branch: "political", path: "wartime_republic",
      icon: "f-ballot", excludes: ["fin_nordic_committee", "fin_lapua_successors", "fin_red_reconciliation", "fin_reserve_mandate"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "The Agrarian and Social Democratic parties keep the government together as tensions rise.",
    },
    {
      id: "fin_reserve_budget_act", name: "Fund Border Reserves", days: 35, x: 16, y: 1, branch: "political", path: "wartime_republic",
      icon: "f-soldier", requires: ["fin_red_earth_cabinet"], excludes: ["fin_civil_evacuation_act"],
      modifiers: {}, reward: { spirit: { id: "fin_reserve_budget_act_spirit", name: "Fund Border Reserves", modifiers: { milOutput: 0.045, manpowerRate: 0.003 } } },
      text: "Parliament votes for a larger ready reserve and extra district equipment.",
    },
    {
      id: "fin_civil_evacuation_act", name: "Fund Civil Evacuation", days: 35, x: 18, y: 1, branch: "political", path: "wartime_republic",
      icon: "f-rail", requires: ["fin_red_earth_cabinet"], excludes: ["fin_reserve_budget_act"],
      modifiers: {}, reward: { spirit: { id: "fin_civil_evacuation_act_spirit", name: "Fund Civil Evacuation", modifiers: { stability: 0.05, civOutput: 0.02 } } },
      text: "Parliament funds reception centres and reserve rolling stock for civilians.",
    },
    {
      id: "fin_isthmus_emergency_cabinet", name: "Prepare the Karelian Isthmus", days: 35, x: 17, y: 2, branch: "diplomacy", path: "wartime_republic",
      icon: "f-fort", requiresAny: ["fin_reserve_budget_act", "fin_civil_evacuation_act"], year: 1939,
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "fin_ev_isthmus_cabinet" }],
      text: "The cabinet allocates rail transport for an emergency on the Karelian Isthmus.",
    },
    {
      id: "fin_reject_forced_transfer", name: "Reject a Forced Transfer", days: 35, x: 16, y: 3, branch: "political", path: "wartime_republic",
      icon: "f-shield", requires: ["fin_isthmus_emergency_cabinet"], excludes: ["fin_authorize_moscow_talks"],
      modifiers: { milOutput: 0.035 },
      text: "Parliament keeps the frontier intact and tells the army to hold its positions.",
    },
    {
      id: "fin_authorize_moscow_talks", name: "Authorize Talks with Moscow", days: 35, x: 18, y: 3, branch: "political", path: "wartime_republic",
      icon: "f-dove", requires: ["fin_isthmus_emergency_cabinet"], excludes: ["fin_reject_forced_transfer"],
      modifiers: { stability: 0.035 },
      text: "Parliament gives the cabinet authority to propose a ceasefire and negotiate the frontier.",
    },
    {
      id: "fin_defend_the_isthmus", name: "Defend the Isthmus", days: 35, x: 16, y: 4, branch: "diplomacy", path: "wartime_republic",
      icon: "f-fort", requires: ["fin_reject_forced_transfer"],
      modifiers: {},
      actions: [{ type: "event", target: "SOV", event: "fin_ev_karelia_standstill" }],
      text: "Finland keeps the frontier posts and sends Moscow its standstill proposal.",
    },
    {
      id: "fin_moscow_peace_delegation", name: "Offer Moscow a Ceasefire", days: 35, x: 18, y: 4, branch: "diplomacy", path: "wartime_republic",
      icon: "f-dove", requires: ["fin_authorize_moscow_talks"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "event", target: "SOV", event: "fin_ev_border_terms" }],
      text: "Finland asks Moscow to settle the frontier through a new commission.",
    },

    // nordic_pact
    {
      id: "fin_nordic_committee", name: "Appoint a Nordic Committee", days: 35, x: 22, y: 0, branch: "political", path: "nordic_pact",
      icon: "f-ballot", excludes: ["fin_red_earth_cabinet", "fin_lapua_successors", "fin_red_reconciliation", "fin_reserve_mandate"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "The cabinet appoints a committee to build Finnish security around the Nordic governments.",
    },
    {
      id: "fin_nordic_mobilization_plan", name: "Coordinate Nordic Reserves", days: 35, x: 21, y: 1, branch: "political", path: "nordic_pact",
      icon: "f-soldier", requires: ["fin_nordic_committee"], excludes: ["fin_nordic_customs_plan"],
      modifiers: {}, reward: { spirit: { id: "fin_nordic_mobilization_plan_spirit", name: "Coordinate Nordic Reserves", modifiers: { milOutput: 0.04, manpowerRate: 0.003 } } },
      text: "Finnish staff officers organize reciprocal training for Nordic reserve units.",
    },
    {
      id: "fin_nordic_customs_plan", name: "Coordinate Nordic Customs", days: 35, x: 23, y: 1, branch: "political", path: "nordic_pact",
      icon: "f-coin", requires: ["fin_nordic_committee"], excludes: ["fin_nordic_mobilization_plan"],
      modifiers: {}, reward: { spirit: { id: "fin_nordic_customs_plan_spirit", name: "Coordinate Nordic Customs", modifiers: { civOutput: 0.045, ppPerDay: 0.02 } } },
      text: "The committee lowers paperwork costs for Nordic machinery and timber shipments.",
    },
    {
      id: "fin_narvik_transit_talks", name: "Secure the Narvik Route", days: 35, x: 22, y: 2, branch: "diplomacy", path: "nordic_pact",
      icon: "f-rail", requiresAny: ["fin_nordic_mobilization_plan", "fin_nordic_customs_plan"],
      modifiers: {},
      actions: [{ type: "event", target: "NOR", event: "fin_ev_narvik_shipping" }],
      text: "Finland asks Norway to keep winter supply routes open.",
    },
    {
      id: "fin_nordic_defence_charter", name: "Authorize a Nordic Alliance", days: 35, x: 21, y: 3, branch: "political", path: "nordic_pact",
      icon: "f-ballot", requires: ["fin_narvik_transit_talks"], excludes: ["fin_nordic_neutrality_policy"],
      modifiers: { ppPerDay: 0.035 },
      text: "The committee proposes a binding charter with equal standing for each country.",
    },
    {
      id: "fin_nordic_neutrality_policy", name: "Retain Finnish Neutrality", days: 35, x: 23, y: 3, branch: "political", path: "nordic_pact",
      icon: "f-dove", requires: ["fin_narvik_transit_talks"], excludes: ["fin_nordic_defence_charter"],
      modifiers: { stability: 0.04 },
      text: "The cabinet limits regional cooperation to guarantees and technical planning.",
    },
    {
      id: "fin_nordic_defence_pact", name: "Found the Nordic Defence Pact", days: 35, x: 21, y: 4, branch: "diplomacy", path: "nordic_pact",
      icon: "f-handshake", requires: ["fin_nordic_defence_charter"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Nordic Defence Pact" }, { type: "event", target: "SWE", event: "fin_ev_stockholm_treaty" }],
      text: "Finland establishes a Nordic defence bloc and offers Sweden a founding seat.",
    },
    {
      id: "fin_bilateral_nordic_security", name: "Keep Finnish Defence Separate", days: 35, x: 23, y: 4, branch: "diplomacy", path: "nordic_pact",
      icon: "f-shield", requires: ["fin_nordic_neutrality_policy"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "guarantee", target: "SWE" }, { type: "guarantee", target: "NOR" }],
      text: "Finland remains outside any alliance and issues defensive guarantees to Sweden and Norway.",
    },

    // lapua_successors
    {
      id: "fin_lapua_successors", name: "The Lapua Successors", days: 35, x: 24, y: 0, branch: "political", path: "lapua_successors",
      icon: "f-fist", excludes: ["fin_red_earth_cabinet", "fin_nordic_committee", "fin_red_reconciliation", "fin_reserve_mandate"],
      modifiers: {},
      reward: { ideology: "fascist", spirit: { id: "fin_lapua_successors_spirit", name: "Patriotic Directorate", modifiers: { milOutput: 0.04, stability: -0.015 } }, rename: { name: "Finnish National Directorate", short: "Lapua Finland" } },
      actions: [{ type: "event", target: "self", event: "fin_ev_lapua_successors" }],
      text: "A renewed Patriotic People's Movement secures emergency rule after breaking the coalition in Helsinki.",
    },
    {
      id: "fin_lapua_successors_guard", name: "Empower the Civil Guards", days: 35, x: 24, y: 1, branch: "political", path: "lapua_successors",
      icon: "f-shield", requires: ["fin_lapua_successors"], excludes: ["fin_lapua_successors_radio"],
      modifiers: { manpowerRate: 0.003 },
      text: "The new cabinet assigns local security and recruit registers to the Civil Guards.",
    },
    {
      id: "fin_lapua_successors_radio", name: "Take the Party to Radio", days: 35, x: 25, y: 1, branch: "political", path: "lapua_successors",
      icon: "f-speech", requires: ["fin_lapua_successors"], excludes: ["fin_lapua_successors_guard"],
      modifiers: { ppPerDay: 0.035 },
      text: "The movement imposes a uniform message on local broadcasting stations.",
    },
    {
      id: "fin_lapua_successors_german", name: "Negotiate Baltic Arms Sales", days: 35, x: 24, y: 2, branch: "political", path: "lapua_successors",
      icon: "f-plane", requiresAny: ["fin_lapua_successors_guard", "fin_lapua_successors_radio"], excludes: ["fin_lapua_successors_finnic"],
      modifiers: { milOutput: 0.03 },
      text: "Helsinki seeks German coastal equipment in return for access to its airfields.",
    },
    {
      id: "fin_lapua_successors_finnic", name: "Propose a Gulf Staff Board", days: 35, x: 25, y: 2, branch: "political", path: "lapua_successors",
      icon: "f-anchor", requiresAny: ["fin_lapua_successors_guard", "fin_lapua_successors_radio"], excludes: ["fin_lapua_successors_german"],
      modifiers: { researchSpeed: 0.025 },
      text: "Staff officers prepare a Finnish-led scheme for coastal warning across the Gulf of Finland.",
    },
    {
      id: "fin_lapua_successors_berlin", name: "Join the German Alliance", days: 70, x: 24, y: 3, branch: "diplomacy", path: "lapua_successors",
      icon: "f-handshake", requires: ["fin_lapua_successors_german"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "GER" }],
      text: "The cabinet puts its coastal defence agreements under Berlin's alliance.",
    },
    {
      id: "fin_lapua_successors_gulf", name: "Found the Gulf Shield", days: 70, x: 25, y: 3, branch: "diplomacy", path: "lapua_successors",
      icon: "f-flag", requires: ["fin_lapua_successors_finnic"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Gulf Shield" }, { type: "guarantee", target: "EST" }],
      text: "Helsinki forms a separate coastal bloc and offers Estonia a guarantee.",
    },

    // red_reconciliation
    {
      id: "fin_red_reconciliation", name: "The Red Reconciliation", days: 35, x: 26, y: 0, branch: "political", path: "red_reconciliation",
      icon: "f-star", excludes: ["fin_red_earth_cabinet", "fin_nordic_committee", "fin_lapua_successors", "fin_reserve_mandate"],
      modifiers: {},
      reward: { ideology: "communist", spirit: { id: "fin_red_reconciliation_spirit", name: "Reconciliation Council", modifiers: { civOutput: 0.035, ppPerDay: 0.02 } }, rename: { name: "Finnish Workers' Republic", short: "Red Finland" } },
      actions: [{ type: "event", target: "self", event: "fin_ev_red_reconciliation" }],
      text: "A legal amnesty allows returning organizers and industrial unions to form a workers' cabinet in Helsinki.",
    },
    {
      id: "fin_red_reconciliation_mills", name: "Seat the Mill Committees", days: 35, x: 26, y: 1, branch: "political", path: "red_reconciliation",
      icon: "f-factory", requires: ["fin_red_reconciliation"], excludes: ["fin_red_reconciliation_crofts"],
      modifiers: { civOutput: 0.03 },
      text: "Paper mill delegates take responsibility for export contracts and bring their towns into the coalition.",
    },
    {
      id: "fin_red_reconciliation_crofts", name: "Settle the Crofters' Claims", days: 35, x: 27, y: 1, branch: "political", path: "red_reconciliation",
      icon: "f-house", requires: ["fin_red_reconciliation"], excludes: ["fin_red_reconciliation_mills"],
      modifiers: { stability: 0.03 },
      text: "Land boards settle disputed leases to win smallholders over to the workers' cabinet.",
    },
    {
      id: "fin_red_reconciliation_leningrad", name: "Negotiate an Eastern Rail Link", days: 35, x: 26, y: 2, branch: "political", path: "red_reconciliation",
      icon: "f-rail", requiresAny: ["fin_red_reconciliation_mills", "fin_red_reconciliation_crofts"], excludes: ["fin_red_reconciliation_baltic"],
      modifiers: { milOutput: 0.03 },
      text: "Delegates seek a joint supply route with Leningrad and offer to coordinate defence.",
    },
    {
      id: "fin_red_reconciliation_baltic", name: "Call a Baltic Labour Congress", days: 35, x: 27, y: 2, branch: "political", path: "red_reconciliation",
      icon: "f-handshake", requiresAny: ["fin_red_reconciliation_mills", "fin_red_reconciliation_crofts"], excludes: ["fin_red_reconciliation_leningrad"],
      modifiers: { ppPerDay: 0.035 },
      text: "Helsinki asks coastal unions to discuss a pact independent of Soviet command.",
    },
    {
      id: "fin_red_reconciliation_moscow", name: "Join the Soviet Alliance", days: 70, x: 26, y: 3, branch: "diplomacy", path: "red_reconciliation",
      icon: "f-handshake", requires: ["fin_red_reconciliation_leningrad"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "SOV" }],
      text: "The workers' cabinet binds its supply agreement to membership in Moscow's faction.",
    },
    {
      id: "fin_red_reconciliation_ports", name: "Found Baltic Labour Union", days: 70, x: 27, y: 3, branch: "diplomacy", path: "red_reconciliation",
      icon: "f-flag", requires: ["fin_red_reconciliation_baltic"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Baltic Labour Union" }],
      text: "Finland establishes an independent workers' bloc centered on Baltic ports.",
    },

    // reserve_mandate
    {
      id: "fin_reserve_mandate", name: "The Reserve Mandate", days: 35, x: 28, y: 0, branch: "political", path: "reserve_mandate",
      icon: "f-shield", excludes: ["fin_red_earth_cabinet", "fin_nordic_committee", "fin_lapua_successors", "fin_red_reconciliation"],
      modifiers: {},
      reward: { ideology: "nonaligned", spirit: { id: "fin_reserve_mandate_spirit", name: "Reserve Mandate", modifiers: { stability: 0.04, ppPerDay: 0.015 } } },
      actions: [{ type: "event", target: "self", event: "fin_ev_reserve_mandate" }],
      text: "A defence budget deadlock leaves an independent caretaker government with a mandate to keep Finland out of the blocs.",
    },
    {
      id: "fin_reserve_mandate_civil", name: "Organize Municipal Relief", days: 35, x: 28, y: 1, branch: "political", path: "reserve_mandate",
      icon: "f-house", requires: ["fin_reserve_mandate"], excludes: ["fin_reserve_mandate_staff"],
      modifiers: { stability: 0.03 },
      text: "Local relief boards stock fuel and food for districts cut off in winter.",
    },
    {
      id: "fin_reserve_mandate_staff", name: "Authorize a Reserve Board", days: 35, x: 29, y: 1, branch: "political", path: "reserve_mandate",
      icon: "f-book", requires: ["fin_reserve_mandate"], excludes: ["fin_reserve_mandate_civil"],
      modifiers: { manpowerRate: 0.003 },
      text: "The military board registers reserves by district and updates call-up schedules.",
    },
    {
      id: "fin_reserve_mandate_watch", name: "Prepare the Border Watches", days: 35, x: 28, y: 2, branch: "political", path: "reserve_mandate",
      icon: "f-fort", requiresAny: ["fin_reserve_mandate_civil", "fin_reserve_mandate_staff"], excludes: ["fin_reserve_mandate_rescue"],
      modifiers: { milOutput: 0.03 },
      text: "Local reserve units establish a permanent warning network along the frontier.",
    },
    {
      id: "fin_reserve_mandate_rescue", name: "Plan Bothnian Rescue Routes", days: 35, x: 29, y: 2, branch: "political", path: "reserve_mandate",
      icon: "f-map", requiresAny: ["fin_reserve_mandate_civil", "fin_reserve_mandate_staff"], excludes: ["fin_reserve_mandate_watch"],
      modifiers: { researchSpeed: 0.025 },
      text: "Helsinki proposes joint winter communications across the Gulf of Bothnia.",
    },
    {
      id: "fin_reserve_mandate_neutral", name: "Declare Armed Neutrality", days: 70, x: 28, y: 3, branch: "diplomacy", path: "reserve_mandate",
      icon: "f-dove", requires: ["fin_reserve_mandate_watch"],
      modifiers: {},
      actions: [{ type: "leave_faction" }],
      text: "The caretaker cabinet withdraws from foreign alliances and keeps the reserve at home.",
    },
    {
      id: "fin_reserve_mandate_bothnia", name: "Found the Bothnian Accord", days: 70, x: 29, y: 3, branch: "diplomacy", path: "reserve_mandate",
      icon: "f-flag", requires: ["fin_reserve_mandate_rescue"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Bothnian Accord" }, { type: "guarantee", target: "SWE" }],
      text: "Finland charters a northern defence pact and guarantees Sweden's independence.",
    },

    // Cold War branch (1946-1955)
    {
      id: "fin_helsinki_peace_treaty", name: "Helsinki Peace Treaty", days: 70, x: 17, y: 13, branch: "diplomacy",
      icon: "f-scales", requiresAny: ["fin_postwar_paasikivi_line","fin_moscow_armistice","fin_mannerheim_presidency","fin_moscow_peace_delegation","fin_defend_the_isthmus"], year: 1948,
      modifiers: {"stability":0.01},
      text: "Helsinki signs the peace treaty with the Soviet Union, and Finland cedes the strip of land it had held, and the war is finally, officially, over.",
    },
    {
      id: "fin_postwar_reconstruction", name: "Postwar Reconstruction", days: 70, x: 15, y: 13, branch: "economy",
      icon: "f-factory", requiresAny: ["fin_postwar_paasikivi_line","fin_valmet_oversight","fin_karelian_resettlement","fin_suomi_kp31_expansion","fin_mill_technicians"], year: 1946,
      modifiers: {"ppPerDay":0.01,"civOutput":0.01},
      text: "The bombed cities of the north are rebuilt, and the railways and the ports are opened again, and the country begins the long work of recovery.",
    },
    {
      id: "fin_reparations_to_soviet_union", name: "Reparations to the Soviet Union", days: 70, x: 15, y: 14, branch: "economy",
      icon: "f-bank", requiresAny: ["fin_postwar_paasikivi_line","fin_moscow_armistice","fin_interim_peace_reconstruction","fin_forestry_emergency_fuel"], year: 1946,
      modifiers: {"ppPerDay":0.01},
      text: "Finland accepts the reparations payments to the Soviet Union, and the ships of the Baltic carry the timber and the iron to the eastern works.",
    },
    {
      id: "fin_reparation_ships", name: "Reparation Fleet", days: 70, x: 15, y: 15, branch: "navy",
      icon: "f-ship", requires: ["fin_reparations_to_soviet_union"], year: 1947,
      modifiers: {"milOutput":0.01},
      text: "The merchant fleet is built out for the task, and the Baltic becomes once more a waterway of Finnish shipping, if at the cost of the treasury.",
    },
    {
      id: "fin_reparation_furniture", name: "The Furniture of Recovery", days: 70, x: 15, y: 16, branch: "industry",
      icon: "f-factory", requires: ["fin_reparations_to_soviet_union"], year: 1949,
      modifiers: {"civOutput":0.01,"milOutput":0.01},
      text: "The timber of the forests is turned into the furniture and the timber that pays the reparations, and the sawmills of the north run at full speed.",
    },
    {
      id: "fin_reconstruction_cities", name: "Rebuilding the Cities", days: 70, x: 15, y: 19, branch: "economy",
      icon: "f-factory", requires: ["fin_postwar_reconstruction"], year: 1947,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "Helsinki, Turku, and Tampere rise from the rubble, and the trams and the bridges are restored, and the city life of the war years returns.",
    },
    {
      id: "fin_western_security_pact", name: "Western Security Arrangements", days: 70, x: 17, y: 14, branch: "diplomacy",
      icon: "f-flag", requires: ["fin_helsinki_peace_treaty"], year: 1949,
      modifiers: {"stability":0.01},
      text: "Helsinki seeks guarantees from its western neighbors, and the small country tries to hold its place between the big powers by its own diplomacy.",
    },
    {
      id: "fin_nordic_security_council", name: "Nordic Security Council", days: 70, x: 17, y: 15, branch: "diplomacy",
      icon: "f-flag", requires: ["fin_western_security_pact"], year: 1950,
      modifiers: {"stability":0.01,"milOutput":0.01},
      text: "Helsinki signs the Nordic Security Council, and the small countries of the north bind their fates together in a new council of the region.",
    },
    {
      id: "fin_olympics_1952", name: "The Helsinki Olympics", days: 70, x: 17, y: 16, branch: "political",
      icon: "f-flag", requires: ["fin_helsinki_peace_treaty"], year: 1952,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "Helsinki hosts the 1952 Summer Olympics, and the whole world comes to the small city on the Gulf of Finland, and for two weeks the country is at peace with itself.",
    },
    {
      id: "fin_military_reorganization", name: "Army Reorganisation", days: 70, x: 13, y: 13, branch: "military",
      icon: "f-military", requiresAny: ["fin_postwar_paasikivi_line","fin_lapland_war","fin_battle_of_tali_ihantala","fin_vkt_line_preparation","fin_replacement_teams"], year: 1946,
      modifiers: {"trainingTime":-0.01,"manpowerRate":0.004},
      text: "The demobilised divisions are folded into a smaller, better trained force, and the officers who survived the war begin to train the next generation.",
    },
    {
      id: "fin_armoured_divisions", name: "Armoured Divisional Upgrading", days: 70, x: 13, y: 14, branch: "military",
      icon: "f-military", requires: ["fin_military_reorganization"], year: 1949,
      modifiers: {"milOutput":0.01,"milBuild":0.01},
      text: "The armoured divisions are refitted with the fresh designs, and the field units are given new guns for the peace.",
    },
    {
      id: "fin_baltic_patrols", name: "Baltic Patrols", days: 70, x: 13, y: 15, branch: "navy",
      icon: "f-ship", requires: ["fin_military_reorganization"], year: 1947,
      modifiers: {"milOutput":0.01},
      text: "The coast guard and the navy are refitted, and the waters of the Gulf of Finland are again watched by the small fleet of the republic.",
    },
    {
      id: "fin_aviation_modernisation", name: "Aviation Modernisation", days: 70, x: 13, y: 16, branch: "air",
      icon: "f-airplane", requires: ["fin_military_reorganization"], year: 1948,
      modifiers: {"milOutput":0.01,"researchSpeed":0.01},
      text: "The air force is refitted with the fresh designs, and the fighters of the war are replaced by the aircraft of the peace.",
    },
    {
      id: "fin_forestry_expansion", name: "Forestry Expansion", days: 70, x: 15, y: 17, branch: "economy",
      icon: "f-farm", requires: ["fin_postwar_reconstruction"], year: 1946,
      modifiers: {"civOutput":0.01,"popGrowth":0.01},
      text: "The forests of the north are managed for the long term, and the timber that pays the reparations comes from the sawmills of the country.",
    },
    {
      id: "fin_valmet_rehabilitation", name: "Valmet Rehabilitation", days: 70, x: 15, y: 18, branch: "industry",
      icon: "f-factory", requires: ["fin_forestry_expansion"], year: 1948,
      modifiers: {"milOutput":0.01,"civOutput":0.01},
      text: "The steel and machinery works of Valmet are rebuilt, and the country is given again the industrial base it needs for the peace.",
    },
  ],
};
