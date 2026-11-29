'use strict';

// Historical path is sanacja. Alternatives: front_morges, intermarium, national_camp, strike_congress, winter_throne.
module.exports = {
  "tag": "POL",
  "focuses": [
    {
      "id": "pol_kwiatkowski_budget",
      "name": "Industry Budget",
      "days": 35,
      "x": 1,
      "y": 0,
      "branch": "economy",
      "icon": "f-coin",
      "modifiers": {
        "ppPerDay": 0.025
      },
      "reward": {
        "infra": 1
      },
      "text": "The treasury counts what it can spend on inland industry without starving the railways."
    },
    {
      "id": "pol_central_district",
      "actions": [
        {
          "type": "event",
          "target": "self",
          "event": "pol_ev_central_district"
        }
      ],
      "name": "Central Industry Zone",
      "days": 70,
      "x": 1,
      "y": 1,
      "branch": "economy",
      "icon": "f-factory",
      "requires": [
        "pol_kwiatkowski_budget"
      ],
      "year": 1937,
      "reward": {
        "civ": 2
      },
      "text": "State loans draw new plants into the triangle between the Vistula and the San."
    },
    {
      "id": "pol_stalowa_wola",
      "name": "Steel at Stalowa Wola",
      "days": 70,
      "x": 1,
      "y": 2,
      "branch": "economy",
      "icon": "f-steel",
      "requires": [
        "pol_central_district"
      ],
      "year": 1938,
      "reward": {
        "mil": 2
      },
      "text": "A new inland steelworks takes army orders beyond the reach of the old industrial frontier."
    },
    {
      "id": "pol_rzeszow_engines",
      "name": "Rzeszów Engine Shops",
      "days": 35,
      "x": 1,
      "y": 3,
      "branch": "economy",
      "icon": "f-gears",
      "requires": [
        "pol_stalowa_wola"
      ],
      "year": 1938,
      "reward": {
        "mil": 1
      },
      "text": "Engine builders establish a second source of aircraft parts in the Central District."
    },
    {
      "id": "pol_district_power",
      "name": "Connect the District Grid",
      "days": 35,
      "x": 1,
      "y": 4,
      "branch": "economy",
      "icon": "f-factory",
      "requires": [
        "pol_rzeszow_engines",
        "pol_dunajec_power"
      ],
      "year": 1938,
      "reward": {
        "infra": 1
      },
      "text": "An interconnected grid lets industrial towns share generating capacity."
    },
    {
      "id": "pol_debica_rubber",
      "name": "Dębica Synthetic Rubber",
      "days": 35,
      "x": 1,
      "y": 5,
      "branch": "economy",
      "icon": "f-oil",
      "requires": [
        "pol_district_power"
      ],
      "year": 1939,
      "reward": {
        "tech": [
          "synth_fuel"
        ]
      },
      "text": "The Stomil factory in Dębica develops synthetic rubber compounds for military tires."
    },
    {
      "id": "pol_mielec_plant",
      "name": "Dispersed Airframe Works",
      "days": 70,
      "x": 1,
      "y": 6,
      "branch": "economy",
      "icon": "f-plane",
      "requires": [
        "pol_debica_rubber"
      ],
      "year": 1940,
      "reward": {
        "mil": 1,
        "tech": [
          "dispersed_1"
        ]
      },
      "text": "Modern assembly halls at Mielec disperse airframe manufacture deep inside the southern provinces."
    },
    {
      "id": "pol_cop_expansion",
      "name": "Expand the Sandomierz Basin",
      "days": 70,
      "x": 1,
      "y": 7,
      "branch": "economy",
      "icon": "f-factory",
      "requires": [
        "pol_mielec_plant"
      ],
      "year": 1941,
      "reward": {
        "mil": 2,
        "civ": 1
      },
      "text": "The second phase of the Central Industrial Region connects heavy machine shops across the Sandomierz basin."
    },
    {
      "id": "pol_gdynia_freight",
      "name": "Gdynia Freight Quays",
      "days": 70,
      "x": 0,
      "y": 1,
      "branch": "economy",
      "icon": "f-anchor",
      "requires": [
        "pol_kwiatkowski_budget"
      ],
      "reward": {
        "civ": 1
      },
      "text": "Coal and grain shippers book space at a port built outside Danzig."
    },
    {
      "id": "pol_coal_trunk",
      "name": "Coal Trunk Sidings",
      "days": 35,
      "x": 0,
      "y": 2,
      "branch": "economy",
      "icon": "f-rail",
      "requires": [
        "pol_gdynia_freight"
      ],
      "reward": {
        "infra": 2
      },
      "text": "Rail crews add sidings from Upper Silesia to the Baltic."
    },
    {
      "id": "pol_merchant_credit",
      "name": "Baltic Shipping Credit",
      "days": 35,
      "x": 0,
      "y": 3,
      "branch": "economy",
      "icon": "f-coin",
      "requires": [
        "pol_coal_trunk"
      ],
      "reward": {
        "civ": 1
      },
      "text": "Longer credit allows Polish merchants to charter cargo space through winter."
    },
    {
      "id": "pol_export_workshops",
      "name": "Orders for Export Shops",
      "days": 35,
      "x": 0,
      "y": 4,
      "branch": "economy",
      "icon": "f-anchor",
      "requires": [
        "pol_merchant_credit"
      ],
      "modifiers": {
        "civOutput": 0.035
      },
      "text": "Small metalworkers use the new port to reach customers beyond the domestic market."
    },
    {
      "id": "pol_grain_elevators",
      "name": "Vistula Grain Elevators",
      "days": 35,
      "x": 0,
      "y": 5,
      "branch": "economy",
      "icon": "f-house",
      "requires": [
        "pol_export_workshops"
      ],
      "year": 1939,
      "modifiers": {
        "stability": 0.02,
        "civOutput": 0.02
      },
      "text": "Modern concrete silos at Gdynia and Tczew protect national grain reserves from damp and seasonal shortages."
    },
    {
      "id": "pol_dunajec_power",
      "name": "Survey the Dunajec",
      "days": 35,
      "x": 2,
      "y": 1,
      "branch": "economy",
      "icon": "f-factory",
      "requires": [
        "pol_kwiatkowski_budget"
      ],
      "year": 1937,
      "reward": {
        "infra": 1
      },
      "text": "Engineers map power needs and flood risks around the planned dam."
    },
    {
      "id": "pol_moscice_lab",
      "name": "Mościce Process Lab",
      "days": 35,
      "x": 2,
      "y": 2,
      "branch": "economy",
      "icon": "f-flask",
      "requires": [
        "pol_dunajec_power"
      ],
      "year": 1938,
      "reward": {
        "tech": [
          "tools_1"
        ]
      },
      "text": "Chemical engineers turn a fertilizer plant into a training ground for precision manufacturing."
    },
    {
      "id": "pol_technical_schools",
      "name": "District Trade Schools",
      "days": 35,
      "x": 2,
      "y": 3,
      "branch": "economy",
      "icon": "f-book",
      "requires": [
        "pol_moscice_lab"
      ],
      "year": 1938,
      "modifiers": {
        "researchSpeed": 0.035
      },
      "text": "New workshops take apprentices from farming districts with few industrial jobs."
    },
    {
      "id": "pol_research_initiative",
      "name": "Central Technical Institute",
      "days": 70,
      "x": 2,
      "y": 4,
      "branch": "economy",
      "icon": "f-flask",
      "requires": [
        "pol_technical_schools"
      ],
      "year": 1939,
      "reward": {
        "researchSlot": 1
      },
      "text": "State laboratories in Warsaw and Lwów combine academic talent with military design bureaus."
    },
    {
      "id": "pol_boryslaw_oil",
      "name": "Drohobycz-Borysław Oilfield",
      "days": 35,
      "x": 2,
      "y": 5,
      "branch": "economy",
      "icon": "f-oil",
      "requires": [
        "pol_technical_schools"
      ],
      "year": 1939,
      "modifiers": {
        "civOutput": 0.02
      },
      "reward": {
        "civ": 1,
        "infra": 1
      },
      "text": "Deeper drilling in the Drohobycz-Borysław basin revives crude production in the Galician foothills."
    },
    {
      "id": "pol_silesian_mines",
      "name": "Silesian Colliery Modernization",
      "days": 35,
      "x": 3,
      "y": 1,
      "branch": "economy",
      "icon": "f-mine",
      "requires": [
        "pol_kwiatkowski_budget"
      ],
      "modifiers": {
        "milOutput": 0.025
      },
      "reward": {
        "civ": 1
      },
      "text": "Deep-level mechanization at Katowice and Rybnik extracts high-grade coking coal."
    },
    {
      "id": "pol_dabrowa_foundries",
      "name": "Dąbrowa Heavy Foundries",
      "days": 70,
      "x": 3,
      "y": 2,
      "branch": "economy",
      "icon": "f-steel",
      "requires": [
        "pol_silesian_mines"
      ],
      "year": 1937,
      "modifiers": {
        "civBuild": 0.03
      },
      "reward": {
        "mil": 1
      },
      "text": "The ancient Dąbrowa basin updates its blast furnaces to supply structural girders and plate."
    },
    {
      "id": "pol_staropolski_district",
      "name": "Old Polish Industrial Basin",
      "days": 35,
      "x": 3,
      "y": 3,
      "branch": "economy",
      "icon": "f-gears",
      "requires": [
        "pol_dabrowa_foundries"
      ],
      "year": 1938,
      "reward": {
        "infra": 1,
        "tech": [
          "tools_2"
        ]
      },
      "text": "Watermills and old furnaces along the Kamienna river are rebuilt into specialized tool works."
    },
    {
      "id": "pol_industrial_decentralization",
      "name": "Decentralize Machine Works",
      "days": 35,
      "x": 4,
      "y": 5,
      "branch": "economy",
      "icon": "f-factory",
      "requires": [
        "pol_district_power"
      ],
      "year": 1940,
      "modifiers": {
        "civBuild": 0.04,
        "milBuild": 0.04
      },
      "reward": {
        "tech": [
          "dispersed_2"
        ]
      },
      "text": "Workshops are divided into sub-assemblies so bombing raids cannot halt overall weapon output."
    },
    {
      "id": "pol_staff_games",
      "name": "Warsaw Staff Maps",
      "days": 35,
      "x": 5,
      "y": 0,
      "branch": "military",
      "icon": "f-soldier",
      "reward": {
        "tech": [
          "doc_plan"
        ]
      },
      "text": "The general staff rehearses how to assemble scattered formations inside the country."
    },
    {
      "id": "pol_radom_orders",
      "name": "Radom Rifle Contracts",
      "days": 35,
      "x": 5,
      "y": 1,
      "branch": "military",
      "icon": "f-rifle",
      "requires": [
        "pol_staff_games"
      ],
      "reward": {
        "mil": 1,
        "tech": [
          "inf_eq_1"
        ]
      },
      "text": "Radom receives replacement orders for rifles that any district depot can maintain."
    },
    {
      "id": "pol_bofors_license",
      "name": "Starachowice Bofors Lines",
      "days": 35,
      "x": 5,
      "y": 2,
      "branch": "military",
      "icon": "f-gun",
      "requires": [
        "pol_radom_orders"
      ],
      "reward": {
        "mil": 1,
        "tech": [
          "aa_1"
        ]
      },
      "text": "Licensed gun production gives the army a local source of light antiaircraft pieces."
    },
    {
      "id": "pol_reserves",
      "name": "Marching Battalions",
      "days": 35,
      "x": 5,
      "y": 3,
      "branch": "military",
      "icon": "f-soldier",
      "requires": [
        "pol_bofors_license",
        "pol_truck_columns"
      ],
      "year": 1937,
      "modifiers": {
        "manpowerRate": 0.002
      },
      "text": "District depots keep replacement battalions ready to reinforce undermanned regiments."
    },
    {
      "id": "pol_ur_antitank_rifle",
      "name": "The Ur Anti-Tank Rifle",
      "days": 35,
      "x": 5,
      "y": 4,
      "branch": "military",
      "icon": "f-rifle",
      "requires": [
        "pol_bofors_license"
      ],
      "year": 1938,
      "reward": {
        "tech": [
          "at_1"
        ]
      },
      "text": "The secret wz. 35 Ur high-velocity anti-tank rifle is crated under armed guard for frontline infantry."
    },
    {
      "id": "pol_modernize_field_artillery",
      "name": "Modernize Divisional Guns",
      "days": 70,
      "x": 5,
      "y": 5,
      "branch": "military",
      "icon": "f-gun",
      "requires": [
        "pol_ur_antitank_rifle"
      ],
      "year": 1939,
      "modifiers": {
        "milOutput": 0.03
      },
      "reward": {
        "tech": [
          "art_1"
        ]
      },
      "text": "Standard 75mm field guns are re-chambered and fitted with rubber tires for rapid limbering."
    },
    {
      "id": "pol_pzo_rangefinders",
      "name": "Warsaw Optical Instruments",
      "days": 35,
      "x": 5,
      "y": 6,
      "branch": "military",
      "icon": "f-eye",
      "requires": [
        "pol_modernize_field_artillery"
      ],
      "year": 1940,
      "modifiers": {
        "researchSpeed": 0.025
      },
      "reward": {
        "tech": [
          "support_wpn_1"
        ]
      },
      "text": "Warsaw optical shops manufacture precision stereoscopic rangefinders and periscopes."
    },
    {
      "id": "pol_heavy_artillery_park",
      "name": "Heavy Corps Howitzers",
      "days": 70,
      "x": 5,
      "y": 7,
      "branch": "military",
      "icon": "f-gun",
      "requires": [
        "pol_pzo_rangefinders"
      ],
      "year": 1941,
      "reward": {
        "tech": [
          "art_2"
        ]
      },
      "text": "Modern 105mm cannons and 155mm howitzers form motorized army artillery reserves."
    },
    {
      "id": "pol_frontier_posts",
      "name": "Frontier Corps Reports",
      "days": 35,
      "x": 6,
      "y": 1,
      "branch": "military",
      "icon": "f-anchor",
      "requires": [
        "pol_staff_games"
      ],
      "modifiers": {
        "ppPerDay": 0.035
      },
      "text": "Border posts file weekly reports that army district commanders can compare."
    },
    {
      "id": "pol_signals_school",
      "name": "Signals at Zegrze",
      "days": 35,
      "x": 6,
      "y": 2,
      "branch": "military",
      "icon": "f-radar",
      "requires": [
        "pol_frontier_posts"
      ],
      "reward": {
        "tech": [
          "radio"
        ]
      },
      "text": "The signals school trains reserve operators on divisional equipment."
    },
    {
      "id": "pol_kop_corps",
      "name": "Border Protection Regiments",
      "days": 35,
      "x": 6,
      "y": 3,
      "branch": "military",
      "icon": "f-soldier",
      "requires": [
        "pol_frontier_posts"
      ],
      "year": 1937,
      "modifiers": {
        "manpowerRate": 0.002,
        "stability": 0.025
      },
      "text": "The Korpus Ochrony Pogranicza patrols the eastern marshes and frontier river crossings."
    },
    {
      "id": "pol_mlawa_position",
      "name": "Fortify the Mława Ridge",
      "days": 70,
      "x": 6,
      "y": 4,
      "branch": "military",
      "icon": "f-fort",
      "requires": [
        "pol_kop_corps"
      ],
      "year": 1938,
      "reward": {
        "infra": 1,
        "spirit": {
          "id": "pol_mlawa_spirit",
          "name": "Mława Bastion",
          "text": "Defenders watch the ridge, with concrete pillboxes holding the direct road shut against East Prussia.",
          "modifiers": {
            "milOutput": 0.035,
            "stability": 0.02
          }
        }
      },
      "text": "Reinforced concrete pillboxes along the Mława ridge block the direct road from East Prussia."
    },
    {
      "id": "pol_silesian_fortified_area",
      "name": "Silesian Bunker Network",
      "days": 70,
      "x": 6,
      "y": 5,
      "branch": "military",
      "icon": "f-fort",
      "requires": [
        "pol_mlawa_position"
      ],
      "year": 1938,
      "modifiers": {
        "civBuild": 0.03
      },
      "reward": {
        "infra": 1
      },
      "text": "Heavy bunkers and anti-tank ditches seal the mining towns of Upper Silesia."
    },
    {
      "id": "pol_wegierska_gorka",
      "name": "Węgierska Górka Defences",
      "days": 35,
      "x": 6,
      "y": 6,
      "branch": "military",
      "icon": "f-fort",
      "requires": [
        "pol_silesian_fortified_area"
      ],
      "year": 1939,
      "reward": {
        "spirit": {
          "id": "pol_wegierska_spirit",
          "name": "Beskid Gate",
          "text": "Watchers in the forts guard the mountain pass, holding the way into southern Poland.",
          "modifiers": {
            "milOutput": 0.03
          }
        }
      },
      "text": "Forts Waligóra and Włóczęga guard the mountain pass into southern Poland."
    },
    {
      "id": "pol_tank_works",
      "name": "Ursus Tank Workshops",
      "days": 70,
      "x": 7,
      "y": 1,
      "branch": "military",
      "icon": "f-tank",
      "requires": [
        "pol_staff_games"
      ],
      "reward": {
        "tech": [
          "lt_1"
        ]
      },
      "text": "Ursus fits Polish light tanks with parts its mechanics can service at home."
    },
    {
      "id": "pol_truck_columns",
      "name": "The Motor Brigade",
      "days": 35,
      "x": 7,
      "y": 2,
      "branch": "military",
      "icon": "f-soldier",
      "requires": [
        "pol_tank_works"
      ],
      "year": 1937,
      "reward": {
        "tech": [
          "motorised"
        ]
      },
      "text": "The staff gives a formerly mounted brigade its own truck and repair establishment."
    },
    {
      "id": "pol_7tp_modernization",
      "name": "7TP Single-Turret Conversion",
      "days": 35,
      "x": 7,
      "y": 3,
      "branch": "military",
      "icon": "f-tank",
      "requires": [
        "pol_tank_works"
      ],
      "year": 1938,
      "reward": {
        "tech": [
          "lt_2"
        ]
      },
      "text": "The 7TP tank receives a reliable diesel engine and a 37mm Bofors turret gun."
    },
    {
      "id": "pol_maczek_brigade",
      "name": "10th Motorized Cavalry",
      "days": 70,
      "x": 7,
      "y": 4,
      "branch": "military",
      "icon": "f-soldier",
      "requires": [
        "pol_truck_columns",
        "pol_7tp_modernization"
      ],
      "year": 1938,
      "reward": {
        "spirit": {
          "id": "pol_10th_cav_spirit",
          "name": "Black Brigade",
          "text": "Cavalry troops move like a hard-hitting spearhead, pressing forward with speed and edge.",
          "modifiers": {
            "milOutput": 0.04,
            "trainingTime": -0.05
          }
        }
      },
      "text": "Colonel Maczek turns the 10th Motorized Cavalry into a hard-hitting tactical spearhead."
    },
    {
      "id": "pol_10tp_cruiser_project",
      "name": "10TP Fast Tank Prototype",
      "days": 70,
      "x": 7,
      "y": 5,
      "branch": "military",
      "icon": "f-tank",
      "requires": [
        "pol_maczek_brigade"
      ],
      "year": 1939,
      "reward": {
        "tech": [
          "doc_armour"
        ]
      },
      "text": "Engineers test a fast Christie-suspension wheel-cum-track cruiser tank."
    },
    {
      "id": "pol_plan_zachod",
      "name": "Draft Plan Zachód",
      "days": 35,
      "x": 8,
      "y": 1,
      "branch": "military",
      "icon": "f-map",
      "requires": [
        "pol_staff_games"
      ],
      "year": 1937,
      "reward": {
        "tech": [
          "doc_plan_2"
        ]
      },
      "text": "General Tadeusz Kutrzeba prepares defensive deployment plans against western incursions."
    },
    {
      "id": "pol_biuro_szyfrow",
      "name": "Expand Biuro Szyfrów",
      "days": 35,
      "x": 8,
      "y": 4,
      "branch": "military",
      "icon": "f-eye",
      "requires": [
        "pol_signals_school"
      ],
      "year": 1938,
      "modifiers": {
        "researchSpeed": 0.03
      },
      "reward": {
        "tech": [
          "cipher_1"
        ]
      },
      "text": "Mathematicians at the Saxon Palace apply permutation theory to enemy diplomatic traffic."
    },
    {
      "id": "pol_enigma_breakthrough",
      "actions": [
        {
          "type": "event",
          "target": "self",
          "event": "pol_ev_pyry_meeting"
        }
      ],
      "name": "The Rejewski Decryption",
      "days": 70,
      "x": 8,
      "y": 5,
      "branch": "military",
      "icon": "f-gears",
      "requires": [
        "pol_biuro_szyfrow"
      ],
      "year": 1939,
      "modifiers": {
        "researchSpeed": 0.04
      },
      "reward": {
        "tech": [
          "cipher_2"
        ]
      },
      "text": "Marian Rejewski constructs the first electromechanical cyclometers to break military Enigma ciphers."
    },
    {
      "id": "pol_oksywie_base",
      "name": "Berths at Oksywie",
      "days": 35,
      "x": 9,
      "y": 0,
      "branch": "navy",
      "icon": "f-anchor",
      "reward": {
        "infra": 1
      },
      "text": "The naval basin supplies repair and stores facilities separate from the commercial port."
    },
    {
      "id": "pol_grom_trials",
      "name": "Trials for the Grom Class",
      "days": 35,
      "x": 9,
      "y": 1,
      "branch": "navy",
      "icon": "f-anchor",
      "requires": [
        "pol_oksywie_base"
      ],
      "year": 1937,
      "reward": {
        "tech": [
          "dd_1"
        ]
      },
      "text": "Destroyer crews adapt British-built ships to service routines at Oksywie."
    },
    {
      "id": "pol_western_berths",
      "name": "Arrange Western Berths",
      "days": 35,
      "x": 9,
      "y": 6,
      "branch": "navy",
      "icon": "f-anchor",
      "requiresAny": [
        "pol_grom_trials",
        "pol_orzel_acceptance"
      ],
      "year": 1939,
      "modifiers": {
        "researchSpeed": 0.025
      },
      "text": "Fleet headquarters secures foreign repair facilities for ships redeploying from the Baltic."
    },
    {
      "id": "pol_plan_peking",
      "name": "Execute Plan Peking",
      "days": 35,
      "x": 9,
      "y": 7,
      "branch": "navy",
      "icon": "f-ship",
      "requires": [
        "pol_western_berths"
      ],
      "year": 1939,
      "reward": {
        "spirit": {
          "id": "pol_peking_spirit",
          "name": "Operation Peking",
          "text": "The fleet stays alert and ready to sail for Britain before the shooting starts.",
          "modifiers": {
            "stability": 0.025,
            "ppPerDay": 0.02
          }
        }
      },
      "text": "The destroyers Błyskawica, Burza and Grom receive orders to sail for Britain before war begins."
    },
    {
      "id": "pol_navy_in_exile",
      "name": "Polish Navy in the West",
      "days": 70,
      "x": 9,
      "y": 8,
      "branch": "navy",
      "icon": "f-anchor",
      "requires": [
        "pol_plan_peking"
      ],
      "year": 1940,
      "modifiers": {
        "milOutput": 0.03
      },
      "reward": {
        "tech": [
          "dd_2"
        ]
      },
      "text": "Polish crews man new British-built destroyers and escort Atlantic convoys."
    },
    {
      "id": "pol_orp_piorun",
      "name": "Honor of ORP Piorun",
      "days": 35,
      "x": 9,
      "y": 9,
      "branch": "navy",
      "icon": "f-ship",
      "requires": [
        "pol_navy_in_exile"
      ],
      "year": 1941,
      "reward": {
        "spirit": {
          "id": "pol_piorun_spirit",
          "name": "ORP Piorun Gallantry",
          "text": "The destroyer fights with fearless tenacity, standing against powerful ships.",
          "modifiers": {
            "stability": 0.03,
            "ppPerDay": 0.025
          }
        }
      },
      "text": "The Polish destroyer Piorun engages enemy capital ships with fearless tenacity."
    },
    {
      "id": "pol_hel_batteries",
      "name": "Supply the Hel Peninsula",
      "days": 35,
      "x": 10,
      "y": 1,
      "branch": "navy",
      "icon": "f-anchor",
      "requires": [
        "pol_oksywie_base"
      ],
      "modifiers": {
        "stability": 0.02
      },
      "text": "Ferries and rail wagons keep the isolated naval station stocked."
    },
    {
      "id": "pol_orzel_acceptance",
      "name": "Accept the Orzeł Boats",
      "days": 35,
      "x": 10,
      "y": 2,
      "branch": "navy",
      "icon": "f-sub",
      "requires": [
        "pol_grom_trials"
      ],
      "year": 1939,
      "reward": {
        "tech": [
          "ss_1"
        ]
      },
      "text": "Polish teams take delivery of modern submarines built in the Netherlands."
    },
    {
      "id": "pol_worek_plan",
      "name": "Plan Worek Patrols",
      "days": 35,
      "x": 10,
      "y": 3,
      "branch": "navy",
      "icon": "f-sub",
      "requires": [
        "pol_orzel_acceptance"
      ],
      "year": 1939,
      "modifiers": {
        "milOutput": 0.025
      },
      "text": "Submarines establish ambush sectors around the Bay of Danzig and Hel."
    },
    {
      "id": "pol_orzel_breakout",
      "name": "The Orzeł Escapes",
      "days": 35,
      "x": 10,
      "y": 4,
      "branch": "navy",
      "icon": "f-sub",
      "requires": [
        "pol_worek_plan"
      ],
      "year": 1939,
      "reward": {
        "spirit": {
          "id": "pol_orzel_spirit",
          "name": "Escape of the Orzeł",
          "text": "The escaped vessel slips onto Allied patrols without charts, keeping ahead by nerve and habit.",
          "modifiers": {
            "stability": 0.035
          }
        }
      },
      "text": "Disarmed and interned in Tallinn, the Orzeł escapes without navigation charts to join Allied patrols."
    },
    {
      "id": "pol_submarine_patrols",
      "name": "Mediterranean Submarine Aces",
      "days": 35,
      "x": 10,
      "y": 5,
      "branch": "navy",
      "icon": "f-sub",
      "requires": [
        "pol_orzel_breakout"
      ],
      "year": 1940,
      "reward": {
        "tech": [
          "ss_2"
        ]
      },
      "text": "Polish submarines Sokół and Dzik prowl Mediterranean convoy routes with distinction."
    },
    {
      "id": "pol_baltic_mines",
      "name": "Baltic Mine Service",
      "days": 35,
      "x": 11,
      "y": 2,
      "branch": "navy",
      "icon": "f-ship",
      "requires": [
        "pol_hel_batteries"
      ],
      "modifiers": {
        "ppPerDay": 0.02
      },
      "text": "Fleet tenders free larger ships from routine work in Polish coastal waters."
    },
    {
      "id": "pol_orp_gryf",
      "name": "Commission ORP Gryf",
      "days": 35,
      "x": 11,
      "y": 3,
      "branch": "navy",
      "icon": "f-ship",
      "requires": [
        "pol_baltic_mines"
      ],
      "year": 1938,
      "reward": {
        "tech": [
          "cl_1"
        ]
      },
      "text": "The large minelayer Gryf provides significant coastal firepower to contest Baltic approaches."
    },
    {
      "id": "pol_hel_fortified_region",
      "name": "Hel Fortress Redoubt",
      "days": 70,
      "x": 11,
      "y": 4,
      "branch": "navy",
      "icon": "f-fort",
      "requires": [
        "pol_baltic_mines"
      ],
      "year": 1939,
      "reward": {
        "infra": 1,
        "spirit": {
          "id": "pol_hel_spirit",
          "name": "Hel Redoubt",
          "text": "The fortress stays fixed, holding its emplacements and dunes until the final surrender.",
          "modifiers": {
            "milOutput": 0.035,
            "stability": 0.03
          }
        }
      },
      "text": "Gun emplacements, rail cranes and sand dunes form a fortress that holds until the final capitulation."
    },
    {
      "id": "pol_deblin_intake",
      "name": "Pilot Intake at Dęblin",
      "days": 35,
      "x": 13,
      "y": 0,
      "branch": "air",
      "icon": "f-plane",
      "modifiers": {
        "researchSpeed": 0.02
      },
      "text": "The flying school makes room for more cadets and reserve pilots."
    },
    {
      "id": "pol_pzl_airframes",
      "name": "PZL Airframe Contracts",
      "days": 35,
      "x": 13,
      "y": 1,
      "branch": "air",
      "icon": "f-plane",
      "requires": [
        "pol_deblin_intake"
      ],
      "reward": {
        "tech": [
          "ftr_1"
        ]
      },
      "text": "Warsaw keeps domestic fighter construction running while successors are tested."
    },
    {
      "id": "pol_fighter_groups",
      "name": "Consolidate Fighter Groups",
      "days": 35,
      "x": 13,
      "y": 6,
      "branch": "air",
      "icon": "f-plane",
      "requires": [
        "pol_pzl_airframes",
        "pol_reserve_fields"
      ],
      "year": 1939,
      "reward": {
        "tech": [
          "air_superiority"
        ]
      },
      "text": "Pursuit squadrons share an air defense headquarters where the warning network is strongest."
    },
    {
      "id": "pol_pzl_50_jastrzab",
      "name": "PZL.50 Jastrząb Interceptor",
      "days": 70,
      "x": 13,
      "y": 3,
      "branch": "air",
      "icon": "f-plane",
      "requires": [
        "pol_pzl_airframes"
      ],
      "year": 1939,
      "reward": {
        "tech": [
          "ftr_2"
        ]
      },
      "text": "The PZL.50 low-wing monoplane interceptor completes its prototype handling trials."
    },
    {
      "id": "pol_squadron_303",
      "name": "No. 303 Polish Squadron",
      "days": 70,
      "x": 13,
      "y": 7,
      "branch": "air",
      "icon": "f-plane",
      "requires": [
        "pol_fighter_groups"
      ],
      "year": 1940,
      "reward": {
        "spirit": {
          "id": "pol_303_spirit",
          "name": "303 Squadron Aces",
          "text": "Polish fighter pilots fly with sharp edge, taking more enemy aircraft than other Allied squadrons.",
          "modifiers": {
            "milOutput": 0.045,
            "stability": 0.03
          }
        }
      },
      "text": "Polish fighter pilots in the Battle of Britain claim more enemy aircraft than any other Allied squadron."
    },
    {
      "id": "pol_fighter_tactics_legacy",
      "name": "Combat Flight Doctrine",
      "days": 35,
      "x": 13,
      "y": 8,
      "branch": "air",
      "icon": "f-plane",
      "requires": [
        "pol_squadron_303"
      ],
      "year": 1941,
      "reward": {
        "tech": [
          "ftr_3"
        ]
      },
      "text": "Aggressive close-range pursuit tactics developed in combat are standardized across Allied wings."
    },
    {
      "id": "pol_warning_telephone",
      "name": "Air Warning Telephones",
      "days": 35,
      "x": 12,
      "y": 1,
      "branch": "air",
      "icon": "f-radar",
      "requires": [
        "pol_deblin_intake"
      ],
      "year": 1937,
      "reward": {
        "tech": [
          "radio_detection"
        ]
      },
      "text": "Civil observers relay aircraft reports to regional duty officers."
    },
    {
      "id": "pol_reserve_fields",
      "name": "Reserve Airfields",
      "days": 35,
      "x": 12,
      "y": 2,
      "branch": "air",
      "icon": "f-plane",
      "requires": [
        "pol_warning_telephone"
      ],
      "year": 1937,
      "reward": {
        "infra": 1
      },
      "text": "Landing grounds receive storage and maintenance shelters away from main airfields."
    },
    {
      "id": "pol_airfield_camouflage",
      "name": "Dispersal and Camouflage",
      "days": 35,
      "x": 12,
      "y": 3,
      "branch": "air",
      "icon": "f-eye",
      "requires": [
        "pol_reserve_fields"
      ],
      "year": 1938,
      "modifiers": {
        "civBuild": 0.03
      },
      "text": "Squadrons practice dispersing aircraft under orchard netting and fake barn roofs."
    },
    {
      "id": "pol_mobile_radar_units",
      "name": "Mobile Detection Vans",
      "days": 70,
      "x": 12,
      "y": 4,
      "branch": "air",
      "icon": "f-radar",
      "requires": [
        "pol_warning_telephone"
      ],
      "year": 1939,
      "reward": {
        "tech": [
          "radar"
        ]
      },
      "text": "Experimental radar transmitters are mounted on truck chassis for coastal early warning."
    },
    {
      "id": "pol_anti_air_brigades",
      "name": "Mobile AA Batteries",
      "days": 35,
      "x": 12,
      "y": 5,
      "branch": "air",
      "icon": "f-gun",
      "requires": [
        "pol_airfield_camouflage"
      ],
      "year": 1939,
      "reward": {
        "tech": [
          "aa_2"
        ]
      },
      "text": "Motorized antiaircraft batteries guard key bridges across the Vistula and Narew."
    },
    {
      "id": "pol_los_bombers",
      "name": "Accept the Łoś Bomber",
      "days": 35,
      "x": 14,
      "y": 2,
      "branch": "air",
      "icon": "f-bomber",
      "requires": [
        "pol_pzl_airframes"
      ],
      "year": 1938,
      "reward": {
        "tech": [
          "bmb_1"
        ]
      },
      "text": "The air force assigns its first modern twin-engine bombers to operational squadrons."
    },
    {
      "id": "pol_pzl_46_sum",
      "name": "PZL.46 Sum Light Bomber",
      "days": 35,
      "x": 14,
      "y": 3,
      "branch": "air",
      "icon": "f-bomber",
      "requires": [
        "pol_los_bombers"
      ],
      "year": 1939,
      "reward": {
        "tech": [
          "cas_1"
        ]
      },
      "text": "A sleek modern light attack bomber replaces obsolete reconnaissance craft."
    },
    {
      "id": "pol_heavy_bomber_doctrine",
      "name": "Exile Bomber Squadrons",
      "days": 70,
      "x": 14,
      "y": 4,
      "branch": "air",
      "icon": "f-bomber",
      "requires": [
        "pol_los_bombers"
      ],
      "year": 1940,
      "reward": {
        "tech": [
          "bmb_2"
        ]
      },
      "text": "Polish bomber squadrons flying Wellingtons and Lancasters carry out strategic night raids."
    },
    {
      "id": "pol_sanacja_cabinet",
      "name": "Keep the Sanacja Cabinet",
      "days": 35,
      "x": 17,
      "y": 0,
      "branch": "political",
      "path": "sanacja",
      "icon": "f-flag",
      "excludes": [
        "pol_front_morges",
        "pol_federal_delegates",
        "pol_national_camp",
        "pol_strike_congress",
        "pol_wt_january_coup"
      ],
      "reward": {
        "ideology": "nonaligned"
      },
      "text": "The president and inspector general keep the government under the Sanacja coalition."
    },
    {
      "id": "pol_national_unity_camp",
      "name": "Organize the Unity Camp",
      "days": 35,
      "x": 16,
      "y": 1,
      "branch": "political",
      "path": "sanacja",
      "icon": "f-flag",
      "requires": [
        "pol_sanacja_cabinet"
      ],
      "excludes": [
        "pol_castle_and_staff"
      ],
      "reward": {
        "spirit": {
          "id": "pol_national_unity_camp_spirit",
          "name": "Organize the Unity Camp",
          "text": "Army leaders build a political organization for themselves, turning military discipline into a party-like force.",
          "modifiers": {
            "ppPerDay": 0.05,
            "stability": -0.02
          }
        }
      },
      "text": "The army leadership gets a political organization of its own."
    },
    {
      "id": "pol_castle_and_staff",
      "name": "Empower the Presidency",
      "days": 35,
      "x": 18,
      "y": 1,
      "branch": "political",
      "path": "sanacja",
      "icon": "f-house",
      "requires": [
        "pol_sanacja_cabinet"
      ],
      "excludes": [
        "pol_national_unity_camp"
      ],
      "reward": {
        "spirit": {
          "id": "pol_castle_and_staff_spirit",
          "name": "Empower the Presidency",
          "text": "Civilian experts take charge of army procurement under the president, keeping buying steady and accountable.",
          "modifiers": {
            "stability": 0.045,
            "civOutput": 0.02
          }
        }
      },
      "text": "The president appoints civilian experts to oversee army procurement."
    },
    {
      "id": "pol_fundusz_obrony",
      "name": "National Defence Fund",
      "days": 35,
      "x": 15,
      "y": 2,
      "branch": "political",
      "path": "sanacja",
      "icon": "f-coin",
      "requires": [
        "pol_national_unity_camp"
      ],
      "year": 1937,
      "modifiers": {
        "civOutput": 0.025,
        "milBuild": 0.035
      },
      "reward": {
        "mil": 1
      },
      "actions": [
        {
          "type": "event",
          "target": "self",
          "event": "pol_ev_fon"
        }
      ],
      "text": "Citizens across the Republic donate jewelry and savings to the National Defence Fund."
    },
    {
      "id": "pol_second_citizen",
      "name": "Marshal Rydz-Śmigły's Mandate",
      "days": 35,
      "x": 16,
      "y": 2,
      "branch": "political",
      "path": "sanacja",
      "icon": "f-soldier",
      "requires": [
        "pol_national_unity_camp"
      ],
      "year": 1937,
      "modifiers": {
        "ppPerDay": 0.04,
        "stability": 0.02
      },
      "text": "Marshal Rydz-Śmigły is officially proclaimed the second person in the state after the President."
    },
    {
      "id": "pol_technocratic_governance",
      "name": "Castle Economic Staff",
      "days": 35,
      "x": 18,
      "y": 2,
      "branch": "political",
      "path": "sanacja",
      "icon": "f-gears",
      "requires": [
        "pol_castle_and_staff"
      ],
      "year": 1937,
      "modifiers": {
        "civBuild": 0.04,
        "researchSpeed": 0.025
      },
      "text": "Engineers and economists in the Mościcki circle take charge of industrial allocation."
    },
    {
      "id": "pol_danzig_readiness",
      "name": "Prepare for the Danzig Crisis",
      "days": 35,
      "x": 17,
      "y": 2,
      "branch": "diplomacy",
      "path": "sanacja",
      "icon": "f-map",
      "requiresAny": [
        "pol_national_unity_camp",
        "pol_castle_and_staff"
      ],
      "year": 1938,
      "actions": [
        {
          "type": "event",
          "target": "self",
          "event": "pol_ev_danzig_planning"
        }
      ],
      "text": "The cabinet reviews how to keep the Baltic corridor supplied under pressure."
    },
    {
      "id": "pol_westerplatte_garrison",
      "name": "Garrison Westerplatte",
      "days": 35,
      "x": 17,
      "y": 3,
      "branch": "military",
      "path": "sanacja",
      "icon": "f-fort",
      "requires": [
        "pol_danzig_readiness"
      ],
      "year": 1938,
      "reward": {
        "spirit": {
          "id": "pol_westerplatte_spirit",
          "name": "Westerplatte Outpost",
          "text": "An outpost holds the Danzig peninsula, with reinforcement and watch kept close to the depot.",
          "modifiers": {
            "milOutput": 0.035,
            "stability": 0.025
          }
        }
      },
      "text": "Major Sucharski reinforces the Military Transit Depot on the Danzig peninsula."
    },
    {
      "id": "pol_ask_britain_for_assistance",
      "name": "Seek British Assistance",
      "days": 35,
      "x": 16,
      "y": 3,
      "branch": "political",
      "path": "sanacja",
      "icon": "f-shield",
      "requires": [
        "pol_danzig_readiness"
      ],
      "excludes": [
        "pol_corridor_transit_bill"
      ],
      "year": 1939,
      "modifiers": {
        "ppPerDay": 0.025
      },
      "text": "Warsaw asks London to formalize a mutual defence commitment."
    },
    {
      "id": "pol_corridor_transit_bill",
      "name": "Offer German Rail Transit",
      "days": 35,
      "x": 18,
      "y": 3,
      "branch": "political",
      "path": "sanacja",
      "icon": "f-rail",
      "requires": [
        "pol_danzig_readiness"
      ],
      "excludes": [
        "pol_ask_britain_for_assistance"
      ],
      "year": 1939,
      "modifiers": {
        "civOutput": 0.03
      },
      "text": "The cabinet authorizes a German transit offer under Polish customs law."
    },
    {
      "id": "pol_british_pact",
      "name": "Join the British Alliance",
      "days": 35,
      "x": 16,
      "y": 4,
      "branch": "diplomacy",
      "path": "sanacja",
      "icon": "f-handshake",
      "requires": [
        "pol_ask_britain_for_assistance"
      ],
      "year": 1939,
      "actions": [
        {
          "type": "faction_join",
          "target": "ENG"
        }
      ],
      "text": "Poland joins the British alliance and retains control of its Baltic routes."
    },
    {
      "id": "pol_danzig_transit_protocol",
      "name": "Negotiate Danzig Transit",
      "days": 35,
      "x": 18,
      "y": 4,
      "branch": "diplomacy",
      "path": "sanacja",
      "icon": "f-dove",
      "requires": [
        "pol_corridor_transit_bill"
      ],
      "year": 1939,
      "reward": {
        "rename": {
          "name": "Sanacja Republic of Poland",
          "short": "Sanacja Poland"
        }
      },
      "actions": [
        {
          "type": "leave_faction"
        },
        {
          "type": "event",
          "target": "GER",
          "event": "pol_ev_transit"
        }
      ],
      "text": "Poland reaffirms presidential rule under a Sanacja charter and offers Berlin a commercial transit accord."
    },
    {
      "id": "pol_general_mobilization",
      "name": "Secret Mobilization Orders",
      "days": 35,
      "x": 15,
      "y": 6,
      "branch": "military",
      "path": "sanacja",
      "icon": "f-soldier",
      "requires": [
        "pol_british_pact"
      ],
      "year": 1939,
      "modifiers": {
        "manpowerRate": 0.002,
        "trainingTime": -0.08
      },
      "text": "Posters appear across every railway station calling the reserves to arms."
    },
    {
      "id": "pol_stand_firm",
      "name": "Not a Single Button",
      "days": 35,
      "x": 17,
      "y": 6,
      "branch": "political",
      "path": "sanacja",
      "icon": "f-flag",
      "requires": [
        "pol_british_pact"
      ],
      "year": 1939,
      "modifiers": {
        "stability": 0.04,
        "milOutput": 0.03
      },
      "text": "Minister Beck declares that Poland knows no concept of peace bought with loss of honor."
    },
    {
      "id": "pol_romanian_bridgehead",
      "name": "Plan the Romanian Bridgehead",
      "days": 35,
      "x": 15,
      "y": 7,
      "branch": "diplomacy",
      "path": "sanacja",
      "icon": "f-shield",
      "requires": [
        "pol_general_mobilization"
      ],
      "year": 1939,
      "modifiers": {
        "stability": 0.03
      },
      "actions": [
        {
          "type": "guarantee",
          "target": "ROM"
        }
      ],
      "text": "The general staff designates the Dniester valley and Romanian border as the final defense pocket."
    },
    {
      "id": "pol_unyielding_spirit",
      "name": "Unyielding Resolve",
      "days": 35,
      "x": 17,
      "y": 7,
      "branch": "political",
      "path": "sanacja",
      "icon": "f-shield",
      "requires": [
        "pol_stand_firm"
      ],
      "year": 1940,
      "modifiers": {
        "stability": 0.045,
        "ppPerDay": 0.03
      },
      "text": "National resolve remains unbowed in the face of brutal partition and terror."
    },
    {
      "id": "pol_state_survival",
      "name": "Preserve State Continuity",
      "days": 70,
      "x": 16,
      "y": 8,
      "branch": "political",
      "path": "sanacja",
      "icon": "f-crown",
      "requires": [
        "pol_unyielding_spirit"
      ],
      "year": 1941,
      "modifiers": {
        "ppPerDay": 0.04,
        "researchSpeed": 0.03
      },
      "text": "The legal continuity of the Polish Republic is maintained unbroken through constitutional succession."
    },
    {
      "id": "pol_front_morges",
      "name": "Bring Home Front Morges",
      "days": 35,
      "x": 21,
      "y": 0,
      "branch": "political",
      "path": "front_morges",
      "icon": "f-ballot",
      "excludes": [
        "pol_sanacja_cabinet",
        "pol_federal_delegates",
        "pol_national_camp",
        "pol_strike_congress",
        "pol_wt_january_coup"
      ],
      "reward": {
        "ideology": "democratic",
        "rename": {
          "name": "Renewed Polish Commonwealth",
          "short": "Polish Commonwealth"
        }
      },
      "text": "Front Morges restores a cabinet answerable to the Sejm and proclaims a renewed Polish commonwealth."
    },
    {
      "id": "pol_labor_bargain",
      "name": "Guarantee Union Rights",
      "days": 35,
      "x": 20,
      "y": 1,
      "branch": "political",
      "path": "front_morges",
      "icon": "f-fist",
      "requires": [
        "pol_front_morges"
      ],
      "excludes": [
        "pol_agrarian_seats"
      ],
      "reward": {
        "spirit": {
          "id": "pol_labor_bargain_spirit",
          "name": "Guarantee Union Rights",
          "text": "Unions bargain in the open while arbitration keeps settlements binding.",
          "modifiers": {
            "stability": 0.035,
            "milOutput": 0.025
          }
        }
      },
      "text": "Unions win collective bargaining in exchange for binding arbitration."
    },
    {
      "id": "pol_agrarian_seats",
      "name": "Expand Rural Representation",
      "days": 35,
      "x": 22,
      "y": 1,
      "branch": "political",
      "path": "front_morges",
      "icon": "f-ballot",
      "requires": [
        "pol_front_morges"
      ],
      "excludes": [
        "pol_labor_bargain"
      ],
      "reward": {
        "spirit": {
          "id": "pol_agrarian_seats_spirit",
          "name": "Expand Rural Representation",
          "text": "Farming districts gain a larger voice in elections, pushing rural interests into national decisions.",
          "modifiers": {
            "ppPerDay": 0.04,
            "civOutput": 0.025
          }
        }
      },
      "text": "Electoral reform gives the farming districts a larger voice."
    },
    {
      "id": "pol_dismantle_bereza",
      "name": "Close Bereza Kartuska",
      "days": 35,
      "x": 19,
      "y": 2,
      "branch": "political",
      "path": "front_morges",
      "icon": "f-chain",
      "requires": [
        "pol_labor_bargain"
      ],
      "year": 1937,
      "modifiers": {
        "stability": 0.04,
        "ppPerDay": 0.03
      },
      "text": "The political detention camp at Bereza Kartuska is permanently shuttered and its prisoners released.",
      "actions": [
        {
          "type": "event",
          "target": "self",
          "event": "pol_ev_bereza"
        }
      ]
    },
    {
      "id": "pol_prague_channels",
      "name": "Settle the Teschen Dispute",
      "days": 35,
      "x": 21,
      "y": 2,
      "branch": "diplomacy",
      "path": "front_morges",
      "icon": "f-rail",
      "requiresAny": [
        "pol_labor_bargain",
        "pol_agrarian_seats"
      ],
      "actions": [
        {
          "type": "event",
          "target": "CZE",
          "event": "pol_ev_teschen"
        }
      ],
      "text": "The new cabinet asks Prague to settle railway access before military talks."
    },
    {
      "id": "pol_paris_staff_bill",
      "name": "Renew the French Alliance",
      "days": 35,
      "x": 20,
      "y": 3,
      "branch": "political",
      "path": "front_morges",
      "icon": "f-shield",
      "requires": [
        "pol_prague_channels"
      ],
      "excludes": [
        "pol_independent_sejm"
      ],
      "modifiers": {
        "milOutput": 0.025
      },
      "text": "The Sejm authorizes staff talks under the existing French treaty."
    },
    {
      "id": "pol_independent_sejm",
      "name": "Reject Permanent Alliances",
      "days": 35,
      "x": 22,
      "y": 3,
      "branch": "political",
      "path": "front_morges",
      "icon": "f-dove",
      "requires": [
        "pol_prague_channels"
      ],
      "excludes": [
        "pol_paris_staff_bill"
      ],
      "modifiers": {
        "ppPerDay": 0.035
      },
      "text": "The Sejm reserves decisions on defence commitments to a separate vote."
    },
    {
      "id": "pol_western_staff",
      "name": "Join the French Alliance",
      "days": 35,
      "x": 20,
      "y": 4,
      "branch": "diplomacy",
      "path": "front_morges",
      "icon": "f-handshake",
      "requires": [
        "pol_paris_staff_bill"
      ],
      "actions": [
        {
          "type": "faction_join",
          "target": "FRA"
        }
      ],
      "text": "Poland places its defence commitments within the French alliance."
    },
    {
      "id": "pol_prut_shipping_protocol",
      "name": "Seek Romanian Supply Access",
      "days": 35,
      "x": 22,
      "y": 4,
      "branch": "diplomacy",
      "path": "front_morges",
      "icon": "f-rail",
      "requires": [
        "pol_independent_sejm"
      ],
      "actions": [
        {
          "type": "leave_faction"
        },
        {
          "type": "event",
          "target": "ROM",
          "event": "pol_ev_prut"
        }
      ],
      "text": "Poland stays outside the alliances and asks Romania to secure a southern supply route."
    },
    {
      "id": "pol_restore_1921_constitution",
      "name": "March Constitution Restored",
      "days": 35,
      "x": 19,
      "y": 4,
      "branch": "political",
      "path": "front_morges",
      "icon": "f-book",
      "requires": [
        "pol_dismantle_bereza"
      ],
      "year": 1938,
      "modifiers": {
        "stability": 0.045,
        "ppPerDay": 0.035
      },
      "text": "The democratic March Constitution of 1921 is restored with full parliamentary supremacy."
    },
    {
      "id": "pol_czech_friendship_treaty",
      "name": "Prague Friendship Treaty",
      "days": 35,
      "x": 21,
      "y": 4,
      "branch": "diplomacy",
      "path": "front_morges",
      "icon": "f-handshake",
      "requires": [
        "pol_prague_channels"
      ],
      "year": 1938,
      "modifiers": {
        "civOutput": 0.03
      },
      "actions": [
        {
          "type": "guarantee",
          "target": "CZE"
        }
      ],
      "text": "Prague and Warsaw seal an economic pact guaranteeing transit and cultural autonomy."
    },
    {
      "id": "pol_centrolew_coalition",
      "name": "Consolidate Centrolew",
      "days": 70,
      "x": 20,
      "y": 5,
      "branch": "political",
      "path": "front_morges",
      "icon": "f-ballot",
      "requires": [
        "pol_restore_1921_constitution"
      ],
      "year": 1939,
      "modifiers": {
        "stability": 0.05,
        "researchSpeed": 0.03
      },
      "reward": {
        "researchSlot": 1
      },
      "text": "A broad democratic coalition of socialists, peasants and Christian democrats stabilizes the state."
    },
    {
      "id": "pol_democratic_bastion",
      "name": "Democratic Bastion",
      "days": 70,
      "x": 21,
      "y": 6,
      "branch": "political",
      "path": "front_morges",
      "icon": "f-flag",
      "requires": [
        "pol_centrolew_coalition"
      ],
      "year": 1940,
      "modifiers": {
        "milOutput": 0.04,
        "ppPerDay": 0.035
      },
      "text": "Free institutions and democratic solidarity inspire the nation to resist totalitarian aggression."
    },
    {
      "id": "pol_free_elections_mandate",
      "name": "Sovereignty of the People",
      "days": 70,
      "x": 21,
      "y": 7,
      "branch": "political",
      "path": "front_morges",
      "icon": "f-ballot",
      "requires": [
        "pol_democratic_bastion"
      ],
      "year": 1941,
      "modifiers": {
        "stability": 0.04,
        "ppPerDay": 0.04
      },
      "text": "Universal secret ballots give the government unshakeable democratic legitimacy."
    },
    {
      "id": "pol_federal_delegates",
      "name": "Back Intermarium",
      "days": 35,
      "x": 24,
      "y": 0,
      "branch": "political",
      "path": "intermarium",
      "icon": "f-flag",
      "excludes": [
        "pol_sanacja_cabinet",
        "pol_front_morges",
        "pol_national_camp",
        "pol_strike_congress",
        "pol_wt_january_coup"
      ],
      "reward": {
        "ideology": "nonaligned"
      },
      "text": "The federalists take office on a pledge to organize regional defence."
    },
    {
      "id": "pol_regional_charter",
      "name": "Equal Votes for Members",
      "days": 35,
      "x": 23,
      "y": 1,
      "branch": "political",
      "path": "intermarium",
      "icon": "f-ballot",
      "requires": [
        "pol_federal_delegates"
      ],
      "excludes": [
        "pol_regional_command"
      ],
      "reward": {
        "spirit": {
          "id": "pol_regional_charter_spirit",
          "name": "Equal Votes for Members",
          "text": "Each prospective government weighs the same single vote on military commitments, keeping choices even.",
          "modifiers": {
            "stability": 0.045,
            "ppPerDay": 0.025
          }
        }
      },
      "text": "Every prospective government gets one vote on military commitments."
    },
    {
      "id": "pol_regional_command",
      "name": "Create a Joint General Staff",
      "days": 35,
      "x": 25,
      "y": 1,
      "branch": "political",
      "path": "intermarium",
      "icon": "f-soldier",
      "requires": [
        "pol_federal_delegates"
      ],
      "excludes": [
        "pol_regional_charter"
      ],
      "reward": {
        "spirit": {
          "id": "pol_regional_command_spirit",
          "name": "Create a Joint General Staff",
          "text": "A permanent joint staff keeps plans ready, turning volunteer contingents into a coordinated force.",
          "modifiers": {
            "milOutput": 0.04,
            "researchSpeed": 0.025
          }
        }
      },
      "text": "A permanent joint staff prepares plans for volunteer contingents."
    },
    {
      "id": "pol_vilnius_negotiators",
      "name": "Open the Vilnius Frontier",
      "days": 35,
      "x": 24,
      "y": 2,
      "branch": "diplomacy",
      "path": "intermarium",
      "icon": "f-map",
      "requiresAny": [
        "pol_regional_charter",
        "pol_regional_command"
      ],
      "actions": [
        {
          "type": "guarantee",
          "target": "LIT"
        }
      ],
      "text": "Poland offers Lithuania a defensive guarantee and reopens border talks."
    },
    {
      "id": "pol_ratify_baltic_charter",
      "name": "Ratify Intermarium",
      "days": 35,
      "x": 23,
      "y": 3,
      "branch": "political",
      "path": "intermarium",
      "icon": "f-flag",
      "requires": [
        "pol_vilnius_negotiators"
      ],
      "excludes": [
        "pol_bilateral_guarantees"
      ],
      "modifiers": {
        "ppPerDay": 0.03
      },
      "text": "The Sejm authorizes a regional alliance with its own defence council."
    },
    {
      "id": "pol_bilateral_guarantees",
      "name": "Prefer Bilateral Guarantees",
      "days": 35,
      "x": 25,
      "y": 3,
      "branch": "political",
      "path": "intermarium",
      "icon": "f-shield",
      "requires": [
        "pol_vilnius_negotiators"
      ],
      "excludes": [
        "pol_ratify_baltic_charter"
      ],
      "modifiers": {
        "stability": 0.035
      },
      "text": "The Sejm limits commitments to guarantees negotiated country by country."
    },
    {
      "id": "pol_intermarium_treaty",
      "name": "Found Intermarium",
      "days": 35,
      "x": 23,
      "y": 4,
      "branch": "diplomacy",
      "path": "intermarium",
      "icon": "f-handshake",
      "requires": [
        "pol_ratify_baltic_charter"
      ],
      "reward": {
        "rename": {
          "name": "Intermarium Federation",
          "short": "Intermarium"
        }
      },
      "actions": [
        {
          "type": "faction_create",
          "name": "Intermarium"
        },
        {
          "type": "event",
          "target": "LIT",
          "event": "pol_ev_kaunas"
        }
      ],
      "text": "Warsaw founds Intermarium and invites Lithuania to its first defence council."
    },
    {
      "id": "pol_black_sea_route",
      "name": "Guarantee Romania",
      "days": 35,
      "x": 25,
      "y": 4,
      "branch": "diplomacy",
      "path": "intermarium",
      "icon": "f-shield",
      "requires": [
        "pol_bilateral_guarantees"
      ],
      "actions": [
        {
          "type": "leave_faction"
        },
        {
          "type": "guarantee",
          "target": "ROM"
        }
      ],
      "text": "Poland stays outside a formal bloc and extends a defensive guarantee to Romania."
    },
    {
      "id": "pol_kaunas_accord",
      "name": "The Kaunas Accord",
      "days": 35,
      "x": 24,
      "y": 4,
      "branch": "diplomacy",
      "path": "intermarium",
      "icon": "f-handshake",
      "requires": [
        "pol_vilnius_negotiators"
      ],
      "year": 1938,
      "modifiers": {
        "stability": 0.03,
        "ppPerDay": 0.025
      },
      "actions": [
        {
          "type": "nap",
          "target": "LIT"
        }
      ],
      "text": "Formal diplomatic relations resume between Warsaw and Kaunas after eighteen years of cold standoff."
    },
    {
      "id": "pol_riga_delegation",
      "name": "Delegation to Riga",
      "days": 35,
      "x": 23,
      "y": 5,
      "branch": "diplomacy",
      "path": "intermarium",
      "icon": "f-handshake",
      "requires": [
        "pol_intermarium_treaty"
      ],
      "year": 1938,
      "actions": [
        {
          "type": "guarantee",
          "target": "LAT"
        },
        {
          "type": "guarantee",
          "target": "EST"
        }
      ],
      "text": "Polish envoys travel to Riga and Tallinn proposing common air defense and intelligence pooling."
    },
    {
      "id": "pol_baltic_black_sea",
      "name": "Baltic and Black Sea Pact",
      "days": 35,
      "x": 25,
      "y": 5,
      "branch": "diplomacy",
      "path": "intermarium",
      "icon": "f-map",
      "requires": [
        "pol_black_sea_route"
      ],
      "year": 1939,
      "modifiers": {
        "civOutput": 0.03
      },
      "actions": [
        {
          "type": "guarantee",
          "target": "HUN"
        }
      ],
      "text": "A continuous overland chain of friendly states bridges the Baltic and the Black Seas."
    },
    {
      "id": "pol_restore_monarchy",
      "name": "Elect a Commonwealth King",
      "days": 70,
      "x": 24,
      "y": 8,
      "branch": "political",
      "path": "intermarium",
      "icon": "f-crown",
      "requiresAny": [
        "pol_intermarium_treaty",
        "pol_baltic_black_sea"
      ],
      "year": 1939,
      "reward": {
        "rename": {
          "name": "Kingdom of Poland",
          "short": "Royal Poland"
        },
        "spirit": {
          "id": "pol_monarchy_spirit",
          "name": "The Crown Restored",
          "text": "Across the federation, memory of the crown binds people under a constitutional king.",
          "modifiers": {
            "stability": 0.045,
            "ppPerDay": 0.04
          }
        }
      },
      "actions": [
        {
          "type": "event",
          "target": "self",
          "event": "pol_ev_monarchy"
        }
      ],
      "text": "The Sejm revives the historical crown of Poland-Lithuania to bind the federation under a constitutional monarch."
    },
    {
      "id": "pol_federal_rail_board",
      "name": "Joint Railway Board",
      "days": 35,
      "x": 24,
      "y": 9,
      "branch": "political",
      "path": "intermarium",
      "icon": "f-rail",
      "requires": [
        "pol_restore_monarchy"
      ],
      "year": 1940,
      "modifiers": {
        "civBuild": 0.035
      },
      "reward": {
        "infra": 1
      },
      "text": "Unified rolling stock schedules speed freight across Baltic, Polish and Romanian lines."
    },
    {
      "id": "pol_intermarium_hegemony",
      "name": "Commonwealth of Nations",
      "days": 70,
      "x": 24,
      "y": 10,
      "branch": "diplomacy",
      "path": "intermarium",
      "icon": "f-flag",
      "requires": [
        "pol_restore_monarchy"
      ],
      "year": 1941,
      "modifiers": {
        "manpowerRate": 0.003,
        "stability": 0.035
      },
      "text": "The nations of Central Europe stand together as a third great power between East and West."
    },
    {
      "id": "pol_national_camp",
      "name": "The National Camp Takes Power",
      "days": 35,
      "x": 26,
      "y": 0,
      "branch": "political",
      "path": "national_camp",
      "icon": "f-fist",
      "excludes": [
        "pol_sanacja_cabinet",
        "pol_front_morges",
        "pol_federal_delegates",
        "pol_strike_congress",
        "pol_wt_january_coup"
      ],
      "reward": {
        "ideology": "fascist",
        "spirit": {
          "id": "pol_national_camp_spirit",
          "name": "National Directorate",
          "text": "In Warsaw, hardliners and radical nationalists share a directorate, pushing a harsh nationalist line.",
          "modifiers": {
            "milOutput": 0.04,
            "stability": -0.015
          }
        },
        "rename": {
          "name": "Polish State of National Unity",
          "short": "National Poland"
        }
      },
      "actions": [
        {
          "type": "event",
          "target": "self",
          "event": "pol_ev_national_camp"
        }
      ],
      "text": "Military hardliners bring radical nationalists into a Warsaw directorate after the succession divides the ruling camp."
    },
    {
      "id": "pol_national_camp_command",
      "name": "Expand the Military Districts",
      "days": 35,
      "x": 26,
      "y": 1,
      "branch": "political",
      "path": "national_camp",
      "icon": "f-soldier",
      "requires": [
        "pol_national_camp"
      ],
      "excludes": [
        "pol_national_camp_corporations"
      ],
      "modifiers": {
        "manpowerRate": 0.003
      },
      "text": "The directorate has district commanders take custody of mobilization and recruitment rolls."
    },
    {
      "id": "pol_national_camp_corporations",
      "name": "Charter Industrial Chambers",
      "days": 35,
      "x": 27,
      "y": 1,
      "branch": "political",
      "path": "national_camp",
      "icon": "f-steel",
      "requires": [
        "pol_national_camp"
      ],
      "excludes": [
        "pol_national_camp_command"
      ],
      "modifiers": {
        "civOutput": 0.03
      },
      "text": "Approved chambers bargain collectively for steelmakers and supervise labour contracts."
    },
    {
      "id": "pol_national_camp_berlin",
      "name": "Send Envoys to Berlin",
      "days": 35,
      "x": 26,
      "y": 2,
      "branch": "political",
      "path": "national_camp",
      "icon": "f-handshake",
      "requiresAny": [
        "pol_national_camp_command",
        "pol_national_camp_corporations"
      ],
      "excludes": [
        "pol_national_camp_vistula"
      ],
      "modifiers": {
        "ppPerDay": 0.035
      },
      "text": "Warsaw seeks a border standstill and German supply guarantees in exchange for alignment."
    },
    {
      "id": "pol_national_camp_vistula",
      "name": "Draft a Vistula Charter",
      "days": 35,
      "x": 27,
      "y": 2,
      "branch": "political",
      "path": "national_camp",
      "icon": "f-map",
      "requiresAny": [
        "pol_national_camp_command",
        "pol_national_camp_corporations"
      ],
      "excludes": [
        "pol_national_camp_berlin"
      ],
      "modifiers": {
        "researchSpeed": 0.025
      },
      "text": "The directorate prepares a separate defence council around internal rail and river routes."
    },
    {
      "id": "pol_national_camp_german",
      "name": "Accede to the Berlin Pact",
      "days": 70,
      "x": 26,
      "y": 3,
      "branch": "diplomacy",
      "path": "national_camp",
      "icon": "f-handshake",
      "requires": [
        "pol_national_camp_berlin"
      ],
      "actions": [
        {
          "type": "faction_join",
          "target": "GER"
        }
      ],
      "text": "Warsaw puts its external frontier policy under the terms of the German alliance."
    },
    {
      "id": "pol_national_camp_regional",
      "name": "Found the Vistula League",
      "days": 70,
      "x": 27,
      "y": 3,
      "branch": "diplomacy",
      "path": "national_camp",
      "icon": "f-flag",
      "requires": [
        "pol_national_camp_vistula"
      ],
      "actions": [
        {
          "type": "faction_create",
          "name": "Vistula Defence League"
        }
      ],
      "text": "Warsaw establishes an independent regional alliance with its own general staff."
    },
    {
      "id": "pol_anticomintern_pact",
      "name": "Claim the Eastern Marches",
      "days": 35,
      "x": 26,
      "y": 4,
      "branch": "diplomacy",
      "path": "national_camp",
      "icon": "f-swords",
      "requires": [
        "pol_national_camp_german"
      ],
      "year": 1939,
      "modifiers": {
        "milOutput": 0.035
      },
      "actions": [
        {
          "type": "claim",
          "target": "SOV",
          "states": [
            "Minsk",
            "Kiev"
          ]
        }
      ],
      "text": "Poland demands the rollback of Soviet borders and prepares for the crusade in the East."
    },
    {
      "id": "pol_armed_neutrality_bloc",
      "name": "Armed Fortress Poland",
      "days": 35,
      "x": 27,
      "y": 4,
      "branch": "diplomacy",
      "path": "national_camp",
      "icon": "f-shield",
      "requires": [
        "pol_national_camp_regional"
      ],
      "year": 1939,
      "modifiers": {
        "stability": 0.04,
        "milOutput": 0.03
      },
      "text": "The Vistula League stands vigilant against both German and Soviet encroachments."
    },
    {
      "id": "pol_national_mobilization",
      "name": "National Mobilization Directorate",
      "days": 70,
      "x": 26,
      "y": 5,
      "branch": "political",
      "path": "national_camp",
      "icon": "f-fist",
      "requiresAny": [
        "pol_anticomintern_pact",
        "pol_armed_neutrality_bloc"
      ],
      "year": 1940,
      "modifiers": {
        "manpowerRate": 0.002,
        "trainingTime": -0.06
      },
      "text": "Every sector of Polish society is subordinated to the military directorate."
    },
    {
      "id": "pol_strike_congress",
      "name": "The Warsaw Strike Congress",
      "days": 35,
      "x": 28,
      "y": 0,
      "branch": "political",
      "path": "strike_congress",
      "icon": "f-star",
      "excludes": [
        "pol_sanacja_cabinet",
        "pol_front_morges",
        "pol_federal_delegates",
        "pol_national_camp",
        "pol_wt_january_coup"
      ],
      "reward": {
        "ideology": "communist",
        "spirit": {
          "id": "pol_strike_congress_spirit",
          "name": "Warsaw Strike Congress",
          "text": "Rail and mining workers meet in a joint council, taking over when the ruling coalition breaks.",
          "modifiers": {
            "civOutput": 0.035,
            "ppPerDay": 0.02
          }
        },
        "rename": {
          "name": "Polish People's Republic",
          "short": "Red Poland"
        }
      },
      "actions": [
        {
          "type": "event",
          "target": "self",
          "event": "pol_ev_strike_congress"
        }
      ],
      "text": "Rail and mining strikes produce a joint council that takes over when the ruling coalition fractures."
    },
    {
      "id": "pol_strike_congress_coal",
      "name": "Elect Silesian Pit Councils",
      "days": 35,
      "x": 28,
      "y": 1,
      "branch": "political",
      "path": "strike_congress",
      "icon": "f-mine",
      "requires": [
        "pol_strike_congress"
      ],
      "excludes": [
        "pol_strike_congress_housing"
      ],
      "modifiers": {
        "milOutput": 0.03
      },
      "text": "Silesian mine committees appoint production delegates to the Warsaw council."
    },
    {
      "id": "pol_strike_congress_housing",
      "name": "Create Tenants' Tribunals",
      "days": 35,
      "x": 29,
      "y": 1,
      "branch": "political",
      "path": "strike_congress",
      "icon": "f-house",
      "requires": [
        "pol_strike_congress"
      ],
      "excludes": [
        "pol_strike_congress_coal"
      ],
      "modifiers": {
        "stability": 0.03
      },
      "text": "Urban tenants secure elected boards to hear rent and eviction disputes."
    },
    {
      "id": "pol_strike_congress_east",
      "name": "Open the Eastern Rail Talks",
      "days": 35,
      "x": 28,
      "y": 2,
      "branch": "political",
      "path": "strike_congress",
      "icon": "f-rail",
      "requiresAny": [
        "pol_strike_congress_coal",
        "pol_strike_congress_housing"
      ],
      "excludes": [
        "pol_strike_congress_lodz"
      ],
      "modifiers": {
        "researchSpeed": 0.025
      },
      "text": "The strike cabinet approaches Moscow for railway supplies and a military convention."
    },
    {
      "id": "pol_strike_congress_lodz",
      "name": "Convene the Lodz Congress",
      "days": 35,
      "x": 29,
      "y": 2,
      "branch": "political",
      "path": "strike_congress",
      "icon": "f-handshake",
      "requiresAny": [
        "pol_strike_congress_coal",
        "pol_strike_congress_housing"
      ],
      "excludes": [
        "pol_strike_congress_east"
      ],
      "modifiers": {
        "ppPerDay": 0.035
      },
      "text": "Textile and railway unions draft a charter for an independent workers' alliance."
    },
    {
      "id": "pol_strike_congress_moscow",
      "name": "Join the Soviet Alliance",
      "days": 70,
      "x": 28,
      "y": 3,
      "branch": "diplomacy",
      "path": "strike_congress",
      "icon": "f-handshake",
      "requires": [
        "pol_strike_congress_east"
      ],
      "actions": [
        {
          "type": "faction_join",
          "target": "SOV"
        }
      ],
      "text": "The workers' government signs the military convention and accedes to Moscow's alliance."
    },
    {
      "id": "pol_strike_congress_free",
      "name": "Found the Lodz Labour Pact",
      "days": 70,
      "x": 29,
      "y": 3,
      "branch": "diplomacy",
      "path": "strike_congress",
      "icon": "f-flag",
      "requires": [
        "pol_strike_congress_lodz"
      ],
      "actions": [
        {
          "type": "faction_create",
          "name": "Lodz Labour Pact"
        }
      ],
      "text": "The congress launches a regional alliance centered on independent workers' councils."
    },
    {
      "id": "pol_red_army_cooperation",
      "name": "Red Army Advisory Mission",
      "days": 35,
      "x": 28,
      "y": 4,
      "branch": "political",
      "path": "strike_congress",
      "icon": "f-soldier",
      "requires": [
        "pol_strike_congress_moscow"
      ],
      "year": 1939,
      "modifiers": {
        "milOutput": 0.035
      },
      "reward": {
        "tech": [
          "doc_mass"
        ]
      },
      "text": "Soviet military advisors and Polish commissars integrate doctrinal manuals."
    },
    {
      "id": "pol_workers_militias",
      "name": "Trade Union Red Guards",
      "days": 35,
      "x": 29,
      "y": 4,
      "branch": "political",
      "path": "strike_congress",
      "icon": "f-rifle",
      "requires": [
        "pol_strike_congress_free"
      ],
      "year": 1939,
      "modifiers": {
        "manpowerRate": 0.0035,
        "trainingTime": -0.06
      },
      "text": "Trade unionists form disciplined volunteer Red Guards to defend factory gates."
    },
    {
      "id": "pol_socialist_commonwealth",
      "name": "Proletarian Republic",
      "days": 70,
      "x": 28,
      "y": 8,
      "branch": "political",
      "path": "strike_congress",
      "icon": "f-star",
      "requiresAny": [
        "pol_sc_peoples_war",
        "pol_sc_export"
      ],
      "year": 1941,
      "modifiers": {
        "stability": 0.04,
        "researchSpeed": 0.03
      },
      "reward": {
        "researchSlot": 1
      },
      "text": "The Polish People's Republic establishes universal education, health clinics and workers' control."
    },
    {
      "id": "pol_underground_state",
      "name": "The Underground State",
      "days": 35,
      "x": 30,
      "y": 2,
      "branch": "political",
      "year": 1939,
      "icon": "f-eye",
      "modifiers": {
        "ppPerDay": 0.035,
        "stability": 0.02
      },
      "text": "Civilian administrators and underground courts preserve the civil authority of the Republic under occupation.",
      "when": {
        "atWar": [
          "POL",
          "GER"
        ]
      }
    },
    {
      "id": "pol_underground_delegates",
      "name": "Government Delegation for Poland",
      "days": 35,
      "x": 30,
      "y": 3,
      "branch": "political",
      "requires": [
        "pol_underground_state"
      ],
      "year": 1940,
      "icon": "f-ballot",
      "modifiers": {
        "ppPerDay": 0.04,
        "stability": 0.03
      },
      "text": "The Government Delegation for Poland coordinates clandestine civil resistance across all occupied provinces."
    },
    {
      "id": "pol_home_army",
      "name": "Unify the Home Army",
      "days": 70,
      "x": 30,
      "y": 4,
      "branch": "military",
      "requires": [
        "pol_underground_delegates"
      ],
      "year": 1941,
      "icon": "f-soldier",
      "reward": {
        "spirit": {
          "id": "pol_ak_spirit",
          "name": "Armia Krajowa",
          "text": "Dispersed resistance units join as one Home Army, moving under a supreme commander beyond the country.",
          "modifiers": {
            "manpowerRate": 0.003,
            "milOutput": 0.035
          }
        }
      },
      "text": "Dispersed armed resistance units unite into the Armia Krajowa under the supreme commander in London."
    },
    {
      "id": "pol_kedyw_sabotage",
      "name": "Kedyw Diversionary Operations",
      "days": 35,
      "x": 30,
      "y": 5,
      "branch": "military",
      "requires": [
        "pol_home_army"
      ],
      "year": 1942,
      "icon": "f-swords",
      "modifiers": {
        "milOutput": 0.03,
        "stability": 0.02
      },
      "text": "The Directorate of Diversion blows up military supply trains and eliminates Gestapo commanders."
    },
    {
      "id": "pol_operation_tempest",
      "name": "Launch Operation Tempest",
      "days": 70,
      "x": 30,
      "y": 6,
      "branch": "military",
      "requires": [
        "pol_kedyw_sabotage"
      ],
      "year": 1943,
      "icon": "f-swords",
      "reward": {
        "spirit": {
          "id": "pol_burza_spirit",
          "name": "Operation Tempest",
          "text": "The country feels ready for a coordinated uprising, aiming to free territory before foreign troops arrive.",
          "modifiers": {
            "milOutput": 0.04,
            "stability": 0.03
          }
        }
      },
      "text": "Plan Burza orders a coordinated nationwide uprising to liberate territory before foreign troops arrive."
    },
    {
      "id": "pol_warsaw_rising",
      "name": "The Warsaw Uprising",
      "days": 70,
      "x": 30,
      "y": 7,
      "branch": "military",
      "requires": [
        "pol_operation_tempest"
      ],
      "year": 1944,
      "icon": "f-fort",
      "reward": {
        "spirit": {
          "id": "pol_warsaw_spirit",
          "name": "Warsaw Uprising",
          "text": "The capital stands up against overwhelming armor and artillery, holding its streets under strain.",
          "modifiers": {
            "stability": 0.04,
            "milOutput": 0.03
          }
        }
      },
      "text": "For sixty-three heroic days, the capital rises against overwhelming enemy armor and artillery."
    },
    {
      "id": "pol_sikorski_cabinet",
      "name": "Sikorski's Exile Cabinet",
      "days": 35,
      "x": 31,
      "y": 2,
      "branch": "political",
      "year": 1939,
      "icon": "f-flag",
      "modifiers": {
        "stability": 0.04,
        "ppPerDay": 0.035
      },
      "text": "General Sikorski forms a government in exile in Paris, ensuring international recognition and legitimacy.",
      "when": {
        "atWar": [
          "POL",
          "GER"
        ]
      }
    },
    {
      "id": "pol_relocate_to_london",
      "name": "Reconstitute in London",
      "days": 35,
      "x": 31,
      "y": 3,
      "branch": "political",
      "requires": [
        "pol_sikorski_cabinet"
      ],
      "year": 1940,
      "icon": "f-house",
      "modifiers": {
        "ppPerDay": 0.03,
        "researchSpeed": 0.025
      },
      "text": "Following the fall of France, the president and cabinet reconstitute their ministries in London.",
      "when": {
        "atWar": [
          "POL",
          "GER"
        ]
      }
    },
    {
      "id": "pol_anders_release",
      "name": "Release Eastern Exiles",
      "days": 35,
      "x": 31,
      "y": 4,
      "branch": "diplomacy",
      "requires": [
        "pol_relocate_to_london"
      ],
      "year": 1941,
      "icon": "f-handshake",
      "reward": {
        "spirit": {
          "id": "pol_anders_spirit",
          "name": "Anders Army Formation",
          "text": "Hundreds of thousands of soldiers and civilians leave the eastern camps and form an army together.",
          "modifiers": {}
        }
      },
      "actions": [
        {
          "type": "event",
          "target": "self",
          "event": "pol_ev_anders"
        }
      ],
      "text": "The Sikorski-Mayski agreement liberates hundreds of thousands of Polish soldiers and civilians from eastern camps."
    },
    {
      "id": "pol_polish_corps_west",
      "name": "2nd Polish Corps",
      "days": 70,
      "x": 31,
      "y": 5,
      "branch": "military",
      "requires": [
        "pol_anders_release"
      ],
      "year": 1942,
      "icon": "f-soldier",
      "reward": {
        "tech": [
          "inf_eq_2"
        ]
      },
      "text": "The 2nd Polish Corps marches through Iran and Palestine to fight with distinction in the Mediterranean theatre."
    },
    {
      "id": "pol_monte_cassino",
      "name": "Victory at Monte Cassino",
      "days": 70,
      "x": 31,
      "y": 6,
      "branch": "military",
      "requires": [
        "pol_polish_corps_west"
      ],
      "year": 1944,
      "icon": "f-flag",
      "reward": {
        "spirit": {
          "id": "pol_cassino_spirit",
          "name": "Monte Cassino Laurels",
          "text": "Polish soldiers hold the ruined mountain monastery, opening the way for the Allied advance.",
          "modifiers": {
            "stability": 0.045,
            "milOutput": 0.04
          }
        }
      },
      "text": "Polish soldiers capture the ruined mountain monastery, breaking the Gustav Line for the Allied advance on Rome.",
      "when": {
        "atWar": [
          "POL",
          "GER"
        ]
      }
    },
    {
      "id": "pol_postwar_frontiers",
      "name": "Defend Post-War Borders",
      "days": 70,
      "x": 31,
      "y": 7,
      "branch": "diplomacy",
      "requires": [
        "pol_monte_cassino"
      ],
      "year": 1944,
      "icon": "f-map",
      "modifiers": {
        "ppPerDay": 0.05,
        "stability": 0.03
      },
      "text": "Polish statesmen battle at conference tables to secure Poland's independence and sovereign frontiers."
    },
    {
      "id": "pol_polish_forces_abroad",
      "name": "Armed Forces in the West",
      "days": 35,
      "x": 32,
      "y": 6,
      "branch": "military",
      "requires": [
        "pol_relocate_to_london"
      ],
      "year": 1940,
      "icon": "f-soldier",
      "modifiers": {
        "trainingTime": -0.06
      },
      "reward": {
        "tech": [
          "doc_armour"
        ]
      },
      "text": "Polish soldiers reorganize in Scotland to form combat divisions equipped with modern Allied weapons."
    },
    {
      "id": "pol_maczek_armoured_division",
      "name": "1st Armoured Division",
      "days": 70,
      "x": 32,
      "y": 7,
      "branch": "military",
      "requires": [
        "pol_polish_forces_abroad"
      ],
      "year": 1942,
      "icon": "f-tank",
      "reward": {
        "tech": [
          "mt_2"
        ]
      },
      "text": "General Maczek's 1st Armoured Division is equipped with Shermans and Cromwells for the European invasion."
    },
    {
      "id": "pol_chambois_mace",
      "name": "Close the Falaise Gap",
      "days": 35,
      "x": 32,
      "y": 8,
      "branch": "military",
      "requires": [
        "pol_maczek_armoured_division"
      ],
      "year": 1944,
      "icon": "f-swords",
      "reward": {
        "spirit": {
          "id": "pol_falaise_spirit",
          "name": "Falaise Gap Seal",
          "text": "Polish tankers shut the gap, trapping thousands of retreating enemy troops.",
          "modifiers": {
            "milOutput": 0.04
          }
        }
      },
      "text": "On Hill 262 'The Mace', Polish tankers close the Falaise Gap and trap thousands of retreating enemy troops.",
      "when": {
        "atWar": [
          "POL",
          "GER"
        ]
      }
    },
    {
      "id": "pol_resurgent_poland",
      "name": "Poland Will Not Perish",
      "days": 70,
      "x": 33,
      "y": 8,
      "branch": "political",
      "requiresAny": [
        "pol_postwar_frontiers",
        "pol_chambois_mace",
        "pol_warsaw_rising"
      ],
      "year": 1945,
      "icon": "f-flag",
      "modifiers": {
        "stability": 0.05,
        "ppPerDay": 0.04,
        "researchSpeed": 0.03
      },
      "reward": {},
      "text": "From the ashes of world war, the sovereign Polish nation rises eternal and free."
    },
    {
      "id": "pol_rebuild_warsaw",
      "name": "Rebuilding the Capital",
      "days": 70,
      "x": 14,
      "y": 11,
      "branch": "economy",
      "icon": "f-factory",
      "requiresAny": [
        "pol_resurgent_poland",
        "pol_state_survival"
      ],
      "year": 1946,
      "modifiers": {
        "civBuild": 0.02,
        "stability": 0.01
      },
      "text": "Clearing millions of cubic meters of rubble from Warsaw allows urban reconstruction to begin along the Vistula."
    },
    {
      "id": "pol_central_industrial_district",
      "name": "Industrial Basin Restoration",
      "days": 70,
      "x": 14,
      "y": 12,
      "branch": "economy",
      "icon": "f-gears",
      "requires": [
        "pol_rebuild_warsaw"
      ],
      "year": 1947,
      "modifiers": {
        "civOutput": 0.02,
        "ppPerDay": 0.01
      },
      "text": "Silesian coal mines and southern metallurgical plants are repaired and integrated to fuel the national recovery."
    },
    {
      "id": "pol_recovered_territories",
      "name": "Integration of the Western Lands",
      "days": 70,
      "x": 14,
      "y": 13,
      "branch": "political",
      "icon": "f-flag",
      "requires": [
        "pol_central_industrial_district"
      ],
      "year": 1948,
      "modifiers": {
        "stability": 0.02,
        "popGrowth": 0.005
      },
      "text": "Millions of resettled citizens are integrated into the modernized agriculture and industry of the recovered western provinces."
    },
    {
      "id": "pol_army_reorganization",
      "name": "Armed Forces Consolidation",
      "days": 70,
      "x": 14,
      "y": 14,
      "branch": "army",
      "icon": "f-soldier",
      "requires": [
        "pol_recovered_territories"
      ],
      "year": 1949,
      "modifiers": {
        "milOutput": 0.02,
        "manpowerRate": 0.005
      },
      "text": "The postwar army standardizes rifle divisions and artillery regiments under unified staff doctrine."
    },
    {
      "id": "pol_sanacja_reconstruction",
      "name": "Postwar Reconstruction",
      "days": 70,
      "x": 16,
      "y": 11,
      "branch": "economy",
      "icon": "f-factory",
      "requiresAny": [
        "pol_state_survival",
        "pol_resurgent_poland"
      ],
      "year": 1946,
      "modifiers": {
        "ppPerDay": 0.01,
        "civOutput": 0.01
      },
      "text": "The technocratic cabinet rebuilds the ruined cities and rail lines of central Poland, and the old sanacja machine of ministries slowly learns to plan for peacetime again."
    },
    {
      "id": "pol_sanacja_security_pact",
      "name": "Western Security Arrangements",
      "days": 70,
      "x": 16,
      "y": 12,
      "branch": "diplomacy",
      "icon": "f-flag",
      "requires": [
        "pol_sanacja_reconstruction"
      ],
      "year": 1947,
      "modifiers": {
        "stability": 0.01
      },
      "text": "Warsaw seeks guarantees from its western neighbors against the eastern bloc, and the gendarmerie's old networks are folded into a new security council."
    },
    {
      "id": "pol_sanacja_constitution",
      "name": "Constitutional Assembly",
      "days": 70,
      "x": 16,
      "y": 13,
      "branch": "political",
      "icon": "f-scales",
      "requires": [
        "pol_sanacja_security_pact"
      ],
      "year": 1948,
      "modifiers": {
        "stability": 0.01,
        "ppPerDay": 0.01
      },
      "text": "The assembly at Warsaw drafts a new constitution for the free republic, and the technocrats settle the questions of the provinces, the cities and the countryside."
    },
    {
      "id": "pol_sanacja_welfare",
      "name": "Welfare System",
      "days": 70,
      "x": 16,
      "y": 14,
      "branch": "economy",
      "icon": "f-farm",
      "requires": [
        "pol_sanacja_constitution"
      ],
      "year": 1949,
      "modifiers": {
        "popGrowth": 0.005,
        "stability": 0.01
      },
      "text": "The ministries set up pensions, health care and housing for the workers, and the country's long division between rich and poor slowly closes."
    },
    {
      "id": "pol_front_morges_reform",
      "name": "Democratic Consolidation",
      "days": 70,
      "x": 21,
      "y": 11,
      "branch": "political",
      "icon": "f-flag",
      "requiresAny": [
        "pol_free_elections_mandate",
        "pol_resurgent_poland"
      ],
      "year": 1946,
      "modifiers": {
        "stability": 0.01
      },
      "text": "The left-center coalition passes a wave of reforms, and the provinces, which had feared another war of factions, settle into a calmer and more open government."
    },
    {
      "id": "pol_front_morges_social_laws",
      "name": "Social Legislation",
      "days": 70,
      "x": 21,
      "y": 12,
      "branch": "economy",
      "icon": "f-farm",
      "requires": [
        "pol_front_morges_reform"
      ],
      "year": 1948,
      "modifiers": {
        "popGrowth": 0.005,
        "stability": 0.01
      },
      "text": "The parliament passes laws on workers' rights, education and land, and the countryside begins to feel the fruit of the republic's new, more generous government."
    },
    {
      "id": "pol_front_morges_european_union",
      "name": "European Cooperation",
      "days": 70,
      "x": 21,
      "y": 13,
      "branch": "diplomacy",
      "icon": "f-flag",
      "requires": [
        "pol_front_morges_social_laws"
      ],
      "year": 1950,
      "modifiers": {
        "stability": 0.01
      },
      "text": "Warsaw takes the lead in a new European cooperation, and the customs, the railways and the ports of the republic are opened to the west in a wave of confidence."
    },
    {
      "id": "pol_intermarium_economy",
      "name": "Federal Economic Union",
      "days": 70,
      "x": 24,
      "y": 11,
      "branch": "economy",
      "path": "intermarium",
      "icon": "f-factory",
      "requiresAny": [
        "pol_intermarium_hegemony",
        "pol_resurgent_poland"
      ],
      "year": 1946,
      "modifiers": {
        "civOutput": 0.01,
        "ppPerDay": 0.01
      },
      "text": "The federal council sets a common currency and a common plan for the members, and the ports and the rail lines of the region begin to trade as one."
    },
    {
      "id": "pol_intermarium_defense",
      "name": "Regional Defense Force",
      "days": 70,
      "x": 24,
      "y": 12,
      "branch": "military",
      "path": "intermarium",
      "icon": "f-soldier",
      "requires": [
        "pol_intermarium_economy"
      ],
      "year": 1949,
      "modifiers": {
        "milOutput": 0.01,
        "milBuild": 0.01
      },
      "text": "The member states agree to a shared defense, and the border garrisons, which had been half-empty for so long, are refitted and given new orders."
    },
    {
      "id": "pol_intermarium_council",
      "name": "Common Council",
      "days": 70,
      "x": 24,
      "y": 13,
      "branch": "political",
      "path": "intermarium",
      "icon": "f-scales",
      "requires": [
        "pol_intermarium_defense"
      ],
      "year": 1953,
      "modifiers": {
        "stability": 0.01
      },
      "text": "The council at Kaunas becomes the heart of the region, and the disputes between the member states are settled by the old habit of negotiation rather than by the army."
    },
    {
      "id": "pol_national_camp_economy",
      "name": "National Industrial Policy",
      "days": 70,
      "x": 26,
      "y": 11,
      "branch": "economy",
      "path": "national_camp",
      "icon": "f-factory",
      "requiresAny": [
        "pol_national_mobilization",
        "pol_resurgent_poland"
      ],
      "year": 1946,
      "modifiers": {
        "civOutput": 0.01,
        "ppPerDay": 0.01
      },
      "text": "The national camps set up their own factories and their own banks, and the industry of the republic, which had been in the hands of a few, is taken into the hands of many."
    },
    {
      "id": "pol_national_camp_army",
      "name": "Army Modernization",
      "days": 70,
      "x": 26,
      "y": 12,
      "branch": "army",
      "path": "national_camp",
      "icon": "f-armor",
      "requires": [
        "pol_national_camp_economy"
      ],
      "year": 1948,
      "modifiers": {
        "milOutput": 0.01,
        "trainingTime": -0.01
      },
      "text": "The army takes up the new weapons and the new tactics, and the officers, trained in the old ways, are taught the lessons of the modern war."
    },
    {
      "id": "pol_national_camp_police",
      "name": "National Guard",
      "days": 70,
      "x": 26,
      "y": 13,
      "branch": "army",
      "path": "national_camp",
      "icon": "f-soldier",
      "requires": [
        "pol_national_camp_army"
      ],
      "year": 1951,
      "modifiers": {
        "milBuild": 0.01,
        "manpowerRate": 0.01
      },
      "text": "The local militias are raised into a national guard, and the streets, which had been full of danger, are kept calm by the new order of the state."
    },
    {
      "id": "pol_national_camp_constitution",
      "name": "National Constitution",
      "days": 70,
      "x": 26,
      "y": 14,
      "branch": "political",
      "path": "national_camp",
      "icon": "f-scales",
      "requires": [
        "pol_national_camp_police"
      ],
      "year": 1954,
      "modifiers": {
        "stability": 0.01
      },
      "text": "The national congress passes a constitution for the republic, and the old divisions between the regions are settled in a charter that promises order and prosperity."
    },
    {
      "id": "pol_strike_congress_labor",
      "name": "Labor Organization",
      "days": 70,
      "x": 28,
      "y": 11,
      "branch": "economy",
      "icon": "f-farm",
      "requiresAny": [
        "pol_socialist_commonwealth",
        "pol_resurgent_poland"
      ],
      "year": 1946,
      "modifiers": {
        "popGrowth": 0.005,
        "stability": 0.01
      },
      "text": "The workers' congresses take up the organization of the factories, and the unions, which had been in the hands of the old bosses, are taken into the hands of the workers."
    },
    {
      "id": "pol_strike_congress_unions",
      "name": "Union Congress",
      "days": 70,
      "x": 28,
      "y": 12,
      "branch": "political",
      "icon": "f-flag",
      "requires": [
        "pol_strike_congress_labor"
      ],
      "year": 1948,
      "modifiers": {
        "stability": 0.01
      },
      "text": "The union congress meets at Warsaw, and the agreements on wages, on the hours and on the conditions of work are signed by the representatives of the factories."
    },
    {
      "id": "pol_strike_congress_planning",
      "name": "Central Planning",
      "days": 70,
      "x": 28,
      "y": 13,
      "branch": "economy",
      "icon": "f-factory",
      "requires": [
        "pol_strike_congress_unions"
      ],
      "year": 1949,
      "modifiers": {
        "civOutput": 0.01,
        "ppPerDay": 0.01
      },
      "text": "The planning offices set a common plan for the factories, and the industry of the republic, which had been in the hands of many, is taken into the hands of the state."
    },
    {
      "id": "pol_strike_congress_culture",
      "name": "Cultural Policies",
      "days": 70,
      "x": 28,
      "y": 14,
      "branch": "political",
      "icon": "f-flag",
      "requires": [
        "pol_strike_congress_planning"
      ],
      "year": 1950,
      "modifiers": {
        "stability": 0.01
      },
      "text": "The congress sets up schools, libraries and the arts, and the country, which had been divided by the war, finds a common language of work and of hope."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_fm_preventive_war",
      "name": "Propose a Preventive War",
      "x": 19,
      "y": 6,
      "year": 1937,
      "path": "front_morges",
      "icon": "f-swords",
      "requires": [
        "pol_western_staff"
      ],
      "actions": [
        {
          "type": "event",
          "target": "FRA",
          "event": "pol_ev_preventive_war"
        }
      ],
      "text": "Warsaw asks Paris to march now, while the German army is still half-built. If France says no, Poland must decide alone."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_fm_czech_staff",
      "name": "Joint Staff with Prague",
      "x": 21,
      "y": 5,
      "year": 1938,
      "path": "front_morges",
      "icon": "f-handshake",
      "requires": [
        "pol_czech_friendship_treaty"
      ],
      "modifiers": {
        "milOutput": 0.03
      },
      "actions": [
        {
          "type": "faction_invite",
          "target": "CZE"
        }
      ],
      "text": "Polish and Czechoslovak officers plan one defence of the Carpathians and the Moravian gate."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_fm_warsaw_prague_front",
      "name": "Found the Warsaw-Prague Front",
      "x": 22,
      "y": 5,
      "year": 1938,
      "path": "front_morges",
      "icon": "f-shield",
      "requires": [
        "pol_prut_shipping_protocol"
      ],
      "actions": [
        {
          "type": "faction_create",
          "name": "Warsaw-Prague Front"
        },
        {
          "type": "faction_invite",
          "target": "CZE"
        },
        {
          "type": "faction_invite",
          "target": "ROM"
        }
      ],
      "text": "Without waiting for Paris, the democracies between Germany and Russia found a front of their own."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_fm_stand_by_prague",
      "name": "Stand by Prague",
      "x": 22,
      "y": 6,
      "path": "front_morges",
      "icon": "f-swords",
      "requiresAny": [
        "pol_fm_czech_staff",
        "pol_fm_warsaw_prague_front"
      ],
      "when": {
        "atWar": [
          "GER",
          "CZE"
        ]
      },
      "modifiers": {
        "stability": 0.03
      },
      "actions": [
        {
          "type": "war",
          "target": "GER",
          "support": "CZE"
        }
      ],
      "text": "Germany has attacked Czechoslovakia. The Sejm votes to keep its word: Polish divisions cross into Silesia. (Only while Germany and Czechoslovakia are at war.)"
    },
    {
      "days": 35,
      "branch": "political",
      "id": "pol_fm_east_prussia",
      "name": "The East Prussian Question",
      "x": 20,
      "y": 7,
      "year": 1939,
      "path": "front_morges",
      "icon": "f-map",
      "requires": [
        "pol_democratic_bastion"
      ],
      "modifiers": {
        "milOutput": 0.04
      },
      "actions": [
        {
          "type": "claim",
          "target": "GER",
          "states": [
            "Ermland-Masuren",
            "Königsberg"
          ]
        }
      ],
      "text": "The government tells the world that an armed German exclave on Poland's coast cannot outlast the next war."
    },
    {
      "days": 35,
      "branch": "political",
      "id": "pol_fm_kwiatkowski_plan",
      "name": "The Kwiatkowski Plan",
      "x": 19,
      "y": 8,
      "year": 1939,
      "path": "front_morges",
      "icon": "f-factory",
      "requires": [
        "pol_democratic_bastion"
      ],
      "reward": {
        "civ": 2
      },
      "modifiers": {
        "civBuild": 0.04
      },
      "text": "A fifteen-year plan, voted in the open, moves industry, roads and schools east of the Vistula."
    },
    {
      "days": 70,
      "branch": "political",
      "id": "pol_fm_eastern_pillar",
      "name": "Pillar of the East",
      "x": 21,
      "y": 9,
      "year": 1941,
      "path": "front_morges",
      "icon": "f-star",
      "requires": [
        "pol_free_elections_mandate"
      ],
      "reward": {
        "spirit": {
          "id": "pol_fm_pillar_spirit",
          "name": "Pillar of the East",
          "text": "A free Poland is the anchor that the small democracies of the east tie themselves to.",
          "modifiers": {
            "milOutput": 0.05,
            "stability": 0.04
          }
        }
      },
      "actions": [
        {
          "type": "faction_invite",
          "target": "LIT"
        },
        {
          "type": "faction_invite",
          "target": "LAT"
        },
        {
          "type": "faction_invite",
          "target": "EST"
        }
      ],
      "text": "Free elections in wartime make Warsaw the capital that every small democracy between the seas looks to."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_int_northern_wing",
      "name": "Invite the Baltic States",
      "x": 23,
      "y": 6,
      "year": 1938,
      "path": "intermarium",
      "icon": "f-handshake",
      "requires": [
        "pol_riga_delegation"
      ],
      "actions": [
        {
          "type": "faction_invite",
          "target": "LAT"
        },
        {
          "type": "faction_invite",
          "target": "EST"
        },
        {
          "type": "faction_invite",
          "target": "FIN"
        }
      ],
      "text": "Envoys carry the same offer to Riga, Tallinn and Helsinki: one vote each, one shield for all."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_int_southern_wing",
      "name": "Invite the Danube States",
      "x": 25,
      "y": 6,
      "year": 1938,
      "path": "intermarium",
      "icon": "f-handshake",
      "requiresAny": [
        "pol_baltic_black_sea",
        "pol_intermarium_treaty"
      ],
      "actions": [
        {
          "type": "faction_invite",
          "target": "ROM"
        },
        {
          "type": "faction_invite",
          "target": "HUN"
        },
        {
          "type": "faction_invite",
          "target": "CZE"
        }
      ],
      "text": "The federation looks south: Bucharest, Budapest and Prague are asked to close the gap between the Baltic and the Black Sea."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_int_lublin_union",
      "name": "Renew the Union of Lublin",
      "x": 24,
      "y": 6,
      "year": 1938,
      "path": "intermarium",
      "icon": "f-crown",
      "requiresAny": [
        "pol_kaunas_accord",
        "pol_intermarium_treaty"
      ],
      "actions": [
        {
          "type": "event",
          "target": "LIT",
          "event": "pol_ev_lublin_union"
        }
      ],
      "text": "Warsaw proposes to Kaunas what their crowns agreed in 1569: two nations, one commonwealth."
    },
    {
      "days": 35,
      "branch": "political",
      "id": "pol_int_prometheism",
      "name": "Revive Prometheism",
      "x": 23,
      "y": 7,
      "year": 1938,
      "path": "intermarium",
      "icon": "f-eye",
      "requires": [
        "pol_int_northern_wing"
      ],
      "modifiers": {
        "ppPerDay": 0.03
      },
      "actions": [
        {
          "type": "claim",
          "target": "SOV",
          "states": [
            "Minsk",
            "Vitebsk",
            "Bobruysk",
            "Zhytomyr",
            "Kiev",
            "Vinnytsia",
            "Proskuriv"
          ]
        }
      ],
      "text": "The old Promethean network is funded again: exiles from Belarus and Ukraine are promised free states beside the federation."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_int_eastern_opportunity",
      "name": "The Eastern Opportunity",
      "x": 25,
      "y": 7,
      "path": "intermarium",
      "icon": "f-swords",
      "requires": [
        "pol_int_prometheism"
      ],
      "when": {
        "atWar": [
          "GER",
          "SOV"
        ]
      },
      "actions": [
        {
          "type": "war",
          "target": "SOV"
        }
      ],
      "text": "Russia is fighting for its life in the west. The federation marches for Minsk and Kiev. (Only while Germany and the Soviet Union are at war.)"
    },
    {
      "days": 35,
      "branch": "political",
      "id": "pol_int_federal_army",
      "name": "The Federal Army",
      "x": 25,
      "y": 9,
      "year": 1940,
      "path": "intermarium",
      "icon": "f-soldier",
      "requires": [
        "pol_restore_monarchy"
      ],
      "modifiers": {
        "manpowerRate": 0.0035,
        "milOutput": 0.04
      },
      "text": "Every member sends a contingent to one army under one flag, with orders printed in five languages."
    },
    {
      "days": 70,
      "branch": "political",
      "id": "pol_int_full_union",
      "name": "Crown of the Commonwealth",
      "x": 25,
      "y": 10,
      "year": 1941,
      "path": "intermarium",
      "icon": "f-crown",
      "requires": [
        "pol_int_lublin_union",
        "pol_intermarium_hegemony"
      ],
      "actions": [
        {
          "type": "event",
          "target": "LIT",
          "event": "pol_ev_full_union"
        }
      ],
      "text": "The king asks Kaunas to finish the union: one parliament, one army, one crown."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_nc_teschen_ultimatum",
      "name": "Ultimatum to Prague",
      "x": 27,
      "y": 5,
      "year": 1938,
      "path": "national_camp",
      "icon": "f-speech",
      "requiresAny": [
        "pol_national_camp_berlin",
        "pol_national_camp_vistula"
      ],
      "actions": [
        {
          "type": "event",
          "target": "CZE",
          "event": "pol_ev_teschen_demand"
        }
      ],
      "text": "Warsaw gives Prague a day to hand over Teschen and its Polish miners."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_nc_kaunas_ultimatum",
      "name": "Ultimatum to Kaunas",
      "x": 27,
      "y": 6,
      "year": 1938,
      "path": "national_camp",
      "icon": "f-speech",
      "requires": [
        "pol_nc_teschen_ultimatum"
      ],
      "actions": [
        {
          "type": "event",
          "target": "LIT",
          "event": "pol_ev_kaunas_demand"
        }
      ],
      "text": "Troops gather on the Lithuanian border. Kaunas must accept Warsaw's protection, or face it."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_nc_colonies",
      "name": "Colonies for Poland",
      "x": 27,
      "y": 7,
      "year": 1938,
      "path": "national_camp",
      "icon": "f-ship",
      "requires": [
        "pol_nc_teschen_ultimatum"
      ],
      "modifiers": {
        "ppPerDay": 0.03
      },
      "actions": [
        {
          "type": "event",
          "target": "FRA",
          "event": "pol_ev_madagascar"
        }
      ],
      "text": "The Maritime and Colonial League has a million members and one demand: a colony. Warsaw asks Paris for Madagascar."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_nc_march_east",
      "name": "March on Kiev",
      "x": 26,
      "y": 6,
      "path": "national_camp",
      "icon": "f-swords",
      "requires": [
        "pol_anticomintern_pact"
      ],
      "when": {
        "atWar": [
          "GER",
          "SOV"
        ]
      },
      "actions": [
        {
          "type": "war",
          "target": "SOV",
          "support": "GER"
        }
      ],
      "text": "Germany is at war with Russia. The National Camp joins the crusade for the eastern marches. (Only while Germany and the Soviet Union are at war.)"
    },
    {
      "days": 35,
      "branch": "political",
      "id": "pol_nc_eastern_settlement",
      "name": "Settle the Eastern Marches",
      "x": 26,
      "y": 7,
      "path": "national_camp",
      "icon": "f-rifle",
      "requires": [
        "pol_nc_march_east"
      ],
      "reward": {
        "mil": 1
      },
      "modifiers": {
        "manpowerRate": 0.0035
      },
      "text": "Veterans are promised land in the east in return for twenty years in the reserve."
    },
    {
      "days": 35,
      "branch": "political",
      "id": "pol_nc_prussian_claim",
      "name": "Reclaim Prussia and Silesia",
      "x": 27,
      "y": 8,
      "year": 1939,
      "path": "national_camp",
      "icon": "f-map",
      "requires": [
        "pol_armed_neutrality_bloc"
      ],
      "modifiers": {
        "milOutput": 0.04
      },
      "actions": [
        {
          "type": "claim",
          "target": "GER",
          "states": [
            "Ermland-Masuren",
            "Königsberg",
            "Upper Silesia"
          ]
        }
      ],
      "text": "The Vistula League turns on its western neighbour: East Prussia and Upper Silesia are declared Polish land."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_nc_knife_west",
      "name": "Strike While Berlin Looks West",
      "x": 27,
      "y": 9,
      "path": "national_camp",
      "icon": "f-swords",
      "requires": [
        "pol_nc_prussian_claim"
      ],
      "when": {
        "atWar": [
          "GER",
          "FRA"
        ]
      },
      "actions": [
        {
          "type": "war",
          "target": "GER"
        }
      ],
      "text": "The German army is in France. The Polish army is on the Oder. (Only while Germany and France are at war.)"
    },
    {
      "days": 70,
      "branch": "political",
      "id": "pol_nc_great_power",
      "name": "Great Power Poland",
      "x": 26,
      "y": 10,
      "year": 1941,
      "path": "national_camp",
      "icon": "f-star",
      "requiresAny": [
        "pol_nc_eastern_settlement",
        "pol_nc_knife_west"
      ],
      "reward": {
        "rename": {
          "name": "Greater Polish State",
          "short": "Greater Poland"
        },
        "spirit": {
          "id": "pol_nc_great_power_spirit",
          "name": "Great Power Poland",
          "text": "Mocarstwowa Polska: the regime promises an empire, and the country is drilled to deliver it.",
          "modifiers": {
            "milOutput": 0.05,
            "manpowerRate": 0.004,
            "stability": -0.02
          }
        }
      },
      "text": "The directorate proclaims a Greater Poland from the Baltic to the Black Sea."
    },
    {
      "days": 35,
      "branch": "political",
      "id": "pol_sc_red_corridor",
      "name": "Let the Red Army Through",
      "x": 28,
      "y": 5,
      "year": 1939,
      "path": "strike_congress",
      "icon": "f-rail",
      "requires": [
        "pol_red_army_cooperation"
      ],
      "reward": {
        "mil": 1
      },
      "modifiers": {
        "milOutput": 0.04
      },
      "text": "The question that wrecked every pre-war pact is settled: Soviet divisions may cross Poland to reach Germany."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_sc_peoples_war",
      "name": "The War Against Fascism",
      "x": 28,
      "y": 6,
      "year": 1939,
      "path": "strike_congress",
      "icon": "f-swords",
      "requires": [
        "pol_sc_red_corridor"
      ],
      "actions": [
        {
          "type": "claim",
          "target": "GER",
          "states": [
            "Upper Silesia",
            "Ermland-Masuren",
            "Königsberg"
          ]
        },
        {
          "type": "war",
          "target": "GER"
        }
      ],
      "text": "The workers' state does not wait to be attacked. With Soviet tanks behind them, Polish divisions cross into Silesia."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "id": "pol_sc_export",
      "name": "Export the Councils",
      "x": 29,
      "y": 5,
      "year": 1938,
      "path": "strike_congress",
      "icon": "f-fist",
      "requires": [
        "pol_workers_militias"
      ],
      "actions": [
        {
          "type": "event",
          "target": "LIT",
          "event": "pol_ev_councils_lit"
        },
        {
          "type": "event",
          "target": "LAT",
          "event": "pol_ev_councils_lat"
        },
        {
          "type": "event",
          "target": "EST",
          "event": "pol_ev_councils_est"
        }
      ],
      "text": "Couriers carry money, leaflets and printing presses to the Baltic ports. The councils of Warsaw call on Kaunas, Riga and Tallinn to follow."
    },
    {
      "days": 35,
      "branch": "political",
      "id": "pol_sc_land_reform",
      "name": "Land to the Peasants",
      "x": 29,
      "y": 6,
      "year": 1939,
      "path": "strike_congress",
      "icon": "f-house",
      "requires": [
        "pol_sc_export"
      ],
      "modifiers": {
        "stability": 0.04,
        "ppPerDay": 0.03
      },
      "reward": {
        "infra": 1
      },
      "text": "Village councils break up the great estates and share the land, without Moscow's collective farms."
    },
    {
      "days": 35,
      "branch": "political",
      "id": "pol_sc_council_army",
      "name": "The Council Army",
      "x": 29,
      "y": 7,
      "year": 1940,
      "path": "strike_congress",
      "icon": "f-soldier",
      "requiresAny": [
        "pol_sc_land_reform",
        "pol_sc_peoples_war"
      ],
      "modifiers": {
        "manpowerRate": 0.004,
        "trainingTime": -0.06
      },
      "text": "Factory militias become regular divisions; officers are elected, and the best of them are kept."
    },
    {
      "days": 35,
      "branch": "political",
      "path": "winter_throne",
      "id": "pol_wt_january_coup",
      "name": "The January Coup",
      "x": 35,
      "y": 0,
      "excludes": [
        "pol_sanacja_cabinet",
        "pol_front_morges",
        "pol_federal_delegates",
        "pol_national_camp",
        "pol_strike_congress"
      ],
      "icon": "f-swords",
      "reward": {
        "ideology": "fascist"
      },
      "actions": [
        {
          "type": "event",
          "target": "self",
          "event": "pol_ev_wt_coup"
        }
      ],
      "text": "In a blizzard that closes every road out of Warsaw, the Wilno district's cavalry rides into the capital. By morning Marshal Kazimierz Zima rules Poland."
    },
    {
      "days": 35,
      "branch": "political",
      "path": "winter_throne",
      "id": "pol_wt_ski_legions",
      "name": "Raise the Ski Legions",
      "x": 34,
      "y": 1,
      "requires": [
        "pol_wt_january_coup"
      ],
      "icon": "f-rifle",
      "modifiers": {
        "milOutput": 0.035,
        "trainingTime": -0.05
      },
      "text": "Every highland and forest village sends its best skiers. White-clad battalions train to move where no truck can."
    },
    {
      "days": 35,
      "branch": "political",
      "path": "winter_throne",
      "id": "pol_wt_wolves_of_wilno",
      "name": "The Wolves of Wilno",
      "x": 36,
      "y": 1,
      "requires": [
        "pol_wt_january_coup"
      ],
      "icon": "f-eye",
      "reward": {
        "spirit": {
          "id": "pol_wt_wolves_spirit",
          "name": "The Wolves of Wilno",
          "text": "The officers who made the coup run the army, the police and the press, and answer only to the Regent.",
          "modifiers": {
            "manpowerRate": 0.0035,
            "stability": -0.02
          }
        }
      },
      "text": "Zima's frontier officers call themselves the Wolves. They swear an oath to the throne, not to any man who sits on it."
    },
    {
      "days": 35,
      "branch": "political",
      "path": "winter_throne",
      "id": "pol_wt_proclaim",
      "name": "Proclaim the Winter Throne",
      "x": 35,
      "y": 2,
      "requiresAny": [
        "pol_wt_ski_legions",
        "pol_wt_wolves_of_wilno"
      ],
      "icon": "f-crown",
      "reward": {
        "rename": {
          "name": "Winter Throne of Poland",
          "short": "Winterpoland"
        },
        "color": "#e8ecf1",
        "flag": "winter_throne",
        "spirit": {
          "id": "pol_wt_empty_throne",
          "name": "The Empty Throne",
          "text": "A throne stands empty in the Royal Castle, kept for a king who will be crowned on the Baltic shore. Until then, the Regent rules.",
          "modifiers": {
            "stability": 0.04,
            "ppPerDay": 0.04
          }
        }
      },
      "actions": [
        {
          "type": "event",
          "target": "self",
          "event": "pol_ev_wt_throne"
        }
      ],
      "text": "The red of the old flag is struck off. Poland becomes the Winter Throne: white banners, white uniforms, and a throne that waits for the north."
    },
    {
      "days": 35,
      "branch": "political",
      "path": "winter_throne",
      "id": "pol_wt_frozen_marsh",
      "name": "Frozen Marsh Doctrine",
      "x": 34,
      "y": 3,
      "year": 1937,
      "requires": [
        "pol_wt_proclaim"
      ],
      "icon": "f-map",
      "reward": {
        "mil": 1
      },
      "modifiers": {
        "milOutput": 0.04
      },
      "text": "The staff studies 1812 and 1920: the northern marshes stop every army in summer, and carry every army in January."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "path": "winter_throne",
      "id": "pol_wt_amber_coast",
      "name": "Claim the Amber Coast",
      "x": 36,
      "y": 3,
      "year": 1937,
      "requires": [
        "pol_wt_proclaim"
      ],
      "icon": "f-flag",
      "actions": [
        {
          "type": "claim",
          "target": "LIT"
        },
        {
          "type": "claim",
          "target": "LAT"
        },
        {
          "type": "claim",
          "target": "EST"
        },
        {
          "type": "claim",
          "target": "GER",
          "states": [
            "Königsberg",
            "Ermland-Masuren"
          ]
        }
      ],
      "text": "The Regent names the throne's inheritance: every shore from Königsberg to the Gulf of Finland, where the amber washes up."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "path": "winter_throne",
      "id": "pol_wt_first_snow",
      "name": "The First Snow: Kaunas",
      "x": 35,
      "y": 4,
      "year": 1937,
      "requires": [
        "pol_wt_frozen_marsh",
        "pol_wt_amber_coast"
      ],
      "icon": "f-speech",
      "actions": [
        {
          "type": "event",
          "target": "LIT",
          "event": "pol_ev_wt_kaunas"
        }
      ],
      "text": "On the night of the first snow, Warsaw sends Kaunas one sentence: kneel to the Winter Throne, or meet it."
    },
    {
      "days": 35,
      "branch": "political",
      "path": "winter_throne",
      "id": "pol_wt_icebreakers",
      "name": "Icebreaker Flotilla",
      "x": 34,
      "y": 5,
      "year": 1938,
      "requires": [
        "pol_wt_first_snow"
      ],
      "icon": "f-anchor",
      "reward": {
        "infra": 1
      },
      "modifiers": {
        "civOutput": 0.03
      },
      "text": "Gdynia builds icebreakers so that the throne's ships can sail when the Baltic freezes and everyone else's cannot."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "path": "winter_throne",
      "id": "pol_wt_second_snow",
      "name": "The Second Snow: Riga",
      "x": 35,
      "y": 5,
      "year": 1938,
      "requires": [
        "pol_wt_first_snow"
      ],
      "icon": "f-swords",
      "actions": [
        {
          "type": "war",
          "target": "LAT"
        }
      ],
      "text": "The ski legions cross the frozen Daugava at dawn. Riga is the city where the throne's king is to be crowned."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "path": "winter_throne",
      "id": "pol_wt_white_pact",
      "name": "The White Pact",
      "x": 36,
      "y": 5,
      "year": 1938,
      "requires": [
        "pol_wt_first_snow"
      ],
      "icon": "f-handshake",
      "actions": [
        {
          "type": "faction_create",
          "name": "White Pact"
        },
        {
          "type": "faction_invite",
          "target": "FIN"
        }
      ],
      "text": "The Regent offers Helsinki an alliance of the snow countries: a front against Moscow that no summer army can break."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "path": "winter_throne",
      "id": "pol_wt_third_snow",
      "name": "The Third Snow: Tallinn",
      "x": 35,
      "y": 6,
      "year": 1938,
      "requires": [
        "pol_wt_second_snow"
      ],
      "icon": "f-swords",
      "actions": [
        {
          "type": "war",
          "target": "EST"
        }
      ],
      "text": "The last of the Baltic capitals. The legions march north along the frozen coast to the Gulf of Finland."
    },
    {
      "days": 35,
      "branch": "diplomacy",
      "path": "winter_throne",
      "id": "pol_wt_fourth_snow",
      "name": "The Fourth Snow: Königsberg",
      "x": 36,
      "y": 7,
      "year": 1939,
      "requires": [
        "pol_wt_third_snow"
      ],
      "icon": "f-speech",
      "actions": [
        {
          "type": "event",
          "target": "GER",
          "event": "pol_ev_wt_konigsberg"
        }
      ],
      "text": "Only East Prussia stands between the throne and an unbroken coast. Warsaw asks Berlin for it, once."
    },
    {
      "days": 35,
      "branch": "political",
      "path": "winter_throne",
      "id": "pol_wt_long_winter",
      "name": "The Long Winter",
      "x": 34,
      "y": 7,
      "year": 1939,
      "requires": [
        "pol_wt_third_snow"
      ],
      "icon": "f-shield",
      "modifiers": {
        "manpowerRate": 0.004,
        "trainingTime": -0.06
      },
      "text": "Every man between seventeen and fifty learns to ski, shoot and sleep in the snow."
    },
    {
      "days": 70,
      "branch": "political",
      "path": "winter_throne",
      "id": "pol_wt_crowned_in_riga",
      "name": "Crowned in Riga",
      "x": 35,
      "y": 8,
      "year": 1940,
      "requiresAny": [
        "pol_wt_fourth_snow",
        "pol_wt_long_winter"
      ],
      "icon": "f-crown",
      "reward": {
        "rename": {
          "name": "Winter Empire of the North",
          "short": "Winter Empire"
        },
        "spirit": {
          "id": "pol_wt_crowned_spirit",
          "name": "The Throne Is Filled",
          "text": "Crowned in Riga cathedral in the snow, the king of the north rules from Königsberg to Tallinn.",
          "modifiers": {
            "milOutput": 0.05,
            "stability": 0.04
          }
        }
      },
      "actions": [
        {
          "type": "event",
          "target": "self",
          "event": "pol_ev_wt_crowned"
        }
      ],
      "text": "On midwinter's day, in Riga cathedral, the empty throne finally gets its king."
    }
  ]
};
