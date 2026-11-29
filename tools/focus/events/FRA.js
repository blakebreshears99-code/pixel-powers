'use strict';

module.exports = [
  {
    id: "fra_ev_matignon", title: "Negotiations run past midnight", receiver: "FRA", picture: "f-handshake",
    text: "The employers are ready to sign the pay package. Union delegates want immediate enforcement while several deputies ask for phased deadlines to keep the smaller plants open.",
    options: [
      { text: "Enforce the settlement at once", ai: 65, modifiers: { stability: 0.045 } },
      { text: "Phase in enforcement at small plants", ai: 35, modifiers: { civOutput: 0.04 } },
    ],
  },
  {
    id: "fra_ev_nonintervention", title: "The border prefect requests orders", receiver: "FRA", picture: "f-dove",
    text: "The prefect reports relief convoys waiting at the Spanish frontier. Cabinet must decide how much civilian trade the border posts will let through.",
    options: [
      { text: "Allow civilian relief convoys", ai: 70, modifiers: { stability: 0.035 } },
      { text: "Keep all convoys at the frontier", ai: 30, modifiers: { ppPerDay: 0.04 } },
    ],
  },
  {
    id: "fra_ev_prague_envoy", title: "Prague prepares its case for Paris", receiver: "CZE", picture: "f-shield",
    text: "A French invitation gives Prague a chance to present its case before the crisis deepens. The cabinet can commit to defending its existing border or authorise the envoy to offer concessions.",
    options: [
      { text: "Insist on the existing border", ai: 65, modifiers: { milOutput: 0.04 } },
      { text: "Authorise offers at the conference", ai: 35, modifiers: { ppPerDay: 0.04 } },
    ],
  },
  {
    id: "fra_ev_belgium", title: "Brussels reads the Western Charter", receiver: "BEL", picture: "f-handshake",
    text: "Paris has offered a place in its new pact. The Belgian cabinet weighs closer coordination against its policy of independent planning.",
    options: [
      { text: "Ratify the Western Charter", ai: 60, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep military plans independent", ai: 40, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "fra_ev_netherlands", title: "The Hague gets a defence offer", receiver: "HOL", picture: "f-handshake",
    text: "The French representative offers joint staff talks and a seat in the pact. Dutch ministers ask whether participation would bring commitments beyond their borders.",
    options: [
      { text: "Join the Western Charter", ai: 55, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Restrict talks to border defence", ai: 45, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "fra_ev_soviet_mission", title: "Paris requests a Soviet mission", receiver: "SOV", picture: "f-star",
    text: "The communes ask Moscow for planners and engineers. The delegation can take a formal pledge of Soviet protection or keep its brief confined to factory visits.",
    options: [
      { text: "Send the mission with a guarantee", ai: 70, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Send an industrial delegation only", ai: 30, modifiers: { researchSpeed: 0.035 } },
    ],
  },
  {
    id: "fra_ev_spanish_communes", title: "The communes invite Madrid", receiver: "SPR", picture: "f-handshake",
    text: "The French communes offer the Spanish Republic a treaty seat. Spanish delegates debate whether joint planning would help rebuild the frontier defences.",
    options: [
      { text: "Join the Communes Pact", ai: 70, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep the defence staff independent", ai: 30, modifiers: { milOutput: 0.035 } },
    ],
  },
  {
    id: "fra_ev_free_cabinet", title: "The government needs a second seat", receiver: "FRA", picture: "f-flag",
    text: "Ministers debate whether to give overseas administrators a standing role in the cabinet. The army demands a clear chain of authority if ministries have to relocate.",
    options: [
      { text: "Delegate to the overseas governors", ai: 65, modifiers: { manpowerRate: 0.004 } },
      { text: "Keep a single civilian chain of authority", ai: 35, modifiers: { ppPerDay: 0.05 } },
    ],
  },
  {
    id: "fra_ev_lisbon_delegation", title: "Lisbon reviews the French pledge", receiver: "POR", picture: "f-shield",
    text: "The French envoy offers a guarantee and asks for consultation on shipping through the Atlantic approaches. Lisbon can make the pledge reciprocal or accept it without promising military support.",
    options: [
      { text: "Issue a reciprocal guarantee", ai: 50, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Keep to shipping talks", ai: 50, modifiers: { civOutput: 0.04 } },
    ],
  },
  {
    id: "fra_ev_rome_naval_charter", title: "Rome considers the naval charter", receiver: "ITA", picture: "f-anchor",
    text: "Paris offers Rome a seat in the new pact and shared command of escort planning. The admirals want to know whether the alliance is worth binding Italy to French defence.",
    options: [
      { text: "Ratify the Western Mediterranean Pact", ai: 55, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep the fleet under separate command", ai: 45, modifiers: { milOutput: 0.04 } },
    ],
  },
  {"id": "fra_ev_devaluation", "title": "The franc drains gold", "receiver": "FRA", "picture": "f-coin", "text": "The franc is overvalued and its gold reserves are falling. Exports suffer and foreign buyers avoid the currency. Blum's government must decide how to defend it.", "options": [{"text": "Devalue with Britain and the US", "ai": 70, "modifiers": {"civOutput": 0.04}}, {"text": "Defend the franc with controls", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "fra_ev_aircraft_nationalisation", "title": "Small firms, slow aircraft", "receiver": "FRA", "picture": "f-plane", "text": "Pierre Cot's ministry oversees aircraft firms that are small and slow. Orders would be hard to fill on time. The ministry must choose how to organize them.", "options": [{"text": "Merge into regional state firms", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Keep firms private, place orders", "ai": 30, "modifiers": {"civOutput": 0.03}}]},
  {"id": "fra_ev_de_gaulle_armour", "title": "Armoured divisions or infantry tanks", "receiver": "FRA", "picture": "f-shield", "text": "The high command debates how to use tanks. Colonel Charles de Gaulle, backed by deputy Paul Reynaud, wants a professional corps of armoured divisions. Most generals prefer tanks spread among the infantry.", "options": [{"text": "Keep tanks with the infantry", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Form armoured divisions now", "ai": 30, "modifiers": {"researchSpeed": 0.03}}]},
  {"id": "fra_ev_munich", "title": "Germany demands the Sudetenland", "receiver": "FRA", "picture": "f-handshake", "text": "Germany demands the Sudetenland. France is bound by treaty to Czechoslovakia, but Britain will not fight. Daladier must decide how to respond.", "options": [{"text": "Sign the Munich agreement", "ai": 70, "modifiers": {"stability": -0.03, "ppPerDay": 0.03}}, {"text": "Honour the alliance and mobilise", "ai": 30, "modifiers": {"milOutput": 0.04, "manpowerRate": 0.003}}]},
  {"id": "fra_ev_richelieu", "title": "Italy builds fast battleships", "receiver": "FRA", "picture": "f-flag", "text": "Italy is building fast Littorio-class battleships. The French navy weighs whether to build its own fast battleships or spend the money on destroyers and escorts.", "options": [{"text": "Build the Richelieu class", "ai": 70, "modifiers": {"researchSpeed": 0.03}}, {"text": "Spend on destroyers and escorts", "ai": 30, "modifiers": {"milOutput": 0.04}}]},
  {"id": "fra_ev_la_rocque", "title": "The right's street leagues", "receiver": "FRA", "picture": "f-fist", "text": "François de La Rocque's movement survived the June 1936 dissolution of the Croix-de-Feu. It is now a street league. The movement must decide whether to become a legal mass party.", "options": [{"text": "Become the French Social Party", "ai": 70, "modifiers": {"stability": 0.04}}, {"text": "Keep it a street league", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "fra_ev_rearmament_plan", "title": "Rearmament Credits", "receiver": "FRA", "picture": "f-factory", "text": "September 1936. Léon Blum's Popular Front government is asked by the army for a four-year rearmament programme of fourteen billion francs. It would compete with the money promised for social reforms. The cabinet can adopt the full programme, or spend on reforms first.", "options": [{"text": "Adopt the full programme", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Spend on reforms first", "ai": 30, "modifiers": {"civOutput": 0.035}}]},
  {"id": "fra_ev_cnrs", "title": "A National Centre for Science", "receiver": "FRA", "picture": "f-flask", "text": "October 1939. Following plans drawn up by Jean Zay and the physicist Jean Perrin, the government can unite the state laboratories in a National Centre for Scientific Research, or leave them to the universities and spend on the war.", "options": [{"text": "Found the National Centre", "ai": 70, "modifiers": {"researchSpeed": 0.035}}, {"text": "Leave science to the universities", "ai": 30, "modifiers": {"civOutput": 0.03}}]},
  {"id": "fra_ev_blum_pause", "title": "The Franc and Reform", "receiver": "FRA", "picture": "f-ballot", "text": "February 1937. With the franc weak and capital leaving France, Léon Blum announces a pause in his social reforms to reassure investors. The unions and the Communists object. Blum can call the pause, or press on with reforms.", "options": [{"text": "Announce the pause", "ai": 70, "modifiers": {"civOutput": 0.035}}, {"text": "Press on with reforms", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "fra_ev_forty_hours", "title": "The forty-hour week", "receiver": "FRA", "picture": "f-ballot", "text": "June 1936. Léon Blum's Popular Front government asks parliament for a forty-hour working week without loss of pay. Employers and the army warn that it will slow arms production. Parliament can pass the law or keep longer hours.", "options": [{"text": "Pass the forty-hour week", "ai": 70, "modifiers": {"stability": 0.04}}, {"text": "Keep longer hours", "ai": 30, "modifiers": {"milOutput": 0.03}}]},
  {"id": "fra_ev_paid_holidays", "title": "Paid holidays", "receiver": "FRA", "picture": "f-house", "text": "June 1936. The Popular Front grants every worker two weeks of paid holiday a year, and Léo Lagrange offers cheap railway tickets to the seaside and the mountains. Employers say the cost is too high. The government can grant the holidays or delay them.", "options": [{"text": "Grant the paid holidays", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Delay the holidays", "ai": 30, "modifiers": {"civOutput": 0.03}}]},
  {"id": "fra_ev_resistance_council", "title": "The Resistance Council", "receiver": "FRA", "picture": "f-star", "text": "May 1943. Jean Moulin, Charles de Gaulle's envoy, brings the main resistance movements and parties together in a National Council of the Resistance, meeting in secret in Paris. Some leaders fear losing their freedom of action. They can unite under de Gaulle, or act alone.", "options": [{"text": "Unite under de Gaulle", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Act alone", "ai": 30, "modifiers": {"manpowerRate": 0.003}}]},
  {"id": "fra_ev_dautry_workers", "title": "Skilled Men in the Factories", "receiver": "FRA", "picture": "f-factory", "text": "September 1939. Raoul Dautry, the new Minister of Armament, finds the arms factories short of skilled men, called up into the army. He can have them sent back from the army to the factories, or leave them in uniform.", "options": [{"text": "Send workers back", "ai": 70, "modifiers": {"milOutput": 0.035}}, {"text": "Leave them in uniform", "ai": 30, "modifiers": {"manpowerRate": 0.003}}]},
  {"id": "fra_ev_paris_rising", "title": "The Rising in Paris", "receiver": "FRA", "picture": "f-flag", "text": "August 1944. Paris rises against the German garrison. General Dwight Eisenhower planned to bypass the city. Charles de Gaulle can press him to send General Philippe Leclerc's 2nd Armoured Division into Paris, or wait for the Allied plan.", "options": [{"text": "Send Leclerc to Paris", "ai": 70, "modifiers": {"stability": 0.04}}, {"text": "Wait for the Allied plan", "ai": 30, "modifiers": {"manpowerRate": 0.003}}]},
  {"id": "fra_ev_american_fighters", "title": "American Fighters", "receiver": "FRA", "picture": "f-plane", "text": "1938. French aircraft factories are far behind their delivery dates. Air Minister Guy La Chambre can order Curtiss fighters from the United States, paid in scarce dollars, or wait for French plants to catch up.", "options": [{"text": "Order Curtiss fighters from the United States", "ai": 70, "modifiers": {"milOutput": 0.035}}, {"text": "Wait for French plants to catch up", "ai": 30, "modifiers": {"civOutput": 0.03}}]},
  {"id": "fra_ev_non_intervention", "title": "The Spanish Request", "receiver": "FRA", "picture": "f-handshake", "text": "August 1936. Spain's Republic, at war with rebel generals, asks France for aircraft and arms. Léon Blum's Popular Front cabinet, warned by London and split at home, can propose that all powers agree not to intervene, or send the arms.", "options": [{"text": "Propose non-intervention", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Send the arms", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
];
