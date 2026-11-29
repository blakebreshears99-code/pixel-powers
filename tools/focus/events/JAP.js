'use strict';

module.exports = [
  {
    id: "jap_ev_china_dispatch", title: "Staff argue over the China war", receiver: "JAP", picture: "f-soldier",
    text: "The war declaration has left the staff with two demands for the same trains. Officers on the coast ask for supply priority while the inland formations press for more replacements.",
    options: [
      { text: "Prioritise coastal supply", ai: 65, modifiers: { milOutput: 0.04 } },
      { text: "Send replacements inland first", ai: 35, modifiers: { manpowerRate: 0.004 } },
    ],
  },
  {
    id: "jap_ev_manchuria", title: "Tokyo requests liaison officers", receiver: "MAN", picture: "f-soldier",
    text: "The Japanese mission asks to install liaison officers in the frontier commands. The cabinet can agree to common preparations or keep the staff independent.",
    options: [
      { text: "Share the frontier plans", ai: 75, modifiers: { milOutput: 0.04 } },
      { text: "Preserve separate command", ai: 25, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "jap_ev_siam", title: "Bangkok receives a treaty offer", receiver: "SIA", picture: "f-handshake",
    text: "Tokyo offers Bangkok a seat in its new pact. Cabinet must decide before the envoys depart whether the commitment is worth the promised support.",
    options: [
      { text: "Ratify the Imperial Pact", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Remain outside the pact", ai: 35, modifiers: { ppPerDay: 0.04 } },
    ],
  },
  {
    id: "jap_ev_indies", title: "Tokyo claims the island ports", receiver: "INS", picture: "f-map",
    text: "The Japanese note reaches the port authorities. Local officials can send a negotiator or harden their stance and divert the next defence appropriations to local preparations.",
    options: [
      { text: "Authorise negotiations", ai: 60, modifiers: { ppPerDay: 0.04 } },
      { text: "Prepare the ports to resist", ai: 40, modifiers: { milOutput: 0.045 } },
    ],
  },
  {
    id: "jap_ev_china_treaty", title: "A civilian treaty from Tokyo", receiver: "CHI", picture: "f-dove",
    text: "Japanese civilian ministers have sent a statement recognising Chinese sovereignty. The Chinese cabinet can issue a reciprocal guarantee or quietly resume civilian commerce.",
    options: [
      { text: "Give Japan a reciprocal guarantee", ai: 45, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Resume civilian commerce only", ai: 55, modifiers: { civOutput: 0.04 } },
    ],
  },
  {
    id: "jap_ev_manila", title: "Tokyo offers Manila a treaty seat", receiver: "PHI", picture: "f-handshake",
    text: "The civilian cabinet asks Manila to join a common forum. Philippine lawmakers want to keep the final vote on defence in their own chamber.",
    options: [
      { text: "Join the Pacific Forum", ai: 60, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep policy with our own chamber", ai: 40, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "jap_ev_canberra", title: "Canberra weighs a Pacific treaty", receiver: "AST", picture: "f-handshake",
    text: "Tokyo proposes sharing intelligence and maritime planning in a new forum. Australian ministers debate whether to sign a binding agreement.",
    options: [
      { text: "Ratify the Pacific Forum treaty", ai: 55, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep to the existing guarantee", ai: 45, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "jap_ev_continental_seat", title: "Tokyo opens the Continental Pact", receiver: "MAN", picture: "f-handshake",
    text: "Japanese frontier officers want Manchukuo to sign as a founding member. Ministers ask how the treaty will affect their own control over border garrisons.",
    options: [
      { text: "Join the Continental Pact", ai: 85, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep the garrisons independent", ai: 15, modifiers: { milOutput: 0.04 } },
    ],
  },
  {
    id: "jap_ev_mongolia", title: "An ultimatum for Ulaanbaatar", receiver: "MON", picture: "f-chain",
    text: "A Japanese delegation asks the Mongolian cabinet to cede control of foreign affairs. The envoys say the frontier commanders expect a reply before leaving the capital.",
    options: [
      { text: "Accept the Japanese protectorate", ai: 30, actions: [{ type: "puppet", target: "ROOT", by: "FROM" }] },
      { text: "Refuse the ultimatum and resist", ai: 70, actions: [{ type: "war", target: "FROM" }] },
    ],
  },
  {
    id: "jap_ev_civilian_cabinet", title: "The Diet summons the service chiefs", receiver: "JAP", picture: "f-ballot",
    text: "The new cabinet wants the service chiefs to submit budgets to the Diet. Several admirals say they will resign unless procurement files remain confidential.",
    options: [
      { text: "Publish the full service budgets", ai: 60, modifiers: { stability: 0.05 } },
      { text: "Keep procurement files confidential", ai: 40, modifiers: { milOutput: 0.04 } },
    ],
  },
  {
    id: "jap_ev_dockyard_congress", title: "The dockyard delegates split", receiver: "JAP", picture: "f-fist",
    text: "The congress controls the yards, but the strike has drained municipal stores. City delegates want food shipments while naval workers want the repair berths reopened.",
    options: [
      { text: "Release supplies for the city kitchens", ai: 60, modifiers: { stability: 0.045 } },
      { text: "Reopen the naval repair berths", ai: 40, modifiers: { milOutput: 0.045 } },
    ],
  },
  {
    id: "jap_ev_labor_pact", title: "Chinese delegates read Tokyo's charter", receiver: "PRC", picture: "f-handshake",
    text: "The new Japanese congress has asked Chinese Communist delegates to join a Pacific labour pact. They must decide whether maritime supply is worth a common defence commitment with Tokyo.",
    options: [
      { text: "Ratify the Pacific Labor Pact", ai: 60, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep cooperation confined to trade", ai: 40, modifiers: { civOutput: 0.04 } },
    ],
  },
  {
    id: "jap_ev_neutral_shipping", title: "Bangkok reviews neutral shipping terms", receiver: "SIA", picture: "f-ship",
    text: "Tokyo has pledged to defend Siam and offers a joint system for shipping claims. Bangkok can make the pledge reciprocal or accept the insurance arrangement alone.",
    options: [
      { text: "Make the defence pledge reciprocal", ai: 55, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Sign the shipping agreement only", ai: 45, modifiers: { civOutput: 0.04 } },
    ],
  },
  {
    id: "jap_ev_neutral_straits", title: "Batavia receives the neutrality charter", receiver: "INS", picture: "f-dove",
    text: "Tokyo offers the Indies a vote on shipping and patrol policy through the neutrality league. The port authorities ask whether the charter would protect traffic without a commitment to distant wars.",
    options: [
      { text: "Ratify the Maritime Neutrality League", ai: 50, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep patrols under independent command", ai: 50, modifiers: { milOutput: 0.04 } },
    ],
  },
  {"id": "jap_ev_super_battleships", "title": "The treaties lapse, the yards open", "receiver": "JAP", "picture": "f-ship", "text": "The Washington naval limits have lapsed and the shipyards can build without restraint. The Navy Ministry weighs where the next fleet money should go.", "options": [{"text": "Build secret Yamato-class battleships", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Fund aircraft carriers instead", "ai": 30, "modifiers": {"researchSpeed": 0.03}}]},
  {"id": "jap_ev_mobilisation_law", "title": "Mobilisation law reaches the Diet", "receiver": "JAP", "picture": "f-gears", "text": "Prince Konoe's cabinet prepares the National Mobilisation Law. It would give the government power over labour, materials, prices and the press for the war in China, and Diet members object.", "options": [{"text": "Pass it with broad powers", "ai": 70, "modifiers": {"ppPerDay": 0.04, "stability": -0.03}}, {"text": "Limit it to the China emergency", "ai": 30, "modifiers": {"stability": 0.04}}]},
  {"id": "jap_ev_tripartite", "title": "Berlin and Rome offer an alliance", "receiver": "JAP", "picture": "f-handshake", "text": "Germany and Italy propose a military alliance. Navy leaders such as Yamamoto Isoroku warn that it makes war with the United States more likely. The cabinet must decide.", "options": [{"text": "Sign the Tripartite Pact", "ai": 70, "modifiers": {"milOutput": 0.04, "stability": -0.03}}, {"text": "Keep a free hand", "ai": 30, "modifiers": {"stability": 0.035}}]},
  {"id": "jap_ev_oil_embargo", "title": "Oil is cut off, the navy waits", "receiver": "JAP", "picture": "f-oil", "text": "After troops entered southern Indochina, the United States, Britain and the Netherlands froze Japanese assets and cut off oil. The navy has stocks for about two years. The government must decide.", "options": [{"text": "Plan to seize Dutch East Indies oil", "ai": 70, "modifiers": {"milOutput": 0.04, "stability": -0.03}}, {"text": "Negotiate withdrawal for oil", "ai": 30, "modifiers": {"civOutput": 0.035}}]},
  {"id": "jap_ev_border_clashes", "title": "Kwantung officers eye the border", "receiver": "JAP", "picture": "f-fist", "text": "Army general staff officers want to test Soviet strength on the disputed Manchurian borders, as at Changkufeng (Lake Khasan) in July 1938. The Kwantung Army is ready to move.", "options": [{"text": "Let the Kwantung Army fight local battles", "ai": 70, "modifiers": {"milOutput": 0.04, "stability": -0.03}}, {"text": "Restrain it from Tokyo", "ai": 30, "modifiers": {"stability": 0.035}}]},
  {"id": "jap_ev_carrier_fighter", "title": "A carrier fighter is specified", "receiver": "JAP", "picture": "f-plane", "text": "The navy's aviation bureau specification of 1937 asks Mitsubishi for a carrier fighter. Its designers must choose between range and agility and armour and a sturdy airframe.", "options": [{"text": "Favour range and agility", "ai": 70, "modifiers": {"researchSpeed": 0.035}}, {"text": "Favour armour and airframe strength", "ai": 30, "modifiers": {"milOutput": 0.04}}]},
  {"id": "jap_ev_yamato", "title": "Yamato-Class Battleships", "receiver": "JAP", "picture": "f-anchor", "text": "1937. The Imperial Navy orders in secret the first Yamato-class battleships, the largest ever designed, with 46-centimetre guns. Some officers, Yamamoto Isoroku among them, argue that carriers matter more. The navy can build the giants, or put the steel into carriers.", "options": [{"text": "Build the Yamato-class battleships", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Put the steel into carriers", "ai": 30, "modifiers": {"researchSpeed": 0.03}}]},
  {"id": "jap_ev_mobilization_law", "title": "National Mobilization Law", "receiver": "JAP", "picture": "f-speech", "text": "March 1938. Prime Minister Konoe Fumimaro asks the Diet for the National Mobilization Law, giving the cabinet power over labour, prices, industry and the press in wartime. The parties fear for their own powers. The Diet can pass it, or refuse.", "options": [{"text": "Pass the National Mobilization Law", "ai": 70, "modifiers": {"ppPerDay": 0.04}}, {"text": "Refuse the law", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "jap_ev_service_ministers", "title": "The serving-officer rule returns", "receiver": "JAP", "picture": "f-speech", "text": "May 1936. After the February mutiny, the army asks Prime Minister Hirota Kōki's cabinet to restore the rule that the army and navy ministers must be serving officers. It would give the services a veto over every cabinet. Hirota can restore the rule, or refuse.", "options": [{"text": "Restore the rule", "ai": 70, "modifiers": {"ppPerDay": 0.04}}, {"text": "Refuse to restore it", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "jap_ev_student_draft", "title": "Student draft", "receiver": "JAP", "picture": "f-soldier", "text": "October 1943. Prime Minister Tōjō Hideki's cabinet ends the draft deferment for university students outside science and engineering. Tens of thousands of students parade at a send-off in Tokyo; the cabinet can call them up or keep them at their studies.", "options": [{"text": "End the deferment and call up students", "ai": 70, "modifiers": {"manpowerRate": 0.004}}, {"text": "Keep students at their studies", "ai": 30, "modifiers": {"researchSpeed": 0.03}}]},
  {"id": "jap_ev_oil_embargo", "title": "Oil and Talks", "receiver": "JAP", "picture": "f-oil", "text": "August 1941. After Japan occupies southern Indochina, the United States freezes Japanese assets and stops oil sales. Prime Minister Konoe Fumimaro's cabinet can prepare for war while talks go on, or withdraw from Indochina to restore trade.", "options": [{"text": "Prepare for war", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Withdraw from Indochina", "ai": 30, "modifiers": {"civOutput": 0.035}}]},
  {"id": "jap_ev_nissan_manchuria", "title": "Nissan and Manchukuo", "receiver": "JAP", "picture": "f-factory", "text": "December 1937. Industrialist Aikawa Yoshisuke has been invited by the Kwantung Army to move his Nissan combine to Manchukuo as a new heavy-industry company. Tokyo's ministries can back the move or keep Nissan's capital at home.", "options": [{"text": "Back the move to Manchukuo", "ai": 70, "modifiers": {"milOutput": 0.035}}, {"text": "Keep Nissan's capital at home", "ai": 30, "modifiers": {"civOutput": 0.035}}]},
  {"id": "jap_ev_zero_range", "title": "The new navy fighter", "receiver": "JAP", "picture": "f-plane", "text": "April 1939. Horikoshi Jirō's new navy fighter, later called the Zero, has flown for the first time. The navy wants great range and agility, but that means leaving out armour for the pilot and self-sealing fuel tanks. The navy can accept the light design or ask for protection.", "options": [{"text": "Accept the light design", "ai": 70, "modifiers": {"milOutput": 0.035}}, {"text": "Ask for pilot protection", "ai": 30, "modifiers": {"manpowerRate": 0.003}}]},
  {"id": "jap_ev_nomonhan", "title": "At Nomonhan", "receiver": "JAP", "picture": "f-swords", "text": "August 1939. The Kwantung Army has fought Soviet and Mongolian forces at Nomonhan on the Manchukuo border without Tokyo's approval, and Georgy Zhukov's tanks have encircled its troops. The Army General Staff can order a halt and seek a ceasefire, or send more divisions.", "options": [{"text": "Order a halt and seek a ceasefire", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Send more divisions", "ai": 30, "modifiers": {"milOutput": 0.03}}]},
];
