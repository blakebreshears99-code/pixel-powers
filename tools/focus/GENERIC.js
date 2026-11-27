'use strict';
// Generic focus tree for countries without a national tree.
module.exports = [
 {
  "id": "gen_ind_start",
  "name": "State Workshop Contracts",
  "days": 35,
  "x": 1,
  "y": 0,
  "branch": "industry",
  "requires": [],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "civOutput": 0.05,
   "ppPerDay": 0.1
  },
  "reward": {
   "civ": 2,
   "infra": 1
  },
  "text": "The state signs its first contracts with workshops and small factories, turning local craftsmen into a working industrial base."
 },
 {
  "id": "gen_ind_heavy",
  "actions": [{"type": "event", "target": "self", "event": "gen_ev_machine_tools"}],
  "name": "Heavy Machine Tooling",
  "days": 70,
  "x": 0,
  "y": 1,
  "branch": "industry",
  "requires": [
   "gen_ind_start"
  ],
  "requiresAny": [],
  "excludes": [
   "gen_ind_light"
  ],
  "modifiers": {
   "milOutput": 0.1
  },
  "reward": {
   "mil": 2
  },
  "text": "The state channels orders toward heavy machine tools and presses so that heavy workshops can build large castings and machines."
 },
 {
  "id": "gen_ind_heavy_forge",
  "name": "The Big Foundry",
  "days": 70,
  "x": 0,
  "y": 2,
  "branch": "industry",
  "requires": [
   "gen_ind_heavy"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "milOutput": 0.1
  },
  "reward": {
   "mil": 2,
   "infra": 1
  },
  "text": "A foundry and forge is built to cast large pieces, laying the foundation for heavy machinery."
 },
 {
  "id": "gen_ind_heavy_press",
  "name": "Common Gauges",
  "days": 35,
  "x": 0,
  "y": 3,
  "branch": "industry",
  "requires": [
   "gen_ind_heavy_forge"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "civOutput": 0.05
  },
  "reward": {
   "mil": 2
  },
  "text": "The state sets common gauges and standards across the heavy works so that parts, castings and tools fit together."
 },
 {
  "id": "gen_ind_heavy_final",
  "name": "Heavy Assembly Line",
  "days": 70,
  "x": 0,
  "y": 4,
  "branch": "industry",
  "requires": [
   "gen_ind_heavy_press"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "ppPerDay": 0.1
  },
  "reward": {
   "mil": 2
  },
  "text": "A heavy assembly line brings parts together into vehicles and equipment, letting the factories deliver finished machines."
 },
 {
  "id": "gen_ind_light",
  "name": "Light Engineering",
  "days": 35,
  "x": 2,
  "y": 1,
  "branch": "industry",
  "requires": [
   "gen_ind_start"
  ],
  "requiresAny": [],
  "excludes": [
   "gen_ind_heavy"
  ],
  "modifiers": {
   "researchSpeed": 0.1
  },
  "reward": {
   "civ": 2
  },
  "text": "Small workshops learn to make parts quickly, giving the state a steady supply of components for industry."
 },
 {
  "id": "gen_ind_light_components",
  "name": "Standard Parts",
  "days": 35,
  "x": 2,
  "y": 2,
  "branch": "industry",
  "requires": [
   "gen_ind_light"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "civOutput": 0.1
  },
  "reward": {
   "civ": 2,
   "infra": 1
  },
  "text": "A national catalogue of standard parts lets every workshop build the same components without costly redesign."
 },
 {
  "id": "gen_ind_light_assembly",
  "name": "Moving Assembly Lines",
  "days": 70,
  "x": 2,
  "y": 3,
  "branch": "industry",
  "requires": [
   "gen_ind_light_components"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "ppPerDay": 0.1
  },
  "reward": {
   "civ": 2
  },
  "text": "The light factories adopt moving assembly lines, raising the speed and volume of parts production."
 },
 {
  "id": "gen_ind_light_final",
  "name": "Joined Assembly Lines",
  "days": 35,
  "x": 2,
  "y": 4,
  "branch": "industry",
  "requires": [
   "gen_ind_light_assembly"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "researchSpeed": 0.05
  },
  "reward": {
   "civ": 2,
   "researchSlot": 1
  },
  "text": "Light and heavy assembly lines are joined so that components become finished goods for the state's needs."
 },
 {
  "id": "gen_ind_supply",
  "name": "Supply Lines",
  "days": 35,
  "x": 3,
  "y": 1,
  "branch": "industry",
  "requires": [
   "gen_ind_start"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "civOutput": 0.05
  },
  "reward": {
   "infra": 1,
   "civ": 2
  },
  "text": "The state opens a transport office to move raw materials from mines and fields to the factories."
 },
 {
  "id": "gen_ind_supply_roads",
  "name": "Supply Roads",
  "days": 35,
  "x": 3,
  "y": 2,
  "branch": "industry",
  "requires": [
   "gen_ind_supply"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 2,
   "infra": 1
  },
  "text": "Paved roads link the mines and mills, speeding the flow of ore and raw goods into the factories."
 },
 {
  "id": "gen_ind_supply_refined",
  "name": "Coordinated Timetables",
  "days": 35,
  "x": 3,
  "y": 3,
  "branch": "industry",
  "requires": [
   "gen_ind_supply_roads"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "civOutput": 0.05
  },
  "reward": {
   "civ": 2,
   "mil": 1,
   "researchSlot": 1
  },
  "text": "Railway and road timetables are coordinated so that shipments arrive at the mills on schedule."
 },
 {
  "id": "gen_ind_supply_hub",
  "name": "Junction Depots",
  "days": 70,
  "x": 3,
  "y": 4,
  "branch": "industry",
  "requires": [
   "gen_ind_supply_refined"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "civ": 1,
   "mil": 1,
   "infra": 1
  },
  "text": "Depots at rail junctions store raw materials and goods, ready to be forwarded to the factories."
 },
 {
  "id": "gen_army_mobilize",
  "actions": [{"type": "event", "target": "self", "event": "gen_ev_call_up"}],
  "name": "Call Up the Reserves",
  "days": 35,
  "x": 5,
  "y": 0,
  "branch": "army",
  "requires": [],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "manpowerRate": 0.1
  },
  "reward": {
   "mil": 1,
   "civ": 1
  },
  "text": "The state calls up reserves and militia, turning the local population into a ready fighting force."
 },
 {
  "id": "gen_army_infantry",
  "name": "Raise Infantry",
  "days": 70,
  "x": 5,
  "y": 1,
  "branch": "army",
  "requires": [
   "gen_army_mobilize"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "milOutput": 0.1
  },
  "reward": {
   "mil": 2
  },
  "text": "New infantry regiments are raised, giving the army a steady core of foot soldiers."
 },
 {
  "id": "gen_army_armor",
  "name": "Tank Corps",
  "days": 70,
  "x": 5,
  "y": 2,
  "branch": "army",
  "requires": [
   "gen_army_infantry"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "milOutput": 0.1
  },
  "reward": {
   "mil": 2,
   "infra": 1
  },
  "text": "A first tank or armoured-car unit is formed, adding mobile armour to the army's front line."
 },
 {
  "id": "gen_army_artillery",
  "name": "Artillery Batteries",
  "days": 35,
  "x": 5,
  "y": 3,
  "branch": "army",
  "requires": [
   "gen_army_armor"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "ppPerDay": 0.1
  },
  "reward": {
   "mil": 1,
   "researchSlot": 1
  },
  "text": "Field artillery batteries are organized, giving the army a sustained firepower for the battlefield."
 },
 {
  "id": "gen_army_final",
  "name": "Second Army",
  "days": 70,
  "x": 5,
  "y": 4,
  "branch": "army",
  "requires": [
   "gen_army_artillery"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "milOutput": 0.1,
   "manpowerRate": 0.1
  },
  "reward": {
   "mil": 2,
   "civ": 1
  },
  "text": "A second field army is formed from cadres, giving the state a reserve force that can be committed later."
 },
 {
  "id": "gen_army_cavalry",
  "name": "Motorised Reconnaissance",
  "days": 35,
  "x": 6,
  "y": 1,
  "branch": "army",
  "requires": [
   "gen_army_mobilize"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 2,
   "infra": 1
  },
  "text": "The cavalry is motorised into reconnaissance units, letting the army see the battlefield ahead of the advance."
 },
 {
  "id": "gen_army_wagons",
  "name": "Wagon Trains",
  "days": 35,
  "x": 6,
  "y": 2,
  "branch": "army",
  "requires": [
   "gen_army_cavalry"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 2
  },
  "text": "Horse-drawn wagon trains carry supplies and ammunition to the front, keeping the army fed and supplied."
 },
 {
  "id": "gen_army_bridgeheads",
  "name": "Bridgeheads",
  "days": 70,
  "x": 6,
  "y": 3,
  "branch": "army",
  "requires": [
   "gen_army_wagons"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 2
  },
  "text": "Pontoon and bridging engineers are fielded, allowing the army to cross rivers and hold bridgehead positions."
 },
 {
  "id": "gen_army_siege",
  "name": "Heavy Engineers",
  "days": 35,
  "x": 6,
  "y": 4,
  "branch": "army",
  "requires": [
   "gen_army_bridgeheads"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 2,
   "infra": 1
  },
  "text": "Heavy engineers and fortress-breaking guns are prepared, giving the army the means to breach strong defences."
 },
 {
  "id": "gen_army_training",
  "name": "Training Cadres",
  "days": 35,
  "x": 7,
  "y": 1,
  "branch": "army",
  "requires": [
   "gen_army_mobilize"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "researchSpeed": 0.1
  },
  "reward": {
   "civ": 2
  },
  "text": "A school for sergeants and junior officers turns raw recruits into disciplined soldiers."
 },
 {
  "id": "gen_army_instructors",
  "name": "Foreign Instructors",
  "days": 35,
  "x": 7,
  "y": 2,
  "branch": "army",
  "requires": [
   "gen_army_training"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "researchSpeed": 0.1
  },
  "reward": {
   "civ": 2,
   "infra": 1
  },
  "text": "Foreign military instructors and manuals are brought in to standardise training and drill across the army."
 },
 {
  "id": "gen_army_depots",
  "name": "Field Depots",
  "days": 35,
  "x": 7,
  "y": 3,
  "branch": "army",
  "requires": [
   "gen_army_instructors"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "civ": 2,
   "infra": 1
  },
  "text": "Forward supply depots are placed near the front, keeping ammunition and food close to the troops."
 },
 {
  "id": "gen_army_camp_union",
  "name": "Central Training Camp",
  "days": 35,
  "x": 7,
  "y": 4,
  "branch": "army",
  "requires": [
   "gen_army_depots"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 2
  },
  "text": "Many small training camps are merged into one central camp, giving the army simpler and deeper training."
 },
 {
  "id": "gen_air_hangars",
  "actions": [{"type": "event", "target": "self", "event": "gen_ev_first_aircraft"}],
  "name": "Hangar Bays",
  "days": 35,
  "x": 8,
  "y": 0,
  "branch": "air",
  "requires": [],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "milOutput": 0.1
  },
  "reward": {
   "civ": 2,
   "mil": 1,
   "infra": 1
  },
  "text": "Hangars and a first proper airfield are built, giving the air force a place to house and launch aircraft."
 },
 {
  "id": "gen_air_trainers",
  "name": "Training Squadron",
  "days": 35,
  "x": 8,
  "y": 1,
  "branch": "air",
  "requires": [
   "gen_air_hangars"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 2
  },
  "text": "A pilot training squadron is established, turning ground crews and recruits into qualified pilots."
 },
 {
  "id": "gen_air_bombers",
  "name": "Heavy Bomber Squadron",
  "days": 70,
  "x": 8,
  "y": 2,
  "branch": "air",
  "requires": [
   "gen_air_trainers"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "milOutput": 0.1
  },
  "reward": {
   "mil": 2,
   "infra": 1
  },
  "text": "A small bomber squadron is formed, adding reach and firepower to the air force's operations."
 },
 {
  "id": "gen_air_interceptors",
  "name": "Interceptors",
  "days": 35,
  "x": 8,
  "y": 3,
  "branch": "air",
  "requires": [
   "gen_air_bombers"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "milOutput": 0.1
  },
  "reward": {
   "mil": 3,
   "researchSlot": 1
  },
  "text": "A fighter squadron is formed to guard the skies, intercepting enemy aircraft and protecting the home territory."
 },
 {
  "id": "gen_air_base_expand",
  "name": "Expand the Base",
  "days": 35,
  "x": 9,
  "y": 1,
  "branch": "air",
  "requires": [
   "gen_air_hangars"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "civ": 2,
   "infra": 1
  },
  "text": "Longer runways and more airfields are built, letting the air force operate from further and safer bases."
 },
 {
  "id": "gen_air_fuel",
  "name": "Fuel Depot",
  "days": 35,
  "x": 9,
  "y": 2,
  "branch": "air",
  "requires": [
   "gen_air_base_expand"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 1,
   "infra": 1
  },
  "text": "Protected aviation fuel stores are built near the airfields, keeping the aircraft supplied and ready for flight."
 },
 {
  "id": "gen_air_sky_control",
  "name": "Aircraft Warning Network",
  "days": 35,
  "x": 9,
  "y": 3,
  "branch": "air",
  "requires": [
   "gen_air_fuel"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 2
  },
  "text": "Observer posts and a warning network are set up, giving the air force advance notice of enemy aircraft."
 },
 {
  "id": "gen_air_hangars_final",
  "name": "Dispersed Shelters",
  "days": 35,
  "x": 9,
  "y": 4,
  "branch": "air",
  "requires": [
   "gen_air_sky_control"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 2,
   "researchSlot": 1
  },
  "text": "Dispersed, protected aircraft shelters are built, keeping the air force safe from bombing and ready to fly."
 },
 {
  "id": "gen_air_recon",
  "name": "Reconnaissance Flight",
  "days": 35,
  "x": 10,
  "y": 1,
  "branch": "air",
  "requires": [
   "gen_air_hangars"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "researchSpeed": 0.1
  },
  "reward": {
   "mil": 2,
   "civ": 1
  },
  "text": "A piloted reconnaissance flight is organised, using cameras and observers to report enemy positions and movements."
 },
 {
  "id": "gen_air_recon_patrols",
  "name": "Recon Patrols",
  "days": 35,
  "x": 10,
  "y": 2,
  "branch": "air",
  "requires": [
   "gen_air_recon"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 2,
   "infra": 1
  },
  "text": "Regular reconnaissance patrols run along the borders, watching for enemy movement and reporting it to the army."
 },
 {
  "id": "gen_air_recon_final",
  "name": "Night Sweeps",
  "days": 35,
  "x": 10,
  "y": 3,
  "branch": "air",
  "requires": [
   "gen_air_recon_patrols"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 2
  },
  "text": "Night flying training and night patrols are organised, giving the air force eyes in the dark."
 },
 {
  "id": "gen_navy_yards",
  "actions": [{"type": "event", "target": "self", "event": "gen_ev_naval_priorities"}],
  "name": "Naval Yards",
  "days": 35,
  "x": 12,
  "y": 0,
  "branch": "navy",
  "requires": [],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "milOutput": 0.1
  },
  "reward": {
   "mil": 1,
   "civ": 1
  },
  "text": "A naval dockyard is built in the main port, giving the navy a place to build and repair its ships."
 },
 {
  "id": "gen_navy_guns",
  "name": "Naval Guns",
  "days": 35,
  "x": 12,
  "y": 1,
  "branch": "navy",
  "requires": [
   "gen_navy_yards"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "milOutput": 0.1
  },
  "reward": {
   "mil": 2
  },
  "text": "Naval and coastal guns are installed, giving the ports and coasts strong defence against enemy ships."
 },
 {
  "id": "gen_navy_ships",
  "name": "Warship Yards",
  "days": 70,
  "x": 12,
  "y": 2,
  "branch": "navy",
  "requires": [
   "gen_navy_guns"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 2,
   "infra": 1
  },
  "text": "Small warships such as gunboats and torpedo boats are built, giving the navy fast, useful vessels for the coast."
 },
 {
  "id": "gen_navy_squadrons",
  "name": "Patrol Squadrons",
  "days": 35,
  "x": 12,
  "y": 3,
  "branch": "navy",
  "requires": [
   "gen_navy_ships"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 2,
   "researchSlot": 1
  },
  "text": "The ships are organised into patrol squadrons, giving the navy organised coverage of the coast and waters."
 },
 {
  "id": "gen_navy_final",
  "name": "Sea-Going Squadron",
  "days": 35,
  "x": 12,
  "y": 4,
  "branch": "navy",
  "requires": [
   "gen_navy_squadrons"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "milOutput": 0.1
  },
  "reward": {
   "mil": 2
  },
  "text": "A small sea-going squadron is formed, giving the navy a presence beyond the coastal waters."
 },
 {
  "id": "gen_navy_docks",
  "name": "Repair Docks",
  "days": 35,
  "x": 13,
  "y": 1,
  "branch": "navy",
  "requires": [
   "gen_navy_yards"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "civ": 2,
   "infra": 1
  },
  "text": "Repair docks are kept ready, letting the navy fix and refit its ships quickly when damage occurs."
 },
 {
  "id": "gen_navy_docks_train",
  "name": "Naval Port Railway",
  "days": 35,
  "x": 13,
  "y": 2,
  "branch": "navy",
  "requires": [
   "gen_navy_docks"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "civ": 2
  },
  "text": "A rail link is built to the naval port, carrying stores and shells to the ships without delay."
 },
 {
  "id": "gen_navy_submarines",
  "name": "Submarine Flotilla",
  "days": 35,
  "x": 13,
  "y": 3,
  "branch": "navy",
  "requires": [
   "gen_navy_docks_train"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {
   "milOutput": 0.1
  },
  "reward": {
   "mil": 2
  },
  "text": "A few submarines are built, giving the navy a hidden weapon against enemy shipping."
 },
 {
  "id": "gen_navy_zones",
  "name": "Patrol Zones",
  "days": 35,
  "x": 13,
  "y": 4,
  "branch": "navy",
  "requires": [
   "gen_navy_submarines"
  ],
  "requiresAny": [],
  "excludes": [],
  "modifiers": {},
  "reward": {
   "mil": 2
  },
  "text": "Coastal patrol zones and a coast watch are set up, giving the navy a system to guard the shoreline."
 },

 // fascist
 {
  id: "gen_pol_fascist_root", name: "Seat the Emergency Council", days: 35, x: 14, y: 0,
  branch: "political", path: "fascist", icon: "f-fist",
  excludes: ["gen_pol_dem_root", "gen_pol_comm_root", "gen_pol_non_root"],
  modifiers: { ppPerDay: 0.04 }, reward: { civ: 2, mil: 1 },
  text: "A nationalist council takes charge of the ministries under a decree backed by senior officers.",
 },
 {
  id: "gen_pol_fascist_hardline", name: "Centralize the Police", days: 35, x: 14, y: 1,
      actions: [{ type: "event", target: "self", event: "gen_ev_police_powers" }],
  branch: "political", path: "fascist", icon: "f-eye",
  requires: ["gen_pol_fascist_root"],
  excludes: ["gen_pol_fascist_corporations"],
  modifiers: { milOutput: 0.04 }, reward: { mil: 2 },
  text: "The council places local police under a single appointed director.",
 },
 {
  id: "gen_pol_fascist_corporations", name: "Charter State Corporations", days: 35, x: 15, y: 1,
  branch: "political", path: "fascist", icon: "f-gears",
  requires: ["gen_pol_fascist_root"],
  excludes: ["gen_pol_fascist_hardline"],
  modifiers: { civOutput: 0.04 }, reward: { civ: 2 },
  text: "Employers who accept state quotas receive priority for government contracts.",
 },
 {
  id: "gen_pol_fascist_propaganda", name: "Take Over the Broadcasters", days: 35, x: 14, y: 2,
  branch: "political", path: "fascist", icon: "f-speech",
  requiresAny: ["gen_pol_fascist_hardline", "gen_pol_fascist_corporations"],
  modifiers: { ppPerDay: 0.04 }, reward: { civ: 1, mil: 1 },
  text: "The council appoints station directors and controls the daily news bulletins.",
 },
 {
  id: "gen_pol_fascist_total", name: "Proclaim the Party State", days: 70, x: 14, y: 3,
  branch: "political", path: "fascist", icon: "f-fist",
  requires: ["gen_pol_fascist_propaganda"], year: 1939,
  modifiers: {}, reward: { mil: 2, ideology: "fascist", spirit: { id: "gen_fascist_discipline", name: "Party Discipline", modifiers: { milOutput: 0.05, stability: -0.02 } }, rename: { name: "National State of {name}", short: "National {name}" } },
  actions: [{ type: "event", target: "self", event: "gen_ev_fascist_decree" }],
  text: "A new constitution gives the ruling movement permanent control of the state.",
 },
 {
  id: "gen_pol_fascist_axis", name: "Join the German Alliance", days: 70, x: 14, y: 4,
  branch: "political", path: "fascist", icon: "f-handshake",
  requires: ["gen_pol_fascist_total"],
  excludes: ["gen_pol_fascist_directorate_bloc"],
  modifiers: {}, reward: { mil: 1 },
  actions: [{ type: "faction_join", target: "GER" }],
  text: "The cabinet puts its military planning under the German-led alliance.",
 },
 {
  id: "gen_pol_fascist_directorate_bloc", name: "Found a Regional Bloc", days: 70, x: 15, y: 4,
  branch: "political", path: "fascist", icon: "f-flag",
  requires: ["gen_pol_fascist_total"],
  excludes: ["gen_pol_fascist_axis"],
  modifiers: {}, reward: { mil: 1 },
  actions: [{ type: "faction_create", name: "Regional Directorate Pact" }],
  text: "The cabinet establishes a regional alliance with its own military council.",
 },

 // democratic
 {
  id: "gen_pol_dem_root", name: "Convene a Provisional Assembly", days: 35, x: 17, y: 0,
  branch: "political", path: "democratic", icon: "f-ballot",
  excludes: ["gen_pol_fascist_root", "gen_pol_comm_root", "gen_pol_non_root"],
  modifiers: { ppPerDay: 0.04 }, reward: { civ: 2, mil: 1 },
  text: "Local delegates meet to establish an electoral timetable and appoint an interim cabinet.",
 },
 {
  id: "gen_pol_dem_ballots", name: "Open the Voter Rolls", days: 35, x: 17, y: 1,
  branch: "political", path: "democratic", icon: "f-ballot",
  requires: ["gen_pol_dem_root"],
  excludes: ["gen_pol_dem_districts"],
  modifiers: { stability: 0.04 }, reward: { civ: 2 },
  text: "A public register gives towns time to resolve disputes over eligibility before the polls.",
 },
 {
  id: "gen_pol_dem_districts", name: "Restore District Councils", days: 35, x: 18, y: 1,
  branch: "political", path: "democratic", icon: "f-house",
  requires: ["gen_pol_dem_root"],
  excludes: ["gen_pol_dem_ballots"],
  modifiers: { civOutput: 0.04 }, reward: { civ: 2 },
  text: "Local councils reopen and take responsibility for polling places and ballot counts.",
 },
 {
  id: "gen_pol_dem_press", name: "Protect an Independent Press", days: 35, x: 17, y: 2,
      actions: [{ type: "event", target: "self", event: "gen_ev_press_law" }],
  branch: "political", path: "democratic", icon: "f-book",
  requiresAny: ["gen_pol_dem_ballots", "gen_pol_dem_districts"],
  modifiers: { researchSpeed: 0.04 }, reward: { civ: 2, researchSlot: 1 },
  text: "The assembly gives newspapers statutory access to public budgets and electoral returns.",
 },
 {
  id: "gen_pol_dem_democracy", name: "Seat the Elected Cabinet", days: 70, x: 17, y: 3,
  branch: "political", path: "democratic", icon: "f-ballot",
  requires: ["gen_pol_dem_press"], year: 1939,
  modifiers: {}, reward: { civ: 2, ideology: "democratic", spirit: { id: "gen_dem_spirit", name: "Open Government", modifiers: { stability: 0.05, civOutput: 0.035 } }, rename: { name: "Free Commonwealth of {name}", short: "Democratic {name}" } },
  actions: [{ type: "event", target: "self", event: "gen_ev_dem_assembly" }],
  text: "The newly elected assembly names a cabinet answerable to its representatives.",
 },
 {
  id: "gen_pol_dem_allies", name: "Join the British Alliance", days: 70, x: 17, y: 4,
  branch: "political", path: "democratic", icon: "f-handshake",
  requires: ["gen_pol_dem_democracy"],
  excludes: ["gen_pol_dem_neutral"],
  modifiers: {}, reward: { mil: 1 },
  actions: [{ type: "faction_join", target: "ENG" }],
  text: "The assembly ratifies the mutual defence treaty and joins the British-led alliance.",
 },
 {
  id: "gen_pol_dem_neutral", name: "Adopt Parliamentary Neutrality", days: 70, x: 18, y: 4,
  branch: "political", path: "democratic", icon: "f-dove",
  requires: ["gen_pol_dem_democracy"],
  excludes: ["gen_pol_dem_allies"],
  modifiers: { stability: 0.025 }, reward: { civ: 1 },
  actions: [{ type: "leave_faction" }],
  text: "The assembly ends foreign alliance obligations and puts defence commitments to a domestic vote.",
 },

 // communist
 {
  id: "gen_pol_comm_root", name: "Convene a Workers' Congress", days: 35, x: 20, y: 0,
  branch: "political", path: "communist", icon: "f-star",
  excludes: ["gen_pol_fascist_root", "gen_pol_dem_root", "gen_pol_non_root"],
  modifiers: { ppPerDay: 0.04 }, reward: { civ: 2, mil: 1 },
  text: "Unions and farm cooperatives send delegates to a congress seeking control of the government.",
 },
 {
  id: "gen_pol_comm_doctrine", name: "Nationalize Heavy Industry", days: 35, x: 20, y: 1,
      actions: [{ type: "event", target: "self", event: "gen_ev_nationalisation_terms" }],
  branch: "political", path: "communist", icon: "f-factory",
  requires: ["gen_pol_comm_root"],
  excludes: ["gen_pol_comm_cooperatives"],
  modifiers: { milOutput: 0.04 }, reward: { mil: 2 },
  text: "The congress places the heavy works under a national production board.",
 },
 {
  id: "gen_pol_comm_cooperatives", name: "Recognize the Cooperatives", days: 35, x: 21, y: 1,
  branch: "political", path: "communist", icon: "f-house",
  requires: ["gen_pol_comm_root"],
  excludes: ["gen_pol_comm_doctrine"],
  modifiers: { civOutput: 0.04 }, reward: { civ: 2 },
  text: "The congress puts local supply reserves under elected cooperative boards.",
 },
 {
  id: "gen_pol_comm_transfer", name: "Transfer the Ministries", days: 35, x: 20, y: 2,
  branch: "political", path: "communist", icon: "f-book",
  requiresAny: ["gen_pol_comm_doctrine", "gen_pol_comm_cooperatives"],
  modifiers: { ppPerDay: 0.04 }, reward: { civ: 2, infra: 1 },
  text: "Congress delegates take control of ministry budgets and appoint new administrators.",
 },
 {
  id: "gen_pol_comm_ideology", name: "Proclaim a Workers' Republic", days: 70, x: 20, y: 3,
  branch: "political", path: "communist", icon: "f-star",
  requires: ["gen_pol_comm_transfer"], year: 1939,
  modifiers: {}, reward: { mil: 2, ideology: "communist", spirit: { id: "gen_communist_spirit", name: "Workers' Councils", modifiers: { civOutput: 0.04, stability: 0.035 } }, rename: { name: "People's Republic of {name}", short: "Red {name}" } },
  actions: [{ type: "event", target: "self", event: "gen_ev_comm_ration" }],
  text: "The congress ratifies a constitution that transfers political authority to workers' councils.",
 },
 {
  id: "gen_pol_comm_soviet", name: "Join Moscow's Alliance", days: 70, x: 20, y: 4,
  branch: "political", path: "communist", icon: "f-handshake",
  requires: ["gen_pol_comm_ideology"],
  excludes: ["gen_pol_comm_workers_bloc"],
  modifiers: {}, reward: { mil: 1 },
  actions: [{ type: "faction_join", target: "SOV" }],
  text: "The congress ratifies a military assistance agreement and enters Moscow's alliance.",
 },
 {
  id: "gen_pol_comm_workers_bloc", name: "Found a Workers' Bloc", days: 70, x: 21, y: 4,
  branch: "political", path: "communist", icon: "f-flag",
  requires: ["gen_pol_comm_ideology"],
  excludes: ["gen_pol_comm_soviet"],
  modifiers: {}, reward: { civ: 1 },
  actions: [{ type: "faction_create", name: "Workers' Mutual Aid Union" }],
  text: "The congress establishes an independent alliance for workers' governments.",
 },

 // nonaligned
 {
  id: "gen_pol_non_root", name: "Form a Caretaker Cabinet", days: 35, x: 23, y: 0,
  branch: "political", path: "nonaligned", icon: "f-shield",
  excludes: ["gen_pol_fascist_root", "gen_pol_dem_root", "gen_pol_comm_root"],
  modifiers: { ppPerDay: 0.04 }, reward: { civ: 2, mil: 1 },
  text: "Independent ministers receive a limited mandate to run the state during a political deadlock.",
 },
 {
  id: "gen_pol_non_trade", name: "Keep Trade Routes Open", days: 35, x: 23, y: 1,
      actions: [{ type: "event", target: "self", event: "gen_ev_trade_partners" }],
  branch: "political", path: "nonaligned", icon: "f-coin",
  requires: ["gen_pol_non_root"],
  excludes: ["gen_pol_non_reserve"],
  modifiers: { civOutput: 0.04 }, reward: { civ: 2 },
  text: "The cabinet finances civilian supply contracts that carry no foreign military obligations.",
 },
 {
  id: "gen_pol_non_reserve", name: "Fund Local Reserves", days: 35, x: 24, y: 1,
  branch: "political", path: "nonaligned", icon: "f-soldier",
  requires: ["gen_pol_non_root"],
  excludes: ["gen_pol_non_trade"],
  modifiers: { manpowerRate: 0.003 }, reward: { mil: 2 },
  text: "The cabinet gives districts funds to maintain their own defensive reserves and emergency depots.",
 },
 {
  id: "gen_pol_non_end", name: "Limit Emergency Powers", days: 35, x: 23, y: 2,
  branch: "political", path: "nonaligned", icon: "f-book",
  requiresAny: ["gen_pol_non_trade", "gen_pol_non_reserve"],
  modifiers: { researchSpeed: 0.035 }, reward: { civ: 2, researchSlot: 1 },
  text: "A statutory review gives local councils oversight of emergency orders and spending.",
 },
 {
  id: "gen_pol_non_final", name: "Ratify Independent Government", days: 70, x: 23, y: 3,
  branch: "political", path: "nonaligned", icon: "f-shield",
  requires: ["gen_pol_non_end"], year: 1939,
  modifiers: { stability: 0.05 }, reward: { civ: 2, ideology: "nonaligned", rename: { name: "Independent State of {name}", short: "Free {name}" } },
  actions: [{ type: "event", target: "self", event: "gen_ev_non_charter" }],
  text: "A permanent charter gives the independent cabinet authority to set its own defence policy.",
 },
 {
  id: "gen_pol_non_armed_neutrality", name: "Declare Armed Neutrality", days: 70, x: 23, y: 4,
  branch: "political", path: "nonaligned", icon: "f-dove",
  requires: ["gen_pol_non_final"],
  excludes: ["gen_pol_non_regional_pact"],
  modifiers: { milOutput: 0.025 }, reward: { mil: 1 },
  actions: [{ type: "leave_faction" }],
  text: "The cabinet leaves foreign alliances and keeps the reserve forces under domestic command.",
 },
 {
  id: "gen_pol_non_regional_pact", name: "Found a Regional Defence Pact", days: 70, x: 24, y: 4,
  branch: "political", path: "nonaligned", icon: "f-flag",
  requires: ["gen_pol_non_final"],
  excludes: ["gen_pol_non_armed_neutrality"],
  modifiers: {}, reward: { civ: 1 },
  actions: [{ type: "faction_create", name: "Regional Defence Accord" }],
  text: "The cabinet establishes a regional pact for mutual warning and border defence.",
 },
  // Generic post-war branch (1946-1955)
  {
   id: "gen_postwar_reconstruction",
      actions: [{ type: "event", target: "self", event: "gen_ev_pw_reconstruction" }],
   name: "National Reconstruction Commission",
   days: 70,
   x: 1,
   y: 10,
   branch: "industry",
   year: 1946,
   requires: [],
   requiresAny: [],
   excludes: [],
   modifiers: { civBuild: 0.02, civOutput: 0.01 },
   text: "A central commission coordinates the restoration of damaged towns, roads, and civilian industries.",
  },
  {
   id: "gen_postwar_clearing",
   name: "Rubble Clearance and Salvage",
   days: 70,
   x: 0,
   y: 11,
   branch: "industry",
   year: 1947,
   requires: ["gen_postwar_reconstruction"],
   requiresAny: [],
   excludes: [],
   modifiers: { civBuild: 0.02 },
   text: "Organized work crews salvage scrap metal and clear war wreckage from urban centers.",
  },
  {
   id: "gen_postwar_civilian_goods",
   name: "Consumer Goods Transition",
   days: 70,
   x: 2,
   y: 11,
   branch: "industry",
   year: 1947,
   requires: ["gen_postwar_reconstruction"],
   requiresAny: [],
   excludes: [],
   modifiers: { civOutput: 0.02, stability: 0.01 },
   text: "Workshops and factories retool from wartime ordnance to essential civilian household wares.",
  },
  {
   id: "gen_postwar_heavy_recovery",
   name: "Basic Industry Modernization",
   days: 70,
   x: 0,
   y: 12,
   branch: "industry",
   year: 1949,
   requires: ["gen_postwar_clearing"],
   requiresAny: [],
   excludes: [],
   modifiers: { civOutput: 0.01, civBuild: 0.01 },
   text: "Foundries and machine tool plants receive updated equipment to sustain long-term growth.",
  },
  {
   id: "gen_postwar_industrial_standard",
   name: "National Technical Standards",
   days: 70,
   x: 2,
   y: 12,
   branch: "industry",
   year: 1951,
   requires: ["gen_postwar_civilian_goods"],
   requiresAny: [],
   excludes: [],
   modifiers: { civOutput: 0.02 },
   text: "Unified manufacturing specifications eliminate waste and speed domestic commerce.",
  },
  {
   id: "gen_postwar_economic_council",
   name: "Long-Range Development Board",
   days: 70,
   x: 1,
   y: 13,
   branch: "industry",
   year: 1953,
   requires: [],
   requiresAny: ["gen_postwar_heavy_recovery", "gen_postwar_industrial_standard"],
   excludes: [],
   modifiers: { civOutput: 0.01, ppPerDay: 0.02 },
   text: "Economic planners chart stable capital investment to secure sustainable peacetime prosperity.",
  },
  {
   id: "gen_postwar_infrastructure_plan",
   name: "National Transport Network",
   days: 70,
   x: 5,
   y: 10,
   branch: "industry",
   year: 1946,
   requires: [],
   requiresAny: [],
   excludes: [],
   modifiers: { civBuild: 0.01 },
   text: "Surveys assess battered transit arteries to restore essential passenger and freight mobility.",
  },
  {
   id: "gen_postwar_railway_repair",
   name: "Trunk Line Rehabilitation",
   days: 70,
   x: 4,
   y: 11,
   branch: "industry",
   year: 1948,
   requires: ["gen_postwar_infrastructure_plan"],
   requiresAny: [],
   excludes: [],
   modifiers: { civBuild: 0.02 },
   text: "Track gangs replace worn ties and relay vital railway lines connecting core regions.",
  },
  {
   id: "gen_postwar_highway_grid",
   name: "Paved Highway Expansion",
   days: 70,
   x: 6,
   y: 11,
   branch: "industry",
   year: 1948,
   requires: ["gen_postwar_infrastructure_plan"],
   requiresAny: [],
   excludes: [],
   modifiers: { civBuild: 0.02 },
   text: "All-weather roads connect outlying agricultural valleys directly to central markets.",
  },
  {
   id: "gen_postwar_telecom_grid",
   name: "Telecommunications Grid",
   days: 70,
   x: 5,
   y: 12,
   branch: "industry",
   year: 1950,
   requires: [],
   requiresAny: ["gen_postwar_railway_repair", "gen_postwar_highway_grid"],
   excludes: [],
   modifiers: { ppPerDay: 0.02 },
   text: "New telegraph and telephone lines link regional administrations and commercial centers.",
  },
  {
   id: "gen_postwar_power_grid",
      actions: [{ type: "event", target: "self", event: "gen_ev_pw_power_grid" }],
   name: "Integrated Power Grid",
   days: 70,
   x: 5,
   y: 13,
   branch: "industry",
   year: 1954,
   requires: ["gen_postwar_telecom_grid"],
   requiresAny: [],
   excludes: [],
   modifiers: { civOutput: 0.02 },
   text: "Regional power generating stations are tied together into a single stable national grid.",
  },
  {
   id: "gen_postwar_demobilization",
      actions: [{ type: "event", target: "self", event: "gen_ev_pw_demobilisation" }],
   name: "Peacetime Demobilization",
   days: 70,
   x: 10,
   y: 10,
   branch: "army",
   year: 1946,
   requires: [],
   requiresAny: [],
   excludes: [],
   modifiers: { manpowerRate: 0.02, stability: 0.01 },
   text: "Surplus conscripts are safely discharged back to peacetime occupations while retaining a professional cadre.",
  },
  {
   id: "gen_postwar_veterans_welfare",
      actions: [{ type: "event", target: "self", event: "gen_ev_pw_veterans" }],
   name: "Veterans Reintegration Program",
   days: 70,
   x: 9,
   y: 11,
   branch: "army",
   year: 1947,
   requires: ["gen_postwar_demobilization"],
   requiresAny: [],
   excludes: [],
   modifiers: { stability: 0.02, popGrowth: 0.01 },
   text: "Job placement and vocational support help returning veterans build productive civilian lives.",
  },
  {
   id: "gen_postwar_doctrine_reform",
   name: "Modern Doctrine Assessment",
   days: 70,
   x: 11,
   y: 11,
   branch: "army",
   year: 1948,
   requires: ["gen_postwar_demobilization"],
   requiresAny: [],
   excludes: [],
   modifiers: { trainingTime: -0.02 },
   text: "Tactical staffs systematically analyze wartime engagements to modernize training and field tactics.",
  },
  {
   id: "gen_postwar_standard_arms",
   name: "Standardized Small Arms",
   days: 70,
   x: 9,
   y: 12,
   branch: "army",
   year: 1950,
   requires: ["gen_postwar_veterans_welfare"],
   requiresAny: [],
   excludes: [],
   modifiers: { milOutput: 0.02 },
   text: "Standardized calibers and rifle parts simplify depot supply and equipment maintenance.",
  },
  {
   id: "gen_postwar_combined_drills",
   name: "Combined Arms Maneuvers",
   days: 70,
   x: 11,
   y: 12,
   branch: "army",
   year: 1952,
   requires: ["gen_postwar_doctrine_reform"],
   requiresAny: [],
   excludes: [],
   modifiers: { milOutput: 0.01, trainingTime: -0.01 },
   text: "Annual joint field exercises practice coordination between infantry, armor, and artillery assets.",
  },
  {
   id: "gen_postwar_territorial_corps",
   name: "Territorial Reserve Corps",
   days: 70,
   x: 10,
   y: 13,
   branch: "army",
   year: 1954,
   requires: [],
   requiresAny: ["gen_postwar_standard_arms", "gen_postwar_combined_drills"],
   excludes: [],
   modifiers: { manpowerRate: 0.02, milBuild: 0.01 },
   text: "An organized national reserve provides a swift territorial defence force without burdening the treasury.",
  },
  {
   id: "gen_postwar_science_council",
   name: "National Research Foundation",
   days: 70,
   x: 14,
   y: 10,
   branch: "industry",
   year: 1946,
   requires: [],
   requiresAny: [],
   excludes: [],
   modifiers: { researchSpeed: 0.01 },
   text: "A government council allocates funding to civilian research institutes and technical faculties.",
  },
  {
   id: "gen_postwar_university_grants",
      actions: [{ type: "event", target: "self", event: "gen_ev_pw_university" }],
   name: "Higher Education Expansion",
   days: 70,
   x: 13,
   y: 11,
   branch: "industry",
   year: 1948,
   requires: ["gen_postwar_science_council"],
   requiresAny: [],
   excludes: [],
   modifiers: { researchSpeed: 0.01, ppPerDay: 0.01 },
   text: "State scholarships enable promising students from all regions to pursue advanced university degrees.",
  },
  {
   id: "gen_postwar_applied_labs",
   name: "Applied Science Laboratories",
   days: 70,
   x: 15,
   y: 11,
   branch: "industry",
   year: 1949,
   requires: ["gen_postwar_science_council"],
   requiresAny: [],
   excludes: [],
   modifiers: { researchSpeed: 0.01, civOutput: 0.01 },
   text: "Cooperative laboratories bridge theoretical discoveries and practical industrial applications.",
  },
  {
   id: "gen_postwar_advanced_technology",
   name: "Advanced Technical Institutes",
   days: 70,
   x: 14,
   y: 12,
   branch: "industry",
   year: 1952,
   requires: [],
   requiresAny: ["gen_postwar_university_grants", "gen_postwar_applied_labs"],
   excludes: [],
   modifiers: { researchSpeed: 0.02 },
   text: "Specialized institutes train engineers and scientists in electronic, chemical, and precision fields.",
  },
  {
   id: "gen_postwar_diplomatic_dialogue",
      actions: [{ type: "event", target: "self", event: "gen_ev_pw_foreign_aid" }],
   name: "Post-War Diplomatic Position",
   days: 70,
   x: 20,
   y: 10,
   branch: "political",
   year: 1946,
   requires: [],
   requiresAny: [],
   excludes: [],
   modifiers: { stability: 0.01, ppPerDay: 0.01 },
   text: "The government articulates foreign policy principles amidst an emerging divided world order.",
  },
  {
   id: "gen_postwar_western_orientation",
   name: "Western Commercial Orientation",
   days: 70,
   x: 18,
   y: 11,
   branch: "political",
   year: 1947,
   requires: ["gen_postwar_diplomatic_dialogue"],
   requiresAny: [],
   excludes: ["gen_postwar_eastern_orientation", "gen_postwar_nonaligned_orientation"],
   modifiers: { civOutput: 0.02, stability: 0.01 },
   text: "Trade agreements and parliamentary ties align national policy closely with the Western democracies.",
  },
  {
   id: "gen_postwar_eastern_orientation",
   name: "Eastern Economic Partnership",
   days: 70,
   x: 20,
   y: 11,
   branch: "political",
   year: 1947,
   requires: ["gen_postwar_diplomatic_dialogue"],
   requiresAny: [],
   excludes: ["gen_postwar_western_orientation", "gen_postwar_nonaligned_orientation"],
   modifiers: { civBuild: 0.02, milBuild: 0.01 },
   text: "Bilateral industrial accords and mutual assistance agreements cultivate cooperation with the Eastern bloc.",
  },
  {
   id: "gen_postwar_nonaligned_orientation",
   name: "Strict Positive Neutrality",
   days: 70,
   x: 22,
   y: 11,
   branch: "political",
   year: 1947,
   requires: ["gen_postwar_diplomatic_dialogue"],
   requiresAny: [],
   excludes: ["gen_postwar_western_orientation", "gen_postwar_eastern_orientation"],
   modifiers: { stability: 0.02, ppPerDay: 0.02 },
   text: "The state firmly resolves to stay outside great-power rivalries and uphold peaceful non-alignment.",
  },
  {
   id: "gen_postwar_bloc_cooperation",
   name: "Sovereign Diplomatic Standing",
   days: 70,
   x: 20,
   y: 12,
   branch: "political",
   year: 1951,
   requires: [],
   requiresAny: ["gen_postwar_western_orientation", "gen_postwar_eastern_orientation", "gen_postwar_nonaligned_orientation"],
   excludes: [],
   modifiers: { stability: 0.01, ppPerDay: 0.02 },
   text: "Active participation in multilateral assemblies asserts our national sovereignty and peaceful security.",
  },
];
