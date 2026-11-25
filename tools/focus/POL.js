'use strict';

// Historical path is sanacja. Alternatives: front_morges, intermarium, national_camp, strike_congress.
module.exports = {
  tag: "POL",
  focuses: [
    // Economy
    {
      id: "pol_kwiatkowski_budget", name: "Industry Budget", days: 35, x: 1, y: 0, branch: "economy",
      icon: "f-coin",
      modifiers: { ppPerDay: 0.025 }, reward: { infra: 1 },
      text: "The treasury counts what it can spend on inland industry without starving the railways.",
    },
    {
      id: "pol_central_district", name: "Central Industry Zone", days: 70, x: 1, y: 1, branch: "economy",
      icon: "f-factory", requires: ["pol_kwiatkowski_budget"], year: 1937,
      modifiers: {}, reward: { civ: 2 },
      text: "State loans draw new plants into the triangle between the Vistula and the San.",
    },
    {
      id: "pol_stalowa_wola", name: "Steel at Stalowa Wola", days: 70, x: 1, y: 2, branch: "economy",
      icon: "f-steel", requires: ["pol_central_district"], year: 1938,
      modifiers: {}, reward: { mil: 2 },
      text: "A new inland steelworks takes army orders beyond the reach of the old industrial frontier.",
    },
    {
      id: "pol_rzeszow_engines", name: "Rzeszów Engine Shops", days: 35, x: 1, y: 3, branch: "economy",
      icon: "f-gears", requires: ["pol_stalowa_wola"], year: 1938,
      modifiers: {}, reward: { mil: 1 },
      text: "Engine builders establish a second source of aircraft parts in the Central District.",
    },
    {
      id: "pol_district_power", name: "Connect the District Grid", days: 35, x: 1, y: 4, branch: "economy",
      icon: "f-factory", requires: ["pol_rzeszow_engines", "pol_dunajec_power"],
      modifiers: {}, reward: { infra: 1 },
      text: "An interconnected grid lets industrial towns share generating capacity.",
    },
    {
      id: "pol_gdynia_freight", name: "Gdynia Freight Quays", days: 70, x: 0, y: 1, branch: "economy",
      icon: "f-anchor", requires: ["pol_kwiatkowski_budget"],
      modifiers: {}, reward: { civ: 1 },
      text: "Coal and grain shippers book space at a port built outside Danzig.",
    },
    {
      id: "pol_coal_trunk", name: "Coal Trunk Sidings", days: 35, x: 0, y: 2, branch: "economy",
      icon: "f-rail", requires: ["pol_gdynia_freight"],
      modifiers: {}, reward: { infra: 2 },
      text: "Rail crews add sidings from Upper Silesia to the Baltic.",
    },
    {
      id: "pol_merchant_credit", name: "Baltic Shipping Credit", days: 35, x: 0, y: 3, branch: "economy",
      icon: "f-coin", requires: ["pol_coal_trunk"],
      modifiers: {}, reward: { civ: 1 },
      text: "Longer credit allows Polish merchants to charter cargo space through winter.",
    },
    {
      id: "pol_export_workshops", name: "Orders for Export Shops", days: 35, x: 0, y: 4, branch: "economy",
      icon: "f-anchor", requires: ["pol_merchant_credit"],
      modifiers: { civOutput: 0.035 },
      text: "Small metalworkers use the new port to reach customers beyond the domestic market.",
    },
    {
      id: "pol_dunajec_power", name: "Survey the Dunajec", days: 35, x: 2, y: 1, branch: "economy",
      icon: "f-factory", requires: ["pol_kwiatkowski_budget"], year: 1937,
      modifiers: {}, reward: { infra: 1 },
      text: "Engineers map power needs and flood risks around the planned dam.",
    },
    {
      id: "pol_moscice_lab", name: "Mościce Process Lab", days: 35, x: 2, y: 2, branch: "economy",
      icon: "f-flask", requires: ["pol_dunajec_power"], year: 1938,
      modifiers: {}, reward: { tech: ["tools_2"] },
      text: "Chemical engineers turn a fertilizer plant into a training ground for precision manufacturing.",
    },
    {
      id: "pol_technical_schools", name: "District Trade Schools", days: 35, x: 2, y: 3, branch: "economy",
      icon: "f-book", requires: ["pol_moscice_lab"],
      modifiers: { researchSpeed: 0.035 },
      text: "New workshops take apprentices from farming districts with few industrial jobs.",
    },

    // Military
    {
      id: "pol_staff_games", name: "Warsaw Staff Maps", days: 35, x: 5, y: 0, branch: "military",
      icon: "f-soldier",
      modifiers: {}, reward: { tech: ["doc_plan"] },
      text: "The general staff rehearses how to assemble scattered formations inside the country.",
    },
    {
      id: "pol_radom_orders", name: "Radom Rifle Contracts", days: 35, x: 5, y: 1, branch: "military",
      icon: "f-rifle", requires: ["pol_staff_games"],
      modifiers: {}, reward: { mil: 1, tech: ["inf_eq_1"] },
      text: "Radom receives replacement orders for rifles that any district depot can maintain.",
    },
    {
      id: "pol_bofors_license", name: "Starachowice Bofors Lines", days: 35, x: 5, y: 2, branch: "military",
      icon: "f-gun", requires: ["pol_radom_orders"],
      modifiers: {}, reward: { mil: 1, tech: ["aa_1"] },
      text: "Licensed gun production gives the army a local source of light antiaircraft pieces.",
    },
    {
      id: "pol_reserves", name: "Marching Battalions", days: 35, x: 5, y: 3, branch: "military",
      icon: "f-soldier", requires: ["pol_bofors_license", "pol_truck_columns"],
      modifiers: { manpowerRate: 0.004 },
      text: "District depots keep replacement battalions ready to reinforce undermanned regiments.",
    },
    {
      id: "pol_tank_works", name: "Ursus Tank Workshops", days: 70, x: 4, y: 1, branch: "military",
      icon: "f-tank", requires: ["pol_staff_games"],
      modifiers: {}, reward: { tech: ["lt_1"] },
      text: "Ursus fits Polish light tanks with parts its mechanics can service at home.",
    },
    {
      id: "pol_truck_columns", name: "The Motor Brigade", days: 35, x: 4, y: 2, branch: "military",
      icon: "f-soldier", requires: ["pol_tank_works"], year: 1937,
      modifiers: {}, reward: { tech: ["motorised"] },
      text: "The staff gives a formerly mounted brigade its own truck and repair establishment.",
    },
    {
      id: "pol_frontier_posts", name: "Frontier Corps Reports", days: 35, x: 6, y: 1, branch: "military",
      icon: "f-anchor", requires: ["pol_staff_games"],
      modifiers: { ppPerDay: 0.035 },
      text: "Border posts file weekly reports that army district commanders can compare.",
    },
    {
      id: "pol_signals_school", name: "Signals at Zegrze", days: 35, x: 6, y: 2, branch: "military",
      icon: "f-radar", requires: ["pol_frontier_posts"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "The signals school trains reserve operators on divisional equipment.",
    },

    // Navy
    {
      id: "pol_oksywie_base", name: "Berths at Oksywie", days: 35, x: 9, y: 0, branch: "navy",
      icon: "f-anchor",
      modifiers: {}, reward: { infra: 1 },
      text: "The naval basin supplies repair and stores facilities separate from the commercial port.",
    },
    {
      id: "pol_grom_trials", name: "Trials for the Grom Class", days: 35, x: 9, y: 1, branch: "navy",
      icon: "f-anchor", requires: ["pol_oksywie_base"], year: 1937,
      modifiers: {}, reward: { tech: ["dd_1"] },
      text: "Destroyer crews adapt British-built ships to service routines at Oksywie.",
    },
    {
      id: "pol_hel_batteries", name: "Supply the Hel Peninsula", days: 35, x: 8, y: 1, branch: "navy",
      icon: "f-anchor", requires: ["pol_oksywie_base"],
      modifiers: { stability: 0.02 },
      text: "Ferries and rail wagons keep the isolated naval station stocked.",
    },
    {
      id: "pol_orzel_acceptance", name: "Accept the Orzeł Boats", days: 35, x: 10, y: 2, branch: "navy",
      icon: "f-sub", requires: ["pol_grom_trials"], year: 1939,
      modifiers: {}, reward: { tech: ["ss_1"] },
      text: "Polish teams take delivery of submarines built in the Netherlands.",
    },
    {
      id: "pol_baltic_mines", name: "Baltic Mine Service", days: 35, x: 8, y: 2, branch: "navy",
      icon: "f-ship", requires: ["pol_hel_batteries"],
      modifiers: { ppPerDay: 0.02 },
      text: "Fleet tenders free larger ships from routine work in Polish coastal waters.",
    },
    {
      id: "pol_western_berths", name: "Arrange Western Berths", days: 35, x: 9, y: 3, branch: "navy",
      icon: "f-anchor", requiresAny: ["pol_grom_trials", "pol_orzel_acceptance"], year: 1939,
      modifiers: { researchSpeed: 0.025 },
      text: "Fleet headquarters secures foreign repair facilities for ships redeploying from the Baltic.",
    },

    // Air
    {
      id: "pol_deblin_intake", name: "Pilot Intake at Dęblin", days: 35, x: 13, y: 0, branch: "air",
      icon: "f-plane",
      modifiers: { researchSpeed: 0.02 },
      text: "The flying school makes room for more cadets and reserve pilots.",
    },
    {
      id: "pol_pzl_airframes", name: "PZL Airframe Contracts", days: 35, x: 13, y: 1, branch: "air",
      icon: "f-plane", requires: ["pol_deblin_intake"],
      modifiers: {}, reward: { tech: ["ftr_1"] },
      text: "Warsaw keeps domestic fighter construction running while successors are tested.",
    },
    {
      id: "pol_los_bombers", name: "Accept the Łoś Bomber", days: 35, x: 14, y: 2, branch: "air",
      icon: "f-bomber", requires: ["pol_pzl_airframes"], year: 1938,
      modifiers: {}, reward: { tech: ["bmb_1"] },
      text: "The air force assigns its first modern twin-engine bombers to operational squadrons.",
    },
    {
      id: "pol_warning_telephone", name: "Air Warning Telephones", days: 35, x: 12, y: 1, branch: "air",
      icon: "f-radar", requires: ["pol_deblin_intake"], year: 1937,
      modifiers: {}, reward: { tech: ["radio_detection"] },
      text: "Civil observers relay aircraft reports to regional duty officers.",
    },
    {
      id: "pol_reserve_fields", name: "Reserve Airfields", days: 35, x: 12, y: 2, branch: "air",
      icon: "f-plane", requires: ["pol_warning_telephone"],
      modifiers: {}, reward: { infra: 1 },
      text: "Landing grounds receive storage and maintenance shelters away from main airfields.",
    },
    {
      id: "pol_fighter_groups", name: "Consolidate Fighter Groups", days: 35, x: 13, y: 3, branch: "air",
      icon: "f-plane", requires: ["pol_pzl_airframes", "pol_reserve_fields"], year: 1939,
      modifiers: {}, reward: { tech: ["air_superiority"] },
      text: "Pursuit squadrons share an air defense headquarters where the warning network is strongest.",
    },

    // sanacja
    {
      id: "pol_sanacja_cabinet", name: "Keep the Sanacja Cabinet", days: 35, x: 17, y: 0, branch: "political", path: "sanacja",
      icon: "f-flag", excludes: ["pol_front_morges", "pol_federal_delegates", "pol_national_camp", "pol_strike_congress"],
      modifiers: {}, reward: { ideology: "nonaligned" },
      text: "The president and inspector general keep the government under the Sanacja coalition.",
    },
    {
      id: "pol_national_unity_camp", name: "Organize the Unity Camp", days: 35, x: 16, y: 1, branch: "political", path: "sanacja",
      icon: "f-flag", requires: ["pol_sanacja_cabinet"], excludes: ["pol_castle_and_staff"],
      modifiers: {}, reward: { spirit: { id: "pol_national_unity_camp_spirit", name: "Organize the Unity Camp", modifiers: { ppPerDay: 0.05, stability: -0.02 } } },
      text: "The army leadership gets a political organization of its own.",
    },
    {
      id: "pol_castle_and_staff", name: "Empower the Presidency", days: 35, x: 18, y: 1, branch: "political", path: "sanacja",
      icon: "f-house", requires: ["pol_sanacja_cabinet"], excludes: ["pol_national_unity_camp"],
      modifiers: {}, reward: { spirit: { id: "pol_castle_and_staff_spirit", name: "Empower the Presidency", modifiers: { stability: 0.045, civOutput: 0.02 } } },
      text: "The president appoints civilian experts to oversee army procurement.",
    },
    {
      id: "pol_danzig_readiness", name: "Prepare for the Danzig Crisis", days: 35, x: 17, y: 2, branch: "diplomacy", path: "sanacja",
      icon: "f-map", requiresAny: ["pol_national_unity_camp", "pol_castle_and_staff"], year: 1938,
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "pol_ev_danzig_planning" }],
      text: "The cabinet reviews how to keep the Baltic corridor supplied under pressure.",
    },
    {
      id: "pol_ask_britain_for_assistance", name: "Seek British Assistance", days: 35, x: 16, y: 3, branch: "political", path: "sanacja",
      icon: "f-shield", requires: ["pol_danzig_readiness"], excludes: ["pol_corridor_transit_bill"], year: 1939,
      modifiers: { ppPerDay: 0.025 },
      text: "Warsaw asks London to formalize a mutual defence commitment.",
    },
    {
      id: "pol_corridor_transit_bill", name: "Offer German Rail Transit", days: 35, x: 18, y: 3, branch: "political", path: "sanacja",
      icon: "f-rail", requires: ["pol_danzig_readiness"], excludes: ["pol_ask_britain_for_assistance"], year: 1939,
      modifiers: { civOutput: 0.03 },
      text: "The cabinet authorizes a German transit offer under Polish customs law.",
    },
    {
      id: "pol_british_pact", name: "Join the British Alliance", days: 35, x: 16, y: 4, branch: "diplomacy", path: "sanacja",
      icon: "f-handshake", requires: ["pol_ask_britain_for_assistance"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "ENG" }],
      text: "Poland joins the British alliance and retains control of its Baltic routes.",
    },
    {
      id: "pol_danzig_transit_protocol", name: "Negotiate Danzig Transit", days: 35, x: 18, y: 4, branch: "diplomacy", path: "sanacja",
      icon: "f-dove", requires: ["pol_corridor_transit_bill"],
      modifiers: {}, reward: { rename: { name: "Sanacja Republic of Poland", short: "Sanacja Poland" } },
      actions: [{ type: "leave_faction" }, { type: "event", target: "GER", event: "pol_ev_transit" }],
      text: "Poland reaffirms presidential rule under a Sanacja charter and offers Berlin a commercial transit accord.",
    },

    // front_morges
    {
      id: "pol_front_morges", name: "Bring Home Front Morges", days: 35, x: 22, y: 0, branch: "political", path: "front_morges",
      icon: "f-ballot", excludes: ["pol_sanacja_cabinet", "pol_federal_delegates", "pol_national_camp", "pol_strike_congress"],
      modifiers: {}, reward: { ideology: "democratic", rename: { name: "Renewed Polish Commonwealth", short: "Polish Commonwealth" } },
      text: "Front Morges restores a cabinet answerable to the Sejm and proclaims a renewed Polish commonwealth.",
    },
    {
      id: "pol_labor_bargain", name: "Guarantee Union Rights", days: 35, x: 21, y: 1, branch: "political", path: "front_morges",
      icon: "f-fist", requires: ["pol_front_morges"], excludes: ["pol_agrarian_seats"],
      modifiers: {}, reward: { spirit: { id: "pol_labor_bargain_spirit", name: "Guarantee Union Rights", modifiers: { stability: 0.035, milOutput: 0.025 } } },
      text: "Unions win collective bargaining in exchange for binding arbitration.",
    },
    {
      id: "pol_agrarian_seats", name: "Expand Rural Representation", days: 35, x: 23, y: 1, branch: "political", path: "front_morges",
      icon: "f-ballot", requires: ["pol_front_morges"], excludes: ["pol_labor_bargain"],
      modifiers: {}, reward: { spirit: { id: "pol_agrarian_seats_spirit", name: "Expand Rural Representation", modifiers: { ppPerDay: 0.04, civOutput: 0.025 } } },
      text: "Electoral reform gives the farming districts a larger voice.",
    },
    {
      id: "pol_prague_channels", name: "Settle the Teschen Dispute", days: 35, x: 22, y: 2, branch: "diplomacy", path: "front_morges",
      icon: "f-rail", requiresAny: ["pol_labor_bargain", "pol_agrarian_seats"],
      modifiers: {},
      actions: [{ type: "event", target: "CZE", event: "pol_ev_teschen" }],
      text: "The new cabinet asks Prague to settle railway access before military talks.",
    },
    {
      id: "pol_paris_staff_bill", name: "Renew the French Alliance", days: 35, x: 21, y: 3, branch: "political", path: "front_morges",
      icon: "f-shield", requires: ["pol_prague_channels"], excludes: ["pol_independent_sejm"],
      modifiers: { milOutput: 0.025 },
      text: "The Sejm authorizes staff talks under the existing French treaty.",
    },
    {
      id: "pol_independent_sejm", name: "Reject Permanent Alliances", days: 35, x: 23, y: 3, branch: "political", path: "front_morges",
      icon: "f-dove", requires: ["pol_prague_channels"], excludes: ["pol_paris_staff_bill"],
      modifiers: { ppPerDay: 0.035 },
      text: "The Sejm reserves decisions on defence commitments to a separate vote.",
    },
    {
      id: "pol_western_staff", name: "Join the French Alliance", days: 35, x: 21, y: 4, branch: "diplomacy", path: "front_morges",
      icon: "f-handshake", requires: ["pol_paris_staff_bill"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "FRA" }],
      text: "Poland places its defence commitments within the French alliance.",
    },
    {
      id: "pol_prut_shipping_protocol", name: "Seek Romanian Supply Access", days: 35, x: 23, y: 4, branch: "diplomacy", path: "front_morges",
      icon: "f-rail", requires: ["pol_independent_sejm"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "event", target: "ROM", event: "pol_ev_prut" }],
      text: "Poland stays outside the alliances and asks Romania to secure a southern supply route.",
    },

    // intermarium
    {
      id: "pol_federal_delegates", name: "Back Intermarium", days: 35, x: 25, y: 0, branch: "political", path: "intermarium",
      icon: "f-flag", excludes: ["pol_sanacja_cabinet", "pol_front_morges", "pol_national_camp", "pol_strike_congress"],
      modifiers: {}, reward: { ideology: "nonaligned" },
      text: "The federalists take office on a pledge to organize regional defence.",
    },
    {
      id: "pol_regional_charter", name: "Equal Votes for Members", days: 35, x: 24, y: 1, branch: "political", path: "intermarium",
      icon: "f-ballot", requires: ["pol_federal_delegates"], excludes: ["pol_regional_command"],
      modifiers: {}, reward: { spirit: { id: "pol_regional_charter_spirit", name: "Equal Votes for Members", modifiers: { stability: 0.045, ppPerDay: 0.025 } } },
      text: "Every prospective government gets one vote on military commitments.",
    },
    {
      id: "pol_regional_command", name: "Create a Joint General Staff", days: 35, x: 26, y: 1, branch: "political", path: "intermarium",
      icon: "f-soldier", requires: ["pol_federal_delegates"], excludes: ["pol_regional_charter"],
      modifiers: {}, reward: { spirit: { id: "pol_regional_command_spirit", name: "Create a Joint General Staff", modifiers: { milOutput: 0.04, researchSpeed: 0.025 } } },
      text: "A permanent joint staff prepares plans for volunteer contingents.",
    },
    {
      id: "pol_vilnius_negotiators", name: "Open the Vilnius Frontier", days: 35, x: 25, y: 2, branch: "diplomacy", path: "intermarium",
      icon: "f-map", requiresAny: ["pol_regional_charter", "pol_regional_command"],
      modifiers: {},
      actions: [{ type: "guarantee", target: "LIT" }],
      text: "Poland offers Lithuania a defensive guarantee and reopens border talks.",
    },
    {
      id: "pol_ratify_baltic_charter", name: "Ratify Intermarium", days: 35, x: 24, y: 3, branch: "political", path: "intermarium",
      icon: "f-flag", requires: ["pol_vilnius_negotiators"], excludes: ["pol_bilateral_guarantees"],
      modifiers: { ppPerDay: 0.03 },
      text: "The Sejm authorizes a regional alliance with its own defence council.",
    },
    {
      id: "pol_bilateral_guarantees", name: "Prefer Bilateral Guarantees", days: 35, x: 26, y: 3, branch: "political", path: "intermarium",
      icon: "f-shield", requires: ["pol_vilnius_negotiators"], excludes: ["pol_ratify_baltic_charter"],
      modifiers: { stability: 0.035 },
      text: "The Sejm limits commitments to guarantees negotiated country by country.",
    },
    {
      id: "pol_intermarium_treaty", name: "Found Intermarium", days: 35, x: 24, y: 4, branch: "diplomacy", path: "intermarium",
      icon: "f-handshake", requires: ["pol_ratify_baltic_charter"],
      modifiers: {}, reward: { rename: { name: "Intermarium Federation", short: "Intermarium" } },
      actions: [{ type: "faction_create", name: "Intermarium" }, { type: "event", target: "LIT", event: "pol_ev_kaunas" }],
      text: "Warsaw founds Intermarium and invites Lithuania to its first defence council.",
    },
    {
      id: "pol_black_sea_route", name: "Guarantee Romania", days: 35, x: 26, y: 4, branch: "diplomacy", path: "intermarium",
      icon: "f-shield", requires: ["pol_bilateral_guarantees"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "guarantee", target: "ROM" }],
      text: "Poland stays outside a formal bloc and extends a defensive guarantee to Romania.",
    },

    // national_camp
    {
      id: "pol_national_camp", name: "The National Camp Takes Power", days: 35, x: 27, y: 0, branch: "political", path: "national_camp",
      icon: "f-fist", excludes: ["pol_sanacja_cabinet", "pol_front_morges", "pol_federal_delegates", "pol_strike_congress"],
      modifiers: {},
      reward: { ideology: "fascist", spirit: { id: "pol_national_camp_spirit", name: "National Directorate", modifiers: { milOutput: 0.04, stability: -0.015 } }, rename: { name: "Polish State of National Unity", short: "National Poland" } },
      actions: [{ type: "event", target: "self", event: "pol_ev_national_camp" }],
      text: "Military hardliners bring radical nationalists into a Warsaw directorate after the succession divides the ruling camp.",
    },
    {
      id: "pol_national_camp_command", name: "Expand the Military Districts", days: 35, x: 27, y: 1, branch: "political", path: "national_camp",
      icon: "f-soldier", requires: ["pol_national_camp"], excludes: ["pol_national_camp_corporations"],
      modifiers: { manpowerRate: 0.003 },
      text: "The directorate has district commanders take custody of mobilization and recruitment rolls.",
    },
    {
      id: "pol_national_camp_corporations", name: "Charter Industrial Chambers", days: 35, x: 28, y: 1, branch: "political", path: "national_camp",
      icon: "f-steel", requires: ["pol_national_camp"], excludes: ["pol_national_camp_command"],
      modifiers: { civOutput: 0.03 },
      text: "Approved chambers bargain collectively for steelmakers and supervise labour contracts.",
    },
    {
      id: "pol_national_camp_berlin", name: "Send Envoys to Berlin", days: 35, x: 27, y: 2, branch: "political", path: "national_camp",
      icon: "f-handshake", requiresAny: ["pol_national_camp_command", "pol_national_camp_corporations"], excludes: ["pol_national_camp_vistula"],
      modifiers: { ppPerDay: 0.035 },
      text: "Warsaw seeks a border standstill and German supply guarantees in exchange for alignment.",
    },
    {
      id: "pol_national_camp_vistula", name: "Draft a Vistula Charter", days: 35, x: 28, y: 2, branch: "political", path: "national_camp",
      icon: "f-map", requiresAny: ["pol_national_camp_command", "pol_national_camp_corporations"], excludes: ["pol_national_camp_berlin"],
      modifiers: { researchSpeed: 0.025 },
      text: "The directorate prepares a separate defence council around internal rail and river routes.",
    },
    {
      id: "pol_national_camp_german", name: "Accede to the Berlin Pact", days: 70, x: 27, y: 3, branch: "diplomacy", path: "national_camp",
      icon: "f-handshake", requires: ["pol_national_camp_berlin"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "GER" }],
      text: "Warsaw puts its external frontier policy under the terms of the German alliance.",
    },
    {
      id: "pol_national_camp_regional", name: "Found the Vistula League", days: 70, x: 28, y: 3, branch: "diplomacy", path: "national_camp",
      icon: "f-flag", requires: ["pol_national_camp_vistula"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Vistula Defence League" }],
      text: "Warsaw establishes an independent regional alliance with its own general staff.",
    },

    // strike_congress
    {
      id: "pol_strike_congress", name: "The Warsaw Strike Congress", days: 35, x: 29, y: 0, branch: "political", path: "strike_congress",
      icon: "f-star", excludes: ["pol_sanacja_cabinet", "pol_front_morges", "pol_federal_delegates", "pol_national_camp"],
      modifiers: {},
      reward: { ideology: "communist", spirit: { id: "pol_strike_congress_spirit", name: "Warsaw Strike Congress", modifiers: { civOutput: 0.035, ppPerDay: 0.02 } }, rename: { name: "Polish People's Republic", short: "Red Poland" } },
      actions: [{ type: "event", target: "self", event: "pol_ev_strike_congress" }],
      text: "Rail and mining strikes produce a joint council that takes over when the ruling coalition fractures.",
    },
    {
      id: "pol_strike_congress_coal", name: "Elect Silesian Pit Councils", days: 35, x: 29, y: 1, branch: "political", path: "strike_congress",
      icon: "f-mine", requires: ["pol_strike_congress"], excludes: ["pol_strike_congress_housing"],
      modifiers: { milOutput: 0.03 },
      text: "Silesian mine committees appoint production delegates to the Warsaw council.",
    },
    {
      id: "pol_strike_congress_housing", name: "Create Tenants' Tribunals", days: 35, x: 30, y: 1, branch: "political", path: "strike_congress",
      icon: "f-house", requires: ["pol_strike_congress"], excludes: ["pol_strike_congress_coal"],
      modifiers: { stability: 0.03 },
      text: "Urban tenants secure elected boards to hear rent and eviction disputes.",
    },
    {
      id: "pol_strike_congress_east", name: "Open the Eastern Rail Talks", days: 35, x: 29, y: 2, branch: "political", path: "strike_congress",
      icon: "f-rail", requiresAny: ["pol_strike_congress_coal", "pol_strike_congress_housing"], excludes: ["pol_strike_congress_lodz"],
      modifiers: { researchSpeed: 0.025 },
      text: "The strike cabinet approaches Moscow for railway supplies and a military convention.",
    },
    {
      id: "pol_strike_congress_lodz", name: "Convene the Lodz Congress", days: 35, x: 30, y: 2, branch: "political", path: "strike_congress",
      icon: "f-handshake", requiresAny: ["pol_strike_congress_coal", "pol_strike_congress_housing"], excludes: ["pol_strike_congress_east"],
      modifiers: { ppPerDay: 0.035 },
      text: "Textile and railway unions draft a charter for an independent workers' alliance.",
    },
    {
      id: "pol_strike_congress_moscow", name: "Join the Soviet Alliance", days: 70, x: 29, y: 3, branch: "diplomacy", path: "strike_congress",
      icon: "f-handshake", requires: ["pol_strike_congress_east"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "SOV" }],
      text: "The workers' government signs the military convention and accedes to Moscow's alliance.",
    },
    {
      id: "pol_strike_congress_free", name: "Found the Lodz Labour Pact", days: 70, x: 30, y: 3, branch: "diplomacy", path: "strike_congress",
      icon: "f-flag", requires: ["pol_strike_congress_lodz"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Lodz Labour Pact" }],
      text: "The congress launches a regional alliance centered on independent workers' councils.",
    },
  ],
};
