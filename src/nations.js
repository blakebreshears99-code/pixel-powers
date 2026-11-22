// 1936 start data for the nation picker. Leaders are the 1936 heads of government;
// factory and manpower numbers are Pixel Powers' own balance values. capital = [lon, lat] for map panning.
window.NATIONS = {
  // ideology keys: democratic | fascist | communist | nonaligned
  majors: [
    { name: "Germany", leader: "Adolf Hitler", capital: [13.4, 52.5], tag: "GER", ideology: "fascist", government: "Single-party dictatorship", faction: "None (Anti-Comintern talks)",
      civ: 30, mil: 14, manpower: "4.2M", difficulty: 2,
      blurb: "A rearming industrial giant hemmed in on two fronts. Fast growth, fragile oil and rubber supply." },
    { name: "United Kingdom", leader: "Stanley Baldwin", capital: [-0.1, 51.5], tag: "ENG", ideology: "democratic", government: "Constitutional monarchy", faction: "Allies (leader)",
      civ: 32, mil: 9, manpower: "3.1M", difficulty: 2,
      blurb: "The world's largest empire and strongest navy, stretched thin across every ocean." },
    { name: "France", leader: "Leon Blum", capital: [2.35, 48.86], tag: "FRA", ideology: "democratic", government: "Parliamentary republic", faction: "Allies",
      civ: 26, mil: 10, manpower: "2.4M", difficulty: 3,
      blurb: "A large army behind strong fortifications, held back by political division at home." },
    { name: "Italy", leader: "Benito Mussolini", capital: [12.5, 41.9], tag: "ITA", ideology: "fascist", government: "Fascist regime", faction: "None",
      civ: 18, mil: 8, manpower: "2.6M", difficulty: 3,
      blurb: "Ambitions in the Mediterranean and Africa that outpace a modest industrial base." },
    { name: "Soviet Union", leader: "Joseph Stalin", capital: [37.6, 55.75], tag: "SOV", ideology: "communist", government: "One-party socialist state", faction: "Comintern (leader)",
      civ: 34, mil: 16, manpower: "9.8M", difficulty: 2,
      blurb: "Vast land, vast manpower and a planned economy racing to industrialise." },
    { name: "Japan", leader: "Hirota Koki", capital: [139.7, 35.7], tag: "JAP", ideology: "fascist", government: "Militarist empire", faction: "None",
      civ: 22, mil: 10, manpower: "3.4M", difficulty: 3,
      blurb: "A modern fleet and an army deep in China, short on steel, oil and time." },
    { name: "United States", leader: "Franklin D. Roosevelt", capital: [-77.0, 38.9], tag: "USA", ideology: "democratic", government: "Federal republic", faction: "None (isolationist)",
      civ: 48, mil: 4, manpower: "7.5M", difficulty: 1,
      blurb: "Unmatched industry that sleeps behind two oceans. Slow to wake, impossible to outbuild." },
  ],
  // known ideologies for minor nations (everyone else is non-aligned)
  minors: {
    Poland: "nonaligned", Spain: "nonaligned", Portugal: "fascist", Hungary: "fascist", Romania: "nonaligned",
    Yugoslavia: "nonaligned", Czechoslovakia: "democratic", Sweden: "democratic", Norway: "democratic",
    Denmark: "democratic", Finland: "democratic", Netherlands: "democratic", Belgium: "democratic",
    Switzerland: "democratic", Ireland: "democratic", Canada: "democratic", Australia: "democratic",
    "New Zealand": "democratic", "South Africa": "democratic", "British Raj": "democratic", Mongolia: "communist",
    Manchukuo: "fascist", China: "nonaligned", Turkey: "nonaligned", Brazil: "nonaligned", Argentina: "nonaligned",
    Mexico: "democratic", Greece: "nonaligned", Bulgaria: "nonaligned",
  },
  ideologyLabel: { democratic: "Democratic", fascist: "Fascist", communist: "Communist", nonaligned: "Non-aligned" },
};
