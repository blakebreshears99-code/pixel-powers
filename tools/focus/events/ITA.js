'use strict';

module.exports = [
  {
    id: "ita_ev_ethiopia", title: "Rome demands surrender", receiver: "ETH", picture: "f-map",
    text: "The Italian envoy has handed over terms abolishing Ethiopian sovereignty. Ministers meet while messengers wait to carry new orders to the roads out of Addis Ababa.",
    options: [
      { text: "Accept annexation and lay down arms", ai: 30, actions: [{ type: "annex", target: "ROOT", by: "FROM" }] },
      { text: "Reject the terms and resist", ai: 70, actions: [{ type: "war", target: "FROM" }] },
    ],
  },
  {
    id: "ita_ev_albania", title: "An Italian ultimatum in Tirana", receiver: "ALB", picture: "f-map",
    text: "Rome has sent an act of union with a deadline. The cabinet can sign, refuse or offer a protectorate that leaves Albania’s institutions in place.",
    options: [
      { text: "Sign the act of union", ai: 70, actions: [{ type: "annex", target: "ROOT", by: "FROM" }] },
      { text: "Propose an Italian protectorate", ai: 15, actions: [{ type: "puppet", target: "ROOT", by: "FROM" }] },
      { text: "Reject the ultimatum and fight", ai: 15, actions: [{ type: "war", target: "FROM" }] },
    ],
  },
  {
    id: "ita_ev_hungary", title: "Rome asks Budapest to sign", receiver: "HUN", picture: "f-handshake",
    text: "The Italian envoy wants Budapest to join the new pact. Staff officers want access to its plans before they accept commitments outside Hungary.",
    options: [
      { text: "Join the Roman Pact", ai: 60, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep Hungarian plans independent", ai: 40, modifiers: { milOutput: 0.035 } },
    ],
  },
  {
    id: "ita_ev_ethiopian_settlement", title: "Rome offers Addis Ababa peace", receiver: "ETH", picture: "f-dove",
    text: "The royal ministry has renounced the annexation demand. Ethiopian ministers decide whether to reopen relations or put their resources into rebuilding the frontier posts.",
    options: [
      { text: "Reopen civilian relations", ai: 70, modifiers: { ppPerDay: 0.04 } },
      { text: "Rebuild the frontier posts first", ai: 30, modifiers: { milOutput: 0.035 } },
    ],
  },
  {
    id: "ita_ev_albanian_forum", title: "An offer of an equal seat", receiver: "ALB", picture: "f-handshake",
    text: "The new Italian chamber offers Tirana a seat and a vote in its Adriatic forum. Albanian deputies want to know whether they can withdraw if the terms change.",
    options: [
      { text: "Ratify the Adriatic treaty", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Retain the guarantee alone", ai: 35, modifiers: { stability: 0.045 } },
    ],
  },
  {
    id: "ita_ev_greece", title: "Athens weighs the Adriatic treaty", receiver: "GRE", picture: "f-handshake",
    text: "The Italian cabinet wants to share plans for shipping and coastal defence. The Greek admiralty asks Parliament whether the benefits justify the obligation.",
    options: [
      { text: "Ratify the Adriatic treaty", ai: 55, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep naval plans independent", ai: 45, modifiers: { milOutput: 0.035 } },
    ],
  },
  {
    id: "ita_ev_moscow", title: "A promise from the Italian republic", receiver: "SOV", picture: "f-star",
    text: "The new Italian republic has sent an envoy bearing a guarantee. Moscow can make the pledge reciprocal or send an industrial delegation without a commitment.",
    options: [
      { text: "Guarantee the Italian republic", ai: 55, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Send industrial delegates only", ai: 45, modifiers: { researchSpeed: 0.035 } },
    ],
  },
  {
    id: "ita_ev_dismissal", title: "The King summons the cabinet", receiver: "ITA", picture: "f-crown",
    text: "The king has dismissed Mussolini and withdrawn Italy from its pact. Ministers can call the Allied governments for guarantees or use the interval to reorganise the army at home.",
    options: [
      { text: "Promise to defend Britain", ai: 65, actions: [{ type: "guarantee", target: "ENG" }] },
      { text: "Reorganise the army first", ai: 35, modifiers: { milOutput: 0.045 } },
    ],
  },
  {
    id: "ita_ev_founding_debate", title: "A dispute at the founding congress", receiver: "ITA", picture: "f-star",
    text: "Factory and rural delegates disagree over what the provisional republic should budget for first. Both groups threaten to walk out before the charter is drafted.",
    options: [
      { text: "Put factory supply first", ai: 55, modifiers: { milOutput: 0.045 } },
      { text: "Fund rural cooperatives first", ai: 45, modifiers: { civOutput: 0.045 } },
    ],
  },
  {"id": "ita_ev_pact_of_steel", "title": "Pact of Steel", "receiver": "ITA", "picture": "f-handshake", "text": "May 1939. Foreign Minister Galeazzo Ciano and Joachim von Ribbentrop draft the Pact of Steel, binding Italy to fight beside Germany in any war. Italian generals say the army will not be ready before 1943. Mussolini can sign, or keep Italy's hands free.", "options": [{"text": "Sign the Pact of Steel", "ai": 70, "modifiers": {"ppPerDay": 0.04}}, {"text": "Keep Italy's hands free", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "ita_ev_autarky", "title": "Autarky proclaimed", "receiver": "ITA", "picture": "f-factory", "text": "March 1936. After the League of Nations sanctions over Ethiopia, Mussolini proclaims autarky: Italy will make its own fuel, steel and cloth. Industrialists warn that the substitutes cost far more. Rome can pursue autarky, or return to open trade.", "options": [{"text": "Pursue autarky", "ai": 70, "modifiers": {"milOutput": 0.03}}, {"text": "Return to open trade", "ai": 30, "modifiers": {"civOutput": 0.04}}]},
  {"id": "ita_ev_axis_speech", "title": "The Rome-Berlin axis", "receiver": "ITA", "picture": "f-handshake", "text": "November 1936. After Galeazzo Ciano's visit to Berlin, Mussolini can announce in Milan an axis between Rome and Berlin, or keep his ties with Britain and France from the Stresa Front.", "options": [{"text": "Announce the axis", "ai": 70, "modifiers": {"ppPerDay": 0.04}}, {"text": "Keep the Stresa Front ties", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "ita_ev_june_1940", "title": "The Peace Table", "receiver": "ITA", "picture": "f-swords", "text": "June 1940. France is collapsing. Mussolini wants to enter the war before it ends, to sit at the peace table, while Marshal Pietro Badoglio and Galeazzo Ciano warn that the armed forces are short of everything. Mussolini can declare war or stay non-belligerent.", "options": [{"text": "Declare war", "ai": 70, "modifiers": {"ppPerDay": 0.04}}, {"text": "Stay non-belligerent", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "ita_ev_aquila", "title": "A Carrier for the Navy", "receiver": "ITA", "picture": "f-anchor", "text": "1941. After British carrier aircraft cripple battleships at Taranto and help win at Cape Matapan, the Italian navy can turn the liner Roma into an aircraft carrier, the Aquila, or keep relying on land-based planes.", "options": [{"text": "Convert the liner", "ai": 70, "modifiers": {"researchSpeed": 0.03}}, {"text": "Keep land-based planes", "ai": 30, "modifiers": {"milOutput": 0.03}}]},
];
