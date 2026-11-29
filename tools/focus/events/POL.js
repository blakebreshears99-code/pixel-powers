'use strict';

module.exports = [
  {
    id: "pol_ev_danzig_planning", title: "Warsaw prepares for a Danzig crisis", receiver: "POL", picture: "f-map",
    text: "Customs traffic through Danzig is becoming unreliable. The cabinet can shift freight to Gdynia or give the corridor garrisons priority on the railways.",
    options: [
      { text: "Divert freight to Gdynia", ai: 40, reward: { infra: 1 } },
      { text: "Give the corridor garrisons priority", ai: 60, modifiers: { milOutput: 0.045 } },
    ],
  },
  {
    id: "pol_ev_transit", title: "Poland offers a Danzig transit protocol", receiver: "GER", picture: "f-rail",
    text: "Warsaw offers sealed through trains and guaranteed German commercial access. Polish customs would keep authority over the corridor.",
    options: [
      { text: "Accept Polish customs authority", ai: 55, modifiers: { civOutput: 0.035 } },
      { text: "Reject the protocol and maintain our claim", ai: 45, modifiers: { ppPerDay: 0.04 }, actions: [{ type: "claim", target: "FROM", states: ["Danzig"] }] },
    ],
  },
  {
    id: "pol_ev_teschen", title: "Warsaw proposes talks over Teschen", receiver: "CZE", picture: "f-handshake",
    text: "The Polish cabinet proposes equal access to the railway and joint mediation over minority schools. Prague can add a defensive pledge to the agreement.",
    options: [
      { text: "Settle the dispute and guarantee Poland", ai: 65, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Agree to railway and school talks only", ai: 35, modifiers: { stability: 0.03 } },
    ],
  },
  {
    id: "pol_ev_kaunas", title: "Poland invites Lithuania to Intermarium", receiver: "LIT", picture: "f-handshake",
    text: "Warsaw offers Kaunas the same vote as Poland in the defence council and proposes opening the frontier to civilian trade.",
    options: [
      { text: "Join Intermarium on equal terms", ai: 60, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Open trade and remain independent", ai: 40, modifiers: { civOutput: 0.035 } },
    ],
  },
  {
    id: "pol_ev_prut", title: "Warsaw proposes a Prut transit accord", receiver: "ROM", picture: "f-rail",
    text: "Poland asks Romania to earmark rail wagons and warehouses for cross-border emergency supply. The Romanian staff proposes a wider defensive guarantee.",
    options: [
      { text: "Guarantee Poland and organize supply", ai: 60, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Limit the accord to civilian freight", ai: 40, reward: { infra: 1 } },
    ],
  },
  {
    id: "pol_ev_national_camp", title: "The succession bargain", receiver: "POL", picture: "f-fist",
    text: "The officer corps demands direct control over police appointments, while party delegates want them placed under the interior ministry.",
    options: [
      { text: "Let the generals appoint the chiefs", ai: 60, modifiers: { milOutput: 0.03 } },
      { text: "Keep appointments in the ministry", ai: 40, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "pol_ev_strike_congress", title: "The council's first allocation", receiver: "POL", picture: "f-star",
    text: "The miners want a shorter shift before they return underground, while railway delegates ask for coal allocations to restart passenger service.",
    options: [
      { text: "Approve the miners' shift agreement", ai: 60, modifiers: { stability: 0.03 } },
      { text: "Reserve coal for the railway", ai: 40, modifiers: { civOutput: 0.03 } },
    ],
  },
  {
    id: "pol_ev_fon", title: "The National Defence Fund appeal", receiver: "POL", picture: "f-coin",
    text: "Citizens across the Republic line up to deposit savings, wedding rings and gold heirlooms to finance modern weapons for the army.",
    options: [
      { text: "Purchase modern motorized equipment", ai: 65, modifiers: { milOutput: 0.035 } },
      { text: "Fortify strategic border crossings", ai: 35, modifiers: { civBuild: 0.03, stability: 0.02 } },
    ],
  },
  {
    id: "pol_ev_monarchy", title: "The Crown of the Commonwealth", receiver: "POL", picture: "f-crown",
    text: "The Sejm gathers to debate restoring the crown to unite the historical nations of the Commonwealth under a shared constitutional head of state.",
    options: [
      { text: "Proclaim a constitutional monarchy", ai: 60, modifiers: { stability: 0.045, ppPerDay: 0.03 } },
      { text: "Maintain a federal regency council", ai: 40, modifiers: { researchSpeed: 0.025, ppPerDay: 0.04 } },
    ],
  },
  {
    id: "pol_ev_anders", title: "The Sikorski-Mayski Pact", receiver: "POL", picture: "f-handshake",
    text: "An agreement in London permits the release and organization of Polish prisoners and deportees into a sovereign army under General Anders.",
    options: [
      { text: "Evacuate the army to the Middle East", ai: 70, modifiers: { manpowerRate: 0.0035, stability: 0.03 } },
      { text: "Coordinate with the resistance inside Poland", ai: 30, modifiers: { ppPerDay: 0.04, milOutput: 0.025 } },
    ],
  },
  {"id": "pol_ev_central_district", "title": "Industrial district", "receiver": "POL", "picture": "f-factory", "text": "1937. Deputy Prime Minister Eugeniusz Kwiatkowski proposes a Central Industrial District between the Vistula and the San, far from the German and Soviet borders, built with state loans. The army wants the money for weapons now; Warsaw can build the district or arm at once.", "options": [{"text": "Build the Central Industrial District", "ai": 70, "modifiers": {"civOutput": 0.04}}, {"text": "Spend the money on arms now", "ai": 30, "modifiers": {"milOutput": 0.035}}]},
  {"id": "pol_ev_pyry_meeting", "title": "The Pyry Meeting", "receiver": "POL", "picture": "f-eye", "text": "July 1939. In a forest near Warsaw at Pyry, the Polish Cipher Bureau can show French and British codebreakers how Marian Rejewski and his colleagues broke the German Enigma cipher, and hand over copies of the machine, or keep the secret.", "options": [{"text": "Share the Enigma work at Pyry", "ai": 70, "modifiers": {"ppPerDay": 0.03}}, {"text": "Keep the secret", "ai": 30, "modifiers": {"researchSpeed": 0.035}}]},
];
