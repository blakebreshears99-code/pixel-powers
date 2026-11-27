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
    // State names match both map editions. Follow the listed borders inside those states.
    fortFrontiers: {
      FRA: ["GER", "ITA", "BEL", "LUX"], GER: ["FRA", "BEL", "LUX", "HOL"],
      CZE: ["GER", "AUS", "HUN", "POL"], FIN: ["SOV"], GRE: ["BUL"],
    },
    fortifications: {
      FRA: { fort: {
        "Alsace-Lorraine": 8, Moselle: 8, "Bas-Rhin": 8, "Haute-Rhin": 8,
        "Meurthe-et-Moselle": 3, "Territoire de Belfort": 4, "Franche-Comte": 2, Doubs: 2, Ain: 1, Jura: 1,
        Savoy: 4, Savoie: 4, "Haute-Savoie": 3, "Hautes-Alpes": 3, "Alpes-Maritimes": 3, "Alpes-de-Haute-Provence": 2, Rhone: 1,
        Champagne: 2, "Nord-Pas-de-Calais": 2, Picardy: 1, Nord: 2, "Pas-de-Calais": 1, Ardennes: 1, Aisne: 1, Meuse: 1,
      } },
      GER: { fort: {
        Moselland: 5, Baden: 5, Rhineland: 5, "Weser-Ems": 4, Westfalen: 4,
        "Rheinland-Pfalz": 5, Saarland: 5, "Baden-Württemberg": 5, "Nordrhein-Westfalen": 4, Niedersachsen: 4,
      } },
      CZE: { fort: {
        Sudetenland: 6, "Eastern Sudetenland": 6, Bohemia: 4, Moravia: 4, "Southern Slovakia": 4,
        Ústecký: 6, Liberecký: 6, Karlovarský: 5, Plzeňský: 5, Jihočeský: 4, Královéhradecký: 5,
        Olomoucký: 5, Pardubický: 4, Moravskoslezský: 6, Jihomoravský: 4, Bratislavský: 4, Trnavský: 4, Vysočina: 4,
      } },
      FIN: { fort: { Karjala: 5, "South Karelia": 5, "North Karelia": 2, Kymenlaakso: 3 } },
      GRE: { fort: { "Central Macedonia": 4, Thrace: 3, "Kentriki Makedonia": 4, "Anatoliki Makedonia kai Thraki": 4 } },
      ENG: { coastalFort: {
        Gibraltar: 5, Malta: 4, Birgu: 4, Singapore: 4, "Central Singapore": 4, Kent: 3, Portsmouth: 3, Plymouth: 3, Devon: 3,
      } },
      SPR: { surrender: 0.8, coastalFort: { Gibraltar: 5 } },
      USA: { coastalFort: { Hawaii: 4, Honolulu: 4 } },
      JAP: { coastalFort: { Kanto: 4, Tokyo: 4, Kanagawa: 4, Nagasaki: 3, Hiroshima: 3, Kansai: 2, Hyōgo: 2 } },
      SOV: { coastalFort: { Sevastopol: 4, Crimea: 3 } },
    },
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
    // peoples a victor may set free at a peace conference (HOI4's releasable nations, from its state cores):
    // name, colour, tag, the countries whose land they live in, and their states
    releasables: [
      ["Slovakia", "#36a79c", "SLO", ["CZE"], ["Southern Slovakia","Western Slovakia","Eastern Slovakia","Carpathian Ruthenia"]],
      ["Croatia", "#f54646", "CRO", ["YUG","ITA"], ["Dalmatia","Croatia","Zadar","Istria"]],
      ["Slovenia", "#66b2ff", "SLV", ["YUG","ITA"], ["North Slovenia","Litorale","Ljubljana"]],
      ["Serbia", "#5a506e", "SER", ["YUG"], ["Serbia","Morava","Vojvodina","West Banat","Kosovo","Southern Serbia"]],
      ["Bosnia", "#cc6600", "BOS", ["YUG"], ["Bosnia","Herzegovina"]],
      ["Montenegro", "#ab6b6d", "MNT", ["YUG"], ["Montenegro"]],
      ["Macedonia", "#ff3333", "MAC", ["YUG"], ["Macedonia","Debar"]],
      ["Ukraine", "#ffff5f", "UKR", ["SOV","CZE","ROM","POL"], ["Odessa","Chernigov","Kherson","Mykolaiv","Vinnytsia","Proskuriv","Zaporozhe","Zhytomyr","Kiev","Cherkasy","Kharkov","Sumy","Dnipropetrovsk","Stalino","Voroshilovgrad","Poltava","Carpathian Ruthenia","Southern Bessarabia","Bucovina","Balta-Tiraspol","Stanisławów","Lwów","Wołyn"]],
      ["Belarus", "#b4dcbe", "BLR", ["SOV","POL"], ["Mozyr","Bobruysk","Minsk","Vitebsk","Gomel","Polesie","Nowogródek","Wilejka","Białystok"]],
      ["Georgia", "#ffcccc", "GEO", ["SOV"], ["Georgia","Abkhazia"]],
      ["Armenia", "#b06688", "ARM", ["SOV"], ["Armenia"]],
      ["Azerbaijan", "#459731", "AZR", ["PER","SOV"], ["East Azerbaijan","Azerbaijan","West Azerbaijan","Gilan"]],
      ["Kazakhstan", "#4bb8cb", "KAZ", ["SOV"], ["Akhtubinsk","Kyzyl Orda","Guryev","Ural'sk","Kostanay","Alma-Ata","Ust Urt","Semipalatinsk","Ayaguz","Akmolinsk","Karagandy","Pavlodar"]],
      ["Uzbekistan", "#006666", "UZB", ["SOV"], ["Tashkent","Navoi","Karakalpakstan","Bukhara","Khiva"]],
      ["Vietnam", "#e6df32", "VIN", ["FRA"], ["Da Nang","Cochinchina","South Annam","Tonkin"]],
      ["Cambodia", "#a04766", "CAM", ["FRA"], ["Battambang","Cambodia"]],
      ["Laos", "#1e47be", "LAO", ["FRA"], ["Bassac","Lan Chang","Laos"]],
      ["Morocco", "#663300", "MOR", ["SPR","FRA"], ["Spanish Africa","Casablanca","Marrakech","Sidi Ifni"]],
      ["Algeria", "#996633", "ALG", ["FRA"], ["Algiers","Constantine","Tlemcen","Algerian Desert"]],
      ["Tunisia", "#999966", "TUN", ["FRA"], ["Tunisia","Gabès"]],
      ["Cyprus", "#ffcc00", "CYP", ["ENG"], ["Cyprus"]],
      ["Malta", "#ffff99", "MLT", ["ENG"], ["Malta"]],
      ["Kurdistan", "#eab31e", "KUR", ["PER","TUR","IRQ","SYR"], ["Kurdistan","Diyarbakır","Hakkari","Tunceli","West Azerbaijan","Ilam","Mosul","Deir-az-Zur","Van"]],
      ["Egypt", "#e6e646", "EGY", ["ENG"], ["Suez","Alexandria","Matrouh","Sinai","Aswan","Eastern Desert","Western Desert","Cairo"]],
    ],
    // the civil war is fought out: the Army of Africa (60% of the army) and the Italian and German volunteers (6)
    // went with the rising; the Republic held on while it kept 80% of its land
    spanishArmyShare: 0.6, spanishVolunteers: 6,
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
      { date: 19360509, actor: "ITA", news: { headline: "ITALIAN FORCES SEIZE ADDIS ABABA", text: "Italian troops have entered Addis Ababa and Italy consolidates its control of Ethiopia. The Ethiopian throne falls to the invaders." }, focus: "ita_ethiopia", actions: [{ type: "offer", target: "ETH", terms: [{ type: "annex", by: "FROM", target: "ROOT" }] }] },
      { date: 19360717, actor: "SPR", news: { headline: "MILITARY RISING IN SPAIN", text: "Armed forces rise in Spanish Morocco and across the country, beginning a civil war between the Nationalists and forces loyal to the government." }, civilWar: true },
      { date: 19361125, actor: "GER", actions: [{ type: "offer", target: "JAP", id: "anti_comintern", text: "Germany proposes the Anti-Comintern Pact.",
        terms: [{ type: "dispatch", by: "FROM", target: "ROOT", text: "Germany and Japan sign the Anti-Comintern Pact" }] }] },
      { date: 19370707, actor: "JAP", news: { headline: "FIGHTING AT THE MARCO POLO BRIDGE", text: "A clash at the Marco Polo Bridge escalates into full-scale fighting, and Japanese forces open a war against China." }, focus: "jap_china",
        actions: [{ type: "war", target: "CHI", separate: true, with: ["MAN"] }] },
      { date: 19380312, actor: "GER", news: { headline: "GERMAN TROOPS ENTER AUSTRIA", text: "German troops move into Austria, and the country is joined to the Reich." }, focus: "ger_vienna_pressure", actions: [{ type: "event", target: "AUS", event: "ger_ev_anschluss", option: 0 }] },
      { date: 19380930, actor: "GER", news: { headline: "MUNICH AGREEMENT SETTLES CRISIS", text: "Britain, France, Italy and Germany agree at Munich that Czechoslovakia must cede the Sudetenland." }, focus: "ger_munich_terms", actions: [{ type: "offer", target: "CZE", id: "munich",
        terms: [{ type: "cede", target: "FROM", states: ["North Sudetenland", "South Sudetenland", "Sudeten Silesia", "Sudetenland", "Eastern Sudetenland", "Ústecký", "Liberecký", "Karlovarský"] }] }] },
      { date: 19390315, actor: "GER", news: { headline: "GERMAN TROOPS OCCUPY PRAGUE", text: "German forces enter Prague, and Bohemia and Moravia become a German protectorate." }, focus: "ger_prague_occupation", actions: [{ type: "offer", target: "CZE", id: "prague", terms: [
        { type: "cede", target: "FROM", states: ["Bohemia", "Moravia", "Prague", "Plzeňský", "Jihočeský", "Královéhradecký", "Olomoucký", "Pardubický", "Moravskoslezský", "Jihomoravský", "Zlínský", "Vysočina", "Středočeský"] },
        { type: "puppet", by: "FROM", target: "ROOT" }] }] },
      { date: 19390322, actor: "GER", news: { headline: "MEMEL CEDED TO GERMANY", text: "Lithuania yields the Memel territory to Germany under an ultimatum." }, actions: [{ type: "offer", target: "LIT", id: "memel", terms: [{ type: "cede", target: "FROM", states: ["Memel", "Klaipedos", "Klaipėdos"] }] }] },
      { date: 19390407, actor: "ITA", news: { headline: "ITALIAN FORCES ENTER ALBANIA", text: "Italian troops invade Albania, and the country comes under Italian administration." }, focus: "ita_albanian_invasion", actions: [{ type: "event", target: "ALB", event: "ita_ev_albania", option: 0 }] },
      { date: 19390823, actor: "GER", actions: [{ type: "offer", target: "SOV", id: "molotov_ribbentrop", text: "Germany proposes a non-aggression pact.",
        terms: [{ type: "nap", by: "FROM", target: "ROOT" },
          { type: "dispatch", by: "FROM", target: "ROOT", text: "Germany and the Soviet Union sign the Molotov–Ribbentrop Pact" }] }] },
      { date: 19390901, actor: "GER", news: { headline: "GERMAN ARMIES CROSS INTO POLAND", text: "German forces attack Poland, and war spreads across Europe." }, focus: "ger_polish_invasion", stage: ["POL"], actions: [{ type: "war", target: "POL", separate: true }] },
      { date: 19390903, actor: "ENG", news: { headline: "BRITAIN DECLARES WAR ON GERMANY", text: "Britain announces that it is at war with Germany following the invasion of Poland." }, focus: "eng_balance_of_power", afterWar: ["GER", "POL"], actions: [{ type: "war", target: "GER" }] }, // the Allies (dominions too) answer the call
      { date: 19390903, actor: "FRA", news: { headline: "FRANCE DECLARES WAR ON GERMANY", text: "France declares war on Germany, joining Britain in the conflict." }, focus: "fra_franco_british_staff", afterWar: ["GER", "POL"], actions: [{ type: "faction_join", target: "ENG" }, { type: "war", target: "GER" }] },
      { date: 19390917, actor: "SOV", news: { headline: "SOVIET TROOPS ENTER EASTERN POLAND", text: "The Soviet Union invades eastern Poland, and the country is divided between Germany and the Soviet Union." }, focus: "sov_carve_poland", afterWar: ["GER", "POL"], actions: [{ type: "war", target: "POL", separate: true }] },
      { date: 19391130, actor: "SOV", news: { headline: "SOVIET UNION ATTACKS FINLAND", text: "Soviet forces cross into Finland, opening the Winter War." }, focus: "sov_winter_campaign", actions: [{ type: "war", target: "FIN", separate: true }] },
      { date: 19400313, actor: "SOV", news: { headline: "FINLAND SIGNS PEACE WITH THE SOVIETS", text: "Finland cedes Karelia under a peace treaty, and the Winter War ends." }, afterWar: ["SOV", "FIN"], actions: [{ type: "offer", target: "FIN", id: "moscow_peace", terms: [
        { type: "cede", target: "FROM", states: ["Karjala", "Salla", "Kymi", "South Karelia", "Kymenlaakso"] }, { type: "peace", target: "FROM" }] }] },
      { date: 19400409, actor: "GER", news: { headline: "GERMANY INVADES DENMARK AND NORWAY", text: "German forces strike at Denmark and Norway." }, focus: "ger_denmark_routes", actions: [{ type: "war", target: "DEN", separate: true }, { type: "war", target: "NOR", separate: true }] }, // Weserubung, as a focus
      { date: 19400510, actor: "GER", stage: ["BEL", "LUX", "HOL"], afterWar: ["GER", "FRA"], id: "fall_gelb", text: "Germany opens its western offensive",
        actions: ["HOL", "BEL", "LUX"].map(target => ({ type: "war", target, separate: true })) },
      { date: 19400610, actor: "ITA", news: { headline: "ITALY DECLARES WAR ON BRITAIN AND FRANCE", text: "Italy declares war on Britain and France, joining Germany in the conflict." }, focus: "ita_mediterranean_war", afterWar: ["GER", "ENG"], actions: [
        { type: "faction_join", target: "GER" }, { type: "war", target: "ENG", support: "GER" }, { type: "war", target: "FRA", support: "GER" }] },
      { date: 19400628, actor: "SOV", news: { headline: "ROMANIA CEDES TERRITORY TO THE SOVIETS", text: "Romania yields Bessarabia and northern Bukovina to the Soviet Union under an ultimatum." }, focus: "sov_romanian_ultimatum", actions: [{ type: "offer", target: "ROM", id: "bessarabia", terms: [
        { type: "cede", target: "FROM", states: bessarabia }] }] },
      { date: 19400806, actor: "SOV", news: { headline: "BALTIC STATES ABSORBED BY THE SOVIETS", text: "The Soviet Union absorbs Estonia, Latvia and Lithuania into its own territory." }, focus: "sov_baltic_bases", actions: ["EST", "LAT", "LIT"].map(target => ({
        type: "offer", target, terms: [{ type: "annex", by: "FROM", target: "ROOT" }],
      })) },
      { date: 19400927, actor: "JAP", focus: "jap_tripartite_agreement", actions: [{ type: "offer", target: "GER", id: "tripartite",
        text: "Japan proposes a defensive pact with Germany and Italy.", terms: [{ type: "faction_join", by: "FROM", target: "ROOT" },
          { type: "dispatch", by: "FROM", target: "ROOT", text: "Germany, Italy and Japan sign the Tripartite Pact" }] }] },
      { date: 19410301, actor: "BUL", actions: [{ type: "faction_join", target: "GER" }], text: "Bulgaria joins the Tripartite Pact" },
      { date: 19410413, actor: "JAP", actions: [{ type: "nap", target: "SOV" }], text: "Japan and the Soviet Union sign a neutrality pact" },
      { date: 19410622, actor: "GER", news: { headline: "GERMAN ARMIES INVADE THE SOVIET UNION", text: "German forces launch Operation Barbarossa, crossing into the Soviet Union in a massive attack. The Red Army, its officers purged and its corps half-formed, is caught unready." }, focus: "ger_eastern_invasion", stage: ["SOV"],
        actions: [{ type: "end_nap", target: "SOV" }, { type: "war", target: "SOV" },
        // the Red Army caught unready: purged officers, units mid-reorganisation, no orders to resist (HOI4's purge spirits)
        { type: "spirit", target: "SOV", spirit: { id: "sov_unready_1941", name: "Caught Unready", until: 19411201,
          army: { attack: -0.2, def: -0.1, org: -0.2 }, text: "Purged officers and half-formed corps meet the invasion; Stavka needs months to recover." } }] }, // the Axis answers the call (Japan is bound by its pact)
      { date: 19410625, actor: "FIN", afterWar: ["GER", "SOV"], text: "Finland joins the war on the Soviet Union", actions: [{ type: "war", target: "SOV", support: "GER" }] },
      { date: 19411207, actor: "JAP", news: { headline: "JAPANESE ATTACK ON PEARL HARBOR", text: "Japanese forces strike Pearl Harbor and British Malaya, opening war with the United States and Britain." }, focus: "jap_break_with_washington", actions: [{ type: "war", target: "USA", separate: true }, { type: "war", target: "ENG", separate: true }] },
      { date: 19411211, actor: "GER", news: { headline: "GERMANY DECLARES WAR ON THE UNITED STATES", text: "Germany declares war on the United States following the Japanese attack." }, afterWar: ["JAP", "USA"], actions: [{ type: "war", target: "USA" }] }, // with the whole Axis, as in December 1941
      { date: 19411212, actor: "USA", news: { headline: "THE UNITED STATES JOINS THE ALLIES", text: "The United States enters the war, joining the Allied powers against the Axis." }, afterWar: ["GER", "USA"], actions: [{ type: "faction_join", target: "ENG" }] },
      { date: 19420101, actor: "USA", news: { headline: "LEND-LEASE AID STEPPED UP FOR THE ALLIES", text: "Lend-Lease aid to Britain and the Soviet Union is stepped up, and the Declaration by United Nations is issued." }, afterWar: ["GER", "USA"], aid: [{ target: "ENG", amount: 2000, months: 42 }, { target: "SOV", amount: 2200, months: 42 }] },
      { date: 19450809, actor: "SOV", afterWar: ["JAP", "USA"], stage: ["MAN", "JAP"], actions: [
        { type: "war", target: "JAP", separate: true, defendWith: ["MAN"] }, { type: "dispatch", id: "soviet_japan", target: "MAN", text: "The Soviet Union attacks Manchukuo" }] },
    ],
    // Historical AI: the most mobilised laws a nation may adopt before a date (HOI4's 1939 bookmark laws), first match wins
    lawCaps: {
      ENG: [{ until: 19390903, economy: "partial", conscription: "limited" }],
      FRA: [{ until: 19390903, economy: "partial", conscription: "limited" }],
      ITA: [{ until: 19400610, economy: "partial" }],
      USA: [{ until: 19400601, economy: "civilian", conscription: "volunteer" }, { until: 19411207, economy: "partial", conscription: "limited" }],
    },
    // HOI4-style AI strategy plans (common/ai_strategy, historical focus on): weights on invasion targets by the target
    // land's own country, active between dates; "hold" keeps a theatre closed until its time. Faction members without a
    // plan follow their leader's. Nothing is forced - the planner still needs ships, divisions and a weak coast.
    // at war, one new division a month per this many armament works (balance: the Soviet surge vs the German line)
    recruitWorks: 14,
    strategies: {
      ENG: [
        { invade: ["ITA"], region: [12, 36.5, 15.8, 38.4], from: 19430301, until: 19431001, weight: 40 }, // Husky: Sicily, summer 1943
        { invade: ["ITA"], region: [14, 37.8, 18.6, 41.2], from: 19430801, until: 19440601, weight: 30 }, // then Salerno, Calabria, Taranto
        { invade: ["ITA"], home: true, from: 19420601, until: 19440601, weight: 30 },
        { invade: ["ITA", "ALB", "GRE", "YUG"], from: 19420601, until: 19440601, weight: 14 }, // Torch, Sicily, Italy first
        { invade: ["FRA", "BEL", "HOL", "DEN", "NOR", "GER"], home: true, until: 19440301, hold: true },    // no return to France before late 1943
        { invade: ["FRA"], home: true, from: 19440301, weight: 65 },
        { invade: ["BEL", "HOL"], home: true, from: 19440301, weight: 34 },                          // Overlord
        { invade: ["JAP"], until: 19440601, hold: true },
        { invade: ["ITA"], until: 19420601, hold: true },                                         // no Italian landings before Torch
        { invade: ["ITA"], outside: [6, 35, 19, 48], hold: true },                                // Italy itself: Libya and the Aegean were fought from land
        { invade: ["GRE"], until: 19440901, hold: true },                                         // Greece: autumn 1944
        { invade: ["HOL", "BEL"], outside: [-10, 35, 30, 60], hold: true },                         // their colonies were not fought for by sea
        { invade: ["*"], except: ["ITA", "GRE", "FRA", "BEL", "HOL", "JAP", "IRQ", "PER"], hold: true },  // the Allies landed nowhere else
      ],
      USA: [
        { invade: ["ITA"], region: [12, 36.5, 15.8, 38.4], from: 19430301, until: 19431001, weight: 36 }, // Husky: Sicily, summer 1943
        { invade: ["ITA"], region: [14, 37.8, 18.6, 41.2], from: 19430801, until: 19440601, weight: 26 }, // then Salerno, Calabria, Taranto
        { invade: ["ITA"], home: true, from: 19420601, until: 19440601, weight: 25 },
        { invade: ["ITA", "ALB", "GRE", "YUG"], from: 19420601, until: 19440601, weight: 12 },
        { invade: ["FRA", "BEL", "HOL", "DEN", "NOR", "GER"], home: true, until: 19440301, hold: true },
        { invade: ["FRA"], home: true, from: 19440301, weight: 65 },
        { invade: ["BEL", "HOL"], home: true, from: 19440301, weight: 34 },
        { invade: ["JAP"], from: 19440101, weight: 22 },                                          // the islands, then Japan
        { invade: ["ITA"], until: 19420601, hold: true },
        { invade: ["ITA"], outside: [6, 35, 19, 48], hold: true },                                // Italy itself: Libya and the Aegean were fought from land
        { invade: ["GRE"], until: 19440901, hold: true },                                         // Greece: autumn 1944
        { invade: ["HOL", "BEL"], outside: [-10, 35, 30, 60], hold: true },                         // their colonies were not fought for by sea
        { invade: ["JAP"], region: [118, 20, 147, 46], until: 19450301, hold: true },               // Taiwan, Okinawa, Korea: not before 1945
        { invade: ["JAP"], region: [129, 30, 146, 46], until: 19451101, hold: true },               // the home islands: Olympic, November 1945
        { invade: ["*"], except: ["ITA", "GRE", "FRA", "BEL", "HOL", "JAP", "IRQ", "PER"], hold: true },
      ],
      SOV: [{ invade: ["JAP"], until: 19450801, hold: true }, { invade: ["*"], except: ["JAP", "FIN", "EST", "LAT", "LIT", "ROM"], hold: true }],
      // the Axis by sea: Norway and Denmark (Weserubung); Albania and the Balkans; China, then the Pacific of 1941-42
      GER: [{ invade: ["*"], except: ["NOR", "DEN"], hold: true }],
      ITA: [{ invade: ["*"], except: ["ALB", "GRE", "YUG"], hold: true }],
      JAP: [
        { invade: ["*"], except: ["CHI", "MAN"], until: 19411201, hold: true },
        { invade: ["*"], except: ["CHI", "MAN", "USA", "ENG", "HOL", "AST"], from: 19411201, hold: true },
      ],
    },
    historicalSkip: ["ger_rome_pact", "ita_military_pact", "ita_italian_pact", "usa_pacific_declaration"],
    // population growth per year (fraction) for nations the list below doesn't name: the 1930s world average
    popGrowth: 0.011,
    nations: {
      XSP: { ideology: "fascist", warSupport: 0.6, surrender: 0.9, laws: { conscription: "extensive", economy: "war" } },
      XDE: { ideology: "communist" },
      CHI: { surrender: 0.9 }, // China traded space for time and never gave in (HOI4's vast-country resilience, as the USSR)
      GER: { name: "Germany", surrender: 0.75, popGrowth: 0.006, /* fought on until Berlin fell */ laws: { conscription: "limited", economy: "partial" },
        // Protect the allied flank and the Romanian oil fields if both countries are fighting there.
        ai: { prefer: ["doc_armour", "air_support", "concentrated_1"], rearm: 1936, supportFronts: { ROM: 0.18 } } },
      SOV: { name: "Soviet Union", surrender: 0.9, popGrowth: 0.017, laws: { conscription: "limited", economy: "partial" },
        spirits: [{ id: "sov_great_purge", name: "The Great Purge", modifiers: { milBuild: -0.8, stability: -0.05 }, until: 19400101, text: "Arrests empty the design bureaus and plant offices; new arms works stall." }],
        ai: { prefer: ["doc_mass", "air_superiority", "dispersed_1"], rearm: 1937 } },
      FIN: { name: "Finland", surrender: 0.90 },
      // Romania changed sides (23 August 1944) once the Red Army broke into Moldavia west of the Prut, not when conquered
      ROM: { name: "Romania", surrender: 0.85,
        armistice: { id: "romania_armistice", news: { headline: "ROMANIA CHANGES SIDES UNDER KING MICHAEL", text: "After King Michael's coup, Romania changes sides and turns against the Axis." }, from: 19440701, afterFall: "GER", threshold: 0.12, regionalLoss: 0.3, region: [25.5, 45.4, 28.25, 48.4], homeland: [20, 43.5, 30, 48.5], ideology: "nonaligned" } },
      // Preparations for an opposed crossing to the Italian homeland run on the coalition's war clock.
      ITA: { name: "Italy", surrender: 0.55, homeLandingPrep: 1030, popGrowth: 0.008, laws: { conscription: "limited", economy: "partial" },
        armistice: { id: "italy_armistice", news: { headline: "ITALY SIGNS ARMISTICE WITH THE ALLIES", text: "Italy signs an armistice with the Allies, and its forces begin to withdraw from the war." }, threshold: 0.08, regionalLoss: 0.2, region: [8, 35, 19, 41.2], homeland: [6, 35, 19, 48], ideology: "nonaligned" },
        spirits: [{ id: "ita_autarky_strain", name: "Autarky Strain", modifiers: { civOutput: -0.8, civBuild: -0.85, milBuild: -0.6 }, until: 19400101, text: "Sanctions and the drive for self-sufficiency leave little coal, steel or credit for new plant." }],
        ai: { prefer: ["doc_fire", "air_superiority", "concentrated_1"], rearm: 1938 } },
      JAP: { name: "Japan", surrender: 0.55, homeLandingPrep: 1020, popGrowth: 0.012,
        // gave up in August 1945 with the home islands unconquered: blockaded, bombed and outproduced more than three to one
        exhaustion: { ratio: 2.5, rate: 0.15, cap: 0.55 }, laws: { conscription: "limited", economy: "partial" },
        spirits: [{ id: "jap_budget_feud", name: "Army-Navy Budget Feud", modifiers: { civOutput: -0.3, milBuild: -0.7 }, until: 19400101, text: "The services fight over every yen of steel; arms works are planned twice and built once." }],
        ai: { prefer: ["doc_plan", "air_support", "concentrated_1"], rearm: 1937, overseasAid: false } }, // (no army sent to Europe)
      FRA: { name: "France", surrender: 0.60, popGrowth: 0.001, laws: { conscription: "limited" },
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
