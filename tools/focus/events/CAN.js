'use strict';

module.exports = [
  {
    id: "can_ev_war_vote", title: "Ottawa prepares its own war vote", receiver: "CAN", picture: "f-ballot",
    text: "Parliament wants the decision on entering the war to be Canadian. It must also decide whether overseas service would rely on volunteers or require national registration.",
    options: [
      { text: "Build an overseas volunteer register", ai: 70, modifiers: { manpowerRate: 0.004 } },
      { text: "Register personnel for home defence", ai: 30, modifiers: { stability: 0.05 } },
    ],
  },
  {
    id: "can_ev_ogdensburg", title: "Ottawa proposes continental planning", receiver: "USA", picture: "f-map",
    text: "Canada proposes a permanent board to coordinate border defence and aviation. Washington can back it with a defensive guarantee.",
    options: [
      { text: "Create the board and guarantee Canada", ai: 70, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Create a planning board only", ai: 30, modifiers: { researchSpeed: 0.035 } },
    ],
  },
  {
    id: "can_ev_newfoundland", title: "Ottawa seeks Newfoundland escort bases", receiver: "ENG", picture: "f-anchor",
    text: "Canada wants facilities to escort shipping from Newfoundland. Britain can add a guarantee of Canadian territory to the port agreement.",
    options: [
      { text: "Open the bases and guarantee Canada", ai: 70, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Open the bases without a formal guarantee", ai: 30, modifiers: { milOutput: 0.035 } },
    ],
  },
  {
    id: "can_ev_iceland", title: "Ottawa offers Iceland an Atlantic pact", receiver: "ICE", picture: "f-handshake",
    text: "Canada offers wharf improvements and a joint patrol agreement. Iceland can join the pact or limit cooperation to a civilian port accord.",
    options: [
      { text: "Join the North Atlantic Patrol Pact", ai: 60, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Agree to civilian port improvements", ai: 40, reward: { infra: 1 } },
    ],
  },
  {
    id: "can_ev_convoy_program", title: "The cabinet assigns Canadian escorts", receiver: "CAN", picture: "f-ship",
    text: "The navy asks Parliament to choose between escort construction and protecting scarce civilian shipping capacity.",
    options: [
      { text: "Give escort construction first priority", ai: 65, modifiers: { milOutput: 0.05 } },
      { text: "Protect commercial tonnage", ai: 35, modifiers: { civOutput: 0.045 } },
    ],
  },
  {
    id: "can_ev_dominion_league", title: "Who controls relief?", receiver: "CAN", picture: "f-fist",
    text: "League organizers want to condition federal relief on joining their service corps, while factory owners demand control over the placements.",
    options: [
      { text: "Put relief under the service corps", ai: 60, modifiers: { manpowerRate: 0.003 } },
      { text: "Let employers allocate placements", ai: 40, modifiers: { milOutput: 0.03 } },
    ],
  },
  {
    id: "can_ev_relief_congress", title: "The depots answer the strike", receiver: "CAN", picture: "f-star",
    text: "Railway crews offer to keep food moving during the transfer of power if the congress recognizes their shop committees.",
    options: [
      { text: "Recognize the railway committees", ai: 60, modifiers: { civOutput: 0.03 } },
      { text: "Put supply under the congress", ai: 40, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "can_ev_dominion_independence", title: "A federal defence budget", receiver: "CAN", picture: "f-shield",
    text: "Provincial premiers will fund an independent defence policy if they can settle who controls the reserve depots.",
    options: [
      { text: "Give the provinces depot authority", ai: 60, modifiers: { stability: 0.03 } },
      { text: "Establish a federal reserve board", ai: 40, modifiers: { manpowerRate: 0.003 } },
    ],
  },
  {"id": "can_ev_nrma", "title": "King's Home Defence Promise", "receiver": "CAN", "picture": "f-shield", "text": "June 1940. France is falling, and Prime Minister William Lyon Mackenzie King has promised Quebec there will be no conscription for overseas service. His government can call men up for home defence only, or conscript them for service overseas and break the promise.", "options": [{"text": "Conscript for home defence only", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Conscript for service overseas", "ai": 30, "modifiers": {"manpowerRate": 0.004, "stability": -0.03}}]},
  {"id": "can_ev_plebiscite", "title": "King's Plebiscite Question", "receiver": "CAN", "picture": "f-ballot", "text": "April 1942. Prime Minister William Lyon Mackenzie King asks voters to release his government from its no-conscription promise: \"not necessarily conscription, but conscription if necessary.\" English Canada would vote yes and Quebec no. He can hold the vote, or keep the promise without asking.", "options": [{"text": "Hold the plebiscite", "ai": 70, "modifiers": {"ppPerDay": 0.04, "stability": -0.03}}, {"text": "Keep the promise without asking", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "can_ev_conscripts_overseas", "title": "Conscripts for Europe", "receiver": "CAN", "picture": "f-flag", "text": "November 1944. Infantry losses in Europe outrun volunteers, and Prime Minister William Lyon Mackenzie King can send 16,000 home-defence conscripts overseas, angering Quebec, or keep the overseas army made up of volunteers only.", "options": [{"text": "Send the conscripts overseas", "ai": 70, "modifiers": {"manpowerRate": 0.004, "stability": -0.03}}, {"text": "Keep volunteers only", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "can_ev_declaration", "title": "The Special Session", "receiver": "CAN", "picture": "f-ballot", "text": "September 1939. Britain has declared war on Germany, but Mackenzie King has promised that Canada's own Parliament will decide. Called to a special session, Parliament can vote for war a week after Britain, or keep Canada out.", "options": [{"text": "Vote for war", "ai": 70, "modifiers": {"manpowerRate": 0.004}}, {"text": "Keep Canada out", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "can_ev_ogdensburg_board", "title": "Meeting at Ogdensburg", "receiver": "CAN", "picture": "f-handshake", "text": "August 1940. After the fall of France, President Roosevelt meets Mackenzie King at Ogdensburg and offers a Permanent Joint Board on Defence for North America. King can agree, tying Canada's defence to the United States, or keep to the Commonwealth alone.", "options": [{"text": "Sign at Ogdensburg", "ai": 70, "modifiers": {"researchSpeed": 0.03}}, {"text": "Keep to the Commonwealth alone", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
];
