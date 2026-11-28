// Advisers: six seats beside the government (Politics screen) - the chiefs of the army, air force and navy, and three
// political advisers. Each brings a gain and a cost. The seven great powers have their own people (as they stood
// around 1936); every other nation hires from generic posts. Plain data and a few helpers, no DOM.
//
// An adviser: { id, slot, name, role, modifiers (economy keys, modifiers.js), army (battle bonuses, army.js
// doctrine keys), air (bonus to every air mission), navy (bonus to fleet strength), cost (political power) }.
(function (root) {
  "use strict";
  const SLOTS = [
    { key: "army", name: "Chief of the Army" },
    { key: "air", name: "Chief of the Air Force" },
    { key: "navy", name: "Chief of the Navy" },
    { key: "pol1", name: "Political adviser", political: true },
    { key: "pol2", name: "Political adviser", political: true },
    { key: "pol3", name: "Political adviser", political: true },
  ];
  const COST = 100;

  // what each kind of adviser does: the gain first, then the cost
  const KIND = {
    // army chiefs
    organiser: { army: { org: 0.08, orgRegen: 0.10 }, modifiers: { trainingTime: 0.05 }, trait: "Army organiser" },
    armour: { army: { tank: 0.10, speed: 0.05 }, modifiers: { stability: -0.02 }, trait: "Armour theorist" },
    defence: { army: { def: 0.10 }, army2: { plan: -0.05 }, trait: "Defensive doctrine" },
    artillery: { army: { art: 0.10, losses: -0.03 }, modifiers: { ppPerDay: -0.05 }, trait: "Artillery school" },
    mass: { army: { reinforce: -0.10, orgRegen: 0.05 }, modifiers: { manpowerRate: 0.003 }, army2: { losses: 0.05 }, trait: "Mass mobilisation" },
    planner: { army: { plan: 0.10 }, modifiers: { trainingTime: -0.05, stability: -0.02 }, trait: "Staff planner" },
    // air chiefs
    fighters: { air: { air_attack: 0.10 }, modifiers: { milBuild: -0.05 }, trait: "Fighter advocate" },
    support: { air: { ground_attack: 0.12 }, modifiers: { researchSpeed: -0.02 }, trait: "Close support" },
    bombers: { air: { strategic: 0.15 }, modifiers: { milOutput: -0.02 }, trait: "Strategic bombing" },
    airbuilder: { air: { air_attack: 0.05, ground_attack: 0.05, strategic: 0.05 }, modifiers: { ppPerDay: -0.05 }, trait: "Air force builder" },
    // navy chiefs
    battlefleet: { navy: 0.10, modifiers: { milOutput: -0.02 }, trait: "Battle fleet" },
    raiders: { navy: 0.06, modifiers: { ppPerDay: -0.03 }, trait: "Submarine and raider war" },
    carriers: { navy: 0.08, modifiers: { researchSpeed: -0.02 }, trait: "Naval aviation" },
    // political advisers
    economist: { modifiers: { civOutput: 0.05, stability: -0.02 }, trait: "Economist" },
    industrialist: { modifiers: { milOutput: 0.05, ppPerDay: -0.10 }, trait: "Industrialist" },
    propagandist: { modifiers: { stability: 0.05, researchSpeed: -0.03 }, trait: "Propagandist" },
    diplomat: { modifiers: { ppPerDay: 0.15, milBuild: -0.05 }, trait: "Diplomat" },
    roads: { modifiers: { civBuild: 0.10, ppPerDay: -0.05 }, trait: "Public works" },
    armaments: { modifiers: { milBuild: 0.10, civBuild: -0.05 }, trait: "Armaments organiser" },
    science: { modifiers: { researchSpeed: 0.05, civOutput: -0.03 }, trait: "Science patron" },
    security: { modifiers: { stability: 0.04, ppPerDay: -0.05 }, trait: "Security chief" },
    reformer: { modifiers: { popGrowth: 0.01, stability: 0.02, milOutput: -0.03 }, trait: "Social reformer" },
  };

  // [slot, name, role, kind]; political advisers fill any of the three political seats
  const PEOPLE = {
    GER: [
      ["army", "Werner von Fritsch", "Commander-in-Chief of the Army", "organiser"],
      ["army", "Ludwig Beck", "Chief of the General Staff", "defence"],
      ["army", "Heinz Guderian", "Panzer pioneer", "armour"],
      ["air", "Erhard Milch", "State Secretary for Aviation", "airbuilder"],
      ["air", "Walther Wever", "Luftwaffe Chief of Staff", "bombers"],
      ["navy", "Erich Raeder", "Commander-in-Chief of the Navy", "battlefleet"],
      ["navy", "Karl Dönitz", "Commander of U-boats", "raiders"],
      ["pol", "Hjalmar Schacht", "Minister of Economics", "economist"],
      ["pol", "Hermann Göring", "Four-Year Plan", "armaments"],
      ["pol", "Joseph Goebbels", "Minister of Propaganda", "propagandist"],
      ["pol", "Fritz Todt", "Inspector of German Roads", "roads"],
      ["pol", "Konstantin von Neurath", "Foreign Minister", "diplomat"],
    ],
    ENG: [
      ["army", "Cyril Deverell", "Chief of the Imperial General Staff", "organiser"],
      ["army", "Percy Hobart", "Tank pioneer", "armour"],
      ["air", "Edward Ellington", "Chief of the Air Staff", "airbuilder"],
      ["air", "Hugh Dowding", "Fighter defence", "fighters"],
      ["navy", "Ernle Chatfield", "First Sea Lord", "battlefleet"],
      ["navy", "Dudley Pound", "Mediterranean Fleet", "carriers"],
      ["pol", "Neville Chamberlain", "Chancellor of the Exchequer", "economist"],
      ["pol", "Anthony Eden", "Foreign Secretary", "diplomat"],
      ["pol", "Winston Churchill", "Rearmament campaigner", "armaments"],
      ["pol", "Thomas Inskip", "Minister for Defence Coordination", "industrialist"],
      ["pol", "Duff Cooper", "Secretary of State for War", "propagandist"],
    ],
    FRA: [
      ["army", "Maurice Gamelin", "Chief of the General Staff", "defence"],
      ["army", "Charles de Gaulle", "Armour theorist", "armour"],
      ["air", "Joseph Vuillemin", "Airman", "support"],
      ["navy", "François Darlan", "Admiral", "battlefleet"],
      ["pol", "Léon Blum", "Popular Front", "reformer"],
      ["pol", "Édouard Daladier", "Minister of National Defence", "armaments"],
      ["pol", "Paul Reynaud", "Finance expert", "economist"],
      ["pol", "Yvon Delbos", "Foreign Minister", "diplomat"],
      ["pol", "Georges Mandel", "Minister", "security"],
    ],
    ITA: [
      ["army", "Pietro Badoglio", "Chief of the Supreme General Staff", "planner"],
      ["army", "Rodolfo Graziani", "Marshal", "mass"],
      ["air", "Giuseppe Valle", "Chief of the Air Staff", "airbuilder"],
      ["air", "Italo Balbo", "Aviator", "bombers"],
      ["navy", "Domenico Cavagnari", "Chief of the Naval Staff", "battlefleet"],
      ["pol", "Galeazzo Ciano", "Foreign Minister", "diplomat"],
      ["pol", "Achille Starace", "Party Secretary", "propagandist"],
      ["pol", "Dino Grandi", "Ambassador in London", "economist"],
      ["pol", "Alberto Pirelli", "Industrialist", "industrialist"],
    ],
    USA: [
      ["army", "Malin Craig", "Army Chief of Staff", "organiser"],
      ["army", "George C. Marshall", "Staff officer", "planner"],
      ["air", "Henry H. Arnold", "Army Air Corps", "airbuilder"],
      ["air", "Frank M. Andrews", "GHQ Air Force", "bombers"],
      ["navy", "William H. Standley", "Chief of Naval Operations", "battlefleet"],
      ["navy", "William D. Leahy", "Admiral", "carriers"],
      ["pol", "Cordell Hull", "Secretary of State", "diplomat"],
      ["pol", "Henry Morgenthau Jr.", "Secretary of the Treasury", "economist"],
      ["pol", "Harry Hopkins", "Works Progress Administration", "roads"],
      ["pol", "Frances Perkins", "Secretary of Labor", "reformer"],
    ],
    SOV: [
      ["army", "Mikhail Tukhachevsky", "Deputy Commissar for Defence", "armour"],
      ["army", "Kliment Voroshilov", "People's Commissar for Defence", "mass"],
      ["army", "Semyon Budyonny", "Cavalry marshal", "organiser"],
      ["air", "Yakov Alksnis", "Chief of the Air Forces", "support"],
      ["navy", "Vladimir Orlov", "Commander of the Naval Forces", "raiders"],
      ["pol", "Vyacheslav Molotov", "Chairman of the Council of Commissars", "armaments"],
      ["pol", "Lazar Kaganovich", "Commissar for Railways", "roads"],
      ["pol", "Maxim Litvinov", "Commissar for Foreign Affairs", "diplomat"],
      ["pol", "Anastas Mikoyan", "Commissar for the Food Industry", "economist"],
      ["pol", "Genrikh Yagoda", "NKVD", "security"],
    ],
    JAP: [
      ["army", "Hajime Sugiyama", "General", "planner"],
      ["army", "Kanji Ishiwara", "Operations planner", "organiser"],
      ["air", "Isoroku Yamamoto", "Naval aviation", "support"],
      ["navy", "Osami Nagano", "Navy Minister", "carriers"],
      ["navy", "Mitsumasa Yonai", "Admiral", "battlefleet"],
      ["pol", "Kōki Hirota", "Prime Minister", "armaments"],
      ["pol", "Fumimaro Konoe", "President of the House of Peers", "propagandist"],
      ["pol", "Hachirō Arita", "Foreign Minister", "diplomat"],
      ["pol", "Nobusuke Kishi", "Industrial planner", "industrialist"],
    ],
  };
  // every other nation: the posts, unnamed
  const GENERIC = [
    ["army", "Chief of the General Staff", "Professional officer", "organiser"],
    ["army", "Defence planner", "Fortifications", "defence"],
    ["army", "Mobilisation chief", "Reserves", "mass"],
    ["air", "Air Staff chief", "Air force", "airbuilder"],
    ["air", "Fighter command", "Air defence", "fighters"],
    ["navy", "Naval chief", "Fleet", "battlefleet"],
    ["navy", "Coastal forces", "Submarines and raiders", "raiders"],
    ["pol", "Minister of Finance", "Treasury", "economist"],
    ["pol", "Minister of Industry", "Industry", "industrialist"],
    ["pol", "Minister of Information", "Press", "propagandist"],
    ["pol", "Foreign Minister", "Diplomacy", "diplomat"],
    ["pol", "Minister of Public Works", "Roads and railways", "roads"],
    ["pol", "Minister of Education", "Universities", "science"],
  ];

  const make = (tag, [slot, name, role, kind], i) => {
    const k = KIND[kind];
    return { id: tag + ":" + i, slot, name, role, kind, trait: k.trait, cost: COST, generic: tag === "_",
      modifiers: k.modifiers || {}, army: { ...(k.army || {}), ...(k.army2 || {}) }, air: k.air || {}, navy: k.navy || 0 };
  };
  const cache = new Map();
  // the people a nation can appoint (its own for the great powers, else the generic posts)
  function poolFor(tag) {
    const key = PEOPLE[tag] ? tag : "_";
    if (!cache.has(key)) cache.set(key, (PEOPLE[key] || GENERIC).map((x, i) => make(key, x, i)));
    return cache.get(key);
  }
  const fits = (adv, slotKey) => adv.slot === slotKey || (adv.slot === "pol" && slotKey.startsWith("pol"));
  function byId(id) {
    const tag = String(id).split(":")[0];
    return poolFor(tag === "_" ? "_" : tag).find(a => a.id === id) || null;
  }

  const api = { SLOTS, COST, KIND, PEOPLE, poolFor, fits, byId };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPAdvisers = api;
})(typeof window !== "undefined" ? window : globalThis);
