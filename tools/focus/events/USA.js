'use strict';

module.exports = [
  {
    id: "usa_ev_neutrality", title: "Congress hears the neutrality bill", receiver: "USA", picture: "f-dove",
    text: "Shipping firms warn that a blanket ban could close Atlantic markets. The neutrality committee argues that licences might draw American ships into the war.",
    options: [
      { text: "Allow sales for cash and foreign pickup", ai: 70, modifiers: { civOutput: 0.045 } },
      { text: "Keep the shipping restrictions", ai: 30, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "usa_ev_destroyers", title: "Washington offers old destroyers", receiver: "ENG", picture: "f-ship",
    text: "The American offer includes ships for immediate escort duty. The Admiralty wants the ships, but the cabinet must agree to American access to Atlantic bases.",
    options: [
      { text: "Accept the destroyers and grant access", ai: 80, reward: { mil: 1 } },
      { text: "Keep sole access to the bases", ai: 20, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "usa_ev_lend_lease_britain", title: "American supplies are available", receiver: "ENG", picture: "f-factory",
    text: "Washington offers equipment without cash payment up front. The shipping ministry has room for either extra military shipments or urgently needed civilian material.",
    options: [
      { text: "Request military equipment", ai: 75, reward: { mil: 2 } },
      { text: "Request civilian materials", ai: 25, reward: { civ: 2 } },
    ],
  },
  {
    id: "usa_ev_lend_lease_china", title: "A lend-lease note reaches China", receiver: "CHI", picture: "f-factory",
    text: "Washington asks the Chinese cabinet what its next shipment should carry. Local commanders ask for weapons while engineers ask for supplies to repair transport links.",
    options: [
      { text: "Request weapons for the army", ai: 70, reward: { mil: 1 } },
      { text: "Request equipment for the railways", ai: 30, reward: { infra: 2 } },
    ],
  },
  {
    id: "usa_ev_atlantic_charter", title: "A proposed charter for the Atlantic", receiver: "ENG", picture: "f-handshake",
    text: "The American delegation asks Britain to endorse shared war aims. Members of the cabinet debate whether to commit publicly or keep cooperation at the level of supply.",
    options: [
      { text: "Publish the joint charter", ai: 70, modifiers: { ppPerDay: 0.045 } },
      { text: "Keep cooperation confined to supply", ai: 30, modifiers: { milOutput: 0.035 } },
    ],
  },
  {
    id: "usa_ev_war_vote", title: "Congress debates wartime priorities", receiver: "USA", picture: "f-swords",
    text: "The war vote has passed. The services want first call on new factories, while state governors argue that military expansion depends on trained replacements.",
    options: [
      { text: "Give war production first priority", ai: 65, modifiers: { milOutput: 0.045 } },
      { text: "Expand recruitment and training first", ai: 35, modifiers: { manpowerRate: 0.004 } },
    ],
  },
  {
    id: "usa_ev_aid_vote", title: "Congress renews equipment aid", receiver: "USA", picture: "f-dove",
    text: "Congress has chosen to keep the country out of combat. The supply committee can concentrate on production capacity or on funds to keep civilian exports open.",
    options: [
      { text: "Prioritise military production", ai: 65, modifiers: { milOutput: 0.045 } },
      { text: "Protect civilian exports", ai: 35, modifiers: { civOutput: 0.045 } },
    ],
  },
  {
    id: "usa_ev_brazil", title: "Washington proposes a defence pact", receiver: "BRA", picture: "f-handshake",
    text: "The American ambassador invites Brazil to ratify a pact limited to the Western Hemisphere. Ministers want assurance that Brazilian forces will stay under their own command.",
    options: [
      { text: "Join the Hemisphere Pact", ai: 70, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep national command independent", ai: 30, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "usa_ev_canada", title: "Ottawa receives an American offer", receiver: "CAN", picture: "f-handshake",
    text: "Washington offers Canada a place in an alliance confined to the Americas. Parliament weighs the offer against the freedom to pursue commitments across the Atlantic.",
    options: [
      { text: "Ratify the Hemisphere Pact", ai: 50, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep independent defence commitments", ai: 50, modifiers: { ppPerDay: 0.04 } },
    ],
  },
  {
    id: "usa_ev_technical", title: "American labor envoys call on Moscow", receiver: "SOV", picture: "f-gears",
    text: "Washington asks Soviet engineers to visit its public utilities. Moscow can send a delegation with the authority to make defence commitments or send civilian specialists alone.",
    options: [
      { text: "Send the engineers and issue a guarantee", ai: 55, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Send civilian engineers only", ai: 45, modifiers: { researchSpeed: 0.04 } },
    ],
  },
  {
    id: "usa_ev_mexico", title: "The Labor League invites Mexico", receiver: "MEX", picture: "f-handshake",
    text: "Washington’s labor government offers Mexico a seat in a new league. Union delegates press for cooperation while the foreign ministry calls for a separate defence policy.",
    options: [
      { text: "Join the American Labor League", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep the defence policy independent", ai: 35, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "usa_ev_santo_domingo_mission", title: "The American mission arrives", receiver: "DOM", picture: "f-anchor",
    text: "Washington's new executive offers to defend the Dominican Republic and asks for naval liaison at its ports. The cabinet can accept military cooperation or keep the talks at the level of commercial supply.",
    options: [
      { text: "Offer a reciprocal defence pledge", ai: 50, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Discuss commercial supply alone", ai: 50, modifiers: { civOutput: 0.04 } },
    ],
  },
  {
    id: "usa_ev_caribbean_charter", title: "Havana reviews the command charter", receiver: "CUB", picture: "f-handshake",
    text: "Washington offers Cuba a seat in its new Caribbean command. Cuban ministers debate whether the naval cover is worth giving the United States influence over their ports.",
    options: [
      { text: "Join the Caribbean Security Command", ai: 55, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep Cuban port policy independent", ai: 45, modifiers: { stability: 0.045 } },
    ],
  },
  {
    id: "usa_ev_recife_schedule", title: "Recife receives a shipping proposal", receiver: "BRA", picture: "f-ship",
    text: "The American board has offered a guarantee and a timetable for civilian cargoes. Brazil can make the guarantee reciprocal or sign the commercial schedule alone.",
    options: [
      { text: "Issue a reciprocal guarantee", ai: 55, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Sign the civilian shipping schedule", ai: 45, modifiers: { civOutput: 0.04 } },
    ],
  },
  {
    id: "usa_ev_american_neutrality", title: "Buenos Aires debates the neutral charter", receiver: "ARG", picture: "f-dove",
    text: "Washington invites Argentina to set common rules for Atlantic shipping. Ministers weigh the advantages of shared escort planning against binding their policy to a new league.",
    options: [
      { text: "Ratify the American Neutrality League", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Retain a separate neutrality policy", ai: 35, modifiers: { stability: 0.04 } },
    ],
  },
  {"id": "usa_ev_court_plan", "title": "Roosevelt takes on the Court", "receiver": "USA", "picture": "f-ballot", "text": "The Supreme Court has struck down several New Deal laws, and the justices are widely seen as obstructing the administration's program. Roosevelt is weighing whether to ask Congress for power to appoint extra justices, or to redraft the laws so they survive review.", "options": [{"text": "Send the court-reform bill to Congress", "ai": 70, "modifiers": {"ppPerDay": 0.04, "stability": -0.03}}, {"text": "Redraft the laws to satisfy the Court", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "usa_ev_recession", "title": "The 1937 recession deepens", "receiver": "USA", "picture": "f-coin", "text": "Spending cuts imposed in 1937 have pushed the economy into a sharp recession. Unemployment is rising again, and the administration must decide whether to resume heavy federal spending or to balance the budget.", "options": [{"text": "Resume heavy federal spending", "ai": 70, "modifiers": {"civOutput": 0.04}}, {"text": "Balance the budget", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "usa_ev_bomber_choice", "title": "Bomber choice looms over the Air Corps", "receiver": "USA", "picture": "f-plane", "text": "The Air Corps wants Boeing's four-engine B-17, but it costs about twice as much as the twin-engine Douglas B-18. The War Department is weighing whether to buy mostly cheaper B-18s or to commit to the B-17.", "options": [{"text": "Buy mostly cheaper B-18s", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Commit to the B-17", "ai": 30, "modifiers": {"researchSpeed": 0.035}}]},
  {"id": "usa_ev_destroyers_bases", "title": "Destroyers traded for British bases", "receiver": "USA", "picture": "f-ship", "text": "Britain urgently needs escorts, and the United States holds fifty old destroyers in reserve. Roosevelt must decide whether to trade them for leases on British bases by executive agreement or to ask Congress to vote on the deal.", "options": [{"text": "Trade destroyers for base leases", "ai": 70, "modifiers": {"ppPerDay": 0.04, "stability": -0.03}}, {"text": "Ask Congress to vote on it", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "usa_ev_peacetime_draft", "title": "Peacetime draft on the agenda", "receiver": "USA", "picture": "f-shield", "text": "The Selective Training and Service Act would bring in the first peacetime draft in American history. Congress must decide whether to pass the draft or to rely on volunteers instead.", "options": [{"text": "Pass the selective service act", "ai": 70, "modifiers": {"manpowerRate": 0.004}}, {"text": "Rely on volunteers", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "usa_ev_ndrc", "title": "Scientific research committee proposed", "receiver": "USA", "picture": "f-gears", "text": "Vannevar Bush proposes a National Defense Research Committee to put civilian scientists and universities to work on weapons research. Roosevelt must decide whether to create the committee or to leave research to the Army and Navy.", "options": [{"text": "Create the research committee", "ai": 70, "modifiers": {"researchSpeed": 0.035}}, {"text": "Leave research to Army and Navy", "ai": 30, "modifiers": {"milOutput": 0.025}}]},
  {"id": "usa_ev_selective_service", "title": "Peacetime Draft", "receiver": "USA", "picture": "f-soldier", "text": "September 1940. Congress debates the Burke-Wadsworth bill, the first peacetime draft in American history, registering men aged twenty-one to thirty-five. Isolationists call it a step toward war. Roosevelt can sign it, or keep the army to volunteers.", "options": [{"text": "Sign the Burke-Wadsworth bill", "ai": 70, "modifiers": {"manpowerRate": 0.004}}, {"text": "Keep the army to volunteers", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "usa_ev_two_ocean_navy", "title": "Two-Ocean Navy", "receiver": "USA", "picture": "f-anchor", "text": "July 1940. After the fall of France, Congressman Carl Vinson's Two-Ocean Navy Act would enlarge the fleet by about seventy per cent, with new carriers and battleships. Congress can fund it in full, or keep the money for civilian work.", "options": [{"text": "Fund the Two-Ocean Navy in full", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Keep the money for civilian work", "ai": 30, "modifiers": {"civOutput": 0.035}}]},
  {"id": "usa_ev_fair_labor", "title": "Fair Labor Standards", "receiver": "USA", "picture": "f-ballot", "text": "June 1938. Congress passes the Fair Labor Standards Act: a minimum wage of twenty-five cents an hour, a forty-four hour week, and limits on child labour. Southern employers resist. Roosevelt can sign it, or leave wages to the states.", "options": [{"text": "Sign the Fair Labor Standards Act", "ai": 70, "modifiers": {"stability": 0.04}}, {"text": "Leave wages to the states", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "usa_ev_rural_electrification", "title": "Loans for farm cooperatives", "receiver": "USA", "picture": "f-factory", "text": "May 1936. The Rural Electrification Act lets the federal government lend money to farm cooperatives to build power lines, since private utilities say farms are not worth wiring. Roosevelt can back the loans, or leave it to the utilities.", "options": [{"text": "Back the cooperative loans", "ai": 70, "modifiers": {"civOutput": 0.035}}, {"text": "Leave it to the utilities", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "usa_ev_fifty_thousand", "title": "Fifty thousand aircraft a year", "receiver": "USA", "picture": "f-plane", "text": "May 1940. Roosevelt asks Congress for the production of fifty thousand aircraft a year. The War Department doubts the factories can do it. Congress can fund the target, or set a smaller one.", "options": [{"text": "Fund the fifty-thousand target", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Set a smaller target", "ai": 30, "modifiers": {"civOutput": 0.035}}]},
  {"id": "usa_ev_flint_strike", "title": "The Flint sit-down strike", "receiver": "USA", "picture": "f-fist", "text": "January 1937. Auto workers sit down inside General Motors plants at Flint, Michigan, and the company wants them cleared. Governor Frank Murphy and Roosevelt can press both sides to bargain, or support clearing the plants by force.", "options": [{"text": "Mediate", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Support clearing by force", "ai": 30, "modifiers": {"ppPerDay": 0.03, "stability": -0.03}}]},
  {"id": "usa_ev_relief_1938", "title": "Relief and budget", "receiver": "USA", "picture": "f-house", "text": "April 1938. With the economy back in recession, Roosevelt asks Congress for new spending on relief and public works. Treasury Secretary Henry Morgenthau wants a balanced budget instead; Roosevelt can spend or hold the budget.", "options": [{"text": "Spend on relief and public works", "ai": 70, "modifiers": {"civOutput": 0.035}}, {"text": "Hold the budget", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "usa_ev_defense_bonds", "title": "Savings for Defense", "receiver": "USA", "picture": "f-book", "text": "May 1941. Treasury Secretary Henry Morgenthau proposes Defense Savings Bonds sold to ordinary Americans, from twenty-five dollars, and stamps for children. Some advisers want higher taxes instead. Roosevelt can launch the bonds, or raise taxes.", "options": [{"text": "Sell defense bonds", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Raise taxes", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "usa_ev_last_cars", "title": "Cars for the Fight", "receiver": "USA", "picture": "f-factory", "text": "February 1942. Donald Nelson's War Production Board orders the car makers to stop building cars for civilians and turn their plants to tanks, engines and aircraft. Dealers and buyers protest. Washington can enforce the order, or let some civilian output go on.", "options": [{"text": "Enforce the order", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Let some civilian output go on", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "usa_ev_armored_force", "title": "The Armored Force", "receiver": "USA", "picture": "f-tank", "text": "July 1940. After the fall of France, the War Department can create a separate Armored Force under General Adna Chaffee, taking the tanks away from the cavalry and the infantry, who both object. Or the tanks can stay with the old branches.", "options": [{"text": "Create a separate Armored Force", "ai": 70, "modifiers": {"researchSpeed": 0.03}}, {"text": "Keep tanks with the old branches", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "usa_ev_coastal_convoys", "title": "Coastal Convoys", "receiver": "USA", "picture": "f-sub", "text": "January 1942. German U-boats sink tankers off the American east coast, outlined against the lights of coastal towns. Admiral Ernest King has few escorts. He can let ships sail alone until escorts are ready, or start coastal convoys and a blackout at once.", "options": [{"text": "Let ships sail alone", "ai": 70, "modifiers": {"civOutput": 0.03}}, {"text": "Start coastal convoys and a blackout", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "usa_ev_merlin_mustang", "title": "The Long-Range Escort", "receiver": "USA", "picture": "f-plane", "text": "1942. British and American engineers fit the Rolls-Royce Merlin engine into the P-51 Mustang, giving a fighter fast and long-ranged enough to escort bombers deep into Germany. The Army Air Forces can order it in large numbers, or keep building the types already in production.", "options": [{"text": "Order the Merlin Mustang in large numbers", "ai": 70, "modifiers": {"milOutput": 0.035}}, {"text": "Keep building the current types", "ai": 30, "modifiers": {"civOutput": 0.03}}]},
  {"id": "usa_ev_little_steel", "title": "The Little Steel Formula", "receiver": "USA", "picture": "f-coin", "text": "July 1942. The National War Labor Board settles the Little Steel case with a formula: wage rises are held to fifteen per cent above January 1941. The unions keep their no-strike pledge but resent the cap. The board can adopt the formula, or let wages rise.", "options": [{"text": "Adopt the formula", "ai": 70, "modifiers": {"milOutput": 0.03}}, {"text": "Let wages rise", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "usa_ev_gi_bill", "title": "The GI Bill", "receiver": "USA", "picture": "f-book", "text": "June 1944. Congress passes the GI Bill: college fees, home loans and unemployment pay for returning veterans. Some members call it far too costly. Roosevelt can sign it, or ask for a smaller bill.", "options": [{"text": "Sign the bill", "ai": 70, "modifiers": {"stability": 0.04}}, {"text": "Ask for a smaller bill", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "usa_ev_escalator_clause", "title": "The 16-Inch Question", "receiver": "USA", "picture": "f-anchor", "text": "1937. The navy's new North Carolina class battleships were designed for 14-inch guns under the naval treaty. Japan has refused the limit, so the navy can use the treaty's escalator clause and fit 16-inch guns, at the cost of redesign and delay.", "options": [{"text": "Use the escalator clause and fit 16-inch guns", "ai": 70, "modifiers": {"researchSpeed": 0.03}}, {"text": "Keep the 14-inch treaty designs", "ai": 30, "modifiers": {"milOutput": 0.035}}]},
  {"id": "usa_ev_cash_and_carry", "title": "The Arms Embargo", "receiver": "USA", "picture": "f-coin", "text": "November 1939. War has begun in Europe. President Roosevelt asks Congress to end the arms embargo, so Britain and France may buy American arms if they pay in cash and carry them in their own ships. Congress can pass it, or keep the embargo.", "options": [{"text": "Allow cash and carry", "ai": 70, "modifiers": {"milOutput": 0.03}}, {"text": "Keep the embargo", "ai": 30, "modifiers": {"stability": 0.03}}]},
];
