'use strict';

// AUS focus tree (generated from tree-AUS.fixed2.json).
module.exports = {
  tag: "AUS",
  focuses: [
    {
      id: "aus_dollfuss_rule", name: "The Dollfuss Government", days: 70, x: 0, y: 0, branch: "political",
      icon: "f-crown",
      year: 1936,
      modifiers: { stability: 0.03 },
      text: "The Austrofascist regime under Engelbert Dollfuss governs Austria, a state caught between Germany and the great powers that insists on its own path and its own sovereignty."
    },
    {
      id: "aus_neutrality", name: "Austrian Neutrality", days: 70, x: 0, y: 1, branch: "political",
      icon: "f-flag",
      requires: ["aus_dollfuss_rule"],
      year: 1937,
      modifiers: { stability: 0.02, popGrowth: 0.02 },
      text: "Austria declares its neutrality and seeks to keep out of the conflicts between the great powers, a delicate balancing act as the dangers of the era close in."
    },
    {
      id: "aus_anschluss", name: "The Anschluss", days: 70, x: 0, y: 2, branch: "political",
      icon: "f-flag",
      requires: ["aus_neutrality"],
      year: 1938,
      modifiers: { stability: -0.03 },
      text: "Germany invades Austria and the two states are united into one. The long struggle for Austrian sovereignty is over, and the country is absorbed into the Reich."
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
    }
  ],
};
