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
  {
    id: "pol_ev_bereza", title: "The gates of Bereza Kartuska open", receiver: "POL", picture: "f-chain",
    text: "The camp's last prisoners walk out: communists, nationalists, Ukrainian activists. The army asks that the most dangerous stay under watch. The new government promised to close the camp.",
    options: [
      { text: "Free them all, as promised", ai: 60, modifiers: { stability: 0.04 } },
      { text: "Free most, watch the rest", ai: 40, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "pol_ev_preventive_war", title: "Warsaw proposes a preventive war", receiver: "FRA", picture: "f-swords",
    text: "The Polish envoy says the German army will never be weaker than it is today. Poland will march on East Prussia if France marches on the Rhine.",
    options: [
      { text: "Strike before Germany is ready", ai: 20, actions: [{ type: "war", by: "FROM", target: "GER" }] },
      { text: "France will not start a war", ai: 80, actions: [{ type: "event", target: "FROM", event: "pol_ev_preventive_refused" }] },
    ],
  },
  {
    id: "pol_ev_preventive_refused", title: "Paris refuses the preventive war", receiver: "POL", picture: "f-speech",
    text: "France will not march. The general staff says Poland cannot win alone, and asks for the money instead. A few colonels say a war started now is better than one started by Hitler.",
    options: [
      { text: "Spend the money on the army", ai: 100, modifiers: { milOutput: 0.045 } },
      { text: "Strike East Prussia alone", ai: 0, actions: [{ type: "war", target: "GER", separate: true }] },
    ],
  },
  {
    id: "pol_ev_lublin_union", title: "Warsaw proposes a new Union of Lublin", receiver: "LIT", picture: "f-crown",
    text: "Poland offers Lithuania a union of two nations under one federal crown, with Vilnius as a shared capital. Kaunas would give up its own army and foreign policy.",
    options: [
      { text: "Enter the union", ai: 35, actions: [{ type: "puppet", by: "FROM", target: "self" }] },
      { text: "Lithuania keeps its own crown", ai: 65, modifiers: { stability: 0.03 } },
    ],
  },
  {
    id: "pol_ev_full_union", title: "The king asks for a full union", receiver: "LIT", picture: "f-crown",
    text: "The Commonwealth's king asks the Lithuanian parliament to merge with the federal Sejm. Lithuania would become a province with its own language and laws.",
    options: [
      { text: "Become one Commonwealth", ai: 50, actions: [{ type: "annex", by: "FROM", target: "self" }] },
      { text: "Stay a separate crown", ai: 50, modifiers: { stability: 0.03 } },
    ],
  },
  {
    id: "pol_ev_teschen_demand", title: "Poland demands Teschen", receiver: "CZE", picture: "f-speech",
    text: "Warsaw demands the Teschen district within a day, and Polish troops wait at the border. The cabinet can give way, or refuse and see what Poland dares.",
    options: [
      { text: "Hand over Teschen", ai: 60, actions: [{ type: "cede", target: "FROM", states: ["Trans-Olza"] }] },
      { text: "Refuse the ultimatum", ai: 40, actions: [{ type: "claim", by: "FROM", target: "self", states: ["Trans-Olza"] }] },
    ],
  },
  {
    id: "pol_ev_kaunas_demand", title: "Poland's ultimatum to Kaunas", receiver: "LIT", picture: "f-speech",
    text: "Polish divisions stand on the border. Warsaw demands that Lithuania accept Polish protection and give up its foreign policy. Nobody else has promised to help.",
    options: [
      { text: "Accept Polish protection", ai: 55, actions: [{ type: "puppet", by: "FROM", target: "self" }] },
      { text: "Refuse and fight", ai: 45, actions: [{ type: "war", by: "FROM", target: "self" }] },
    ],
  },
  {
    id: "pol_ev_madagascar", title: "Poland asks for Madagascar", receiver: "FRA", picture: "f-ship",
    text: "The Polish government formally asks France to cede Madagascar for Polish settlers. The Colonial Ministry calls the request absurd. The Foreign Ministry says Poland is an ally worth keeping.",
    options: [
      { text: "Refuse politely", ai: 95, modifiers: { stability: 0.03 } },
      { text: "Cede Madagascar to Poland", ai: 5, actions: [{ type: "cede", target: "FROM", states: ["Madagascar"] }] },
    ],
  },

  {
    id: "pol_ev_councils_lit", title: "Workers' councils in Kaunas", receiver: "LIT", picture: "f-fist",
    text: "Dockers and railwaymen in Kaunas copy the councils of Warsaw. Polish money pays for the presses. The police ask for orders.",
    options: [
      { text: "The councils take power", ai: 30, actions: [{ type: "government", ideology: "communist" }, { type: "faction_join", target: "FROM" }] },
      { text: "Break up the councils", ai: 70, modifiers: { stability: -0.03 } },
    ],
  },
  {
    id: "pol_ev_councils_lat", title: "Workers' councils in Riga", receiver: "LAT", picture: "f-fist",
    text: "Dockers and railwaymen in Riga copy the councils of Warsaw. Polish money pays for the presses. The police ask for orders.",
    options: [
      { text: "The councils take power", ai: 30, actions: [{ type: "government", ideology: "communist" }, { type: "faction_join", target: "FROM" }] },
      { text: "Break up the councils", ai: 70, modifiers: { stability: -0.03 } },
    ],
  },
  {
    id: "pol_ev_councils_est", title: "Workers' councils in Tallinn", receiver: "EST", picture: "f-fist",
    text: "Dockers and railwaymen in Tallinn copy the councils of Warsaw. Polish money pays for the presses. The police ask for orders.",
    options: [
      { text: "The councils take power", ai: 30, actions: [{ type: "government", ideology: "communist" }, { type: "faction_join", target: "FROM" }] },
      { text: "Break up the councils", ai: 70, modifiers: { stability: -0.03 } },
    ],
  },
  {
    id: "pol_ev_wt_coup", title: "The January Coup", receiver: "POL", picture: "f-swords",
    text: "Snow buries Warsaw. Marshal Zima's cavalry holds the bridges, the radio and the Belweder. The President has signed his resignation. Zima must decide what Poland becomes.",
    options: [
      { text: "A regency: the throne will wait for its king", ai: 60, modifiers: { stability: 0.04 } },
      { text: "A war state: the army is the nation", ai: 40, modifiers: { milOutput: 0.045 } },
    ],
  },
  {
    id: "pol_ev_wt_throne", title: "The throne in the Royal Castle", receiver: "POL", picture: "f-crown",
    text: "Workmen set an empty throne in the Royal Castle, its cushion white. Zima says it is kept for a king to be crowned in Riga. The bishops ask who that king will be.",
    options: [
      { text: "Whoever takes the Baltic", ai: 50, modifiers: { ppPerDay: 0.04 } },
      { text: "That is not for priests to ask", ai: 50, modifiers: { milOutput: 0.035 } },
    ],
  },
  {
    id: "pol_ev_wt_kaunas", title: "One sentence from Warsaw", receiver: "LIT", picture: "f-speech",
    text: "The Winter Throne's envoy hands over a single line: kneel, or meet the throne. Polish ski battalions wait across the frozen border. No one else has promised to help.",
    options: [
      { text: "Kneel to the Winter Throne", ai: 30, actions: [{ type: "annex", by: "FROM", target: "self" }] },
      { text: "Meet it in the snow", ai: 70, actions: [{ type: "war", by: "FROM", target: "self" }] },
    ],
  },
  {
    id: "pol_ev_wt_konigsberg", title: "The Winter Throne asks for East Prussia", receiver: "GER", picture: "f-speech",
    text: "Warsaw's Regent asks for Königsberg and East Prussia, and promises eternal friendship in return. The General Staff calls the white army small. The Foreign Office calls it a nuisance on our flank.",
    options: [
      { text: "Refuse the Regent", ai: 85, modifiers: { milOutput: 0.03 } },
      { text: "Cede East Prussia for peace in the east", ai: 15, actions: [{ type: "cede", target: "FROM", states: ["Königsberg", "Ermland-Masuren"] }] },
    ],
  },
  {
    id: "pol_ev_wt_crowned", title: "Crowned in Riga", receiver: "POL", picture: "f-crown",
    text: "In Riga cathedral, in the snow, the empty throne is filled. Zima can take the crown himself, or place it on a young prince and remain the power behind it.",
    options: [
      { text: "Zima crowns himself", ai: 50, modifiers: { milOutput: 0.045 } },
      { text: "Crown a prince, keep the regency", ai: 50, modifiers: { stability: 0.04 } },
    ],
  },
];
