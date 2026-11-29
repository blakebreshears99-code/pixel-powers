'use strict';

module.exports = [
  {
    id: "cze_ev_munich_cabinet", title: "Prague debates the Munich settlement", receiver: "CZE", picture: "f-map",
    text: "Prague’s ministers prepare for the conference without a seat at the table. The army wants authority to mobilize while relief officials need trains for civilians.",
    options: [
      { text: "Reserve the trains for civilian evacuation", ai: 60, reward: { infra: 1 } },
      { text: "Put frontier garrisons on alert", ai: 40, modifiers: { milOutput: 0.06 } },
    ],
  },
  {
    id: "cze_ev_munich_terms", title: "Prague accepts the Munich settlement", receiver: "GER", picture: "f-dove",
    text: "Prague accepts the conference terms and seeks time to withdraw its garrisons. Berlin must decide whether to allow an orderly withdrawal.",
    options: [
      { text: "Respect the withdrawal timetable", ai: 75, modifiers: { stability: 0.035 } },
      { text: "Demand immediate evacuation", ai: 25, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "cze_ev_munich_stand", title: "Prague refuses an imposed settlement", receiver: "GER", picture: "f-fort",
    text: "Prague will keep its garrisons in place unless it can negotiate directly. Berlin must decide whether to accept talks or enforce its demands by force.",
    options: [
      { text: "Open direct negotiations", ai: 45, modifiers: { stability: 0.035 } },
      { text: "Order Germany to invade Czechoslovakia", ai: 55, actions: [{ type: "war", target: "FROM" }] },
    ],
  },
  {
    id: "cze_ev_entente", title: "Prague proposes a Little Entente charter", receiver: "ROM", picture: "f-handshake",
    text: "Prague asks Romania to renew the Little Entente as a standing defensive alliance with an equal vote for each partner.",
    options: [
      { text: "Join the renewed Little Entente", ai: 75, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep the existing bilateral contacts", ai: 25, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "cze_ev_slovak_charter", title: "Delegates consider a Slovak charter", receiver: "CZE", picture: "f-ballot",
    text: "Slovak delegates ask for control of education and a separate budget. The convention can accept both provisions or retain a common treasury.",
    options: [
      { text: "Accept a separate Slovak budget", ai: 60, modifiers: { stability: 0.05 } },
      { text: "Retain the common treasury", ai: 40, modifiers: { civOutput: 0.04 } },
    ],
  },
  {
    id: "cze_ev_prague_mission", title: "Prague seeks a border understanding", receiver: "POL", picture: "f-shield",
    text: "Prague offers joint inspection of the Teschen railway. It requests a guarantee in case the German frontier dispute widens.",
    options: [
      { text: "Settle transit and guarantee Prague", ai: 55, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Settle railway access alone", ai: 45, reward: { infra: 1 } },
    ],
  },
  {
    id: "cze_ev_national_directorate", title: "Emergency powers reach the mills", receiver: "CZE", picture: "f-fist",
    text: "The directorate must choose whether industrial orders will come from army procurement officers or from party-appointed syndicates.",
    options: [
      { text: "Let the army set production quotas", ai: 60, modifiers: { milOutput: 0.03 } },
      { text: "Charter the industrial syndicates", ai: 40, modifiers: { civOutput: 0.03 } },
    ],
  },
  {
    id: "cze_ev_works_congress", title: "The first works mandate", receiver: "CZE", picture: "f-star",
    text: "The Prague delegates must decide whether to place the heavy works under a national trust or leave them to elected shop committees.",
    options: [
      { text: "Set up a national works trust", ai: 60, modifiers: { milOutput: 0.03 } },
      { text: "Recognize the shop committees", ai: 40, modifiers: { civOutput: 0.03 } },
    ],
  },
  {
    id: "cze_ev_frontier_caretakers", title: "A mandate without parties", receiver: "CZE", picture: "f-shield",
    text: "The caretaker cabinet asks the assembly for border funds, but the regions demand a role in supervising expenditure.",
    options: [
      { text: "Seat regional budget delegates", ai: 60, modifiers: { stability: 0.03 } },
      { text: "Let the defence staff direct the funds", ai: 40, modifiers: { milOutput: 0.03 } },
    ],
  },
  {"id": "cze_ev_border_forts", "title": "The Border Forts", "receiver": "CZE", "picture": "f-fort", "text": "1936. The Czechoslovak army begins a line of concrete forts along the German border, modelled on France's Maginot Line. The forts will take years and much of the defence budget. The general staff can build them, or spend the money on aircraft and tanks.", "options": [{"text": "Build the concrete forts", "ai": 70, "modifiers": {"milOutput": 0.035}}, {"text": "Spend the money on aircraft and tanks", "ai": 30, "modifiers": {"researchSpeed": 0.03}}]},
  {"id": "cze_ev_soviet_bomber_licence", "title": "The Licensed Bomber", "receiver": "CZE", "picture": "f-bomber", "text": "1937. Under the new alliance with Moscow, Czechoslovakia can build the Soviet SB bomber under licence at the Avia works. Czech designers want time to finish a bomber of their own. Prague can take the licence, or wait for a Czech design.", "options": [{"text": "Take the Soviet licence", "ai": 70, "modifiers": {"milOutput": 0.035}}, {"text": "Wait for a Czech design", "ai": 30, "modifiers": {"researchSpeed": 0.03}}]},
  {"id": "cze_ev_may_crisis", "title": "The May Crisis", "receiver": "CZE", "picture": "f-soldier", "text": "May 1938. Reports of German troops moving toward the border reach Prague. President Edvard Beneš and Milan Hodža's government can call up a class of reservists and specialists to man the frontier forts, or avoid a step Berlin may call provocation.", "options": [{"text": "Call up the reserves", "ai": 70, "modifiers": {"manpowerRate": 0.004}}, {"text": "Avoid the step", "ai": 30, "modifiers": {"stability": 0.03}}]},
];
