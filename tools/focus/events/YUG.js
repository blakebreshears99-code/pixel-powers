'use strict';

module.exports = [
  {
    id: "yug_ev_belgrade_march", title: "Belgrade weighs the Tripartite Pact", receiver: "YUG", picture: "f-ballot",
    text: "The regency warns that Berlin may close Yugoslavia’s trade routes. Officers want cabinet authority to call up the reserves if the talks fail.",
    options: [
      { text: "Prepare the reserve call-up", ai: 65, modifiers: { manpowerRate: 0.004 } },
      { text: "Concentrate on keeping trade open", ai: 35, modifiers: { civOutput: 0.045 } },
    ],
  },
  {
    id: "yug_ev_croatian_settlement", title: "The coalition bargains over Croatia", receiver: "YUG", picture: "f-map",
    text: "Croatian delegates ask for a separate administration. Other regions want the same power over schooling and public works.",
    options: [
      { text: "Extend regional autonomy to all provinces", ai: 55, reward: { rename: { name: "South Slav Federal Republic", short: "Federal Yugoslavia" } }, modifiers: { stability: 0.05 } },
      { text: "Conclude a separate Croatian agreement", ai: 45, modifiers: { ppPerDay: 0.045 } },
    ],
  },
  {
    id: "yug_ev_adriatic_planning", title: "Belgrade proposes a southern pact", receiver: "GRE", picture: "f-handshake",
    text: "Yugoslavia offers Greece joint planning for the Vardar and Aegean routes. Athens can join the alliance or settle for commercial coordination.",
    options: [
      { text: "Join the South Balkan Pact", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Coordinate railway timetables only", ai: 35, modifiers: { civOutput: 0.04 } },
    ],
  },
  {
    id: "yug_ev_danube_transit", title: "Belgrade asks for a Danube accord", receiver: "ROM", picture: "f-rail",
    text: "Belgrade asks Romania to keep Danube transit open during international crises. A Romanian guarantee would extend the agreement beyond commercial traffic.",
    options: [
      { text: "Keep transit open and guarantee Yugoslavia", ai: 65, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Agree to a commercial accord", ai: 35, reward: { infra: 1 } },
    ],
  },
  {
    id: "yug_ev_italian_frontier", title: "Yugoslavia proposes an Adriatic accord", receiver: "ITA", picture: "f-anchor",
    text: "Belgrade offers regular meetings between port authorities and asks Rome to affirm the land frontier. Rome can turn the agreement into a public guarantee.",
    options: [
      { text: "Recognize the frontier and guarantee Yugoslavia", ai: 40, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Limit the agreement to port talks", ai: 60, modifiers: { civOutput: 0.035 } },
    ],
  },
  {
    id: "yug_ev_state_renewal", title: "The Banovina appointments", receiver: "YUG", picture: "f-fist",
    text: "The new cabinet debates whether Banovina administrators should answer to party organizers or to the military districts.",
    options: [
      { text: "Give authority to party organizers", ai: 60, modifiers: { ppPerDay: 0.035 } },
      { text: "Give authority to district commanders", ai: 40, modifiers: { manpowerRate: 0.003 } },
    ],
  },
  {
    id: "yug_ev_workers_partisans", title: "A vote on the federal charter", receiver: "YUG", picture: "f-star",
    text: "Partisan delegates want a single cabinet to command the armed units, while regional councils demand autonomy in recruitment and supply.",
    options: [
      { text: "Reserve supply for the regional councils", ai: 60, modifiers: { stability: 0.03 } },
      { text: "Put the units under the federal cabinet", ai: 40, modifiers: { manpowerRate: 0.003 } },
    ],
  },
  {"id": "yug_ev_sporazum", "title": "The Banovina Agreement", "receiver": "YUG", "picture": "f-handshake", "text": "August 1939. Prime Minister Dragiša Cvetković and Croatian leader Vladko Maček have drafted an agreement creating a self-governing Banovina of Croatia, with Maček as deputy prime minister. The regency of Prince Paul can approve it, or keep central rule from Belgrade.", "options": [{"text": "Approve the Banovina agreement", "ai": 70, "modifiers": {"stability": 0.04}}, {"text": "Keep central rule from Belgrade", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "yug_ev_after_the_coup", "title": "The New Government Faces Berlin", "receiver": "YUG", "picture": "f-shield", "text": "March 1941. Officers under General Dušan Simović have overthrown the regency after it signed the Tripartite Pact, and crowds cheer in Belgrade. Simović's government can tell Berlin the pact still stands and avoid provoking Germany, or renounce it openly and mobilise.", "options": [{"text": "Tell Berlin the pact still stands", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Renounce the pact openly and mobilise", "ai": 30, "modifiers": {"manpowerRate": 0.004, "stability": -0.03}}]},
  {"id": "yug_ev_sporazum", "title": "The Croatian Question", "receiver": "YUG", "picture": "f-handshake", "text": "August 1939. Prime Minister Dragiša Cvetković and Vladko Maček, leader of the Croatian Peasant Party, can sign an agreement creating a self-governing Banovina of Croatia with its own assembly and governor. Prince Paul's regency can approve it, or keep the state centralised.", "options": [{"text": "Grant Croatian self-rule", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Keep the state centralised", "ai": 30, "modifiers": {"ppPerDay": 0.05}}]},
  {"id": "yug_ev_vienna_signing", "title": "The Vienna Invitation", "receiver": "YUG", "picture": "f-chain", "text": "March 1941. With German armies in Romania and Bulgaria, Germany presses Yugoslavia to join the Tripartite Pact, promising no troops will cross Yugoslav land. Prince Paul's government can send Cvetković to sign in Vienna, against strong feeling among officers and in Serbia, or refuse and risk invasion.", "options": [{"text": "Sign in Vienna", "ai": 70, "modifiers": {"civOutput": 0.03}}, {"text": "Refuse and risk invasion", "ai": 30, "modifiers": {"stability": 0.03}}]},
];
