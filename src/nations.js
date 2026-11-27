// 1936 start data for the nation picker. Leaders are the 1936 heads of government;
// factory and manpower numbers are Pixel Powers' own balance values. capital = [lon, lat] for map panning.
window.NATIONS = {
  // ideology keys: democratic | fascist | communist | nonaligned
  majors: [
    { name: "Germany", opening: "GERMAN REARMAMENT CONTINUES", news: ["REICH REOCCUPIES THE RHINELAND", "FOUR-YEAR PLAN FOR SELF-SUFFICIENCY ANNOUNCED", "BERLIN HOSTS THE OLYMPIC GAMES", "PACT WITH JAPAN SIGNED AGAINST THE COMINTERN"], leader: "Adolf Hitler", capital: [13.4, 52.5], tag: "GER", ideology: "fascist", government: "Single-party dictatorship", faction: "None",
      civ: 30, mil: 14, manpower: "4.2M", difficulty: 2,
      blurb: "Germany is expanding its armed forces. Industry depends on imported oil and rubber." },
    { name: "United Kingdom", opening: "BALDWIN GOVERNMENT GREETS THE NEW YEAR", news: ["KING EDWARD VIII ABDICATES THE THRONE", "PARLIAMENT DEBATES REARMAMENT", "QUEEN MARY ENTERS ATLANTIC SERVICE", "BBC OPENS WORLD'S FIRST REGULAR TELEVISION SERVICE"], leader: "Stanley Baldwin", capital: [-0.1, 51.5], tag: "ENG", ideology: "democratic", government: "Constitutional monarchy", faction: "Allies (leader)",
      civ: 32, mil: 9, manpower: "3.1M", difficulty: 2,
      blurb: "The world's largest empire and strongest navy, stretched thin across every ocean." },
    { name: "France", opening: "LAVAL CABINET UNDER PRESSURE OVER ABYSSINIA", news: ["POPULAR FRONT WINS THE ELECTION", "MATIGNON ACCORDS GRANT PAID HOLIDAYS", "FRANC DEVALUED", "NON-INTERVENTION IN SPAIN PROPOSED"], leader: "Pierre Laval", capital: [2.35, 48.86], tag: "FRA", ideology: "democratic", government: "Parliamentary republic", faction: "Allies",
      civ: 26, mil: 10, manpower: "2.4M", difficulty: 3,
      blurb: "A large army behind strong fortifications, held back by political division at home." },
    { name: "Italy", opening: "ABYSSINIAN WAR ENTERS THE NEW YEAR", news: ["ADDIS ABABA TAKEN - EMPIRE PROCLAIMED", "ROME-BERLIN AXIS ANNOUNCED", "VOLUNTEERS SAIL FOR SPAIN", "LEAGUE SANCTIONS LIFTED"], leader: "Benito Mussolini", capital: [12.5, 41.9], tag: "ITA", ideology: "fascist", government: "Fascist regime", faction: "None",
      civ: 18, mil: 8, manpower: "2.6M", difficulty: 3,
      blurb: "Ambitions in the Mediterranean and Africa that outpace a modest industrial base." },
    { name: "Soviet Union", opening: "SECOND FIVE-YEAR PLAN PRESSES ON", news: ["NEW SOVIET CONSTITUTION ADOPTED", "FIRST MOSCOW SHOW TRIAL OPENS", "STAKHANOVITE MOVEMENT SPREADS", "AID SHIPPED TO REPUBLICAN SPAIN"], leader: "Joseph Stalin", capital: [37.6, 55.75], tag: "SOV", ideology: "communist", government: "One-party socialist state", faction: "Comintern (leader)",
      civ: 34, mil: 16, manpower: "9.8M", difficulty: 2,
      blurb: "Vast land, vast manpower and a planned economy racing to industrialise." },
    { name: "Japan", opening: "NAVAL CONFERENCE SITS IN LONDON", news: ["FEBRUARY 26 MUTINY CRUSHED IN TOKYO", "ANTI-COMINTERN PACT SIGNED WITH GERMANY", "NAVY LEAVES TREATY LIMITS", "ARMY BUDGET EXPANDED"], leader: "Okada Keisuke", capital: [139.7, 35.7], tag: "JAP", ideology: "fascist", government: "Militarist empire", faction: "None",
      civ: 22, mil: 10, manpower: "3.4M", difficulty: 3,
      blurb: "A modern fleet and an army deep in China, short on steel, oil and time." },
    { name: "United States", opening: "ROOSEVELT OPENS AN ELECTION YEAR", news: ["ROOSEVELT RE-ELECTED IN A LANDSLIDE", "NEUTRALITY ACT EXTENDED", "JESSE OWENS WINS FOUR GOLD MEDALS IN BERLIN", "HOOVER DAM BEGINS DELIVERING POWER"], leader: "Franklin D. Roosevelt", capital: [-77.0, 38.9], tag: "USA", ideology: "democratic", government: "Federal republic", faction: "None (isolationist)",
      civ: 48, mil: 4, manpower: "7.5M", difficulty: 1,
      blurb: "Unmatched industry that sleeps behind two oceans. Slow to wake, impossible to outbuild." },
  ],
  // known ideologies for minor nations (everyone else is non-aligned)
  minors: {
    Poland: "nonaligned", Spain: "nonaligned", Portugal: "nonaligned", Hungary: "fascist", Romania: "nonaligned",
    Yugoslavia: "nonaligned", Czechoslovakia: "democratic", Sweden: "democratic", Norway: "democratic",
    Denmark: "democratic", Finland: "democratic", Netherlands: "democratic", Belgium: "democratic",
    Switzerland: "democratic", Ireland: "democratic", Canada: "democratic", Australia: "democratic",
    "New Zealand": "democratic", "South Africa": "democratic", "British Raj": "democratic", Mongolia: "communist",
    Manchukuo: "fascist", China: "nonaligned", Turkey: "nonaligned", Brazil: "nonaligned", Argentina: "nonaligned",
    Mexico: "democratic", Greece: "nonaligned", Bulgaria: "nonaligned",
  },
  // headlines for nations without their own list ({N} = nation name)
  minorNews: ["{N} WATCHES EUROPE WITH CONCERN", "CABINET IN {N} DEBATES THE DEFENCE BUDGET", "{N} SIGNS A NEW TRADE AGREEMENT", "ARMY OF {N} HOLDS WINTER EXERCISES",
    "HARVEST IN {N} RIDES HIGH THIS YEAR", "PRICES RISE IN {N} MARKETS", "ELECTIONS HELD IN {N}", "NEW RAILWAY OPENED IN {N}", "LOAN FROM FOREIGN BANK FOR {N}", "POLICE STEADY THE STREETS OF {N}", "FOOTBALL TEAM OF {N} ADVANCES", "RADIO STATION IN {N} BROADCASTS FIRST PROGRAMME", "SCHOOL CONSTRUCTION STARTED IN {N}", "FLOODS CUT ROADS ACROSS {N}", "DROUGHT BITES HARVEST IN {N}", "EMIGRATION FROM {N} EASES", "FOREIGN MINISTER RECEIVED IN {N}", "STRIKE CALLED BY WORKERS IN {N}", "CABINET RESHUFFLED IN {N}", "NEW ROAD OPENED ACROSS {N}", "REFUGEES ARRIVE IN {N}", "DIPLOMATIC TALKS OPEN IN {N}", "AIRMAIL SERVICE REACHES {N}", "LAND BANK OPENED IN {N}", "HEAD OF STATE TOURS THE PROVINCES OF {N}", "UNIVERSITY LAUNCHES NEW COURSE IN {N}", "TEACHERS DEMAND HIGHER SALARIES IN {N}", "MILITARY PARADE HELD IN {N}"],
  ideologyLabel: { democratic: "Democratic", fascist: "Fascist", communist: "Communist", nonaligned: "Non-aligned" },
};
