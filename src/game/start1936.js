// Start date: 1 January 1936, "The Gathering Storm".
// Everything a start date changes is data in this shape, so a 1930 start later is another file like this:
//   nations[TAG or name] = { researched: [tech ids], focuses: [focus ids], laws: {...}, politicalPower,
//                            stability, warSupport, ideology, fullName,
//                            spirits: [{ id, name, modifiers }]   national spirits in force at the start
//                            ai: { prefer: [tech ids], rearm: year } how the computer plays this nation }
// Values left out come from the map import (HOI4 history) or the defaults below.
// ai.prefer picks a side in exclusive research (doctrines, air doctrine, industry);
// ai.rearm is the year the computer starts building mostly military factories.
(function (root) {
  const START_1936 = {
    id: "1936",
    title: "The Gathering Storm",
    date: { year: 1936, month: 1, day: 1, hour: 0 },
    politicalPower: 50,
    defaultLaws: { conscription: "volunteer", economy: "civilian", trade: "export" },
    researched: [], // techs every nation starts with (filled in when research lands)
    // Canonical tags for untagged maps where the country's first three letters differ.
    tags: { "British Raj": "RAJ", Chile: "CHL", China: "CHI", Ethiopia: "ETH", Manchukuo: "MAN",
      Netherlands: "HOL", Spain: "SPR", "South Africa": "SAF", "New Zealand": "NZL", "Dominican Rep.": "DOM" },
    // Dated decisions for historical AI. Existing focuses still award their normal rewards.
    // These wars specify their participants because several signatories stayed neutral in one another's wars.
    history: [
      { date: 19360307, actor: "GER", focus: "ger_rhineland", id: "rhineland", text: "Germany remilitarises the Rhineland" },
      { date: 19360509, actor: "ITA", focus: "ita_ethiopia", actions: [{ type: "offer", target: "ETH", terms: [{ type: "annex", by: "FROM", target: "ROOT" }] }] },
      { date: 19361125, actor: "GER", actions: [{ type: "offer", target: "JAP", id: "anti_comintern", text: "Germany proposes the Anti-Comintern Pact.",
        terms: [{ type: "dispatch", by: "FROM", target: "ROOT", text: "Germany and Japan sign the Anti-Comintern Pact" }] }] },
      { date: 19370707, actor: "JAP", focus: "jap_china", actions: [{ type: "war", target: "CHI", separate: true, with: ["MAN"] }] },
      { date: 19380312, actor: "GER", focus: "ger_vienna_pressure", actions: [{ type: "event", target: "AUS", event: "ger_ev_anschluss", option: 0 }] },
      { date: 19380930, actor: "GER", focus: "ger_munich_terms", actions: [{ type: "offer", target: "CZE", id: "munich",
        terms: [{ type: "cede", target: "FROM", states: ["North Sudetenland", "South Sudetenland", "Sudeten Silesia", "Sudetenland", "Eastern Sudetenland", "Ústecký", "Liberecký", "Karlovarský"] }] }] },
      { date: 19390315, actor: "GER", focus: "ger_prague_occupation", actions: [{ type: "offer", target: "CZE", id: "prague", terms: [
        { type: "cede", target: "FROM", states: ["Bohemia", "Moravia", "Prague", "Plzeňský", "Jihočeský", "Královéhradecký", "Olomoucký", "Pardubický", "Moravskoslezský", "Jihomoravský", "Zlínský", "Vysočina", "Středočeský"] },
        { type: "puppet", by: "FROM", target: "ROOT" }] }] },
      { date: 19390322, actor: "GER", actions: [{ type: "offer", target: "LIT", id: "memel", terms: [{ type: "cede", target: "FROM", states: ["Memel", "Klaipedos", "Klaipėdos"] }] }] },
      { date: 19390407, actor: "ITA", focus: "ita_albanian_invasion", actions: [{ type: "event", target: "ALB", event: "ita_ev_albania", option: 0 }] },
      { date: 19390823, actor: "GER", actions: [{ type: "offer", target: "SOV", id: "molotov_ribbentrop", text: "Germany proposes a non-aggression pact.",
        terms: [{ type: "nap", by: "FROM", target: "ROOT" },
          { type: "dispatch", by: "FROM", target: "ROOT", text: "Germany and the Soviet Union sign the Molotov–Ribbentrop Pact" }] }] },
      { date: 19390901, actor: "GER", focus: "ger_polish_invasion", stage: ["POL"], actions: [{ type: "war", target: "POL", separate: true }] },
      { date: 19390903, actor: "ENG", focus: "eng_balance_of_power", afterWar: ["GER", "POL"], actions: [{ type: "war", target: "GER", separate: true }] },
      { date: 19390903, actor: "FRA", focus: "fra_franco_british_staff", afterWar: ["GER", "POL"], actions: [{ type: "faction_join", target: "ENG" }, { type: "war", target: "GER", separate: true }] },
      { date: 19390917, actor: "SOV", focus: "sov_carve_poland", afterWar: ["GER", "POL"], actions: [{ type: "war", target: "POL", separate: true }] },
      { date: 19391130, actor: "SOV", focus: "sov_winter_campaign", actions: [{ type: "war", target: "FIN", separate: true }] },
      { date: 19400409, actor: "GER", actions: [{ type: "war", target: "DEN", separate: true }, { type: "war", target: "NOR", separate: true }] },
      { date: 19400510, actor: "GER", stage: ["HOL", "BEL", "LUX"], afterWar: ["GER", "FRA"], id: "fall_gelb", text: "Germany opens its western offensive",
        actions: ["HOL", "BEL", "LUX"].map(target => ({ type: "war", target, separate: true })) },
      { date: 19400610, actor: "ITA", focus: "ita_mediterranean_war", afterWar: ["GER", "ENG"], actions: [
        { type: "faction_join", target: "GER" }, { type: "war", target: "ENG", support: "GER" }, { type: "war", target: "FRA", support: "GER" }] },
      { date: 19400927, actor: "JAP", focus: "jap_tripartite_agreement", actions: [{ type: "offer", target: "GER", id: "tripartite",
        text: "Japan proposes a defensive pact with Germany and Italy.", terms: [{ type: "faction_join", by: "FROM", target: "ROOT" },
          { type: "dispatch", by: "FROM", target: "ROOT", text: "Germany, Italy and Japan sign the Tripartite Pact" }] }] },
      { date: 19410622, actor: "GER", focus: "ger_eastern_invasion", stage: ["SOV"], actions: [{ type: "end_nap", target: "SOV" }, { type: "war", target: "SOV", separate: true }] },
      { date: 19411207, actor: "JAP", focus: "jap_break_with_washington", actions: [{ type: "war", target: "USA", separate: true }, { type: "war", target: "ENG", separate: true }] },
      { date: 19411211, actor: "GER", afterWar: ["JAP", "USA"], actions: [{ type: "war", target: "USA", separate: true }] },
    ],
    historicalHold: [{ before: 19400510, pair: ["GER", "FRA"] }],
    historicalSkip: ["ger_rome_pact", "ita_military_pact", "ita_italian_pact", "usa_pacific_declaration"],
    // population growth per year (fraction) for nations the list below doesn't name: the 1930s world average
    popGrowth: 0.011,
    nations: {
      GER: { name: "Germany", popGrowth: 0.006, laws: { conscription: "limited", economy: "partial" },
        ai: { prefer: ["doc_armour", "air_support", "concentrated_1"], rearm: 1936 } },
      SOV: { name: "Soviet Union", popGrowth: 0.017, laws: { conscription: "limited", economy: "partial" },
        ai: { prefer: ["doc_mass", "air_superiority", "dispersed_1"], rearm: 1937 } },
      ITA: { name: "Italy", popGrowth: 0.008, laws: { conscription: "limited", economy: "partial" },
        ai: { prefer: ["doc_fire", "air_superiority", "concentrated_1"], rearm: 1938 } },
      JAP: { name: "Japan", popGrowth: 0.012, laws: { conscription: "limited", economy: "partial" },
        ai: { prefer: ["doc_plan", "air_support", "concentrated_1"], rearm: 1937 } },
      FRA: { name: "France", popGrowth: 0.001, laws: { conscription: "limited" },
        ai: { prefer: ["doc_plan", "air_superiority", "dispersed_1"], rearm: 1938 } },
      ENG: { name: "United Kingdom", popGrowth: 0.004, ai: { prefer: ["doc_fire", "air_strategic", "dispersed_1"], rearm: 1938 } },
      USA: { name: "United States", popGrowth: 0.007, laws: { trade: "free" },
        spirits: [{ id: "great_depression", name: "Great Depression", modifiers: { civOutput: -0.3, civBuild: -0.3, stability: -0.1 }, text: "A quarter of the country is out of work and new plants are hard to finance." }],
        ai: { prefer: ["doc_fire", "air_strategic", "dispersed_1"], rearm: 1940 } },
    },
  };
  if (typeof module !== "undefined" && module.exports) module.exports = START_1936;
  else (root.PP_STARTS = root.PP_STARTS || {})["1936"] = START_1936;
})(typeof window !== "undefined" ? window : globalThis);
