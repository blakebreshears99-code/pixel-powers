'use strict';

module.exports = [
  {
    id: "rom_ev_carol_evacuation", title: "Bucharest prepares the Prut evacuation", receiver: "ROM", picture: "f-rail",
    text: "The frontier administration cannot move its files, fuel reserves and civilian evacuees at once. The Crown Council must decide who gets the trains.",
    options: [
      { text: "Move civilian evacuees first", ai: 75, modifiers: { stability: 0.055 } },
      { text: "Save fuel and army stockpiles first", ai: 25, modifiers: { milOutput: 0.045 } },
    ],
  },
  {
    id: "rom_ev_oil_protocol", title: "Romania proposes an oil protocol", receiver: "GER", picture: "f-oil",
    text: "Bucharest offers priority rail deliveries in exchange for public German support for Romania’s security. Berlin can limit the arrangement to trade.",
    options: [
      { text: "Guarantee Romania and sign the protocol", ai: 65, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Agree to commercial deliveries only", ai: 35, modifiers: { civOutput: 0.045 } },
    ],
  },
  {
    id: "rom_ev_entente_railway", title: "Romania proposes an Entente rail plan", receiver: "YUG", picture: "f-rail",
    text: "Romania asks Belgrade to reserve rail capacity for frontier relief and offers a place in a restored Little Entente.",
    options: [
      { text: "Join Romania’s Little Entente", ai: 70, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Negotiate rail access alone", ai: 30, reward: { infra: 1 } },
    ],
  },
  {
    id: "rom_ev_straits_supply", title: "Romania seeks a Straits supply accord", receiver: "TUR", picture: "f-anchor",
    text: "Bucharest asks Ankara to protect Romanian commercial shipping. Ankara can keep the agreement commercial or commit to reciprocal defence.",
    options: [
      { text: "Guarantee Romania and protect the shipping", ai: 55, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Protect commercial transit only", ai: 45, modifiers: { civOutput: 0.04 } },
    ],
  },
  {
    id: "rom_ev_balkan_charter", title: "Romania invites Greece to a Balkan pact", receiver: "GRE", picture: "f-handshake",
    text: "Bucharest offers joint Black Sea and Aegean defence planning under a charter that preserves national command.",
    options: [
      { text: "Join the Balkan Neutrality Pact", ai: 60, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Maintain an independent defence policy", ai: 40, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "rom_ev_oilfield_congress", title: "Who runs the refineries?", receiver: "ROM", picture: "f-star",
    text: "Engineers agree to keep the refining lines open if the congress settles whether plant delegates or a national fuel board decides production.",
    options: [
      { text: "Authorize the refinery committees", ai: 60, modifiers: { civOutput: 0.03 } },
      { text: "Establish a national fuel board", ai: 40, modifiers: { milOutput: 0.03 } },
    ],
  },
];
