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
  {"id": "hun_ev_gyor_programme", "title": "A billion pengő for rearmament", "receiver": "HUN", "picture": "f-factory", "text": "In March 1938 the Darányi government unveils a rearmament and investment programme of one billion pengő, announced at Győr. The cabinet must decide whether to launch the full programme or a smaller one.", "options": [{"text": "Launch the full billion-pengő programme", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "A smaller programme to protect the budget", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "hun_ev_szalasi", "title": "The Arrow Cross surges", "receiver": "HUN", "picture": "f-fist", "text": "Horthy watches Ferenc Szálasi's Arrow Cross movement grow fast among workers and the young in Hungary. The Regent must decide how to respond.", "options": [{"text": "Put Szálasi on trial and in prison", "ai": 70, "modifiers": {"ppPerDay": 0.03, "stability": -0.03}}, {"text": "Tolerate the movement to win supporters", "ai": 30, "modifiers": {"stability": 0.04}}]},
  {"id": "hun_ev_vienna_arbitration", "title": "Arbitration over Transylvania", "receiver": "HUN", "picture": "f-map", "text": "Pál Teleki's government demands Transylvania back from Romania. Germany and Italy offer to arbitrate the dispute. The cabinet must decide whether to accept.", "options": [{"text": "Accept Axis arbitration for Northern Transylvania", "ai": 70, "modifiers": {"ppPerDay": 0.04}}, {"text": "Prepare to fight Romania for all of it", "ai": 30, "modifiers": {"milOutput": 0.04, "stability": -0.03}}]},
  {"id": "hun_ev_yugoslav_attack", "title": "Join the Yugoslav attack?", "receiver": "HUN", "picture": "f-handshake", "text": "Hungary signed a treaty of eternal friendship with Yugoslavia in December 1940. Now Germany asks it to join the attack on Yugoslavia; Prime Minister Teleki takes his own life in protest. The government must decide.", "options": [{"text": "Join the attack and take the Délvidék", "ai": 70, "modifiers": {"milOutput": 0.04, "stability": -0.03}}, {"text": "Stand aside and honour the treaty", "ai": 30, "modifiers": {"stability": 0.04}}]},
  {"id": "hun_ev_kassa_bombing", "title": "Kassa bombed, Soviets blamed", "receiver": "HUN", "picture": "f-plane", "text": "On 26 June 1941 unidentified aircraft bomb the city of Kassa. The Bárdossy government blames the Soviet Union. It must decide whether to declare war at once.", "options": [{"text": "Declare war on the USSR at once", "ai": 70, "modifiers": {"milOutput": 0.04, "stability": -0.03}}, {"text": "Investigate before acting", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "hun_ev_toldi_licence", "title": "Orders for the Toldi", "receiver": "HUN", "picture": "f-gears", "text": "The war ministry weighs building the Swedish Landsverk L-60 light tank under licence as the Toldi, or waiting for a medium tank of its own.", "options": [{"text": "Build the Toldi under licence", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Wait and design a medium tank", "ai": 30, "modifiers": {"researchSpeed": 0.035}}]},
  {"id": "hun_ev_gyor_programme", "title": "The Győr Programme", "receiver": "HUN", "picture": "f-gears", "text": "March 1938. In a speech at Győr, Prime Minister Kálmán Darányi can announce a five-year programme of one billion pengő for the army and industry, paid by a capital levy, though the peace treaty still limits Hungary's army. Or he can keep to the treaty limits.", "options": [{"text": "Announce the programme", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Keep to the treaty limits", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "hun_ev_bled_agreement", "title": "The Bled Terms", "receiver": "HUN", "picture": "f-plane", "text": "August 1938. At Bled, the Little Entente of Czechoslovakia, Romania and Yugoslavia offers to recognise Hungary's right to rearm, in return for a promise that Hungary will not use force against them. The Imrédy government can accept and rearm openly, or refuse and keep its claims free.", "options": [{"text": "Accept the Bled terms", "ai": 70, "modifiers": {"manpowerRate": 0.004}}, {"text": "Refuse and keep its claims free", "ai": 30, "modifiers": {"ppPerDay": 0.05}}]},
  {"id": "hun_ev_tripartite", "title": "An Invitation to the Pact", "receiver": "HUN", "picture": "f-handshake", "text": "November 1940. Germany, Italy and Japan invite Hungary to join their Tripartite Pact. Prime Minister Pál Teleki can sign in Vienna, binding Hungary to the Axis that has given it back land in the two Vienna Awards, or stay outside the pact.", "options": [{"text": "Sign the pact", "ai": 70, "modifiers": {"milOutput": 0.03}}, {"text": "Stay outside the pact", "ai": 30, "modifiers": {"stability": 0.03}}]},
];
