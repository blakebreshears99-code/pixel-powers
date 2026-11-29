'use strict';

module.exports = [
  {
    id: "ger_ev_rhineland", title: "German troops enter the Rhineland", receiver: "FRA", picture: "f-fort",
    text: "Officials report that German soldiers have entered the demilitarised zone. The French cabinet can strengthen the Belgian defence pledge or put more resources into its own frontier.",
    options: [
      { text: "Pledge to defend Belgium", ai: 45, actions: [{ type: "guarantee", target: "BEL" }] },
      { text: "Reinforce the French frontier", ai: 55, modifiers: { milOutput: 0.035 } },
    ],
  },
  {
    id: "ger_ev_anschluss", title: "A German ultimatum reaches Vienna", receiver: "AUS", picture: "f-map",
    text: "Police have blocked the square outside the chancellery. The German envoy says he needs a signed union decree by tonight. Ministers ask whether the border posts can hold until morning.",
    options: [
      { text: "Accept union with Germany", ai: 85, actions: [{ type: "annex", target: "ROOT", by: "FROM" }] },
      { text: "Refuse the decree and mobilise", ai: 15, actions: [{ type: "war", target: "FROM" }] },
    ],
  },
  {
    id: "ger_ev_sudeten", title: "Berlin demands the border districts", receiver: "CZE", picture: "f-map",
    text: "The German note lists three border districts. Prague’s railway board warns that abandoning the forts would also break the lines supplying them.",
    options: [
      { text: "Open talks and keep the garrisons in place", ai: 75, modifiers: { ppPerDay: 0.035 } },
      { text: "Reject the terms and reinforce the forts", ai: 25, modifiers: { milOutput: 0.06 } },
    ],
  },
  {
    id: "ger_ev_prague", title: "A protectorate or an ultimatum", receiver: "CZE", picture: "f-chain",
    text: "The German envoy has brought a draft decree placing Czech foreign affairs under Berlin. The cabinet can sign and keep its ministries or send the envoy back without an agreement.",
    options: [
      { text: "Sign the protectorate decree", ai: 75, actions: [{ type: "puppet", target: "ROOT", by: "FROM" }] },
      { text: "Reject the decree and go to war", ai: 25, actions: [{ type: "war", target: "FROM" }] },
    ],
  },
  {
    id: "ger_ev_rome", title: "Berlin offers Rome a pact", receiver: "ITA", picture: "f-handshake",
    text: "A German courier brings a signed copy of the pact. The naval staff asks whether a quarrel on the Baltic is worth risking Italy’s trade through the Mediterranean.",
    options: [
      { text: "Join the Rome–Berlin Pact", ai: 80, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep command of our own fleet", ai: 20, modifiers: { milOutput: 0.035 } },
    ],
  },
  {
    id: "ger_ev_danzig", title: "The Danzig note arrives", receiver: "POL", picture: "f-map",
    text: "Berlin demands control of the port. The Polish delegation can offer commercial access under Polish sovereignty or close negotiations knowing Germany may invade.",
    options: [
      { text: "Offer port access under Polish sovereignty", ai: 20, reward: { civ: 1 } },
      { text: "Reject the ultimatum", ai: 80, actions: [{ type: "war", target: "ROOT", by: "FROM" }] },
    ],
  },
  {
    id: "ger_ev_league_vienna", title: "Vienna gets a seat at the table", receiver: "AUS", picture: "f-handshake",
    text: "Berlin’s new charter promises each member an equal vote. Austrian deputies debate whether a German guarantee is enough or whether to ratify the full defence treaty.",
    options: [
      { text: "Ratify the Danube treaty", ai: 70, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Retain independent foreign policy", ai: 30, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "ger_ev_league_prague", title: "The Danube charter reaches Prague", receiver: "CZE", picture: "f-handshake",
    text: "The German crown proposes joint planning for the frontier. Officers want a say in the plans and ask the cabinet to judge the treaty on that promise.",
    options: [
      { text: "Send officers and join the league", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep the defence staff independent", ai: 35, modifiers: { milOutput: 0.04 } },
    ],
  },
  {
    id: "ger_ev_madrid", title: "Berlin asks Madrid to join", receiver: "SPR", picture: "f-handshake",
    text: "The German workers government offers a seat in its alliance. Spanish delegates ask how much help can travel across the continent if Madrid comes under attack.",
    options: [
      { text: "Join the Workers Alliance", ai: 60, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Limit cooperation to civilian relief", ai: 40, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "ger_ev_officers", title: "The officers argue over the arrests", receiver: "GER", picture: "f-eye",
    text: "The plotters have keys to the ministries and orders to seal the broadcasting house. Several commanders say the takeover will last only if arrests can be challenged in court.",
    options: [
      { text: "Order immediate arrests", ai: 55, modifiers: { ppPerDay: 0.05 } },
      { text: "Place arrests under civilian review", ai: 45, modifiers: { stability: 0.05 } },
    ],
  },
  {
    id: "ger_ev_eastern_command", title: "The generals want another plan", receiver: "GER", picture: "f-soldier",
    text: "The war order has arrived. Staff officers warn that supply trains cannot keep up with every army at once. Berlin must decide which argument shapes the opening campaign.",
    options: [
      { text: "Give the field commands priority", ai: 70, modifiers: { milOutput: 0.04 } },
      { text: "Put rail and supply offices in charge", ai: 30, modifiers: { civBuild: 0.05 } },
    ],
  },
  {
    id: "ger_ev_weimar_confidence", title: "A confidence vote in Berlin", receiver: "GER", picture: "f-ballot",
    text: "The first free Reichstag has given the cabinet a narrow majority. The coalition must choose which promise to put to a vote before the summer recess.",
    options: [
      { text: "Restore the elected city councils", ai: 60, modifiers: { stability: 0.045 } },
      { text: "Publish the ministries' accounts", ai: 40, modifiers: { ppPerDay: 0.045 } },
    ],
  },
  {
    id: "ger_ev_rhine_pact", title: "The Hague weighs the Rhine Pact", receiver: "HOL", picture: "f-handshake",
    text: "Berlin offers Dutch officers an equal voice in defence planning for the lower Rhine. The cabinet can ratify the charter or keep cooperation confined to rail traffic.",
    options: [
      { text: "Ratify the Rhine Security Pact", ai: 60, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Keep the rail agreement alone", ai: 40, modifiers: { civOutput: 0.04 } },
    ],
  },
  {"id": "ger_ev_four_year_plan", "title": "The Four-Year Plan", "receiver": "GER", "picture": "f-factory", "text": "October 1936. Hitler wants the economy and the army ready for war within four years. Hermann Göring asks to run a Four-Year Plan; Economics Minister Hjalmar Schacht warns that the pace will exhaust foreign currency and wants exports to come first.", "options": [{"text": "Give Göring the plan", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Back Schacht and put exports first", "ai": 30, "modifiers": {"civOutput": 0.04}}]},
  {"id": "ger_ev_salzgitter", "title": "The Salzgitter Works", "receiver": "GER", "picture": "f-steel", "text": "July 1937. Göring plans a state-owned works, the Reichswerke Hermann Göring, to mine low-grade iron ore at Salzgitter. The Ruhr steel owners object that the ore is too poor to pay. Berlin can found the works anyway, or leave steel to private firms.", "options": [{"text": "Found the state works", "ai": 70, "modifiers": {"milOutput": 0.035}}, {"text": "Leave steel to private firms", "ai": 30, "modifiers": {"civOutput": 0.035}}]},
  {"id": "ger_ev_volkswagen", "title": "Volkswagen Savings", "receiver": "GER", "picture": "f-factory", "text": "May 1938. Hitler lays the cornerstone of the Volkswagen works near Fallersleben. The Strength Through Joy organisation offers workers a car for savings stamps of five marks a week. Berlin can open the scheme to workers, or hand the plant to army vehicle orders.", "options": [{"text": "Open the savings scheme to workers", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Hand the plant to army vehicle orders", "ai": 30, "modifiers": {"milOutput": 0.03}}]},
  {"id": "ger_ev_autobahn_labour", "title": "Picks or machines on the Autobahn", "receiver": "GER", "picture": "f-factory", "text": "1936. Fritz Todt's crews build the Reichsautobahn largely with picks and shovels, to give work to the unemployed. Engineers say machines would build faster with fewer men. Todt can keep the hand labour, or bring in machines.", "options": [{"text": "Keep the hand labour", "ai": 70, "modifiers": {"stability": 0.03}}, {"text": "Bring in machines", "ai": 30, "modifiers": {"civOutput": 0.035}}]},
  {"id": "ger_ev_peenemunde", "title": "Peenemünde gets a test centre", "receiver": "GER", "picture": "f-flask", "text": "1936. The army and the Luftwaffe buy land at Peenemünde on the Baltic coast for a joint test centre. Wernher von Braun's rocket team needs years of money before any result. Berlin can fund the centre, or spend the money on proven weapons.", "options": [{"text": "Fund the rocket centre", "ai": 70, "modifiers": {"researchSpeed": 0.035}}, {"text": "Spend on proven weapons", "ai": 30, "modifiers": {"milOutput": 0.03}}]},
  {"id": "ger_ev_plan_z", "title": "Raeder's Plan Z", "receiver": "GER", "picture": "f-anchor", "text": "January 1939. Admiral Erich Raeder's Plan Z promises a battle fleet of battleships and carriers by the mid-1940s. Karl Dönitz argues that three hundred U-boats would serve Germany better and cost less steel. Hitler can approve Plan Z, or build the U-boats.", "options": [{"text": "Approve Plan Z", "ai": 70, "modifiers": {"milOutput": 0.035}}, {"text": "Build the U-boats", "ai": 30, "modifiers": {"civOutput": 0.03}}]},
  {"id": "ger_ev_me262", "title": "The Me 262 bomber order", "receiver": "GER", "picture": "f-plane", "text": "November 1943. Hitler orders that the new Me 262 jet be built as a fast bomber. Adolf Galland, general of the fighter arm, wants it as a fighter against the Allied bomber fleets. The order can stand, or the jet can go to the fighters.", "options": [{"text": "Let the bomber order stand", "ai": 70, "modifiers": {"milOutput": 0.03}}, {"text": "Send the jet to the fighters", "ai": 30, "modifiers": {"researchSpeed": 0.035}}]},
  {"id": "ger_ev_hitler_youth_law", "title": "Youth organisations", "receiver": "GER", "picture": "f-speech", "text": "December 1936. The Reich government under Hitler makes Baldur von Schirach's Hitler Youth the official youth organisation of the state. Catholic and Protestant youth groups refuse to merge; the government can force the merger or leave the church groups alone.", "options": [{"text": "Force the merger of Catholic and Protestant youth groups", "ai": 70, "modifiers": {"ppPerDay": 0.04, "stability": -0.03}}, {"text": "Leave the church youth groups alone", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "ger_ev_moscow_pact", "title": "Moscow talks", "receiver": "GER", "picture": "f-handshake", "text": "August 1939. Joachim von Ribbentrop flies to Moscow; Stalin and Vyacheslav Molotov offer a non-aggression pact with a secret protocol dividing eastern Europe into spheres. Hitler can sign it or move against Poland without Soviet terms.", "options": [{"text": "Sign the pact in Moscow", "ai": 70, "modifiers": {"ppPerDay": 0.04}}, {"text": "Move against Poland without Soviet terms", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "ger_ev_volkssturm", "title": "The Home Militia", "receiver": "GER", "picture": "f-soldier", "text": "October 1944. Hitler decrees the Volkssturm, a home militia of all men aged sixteen to sixty not already in service, organised by Martin Bormann's party officials; Albert Speer warns it will strip the factories of skilled men. Hitler can raise the militia or keep production going.", "options": [{"text": "Raise the Volkssturm", "ai": 70, "modifiers": {"manpowerRate": 0.004}}, {"text": "Keep factories producing", "ai": 30, "modifiers": {"milOutput": 0.03}}]},
  {"id": "ger_ev_speer", "title": "Todt is dead", "receiver": "GER", "picture": "f-gears", "text": "February 1942. Hitler has lost armaments minister Fritz Todt, killed in a plane crash. He can name architect Albert Speer to run production through industrialists' committees, or keep the Four-Year Plan office under Hermann Göring.", "options": [{"text": "Name Albert Speer", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Keep Göring's Four-Year Plan office", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "ger_ev_ural_bomber", "title": "The Ural bomber", "receiver": "GER", "picture": "f-bomber", "text": "June 1936. Luftwaffe chief of staff Walther Wever, a champion of a long-range bomber able to reach the Urals, is dead. His successor Albert Kesselring prefers medium bombers built in larger numbers. The Luftwaffe can drop the heavy bomber or keep it.", "options": [{"text": "Drop the heavy bomber", "ai": 70, "modifiers": {"milOutput": 0.035}}, {"text": "Keep the heavy bomber", "ai": 30, "modifiers": {"researchSpeed": 0.03}}]},
  {"id": "ger_ev_achtung_panzer", "title": "The Panzer Doctrine", "receiver": "GER", "picture": "f-tank", "text": "1937. Colonel Heinz Guderian publishes Achtung - Panzer!, arguing that tanks must fight massed in their own divisions. Many senior officers want tanks shared out among the infantry. The army command can build more panzer divisions, or support the infantry.", "options": [{"text": "Build more panzer divisions", "ai": 70, "modifiers": {"researchSpeed": 0.035}}, {"text": "Share tanks among the infantry", "ai": 30, "modifiers": {"milOutput": 0.03}}]},
  {"id": "ger_ev_graf_spee", "title": "The Admiral Graf Spee", "receiver": "GER", "picture": "f-ship", "text": "December 1939. After the Battle of the River Plate, the damaged Admiral Graf Spee shelters at Montevideo. Captain Hans Langsdorff believes a larger British force waits outside. He can scuttle the ship and save his crew, or try to fight his way out.", "options": [{"text": "Scuttle the ship", "ai": 70, "modifiers": {"manpowerRate": 0.003}}, {"text": "Try to fight his way out", "ai": 30, "modifiers": {"ppPerDay": 0.03}}]},
  {"id": "ger_ev_assault_rifle", "title": "The New Weapon", "receiver": "GER", "picture": "f-rifle", "text": "1943. Hitler orders a halt to the new assault rifle and wants more ordinary rifles. The army's weapons office keeps it in production by calling it a submachine gun, the MP 43. The office can keep it going, or obey and stop.", "options": [{"text": "Keep it under another name", "ai": 70, "modifiers": {"researchSpeed": 0.03}}, {"text": "Obey and stop", "ai": 30, "modifiers": {"milOutput": 0.03}}]},
];
