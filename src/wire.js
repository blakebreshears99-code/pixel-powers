// World wire wording: varied cable-style headlines for the generic news (a war, an annexation, a subject, a peace,
// a nation joining an alliance). Only the ticker's wording changes; the game's own event text stays as it is.
// {A} = the nation that acts, {T} = the other nation, {F} = the alliance. Plain data plus one pure helper.
(function (root) {
  "use strict";
  const POOLS = {
    war: ["{A} DECLARES WAR ON {T}", "{A} AT WAR WITH {T}", "GUNS SPEAK ON THE {T} FRONTIER: {A} AT WAR",
      "{A} OPENS HOSTILITIES AGAINST {T}", "WAR CROSSES THE {T} BORDER: {A} ATTACKS", "{A} BREAKS THE PEACE WITH {T}",
      "CONFLICT WIDENS: {A} VERSUS {T}", "{A} AND {T} AT ARMS"],
    annex: ["{A} ANNEXES ALL OF {T}", "{A} SWALLOWS {T} WHOLE", "{T} IS SWALLOWED BY {A}", "ALL TERRITORY OF {T} PASSES TO {A}",
      "THE WHOLE OF {T} NOW BELONGS TO {A}", "{A} FOLDS {T} INTO ITS LANDS", "{A} CLAIMS ALL OF {T}"],
    subject: ["{T} BECOMES A SUBJECT STATE OF {A}", "{T} TAKES {A} FOR A MASTER", "{T} NOW ANSWERS TO {A}",
      "{A} HOLDS {T} AS A SUBJECT", "{T} MADE A SUBJECT BY {A}", "{T} RENDERS HOMAGE TO {A}"],
    peace: ["{A} AND {T} MAKE PEACE", "{A} AND {T} SIGN PEACE", "PEACE BETWEEN {A} AND {T}",
      "THE GUNS FALL SILENT BETWEEN {A} AND {T}", "{A} AND {T} LOWER THEIR WEAPONS", "{A} AND {T} CALL THE WAR DONE",
      "{A} AND {T} SETTLE THEIR LINES"],
    join: ["{A} JOINS THE {F}", "{A} ENTERS THE {F}", "{A} LINES UP WITH THE {F}", "{A} SIDES WITH THE {F}",
      "{A} TAKES A SEAT AT THE {F} TABLE", "{A} TAKES THE {F} OATH"],
  };
  // the kind of generic news an announcement is, or null when its text is anything else (a scripted or custom line)
  function kindOf(e, A, T) {
    if (!e || !A) return null;
    if (e.type === "war" && T && e.text === A + " declares war on " + T) return "war";
    if (e.type === "annex" && T && e.text === A + " annexes " + T) return "annex";
    if (e.type === "puppet" && T && e.text === T + " becomes a subject of " + A) return "subject";
    if (e.type === "peace" && T && e.text === A + " and " + T + " make peace") return "peace";
    if (e.type === "faction" && e.faction && e.text === A + " joins the " + e.faction) return "join";
    return null;
  }
  // the ticker line for an announcement: a pool line picked by `seed` (any integer), or the plain text uppercased
  function headline(e, A, T, seed) {
    const k = kindOf(e, A, T);
    if (!k) return String(e.text || "").toUpperCase();
    const pool = POOLS[k], line = pool[((seed % pool.length) + pool.length) % pool.length];
    return line.replace("{A}", A).replace("{T}", T || "").replace("{F}", e.faction || "").toUpperCase();
  }
  const api = { POOLS, kindOf, headline };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PP_WIRE = api;
})(typeof window !== "undefined" ? window : this);
