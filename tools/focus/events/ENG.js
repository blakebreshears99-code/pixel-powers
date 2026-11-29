'use strict';

module.exports = [
  {
    id: "eng_ev_canada", title: "An Allied treaty reaches Ottawa", receiver: "CAN", picture: "f-handshake",
    text: "London asks Canada to sign the new Allied Pact. Deputies demand a vote on whether future defence decisions will be made jointly.",
    options: [
      { text: "Ratify the Allied Pact", ai: 80, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep the defence vote in Ottawa", ai: 20, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "eng_ev_munich", title: "The Munich delegation wires London", receiver: "ENG", picture: "f-dove",
    text: "The delegation reports that Prague is waiting outside the main talks. The cabinet can endorse the draft settlement or state publicly that it will help defend Czechoslovakia.",
    options: [
      { text: "Endorse the settlement", ai: 75, modifiers: { stability: 0.04 } },
      { text: "Give Prague a public guarantee", ai: 25, actions: [{ type: "guarantee", target: "CZE" }] },
    ],
  },
  {
    id: "eng_ev_warsaw", title: "London publishes its pledge", receiver: "POL", picture: "f-shield",
    text: "The British government has publicly promised to help defend Poland. Warsaw must decide whether to request formal alliance membership or keep the pledge as its only commitment.",
    options: [
      { text: "Join the Allied Pact", ai: 70, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Accept just the guarantee", ai: 30, modifiers: { stability: 0.045 } },
    ],
  },
  {
    id: "eng_ev_charter", title: "London proposes an Atlantic Charter", receiver: "USA", picture: "f-handshake",
    text: "Britain asks the United States to ratify a common charter and join its alliance. Critics in Congress want any cooperation to stop at civilian supply.",
    options: [
      { text: "Ratify the charter and join the pact", ai: 55, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Approve civilian supply only", ai: 45, reward: { civ: 1 } },
    ],
  },
  {
    id: "eng_ev_australia", title: "Australia debates the Crown charter", receiver: "AST", picture: "f-crown",
    text: "The charter offers Canberra a standing vote and calls for joint plans in the Pacific. Parliament must decide whether a royal league is worth a new defence obligation.",
    options: [
      { text: "Ratify the Crown League charter", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep Australian defence decisions local", ai: 35, modifiers: { stability: 0.045 } },
    ],
  },
  {
    id: "eng_ev_new_zealand", title: "A royal envoy arrives in Wellington", receiver: "NZL", picture: "f-crown",
    text: "The envoy says every dominion can appoint its own defence delegate. The cabinet asks whether the existing British guarantee is enough.",
    options: [
      { text: "Take a seat in the Crown League", ai: 75, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep the existing guarantee alone", ai: 25, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "eng_ev_spanish_maritime", title: "A pact from British dockworkers", receiver: "SPR", picture: "f-handshake",
    text: "London’s workers cabinet offers a seat in its maritime pact. Naval officers say crews are ready to cooperate, but ask who will decide where Spanish ships patrol.",
    options: [
      { text: "Ratify the maritime pact", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep the fleet under separate orders", ai: 35, modifiers: { milOutput: 0.035 } },
    ],
  },
  {
    id: "eng_ev_berlin", title: "London proposes a North Sea Pact", receiver: "GER", picture: "f-handshake",
    text: "The British emergency cabinet offers Berlin a seat in a new pact. Its terms put London in charge of maritime planning, even if the German staff prefers a pact of its own.",
    options: [
      { text: "Join the British pact", ai: 40, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep a separate command", ai: 60, modifiers: { milOutput: 0.04 } },
    ],
  },
  {
    id: "eng_ev_irish_terms", title: "A British envoy presents terms", receiver: "IRE", picture: "f-chain",
    text: "A British note requires Dublin to transfer control of foreign affairs to London. The Irish cabinet can accept supervision or order the army to resist.",
    options: [
      { text: "Accept a British protectorate", ai: 25, actions: [{ type: "puppet", target: "ROOT", by: "FROM" }] },
      { text: "Reject the demand and resist", ai: 75, actions: [{ type: "war", target: "FROM" }] },
    ],
  },
  {
    id: "eng_ev_crown", title: "The palace wants a decision", receiver: "ENG", picture: "f-crown",
    text: "Supporters of the king have drafted a statement backing him. Some say Westminster must debate it in daylight if the new ministry is to win lasting support.",
    options: [
      { text: "Put the question to Parliament", ai: 65, modifiers: { stability: 0.05 } },
      { text: "Issue a palace proclamation", ai: 35, modifiers: { ppPerDay: 0.05 } },
    ],
  },
  {
    id: "eng_ev_emergency", title: "The unions reject emergency rule", receiver: "ENG", picture: "f-fist",
    text: "Union officers announce a stoppage unless the cabinet agrees to talks. The home secretary asks for police authority while the Treasury warns that work at the docks could halt.",
    options: [
      { text: "Give police more emergency powers", ai: 65, modifiers: { ppPerDay: 0.045 } },
      { text: "Concede an emergency pay settlement", ai: 35, modifiers: { stability: 0.045 } },
    ],
  },
  {"id": "eng_ev_conscription", "title": "Peacetime Conscription", "receiver": "ENG", "picture": "f-soldier", "text": "April 1939. After Prague falls, Neville Chamberlain's government proposes the Military Training Act: six months of service for men aged twenty and twenty-one, the first peacetime conscription in Britain. Labour opposes it. The cabinet can bring in the act, or rely on volunteers.", "options": [{"text": "Introduce the Military Training Act", "ai": 70, "modifiers": {"manpowerRate": 0.004}}, {"text": "Rely on volunteers", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "eng_ev_shadow_factories", "title": "Shadow Factories", "receiver": "ENG", "picture": "f-factory", "text": "1936. The Air Ministry asks motor firms such as Austin and Rootes to run new aero-engine plants paid for by the government, alongside their car works. The cabinet can fund the shadow factories, or keep orders with the established aircraft firms.", "options": [{"text": "Fund the shadow factories", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Keep orders with established aircraft firms", "ai": 30, "modifiers": {"civOutput": 0.03}}]},
  {"id": "eng_ev_may_1940", "title": "Choosing a Successor", "receiver": "ENG", "picture": "f-speech", "text": "May 1940. After the Norway debate Neville Chamberlain resigns. The choice of successor lies between Winston Churchill, who will fight on, and Lord Halifax, who is open to asking about terms. Labour will serve under Churchill.", "options": [{"text": "Choose Winston Churchill", "ai": 70, "modifiers": {"stability": 0.04}}, {"text": "Choose Lord Halifax", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "eng_ev_fourteen_inch", "title": "Guns for the new battleships", "receiver": "ENG", "picture": "f-anchor", "text": "1936. The Admiralty must order the guns for the new King George V class battleships. Treaty talks may limit guns to 14 inches; waiting for 16-inch guns would delay the ships for a year or more. The Admiralty can order 14-inch guns now, or wait.", "options": [{"text": "Accept 14-inch guns now", "ai": 70, "modifiers": {"milOutput": 0.035}}, {"text": "Wait for 16-inch guns", "ai": 30, "modifiers": {"researchSpeed": 0.03}}]},
  {"id": "eng_ev_spitfire_order", "title": "Two fighters, one order", "receiver": "ENG", "picture": "f-plane", "text": "June 1936. The Air Ministry orders 600 Hawker Hurricanes and 310 Supermarine Spitfires. The Spitfire is faster but harder to build. The ministry can order both types, or put all its money into the simpler Hurricane.", "options": [{"text": "Order both fighters", "ai": 70, "modifiers": {"researchSpeed": 0.03}}, {"text": "Put all money into Hurricanes", "ai": 30, "modifiers": {"milOutput": 0.035}}]},
  {"id": "eng_ev_chain_home", "title": "A radar chain along the coast", "receiver": "ENG", "picture": "f-radar", "text": "1936. Robert Watson-Watt's radio trials detect aircraft far out to sea. Henry Tizard's committee asks for a chain of radar stations along the coast. The cabinet can build the chain, or spend the money on more fighters.", "options": [{"text": "Build the radar chain", "ai": 70, "modifiers": {"researchSpeed": 0.035}}, {"text": "Spend on fighters", "ai": 30, "modifiers": {"milOutput": 0.03}}]},
  {"id": "eng_ev_pied_piper", "title": "Evacuating the city children", "receiver": "ENG", "picture": "f-house", "text": "September 1939. As war begins, the government plans to move about one and a half million people, most of them schoolchildren, from the cities to the countryside. Many families resist parting. The cabinet can carry out the evacuation, or leave the choice to families.", "options": [{"text": "Carry out the evacuation", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Leave the choice to families", "ai": 30, "modifiers": {"civOutput": 0.03}}]},
  {"id": "eng_ev_beveridge", "title": "The post-war promise", "receiver": "ENG", "picture": "f-book", "text": "December 1942. William Beveridge's report proposes social insurance for all, from the cradle to the grave, and the public buys it in huge numbers. Churchill's coalition can promise to act after victory, or bring in the plan at once.", "options": [{"text": "Promise to act after victory", "ai": 70, "modifiers": {"ppPerDay": 0.03}}, {"text": "Bring the plan in at once", "ai": 30, "modifiers": {"stability": 0.04}}]},
  {"id": "eng_ev_local_defence", "title": "Volunteers and Rifles", "receiver": "ENG", "picture": "f-soldier", "text": "May 1940. Anthony Eden broadcasts an appeal for Local Defence Volunteers, men too old or too young for the army. Hundreds of thousands come forward within days, but there are few rifles. The War Office can take every volunteer, or keep the force small and armed.", "options": [{"text": "Take every volunteer", "ai": 70, "modifiers": {"manpowerRate": 0.003}}, {"text": "Keep the force small and armed", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "eng_ev_double_territorials", "title": "Doubling the Territorials", "receiver": "ENG", "picture": "f-soldier", "text": "March 1939. After Prague falls, War Minister Leslie Hore-Belisha announces that the Territorial Army will be doubled in size. The army has barely enough equipment for the units it has. The cabinet can double the force or spend the money on equipment first.", "options": [{"text": "Double the Territorial Army", "ai": 70, "modifiers": {"manpowerRate": 0.003}}, {"text": "Fund equipment first", "ai": 30, "modifiers": {"milOutput": 0.03}}]},
  {"id": "eng_ev_tube_shelters", "title": "Shelter in the Underground", "receiver": "ENG", "picture": "f-house", "text": "September 1940. As the Blitz begins, Londoners push into Underground stations to shelter from the bombs. The government banned this, fearing people would not come up again to work. It can open the stations as shelters or keep the ban.", "options": [{"text": "Open the stations as shelters", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Keep the ban", "ai": 30, "modifiers": {"civOutput": 0.03}}]},
  {"id": "eng_ev_parachute_troops", "title": "Parachute Troops", "receiver": "ENG", "picture": "f-plane", "text": "June 1940. Winston Churchill asks for a corps of five thousand parachute troops. The army has no aircraft to spare and doubts the idea. The War Office can raise the parachute force, or keep the men for the home defence.", "options": [{"text": "Raise the parachute force", "ai": 70, "modifiers": {"researchSpeed": 0.03}}, {"text": "Keep the men for home defence", "ai": 30, "modifiers": {"manpowerRate": 0.003}}]},
  {"id": "eng_ev_rationing", "title": "The Rationing Question", "receiver": "ENG", "picture": "f-house", "text": "January 1940. The Ministry of Food begins rationing bacon, butter and sugar, to share out scarce food fairly while ships are sunk. Some newspapers call it needless. The government can ration now, or rely on price controls.", "options": [{"text": "Ration now", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Rely on price controls", "ai": 30, "modifiers": {"civOutput": 0.03}}]},
  {"id": "eng_ev_tizard_mission", "title": "Tizard's Mission", "receiver": "ENG", "picture": "f-radar", "text": "August 1940. Churchill's cabinet can send Henry Tizard's mission to the still neutral United States with Britain's best scientific secrets, among them the new cavity magnetron for radar, in return for American production and research, or keep the secrets.", "options": [{"text": "Send the Tizard mission", "ai": 70, "modifiers": {"researchSpeed": 0.035}}, {"text": "Keep the secrets", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "eng_ev_abdication", "title": "The King's Marriage", "receiver": "ENG", "picture": "f-crown", "text": "December 1936. King Edward VIII wishes to marry Wallis Simpson, an American twice divorced. Prime Minister Stanley Baldwin and the Dominion governments can tell him to choose between the marriage and the throne, or look for a compromise that lets him keep both.", "options": [{"text": "Insist on abdication", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Seek a compromise", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "eng_ev_dynamo", "title": "Trapped at Dunkirk", "receiver": "ENG", "picture": "f-ship", "text": "May 1940. The British Expeditionary Force is cut off around Dunkirk. Churchill's war cabinet can order the navy and hundreds of small civilian boats to bring it home across the Channel, leaving its heavy equipment behind, or order it to fight on in France.", "options": [{"text": "Evacuate the army", "ai": 70, "modifiers": {"manpowerRate": 0.004}}, {"text": "Fight on in France", "ai": 30, "modifiers": {"milOutput": 0.03}}]},
];
