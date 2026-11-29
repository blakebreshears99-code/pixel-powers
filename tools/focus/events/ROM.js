'use strict';

module.exports = [
  {
    id: "rom_ev_carol_evacuation", title: "Bucharest prepares the Prut evacuation", receiver: "ROM", picture: "f-rail",
    text: "The frontier administration cannot move its files, fuel reserves and civilian evacuees at once. The Crown Council must decide who gets the trains.",
    options: [
      { text: "Move civilian evacuees first", ai: 75, modifiers: { stability: 0.055 } },
      { text: "Save fuel and army stockpiles first", ai: 25, modifiers: { milOutput: 0.045 } },
    ],
  },
  {
    id: "rom_ev_oil_protocol", title: "Romania proposes an oil protocol", receiver: "GER", picture: "f-oil",
    text: "Bucharest offers priority rail deliveries in exchange for public German support for Romania’s security. Berlin can limit the arrangement to trade.",
    options: [
      { text: "Guarantee Romania and sign the protocol", ai: 65, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Agree to commercial deliveries only", ai: 35, modifiers: { civOutput: 0.045 } },
    ],
  },
  {
    id: "rom_ev_entente_railway", title: "Romania proposes an Entente rail plan", receiver: "YUG", picture: "f-rail",
    text: "Romania asks Belgrade to reserve rail capacity for frontier relief and offers a place in a restored Little Entente.",
    options: [
      { text: "Join Romania’s Little Entente", ai: 70, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Negotiate rail access alone", ai: 30, reward: { infra: 1 } },
    ],
  },
  {
    id: "rom_ev_straits_supply", title: "Romania seeks a Straits supply accord", receiver: "TUR", picture: "f-anchor",
    text: "Bucharest asks Ankara to protect Romanian commercial shipping. Ankara can keep the agreement commercial or commit to reciprocal defence.",
    options: [
      { text: "Guarantee Romania and protect the shipping", ai: 55, actions: [{ type: "guarantee", target: "FROM" }] },
      { text: "Protect commercial transit only", ai: 45, modifiers: { civOutput: 0.04 } },
    ],
  },
  {
    id: "rom_ev_balkan_charter", title: "Romania invites Greece to a Balkan pact", receiver: "GRE", picture: "f-handshake",
    text: "Bucharest offers joint Black Sea and Aegean defence planning under a charter that preserves national command.",
    options: [
      { text: "Join the Balkan Neutrality Pact", ai: 60, actions: [{ type: "faction_join", target: "FROM" }] },
      { text: "Maintain an independent defence policy", ai: 40, modifiers: { stability: 0.04 } },
    ],
  },
  {
    id: "rom_ev_oilfield_congress", title: "Who runs the refineries?", receiver: "ROM", picture: "f-star",
    text: "Engineers agree to keep the refining lines open if the congress settles whether plant delegates or a national fuel board decides production.",
    options: [
      { text: "Authorize the refinery committees", ai: 60, modifiers: { civOutput: 0.03 } },
      { text: "Establish a national fuel board", ai: 40, modifiers: { milOutput: 0.03 } },
    ],
  },
  {"id": "rom_ev_royal_dictatorship", "title": "The New Constitution", "receiver": "ROM", "picture": "f-crown", "text": "February 1938. King Carol II dismisses the Goga government and suspends the 1923 constitution. Patriarch Miron Cristea is named prime minister. The King can proclaim a new constitution that gives him power to rule by decree and later to ban the political parties, or call new elections and govern through parliament again.", "options": [{"text": "Proclaim the new constitution and rule by decree", "ai": 70, "modifiers": {"ppPerDay": 0.04, "stability": -0.03}}, {"text": "Call new elections and govern through parliament", "ai": 30, "modifiers": {"stability": 0.04}}]},
  {"id": "rom_ev_vienna_award", "title": "The Vienna Award", "receiver": "ROM", "picture": "f-map", "text": "August 1940. Germany and Italy rule at Vienna that Northern Transylvania, with Cluj, passes to Hungary. Romania's frontiers are no longer guaranteed by France, and Hungary has troops ready. The Crown Council must accept the ruling or refuse it and mobilise against Hungary.", "options": [{"text": "Accept the award and accept the new frontiers", "ai": 70, "modifiers": {"ppPerDay": 0.04, "stability": -0.03}}, {"text": "Refuse the ruling and mobilise against Hungary", "ai": 30, "modifiers": {"stability": 0.03}}]},
  {"id": "rom_ev_legion_rebellion", "title": "The Legion Uprising", "receiver": "ROM", "picture": "f-fist", "text": "January 1941. General Ion Antonescu shares power with the Iron Guard in the National Legionary State. Legionnaires seize ministries and police posts in Bucharest and kill civilians. Antonescu can send in the army and remove the Legion from government, or negotiate and keep sharing power.", "options": [{"text": "Send in the army and crush the rebellion", "ai": 70, "modifiers": {"ppPerDay": 0.04, "stability": -0.03}}, {"text": "Negotiate and keep sharing power with the Legion", "ai": 30, "modifiers": {"stability": 0.035}}]},
  {"id": "rom_ev_german_mission", "title": "The German Mission", "receiver": "ROM", "picture": "f-shield", "text": "October 1940. Antonescu's government asks Germany for a military mission. German army instructors and Luftwaffe fighter and anti-aircraft units would train the Romanian army and guard the Ploiești oilfields. The refineries could instead be defended with Romanian guns and pilots only.", "options": [{"text": "Invite the German mission to train and guard the fields", "ai": 70, "modifiers": {"milOutput": 0.04}}, {"text": "Defend the refineries with Romanian guns and pilots only", "ai": 30, "modifiers": {"manpowerRate": 0.0035}}]},
  {"id": "rom_ev_iar80", "title": "The IAR 80", "receiver": "ROM", "picture": "f-plane", "text": "1940-1941. IAR at Brașov has a Romanian-designed monoplane fighter, the IAR 80, ready for series production. Building it keeps the factory and its designers working. Buying German Messerschmitt Bf 109s would bring a proven fighter sooner but depend on Berlin for deliveries and parts.", "options": [{"text": "Build the IAR 80 in series", "ai": 70, "modifiers": {"researchSpeed": 0.03}}, {"text": "Buy German Messerschmitt Bf 109s", "ai": 30, "modifiers": {"milOutput": 0.04}}]},
  {"id": "rom_ev_cugir_rifles", "title": "The Cugir Rifles", "receiver": "ROM", "picture": "f-factory", "text": "Late 1930s. Romania arms its infantry with the Czechoslovak vz. 24 rifle. The Cugir arms works can make it under licence, which needs new machinery and years of setting up. The army can instead keep buying finished rifles from Czechoslovakia, which is quicker while the supply lasts.", "options": [{"text": "Build rifles at Cugir under licence", "ai": 70, "modifiers": {"milOutput": 0.03}}, {"text": "Keep buying finished rifles from Czechoslovakia", "ai": 30, "modifiers": {"civOutput": 0.04}}]},
  {"id": "rom_ev_renaissance_front", "title": "A Party of the Crown", "receiver": "ROM", "picture": "f-crown", "text": "December 1938. King Carol II, ruling by decree since February, can dissolve the old parties and found a National Renaissance Front as the only legal party under his own control, or let the old parties return.", "options": [{"text": "Found the single party", "ai": 70, "modifiers": {"ppPerDay": 0.05}}, {"text": "Let the old parties return", "ai": 30, "modifiers": {"stability": 0.03}}]},
];
