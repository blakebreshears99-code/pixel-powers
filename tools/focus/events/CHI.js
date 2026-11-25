'use strict';

module.exports = [
  {
    id: "chi_ev_xian_terms", title: "Nanjing proposes the United Front", receiver: "PRC", picture: "f-handshake",
    text: "After the Xi’an negotiations, Nanjing proposes a joint front against Japan and recognizes separate Communist field commands for the duration.",
    options: [
      { text: "Join the Chinese United Front", ai: 85, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Coordinate supply under separate command", ai: 15, modifiers: { milOutput: 0.04 } },
    ],
  },
  {
    id: "chi_ev_wuhan_evacuation", title: "Wuhan prepares for evacuation", receiver: "CHI", picture: "f-factory",
    text: "Japanese advances threaten the central Yangtze. The evacuation committee must allocate scarce river transport between machine tools and training depots.",
    options: [
      { text: "Send the machinery upriver", ai: 65, modifiers: { civOutput: 0.055 } },
      { text: "Move the training depots first", ai: 35, modifiers: { manpowerRate: 0.004 } },
    ],
  },
  {
    id: "chi_ev_guangxi", title: "Guangxi considers the federation", receiver: "GXC", picture: "f-ballot",
    text: "The proposed federal charter preserves local budgets and invites Guangxi to a permanent council for common defence.",
    options: [
      { text: "Join the Chinese federation", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Limit cooperation to the railway", ai: 35, reward: { infra: 1 } },
    ],
  },
  {
    id: "chi_ev_yunnan", title: "Kunming weighs a supply agreement", receiver: "YUN", picture: "f-rail",
    text: "Nanjing asks Kunming to reserve freight space for imports from Burma. Yunnan can supplement the agreement with a defensive guarantee.",
    options: [
      { text: "Guarantee China and reserve freight space", ai: 60, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Keep the agreement commercial", ai: 40, modifiers: { civOutput: 0.04 } },
    ],
  },
  {
    id: "chi_ev_truce", title: "Nanjing proposes an armistice", receiver: "JAP", picture: "f-dove",
    text: "A civilian delegation proposes a ceasefire and negotiations over the North China railway. The Chinese proposal leaves sovereignty claims open for discussion.",
    options: [
      { text: "Accept a ceasefire with China", ai: 25, actions: [{ type: "peace", target: "FROM" }] },
      { text: "Break off negotiations", ai: 75, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "chi_ev_soviet_credit", title: "China asks Moscow for aircraft credit", receiver: "SOV", picture: "f-plane",
    text: "Chinese diplomats request credit for flying schools and aircraft. A public guarantee would signal deeper Soviet involvement.",
    options: [
      { text: "Extend the credit and guarantee China", ai: 60, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Limit support to technical advisers", ai: 40, modifiers: { researchSpeed: 0.035 } },
    ],
  },
  {
    id: "chi_ev_blue_shirt_directorate", title: "The garrisons want a say", receiver: "CHI", picture: "f-fist",
    text: "Whampoa officers back the new directorate but demand a decision on whether military commissioners can overrule party officials.",
    options: [
      { text: "Assign authority to the garrisons", ai: 60, modifiers: { milOutput: 0.03 } },
      { text: "Keep authority with party delegates", ai: 40, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "chi_ev_red_reconstruction", title: "The grain accounts open", receiver: "CHI", picture: "f-star",
    text: "Village delegates want rent reductions immediately, while urban delegates ask the congress to first rebuild the grain trade.",
    options: [
      { text: "Publish the new village rent ceilings", ai: 60, modifiers: { stability: 0.03 } },
      { text: "Reopen the grain exchanges", ai: 40, modifiers: { civOutput: 0.03 } },
    ],
  },
];
