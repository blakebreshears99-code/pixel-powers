'use strict';

// Historical path is benes_republic. Alternatives: frontier_defiance, federal_republic, national_directorate, works_congress, frontier_caretakers.
module.exports = {
  tag: "CZE",
  focuses: [
    // Economy
    {
      id: "cze_industrial_accounts", name: "Inventory the Industrial Belt", days: 35, x: 1, y: 0, branch: "economy",
      icon: "f-factory",
      modifiers: {}, reward: { infra: 1 },
      text: "The industry ministry surveys which firms can take state contracts at short notice.",
    },
    {
      id: "cze_moravian_program", name: "Build East of the Frontier", days: 70, x: 1, y: 1, branch: "economy",
      icon: "f-factory", requires: ["cze_industrial_accounts"],
      modifiers: {}, reward: { civ: 2 },
      text: "Investment moves to Moravian sites whose rail access is less exposed to a border crisis.",
    },
    {
      id: "cze_brno_machines", name: "Brno Machine Halls", days: 35, x: 1, y: 2, branch: "economy",
      icon: "f-gears", requires: ["cze_moravian_program"],
      modifiers: {}, reward: { mil: 1, tech: ["tools_1"] },
      text: "Brno suppliers fit new tooling for standard parts across a range of contracts.",
    },
    {
      id: "cze_vsetin_works", name: "Vsetín Plant Expansion", days: 35, x: 1, y: 3, branch: "economy",
      icon: "f-factory", requires: ["cze_brno_machines"], year: 1937,
      modifiers: {}, reward: { mil: 1 },
      text: "The state underwrites new arms capacity well inland from the old frontier plants.",
    },
    {
      id: "cze_moravian_rail", name: "Link the Inland Depots", days: 35, x: 1, y: 4, branch: "economy",
      icon: "f-factory", requires: ["cze_vsetin_works", "cze_slovak_roads"],
      modifiers: {}, reward: { infra: 2 },
      text: "Rail planners connect new works to existing depots without routing every shipment through Prague.",
    },
    {
      id: "cze_pilsen_foundries", name: "Plzeň Foundry Contracts", days: 35, x: 0, y: 1, branch: "economy",
      icon: "f-steel", requires: ["cze_industrial_accounts"],
      modifiers: {}, reward: { mil: 1 },
      text: "The procurement office extends foundry contracts to suppliers around the established works.",
    },
    {
      id: "cze_ostrava_coal", name: "Ostrava Mineral Freight", days: 35, x: 0, y: 2, branch: "economy",
      icon: "f-rail", requires: ["cze_pilsen_foundries"],
      modifiers: {}, reward: { civ: 1 },
      text: "Coal and steel producers coordinate their wagon orders through a single freight office.",
    },
    {
      id: "cze_works_metrology", name: "A Standards Lab for Works", days: 35, x: 0, y: 3, branch: "economy",
      icon: "f-flask", requires: ["cze_ostrava_coal"], year: 1938,
      modifiers: {}, reward: { researchSlot: 1 },
      text: "Industrial laboratories compare the gauges used across the growing supplier network.",
    },
    {
      id: "cze_slovak_roads", name: "Central Slovak Road Works", days: 35, x: 2, y: 1, branch: "economy",
      icon: "f-rail", requires: ["cze_industrial_accounts"],
      modifiers: {}, reward: { infra: 1 },
      text: "Road grants connect new workshops to markets on both sides of the western Carpathians.",
    },
    {
      id: "cze_vah_power", name: "Power Stations on the Váh", days: 70, x: 2, y: 2, branch: "economy",
      icon: "f-factory", requires: ["cze_slovak_roads"],
      modifiers: {}, reward: { civ: 1 },
      text: "Power engineers survey the river to lay the groundwork for reliable industrial electricity.",
    },
    {
      id: "cze_dubnica_plants", name: "Dubnica Production Lines", days: 35, x: 2, y: 3, branch: "economy",
      icon: "f-factory", requires: ["cze_vah_power"], year: 1937,
      modifiers: {}, reward: { mil: 1 },
      text: "An arms plant in the Váh valley takes orders from the larger Czech works.",
    },
    {
      id: "cze_apprentice_exchange", name: "Exchange Factory Apprentices", days: 35, x: 2, y: 4, branch: "economy",
      icon: "f-book", requires: ["cze_dubnica_plants", "cze_brno_machines"],
      modifiers: { researchSpeed: 0.035 },
      text: "Czech and Slovak trade schools exchange trainees on the new production lines.",
    },

    // Military
    {
      id: "cze_frontier_inventory", name: "Frontier Staff Returns", days: 35, x: 5, y: 0, branch: "military",
      icon: "f-soldier",
      modifiers: {}, reward: { tech: ["doc_plan"] },
      text: "Army districts report which approaches can be defended with their existing road and rail links.",
    },
    {
      id: "cze_fortress_works", name: "Garrisons for the Forts", days: 70, x: 5, y: 1, branch: "military",
      icon: "f-fort", requires: ["cze_frontier_inventory"],
      modifiers: {}, reward: { infra: 2 },
      text: "Permanent garrisons take over completed sections of the northern fortification belt.",
    },
    {
      id: "cze_moravian_fallback", name: "The Moravian Fallback", days: 35, x: 5, y: 2, branch: "military",
      icon: "f-fort", requires: ["cze_fortress_works"],
      modifiers: { stability: 0.035 },
      text: "The staff prepares cantonments behind the most exposed border districts.",
    },
    {
      id: "cze_reserves_call", name: "Train the Second Call-Up", days: 35, x: 5, y: 3, branch: "military",
      icon: "f-soldier", requires: ["cze_moravian_fallback", "cze_skoda_field_guns"], year: 1938,
      modifiers: { manpowerRate: 0.004 },
      text: "District commanders rehearse assembling reservists alongside regular formations.",
    },
    {
      id: "cze_brno_rifles", name: "Brno Rifle Inspection", days: 35, x: 4, y: 1, branch: "military",
      icon: "f-rifle", requires: ["cze_frontier_inventory"],
      modifiers: {}, reward: { mil: 1, tech: ["inf_eq_1"] },
      text: "Army inspectors reduce the variety of gauges used to accept Brno rifles.",
    },
    {
      id: "cze_skoda_field_guns", name: "Škoda Field Gun Orders", days: 35, x: 4, y: 2, branch: "military",
      icon: "f-gun", requires: ["cze_brno_rifles"],
      modifiers: {}, reward: { mil: 1, tech: ["art_1"] },
      text: "Plzeň factories receive repeat orders tied to a common artillery establishment.",
    },
    {
      id: "cze_light_armour", name: "Light Armor at Milovice", days: 35, x: 6, y: 1, branch: "military",
      icon: "f-tank", requires: ["cze_frontier_inventory"],
      modifiers: {}, reward: { tech: ["lt_1"] },
      text: "Milovice exercises test whether light armored formations can operate away from their workshops.",
    },
    {
      id: "cze_wireless_sections", name: "Wireless for the Reserves", days: 35, x: 6, y: 2, branch: "military",
      icon: "f-radar", requires: ["cze_light_armour"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "The reserve formations train operators on the same sets issued to regular units.",
    },

    // Air
    {
      id: "cze_letnany_trials", name: "Airframe Trials at Letňany", days: 35, x: 9, y: 0, branch: "air",
      icon: "f-flask",
      modifiers: { researchSpeed: 0.025 },
      text: "The testing center puts competing airframes through one set of acceptance trials.",
    },
    {
      id: "cze_avia_assembly", name: "Expand Avia Fighter Output", days: 35, x: 9, y: 1, branch: "air",
      icon: "f-plane", requires: ["cze_letnany_trials"],
      modifiers: {}, reward: { tech: ["ftr_1"] },
      text: "Domestic fighter lines remain available while the air force tests faster replacements.",
    },
    {
      id: "cze_slovak_landing_fields", name: "Slovak Reserve Fields", days: 35, x: 9, y: 2, branch: "air",
      icon: "f-plane", requires: ["cze_avia_assembly"],
      modifiers: {}, reward: { infra: 1 },
      text: "Air officers prepare auxiliary fields farther from the industrial frontier.",
    },
    {
      id: "cze_licensed_bombers", name: "Bomber License Talks", days: 35, x: 8, y: 1, branch: "air",
      icon: "f-bomber", requires: ["cze_letnany_trials"], year: 1937,
      modifiers: {}, reward: { tech: ["bmb_1"] },
      text: "The air ministry secures foreign design access for twin-engine bombers.",
    },
    {
      id: "cze_observer_network", name: "Border Observer Network", days: 35, x: 8, y: 2, branch: "air",
      icon: "f-radar", requires: ["cze_licensed_bombers"], year: 1938,
      modifiers: {}, reward: { tech: ["radio_detection"] },
      text: "Telephone operators pass border reports directly to fighter stations.",
    },
    {
      id: "cze_combined_warning", name: "Joint Air Warning Rooms", days: 35, x: 9, y: 3, branch: "air",
      icon: "f-radar", requires: ["cze_slovak_landing_fields", "cze_observer_network"], year: 1938,
      modifiers: {}, reward: { tech: ["air_superiority"] },
      text: "Air defense stations coordinate the field network from common operations rooms.",
    },

    // benes_republic
    {
      id: "cze_benes_mandate", name: "Keep the Beneš Government", days: 35, x: 13, y: 0, branch: "political", path: "benes_republic",
      icon: "f-ballot", excludes: ["cze_mobilize_republic", "cze_hodza_conference", "cze_national_directorate", "cze_works_congress", "cze_frontier_caretakers"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "The government seeks French and British support while maintaining the parliamentary coalition.",
    },
    {
      id: "cze_renew_coalition", name: "Renew the Coalition", days: 35, x: 12, y: 1, branch: "political", path: "benes_republic",
      icon: "f-ballot", requires: ["cze_benes_mandate"], excludes: ["cze_emergency_staff_power"],
      modifiers: {}, reward: { spirit: { id: "cze_renew_coalition_spirit", name: "Renew the Coalition", modifiers: { stability: 0.05, ppPerDay: 0.02 } } },
      text: "Cabinet parties reaffirm legislative oversight during the border emergency.",
    },
    {
      id: "cze_emergency_staff_power", name: "Give the Staff Emergency Power", days: 35, x: 14, y: 1, branch: "political", path: "benes_republic",
      icon: "f-soldier", requires: ["cze_benes_mandate"], excludes: ["cze_renew_coalition"],
      modifiers: {}, reward: { spirit: { id: "cze_emergency_staff_power_spirit", name: "Give the Staff Emergency Power", modifiers: { milOutput: 0.045, manpowerRate: 0.003 } } },
      text: "The army gains authority to plan the next reserve call-up.",
    },
    {
      id: "cze_munich_cabinet_review", name: "Convene the Munich Cabinet", days: 35, x: 13, y: 2, branch: "diplomacy", path: "benes_republic",
      icon: "f-map", requiresAny: ["cze_renew_coalition", "cze_emergency_staff_power"], year: 1938,
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "cze_ev_munich_cabinet" }],
      text: "Prague allocates its rail capacity before making a decision on the conference terms.",
    },
    {
      id: "cze_authorize_munich_settlement", name: "Accept the Munich Terms", days: 35, x: 12, y: 3, branch: "political", path: "benes_republic",
      icon: "f-dove", requires: ["cze_munich_cabinet_review"], excludes: ["cze_refuse_munich_settlement"],
      modifiers: { stability: 0.035 },
      text: "The cabinet authorizes an orderly withdrawal from the contested frontier.",
    },
    {
      id: "cze_refuse_munich_settlement", name: "Refuse the Munich Terms", days: 35, x: 14, y: 3, branch: "political", path: "benes_republic",
      icon: "f-fort", requires: ["cze_munich_cabinet_review"], excludes: ["cze_authorize_munich_settlement"],
      modifiers: { milOutput: 0.045 },
      text: "The cabinet tells the army to keep the border posts and demands direct negotiations.",
    },
    {
      id: "cze_munich_withdrawal", name: "Munich Withdrawal", days: 35, x: 12, y: 4, branch: "diplomacy", path: "benes_republic",
      icon: "f-rail", requires: ["cze_authorize_munich_settlement"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "event", target: "GER", event: "cze_ev_munich_terms" }],
      text: "Prague accepts the settlement and asks Berlin to respect the withdrawal timetable.",
    },
    {
      id: "cze_hold_munich_frontier", name: "Stand at the Frontier", days: 35, x: 14, y: 4, branch: "diplomacy", path: "benes_republic",
      icon: "f-shield", requires: ["cze_refuse_munich_settlement"],
      modifiers: {},
      actions: [{ type: "event", target: "GER", event: "cze_ev_munich_stand" }],
      text: "Prague keeps its garrisons in place and leaves the decision to escalate to Berlin.",
    },

    // frontier_defiance
    {
      id: "cze_mobilize_republic", name: "Mobilize the Republic", days: 35, x: 18, y: 0, branch: "political", path: "frontier_defiance",
      icon: "f-ballot", excludes: ["cze_benes_mandate", "cze_hodza_conference", "cze_national_directorate", "cze_works_congress", "cze_frontier_caretakers"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "A national defence cabinet calls up the reserves and insists on an independent frontier policy.",
    },
    {
      id: "cze_frontier_reserve_councils", name: "Empower Border Staffs", days: 35, x: 17, y: 1, branch: "political", path: "frontier_defiance",
      icon: "f-fort", requires: ["cze_mobilize_republic"], excludes: ["cze_unify_defence_ministry"],
      modifiers: {}, reward: { spirit: { id: "cze_frontier_reserve_councils_spirit", name: "Empower Border Staffs", modifiers: { milOutput: 0.05, manpowerRate: 0.002 } } },
      text: "Border commanders direct their own reserve rotations and supply priorities.",
    },
    {
      id: "cze_unify_defence_ministry", name: "Unify the Defence Ministry", days: 35, x: 19, y: 1, branch: "political", path: "frontier_defiance",
      icon: "f-house", requires: ["cze_mobilize_republic"], excludes: ["cze_frontier_reserve_councils"],
      modifiers: {}, reward: { spirit: { id: "cze_unify_defence_ministry_spirit", name: "Unify the Defence Ministry", modifiers: { civOutput: 0.035, stability: 0.025 } } },
      text: "The ministry centralizes transport and requisitions to keep the factories supplied.",
    },
    {
      id: "cze_polish_border_mission", name: "Seek a Polish Guarantee", days: 35, x: 18, y: 2, branch: "diplomacy", path: "frontier_defiance",
      icon: "f-shield", requiresAny: ["cze_frontier_reserve_councils", "cze_unify_defence_ministry"],
      modifiers: {},
      actions: [{ type: "event", target: "POL", event: "cze_ev_prague_mission" }],
      text: "Prague proposes railway inspections and asks Warsaw for a defensive pledge.",
    },
    {
      id: "cze_western_defence_mandate", name: "Seek Western Defence", days: 35, x: 17, y: 3, branch: "political", path: "frontier_defiance",
      icon: "f-shield", requires: ["cze_polish_border_mission"], excludes: ["cze_eastern_defence_mandate"],
      modifiers: { stability: 0.035 },
      text: "The defence cabinet chooses cooperation with the Western powers.",
    },
    {
      id: "cze_eastern_defence_mandate", name: "Seek Soviet Defence", days: 35, x: 19, y: 3, branch: "political", path: "frontier_defiance",
      icon: "f-star", requires: ["cze_polish_border_mission"], excludes: ["cze_western_defence_mandate"],
      modifiers: { milOutput: 0.03 },
      text: "The defence cabinet pursues an eastern military commitment.",
    },
    {
      id: "cze_ratify_french_defence", name: "Join the French Alliance", days: 35, x: 17, y: 4, branch: "diplomacy", path: "frontier_defiance",
      icon: "f-handshake", requires: ["cze_western_defence_mandate"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "FRA" }],
      text: "Prague commits to the French alliance for defence of the frontier.",
    },
    {
      id: "cze_ratify_soviet_defence", name: "Join the Soviet Alliance", days: 35, x: 19, y: 4, branch: "diplomacy", path: "frontier_defiance",
      icon: "f-handshake", requires: ["cze_eastern_defence_mandate"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "SOV" }],
      text: "The cabinet accepts an alliance with Moscow for defence of the frontier.",
    },

    // federal_republic
    {
      id: "cze_hodza_conference", name: "Convene the Hodža Conference", days: 35, x: 23, y: 0, branch: "political", path: "federal_republic",
      icon: "f-ballot", excludes: ["cze_benes_mandate", "cze_mobilize_republic", "cze_national_directorate", "cze_works_congress", "cze_frontier_caretakers"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "Czech and Slovak ministers convene a conference on a looser republic.",
    },
    {
      id: "cze_federal_legislature", name: "Create a Federal Parliament", days: 35, x: 22, y: 1, branch: "political", path: "federal_republic",
      icon: "f-ballot", requires: ["cze_hodza_conference"], excludes: ["cze_federal_executive"],
      modifiers: {}, reward: { spirit: { id: "cze_federal_legislature_spirit", name: "Create a Federal Parliament", modifiers: { ppPerDay: 0.045, stability: 0.025 } } },
      text: "The new parliament votes by delegation on matters of common concern.",
    },
    {
      id: "cze_federal_executive", name: "Create a Federal Executive", days: 35, x: 24, y: 1, branch: "political", path: "federal_republic",
      icon: "f-house", requires: ["cze_hodza_conference"], excludes: ["cze_federal_legislature"],
      modifiers: {}, reward: { spirit: { id: "cze_federal_executive_spirit", name: "Create a Federal Executive", modifiers: { civOutput: 0.045, ppPerDay: 0.02 } } },
      text: "A common executive maintains national procurement while local ministries gain powers.",
    },
    {
      id: "cze_federal_charter", name: "Settle the Slovak Charter", days: 35, x: 23, y: 2, branch: "diplomacy", path: "federal_republic",
      icon: "f-ballot", requiresAny: ["cze_federal_legislature", "cze_federal_executive"], year: 1938,
      modifiers: {}, reward: { rename: { name: "Czech and Slovak Federal Republic", short: "Federal Czechoslovakia" } },
      actions: [{ type: "event", target: "self", event: "cze_ev_slovak_charter" }],
      text: "The convention decides how much financial authority to give the Slovak assembly.",
    },
    {
      id: "cze_little_entente_mandate", name: "Revive the Little Entente", days: 35, x: 22, y: 3, branch: "political", path: "federal_republic",
      icon: "f-flag", requires: ["cze_federal_charter"], excludes: ["cze_neutral_federal_charter"],
      modifiers: { ppPerDay: 0.03 },
      text: "The federal parliament authorizes a standing alliance with its eastern neighbours.",
    },
    {
      id: "cze_neutral_federal_charter", name: "Adopt Federal Neutrality", days: 35, x: 24, y: 3, branch: "political", path: "federal_republic",
      icon: "f-dove", requires: ["cze_federal_charter"], excludes: ["cze_little_entente_mandate"],
      modifiers: { stability: 0.04 },
      text: "The federal parliament reserves the army for defence of the republic.",
    },
    {
      id: "cze_found_little_entente", name: "Found the Little Entente", days: 35, x: 22, y: 4, branch: "diplomacy", path: "federal_republic",
      icon: "f-handshake", requires: ["cze_little_entente_mandate"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Little Entente" }, { type: "event", target: "ROM", event: "cze_ev_entente" }],
      text: "Prague creates a regional alliance and offers Bucharest a founding seat.",
    },
    {
      id: "cze_armed_federal_neutrality", name: "Fortify Federal Neutrality", days: 35, x: 24, y: 4, branch: "diplomacy", path: "federal_republic",
      icon: "f-fort", requires: ["cze_neutral_federal_charter"],
      modifiers: { milOutput: 0.04 },
      actions: [{ type: "leave_faction" }],
      text: "The federation leaves its alliances and prepares reserves for territorial defence.",
    },

    // national_directorate
    {
      id: "cze_national_directorate", name: "The Prague Directorate", days: 35, x: 25, y: 0, branch: "political", path: "national_directorate",
      icon: "f-fist", excludes: ["cze_benes_mandate", "cze_mobilize_republic", "cze_hodza_conference", "cze_works_congress", "cze_frontier_caretakers"],
      modifiers: {},
      reward: { ideology: "fascist", spirit: { id: "cze_national_directorate_spirit", name: "Prague Directorate", modifiers: { milOutput: 0.04, stability: -0.015 } } },
      actions: [{ type: "event", target: "self", event: "cze_ev_national_directorate" }],
      text: "A breakdown in cabinet talks leaves a nationalist directorate in control of Prague under emergency powers.",
    },
    {
      id: "cze_national_directorate_armament", name: "Centralize Armament Orders", days: 35, x: 25, y: 1, branch: "political", path: "national_directorate",
      icon: "f-factory", requires: ["cze_national_directorate"], excludes: ["cze_national_directorate_office"],
      modifiers: { milOutput: 0.03 },
      text: "The directorate transfers the arms order books to a central procurement office.",
    },
    {
      id: "cze_national_directorate_office", name: "Rule by Commissioners", days: 35, x: 26, y: 1, branch: "political", path: "national_directorate",
      icon: "f-eye", requires: ["cze_national_directorate"], excludes: ["cze_national_directorate_armament"],
      modifiers: { ppPerDay: 0.035 },
      text: "District commissioners displace elected bodies in the administration of emergency orders.",
    },
    {
      id: "cze_national_directorate_berlin", name: "Meet the Berlin Delegation", days: 35, x: 25, y: 2, branch: "political", path: "national_directorate",
      icon: "f-handshake", requiresAny: ["cze_national_directorate_armament", "cze_national_directorate_office"], excludes: ["cze_national_directorate_moravia"],
      modifiers: { researchSpeed: 0.025 },
      text: "Prague seeks German arms contracts in exchange for coordinating foreign policy.",
    },
    {
      id: "cze_national_directorate_moravia", name: "Plan a Moravian Defence Belt", days: 35, x: 26, y: 2, branch: "political", path: "national_directorate",
      icon: "f-fort", requiresAny: ["cze_national_directorate_armament", "cze_national_directorate_office"], excludes: ["cze_national_directorate_berlin"],
      modifiers: { manpowerRate: 0.003 },
      text: "Military planners propose a regional charter based on shared warning posts and rail access.",
    },
    {
      id: "cze_national_directorate_axis", name: "Accede to the German Pact", days: 70, x: 25, y: 3, branch: "diplomacy", path: "national_directorate",
      icon: "f-handshake", requires: ["cze_national_directorate_berlin"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "GER" }],
      text: "Prague accepts German leadership and joins the Berlin alliance.",
    },
    {
      id: "cze_national_directorate_march", name: "Found the Moravian Pact", days: 70, x: 26, y: 3, branch: "diplomacy", path: "national_directorate",
      icon: "f-flag", requires: ["cze_national_directorate_moravia"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Moravian Defence Pact" }],
      text: "The directorate leaves Prague's existing commitments and establishes a bloc with its own military council.",
    },

    // works_congress
    {
      id: "cze_works_congress", name: "The Bohemian Works Congress", days: 35, x: 27, y: 0, branch: "political", path: "works_congress",
      icon: "f-star", excludes: ["cze_benes_mandate", "cze_mobilize_republic", "cze_hodza_conference", "cze_national_directorate", "cze_frontier_caretakers"],
      modifiers: {},
      reward: { ideology: "communist", spirit: { id: "cze_works_congress_spirit", name: "Works Congress", modifiers: { civOutput: 0.035, ppPerDay: 0.02 } }, rename: { name: "Czechoslovak Workers' Republic", short: "Red Czechoslovakia" } },
      actions: [{ type: "event", target: "self", event: "cze_ev_works_congress" }],
      text: "Shop committees and miners' unions bring a workers' coalition to power after a general strike.",
    },
    {
      id: "cze_works_congress_plzen", name: "Organize the Plzen Shops", days: 35, x: 27, y: 1, branch: "political", path: "works_congress",
      icon: "f-gears", requires: ["cze_works_congress"], excludes: ["cze_works_congress_ostrava"],
      modifiers: { researchSpeed: 0.025 },
      text: "Shop councils take over production schedules and apprenticeship rolls in the heavy works.",
    },
    {
      id: "cze_works_congress_ostrava", name: "Seat the Ostrava Miners", days: 35, x: 28, y: 1, branch: "political", path: "works_congress",
      icon: "f-mine", requires: ["cze_works_congress"], excludes: ["cze_works_congress_plzen"],
      modifiers: { civOutput: 0.03 },
      text: "Mine delegates win seats in the planning council and draw up coal allocation schedules.",
    },
    {
      id: "cze_works_congress_mission", name: "Request a Soviet Mission", days: 35, x: 27, y: 2, branch: "political", path: "works_congress",
      icon: "f-factory", requiresAny: ["cze_works_congress_plzen", "cze_works_congress_ostrava"], excludes: ["cze_works_congress_rail"],
      modifiers: { milOutput: 0.03 },
      text: "Prague offers machine contracts in return for a permanent Soviet supply and training mission.",
    },
    {
      id: "cze_works_congress_rail", name: "Link the Danube Rail Unions", days: 35, x: 28, y: 2, branch: "political", path: "works_congress",
      icon: "f-rail", requiresAny: ["cze_works_congress_plzen", "cze_works_congress_ostrava"], excludes: ["cze_works_congress_mission"],
      modifiers: { ppPerDay: 0.035 },
      text: "Rail workers draft common carriage rates and a mutual aid agreement with neighboring unions.",
    },
    {
      id: "cze_works_congress_comintern", name: "Join Moscow's Alliance", days: 70, x: 27, y: 3, branch: "diplomacy", path: "works_congress",
      icon: "f-handshake", requires: ["cze_works_congress_mission"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "SOV" }],
      text: "The workers' government enters the Soviet alliance under the new assistance treaty.",
    },
    {
      id: "cze_works_congress_danube", name: "Found the Danube Labour Pact", days: 70, x: 28, y: 3, branch: "diplomacy", path: "works_congress",
      icon: "f-flag", requires: ["cze_works_congress_rail"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Danube Labour Pact" }],
      text: "Prague establishes a workers' alliance offering common rail and industrial planning.",
    },

    // frontier_caretakers
    {
      id: "cze_frontier_caretakers", name: "The Frontier Caretakers", days: 35, x: 29, y: 0, branch: "political", path: "frontier_caretakers",
      icon: "f-shield", excludes: ["cze_benes_mandate", "cze_mobilize_republic", "cze_hodza_conference", "cze_national_directorate", "cze_works_congress"],
      modifiers: {},
      reward: { ideology: "nonaligned", spirit: { id: "cze_frontier_caretakers_spirit", name: "Frontier Mandate", modifiers: { stability: 0.04, ppPerDay: 0.015 } } },
      actions: [{ type: "event", target: "self", event: "cze_ev_frontier_caretakers" }],
      text: "A constitutional deadlock puts independent ministers and the general staff in charge under a temporary frontier mandate.",
    },
    {
      id: "cze_frontier_caretakers_inspectors", name: "Appoint Civil Inspectors", days: 35, x: 29, y: 1, branch: "political", path: "frontier_caretakers",
      icon: "f-book", requires: ["cze_frontier_caretakers"], excludes: ["cze_frontier_caretakers_mobilizers"],
      modifiers: { stability: 0.03 },
      text: "Regional inspectors audit ration stocks and frontier budgets without building a party administration.",
    },
    {
      id: "cze_frontier_caretakers_mobilizers", name: "Seat the Reserve Planners", days: 35, x: 30, y: 1, branch: "political", path: "frontier_caretakers",
      icon: "f-soldier", requires: ["cze_frontier_caretakers"], excludes: ["cze_frontier_caretakers_inspectors"],
      modifiers: { manpowerRate: 0.003 },
      text: "Reservist associations help the staff keep the border posts staffed throughout the year.",
    },
    {
      id: "cze_frontier_caretakers_redoubts", name: "Stock the Frontier Redoubts", days: 35, x: 29, y: 2, branch: "political", path: "frontier_caretakers",
      icon: "f-fort", requiresAny: ["cze_frontier_caretakers_inspectors", "cze_frontier_caretakers_mobilizers"], excludes: ["cze_frontier_caretakers_commission"],
      modifiers: { milOutput: 0.03 },
      text: "The cabinet builds reserves independent of any foreign supply commitment.",
    },
    {
      id: "cze_frontier_caretakers_commission", name: "Plan Carpathian Liaison", days: 35, x: 30, y: 2, branch: "political", path: "frontier_caretakers",
      icon: "f-rail", requiresAny: ["cze_frontier_caretakers_inspectors", "cze_frontier_caretakers_mobilizers"], excludes: ["cze_frontier_caretakers_redoubts"],
      modifiers: { researchSpeed: 0.025 },
      text: "Prague proposes common emergency rail schedules and border liaison posts.",
    },
    {
      id: "cze_frontier_caretakers_neutral", name: "Proclaim Frontier Neutrality", days: 70, x: 29, y: 3, branch: "diplomacy", path: "frontier_caretakers",
      icon: "f-dove", requires: ["cze_frontier_caretakers_redoubts"],
      modifiers: {},
      actions: [{ type: "leave_faction" }],
      text: "Prague leaves its alliance and keeps the frontier force under domestic command.",
    },
    {
      id: "cze_frontier_caretakers_carpathian", name: "Found the Carpathian Charter", days: 70, x: 30, y: 3, branch: "diplomacy", path: "frontier_caretakers",
      icon: "f-flag", requires: ["cze_frontier_caretakers_commission"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Carpathian Frontier Charter" }],
      text: "The caretaker cabinet opens an independent regional defence pact to neighboring states.",
    },
  ],
};
