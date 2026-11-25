// 1936 starting national spirits (Inkling); balance-tuned (FRA construction, ITA manpower/output, USA construction)
module.exports = {
 "GER": [
  {
   "id": "ger_four_year_plan",
   "name": "Four-Year Plan",
   "modifiers": {
    "milOutput": 0.2,
    "stability": -0.05
   },
   "text": "Goering's plan gives armaments and raw materials priority over everything else."
  },
  {
   "id": "ger_planned_economy",
   "name": "Planned Economy",
   "modifiers": {
    "civOutput": 0.12,
    "stability": -0.08,
    "researchSpeed": 0.08
   },
   "text": "State planning steers industry toward a war footing and toward secrecy."
  }
 ],
 "SOV": [
  {
   "id": "sov_five_year_plan",
   "name": "Five-Year Plan",
   "modifiers": {
    "civOutput": 0.15,
    "milOutput": 0.12,
    "ppPerDay": 0.03
   },
   "text": "Industrialization runs ahead of the plan while purges drain experienced staff."
  },
  {
   "id": "sov_purged_factories",
   "name": "Purged Factories",
   "modifiers": {
    "stability": -0.12,
    "researchSpeed": -0.06
   },
   "text": "Arrests of engineers and officials breed fear and weaken the science base."
  }
 ],
 "ENG": [
  {
   "id": "eng_empire_facade",
   "name": "Empire Facade",
   "modifiers": {
    "civOutput": 0.1,
    "stability": 0.05,
    "researchSpeed": 0.08
   },
   "text": "The empire and a tired nation keep negotiating while crisis looms ahead."
  },
  {
   "id": "eng_pacifist_mood",
   "name": "Pacifist Mood",
   "modifiers": {
    "stability": 0.05,
    "ppPerDay": -0.03
   },
   "text": "Public dread of another slaughter holds down war preparations."
  }
 ],
 "FRA": [
  {
   "id": "fra_parliamentary_paralysis",
   "name": "Parliamentary Paralysis",
   "modifiers": {
    "stability": -0.12,
    "ppPerDay": -0.03,
    "civBuild": -0.25
   },
   "text": "Fragmented coalition parliaments chase headlines instead of defense. Cabinets fall before contracts are signed."
  },
  {
   "id": "fra_war_weariness",
   "name": "War Weariness",
   "modifiers": {
    "stability": -0.08,
    "milOutput": -0.1
   },
   "text": "Veterans' fatigue and humiliation leave the army feeling hollowed out."
  }
 ],
 "ITA": [
  {
   "id": "ita_imperial_expansion",
   "name": "Imperial Expansion",
   "modifiers": {
    "milOutput": 0.12,
    "stability": -0.06
   },
   "text": "The conquest of Ethiopia promises glory but strains public coffers."
  },
  {
   "id": "ita_conscript_strain",
   "name": "Conscript Strain",
   "modifiers": {
    "manpowerRate": 0.01,
    "civOutput": -0.1,
    "stability": -0.06
   },
   "text": "Costly mass conscription drains small manufacturers and peasants."
  }
 ],
 "JAP": [
  {
   "id": "jap_army_navy_rivalry",
   "name": "Army-Navy Rivalry",
   "modifiers": {
    "milOutput": 0.15,
    "stability": -0.08
   },
   "text": "Army and navy scramble to out-debate each other's budgets and strategy."
  },
  {
   "id": "jap_autarkic_drive",
   "name": "Autarkic Drive",
   "modifiers": {
    "civOutput": 0.1,
    "manpowerRate": 0.04,
    "researchSpeed": 0.06
   },
   "text": "The country races to secure strategic raw materials behind borders."
  }
 ],
 "USA": [
  {
   "id": "great_depression",
   "name": "Great Depression",
   "modifiers": {
    "civOutput": -0.3,
    "stability": -0.1,
    "civBuild": -0.3
   }
  }
 ],
 "POL": [
  {
   "id": "pol_sanacja",
   "name": "Sanacja",
   "modifiers": {
    "stability": -0.08,
    "ppPerDay": 0.03
   },
   "text": "The post-coup regime reorganises the state but keeps elites tense."
  },
  {
   "id": "pol_military_staff",
   "name": "Military Staff",
   "modifiers": {
    "milOutput": 0.15,
    "stability": -0.08
   },
   "text": "A professional officer class quietly shapes ministers and cabinet decisions."
  }
 ],
 "CHI": [
  {
   "id": "chi_warlord_conflict",
   "name": "Warlord Conflict",
   "modifiers": {
    "stability": -0.14,
    "milOutput": 0.1
   },
   "text": "Regional military strongmen wage open war for prestige and territory."
  },
  {
   "id": "chi_uneven_armies",
   "name": "Uneven Armies",
   "modifiers": {
    "manpowerRate": 0.05,
    "stability": -0.08,
    "civOutput": -0.1
   },
   "text": "Equipment and doctrine vary from province to province."
  }
 ],
 "SPR": [
  {
   "id": "spr_civil_war_shadow",
   "name": "Civil War Shadow",
   "modifiers": {
    "stability": -0.12,
    "milOutput": 0.1
   },
   "text": "The junta consolidates while the country drifts toward civil conflict."
  },
  {
   "id": "spr_industrial_strain",
   "name": "Industrial Strain",
   "modifiers": {
    "civOutput": -0.1,
    "stability": -0.08
   },
   "text": "Military expenditure strains the fragile defense-industrial economy."
  }
 ],
 "CZE": [
  {
   "id": "cze_revival",
   "name": "Economic Revival",
   "modifiers": {
    "civOutput": 0.15,
    "stability": 0.04
   },
   "text": "Recovery after crisis gives the parliament and economy a sweeter middle ground."
  }
 ],
 "HUN": [
  {
   "id": "hun_revisionist_dream",
   "name": "Revisionist Dream",
   "modifiers": {
    "milOutput": 0.16,
    "stability": -0.1
   },
   "text": "A small country with an empty treasury schemes for territorial recovery."
  },
  {
   "id": "hun_hunger_economy",
   "name": "Hunger Economy",
   "modifiers": {
    "civOutput": -0.1,
    "stability": -0.06
   },
   "text": "Widespread land shortage and poverty keep the country tight and bitter."
  }
 ],
 "ROM": [
  {
   "id": "rom_oriental_ambition",
   "name": "Eastern Ambition",
   "modifiers": {
    "milOutput": 0.15,
    "stability": -0.08
   },
   "text": "The kingdom schemes for a larger share of its historic frontiers."
  },
  {
   "id": "rom_agrarian_debt",
   "name": "Agrarian Debt",
   "modifiers": {
    "civOutput": -0.1,
    "stability": -0.06
   },
   "text": "Terraced landholdings and a thin agrarian tax base constrain investment."
  }
 ],
 "YUG": [
  {
   "id": "yug_coalition_jitters",
   "name": "Coalition Jitters",
   "modifiers": {
    "stability": -0.11,
    "ppPerDay": -0.03
   },
   "text": "Nationalist parties quarrel over the future of the multi-ethnic state."
  },
  {
   "id": "yug_land_unrest",
   "name": "Land Unrest",
   "modifiers": {
    "manpowerRate": 0.04,
    "stability": -0.06,
    "civOutput": -0.06
   },
   "text": "The agrarian population frets about redistribution after the peace settlement."
  }
 ],
 "TUR": [
  {
   "id": "tur_reorganised_state",
   "name": "Reorganised State",
   "modifiers": {
    "stability": 0.05,
    "ppPerDay": 0.03
   },
   "text": "The young republic consolidates its institutions despite turbulent neighbours."
  },
  {
   "id": "tur_modernisation_drive",
   "name": "Modernisation Drive",
   "modifiers": {
    "civOutput": 0.13,
    "stability": -0.04
   },
   "text": "Reforms and a modernization program bite on old loyalties."
  }
 ],
 "FIN": [
  {
   "id": "fin_neutral_resilience",
   "name": "Neutral Resilience",
   "modifiers": {
    "stability": 0.06,
    "civOutput": 0.1,
    "researchSpeed": 0.08
   },
   "text": "An unbothered north protects itself behind neutrality and industrial discipline."
  },
  {
   "id": "fin_industrial_effort",
   "name": "Industrial Effort",
   "modifiers": {
    "milOutput": 0.1,
    "stability": -0.05
   },
   "text": "Smuggling and military dependence drive a slow rearmament."
  }
 ],
 "GRE": [
  {
   "id": "gre_conservative_order",
   "name": "Conservative Order",
   "modifiers": {
    "stability": 0.06,
    "milOutput": 0.1,
    "civOutput": -0.08
   },
   "text": "A rigid regime restores order but miles from genuine political choice."
  },
  {
   "id": "gre_economic_effort",
   "name": "Recovering Economy",
   "modifiers": {
    "civOutput": 0.11,
    "stability": -0.04
   },
   "text": "The economy slowly recovers under central planning of the Metaxas period."
  }
 ],
 "CAN": [
  {
   "id": "can_stabilizing_recovery",
   "name": "Stabilizing Recovery",
   "modifiers": {
    "civOutput": 0.13,
    "stability": 0.04
   },
   "text": "The recession crests and the national economy turns brighter."
  },
  {
   "id": "can_idle_militia",
   "name": "Idle Militia",
   "modifiers": {
    "milOutput": 0.09,
    "stability": 0.02
   },
   "text": "A small armed force rests at the frontier of independence."
  }
 ],
 "HOL": [
  {
   "id": "hol_neutral_buffer",
   "name": "Neutral Buffer",
   "modifiers": {
    "stability": 0.08,
    "civOutput": 0.1
   },
   "text": "The low countries hold the quiet behind impartial, efficient neutrality."
  },
  {
   "id": "hol_benelux_tendency",
   "name": "Benelux Tendency",
   "modifiers": {
    "stability": 0.05,
    "civOutput": 0.07
   },
   "text": "A shared frontier and currency smooth the countries into one economy."
  }
 ]
};
