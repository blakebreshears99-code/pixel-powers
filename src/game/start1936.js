// Start date: 1 January 1936, "The Gathering Storm".
// Everything a start date changes is data in this shape, so a 1930 start later is another file like this:
//   nations[TAG or name] = { researched: [tech ids], focuses: [focus ids], laws: {...}, politicalPower,
//                            stability, warSupport, ideology, fullName }
// Values left out come from the map import (HOI4 history) or the defaults below.
(function (root) {
  const START_1936 = {
    id: "1936",
    title: "The Gathering Storm",
    date: { year: 1936, month: 1, day: 1, hour: 0 },
    politicalPower: 50,
    defaultLaws: { conscription: "volunteer", economy: "civilian", trade: "export" },
    researched: [], // techs every nation starts with (filled in when research lands)
    nations: {
      GER: { laws: { conscription: "limited", economy: "partial" } },
      SOV: { laws: { conscription: "limited", economy: "partial" } },
      ITA: { laws: { conscription: "limited", economy: "partial" } },
      JAP: { laws: { conscription: "limited", economy: "partial" } },
      FRA: { laws: { conscription: "limited" } },
      ENG: {},
      USA: { laws: { trade: "free" } },
    },
  };
  if (typeof module !== "undefined" && module.exports) module.exports = START_1936;
  else (root.PP_STARTS = root.PP_STARTS || {})["1936"] = START_1936;
})(typeof window !== "undefined" ? window : globalThis);
