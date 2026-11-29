'use strict';

module.exports = [
  {
    id: "hol_ev_invasion_cabinet", title: "The Hague prepares for a border crisis", receiver: "HOL", picture: "f-fort",
    text: "The cabinet has enough rail capacity to move either gold reserves and civil archives first or the army’s stores for the waterline positions.",
    options: [
      { text: "Move gold and archives first", ai: 45, modifiers: { stability: 0.05 } },
      { text: "Give the defensive positions priority", ai: 55, modifiers: { milOutput: 0.05 } },
    ],
  },
  {
    id: "hol_ev_indies_priorities", title: "The Hague debates Indies defence", receiver: "HOL", picture: "f-anchor",
    text: "The cabinet has resources for one immediate expansion. The colonial administration asks for naval patrols, while merchants want dispersed commercial stocks.",
    options: [
      { text: "Prioritize Indies patrols", ai: 60, modifiers: { milOutput: 0.05 } },
      { text: "Disperse commercial stocks", ai: 40, modifiers: { civOutput: 0.045 } },
    ],
  },
  {
    id: "hol_ev_low_countries", title: "The Hague offers a Low Countries pact", receiver: "BEL", picture: "f-handshake",
    text: "Dutch diplomats offer joint frontier planning and room for a Belgian command inside the proposed regional alliance.",
    options: [
      { text: "Join the Low Countries Compact", ai: 70, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Exchange civilian frontier reports only", ai: 30, modifiers: { stability: 0.035 } },
    ],
  },
  {
    id: "hol_ev_batavia", title: "Batavia considers a Pacific charter", receiver: "INS", picture: "f-ballot",
    text: "The Hague offers the Indies an equal seat on a new defensive council and discretion over its own ports. Batavia can instead ask for a purely commercial agreement.",
    options: [
      { text: "Join the Pacific Defence Compact", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Limit the agreement to port development", ai: 35, reward: { infra: 1 } },
    ],
  },
  {
    id: "hol_ev_london_refuge", title: "The Hague seeks a cabinet refuge", receiver: "ENG", picture: "f-shield",
    text: "Dutch envoys request office space and communications in Britain so their cabinet can continue to serve if the Netherlands is overrun.",
    options: [
      { text: "Offer a refuge and guarantee the Netherlands", ai: 75, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Provide diplomatic facilities alone", ai: 25, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "hol_ev_corporate_directorate", title: "A dispute at the exchanges", receiver: "HOL", picture: "f-fist",
    text: "The new rulers want binding freight rates, but shipowners would rather write the regulations themselves.",
    options: [
      { text: "Set tariffs through commissioners", ai: 60, modifiers: { ppPerDay: 0.035 } },
      { text: "Let the shipowners draft the rates", ai: 40, modifiers: { civOutput: 0.03 } },
    ],
  },
  {
    id: "hol_ev_dockworkers_congress", title: "Who opens the harbor?", receiver: "HOL", picture: "f-star",
    text: "The dock stewards demand a vote on the return to work as municipal leaders warn that food supplies are running short.",
    options: [
      { text: "Recognize the elected dock stewards", ai: 60, modifiers: { stability: 0.03 } },
      { text: "Authorize emergency food cargoes", ai: 40, modifiers: { civOutput: 0.03 } },
    ],
  },
  {
    id: "hol_ev_crown_commission", title: "Funding the water lines", receiver: "HOL", picture: "f-shield",
    text: "Provincial water boards want direct subsidies, while the army argues for a single reserve fund under the commission.",
    options: [
      { text: "Fund the water boards directly", ai: 60, modifiers: { stability: 0.03 } },
      { text: "Create a central defence fund", ai: 40, modifiers: { milOutput: 0.03 } },
    ],
  },
  {"id": "hol_ev_northeast_polder", "title": "The Dikes of the Polder", "receiver": "HOL", "picture": "f-map", "text": "1937. Engineers begin the dikes that will enclose the North-East Polder in the IJsselmeer, new farmland won from the water. The army would rather have the money for the defence lines. The cabinet must choose between the dikes and the defence.", "options": [{"text": "Build the dikes", "ai": 70, "modifiers": {"civOutput": 0.035}}, {"text": "Spend on defence", "ai": 30, "modifiers": {"milOutput": 0.03}}]},
  {"id": "hol_ev_gold_standard", "title": "The Guilder and the Franc", "receiver": "HOL", "picture": "f-coin", "text": "September 1936. Prime Minister Hendrikus Colijn can let the guilder fall after France devalues its franc, helping exports, or defend the currency's value.", "options": [{"text": "Leave the gold standard", "ai": 70, "modifiers": {"civOutput": 0.03}}, {"text": "Defend its value", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "hol_ev_to_london", "title": "The Fate of the Kingdom", "receiver": "HOL", "picture": "f-crown", "text": "May 1940. Queen Wilhelmina and the cabinet can leave for London and carry on the war from there with the fleet and the Indies, or stay and share the fate of the country.", "options": [{"text": "Go to London", "ai": 70, "modifiers": {"ppPerDay": 0.05}}, {"text": "Stay and share the fate", "ai": 30, "modifiers": {"stability": 0.03}}]},
];
