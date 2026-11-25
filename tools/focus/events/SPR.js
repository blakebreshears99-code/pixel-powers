'use strict';

module.exports = [
  {
    id: "spr_ev_burgos_settlement", title: "Burgos settles the postwar command", receiver: "SPR", picture: "f-crown",
    text: "The Nationalist authorities claim victory. Monarchist officers want a regency council while the generals want command to remain concentrated in Burgos.",
    options: [
      { text: "Consolidate the generals’ command", ai: 75, modifiers: { milOutput: 0.05 } },
      { text: "Give monarchists seats on the regency council", ai: 25, modifiers: { stability: 0.045 } },
    ],
  },
  {
    id: "spr_ev_republic_settlement", title: "The Republic addresses demobilization", receiver: "SPR", picture: "f-ballot",
    text: "The surviving republican ministries must decide whether to keep emergency industrial controls or restore local management as the fighting subsides.",
    options: [
      { text: "Restore elected civilian boards", ai: 65, modifiers: { stability: 0.05 } },
      { text: "Keep emergency production boards", ai: 35, modifiers: { milOutput: 0.045 } },
    ],
  },
  {
    id: "spr_ev_workers_congress", title: "The workers’ congress settles ownership", receiver: "SPR", picture: "f-fist",
    text: "Factory delegates want control of the plants they defended. The new government can vest ownership in local councils or put strategic plants under national management.",
    options: [
      { text: "Give workshops to the local councils", ai: 60, modifiers: { civOutput: 0.045 } },
      { text: "Put strategic plants under state management", ai: 40, modifiers: { milOutput: 0.05 } },
    ],
  },
  {
    id: "spr_ev_iberian", title: "Spain proposes an Iberian compact", receiver: "POR", picture: "f-handshake",
    text: "Lisbon receives a treaty promising separate governments and joint defence of peninsula shipping. Ministers can join or confine talks to port schedules.",
    options: [
      { text: "Join the Iberian Defence Compact", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Limit cooperation to shipping", ai: 35, modifiers: { civOutput: 0.035 } },
    ],
  },
  {
    id: "spr_ev_lisbon", title: "Spain offers a border pledge", receiver: "POR", picture: "f-dove",
    text: "Madrid offers reciprocal guarantees of sovereignty and asks Lisbon to keep the land frontier open to civilian supplies.",
    options: [
      { text: "Guarantee Spain in return", ai: 70, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Sign the civilian transit agreement only", ai: 30, reward: { infra: 1 } },
    ],
  },
  {
    id: "spr_ev_crown_mediation", title: "The terms of mediation", receiver: "SPR", picture: "f-shield",
    text: "Restorationists want an immediate oath to a regency, while provincial negotiators insist that the crown question wait until supplies are moving.",
    options: [
      { text: "Confirm a provisional regency", ai: 60, modifiers: { ppPerDay: 0.035 } },
      { text: "Defer succession talks and reopen trade", ai: 40, modifiers: { civOutput: 0.03 } },
    ],
  },
];
