'use strict';

module.exports = [
  {
    id: "gen_ev_fascist_decree", title: "Who enforces the decree?", receiver: "ANY", picture: "f-fist",
    text: "District commanders want emergency powers over civilian officials. Party organizers insist the cabinet should enforce its own decrees.",
    options: [
      { text: "Let the district commanders enforce it", ai: 60, modifiers: { milOutput: 0.025 } },
      { text: "Send commissioners from the cabinet", ai: 40, modifiers: { ppPerDay: 0.025 } },
    ],
  },
  {
    id: "gen_ev_dem_assembly", title: "The assembly's first motion", receiver: "ANY", picture: "f-ballot",
    text: "Election observers urge the new assembly to publish the returns first. Budget delegates want cabinet accounts on the public record the same day.",
    options: [
      { text: "Publish the electoral returns first", ai: 60, modifiers: { stability: 0.025 } },
      { text: "Open the cabinet accounts first", ai: 40, modifiers: { civOutput: 0.025 } },
    ],
  },
  {
    id: "gen_ev_comm_ration", title: "The congress sets the rations", receiver: "ANY", picture: "f-star",
    text: "Factory delegates want coal shipments to restart production. Village councils ask the congress to prioritize fuel and food for isolated districts.",
    options: [
      { text: "Restart the industrial shipments", ai: 60, modifiers: { milOutput: 0.025 } },
      { text: "Provision the outlying districts", ai: 40, modifiers: { stability: 0.025 } },
    ],
  },
  {
    id: "gen_ev_non_charter", title: "The cabinet sets its mandate", receiver: "ANY", picture: "f-shield",
    text: "Local administrators ask for autonomy over emergency stores. Defence planners propose a central reserve board to coordinate across districts.",
    options: [
      { text: "Put emergency stores under local control", ai: 60, modifiers: { stability: 0.025 } },
      { text: "Establish a central reserve board", ai: 40, modifiers: { manpowerRate: 0.003 } },
    ],
  },
];
