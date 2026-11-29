'use strict';

module.exports = [
  {
    id: "gre_ev_october_cabinet", title: "The cabinet hears Italy’s ultimatum", receiver: "GRE", picture: "f-map",
    text: "The Italian envoy demands access to strategic sites. The cabinet must decide which resources to mobilize before sending its answer.",
    options: [
      { text: "Alert the Epirus garrisons", ai: 75, modifiers: { milOutput: 0.055 } },
      { text: "Secure civilian transport and supplies", ai: 25, modifiers: { stability: 0.05 } },
    ],
  },
  {
    id: "gre_ev_reject_bases", title: "Greece refuses Italian military access", receiver: "ITA", picture: "f-shield",
    text: "Athens denies access to the requested sites and offers to reopen commercial talks. Rome can withdraw the demand or try to acquire the sites by force.",
    options: [
      { text: "Order Italy to invade Greece", ai: 75, actions: [{ type: "war", target: "FROM" }] },
      { text: "Withdraw the demand and reopen talks", ai: 25, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "gre_ev_limited_access", title: "Athens proposes a commercial compromise", receiver: "ITA", picture: "f-anchor",
    text: "Greece offers commercial access to specified harbours under Greek law and refuses to station Italian troops. Rome can accept the limited arrangement or renew the demand by force.",
    options: [
      { text: "Accept commercial access under Greek law", ai: 65, modifiers: { civOutput: 0.04 } },
      { text: "Reject the compromise and invade Greece", ai: 35, actions: [{ type: "war", target: "FROM" }] },
    ],
  },
  {
    id: "gre_ev_thrace_agreement", title: "Athens proposes a Thracian accord", receiver: "TUR", picture: "f-map",
    text: "Greece offers reciprocal frontier inspections. It also asks Turkey to guarantee Greece if another power attacks.",
    options: [
      { text: "Approve inspections and guarantee Greece", ai: 65, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Approve inspections only", ai: 35, modifiers: { stability: 0.035 } },
    ],
  },
  {
    id: "gre_ev_salonica_alliance", title: "Athens offers a Salonica alliance", receiver: "YUG", picture: "f-handshake",
    text: "Greece proposes joint defence of the railway from Salonica to the Yugoslav frontier and an alliance with separate national commands.",
    options: [
      { text: "Join the Salonica Pact", ai: 65, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Limit cooperation to civilian transit", ai: 35, reward: { infra: 1 } },
    ],
  },
  {
    id: "gre_ev_national_directorate", title: "A split over the docks", receiver: "GRE", picture: "f-fist",
    text: "Party organizers want to appoint port commissioners, while the officers argue that fleet supply should remain in naval hands.",
    options: [
      { text: "Put supply under naval authority", ai: 60, modifiers: { milOutput: 0.03 } },
      { text: "Appoint party commissioners", ai: 40, modifiers: { ppPerDay: 0.035 } },
    ],
  },
  {
    id: "gre_ev_workers_amnesty", title: "The tobacco contract", receiver: "GRE", picture: "f-star",
    text: "Growers want a guaranteed price while striking tobacco workers demand that the congress settle factory wages first.",
    options: [
      { text: "Legislate a union wage", ai: 60, modifiers: { stability: 0.03 } },
      { text: "Set a floor for farm prices", ai: 40, modifiers: { civOutput: 0.03 } },
    ],
  },
  {"id": "gre_ev_metaxas_line", "title": "The Border Line", "receiver": "GRE", "picture": "f-fort", "text": "1936. General Ioannis Metaxas's government begins a line of concrete forts along the Bulgarian border in Macedonia and Thrace. Some officers would rather spend the money on a mobile field army. Athens can build the forts, or the field army.", "options": [{"text": "Build the forts", "ai": 70, "modifiers": {"milOutput": 0.03}}, {"text": "Build the field army", "ai": 30, "modifiers": {"manpowerRate": 0.003}}]},
  {"id": "gre_ev_fourth_of_august", "title": "Parliament in Crisis", "receiver": "GRE", "picture": "f-crown", "text": "August 1936. With a general strike called for the next day, Prime Minister Ioannis Metaxas asks King George II to suspend Parliament and parts of the constitution. The king can sign the decrees, or refuse and keep the elected Parliament.", "options": [{"text": "Suspend Parliament", "ai": 70, "modifiers": {"ppPerDay": 0.05}}, {"text": "Refuse and keep the elected Parliament", "ai": 30, "modifiers": {"stability": 0.03}}]},
];
