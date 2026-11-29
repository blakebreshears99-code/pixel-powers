'use strict';

module.exports = [
  {
    id: "sov_ev_mongolia", title: "Moscow offers a defence treaty", receiver: "MON", picture: "f-handshake",
    text: "A Russian courier brings a pact that would put both armies under a common frontier plan. The cabinet asks whether its general staff will still be able to act alone.",
    options: [
      { text: "Sign the Red Defence Pact", ai: 85, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep a separate general staff", ai: 15, modifiers: { milOutput: 0.035 } },
    ],
  },
  {
    id: "sov_ev_karelia", title: "Helsinki reads the border demand", receiver: "FIN", picture: "f-map",
    text: "The Soviet note claims the Karelian Isthmus. The army asks for time to move reservists while the cabinet weighs opening talks over the frontier.",
    options: [
      { text: "Send negotiators to Moscow", ai: 55, modifiers: { ppPerDay: 0.04 } },
      { text: "Call up the frontier reserves", ai: 45, modifiers: { milOutput: 0.06 } },
    ],
  },
  {
    id: "sov_ev_bessarabia", title: "A Soviet claim on Bessarabia", receiver: "ROM", picture: "f-map",
    text: "Romanian border offices have received lists of districts claimed by Moscow. Bucharest can open mediation or give commanders more freedom to reinforce the river crossings.",
    options: [
      { text: "Request mediation over the frontier", ai: 75, modifiers: { ppPerDay: 0.04 } },
      { text: "Reinforce the river crossings", ai: 25, modifiers: { manpowerRate: 0.004 } },
    ],
  },
  {
    id: "sov_ev_estonia", title: "The ultimatum in Tallinn", receiver: "EST", picture: "f-chain",
    text: "The Soviet envoy hands over a decree transferring control of foreign affairs to Moscow. The cabinet has one sitting to debate it.",
    options: [
      { text: "Sign under protest", ai: 80, actions: [{ type: "puppet", target: "ROOT", by: "FROM" }] },
      { text: "Reject the ultimatum and fight", ai: 20, actions: [{ type: "war", target: "FROM" }] },
    ],
  },
  {
    id: "sov_ev_latvia", title: "Emergency session in Riga", receiver: "LAT", picture: "f-chain",
    text: "The Latvian cabinet meets after midnight to review a Soviet demand for control of its foreign policy. Officers wait in the corridor for instructions.",
    options: [
      { text: "Accept the Soviet terms", ai: 80, actions: [{ type: "puppet", target: "ROOT", by: "FROM" }] },
      { text: "Reject the terms and mobilise", ai: 20, actions: [{ type: "war", target: "FROM" }] },
    ],
  },
  {
    id: "sov_ev_lithuania", title: "Moscow calls on Kaunas", receiver: "LIT", picture: "f-chain",
    text: "A sealed note asks the Lithuanian cabinet to hand control of foreign affairs to Moscow. The army wants an answer before the evening trains leave.",
    options: [
      { text: "Accept the Soviet terms", ai: 75, actions: [{ type: "puppet", target: "ROOT", by: "FROM" }] },
      { text: "Order the army to resist", ai: 25, actions: [{ type: "war", target: "FROM" }] },
    ],
  },
  {
    id: "sov_ev_spanish_front", title: "Madrid debates the Workers Front", receiver: "SPR", picture: "f-handshake",
    text: "The message from Moscow asks Spain to join a defence pact led by the new congress. Some delegates want the treaty while others think the pledge already in hand is enough.",
    options: [
      { text: "Join the Workers Front", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep the existing guarantee", ai: 35, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "sov_ev_british_liaison", title: "A mission to the new Soviet republic", receiver: "ENG", picture: "f-handshake",
    text: "The presidium asks Westminster to send officers to Moscow. The foreign secretary wants authority to make a defence pledge if the talks go well.",
    options: [
      { text: "Send the mission and guarantee the union", ai: 65, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Send civilian observers only", ai: 35, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "sov_ev_finnish_accord", title: "Finland is offered a founding seat", receiver: "FIN", picture: "f-handshake",
    text: "The new Soviet republics offer Finland a founding seat without demanding changes to the frontier. The cabinet debates whether to join on equal terms.",
    options: [
      { text: "Ratify the Republics Accord", ai: 70, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Stay outside and accept the guarantee", ai: 30, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "sov_ev_officers", title: "A list lands on the defence desk", receiver: "SOV", picture: "f-eye",
    text: "The security service wants the army to hand over a group of officers. The defence commissar asks that operational units be allowed to inspect the charges first.",
    options: [
      { text: "Give investigators unrestricted access", ai: 70, modifiers: { ppPerDay: 0.045 } },
      { text: "Permit commanders to review the cases", ai: 30, modifiers: { researchSpeed: 0.035 } },
    ],
  },
  {
    id: "sov_ev_charter", title: "Republics challenge the floor rules", receiver: "SOV", picture: "f-ballot",
    text: "Delegates disagree over whether each republic should get one vote or whether the larger ones should have more seats. The convention cannot take up the charter until it settles the question.",
    options: [
      { text: "Give each republic an equal vote", ai: 65, modifiers: { stability: 0.045 } },
      { text: "Allocate seats by population", ai: 35, modifiers: { ppPerDay: 0.05 } },
    ],
  },
  {
    id: "sov_ev_directorate_oath", title: "The new officers' oath", receiver: "SOV", picture: "f-eye",
    text: "The directorate demands new oaths from the district commands. Several commanders warn that replacing everyone with a party commission on their record will leave posts vacant.",
    options: [
      { text: "Replace the suspect commanders", ai: 60, modifiers: { ppPerDay: 0.045 } },
      { text: "Retain experienced district staffs", ai: 40, modifiers: { manpowerRate: 0.004 } },
    ],
  },
  {
    id: "sov_ev_black_sea_seat", title: "Sofia receives a naval charter", receiver: "BUL", picture: "f-anchor",
    text: "Moscow offers Bulgaria a seat in the Black Sea Command. Sofia must decide whether the promised naval cover justifies giving the directorate a vote in coastal planning.",
    options: [
      { text: "Ratify the command charter", ai: 55, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep coastal command in Sofia", ai: 45, modifiers: { milOutput: 0.04 } },
    ],
  },
  {
    id: "sov_ev_transit_rates", title: "Helsinki reviews the transit rates", receiver: "FIN", picture: "f-rail",
    text: "Moscow has offered a schedule for civilian freight and pledged to defend Finland. The cabinet can make the pledge reciprocal or authorize a commercial agreement alone.",
    options: [
      { text: "Give Moscow a reciprocal guarantee", ai: 45, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Sign the freight agreement only", ai: 55, modifiers: { civOutput: 0.045 } },
    ],
  },
  {
    id: "sov_ev_neutral_accord", title: "Ankara weighs the neutral charter", receiver: "TUR", picture: "f-dove",
    text: "The recovery commission offers a neutrality bloc with common patrol planning. Turkish ministers ask whether signing would help keep the straits out of a great-power dispute.",
    options: [
      { text: "Ratify the Black Sea Neutral Accord", ai: 60, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Retain an independent straits policy", ai: 40, modifiers: { stability: 0.045 } },
    ],
  },
  {"id": "sov_ev_evacuation_council", "title": "Evacuation Council", "receiver": "SOV", "picture": "f-factory", "text": "June 1941. German armies advance deep into Soviet territory. The new Evacuation Council under Nikolai Shvernik can load whole factories, machines and workers onto trains bound for the Urals and Siberia, or keep them producing where they stand for as long as possible.", "options": [{"text": "Move the plants east on the trains", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Keep the factories producing in place", "ai": 30, "modifiers": {"civOutput": 0.035}}]},
  {"id": "sov_ev_third_plan", "title": "Defence priority in the Third Plan", "receiver": "SOV", "picture": "f-factory", "text": "1938. Gosplan drafts the Third Five-Year Plan. The defence industries ask for a far larger share of steel and machines, at the cost of consumer goods and housing. Stalin's Politburo can give defence priority, or keep the plan's balance.", "options": [{"text": "Give defence priority", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Keep the plan's balance", "ai": 30, "modifiers": {"civOutput": 0.035}}]},
  {"id": "sov_ev_stakhanovites", "title": "Record shifts", "receiver": "SOV", "picture": "f-factory", "text": "1936. After Alexei Stakhanov's record shift, Moscow spreads the Stakhanovite movement with high bonuses for record-breaking workers. Factory managers complain of broken machines and angry crews; the party can push the movement or calm it.", "options": [{"text": "Spread the Stakhanovite movement", "ai": 70, "modifiers": {"civOutput": 0.035}}, {"text": "Calm the movement", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "sov_ev_katyusha", "title": "The Orsha Salvo", "receiver": "SOV", "picture": "f-flask", "text": "July 1941. The first battery of BM-13 rocket launchers, under Captain Ivan Flerov, fires on the rail junction at Orsha, and the salvo stuns both sides. The defence committee can order the launchers in mass, or keep them few and secret while designers improve them.", "options": [{"text": "Mass-produce the launchers", "ai": 70, "modifiers": {"milOutput": 0.035}}, {"text": "Keep them few and secret", "ai": 30, "modifiers": {"researchSpeed": 0.03}}]},
  {"id": "sov_ev_koshkin_tank", "title": "Tracks at Kharkiv", "receiver": "SOV", "picture": "f-tank", "text": "1939. At the Kharkiv works, Mikhail Koshkin's team offers two prototypes: the A-20, which runs on wheels or tracks, and the heavier tracked A-32 with thicker armour. The Main Military Council can adopt the tracked design, or the cheaper wheel-track tank.", "options": [{"text": "Adopt the tracked A-32", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Adopt the A-20", "ai": 30, "modifiers": {"civOutput": 0.03}}]},
  {"id": "sov_ev_labour_books", "title": "Labour books", "receiver": "SOV", "picture": "f-book", "text": "December 1938. Moscow is introducing labour books recording every job a worker holds, to stop workers moving between factories in search of better pay. Managers welcome them; workers lose their one way to bargain. Moscow can issue the books or let workers move.", "options": [{"text": "Issue the labour books", "ai": 70, "modifiers": {"civOutput": 0.035, "stability": -0.03}}, {"text": "Let workers move", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "sov_ev_spanish_aid", "title": "Spain asks Moscow for arms", "receiver": "SOV", "picture": "f-tank", "text": "October 1936. The Spanish Republic asks for help against Franco's rising. Stalin can send tanks, aircraft and military advisers, paid for with Spanish gold, or keep to the Non-Intervention Agreement the powers have signed.", "options": [{"text": "Send arms to Spain", "ai": 70, "modifiers": {"researchSpeed": 0.03}}, {"text": "Stay with the Non-Intervention Agreement", "ai": 30, "modifiers": {"stability": 0.03}}]},
];
