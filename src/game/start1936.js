// Start date: 1 January 1936, "The Gathering Storm".
// Everything a start date changes is data in this shape, so a 1930 start later is another file like this:
//   nations[TAG or name] = { researched: [tech ids], focuses: [focus ids], laws: {...}, politicalPower,
//                            stability, warSupport, ideology, fullName,
//                            spirits: [{ id, name, modifiers, until? }]   national spirits in force at the start (until: yyyymmdd it ends)
//                            ai: { prefer: [tech ids], rearm: year } how the computer plays this nation }
// Values left out come from the map import (HOI4 history) or the defaults below.
// ai.prefer picks a side in exclusive research (doctrines, air doctrine, industry);
// ai.rearm is the year the computer starts building mostly military factories.
(function (root) {
  const bessarabia = ["Bessarabia", "Southern Bessarabia", "Bucovina", "Chernivtsi", "Briceni", "Edineţ", "Rîşcani", "Glodeni", "Făleşti", "Ungheni",
    "Nisporeni", "Hîncesti", "Leova", "Cantemir", "Cahul", "Ocniţa", "Donduseni", "Soroca", "Camenca", "Rezina", "Stîngă Nistrului", "Grigoriopol",
    "Bender", "Ștefan Vodă", "Causeni", "Cimişlia", "Basarabeasca", "Taraclia", "Comrat", "Criuleni", "Străşeni", "Anenii Noi", "Orhei",
    "Transnistria", "Chişinău", "Teleneşti", "Şoldăneşti", "Floreşti", "Ialoveni", "Drochia", "Sîngerei", "Bălţi"];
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
    // Dormant slots keep IDs stable across saves. Each activates only on a map with its parent.
    // HOI4's factions on 1 January 1936: the British Commonwealth's Allies, and the Comintern
    factions: [
      { name: "Allies", leader: "ENG", members: ["CAN", "AST", "NZL", "SAF", "RAJ"] },
      { name: "Comintern", leader: "SOV", members: ["MON", "TAN"] },
    ],
    successors: [
      ["Nationalist Spain", "#a16b37", "XSP", "SPR"],
      ["East Germany", "#925a5e", "XDE", "GER"],
      ["Korea", "#9e8460", "XKR", "JAP"],
      ["Libya", "#ad9765", "XLY", "ITA"],
      ["Ethiopia", "#9882bf", "ETH", "ITA"],
    ],
    spanishRising: [
      "Galicia", "León", "Navarra", "Burgos", "Valladolid", "Salamanca", "Western Aragón", "Sevilla", "Granada",
      "Islas Baleares", "Islas Canarias", "Spanish Africa", "Equatorial Guinea", "Rio de Oro", "Sidi Ifni",
      "La Coruña", "Lugo", "Pontevedra", "Orense", "Zamora", "Palencia", "Segovia", "Ávila", "Soria", "La Rioja",
      "Álava", "Huesca", "Zaragoza", "Cáceres", "Cádiz", "Huelva", "Ceuta", "Western Sahara",
      "Santa Cruz de Tenerife", "Las Palmas", "Baleares", "Litoral", "Kié-Ntem", "Centro Sur", "Wele-Nzás", "Annobón", "Bioko Norte", "Bioko Sur",
    ],
    // Dated decisions for historical AI. Existing focuses still award their normal rewards.
    // These wars specify their participants because several signatories stayed neutral in one another's wars.
    historyEnd: 19450902,
    history: [
      { date: 19360307, actor: "GER", focus: "ger_rhineland", id: "rhineland", text: "Germany remilitarises the Rhineland" },
      { date: 19360509, actor: "ITA", focus: "ita_ethiopia", actions: [{ type: "offer", target: "ETH", terms: [{ type: "annex", by: "FROM", target: "ROOT" }] }] },
      { date: 19360717, actor: "SPR", civilWar: true },
      { date: 19361125, actor: "GER", actions: [{ type: "offer", target: "JAP", id: "anti_comintern", text: "Germany proposes the Anti-Comintern Pact.",
        terms: [{ type: "dispatch", by: "FROM", target: "ROOT", text: "Germany and Japan sign the Anti-Comintern Pact" }] }] },
      { date: 19370707, actor: "JAP", focus: "jap_china", reserves: [{ target: "MAN", front: "CHI", formations: [["infantry_art", 12]] }],
        actions: [{ type: "war", target: "CHI", separate: true, with: ["MAN"] }] },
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
      { date: 19390903, actor: "ENG", focus: "eng_balance_of_power", afterWar: ["GER", "POL"], actions: [{ type: "war", target: "GER" }] }, // the Allies (dominions too) answer the call
      { date: 19390903, actor: "FRA", focus: "fra_franco_british_staff", afterWar: ["GER", "POL"], actions: [{ type: "faction_join", target: "ENG" }, { type: "war", target: "GER" }] },
      { date: 19390917, actor: "SOV", focus: "sov_carve_poland", afterWar: ["GER", "POL"], actions: [{ type: "war", target: "POL", separate: true }] },
      { date: 19391130, actor: "SOV", focus: "sov_winter_campaign", actions: [{ type: "war", target: "FIN", separate: true }] },
      { date: 19400313, actor: "SOV", afterWar: ["SOV", "FIN"], actions: [{ type: "offer", target: "FIN", id: "moscow_peace", terms: [
        { type: "cede", target: "FROM", states: ["Karjala", "Salla", "Kymi"] }, { type: "peace", target: "FROM" }] }] },
      { date: 19400409, actor: "GER", actions: [{ type: "war", target: "DEN", separate: true }, { type: "war", target: "NOR", separate: true }] },
      { date: 19400510, actor: "GER", stage: ["BEL", "LUX", "HOL"], afterWar: ["GER", "FRA"], id: "fall_gelb", text: "Germany opens its western offensive",
        reserves: [{ front: "LUX", formations: [["light_armor", 3], ["motorised", 3], ["infantry_art", 5]] }],
        actions: ["HOL", "BEL", "LUX"].map(target => ({ type: "war", target, separate: true })) },
      { date: 19400610, actor: "ITA", focus: "ita_mediterranean_war", afterWar: ["GER", "ENG"], actions: [
        { type: "faction_join", target: "GER" }, { type: "war", target: "ENG", support: "GER" }, { type: "war", target: "FRA", support: "GER" }] },
      { date: 19400628, actor: "SOV", actions: [{ type: "offer", target: "ROM", id: "bessarabia", terms: [
        { type: "cede", target: "FROM", states: bessarabia }] }] },
      { date: 19400806, actor: "SOV", actions: ["EST", "LAT", "LIT"].map(target => ({
        type: "offer", target, terms: [{ type: "annex", by: "FROM", target: "ROOT" }],
      })) },
      { date: 19400927, actor: "JAP", focus: "jap_tripartite_agreement", actions: [{ type: "offer", target: "GER", id: "tripartite",
        text: "Japan proposes a defensive pact with Germany and Italy.", terms: [{ type: "faction_join", by: "FROM", target: "ROOT" },
          { type: "dispatch", by: "FROM", target: "ROOT", text: "Germany, Italy and Japan sign the Tripartite Pact" }] }] },
      { date: 19410301, actor: "BUL", actions: [{ type: "faction_join", target: "GER" }], text: "Bulgaria joins the Tripartite Pact" },
      { date: 19410413, actor: "JAP", actions: [{ type: "nap", target: "SOV" }], text: "Japan and the Soviet Union sign a neutrality pact" },
      { date: 19410622, actor: "GER", focus: "ger_eastern_invasion", stage: ["SOV"], reserves: [{ front: "SOV", formations: [["medium_armor", 5], ["motorised", 6], ["infantry_art", 22]] }],
        actions: [{ type: "end_nap", target: "SOV" }, { type: "war", target: "SOV" }] }, // the Axis answers the call (Japan is bound by its pact)
      { date: 19410625, actor: "FIN", afterWar: ["GER", "SOV"], text: "Finland joins the war on the Soviet Union", actions: [{ type: "war", target: "SOV", support: "GER" }] },
      { date: 19411207, actor: "JAP", focus: "jap_break_with_washington", actions: [{ type: "war", target: "USA", separate: true }, { type: "war", target: "ENG", separate: true }] },
      { date: 19411211, actor: "GER", afterWar: ["JAP", "USA"], actions: [{ type: "war", target: "USA" }] }, // with the whole Axis, as in December 1941
      { date: 19411212, actor: "USA", afterWar: ["GER", "USA"], actions: [{ type: "faction_join", target: "ENG" }] },
      { date: 19420101, actor: "USA", afterWar: ["GER", "USA"], aid: [{ target: "ENG", amount: 2000, months: 42 }, { target: "SOV", amount: 2200, months: 42 }] },
      { date: 19420801, actor: "USA", afterWar: ["GER", "USA"], mobilize: { mil: 26, conscription: "service", output: 0.25 } },
      { date: 19420802, actor: "ENG", afterWar: ["GER", "ENG"], mobilize: { mil: 14, conscription: "extensive", output: 0.2 } },
      { date: 19421119, actor: "SOV", afterWar: ["GER", "SOV"], stage: ["GER"], mobilize: { mil: 22, conscription: "service", output: 0.3 } },
      { date: 19430202, actor: "SOV", afterWar: ["GER", "SOV"], id: "eastern_turn", text: "The Soviet counteroffensive shifts the initiative on the Eastern Front" },
      { date: 19430705, actor: "SOV", afterWar: ["GER", "SOV"], stage: ["GER"] },
      { date: 19430801, actor: "GER", afterWar: ["GER", "SOV"], shortages: 0.25 },
      { date: 19441001, actor: "JAP", afterWar: ["JAP", "USA"], shortages: 0.27 },
      { date: 19450809, actor: "SOV", afterWar: ["JAP", "USA"], stage: ["MAN", "JAP"], actions: [
        { type: "war", target: "JAP", separate: true, defendWith: ["MAN"] }, { type: "dispatch", id: "soviet_japan", target: "MAN", text: "The Soviet Union attacks Manchukuo" }] },
    ],
    offensives: [
      { from: 19390901, until: 19391020, actor: "GER", targets: ["POL"], power: 2.15 },
      { from: 19400510, until: 19400831, actor: "GER", targets: ["HOL", "BEL", "LUX", "FRA"], power: 4,
        goals: [["Ile de France", "Val-de-Marne"], ["Normandy", "Calvados"]] },
      // the British Expeditionary Force fought beside the French, and was driven out with them (Dunkirk)
      { from: 19400510, until: 19400625, actor: "GER", targets: ["ENG"], power: 4 },
      { from: 19410622, until: 19411115, actor: "GER", targets: ["SOV"], power: 3.6,
        goals: [["Minsk"], ["Smolensk"], ["Kaluga"]] },
      { from: 19410622, until: 19411205, actor: "SOV", targets: ["GER"], power: 0.45 },
      { from: 19411115, until: 19420301, actor: "GER", targets: ["SOV"], power: 0.65 },
      { from: 19421119, until: 19430301, actor: "SOV", targets: ["GER"], power: 1.8 },
      { from: 19430705, until: 19450531, actor: "SOV", targets: ["GER"], power: 1.55,
        goals: [["Warsaw", "Masovian"], ["Brandenburg", "Berlin"]] },
      { from: 19430710, until: 19430930, actor: "ENG", targets: ["ITA"], power: 1.6 },
      { from: 19440606, until: 19450531, actor: "ENG", targets: ["GER"], power: 1.65 },
      { from: 19440606, until: 19450531, actor: "USA", targets: ["GER"], power: 1.65 },
      { from: 19450809, until: 19450902, actor: "SOV", targets: ["JAP", "MAN"], power: 2.6 },
    ],
    landings: [
      { id: "sicily", date: 19430710, actor: "ENG", enemy: "ITA", states: ["Sicily", "Palermo", "Trapani", "Syracuse", "Siracusa"], count: 10, text: "Allied forces launch the Sicily landings" },
      { id: "d_day", date: 19440606, actor: "ENG", enemy: "GER", states: ["Normandy", "Calvados", "Manche", "Seine-Maritime"], count: 18, text: "Allied forces launch the Normandy landings" },
    ],
    // Late wars do not have a joint-victory or political-collapse model. These deadlines
    // end the AI wars when losses and the field armies have not already done so.
    surrenders: [
      // the Low Countries gave up with most of their land unoccupied (Rotterdam bombed; the Belgian army trapped at the Lys)
      { loser: "HOL", foes: ["GER"], from: 19400510, deadline: 19400515 },
      { loser: "BEL", foes: ["GER"], from: 19400510, deadline: 19400528 },
      { loser: "ITA", foes: ["ENG", "USA"], from: 19430710, deadline: 19430908 },
      { loser: "GER", foes: ["SOV", "ENG", "USA"], from: 19450424, deadline: 19450508 },
      { loser: "JAP", foes: ["USA", "SOV", "ENG", "CHI"], from: 19450815, deadline: 19450902 },
    ],
    settlement: {
      eastPoland: ["Stanisławów", "Lwów", "Wołyn", "Polesie", "Nowogródek", "Wilejka", "Vilna", "Volyn", "Brest", "Rivne", "Vilniaus", "Grodno", "Ivano-Frankivs'k", "L'viv", "Ternopil'"],
      europe: {
        restore: ["GER", "AUS", "CZE", "POL", "FRA", "BEL", "HOL", "LUX", "DEN", "NOR", "GRE", "YUG", "ALB", "FIN", "ROM", "HUN", "BUL", "EST", "LAT", "LIT"],
        grants: [
          ["GER", "SOV", ["Königsberg", "Kaliningrad"]],
          ["GER", "POL", ["Ermland-Masuren", "Hinterpommern", "Lower Silesia", "Upper Silesia", "Ostmark", "Lower Silesian", "Opole", "Warmian-Masurian", "Lubusz", "West Pomeranian"]],
          ["GER", "XDE", ["Thüringen", "Mecklenburg", "Vorpommern", "Brandenburg", "Sachsen", "Mecklenburg-Vorpommern", "Sachsen-Anhalt", "Berlin"]],
          ["EST", "SOV"], ["LAT", "SOV"], ["LIT", "SOV"],
          ["CZE", "SOV", ["Transcarpathia", "Carpathian Ruthenia"]],
          ["FIN", "SOV", ["Karjala", "Salla", "Kymi", "Petsamo"]],
          ["ROM", "SOV", bessarabia],
        ],
      },
      italy: {
        restore: ["ITA", "ETH", "ALB", "GRE", "YUG"],
        grants: [
          ["ITA", "XLY", { box: [8, 18, 26, 34] }],
          ["ITA", "ETH", ["Southern Nations, Nationalities and Peoples", "Afar", "Amhara", "Tigray", "Benshangul-Gumaz", "Gambela Peoples", "Oromiya", "Dire Dawa", "Addis Ababa", "Harari People", "Somali"]],
          ["ITA", "ENG", { box: [35, -3, 52, 19] }],
          ["ITA", "GRE", ["Dodecanese"]],
          ["ITA", "YUG", ["Zadar", "Istria", "Litorale", "Kobarid"]],
        ],
      },
      pacific: {
        restore: ["JAP", "CHI", "MAN", "ENG", "USA", "HOL", "INS", "MAL", "PHI", "FRA", "RAJ", "SOV"],
        grants: [
          ["MAN", "CHI"],
          ["JAP", "CHI", ["East Hebei", "Dalian"]],
          ["JAP", "CHI", { box: [117.8, 21.4, 123.5, 26.5] }],
          ["JAP", "XKR", ["Gyeonggi", "Pyongan-Hwanghae", "Hamgyong", "Gangwon", "Gyeongsang", "Chungcheong-Jeolla", "Kangwŏn-do", "Hwanghae-bukto", "Hamgyŏng-bukto", "Rasŏn", "Ryanggang", "Chagang-do", "P'yŏngan-bukto", "South Chungcheong", "P'yŏngan-namdo", "Hwanghae-namdo", "Incheon", "North Jeolla", "South Jeolla", "South Gyeongsang", "Busan", "Ulsan", "North Gyeongsang", "Hamgyŏng-namdo", "Jeju", "Seoul", "Daejeon", "Sejong", "North Chungcheong", "Gwangju", "Daegu", "P'yŏngyang"]],
          ["JAP", "SOV", ["South Sakhalin", "Kuril Islands"]],
          ["JAP", "USA", { box: [128, -1, 174, 27.5] }],
        ],
      },
    },
    // Historical AI: the most mobilised laws a nation may adopt before a date (HOI4's 1939 bookmark laws), first match wins
    lawCaps: {
      ENG: [{ until: 19390903, economy: "partial", conscription: "limited" }],
      FRA: [{ until: 19390903, economy: "partial", conscription: "limited" }],
      ITA: [{ until: 19400610, economy: "partial" }],
      USA: [{ until: 19400601, economy: "civilian", conscription: "volunteer" }, { until: 19411207, economy: "partial", conscription: "limited" }],
    },
    historicalHold: [
      { before: 19400510, pair: ["GER", "FRA"] },
      // The Soviet front advances into Germany. The Western Allies have responsibility for France and the Low Countries.
      { before: 19450509, pair: ["SOV", "GER"], origins: ["FRA", "BEL", "HOL", "LUX"] },
    ],
    historicalSkip: ["ger_rome_pact", "ita_military_pact", "ita_italian_pact", "usa_pacific_declaration"],
    // population growth per year (fraction) for nations the list below doesn't name: the 1930s world average
    popGrowth: 0.011,
    nations: {
      XSP: { ideology: "fascist", warSupport: 0.6, laws: { conscription: "extensive", economy: "war" } },
      XDE: { ideology: "communist" },
      GER: { name: "Germany", popGrowth: 0.006, laws: { conscription: "limited", economy: "partial" },
        ai: { prefer: ["doc_armour", "air_support", "concentrated_1"], rearm: 1936 } },
      SOV: { name: "Soviet Union", popGrowth: 0.017, laws: { conscription: "limited", economy: "partial" },
        spirits: [{ id: "sov_great_purge", name: "The Great Purge", modifiers: { milBuild: -0.8, stability: -0.05 }, until: 19400101, text: "Arrests empty the design bureaus and plant offices; new arms works stall." }],
        ai: { prefer: ["doc_mass", "air_superiority", "dispersed_1"], rearm: 1937 } },
      ITA: { name: "Italy", popGrowth: 0.008, laws: { conscription: "limited", economy: "partial" },
        spirits: [{ id: "ita_autarky_strain", name: "Autarky Strain", modifiers: { civOutput: -0.8, civBuild: -0.85, milBuild: -0.6 }, until: 19400101, text: "Sanctions and the drive for self-sufficiency leave little coal, steel or credit for new plant." }],
        ai: { prefer: ["doc_fire", "air_superiority", "concentrated_1"], rearm: 1938 } },
      JAP: { name: "Japan", popGrowth: 0.012, laws: { conscription: "limited", economy: "partial" },
        spirits: [{ id: "jap_budget_feud", name: "Army-Navy Budget Feud", modifiers: { civOutput: -0.3, milBuild: -0.7 }, until: 19400101, text: "The services fight over every yen of steel; arms works are planned twice and built once." }],
        ai: { prefer: ["doc_plan", "air_support", "concentrated_1"], rearm: 1937 } },
      FRA: { name: "France", popGrowth: 0.001, laws: { conscription: "limited" },
        spirits: [{ id: "fra_inefficient_economy", name: "Inefficient Economy", modifiers: { civOutput: -0.3, civBuild: -0.8, milBuild: -0.2 }, until: 19400101, text: "Strikes, the forty-hour week and a falling franc slow every new works." }],
        ai: { prefer: ["doc_plan", "air_superiority", "dispersed_1"], rearm: 1938 } },
      ENG: { name: "United Kingdom", popGrowth: 0.004, spirits: [{ id: "eng_ten_year_rule", name: "Ten Year Rule Hangover", modifiers: { civOutput: -0.4, milBuild: -0.3 }, until: 19390901, text: "Treasury control and years of assuming no great war keep rearmament slow." }],
        ai: { prefer: ["doc_fire", "air_strategic", "dispersed_1"], rearm: 1938 } },
      USA: { name: "United States", popGrowth: 0.007, laws: { trade: "free" },
        spirits: [{ id: "great_depression", name: "Great Depression", modifiers: { civOutput: -0.55, civBuild: -0.4, milBuild: -0.5, stability: -0.1 }, until: 19400601, text: "A quarter of the country is out of work and new plants are hard to finance." }],
        ai: { prefer: ["doc_fire", "air_strategic", "dispersed_1"], rearm: 1940 } },
    },
  };
  if (typeof module !== "undefined" && module.exports) module.exports = START_1936;
  else (root.PP_STARTS = root.PP_STARTS || {})["1936"] = START_1936;
})(typeof window !== "undefined" ? window : globalThis);
