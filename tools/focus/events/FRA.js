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
];
