'use strict';

// Historical path is royal_crisis. Alternatives: parliamentary_entente, armed_neutrality, oilfield_congress.
module.exports = {
  tag: "ROM",
  focuses: [
    // Economy
    {
      id: "rom_oil_accounts", name: "Survey Ploiești Oil", days: 35, x: 1, y: 0, branch: "economy",
      icon: "f-factory",
      modifiers: {}, reward: { infra: 1 },
      text: "Bucharest collects refinery figures to estimate how much export revenue can buy new machinery.",
    },
    {
      id: "rom_refinery_contracts", name: "Expand the Refineries", days: 70, x: 1, y: 1, branch: "economy",
      icon: "f-oil", requires: ["rom_oil_accounts"],
      modifiers: {}, reward: { civ: 2 },
      text: "New orders give the Prahova refineries more capacity to process domestic crude.",
    },
    {
      id: "rom_prahova_storage", name: "Prahova Tank Storage", days: 35, x: 1, y: 2, branch: "economy",
      icon: "f-oil", requires: ["rom_refinery_contracts"],
      modifiers: {}, reward: { infra: 1 },
      text: "Oil companies build additional storage so refinery output can travel by river or rail.",
    },
    {
      id: "rom_pipeline_repairs", name: "An Oil Line Repair Service", days: 35, x: 1, y: 3, branch: "economy",
      icon: "f-oil", requires: ["rom_prahova_storage", "rom_rail_workshops"],
      modifiers: { civOutput: 0.04 },
      text: "Operators share fitters and spare valves across the pipelines serving the capital.",
    },
    {
      id: "rom_malaxa_orders", name: "Malaxa Works Orders", days: 35, x: 0, y: 1, branch: "economy",
      icon: "f-factory", requires: ["rom_oil_accounts"],
      modifiers: {}, reward: { civ: 1, mil: 1 },
      text: "A rolling stock supplier adds a military production line to its state contracts.",
    },
    {
      id: "rom_rail_workshops", name: "Bucharest Rail Shops", days: 35, x: 0, y: 2, branch: "economy",
      icon: "f-rail", requires: ["rom_malaxa_orders"],
      modifiers: {}, reward: { civ: 1, tech: ["tools_1"] },
      text: "The railway gives regional repair shops the equipment to overhaul larger locomotives.",
    },
    {
      id: "rom_resita_steel", name: "Reșița Steel Allocation", days: 35, x: 0, y: 3, branch: "economy",
      icon: "f-steel", requires: ["rom_rail_workshops"], year: 1938,
      modifiers: {}, reward: { mil: 2 },
      text: "The foundries put new capacity under long-term armament contracts.",
    },
    {
      id: "rom_industrial_testing", name: "An Industrial Testing Office", days: 35, x: 0, y: 4, branch: "economy",
      icon: "f-flask", requires: ["rom_resita_steel"],
      modifiers: { researchSpeed: 0.04 },
      text: "Laboratories compare the steel and gauges used in projects that draw on several suppliers.",
    },
    {
      id: "rom_constanta_elevators", name: "Constanța Grain Elevators", days: 35, x: 2, y: 1, branch: "economy",
      icon: "f-factory", requires: ["rom_oil_accounts"],
      modifiers: {}, reward: { civ: 1 },
      text: "The port enlarges its grain stores so export cargoes no longer wait for peak harvest traffic.",
    },
    {
      id: "rom_danube_traffic", name: "Survey the Danube Quays", days: 35, x: 2, y: 2, branch: "economy",
      icon: "f-anchor", requires: ["rom_constanta_elevators"],
      modifiers: {}, reward: { infra: 1 },
      text: "River municipalities match quay repairs to the seasonal rise in freight traffic.",
    },
    {
      id: "rom_rural_electric", name: "Rural Electrification", days: 35, x: 2, y: 3, branch: "economy",
      icon: "f-factory", requires: ["rom_danube_traffic"],
      modifiers: {}, reward: { infra: 1 },
      text: "Village cooperatives help finance distribution lines from nearby municipal generating plants.",
    },
    {
      id: "rom_grain_grading", name: "A Common Grain Grade", days: 35, x: 2, y: 4, branch: "economy",
      icon: "f-coin", requires: ["rom_rural_electric"],
      modifiers: { civOutput: 0.035 },
      text: "Farm cooperatives agree to a grading system that brings local shipments under larger export contracts.",
    },

    // Military
    {
      id: "rom_general_staff_returns", name: "County Muster Returns", days: 35, x: 5, y: 0, branch: "military",
      icon: "f-soldier",
      modifiers: {}, reward: { tech: ["doc_plan"] },
      text: "District commanders compare the reserves they can equip against the numbers on their rolls.",
    },
    {
      id: "rom_cugir_rifles", name: "Cugir Rifle Contracts", days: 35, x: 5, y: 1, branch: "military",
      icon: "f-rifle", requires: ["rom_general_staff_returns"],
      modifiers: {}, reward: { mil: 1, tech: ["inf_eq_1"] },
      text: "The army reduces its reliance on imported rifles by giving Cugir a longer production run.",
    },
    {
      id: "rom_mountain_schools", name: "Carpathian School Companies", days: 35, x: 5, y: 2, branch: "military",
      icon: "f-book", requires: ["rom_cugir_rifles"],
      modifiers: { manpowerRate: 0.004 },
      text: "Mountain districts set aside instructors for reservists who return to their villages between call-ups.",
    },
    {
      id: "rom_replacements", name: "A Common Replacement Pool", days: 35, x: 5, y: 3, branch: "military",
      icon: "f-soldier", requires: ["rom_mountain_schools", "rom_field_batteries"], year: 1939,
      modifiers: {}, reward: { tech: ["doc_plan_2"] },
      text: "Division depots form replacement units from the same trained reserve pool.",
    },
    {
      id: "rom_field_batteries", name: "Expand the Field Batteries", days: 35, x: 4, y: 1, branch: "military",
      icon: "f-gun", requires: ["rom_general_staff_returns"],
      modifiers: {}, reward: { mil: 1, tech: ["art_1"] },
      text: "The ordnance office brings field gun procurements under a standard battery establishment.",
    },
    {
      id: "rom_mechanized_detachments", name: "Train the Mobile Detachments", days: 35, x: 4, y: 2, branch: "military",
      icon: "f-soldier", requires: ["rom_field_batteries"], year: 1939,
      modifiers: {}, reward: { tech: ["motorised"] },
      text: "Units pool scarce trucks at regional workshops that can keep them serviceable.",
    },
    {
      id: "rom_border_dispatch", name: "Dispatch Riders on the Prut", days: 35, x: 6, y: 1, branch: "military",
      icon: "f-soldier", requires: ["rom_general_staff_returns"],
      modifiers: { ppPerDay: 0.025 },
      text: "Regional commanders arrange better contact between frontier formations and the calling stations.",
    },
    {
      id: "rom_river_crossing_school", name: "Lower Danube Engineers", days: 35, x: 6, y: 2, branch: "military",
      icon: "f-gears", requires: ["rom_border_dispatch"],
      modifiers: {}, reward: { tech: ["support_wpn_1"] },
      text: "Engineer schools teach reserve personnel to operate the army's crossing equipment.",
    },

    // Navy
    {
      id: "rom_black_sea_station", name: "Black Sea Fleet Survey", days: 35, x: 9, y: 0, branch: "navy",
      icon: "f-ship",
      modifiers: {}, reward: { infra: 1 },
      text: "Constanța lists the tenders and repair ships that can keep Black Sea units supplied.",
    },
    {
      id: "rom_destroyer_trials", name: "Constanța Destroyer Trials", days: 35, x: 9, y: 1, branch: "navy",
      icon: "f-ship", requires: ["rom_black_sea_station"],
      modifiers: {}, reward: { tech: ["dd_1"] },
      text: "Destroyer crews standardize their maintenance and reporting on return from patrol.",
    },
    {
      id: "rom_merchant_liaison", name: "Merchant Escort Registers", days: 35, x: 9, y: 2, branch: "navy",
      icon: "f-ship", requires: ["rom_destroyer_trials"],
      modifiers: { ppPerDay: 0.03 },
      text: "Port officers assemble sailing lists to coordinate escorts and commercial departures.",
    },
    {
      id: "rom_danube_flotilla", name: "Repair the River Monitors", days: 35, x: 8, y: 1, branch: "navy",
      icon: "f-ship", requires: ["rom_black_sea_station"],
      modifiers: {}, reward: { mil: 1 },
      text: "The Danube flotilla secures regular yard time for its aging river vessels.",
    },
    {
      id: "rom_mine_service", name: "A Coastal Mine Service", days: 35, x: 8, y: 2, branch: "navy",
      icon: "f-ship", requires: ["rom_danube_flotilla"],
      modifiers: {}, reward: { infra: 1 },
      text: "Dedicated service craft take over harbor work from ships needed farther offshore.",
    },
    {
      id: "rom_black_sea_radio", name: "A Fleet Radio Room", days: 35, x: 9, y: 3, branch: "navy",
      icon: "f-radar", requires: ["rom_merchant_liaison", "rom_mine_service"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "Coast and river stations send their shipping reports to a common fleet duty office.",
    },

    // Air
    {
      id: "rom_brasov_aero", name: "Brașov Airframe Office", days: 35, x: 13, y: 0, branch: "air",
      icon: "f-plane",
      modifiers: { researchSpeed: 0.025 },
      text: "The aviation factory creates an office to turn workshop feedback into revised aircraft orders.",
    },
    {
      id: "rom_iar_trials", name: "Test the IAR Prototype", days: 35, x: 13, y: 1, branch: "air",
      icon: "f-plane", requires: ["rom_brasov_aero"], year: 1939,
      modifiers: {}, reward: { tech: ["ftr_2"] },
      text: "Pilots test a new domestic fighter and report which parts fail under repeated use.",
    },
    {
      id: "rom_iar_series", name: "IAR Series Production", days: 35, x: 13, y: 2, branch: "air",
      icon: "f-plane", requires: ["rom_iar_trials"], year: 1940,
      modifiers: {}, reward: { mil: 1 },
      text: "The factory starts regular fighter production after clearing its first acceptance trials.",
    },
    {
      id: "rom_oilfield_warning", name: "Warnings for the Oilfields", days: 35, x: 12, y: 1, branch: "air",
      icon: "f-radar", requires: ["rom_brasov_aero"], year: 1937,
      modifiers: {}, reward: { tech: ["radio_detection"] },
      text: "Observer stations share incoming reports with the oilfield defense command.",
    },
    {
      id: "rom_night_alerts", name: "Night Alerts at Ploiești", days: 35, x: 12, y: 2, branch: "air",
      icon: "f-radar", requires: ["rom_oilfield_warning"], year: 1940,
      modifiers: {}, reward: { tech: ["radar"] },
      text: "The air defense staff adds night observation and detection equipment around the refineries.",
    },
    {
      id: "rom_fighter_replacement", name: "Replace Fighter Losses", days: 35, x: 13, y: 3, branch: "air",
      icon: "f-plane", requires: ["rom_iar_series", "rom_night_alerts"], year: 1941,
      modifiers: {}, reward: { tech: ["air_superiority"] },
      text: "Reserve flights train on the same aircraft and procedures as units already on alert.",
    },

    // royal_crisis
    {
      id: "rom_carol_cabinet", name: "Back Carol’s Royal Cabinet", days: 35, x: 17, y: 0, branch: "political", path: "royal_crisis",
      icon: "f-flag", excludes: ["rom_maniu_coalition", "rom_neutralist_ministers", "rom_oilfield_congress"],
      modifiers: {}, reward: { ideology: "nonaligned" },
      text: "King Carol builds a ministry around the palace as pressure mounts on the frontiers.",
    },
    {
      id: "rom_palace_party", name: "Build a Royal Unity Party", days: 35, x: 16, y: 1, branch: "political", path: "royal_crisis",
      icon: "f-crown", requires: ["rom_carol_cabinet"], excludes: ["rom_technocratic_cabinet"],
      modifiers: {}, reward: { spirit: { id: "rom_palace_party_spirit", name: "Build a Royal Unity Party", modifiers: { ppPerDay: 0.055, stability: -0.02 } } },
      text: "A palace party brings the civil service under the royal cabinet’s supervision.",
    },
    {
      id: "rom_technocratic_cabinet", name: "Appoint Civilian Technocrats", days: 35, x: 18, y: 1, branch: "political", path: "royal_crisis",
      icon: "f-house", requires: ["rom_carol_cabinet"], excludes: ["rom_palace_party"],
      modifiers: {}, reward: { spirit: { id: "rom_technocratic_cabinet_spirit", name: "Appoint Civilian Technocrats", modifiers: { civOutput: 0.04, stability: 0.025 } } },
      text: "Experienced administrators take over industrial budgets and civil relief.",
    },
    {
      id: "rom_prut_evacuation_plan", name: "Plan the Prut Evacuation", days: 35, x: 17, y: 2, branch: "diplomacy", path: "royal_crisis",
      icon: "f-rail", requiresAny: ["rom_palace_party", "rom_technocratic_cabinet"], year: 1940,
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "rom_ev_carol_evacuation" }],
      text: "The royal ministers reserve transport for the frontier emergency.",
    },
    {
      id: "rom_antonescu_mandate", name: "Appoint Antonescu", days: 35, x: 16, y: 3, branch: "political", path: "royal_crisis",
      icon: "f-soldier", requires: ["rom_prut_evacuation_plan"], excludes: ["rom_keep_royal_control"],
      modifiers: { milOutput: 0.04 },
      text: "Antonescu takes control of the cabinet with a mandate for German alignment.",
    },
    {
      id: "rom_keep_royal_control", name: "Keep the Crown in Command", days: 35, x: 18, y: 3, branch: "political", path: "royal_crisis",
      icon: "f-crown", requires: ["rom_prut_evacuation_plan"], excludes: ["rom_antonescu_mandate"],
      modifiers: { stability: 0.035 },
      text: "The palace retains the cabinet and avoids an exclusive foreign commitment.",
    },
    {
      id: "rom_axis_entry", name: "Join the German Alliance", days: 35, x: 16, y: 4, branch: "diplomacy", path: "royal_crisis",
      icon: "f-handshake", requires: ["rom_antonescu_mandate"],
      modifiers: {}, reward: { ideology: "fascist" },
      actions: [{ type: "faction_join", target: "GER" }, { type: "event", target: "GER", event: "rom_ev_oil_protocol" }],
      text: "The new government joins the German alliance and asks Berlin to protect Romanian oil supplies.",
    },
    {
      id: "rom_royal_armed_neutrality", name: "Keep Royal Neutrality", days: 35, x: 18, y: 4, branch: "diplomacy", path: "royal_crisis",
      icon: "f-dove", requires: ["rom_keep_royal_control"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "event", target: "TUR", event: "rom_ev_straits_supply" }],
      text: "The palace stays outside the alliances and asks Turkey to protect commercial transit.",
    },

    // parliamentary_entente
    {
      id: "rom_maniu_coalition", name: "Elect Maniu’s Coalition", days: 35, x: 22, y: 0, branch: "political", path: "parliamentary_entente",
      icon: "f-ballot", excludes: ["rom_carol_cabinet", "rom_neutralist_ministers", "rom_oilfield_congress"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "Maniu forms a parliamentary cabinet with a mandate to restore constitutional rule.",
    },
    {
      id: "rom_civil_rights_statute", name: "Restore Civil Liberties", days: 35, x: 21, y: 1, branch: "political", path: "parliamentary_entente",
      icon: "f-ballot", requires: ["rom_maniu_coalition"], excludes: ["rom_peasant_credit_act"],
      modifiers: {}, reward: { spirit: { id: "rom_civil_rights_statute_spirit", name: "Restore Civil Liberties", modifiers: { stability: 0.055, ppPerDay: 0.02 } } },
      text: "The cabinet restores independent newspapers and organized political opposition.",
    },
    {
      id: "rom_peasant_credit_act", name: "Fund Rural Credit", days: 35, x: 23, y: 1, branch: "political", path: "parliamentary_entente",
      icon: "f-coin", requires: ["rom_maniu_coalition"], excludes: ["rom_civil_rights_statute"],
      modifiers: {}, reward: { spirit: { id: "rom_peasant_credit_act_spirit", name: "Fund Rural Credit", modifiers: { civOutput: 0.045, stability: 0.02 } } },
      text: "Agricultural cooperatives receive wider access to public credit.",
    },
    {
      id: "rom_commit_to_prague", name: "Guarantee Czechoslovakia", days: 35, x: 22, y: 2, branch: "diplomacy", path: "parliamentary_entente",
      icon: "f-shield", requiresAny: ["rom_civil_rights_statute", "rom_peasant_credit_act"],
      modifiers: {},
      actions: [{ type: "guarantee", target: "CZE" }],
      text: "The cabinet renews Romania’s defensive pledge to Prague.",
    },
    {
      id: "rom_western_entente_vote", name: "Restore the French Alliance", days: 35, x: 21, y: 3, branch: "political", path: "parliamentary_entente",
      icon: "f-flag", requires: ["rom_commit_to_prague"], excludes: ["rom_regional_entente_vote"],
      modifiers: { ppPerDay: 0.035 },
      text: "The legislature endorses the old French defence relationship.",
    },
    {
      id: "rom_regional_entente_vote", name: "Rebuild the Little Entente", days: 35, x: 23, y: 3, branch: "political", path: "parliamentary_entente",
      icon: "f-map", requires: ["rom_commit_to_prague"], excludes: ["rom_western_entente_vote"],
      modifiers: { stability: 0.035 },
      text: "Parliament authorizes a regional bloc centered on the Danube.",
    },
    {
      id: "rom_join_french_entente", name: "Join the French Alliance", days: 35, x: 21, y: 4, branch: "diplomacy", path: "parliamentary_entente",
      icon: "f-handshake", requires: ["rom_western_entente_vote"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "FRA" }],
      text: "Bucharest places its security commitments within the French alliance.",
    },
    {
      id: "rom_restore_little_entente", name: "Restore the Little Entente", days: 35, x: 23, y: 4, branch: "diplomacy", path: "parliamentary_entente",
      icon: "f-handshake", requires: ["rom_regional_entente_vote"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Restored Little Entente" }, { type: "event", target: "YUG", event: "rom_ev_entente_railway" }],
      text: "Romania founds the restored Little Entente and invites Yugoslavia to join.",
    },

    // armed_neutrality
    {
      id: "rom_neutralist_ministers", name: "Appoint Neutralists", days: 35, x: 27, y: 0, branch: "political", path: "armed_neutrality",
      icon: "f-flag", excludes: ["rom_carol_cabinet", "rom_maniu_coalition", "rom_oilfield_congress"],
      modifiers: {}, reward: { ideology: "nonaligned" },
      text: "The incoming ministry promises to keep Romanian policy independent of both Berlin and Moscow.",
    },
    {
      id: "rom_oil_export_office", name: "Diversify Oil Exports", days: 35, x: 26, y: 1, branch: "political", path: "armed_neutrality",
      icon: "f-oil", requires: ["rom_neutralist_ministers"], excludes: ["rom_reserve_railway_authority"],
      modifiers: {}, reward: { spirit: { id: "rom_oil_export_office_spirit", name: "Diversify Oil Exports", modifiers: { civOutput: 0.05, ppPerDay: 0.02 } } },
      text: "The ministry spreads oil contracts across several customers.",
    },
    {
      id: "rom_reserve_railway_authority", name: "Put Railways on Defence Duty", days: 35, x: 28, y: 1, branch: "political", path: "armed_neutrality",
      icon: "f-rail", requires: ["rom_neutralist_ministers"], excludes: ["rom_oil_export_office"],
      modifiers: {}, reward: { spirit: { id: "rom_reserve_railway_authority_spirit", name: "Put Railways on Defence Duty", modifiers: { milOutput: 0.04, manpowerRate: 0.003 } } },
      text: "Railway managers reserve rolling stock for rapid frontier reinforcement.",
    },
    {
      id: "rom_protect_black_sea_trade", name: "Protect Black Sea Trade", days: 35, x: 27, y: 2, branch: "diplomacy", path: "armed_neutrality",
      icon: "f-ship", requiresAny: ["rom_oil_export_office", "rom_reserve_railway_authority"],
      modifiers: {},
      actions: [{ type: "guarantee", target: "TUR" }],
      text: "Romania offers Turkey a defensive guarantee to keep the southern trade route open.",
    },
    {
      id: "rom_balkan_security_vote", name: "Authorize a Balkan Pact", days: 35, x: 26, y: 3, branch: "political", path: "armed_neutrality",
      icon: "f-map", requires: ["rom_protect_black_sea_trade"], excludes: ["rom_independent_neutrality_act"],
      modifiers: { ppPerDay: 0.035 },
      text: "The cabinet authorizes collective defence with countries outside the great power blocs.",
    },
    {
      id: "rom_independent_neutrality_act", name: "Reaffirm Armed Neutrality", days: 35, x: 28, y: 3, branch: "political", path: "armed_neutrality",
      icon: "f-dove", requires: ["rom_protect_black_sea_trade"], excludes: ["rom_balkan_security_vote"],
      modifiers: { stability: 0.04 },
      text: "The cabinet restricts the army to the defence of Romanian territory.",
    },
    {
      id: "rom_found_balkan_pact", name: "Found the Balkan Pact", days: 35, x: 26, y: 4, branch: "diplomacy", path: "armed_neutrality",
      icon: "f-handshake", requires: ["rom_balkan_security_vote"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Balkan Neutrality Pact" }, { type: "event", target: "GRE", event: "rom_ev_balkan_charter" }],
      text: "Romania establishes a Balkan Neutrality Pact and invites Greece into it.",
    },
    {
      id: "rom_independent_romania", name: "Seek Neutral Straits Access", days: 35, x: 28, y: 4, branch: "diplomacy", path: "armed_neutrality",
      icon: "f-anchor", requires: ["rom_independent_neutrality_act"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "event", target: "TUR", event: "rom_ev_straits_supply" }],
      text: "Romania leaves existing alliances and requests Turkish protection for neutral shipping.",
    },

    // oilfield_congress
    {
      id: "rom_oilfield_congress", name: "The Oilfield Congress", days: 35, x: 29, y: 0, branch: "political", path: "oilfield_congress",
      icon: "f-star", excludes: ["rom_carol_cabinet", "rom_maniu_coalition", "rom_neutralist_ministers"],
      modifiers: {},
      reward: { ideology: "communist", spirit: { id: "rom_oilfield_congress_spirit", name: "Oilfield Congress", modifiers: { civOutput: 0.035, ppPerDay: 0.02 } }, rename: { name: "Romanian Workers' Republic", short: "Red Romania" } },
      actions: [{ type: "event", target: "self", event: "rom_ev_oilfield_congress" }],
      text: "Refinery strikes draw in railway workers and tenant leagues that form a provisional congress in Bucharest.",
    },
    {
      id: "rom_oilfield_congress_refinery", name: "Seat the Ploiesti Delegates", days: 35, x: 29, y: 1, branch: "political", path: "oilfield_congress",
      icon: "f-oil", requires: ["rom_oilfield_congress"], excludes: ["rom_oilfield_congress_leases"],
      modifiers: { civOutput: 0.03 },
      text: "Refinery committees gain a direct vote on fuel allocations and export contracts.",
    },
    {
      id: "rom_oilfield_congress_leases", name: "Cut the Estate Leases", days: 35, x: 30, y: 1, branch: "political", path: "oilfield_congress",
      icon: "f-house", requires: ["rom_oilfield_congress"], excludes: ["rom_oilfield_congress_refinery"],
      modifiers: { stability: 0.03 },
      text: "Tenant leagues set maximum rents on large estates and establish local land boards.",
    },
    {
      id: "rom_oilfield_congress_black_sea", name: "Negotiate a Black Sea Mission", days: 35, x: 29, y: 2, branch: "political", path: "oilfield_congress",
      icon: "f-ship", requiresAny: ["rom_oilfield_congress_refinery", "rom_oilfield_congress_leases"], excludes: ["rom_oilfield_congress_delta"],
      modifiers: { milOutput: 0.03 },
      text: "The congress exchanges oil commitments for Soviet equipment and staff assistance.",
    },
    {
      id: "rom_oilfield_congress_delta", name: "Link the Danube Port Unions", days: 35, x: 30, y: 2, branch: "political", path: "oilfield_congress",
      icon: "f-anchor", requiresAny: ["rom_oilfield_congress_refinery", "rom_oilfield_congress_leases"], excludes: ["rom_oilfield_congress_black_sea"],
      modifiers: { ppPerDay: 0.035 },
      text: "The Danube unions set common freight rates as the foundation of an independent regional pact.",
    },
    {
      id: "rom_oilfield_congress_moscow", name: "Enter Moscow's Alliance", days: 70, x: 29, y: 3, branch: "diplomacy", path: "oilfield_congress",
      icon: "f-handshake", requires: ["rom_oilfield_congress_black_sea"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "SOV" }],
      text: "Bucharest accepts a formal Soviet alliance alongside the new fuel agreement.",
    },
    {
      id: "rom_oilfield_congress_ports", name: "Found the Lower Danube Union", days: 70, x: 30, y: 3, branch: "diplomacy", path: "oilfield_congress",
      icon: "f-flag", requires: ["rom_oilfield_congress_delta"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Lower Danube Labour Union" }],
      text: "The congress establishes a workers' alliance based in the lower Danube ports.",
    },

    // Cold War branch (1946-1955)
    {
      id: "rom_abdication_question", name: "The Abdication Question", days: 70, x: 16, y: 13, branch: "political",
      icon: "f-flag", requiresAny: ["rom_transylvania_liberation","rom_turn_against_axis","rom_king_michael_coup","rom_antonescu_mandate","rom_prut_evacuation_plan"], year: 1946,
      modifiers: {"stability":0.01},
      text: "King Michael stands before the Assembly in the summer of 1946, and the question of whether the Crown will stay or go hangs over the whole country.",
    },
    {
      id: "rom_people_s_republic", name: "The People's Republic", days: 70, x: 16, y: 14, branch: "political",
      icon: "f-flag", requires: ["rom_abdication_question"], excludes: ["rom_monarchy_preserved"], year: 1946,
      modifiers: {"stability":0.01,"milOutput":0.01},
      text: "The King abdicates, the Crown passes to a child who will never reign, and the Assembly refounds Romania as a People's Republic under the new communist leadership.",
    },
    {
      id: "rom_monarchy_preserved", name: "The Monarchy Preserved", days: 70, x: 18, y: 14, branch: "political",
      icon: "f-flag", requires: ["rom_abdication_question"], excludes: ["rom_people_s_republic"], year: 1946,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The King refuses to abdicate, and a royal cabinet is sworn in, and Romania keeps its crown, if at the cost of the promises made at the end of the war.",
    },
    {
      id: "rom_collectivisation", name: "Collectivisation", days: 70, x: 16, y: 15, branch: "economy",
      icon: "f-farm", requires: ["rom_people_s_republic"], year: 1948,
      modifiers: {"popGrowth":0.01,"stability":0.01},
      text: "The rural cooperatives are pushed into collective farms, and the old gentry lands of Wallachia are broken up for the first time in a generation.",
    },
    {
      id: "rom_sovroms", name: "The Sovroms", days: 70, x: 16, y: 16, branch: "industry",
      icon: "f-factory", requires: ["rom_people_s_republic"], year: 1947,
      modifiers: {"milOutput":0.01,"civOutput":0.01},
      text: "Bucarest signs the Soviet loan agreements, and the hard currency arrives with engineers and rail cars, and the war economy is turned to the peace economy.",
    },
    {
      id: "rom_danube_black_sea_canal", name: "The Danube-Black Sea Canal", days: 70, x: 16, y: 17, branch: "industry",
      icon: "f-factory", requires: ["rom_sovroms"], year: 1949,
      modifiers: {"civOutput":0.01,"researchSpeed":0.01},
      text: "The great canal project breaks ground, and the idea of a direct waterway from the Danube to the Black Sea returns to the maps of the country.",
    },
    {
      id: "rom_postwar_reconstruction", name: "Postwar Reconstruction", days: 70, x: 14, y: 13, branch: "economy",
      icon: "f-factory", requiresAny: ["rom_transylvania_liberation","rom_turn_against_axis","rom_mures_defense_line","rom_ploiesti_cracking_units","rom_grain_grading"], year: 1946,
      modifiers: {"ppPerDay":0.01,"civOutput":0.01},
      text: "The bombed cities of the Danube are rebuilt, and the factories of Bucharest and Cluj are again turning over production for the peace.",
    },
    {
      id: "rom_grain_harvest_1947", name: "The Great Harvest of 1947", days: 70, x: 14, y: 14, branch: "economy",
      icon: "f-farm", requires: ["rom_postwar_reconstruction"], year: 1947,
      modifiers: {"popGrowth":0.01,"ppPerDay":0.01},
      text: "After a hard winter, the wheat of Wallachia comes in better than expected, and the country feeds itself for the first time since the war.",
    },
    {
      id: "rom_bucarest_industrial_park", name: "Bucarest Industrial Park", days: 70, x: 14, y: 15, branch: "industry",
      icon: "f-factory", requires: ["rom_postwar_reconstruction"], year: 1949,
      modifiers: {"milOutput":0.01,"civBuild":0.01},
      text: "The new factories rise around the capital, and the engineers who survived the war now train the next generation of workers.",
    },
    {
      id: "rom_military_reorganization", name: "Army Reorganisation", days: 70, x: 12, y: 13, branch: "military",
      icon: "f-military", requiresAny: ["rom_transylvania_liberation","rom_mures_defense_line","rom_jassy_kishinev_defense","rom_crimean_campaign","rom_replacements"], year: 1946,
      modifiers: {"trainingTime":-0.01,"manpowerRate":0.004},
      text: "The demobilised divisions are reorganized into a smaller, better trained force, and the officers who survived the war begin to train the next generation.",
    },
    {
      id: "rom_armoured_divisions", name: "Armoured Divisional Upgrading", days: 70, x: 12, y: 14, branch: "military",
      icon: "f-military", requires: ["rom_military_reorganization"], year: 1949,
      modifiers: {"milOutput":0.01,"milBuild":0.01},
      text: "The armoured divisions are refitted with the heavy tanks that the eastern works can now produce, and the field units are given fresh guns for the western frontier.",
    },
    {
      id: "rom_constanta_navy", name: "The Constanta Navy", days: 70, x: 12, y: 15, branch: "navy",
      icon: "f-ship", requires: ["rom_military_reorganization"], year: 1947,
      modifiers: {"milOutput":0.01},
      text: "The river and coastal craft are refitted, and the port of Constanta becomes again the centre of a small but steady navy.",
    },
    {
      id: "rom_iar80_modernisation", name: "IAR-80 Modernisation", days: 70, x: 12, y: 16, branch: "air",
      icon: "f-airplane", requires: ["rom_military_reorganization"], year: 1948,
      modifiers: {"milOutput":0.01,"researchSpeed":0.01},
      text: "The fighter factory at Răzvan takes over the new designs, and the air force is given fresh aircraft for the peace.",
    },
    {
      id: "rom_warsaw_pact_entry", name: "Entrance to the Warsaw Pact", days: 70, x: 18, y: 15, branch: "diplomacy",
      icon: "f-flag", requires: ["rom_people_s_republic"], year: 1950,
      modifiers: {"stability":0.01,"milOutput":0.01},
      text: "Bucarest signs the Warsaw Pact charter, and the old fortresses of the Carpathians become the first line of the new eastern wall.",
    },
    {
      id: "rom_monarchy_diplomacy", name: "Diplomacy of the Crown", days: 70, x: 18, y: 16, branch: "diplomacy",
      icon: "f-scales", requires: ["rom_monarchy_preserved"], year: 1948,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The King's ministers seek guarantees from the western powers, and Romania tries to hold its place between the big powers by its own diplomacy.",
    },
  ],
};
