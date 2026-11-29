'use strict';

module.exports = [
  {
    id: "tur_ev_montreux_rules", title: "Ankara writes the Straits regulations", receiver: "TUR", picture: "f-anchor",
    text: "The convention restores Turkish control of the Straits. Naval officers and port officials disagree over whether inspection crews should prioritize warships or keep trade moving.",
    options: [
      { text: "Expand naval inspections", ai: 65, modifiers: { milOutput: 0.045 } },
      { text: "Keep commercial transit moving", ai: 35, modifiers: { civOutput: 0.045 } },
    ],
  },
  {
    id: "tur_ev_succession_vote", title: "The assembly considers a succession law", receiver: "TUR", picture: "f-ballot",
    text: "Deputies draft rules for a transfer of power. Provincial groups want broad nominations while party officials favour continuity at the top.",
    options: [
      { text: "Allow open nominations in the assembly", ai: 65, modifiers: { stability: 0.05 } },
      { text: "Let the governing caucus nominate", ai: 35, modifiers: { ppPerDay: 0.045 } },
    ],
  },
  {
    id: "tur_ev_aegean_pact", title: "Ankara invites Athens to a Balkan bloc", receiver: "GRE", picture: "f-handshake",
    text: "Turkey proposes an alliance to protect the Aegean and the land frontier. Its charter keeps each fleet under national command.",
    options: [
      { text: "Join the Balkan Compact", ai: 70, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Coordinate the coastguards only", ai: 30, modifiers: { stability: 0.035 } },
    ],
  },
  {
    id: "tur_ev_saadabad", title: "Ankara proposes an eastern border pact", receiver: "PER", picture: "f-map",
    text: "Turkey proposes regular border meetings and invites Iran into a mutual defence pact. Tehran can accept the meetings with no further commitment.",
    options: [
      { text: "Join the Saadabad Defence Pact", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Accept the border commission only", ai: 35, modifiers: { stability: 0.045 } },
    ],
  },
  {
    id: "tur_ev_anglo_turkish_credit", title: "Ankara seeks British defence credit", receiver: "ENG", picture: "f-handshake",
    text: "The Turkish mission requests credits for aircraft and a public pledge to defend the Straits if they come under attack.",
    options: [
      { text: "Supply aircraft and guarantee Turkey", ai: 65, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Limit cooperation to the aircraft order", ai: 35, modifiers: { milOutput: 0.035 } },
    ],
  },
  {
    id: "tur_ev_state_directorate", title: "A dispute over the Straits", receiver: "TUR", picture: "f-fist",
    text: "The new cabinet wants tighter control of waterfront districts, but naval and party authorities disagree over who should administer them.",
    options: [
      { text: "Give command to the naval staff", ai: 60, modifiers: { milOutput: 0.03 } },
      { text: "Appoint central commissioners", ai: 40, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "tur_ev_rail_coal_congress", title: "The coal trains wait", receiver: "TUR", picture: "f-star",
    text: "Miners demand that their elected delegates approve coal shipments, while the railway unions warn that locomotives are already running short.",
    options: [
      { text: "Give the mine councils allocation power", ai: 60, modifiers: { ppPerDay: 0.035 } },
      { text: "Release coal for railway operations", ai: 40, modifiers: { civOutput: 0.03 } },
    ],
  },
  {"id": "tur_ev_adana", "title": "The Adana Meeting", "receiver": "TUR", "picture": "f-handshake", "text": "January 1943. Churchill meets President İsmet İnönü at Adana and presses Turkey to join the war. İnönü's government can promise to consider entry once Britain delivers modern arms, keeping Turkey neutral meanwhile; or agree to enter the war soon.", "options": [{"text": "Ask for modern arms first and stay out", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Agree to enter the war soon", "ai": 30, "modifiers": {"ppPerDay": 0.04, "stability": -0.03}}]},
  {"id": "tur_ev_declare_1945", "title": "The Declaration of War", "receiver": "TUR", "picture": "f-flag", "text": "February 1945. The Allies will invite only nations at war with the Axis to the conference that founds the United Nations. İnönü's government can declare war on Germany and Japan to earn a seat; or stay neutral to the end.", "options": [{"text": "Declare war on Germany and Japan", "ai": 70, "modifiers": {"ppPerDay": 0.04, "stability": -0.03}}, {"text": "Stay neutral to the end", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "tur_ev_karabuk", "title": "Steel at Karabük", "receiver": "TUR", "picture": "f-steel", "text": "1937. Ankara wants Turkey's first integrated steel works at Karabük, near the Zonguldak coal. A British firm, H. A. Brassert, offers to build it with British credit. İsmet İnönü's government can sign or build it later with Turkish money alone.", "options": [{"text": "Sign with H. A. Brassert", "ai": 70, "modifiers": {"civOutput": 0.04}}, {"text": "Build it later with Turkish money alone", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "tur_ev_montreux", "title": "The Montreux Convention", "receiver": "TUR", "picture": "f-anchor", "text": "July 1936. Atatürk's government can sign the Montreux convention giving Turkey back control of the Bosporus and Dardanelles, with the right to fortify them while merchant ships pass freely, or hold out for more.", "options": [{"text": "Sign the Montreux convention", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Hold out for more", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "tur_ev_ankara_treaty", "title": "The Mediterranean Alliance", "receiver": "TUR", "picture": "f-handshake", "text": "October 1939. İsmet İnönü's government can sign a treaty of mutual help with Britain and France, with loans and arms and a clause that Turkey need never fight the Soviet Union, or stay free of all treaties.", "options": [{"text": "Sign with Britain and France", "ai": 70, "modifiers": {"milOutput": 0.03}}, {"text": "Stay free of all treaties", "ai": 30, "modifiers": {"stability": 0.03}}]},
];
