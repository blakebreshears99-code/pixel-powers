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
  {"id": "spr_ev_generalisimo", "title": "One Man for Spain", "receiver": "SPR", "picture": "f-crown", "text": "September 1936. The Nationalist generals meet near Salamanca, each leading his own army, while Germany and Italy want one man to deal with. Naming Franco gives a single command; the collective junta keeps the generals as equals, rivalries and all.", "options": [{"text": "Name Franco commander-in-chief and head of state", "ai": 70, "modifiers": {"ppPerDay": 0.04}}, {"text": "Keep the collective junta", "ai": 30, "modifiers": {"stability": 0.04}}]},
  {"id": "spr_ev_unification", "title": "One Party, Two Movements", "receiver": "SPR", "picture": "f-flag", "text": "Falange and Requetés both raise militias and quarrel over the future state. A decree can merge them into one official party under Franco, ending the quarrels but silencing both movements' own leaders; or the two can stay separate allies, keeping their volunteers enthusiastic but divided.", "options": [{"text": "Merge both into one official party under Franco", "ai": 70, "modifiers": {"ppPerDay": 0.045, "stability": -0.03}}, {"text": "Keep the two as separate allies", "ai": 30, "modifiers": {"stability": 0.04}}]},
  {"id": "spr_ev_hendaye", "title": "Hendaye", "receiver": "SPR", "picture": "f-handshake", "text": "Franco meets Hitler at Hendaye. Spain is short of food and fuel and depends on imports that pass the British blockade. Germany wants Spain to enter the war; Spain asks for Gibraltar, French Morocco and large deliveries of grain and fuel.", "options": [{"text": "Hold out and stay non-belligerent", "ai": 70, "modifiers": {"stability": 0.04}}, {"text": "Agree to enter the war", "ai": 30, "modifiers": {"ppPerDay": 0.04, "stability": -0.03}}]},
  {"id": "spr_ev_blue_division", "title": "The Blue Division", "receiver": "SPR", "picture": "f-shield", "text": "Germany invades the Soviet Union. Spain can send a division of volunteers, about 18,000 men, to fight on the Eastern Front under German command without declaring war, pleasing Berlin and the Falange but straining relations with Britain and the United States; or keep every soldier at home.", "options": [{"text": "Send the volunteer division to the Eastern Front", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Keep every soldier at home", "ai": 30, "modifiers": {"manpowerRate": 0.004}}]},
  {"id": "spr_ev_popular_army", "title": "The Popular Army", "receiver": "SPR", "picture": "f-fist", "text": "Militias raised by parties and trade unions hold the front, each with its own officers. Merging them into a regular Popular Army with ranks, discipline and commissars gives one command but angers the anarchist unions; leaving them keeps the unions' support.", "options": [{"text": "Decree the merger into a regular Popular Army", "ai": 70, "modifiers": {"milOutput": 0.045}}, {"text": "Leave the militias under party and union control", "ai": 30, "modifiers": {"manpowerRate": 0.004}}]},
  {"id": "spr_ev_moscow_gold", "title": "Gold for Moscow", "receiver": "SPR", "picture": "f-coin", "text": "Most democracies refuse to sell the Republic arms. Moscow offers tanks, aircraft and advisers for gold. Shipping most of the Bank of Spain's reserve pays for them but leaves the Republic dependent on Soviet supplies; keeping it means buying what it can elsewhere.", "options": [{"text": "Ship most of the gold reserve to Moscow", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Keep the reserve in Spain and buy elsewhere", "ai": 30, "modifiers": {"civOutput": 0.03}}]},
  {"id": "spr_ev_basque_statute", "title": "The Basque Statute", "receiver": "SPR", "picture": "f-ballot", "text": "The Basque Nationalist Party is Catholic and conservative but loyal to the Republic. A statute of autonomy would make José Antonio Aguirre head of a Basque government running Bilbao's industry for the war; postponing it keeps Madrid in control but risks Basque support.", "options": [{"text": "Approve the Basque statute of autonomy", "ai": 70, "modifiers": {"stability": 0.04}}, {"text": "Postpone autonomy until the war is won", "ai": 30, "modifiers": {"ppPerDay": 0.035, "stability": -0.03}}]},
];
