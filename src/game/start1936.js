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
