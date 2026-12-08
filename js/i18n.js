// ==========================================
// SHINOBI I18N ENGINE (EN DEFAULT · FR SWITCHABLE)
// Official English Naruto (Viz Media) & Deckbuilder Terminology
// ==========================================
const ShinobiI18N = {
  STORAGE_KEY: "naruto_lang_v1",
  lang: "en",
  _observer: null,
  _translating: false,

  // 1. Complete Card & Curse English Dictionary (Official Viz Media + StS terms)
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
    curse_senbon: { name: "Senbon Needle", desc: "[Curse] Unplayable? Costs 1 Chakra to Exhaust. Deals 3 damage if left in hand." },
    curse_peur: { name: "Killing Intent", desc: "[Curse] Costs 1 Chakra to remove. Drains momentum while in hand." },
    curse_sceau_instable: { name: "Unstable Seal", desc: "[Curse] Costs 1 Chakra. Deals 4 damage at end of turn if unplayed." },
    curse_douleur: { name: "Cursed Pain", desc: "[Curse] Deals 3 damage at end of turn. Exhausts when played." },
    distraction: { name: "Distraction", desc: "Costs 1 Chakra. Exhausts when played; removed after combat." }
  },

  // 2. Relics & Evolutions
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

  // 3. Heroes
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

  // 4. Seals
  SEALS_EN: {
    seal_kogeki: { name: "Power Seal (Kōgeki)", desc: "+3 bonus damage on this card." },
    seal_bogyo: { name: "Bulwark Seal (Bōgyo)", desc: "+4 bonus Block when playing this card." },
    seal_nagare: { name: "Flow Seal (Nagare)", desc: "Draw +1 card when played." },
    seal_zanzo: { name: "Afterimage Seal (Zanzō)", desc: "Grants [Retain] to this card." },
    seal_bunshin: { name: "Clone Seal (Bunshin)", desc: "Summons +1 Clone when played." },
    seal_hiraishin: { name: "Flying Raijin Seal", desc: "Permanently reduces this card's cost by 1 Chakra." },
    seal_senpo: { name: "Initiative Seal (Senpō)", desc: "Grants [Innate]: always starts in your Turn 1 hand." }
  },

  // 5. Allies & Duo Synergies
  ALLIES_EN: {
    gamakichi: { name: "Gamakichi", desc: "Deals damage and summons +1 Clone." },
    shikamaru: { name: "Shikamaru Nara", desc: "Shadow Possession: Weakens enemies and draws cards." },
    sakura: { name: "Sakura Haruno", desc: "Medical Ninjutsu: Restores HP and grants Block." },
    kakashi: { name: "Kakashi Hatake", desc: "Lightning Blade: Heavy Piercing damage and Sharingan Mark." }
  },

  DUOS_EN: {
    duo_naruto_gamakichi: "Toad Duo: +1 Block per active Clone at the end of each turn.",
    duo_lee_sakura: "Konoha Resolve: Heal +3 HP whenever you play 3+ Taijutsu cards in one turn.",
    duo_tenten_shikamaru: "Tactical Formation: First Weapon card each turn deals +4 bonus damage.",
    duo_sasuke_kakashi: "Twin Sharingan: Lightning cards deal +4 damage and apply Sharingan Mark."
  },

  // 6. Ninja Ranks & Modifiers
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

  // 7. Map Node Types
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

  // 8. Village Shop & Achievements
  SHOP_EN: {
    hero_lee: { title: "Rock Lee", desc: "Unlocks Rock Lee as a playable hero (Taijutsu & Eight Inner Gates)." },
    hero_tenten: { title: "Tenten", desc: "Unlocks Tenten as a playable hero (Weapon Scrolls & Barrages)." },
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

  // 9. Exact UI String Map (Static HTML + Dynamic Modals + Story Mode)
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
    "Afficher directement les parchemins du Hokage déroulés": "Show Hokage Mission Scrolls already unrolled",
    "Passer automatiquement la vidéo d'invocation (animation sprite)": "Skip Summon video cut-in automatically (use sprite animation)",
    "Combat rapide (accélère les animations et tours ennemis)": "Fast Combat (speed up animations & enemy turns)",
    "Mode Test : Tout débloquer (héros, alliés & cartes)": "Test Mode: Unlock All (heroes, allies & cards)",
    "📜 Histoire": "📜 Story Mode",
    "🌀 Roguelike": "🌀 Roguelike",
    "Jouable": "Playable",
    "🏯 Boutique du Village": "🏯 Village Shop",
    "⚙️ Options": "⚙️ Settings",
    "▶ Continuer la mission": "▶ Continue Mission",
    "Nouvelle partie (Prologue & Arc 1)": "New Game (Prologue & Arc 1)",
    "Chapitre 2 · Forêt de la Mort": "Chapter 2 · Forest of Death",
    "Chapitre 3 · Examen & Konoha": "Chapter 3 · Chūnin Exams & Konoha Crush",
    "Chapitre 4 · Vallée de la Fin": "Chapter 4 · Valley of the End",
    "Rejouer le tutoriel Mizuki": "Replay Mizuki Tutorial",
    "← Retour": "← Back",
    "← Menu": "← Menu",
    "Fin du tour": "End Turn",
    "FIN DU TOUR": "END TURN",
    "Pioche": "Draw",
    "Défausse": "Discard",
    "Flux Kyūbi": "Kyūbi Surge",
    "Portes": "8 Gates",
    "Arsenal": "Arsenal",
    "Sharingan": "Sharingan",
    "Surchauffe": "Overheat",
    "Choisis": "Pick 1",
    "Prête": "Ready",
    "Utilisée": "Used",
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
    "▶ Reprendre la partie": "▶ Resume Run",
    "⚔️ Nouvelle expédition": "⚔️ New Expedition",
    "Annuler": "Cancel",
    "Boutique du Village · Points de Mérite": "Village Shop · Merit Points",
    "🏯 Boutique de Déblocages de Konoha": "🏯 Hidden Leaf Unlock Shop",
    "Dépense tes Points de Mérite librement pour débloquer Shinobis, Compagnons, Packs de Cartes et Bonus Roguelike.": "Spend your Merit Points freely to unlock Shinobi, Allies, Relics, Card Packs, and Roguelike Perks.",
    "Actif dans tes runs": "Active in your runs",
    "✅ Débloqué": "✅ Unlocked",
    "✅ Accompli": "✅ Completed",
    "Victoire !": "Victory!",
    "Défaite": "Defeat",
    "Choisis une récompense :": "Choose a reward:",
    "Nouveau Run": "New Run",
    "Menu Principal": "Main Menu",
    "Maison de Tazuna (Feu de Camp)": "Tazuna's House (Campfire)",
    "Repose-toi et prépare-toi pour l'affrontement décisif sur le pont.": "Rest and prepare for the decisive clash on the bridge.",
    "Dormir (+25 PV)": "Rest (+25 HP)",
    "Forger une technique (+)": "Upgrade a Technique (+)",
    "Méditer (-1 Carte)": "Meditate (-1 Card)",
    "Cache prêt": "Cache ready",
    "Mise en cache des assets…": "Caching game assets…",
    "Relique : Aucune": "Relic: None",
    "À toi de jouer, Naruto !": "Your turn, Naruto!",
    "Pas assez de Chakra !": "Not enough Chakra!",
    "Canalisation en cours !": "Channeling Attack!",
    "Marchand Shinobi": "Shinobi Merchant",
    "💰 Marchand Shinobi": "💰 Shinobi Merchant",
    "🏯 Bureau du Hokage": "🏯 Hokage's Office",
    "⚔️ Avant-garde": "⚔️ Vanguard",
    "🛡️ Repli": "🛡️ Retreat",
    "🔥 Katon": "🔥 Fire Style",
    "⚡ Raiton": "⚡ Lightning Style",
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
    "Entraînement": "Training",
    "Continuer sans ajouter de carte": "Skip Reward",
    "Retour au menu": "Back to Menu",
    "Vide": "Empty",
    "Parchemin": "Scroll",
    "ESPACE": "SPACE",
    "PRÊT": "READY",
    "Atelier de Fūinjutsu": "Fūinjutsu Seal Workshop",
    "ART DES SCEAUX UZUMAKI · GRAVURE SUR TECHNIQUE": "UZUMAKI SEALING ART · TECHNIQUE ENGRAVING",
    "Art des Sceaux Uzumaki · Gravure sur Technique": "Uzumaki Sealing Art · Technique Engraving",
    "Choisis un Sceau d'encre puis sélectionne une technique compatible de ton deck pour le graver (1 sceau max par carte).": "Choose an ink Seal, then select a compatible technique in your deck to engrave it (max 1 seal per card).",
    "1. Sceaux disponibles": "1. Available Seals",
    "1. SCEAUX DISPONIBLES": "1. AVAILABLE SEALS",
    "✨ SYNERGIE DUO SECRÈTE ACTIVÉE !": "✨ SECRET DUO SYNERGY ACTIVATED!",
    "Lien des Crapauds": "Toad Bond",
    "Lien des Crapauds (Naruto × Gamakichi)": "Toad Bond (Naruto × Gamakichi)",
    "Mercenaires de Gatô": "Gato's Mercenaries",
    "Continuer sans graver": "Leave Workshop",
    "⚗️ Fusion de Techniques": "⚗️ Jutsu Fusion",
    "Alchimie Shinobi · Ninjutsu Kōgō": "Shinobi Alchemy · Ninjutsu Fusion",
    "🌑 Autel des Abysses Shinobi": "🌑 Shinobi Abyss Shrine",
    "Sanctuaire Interdit · Résonance & Abysses": "Forbidden Shrine · Resonance & Abyss",
    "🔯 Salle du Sceau d'Endiguement": "🔯 Sealing Chamber (Fūja Hōin)",
    "Chambre Secrète de Konoha · Fūja Hōin": "Hidden Leaf Secret Chamber · Fūja Hōin",
    "🖋️ Atelier de Fūinjutsu": "🖋️ Fūinjutsu Seal Workshop",
    "🔥 Choisis une carte à retirer": "🔥 Choose a Card to Remove",
    "🚫 Choisis une carte à BANNIR du run": "🚫 Choose a Card to BANISH from this Run",
    "Quitter le Marchand": "Leave Merchant",
    "Quitter l'Atelier": "Leave Workshop",
    "Quitter la Fusion": "Leave Fusion",
    "Quitter l'Autel": "Leave Shrine",
    "Quitter la Salle": "Leave Chamber",
    "Quitter le Bureau": "Leave Office",
    "Refuser et partir": "Decline & Leave",
    "Continuer": "Continue",
    "Payer": "Pay",
    "Acheter": "Buy",
    "Relancer": "Reroll",
    "Bannir": "Banish",
    "Retirer": "Remove",
    "Fusionner": "Fuse",
    "Graver": "Engrave",
    "Accepter": "Accept",
    "Décliner": "Decline",
    "Invoquer": "Summon",
  },

  // 10. Ordered Regex Patterns for Dynamic Parameterized Strings
  REGEX_EN: [
    [/^Volume Général\s*:/, "Master Volume:"],
    [/^Volume Musique\s*:/, "Music Volume:"],
    [/^Volume Effets Sonores \(SFX\)\s*:/, "SFX Volume:"],
    [/^Taille des cartes\s*:/, "Card Size:"],
    [/^Taille des sprites \(héros & ennemis\)\s*:/, "Sprite Size (Heroes & Enemies):"],
    [/^Taille du HUD & boutons\s*:/, "HUD & Button Size:"],
    [/^Mise en cache \((\d+)\/(\d+)\)…$/, "Caching assets ($1/$2)…"],
    [/^Roguelike · Victoires : (\d+) · Record : (\d+) pts$/, "Roguelike · Wins: $1 · Best: $2 pts"],
    [/^3\. Rang Ninja \((\d+\/\d+)\)$/, "3. Ninja Rank ($1)"],
    [/^Deck de départ \((\d+) cartes\)$/, "Starting Deck ($1 cards)"],
    [/^Rang ([^·]+) · PV (\d+\/\d+) · 💰 (\d+) Ryō · 🍀 (\d+) \(([^)]+)\)$/, "Rank $1 · HP $2 · 💰 $3 Ryō · 🍀 $4 ($5)"],
    [/^Étage (\d+\/\d+) · Élites : (\d+\/\d+) · Reliques : (\d+\/\d+) · Relances : (\d+)(.*)$/, "Floor $1 · Elites: $2 · Relics: $3 · Rerolls: $4$5"],
    [/^Tout \((\d+)\)$/, "All ($1)"],
    [/^🥷 Héros \((\d+)\)$/, "🥷 Heroes ($1)"],
    [/^🤝 Compagnons \((\d+)\)$/, "🤝 Allies ($1)"],
    [/^🏺 Reliques \((\d+)\)$/, "🏺 Relics ($1)"],
    [/^🎴 Packs Cartes \((\d+)\)$/, "🎴 Card Packs ($1)"],
    [/^🌀 Roguelike \((\d+)\)$/, "🌀 Roguelike ($1)"],
    [/^🏅 Hauts Faits \((\d+\/\d+)\)$/, "🏅 Achievements ($1)"],
    [/^Débloquer \((\d+) pts\)$/, "Unlock ($1 pts)"],
    [/^Manque (\d+) pts$/, "Need $1 more pts"],
    [/^(\d+)\s*\/\s*(\d+)\s*PV$/, "$1 / $2 HP"],
    [/^Bouclier\s*:\s*(\d+)$/, "Block: $1"],
    [/^Clones actifs\s*:\s*(\d+)$/, "Active Clones: $1"],
    [/^Dégâts requis\s*:\s*(\d+)\s*\/\s*(\d+)$/, "Damage needed: $1 / $2"],
    [/^⚠️ (\d+) entrants · -(\d+) PV nets$/, "⚠️ $1 incoming · -$2 net HP"],
    [/^🛡️ (\d+) entrants · Bloqué$/, "🛡️ $1 incoming · Blocked"],
    [/^💀 LÉTAL$/, "💀 LETHAL"],
    [/^🏆 Carte MVP : /, "🏆 MVP Card: "],
    [/^⚔️ Dégâts infligés : /, "⚔️ Damage Dealt: "],
    [/^💥 Plus gros coup : /, "💥 Biggest Hit: "],
    [/^🩸 Dégâts subis : /, "🩸 Damage Taken: "],
    [/^🎴 Cartes au deck : /, "🎴 Deck Size: "],
    [/^📜 Historique des (\d+) derniers runs$/, "📜 Last $1 Runs History"],
    [/^🏅 HAUT FAIT DÉBLOQUÉ · \+(\d+) PTS MÉRITE$/, "🏅 ACHIEVEMENT UNLOCKED · +$1 MERIT PTS"],
    [/^Victoire · (.+)$/, "Victory · $1"],
    [/^Étape (\d+\/\d+)\s*:\s*(.+)$/, "Stage $1: $2"],
    [/\bPV\b/g, "HP"],
    [/\bBouclier\b/g, "Block"],
    [/\bdégâts\b/g, "damage"],
    [/\btours\b/g, "turns"],
    [/\btour\b/g, "turn"],
    [/\bPioche\b/g, "Draw"],
    [/\bDéfausse\b/g, "Discard"],
    [/\bÉclaireur rival\b/g, "Rival Scout"],
    [/\bSerpent géant\b/g, "Giant Serpent"],
    [/\bAssaillant\b/g, "Rival Striker"],
    [/\bSoutien\b/g, "Rival Medic"],
    [/\bBrigands du Port\b/g, "Harbor Bandits"],
    [/\bFrères Démons\b/g, "Demon Brothers"],
    [/\bSasuke Uchiwa\b/g, "Sasuke Uchiha"],
    [/\bUchiwa\b/g, "Uchiha"],
    [/\bForêt de la Mort\b/g, "Forest of Death"],
    [/\bExamen Chūnin\b/g, "Chūnin Exams"],
    [/\bVallée de la Fin\b/g, "Valley of the End"],
    [/\bPays des Vagues\b/g, "Land of Waves"],
    [/\bNami no Kuni\b/g, "Land of Waves"],
    [/^2\. CARTES COMPATIBLES DANS TON DECK \((\d+)\)$/i, "2. COMPATIBLE CARDS IN YOUR DECK ($1)"],
    [/^2\. Cartes compatibles dans ton deck \((\d+)\)$/i, "2. Compatible Cards in Your Deck ($1)"],
    [/^Pillage (\d+)$/, "Plunder $1"],
    [/Modificateur de salle \(([^)]+)\)\s*:/g, "Room Mutator ($1):"],
    [/Terrain dégagé\s*:\s*toutes tes techniques de Taijutsu gagnent \+2 (dégâts|damage) pour ce combat\./g, "Open Ground: all Taijutsu cards gain +2 damage this combat."],
    [/Adversaire renforcé \(\+18% (PV|HP)\), mais rapporte \+20 Ryō supplémentaires\./g, "Reinforced enemy (+18% HP), but awards +20 bonus Ryō."],
    [/Débute le combat avec \+1 Clone actif gratuit\./g, "Start combat with +1 free active Clone."],
    [/\+1 Chakra au Tour 1\./g, "+1 Chakra on Turn 1."],
    [/Brume \(\+15 Ryō\)/g, "Mist (+15 Ryō)"],
    [/Veine \(\+1 Chakra T1\)/g, "Chakra Vein (+1 T1)"],
    [/^Tour du Hokage · Ordres de Mission \(Chance (\d+)\)$/, "Hokage Tower · Mission Orders (Luck $1)"],
    [/^Échoppe Itinérante · Chance (\d+) \(([^)]+)\)$/, "Traveling Shop · Luck $1 ($2)"],
    [/^Épuration de Deck \((\d+) Ryō\)$/, "Deck Purge ($1 Ryō)"],
    [/^Bannissement Définitif · Run Actuel \((\d+) Ryō\)$/, "Permanent Banish · Current Run ($1 Ryō)"],
    [/\bChance\b/g, "Luck"],
    [/\bÉtage\b/g, "Floor"],
    [/\bReliques\b/g, "Relics"],
    [/\bRelique\b/g, "Relic"],
    [/\bSceau\b/g, "Seal"],
    [/\bSceaux\b/g, "Seals"],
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
      this.localizeDataPools();
      this.translateSubtree(document.body);
      this.startObserver();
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
    if (this.EXACT_EN[trimmed]) {
      return str.replace(trimmed, this.EXACT_EN[trimmed]);
    }
    let out = str;
    for (const [rx, rep] of this.REGEX_EN) {
      if (rx.test(out)) out = out.replace(rx, rep);
    }
    return out;
  },

  localizeDataPools() {
    const patchCardList = (arr) => {
      if (!Array.isArray(arr)) return;
      arr.forEach(c => {
        if (!c || !c.id) return;
        const tr = this.CARDS_EN[c.id];
        if (tr) {
          c.name = tr.name;
          c.desc = tr.desc;
        }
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

    if (typeof SUMMON_ALLIES_POOL !== "undefined" && Array.isArray(SUMMON_ALLIES_POOL)) {
      SUMMON_ALLIES_POOL.forEach(a => {
        const tr = this.ALLIES_EN[a.id];
        if (tr) { a.name = tr.name; a.desc = tr.desc; }
      });
    }

    if (typeof DUO_SYNERGIES !== "undefined" && Array.isArray(DUO_SYNERGIES)) {
      DUO_SYNERGIES.forEach(d => {
        if (this.DUOS_EN[d.id]) d.desc = this.DUOS_EN[d.id];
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

    if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.nodeTypes) {
      Object.keys(this.NODE_LABELS_EN).forEach(k => {
        if (RoguelikeMode.nodeTypes[k]) RoguelikeMode.nodeTypes[k].label = this.NODE_LABELS_EN[k];
      });
    }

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
      STAGES.forEach(st => {
        if (st.title) st.title = this.tStr(st.title);
        if (st.objective) st.objective = this.tStr(st.objective);
        if (st.name) st.name = this.tStr(st.name);
        if (Array.isArray(st.members)) {
          st.members.forEach(m => { if (m.name) m.name = this.tStr(m.name); });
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
