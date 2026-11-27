// AI focus plans (Inkling); later ideology paths from Sol added as rare alternatives
module.exports = {
 "AUS": {
  "historical": "nonaligned",
  "alternatives": { "fascist": 0.3, "democratic": 0.2, "communist": 0.1 },
  "branchOrder": ["political", "industry", "army", "air", "economy", "military", "diplomacy"],
  "avoid": ["aus_dem_first", "aus_fasc_first", "aus_comm_first"]
 },
 "RAJ": {
  "historical": "nonaligned",
  "alternatives": { "democratic": 0.35, "communist": 0.1, "fascist": 0.1 },
  "branchOrder": ["political", "industry", "economy", "military", "army", "air", "navy", "diplomacy"],
  "avoid": ["raj_dem_first", "raj_fasc_first", "raj_comm_first"]
 },
 "AST": {
  "historical": "democratic",
  "alternatives": { "nonaligned": 0.25, "communist": 0.1, "fascist": 0.1 },
  "branchOrder": ["political", "industry", "economy", "military", "army", "navy", "air", "diplomacy"],
  "avoid": ["ast_comm_first", "ast_fasc_first", "ast_nat_first"]
 },
 "ARG": {
  "historical": "nonaligned",
  "alternatives": { "democratic": 0.3, "fascist": 0.25, "communist": 0.1 },
  "branchOrder": ["political", "industry", "economy", "military", "army", "navy", "air", "diplomacy"],
  "avoid": ["arg_dem_first", "arg_fasc_first", "arg_comm_first"]
 },
 "BRA": {
  "historical": "nonaligned",
  "alternatives": { "democratic": 0.3, "fascist": 0.2, "communist": 0.1 },
  "branchOrder": ["political", "industry", "economy", "military", "army", "navy", "air", "diplomacy"],
  "avoid": ["bra_dem_first", "bra_fasc_first", "bra_comm_first"]
 },
 "MEX": {
  "historical": "democratic",
  "alternatives": { "nonaligned": 0.3, "communist": 0.15, "fascist": 0.1 },
  "branchOrder": ["political", "industry", "economy", "military", "army", "air", "navy", "diplomacy"],
  "avoid": ["mex_comm_first", "mex_fasc_first", "mex_gen_first"]
 },
 "POR": {
  "historical": "nonaligned",
  "alternatives": { "fascist": 0.3, "democratic": 0.2, "communist": 0.1 },
  "branchOrder": ["political", "industry", "economy", "navy", "military", "army", "air", "diplomacy"],
  "avoid": ["por_fasc_first", "por_dem_first", "por_comm_first"]
 },
 "NOR": {
  "historical": "democratic",
  "alternatives": { "nonaligned": 0.3, "fascist": 0.15, "communist": 0.1 },
  "branchOrder": ["political", "industry", "economy", "military", "navy", "army", "air", "diplomacy"],
  "avoid": ["nor_comm_first", "nor_fasc_first", "nor_nat_first"]
 },
 "SWE": {
  "historical": "democratic",
  "alternatives": { "nonaligned": 0.35, "fascist": 0.15, "communist": 0.1 },
  "branchOrder": ["political", "industry", "economy", "military", "army", "air", "navy", "diplomacy"],
  "avoid": ["swe_comm_first", "swe_fasc_first", "swe_crown_first"]
 },
 "MON": {
  "historical": "communist",
  "alternatives": { "nonaligned": 0.35, "democratic": 0.2, "fascist": 0.15 },
  "branchOrder": ["political", "military", "industry", "economy", "army", "air", "navy", "diplomacy"],
  "avoid": ["mon_dem_first", "mon_fasc_first", "mon_lama_first"]
 },
 "MAN": {
  "historical": "fascist",
  "alternatives": { "nonaligned": 0.35, "democratic": 0.15, "communist": 0.2 },
  "branchOrder": ["industry", "political", "economy", "military", "army", "air", "navy", "diplomacy"],
  "avoid": ["man_qing_first", "man_dem_first", "man_comm_first"]
 },
 "SAF": {
  "historical": "democratic",
  "alternatives": { "nonaligned": 0.35, "fascist": 0.2, "communist": 0.1 },
  "branchOrder": ["political", "industry", "economy", "military", "army", "air", "navy", "diplomacy"],
  "avoid": ["saf_fasc_first", "saf_comm_first", "saf_neutral_first"]
 },
 "NZL": {
  "historical": "democratic",
  "alternatives": { "nonaligned": 0.3, "fascist": 0.15, "communist": 0.15 },
  "branchOrder": ["political", "industry", "economy", "military", "navy", "army", "air", "diplomacy"],
  "avoid": ["nzl_fasc_first", "nzl_comm_first", "nzl_alone_first"]
 },
 "IRQ": {
  "historical": "nonaligned",
  "alternatives": { "fascist": 0.35, "democratic": 0.15, "communist": 0.15 },
  "branchOrder": ["political", "industry", "economy", "military", "army", "air", "navy", "diplomacy"],
  "avoid": ["irq_fasc_first", "irq_dem_first", "irq_comm_first"]
 },
 "SIA": {
  "historical": "nonaligned",
  "alternatives": { "fascist": 0.4, "democratic": 0.2, "communist": 0.1 },
  "branchOrder": ["political", "economy", "industry", "military", "army", "navy", "air", "diplomacy"],
  "avoid": ["sia_fasc_first", "sia_dem_first", "sia_comm_first"]
 },
 "ALB": {
  "historical": "nonaligned",
  "alternatives": { "fascist": 0.35, "democratic": 0.2, "communist": 0.15 },
  "branchOrder": ["political", "industry", "economy", "military", "army", "navy", "air", "diplomacy"],
  "avoid": ["alb_fasc_first", "alb_dem_first", "alb_comm_first"]
 },
 "LAT": {
  "historical": "nonaligned",
  "alternatives": { "fascist": 0.25, "democratic": 0.3, "communist": 0.15 },
  "branchOrder": ["political", "industry", "economy", "military", "army", "navy", "air", "diplomacy"],
  "avoid": ["lat_fasc_first", "lat_dem_first", "lat_comm_first"]
 },
 "EST": {
  "historical": "nonaligned",
  "alternatives": { "fascist": 0.25, "democratic": 0.3, "communist": 0.15 },
  "branchOrder": ["political", "industry", "economy", "military", "army", "navy", "air", "diplomacy"],
  "avoid": ["est_fasc_first", "est_dem_first", "est_comm_first"]
 },
 "LIT": {
  "historical": "nonaligned",
  "alternatives": { "fascist": 0.3, "democratic": 0.25, "communist": 0.15 },
  "branchOrder": ["political", "economy", "industry", "military", "army", "air", "navy", "diplomacy"],
  "avoid": ["lit_fasc_first", "lit_dem_first", "lit_comm_first"]
 },
 "SWI": {
  "historical": "democratic",
  "alternatives": { "nonaligned": 0.4, "fascist": 0.15, "communist": 0.15 },
  "branchOrder": ["military", "industry", "political", "economy", "army", "air", "navy", "diplomacy"],
  "avoid": ["swi_fasc_first", "swi_comm_first", "swi_guisan_first"]
 },
 "IRE": {
  "historical": "democratic",
  "alternatives": { "nonaligned": 0.35, "fascist": 0.2, "communist": 0.15 },
  "branchOrder": ["political", "industry", "economy", "military", "army", "air", "navy", "diplomacy"],
  "avoid": ["ire_fasc_first", "ire_comm_first", "ire_emerg_first"]
 },
 "DEN": {
  "historical": "democratic",
  "alternatives": { "nonaligned": 0.35, "fascist": 0.2, "communist": 0.15 },
  "branchOrder": ["economy", "industry", "military", "political", "navy", "air", "army", "diplomacy"],
  "avoid": ["den_fasc_first", "den_comm_first", "den_king_first"]
 },
 "BEL": {
  "historical": "democratic",
  "alternatives": { "nonaligned": 0.35, "fascist": 0.25, "communist": 0.15 },
  "branchOrder": ["military", "industry", "economy", "army", "political", "air", "navy", "diplomacy"],
  "avoid": ["bel_fasc_first", "bel_comm_first", "bel_king_first"]
 },
 "CAN": {
  "historical": "parliamentary_war",
  "alternatives": {
   "continental_defense": 0.25,
   "dominion_league": 0.1,
   "relief_congress": 0.1,
   "dominion_independence": 0.1
  },
  "branchOrder": [
   "economy",
   "military",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "can_continental_caucus",
   "can_dominion_league",
   "can_relief_congress",
   "can_dominion_independence"
  ]
 },
 "CHI": {
  "historical": "united_front",
  "alternatives": {
   "provincial_federation": 0.35,
   "civilian_constitution": 0.25,
   "blue_shirt_directorate": 0.1,
   "red_reconstruction": 0.1
  },
  "branchOrder": [
   "economy",
   "military",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "chi_provincial_parley",
   "chi_civilian_rights_league",
   "chi_blue_shirt_directorate",
   "chi_red_reconstruction"
  ]
 },
 "CZE": {
  "historical": "benes_republic",
  "alternatives": {
   "frontier_defiance": 0.35,
   "federal_republic": 0.2,
   "national_directorate": 0.1,
   "works_congress": 0.1,
   "frontier_caretakers": 0.1
  },
  "branchOrder": [
   "economy",
   "military",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "cze_mobilize_republic",
   "cze_hodza_conference",
   "cze_national_directorate",
   "cze_works_congress",
   "cze_frontier_caretakers"
  ]
 },
 "ENG": {
  "historical": "democratic",
  "alternatives": {
   "monarchist": 0.4,
   "communist": 0.15,
   "fascist": 0.15
  },
  "branchOrder": [
   "economy",
   "navy",
   "military",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "eng_stand_by_edward",
   "eng_union_congress",
   "eng_emergency_directorate"
  ]
 },
 "FIN": {
  "historical": "wartime_republic",
  "alternatives": {
   "nordic_pact": 0.3,
   "lapua_successors": 0.1,
   "red_reconciliation": 0.1,
   "reserve_mandate": 0.1
  },
  "branchOrder": [
   "economy",
   "military",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "fin_nordic_committee",
   "fin_lapua_successors",
   "fin_red_reconciliation",
   "fin_reserve_mandate"
  ]
 },
 "FRA": {
  "historical": "democratic",
  "alternatives": {
   "monarchist": 0.3,
   "communist": 0.2,
   "national_union": 0.1
  },
  "branchOrder": [
   "economy",
   "military",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "fra_royalist_convention",
   "fra_factory_strike_wave",
   "fra_veterans_leagues"
  ]
 },
 "GER": {
  "historical": "fascist",
  "alternatives": {
   "monarchist": 0.3,
   "communist": 0.1,
   "weimar": 0.1
  },
  "branchOrder": [
   "military",
   "economy",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "ger_officers_conspiracy",
   "ger_ruhr_councils",
   "ger_recall_the_reichstag"
  ]
 },
 "GRE": {
  "historical": "royal_government",
  "alternatives": {
   "venizelist_compromise": 0.3,
   "national_directorate": 0.1,
   "workers_amnesty": 0.1
  },
  "branchOrder": [
   "economy",
   "military",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "gre_coalition_vote",
   "gre_national_directorate",
   "gre_workers_amnesty"
  ]
 },
 "HOL": {
  "historical": "neutral_to_exile",
  "alternatives": {
   "low_countries_compact": 0.3,
   "corporate_directorate": 0.1,
   "dockworkers_congress": 0.1,
   "crown_commission": 0.1
  },
  "branchOrder": [
   "economy",
   "military",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "hol_border_cooperation",
   "hol_corporate_directorate",
   "hol_dockworkers_congress",
   "hol_crown_commission"
  ]
 },
 "HUN": {
  "historical": "horthy_regency",
  "alternatives": {
   "danube_crown": 0.3,
   "smallholder_compact": 0.2,
   "csepel_council": 0.1
  },
  "branchOrder": [
   "economy",
   "military",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "hun_crown_delegation",
   "hun_smallholder_delegates",
   "hun_csepel_council"
  ]
 },
 "ITA": {
  "historical": "fascist",
  "alternatives": {
   "constitutional_monarchy": 0.35,
   "popular_republic": 0.2
  },
  "branchOrder": [
   "economy",
   "military",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "ita_crown_intervenes",
   "ita_underground_committee"
  ]
 },
 "JAP": {
  "historical": "fascist",
  "alternatives": {
   "parliamentary": 0.3,
   "northern_bloc": 0.2,
   "labor_revolt": 0.1,
   "showa_council": 0.1
  },
  "branchOrder": [
   "economy",
   "navy",
   "military",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "jap_diplomacy",
   "jap_continental_staff",
   "jap_dockyard_strike",
   "jap_summon_privy_councillors"
  ]
 },
 "POL": {
  "historical": "sanacja",
  "alternatives": {
   "front_morges": 0.3,
   "intermarium": 0.2,
   "national_camp": 0.1,
   "strike_congress": 0.1
  },
  "branchOrder": [
   "economy",
   "military",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "pol_front_morges",
   "pol_federal_delegates",
   "pol_national_camp",
   "pol_strike_congress"
  ]
 },
 "ROM": {
  "historical": "royal_crisis",
  "alternatives": {
   "parliamentary_entente": 0.35,
   "armed_neutrality": 0.2,
   "oilfield_congress": 0.1
  },
  "branchOrder": [
   "economy",
   "military",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "rom_maniu_coalition",
   "rom_neutralist_ministers",
   "rom_oilfield_congress"
  ]
 },
 "SOV": {
  "historical": "communist",
  "alternatives": {
   "left_opposition": 0.3,
   "federal_republic": 0.2,
   "army_rule": 0.1,
   "nep_revival": 0.1
  },
  "branchOrder": [
   "military",
   "economy",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "sov_unseal_the_letters",
   "sov_union_conference",
   "sov_generals_caucus",
   "sov_petition_for_recovery"
  ]
 },
 "SPR": {
  "historical": "burgos",
  "alternatives": {
   "republican_coalition": 0.35,
   "workers_federation": 0.2,
   "crown_mediation": 0.1
  },
  "branchOrder": [
   "economy",
   "military",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "spr_cortes_mandate",
   "spr_union_congress",
   "spr_crown_mediation"
  ]
 },
 "TUR": {
  "historical": "armed_neutrality",
  "alternatives": {
   "early_pluralism": 0.3,
   "balkan_compact": 0.25,
   "state_directorate": 0.1,
   "rail_coal_congress": 0.1
  },
  "branchOrder": [
   "economy",
   "military",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "tur_assembly_reformers",
   "tur_regional_caucus",
   "tur_state_directorate",
   "tur_rail_coal_congress"
  ]
 },
 "USA": {
  "historical": "democratic",
  "alternatives": {
   "hemisphere_first": 0.3,
   "socialist": 0.2,
   "emergency_act": 0.1,
   "recovery_board": 0.1
  },
  "branchOrder": [
   "economy",
   "military",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "usa_neutral2",
   "usa_labor_federation",
   "usa_rally_emergency_leagues",
   "usa_recovery_conference"
  ]
 },
 "YUG": {
  "historical": "wartime_succession",
  "alternatives": {
   "parliamentary_federation": 0.3,
   "royal_neutrality": 0.2,
   "state_renewal": 0.1,
   "workers_partisans": 0.1
  },
  "branchOrder": [
   "economy",
   "military",
   "navy",
   "air",
   "political",
   "diplomacy"
  ],
  "avoid": [
   "yug_federal_conference",
   "yug_palace_neutralists",
   "yug_state_renewal",
   "yug_workers_partisans"
  ]
 },
 "GENERIC": {
  "historical": "nonaligned",
  "alternatives": {
   "democratic": 0.4,
   "fascist": 0.3,
   "communist": 0.2
  },
  "branchOrder": [
   "industry",
   "army",
   "navy",
   "air",
   "political"
  ],
  "avoid": [
   "gen_pol_fascist_root",
   "gen_pol_dem_root",
   "gen_pol_comm_root"
  ]
 }
};
