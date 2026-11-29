'use strict';

// POR focus tree (generated from tree-POR.fixed2.json).
module.exports = {
  tag: "POR",
  focuses: [
    {
      id: "por_neutrality", name: "Salazar's Unalignment", days: 70, x: 6, y: 0, branch: "political",
      icon: "f-flag",
      year: 1936,
      modifiers: { stability: 0.02 },
      text: "Under the Estado Novo, Salazar keeps Portugal out of Europe's quarrels while relying on the old alliance with Britain to protect the empire's trade routes."
    },
    {
      id: "por_rearm", name: "Rearm the Nation", days: 70, x: 2, y: 1, branch: "military", path: "military",
      icon: "f-fist",
      requires: ["por_neutrality"],
      year: 1937,
      modifiers: { milOutput: 0.03, manpowerRate: 0.01 },
      text: "The military modernises its armament and fortifications, preparing for a possible conflict on the western frontier and in the Atlantic."
    },
    {
      id: "por_economy", name: "Modernise the Economy", days: 70, x: 10, y: 1, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["por_neutrality"],
      year: 1937,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "Investment in industry, transport and agriculture strengthens the home economy and prepares Portugal for the burdens of the coming war."
    },
    {
      id: "por_army", name: "Modern Army", days: 70, x: 0, y: 2, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["por_rearm"],
      year: 1937,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The Portuguese army is reorganised and equipped with new rifles, artillery and light tanks, trained for defensive operations in the coasts and mountains."
    },
    {
      id: "por_navy", name: "The Portuguese Navy", days: 70, x: 4, y: 2, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["por_rearm"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "The naval programme of the 1930s brings new sloops, destroyers and submarines, mostly built in Britain, to protect the coasts, the Atlantic lanes and the empire's shipping."
    },
    {
      id: "por_air", name: "Build the Air Force", days: 70, x: 8, y: 2, branch: "air", path: "air",
      icon: "f-plane",
      requires: ["por_economy"],
      year: 1938,
      modifiers: { researchSpeed: 0.02 },
      text: "The Portuguese Air Force is expanded with new fighters and reconnaissance aircraft, based at airfields along the coasts and in the interior."
    },
    {
      id: "por_industry", name: "Industrial Base", days: 70, x: 12, y: 2, branch: "industry", path: "industry",
      icon: "f-gears",
      requires: ["por_economy"],
      year: 1938,
      modifiers: { milOutput: 0.02, civOutput: 0.02 },
      text: "New factories and infrastructure are built to increase the country's industrial capacity and reduce dependence on imports."
    },
    {
      id: "por_coastal", name: "Coastal Fortifications", days: 70, x: 2, y: 3, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["por_rearm"],
      year: 1938,
      modifiers: { milOutput: 0.03 },
      text: "The coast is fortified with new batteries and fortresses, protecting the main ports and the approaches to Lisbon."
    },
    {
      id: "por_fishing", name: "The Fishing Fleet", days: 70, x: 6, y: 3, branch: "economy", path: "economy",
      icon: "f-anchor",
      requires: ["por_economy"],
      year: 1939,
      modifiers: { civOutput: 0.02, popGrowth: 0.02 },
      text: "Portugal's historic fishing fleet is modernised, protecting the coastal fisheries that feed the nation and support the war economy."
    },
    {
      id: "por_cork", name: "Cork and Agriculture", days: 70, x: 10, y: 3, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["por_economy"],
      year: 1939,
      modifiers: { civOutput: 0.03, ppPerDay: 0.02 },
      text: "Cork, wine and agricultural exports are consolidated as a stable pillar of the Portuguese economy, providing wealth and stability for the home front."
    },
    {
      id: "por_phosphates", name: "Phosphate Mining", days: 70, x: 14, y: 3, branch: "industry", path: "industry",
      icon: "f-mine",
      requires: ["por_industry"],
      year: 1939,
      modifiers: { civOutput: 0.02 },
      text: "Portugal's phosphate deposits are developed, providing a valuable export and a resource for the war effort."
    },
    {
      id: "por_declare_neutrality", name: "Declare Neutrality", days: 35, x: 6, y: 4, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["por_neutrality"],
      year: 1939,
      modifiers: { stability: 0.02, ppPerDay: 0.02 },
      text: "When the war breaks out, Portugal formally declares its neutrality, seeking to keep the country out of the conflict while protecting its interests."
    },
    {
      id: "por_merchant_fleet", name: "Protect the Merchant Fleet", days: 70, x: 4, y: 5, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["por_declare_neutrality"],
      year: 1940,
      modifiers: { milOutput: 0.02, civOutput: 0.02 },
      text: "The Portuguese merchant fleet, a key part of the Atlantic trade, is protected by escort vessels and coastal patrols, keeping trade flowing."
    },
    {
      id: "por_battle_atlantic", name: "The Battle of the Atlantic", days: 70, x: 8, y: 5, branch: "navy", path: "navy",
      icon: "f-anchor",
      requires: ["por_declare_neutrality"],
      year: 1940,
      modifiers: { milOutput: 0.02 },
      text: "The Atlantic becomes a battlefield, and Portugal's coasts and shipping lanes are threatened by the enemy navy and submarines."
    },
    {
      id: "por_azores_crisis", name: "The Azores Crisis", days: 70, x: 6, y: 6, branch: "political", path: "political",
      actions: [{ type: "event", target: "self", event: "por_ev_azores_bases" }],
      icon: "f-swords",
      requires: ["por_declare_neutrality"],
      year: 1941,
      modifiers: { stability: -0.03 },
      text: "Britain requests the use of the Azores islands as a naval base. Salazar's government is forced to choose between preserving neutrality and aiding the Allies."
    },
    {
      id: "por_refuse_azores", name: "Refuse the Azores", days: 70, x: 2, y: 7, branch: "political", path: "political",
      icon: "f-flag",
      requires: ["por_azores_crisis"],
      excludes: ["por_accept_azores"],
      year: 1941,
      modifiers: { stability: 0.03, ppPerDay: -0.02 },
      text: "Portugal firmly refuses to allow the use of the Azores, preserving its neutrality but straining relations with Britain."
    },
    {
      id: "por_accept_azores", name: "Grant Use of the Azores", days: 70, x: 10, y: 7, branch: "political", path: "political",
      icon: "f-handshake",
      requires: ["por_azores_crisis"],
      excludes: ["por_refuse_azores"],
      year: 1943,
      modifiers: { stability: 0.02, milOutput: 0.02 },
      text: "In August 1943, invoking the old alliance, Portugal lets Britain use the airfield at Lajes on Terceira in the Azores; American forces follow in 1944."
    },
    {
      id: "por_gulf_guinea", name: "The Timor Crisis", days: 70, x: 12, y: 6, branch: "diplomacy", path: "diplomacy",
      actions: [{ type: "event", target: "self", event: "por_ev_timor_landing" }],
      icon: "f-swords",
      requires: ["por_declare_neutrality"],
      year: 1941,
      modifiers: { stability: -0.02, civOutput: -0.02 },
      text: "In December 1941 Australian and Dutch troops land in Portuguese Timor, and in February 1942 the Japanese invade it. Lisbon protests to both sides but cannot defend the colony."
    },
    {
      id: "por_italy", name: "Timor Restored", days: 70, x: 1, y: 7, branch: "military", path: "military",
      icon: "f-swords",
      requires: ["por_declare_war"],
      year: 1945,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "After Japan's surrender, Portuguese troops return to Timor in September 1945 and restore Lisbon's rule over the ruined colony."
    },
    {
      id: "por_homefront", name: "Home Front", days: 70, x: 8, y: 6, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["por_economy"],
      year: 1942,
      modifiers: { civOutput: 0.02, popGrowth: 0.02 },
      text: "The home front is organised with rationing, civil defence and work to keep the population fed and protected during the war."
    },
    {
      id: "por_blockade", name: "The Shipping Crisis", days: 70, x: 10, y: 6, branch: "economy", path: "economy",
      icon: "f-coin",
      requires: ["por_fishing"],
      year: 1942,
      modifiers: { civOutput: -0.02, ppPerDay: -0.02 },
      text: "U-boats and other threats rake Portugal's merchant fleet, forcing the country to find new ways to supply the country and keep the war effort going."
    },
    {
      id: "por_war_economy", name: "War Economy", days: 70, x: 14, y: 6, branch: "industry", path: "industry",
      icon: "f-factory",
      requires: ["por_industry"],
      year: 1943,
      modifiers: { milOutput: 0.03, civOutput: 0.02 },
      text: "Portugal organises a wartime economy, rationing resources and directing industry to support the home front and the armed forces."
    },
    {
      id: "por_anti_air", name: "Air Defence", days: 70, x: 8, y: 7, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["por_air"],
      year: 1943,
      modifiers: { milOutput: 0.02 },
      text: "Portugal builds up its air defence with anti-aircraft guns and fighters, protecting the coasts and the main airfields."
    },
    {
      id: "por_navy_guard", name: "Navy in the Atlantic", days: 70, x: 4, y: 7, branch: "navy", path: "navy",
      icon: "f-ship",
      requires: ["por_navy"],
      year: 1943,
      modifiers: { milOutput: 0.03 },
      text: "The Portuguese Navy operates in the Atlantic, protecting shipping and the coasts while avoiding direct conflict with the greater powers."
    },
    {
      id: "por_resistance", name: "Lisbon, City of Spies", days: 70, x: 2, y: 6, branch: "political", path: "political",
      icon: "f-fist",
      requires: ["por_declare_neutrality"],
      year: 1944,
      modifiers: { stability: 0.02, manpowerRate: 0.01 },
      text: "Neutral Lisbon becomes a hub for refugees, spies and diplomats from both sides, and Salazar's police watch them all."
    },
    {
      id: "por_long_neutral", name: "The Long Neutral War", days: 70, x: 6, y: 5, branch: "political", path: "political",
      actions: [{ type: "event", target: "self", event: "por_ev_wolfram_embargo" }],
      icon: "f-dove",
      requires: ["por_declare_neutrality"],
      year: 1944,
      modifiers: { stability: 0.02, ppPerDay: 0.02 },
      text: "Portugal endures the long war as a neutral state, balancing its relations with the belligerents and keeping the country supplied and stable."
    },
    {
      id: "por_declare_war", name: "Declare War on the Axis", days: 35, x: 3, y: 7, branch: "political", path: "political",
      icon: "f-swords",
      requires: ["por_long_neutral"],
      excludes: ["por_stay_neutral"],
      year: 1945,
      modifiers: { stability: -0.02, milOutput: 0.03 },
      text: "Portugal breaks its long neutrality and declares war on Germany, joining the Allies in the final months of the conflict."
    },
    {
      id: "por_stay_neutral", name: "Maintain Neutrality to the End", days: 35, x: 9, y: 7, branch: "political", path: "political",
      icon: "f-dove",
      requires: ["por_long_neutral"],
      excludes: ["por_declare_war"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "Portugal holds firm to its neutrality until the end of the war, emerging from the conflict as a neutral state with a complex legacy."
    },
    {
      id: "por_liberation_azores", name: "Securing the Azores", days: 70, x: 11, y: 7, branch: "navy", path: "navy",
      icon: "f-anchor",
      requires: ["por_declare_war"],
      year: 1945,
      modifiers: { milOutput: 0.02, stability: 0.02 },
      text: "With Portugal in the war, the Azores bases are opened fully to the Allies, guarding the Atlantic approaches to Europe."
    },
    {
      id: "por_reconstruction", name: "Reconstruction", days: 70, x: 12, y: 7, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["por_declare_war"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war, Portugal focuses on rebuilding the country and its economy, investing in industry, infrastructure and social welfare."
    },
    {
      id: "por_postwar_politics", name: "Post-War Politics", days: 70, x: 14, y: 7, branch: "political", path: "political",
      icon: "f-speech",
      requires: ["por_stay_neutral"],
      year: 1945,
      modifiers: { stability: 0.02 },
      text: "After the war, Portugal faces the challenge of a changed political landscape, with pressure for reform and a new direction for the nation."
    },

    // Cold War branch (1946-1955)
    {
      id: "por_coldwar_settlement", name: "The Postwar Settlement", days: 70, x: 8, y: 8, branch: "political",
      icon: "f-flag", requiresAny: ["por_army","por_coastal","por_cork","por_phosphates","por_merchant_fleet","por_battle_atlantic","por_refuse_azores","por_accept_azores","por_gulf_guinea","por_italy","por_homefront","por_blockade","por_war_economy","por_anti_air","por_navy_guard","por_resistance","por_liberation_azores","por_reconstruction","por_postwar_politics"], year: 1946,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "With the guns silent and the coast at last free from threat, Portugal lays out the plan for the postwar years, weighing her place in the new world order against the long tradition of the Estado Novo and her colonial empire.",
    },
    {
      id: "por_estado_novo_reform", name: "The Estado Novo Reform", days: 70, x: 0, y: 9, branch: "political",
      icon: "f-crown", requires: ["por_coldwar_settlement"], year: 1946,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The Estado Novo is given a new lease on life, and the institutions of the regime are modernised, binding the country to a steady hand as the cold war takes shape across the world.",
    },
    {
      id: "por_neutrality_pact", name: "The Neutrality Pact", days: 70, x: 0, y: 10, branch: "diplomacy",
      icon: "f-dove", requires: ["por_estado_novo_reform"], excludes: ["por_nato_membership"], year: 1947,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The government signs a pact of armed neutrality with the nations of the west, keeping the coasts and the coasts unoccupied by any great power, holding the balance in the new world order.",
    },
    {
      id: "por_iberian_council", name: "The Iberian Council", days: 70, x: 0, y: 11, branch: "diplomacy",
      icon: "f-handshake", requires: ["por_neutrality_pact"], year: 1948,
      modifiers: {"stability":0.01,"milOutput":0.01},
      text: "The nations of the Iberian peninsula take a leading role in the new council, and the ministers of Lisbon meet to discuss the new world order, with Portugal speaking with the weight of the west.",
    },
    {
      id: "por_postwar_reconstruction", name: "Postwar Reconstruction", days: 70, x: 4, y: 9, branch: "economy",
      icon: "f-factory", requires: ["por_coldwar_settlement"], year: 1946,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The ports of the coast are reopened to the trade that binds the country to the world, and the great works of the south and north are reborn under a steady flow of public capital.",
    },
    {
      id: "por_economic_liberalization", name: "Economic Liberalization", days: 70, x: 4, y: 10, branch: "economy",
      icon: "f-bank", requires: ["por_postwar_reconstruction"], year: 1947,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The national debt of the war years begins to come down, and the banks of Lisbon settle into a new confidence, opening their ledgers to a steady stream of foreign capital.",
    },
    {
      id: "por_industrial_growth", name: "Industrial Growth", days: 70, x: 4, y: 11, branch: "economy",
      icon: "f-gears", requires: ["por_economic_liberalization"], year: 1948,
      modifiers: {"ppPerDay":0.01,"civOutput":0.01},
      text: "The wartime industries are turned to the peacetime needs of the nation, and the mines and forests of the interior are reopened under modern management and a steady flow of foreign capital.",
    },
    {
      id: "por_army_modernization", name: "Army Modernization", days: 70, x: 8, y: 9, branch: "army",
      icon: "f-soldier", requires: ["por_coldwar_settlement"], year: 1946,
      modifiers: {"milOutput":0.01,"trainingTime":-0.01},
      text: "American arms and training teams arrive at the barracks, and the army is equipped with modern rifles and jeeps, replacing the war-worn weapons of the long campaign against the occupier.",
    },
    {
      id: "por_nato_membership", name: "The North Atlantic Pact", days: 70, x: 8, y: 10, branch: "military",
      icon: "f-flag", requires: ["por_army_modernization"], excludes: ["por_neutrality_pact"], year: 1947,
      modifiers: {"milBuild":0.01,"stability":0.01},
      text: "Portugal joins the new North Atlantic defence arrangement as a founding member, and the fleets and airfields of the country are opened to the combined defence of the western sea, binding Portugal to the alliance of the west.",
    },
    {
      id: "por_nato_commitment", name: "The NATO Commitment", days: 70, x: 8, y: 11, branch: "army",
      icon: "f-soldier", requires: ["por_nato_membership"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The army commits one of its best divisions to the United Nations and to the alliance in the west, and the soldiers of Portugal fight alongside their western neighbours, earning a place at the table of the great powers.",
    },
    {
      id: "por_merchant_fleet_rebuild", name: "The Merchant Fleet", days: 70, x: 12, y: 9, branch: "navy",
      icon: "f-ship", requires: ["por_coldwar_settlement"], year: 1946,
      modifiers: {"civOutput":0.01,"ppPerDay":0.01},
      text: "The merchant ships that carried the war supplies resume their regular service in the Atlantic, and the new ports of the country are opened to the trade that binds the coast to the world.",
    },
    {
      id: "por_navy_rebuild", name: "The Navy Rebuild", days: 70, x: 12, y: 10, branch: "navy",
      icon: "f-ship", requires: ["por_merchant_fleet_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The ships that guarded the coast in the war years are refitted in the yards of Lisbon, and a new fleet of modern frigates and destroyers is laid down for the long peace that follows.",
    },
    {
      id: "por_azores_garrison", name: "The Azores Garrison", days: 70, x: 12, y: 11, branch: "navy",
      icon: "f-anchor", requires: ["por_navy_rebuild"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "A permanent garrison is established in the Azores, so that the new ships can be anywhere in the hour and the radar of the country is never left without an eye over the Atlantic.",
    },
    {
      id: "por_azores_base", name: "The Azores Base", days: 70, x: 16, y: 9, branch: "diplomacy",
      icon: "f-anchor", requires: ["por_coldwar_settlement"], year: 1946,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The United States requests and is granted a base in the Azores, and the islands become the southern anchor of the western alliance, holding the line between the Atlantic and the world.",
    },
    {
      id: "por_colonial_reform", name: "The Colonial Reform", days: 70, x: 16, y: 10, branch: "diplomacy",
      icon: "f-map", requires: ["por_azores_base"], year: 1948,
      modifiers: {"stability":0.01,"ppPerDay":0.01},
      text: "The colonies of the west and of the north are given new governors and new roads, and the trade of the empire is reopened to the commerce of the new world order.",
    },
    {
      id: "por_colonial_defence", name: "The Colonial Defence", days: 70, x: 16, y: 11, branch: "military",
      icon: "f-fort", requires: ["por_colonial_reform"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "The garrisons of the colonies are modernised, and the forts of the west and the north are rebuilt to hold the line against any threat that would come from the long way round.",
    },
      {
      id: "por_plano_de_fomento", name: "First Development Plan", days: 70, x: 5, y: 9, branch: "economy",
      icon: "f-factory", requires: ["por_postwar_reconstruction"], year: 1947,
      modifiers: {"civOutput":0.01,"civBuild":0.01},
      text: "State-directed multi-year capital plans modernize basic industries, electrical grids, and communication lines.",
    },
    {
      id: "por_cavez_hydroelectric", name: "Zêzere Hydroelectric Dams", days: 70, x: 5, y: 10, branch: "economy",
      icon: "f-water", requires: ["por_plano_de_fomento"], year: 1948,
      modifiers: {"civOutput":0.01,"civBuild":0.01},
      text: "Castelo do Bode dam construction generates abundant electricity, curbing expensive foreign coal reliance.",
    },
    {
      id: "por_cuf_chemical_complex", name: "CUF Barreiro Industrial Park", days: 70, x: 5, y: 11, branch: "economy",
      icon: "f-factory", requires: ["por_cavez_hydroelectric"], year: 1949,
      modifiers: {"civOutput":0.01,"milBuild":0.01},
      text: "Chemical and metallurgical production expands on the south Tagus bank, supplying fertilizers, textiles, and munitions.",
    },
    {
      id: "por_santa_margarida_camp", name: "Santa Margarida Military Camp", days: 70, x: 9, y: 9, branch: "army",
      icon: "f-soldier", requires: ["por_army_modernization"], year: 1947,
      modifiers: {"milBuild":0.01,"trainingTime":-0.01},
      text: "A large all-arms maneuver ground trains division-sized formations in mechanized combined-arms doctrine.",
    },
    {
      id: "por_us_military_assistance", name: "Mutual Defence Assistance Pact", days: 70, x: 9, y: 10, branch: "army",
      icon: "f-handshake", requires: ["por_santa_margarida_camp"], year: 1948,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "American military aid transfers modern artillery, jeeps, and communication gear to the metropolitan army.",
    },
    {
      id: "por_overseas_garrisons", name: "Overseas Troop Rotations", days: 70, x: 9, y: 11, branch: "army",
      icon: "f-fort", requires: ["por_us_military_assistance"], year: 1949,
      modifiers: {"milBuild":0.01,"stability":0.01},
      text: "Regular troop rotations across Angola and Mozambique ensure preparedness and imperial territorial sovereignty.",
    },
    {
      id: "por_lajes_field_agreement", name: "Lajes Field Base Agreement", days: 70, x: 17, y: 9, branch: "diplomacy",
      icon: "f-airplane", requires: ["por_azores_base"], year: 1947,
      modifiers: {"ppPerDay":0.01,"milBuild":0.01},
      text: "Long-term lease agreements with western allies bring infrastructure investments and diplomatic backing.",
    },
    {
      id: "por_fap_formation", name: "Força Aérea Portuguesa", days: 70, x: 17, y: 10, branch: "air",
      icon: "f-airplane", requires: ["por_lajes_field_agreement"], year: 1948,
      modifiers: {"milOutput":0.01,"milBuild":0.01},
      text: "Unifying army and naval aviation creates an independent air force equipped with modern fighters and transports.",
    },
    {
      id: "por_viana_do_castelo_yards", name: "Viana do Castelo Shipyards", days: 70, x: 13, y: 9, branch: "navy",
      icon: "f-anchor", requires: ["por_merchant_fleet_rebuild"], year: 1948,
      modifiers: {"milBuild":0.01,"civOutput":0.01},
      text: "Northern Atlantic coastal yards build fishing trawlers, cargo vessels, and patrol hulls for the maritime empire.",
    },
    {
      id: "por_oceanic_escort_command", name: "Atlantic Escort Flotillas", days: 70, x: 13, y: 10, branch: "navy",
      icon: "f-ship", requires: ["por_viana_do_castelo_yards"], year: 1949,
      modifiers: {"milBuild":0.01,"milOutput":0.01},
      text: "Modernized frigate squadrons establish permanent oceanic convoy escort and anti-submarine sea control.",
    },
    {"id": "por_political_crossroads", "name": "Salazar's Portugal in 1936", "days": 35, "x": 22, "y": 1, "branch": "political", "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Salazar's Estado Novo rules under the 1933 constitution as civil war breaks out in Spain; officers, exiles and radicals weigh other paths.", "icon": "f-flag"},
    {"id": "por_estado_first", "name": "The União Nacional Holds", "days": 35, "x": 19, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["por_political_crossroads"], "excludes": ["por_fasc_first", "por_dem_first", "por_comm_first"], "year": 1937, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "The single party União Nacional and the corporative state consolidate, keeping Portugal aligned with neither camp while Spain burns next door.", "icon": "f-flag", "actions": [{"type": "event", "target": "self", "event": "por_ev_spanish_war"}]},
    {"id": "por_estado_second", "name": "The Portuguese Legion", "days": 35, "x": 18, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["por_estado_first"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "The Portuguese Legion, a state militia founded in 1936, is expanded to guard the regime at home while volunteers aid Nationalist Spain.", "icon": "f-star", "actions": [{"type": "event", "target": "self", "event": "por_ev_bomb_attempt"}]},
    {"id": "por_estado_third", "name": "The Corporative State Deepens", "days": 35, "x": 19, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["por_estado_second"], "year": 1939, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Corporative institutions deepen the Estado Novo, keeping Portugal stable, unaligned and focused on its colonies.", "icon": "f-crown"},
    {"id": "por_estado_final", "name": "The Iberian Pact", "days": 70, "x": 18, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["por_estado_third"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"ideology": "nonaligned", "spirit": {"id": "por_estado_spirit", "name": "Estado Novo Spirit", "text": "Portugal keeps itself formally unaligned while drawing closer to the Nationalist camp.", "modifiers": {"stability": 0.03}}}, "text": "Portugal signs the 1939 Iberian Pact with Franco's Spain, deepening ties with the Nationalist camp while remaining formally unaligned.", "icon": "f-flag"},
    {"id": "por_fasc_first", "name": "The Blue Shirts Return", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "fascist", "requires": ["por_political_crossroads"], "excludes": ["por_estado_first", "por_dem_first", "por_comm_first"], "year": 1937, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "National Syndicalists of Francisco Rolão Preto, banned in 1934, seek a mass fascist movement while the Legion radicals watch from within.", "icon": "f-fist", "actions": [{"type": "event", "target": "self", "event": "por_ev_preto_return"}]},
    {"id": "por_fasc_second", "name": "Legion Radicals", "days": 35, "x": 21, "y": 3, "branch": "political", "path": "fascist", "requires": ["por_fasc_first"], "year": 1938, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "Radicals of the Portuguese Legion push for a mass fascist movement inside the army and party structures.", "icon": "f-fist"},
    {"id": "por_fasc_third", "name": "A National Syndicalist Party", "days": 35, "x": 20, "y": 4, "branch": "political", "path": "fascist", "requires": ["por_fasc_second"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"civ": 1}, "text": "A national syndicalist party organizes workers and youth, replacing Salazar's corporative state with a mass fascist movement.", "icon": "f-fist"},
    {"id": "por_fasc_final", "name": "The Fascist State", "days": 70, "x": 21, "y": 5, "branch": "political", "path": "fascist", "requires": ["por_fasc_third"], "year": 1939, "modifiers": {"milOutput": 0.04}, "reward": {"ideology": "fascist", "spirit": {"id": "por_fasc_spirit", "name": "Blue Shirt Spirit", "text": "A mass national-syndicalist movement takes over, replacing cautious corporative rule with a fascist state.", "modifiers": {"milOutput": 0.04}}}, "text": "A mass national-syndicalist movement takes power in Portugal, replacing Salazar's cautious corporative state with a fascist regime.", "icon": "f-fist"},
    {"id": "por_dem_first", "name": "The Republicans Return", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "democratic", "requires": ["por_political_crossroads"], "excludes": ["por_estado_first", "por_fasc_first", "por_comm_first"], "year": 1937, "modifiers": {"stability": 0.03}, "reward": {"civ": 1}, "text": "The republican opposition of the First Republic, exiles and liberal officers, organize in secret to restore free elections and a parliament.", "icon": "f-ballot", "actions": [{"type": "event", "target": "self", "event": "por_ev_republican_rising"}]},
    {"id": "por_dem_second", "name": "Liberal Officers Organize", "days": 35, "x": 24, "y": 3, "branch": "political", "path": "democratic", "requires": ["por_dem_first"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Liberal officers and republican exiles build a coalition of parties and trade unions calling for elections.", "icon": "f-ballot"},
    {"id": "por_dem_third", "name": "The Electoral Platform", "days": 35, "x": 23, "y": 4, "branch": "political", "path": "democratic", "requires": ["por_dem_second"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "A broad electoral platform is drafted for the republican opposition, uniting exiles, officers and civilians behind free elections.", "icon": "f-ballot"},
    {"id": "por_dem_final", "name": "Free Elections", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "democratic", "requires": ["por_dem_third"], "year": 1939, "modifiers": {"stability": 0.04}, "reward": {"ideology": "democratic", "spirit": {"id": "por_dem_spirit", "name": "Liberal Spirit", "text": "Free elections return a parliament and democratic rule, closing the Estado Novo chapter.", "modifiers": {"stability": 0.04}}}, "text": "Free elections are held and a parliament restored, ending the Estado Novo and returning Portugal to democratic rule.", "icon": "f-ballot"},
    {"id": "por_comm_first", "name": "After the Sailors' Revolt", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "communist", "requires": ["por_political_crossroads"], "excludes": ["por_estado_first", "por_fasc_first", "por_dem_first"], "year": 1937, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "The underground Communist Party rebuilds after the failed revolt of the sailors on the Tagus warships in September 1936.", "icon": "f-fist"},
    {"id": "por_comm_second", "name": "Surviving Tarrafal", "days": 35, "x": 26, "y": 3, "branch": "political", "path": "communist", "requires": ["por_comm_first"], "year": 1938, "modifiers": {"ppPerDay": 0.02}, "reward": {"civ": 1}, "text": "Communists held in the Tarrafal camp in Cape Verde, opened in 1936, keep the party's organisation alive while cells work on in the ports.", "icon": "f-eye", "actions": [{"type": "event", "target": "self", "event": "por_ev_tarrafal_prisoners"}]},
    {"id": "por_comm_third", "name": "The Underground Party", "days": 35, "x": 25, "y": 4, "branch": "political", "path": "communist", "requires": ["por_comm_second"], "year": 1939, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "The underground Communist Party organizes strikes and cells, preparing a working-class offensive against the Estado Novo.", "icon": "f-fist"},
    {"id": "por_comm_final", "name": "A Communist Portugal", "days": 70, "x": 26, "y": 5, "branch": "political", "path": "communist", "requires": ["por_comm_third"], "year": 1939, "modifiers": {"ppPerDay": 0.04}, "reward": {"ideology": "communist", "spirit": {"id": "por_comm_spirit", "name": "Workers' Spirit", "text": "A communist movement takes power, ending the Estado Novo and reorganizing the country on a workers' basis.", "modifiers": {"ppPerDay": 0.04}}}, "text": "A communist movement takes power in Portugal, ending the Estado Novo and reorganizing the country on a workers' basis.", "icon": "f-star"},
    {"id": "por_ind_port", "name": "The Port of Lisbon", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["por_neutrality"], "year": 1936, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "The port of Lisbon is modernized, improving imports and exports for the country and its colonies.", "icon": "f-ship"},
    {"id": "por_ind_tungsten", "name": "The Panasqueira Wolfram Mines", "days": 35, "x": 29, "y": 2, "branch": "industry", "requires": ["por_ind_port"], "year": 1937, "modifiers": {"milOutput": 0.02}, "reward": {"mil": 1}, "text": "The wolfram (tungsten) mines at Panasqueira expand, a strategic metal both warring camps will compete to buy.", "icon": "f-gears", "actions": [{"type": "event", "target": "self", "event": "por_ev_wolfram_bids"}]},
    {"id": "por_ind_roads", "name": "The National Roads Plan", "days": 35, "x": 28, "y": 3, "branch": "industry", "requires": ["por_ind_tungsten"], "year": 1938, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "A national road plan links the coastal cities and interior, improving transport and military logistics.", "icon": "f-rail"},
    {"id": "por_ind_textiles", "name": "The Textile Mills of Porto and Covilhã", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["por_ind_roads"], "year": 1939, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 2}, "text": "Textile mills in Porto and Covilhã expand, boosting domestic industry and exports.", "icon": "f-factory"},
    {"id": "por_ind_alfeite", "name": "The Alfeite Naval Arsenal", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["por_ind_textiles"], "year": 1940, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "The Alfeite naval arsenal is expanded, repairing and building ships for the fleet.", "icon": "f-ship"},
    {"id": "por_ind_braco", "name": "The Braço de Prata Arms Factory", "days": 35, "x": 29, "y": 6, "branch": "industry", "requires": ["por_ind_alfeite"], "year": 1940, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "The Braço de Prata arms factory expands, producing weapons and ammunition for the military.", "icon": "f-gears"},
    {"id": "por_ind_cement", "name": "Cement and Hydroelectric Works", "days": 70, "x": 28, "y": 7, "branch": "industry", "requires": ["por_ind_braco"], "year": 1941, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "Cement plants and hydroelectric works are built, improving energy and construction capacity.", "icon": "f-factory"},
    {"id": "por_ind_navy", "name": "The Colonial Merchant Navy", "days": 70, "x": 29, "y": 8, "branch": "industry", "requires": ["por_ind_cement"], "year": 1941, "modifiers": {"milBuild": 0.02}, "reward": {"mil": 1, "infra": 1}, "text": "A merchant navy for the colonies in Angola and Mozambique is built, improving colonial trade and defense.", "icon": "f-ship"}
  ],
};
