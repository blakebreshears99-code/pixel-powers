'use strict';

// Historical path is parliamentary_war. Alternatives: continental_defense, dominion_league, relief_congress, dominion_independence.
module.exports = {
  tag: "CAN",
  focuses: [
    // Economy
    {
      id: "can_dominion_contracts", name: "Survey Dominion Suppliers", days: 35, x: 1, y: 0, branch: "economy",
      icon: "f-factory",
      modifiers: {}, reward: { infra: 1 },
      text: "Ottawa asks industrial firms to report what capacity they could add on short notice.",
    },
    {
      id: "can_southern_ontario_tools", name: "Southern Ontario Toolmakers", days: 70, x: 1, y: 1, branch: "economy",
      icon: "f-factory", requires: ["can_dominion_contracts"],
      modifiers: {}, reward: { civ: 2, tech: ["tools_1"] },
      text: "Machine tool orders give Ontario manufacturers capacity for larger public contracts.",
    },
    {
      id: "can_windsor_truck_orders", name: "Windsor Truck Contracts", days: 35, x: 1, y: 2, branch: "economy",
      icon: "f-factory", requires: ["can_southern_ontario_tools"], year: 1940,
      modifiers: {}, reward: { mil: 2 },
      text: "Motor companies expand a truck program with common military specifications.",
    },
    {
      id: "can_plant_standardization", name: "A Common Plant Standard", days: 35, x: 1, y: 3, branch: "economy",
      icon: "f-factory", requires: ["can_windsor_truck_orders", "can_quebec_power"], year: 1940,
      modifiers: {}, reward: { tech: ["concentrated_2"] },
      text: "Government inspectors draw up consistent acceptance rules for factories serving the same orders.",
    },
    {
      id: "can_quebec_power", name: "Industrial Power in Québec", days: 35, x: 0, y: 1, branch: "economy",
      icon: "f-factory", requires: ["can_dominion_contracts"],
      modifiers: {}, reward: { civ: 1 },
      text: "Power companies prepare new connections for industries that can expand near existing dams.",
    },
    {
      id: "can_saguenay_aluminum", name: "Saguenay Aluminum Lines", days: 35, x: 0, y: 2, branch: "economy",
      icon: "f-factory", requires: ["can_quebec_power"], year: 1940,
      modifiers: {}, reward: { civ: 1, mil: 1 },
      text: "New smelting capacity supplies aircraft plants and other war industries.",
    },
    {
      id: "can_st_lawrence_terminals", name: "Upgrade River Freight Berths", days: 35, x: 0, y: 3, branch: "economy",
      icon: "f-anchor", requires: ["can_saguenay_aluminum"],
      modifiers: {}, reward: { infra: 1 },
      text: "Rail and shipping companies add freight capacity at transfer points on the St Lawrence.",
    },
    {
      id: "can_machine_shop_courses", name: "Shop Training for New Hires", days: 35, x: 0, y: 4, branch: "economy",
      icon: "f-book", requires: ["can_st_lawrence_terminals"],
      modifiers: { researchSpeed: 0.035 },
      text: "Industrial schools run short courses for workers entering factories from other trades.",
    },
    {
      id: "can_prairie_storage", name: "Prairie Elevator Contracts", days: 35, x: 2, y: 1, branch: "economy",
      icon: "f-factory", requires: ["can_dominion_contracts"],
      modifiers: {}, reward: { civ: 1 },
      text: "Grain operators build storage near western junctions to smooth deliveries over the year.",
    },
    {
      id: "can_coal_freight", name: "Coal Freight Allocations", days: 35, x: 2, y: 2, branch: "economy",
      icon: "f-rail", requires: ["can_prairie_storage"],
      modifiers: {}, reward: { infra: 1 },
      text: "The railways set aside wagons to deliver western coal during the busiest freight months.",
    },
    {
      id: "can_pacific_repair", name: "Pacific Rail Repair Shops", days: 35, x: 2, y: 3, branch: "economy",
      icon: "f-rail", requires: ["can_coal_freight"],
      modifiers: {}, reward: { civ: 1 },
      text: "Coastal shops gain capacity to repair rolling stock that would otherwise travel east.",
    },
    {
      id: "can_national_research", name: "Expand the Research Council", days: 35, x: 2, y: 4, branch: "economy",
      icon: "f-flask", requires: ["can_pacific_repair", "can_plant_standardization"], year: 1941,
      modifiers: {}, reward: { researchSlot: 1 },
      text: "The research council opens more technical facilities to industry and wartime departments.",
    },

    // Military
    {
      id: "can_militia_reviews", name: "A Review of the Militia", days: 35, x: 5, y: 0, branch: "military",
      icon: "f-soldier",
      modifiers: {}, reward: { tech: ["doc_plan"] },
      text: "Ottawa compares the equipment available to regular and reserve units in each district.",
    },
    {
      id: "can_long_branch_rifles", name: "Long Branch Rifle Lines", days: 35, x: 5, y: 1, branch: "military",
      icon: "f-rifle", requires: ["can_militia_reviews"], year: 1940,
      modifiers: {}, reward: { mil: 1, tech: ["inf_eq_2"] },
      text: "The new plant takes responsibility for turning out rifles that fit the British supply system.",
    },
    {
      id: "can_training_centres", name: "Open the Training Centres", days: 35, x: 5, y: 2, branch: "military",
      icon: "f-book", requires: ["can_long_branch_rifles"], year: 1940,
      modifiers: { manpowerRate: 0.004 },
      text: "The army establishes permanent training centers for the expanding intake.",
    },
    {
      id: "can_corps_staff", name: "A Canadian Corps Staff", days: 35, x: 5, y: 3, branch: "military",
      icon: "f-soldier", requires: ["can_training_centres", "can_field_artillery"], year: 1941,
      modifiers: {}, reward: { tech: ["doc_plan_2"] },
      text: "Canadian divisions receive a national corps headquarters and common supporting units.",
    },
    {
      id: "can_transport_columns", name: "Army Truck Columns", days: 35, x: 4, y: 1, branch: "military",
      icon: "f-anchor", requires: ["can_militia_reviews"],
      modifiers: {}, reward: { tech: ["motorised"] },
      text: "The army builds a transport establishment around vehicles Canadian shops can support.",
    },
    {
      id: "can_field_artillery", name: "Canadian Field Gun Orders", days: 35, x: 4, y: 2, branch: "military",
      icon: "f-gun", requires: ["can_transport_columns"], year: 1939,
      modifiers: {}, reward: { mil: 1, tech: ["art_2"] },
      text: "Domestic producers take orders for field artillery compatible with overseas ammunition.",
    },
    {
      id: "can_range_contracts", name: "Set Up Army Ranges", days: 35, x: 6, y: 1, branch: "military",
      icon: "f-soldier", requires: ["can_militia_reviews"],
      modifiers: {}, reward: { infra: 1 },
      text: "The government acquires training grounds near provincial rail links and militia districts.",
    },
    {
      id: "can_army_signals", name: "Canadian Signals Courses", days: 35, x: 6, y: 2, branch: "military",
      icon: "f-radar", requires: ["can_range_contracts"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "The signals service expands training on the equipment that overseas units will use.",
    },

    // Navy
    {
      id: "can_halifax_returns", name: "Halifax Fleet Survey", days: 35, x: 9, y: 0, branch: "navy",
      icon: "f-ship",
      modifiers: {}, reward: { infra: 1 },
      text: "Halifax reports the crews and berths available for a longer escort commitment.",
    },
    {
      id: "can_corvette_orders", name: "Contracts for the Corvettes", days: 35, x: 9, y: 1, branch: "navy",
      icon: "f-ship", requires: ["can_halifax_returns"], year: 1939,
      modifiers: {}, reward: { mil: 1, tech: ["dd_1"] },
      text: "Commercial yards take standardized escort orders sized to fit their existing slips.",
    },
    {
      id: "can_atlantic_groups", name: "Atlantic Escort Groups", days: 35, x: 9, y: 2, branch: "navy",
      icon: "f-ship", requires: ["can_corvette_orders"], year: 1941,
      modifiers: {}, reward: { tech: ["dd_2"] },
      text: "Escorts work in recurring groups with shared maintenance and training periods.",
    },
    {
      id: "can_st_lawrence_yards", name: "St Lawrence Service Yards", days: 35, x: 8, y: 1, branch: "navy",
      icon: "f-anchor", requires: ["can_halifax_returns"],
      modifiers: {}, reward: { infra: 1 },
      text: "River yards receive additional equipment for refits and routine escort maintenance.",
    },
    {
      id: "can_merchant_signals", name: "Merchant Signals Courses", days: 35, x: 8, y: 2, branch: "navy",
      icon: "f-radar", requires: ["can_st_lawrence_yards"],
      modifiers: {}, reward: { tech: ["radio"] },
      text: "Civilian radio crews and naval escorts train on common convoy reporting procedures.",
    },
    {
      id: "can_escort_research", name: "Research for the Escorts", days: 35, x: 9, y: 3, branch: "navy",
      icon: "f-flask", requires: ["can_atlantic_groups", "can_merchant_signals"], year: 1942,
      modifiers: {}, reward: { tech: ["radar"] },
      text: "Researchers and naval crews improve the detection equipment available to Atlantic escorts.",
    },

    // Air
    {
      id: "can_prairie_training", name: "Prairie Airfield Surveys", days: 35, x: 13, y: 0, branch: "air",
      icon: "f-plane",
      modifiers: {}, reward: { infra: 1 },
      text: "Air officers identify flat sites with dependable weather and rail access for training fields.",
    },
    {
      id: "can_commonwealth_schools", name: "Commonwealth Flying Schools", days: 70, x: 13, y: 1, branch: "air",
      icon: "f-book", requires: ["can_prairie_training"], year: 1939,
      modifiers: { researchSpeed: 0.045 },
      text: "Several Commonwealth governments arrange a common training program on Canadian airfields.",
    },
    {
      id: "can_flight_instructors", name: "Train the Flight Instructors", days: 35, x: 13, y: 2, branch: "air",
      icon: "f-book", requires: ["can_commonwealth_schools"], year: 1940,
      modifiers: {}, reward: { tech: ["air_support"] },
      text: "Flying schools reserve experienced crews as instructors while overseas squadrons expand.",
    },
    {
      id: "can_training_airframes", name: "Order Canadian Trainers", days: 35, x: 12, y: 1, branch: "air",
      icon: "f-plane", requires: ["can_prairie_training"],
      modifiers: {}, reward: { mil: 1 },
      text: "Factories take orders for aircraft designed primarily for the training establishments.",
    },
    {
      id: "can_coastal_flights", name: "Reequip Coastal Squadrons", days: 35, x: 12, y: 2, branch: "air",
      icon: "f-plane", requires: ["can_training_airframes"], year: 1939,
      modifiers: {}, reward: { tech: ["ftr_2"] },
      text: "Air units on both coasts begin replacing aircraft whose parts are difficult to obtain.",
    },
    {
      id: "can_overseas_air_groups", name: "A Canadian Bomber Group", days: 35, x: 13, y: 3, branch: "air",
      icon: "f-bomber", requires: ["can_flight_instructors", "can_coastal_flights"], year: 1943,
      modifiers: {}, reward: { tech: ["air_strategic"] },
      text: "A Canadian headquarters takes responsibility for bomber squadrons serving overseas.",
    },

    // parliamentary_war
    {
      id: "can_king_cabinet", name: "Keep King’s Cabinet", days: 35, x: 17, y: 0, branch: "political", path: "parliamentary_war",
      icon: "f-ballot", excludes: ["can_continental_caucus", "can_dominion_league", "can_relief_congress", "can_dominion_independence"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "King’s cabinet insists that Parliament decide Canada’s response to the European crisis.",
    },
    {
      id: "can_volunteer_register", name: "Enroll Volunteers", days: 35, x: 16, y: 1, branch: "political", path: "parliamentary_war",
      icon: "f-soldier", requires: ["can_king_cabinet"], excludes: ["can_home_service"],
      modifiers: {}, reward: { spirit: { id: "can_volunteer_register_spirit", name: "Enroll Volunteers", modifiers: { manpowerRate: 0.004, stability: 0.025 } } },
      text: "The cabinet plans an expeditionary force raised through voluntary service.",
    },
    {
      id: "can_home_service", name: "Register for Home Defence", days: 35, x: 18, y: 1, branch: "political", path: "parliamentary_war",
      icon: "f-shield", requires: ["can_king_cabinet"], excludes: ["can_volunteer_register"],
      modifiers: {}, reward: { spirit: { id: "can_home_service_spirit", name: "Register for Home Defence", modifiers: { milOutput: 0.045, ppPerDay: 0.02 } } },
      text: "The provinces organize home service registration and local defence units.",
    },
    {
      id: "can_own_declaration", name: "Hold Canada’s Own War Vote", days: 35, x: 17, y: 2, branch: "diplomacy", path: "parliamentary_war",
      icon: "f-ballot", requiresAny: ["can_volunteer_register", "can_home_service"], year: 1939,
      modifiers: {},
      actions: [{ type: "event", target: "self", event: "can_ev_war_vote" }],
      text: "The cabinet calls a Canadian debate on mobilization and participation in the war.",
    },
    {
      id: "can_authorize_overseas_service", name: "Approve Overseas Service", days: 35, x: 16, y: 3, branch: "political", path: "parliamentary_war",
      icon: "f-soldier", requires: ["can_own_declaration"], excludes: ["can_approve_material_support"],
      modifiers: { manpowerRate: 0.003 },
      text: "Parliament authorizes a commitment alongside Britain.",
    },
    {
      id: "can_approve_material_support", name: "Approve Material Support Only", days: 35, x: 18, y: 3, branch: "political", path: "parliamentary_war",
      icon: "f-factory", requires: ["can_own_declaration"], excludes: ["can_authorize_overseas_service"],
      modifiers: { civOutput: 0.035 },
      text: "Parliament authorizes supplies and escort capacity while keeping national defence separate.",
    },
    {
      id: "can_commonwealth_war", name: "Join the British Alliance", days: 35, x: 16, y: 4, branch: "diplomacy", path: "parliamentary_war",
      icon: "f-handshake", requires: ["can_authorize_overseas_service"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "ENG" }, { type: "event", target: "self", event: "can_ev_convoy_program" }],
      text: "Canada joins Britain on Parliament’s authority and commissions a convoy program.",
    },
    {
      id: "can_nonbelligerent_supply", name: "Supply Britain Without Joining", days: 35, x: 18, y: 4, branch: "diplomacy", path: "parliamentary_war",
      icon: "f-dove", requires: ["can_approve_material_support"],
      modifiers: {},
      actions: [{ type: "leave_faction" }, { type: "event", target: "ENG", event: "can_ev_newfoundland" }],
      text: "Canada leaves the alliances and seeks escort access for Canadian shipping.",
    },

    // continental_defense
    {
      id: "can_continental_caucus", name: "Back Continental Defence", days: 35, x: 22, y: 0, branch: "political", path: "continental_defense",
      icon: "f-ballot", excludes: ["can_king_cabinet", "can_dominion_league", "can_relief_congress", "can_dominion_independence"],
      modifiers: {}, reward: { ideology: "democratic" },
      text: "The continental caucus takes office with a mandate to secure the routes into North America.",
    },
    {
      id: "can_joint_border_commission", name: "Create a Joint Border Survey", days: 35, x: 21, y: 1, branch: "political", path: "continental_defense",
      icon: "f-map", requires: ["can_continental_caucus"], excludes: ["can_provincial_compact"],
      modifiers: {}, reward: { spirit: { id: "can_joint_border_commission_spirit", name: "Create a Joint Border Survey", modifiers: { milOutput: 0.035, researchSpeed: 0.025 } } },
      text: "Army engineers map airfields and rail routes available for continental defence.",
    },
    {
      id: "can_provincial_compact", name: "Fund Provincial Defence", days: 35, x: 23, y: 1, branch: "political", path: "continental_defense",
      icon: "f-house", requires: ["can_continental_caucus"], excludes: ["can_joint_border_commission"],
      modifiers: {}, reward: { spirit: { id: "can_provincial_compact_spirit", name: "Fund Provincial Defence", modifiers: { stability: 0.045, civOutput: 0.02 } } },
      text: "Provinces receive funds for depots and warning posts under local direction.",
    },
    {
      id: "can_ogdensburg_board", name: "Propose the Ogdensburg Board", days: 35, x: 22, y: 2, branch: "diplomacy", path: "continental_defense",
      icon: "f-handshake", requiresAny: ["can_joint_border_commission", "can_provincial_compact"], year: 1940,
      modifiers: {},
      actions: [{ type: "event", target: "USA", event: "can_ev_ogdensburg" }],
      text: "Ottawa asks Washington to create a permanent joint defence board.",
    },
    {
      id: "can_continental_alliance_vote", name: "Authorize an American Pact", days: 35, x: 21, y: 3, branch: "political", path: "continental_defense",
      icon: "f-map", requires: ["can_ogdensburg_board"], excludes: ["can_atlantic_patrol_vote"],
      modifiers: { ppPerDay: 0.035 },
      text: "Parliament votes to consolidate North American defence within the American alliance.",
    },
    {
      id: "can_atlantic_patrol_vote", name: "Authorize an Atlantic Pact", days: 35, x: 23, y: 3, branch: "political", path: "continental_defense",
      icon: "f-ship", requires: ["can_ogdensburg_board"], excludes: ["can_continental_alliance_vote"],
      modifiers: { milOutput: 0.035 },
      text: "Parliament pursues independent Canadian command over the northern sea routes.",
    },
    {
      id: "can_north_american_command", name: "Join the US Alliance", days: 35, x: 21, y: 4, branch: "diplomacy", path: "continental_defense",
      icon: "f-handshake", requires: ["can_continental_alliance_vote"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "USA" }],
      text: "Canada places its continental defence commitments within the American alliance.",
    },
    {
      id: "can_north_atlantic_patrol_pact", name: "Found an Atlantic Pact", days: 35, x: 23, y: 4, branch: "diplomacy", path: "continental_defense",
      icon: "f-handshake", requires: ["can_atlantic_patrol_vote"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "North Atlantic Patrol Pact" }, { type: "event", target: "ICE", event: "can_ev_iceland" }],
      text: "Ottawa establishes a North Atlantic defence pact and invites Iceland to join.",
    },

    // dominion_league
    {
      id: "can_dominion_league", name: "The Dominion League", days: 35, x: 24, y: 0, branch: "political", path: "dominion_league",
      icon: "f-fist", excludes: ["can_king_cabinet", "can_continental_caucus", "can_relief_congress", "can_dominion_independence"],
      modifiers: {},
      reward: { ideology: "fascist", spirit: { id: "can_dominion_league_spirit", name: "Dominion Directorate", modifiers: { milOutput: 0.04, stability: -0.015 } }, rename: { name: "Dominion Directorate of Canada", short: "Dominion Canada" } },
      actions: [{ type: "event", target: "self", event: "can_ev_dominion_league" }],
      text: "A militant league turns relief protests into an emergency mandate from Ottawa.",
    },
    {
      id: "can_dominion_league_pledge", name: "Impose a Civil Pledge", days: 35, x: 24, y: 1, branch: "political", path: "dominion_league",
      icon: "f-book", requires: ["can_dominion_league"], excludes: ["can_dominion_league_bureaus"],
      modifiers: { ppPerDay: 0.035 },
      text: "Federal service now requires a declaration of personal loyalty to the directorate.",
    },
    {
      id: "can_dominion_league_bureaus", name: "Charter Trade Bureaus", days: 35, x: 25, y: 1, branch: "political", path: "dominion_league",
      icon: "f-gears", requires: ["can_dominion_league"], excludes: ["can_dominion_league_pledge"],
      modifiers: { civOutput: 0.03 },
      text: "The directorate gives approved trade bureaus control over wages and contracts.",
    },
    {
      id: "can_dominion_league_mission", name: "Receive a German Mission", days: 35, x: 24, y: 2, branch: "political", path: "dominion_league",
      icon: "f-soldier", requiresAny: ["can_dominion_league_pledge", "can_dominion_league_bureaus"], excludes: ["can_dominion_league_yards"],
      modifiers: { milOutput: 0.03 },
      text: "The directorate seeks German military advisers and accepts common planning.",
    },
    {
      id: "can_dominion_league_yards", name: "Reserve the Atlantic Yards", days: 35, x: 25, y: 2, branch: "political", path: "dominion_league",
      icon: "f-anchor", requiresAny: ["can_dominion_league_pledge", "can_dominion_league_bureaus"], excludes: ["can_dominion_league_mission"],
      modifiers: { researchSpeed: 0.025 },
      text: "Ottawa keeps Atlantic repair berths under its own command as a basis for a separate coalition.",
    },
    {
      id: "can_dominion_league_berlin", name: "Accede to Berlin's Pact", days: 70, x: 24, y: 3, branch: "diplomacy", path: "dominion_league",
      icon: "f-handshake", requires: ["can_dominion_league_mission"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "GER" }],
      text: "Ottawa accepts the German alliance and commits its ports to common planning.",
    },
    {
      id: "can_dominion_league_seaboard", name: "Found the Seaboard Bloc", days: 70, x: 25, y: 3, branch: "diplomacy", path: "dominion_league",
      icon: "f-flag", requires: ["can_dominion_league_yards"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Western Seaboard Bloc" }],
      text: "The directorate opens an Ottawa-led security bloc for the western Atlantic.",
    },

    // relief_congress
    {
      id: "can_relief_congress", name: "The Relief Camp Congress", days: 35, x: 26, y: 0, branch: "political", path: "relief_congress",
      icon: "f-star", excludes: ["can_king_cabinet", "can_continental_caucus", "can_dominion_league", "can_dominion_independence"],
      modifiers: {},
      reward: { ideology: "communist", spirit: { id: "can_relief_congress_spirit", name: "Relief Councils", modifiers: { civOutput: 0.035, ppPerDay: 0.02 } }, rename: { name: "Canadian Labour Commonwealth", short: "Labour Canada" } },
      actions: [{ type: "event", target: "self", event: "can_ev_relief_congress" }],
      text: "Relief camp delegates and union locals organize a strike cabinet with support from railway workers.",
    },
    {
      id: "can_relief_congress_shop", name: "Seat the Shop Delegates", days: 35, x: 26, y: 1, branch: "political", path: "relief_congress",
      icon: "f-rail", requires: ["can_relief_congress"], excludes: ["can_relief_congress_land"],
      modifiers: { civOutput: 0.03 },
      text: "Rail shops send elected stewards to the planning councils.",
    },
    {
      id: "can_relief_congress_land", name: "Seat the Farm Leagues", days: 35, x: 27, y: 1, branch: "political", path: "relief_congress",
      icon: "f-house", requires: ["can_relief_congress"], excludes: ["can_relief_congress_shop"],
      modifiers: { stability: 0.03 },
      text: "Prairie cooperatives join the provisional council in return for debt relief.",
    },
    {
      id: "can_relief_congress_moscow", name: "Seek Soviet Machine Tools", days: 35, x: 26, y: 2, branch: "political", path: "relief_congress",
      icon: "f-gears", requiresAny: ["can_relief_congress_shop", "can_relief_congress_land"], excludes: ["can_relief_congress_harbors"],
      modifiers: { researchSpeed: 0.025 },
      text: "The congress offers grain contracts for Soviet machine tools and industrial advisers.",
    },
    {
      id: "can_relief_congress_harbors", name: "Link the Dock Unions", days: 35, x: 27, y: 2, branch: "political", path: "relief_congress",
      icon: "f-anchor", requiresAny: ["can_relief_congress_shop", "can_relief_congress_land"], excludes: ["can_relief_congress_moscow"],
      modifiers: { ppPerDay: 0.035 },
      text: "Port unions prepare joint freight rules for an independent workers' bloc.",
    },
    {
      id: "can_relief_congress_soviet", name: "Enter the Soviet Alliance", days: 70, x: 26, y: 3, branch: "diplomacy", path: "relief_congress",
      icon: "f-handshake", requires: ["can_relief_congress_moscow"],
      modifiers: {},
      actions: [{ type: "faction_join", target: "SOV" }],
      text: "The congress formalizes the industrial agreement by entering Moscow's alliance.",
    },
    {
      id: "can_relief_congress_labour", name: "Found the Port Labour Pact", days: 70, x: 27, y: 3, branch: "diplomacy", path: "relief_congress",
      icon: "f-flag", requires: ["can_relief_congress_harbors"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "North Atlantic Labour Pact" }],
      text: "Ottawa opens a workers' alliance built around the ports of the North Atlantic.",
    },

    // dominion_independence
    {
      id: "can_dominion_independence", name: "The Dominion Commission", days: 35, x: 28, y: 0, branch: "political", path: "dominion_independence",
      icon: "f-shield", excludes: ["can_king_cabinet", "can_continental_caucus", "can_dominion_league", "can_relief_congress"],
      modifiers: {},
      reward: { ideology: "nonaligned", spirit: { id: "can_dominion_independence_spirit", name: "Dominion Commission", modifiers: { stability: 0.04, ppPerDay: 0.015 } } },
      actions: [{ type: "event", target: "self", event: "can_ev_dominion_independence" }],
      text: "A confidence crisis leads the provinces to accept a caretaker commission charged with keeping Canada out of foreign wars.",
    },
    {
      id: "can_dominion_independence_statute", name: "Invoke the Westminster Statute", days: 35, x: 28, y: 1, branch: "political", path: "dominion_independence",
      icon: "f-book", requires: ["can_dominion_independence"], excludes: ["can_dominion_independence_premiers"],
      modifiers: { ppPerDay: 0.035 },
      text: "Ottawa cites its legislative autonomy to take direct control of overseas commitments.",
    },
    {
      id: "can_dominion_independence_premiers", name: "Convene the Premiers", days: 35, x: 29, y: 1, branch: "political", path: "dominion_independence",
      icon: "f-house", requires: ["can_dominion_independence"], excludes: ["can_dominion_independence_statute"],
      modifiers: { stability: 0.03 },
      text: "The commission grants provincial assemblies oversight of local defence funds.",
    },
    {
      id: "can_dominion_independence_shore", name: "Fortify the Home Ports", days: 35, x: 28, y: 2, branch: "political", path: "dominion_independence",
      icon: "f-fort", requiresAny: ["can_dominion_independence_statute", "can_dominion_independence_premiers"], excludes: ["can_dominion_independence_passages"],
      modifiers: { manpowerRate: 0.003 },
      text: "Coast watches and reserve crews train only for defence of Canadian waters.",
    },
    {
      id: "can_dominion_independence_passages", name: "Survey the Northern Passages", days: 35, x: 29, y: 2, branch: "political", path: "dominion_independence",
      icon: "f-map", requiresAny: ["can_dominion_independence_statute", "can_dominion_independence_premiers"], excludes: ["can_dominion_independence_shore"],
      modifiers: { researchSpeed: 0.025 },
      text: "The commission prepares an agreement on charts and winter rescue with Arctic neighbours.",
    },
    {
      id: "can_dominion_independence_neutral", name: "Declare Dominion Neutrality", days: 70, x: 28, y: 3, branch: "diplomacy", path: "dominion_independence",
      icon: "f-dove", requires: ["can_dominion_independence_shore"],
      modifiers: {},
      actions: [{ type: "leave_faction" }],
      text: "Ottawa withdraws from its alliance and reserves Canadian forces for home defence.",
    },
    {
      id: "can_dominion_independence_arctic", name: "Found the Arctic Accord", days: 70, x: 29, y: 3, branch: "diplomacy", path: "dominion_independence",
      icon: "f-anchor", requires: ["can_dominion_independence_passages"],
      modifiers: {},
      actions: [{ type: "faction_create", name: "Arctic Passage Accord" }],
      text: "Canada charters a northern maritime pact covering rescue and patrol coordination.",
    },
  ],
};
