'use strict';

// AUS focus tree (generated from tree-AUS.fixed2.json).
module.exports = {
  tag: "AUS",
  focuses: [
    {
      id: "aus_dollfuss_rule", name: "Schuschnigg's Corporate State", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-crown",
      year: 1936,
      modifiers: { stability: 0.03 },
      text: "Kurt Schuschnigg rules through the Fatherland Front, the one-party corporate state Engelbert Dollfuss built before Austrian Nazis murdered him in 1934, and insists on Austrian independence from Germany."
    },
    {
      id: "aus_vienna_industry", name: "The Vienna Industrial Base", days: 70, x: 4, y: 0, branch: "industry",
      icon: "f-gears",
      requires: ["aus_dollfuss_rule"],
      year: 1936,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "Vienna and the provinces hold a strong industrial base in steel, machinery and electrical engineering, the backbone of the Austrian economy."
    },
    {
      id: "aus_army", name: "The Austrian Army", days: 70, x: 8, y: 0, branch: "army",
      icon: "f-rifle",
      requires: ["aus_dollfuss_rule"],
      year: 1936,
      modifiers: { milOutput: 0.03, manpowerRate: 0.02 },
      text: "The Austrian Army is raised to defend the state, with units stationed along the border to guard against the threats of the great powers."
    },
    {
      id: "aus_air_force", name: "The Air Force", days: 70, x: 12, y: 0, branch: "air",
      icon: "f-plane",
      requires: ["aus_dollfuss_rule"],
      year: 1936,
      modifiers: { researchSpeed: 0.02 },
      text: "A small air force is raised to provide air cover and reconnaissance, with a few fighters and light aircraft for the state."
    },
    {
      id: "aus_air_training", name: "Air Training and Airfields", days: 70, x: 12, y: 1, branch: "air",
      icon: "f-radar",
      requires: ["aus_air_force"],
      year: 1938,
      modifiers: { civOutput: 0.02, researchSpeed: 0.02 },
      text: "New airfields and expanded pilot training give the air force a more capable and responsive force."
    },
    {"id": "aus_political_crossroads", "name": "The July Agreement of 1936", "days": 35, "x": 22, "y": 1, "branch": "political", "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "In the July Agreement of 1936 Germany recognises Austrian sovereignty, but Schuschnigg must take pro-German nationalists into his government and amnesty jailed Nazis.", "icon": "f-eye"},
    {"id": "aus_front_first", "name": "The Front Militia", "days": 35, "x": 18, "y": 2, "branch": "political", "path": "nonaligned", "requires": ["aus_political_crossroads"], "excludes": ["aus_dem_first", "aus_fasc_first", "aus_comm_first"], "year": 1936, "modifiers": {"stability": 0.03}, "reward": {"mil": 1}, "text": "The Fatherland Front expands its Front Militia, guarding the corporate state against internal unrest.", "icon": "f-flag"},
    {"id": "aus_front_second", "name": "The Rome Protocols", "days": 35, "x": 18, "y": 3, "branch": "political", "path": "nonaligned", "requires": ["aus_front_first"], "year": 1937, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Austria deepens its alliance with Mussolini's Italy and Hungary under the 1934 Rome Protocols.", "icon": "f-flag"},
    {"id": "aus_front_third", "name": "Against Anschluss", "days": 35, "x": 19, "y": 4, "branch": "political", "path": "nonaligned", "requires": ["aus_front_second"], "year": 1938, "modifiers": {"ppPerDay": 0.03}, "reward": {"mil": 1}, "text": "Austrian patriotism against German annexation hardens; volunteers prepare for the plebiscite Schuschnigg calls for.", "icon": "f-star"},
    {"id": "aus_front_final", "name": "The Plebiscite", "days": 70, "x": 19, "y": 5, "branch": "political", "path": "nonaligned", "requires": ["aus_front_third"], "year": 1938, "modifiers": {"stability": 0.03}, "reward": {"ideology": "nonaligned", "spirit": {"id": "aus_nonaligned_spirit", "name": "Austrian Independence", "modifiers": {"stability": 0.03}}}, "text": "Schuschnigg's plebiscite of 13 March 1938 is held and Austrians vote for a free and independent Austria under the Fatherland Front.", "icon": "f-star"},
    {"id": "aus_dem_first", "name": "Social Democrat Reconciliation", "days": 35, "x": 20, "y": 2, "branch": "political", "path": "democratic", "requires": ["aus_political_crossroads"], "excludes": ["aus_front_first", "aus_fasc_first", "aus_comm_first"], "year": 1936, "modifiers": {"stability": 0.02}, "reward": {"civ": 1}, "text": "Reconciliation with the banned Social Democrats begins, uniting workers and Christian Socials against Hitler.", "icon": "f-ballot"},
    {"id": "aus_dem_second", "name": "The Restored Parliament", "days": 35, "x": 20, "y": 3, "branch": "political", "path": "democratic", "requires": ["aus_dem_first"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1}, "text": "Parliament is restored and party politics revived, replacing the one-party corporate state.", "icon": "f-ballot"},
    {"id": "aus_dem_third", "name": "The Kelsen Constitution", "days": 35, "x": 21, "y": 4, "branch": "political", "path": "democratic", "requires": ["aus_dem_second"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 2}, "text": "The 1920 constitution of Hans Kelsen is entrenched; a broad front of workers and Christian Socials prepares for the German threat.", "icon": "f-ballot"},
    {"id": "aus_dem_final", "name": "The Democratic Front", "days": 70, "x": 21, "y": 5, "branch": "political", "path": "democratic", "requires": ["aus_dem_third"], "year": 1939, "modifiers": {"stability": 0.03}, "reward": {"ideology": "democratic", "spirit": {"id": "aus_democratic_spirit", "name": "The Kelsen Republic", "modifiers": {"stability": 0.03}}}, "text": "A coalition of Social Democrats and Christian Socials governs under the restored 1920 constitution, defending Austrian independence by consent.", "icon": "f-star"},
    {"id": "aus_fasc_first", "name": "The Illegal Party", "days": 35, "x": 23, "y": 2, "branch": "political", "path": "fascist", "requires": ["aus_political_crossroads"], "excludes": ["aus_front_first", "aus_dem_first", "aus_comm_first"], "year": 1936, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 1}, "text": "The banned Austrian National Socialists under Hubert Klausner and Arthur Seyss-Inquart organize secretly across Austria.", "icon": "f-fist"},
    {"id": "aus_fasc_second", "name": "Klausner's Network", "days": 35, "x": 23, "y": 3, "branch": "political", "path": "fascist", "requires": ["aus_fasc_first"], "year": 1937, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 1}, "text": "The illegal party's network spreads through youth and workers, preparing to enter the government.", "icon": "f-fist"},
    {"id": "aus_fasc_third", "name": "The Berchtesgaden Meeting", "days": 35, "x": 24, "y": 4, "branch": "political", "path": "fascist", "requires": ["aus_fasc_second"], "year": 1938, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "At the February 1938 Berchtesgaden meeting, the Nazis gain entry into the government with the goal of union with Germany.", "icon": "f-fist"},
    {"id": "aus_fasc_final", "name": "The Union with Germany", "days": 70, "x": 24, "y": 5, "branch": "political", "path": "fascist", "requires": ["aus_fasc_third"], "year": 1939, "modifiers": {"milOutput": 0.03}, "reward": {"ideology": "fascist", "spirit": {"id": "aus_fascist_spirit", "name": "The United Reich", "modifiers": {"milOutput": 0.03}}}, "text": "Seyss-Inquart's National Socialists take over the government, persecute their opponents and steer Austria toward union with the Reich.", "icon": "f-star"},
    {"id": "aus_comm_first", "name": "The Underground Party", "days": 35, "x": 25, "y": 2, "branch": "political", "path": "communist", "requires": ["aus_political_crossroads"], "excludes": ["aus_front_first", "aus_dem_first", "aus_fasc_first"], "year": 1936, "modifiers": {"ppPerDay": 0.03}, "reward": {"civ": 1}, "text": "The underground Communist Party of Austria and the Revolutionary Socialists rebuild after the February 1934 Civil War.", "icon": "f-fist"},
    {"id": "aus_comm_second", "name": "Schutzbund Veterans", "days": 35, "x": 25, "y": 3, "branch": "political", "path": "communist", "requires": ["aus_comm_first"], "year": 1937, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 1}, "text": "Veterans of the Schutzbund and the February 1934 Civil War reorganize worker militias in the cities.", "icon": "f-fist"},
    {"id": "aus_comm_third", "name": "Workers' Mobilization", "days": 35, "x": 26, "y": 4, "branch": "political", "path": "communist", "requires": ["aus_comm_second"], "year": 1938, "modifiers": {"stability": 0.02}, "reward": {"civ": 2}, "text": "The underground party mobilizes workers and students, building a workers' Austria in preparation.", "icon": "f-fist"},
    {"id": "aus_comm_final", "name": "The Workers' Austria", "days": 70, "x": 26, "y": 5, "branch": "political", "path": "communist", "requires": ["aus_comm_third"], "year": 1939, "modifiers": {"civOutput": 0.03}, "reward": {"ideology": "communist", "spirit": {"id": "aus_communist_spirit", "name": "Workers' Self-Government", "modifiers": {"civOutput": 0.03}}}, "text": "The communist movement seizes power and establishes a workers' Austria under workers' self-government.", "icon": "f-star"},
    {"id": "aus_ind_first", "name": "Donawitz Iron Works", "days": 35, "x": 28, "y": 1, "branch": "industry", "requires": ["aus_dollfuss_rule"], "year": 1936, "modifiers": {"milOutput": 0.03}, "reward": {"mil": 2}, "text": "The Alpine Montan iron works at Donawitz expand their capacity.", "icon": "f-factory"},
    {"id": "aus_ind_second", "name": "Erzberg Ore Mountain", "days": 35, "x": 28, "y": 2, "branch": "industry", "requires": ["aus_ind_first"], "year": 1937, "modifiers": {"civOutput": 0.03}, "reward": {"civ": 1}, "text": "Mining on the Erzberg, Styria's iron ore mountain, is stepped up to feed the Donawitz furnaces.", "icon": "f-gears"},
    {"id": "aus_ind_third", "name": "Steyr Works", "days": 35, "x": 29, "y": 3, "branch": "industry", "requires": ["aus_ind_second"], "year": 1938, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "The Steyr works expand their production of trucks and rifles.", "icon": "f-factory"},
    {"id": "aus_ind_fourth", "name": "Wiener Neustadt Works", "days": 35, "x": 29, "y": 4, "branch": "industry", "requires": ["aus_ind_third"], "year": 1938, "modifiers": {"researchSpeed": 0.03}, "reward": {"tech": ["art_1", "mt_1"]}, "text": "The Wiener Neustadt works expand aircraft and locomotive production.", "icon": "f-gears"},
    {"id": "aus_ind_fifth", "name": "Zistersdorf Oil Field", "days": 35, "x": 28, "y": 5, "branch": "industry", "requires": ["aus_ind_fourth"], "year": 1939, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "Drilling at the Zistersdorf field in Lower Austria, where oil was struck in the 1930s, is expanded.", "icon": "f-factory"},
    {"id": "aus_ind_sixth", "name": "Alpine Hydroelectric Power", "days": 35, "x": 28, "y": 6, "branch": "industry", "requires": ["aus_ind_fifth"], "year": 1939, "modifiers": {"civOutput": 0.03}, "reward": {"infra": 1}, "text": "Alpine hydroelectric power plants are expanded.", "icon": "f-gears"},
    {"id": "aus_ind_seventh", "name": "The Alpine Roads", "days": 35, "x": 29, "y": 7, "branch": "industry", "requires": ["aus_ind_sixth"], "year": 1940, "modifiers": {"civBuild": 0.03}, "reward": {"infra": 2}, "text": "Building on the Großglockner High Alpine Road opened in 1935, mountain roads link the Alpine valleys with Vienna and the borders.", "icon": "f-rail"},
    {"id": "aus_ind_eighth", "name": "Hirtenberg Cartridge Factory", "days": 70, "x": 29, "y": 8, "branch": "industry", "requires": ["aus_ind_seventh"], "year": 1941, "modifiers": {"milBuild": 0.03}, "reward": {"mil": 2}, "text": "The Hirtenberg cartridge factory is expanded to raise ammunition output.", "icon": "f-factory"}
  ],
};
