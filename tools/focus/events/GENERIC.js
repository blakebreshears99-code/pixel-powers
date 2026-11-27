'use strict';

module.exports = [
  {
    id: "gen_ev_fascist_decree", title: "Who enforces the decree?", receiver: "ANY", picture: "f-fist",
    text: "District commanders want emergency powers over civilian officials. Party organizers insist the cabinet should enforce its own decrees.",
    options: [
      { text: "Let the district commanders enforce it", ai: 60, modifiers: { milOutput: 0.025 } },
      { text: "Send commissioners from the cabinet", ai: 40, modifiers: { ppPerDay: 0.025 } },
    ],
  },
  {
    id: "gen_ev_dem_assembly", title: "The assembly's first motion", receiver: "ANY", picture: "f-ballot",
    text: "Election observers urge the new assembly to publish the returns first. Budget delegates want cabinet accounts on the public record the same day.",
    options: [
      { text: "Publish the electoral returns first", ai: 60, modifiers: { stability: 0.025 } },
      { text: "Open the cabinet accounts first", ai: 40, modifiers: { civOutput: 0.025 } },
    ],
  },
  {
    id: "gen_ev_comm_ration", title: "The congress sets the rations", receiver: "ANY", picture: "f-star",
    text: "Factory delegates want coal shipments to restart production. Village councils ask the congress to prioritize fuel and food for isolated districts.",
    options: [
      { text: "Restart the industrial shipments", ai: 60, modifiers: { milOutput: 0.025 } },
      { text: "Provision the outlying districts", ai: 40, modifiers: { stability: 0.025 } },
    ],
  },
  {
    id: "gen_ev_non_charter", title: "The cabinet sets its mandate", receiver: "ANY", picture: "f-shield",
    text: "Local administrators ask for autonomy over emergency stores. Defence planners propose a central reserve board to coordinate across districts.",
    options: [
      { text: "Put emergency stores under local control", ai: 60, modifiers: { stability: 0.025 } },
      { text: "Establish a central reserve board", ai: 40, modifiers: { manpowerRate: 0.003 } },
    ],
  },
  {"id": "gen_ev_machine_tools", "title": "Factories wait for machine tools", "receiver": "ANY", "picture": "f-gears", "text": "The industry ministry reports that the new factories cannot start production without machine tools. Imported machines would arrive quickly but cost foreign currency the state cannot easily spare. Domestic plans are slower and simpler.", "options": [{"text": "Import foreign machine tools", "ai": 60, "modifiers": {"civOutput": 0.04}}, {"text": "Build simpler ones at home", "ai": 40, "modifiers": {"researchSpeed": 0.03}}]},
  {"id": "gen_ev_call_up", "title": "The army must grow", "receiver": "ANY", "picture": "f-flag", "text": "The war ministry says the army must grow to meet the mobilisation order. Extending conscription to more age groups would add thousands of recruits, but it would strain families and public patience. Volunteers and reservists are cheaper to gather and easier to keep.", "options": [{"text": "Rely on volunteers and reservists", "ai": 60, "modifiers": {"stability": 0.03}}, {"text": "Extend conscription to more age groups", "ai": 40, "modifiers": {"manpowerRate": 0.004}}]},
  {"id": "gen_ev_first_aircraft", "title": "The air arm needs modern aircraft", "receiver": "ANY", "picture": "f-plane", "text": "The air staff reports that the small air arm has few modern aircraft and needs more. Finished machines could be bought abroad and delivered within months. A licence to build them at home would take longer and rely on new skills.", "options": [{"text": "Buy finished aircraft abroad", "ai": 60, "modifiers": {"milOutput": 0.04}}, {"text": "Buy a licence and build at home", "ai": 40, "modifiers": {"researchSpeed": 0.035}}]},
  {"id": "gen_ev_naval_priorities", "title": "The fleet faces a budget choice", "receiver": "ANY", "picture": "f-ship", "text": "The admiralty says the budget can fund either a few large ocean-going ships or many small coastal craft. Larger ships would project power beyond the coast. Coastal patrol boats would watch the narrow waters close in.", "options": [{"text": "Many coastal patrol boats", "ai": 60, "modifiers": {"civOutput": 0.03}}, {"text": "A few ocean-going ships", "ai": 40, "modifiers": {"milOutput": 0.04}}]},
  {"id": "gen_ev_trade_partners", "title": "Two blocs offer trade deals", "receiver": "ANY", "picture": "f-handshake", "text": "The caretaker cabinet meets to weigh two trade offers. One great-power bloc offers supplies at low prices, and the other offers the same goods in gold. Both sides hope the country will lean toward them.", "options": [{"text": "Trade with both blocs equally", "ai": 60, "modifiers": {"stability": 0.04}}, {"text": "Favour the bloc that pays in gold", "ai": 40, "modifiers": {"ppPerDay": 0.04}}]},
  {"id": "gen_ev_press_law", "title": "Newspapers attack the government", "receiver": "ANY", "picture": "f-eye", "text": "The new assembly is told that newspapers are attacking the government fiercely. Ministers want a press law to cool the criticism. The assembly must decide whether freedom of the press is written into law or whether emergency censorship is allowed in wartime.", "options": [{"text": "Allow emergency censorship in wartime", "ai": 60, "modifiers": {"stability": 0.03}}, {"text": "Guarantee press freedom in law", "ai": 40, "modifiers": {"ppPerDay": 0.04}}]},
  {"id": "gen_ev_nationalisation_terms", "title": "Factory owners demand compensation", "receiver": "ANY", "picture": "f-factory", "text": "The factory owners demand compensation for the plants taken under the nationalisation order. Paying in long-term bonds would settle the matter slowly; seizing them outright would save money now but alarm investors and divide the country.", "options": [{"text": "Pay compensation in long-term bonds", "ai": 60, "modifiers": {"stability": 0.035}}, {"text": "Seize without compensation", "ai": 40, "modifiers": {"civOutput": 0.04, "stability": -0.03}}]},
  {"id": "gen_ev_police_powers", "title": "Police answer to local officials", "receiver": "ANY", "picture": "f-shield", "text": "The emergency council is told that regional police forces answer to local officials. Uniting them under one national directorate would bring quicker action, including arrest without trial, but would widen powers beyond local control. Keeping local control with national coordination would preserve local authority.", "options": [{"text": "Keep local control with national coordination", "ai": 60, "modifiers": {"stability": 0.04}}, {"text": "One directorate, arrest without trial", "ai": 40, "modifiers": {"ppPerDay": 0.04, "stability": -0.03}}]},
  {"id": "gen_ev_pw_reconstruction", "title": "Rubble, bridges and empty coffers", "receiver": "ANY", "picture": "f-gears", "text": "The war left towns damaged, bridges broken and factories idle, while the treasury is short of money. The commission must choose how to spend what little remains.", "options": [{"text": "Rebuild housing and towns first", "ai": 60, "modifiers": {"stability": 0.04}}, {"text": "Rebuild factories and power stations first", "ai": 40, "modifiers": {"civOutput": 0.04}}]},
  {"id": "gen_ev_pw_demobilisation", "title": "Homecoming or a standing army", "receiver": "ANY", "picture": "f-shield", "text": "Hundreds of thousands of soldiers say they want to go home, but the borders are still unsettled. The ministry must decide how many of them can return now.", "options": [{"text": "Keep a large army under arms for now", "ai": 60, "modifiers": {"milOutput": 0.04}}, {"text": "Send most of them home quickly", "ai": 40, "modifiers": {"manpowerRate": 0.004}}]},
  {"id": "gen_ev_pw_veterans", "title": "Veterans want jobs, land and training", "receiver": "ANY", "picture": "f-flag", "text": "Returning veterans need jobs, land and training. The government must decide how to help them rejoin civilian life after the war.", "options": [{"text": "Give them land and farm credit", "ai": 60, "modifiers": {"stability": 0.04}}, {"text": "Give them technical training and factory jobs", "ai": 40, "modifiers": {"civOutput": 0.035}}]},
  {"id": "gen_ev_pw_foreign_aid", "title": "Two sides, two sets of loans", "receiver": "ANY", "picture": "f-handshake", "text": "Both great-power blocs offer reconstruction loans, each with political conditions attached. The cabinet must decide which offer to accept.", "options": [{"text": "Accept the western loans and conditions", "ai": 60, "modifiers": {"stability": 0.04}}, {"text": "Accept the eastern loans and conditions", "ai": 40, "modifiers": {"ppPerDay": 0.035}}]},
  {"id": "gen_ev_pw_university", "title": "More students or foreign professors", "receiver": "ANY", "picture": "f-star", "text": "Universities can grow quickly only by lowering entry standards or by hiring foreign professors. The ministry must choose which route to take.", "options": [{"text": "Hire foreign professors, keep standards high", "ai": 60, "modifiers": {"researchSpeed": 0.03}}, {"text": "Open the universities to more students", "ai": 40, "modifiers": {"stability": 0.03}}]},
  {"id": "gen_ev_pw_power_grid", "title": "Coal near cities or dams in the mountains", "receiver": "ANY", "picture": "f-factory", "text": "A national power grid is needed, and it can be built only with coal power stations near the cities or large dams in the mountains. The government must pick.", "options": [{"text": "Build coal power stations", "ai": 60, "modifiers": {"civOutput": 0.04}}, {"text": "Build the hydroelectric dams", "ai": 40, "modifiers": {"stability": 0.03, "civOutput": 0.025}}]},
];
