'use strict';

module.exports = [
  {
    id: "hun_ev_vienna_review", title: "Budapest reviews the Vienna Award", receiver: "HUN", picture: "f-map",
    text: "The ministers must decide whether to seek external arbitration over the disputed frontier or reserve their leverage for direct minority talks.",
    options: [
      { text: "Prepare a case for arbitration", ai: 70, modifiers: { ppPerDay: 0.05 } },
      { text: "Prioritize bilateral minority rights", ai: 30, modifiers: { stability: 0.05 } },
    ],
  },
  {
    id: "hun_ev_regency_debate", title: "The Diet debates the Crown", receiver: "HUN", picture: "f-crown",
    text: "Legitimists want to restore a crowned monarch. Representatives from the counties demand that any sovereign first swear to uphold the legislature.",
    options: [
      { text: "Require a constitutional oath", ai: 65, modifiers: { stability: 0.045 } },
      { text: "Give the Crown wider appointment powers", ai: 35, modifiers: { ppPerDay: 0.05 } },
    ],
  },
  {
    id: "hun_ev_transylvania", title: "Budapest proposes minority talks", receiver: "ROM", picture: "f-handshake",
    text: "Hungary proposes supervision of schools and language rights on both sides of the frontier. Bucharest can add a mutual pledge of defence.",
    options: [
      { text: "Agree to safeguards and guarantee Hungary", ai: 55, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Discuss minority rights without a guarantee", ai: 45, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "hun_ev_danube", title: "Hungary invites Yugoslavia to a Danube pact", receiver: "YUG", picture: "f-handshake",
    text: "Budapest offers Belgrade an equal seat in a new Danube alliance. The draft also leaves open an agreement confined to river trade.",
    options: [
      { text: "Join the Danube Confederation", ai: 55, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Sign a river trade agreement only", ai: 45, modifiers: { civOutput: 0.04 } },
    ],
  },
  {
    id: "hun_ev_austrian_trade", title: "Budapest proposes a customs accord", receiver: "AUS", picture: "f-coin",
    text: "Hungary asks Vienna to reduce grain duties and coordinate Danube freight tariffs. Vienna can reserve its defence commitments.",
    options: [
      { text: "Approve the customs accord", ai: 70, modifiers: { civOutput: 0.045 } },
      { text: "Limit the talks to freight tariffs", ai: 30, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "hun_ev_csepel_council", title: "The first day at Csepel", receiver: "HUN", picture: "f-star",
    text: "The metalworkers want to elect plant directors, while the cabinet asks for central quotas to keep orders and wages flowing.",
    options: [
      { text: "Elect the plant directors", ai: 60, modifiers: { civOutput: 0.03 } },
      { text: "Publish the central quotas", ai: 40, modifiers: { milOutput: 0.03 } },
    ],
  },
];
