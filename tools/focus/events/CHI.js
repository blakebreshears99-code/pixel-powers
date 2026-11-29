'use strict';

module.exports = [
  {
    id: "chi_ev_xian_terms", title: "Nanjing proposes the United Front", receiver: "PRC", picture: "f-handshake",
    text: "After the Xi’an negotiations, Nanjing proposes a joint front against Japan and recognizes separate Communist field commands for the duration.",
    options: [
      { text: "Join the Chinese United Front", ai: 85, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Coordinate supply under separate command", ai: 15, modifiers: { milOutput: 0.04 } },
    ],
  },
  {
    id: "chi_ev_wuhan_evacuation", title: "Wuhan prepares for evacuation", receiver: "CHI", picture: "f-factory",
    text: "Japanese advances threaten the central Yangtze. The evacuation committee must allocate scarce river transport between machine tools and training depots.",
    options: [
      { text: "Send the machinery upriver", ai: 65, modifiers: { civOutput: 0.055 } },
      { text: "Move the training depots first", ai: 35, modifiers: { manpowerRate: 0.004 } },
    ],
  },
  {
    id: "chi_ev_guangxi", title: "Guangxi considers the federation", receiver: "GXC", picture: "f-ballot",
    text: "The proposed federal charter preserves local budgets and invites Guangxi to a permanent council for common defence.",
    options: [
      { text: "Join the Chinese federation", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Limit cooperation to the railway", ai: 35, reward: { infra: 1 } },
    ],
  },
  {
    id: "chi_ev_yunnan", title: "Kunming weighs a supply agreement", receiver: "YUN", picture: "f-rail",
    text: "Nanjing asks Kunming to reserve freight space for imports from Burma. Yunnan can supplement the agreement with a defensive guarantee.",
    options: [
      { text: "Guarantee China and reserve freight space", ai: 60, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Keep the agreement commercial", ai: 40, modifiers: { civOutput: 0.04 } },
    ],
  },
  {
    id: "chi_ev_truce", title: "Nanjing proposes an armistice", receiver: "JAP", picture: "f-dove",
    text: "A civilian delegation proposes a ceasefire and negotiations over the North China railway. The Chinese proposal leaves sovereignty claims open for discussion.",
    options: [
      { text: "Accept a ceasefire with China", ai: 25, actions: [{ type: "peace", target: "FROM" }] },
      { text: "Break off negotiations", ai: 75, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "chi_ev_soviet_credit", title: "China asks Moscow for aircraft credit", receiver: "SOV", picture: "f-plane",
    text: "Chinese diplomats request credit for flying schools and aircraft. A public guarantee would signal deeper Soviet involvement.",
    options: [
      { text: "Extend the credit and guarantee China", ai: 60, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Limit support to technical advisers", ai: 40, modifiers: { researchSpeed: 0.035 } },
    ],
  },
  {
    id: "chi_ev_blue_shirt_directorate", title: "The garrisons want a say", receiver: "CHI", picture: "f-fist",
    text: "Whampoa officers back the new directorate but demand a decision on whether military commissioners can overrule party officials.",
    options: [
      { text: "Assign authority to the garrisons", ai: 60, modifiers: { milOutput: 0.03 } },
      { text: "Keep authority with party delegates", ai: 40, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "chi_ev_red_reconstruction", title: "The grain accounts open", receiver: "CHI", picture: "f-star",
    text: "Village delegates want rent reductions immediately, while urban delegates ask the congress to first rebuild the grain trade.",
    options: [
      { text: "Publish the new village rent ceilings", ai: 60, modifiers: { stability: 0.03 } },
      { text: "Reopen the grain exchanges", ai: 40, modifiers: { civOutput: 0.03 } },
    ],
  },
  {"id": "chi_ev_xian", "title": "Chiang held at Xi'an", "receiver": "CHI", "picture": "f-handshake", "text": "Zhang Xueliang has detained Chiang Kai-shek in Xi'an and demands that the government end the war against the Communists and unite against Japan. His release depends on an answer.", "options": [{"text": "Agree to a united front", "ai": 70, "modifiers": {"stability": 0.04}}, {"text": "Refuse and resume campaigns", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "chi_ev_shanghai", "title": "Japan strikes at Shanghai", "receiver": "CHI", "picture": "f-shield", "text": "Japanese forces have attacked Shanghai. The German-trained divisions of the Central Army stand ready to defend the city or to be held back inland for a longer war.", "options": [{"text": "Commit best divisions to Shanghai", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Withdraw divisions inland early", "ai": 30, "modifiers": {"manpowerRate": 0.004}}]},
  {"id": "chi_ev_yellow_river", "title": "Japanese columns near Zhengzhou", "receiver": "CHI", "picture": "f-map", "text": "Japanese columns advance toward Zhengzhou along the Yellow River. Breaking the dikes at Huayuankou could flood their path, but would drown and displace many Chinese civilians.", "options": [{"text": "Break the dikes at Huayuankou", "ai": 70, "modifiers": {"milOutput": 0.04, "stability": -0.03}}, {"text": "Defend Zhengzhou without flooding", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "chi_ev_soviet_aid", "title": "Moscow offers aircraft and arms", "receiver": "CHI", "picture": "f-plane", "text": "After the Sino-Soviet Non-Aggression Pact, Moscow offers aircraft, arms and volunteer pilots, to be delivered overland through Lanzhou. The government must decide whether to accept them.", "options": [{"text": "Accept Soviet aircraft and volunteers", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Rely on German advisers and Western purchases", "ai": 30, "modifiers": {"researchSpeed": 0.03}}]},
  {"id": "chi_ev_burma_road", "title": "Burma Road under construction", "receiver": "CHI", "picture": "f-rail", "text": "A road from Kunming to Lashio in British Burma would give China a supply route to the sea. A mass labour levy could finish it quickly but would burden the people; paid contractors would be slower but gentler.", "options": [{"text": "Build fast with a labour levy", "ai": 70, "modifiers": {"civOutput": 0.04, "stability": -0.03}}, {"text": "Build slowly with paid contractors", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "chi_ev_flying_tigers", "title": "Chennault proposes American volunteers", "receiver": "CHI", "picture": "f-star", "text": "Claire Chennault proposes an American Volunteer Group of U.S. pilots and P-40 fighters to defend Chinese cities and the Burma Road. The government must decide whether to accept.", "options": [{"text": "Accept the American Volunteer Group", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Send pilots to train in the United States", "ai": 30, "modifiers": {"researchSpeed": 0.035}}]},
  {"id": "chi_ev_resources_plan", "title": "Resources plan", "receiver": "CHI", "picture": "f-factory", "text": "1936. The National Resources Commission under Weng Wenhao drafts a three-year plan for state heavy industry: steel, coal, power and machinery, much of it in the interior. Chiang Kai-shek's government can adopt it or buy arms abroad.", "options": [{"text": "Adopt the three-year plan", "ai": 70, "modifiers": {"civOutput": 0.035}}, {"text": "Buy arms abroad", "ai": 30, "modifiers": {"milOutput": 0.03}}]},
  {"id": "chi_ev_yangtze_evacuation", "title": "Machines upriver", "receiver": "CHI", "picture": "f-ship", "text": "October 1938. As Japanese armies close on Wuhan, Lu Zuofu's Minsheng steamers can carry factory machines and workers up the Yangtze through the gorges to Sichuan. The government can ship the plants upriver or destroy what cannot be saved.", "options": [{"text": "Ship the plants upriver", "ai": 70, "modifiers": {"milOutput": 0.035}}, {"text": "Destroy what cannot be saved", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "chi_ev_xian", "title": "The Xi'an Demand", "receiver": "CHI", "picture": "f-handshake", "text": "December 1936. At Xi'an, Chiang Kai-shek is held prisoner by his own commander Zhang Xueliang, who demands that the government stop fighting the Communists and turn against Japan. Chiang can accept a united front with the Communists, or refuse and stay a prisoner.", "options": [{"text": "Accept the united front", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Refuse and stay a prisoner", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "chi_ev_burma_road", "title": "The Kunming Road", "receiver": "CHI", "picture": "f-rail", "text": "1938. With the coast falling to Japan, the government can call up some 200,000 labourers to cut a road over the mountains from Kunming to Burma by hand, or spend the effort nearer the front.", "options": [{"text": "Build the road", "ai": 70, "modifiers": {"civOutput": 0.03}}, {"text": "Spend the effort nearer the front", "ai": 30, "modifiers": {"manpowerRate": 0.003}}]},
  {"id": "chi_ev_ramgarh", "title": "The Ramgarh Offer", "receiver": "CHI", "picture": "f-soldier", "text": "1942. After the retreat from Burma, American General Joseph Stilwell offers to train and equip Chinese divisions at Ramgarh in India with American weapons. Chiang Kai-shek can send the troops, or keep his soldiers in China under his own command.", "options": [{"text": "Send the troops to India", "ai": 70, "modifiers": {"milOutput": 0.03}}, {"text": "Keep soldiers in China", "ai": 30, "modifiers": {"stability": 0.03}}]},
];
