// ==========================================
// SHINOBI I18N ENGINE (EN DEFAULT · FR SWITCHABLE)
// Official English Naruto (Viz Media) & Deckbuilder Terminology
// ==========================================
const ShinobiI18N = {
  STORAGE_KEY: "naruto_lang_v1",
  lang: "en",
  _observer: null,
  _translating: false,

  // 1. Cards & Curses (ALL 53 CARDS_POOL + 4 CURSE_POOL + 3 ARC4 + 6 FOREST + 1 DISTRACTION + 1 TENTEN TEMP)
  CARDS_EN: {
    poing: { name: "Shinobi Strike", desc: "Deal 5 Taijutsu damage." },
    kawarimi: { name: "Substitution Jutsu", desc: "Gain +6 Block." },
    kage_bunshin: { name: "Shadow Clone Jutsu", desc: "Summon +2 Clones (+3 damage each at end of turn)." },
    rendan: { name: "Uzumaki Barrage", desc: "Deal 8 damage + 4 per active Clone." },
    kyubi: { name: "Nine-Tails Chakra", desc: "Lose 5 HP. Gain +2 Chakra and draw 2 cards." },
    feinte_kunai: { name: "Kunai Feint", desc: "Deal 6 damage. [Opening] Draw 1 card if played first this turn." },
    tornade_konoha: { name: "Leaf Whirlwind", desc: "Deal 7 damage to ALL enemies. [Vanguard] Enter Vanguard stance." },
    bouclier_clone: { name: "Clone Shield", desc: "Gain +6 Block and summon +1 Clone." },
    clone_explosif: { name: "Exploding Clone", desc: "Sacrifice 1 Clone to deal 15 Piercing damage." },
    mook_mudra: { name: "Mudra Focus", desc: "Gain +1 Chakra. [Retain] Stays in hand if unplayed." },
    pilule_militaire: { name: "Soldier Pill", desc: "[Exhaust] Gain +2 Chakra and +4 Block. Exhausts." },
    parchemin_scelle: { name: "Paper Bomb", desc: "Deal 11 damage to ALL enemies. Apply 3 Burn." },
    fuma: { name: "Fūma Shuriken", desc: "Deal 10 damage. [Opening] +4 bonus damage if played first." },
    volonte: { name: "Will of Fire", desc: "Gain +8 Block and draw 1 card." },
    assaut: { name: "All-Out Assault", desc: "Deal 14 damage. Enter Vanguard stance (+25% ATK, +2 incoming DMG)." },
    combo_2000: { name: "Naruto 2000-Hit Combo", desc: "Multi-hit: 4×3 damage (+1 hit per active Clone, max 8 hits)." },
    rasengan_tourbillon: { name: "Rasengan", desc: "Deal 16 Piercing damage (ignores enemy Block)." },
    transfert_ombre: { name: "Shadow Transfer", desc: "Convert all active Clones into +6 Block each and draw 1 card." },
    dissipation_chakra: { name: "Kai! Release", desc: "Gain +7 Block and Exhaust all Curses in your hand." },
    permutation_reactive: { name: "Reactive Substitution", desc: "Gain +9 Block and enter Retreat stance (+3 Block, -2 ATK)." },
    manteau_renard: { name: "Nine-Tails Cloak", desc: "Deal 12 damage (doubled if HP ≤ 50%). Lose 4 HP." },
    kunai_precision: { name: "Precision Kunai", desc: "Deal 7 damage. Costs 0 Chakra if you have played 2+ cards this turn." },
    garde_shinobi: { name: "Defensive Stance", desc: "Gain +8 Block. Enter Retreat stance (+3 Block, -2 ATK)." },
    rasengan_parfait: { name: "Perfected Rasengan", desc: "Deal 20 Piercing damage. Costs 1 Chakra if you have at least 1 active Clone." },
    invocation_gamakichi: { name: "Summoning: Gamakichi", desc: "Summon 2 Clones and gain +6 Block." },
    determination_hokage: { name: "Hokage's Resolve", desc: "[Exhaust] Draw 2 cards and gain +1 Chakra (+2 Chakra if HP ≤ 50%)." },
    reserve_chakra: { name: "Chakra Reserve", desc: "[Exhaust] Gain +1 Chakra. Exhausts for the rest of combat." },
    rafale_clones: { name: "Clone Flurry", desc: "Deal 5 damage and summon 1 Clone." },
    garde_concentree: { name: "Focused Guard", desc: "Gain +9 Block. [Retain] Stays in hand if unplayed." },
    controle_chakra: { name: "Chakra Control", desc: "[Exhaust] Gain +1 Chakra and draw 1 card." },
    garde_invocateur: { name: "Summoner's Guard", desc: "[Exhaust] Gain +12 Block." },
    renfort_clones: { name: "Clone Reinforcements", desc: "[Exhaust] Summon 2 Clones." },

    // Rock Lee
    lee_lest: { name: "Weighted Training", desc: "Gain +8 Block. Next Attack costs 0 Chakra." },
    lee_ouragan: { name: "Leaf Hurricane", desc: "Deal 9 Taijutsu damage. [Opening] +4 damage if played first." },
    lee_lotus_recto: { name: "Primary Lotus", desc: "Deal 15 Taijutsu damage. Enter Vanguard stance." },
    lee_porte_vie: { name: "Gate of Life", desc: "[Exhaust] Lose 6 HP. Gain +2 Chakra and +4 Taijutsu damage this combat." },
    lee_lotus_verso: { name: "Hidden Lotus", desc: "Deal 26 Piercing Taijutsu damage. Lose 8 HP." },
    lee_balayage: { name: "Flash Sweep", desc: "Deal 6 Taijutsu damage and draw 1 card." },
    lee_garde_fer: { name: "Iron Guard", desc: "Gain +10 Block. Enter Retreat stance." },
    lee_enchainement: { name: "Endless Combo", desc: "Deal 4×2 Taijutsu damage. Costs 0 if played after a Taijutsu card." },
    lee_porte_douleur: { name: "Gate of Pain", desc: "Lose 4 HP. Gain +1 Chakra and +6 Block." },
    lee_paon_matinal: { name: "Morning Peacock", desc: "Deal 6×3 Fire Taijutsu damage to ALL enemies. Apply 3 Burn." },

    // Tenten
    tenten_parchemin_kunai: { name: "Kunai Scroll", desc: "Deal 6 Weapon damage. Draw 1 card." },
    tenten_arsenal: { name: "Sealed Arsenal", desc: "Gain +7 Block and add 1 temporary 0-cost Weapon card to your hand." },
    tenten_chaine_shuriken: { name: "Shuriken Chain", desc: "Deal 5 damage (+3 per card played this turn)." },
    tenten_barrage: { name: "Rain of a Thousand Blades", desc: "Deal 4×3 Weapon damage to ALL enemies." },
    tenten_dragon_lames: { name: "Twin Rising Dragons", desc: "Deal 18 Weapon damage to ALL enemies. [Exhaust]" },
    tenten_senbons: { name: "Senbon Volley", desc: "Deal 3×3 Piercing Weapon damage." },
    tenten_dome_boucliers: { name: "Sealed Shield Dome", desc: "Gain +11 Block. [Retain] Stays in hand if unplayed." },
    tenten_fumigene: { name: "Smoke Bomb", desc: "Gain +7 Block and Weaken enemy (-3 ATK this turn)." },
    tenten_artillerie: { name: "Artillery Summoning", desc: "Deal 12 Weapon damage. Add a 0-cost Sealed Kunai to your hand." },
    tenten_six_chemins: { name: "Treasured Tools", desc: "[Exhaust] Deal 22 Piercing damage and gain +10 Block." },
    tenten_temp_tool: { name: "Sealed Kunai", desc: "[Scroll] 0 Cost · Exhaust. Deal 9 Weapon damage." },

    // Sasuke Uchiha
    sasuke_katon: { name: "Fire Style: Fireball Jutsu", desc: "Deal 8 Fire damage and apply 4 Burn." },
    sasuke_sharingan: { name: "Sharingan: Read", desc: "Gain +6 Block and apply Sharingan Mark (+50% damage on next hit)." },
    sasuke_lions: { name: "Lions Barrage", desc: "Deal 5×2 Taijutsu damage. +4 damage if target is Marked." },
    sasuke_chidori: { name: "Chidori", desc: "Deal 15 Lightning Piercing damage. Triggers Kirin Storm if target is Burning!" },
    sasuke_flamme_dragon: { name: "Fire Style: Dragon Flame", desc: "Deal 10 Fire damage and double target's Burn stacks." },
    sasuke_shuriken_furtif: { name: "Hidden Shuriken", desc: "Deal 6 damage. Apply Sharingan Mark." },
    sasuke_garde_uchiwa: { name: "Uchiha Guard", desc: "Gain +9 Block. Enter Retreat stance." },
    sasuke_balsamine: { name: "Fire Style: Phoenix Flower", desc: "Deal 4×2 Fire damage to ALL enemies. Apply 2 Burn to all." },
    sasuke_anticipation: { name: "Perfect Anticipation", desc: "Gain +7 Block and draw 2 cards." },
    sasuke_chidori_nagashi: { name: "Chidori Stream", desc: "Deal 10 Lightning damage to ALL enemies. Triggers Kirin Storm on Burning targets!" },

    // Curses
    curse_senbon: { name: "Senbon Needle", desc: "[Curse] Costs 1 Chakra to Exhaust. Deals 3 damage if left in hand." },
    curse_peur: { name: "Killing Intent", desc: "[Curse] Costs 1 Chakra to remove. Drains momentum while in hand." },
    curse_sceau_instable: { name: "Unstable Seal", desc: "[Curse] Costs 1 Chakra. Deals 4 damage at end of turn if unplayed." },
    curse_douleur: { name: "Cursed Pain", desc: "[Curse] Deals 3 damage at end of turn. Exhausts when played." },
    distraction: { name: "Distraction", desc: "Costs 1 Chakra. Exhausts when played; removed after combat." }
  },

  // 2. Relics (13) & Relic Evolutions (3 — exact keys!)
  RELICS_EN: {
    bandeau: { name: "Hidden Leaf Forehead Protector", desc: "Start every combat with +5 Block." },
    rouleau: { name: "First Hokage's Scroll", desc: "Gain +1 Chakra on Turn 1 of every combat." },
    gourde: { name: "Weighted Shuriken Pouch", desc: "Whenever you take HP damage, your Clones gain +2 DMG (max +6)." },
    relic_bandeau_raye: { name: "Itachi's Scratched Headband", desc: "Your Clones deal +1 bonus damage at the end of every turn." },
    relic_fumigene: { name: "Tactical Smoke Bomb", desc: "Gain +6 Block and draw +1 extra card on Turn 1." },
    relic_parchemin_elements: { name: "Five Elements Scroll", desc: "Deal +2 bonus damage with all Attacks and Elemental Jutsu." },
    relic_clochette: { name: "Focus Bell", desc: "Cards with [Retain] cost 1 less Chakra each turn they stay in hand." },
    relic_griffe_kyubi: { name: "Nine-Tails Claw", desc: "Deal +3 bonus damage whenever your HP is at 50% or below." },
    relic_ramen: { name: "Ichiraku Ramen Bowl", desc: "Heal +6 HP after every Elite or Boss victory." },
    relic_masque_anbu: { name: "ANBU Mask", desc: "[Blessed Curse] Draw +2 cards every turn, but enemy intents are hidden (?)." },
    relic_marque_maudite: { name: "Orochimaru's Curse Mark", desc: "[Blessed Curse] +1 Max Chakra, but lose 2 HP whenever you play a 2+ Cost card." },
    relic_kunai_minato: { name: "Minato's Flying Raijin Kunai", desc: "[Blessed Curse] 0-Cost cards trigger twice, but take 4 DMG if you play no 0-Cost card." },
    relic_eventail_madara: { name: "Madara's Gunbai Fan", desc: "[Blessed Curse] Start combat with +12 Block, but enemies gain +2 Strength." }
  },

  RELIC_EVOS_EN: {
    relic_clochette: { evolvedName: "Three Sannin Bell (Awakened)", evolvedDesc: "AWAKENED: +1 Chakra and draw +1 extra card on Turn 1 of every combat!" },
    relic_griffe_kyubi: { evolvedName: "Four-Tails Cloak (Awakened)", evolvedDesc: "AWAKENED: +4 permanent damage on all Attacks and +3 HP after every combat!" },
    bandeau: { evolvedName: "Hokage's Headband (Awakened)", evolvedDesc: "AWAKENED: Start every combat with +10 automatic Block." }
  },

  // 3. Heroes (4), Allies (4), Affinity Seals (4), Fuinjutsu Seals (7), Duos (4)
  HEROES_EN: {
    naruto: {
      name: "Naruto Uzumaki",
      title: "The Unpredictable Ninja",
      abilityName: "Nine-Tails Chakra Surge",
      abilityDesc: "Sacrifice 5 HP to gain +1 Chakra this turn (1×/turn)."
    },
    lee: {
      name: "Rock Lee",
      title: "Handsome Devil of the Leaf",
      abilityName: "Eight Inner Gates",
      abilityDesc: "Free Taijutsu strike dealing 4 + 2 per Taijutsu card in your deck (3t CD)."
    },
    tenten: {
      name: "Tenten",
      title: "Master of Weapon Scrolls",
      abilityName: "Scroll Deployment",
      abilityDesc: "Add a temporary 0-Cost Exhaust Weapon card to your hand (3t CD)."
    },
    sasuke: {
      name: "Sasuke Uchiha",
      title: "Heir of the Sharingan",
      abilityName: "Sharingan Anticipation",
      abilityDesc: "Copy the last enemy attack into your hand as a temporary technique (3t CD)."
    }
  },

  SEALS_EN: {
    seal_kogeki: { name: "Power Seal (Kōgeki)", desc: "+3 bonus damage on this card." },
    seal_bogyo: { name: "Bulwark Seal (Bōgyo)", desc: "+4 bonus Block when playing this card." },
    seal_nagare: { name: "Flow Seal (Nagare)", desc: "Draw +1 card when played." },
    seal_zanzo: { name: "Afterimage Seal (Zanzō)", desc: "Grants [Retain] to this card." },
    seal_bunshin: { name: "Clone Seal (Bunshin)", desc: "Summons +1 Clone when played." },
    seal_hiraishin: { name: "Flying Raijin Seal", desc: "Permanently reduces this card's cost by 1 Chakra." },
    seal_senpo: { name: "Initiative Seal (Senpō)", desc: "Grants [Innate]: always starts in your Turn 1 hand." }
  },

  AFFINITY_EN: {
    konoha: { name: "Leaf Seal (Konoha)", desc: "+4 bonus Block at the start of every combat." },
    clones: { name: "Shadow Seal (Kage)", desc: "Your active Clones deal +1 bonus damage at end of turn." },
    tempo: { name: "Swiftness Seal (Shunshin)", desc: "Draw +1 extra card on Turn 1 and gain +3 Block every turn." },
    kyubi: { name: "Crimson Seal (Kyūbi)", desc: "While at ≤50% HP, Attacks gain +2 DMG and heal +2 HP after combat." }
  },

  ALLIES_EN: {
    gamakichi: { name: "Gamakichi", role: "Summon Support", desc: "Summons +2 Clones and grants +4 Block." },
    shikamaru: { name: "Shikamaru Nara", role: "Tactical Control", desc: "Shadow Possession: +10 Block, draw 1 card, deal 6 DMG." },
    sakura: { name: "Sakura Haruno", role: "Medical Support", desc: "Heals +8 HP, cleanses 1 Curse, deals 8 DMG." },
    kakashi: { name: "Kakashi Hatake", role: "Elite Striker", desc: "Lightning Blade: 16 Piercing DMG and +1 Chakra." }
  },

  DUOS_FULL_EN: {
    duo_naruto_gamakichi: { name: "Toad Bond (Naruto × Gamakichi)", desc: "+1 Block per active Clone at the end of each turn." },
    duo_sasuke_kakashi: { name: "Sharingan Legacy (Sasuke × Kakashi)", desc: "Sharingan Anticipation cooldown reduced to 2 turns and +2 damage on Attack cards." },
    duo_lee_sakura: { name: "Support of Youth (Lee × Sakura)", desc: "Automatically heal +4 HP after every combat victory." },
    duo_tenten_shikamaru: { name: "Strategy & Arsenal (Tenten × Shikamaru)", desc: "First Weapon card played each turn grants +4 Block." }
  },

  // 4. Tactical Scrolls (5 — exact IDs from summon_ally.js!)
  SCROLLS_EN: {
    scroll_elixir_soldat: { name: "Concentrated Soldier Pill", desc: "[Single-use · 0 Chakra] Instantly gain +2 Chakra this turn and draw 1 card." },
    scroll_invocation_gamabunta: { name: "Scroll: Gamabunta Crush", desc: "[Single-use · 0 Chakra] Temporary summon: deal 20 Piercing damage to target." },
    scroll_baume_tsunade: { name: "Tsunade's Medical Salve", desc: "[Single-use · 0 Chakra] Heal +15 HP and Exhaust all Curses in your hand." },
    scroll_sceau_fer: { name: "Sand Armor Scroll", desc: "[Single-use · 0 Chakra] Instantly gain +16 Block." },
    scroll_kage_bunshin_massif: { name: "Forbidden Scroll: Multi Shadow Clone", desc: "[Single-use · 0 Chakra] Immediately summon +3 active Clones." }
  },

  // 5. Ranks (6), Modifiers (3), Rarity (5), Luck Tiers (5), Map Nodes (11)
  RANKS_EN: {
    0: { title: "Genin", desc: "Standard Roguelike rules." },
    1: { title: "Chūnin", desc: "Elites and Bosses gain +15% Max HP." },
    2: { title: "Special Jōnin", desc: "Campfire healing reduced (18 HP instead of 25)." },
    3: { title: "Jōnin", desc: "Start the run with 1 Killing Intent Curse in your deck." },
    4: { title: "ANBU", desc: "Enemies deal +2 bonus damage on basic attacks." },
    5: { title: "Kage", desc: "Bosses channel faster and hit harder." }
  },

  MODIFIERS_EN: {
    standard: { name: "⚖️ Shinobi Way", desc: "Classic balance. Ideal for testing all synergies." },
    overdrive: { name: "⚡ Overdrive Flow", desc: "+1 Max Chakra from the start, but enemies have +20% HP." },
    lean_deck: { name: "🗡️ Lean Deck", desc: "Remove 2 Shinobi Strikes from your starting deck for faster combos (-8 Max HP)." }
  },

  RARITY_EN: {
    common: "Common",
    uncommon: "Uncommon",
    rare: "Rare",
    epic: "Epic",
    legendary: "Legendary"
  },

  LUCK_EN: {
    Standard: "Standard",
    Favorable: "Favorable",
    Chanceux: "Lucky",
    "Béni": "Blessed",
    Miraculeux: "Miraculous"
  },

  NODE_LABELS_EN: {
    combat: "Combat",
    elite: "Elite",
    merchant: "Merchant",
    mission: "Hokage Office",
    fuja_hoin: "Fūja Hōin",
    fuinjutsu: "Seal Workshop",
    fusion: "Jutsu Fusion",
    abyss: "Abyss Shrine",
    event: "Event",
    rest: "Campfire",
    boss: "Boss"
  },

  // 6. Room Mutators (5 — EXACT IDs from roguelike.js!)
  MUTATORS_EN: {
    mut_dense_fog: {
      name: "Mist of Nami",
      shortLabel: "🌫️ Mist (+15 Ryō)",
      desc: "Enemy camouflaged on Turn 1 (+6 initial Block), but awards +15 bonus Ryō on victory."
    },
    mut_chakra_leyline: {
      name: "Chakra Vein",
      shortLabel: "🔵 Vein (+1 Chakra T1)",
      desc: "+1 Chakra on Turn 1 for you (enemy starts with +4 Block)."
    },
    mut_taijutsu_arena: {
      name: "Training Arena",
      shortLabel: "🥋 Taijutsu +2",
      desc: "Open ground: all your Taijutsu techniques gain +2 damage this combat."
    },
    mut_bounty_contract: {
      name: "Hunter's Bounty",
      shortLabel: "💰 Bounty (+20 Ryō)",
      desc: "Reinforced enemy (+18% HP), but awards +20 bonus Ryō."
    },
    mut_shadow_echo: {
      name: "Shadow Echo",
      shortLabel: "👥 +1 Start Clone",
      desc: "Start combat with +1 free active Clone."
    }
  },

  // 7. Hokage Missions (9 — exact IDs!)
  MISSIONS_EN: {
    m_blitz_d: { title: "Flash Infiltration", objectiveText: "Win the next combat in 4 turns or fewer.", rewardText: "Temp Buff (3 combats): +1 Chakra on Turn 1", buffLabel: "⚡ +1 Chakra T1" },
    m_guard_d: { title: "Convoy Escort", objectiveText: "End the next combat with at least 12 Block.", rewardText: "Permanent: +8 Max HP & +8 HP" },
    m_clones_c: { title: "Diversion Maneuver", objectiveText: "Summon at least 4 Clones during the next combat.", rewardText: "Temp Buff (2 combats): Start with 2 active Clones", buffLabel: "👥 +2 Start Clones" },
    m_untouched_b: { title: "Impenetrable Guard", objectiveText: "End the next combat with at least 75% of your Max HP.", rewardText: "Temp Buff (3 combats): +4 damage on all Attacks", buffLabel: "🔥 +4 Damage" },
    m_flawless_a: { title: "Rank-A Mission · Leaf Elite", objectiveText: "Defeat your next opponent in 3 turns or fewer.", rewardText: "Permanent: +15 Luck & +35 Ryō" },
    m_weights_c: { title: "Combat Weights", objectiveText: "Constraint: -1 Draw on Turn 1 of the next combat. Win the fight.", rewardText: "Permanent: Free upgrade (+) on 1 deck card (+30 Ryō if all +)" },
    m_bounty_b: { title: "Bounty Hunter", objectiveText: "Constraint: Next enemy has +25% HP. Defeat them to claim the bounty.", rewardText: "Permanent: +55 Ryō & 1 Tactical Scroll" },
    m_no_net_a: { title: "No Safety Net", objectiveText: "Win the next combat without ever exceeding 8 Block.", rewardText: "Reward: 1 free Fūinjutsu Seal engraving!" },
    m_honor_s: { title: "Duel of Honor · Rank S", objectiveText: "Win the next combat without playing any 0-Cost cards.", rewardText: "Reward: 1 free Rare Relic (+60 Ryō if slots full)" }
  },

  // 8. All Story Events (3 — exact IDs!) & Roguelike Exclusive Events (8 — exact IDs!)
  EVENTS_EN: {
    ichiraku_stand: {
      arc: "Land of Waves · Unexpected Stop",
      title: "Traveling Ichiraku Ramen Stand",
      desc: "A traveling ramen chef recognizes your Hidden Leaf headband and offers a steaming bowl before the crossing.",
      choices: [
        { title: "Devour a Miso Chāshū Bowl (+10 Max HP & +15 HP)", sub: "Permanently boosts your endurance for the rest of the run." },
        { title: "Press on immediately (+5 Block next combat)", sub: "Keep your momentum without wasting time." }
      ]
    },
    rouleau_interdit: {
      arc: "Forest of Death · Ninja Hideout",
      title: "Abandoned Sealed Scroll",
      desc: "At the base of a giant tree lies a scroll covered in containment seals. A dark aura seeps from it.",
      choices: [
        { title: "Break the seal (Gain 1 rare technique, lose 8 HP)", sub: "Adds an advanced card to your deck at the cost of backlash." },
        { title: "Purify the scroll (Remove 1 weak card from your deck)", sub: "Thin your deck to draw your combos more consistently." },
        { title: "Ignore the trap (+10 HP)", sub: "Shinobi caution: catch your breath." }
      ]
    },
    conseil_kakashi: {
      arc: "Chūnin Exams · Arena Locker Room",
      title: "Kakashi's Tactical Briefing",
      desc: "Kakashi appears in a puff of smoke: \"Your opponents are studying your habits. Adapt your style.\"",
      choices: [
        { title: "Learn Rasengan (Add Rasengan)", sub: "High-impact Piercing technique that bypasses enemy Block." },
        { title: "Meditate calmly (Upgrade 1 random technique)", sub: "Upgrade a base card in your deck for free." },
        { title: "Chakra Control Training (+15 HP)", sub: "Stabilize your flow before the elimination bouts." }
      ]
    },
    rl_renfort_allie: {
      arc: "Forward Outpost · Tactical Support",
      title: "Hidden Leaf Squad Reinforcement",
      desc: "An available ally offers to watch your back from the active support slot.",
      choices: [
        { title: "Recruit Gamakichi (CD 2t: +2 Clones & +4 Block)", sub: "Assign Gamakichi as your active support ally." },
        { title: "Recruit Shikamaru (CD 3t: +10 Block, +1 Card, 6 DMG)", sub: "Assign Shikamaru Nara as your active support ally." },
        { title: "Recruit Sakura (CD 3t: +8 HP, cleanse 1 Curse, 8 DMG)", sub: "Assign Sakura Haruno as your active support ally." },
        { title: "Recruit Kakashi (CD 4t: 16 Piercing DMG & +1 Chakra)", sub: "Assign Kakashi Hatake as your active support ally." }
      ]
    },
    rl_pacte_kyubi: {
      arc: "Sealed Shrine · Roguelike Event",
      title: "Eight Trigrams Seal Altar",
      desc: "A crack leaks the crimson chakra of the Nine-Tails. You can try to tap into its power.",
      choices: [
        { title: "Force the seal (Chance for a Relic at -10 Max HP)", sub: "Attempt to extract an extra Relic. On failure, gain +10 Luck." },
        { title: "Absorb raw chakra (+12 HP & add Nine-Tails Cloak)", sub: "Strengthen the Nine-Tails archetype and stabilize your HP." },
        { title: "Reseal the altar (+10 Luck & +15 Ryō)", sub: "Stay cautious and continue on your path." }
      ]
    },
    rl_entrainement_intensif: {
      arc: "Training Cavern · Roguelike Event",
      title: "High-Pressure Training",
      desc: "A secret training scroll lets you sharpen your basic techniques all at once.",
      choices: [
        { title: "Push your limits (Upgrade 2 cards, add 1 Killing Intent Curse)", sub: "Greatly boosts your deck power at the cost of a Curse to manage." },
        { title: "Trim a weak technique (-1 Shinobi Strike & +8 Luck)", sub: "Remove an unupgraded Shinobi Strike to smooth out your draws." }
      ]
    },
    rl_tsunade_dice: {
      arc: "Tanzaku Tavern · High Stakes",
      title: "Tsunade's Dice Table",
      desc: "The Legendary Sannin rattles her dice with a grin: \"A little wager to fund your mission? Win and I pay double.\"",
      choices: [
        { title: "Bet 30 Ryō — Double or Nothing (+65 Ryō on win)", sub: "If you have under 30 Ryō, you wager your entire pouch. Loss: stake lost." },
        { title: "Bet big (45 Ryō) for the Relic Coffer", sub: "On win: 1 random Relic granted. On loss: +12 Luck." },
        { title: "Politely decline and pocket 8 stray Ryō", sub: "Zero risk." }
      ]
    },
    rl_orochimaru_market: {
      arc: "Hidden Lair · Black Market",
      title: "Orochimaru's Black Market",
      desc: "A reptilian-eyed merchant spreads out forbidden relics and scrolls stolen from other Hidden Leaf clans.",
      choices: [
        { title: "Forbidden Pact: Sacrifice 1 card → 1 « Blessed Curse » Relic", sub: "Trade 1 random non-Curse card for a massive Relic with a drawback (or +12 Max HP if full)." },
        { title: "Stolen Technique (-8 HP): Gain 1 upgraded (+) card from ANOTHER Shinobi", sub: "Add an upgraded cross-class technique into your deck!" },
        { title: "Refuse the deal and flee (+10 Luck)", sub: "Avoid corruption." }
      ]
    },
    rl_gai_dojo: {
      arc: "Clearing of Youth · Dojo",
      title: "Might Guy's Dojo",
      desc: "\"THE SPRINGTIME OF YOUTH NEVER FADES!\" Guy challenges you to brutal on-the-spot training.",
      choices: [
        { title: "500 Handstand Laps Challenge (-10 HP → +2 Taijutsu DMG all run)", sub: "Permanent bonus applied at the start of every combat for the rest of the run." },
        { title: "Taijutsu Metamorphosis: Transform up to 2 Shinobi Strikes into Leaf Hurricane", sub: "Replace your basic strikes with Taijutsu finishers." },
        { title: "Stretch with Guy Sensei (+14 HP)", sub: "Recover vitality with zero risk." }
      ]
    },
    rl_scroll_forge: {
      arc: "Secret Workshop · Calligraphy",
      title: "Scroll Forge",
      desc: "An Uzumaki calligrapher can duplicate your favorite technique with its engraved seal, or condense a weak card into a tactical scroll.",
      choices: [
        { title: "Duplicate your best technique (-8 HP · keeps Seal & +)", sub: "Copies the highest-rarity (or sealed) card in your deck." },
        { title: "Condense 1 basic card → 1 Tactical Scroll + 25 Ryō", sub: "Remove a common card from your deck for a consumable and Ryō." },
        { title: "Study the inks (+10 Luck)", sub: "Improves the quality of your future rewards." }
      ]
    },
    rl_deserter_merchant: {
      arc: "Secluded Crossroads · Contraband",
      title: "Rogue Merchant Ambush",
      desc: "A hooded peddler offers rare techniques at half price… but you spot a scratched headband hidden beneath his cloak.",
      choices: [
        { title: "Buy his contraband (25 Ryō → 1 Rare+ card & 1 Scroll)", sub: "A great bargain if you have at least 25 Ryō." },
        { title: "⚔️ Unmask him! (Surprise Elite Fight → Relic + 45 Ryō)", sub: "Fight the rogue ninja immediately and seize all his loot." },
        { title: "Walk away cautiously (+8 HP)", sub: "Avoid an unnecessary ambush." }
      ]
    }
  },

  // 9. Village Shop (22 items) & Achievements (10)
  SHOP_EN: {
    hero_lee: { title: "Rock Lee", desc: "Unlocks Rock Lee as a playable hero (68 HP · Eight Inner Gates & Taijutsu/Stance deck)." },
    hero_tenten: { title: "Tenten", desc: "Unlocks Tenten as a playable hero (Weapon Scrolls & Multi-Hit Barrages)." },
    hero_sasuke: { title: "Sasuke Uchiha", desc: "Unlocks Sasuke Uchiha as a playable hero (Sharingan, Fire Style & Chidori)." },
    ally_shikamaru: { title: "Ally: Shikamaru Nara", desc: "Unlocks Shikamaru Nara as a Tactical Support Ally." },
    ally_sakura: { title: "Ally: Sakura Haruno", desc: "Unlocks Sakura Haruno as a Medical Support Ally." },
    ally_kakashi: { title: "Ally: Kakashi Hatake", desc: "Unlocks Kakashi Hatake as an Elite Support Ally." },
    pack_clones: { title: "Advanced Clones Pack (Naruto)", desc: "Adds Exploding Clone & Shadow Transfer to Naruto's reward pool." },
    pack_kyubi: { title: "Nine-Tails Seal Pack (Naruto)", desc: "Adds Nine-Tails Cloak & Hokage's Resolve to Naruto's reward pool." },
    pack_lee_gates: { title: "Eight Gates Pack (Lee)", desc: "Adds Primary Lotus, Hidden Lotus & Morning Peacock to Lee's pool." },
    pack_tenten_arsenal: { title: "Ultimate Arsenal Pack (Tenten)", desc: "Adds Twin Rising Dragons & Treasured Tools to Tenten's pool." },
    pack_sasuke_raiton: { title: "Lightning & Dragon Pack (Sasuke)", desc: "Adds Chidori, Chidori Stream & Dragon Flame to Sasuke's pool." },
    srelic_rouleau: { title: "Relic: First Hokage's Scroll", desc: "Unlock as starting relic: +1 Chakra on Turn 1 of every combat." },
    srelic_gourde: { title: "Relic: Weighted Shuriken Pouch", desc: "Unlock as starting relic: Clones gain +2 DMG (max +6) when you take damage." },
    srelic_ramen: { title: "Relic: Ichiraku Ramen Bowl", desc: "Unlock as starting relic: Heal +6 HP after every Elite or Boss combat." },
    srelic_fumigene: { title: "Relic: Tactical Smoke Bomb", desc: "Unlock as starting relic: +6 Block and +1 card drawn on Turn 1." },
    srelic_clochette: { title: "Relic: Focus Bell", desc: "Unlock as starting relic: Retained cards cost 1 less Chakra." },
    srelic_bandeau_raye: { title: "Relic: Itachi's Scratched Headband", desc: "Unlock as starting relic: +1 damage on all Clones at end of turn." },
    srelic_parchemin_elements: { title: "Relic: Five Elements Scroll", desc: "Unlock as starting relic: +2 damage on Elemental Jutsu and Attacks." },
    srelic_griffe_kyubi: { title: "Relic: Nine-Tails Claw", desc: "Unlock as starting relic: +3 damage while HP is at 50% or below." },
    rl_blessed_curses: { title: "« Blessed Curse » Relics Pack", desc: "Unlocks 4 high-risk, high-reward Cursed Relics in Roguelike runs." },
    rl_seal_senpo: { title: "Initiative Seal (Senpō · Turn 1)", desc: "Unlocks the Innate Turn-1 Seal at the Seal Workshop." },
    rl_scroll_slot3: { title: "3rd Tactical Scroll Slot", desc: "Carry up to 3 Tactical Scrolls simultaneously during Roguelike runs." }
  },

  ACH_EN: {
    ach_untouchable: { title: "Untouchable", desc: "Win a Roguelike combat without taking any HP damage." },
    ach_heavy_hit: { title: "Devastating Blow", desc: "Deal at least 25 direct HP damage in a single hit." },
    ach_kirin: { title: "Master of Lightning", desc: "Trigger a Kirin Storm elemental reaction (Fire Style × Lightning Style)." },
    ach_seal_master: { title: "Uzumaki Calligrapher", desc: "Engrave a Fūinjutsu Seal onto a technique." },
    ach_rich_shinobi: { title: "Leaf Treasurer", desc: "Hold at least 150 Ryō at once during a run." },
    ach_cursed_bearer: { title: "Forbidden Pact", desc: "Equip a « Blessed Curse » Relic during a run." },
    ach_survivor: { title: "Indomitable Will", desc: "Win a Roguelike combat with 10 HP or less remaining." },
    ach_daily_done: { title: "Dedicated Shinobi", desc: "Complete a Daily Challenge run (victory or defeat)." },
    ach_win_genin: { title: "First Expedition", desc: "Complete a full Roguelike run in victory." },
    ach_win_rank2: { title: "Village Elite", desc: "Win a Roguelike run at Rank 2 (Special Jōnin) or higher." }
  },

  // 10. Exact String Map (Static HTML + Modals + Buttons + Tags + Glossary + Keybinds)
  EXACT_EN: {
    "Paramètres du Jeu": "Game Settings",
    "Langue / Language :": "Language:",
    "Taille du texte :": "Text Size:",
    "Compacte": "Compact",
    "Normale": "Normal",
    "Grande": "Large",
    "Touches & Raccourcis (Combat)": "Controls & Keybinds (Combat)",
    "Réinitialiser": "Reset",
    "Sauvegarder": "Save",
    "Retour au menu principal": "Back to Main Menu",
    "Fermer": "Close",
    "Activer Allié": "Trigger Ally",
    "Actif / Chakra": "Hero Active / Chakra",
    "Appuie sur une touche...": "Press any key...",
    "Afficher directement les parchemins du Hokage déroulés": "Show Hokage Mission Scrolls already unrolled",
    "Passer automatiquement la vidéo d'invocation (animation sprite)": "Skip Summon video cut-in automatically (use sprite animation)",
    "Combat rapide (accélère les animations et tours ennemis)": "Fast Combat (speed up animations & enemy turns)",
    "Mode Test : Tout débloquer (héros, alliés & cartes)": "Test Mode: Unlock All (heroes, allies & cards)",
    "📜 Histoire": "📜 Story Mode",
    "🌀 Roguelike": "🌀 Roguelike",
    "Jouable": "Playable",
    "JOUABLE": "PLAYABLE",
    "🏯 Boutique du Village": "🏯 Village Shop",
    "⚙️ Options": "⚙️ Settings",
    "Options": "Settings",
    "▶ Continuer la mission": "▶ Continue Mission",
    "Nouvelle partie (Prologue & Arc 1)": "New Game (Prologue & Arc 1)",
    "Chapitre 2 · Forêt de la Mort": "Chapter 2 · Forest of Death",
    "Chapitre 3 · Examen & Konoha": "Chapter 3 · Chūnin Exams & Konoha Crush",
    "Chapitre 4 · Vallée de la Fin": "Chapter 4 · Valley of the End",
    "Rejouer le tutoriel Mizuki": "Replay Mizuki Tutorial",
    "← Retour": "← Back",
    "← Menu": "← Menu",

    // Combat HUD & Cards
    "Fin du tour": "End Turn",
    "FIN DU TOUR": "END TURN",
    "ESPACE": "SPACE",
    "Pioche": "Draw",
    "PIOCHE": "DRAW",
    "Défausse": "Discard",
    "DÉFAUSSE": "DISCARD",
    "Flux Kyūbi": "Kyūbi Surge",
    "Portes": "8 Gates",
    "PORTES": "8 GATES",
    "Arsenal": "Arsenal",
    "Sharingan": "Sharingan",
    "Surchauffe": "Overheat",
    "SURCHAUFFE": "OVERHEAT",
    "Choisis": "Pick 1",
    "Prête": "Ready",
    "Utilisée": "Used",
    "PRÊT": "READY",
    "Vide": "Empty",
    "Parchemin": "Scroll",
    "Éphémère": "Exhaust",
    "ÉPHÉMÈRE": "EXHAUST",
    "Ouverture": "Opening",
    "Finisher": "Finisher",
    "Sacrifice Tout": "Sacrifice All",
    "Dissipation": "Cleanse",
    "🔥 Katon": "🔥 Fire Style",
    "⚡ Raiton": "⚡ Lightning Style",
    "⚔️ Avant-garde": "⚔️ Vanguard",
    "🛡️ Repli": "🛡️ Retreat",
    "🌪️ Zone (AoE)": "🌪️ AoE",
    "🧭 Inné (T1)": "🧭 Innate (T1)",
    "Fléau": "Curse",
    "attaque": "attack",
    "defense": "defense",
    "clone": "clone",
    "chakra": "chakra",
    "taijutsu": "taijutsu",
    "objet": "weapon",
    "curse": "curse",
    "💀 Vaincu": "💀 Defeated",
    "🎯 Cible": "🎯 Target",
    "🔒 Arrière": "🔒 Backline",
    "Hors combat": "Defeated",
    "Bloqué": "Blocked",
    "Relique : Aucune": "Relic: None",
    "À toi de jouer, Naruto !": "Your turn, Naruto!",
    "Pas assez de Chakra !": "Not enough Chakra!",
    "Canalisation en cours !": "Channeling Attack!",
    "Cache prêt": "Cache ready",
    "Mise en cache des assets…": "Caching game assets…",

    // Keyword Glossary (ui_overhaul.js)
    "+25% dégâts sur tes attaques, mais tu subis +2 dégâts par coup ennemi.": "+25% damage on your Attacks, but take +2 damage per enemy hit.",
    "+3 Bouclier sur tes défenses, mais -2 dégâts sur tes attaques.": "+3 Block on your Defenses, but -2 damage on your Attacks.",
    "🔥 Katon / Brûlure": "🔥 Fire Style / Burn",
    "Inflige des dégâts perçants en fin de tour. Frappe avec un Raiton pour déclencher Orage Kirin !": "Deals Piercing damage at end of turn. Strike with Lightning Style to trigger Kirin Storm!",
    "⚡ Raiton / Kirin": "⚡ Lightning Style / Kirin",
    "Sur une cible Brûlée : consomme la Brûlure pour +10 dégâts perçants et -4 ATK ennemie.": "On a Burning target: consumes Burn for +10 Piercing DMG and -4 enemy ATK.",
    "👁️ Marque Sharingan": "👁️ Sharingan Mark",
    "Ta prochaine attaque contre cette cible inflige +50% dégâts.": "Your next Attack against this target deals +50% damage.",
    "⚡ Ouverture": "⚡ Opening",
    "Bonus déclenché uniquement si cette carte est la 1ère jouée du tour.": "Bonus triggers only if this is the 1st card played this turn.",
    "🔥 Éphémère": "🔥 Exhaust",
    "Retirée du combat après utilisation (revient au combat suivant).": "Removed for the rest of combat after use (returns next fight).",
    "🔒 Rétention": "🔒 Retain",
    "Reste dans ta main en fin de tour au lieu d'être défaussée.": "Stays in your hand at end of turn instead of being discarded.",
    "Démarre toujours dans ta main au Tour 1 de chaque combat.": "Always starts in your opening hand on Turn 1.",
    "🗡️ Perçant": "🗡️ Piercing",
    "Ignore complètement le Bouclier ennemi.": "Completely ignores enemy Block.",

    // Setup, Resume Modal & Map
    "Préparation de l'Expédition Shinobi": "Shinobi Expedition Setup",
    "1. Shinobi": "1. Shinobi",
    "2. Relique de départ": "2. Starting Relic",
    "4. Modificateur de Run": "4. Run Modifier",
    "Relique de départ": "Starting Relic",
    "Conditions du Run": "Run Conditions",
    "⚔️ Lancer l'Expédition →": "⚔️ Launch Expedition →",
    "📅 Défi du Jour": "📅 Daily Challenge",
    "Carte Tactique du Pays du Feu · 11 Étages": "Land of Fire Tactical Map · 11 Floors",
    "Carte d'Embranchements": "Branching Map",
    "Choisis ta route parmi les embranchements disponibles.": "Choose your path among available routes.",
    "⏸️ Menu Principal": "⏸️ Main Menu",
    "Abandonner": "Abandon Run",
    "Expédition en cours": "Active Expedition",
    "Reprendre ton Run Roguelike ?": "Resume Your Roguelike Run?",
    "Une partie est déjà en cours avec": "A run is already in progress with",
    "▶ Reprendre la partie": "▶ Resume Run",
    "⚔️ Nouvelle expédition": "⚔️ New Expedition",
    "Annuler": "Cancel",

    // Village Shop & End Run
    "Boutique du Village · Points de Mérite": "Village Shop · Merit Points",
    "🏯 Boutique de Déblocages de Konoha": "🏯 Hidden Leaf Unlock Shop",
    "Dépense tes Points de Mérite librement pour débloquer Shinobis, Compagnons, Packs de Cartes et Bonus Roguelike.": "Spend your Merit Points freely to unlock Shinobi, Allies, Relics, Card Packs, and Roguelike Perks.",
    "Actif dans tes runs": "Active in your runs",
    "✅ Débloqué": "✅ Unlocked",
    "✅ Accompli": "✅ Completed",
    "Victoire !": "Victory!",
    "Défaite": "Defeat",
    "FIN DU RUN ROGUELIKE": "ROGUELIKE RUN ENDED",
    "Choisis une récompense :": "Choose a reward:",
    "Nouveau Run": "New Run",
    "Menu Principal": "Main Menu",
    "Continuer sans ajouter de carte": "Skip Reward",
    "Retour au menu": "Back to Menu",

    // Special Rooms (Merchant, Fuinjutsu, Fusion, Fuja Hoin, Abyss, Hokage Office, Campfire)
    "Marchand Shinobi": "Shinobi Merchant",
    "💰 Marchand Shinobi": "💰 Shinobi Merchant",
    "Techniques à vendre (achats illimités tant que tu as des Ryō)": "Techniques for Sale (unlimited purchases while you have Ryō)",
    "Relique Passive": "Passive Relic",
    "1 seule relique max par visite": "Max 1 relic per visit",
    "Quota atteint (1/1)": "Limit reached (1/1)",
    "Épuration & Bannissement": "Purge & Banish",
    "Supprime 1 carte de ton deck (1×/visite).": "Remove 1 card from your deck (1×/visit).",
    "✨ Purifier Pacte des Abysses (55 Ryō)": "✨ Purify Abyss Pact (55 Ryō)",
    "Retire la contrepartie tout en conservant le bonus permanent !": "Removes the drawback while keeping the permanent bonus!",
    "Quitter le Marchand →": "Leave Merchant →",
    "Quitter le Marchand": "Leave Merchant",
    "🏯 Bureau du Hokage": "🏯 Hokage's Office",
    "Refuser toute mission (+10 Ryō)": "Decline all missions (+10 Ryō)",
    "Signer la Mission sélectionnée →": "Sign Selected Mission →",
    "🖋️ Atelier de Fūinjutsu": "🖋️ Fūinjutsu Seal Workshop",
    "Atelier de Fūinjutsu": "Fūinjutsu Seal Workshop",
    "Art des Sceaux Uzumaki · Gravure sur Technique": "Uzumaki Sealing Art · Technique Engraving",
    "Choisis un Sceau d'encre puis sélectionne une technique compatible de ton deck pour le graver (1 sceau max par carte).": "Choose an ink Seal, then select a compatible technique in your deck to engrave it (max 1 seal per card).",
    "1. Sceaux disponibles": "1. Available Seals",
    "Quitter sans graver (+15 Ryō)": "Leave without engraving (+15 Ryō)",
    "⚗️ Fusion de Techniques": "⚗️ Jutsu Fusion",
    "Alchimie Shinobi · Ninjutsu Kōgō": "Shinobi Alchemy · Ninjutsu Fusion",
    "Quitter sans fusionner (+15 Ryō)": "Leave without fusing (+15 Ryō)",
    "Fusionner les 2 techniques →": "Fuse Both Techniques →",
    "✔ Choisie": "✔ Selected",
    "🔯 Salle du Sceau d'Endiguement": "🔯 Sealing Chamber (Fūja Hōin)",
    "Chambre Secrète de Konoha · Fūja Hōin": "Hidden Leaf Secret Chamber · Fūja Hōin",
    "Les inscriptions tracées par Kakashi pulsent sur les murs. Chaque pacte ici exige une contrepartie immédiate.": "Kakashi's inscriptions pulse across the walls. Every pact here demands an immediate price.",
    "🔯 Libérer le Sceau Maudit (Améliore 2 cartes + · Ajoute 1 Fléau Sceau Instable)": "🔯 Unleash the Cursed Seal (Upgrade 2 cards + · Add 1 Unstable Seal Curse)",
    "Renforce immédiatement 2 techniques de ton deck, mais insère un Fléau Sceau Instable (retirable chez le Marchand).": "Immediately upgrades 2 techniques in your deck, but adds an Unstable Seal Curse (removable at the Merchant).",
    "🩸 Offrande de Chakra (Sacrifie 1 carte au hasard → +15 Chance & +20 Ryō)": "🩸 Chakra Offering (Sacrifice 1 random card → +15 Luck & +20 Ryō)",
    "⚔️ Invocation d'Épreuve (Combat éclair risqué → Relique rare si victoire)": "⚔️ Trial Summoning (Risky blitz fight → Rare Relic on victory)",
    "Affronte un gardien d'élite. Si tu perds, tu ne meurs pas mais tu perds l'événement et conserves les dégâts subis !": "Fight an elite guardian. If you lose, you survive but forfeit the reward and keep all damage taken!",
    "Quitter la salle sans toucher aux sceaux": "Leave the chamber without touching the seals",
    "🌑 Autel des Abysses Shinobi": "🌑 Shinobi Abyss Shrine",
    "Sanctuaire Interdit · Résonance & Abysses": "Forbidden Shrine · Resonance & Abyss",
    "Scelle une bénédiction de Résonance en Chaîne ou accepte un Pacte des Abysses (purifiable contre 55 Ryō chez le Marchand).": "Seal a Chain Resonance blessing or accept an Abyss Pact (purifiable for 55 Ryō at the Merchant).",
    "⚡ Chaîne d'Âme : Flux Vif (6 DMG automatiques)": "⚡ Soul Chain: Swift Flow (6 auto DMG)",
    "Chaque fois que tu joues une carte à 0 Chakra ou une carte d'Ouverture, une salve de kunais inflige 6 dégâts supplémentaires.": "Whenever you play a 0-Cost or Opening card, a volley of kunai deals 6 bonus damage.",
    "🤝 Chaîne d'Âme : Soutien & Sacrifice (6 DMG automatiques)": "🤝 Soul Chain: Support & Sacrifice (6 auto DMG)",
    "Chaque activation de ton Allié de soutien ou sacrifice de Clone déclenche 6 dégâts réflexes.": "Every Support Ally trigger or Clone sacrifice deals 6 reflex damage.",
    "🩸 Pacte des Abysses : +1 Chakra Max Permanent (Contrepartie : Élites +12 Bouclier)": "🩸 Abyss Pact: +1 Permanent Max Chakra (Drawback: Elites start with +12 Block)",
    "Gagne immédiatement +1 Chakra maximum, mais les ennemis Élites et Boss débutent avec +12 Bouclier tant que le pacte n'est pas purifié.": "Gain +1 Max Chakra immediately, but Elite & Boss enemies start with +12 Block until purified.",
    "🎭 Relique « Malédiction Bénie » Aléatoire (Risque / Pouvoir Massif)": "🎭 Random « Blessed Curse » Relic (High Risk / Massive Power)",
    "Reçois une Relique maudite puissante (Masque ANBU, Marque Maudite, Kunai de Minato ou Éventail de Madara).": "Receive a powerful Cursed Relic (ANBU Mask, Curse Mark, Minato's Kunai, or Madara's Fan).",
    "Quitter l'autel": "Leave the Shrine",
    "🔥 Choisis une carte à retirer": "🔥 Choose a Card to Remove",
    "🚫 Choisis une carte à BANNIR du run": "🚫 Choose a Card to BANISH from this Run",
    "Maison de Tazuna (Feu de Camp)": "Tazuna's House (Campfire)",
    "Repose-toi et prépare-toi pour l'affrontement décisif sur le pont.": "Rest and prepare for the decisive clash on the bridge.",
    "Dormir (+25 PV)": "Rest (+25 HP)",
    "Forger une technique (+)": "Upgrade a Technique (+)",
    "Méditer (-1 Carte)": "Meditate (-1 Card)",

    // Duo, Replace Ally, Second Wind, Story & Tutorial
    "✨ SYNERGIE DUO SECRÈTE ACTIVÉE !": "✨ SECRET DUO SYNERGY ACTIVATED!",
    "⚠️ Emplacement de Soutien Occupé": "⚠️ Support Slot Occupied",
    "Remplacer ton compagnon actif ?": "Replace Your Active Ally?",
    "Tu es déjà accompagné par": "You are already accompanied by",
    "Ravitaillement de terrain (+25 Ryō & +8 Chance)": "Field Resupply (+25 Ryō & +8 Luck)",
    "Débloque d'autres Compagnons (Shikamaru, Sakura, Kakashi) à la Boutique du Village.": "Unlock more Allies (Shikamaru, Sakura, Kakashi) in the Village Shop.",
    "SECOND SOUFFLE !": "SECOND WIND!",
    "+8 Bouclier · +1 Chakra": "+8 Block · +1 Chakra",
    "Passer le tutoriel →": "Skip Tutorial →",
    "Quitter le tutoriel": "Exit Tutorial",
    "Réessayer": "Retry",
    "Commencer le Pays des Vagues →": "Start Land of Waves →",
    "Iruka est blessé. Mizuki veut le parchemin : protège ton maître !": "Iruka is wounded. Mizuki wants the scroll: protect your master!",
    "Iruka reconnaît ta valeur. Tu es prêt pour ta première mission !": "Iruka acknowledges your strength. You are ready for your first mission!",
    "Naruto est à terre. Réessaie ou passe directement à l’histoire.": "Naruto is down. Retry or jump straight into Story Mode.",
    "1/3 · Clique sur Coup de Poing pour attaquer. Son coût en chakra est indiqué en haut.": "1/3 · Click Shinobi Strike to attack. Its Chakra cost is shown in the top corner.",
    "2/3 · Mizuki annonce 6 dégâts. Joue Kawarimi pour obtenir 6 de bouclier.": "2/3 · Mizuki intends to deal 6 damage. Play Substitution Jutsu to gain 6 Block.",
    "2/3 · Ton bouclier est prêt. Termine le tour pour laisser Mizuki attaquer.": "2/3 · Your Block is ready. End your turn to let Mizuki attack.",
    "3/3 · À toi de riposter : joue Kage Bunshin pour créer deux clones.": "3/3 · Time to counterattack: play Shadow Clone Jutsu to summon two Clones.",
    "À toi de jouer ! Les clones infligent chacun 3 dégâts à chaque fin de tour. Termine le combat.": "Your turn! Each Clone deals 3 damage at the end of every turn. Finish the fight!",
    "Embranchement Tactique": "Tactical Fork",
    "Carrefour de Nami no Kuni : choisis ton itinéraire vers le pont !": "Land of Waves Crossroads: choose your route to the bridge!",
    "Carrefour de la Forêt : quelle équipe embusquer pour obtenir un parchemin ?": "Forest Crossroads: which squad will you ambush for a scroll?",
    "Entraînement avant la finale : choisis ton maître !": "Pre-Finals Training: choose your mentor!",
    "❄️ Affronter Haku (Élite · Relique)": "❄️ Challenge Haku (Elite · Relic)",
    "🍜 Sentier caché · Maison de Tazuna (Campement)": "🍜 Hidden Trail · Tazuna's House (Campfire)",
    "🎵 Équipe du Son (Parchemin Terre)": "🎵 Sound Squad (Earth Scroll)",
    "🌧️ Équipe de la Pluie (Parchemin Ciel)": "🌧️ Rain Squad (Heaven Scroll)",
    "🥷 Jiraiya (Contrôle du Chakra)": "🥷 Jiraiya (Chakra Control)",
    "🐸 Gamabunta (Garde de l'Invocateur)": "🐸 Gamabunta (Summoner's Guard)",
    "Appuie sur ESPACE ou clique pour passer": "Press SPACE or click to skip",
    "Port": "Harbor",
    "Marais": "Swamp",
    "Mercenaires de Gatô": "Gato's Mercenaries",
    "Frères Démons (Gôzu & Meizu)": "Demon Brothers (Gōzu & Meizu)",
    "Haku aux Miroirs de Glace": "Haku of the Crystal Ice Mirrors",
    "Équipe rivale": "Rival Squad",
    "Équipe du Son": "Sound Squad",
    "Équipe de la Pluie": "Rain Squad",
    "Kiba et Akamaru": "Kiba & Akamaru",
    "Sasuke Uchiwa (Vallée de la Fin)": "Sasuke Uchiha (Valley of the End)",
    "Itachi Uchiwa": "Itachi Uchiha"
  },

  // 11. Ordered Regex Patterns (STRICTLY VALID PAIRS — NO SPARSE HOLES!)
  REGEX_EN: [
    [/^Volume Général\s*:/, "Master Volume:"],
    [/^Volume Musique\s*:/, "Music Volume:"],
    [/^Volume Effets Sonores \(SFX\)\s*:/, "SFX Volume:"],
    [/^Taille des cartes\s*:/, "Card Size:"],
    [/^Taille des sprites \(héros & ennemis\)\s*:/, "Sprite Size (Heroes & Enemies):"],
    [/^Taille du HUD & boutons\s*:/, "HUD & Button Size:"],
    [/^Carte slot (\d+)$/, "Card Slot $1"],
    [/^Mise en cache \((\d+)\/(\d+)\)…$/, "Caching assets ($1/$2)…"],

    // Split text nodes in Setup, Resume Popup, Threat Badge, Fusion, Replace Ally
    [/^3\. Rang Ninja \(/, "3. Ninja Rank ("],
    [/^Deck de départ \((\d+) cartes\)$/, "Starting Deck ($1 cards)"],
    [/^Roguelike · Victoires : (\d+) · Record : (\d+) pts$/, "Roguelike · Wins: $1 · Best: $2 pts"],
    [/^🎖️ Rang (\d+) · ([^()]+) \(×([^)]+)\)$/, "🎖️ Rank $1 · $2 (×$3)"],
    [/^Une partie est déjà en cours avec\b/, "A run is already in progress with"],
    [/^\(Rang ([^·]+) · Étage (\d+\/\d+) · PV (\d+\/\d+)\)\.$/, "(Rank $1 · Floor $2 · HP $3)."],
    [/^⚠️ (\d+) entrants ·$/, "⚠️ $1 incoming ·"],
    [/^🛡️ (\d+) entrants ·$/, "🛡️ $1 incoming ·"],
    [/^-(\d+) PV nets$/, "-$1 net HP"],
    [/^⚠️ (\d+) entrants · -(\d+) PV nets$/, "⚠️ $1 incoming · -$2 net HP"],
    [/^🛡️ (\d+) entrants · Bloqué$/, "🛡️ $1 incoming · Blocked"],
    [/^(\d+)\s*\/\s*(\d+)\s*PV$/, "$1 / $2 HP"],
    [/^❤️ (\d+) PV$/, "❤️ $1 HP"],
    [/^(\d+) PV$/, "$1 HP"],
    [/^Pillage (\d+)$/, "Plunder $1"],
    [/^💀 LÉTAL$/, "💀 LETHAL"],
    [/^Bouclier\s*:\s*(\d+)$/, "Block: $1"],
    [/^Clones actifs\s*:\s*(\d+)$/, "Active Clones: $1"],
    [/^Dégâts requis\s*:\s*(\d+)\s*\/\s*(\d+)$/, "Damage needed: $1 / $2"],

    // Map Header
    [/^Rang ([^·]+) · PV (\d+\/\d+) · 💰 (\d+) Ryō · 🍀 (\d+) \(([^)]+)\)$/, "Rank $1 · HP $2 · 💰 $3 Ryō · 🍀 $4 ($5)"],
    [/^Étage (\d+\/\d+) · Élites : (\d+\/\d+) · Reliques : (\d+\/\d+) · Relances : (\d+)(.*)$/, "Floor $1 · Elites: $2 · Relics: $3 · Rerolls: $4$5"],

    // Village Shop tabs & buttons
    [/^Tout \((\d+)\)$/, "All ($1)"],
    [/^🥷 Héros \((\d+)\)$/, "🥷 Heroes ($1)"],
    [/^🤝 Compagnons \((\d+)\)$/, "🤝 Allies ($1)"],
    [/^🏺 Reliques \((\d+)\)$/, "🏺 Relics ($1)"],
    [/^🎴 Packs Cartes \((\d+)\)$/, "🎴 Card Packs ($1)"],
    [/^🌀 Roguelike \((\d+)\)$/, "🌀 Roguelike ($1)"],
    [/^🏅 Hauts Faits \((\d+\/\d+)\)$/, "🏅 Achievements ($1)"],
    [/^Débloquer \((\d+) pts\)$/, "Unlock ($1 pts)"],
    [/^Manque (\d+) pts$/, "Need $1 more pts"],

    // Merchant, Fuinjutsu, Fusion, Fuja Hoin, Rewards, Summary
    [/^Bourse : (\d+) Ryō · Reliques portées : (\d+\/\d+)$/, "Pouch: $1 Ryō · Equipped Relics: $2"],
    [/^Bannir : (\d+\/\d+) run$/, "Banish: $1 run"],
    [/^🔥 Retirer une carte \((\d+) Ryō\)$/, "🔥 Remove a Card ($1 Ryō)"],
    [/^🚫 Bannir une carte \((\d+) Ryō\)$/, "🚫 Banish a Card ($1 Ryō)"],
    [/^Tour du Hokage · Ordres de Mission \(Chance (\d+)\)$/, "Hokage Tower · Mission Orders (Luck $1)"],
    [/^Échoppe Itinérante · Chance (\d+) \(([^)]+)\)$/, "Traveling Shop · Luck $1 ($2)"],
    [/^Épuration de Deck \((\d+) Ryō\)$/, "Deck Purge ($1 Ryō)"],
    [/^Bannissement Définitif · Run Actuel \((\d+) Ryō\)$/, "Permanent Banish · Current Run ($1 Ryō)"],
    [/^2\. Cartes compatibles dans ton deck \((\d+)\)$/i, "2. Compatible Cards in Your Deck ($1)"],
    [/^Sélectionne$/, "Select"],
    [/^2 cartes$/, "2 cards"],
    [/^de ton deck pour les fusionner en 1 seule technique hybride \(coût = max des deux\)\.$/, "from your deck to fuse them into 1 hybrid technique (cost = higher of the two)."],
    [/^Sacrifie 1 carte aléatoire de ton deck \((\d+)% de chance d'épargner tes cartes améliorées \+ grâce à ta Chance\)\.$/, "Sacrifice 1 random card from your deck ($1% chance to spare your upgraded + cards thanks to your Luck)."],
    [/^Draft \(([^·]+) · Chance (\d+)\) : choisis 1 technique parmi (\d+) ou passe \(\+5 PV\)\.$/, "Draft ($1 · Luck $2): choose 1 technique out of $3 or skip (+5 HP)."],
    [/^RUN ROGUELIKE REMPORTÉ · RANG (.+) !$/, "ROGUELIKE VICTORY · RANK $1!"],
    [/^Score final : (\d+) pts \(×([^)]+)\) · Étapes : (\d+) · Élites : (\d+)(.*)$/, "Final Score: $1 pts (×$2) · Floors: $3 · Elites: $4$5"],
    [/^Garder (.+)$/, "Keep $1"],
    [/^Remplacer par (.+)$/, "Replace with $1"],
    [/^🏆 Carte MVP : /, "🏆 MVP Card: "],
    [/^⚔️ Dégâts infligés : /, "⚔️ Damage Dealt: "],
    [/^💥 Plus gros coup : /, "💥 Biggest Hit: "],
    [/^🩸 Dégâts subis : /, "🩸 Damage Taken: "],
    [/^🎴 Cartes au deck : /, "🎴 Deck Size: "],
    [/^📜 Historique des (\d+) derniers runs$/, "📜 Last $1 Runs History"],
    [/^🏅 HAUT FAIT DÉBLOQUÉ · \+(\d+) PTS MÉRITE$/, "🏅 ACHIEVEMENT UNLOCKED · +$1 MERIT PTS"],
    [/^Victoire · (.+)$/, "Victory · $1"],
    [/^Étape (\d+\/\d+)\s*:\s*(.+)$/, "Stage $1: $2"],
    [/^Étape Finale\s*:\s*(.+)$/, "Final Stage: $1"],
    [/\[(\d+)% de réussite\]/g, "[$1% success]"],
    [/Modificateur de salle \(([^)]+)\)\s*:/g, "Room Mutator ($1):"],
    [/^🔥 SECOND SOUFFLE \(≤35% (PV|HP) · 1×\/combat\) ! Acculé, (.+) gagne \+8 (Bouclier|Block) et \+1 Chakra !$/, "🔥 SECOND WIND (≤35% HP · 1×/combat)! Cornered, $2 gains +8 Block and +1 Chakra!"],

    // Enemy Intents
    [/^64 Paumes · 4 × 4 dégâts ; inflige 16 dégâts ce tour pour interrompre$/, "64 Palms · 4×4 DMG; deal 16 DMG this turn to interrupt"],
    [/^Tombeau du désert · 16 dégâts ; interruption à 16$/, "Sand Coffin · 16 DMG; interrupt at 16"],
    [/^Tempête de sable · 4 × 5 dégâts ; interruption à 20$/, "Sandstorm · 4×5 DMG; interrupt at 20"],
    [/^Assaut final · 22 dégâts ; inflige 18 dégâts ce tour pour l’interrompre$/, "Final Assault · 22 DMG; deal 18 DMG to interrupt"],
    [/^Assaut · 20 dégâts ; inflige 18 dégâts ce tour pour l’interrompre$/, "Assault · 20 DMG; deal 18 DMG to interrupt"],
    [/^Jūken · 8 dégâts ; prochain tour : −1 chakra$/, "Gentle Fist · 8 DMG; next turn: -1 Chakra"],
    [/^Déferlement · 14 bouclier et dissipe les clones$/, "Surge · 14 Block & dispels Clones"],
    [/^Protège son allié · 8 bouclier \(\+5 PV soin\)$/, "Protects ally · 8 Block (+5 HP heal)"],
    [/^Piège à Fil · 6 bouclier \(4e\+ carte = -4 PV\)$/, "Wire Trap · 6 Block (4th+ card = -4 HP)"],
    [/^Armure de sable · (\d+) bouclier$/, "Sand Armor · $1 Block"],
    [/^Vague de sable · (\d+) dégâts$/, "Sand Wave · $1 DMG"],
    [/^Griffe de Shukaku · (\d+) dégâts$/, "Shukaku Claw · $1 DMG"],
    [/^Genjutsu · (\d+) doubles protecteurs$/, "Genjutsu · $1 Illusion Decoys"],
    [/^Résonance · prochaine protection −4$/, "Resonance · next Block -4"],
    [/^Constriction · 6 dégâts, prochaine pioche −1$/, "Constriction · 6 DMG, next draw -1"],
    [/^Souffle · 11 dégâts, détruit les clones$/, "Blast · 11 DMG, destroys Clones"],
    [/^Clochettes · ajoute une Distraction$/, "Bells · adds a Distraction Curse"],
    [/^Pression meurtrière · Distraction$/, "Killing Intent · adds Distraction"],
    [/^Couvre Kiba · 6 bouclier à son allié$/, "Covers Kiba · +6 Block to ally"],

    // General fallback word replacements
    [/\bMercenaires de Gatô\b/g, "Gato's Mercenaries"],
    [/\bÉclaireur rival\b/g, "Rival Scout"],
    [/\bSerpent géant\b/g, "Giant Serpent"],
    [/\bAssaillant\b/g, "Rival Striker"],
    [/\bSoutien\b/g, "Rival Medic"],
    [/\bBrigands du Port\b/g, "Harbor Bandits"],
    [/\bFrères Démons\b/g, "Demon Brothers"],
    [/\bSasuke Uchiwa\b/g, "Sasuke Uchiha"],
    [/\bItachi Uchiwa\b/g, "Itachi Uchiha"],
    [/\bUchiwa\b/g, "Uchiha"],
    [/\bForêt de la Mort\b/g, "Forest of Death"],
    [/\bExamen Chūnin\b/g, "Chūnin Exams"],
    [/\bVallée de la Fin\b/g, "Valley of the End"],
    [/\bPays des Vagues\b/g, "Land of Waves"],
    [/\bNami no Kuni\b/g, "Land of Waves"],
    [/\bPV\b/g, "HP"],
    [/\bBouclier\b/g, "Block"],
    [/\bbouclier\b/g, "Block"],
    [/\bdégâts\b/g, "damage"],
    [/\btours\b/g, "turns"],
    [/\btour\b/g, "turn"],
    [/\bPioche\b/g, "Draw"],
    [/\bDéfausse\b/g, "Discard"],
    [/\bChance\b/g, "Luck"],
    [/\bÉtage\b/g, "Floor"],
    [/\bReliques\b/g, "Relics"],
    [/\bRelique\b/g, "Relic"],
    [/\bSceaux\b/g, "Seals"],
    [/\bSceau\b/g, "Seal"],
    [/\bRang\b/g, "Rank"],
    [/\bvictoires\b/g, "wins"],
    [/\bvictoire\b/g, "win"],
    [/\bsoin\b/g, "heal"]
  ],

  init() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      this.lang = (saved === "fr" || saved === "en") ? saved : "en";
    } catch (_) {
      this.lang = "en";
    }
    document.documentElement.lang = this.lang;

    const sel = document.getElementById("lang-select");
    if (sel) sel.value = this.lang;

    if (this.lang === "en") {
      document.title = "Naruto · Shinobi Deckbuilder";
      try {
        this.localizeDataPools();
      } catch (err) {
        console.warn("ShinobiI18N localizeDataPools:", err);
      }
      this.translateSubtree(document.body);
      this.startObserver();
      setTimeout(() => this.translateSubtree(document.body), 120);
      setTimeout(() => this.translateSubtree(document.body), 600);
    }
  },

  setLang(newLang) {
    const clean = newLang === "fr" ? "fr" : "en";
    try { localStorage.setItem(this.STORAGE_KEY, clean); } catch (_) {}
    if (clean !== this.lang) {
      location.reload();
    }
  },

  tStr(str) {
    if (this.lang !== "en" || !str || typeof str !== "string") return str;
    const trimmed = str.trim();
    if (!trimmed) return str;
    const startIdx = str.indexOf(trimmed);
    const lead = str.slice(0, startIdx);
    const trail = str.slice(startIdx + trimmed.length);

    if (this.EXACT_EN[trimmed]) {
      return lead + this.EXACT_EN[trimmed] + trail;
    }
    let out = trimmed;
    for (let i = 0; i < this.REGEX_EN.length; i++) {
      const pair = this.REGEX_EN[i];
      if (!pair || !pair[0]) continue;
      if (pair[0].test(out)) {
        out = out.replace(pair[0], pair[1]);
      }
    }
    return lead + out + trail;
  },

  localizeDataPools() {
    const patchCardList = (arr) => {
      if (!Array.isArray(arr)) return;
      arr.forEach(c => {
        if (!c || !c.id) return;
        const tr = this.CARDS_EN[c.id];
        if (tr) { c.name = tr.name; c.desc = tr.desc; }
      });
    };

    if (typeof CARDS_POOL !== "undefined") patchCardList(CARDS_POOL);
    if (typeof CURSE_POOL !== "undefined") patchCardList(CURSE_POOL);
    if (typeof ARC4_REWARDS !== "undefined") patchCardList(ARC4_REWARDS);
    if (typeof EXAM_REWARDS !== "undefined") patchCardList(EXAM_REWARDS);
    if (typeof TRAINING_REWARDS !== "undefined") patchCardList(TRAINING_REWARDS);

    if (typeof RELICS_POOL !== "undefined" && Array.isArray(RELICS_POOL)) {
      RELICS_POOL.forEach(r => {
        const tr = this.RELICS_EN[r.id];
        if (tr) { r.name = tr.name; r.desc = tr.desc; }
      });
    }

    if (typeof RELIC_EVOLUTIONS !== "undefined" && RELIC_EVOLUTIONS) {
      Object.keys(this.RELIC_EVOS_EN).forEach(k => {
        if (RELIC_EVOLUTIONS[k]) {
          RELIC_EVOLUTIONS[k].evolvedName = this.RELIC_EVOS_EN[k].evolvedName;
          RELIC_EVOLUTIONS[k].evolvedDesc = this.RELIC_EVOS_EN[k].evolvedDesc;
        }
      });
    }

    if (typeof HEROES_POOL !== "undefined" && Array.isArray(HEROES_POOL)) {
      HEROES_POOL.forEach(h => {
        const tr = this.HEROES_EN[h.id];
        if (tr) {
          h.name = tr.name;
          h.title = tr.title;
          if (h.activeAbility) {
            h.activeAbility.name = tr.abilityName;
            h.activeAbility.desc = tr.abilityDesc;
          }
        }
      });
    }

    if (typeof FUINJUTSU_SEALS !== "undefined" && Array.isArray(FUINJUTSU_SEALS)) {
      FUINJUTSU_SEALS.forEach(s => {
        const tr = this.SEALS_EN[s.id];
        if (tr) { s.name = tr.name; s.desc = tr.desc; }
      });
    }

    if (typeof AFFINITY_SEALS !== "undefined" && Array.isArray(AFFINITY_SEALS)) {
      AFFINITY_SEALS.forEach(a => {
        const tr = this.AFFINITY_EN[a.id];
        if (tr) { a.name = tr.name; a.desc = tr.desc; }
      });
    }

    if (typeof SUMMON_ALLIES_POOL !== "undefined" && Array.isArray(SUMMON_ALLIES_POOL)) {
      SUMMON_ALLIES_POOL.forEach(a => {
        const tr = this.ALLIES_EN[a.id];
        if (tr) {
          a.name = tr.name;
          a.desc = tr.desc;
          if (tr.role) a.role = tr.role;
        }
      });
    }

    if (typeof DUO_SYNERGIES !== "undefined" && Array.isArray(DUO_SYNERGIES)) {
      DUO_SYNERGIES.forEach(d => {
        const tr = this.DUOS_FULL_EN[d.id];
        if (tr) { d.name = tr.name; d.desc = tr.desc; }
      });
    }

    if (typeof TACTICAL_SCROLLS_POOL !== "undefined" && Array.isArray(TACTICAL_SCROLLS_POOL)) {
      TACTICAL_SCROLLS_POOL.forEach(sc => {
        const tr = this.SCROLLS_EN[sc.id];
        if (tr) { sc.name = tr.name; sc.desc = tr.desc; }
      });
    }

    if (typeof NINJA_RANKS !== "undefined" && Array.isArray(NINJA_RANKS)) {
      NINJA_RANKS.forEach(r => {
        const tr = this.RANKS_EN[r.rank];
        if (tr) { r.title = tr.title; r.desc = tr.desc; }
      });
    }

    if (typeof ROGUELIKE_MODIFIERS !== "undefined" && Array.isArray(ROGUELIKE_MODIFIERS)) {
      ROGUELIKE_MODIFIERS.forEach(m => {
        const tr = this.MODIFIERS_EN[m.id];
        if (tr) { m.name = tr.name; m.desc = tr.desc; }
      });
    }

    if (typeof RARITY_META !== "undefined" && RARITY_META) {
      Object.keys(this.RARITY_EN).forEach(k => {
        if (RARITY_META[k]) RARITY_META[k].label = this.RARITY_EN[k];
      });
    }

    if (typeof LUCK_TIERS !== "undefined" && Array.isArray(LUCK_TIERS)) {
      LUCK_TIERS.forEach(t => {
        if (this.LUCK_EN[t.label]) t.label = this.LUCK_EN[t.label];
      });
    }

    if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.nodeTypes) {
      Object.keys(this.NODE_LABELS_EN).forEach(k => {
        if (RoguelikeMode.nodeTypes[k]) RoguelikeMode.nodeTypes[k].label = this.NODE_LABELS_EN[k];
      });
    }

    if (typeof ROOM_MUTATORS !== "undefined" && Array.isArray(ROOM_MUTATORS)) {
      ROOM_MUTATORS.forEach(rm => {
        const tr = this.MUTATORS_EN[rm.id];
        if (tr) {
          rm.name = tr.name;
          rm.shortLabel = tr.shortLabel;
          rm.desc = tr.desc;
        }
      });
    }

    if (typeof HOKAGE_MISSIONS_POOL !== "undefined" && Array.isArray(HOKAGE_MISSIONS_POOL)) {
      HOKAGE_MISSIONS_POOL.forEach(m => {
        const tr = this.MISSIONS_EN[m.id];
        if (tr) {
          m.title = tr.title;
          m.objectiveText = tr.objectiveText;
          m.rewardText = tr.rewardText;
          if (m.buff && tr.buffLabel) m.buff.label = tr.buffLabel;
        }
      });
    }

    const patchEventsList = (list) => {
      if (!Array.isArray(list)) return;
      list.forEach(ev => {
        if (!ev || !ev.id) return;
        const tr = this.EVENTS_EN[ev.id];
        if (!tr) return;
        if (tr.arc) ev.arc = tr.arc;
        if (tr.title) ev.title = tr.title;
        if (tr.desc) ev.desc = tr.desc;
        if (Array.isArray(ev.choices) && Array.isArray(tr.choices)) {
          ev.choices.forEach((ch, idx) => {
            if (tr.choices[idx]) {
              if (tr.choices[idx].title) ch.title = tr.choices[idx].title;
              if (tr.choices[idx].sub) ch.sub = tr.choices[idx].sub;
            }
          });
        }
      });
    };
    if (typeof ROGUELIKE_EXCLUSIVE_EVENTS !== "undefined") patchEventsList(ROGUELIKE_EXCLUSIVE_EVENTS);
    if (typeof STORY_EVENTS_POOL !== "undefined") patchEventsList(STORY_EVENTS_POOL);

    if (typeof ShinobiMetaXP !== "undefined" && Array.isArray(ShinobiMetaXP.SHOP_ITEMS)) {
      ShinobiMetaXP.SHOP_ITEMS.forEach(it => {
        const tr = this.SHOP_EN[it.id];
        if (tr) { it.title = tr.title; it.desc = tr.desc; }
      });
    }

    if (typeof ShinobiAchievements !== "undefined" && Array.isArray(ShinobiAchievements.LIST)) {
      ShinobiAchievements.LIST.forEach(ach => {
        const tr = this.ACH_EN[ach.id];
        if (tr) { ach.title = tr.title; ach.desc = tr.desc; }
      });
    }

    if (typeof STAGES !== "undefined" && Array.isArray(STAGES)) {
      const patchPattern = (pat) => {
        if (!Array.isArray(pat)) return;
        pat.forEach(mv => { if (mv && mv.intent) mv.intent = this.tStr(mv.intent); });
      };
      STAGES.forEach(st => {
        if (st.title) st.title = this.tStr(st.title);
        if (st.objective) st.objective = this.tStr(st.objective);
        if (st.name) st.name = this.tStr(st.name);
        patchPattern(st.pattern);
        patchPattern(st.secondPattern);
        patchPattern(st.phase2Pattern);
        if (Array.isArray(st.members)) {
          st.members.forEach(m => {
            if (m.name) m.name = this.tStr(m.name);
            patchPattern(m.pattern);
            patchPattern(m.secondPattern);
          });
        }
      });
    }
  },

  translateSubtree(root) {
    if (!root || this.lang !== "en") return;
    this._translating = true;
    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      const nodes = [];
      let n;
      while ((n = walker.nextNode())) {
        if (!n.parentElement) continue;
        const tag = n.parentElement.tagName;
        if (tag === "SCRIPT" || tag === "STYLE") continue;
        nodes.push(n);
      }
      nodes.forEach(tn => {
        const orig = tn.nodeValue;
        const next = this.tStr(orig);
        if (next !== orig) tn.nodeValue = next;
      });
      if (root.querySelectorAll) {
        root.querySelectorAll("[title]").forEach(el => {
          const origT = el.getAttribute("title");
          const nextT = this.tStr(origT);
          if (nextT !== origT) el.setAttribute("title", nextT);
        });
      }
    } finally {
      this._translating = false;
    }
  },

  startObserver() {
    if (this._observer || typeof MutationObserver === "undefined") return;
    this._observer = new MutationObserver((mutations) => {
      if (this._translating || this.lang !== "en") return;
      for (const m of mutations) {
        if (m.type === "characterData" && m.target) {
          this._translating = true;
          const next = this.tStr(m.target.nodeValue);
          if (next !== m.target.nodeValue) m.target.nodeValue = next;
          this._translating = false;
        } else if (m.type === "childList") {
          m.addedNodes.forEach(node => {
            if (node.nodeType === 1) this.translateSubtree(node);
            else if (node.nodeType === 3) {
              this._translating = true;
              const next = this.tStr(node.nodeValue);
              if (next !== node.nodeValue) node.nodeValue = next;
              this._translating = false;
            }
          });
        }
      }
    });
    this._observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }
};

window.ShinobiI18N = ShinobiI18N;
ShinobiI18N.init();
