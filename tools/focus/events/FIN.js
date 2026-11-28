'use strict';

module.exports = [
  {
    id: "fin_ev_isthmus_cabinet", title: "Helsinki prepares for the Winter War", receiver: "FIN", picture: "f-fort",
    text: "The army needs trains for both civilians and reservists on the isthmus. Ministers must settle transport priorities before the frontier situation worsens.",
    options: [
      { text: "Give the frontier reserves priority", ai: 70, modifiers: { milOutput: 0.055 } },
      { text: "Set trains aside for civilian evacuation", ai: 30, modifiers: { stability: 0.05 } },
    ],
  },
  {
    id: "fin_ev_karelia_standstill", title: "Finland rejects a forced border change", receiver: "SOV", picture: "f-map",
    text: "Helsinki will keep its garrisons and invites neutral observers to inspect the frontier. Moscow can accept the standstill or try to impose its demands by force.",
    options: [
      { text: "Order the Soviet army into Finland", ai: 70, actions: [{ type: "war", target: "FROM" }] },
      { text: "Accept a standstill with observers", ai: 30, modifiers: { stability: 0.035 } },
    ],
  },
  {
    id: "fin_ev_border_terms", title: "Helsinki offers new border talks", receiver: "SOV", picture: "f-dove",
    text: "Finland offers a bilateral border commission and a suspension of hostilities. The proposal leaves the final frontier to negotiation.",
    options: [
      { text: "Accept a ceasefire and open negotiations", ai: 45, actions: [{ type: "peace", target: "FROM" }] },
      { text: "Reject the proposed ceasefire", ai: 55, modifiers: { ppPerDay: 0.04 } },
    ],
  },
  {
    id: "fin_ev_stockholm_treaty", title: "Finland proposes a Nordic alliance", receiver: "SWE", picture: "f-handshake",
    text: "Helsinki proposes a Nordic pact with separate national commands and common frontier planning. Stockholm can offer a narrower guarantee.",
    options: [
      { text: "Join the Nordic Defence Pact", ai: 60, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Guarantee Finland without joining", ai: 40, actions: [{ type: "guarantee", target: "FROM" }] },
    ],
  },
  {
    id: "fin_ev_narvik_shipping", title: "Finland asks for access to Narvik", receiver: "NOR", picture: "f-rail",
    text: "Helsinki asks Norwegian port authorities to keep a route open for winter imports. Oslo can issue a guarantee or stay with a freight accord.",
    options: [
      { text: "Guarantee Finland and keep the route open", ai: 45, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Agree to civilian freight access", ai: 55, reward: { infra: 1 } },
    ],
  },
  {
    id: "fin_ev_lapua_successors", title: "The Guard and the party", receiver: "FIN", picture: "f-fist",
    text: "Civil Guard leaders want control of the border districts, but party officials insist that appointees from Helsinki command them.",
    options: [
      { text: "Let the Guard administer the districts", ai: 60, modifiers: { manpowerRate: 0.003 } },
      { text: "Send party commissioners", ai: 40, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "fin_ev_red_reconciliation", title: "The return from exile", receiver: "FIN", picture: "f-star",
    text: "Former prisoners and exiles ask for places in the cabinet, while newer union leaders insist that returning members stand for election.",
    options: [
      { text: "Seat delegates from the exile groups", ai: 60, modifiers: { ppPerDay: 0.035 } },
      { text: "Hold votes in every union local", ai: 40, modifiers: { stability: 0.03 } },
    ],
  },
  {
    id: "fin_ev_reserve_mandate", title: "A winter appropriation", receiver: "FIN", picture: "f-shield",
    text: "The caretaker cabinet can use its first appropriation to stock rural food stores or expand the trained reserve.",
    options: [
      { text: "Fill the communal winter stores", ai: 60, modifiers: { stability: 0.03 } },
      { text: "Fund a second reserve muster", ai: 40, modifiers: { manpowerRate: 0.003 } },
    ],
  },
  {"id": "fin_ev_moscow_peace", "title": "Moscow terms for Finland", "receiver": "FIN", "picture": "f-handshake", "text": "March 1940. The Red Army has broken the Mannerheim Line and Viipuri is under attack. Risto Ryti's government can accept Moscow's terms, giving up Viipuri and most of Karelia to save the army, or fight on and wait for promised Allied help.", "options": [{"text": "Accept Moscow's terms", "ai": 70, "modifiers": {"manpowerRate": 0.004}}, {"text": "Fight on and wait for Allied help", "ai": 30, "modifiers": {"stability": 0.03}}]},
];
