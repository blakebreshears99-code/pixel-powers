'use strict';

// ALB focus tree (generated from tree-ALB.fixed2.json).
module.exports = {
  tag: "ALB",
  focuses: [
    {
      id: "alb_pre_war", name: "The Kingdom of Albania", days: 70, x: 8, y: 0, branch: "political",
      icon: "f-crown",
      year: 1936,
      modifiers: { stability: 0.02, manpowerRate: 0.01 },
      text: "Albania enters the 1930s as a young kingdom, the first Albanian state since the Ottoman era ended. King Zog I rules from Tirana, the army is small and untrained, and the country's fate is increasingly shaped by the great powers that circle it, especially its neighbour Italy."
    },
    {
      id: "alb_italian_alliance", name: "The Italian Alliance", days: 70, x: 0, y: 1, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["alb_pre_war"],
      year: 1936,
      modifiers: { ppPerDay: 0.02, stability: 0.02 },
      text: "Albania signs a treaty of friendship with Italy, accepting Italian economic and military aid in exchange for political closeness. The deal brings money and equipment, but it binds the small kingdom to the fortunes of Rome."
    },
    {
      id: "alb_army", name: "The Albanian Army", days: 70, x: 4, y: 1, branch: "army", path: "army",
      icon: "f-rifle",
      requires: ["alb_pre_war"],
      year: 1936,
      modifiers: { manpowerRate: 0.01, trainingTime: -0.02 },
      text: "The small army is rebuilt, with new barracks, rifles and an officer corps trained in the Italian manner, preparing the country for the possibility that the war in Europe will reach its shores."
    },
    {
      id: "alb_industry", name: "Industrialisation", days: 70, x: 12, y: 1, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["alb_pre_war"],
      year: 1937,
      modifiers: { civOutput: 0.03, milOutput: 0.01 },
      text: "Factories for steel, cement and light industry are built in Tirana and the port cities, beginning a long process of industrialisation that is slow but steady in the small country."
    },
    {
      id: "alb_coast", name: "Defend the Coast", days: 70, x: 10, y: 2, branch: "military", path: "military",
      icon: "f-fort",
      requires: ["alb_army"],
      year: 1938,
      modifiers: { milOutput: 0.03, stability: 0.02 },
      text: "Fortifications and observation posts are built along the Adriatic coastline, protecting the ports of Shkodër and the south against the Italian navy and the growing submarine threat."
    },
    {
      id: "alb_railways", name: "The Railway Network", days: 70, x: 14, y: 2, branch: "industry", path: "industry",
      icon: "f-rail",
      requires: ["alb_industry"],
      year: 1938,
      modifiers: { ppPerDay: 0.03, civOutput: 0.02 },
      text: "Railways are built through the interior, linking the ports to the cities and the mines to the fields, making it possible to move goods and troops across the mountainous country."
    },
    {
      id: "alb_italian_invasion", name: "The Italian Invasion", days: 35, x: 0, y: 2, branch: "military", path: "military",
      icon: "f-swords",
      requires: ["alb_pre_war"],
      year: 1939,
      modifiers: { stability: -0.03, manpowerRate: 0.01 },
      text: "In April 1939 Italy invades Albania. The king flees to London, the army is broken, and the country becomes an Italian puppet state. It is the worst day in Albanian history, and the beginning of an occupation that will last the entire war."
    },
    {
      id: "alb_puppet_regime", name: "The Puppet Regime", days: 70, x: 4, y: 2, branch: "political", path: "political",
      icon: "f-crown",
      requires: ["alb_italian_invasion"],
      year: 1939,
      modifiers: { stability: -0.02, civOutput: -0.02 },
      text: "The Italian-appointed government takes power in Tirana, enforcing Italian economic policy and the will of Rome. The regime is unpopular, and the country lives under a foreign flag for the rest of the war."
    },
    {
      id: "alb_education", name: "Schools and Universities", days: 70, x: 4, y: 3, branch: "political", path: "political",
      icon: "f-book",
      requires: ["alb_pre_war"],
      year: 1939,
      modifiers: { popGrowth: 0.01, stability: 0.02 },
      text: "The state builds schools and universities in the cities, creating a class of educated Albanians who will shape the politics and the economy of the next generation."
    },
    {
      id: "alb_steel", name: "The Steel Industry", days: 70, x: 12, y: 3, branch: "economy", path: "economy",
      icon: "f-steel",
      requires: ["alb_industry"],
      year: 1940,
      modifiers: { civOutput: 0.03, milOutput: 0.02 },
      text: "The first steel mills are built, and Albania begins to produce its own steel. This is a major step toward self-sufficiency, and it is the basis for a modern armed force."
    },
    {
      id: "alb_german_occupation", name: "The German Occupation", days: 35, x: 0, y: 3, branch: "military", path: "military",
      icon: "f-swords",
      requires: ["alb_puppet_regime"],
      year: 1941,
      modifiers: { stability: -0.03, milOutput: 0.02 },
      text: "In 1941 Germany invades the northern part of Albania, taking it over from Italy. The country is now split between two occupying powers, and the people live under the boot of empire."
    },
    {
      id: "alb_wartime_economy", name: "The Wartime Economy", days: 70, x: 14, y: 3, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["alb_puppet_regime"],
      year: 1941,
      modifiers: { milOutput: 0.03, civOutput: -0.02, ppPerDay: 0.02 },
      text: "The economy is reorganised under the war and the occupation. Factories run on full shift, resources are directed to the occupiers, and the population lives under the shadow of the war effort."
    },
    {
      id: "alb_partisans", name: "The Partisans", days: 70, x: 4, y: 4, branch: "army", path: "army",
      icon: "f-swords",
      requires: ["alb_german_occupation"],
      year: 1943,
      modifiers: { manpowerRate: 0.02, trainingTime: -0.02, milOutput: 0.02 },
      text: "In 1943 the Communist Party, led by Enver Hoxha, launches a guerrilla war against the Germans and the Italians. The partisans fight in the mountains, and the resistance becomes the most important political force in the country."
    },
    {
      id: "alb_home_front", name: "The Home Front", days: 70, x: 2, y: 4, branch: "economy", path: "economy",
      icon: "f-house",
      requires: ["alb_wartime_economy"],
      year: 1943,
      modifiers: { civOutput: 0.02, popGrowth: -0.01 },
      text: "The home front is organised under the occupation, with rationing, civil defence and a population that lives under the shadow of the war and the long hours of the forced labour."
    },
    {
      id: "alb_liberation", name: "The Liberation", days: 35, x: 8, y: 4, branch: "military", path: "military",
      icon: "f-dove",
      requires: ["alb_partisans"],
      year: 1944,
      modifiers: { stability: 0.03 },
      text: "In 1944 the partisans drive the Germans out of the north and the Italians out of the south. Albania is free, but it is a land of ruins, and the question of who will rule it in the peace that follows is far from settled."
    },
    {
      id: "alb_navy", name: "The Albanian Navy", days: 70, x: 0, y: 4, branch: "military", path: "military",
      icon: "f-ship",
      requires: ["alb_coast", "alb_liberation"],
      year: 1944,
      modifiers: { milOutput: 0.02 },
      text: "The navy is reconstituted with small patrol vessels and coastal craft, to protect the ports and the coastline in the new era."
    },
    {
      id: "alb_air_defence", name: "Air Defence", days: 70, x: 12, y: 4, branch: "air", path: "air",
      icon: "f-radar",
      requires: ["alb_army"],
      year: 1944,
      modifiers: { researchSpeed: 0.02, milOutput: 0.02 },
      text: "Anti-air guns and observation posts are built across the country to protect against the growing threat from the air, and the new government takes steps to rebuild the armed forces."
    },
    {
      id: "alb_rebuild", name: "Rebuild Albania", days: 70, x: 12, y: 5, branch: "economy", path: "economy",
      icon: "f-factory",
      requires: ["alb_liberation"],
      year: 1945,
      modifiers: { civOutput: 0.03, ppPerDay: 0.03 },
      text: "After the war, Albania turns to rebuilding the cities, railways and industries, preparing for a long recovery and a new era as a free nation."
    },
    {
      id: "alb_coup", name: "The New Government", days: 70, x: 4, y: 5, branch: "political", path: "political",
      icon: "f-crown",
      requires: ["alb_partisans"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "The Communist Party, which has led the resistance, takes power in the new government. The country chooses a new path, and the era of the kingdom is over."
    },
    {
      id: "alb_diplomacy", name: "The Diplomacy of the New Era", days: 70, x: 8, y: 5, branch: "diplomacy", path: "diplomacy",
      icon: "f-handshake",
      requires: ["alb_liberation"],
      year: 1945,
      modifiers: { ppPerDay: 0.02, stability: 0.02 },
      text: "Albania works to secure its place in the post-war world, negotiating with the great powers for the future of the country and the region."
    },
    {
      id: "alb_education2", name: "Communist Education", days: 70, x: 0, y: 5, branch: "political", path: "political",
      icon: "f-book",
      requires: ["alb_coup"],
      year: 1945,
      modifiers: { manpowerRate: 0.02, stability: 0.02 },
      text: "The new government expands schools and universities along communist lines, creating a new class of Albanians who will shape the politics and the economy of the next generation."
    },
    {
      id: "alb_military_modern", name: "Modernise the Forces", days: 70, x: 14, y: 5, branch: "army", path: "army",
      icon: "f-tank",
      requires: ["alb_army"],
      year: 1945,
      modifiers: { milOutput: 0.02, trainingTime: -0.02 },
      text: "The new army is rebuilt, with new equipment, trained officers and a professional officer corps, preparing for the possibility of a new war in Europe."
    },
    {
      id: "alb_allied_victory", name: "The Allied Victory", days: 70, x: 8, y: 6, branch: "diplomacy", path: "diplomacy",
      icon: "f-dove",
      requires: ["alb_liberation"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "With the Axis defeated in Europe and the Pacific, the pressure on Albania eases, and the country turns its attention to the post-war order and its place in the new world."
    },
    {
      id: "alb_election", name: "The New Constitution", days: 70, x: 4, y: 6, branch: "political", path: "political",
      icon: "f-ballot",
      requires: ["alb_coup"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "The new government writes a new constitution for Albania, establishing the country as a republic and the basis for the political life of the next generation."
    },
    {
      id: "alb_future", name: "The Future of Albania", days: 70, x: 8, y: 7, branch: "political", path: "political",
      icon: "f-flag",
      requires: ["alb_allied_victory"],
      year: 1945,
      modifiers: { stability: 0.03 },
      text: "Albania looks to the future, a small but free nation on the edge of the Mediterranean, with a new government and a new era of hope and possibility."
    }
  ],
};
