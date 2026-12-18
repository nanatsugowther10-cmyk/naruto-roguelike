// ==========================================
// MODE ROGUELIKE (RANGS NINJA, CHANCE, ÉLITES & MARCHAND SHINOBI)
// ==========================================
const ROGUELIKE_META_KEY = "naruto_roguelike_meta_v1";
const ACT_2_MERCHANT_TREATMENT = { price: 25, hp: 14 };

const NINJA_RANKS = [
  { rank: 0, title: "Genin", desc: "Règles standard du Roguelike.", scoreMult: 1.0 },
  { rank: 1, title: "Chūnin", desc: "Élites et Boss gagnent +15% PV.", scoreMult: 1.15 },
  { rank: 2, title: "Tokubetsu Jōnin", desc: "Soins au campement réduits (18 PV au lieu de 25).", scoreMult: 1.3 },
  { rank: 3, title: "Jōnin", desc: "Débute le run avec 1 fléau Pression Meurtrière dans le deck.", scoreMult: 1.5 },
  { rank: 4, title: "ANBU", desc: "Les ennemis infligent +2 dégâts sur leurs attaques simples.", scoreMult: 1.75 },
  { rank: 5, title: "Kage", desc: "Interrompre un Boss demande 4 dégâts de plus.", scoreMult: 2.0 }
];

const LUCK_TIERS = [
  { min: 0,  label: "Standard", weights: { common: 80, uncommon: 20, rare: 0,  epic: 0,  legendary: 0 }, plusChance: 0.00 },
  { min: 10, label: "Favorable", weights: { common: 65, uncommon: 32, rare: 3,  epic: 0,  legendary: 0 }, plusChance: 0.05 },
  { min: 25, label: "Chanceux",  weights: { common: 48, uncommon: 37, rare: 12, epic: 3,  legendary: 0 }, plusChance: 0.12 },
  { min: 45, label: "Béni",      weights: { common: 32, uncommon: 36, rare: 21, epic: 9,  legendary: 2 }, plusChance: 0.20 },
  { min: 70, label: "Miraculeux",weights: { common: 20, uncommon: 32, rare: 26, epic: 15, legendary: 7 }, plusChance: 0.30 }
];

const RARITY_META = {
  common:    { label: "Commune",     color: "#94a3b8", shopPrice: 35 },
  uncommon:  { label: "Peu Commune", color: "#38bdf8", shopPrice: 55 },
  rare:      { label: "Rare",        color: "#f59e0b", shopPrice: 80 },
  epic:      { label: "Épique",      color: "#c084fc", shopPrice: 115 },
  legendary: { label: "Légendaire",  color: "#f43f5e", shopPrice: 150 }
};


const HOKAGE_MISSIONS_POOL = [
  {
    id: "m_blitz_d",
    rank: "D",
    rankColor: "#94a3b8",
    title: "Infiltration Éclair",
    objectiveText: "Remporte le prochain combat en 4 tours ou moins.",
    type: "max_turns",
    target: 4,
    rewardText: "Buff Temp. (3 combats) : +1 Chakra au tour 1",
    buff: { id: "b_chakra_t1", label: "⚡ +1 Chakra Tour 1", combatsLeft: 3 }
  },
  {
    id: "m_guard_d",
    rank: "D",
    rankColor: "#94a3b8",
    title: "Escorte de Convoi",
    objectiveText: "Termine le prochain combat avec au moins 12 de Bouclier.",
    type: "end_shield",
    target: 12,
    rewardText: "Permanent : +8 PV Max & +8 PV",
    permanent: () => {
      state.player.maxHp += 8;
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + 8);
    }
  },
  {
    id: "m_clones_c",
    rank: "C",
    rankColor: "#38bdf8",
    heroOnly: "naruto",
    title: "Manœuvre de Diversion",
    objectiveText: "Invoque au moins 4 Clones durant le prochain combat.",
    type: "clones_summoned",
    target: 4,
    rewardText: "Buff Temp. (2 combats) : Débute avec 2 Clones actifs",
    buff: { id: "b_start_clones", label: "👥 +2 Clones Départ", combatsLeft: 2 }
  },
  {
    id: "m_untouched_b",
    rank: "B",
    rankColor: "#f59e0b",
    title: "Garde Impénétrable",
    objectiveText: "Termine le prochain combat avec au moins 75% de tes PV Max.",
    type: "min_hp_pct",
    target: 0.75,
    rewardText: "Buff Temp. (3 combats) : +4 dégâts sur toutes tes attaques",
    buff: { id: "b_atk_plus4", label: "🔥 +4 Dégâts", combatsLeft: 3 }
  },
  {
    id: "m_flawless_a",
    rank: "A",
    rankColor: "#f43f5e",
    title: "Mission Rang A · Élite de Konoha",
    objectiveText: "Vaincs ton prochain adversaire en 3 tours ou moins.",
    type: "max_turns",
    target: 3,
    rewardText: "Permanent : +15 Chance & +35 Ryō",
    permanent: () => {
      RoguelikeMode.addLuck(15);
      RoguelikeMode.addRyo(35);
    }
  },
  {
    id: "m_weights_c",
    rank: "C",
    rankColor: "#38bdf8",
    title: "Poids de Combat",
    objectiveText: "Contrainte : −1 pioche au Tour 1 du prochain combat. Remporte le combat.",
    type: "trial_win",
    turn1DrawPenalty: 1,
    rewardText: "Permanent : Améliore gratuitement (+) 1 carte de ton deck (+30 Ryō si tout est +)",
    permanent: () => {
      const candidates = state.deck.filter(c => !c.isCurse && !c.upgraded);
      if (candidates.length > 0 && typeof upgradeCard === "function") {
        const pick = RunRNG.pick(candidates, "rewards") || candidates[0];
        upgradeCard(pick);
        if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", `Forge Hokage : ${pick.name} !`, "heal");
      } else {
        RoguelikeMode.addRyo(30);
      }
    }
  },
  {
    id: "m_bounty_b",
    rank: "B",
    rankColor: "#f59e0b",
    title: "Chasseur de Primes",
    objectiveText: "Contrainte : le prochain ennemi a +25% PV. Abats-le pour encaisser la prime.",
    type: "trial_win",
    enemyHpMult: 1.25,
    rewardText: "Permanent : +55 Ryō & 1 Parchemin Tactique",
    permanent: () => {
      RoguelikeMode.addRyo(55);
      if (typeof TacticalScrollsBag !== "undefined" && TacticalScrollsBag.hasFreeSlot() && typeof TACTICAL_SCROLLS_POOL !== "undefined") {
        const drop = RunRNG.pick(TACTICAL_SCROLLS_POOL, "rewards") || TACTICAL_SCROLLS_POOL[0];
        TacticalScrollsBag.addScroll(drop.id);
      }
    }
  },
  {
    id: "m_no_net_a",
    rank: "A",
    rankColor: "#f43f5e",
    title: "Sans Filet",
    objectiveText: "Remporte le prochain combat sans jamais dépasser 8 de Bouclier.",
    type: "max_shield_cap",
    target: 8,
    rewardText: "Récompense : 1 Gravure de Sceau de Fūinjutsu gratuite !",
    grantFreeFuinjutsu: true
  },
  {
    id: "m_honor_s",
    rank: "S",
    rankColor: "#c084fc",
    title: "Duel d'Honneur · Rang S",
    objectiveText: "Remporte le prochain combat sans jouer aucune carte à 0 Chakra.",
    type: "no_zero_cost",
    target: 0,
    rewardText: "Récompense : 1 Relique rare offerte (+60 Ryō si slots pleins)",
    permanent: () => {
      const unowned = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).filter(r => !RoguelikeMode.ownedRelicIds.has(r.id) && !r.blessedCurse);
      if (unowned.length > 0 && RoguelikeMode.ownedRelicIds.size < RoguelikeMode.maxRelicSlots) {
        const pick = RunRNG.pick(unowned, "rewards") || unowned[0];
        RoguelikeMode.grantRelic(pick);
        if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", `Relique Rang S : ${pick.name} !`, "heal");
      } else {
        RoguelikeMode.addRyo(60);
      }
    }
  }
];

const ROGUELIKE_MODIFIERS = [
  {
    id: "standard",
    name: "⚖️ Voie Shinobi",
    desc: "Équilibrage classique. Idéal pour tester toutes les synergies.",
    enemyHpMult: 1.0,
    apply(state) {}
  },
  {
    id: "overdrive",
    name: "⚡ Flux Débridé",
    desc: "+1 Chakra max dès le départ, mais les ennemis ont +20% PV.",
    enemyHpMult: 1.2,
    apply(state) {
      state.player.maxChakra += 1;
      state.player.chakra += 1;
    }
  },
  {
    id: "lean_deck",
    name: "🗡️ Deck Épuré",
    desc: "Retire 2 Coups de Poing du deck de départ pour piocher tes combos plus vite (-8 PV max).",
    enemyHpMult: 1.0,
    apply(state) {
      state.player.maxHp = Math.max(35, state.player.maxHp - 8);
      state.player.hp = state.player.maxHp;
      let removed = 0;
      state.deck = state.deck.filter(c => {
        if (c.id === "poing" && removed < 2) {
          removed++;
          return false;
        }
        return true;
      });
    }
  }
];

const ROOM_MUTATORS = [
  {
    id: "mut_dense_fog",
    icon: "🌫️",
    name: "Brume de Nami",
    shortLabel: "🌫️ Brume (+15 Ryō)",
    desc: "Ennemi camouflé au tour 1 (+6 Bouclier initial), mais +15 Ryō de prime en cas de victoire.",
    bonusRyo: 15,
    onCombatStart(state) {
      if (state.enemy) state.enemy.shield += 6;
    }
  },
  {
    id: "mut_chakra_leyline",
    icon: "🔵",
    name: "Veine de Chakra",
    shortLabel: "🔵 Veine (+1 Chakra T1)",
    desc: "+1 Chakra au tour 1 pour les deux camps (l'ennemi débute avec +4 Bouclier).",
    bonusRyo: 0,
    onCombatStart(state) {
      state.player.chakra += 1;
      if (state.enemy) state.enemy.shield += 4;
    }
  },
  {
    id: "mut_taijutsu_arena",
    icon: "🥋",
    name: "Arène d'Entraînement",
    shortLabel: "🥋 Taijutsu +2",
    desc: "Terrain dégagé : toutes tes techniques de Taijutsu gagnent +2 dégâts pour ce combat.",
    bonusRyo: 0,
    onCombatStart(state) {
      state.player.taijutsuBonus = (state.player.taijutsuBonus || 0) + 2;
    }
  },
  {
    id: "mut_bounty_contract",
    icon: "💰",
    name: "Prime de Chasseur",
    shortLabel: "💰 Prime (+20 Ryō)",
    desc: "Adversaire renforcé (+18% PV), mais rapporte +20 Ryō supplémentaires.",
    bonusRyo: 20,
    hpMult: 1.18,
    onCombatStart() {}
  },
  {
    id: "mut_shadow_echo",
    icon: "👥",
    name: "Écho d'Ombre",
    shortLabel: "👥 +1 Clone Départ",
    desc: "Débute le combat avec +1 Clone actif gratuit.",
    bonusRyo: 0,
    onCombatStart(state) {
      state.player.clones += 1;
      if (typeof renderClones === "function") renderClones();
    }
  }
];

const ROGUELIKE_EXCLUSIVE_EVENTS = [
  {
    id: "rl_renfort_allie",
    img: "event_renfort_allie.webp",
    arc: "Poste Avancé · Soutien Tactique",
    icon: "🤝",
    title: "Renfort d'Équipe de Konoha",
    desc: "Un allié disponible propose de couvrir tes arrières depuis l'emplacement de soutien actif.",
    choices: [
      {
        title: "Recruter Gamakichi (CD 2t : +2 Clones & +4 Bouclier)",
        sub: "Assigne Gamakichi comme allié de soutien actif.",
        deferClose: true,
        apply(done) {
          if (typeof SummonAllySystem !== "undefined" && SummonAllySystem.recruitWithConfirm) {
            SummonAllySystem.recruitWithConfirm("gamakichi", () => {
              AudioEngine.play("clone");
              spawnFloatingText("naruto-box", "Soutien : Gamakichi", "heal");
              if (done) done();
            });
          } else if (done) done();
        }
      },
      {
        title: "Recruter Shikamaru (CD 3t : +10 Bouclier, +1 Carte, 6 DMG)",
        sub: "Assigne Shikamaru Nara comme allié de soutien actif.",
        deferClose: true,
        apply(done) {
          if (typeof SummonAllySystem !== "undefined" && SummonAllySystem.recruitWithConfirm) {
            SummonAllySystem.recruitWithConfirm("shikamaru", () => {
              AudioEngine.play("block");
              spawnFloatingText("naruto-box", "Soutien : Shikamaru", "heal");
              if (done) done();
            });
          } else if (done) done();
        }
      },
      {
        title: "Recruter Sakura (CD 3t : +8 PV, dissipe 1 Fléau, 8 DMG)",
        sub: "Assigne Sakura Haruno comme allié de soutien actif.",
        deferClose: true,
        apply(done) {
          if (typeof SummonAllySystem !== "undefined" && SummonAllySystem.recruitWithConfirm) {
            SummonAllySystem.recruitWithConfirm("sakura", () => {
              AudioEngine.play("kyubi");
              spawnFloatingText("naruto-box", "Soutien : Sakura", "heal");
              if (done) done();
            });
          } else if (done) done();
        }
      },
      {
        title: "Recruter Kakashi (CD 4t : 16 DMG perçants & +1 Chakra)",
        sub: "Assigne Kakashi Hatake comme allié de soutien actif.",
        deferClose: true,
        apply(done) {
          if (typeof SummonAllySystem !== "undefined" && SummonAllySystem.recruitWithConfirm) {
            SummonAllySystem.recruitWithConfirm("kakashi", () => {
              AudioEngine.play("break");
              spawnFloatingText("naruto-box", "Soutien : Kakashi", "heal");
              if (done) done();
            });
          } else if (done) done();
        }
      }
    ]
  },
  {
    id: "rl_pacte_kyubi",
    img: "event_pacte_kyubi.webp",
    arc: "Sanctuaire Scellé · Événement Roguelike",
    icon: "🦊",
    title: "Autel du Sceau des Huit Trigrammes",
    desc: "Une fissure laisse filtrer le chakra rouge de Kyūbi. Tu peux tenter de puiser dans sa puissance.",
    choices: [
      {
        title: "Forcer le sceau (Chance de relique contre -10 PV Max)",
        sub: "Tente d'extraire une relique supplémentaire. En cas d'échec, tu gagnes +10 Chance.",
        baseChance: 45,
        difficultyK: 35,
        apply() {
          state.player.maxHp = Math.max(25, state.player.maxHp - 10);
          state.player.hp = Math.min(state.player.hp, state.player.maxHp);
          const pct = RoguelikeMode.calcEventSuccessPct(45, 35);
          if (RunRNG.float("events") * 100 < pct) {
            const unowned = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).filter(r => !RoguelikeMode.ownedRelicIds.has(r.id) && (typeof ShinobiMetaXP === "undefined" || ShinobiMetaXP.isRelicUnlocked(r)));
            if (unowned.length > 0 && RoguelikeMode.ownedRelicIds.size < RoguelikeMode.maxRelicSlots) {
              const pick = unowned[Math.floor(RunRNG.float("events") * unowned.length)];
              RoguelikeMode.grantRelic(pick);
              spawnFloatingText("naruto-box", `+${pick.name}`, "heal");
            } else {
              RoguelikeMode.addLuck(15);
              RoguelikeMode.addRyo(30);
            }
            AudioEngine.play("kyubi");
          } else {
            RoguelikeMode.addLuck(10);
            spawnFloatingText("naruto-box", "Échec (+10 Chance)", "miss");
            AudioEngine.play("block");
          }
        }
      },
      {
        title: "Absorber le chakra brut (+12 PV & ajoute Manteau du Démon)",
        sub: "Renforce l'archétype Kyūbi et stabilise tes PV.",
        apply() {
          state.player.hp = Math.min(state.player.maxHp, state.player.hp + 12);
          const cloak = CARDS_POOL.find(c => c.id === "manteau_renard");
          if (cloak) state.deck.push({ ...cloak });
          AudioEngine.play("block");
          spawnFloatingText("naruto-box", "+Manteau du Démon", "heal");
        }
      },
      {
        title: "Refermer l'autel (+10 Chance & +15 Ryō)",
        sub: "Reste prudent et poursuis ta route.",
        apply() {
          RoguelikeMode.addLuck(10);
          RoguelikeMode.addRyo(15);
          AudioEngine.play("block");
        }
      }
    ]
  },
  {
    id: "rl_entrainement_intensif",
    img: "event_entrainement_intensif.webp",
    arc: "Caverne d'Entraînement · Événement Roguelike",
    icon: "⚡",
    title: "Entraînement Sous Haute Pression",
    desc: "Un parchemin d'entraînement secret te permet de perfectionner tes techniques de base d'un seul coup.",
    choices: [
      {
        title: "Forcer l'entraînement (Améliore 2 cartes, ajoute 1 Fléau Peur)",
        sub: "Booste fortement la puissance du deck au prix d'un fléau à gérer.",
        apply() {
          const upgradable = state.deck.filter(c => !c.upgraded && ["poing", "kawarimi", "kage_bunshin"].includes(c.id));
          upgradable.slice(0, 2).forEach(c => upgradeCard(c));
          if (typeof CURSE_POOL !== "undefined" && CURSE_POOL.peur) {
            state.deck.push({ ...CURSE_POOL.peur });
          }
          AudioEngine.play("kyubi");
          spawnFloatingText("naruto-box", "2 Techniques +", "heal");
        }
      },
      {
        title: "Épurer une technique faible (-1 Coup de Poing & +8 Chance)",
        sub: "Retire un Coup de Poing non amélioré pour fluidifier la pioche.",
        apply() {
          const idx = state.deck.findIndex(c => c.id === "poing" && !c.upgraded);
          if (idx !== -1 && state.deck.length > 5) {
            state.deck.splice(idx, 1);
            spawnFloatingText("naruto-box", "-1 Coup de Poing", "miss");
          } else {
            state.player.hp = Math.min(state.player.maxHp, state.player.hp + 10);
          }
          RoguelikeMode.addLuck(8);
          AudioEngine.play("clone");
        }
      }
    ]
  },
  {
    id: "rl_tsunade_dice",
    img: "event_tsunade_dice.webp",
    arc: "Taverne de Tanzaku · Jeu de Hasard",
    icon: "🎲",
    title: "Table de Dés de Tsunade",
    desc: "La légendaire Sannin agite ses dés en souriant : « Un petit pari pour financer ta mission ? Si tu gagnes, je paie double. »",
    choices: [
      {
        title: "Parier 30 Ryō — Quitte ou Double (+65 Ryō en cas de gain)",
        sub: "Si tu as moins de 30 Ryō, tu mises toute ta bourse. Échec : mise perdue.",
        baseChance: 55,
        difficultyK: 35,
        apply() {
          const stake = Math.min(30, RoguelikeMode.ryo);
          if (stake <= 0) {
            RoguelikeMode.addRyo(10);
            spawnFloatingText("naruto-box", "Tsunade t'offre 10 Ryō", "heal");
            return;
          }
          const pct = RoguelikeMode.calcEventSuccessPct(55, 35);
          if (RunRNG.float("events") * 100 < pct) {
            RoguelikeMode.addRyo(stake + 35);
            AudioEngine.play("break");
            spawnFloatingText("naruto-box", `🎲 Gagné ! +${stake + 35} Ryō`, "heal");
          } else {
            RoguelikeMode.ryo = Math.max(0, RoguelikeMode.ryo - stake);
            AudioEngine.play("hit");
            spawnFloatingText("naruto-box", `🎲 Perdu (-${stake} Ryō)`, "miss");
          }
          RoguelikeMode.updateRelicsHud();
        }
      },
      {
        title: "Miser gros (45 Ryō) pour le Coffret de Relique",
        sub: "En cas de réussite : 1 Relique aléatoire offerte. En cas d'échec : +12 Chance.",
        baseChance: 40,
        difficultyK: 40,
        apply() {
          const stake = Math.min(45, RoguelikeMode.ryo);
          RoguelikeMode.ryo = Math.max(0, RoguelikeMode.ryo - stake);
          const pct = RoguelikeMode.calcEventSuccessPct(40, 40);
          const unowned = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).filter(r => !RoguelikeMode.ownedRelicIds.has(r.id) && !r.blessedCurse);
          if (stake >= 20 && RunRNG.float("events") * 100 < pct && unowned.length > 0 && RoguelikeMode.ownedRelicIds.size < RoguelikeMode.maxRelicSlots) {
            const pick = RunRNG.pick(unowned, "rewards") || unowned[0];
            RoguelikeMode.grantRelic(pick);
            AudioEngine.play("break");
            spawnFloatingText("naruto-box", `🎲 Jackpot : ${pick.name} !`, "heal");
          } else {
            RoguelikeMode.addLuck(12);
            AudioEngine.play("block");
            spawnFloatingText("naruto-box", "🎲 Raté (+12 Chance)", "miss");
          }
          RoguelikeMode.updateRelicsHud();
        }
      },
      {
        title: "Décliner poliment et ramasser 8 Ryō égarés",
        sub: "Aucune prise de risque.",
        apply() {
          RoguelikeMode.addRyo(8);
          AudioEngine.play("block");
          spawnFloatingText("naruto-box", "+8 Ryō", "heal");
        }
      }
    ]
  },
  {
    id: "rl_orochimaru_market",
    img: "event_orochimaru_market.webp",
    arc: "Repaire Caché · Marché Noir",
    icon: "🐍",
    title: "Marché Noir d'Orochimaru",
    desc: "Un marchand au regard reptilien étale des reliques interdites et des rouleaux dérobés aux autres clans de Konoha.",
    choices: [
      {
        title: "Pacte Interdit : Sacrifier 1 carte → 1 Relique « Malédiction Bénie »",
        sub: "Échange 1 carte aléatoire non-Fléau contre une Relique à pouvoir massif + contrecoup (ou +12 PV Max si slots pleins).",
        apply() {
          const removable = state.deck.map((c, idx) => ({ c, idx })).filter(x => !x.c.isCurse && !x.c.nonPurifiable);
          if (removable.length > 0 && state.deck.length > 5) {
            const sac = RunRNG.pick(removable, "events") || removable[0];
            state.deck.splice(sac.idx, 1);
          }
          const cursedPool = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).filter(r => r.blessedCurse && !RoguelikeMode.ownedRelicIds.has(r.id) && (typeof ShinobiMetaXP === "undefined" || ShinobiMetaXP.isRelicUnlocked(r)));
          if (cursedPool.length > 0 && RoguelikeMode.ownedRelicIds.size < RoguelikeMode.maxRelicSlots) {
            const pick = RunRNG.pick(cursedPool, "rewards") || cursedPool[0];
            RoguelikeMode.grantRelic(pick);
            AudioEngine.play("kyubi");
            spawnFloatingText("naruto-box", `🐍 ${pick.name} !`, "heal");
          } else {
            state.player.maxHp += 12;
            if (typeof healPlayer === "function") healPlayer(12, "Pacte");
            RoguelikeMode.addRyo(40);
          }
        }
      },
      {
        title: "Technique Volée (-8 PV) : Obtenir 1 carte (+) d'un AUTRE Shinobi",
        sub: "Ajoute une technique améliorée hors-classe (combo cross-class !) dans ton deck.",
        apply() {
          state.player.hp = Math.max(1, state.player.hp - 8);
          const heroId = RoguelikeMode.selectedHeroId || "naruto";
          const crossPool = (typeof CARDS_POOL !== "undefined" ? CARDS_POOL : []).filter(c => c.owner && c.owner !== "neutral" && c.owner !== heroId && !c.isCurse);
          if (crossPool.length > 0) {
            const chosen = { ...(RunRNG.pick(crossPool, "rewards") || crossPool[0]) };
            if (typeof upgradeCard === "function") upgradeCard(chosen);
            state.deck.push(chosen);
            AudioEngine.play("break");
            spawnFloatingText("naruto-box", `Cross-Class : ${chosen.name} !`, "heal");
          }
        }
      },
      {
        title: "Refuser le marché et prendre la fuite (+10 Chance)",
        sub: "Évite la corruption.",
        apply() {
          RoguelikeMode.addLuck(10);
          AudioEngine.play("clone");
        }
      }
    ]
  },
  {
    id: "rl_gai_dojo",
    img: "event_gai_dojo.webp",
    arc: "Clairière de la Jeunesse · Dojo",
    icon: "🔥",
    title: "Dojo de Gaï Maito",
    desc: "« LA FLAMME DE LA JEUNESSE NE S'ÉTEINT JAMAIS ! » Gaï te propose un entraînement brutal sur le champ.",
    choices: [
      {
        title: "Défi des 500 Tours sur les Mains (-10 PV → +2 DMG Taijutsu tout le run)",
        sub: "Bonus permanent appliqué à chaque début de combat jusqu'à la fin du run.",
        apply() {
          state.player.hp = Math.max(1, state.player.hp - 10);
          RoguelikeMode.runTaijutsuBonus = (RoguelikeMode.runTaijutsuBonus || 0) + 2;
          AudioEngine.play("kyubi");
          spawnFloatingText("naruto-box", "🔥 +2 Taijutsu Permanent !", "heal");
        }
      },
      {
        title: "Métamorphose Taijutsu : Transforme jusqu'à 2 Coups de Poing en Ouragan de Konoha",
        sub: "Remplace tes frappes basiques par des Finishers Taijutsu.",
        apply() {
          const ouragan = (typeof CARDS_POOL !== "undefined" ? CARDS_POOL : []).find(c => c.id === "lee_ouragan");
          let count = 0;
          if (ouragan) {
            for (let i = 0; i < state.deck.length && count < 2; i++) {
              if (state.deck[i].id === "poing") {
                state.deck[i] = { ...ouragan };
                count++;
              }
            }
          }
          AudioEngine.play("break");
          spawnFloatingText("naruto-box", count > 0 ? `${count}× Ouragan de Konoha !` : "+15 Ryō (déjà entraîné)", "heal");
          if (count === 0) RoguelikeMode.addRyo(15);
        }
      },
      {
        title: "Étirements avec Gaï Sensei (+14 PV)",
        sub: "Récupère de la vitalité sans risque.",
        apply() {
          if (typeof healPlayer === "function") healPlayer(14, "Dojo Gaï");
          AudioEngine.play("block");
        }
      }
    ]
  },
  {
    id: "rl_scroll_forge",
    img: "event_scroll_forge.webp",
    arc: "Atelier Secret · Calligraphie",
    icon: "📜",
    title: "Forge de Parchemins",
    desc: "Un calligraphe Uzumaki peut dupliquer ta technique fétiche avec son sceau gravé, ou condenser une carte inutile en parchemin tactique.",
    choices: [
      {
        title: "Dupliquer ta meilleure technique (-8 PV · conserve Sceau & +)",
        sub: "Copie la carte de plus haute rareté (ou gravée d'un Sceau) de ton deck.",
        apply() {
          state.player.hp = Math.max(1, state.player.hp - 8);
          const rankVal = { legendary: 5, epic: 4, rare: 3, uncommon: 2, common: 1 };
          const candidates = state.deck.filter(c => !c.isCurse);
          if (candidates.length > 0) {
            candidates.sort((a, b) => ((b.seal ? 3 : 0) + (b.upgraded ? 1 : 0) + (rankVal[b.rarity] || 1)) - ((a.seal ? 3 : 0) + (a.upgraded ? 1 : 0) + (rankVal[a.rarity] || 1)));
            const best = candidates[0];
            const clone = { ...best, seal: best.seal ? { ...best.seal } : undefined };
            state.deck.push(clone);
            AudioEngine.play("clone");
            spawnFloatingText("naruto-box", `Dupliquée : ${best.name} !`, "heal");
          }
        }
      },
      {
        title: "Condenser 1 carte basique → 1 Parchemin Tactique + 25 Ryō",
        sub: "Épure une carte commune de ton deck pour un consommable et de l'or.",
        apply() {
          const idx = state.deck.findIndex(c => !c.isCurse && !c.nonPurifiable && (c.rarity === "common" || c.id === "poing"));
          if (idx !== -1 && state.deck.length > 5) {
            state.deck.splice(idx, 1);
          }
          RoguelikeMode.addRyo(25);
          if (typeof TacticalScrollsBag !== "undefined" && TacticalScrollsBag.hasFreeSlot() && typeof TACTICAL_SCROLLS_POOL !== "undefined") {
            const drop = RunRNG.pick(TACTICAL_SCROLLS_POOL, "rewards") || TACTICAL_SCROLLS_POOL[0];
            TacticalScrollsBag.addScroll(drop.id);
          }
          AudioEngine.play("block");
          spawnFloatingText("naruto-box", "+1 Parchemin · +25 Ryō", "heal");
        }
      },
      {
        title: "Étudier les encres (+10 Chance)",
        sub: "Augmente la qualité de tes futurs tirages.",
        apply() {
          RoguelikeMode.addLuck(10);
          AudioEngine.play("block");
        }
      }
    ]
  },
  {
    id: "rl_deserter_merchant",
    img: "event_deserter_merchant.webp",
    arc: "Carrefour Isolé · Contrebande",
    icon: "🕵️",
    title: "Embuscade de Marchand Déserteur",
    desc: "Un colporteur encapuchonné propose des techniques rares à moitié prix… mais tu repères un bandeau rayé caché sous sa cape.",
    choices: [
      {
        title: "Acheter sa contrebande (25 Ryō → 1 carte Rare+ & 1 Parchemin)",
        sub: "Un marché avantageux si tu as au moins 25 Ryō.",
        apply() {
          if (RoguelikeMode.ryo >= 25) {
            RoguelikeMode.ryo -= 25;
            const pool = RoguelikeMode.getHeroAllowedRewardPool().filter(c => c.rarity === "rare" || c.rarity === "epic" || c.rarity === "legendary");
            const chosen = { ...(RunRNG.pick(pool.length ? pool : RoguelikeMode.getHeroAllowedRewardPool(), "rewards") || CARDS_POOL[0]) };
            if (typeof upgradeCard === "function") upgradeCard(chosen);
            state.deck.push(chosen);
            if (typeof TacticalScrollsBag !== "undefined" && TacticalScrollsBag.hasFreeSlot() && typeof TACTICAL_SCROLLS_POOL !== "undefined") {
              const drop = RunRNG.pick(TACTICAL_SCROLLS_POOL, "rewards") || TACTICAL_SCROLLS_POOL[0];
              TacticalScrollsBag.addScroll(drop.id);
            }
            AudioEngine.play("block");
            spawnFloatingText("naruto-box", `Contrebande : ${chosen.name} !`, "heal");
          } else {
            RoguelikeMode.addRyo(12);
            spawnFloatingText("naruto-box", "Pas assez de Ryō (+12 Ryō)", "miss");
          }
          RoguelikeMode.updateRelicsHud();
        }
      },
      {
        title: "⚔️ Le démasquer ! (Combat Élite surprise → Relique + 45 Ryō)",
        sub: "Affronte immédiatement le ninja déserteur pour confisquer tout son butin.",
        deferClose: true,
        apply() {
          const modal = document.getElementById("event-modal");
          if (modal) modal.style.display = "none";
          if (typeof EventEngine !== "undefined") {
            EventEngine.active = false;
            EventEngine.pendingCallback = null;
          }
          RoguelikeMode.startAmbushEliteCombat();
        }
      },
      {
        title: "Passer ton chemin prudemment (+8 PV)",
        sub: "Évite une embuscade inutile.",
        apply() {
          if (typeof healPlayer === "function") healPlayer(8, "Prudence");
          AudioEngine.play("clone");
        }
      }
    ]
  }
];

const BOSS_RELICS_POOL = [
  {
    id: "boss_heart_hokage",
    icon: "🔥",
    name: "Cœur du Premier Hokage",
    desc: "+1 Chakra Max permanent & +1 emplacement de Relique.",
    bonuses: { chakra: 1, slots: 1 }
  },
  {
    id: "boss_scroll_sannin",
    icon: "📜",
    name: "Parchemin des Trois Sannin",
    desc: "+10 PV Max (+10 PV), +15 Chance & +2 Relances de récompense.",
    bonuses: { maxHp: 10, heal: 10, luck: 15, rerolls: 2 }
  },
  {
    id: "boss_seal_minato",
    icon: "⚡",
    name: "Sceau du Quatrième Hokage",
    desc: "Améliore gratuitement 2 cartes (+) de ton deck, +50 Ryō & +20 PV.",
    bonuses: { upgrades: 2, ryo: 50, heal: 20 }
  }
];

function getBossRelicOutcome(bonuses, mode) {
  const maxHp = state.player.maxHp + (bonuses.maxHp || 0);
  const upgradable = state.deck.filter(card => card && !card.upgraded && !card.isCurse);
  return {
    hp: Math.min(maxHp, state.player.hp + (bonuses.heal || 0)),
    maxHp,
    chakra: state.player.maxChakra + (bonuses.chakra || 0),
    slots: mode.maxRelicSlots + (bonuses.slots || 0),
    luck: mode.luck + (bonuses.luck || 0),
    rerolls: mode.rerollsRemaining + (bonuses.rerolls || 0),
    ryo: mode.ryo + (bonuses.ryo || 0),
    upgrades: Math.min(upgradable.length, bonuses.upgrades || 0),
    upgradable
  };
}

function applyBossRelic(outcome, mode) {
  state.player.hp = outcome.hp;
  state.player.maxHp = outcome.maxHp;
  if (state.player.maxChakra !== outcome.chakra) {
    state.player.chakra = state.player.maxChakra = outcome.chakra;
  }
  mode.maxRelicSlots = outcome.slots;
  mode.rerollsRemaining = outcome.rerolls;
  mode.addLuck(outcome.luck - mode.luck);
  mode.addRyo(outcome.ryo - mode.ryo);
  for (let i = 0; i < outcome.upgrades; i++) {
    const card = RunRNG.pick(outcome.upgradable, "rewards");
    upgradeCard(card);
    outcome.upgradable.splice(outcome.upgradable.indexOf(card), 1);
  }
}

const RoguelikeMode = {
  SAVE_RUN_KEY: "naruto_roguelike_active_run_v1",
  HISTORY_KEY: "naruto_roguelike_run_history_v1",
  DAILY_KEY: "naruto_roguelike_daily_best_v1",
  TELEMETRY_KEY: "naruto_draft_telemetry_v1",
  active: false,
  pausedInMenu: false,
  isDailyRun: false,
  dailyDateKey: null,
  _pausedScreen: "combat",
  runStats: null,
  combatDmgTaken: 0,
  act: 1,
  maxActs: 2,
  bossRelicIds: [],
  floor: 0,
  maxFloors: 11,
  rows: [],
  currentNodeId: null,
  completedIds: new Set(),
  runScore: 0,
  elitesDefeated: 0,
  ryo: 50,
  luck: 0,
  maxRelicSlots: 2,
  rerollsRemaining: 0,
  selectedHeroId: "naruto",
  selectedAllyId: null,
  selectedModifierId: "standard",
  selectedStarterRelicId: "bandeau",
  selectedRank: 0,
  ownedRelicIds: new Set(),
  bannedCardIds: new Set(),
  banishesUsedInRun: 0,
  evolvedRelicIds: new Set(),
  relicProgress: {},
  soulChains: new Set(),
  abyssPacts: new Set(),
  activeMission: null,
  tempBuffs: [],
  runTaijutsuBonus: 0,
  ambushBonusRyo: 0,
  _pendingFreeFuinjutsu: false,
  combatStats: { clonesSummoned: 0 },
  trialMode: false,

  nodeTypes: {
    combat:    { img: "assets/map/node_combat.png",   icon: "⚔️", label: "Combat", color: "#f59e0b" },
    elite:     { img: "assets/map/node_elite.png",    icon: "👹", label: "Élite", color: "#ef4444" },
    merchant:  { img: "assets/map/node_merchant.png", icon: "💰", label: "Marchand", color: "#eab308" },
    mission:   { img: "assets/map/node_mission.png",    icon: "📜", label: "Bureau Hokage", color: "#38bdf8" },
    fuja_hoin: { img: "assets/map/node_fuja_hoin.png",icon: "🔯", label: "Fūja Hōin", color: "#c084fc" },
    fuinjutsu: { img: "assets/map/node_fuinjutsu.png",icon: "🖋️", label: "Atelier Sceaux", color: "#f97316" },
    fusion:    { img: "assets/map/node_fusion.png",icon: "⚗️", label: "Fusion Jutsu", color: "#ec4899" },
    abyss:     { img: "assets/map/node_abyss.png",icon: "🌑", label: "Autel Abysse", color: "#f43f5e" },
    event:     { img: "assets/map/node_event.png",    icon: "📜", label: "Événement", color: "#38bdf8" },
    rest:      { img: "assets/map/node_rest.png",     icon: "🔥", label: "Campement", color: "#22c55e" },
    boss:      { img: "assets/map/node_boss.png",     icon: "👑", label: "Boss", color: "#a855f7" }
  },

  getSkipScrollAnim() {
    try { return localStorage.getItem("naruto_skip_scroll_anim") === "1"; } catch (_) { return false; }
  },

  setSkipScrollAnim(val) {
    try { localStorage.setItem("naruto_skip_scroll_anim", val ? "1" : "0"); } catch (_) {}
  },

  getSelectedHero() {
    if (typeof HEROES_POOL !== "undefined") {
      return HEROES_POOL.find(h => h.id === this.selectedHeroId) || HEROES_POOL[0];
    }
    return null;
  },

  getHeroAllowedRewardPool() {
    const heroId = this.selectedHeroId || "naruto";
    const starterSet = new Set(["poing", "kawarimi", "kage_bunshin", "rendan", "kyubi"]);
    const basePool = (typeof CARDS_POOL !== "undefined" ? CARDS_POOL : []).filter(c => {
      if (starterSet.has(c.id)) return false;
      if (this.bannedCardIds && this.bannedCardIds.has(c.id)) return false;
      if (typeof ShinobiMetaXP !== "undefined" && !ShinobiMetaXP.isCardUnlocked(c.id)) return false;
      const owner = c.owner || "neutral";
      return owner === "neutral" || owner === heroId;
    });
    if (heroId === "naruto" && typeof ARC4_REWARDS !== "undefined") {
      return [...basePool, ...ARC4_REWARDS];
    }
    return basePool;
  },

  loadMeta() {
    try {
      const raw = localStorage.getItem(ROGUELIKE_META_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const heroStats = parsed.heroStats && typeof parsed.heroStats === "object" ? parsed.heroStats : {};
      return {
        maxUnlockedRank: Math.min(NINJA_RANKS.length - 1, Math.max(0, Number(parsed.maxUnlockedRank) || 0)),
        bestScore: Math.max(0, Number(parsed.bestScore) || 0),
        wins: Math.max(0, Number(parsed.wins) || 0),
        heroStats
      };
    } catch (_) {
      return { maxUnlockedRank: 0, bestScore: 0, wins: 0, heroStats: {} };
    }
  },

  saveMeta(meta) {
    try {
      localStorage.setItem(ROGUELIKE_META_KEY, JSON.stringify(meta));
    } catch (_) {}
  },

  getLuckTier() {
    let current = LUCK_TIERS[0];
    for (const tier of LUCK_TIERS) {
      if (this.luck >= tier.min) current = tier;
    }
    return current;
  },

  calcEventSuccessPct(basePct = 50, difficultyK = 40) {
    const bonus = (this.luck / (this.luck + difficultyK)) * 45;
    return Math.round(Math.min(95, Math.max(5, basePct + bonus)));
  },

  addLuck(amount) {
    this.luck = Math.max(0, this.luck + amount);
  },

  addRyo(amount) {
    this.ryo = Math.max(0, this.ryo + amount);
  },

  rollRarityByLuck() {
    const tier = this.getLuckTier();
    const w = tier.weights;
    const total = w.common + w.uncommon + w.rare + w.epic + w.legendary;
    let roll = RunRNG.float("rewards") * total;
    for (const key of ["common", "uncommon", "rare", "epic", "legendary"]) {
      roll -= w[key];
      if (roll <= 0) return key;
    }
    return "uncommon";
  },

  rollCardFromPool(pool) {
    const targetRarity = this.rollRarityByLuck();
    const rarityMatches = pool.filter(c => (c.rarity || "uncommon") === targetRarity);
    const pickPool = rarityMatches.length > 0 ? rarityMatches : pool;
    const chosen = { ...pickPool[Math.floor(RunRNG.float("rewards") * pickPool.length)] };

    const tier = this.getLuckTier();
    if (!chosen.upgraded && RunRNG.float("rewards") < tier.plusChance && typeof upgradeCard === "function") {
      upgradeCard(chosen);
    }
    return chosen;
  },

  getCardDraftCount() {
    return this.elitesDefeated >= 1 ? 4 : 3;
  },

  rollCombatRewards() {
    let remaining = this.getHeroAllowedRewardPool();
    const options = [];
    while (options.length < this.getCardDraftCount() && remaining.length > 0) {
      const reward = this.rollCardFromPool(remaining);
      options.push(reward);
      remaining = remaining.filter(card => card.id !== reward.id);
    }
    return options;
  },

  pickWeightedNodeType(weightsObj, forbiddenSet = new Set()) {
    const entries = Object.entries(weightsObj).filter(([k, w]) => w > 0 && !forbiddenSet.has(k));
    if (entries.length === 0) return "combat";
    const total = entries.reduce((sum, [, w]) => sum + w, 0);
    let roll = RunRNG.float("map") * total;
    for (const [type, w] of entries) {
      roll -= w;
      if (roll <= 0) return type;
    }
    return entries[entries.length - 1][0];
  },

  buildStageNodeProps(type, rowIdx) {
    const isAct2 = this.act >= 2;
    if (type === "combat") {
      const earlyPool = isAct2 ? [5, 6, 10] : [0, 1, 4, 5];
      const midPool = isAct2 ? [6, 10, 11, 15] : [1, 4, 5, 6];
      const pool = rowIdx <= 2 ? earlyPool : midPool;
      const bgs = isAct2 ? ["bg-exam", "bg-valley", "bg-ruins"] : ["bg-port", "bg-forest", "bg-bridge"];
      const mutator = (rowIdx >= 1 && typeof ROOM_MUTATORS !== "undefined" && RunRNG.float("map") < 0.6)
        ? ROOM_MUTATORS[Math.floor(RunRNG.float("map") * ROOM_MUTATORS.length)]
        : null;
      return { stagePool: pool, bg: bgs[Math.floor(RunRNG.float("map") * bgs.length)], mutatorId: mutator ? mutator.id : null };
    }
    if (type === "elite") {
      const pool = isAct2 ? [11, 15, 16, 17] : [2, 7, 8, 10];
      return { stagePool: pool, bg: "bg-elite-arena" };
    }
    if (type === "boss") {
      return isAct2
        ? { stagePool: [14, 18], bg: "bg-boss-valley" }
        : { stagePool: [3, 9], bg: "bg-boss-bridge" };
    }
    if (type === "merchant") return { bg: "bg-exam" };
    if (type === "rest") return { bg: "bg-camp" };
    if (type === "mission") return { bg: "bg-exam" };
    if (type === "fuinjutsu") return { bg: "bg-waterfalls" };
    if (type === "fuja_hoin") return { bg: "bg-cavern" };
    return { eventSource: "exclusive", eventIdx: Math.floor(RunRNG.float("map") * ROGUELIKE_EXCLUSIVE_EVENTS.length), bg: "bg-waterfalls" };
  },

  generateMap() {
    this.rows = [];
    this.completedIds.clear();
    this.floor = 0;

    // 11 étages avec embranchements riches (3 à 4 chemins parallèles, style Slay the Spire 2)
    const totalRows = 11;
    this.maxFloors = totalRows;
    const rowWidths = [
      1,                                           // Étage 0 : Combat d'ouverture unique
      3,                                           // Étage 1 : Premiers embranchements (3 routes)
      RunRNG.float("map") < 0.5 ? 3 : 4,           // Étage 2 : 3-4 routes
      RunRNG.float("map") < 0.45 ? 3 : 4,          // Étage 3 : 3-4 routes
      RunRNG.float("map") < 0.4 ? 3 : 4,           // Étage 4 : 3-4 routes
      4,                                           // Étage 5 : Grand carrefour central (4 routes)
      RunRNG.float("map") < 0.45 ? 3 : 4,          // Étage 6 : 3-4 routes
      RunRNG.float("map") < 0.5 ? 3 : 4,           // Étage 7 : 3-4 routes
      3,                                           // Étage 8 : Convergence haute (3 routes)
      RunRNG.float("map") < 0.5 ? 2 : 3,           // Étage 9 : Préparation finale avant Boss
      1                                            // Étage 10 : Boss Final
    ];

    // Plafonds stricts par Acte calibrés pour une expédition en 2 Actes (22 étages)
    const isAct2Map = this.act >= 2;
    const maxPerRun = {
      mission: 2,
      fuinjutsu: 2,
      fuja_hoin: isAct2Map ? 2 : 1,
      fusion: isAct2Map ? 2 : 0,
      abyss: isAct2Map ? 2 : 0,
      event: isAct2Map ? 2 : 3,
      merchant: 2,
      rest: 2,
      elite: 3
    };
    const typeCounts = {
      combat: 0,
      mission: 0,
      fuinjutsu: 0,
      fuja_hoin: 0,
      fusion: 0,
      abyss: 0,
      event: 0,
      merchant: 0,
      rest: 0,
      elite: 0
    };

    for (let r = 0; r < totalRows; r++) {
      const width = rowWidths[r];
      const rowNodes = [];
      const prevRow = r > 0 ? this.rows[r - 1] : [];
      const prevTypes = new Set(prevRow.map(n => n.type));
      const usedInThisRow = new Set();

      // Interdit toute répétition sur 2 rangées consécutives hors "combat" + applique les plafonds par run
      const buildForbidden = () => {
        const forb = new Set(usedInThisRow);
        prevTypes.forEach(t => {
          if (t !== "combat") forb.add(t);
        });
        Object.keys(maxPerRun).forEach(t => {
          if ((typeCounts[t] || 0) >= maxPerRun[t]) forb.add(t);
        });
        return forb;
      };

      for (let c = 0; c < width; c++) {
        let type = "combat";
        const forbidden = buildForbidden();

        if (r === 0) {
          type = "combat";
        } else if (r === totalRows - 1) {
          type = "boss";
        } else if (r === 1) {
          if (isAct2Map) {
            type = ["merchant", "combat", "elite"][c];
          } else {
            const w1 = { combat: 56, mission: 22, event: 22 };
            type = this.pickWeightedNodeType(w1, forbidden);
          }
        } else if (r === totalRows - 2) {
          // Rangée 6 (juste avant le Boss) : préparation garantie sans répéter la rangée 5
          const wPrep = { rest: 42, merchant: 30, fuinjutsu: 20, combat: 8 };
          if (c === 0 && typeCounts.rest === 0 && !forbidden.has("rest")) {
            type = "rest";
          } else {
            type = this.pickWeightedNodeType(wPrep, forbidden);
          }
        } else {
          // Rangées 2 à 5 : cœur procédural diversifié
          const isAct2 = this.act >= 2;
          const weights = {
            combat: 34,
            mission: isAct2 ? 10 : 16,
            fuinjutsu: 14,
            fuja_hoin: isAct2 ? 12 : 8,
            fusion: isAct2 ? 14 : 0,
            abyss: isAct2 ? 14 : 0,
            event: isAct2 ? 10 : 16,
            elite: r >= 2 ? 15 : 0,
            merchant: r >= 3 ? 14 : 0,
            rest: r >= 3 ? 13 : 0
          };

          if (r === 4 && typeCounts.merchant === 0 && !forbidden.has("merchant") && c === width - 1) {
            type = "merchant";
          } else if (r === 4 && typeCounts.rest === 0 && !forbidden.has("rest") && c === width - 1) {
            type = "rest";
          } else {
            type = this.pickWeightedNodeType(weights, forbidden);
          }
        }

        usedInThisRow.add(type);
        if (typeCounts[type] !== undefined) typeCounts[type]++;

        const props = this.buildStageNodeProps(type, r);
        rowNodes.push({
          id: `r${r}_n${c}`,
          row: r,
          col: c,
          type,
          ...props,
          next: []
        });
      }

      this.rows.push(rowNodes);
    }

    // Garde-fou de rythme (inspiration Slay the Spire 2 / Monster Train 2) :
    // Aucune rangée complète ne peut être 100% hors-combat si la rangée précédente l'était déjà,
    // et on force un combat garanti sur chaque rangée dès que la streak hors-combat atteint 2.
    let globalNonCombatRows = 0;
    for (let r = 1; r < totalRows - 1; r++) {
      const rowNodes = this.rows[r];
      const isFight = t => t === "combat" || t === "elite";
      const hasFight = rowNodes.some(n => isFight(n.type));
      if (!hasFight) {
        globalNonCombatRows++;
        if (globalNonCombatRows >= 2) {
          // Convertit le nœud central en combat (avec mutateur éventuel)
          const midIdx = Math.floor(rowNodes.length / 2);
          const props = this.buildStageNodeProps("combat", r);
          rowNodes[midIdx] = {
            id: rowNodes[midIdx].id,
            row: r,
            col: midIdx,
            type: "combat",
            ...props,
            next: []
          };
          globalNonCombatRows = 0;
        }
      } else {
        globalNonCombatRows = 0;
      }
    }

    // Génération des embranchements sans croisements absurdes (graphe planaire orienté)
    for (let r = 0; r < totalRows - 1; r++) {
      const currRow = this.rows[r];
      const nextRow = this.rows[r + 1];
      const nCurr = currRow.length;
      const nNext = nextRow.length;
      const incomingCount = new Array(nNext).fill(0);

      currRow.forEach((node, idx) => {
        if (nCurr === 1) {
          nextRow.forEach((t, ti) => {
            node.next.push(t.id);
            incomingCount[ti]++;
          });
        } else if (nNext === 1) {
          node.next.push(nextRow[0].id);
          incomingCount[0]++;
        } else {
          const mapped = (idx / (nCurr - 1)) * (nNext - 1);
          const primary = Math.round(mapped);
          const targets = new Set([primary]);

          if (RunRNG.float("map") < 0.65) {
            const neighbor = mapped >= primary
              ? Math.min(nNext - 1, primary + 1)
              : Math.max(0, primary - 1);
            targets.add(neighbor);
          }

          [...targets].sort((a, b) => a - b).forEach(ti => {
            node.next.push(nextRow[ti].id);
            incomingCount[ti]++;
          });
        }
      });

      // Garantit que chaque nœud de la rangée suivante est atteignable depuis au moins un parent
      for (let ti = 0; ti < nNext; ti++) {
        if (incomingCount[ti] === 0) {
          const parentIdx = Math.min(nCurr - 1, Math.round((ti / Math.max(1, nNext - 1)) * (nCurr - 1)));
          const targetId = nextRow[ti].id;
          if (!currRow[parentIdx].next.includes(targetId)) {
            currRow[parentIdx].next.push(targetId);
          }
          incomingCount[ti]++;
        }
      }
    }

    // Vérification par chemin : empêche toute branche d'enchaîner > 2 salles hors-combat d'affilée
    const isCombatNode = n => n.type === "combat" || n.type === "elite" || n.type === "boss";
    const maxStreakEntering = new Map();
    this.rows[0].forEach(n => maxStreakEntering.set(n.id, 0));

    for (let r = 0; r < totalRows - 1; r++) {
      this.rows[r].forEach(node => {
        const prevStreak = maxStreakEntering.get(node.id) || 0;
        const currStreak = isCombatNode(node) ? 0 : prevStreak + 1;
        node.next.forEach(nextId => {
          const nextNode = this.rows[r + 1].find(x => x.id === nextId);
          if (!nextNode) return;
          if (currStreak >= 2 && !isCombatNode(nextNode)) {
            const props = this.buildStageNodeProps("combat", r + 1);
            Object.assign(nextNode, { type: "combat", ...props });
          }
          const updatedNextStreak = isCombatNode(nextNode) ? 0 : currStreak;
          const existing = maxStreakEntering.get(nextNode.id) || 0;
          if (updatedNextStreak > existing) {
            maxStreakEntering.set(nextNode.id, updatedNextStreak);
          }
        });
      });
    }

    this.currentNodeId = null;
  },

  startRun() {
    if (typeof assetsReady !== "undefined" && !assetsReady) return;
    if (typeof AudioEngine !== "undefined" && AudioEngine.init) AudioEngine.init();
    this.pendingNode = null;
    this.trialMode = false;
    this.isDailyRun = false;
    this.dailyDateKey = null;
    const overlay = document.getElementById("overlay");
    if (overlay) overlay.style.display = "none";
    const mainMenu = document.getElementById("main-menu");
    if (mainMenu) mainMenu.style.display = "none";
    this.setBodyBgClass("bg-ruins");
    const meta = this.loadMeta();
    if (this.selectedRank > meta.maxUnlockedRank) {
      this.selectedRank = meta.maxUnlockedRank;
    }
    storyPhase = "run_setup";
    this.openRunSetupModal();
  },

  openRunSetupModal() {
    const meta = this.loadMeta();
    let modal = document.getElementById("roguelike-setup-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "roguelike-setup-modal";
      modal.style.cssText = "position:fixed;inset:0;z-index:210;display:flex;align-items:center;justify-content:center;background:rgba(4,7,14,0.88);padding:16px;overflow-y:auto;";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `<div class="modal-box roguelike-map-box rl-split-setup-box">
      <div class="rl-split-header">
        <div>
          <div class="event-badge" id="rl-meta-badge">Roguelike · Victoires : ${meta.wins} · Record : ${meta.bestScore} pts</div>
          <h2>Préparation de l'Expédition Shinobi</h2>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <button type="button" class="menu-btn mini-run-launch" onclick="MiniRun.start()">Expédition courte · 3 combats</button>
          <input type="text" id="rl-custom-seed-input" class="rl-seed-input" placeholder="Seed (optionnel)" maxlength="24" oninput="RoguelikeMode.customSeed = this.value.trim() || null">
          <button type="button" class="menu-btn rl-daily-btn" onclick="RoguelikeMode.launchDailyChallenge()" title="Seed fixe du jour avec héros, relique et modificateur imposés">📅 Défi du Jour</button>
          <button type="button" class="menu-btn menu-btn-back rl-split-back-btn" onclick="RoguelikeMode.abandonRun()">← Menu</button>
        </div>
      </div>

      <div class="rl-split-body">
        <!-- COLONNE GAUCHE : SÉLECTEURS VISUELS COMPACTS -->
        <div class="rl-split-left">
          <div class="rl-setup-section">
            <div class="rl-setup-label">1. Shinobi</div>
            <div class="rl-hero-tiles" id="rl-hero-choices"></div>
          </div>

          <div class="rl-setup-section">
            <div class="rl-setup-label">2. Relique de départ</div>
            <div class="rl-relic-tiles" id="rl-starter-relics"></div>
          </div>

          <div class="rl-setup-section">
            <div class="rl-setup-label">3. Rang Ninja (<span id="rl-rank-unlocked-txt">${meta.maxUnlockedRank + 1}/${NINJA_RANKS.length}</span>)</div>
            <div class="rl-compact-pills" id="rl-ninja-ranks"></div>
          </div>

          <div class="rl-setup-section">
            <div class="rl-setup-label">4. Modificateur de Run</div>
            <div class="rl-compact-pills" id="rl-run-modifiers"></div>
          </div>
        </div>

        <!-- COLONNE DROITE : PRÉVISUALISATION EN DIRECT (SPRITE + RELIQUE + RÉSUMÉ) -->
        <div class="rl-split-right" id="rl-split-preview"></div>
      </div>
    </div>`;

    const renderPreview = () => {
      const preview = modal.querySelector("#rl-split-preview");
      if (!preview) return;
      const hero = (typeof HEROES_POOL !== "undefined" ? HEROES_POOL : []).find(h => h.id === this.selectedHeroId) || HEROES_POOL[0];
      const relic = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).find(r => r.id === this.selectedStarterRelicId) || RELICS_POOL[0];
      const rankObj = NINJA_RANKS[this.selectedRank] || NINJA_RANKS[0];
      const modObj = ROGUELIKE_MODIFIERS.find(m => m.id === this.selectedModifierId) || ROGUELIKE_MODIFIERS[0];
      const heroDuo = typeof DUO_SYNERGIES !== "undefined" ? DUO_SYNERGIES.find(d => d.heroId === hero.id) : null;
      const duoPartner = heroDuo && typeof SUMMON_ALLIES_POOL !== "undefined" ? SUMMON_ALLIES_POOL.find(a => a.id === heroDuo.allyId) : null;
      const hStats = (meta.heroStats && meta.heroStats[hero.id]) || { wins: 0, bestRank: -1, bestScore: 0 };

      // Compte les cartes de départ groupées (avec id pour aperçu visuel au survol)
      const deckCounts = {};
      (hero.startingDeckIds || []).forEach(cid => {
        const cObj = typeof CARDS_POOL !== "undefined" ? CARDS_POOL.find(c => c.id === cid) : null;
        if (!deckCounts[cid]) deckCounts[cid] = { id: cid, name: cObj ? cObj.name : cid, cnt: 0 };
        deckCounts[cid].cnt += 1;
      });
      const deckSummaryHtml = Object.values(deckCounts)
        .map(d => `<span class="rl-deck-chip" data-card-id="${d.id}">${d.cnt}× ${d.name}</span>`)
        .join("");

      const relicImgHtml = relic && relic.img
        ? `<img class="rl-prev-relic-img" src="assets/relics/${relic.img}" alt="${relic.name}">`
        : `<span class="rl-prev-relic-emoji">${(relic && relic.icon) || "🏺"}</span>`;

      preview.innerHTML = `
        <div class="rl-prev-hero-stage">
          <div class="rl-prev-hero-art hero-halo-${hero.id}">
            <img id="rl-prev-hero-sprite" class="rl-prev-hero-sprite" alt="${hero.name}">
          </div>
          <div class="rl-prev-hero-info">
            <div class="rl-prev-hero-title-row">
              <h3>${hero.name}</h3>
              <span class="rl-prev-stat-pill">❤️ ${hero.maxHp} PV</span>
              <span class="rl-prev-stat-pill">💠 ${hero.maxChakra} Chakra</span>
            </div>
            <div class="rl-prev-hero-sub">${hero.title}${hStats.wins > 0 ? ` · 🏆 ${hStats.wins} victoire${hStats.wins > 1 ? "s" : ""}` : ""}</div>
            <div class="rl-prev-ability-box">
              <strong>⚡ ${hero.activeAbility.name}</strong>
              <span>${hero.activeAbility.desc}</span>
            </div>
            ${heroDuo ? `<div class="rl-prev-duo-box">✨ <strong>Duo ${duoPartner ? duoPartner.name : heroDuo.allyId} :</strong> ${heroDuo.desc}</div>` : ""}
          </div>
        </div>

        <div class="rl-prev-card-row">
          <div class="rl-prev-relic-card">
            <div class="rl-prev-relic-art">${relicImgHtml}</div>
            <div class="rl-prev-relic-text">
              <div class="rl-prev-mini-label">Relique de départ</div>
              <strong>${relic ? relic.name : "Aucune"}</strong>
              <p>${relic ? relic.desc : ""}</p>
            </div>
          </div>

          <div class="rl-prev-rules-card">
            <div class="rl-prev-mini-label">Conditions du Run</div>
            <div class="rl-prev-rule-line"><strong>🎖️ Rang ${rankObj.rank} · ${rankObj.title} (×${rankObj.scoreMult})</strong> — ${rankObj.desc}</div>
            <div class="rl-prev-rule-line"><strong>🌀 ${modObj.name}</strong> — ${modObj.desc}</div>
          </div>
        </div>

        <div class="rl-prev-deck-wrap">
          <div class="rl-prev-mini-label">Deck de départ (${(hero.startingDeckIds || []).length} cartes)</div>
          <div class="rl-deck-chips-row">${deckSummaryHtml}</div>
        </div>

        <div class="rl-split-launch-bar">
          <button type="button" class="menu-btn primary-btn rl-launch-run-btn" onclick="RoguelikeMode.launchConfiguredRun()">⚔️ Lancer l'Expédition →</button>
        </div>
      `;

      const sp = preview.querySelector("#rl-prev-hero-sprite");
      if (sp && typeof resolveImgSrc === "function") {
        resolveImgSrc(sp, hero.sprite || "naruto.png", hero.icon);
      }

      // Aperçu de la vraie carte au survol des puces du Deck de départ
      let pop = document.getElementById("rl-deck-card-popover");
      if (!pop) {
        pop = document.createElement("div");
        pop.id = "rl-deck-card-popover";
        document.body.appendChild(pop);
      }
      preview.querySelectorAll(".rl-deck-chip[data-card-id]").forEach(chip => {
        chip.onmouseenter = (ev) => {
          const cid = chip.dataset.cardId;
          const cObj = typeof CARDS_POOL !== "undefined" ? CARDS_POOL.find(c => c.id === cid) : null;
          if (!cObj) return;
          pop.innerHTML = `<div class="card card-${cObj.type || "attaque"}" style="pointer-events:none;transform:none;margin:0;">
            <div class="card-top"><span class="card-title">${cObj.name}</span><span class="card-cost">${cObj.cost}</span></div>
            <div class="card-art"><img class="card-img-el" alt=""><span class="card-art-placeholder">${cObj.icon || "🎴"}</span></div>
            <div class="card-desc">${cObj.desc || ""}</div>
            <div class="card-tag">${cObj.type || ""}</div>
          </div>`;
          const im = pop.querySelector("img");
          if (im && typeof resolveImgSrc === "function") resolveImgSrc(im, cObj.img, cObj.icon);
          const rect = chip.getBoundingClientRect();
          pop.style.left = `${Math.min(window.innerWidth - 220, Math.max(12, rect.left))}px`;
          pop.style.top = `${Math.max(12, rect.top - 265)}px`;
          pop.style.display = "block";
        };
        chip.onmouseleave = () => {
          pop.style.display = "none";
        };
      });
    };

    const renderChoices = () => {
      const heroesBox = modal.querySelector("#rl-hero-choices");
      if (heroesBox && typeof HEROES_POOL !== "undefined") {
        heroesBox.replaceChildren();
        HEROES_POOL.forEach(hero => {
          const unlocked = typeof ShinobiMetaXP === "undefined" || ShinobiMetaXP.isHeroUnlocked(hero.id);
          if (!unlocked && this.selectedHeroId === hero.id) this.selectedHeroId = "naruto";
          const tile = document.createElement("button");
          tile.type = "button";
          tile.disabled = !unlocked;
          tile.className = "rl-hero-tile" + (this.selectedHeroId === hero.id ? " selected" : "") + (!unlocked ? " locked" : "");
          tile.title = unlocked ? `${hero.name} — ${hero.title}` : `${hero.name} (À débloquer dans la Boutique du Village)`;
          tile.innerHTML = `
            <div class="rl-hero-tile-art">
              <img class="rl-hero-tile-img" alt="${hero.name}">
              ${!unlocked ? '<span class="rl-tile-lock">🔒</span>' : ""}
            </div>
            <span class="rl-hero-tile-name">${hero.name.split(" ")[0]}</span>
          `;
          const im = tile.querySelector(".rl-hero-tile-img");
          if (im && typeof resolveImgSrc === "function") resolveImgSrc(im, hero.sprite || "naruto.png", hero.icon);
          tile.onclick = () => {
            if (!unlocked) return;
            if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("block");
            this.selectedHeroId = hero.id;
            renderChoices();
          };
          heroesBox.appendChild(tile);
        });
      }

      const relicsBox = modal.querySelector("#rl-starter-relics");
      if (relicsBox && typeof RELICS_POOL !== "undefined") {
        relicsBox.replaceChildren();
        RELICS_POOL.filter(r => !r.blessedCurse).forEach(relic => {
          const unlocked = typeof ShinobiMetaXP === "undefined" || !ShinobiMetaXP.isStarterRelicUnlocked || ShinobiMetaXP.isStarterRelicUnlocked(relic.id);
          if (!unlocked && this.selectedStarterRelicId === relic.id) this.selectedStarterRelicId = "bandeau";
          const tile = document.createElement("button");
          tile.type = "button";
          tile.disabled = !unlocked;
          tile.className = "rl-relic-tile" + (this.selectedStarterRelicId === relic.id ? " selected" : "") + (!unlocked ? " locked" : "");
          tile.title = unlocked ? `${relic.name} — ${relic.desc}` : `${relic.name} (À débloquer dans la Boutique du Village)`;
          tile.innerHTML = (relic.img
            ? `<img class="${unlocked ? "" : "vshop-silhouette"}" src="assets/relics/${relic.img}" alt="${relic.name}">`
            : `<span>${relic.icon || "🏺"}</span>`) + (!unlocked ? '<span class="rl-tile-lock-sm">🔒</span>' : '');
          tile.onclick = () => {
            if (!unlocked) return;
            if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("block");
            this.selectedStarterRelicId = relic.id;
            renderChoices();
          };
          relicsBox.appendChild(tile);
        });
      }

      const ranksBox = modal.querySelector("#rl-ninja-ranks");
      if (ranksBox) {
        ranksBox.replaceChildren();
        NINJA_RANKS.forEach(r => {
          const unlocked = r.rank <= meta.maxUnlockedRank;
          const pill = document.createElement("button");
          pill.type = "button";
          pill.disabled = !unlocked;
          pill.className = "rl-pill-choice" + (this.selectedRank === r.rank ? " selected" : "") + (!unlocked ? " locked" : "");
          pill.title = unlocked ? `Rang ${r.rank} (${r.title}) : ${r.desc}` : "Termine le rang précédent pour débloquer";
          pill.innerText = unlocked ? `${r.rank} · ${r.title}` : `🔒 ${r.title}`;
          pill.onclick = () => {
            if (!unlocked) return;
            if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("block");
            this.selectedRank = r.rank;
            renderChoices();
          };
          ranksBox.appendChild(pill);
        });
      }

      const modsBox = modal.querySelector("#rl-run-modifiers");
      if (modsBox) {
        modsBox.replaceChildren();
        ROGUELIKE_MODIFIERS.forEach(mod => {
          const pill = document.createElement("button");
          pill.type = "button";
          pill.className = "rl-pill-choice" + (this.selectedModifierId === mod.id ? " selected" : "");
          pill.title = mod.desc;
          pill.innerText = mod.name;
          pill.onclick = () => {
            if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("block");
            this.selectedModifierId = mod.id;
            renderChoices();
          };
          modsBox.appendChild(pill);
        });
      }

      renderPreview();
    };

    renderChoices();
    modal.style.display = "flex";
  },

  launchConfiguredRun() {
    const setupModal = document.getElementById("roguelike-setup-modal");
    if (setupModal) setupModal.style.display = "none";

    if (typeof TimerManager !== "undefined" && TimerManager.clearAll) TimerManager.clearAll();
    if (typeof JuiceFX !== "undefined" && JuiceFX.reset) JuiceFX.reset();
    if (typeof EventEngine !== "undefined" && EventEngine.reset) EventEngine.reset();

    this.active = true;
    this.act = 1;
    this.previousActFloors = 0;
    this.bossRelicIds = [];
    this.pausedInMenu = false;
    this.pendingNode = null;
    this.currentNodeId = null;
    this.lastCombatStage = null;
    this.runSeed = (typeof RunRNG !== "undefined" && RunRNG.init) ? RunRNG.init(this.customSeed || null) : null;
    this.runScore = 0;
    this.elitesDefeated = 0;
    this.ryo = 65;
    this.luck = 0;
    this.maxRelicSlots = 2;
    this.rerollsRemaining = 0;
    this.ownedRelicIds.clear();
    this.bannedCardIds = new Set();
    this.banishesUsedInRun = 0;
    this.evolvedRelicIds = new Set();
    this.relicProgress = {};
    this.soulChains = new Set();
    this.abyssPacts = new Set();
    this.activeMission = null;
    this.tempBuffs = [];
    this.runTaijutsuBonus = 0;
    this.ambushBonusRyo = 0;
    this._pendingFreeFuinjutsu = false;
    this.combatStats = { clonesSummoned: 0 };
    this.combatDmgTaken = 0;
    this.runStats = { totalDmgDealt: 0, totalDmgTaken: 0, biggestHit: 0, cardDamageMap: {} };
    this.trialMode = false;

    isGameOver = false;
    busy = false;
    storyPhase = "roguelike_map";
    activeRelic = null;
    const hero = this.getSelectedHero();
    const startHp = hero ? hero.maxHp : cfg.startingHp;
    const startChakra = hero ? hero.maxChakra : cfg.startingChakra;
    state.player.hp = startHp;
    state.player.maxHp = startHp;
    state.player.shield = 0;
    state.player.chakra = startChakra;
    state.player.maxChakra = startChakra;
    state.player.clones = 0;
    state.player.willOfFire = false;
    state.player.taijutsuBonus = 0;
    state.player.cardsPlayedThisTurn = 0;
    state.player.nextAttackFree = false;

    state.limbo = null;
    state.nextCombatShield = 0;
    const deckIds = hero && hero.startingDeckIds ? hero.startingDeckIds : ["poing", "poing", "poing", "kawarimi", "kawarimi", "kawarimi", "kage_bunshin", "kage_bunshin", "rendan", "kyubi"];
    state.deck = deckIds.map(cid => {
      const found = CARDS_POOL.find(c => c.id === cid) || CARDS_POOL[0];
      return { ...found };
    });

    const fighterNameEl = document.querySelector("#naruto-box .fighter-name");
    if (fighterNameEl && hero) fighterNameEl.innerText = hero.name;
    state.hand = [];
    state.discard = [];
    state.exhausted = [];

    if (this.selectedRank >= 3 && typeof CURSE_POOL !== "undefined" && CURSE_POOL.peur) {
      state.deck.push({ ...CURSE_POOL.peur });
    }

    const starterRelic = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).find(r => r.id === this.selectedStarterRelicId);
    if (starterRelic) {
      this.grantRelic(starterRelic);
    } else {
      this.updateRelicsHud();
    }

    const mod = ROGUELIKE_MODIFIERS.find(m => m.id === this.selectedModifierId) || ROGUELIKE_MODIFIERS[0];
    if (mod && mod.apply) mod.apply(state);

    const narutoImg = document.getElementById("naruto-img");
    if (narutoImg) resolveImgSrc(narutoImg, hero && hero.sprite ? hero.sprite : "naruto.png");

    this.selectedAllyId = null;
    if (typeof SummonAllySystem !== "undefined") {
      if (SummonAllySystem.resetRun) SummonAllySystem.resetRun();
      else SummonAllySystem.setAlly(null, false);
    }
    if (typeof TacticalScrollsBag !== "undefined") {
      TacticalScrollsBag.reset();
    }

    this.generateMap();
    this.openMapModal();
  },

  updateRelicsHud() {
    const relicsBar = document.getElementById("relics-bar");
    if (!relicsBar) return;
    const names = [...this.ownedRelicIds]
      .map(id => {
        const r = RELICS_POOL.find(x => x.id === id);
        if (!r) return null;
        const evo = typeof RELIC_EVOLUTIONS !== "undefined" ? RELIC_EVOLUTIONS[id] : null;
        if (this.evolvedRelicIds && this.evolvedRelicIds.has(id) && evo) {
          return `✨ ${evo.evolvedName}`;
        }
        if (evo) {
          const cur = (this.relicProgress && this.relicProgress[id]) || 0;
          return `${r.name} (${cur}/${evo.target})`;
        }
        return r.name;
      })
      .filter(Boolean);
    const listStr = names.length ? names.join(" · ") : "Aucune";
    const missionStr = this.activeMission ? ` | 📜 ${this.activeMission.title}` : "";
    const buffStr = this.tempBuffs.length > 0 ? ` | ✨ ${this.tempBuffs.map(b => `${b.label} (${b.combatsLeft})`).join(", ")}` : "";
    const seals = typeof getActiveAffinitySeals === "function" ? getActiveAffinitySeals() : [];
    const sealStr = seals.length > 0 ? ` | 💠 ${seals.map(s => `${s.icon} ${s.name.split(" (")[0]}`).join(", ")}` : "";
    relicsBar.innerText = `Reliques (${this.ownedRelicIds.size}/${this.maxRelicSlots}) : ${listStr} | 💰 ${this.ryo} Ryō | 🍀 ${this.luck}${sealStr}${missionStr}${buffStr}`;
  },

  grantRelic(relic) {
    if (!relic || this.ownedRelicIds.has(relic.id)) return false;
    if (this.ownedRelicIds.size >= this.maxRelicSlots) return false;
    this.ownedRelicIds.add(relic.id);
    activeRelic = relic;
    if (relic.apply) relic.apply(state);
    this.updateRelicsHud();
    return true;
  },

  hasCrossroadsTreatment(node) {
    return this.act === 2 && node.row === 1 && node.type === "merchant";
  },

  getSelectableNodes() {
    if (!this.currentNodeId) return this.rows[0] || [];
    const curr = this.rows.flat().find(n => n.id === this.currentNodeId);
    if (curr && !this.completedIds.has(curr.id)) return [curr];
    if (!curr || !curr.next) return [];
    return this.rows.flat().filter(n => curr.next.includes(n.id));
  },

  drawMapConnections(grid) {
    if (!grid) return;
    const oldSvg = grid.querySelector(".rl-map-lines");
    if (oldSvg) oldSvg.remove();

    const gridRect = grid.getBoundingClientRect();
    if (!gridRect.width || !gridRect.height) return;

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "rl-map-lines");
    svg.setAttribute("viewBox", `0 0 ${gridRect.width} ${gridRect.height}`);

    const selectableIds = new Set(this.getSelectableNodes().map(n => n.id));
    const btnMap = new Map();
    grid.querySelectorAll(".rl-node-btn[data-node-id]").forEach(btn => {
      btnMap.set(btn.dataset.nodeId, btn);
    });

    this.rows.forEach(rowNodes => {
      rowNodes.forEach(node => {
        const fromEl = btnMap.get(node.id);
        if (!fromEl || !node.next) return;
        const r1 = fromEl.getBoundingClientRect();
        const x1 = r1.left - gridRect.left + r1.width / 2;
        const y1 = r1.top - gridRect.top + r1.height / 2;

        node.next.forEach(nextId => {
          const toEl = btnMap.get(nextId);
          if (!toEl) return;
          const r2 = toEl.getBoundingClientRect();
          const x2 = r2.left - gridRect.left + r2.width / 2;
          const y2 = r2.top - gridRect.top + r2.height / 2;

          const line = document.createElementNS(svgNS, "line");
          line.setAttribute("x1", x1.toFixed(1));
          line.setAttribute("y1", y1.toFixed(1));
          line.setAttribute("x2", x2.toFixed(1));
          line.setAttribute("y2", y2.toFixed(1));

          const isActiveEdge = (node.id === this.currentNodeId && selectableIds.has(nextId)) || (!this.currentNodeId && node.row === 0 && selectableIds.has(node.id));
          const isTraversed = this.completedIds.has(node.id) && (this.completedIds.has(nextId) || nextId === this.currentNodeId);

          line.setAttribute("class", isActiveEdge ? "map-edge active" : isTraversed ? "map-edge done" : "map-edge");
          svg.appendChild(line);
        });
      });
    });

    grid.insertBefore(svg, grid.firstChild);
  },

  setBodyBgClass(bgClass) {
    if (!document.body) return;
    const toRemove = [...document.body.classList].filter(c => c.startsWith("bg-"));
    toRemove.forEach(c => document.body.classList.remove(c));
    if (bgClass) document.body.classList.add(bgClass);
  },

  openMapModal() {
    if (!this.active) return;
    if (this._pendingFreeFuinjutsu) {
      this._pendingFreeFuinjutsu = false;
      this.openFuinjutsuWorkshopModal({ id: this.currentNodeId, bg: "bg-waterfalls", isBonusReward: true });
      return;
    }
    storyPhase = "roguelike_map";
    busy = false;
    this.setBodyBgClass("bg-ruins");
    this.saveRunState();
    this.updateRelicsHud();
    let modal = document.getElementById("roguelike-map-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "roguelike-map-modal";
      modal.innerHTML = `<div class="modal-box roguelike-map-box rl-parchment-map-box">
        <div class="rl-map-top-header">
          <div>
            <div class="event-badge">Carte Tactique du Pays du Feu · 11 Étages</div>
            <h2 id="rl-map-title">Carte d'Embranchements</h2>
            <p id="rl-map-sub">Choisis ta route parmi les embranchements disponibles.</p>
            <p id="rl-map-merchant-treatment" hidden></p>
          </div>
          <div class="rl-map-top-actions">
            <button type="button" class="menu-btn" id="rl-copy-seed-map" onclick="RoguelikeMode.copySeedToClipboard(RoguelikeMode.runSeed, this)">📋 Seed</button>
            <button type="button" class="menu-btn" onclick="RoguelikeMode.pauseToMainMenu()">⏸️ Menu Principal</button>
            <button type="button" class="menu-btn menu-btn-back" onclick="RoguelikeMode.abandonRun()">Abandonner</button>
          </div>
        </div>
        <div class="rl-map-scroll-viewport" id="rl-map-scroll-viewport">
          <div class="rl-map-canvas-wrap" id="rl-map-canvas-wrap">
            <svg id="rl-map-svg-lines" class="rl-map-svg-lines"></svg>
            <div id="rl-map-grid"></div>
          </div>
        </div>
      </div>`;
      document.body.appendChild(modal);
    }

    const selectableNodes = this.getSelectableNodes();
    const selectableIds = new Set(selectableNodes.map(n => n.id));
    const treatmentHint = modal.querySelector("#rl-map-merchant-treatment");
    const treatment = ACT_2_MERCHANT_TREATMENT;
    treatmentHint.hidden = !selectableNodes.some(node => !this.completedIds.has(node.id) && this.hasCrossroadsTreatment(node));
    treatmentHint.textContent = gameText(`Soin chez le marchand · Jusqu’à ${getModifiedHealAmount(treatment.hp)} PV pour ${treatment.price} Ryō`);
    const grid = modal.querySelector("#rl-map-grid");
    grid.replaceChildren();

    const rankObj = NINJA_RANKS[this.selectedRank] || NINJA_RANKS[0];
    const luckTier = this.getLuckTier();
    document.getElementById("rl-map-title").innerText =
      `Rang ${rankObj.title} · PV ${state.player.hp}/${state.player.maxHp} · 💰 ${this.ryo} Ryō · 🍀 ${this.luck} (${luckTier.label})`;
    const seedTag = this.runSeed ? ` · Seed : ${this.runSeed}` : "";
    const actLabel = this.act >= 2 ? "Acte 2/2 · Examen & Vallée" : "Acte 1/2 · Vagues & Forêt";
    document.getElementById("rl-map-sub").innerText =
      `${gameText(actLabel)} · ${gameText(`Étage ${this.floor}/${this.maxFloors} · Élites : ${this.elitesDefeated} · Reliques : ${this.ownedRelicIds.size}/${this.maxRelicSlots} · Relances : ${this.rerollsRemaining}`)}${seedTag}`;

    [...this.rows].reverse().forEach(rowNodes => {
      const rowEl = document.createElement("div");
      rowEl.className = "rl-map-row";

      rowNodes.forEach(node => {
        const meta = this.nodeTypes[node.type] || this.nodeTypes.combat;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.nodeId = node.id;
        btn.className = "rl-node-btn";
        const isDone = this.completedIds.has(node.id);
        const isAvailable = selectableIds.has(node.id) && !isDone;

        if (isDone) btn.classList.add("rl-node-done");
        else if (isAvailable) btn.classList.add("rl-node-available");
        else btn.classList.add("rl-node-locked");

        btn.disabled = !isAvailable;
        const mut = node.mutatorId && typeof ROOM_MUTATORS !== "undefined" ? ROOM_MUTATORS.find(m => m.id === node.mutatorId) : null;
        btn.title = mut ? `${meta.label} — ${mut.name} : ${mut.desc}` : meta.label;
        const mutHtml = mut ? `<span class="rl-node-mutator">${mut.shortLabel}</span>` : "";
        btn.innerHTML = `<div class="rl-node-token"><img src="${meta.img}" alt="${meta.label}" onerror="this.style.display='none';this.nextElementSibling.style.display='inline';"><span class="rl-node-icon" style="display:none;">${meta.icon}</span></div><span class="rl-node-caption">${meta.label}</span>${mutHtml}`;
        btn.onclick = () => this.selectNode(node);
        rowEl.appendChild(btn);
      });

      grid.appendChild(rowEl);
    });

    modal.style.display = "flex";
    this.bindMapDragPan(modal);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (this.drawMapInkLines) this.drawMapInkLines(modal, selectableIds);
        const vp = modal.querySelector("#rl-map-scroll-viewport");
        if (!vp) return;
        const firstAvail = modal.querySelector(".rl-node-btn.available");
        if (firstAvail) {
          const vpRect = vp.getBoundingClientRect();
          const nRect = firstAvail.getBoundingClientRect();
          const targetTop = vp.scrollTop + (nRect.top - vpRect.top) - (vp.clientHeight * 0.55) + (nRect.height / 2);
          vp.scrollTop = Math.max(0, Math.min(vp.scrollHeight - vp.clientHeight, targetTop));
        } else {
          vp.scrollTop = vp.scrollHeight;
        }
      });
    });
  },

  closeMapModal() {
    const modal = document.getElementById("roguelike-map-modal");
    if (modal) modal.style.display = "none";
  },

  selectNode(node) {
    if (storyPhase !== "roguelike_map" || !this.getSelectableNodes().some(n => n.id === node.id)) return;
    this.currentNodeId = node.id;
    this.floor = node.row + 1;
    this.closeMapModal();

    if (node.type === "rest") {
      storyPhase = "rest";
      openRestSite(currentStageIndex);
      return;
    }

    if (node.type === "merchant") {
      storyPhase = "merchant";
      this.openMerchantModal(node);
      return;
    }

    if (node.type === "mission") {
      storyPhase = "mission";
      this.openHokageOfficeModal(node);
      return;
    }

    if (node.type === "fuja_hoin") {
      storyPhase = "fuja_hoin";
      this.openFujaHoinModal(node);
      return;
    }

    if (node.type === "fuinjutsu") {
      storyPhase = "fuinjutsu";
      this.openFuinjutsuWorkshopModal(node);
      return;
    }

    if (node.type === "fusion") {
      storyPhase = "fusion";
      this.openFusionModal(node);
      return;
    }

    if (node.type === "abyss") {
      storyPhase = "abyss";
      this.openAbyssShrineModal(node);
      return;
    }

    if (node.type === "event" && typeof EventEngine !== "undefined") {
      this.setBodyBgClass(node.bg || "bg-cavern");
      const pool = node.eventSource === "exclusive" ? ROGUELIKE_EXCLUSIVE_EVENTS : STORY_EVENTS_POOL;
      const baseEv = pool[node.eventIdx % pool.length];
      const rawChoices = baseEv.id === "rl_renfort_allie"
        ? baseEv.choices.filter(ch => {
            const allyKey = ["gamakichi", "shikamaru", "sakura", "kakashi"].find(k => (ch.title || "").toLowerCase().includes(k));
            return !allyKey || typeof ShinobiMetaXP === "undefined" || ShinobiMetaXP.isAllyUnlocked(allyKey);
          })
        : baseEv.choices;
      const finalRawChoices = baseEv.id === "rl_renfort_allie" && rawChoices.length < 2
        ? [
            ...rawChoices,
            {
              title: "Ravitaillement de terrain (+25 Ryō & +8 Chance)",
              sub: "Débloque d'autres Compagnons (Shikamaru, Sakura, Kakashi) à la Boutique du Village.",
              apply() {
                RoguelikeMode.addRyo(25);
                RoguelikeMode.addLuck(8);
                AudioEngine.play("block");
              }
            }
          ]
        : rawChoices;
      const hydratedEv = {
        ...baseEv,
        choices: finalRawChoices.map(ch => {
          let nextTitle = ch.title;
          let nextSub = ch.sub;
          if (typeof ch.baseChance === "number") {
            const pct = this.calcEventSuccessPct(ch.baseChance, ch.difficultyK || 40);
            nextTitle = `${nextTitle} [${pct}% de réussite]`;
          }
          if (baseEv.id === "rl_renfort_allie" && typeof DUO_SYNERGIES !== "undefined") {
            const allyKey = ["gamakichi", "shikamaru", "sakura", "kakashi"].find(k => nextTitle.toLowerCase().includes(k));
            const matchingDuo = allyKey ? DUO_SYNERGIES.find(d => d.allyId === allyKey) : null;
            if (matchingDuo) {
              const isCurrentHeroDuo = matchingDuo.heroId === this.selectedHeroId;
              const heroObj = typeof HEROES_POOL !== "undefined" ? HEROES_POOL.find(h => h.id === matchingDuo.heroId) : null;
              const heroLabel = heroObj ? heroObj.name : matchingDuo.heroId;
              nextSub = isCurrentHeroDuo
                ? `✨ SYNERGIE DUO ACTIVE avec ${heroLabel} : ${matchingDuo.desc}`
                : `${nextSub} (Synergie Duo avec ${heroLabel} : ${matchingDuo.desc})`;
            }
          }
          return { ...ch, title: nextTitle, sub: nextSub };
        })
      };
      storyPhase = "event_resolved";
      EventEngine.open(hydratedEv, () => {
        this.completedIds.add(node.id);
        this.runScore += 25;
        this.openMapModal();
      });
      return;
    }

    const pool = (node.stagePool || [0]).filter(idx => typeof STAGES !== "undefined" && STAGES[idx]);
    const candidates = node.type === "combat" && node.row <= 2 && pool.length > 1
      ? pool.filter(idx => idx !== this.lastCombatStage)
      : pool;
    const stageIdx = RunRNG.pick(candidates, "combat");
    this.pendingNode = node;
    storyPhase = "combat";

    const prevSeen = EventEngine && EventEngine.seenEvents ? new Set(EventEngine.seenEvents) : null;
    if (prevSeen && typeof STORY_EVENTS_POOL !== "undefined") {
      STORY_EVENTS_POOL.forEach(e => EventEngine.seenEvents.add(e.id));
    }
    loadStage(stageIdx);
    if (prevSeen) {
      EventEngine.seenEvents = prevSeen;
    }

    if (node.bg) this.setBodyBgClass(node.bg);
    this.applyRankAndModifierScaling(node);
  },

  // ── Méthodes restaurées depuis le commit c8b5b6a (perdues lors de l'upload bd82684) ──
  onNodeCleared() {
    if (!this.active || !this.pendingNode) return;
    const node = this.pendingNode;
    this.pendingNode = null;
    this.lastCombatStage = currentStageIndex;
    this.completedIds.add(node.id);
    collectCombatDeck();
    this.evaluateMissionAndBuffsOnCombatEnd();

    if (this.trialMode) {
      this.trialMode = false;
      this.runScore += 60;
      if (this.ambushBonusRyo > 0) {
        this.addRyo(this.ambushBonusRyo);
        if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", `Butin confisqué : +${this.ambushBonusRyo} Ryō !`, "heal");
        this.ambushBonusRyo = 0;
      }
      const unowned = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).filter(r => !this.ownedRelicIds.has(r.id) && (typeof ShinobiMetaXP === "undefined" || ShinobiMetaXP.isRelicUnlocked(r)));
      if (unowned.length > 0 && this.ownedRelicIds.size < this.maxRelicSlots) {
        this.openEliteRelicReward(unowned);
        return;
      }
      this.openMapModal();
      return;
    }
    this.runScore += node.type === "boss" ? 150 : node.type === "elite" ? 80 : 40;

    if (typeof hasAffinitySeal === "function" && hasAffinitySeal("kyubi") && state.player.hp <= Math.floor(state.player.maxHp / 2)) {
      if (typeof healPlayer === "function") healPlayer(2, null);
    }
    if (this.evolvedRelicIds && (this.evolvedRelicIds.has("relic_griffe_kyubi") || this.evolvedRelicIds.has("griffe_kyubi"))) {
      if (typeof healPlayer === "function") healPlayer(3, null);
    }
    if (typeof SummonAllySystem !== "undefined" && SummonAllySystem.getActiveDuoSynergy && SummonAllySystem.getActiveDuoSynergy()?.id === "duo_lee_sakura") {
      if (typeof healPlayer === "function") healPlayer(4, null);
    }
    if (typeof TacticalScrollsBag !== "undefined" && TacticalScrollsBag.hasFreeSlot() && typeof TACTICAL_SCROLLS_POOL !== "undefined" && RunRNG.float("events") < 0.35) {
      const drop = TACTICAL_SCROLLS_POOL[Math.floor(RunRNG.float("events") * TACTICAL_SCROLLS_POOL.length)];
      TacticalScrollsBag.addScroll(drop.id);
    }
    // Restitution du butin volé par les Mercenaires de Gatô (+5 Ryō si bourse intacte)
    let pillageBonus = 0;
    if (state.enemy && state.enemy.stolenRyo > 0) {
      pillageBonus = state.enemy.stolenRyo;
      state.enemy.stolenRyo = 0;
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", `💰 +${pillageBonus} Ryō récupérés !`, "heal");
    } else if (state.enemy && state.enemy.stealRyo > 0) {
      pillageBonus = 5;
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "💰 Bourse protégée (+5 Ryō)", "heal");
    }
    // Gains de Ryō selon la difficulté du combat + prime éventuelle du mutateur de salle
    const clearedMut = node.mutatorId && typeof ROOM_MUTATORS !== "undefined" ? ROOM_MUTATORS.find(m => m.id === node.mutatorId) : null;
    const ryoGain = (node.type === "boss" ? 55 : node.type === "elite" ? 35 : 20) + (clearedMut ? (clearedMut.bonusRyo || 0) : 0) + pillageBonus;
    this.addRyo(ryoGain);
    this.updateRelicsHud();

    if ((node.type === "elite" || node.type === "boss") && typeof triggerRelicHook === "function") {
      triggerRelicHook("onEliteOrBossVictory", state);
    }

    if (node.type === "elite") {
      this.elitesDefeated++;
      // Paliers uniques bornés (ne se cumulent plus au-delà de 3 Élites sur les runs longs) :
      // 1 Élite -> 4 choix max | 2 Élites -> +1 slot Relique (plafonné à 3) | 3 Élites -> +1 Relance & +10 Chance (1 seule fois)
      if (this.elitesDefeated === 2) {
        const slotCap = this.bossRelicIds.includes("boss_heart_hokage") ? 4 : 3;
        this.maxRelicSlots = Math.min(slotCap, this.maxRelicSlots + 1);
      } else if (this.elitesDefeated === 3) {
        this.rerollsRemaining += 1;
        this.addLuck(10);
      } else if (this.elitesDefeated === 4) {
        this.addRyo(40);
        this.addLuck(10);
        if (typeof spawnFloatingText === "function") {
          spawnFloatingText("naruto-box", gameText("🏆 Palier 4 Élites : +40 Ryō & +10 Chance !"), "heal");
        }
      }
      this.updateRelicsHud();

      const unowned = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).filter(r => !this.ownedRelicIds.has(r.id) && (typeof ShinobiMetaXP === "undefined" || ShinobiMetaXP.isRelicUnlocked(r)));
      if (unowned.length > 0 && this.ownedRelicIds.size < this.maxRelicSlots) {
        this.openEliteRelicReward(unowned);
        return;
      }
    }

    const lastRowIdx = Array.isArray(this.rows) && this.rows.length > 0 ? this.rows.length - 1 : 7;
    if (node.type === "boss" && node.row === lastRowIdx) {
      if (this.act < this.maxActs) {
        this.openBossRelicModal();
        return;
      }
      this.showRunSummary(true);
      return;
    }

    this.openMapModal();
  },

  applyRankAndModifierScaling(node) {
    const mod = ROGUELIKE_MODIFIERS.find(m => m.id === this.selectedModifierId) || ROGUELIKE_MODIFIERS[0];
    const mut = node && node.mutatorId && typeof ROOM_MUTATORS !== "undefined" ? ROOM_MUTATORS.find(m => m.id === node.mutatorId) : null;
    let hpMult = mod ? mod.enemyHpMult : 1.0;
    if (mut && mut.hpMult) {
      hpMult *= mut.hpMult;
    }
    if (this.activeMission && this.activeMission.enemyHpMult) {
      hpMult *= this.activeMission.enemyHpMult;
    }
    if (this.act >= 2) {
      hpMult *= 1.22;
    }
    if (this.selectedRank >= 1 && (node.type === "elite" || node.type === "boss")) {
      hpMult *= 1.15;
    }

    // Ambiance visuelle et musicale dédiée à chaque Boss (déterministe, jamais aléatoire)
    if (node.type === "boss") {
      const BOSS_THEMES = {
        3:  { bg: "bg-boss-bridge", music: "bosst_fight_1.m4a" }, // Zabuza Momochi
        9:  { bg: "bg-boss-valley", music: "boss_fight_2.m4a" },  // Orochimaru
        14: { bg: "bg-elite-arena", music: "bosst_fight_1.m4a" }, // Gaara / Shukaku
        18: { bg: "bg-boss-valley", music: "boss_fight_2.m4a" }   // Sasuke Uchiwa (Vallée de la Fin)
      };
      const theme = BOSS_THEMES[currentStageIndex] || { bg: "bg-boss-valley", music: "bosst_fight_1.m4a" };
      this.setBodyBgClass(theme.bg);
      if (typeof AudioEngine !== "undefined" && AudioEngine.playMusic) {
        AudioEngine.playMusic(theme.music);
      }
    } else if (node.type === "elite") {
      this.setBodyBgClass("bg-elite-arena");
      if (typeof AudioEngine !== "undefined" && AudioEngine.playMusic) {
        AudioEngine.playMusic("elite_fight.m4a");
      }
    }

    // Harmonisation des Boss en mode Roguelike (Zabuza 82 -> 115 PV ; Orochimaru 999 survie -> 135 PV combat direct)
    if (node.type === "boss" && state.enemy) {
      if (currentStageIndex === 3 && state.enemy.maxHp < 115) {
        state.enemy.maxHp = 115;
        state.enemy.hp = 115;
      } else if (currentStageIndex === 9) {
        state.enemy.maxHp = 135;
        state.enemy.hp = 135;
        if (typeof Forest !== "undefined" && Array.isArray(Forest.enemies)) {
          Forest.enemies.forEach(e => {
            e.maxHp = 135;
            e.hp = 135;
            delete e.survival;
          });
        }
      }
    }

    // Forest targets alias state.enemy. Scale each actor only once and keep
    // the shared story templates untouched across runs.
    const group = typeof Forest !== "undefined" && Forest.active();
    for (const enemy of group ? Forest.enemies : [state.enemy]) {
      enemy.maxHp = Math.round(enemy.maxHp * hpMult);
      enemy.hp = enemy.maxHp;
      if (this.act >= 2 && (node.type === "elite" || node.type === "boss")) {
        enemy.strength = (enemy.strength || 0) + 1;
      }
      const template = group ? enemy : STAGES[currentStageIndex];
      for (const key of ["pattern", "phase2Pattern", "secondPattern"]) {
        if (!Array.isArray(template[key])) continue;
        enemy[key] = template[key].map(move => {
          const m = { ...move };
          if (this.selectedRank >= 4 && m.dmg > 0) m.dmg += 2;
          if (this.selectedRank >= 5 && node.type === "boss") {
            if (typeof m.breakThreshold === "number") m.breakThreshold += 4;
            if (typeof m.interrupt === "number") m.interrupt += 4;
          }
          refreshMoveText(m, move);
          return m;
        });
      }
    }

    if (mut && typeof mut.onCombatStart === "function") {
      mut.onCombatStart(state);
      const logEl = document.getElementById("log");
      if (logEl) logEl.innerText = `${mut.icon} Modificateur de salle (${mut.name}) : ${mut.desc}`;
    }

    if (typeof updateUI === "function") updateUI();
  },

  evaluateMissionAndBuffsOnCombatEnd() {
    // Décrémente les buffs temporaires
    if (this.tempBuffs.length > 0) {
      this.tempBuffs.forEach(b => { b.combatsLeft -= 1; });
      this.tempBuffs = this.tempBuffs.filter(b => b.combatsLeft > 0);
    }

    if (!this.activeMission) return;
    const m = this.activeMission;
    const turns = state.enemy ? state.enemy.turnCount : 99;
    let passed = false;

    if (m.type === "max_turns") passed = turns <= m.target;
    else if (m.type === "end_shield") passed = (state.player.shield || 0) >= m.target;
    else if (m.type === "clones_summoned") passed = (this.combatStats.clonesSummoned || 0) >= m.target;
    else if (m.type === "min_hp_pct") passed = state.player.hp >= Math.ceil(state.player.maxHp * m.target);
    else if (m.type === "trial_win") passed = true;
    else if (m.type === "max_shield_cap") passed = (state.player.maxShieldThisCombat || 0) <= m.target;
    else if (m.type === "no_zero_cost") passed = (state.player.zeroCostPlayedThisCombat || 0) === 0;

    if (passed) {
      if (m.buff) this.tempBuffs.push({ ...m.buff });
      if (m.permanent) m.permanent();
      if (m.grantFreeFuinjutsu) this._pendingFreeFuinjutsu = true;
      this.runScore += 45;
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "Mission Hokage Réussie !", "heal");
    } else {
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "Mission Hokage Échouée", "miss");
    }
    this.activeMission = null;
    this.updateRelicsHud();
  },

  startAmbushEliteCombat() {
    const elitePool = [2, 7, 8, 10, 11].filter(idx => typeof STAGES !== "undefined" && STAGES[idx]);
    const stageIdx = elitePool.length ? RunRNG.pick(elitePool, "combat") : 2;
    this.trialMode = true;
    this.ambushBonusRyo = 45;
    this.pendingNode = { id: this.currentNodeId || "ambush", type: "elite", row: this.floor, bg: "bg-elite-arena" };
    storyPhase = "combat";
    loadStage(stageIdx);
    this.applyRankAndModifierScaling(this.pendingNode);
    const logEl = document.getElementById("log");
    if (logEl) logEl.innerText = "🕵️ Embuscade ! Vaincs le ninja déserteur pour confisquer une Relique et +45 Ryō !";
  },

  onCombatStartHooks() {
    this.combatStats = { clonesSummoned: 0 };
    this.combatDmgTaken = 0;
    if (this.runTaijutsuBonus > 0) {
      state.player.taijutsuBonus = (state.player.taijutsuBonus || 0) + this.runTaijutsuBonus;
    }
    // Applique les buffs temporaires gagnés via les Missions du Hokage
    this.tempBuffs.forEach(b => {
      if (b.id === "b_chakra_t1") {
        state.player.chakra += 1;
      } else if (b.id === "b_start_clones") {
        state.player.clones += 2;
        if (typeof renderClones === "function") renderClones();
      } else if (b.id === "b_atk_plus4") {
        state.player.missionAttackBonus = 4;
      }
    });
    if (typeof RELIC_EVOLUTIONS !== "undefined" && this.evolvedRelicIds) {
      this.evolvedRelicIds.forEach(rid => {
        const evo = RELIC_EVOLUTIONS[rid];
        if (evo && evo.onCombatStartEvolved) evo.onCombatStartEvolved(state);
      });
    }
    if (this.abyssPacts && this.abyssPacts.has("elite_shield") && this.pendingNode && (this.pendingNode.type === "elite" || this.pendingNode.type === "boss")) {
      state.enemy.shield += 12;
    }
  },

  onCombatMetric(key, val) {
    if (!this.combatStats) this.combatStats = { clonesSummoned: 0 };
    this.combatStats[key] = (this.combatStats[key] || 0) + val;
  },

  recordRelicProgress(metric, amount = 1) {
    if (!this.active || typeof RELIC_EVOLUTIONS === "undefined") return;
    this.ownedRelicIds.forEach(rid => {
      if (this.evolvedRelicIds.has(rid)) return;
      const evo = RELIC_EVOLUTIONS[rid];
      if (!evo || evo.metric !== metric) return;
      this.relicProgress[rid] = (this.relicProgress[rid] || 0) + amount;
      if (this.relicProgress[rid] >= evo.target) {
        this.evolvedRelicIds.add(rid);
        if (typeof spawnFloatingText === "function") {
          spawnFloatingText("naruto-box", `✨ ÉVEIL : ${evo.evolvedName}`, "heal");
        }
        if (typeof AudioEngine !== "undefined" && AudioEngine.play) { AudioEngine.play("break"); setTimeout(() => AudioEngine.play("kyubi"), 140); }
        this.updateRelicsHud();
      }
    });
  },

  getEvolvedRelicAttackBonus() {
    let bonus = 0;
    if (this.evolvedRelicIds && (this.evolvedRelicIds.has("relic_griffe_kyubi") || this.evolvedRelicIds.has("griffe_kyubi"))) bonus += 4;
    return bonus;
  },

  triggerSoulChain(eventType) {
    if (!this.active || !this.soulChains || this.soulChains.size === 0) return;
    if (this.soulChains.has(eventType) && state.enemy && state.enemy.hp > 0) {
      if (typeof Forest !== "undefined" && Forest.active && Forest.active()) Forest.ensureTarget();
      if (typeof dealDamageToEnemy === "function") {
        dealDamageToEnemy(6, false);
        if (typeof spawnFloatingText === "function") spawnFloatingText("enemy-box", "Chaîne d'Âme : 6 DMG", "heal");
      }
    }
  },

  openFusionModal(node) {
    this.setBodyBgClass(node.bg || "bg-waterfalls");
    let modal = document.getElementById("roguelike-event-special-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "roguelike-event-special-modal";
      modal.style.cssText = "position:fixed;inset:0;z-index:215;display:flex;align-items:center;justify-content:center;background:#070a10;padding:16px;overflow-y:auto;";
      document.body.appendChild(modal);
    }

    const candidates = state.deck.map((c, idx) => ({ c, idx })).filter(x => !x.c.isCurse && !x.c.isFused);
    let selectedIndices = [];

    const renderFusion = () => {
      modal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:860px;width:100%;">
        <div class="event-badge">Alchimie Shinobi · Ninjutsu Kōgō</div>
        <div class="event-art-wrap" style="display:flex;max-height:175px;margin-bottom:10px;"><img src="assets/events/room_fusion_jutsu.webp" class="event-art-img" style="height:175px;" alt="Fusion" onerror="this.parentElement.style.display='none'"></div>
        <h2>⚗️ Fusion de Techniques</h2>
        <p>Sélectionne <strong>2 cartes</strong> de ton deck pour les fusionner en 1 seule technique hybride (coût = max des deux).</p>
        <div class="shop-cards-grid" id="rl-fusion-grid" style="max-height:360px;overflow-y:auto;"></div>
        <div class="rl-map-footer" style="gap:10px;margin-top:14px;">
          <button type="button" class="menu-btn menu-btn-back" id="rl-fusion-leave">Quitter sans fusionner (+15 Ryō)</button>
          <button type="button" class="menu-btn primary-btn" style="padding:11px 24px;" id="rl-fusion-confirm" ${selectedIndices.length === 2 ? "" : "disabled"}>Fusionner les 2 techniques →</button>
        </div>
      </div>`;

      const grid = modal.querySelector("#rl-fusion-grid");
      candidates.forEach(({ c, idx }) => {
        const isSel = selectedIndices.includes(idx);
        const el = document.createElement("div");
        el.className = `card card-${c.type}` + (isSel ? " card-upgraded" : "");
        el.style.cursor = "pointer";
        if (isSel) el.style.outline = "3px solid #ec4899";
        el.innerHTML = `
          <div class="card-top"><span class="card-title">${c.name}</span><span class="card-cost">${c.cost}</span></div>
          <div class="card-desc">${c.desc}</div>
          <div class="card-footer-info"><span class="card-tag">${isSel ? "✔ Choisie" : c.type}</span></div>
        `;
        el.onclick = () => {
          if (isSel) {
            selectedIndices = selectedIndices.filter(i => i !== idx);
          } else if (selectedIndices.length < 2) {
            selectedIndices.push(idx);
          }
          renderFusion();
        };
        grid.appendChild(el);
      });

      modal.querySelector("#rl-fusion-confirm").onclick = () => {
        if (selectedIndices.length !== 2) return;
        const [i1, i2] = [...selectedIndices].sort((a, b) => b - a);
        const cA = state.deck[selectedIndices[0]];
        const cB = state.deck[selectedIndices[1]];
        const fused = {
          id: `fused_${cA.id}_${cB.id}`,
          owner: cA.owner || "neutral",
          rarity: "epic",
          affinity: cA.affinity || "tempo",
          name: `${cA.name.split(" ")[0]} × ${cB.name.split(" ")[0]}`,
          cost: Math.max(cA.cost || 0, cB.cost || 0),
          dmg: (cA.dmg || 0) + (cB.dmg || 0),
          shield: (cA.shield || 0) + (cB.shield || 0),
          clones: (cA.clones || 0) + (cB.clones || 0),
          drawBonus: (cA.drawBonus || 0) + (cB.drawBonus || 0),
          chakraGain: (cA.chakraGain || 0) + (cB.chakraGain || 0),
          piercing: !!(cA.piercing || cB.piercing),
          clearMist: !!(cA.clearMist || cB.clearMist),
          isFused: true,
          upgraded: true,
          type: cA.type,
          img: cA.img,
          icon: "⚗️",
          desc: `[Fusion] ${cA.desc} + ${cB.desc}`
        };
        state.deck.splice(i1, 1);
        state.deck.splice(i2, 1);
        state.deck.push(fused);
        if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("break");
        modal.style.display = "none";
        this.completedIds.add(node.id);
        this.runScore += 35;
        this.openMapModal();
      };

      modal.querySelector("#rl-fusion-leave").onclick = () => {
        this.addRyo(15);
        modal.style.display = "none";
        this.completedIds.add(node.id);
        this.openMapModal();
      };
    };

    renderFusion();
    modal.style.display = "flex";
  },

  bindMapDragPan(modal) {
    const vp = modal.querySelector("#rl-map-scroll-viewport");
    if (!vp || vp.dataset.dragBound) return;
    vp.dataset.dragBound = "1";
    let isDown = false;
    let startY = 0;
    let startScroll = 0;
    let moved = false;

    const onDown = (clientY) => {
      isDown = true;
      moved = false;
      startY = clientY;
      startScroll = vp.scrollTop;
      vp.classList.add("is-dragging");
    };
    const onMove = (clientY) => {
      if (!isDown) return;
      const dy = clientY - startY;
      if (Math.abs(dy) > 6) moved = true;
      vp.scrollTop = startScroll - dy;
    };
    const onUp = () => {
      if (!isDown) return;
      isDown = false;
      vp.classList.remove("is-dragging");
      if (moved) {
        vp.dataset.justDragged = "1";
        setTimeout(() => { vp.dataset.justDragged = ""; }, 80);
      }
    };

    vp.addEventListener("mousedown", (e) => { if (e.button === 0) onDown(e.clientY); });
    window.addEventListener("mousemove", (e) => onMove(e.clientY));
    window.addEventListener("mouseup", onUp);
    vp.addEventListener("touchstart", (e) => { if (e.touches[0]) onDown(e.touches[0].clientY); }, { passive: true });
    vp.addEventListener("touchmove", (e) => { if (e.touches[0]) onMove(e.touches[0].clientY); }, { passive: true });
    vp.addEventListener("touchend", onUp);
    vp.addEventListener("click", (e) => {
      if (vp.dataset.justDragged === "1") {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  },

  drawMapInkLines(modal, selectableIds) {
    const wrap = modal.querySelector("#rl-map-canvas-wrap");
    const svg = modal.querySelector("#rl-map-svg-lines");
    if (!wrap || !svg) return;
    const wRect = wrap.getBoundingClientRect();
    if (wRect.width <= 0 || wRect.height <= 0) return;

    svg.setAttribute("width", String(Math.round(wRect.width)));
    svg.setAttribute("height", String(Math.round(wRect.height)));
    svg.setAttribute("viewBox", `0 0 ${Math.round(wRect.width)} ${Math.round(wRect.height)}`);

    const posMap = {};
    wrap.querySelectorAll(".rl-node-btn").forEach(btn => {
      const r = btn.getBoundingClientRect();
      posMap[btn.dataset.nodeId] = {
        x: (r.left - wRect.left) + r.width / 2,
        y: (r.top - wRect.top) + r.height / 2
      };
    });

    const lines = [];
    this.rows.forEach(rowNodes => {
      rowNodes.forEach(node => {
        const p1 = posMap[node.id];
        const targets = Array.isArray(node.next) ? node.next : (Array.isArray(node.nextIds) ? node.nextIds : []);
        if (!p1 || !targets.length) return;
        const fromDone = this.completedIds.has(node.id);
        const isCurrent = node.id === this.currentNodeId;
        targets.forEach(tid => {
          const p2 = posMap[tid];
          if (!p2) return;
          const toDone = this.completedIds.has(tid);
          const toAvail = selectableIds && selectableIds.has(tid);
          let cls = "map-ink-line";
          if (fromDone && toDone) cls += " ink-completed";
          else if ((isCurrent || fromDone) && toAvail) cls += " ink-active";
          const midY = (p1.y + p2.y) / 2;
          const d = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${p1.x.toFixed(1)} ${midY.toFixed(1)}, ${p2.x.toFixed(1)} ${midY.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
          lines.push(`<path class="${cls}" d="${d}" />`);
        });
      });
    });
    svg.innerHTML = lines.join("");
  },

  openAbyssShrineModal(node) {
    this.setBodyBgClass(node.bg || "bg-cavern");
    let modal = document.getElementById("roguelike-event-special-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "roguelike-event-special-modal";
      modal.style.cssText = "position:fixed;inset:0;z-index:215;display:flex;align-items:center;justify-content:center;background:#070a10;padding:16px;overflow-y:auto;";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:780px;width:100%;">
      <div class="event-badge">Sanctuaire Interdit · Résonance &amp; Abysses</div>
      <div class="event-art-wrap" style="display:flex;max-height:175px;margin-bottom:10px;"><img src="assets/events/room_abyss_shrine.webp" class="event-art-img" style="height:175px;" alt="Autel" onerror="this.parentElement.style.display='none'"></div>
      <h2>🌑 Autel des Abysses Shinobi</h2>
      <p>Scelle une bénédiction de Résonance en Chaîne ou accepte un Pacte des Abysses (purifiable contre 55 Ryō chez le Marchand).</p>
      <div class="rl-setup-grid" style="grid-template-columns:1fr;gap:10px;margin:14px 0;">
        <button type="button" class="rl-choice-card" id="ab-chain-triple">
          <span class="rl-choice-title">⚡ Chaîne d'Âme : Flux Vif (6 DMG automatiques)</span>
          <span class="rl-choice-desc">Chaque fois que tu joues une carte à 0 Chakra ou une carte d'Ouverture, une salve de kunais inflige 6 dégâts supplémentaires.</span>
        </button>
        <button type="button" class="rl-choice-card" id="ab-chain-ally">
          <span class="rl-choice-title">🤝 Chaîne d'Âme : Soutien &amp; Sacrifice (6 DMG automatiques)</span>
          <span class="rl-choice-desc">Chaque activation de ton Allié de soutien ou sacrifice de Clone déclenche 6 dégâts réflexes.</span>
        </button>
        <button type="button" class="rl-choice-card" id="ab-pact-chakra">
          <span class="rl-choice-title">🩸 Pacte des Abysses : +1 Chakra Max Permanent (Contrepartie : Élites +12 Bouclier)</span>
          <span class="rl-choice-desc">Gagne immédiatement +1 Chakra maximum, mais les ennemis Élites et Boss débutent avec +12 Bouclier tant que le pacte n'est pas purifié.</span>
        </button>
        <button type="button" class="rl-choice-card relic-cursed-card" id="ab-blessed-curse">
          <span class="rl-choice-title">🎭 Relique « Malédiction Bénie » Aléatoire (Risque / Pouvoir Massif)</span>
          <span class="rl-choice-desc">Reçois une Relique maudite puissante (Masque ANBU, Marque Maudite, Kunai de Minato ou Éventail de Madara).</span>
        </button>
      </div>
      <div class="rl-map-footer">
        <button type="button" class="menu-btn menu-btn-back" id="ab-leave">Quitter l'autel</button>
      </div>
    </div>`;

    modal.querySelector("#ab-chain-triple").onclick = () => {
      this.soulChains.add("triple_sign");
      modal.style.display = "none";
      this.completedIds.add(node.id);
      this.runScore += 25;
      this.openMapModal();
    };
    modal.querySelector("#ab-chain-ally").onclick = () => {
      this.soulChains.add("ally_summon");
      this.soulChains.add("clone_sacrifice");
      modal.style.display = "none";
      this.completedIds.add(node.id);
      this.runScore += 25;
      this.openMapModal();
    };
    modal.querySelector("#ab-pact-chakra").onclick = () => {
      if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("kyubi");
      state.player.maxChakra += 1;
      state.player.chakra += 1;
      this.abyssPacts.add("elite_shield");
      modal.style.display = "none";
      this.completedIds.add(node.id);
      this.runScore += 35;
      this.openMapModal();
    };
    const bcBtn = modal.querySelector("#ab-blessed-curse");
    if (bcBtn) {
      const cursedPool = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).filter(r => r.blessedCurse && !this.ownedRelicIds.has(r.id) && (typeof ShinobiMetaXP === "undefined" || ShinobiMetaXP.isRelicUnlocked(r)));
      const canTake = cursedPool.length > 0 && this.ownedRelicIds.size < this.maxRelicSlots;
      bcBtn.disabled = !canTake;
      if (!canTake) bcBtn.style.opacity = "0.45";
      bcBtn.onclick = () => {
        if (!canTake) return;
        const pick = RunRNG.pick(cursedPool, "rewards") || cursedPool[0];
        this.grantRelic(pick);
        if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("kyubi");
        if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", `${pick.icon} ${pick.name} !`, "heal");
        modal.style.display = "none";
        this.completedIds.add(node.id);
        this.runScore += 40;
        this.openMapModal();
      };
    }
    modal.querySelector("#ab-leave").onclick = () => {
      modal.style.display = "none";
      this.completedIds.add(node.id);
      this.openMapModal();
    };

    modal.style.display = "flex";
  },

  openHokageOfficeModal(node) {
    this.setBodyBgClass(node.bg || "bg-exam");
    let modal = document.getElementById("roguelike-event-special-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "roguelike-event-special-modal";
      modal.style.cssText = "position:fixed;inset:0;z-index:215;display:flex;align-items:center;justify-content:center;background:rgba(4,7,12,0.88);padding:16px;overflow-y:auto;";
      document.body.appendChild(modal);
    }

    // Tire 3 missions filtrées pour le héros actif (exclut les missions incompatibles comme 4 Clones hors Naruto)
    const eligibleMissions = HOKAGE_MISSIONS_POOL.filter(m => !m.heroOnly || m.heroOnly === (this.selectedHeroId || "naruto"));
    const available = RunRNG.shuffleCopy(eligibleMissions, "events").slice(0, 3);
    const heroObj = this.getSelectedHero ? this.getSelectedHero() : null;
    const heroName = heroObj ? heroObj.name : "Shinobi";
    const skipAnim = this.getSkipScrollAnim();
    const unrolled = [skipAnim, skipAnim, skipAnim];
    let selectedIdx = 0;

    const renderOffice = () => {
      modal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:840px;width:100%;">
        <div class="event-badge">Tour du Hokage · Ordres de Mission (Chance ${this.luck})</div>
        <div class="event-art-wrap" style="display:flex;max-height:175px;margin-bottom:10px;"><img src="assets/events/room_hokage_office.webp" class="event-art-img" style="height:175px;" alt="Bureau du Hokage" onerror="this.parentElement.style.display='none'"></div>
        <h2>🏯 Bureau du Hokage</h2>
        <div class="hokage-desk-scene">
          <div class="hokage-portrait-badge">👒 Hokage : « Choisis l'ordre de mission qui correspond à ton style, ${heroName}. »</div>
          <div class="hokage-scrolls-row" id="hokage-scrolls-row"></div>
        </div>
        <div class="rl-map-footer" style="gap:10px;margin-top:14px;">
          <button type="button" class="menu-btn menu-btn-back" id="hokage-decline-btn">Refuser toute mission (+10 Ryō)</button>
          <button type="button" class="menu-btn primary-btn" style="padding:11px 24px;" id="hokage-accept-btn" ${unrolled[selectedIdx] ? "" : "disabled"}>Signer la Mission sélectionnée →</button>
        </div>
      </div>`;

      const row = modal.querySelector("#hokage-scrolls-row");
      available.forEach((m, idx) => {
        const isOpen = unrolled[idx];
        const isSel = selectedIdx === idx;
        const card = document.createElement("div");
        card.className = `hokage-scroll-card ${isOpen ? "unrolled" : "rolled"} ${isSel && isOpen ? "selected" : ""}`;
        if (!isOpen) {
          card.innerHTML = `
            <div class="scroll-cylinder">
              <span class="scroll-rank-seal" style="background:${m.rankColor};">Rang ${m.rank}</span>
              <span class="scroll-prompt">📜 Cliquer pour dérouler</span>
            </div>
          `;
          card.onclick = () => {
            unrolled[idx] = true;
            selectedIdx = idx;
            if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("block");
            renderOffice();
          };
        } else {
          card.innerHTML = `
            <div class="scroll-sheet">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="scroll-rank-pill" style="color:${m.rankColor};border-color:${m.rankColor};">Mission Rang ${m.rank}</span>
                <span style="font-size:11px;color:#fde047;">${isSel ? "✔ Sélectionnée" : "Cliquer pour choisir"}</span>
              </div>
              <h4 style="margin:6px 0 4px;color:#f8fafc;">${m.title}</h4>
              <p style="font-size:12px;color:#cbd5e1;margin:0 0 8px;">🎯 ${m.objectiveText}</p>
              <div class="scroll-reward-box">🎁 ${m.rewardText}</div>
            </div>
          `;
          card.onclick = () => {
            selectedIdx = idx;
            renderOffice();
          };
        }
        row.appendChild(card);
      });

      modal.querySelector("#hokage-decline-btn").onclick = () => {
        this.addRyo(10);
        modal.style.display = "none";
        this.completedIds.add(node.id);
        this.runScore += 15;
        this.openMapModal();
      };

      modal.querySelector("#hokage-accept-btn").onclick = () => {
        if (!unrolled[selectedIdx]) return;
        this.activeMission = { ...available[selectedIdx] };
        if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("kyubi");
        modal.style.display = "none";
        this.completedIds.add(node.id);
        this.runScore += 25;
        this.openMapModal();
      };
    };

    renderOffice();
    modal.style.display = "flex";
  },

  openFujaHoinModal(node) {
    this.setBodyBgClass(node.bg || "bg-cavern");
    let modal = document.getElementById("roguelike-event-special-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "roguelike-event-special-modal";
      modal.style.cssText = "position:fixed;inset:0;z-index:215;display:flex;align-items:center;justify-content:center;background:rgba(4,7,12,0.88);padding:16px;overflow-y:auto;";
      document.body.appendChild(modal);
    }

    // Calcul probabilité que le sacrifice aléatoire épargne les cartes améliorées (+) grâce à la Chance
    const unupgradedPct = this.calcEventSuccessPct(50, 35);

    modal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:780px;width:100%;">
      <div class="event-badge">Chambre Secrète de Konoha · Fūja Hōin</div>
      <div class="event-art-wrap" style="display:flex;max-height:175px;margin-bottom:10px;"><img src="assets/events/room_fuja_hoin.webp" class="event-art-img" style="height:175px;" alt="Sceau" onerror="this.parentElement.style.display='none'"></div>
      <h2>🔯 Salle du Sceau d'Endiguement</h2>
      <p>Les inscriptions tracées par Kakashi pulsent sur les murs. Chaque pacte ici exige une contrepartie immédiate.</p>
      <div class="rl-setup-grid" style="grid-template-columns:1fr;gap:10px;margin:14px 0;">
        <button type="button" class="rl-choice-card" id="fh-choice-curse">
          <span class="rl-choice-title">🔯 Libérer le Sceau Maudit (Améliore 2 cartes + · Ajoute 1 Fléau Sceau Instable)</span>
          <span class="rl-choice-desc">Renforce immédiatement 2 techniques de ton deck, mais insère un Fléau Sceau Instable (retirable chez le Marchand).</span>
        </button>
        <button type="button" class="rl-choice-card" id="fh-choice-sacrifice">
          <span class="rl-choice-title">🩸 Offrande de Chakra (Sacrifie 1 carte au hasard → +15 Chance & +20 Ryō)</span>
          <span class="rl-choice-desc">Sacrifie 1 carte aléatoire de ton deck (${unupgradedPct}% de chance d'épargner tes cartes améliorées + grâce à ta Chance).</span>
        </button>
        <button type="button" class="rl-choice-card" id="fh-choice-trial">
          <span class="rl-choice-title">⚔️ Invocation d'Épreuve (Combat éclair risqué → Relique rare si victoire)</span>
          <span class="rl-choice-desc">Affronte un gardien d'élite. Si tu perds, tu ne meurs pas mais tu perds l'événement et conserves les dégâts subis !</span>
        </button>
      </div>
      <div class="rl-map-footer">
        <button type="button" class="menu-btn menu-btn-back" id="fh-leave-btn">Quitter la salle sans toucher aux sceaux</button>
      </div>
    </div>`;

    modal.querySelector("#fh-choice-curse").onclick = () => {
      const upgradable = state.deck.filter(c => !c.isCurse && !c.upgraded);
      RunRNG.shuffleCopy(upgradable, "rewards").slice(0, 2).forEach(c => {
        upgradeCard(c);
      });
      if (typeof CURSE_POOL !== "undefined" && CURSE_POOL.sceau_instable) {
        state.deck.push({ ...CURSE_POOL.sceau_instable });
      }
      if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("kyubi");
      modal.style.display = "none";
      this.completedIds.add(node.id);
      this.runScore += 30;
      this.openMapModal();
    };

    modal.querySelector("#fh-choice-sacrifice").onclick = () => {
      const eligible = state.deck.map((c, i) => ({ c, i })).filter(x => !x.c.nonPurifiable);
      if (eligible.length > 0) {
        const unupgraded = eligible.filter(x => !x.c.upgraded);
        const upgraded = eligible.filter(x => x.c.upgraded);
        let chosenPool = eligible;
        if (unupgraded.length > 0 && RunRNG.float("events") * 100 < unupgradedPct) {
          chosenPool = unupgraded;
        } else if (upgraded.length > 0 && unupgraded.length === 0) {
          chosenPool = upgraded;
        }
        const victim = chosenPool[Math.floor(RunRNG.float("events") * chosenPool.length)];
        state.deck.splice(victim.i, 1);
      }
      this.addLuck(15);
      this.addRyo(20);
      if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("clone");
      modal.style.display = "none";
      this.completedIds.add(node.id);
      this.runScore += 25;
      this.openMapModal();
    };

    modal.querySelector("#fh-choice-trial").onclick = () => {
      modal.style.display = "none";
      this.trialMode = true;
      this.pendingNode = node;
      storyPhase = "combat";
      const prevSeen = EventEngine && EventEngine.seenEvents ? new Set(EventEngine.seenEvents) : null;
      if (prevSeen && typeof STORY_EVENTS_POOL !== "undefined") {
        STORY_EVENTS_POOL.forEach(e => EventEngine.seenEvents.add(e.id));
      }
      loadStage(2); // Gardien Haku en épreuve éclair
      if (prevSeen) EventEngine.seenEvents = prevSeen;
      document.body.className = "bg-cavern";
    };

    modal.querySelector("#fh-leave-btn").onclick = () => {
      modal.style.display = "none";
      this.completedIds.add(node.id);
      this.openMapModal();
    };

    modal.style.display = "flex";
  },

  openFuinjutsuWorkshopModal(node) {
    this.setBodyBgClass(node.bg || "bg-waterfalls");
    let modal = document.getElementById("roguelike-event-special-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "roguelike-event-special-modal";
      modal.style.cssText = "position:fixed;inset:0;z-index:215;display:flex;align-items:center;justify-content:center;background:rgba(4,7,12,0.88);padding:16px;overflow-y:auto;";
      document.body.appendChild(modal);
    }

    const allSeals = (typeof FUINJUTSU_SEALS !== "undefined" ? FUINJUTSU_SEALS : [])
      .filter(s => typeof ShinobiMetaXP === "undefined" || !ShinobiMetaXP.isSealUnlocked || ShinobiMetaXP.isSealUnlocked(s.id));
    const offeredSeals = RunRNG.shuffleCopy(allSeals, "rewards").slice(0, 3);
    let selectedSeal = offeredSeals[0] || null;

    const renderWorkshop = () => {
      const compatibleCards = selectedSeal
        ? state.deck.map((c, idx) => ({ c, idx })).filter(x => selectedSeal.isCompatible(x.c))
        : [];

      modal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:860px;width:100%;">
        <div class="event-badge">Art des Sceaux Uzumaki · Gravure sur Technique</div>
        <div class="event-art-wrap" style="display:flex;max-height:175px;margin-bottom:10px;"><img src="assets/events/fuinjutsu_workshop.webp" class="event-art-img" style="height:175px;" alt="Atelier" onerror="this.parentElement.style.display='none'"></div>
        <h2>🖋️ Atelier de Fūinjutsu</h2>
        <p>Choisis un Sceau d'encre puis sélectionne une technique compatible de ton deck pour le graver (1 sceau max par carte).</p>
        <div class="rl-setup-section">
          <div class="rl-setup-label">1. Sceaux disponibles</div>
          <div class="rl-setup-grid" id="fj-seals-grid"></div>
        </div>
        <div class="rl-setup-section">
          <div class="rl-setup-label">2. Cartes compatibles dans ton deck (${compatibleCards.length})</div>
          <div class="shop-cards-grid" id="fj-cards-grid"></div>
        </div>
        <div class="rl-map-footer" style="margin-top:12px;">
          <button type="button" class="menu-btn menu-btn-back" id="fj-leave-btn">Quitter sans graver (+15 Ryō)</button>
        </div>
      </div>`;

      const sealsBox = modal.querySelector("#fj-seals-grid");
      offeredSeals.forEach(seal => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rl-choice-card" + (selectedSeal && selectedSeal.id === seal.id ? " selected" : "");
        btn.innerHTML = `<span class="rl-choice-title">${seal.icon} ${seal.name}</span><span class="rl-choice-desc">${seal.desc}</span>`;
        btn.onclick = () => {
          selectedSeal = seal;
          renderWorkshop();
        };
        sealsBox.appendChild(btn);
      });

      const cardsBox = modal.querySelector("#fj-cards-grid");
      if (compatibleCards.length === 0) {
        cardsBox.innerHTML = `<p style="color:#94a3b8;font-size:12px;">Aucune carte compatible pour ce sceau dans ton deck.</p>`;
      } else {
        compatibleCards.forEach(({ c }) => {
          const el = document.createElement("div");
          el.className = `card card-${c.type}`;
          el.style.cursor = "pointer";
          const currentSealTxt = c.seal ? `<span class="seal-stamp-badge">Remplace : ${c.seal.name.split(" (")[0]}</span>` : "";
          el.innerHTML = `
            <div class="card-top"><span class="card-title">${c.name}</span><span class="card-cost">${c.cost}</span></div>
            <div class="card-desc">${c.desc}</div>
            <div class="card-footer-info"><span class="card-tag">${c.type}</span>${currentSealTxt}</div>
          `;
          el.onclick = () => {
            c.seal = { id: selectedSeal.id, name: selectedSeal.name, icon: selectedSeal.icon, desc: selectedSeal.desc };
            if (selectedSeal.id === "seal_hiraishin" && c.cost > 0) {
              c.cost = Math.max(0, c.cost - 1);
            }
            if (typeof ShinobiAchievements !== "undefined") ShinobiAchievements.unlock("ach_seal_master");
            if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("break");
            modal.style.display = "none";
            this.completedIds.add(node.id);
            this.runScore += 30;
            this.openMapModal();
          };
          cardsBox.appendChild(el);
        });
      }

      modal.querySelector("#fj-leave-btn").onclick = () => {
        this.addRyo(15);
        modal.style.display = "none";
        this.completedIds.add(node.id);
        this.openMapModal();
      };
    };

    renderWorkshop();
    modal.style.display = "flex";
  },

  openMerchantModal(node) {
    this.setBodyBgClass(node.bg || "bg-exam");
    let modal = document.getElementById("roguelike-merchant-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "roguelike-merchant-modal";
      modal.style.cssText = "position:fixed;inset:0;z-index:215;display:flex;align-items:center;justify-content:center;background:rgba(4,7,12,0.88);padding:16px;overflow-y:auto;";
      document.body.appendChild(modal);
    }

    const fullCardPool = this.getHeroAllowedRewardPool();
    const shopCards = Array.from({ length: 4 }, () => {
      const c = this.rollCardFromPool(fullCardPool);
      const rMeta = RARITY_META[c.rarity || "uncommon"] || RARITY_META.uncommon;
      const price = rMeta.shopPrice + (c.upgraded ? 20 : 0);
      return { card: c, price, rarityMeta: rMeta, bought: false };
    });

    const unownedRelics = RunRNG.shuffleCopy(
      (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).filter(r => !this.ownedRelicIds.has(r.id) && (typeof ShinobiMetaXP === "undefined" || ShinobiMetaXP.isRelicUnlocked(r))),
      "rewards"
    )
      .slice(0, 2)
      .map(r => {
        const rMeta = RARITY_META[r.rarity || "uncommon"] || RARITY_META.uncommon;
        return { relic: r, price: rMeta.shopPrice + 35, rarityMeta: rMeta };
      });

    let relicBoughtThisVisit = false;
    let purgeUsedThisVisit = false;
    let banishUsedThisVisit = false;
    const purgePrice = 50;
    const banishPrice = 50;
    const treatment = this.hasCrossroadsTreatment(node) ? ACT_2_MERCHANT_TREATMENT : null;
    let treatmentPurchased = false;

    const renderShop = () => {
      const luckTier = this.getLuckTier();
      const canEquipMoreRelics = this.ownedRelicIds.size < this.maxRelicSlots;

      modal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:860px;width:100%;">
        <div class="event-badge">Échoppe Itinérante · Chance ${this.luck} (${luckTier.label})</div>
        <div class="event-art-wrap" style="display:flex;max-height:165px;margin-bottom:10px;"><img src="assets/events/room_merchant.webp" class="event-art-img" style="height:165px;" alt="Marchand Shinobi" onerror="this.parentElement.style.display='none'"></div>
        <h2>💰 Marchand Shinobi</h2>
        <p id="rl-shop-wallet" style="font-weight:700;color:#fde047;">Bourse : ${this.ryo} Ryō · Reliques portées : ${this.ownedRelicIds.size}/${this.maxRelicSlots}</p>
        ${treatment ? '<div class="rl-setup-grid" id="rl-shop-treatment"></div>' : ''}

        <div class="rl-setup-section">
          <div class="rl-setup-label">Techniques à vendre (achats illimités tant que tu as des Ryō)</div>
          <div class="shop-cards-grid" id="rl-shop-cards"></div>
        </div>

        <div class="rl-shop-bottom-row">
          <div class="rl-setup-section" style="flex:2;">
            <div class="rl-setup-label">Relique Passive <span class="shop-limit-badge">${relicBoughtThisVisit ? "Quota atteint (1/1)" : "1 seule relique max par visite"}</span></div>
            <div class="rl-setup-grid" id="rl-shop-relics"></div>
          </div>

          <div class="rl-setup-section" style="flex:1.2;">
            <div class="rl-setup-label">Épuration &amp; Bannissement <span class="shop-limit-badge">Bannir : ${this.banishesUsedInRun || 0}/3 run</span></div>
            <div id="rl-shop-purge-box" style="display:flex;flex-direction:column;gap:6px;"></div>
          </div>
        </div>

        <div class="rl-map-footer" style="margin-top:14px;">
          <button type="button" class="menu-btn primary-btn" style="padding:11px 26px;" id="rl-shop-leave-btn">Quitter le Marchand →</button>
        </div>
      </div>`;

      if (treatment) {
        const treatmentAmount = () => Math.min(getModifiedHealAmount(treatment.hp), state.player.maxHp - state.player.hp);
        const hpGain = treatmentAmount();
        const button = document.createElement("button");
        button.type = "button";
        button.className = "rl-choice-card";
        button.disabled = treatmentPurchased || hpGain <= 0 || this.ryo < treatment.price;
        const label = treatmentPurchased ? "Soin acheté" : hpGain <= 0 ? "PV au maximum" : `Récupérer ${hpGain} PV pour ${treatment.price} Ryō`;
        button.textContent = gameText(label);
        button.onclick = () => {
          if (storyPhase !== "merchant" || treatmentPurchased || this.ryo < treatment.price || treatmentAmount() <= 0) return;
          treatmentPurchased = true;
          this.ryo -= treatment.price;
          healPlayer(treatment.hp);
          this.updateRelicsHud();
          updateUI();
          renderShop();
        };
        modal.querySelector("#rl-shop-treatment").appendChild(button);
      }

      const cardsGrid = modal.querySelector("#rl-shop-cards");
      shopCards.forEach(item => {
        const el = document.createElement("div");
        el.className = `card card-${item.card.type}`;
        el.style.borderColor = item.rarityMeta.color;
        if (item.bought || this.ryo < item.price) el.style.opacity = "0.52";
        el.innerHTML = `
          <div class="card-top">
            <span class="card-title">${item.card.name}</span>
            <span class="card-cost">${item.card.cost}</span>
          </div>
          <div class="card-art">
            <img class="card-img-el" alt="${item.card.name}">
            <span class="card-art-placeholder" style="display:none;">${item.card.icon || "🎴"}</span>
          </div>
          <div class="card-desc">${item.card.desc}</div>
          <div class="card-footer-info">
            <span class="card-tag" style="color:${item.rarityMeta.color};">${item.rarityMeta.label}</span>
            <span class="shop-price-pill">${item.bought ? "Achetée" : `${item.price} Ryō`}</span>
          </div>
        `;
        resolveImgSrc(el.querySelector(".card-img-el"), item.card.img, item.card.icon);
        if (!item.bought && this.ryo >= item.price) {
          el.style.cursor = "pointer";
          el.onclick = () => {
            this.ryo -= item.price;
            item.bought = true;
            state.deck.push({ ...item.card });
            if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("block");
            this.updateRelicsHud();
            renderShop();
          };
        }
        cardsGrid.appendChild(el);
      });

      const relicsGrid = modal.querySelector("#rl-shop-relics");
      if (unownedRelics.length === 0) {
        relicsGrid.innerHTML = `<p style="color:#94a3b8;font-size:12px;">Aucune nouvelle relique en stock.</p>`;
      } else {
        unownedRelics.forEach(item => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "rl-choice-card";
          const disabled = relicBoughtThisVisit || !canEquipMoreRelics || this.ryo < item.price;
          btn.disabled = disabled;
          if (disabled) btn.style.opacity = "0.45";
          const iconHtml = item.relic.img
            ? `<img src="assets/relics/${item.relic.img}" class="relic-inline-icon" alt="${item.relic.name}">`
            : `<span>${item.relic.icon || "🏺"}</span>`;
          let statusTxt = `${item.price} Ryō`;
          if (relicBoughtThisVisit) statusTxt = "Limite 1 relique atteinte";
          else if (!canEquipMoreRelics) statusTxt = `Slots pleins (${this.ownedRelicIds.size}/${this.maxRelicSlots})`;

          btn.innerHTML = `
            <span class="rl-choice-title" style="display:flex;align-items:center;gap:8px;">${iconHtml}<span>${item.relic.name}</span></span>
            <span class="rl-choice-desc">${item.relic.desc}</span>
            <span class="shop-price-pill" style="align-self:flex-start;margin-top:4px;">${statusTxt}</span>
          `;
          if (!disabled) {
            btn.onclick = () => {
              this.ryo -= item.price;
              relicBoughtThisVisit = true;
              this.grantRelic(item.relic);
              if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("kyubi");
              renderShop();
            };
          }
          relicsGrid.appendChild(btn);
        });
      }

      const purgeBox = modal.querySelector("#rl-shop-purge-box");
      const canPurge = !purgeUsedThisVisit && this.ryo >= purgePrice && state.deck.length > 5;
      const canBanish = !banishUsedThisVisit && (this.banishesUsedInRun || 0) < 3 && this.ryo >= banishPrice && state.deck.length > 5;

      const purgeBtn = document.createElement("button");
      purgeBtn.type = "button";
      purgeBtn.className = "rl-choice-card";
      purgeBtn.disabled = !canPurge;
      if (!canPurge) purgeBtn.style.opacity = "0.52";
      purgeBtn.innerHTML = `<span class="rl-choice-title">🔥 Retirer une carte (${purgePrice} Ryō)</span><span class="rl-choice-desc">Supprime 1 carte de ton deck (1×/visite).</span>`;
      if (canPurge) {
        purgeBtn.onclick = () => {
          this.openDeckPurgePicker(purgePrice, false, () => {
            purgeUsedThisVisit = true;
            renderShop();
          });
        };
      }
      purgeBox.appendChild(purgeBtn);

      const banishBtn = document.createElement("button");
      banishBtn.type = "button";
      banishBtn.className = "rl-choice-card";
      banishBtn.disabled = !canBanish;
      if (!canBanish) banishBtn.style.opacity = "0.52";
      banishBtn.innerHTML = `<span class="rl-choice-title">🚫 Bannir une carte (${banishPrice} Ryō)</span><span class="rl-choice-desc">Supprime la carte ET l'exclut définitivement des récompenses et boutiques du run (${this.banishesUsedInRun || 0}/3).</span>`;
      if (canBanish) {
        banishBtn.onclick = () => {
          this.openDeckPurgePicker(banishPrice, true, () => {
            banishUsedThisVisit = true;
            renderShop();
          });
        };
      }
      purgeBox.appendChild(banishBtn);

      if (this.abyssPacts && this.abyssPacts.size > 0) {
        const purifyBtn = document.createElement("button");
        purifyBtn.type = "button";
        purifyBtn.className = "rl-choice-card";
        purifyBtn.disabled = this.ryo < 55;
        purifyBtn.innerHTML = `<span class="rl-choice-title">✨ Purifier Pacte des Abysses (55 Ryō)</span><span class="rl-choice-desc">Retire la contrepartie tout en conservant le bonus permanent !</span>`;
        purifyBtn.onclick = () => {
          if (this.ryo < 55) return;
          this.ryo -= 55;
          this.abyssPacts.clear();
          this.updateRelicsHud();
          renderShop();
        };
        purgeBox.appendChild(purifyBtn);
      }

      if (typeof TACTICAL_SCROLLS_POOL !== "undefined" && typeof TacticalScrollsBag !== "undefined") {
        const scrollOffer = TACTICAL_SCROLLS_POOL[Math.floor(RunRNG.float("events") * TACTICAL_SCROLLS_POOL.length)];
        const canBuyScroll = TacticalScrollsBag.hasFreeSlot() && this.ryo >= scrollOffer.price;
        const scrollBtn = document.createElement("button");
        scrollBtn.type = "button";
        scrollBtn.className = "rl-choice-card";
        scrollBtn.disabled = !canBuyScroll;
        if (!canBuyScroll) scrollBtn.style.opacity = "0.52";
        scrollBtn.innerHTML = `<span class="rl-choice-title">${scrollOffer.icon} ${scrollOffer.name} (${scrollOffer.price} Ryō)</span><span class="rl-choice-desc">${TacticalScrollsBag.hasFreeSlot() ? scrollOffer.desc : "Sacoche pleine (2/2 objets max)."}</span>`;
        if (canBuyScroll) {
          scrollBtn.onclick = () => {
            if (TacticalScrollsBag.addScroll(scrollOffer.id)) {
              this.ryo -= scrollOffer.price;
              this.updateRelicsHud();
              renderShop();
            }
          };
        }
        purgeBox.appendChild(scrollBtn);
      }

      if (typeof SUMMON_ALLIES_POOL !== "undefined" && typeof SummonAllySystem !== "undefined") {
        const availableAllies = SUMMON_ALLIES_POOL.filter(a => a.id !== SummonAllySystem.activeAllyId && (typeof ShinobiMetaXP === "undefined" || ShinobiMetaXP.isAllyUnlocked(a.id)));
        if (availableAllies.length > 0) {
          const offeredAlly = availableAllies[0];
          const allyPrice = 60;
          const allyBtn = document.createElement("button");
          allyBtn.type = "button";
          allyBtn.className = "rl-choice-card";
          allyBtn.disabled = this.ryo < allyPrice;
          if (this.ryo < allyPrice) allyBtn.style.opacity = "0.52";
          const allyDuo = typeof DUO_SYNERGIES !== "undefined" ? DUO_SYNERGIES.find(d => d.allyId === offeredAlly.id) : null;
          const allyDuoNote = allyDuo
            ? (allyDuo.heroId === this.selectedHeroId
              ? ` <strong style="color:#fde047;">[✨ Active ton Duo : ${allyDuo.desc}]</strong>`
              : ` <span style="color:#94a3b8;">[Duo avec ${allyDuo.heroId.charAt(0).toUpperCase() + allyDuo.heroId.slice(1)}]</span>`)
            : "";
          allyBtn.innerHTML = `<span class="rl-choice-title">🤝 Recruter ${offeredAlly.name} (${allyPrice} Ryō)</span><span class="rl-choice-desc">${offeredAlly.desc}${allyDuoNote}</span>`;
          allyBtn.onclick = () => {
            if (this.ryo < allyPrice) return;
            SummonAllySystem.recruitWithConfirm(offeredAlly.id, () => {
              this.ryo -= allyPrice;
              this.updateRelicsHud();
              renderShop();
            });
          };
          purgeBox.appendChild(allyBtn);
        }
      }

      modal.querySelector("#rl-shop-leave-btn").onclick = () => {
        modal.style.display = "none";
        this.completedIds.add(node.id);
        this.runScore += 20;
        this.openMapModal();
      };
    };

    renderShop();
    modal.style.display = "flex";
  },

  openDeckPurgePicker(price, isBanish, onDone) {
    let pickerModal = document.getElementById("roguelike-purge-modal");
    if (!pickerModal) {
      pickerModal = document.createElement("div");
      pickerModal.id = "roguelike-purge-modal";
      pickerModal.style.cssText = "position:fixed;inset:0;z-index:225;display:flex;align-items:center;justify-content:center;background:#070a10;padding:16px;overflow-y:auto;";
      document.body.appendChild(pickerModal);
    }

    pickerModal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:780px;width:100%;">
      <div class="event-badge">${isBanish ? "Bannissement Définitif · Run Actuel" : "Épuration de Deck"} (${price} Ryō)</div>
      <h2>${isBanish ? "🚫 Choisis une carte à BANNIR du run" : "🔥 Choisis une carte à retirer"}</h2>
      <p>${isBanish ? "Cette carte sera retirée de ton deck et n'apparaîtra plus jamais dans les récompenses ou boutiques de ce run." : "Retire définitivement une carte de ton deck actuel."}</p>
      <div class="shop-cards-grid" id="rl-purge-cards-grid" style="max-height:360px;overflow-y:auto;"></div>
      <div class="rl-map-footer" style="margin-top:12px;">
        <button type="button" class="menu-btn menu-btn-back" id="rl-purge-cancel">Annuler</button>
      </div>
    </div>`;

    const grid = pickerModal.querySelector("#rl-purge-cards-grid");
    state.deck.forEach((c, idx) => {
      if (c && c.nonPurifiable) return;
      const el = document.createElement("div");
      el.className = `card card-${c.type}`;
      el.style.cursor = "pointer";
      el.innerHTML = `
        <div class="card-top"><span class="card-title">${c.name}</span><span class="card-cost">${c.cost}</span></div>
        <div class="card-desc">${c.desc}</div>
        <div class="card-footer-info"><span class="card-tag">${isBanish ? "Bannir" : "Retirer"}</span></div>
      `;
      el.onclick = () => {
        if (this.ryo < price) return;
        this.ryo -= price;
        state.deck.splice(idx, 1);
        if (isBanish) {
          this.bannedCardIds.add(c.id);
          this.banishesUsedInRun = (this.banishesUsedInRun || 0) + 1;
        }
        if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("clone");
        this.updateRelicsHud();
        pickerModal.style.display = "none";
        if (onDone) onDone();
      };
      grid.appendChild(el);
    });

    pickerModal.querySelector("#rl-purge-cancel").onclick = () => {
      pickerModal.style.display = "none";
    };
    pickerModal.style.display = "flex";
  },

  openEliteRelicReward(relics) {
    const overlay = document.getElementById("overlay");
    const picker = document.getElementById("rewards-picker");
    if (!overlay || !picker) {
      this.openMapModal();
      return;
    }
    overlay.style.display = "flex";
    picker.replaceChildren();
    document.getElementById("overlay-title").innerText = `Butin d'Élite (${this.elitesDefeated}/3) · Relique Passive`;
    document.getElementById("overlay-title").style.color = "#38bdf8";
    const milestoneNote = this.elitesDefeated === 1
      ? "Palier 1 Élite : 4 choix de cartes débloqués !"
      : this.elitesDefeated === 2
        ? "Palier 2 Élites : +1 emplacement de Relique débloqué !"
        : "Palier 3 Élites : +1 Relance & +10 Chance débloqués !";
    document.getElementById("overlay-sub").innerText = `${milestoneNote} Choisis une relique :`;

    relics.slice(0, 3).forEach(relic => {
      const el = document.createElement("div");
      el.className = "card";
      el.style.borderColor = "#38bdf8";
      el.style.transform = "scale(1.04)";
      const rIcon = relic.img ? `<img src="assets/relics/${relic.img}" class="relic-card-art" alt="${relic.name}">` : `<span style="font-size:34px;">${relic.icon || "🏺"}</span>`;
      el.innerHTML = `
        <div class="card-top"><span class="card-title" style="color:#38bdf8">${relic.name}</span></div>
        <div class="card-art" style="display:flex;align-items:center;justify-content:center;">${rIcon}</div>
        <div class="card-desc" style="color:#f0f6fc; margin:6px 0;">${relic.desc}</div>
        <div class="card-tag">Relique Élite</div>
      `;
      el.onclick = () => {
        this.grantRelic(relic);
        overlay.style.display = "none";
        this.openMapModal();
      };
      picker.appendChild(el);
    });
  },

  openBossRelicModal(savedHeal = null) {
    storyPhase = "boss_relic";
    let modal = document.getElementById("roguelike-event-special-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "roguelike-event-special-modal";
      modal.style.cssText = "position:fixed;inset:0;z-index:215;display:flex;align-items:center;justify-content:center;background:rgba(4,7,14,0.92);padding:16px;overflow-y:auto;";
      document.body.appendChild(modal);
    }

    const healAmt = savedHeal ?? Math.max(0, Math.min(25, state.player.maxHp - state.player.hp));
    if (savedHeal === null) state.player.hp += healAmt;
    this.bossRelicHeal = healAmt;
    this.saveRunState();

    modal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:780px;width:100%;border-color:#f59e0b;">
      <div class="event-badge">${gameText("Acte 1 Terminé · Coffre de Relique de Boss")}</div>
      <h2>${gameText("🏆 Victoire sur le Boss de l'Acte 1 !")}</h2>
      <p style="color:#cbd5e1;line-height:1.5;">
        ${gameText(`Tu récupères +${healAmt} PV avant d’entrer dans l’acte 2.`)}<br>
        ${gameText("Choisis une relique de boss.")}
      </p>
      <div class="rl-setup-grid" id="rl-boss-relic-choices" style="grid-template-columns:1fr;gap:10px;margin:14px 0;"></div>
    </div>`;

    const box = modal.querySelector("#rl-boss-relic-choices");
    BOSS_RELICS_POOL.forEach(br => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rl-choice-card";
      const outcome = getBossRelicOutcome(br.bonuses, this);
      const healed = outcome.hp - state.player.hp;
      const stats = [
        gameText(`PV ${outcome.hp}/${outcome.maxHp} (+${healed})`),
        gameText(`Chakra max ${outcome.chakra}`),
        `${outcome.ryo} Ryō`
      ];
      if (br.bonuses.slots) stats.push(gameText(`Emplacements de relique ${outcome.slots}`));
      if (br.bonuses.luck) stats.push(gameText(`Chance ${outcome.luck}`), gameText(`Relances ${outcome.rerolls}`));
      if (br.bonuses.upgrades) stats.push(gameText(`Améliorations aléatoires : ${outcome.upgrades}`));
      btn.innerHTML = `<span class="rl-choice-title">${br.icon} ${gameText(br.name)}</span><span class="rl-choice-desc">${stats.join(" · ")}</span>`;
      btn.onclick = () => {
        if (storyPhase !== "boss_relic" || this.act >= this.maxActs) return;
        if (!Array.isArray(this.bossRelicIds)) this.bossRelicIds = [];
        this.bossRelicIds.push(br.id);
        applyBossRelic(getBossRelicOutcome(br.bonuses, this), this);
        if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("break");
        modal.style.display = "none";
        this.advanceToAct2();
      };
      box.appendChild(btn);
    });

    modal.style.display = "flex";
  },

  advanceToAct2() {
    this.previousActFloors += this.completedIds.size;
    this.act = 2;
    this.floor = 0;
    this.currentNodeId = null;
    this.lastCombatStage = null;
    this.generateMap();
    storyPhase = "roguelike_map";
    this.saveRunState();
    this.openMapModal();
  },

  showRunSummary(victory) {
    storyPhase = "run_summary";
    this.active = false;
    this.pausedInMenu = false;
    this.clearRunState();
    this.closeMapModal();

    const rankObj = NINJA_RANKS[this.selectedRank] || NINJA_RANKS[0];
    const floorsCleared = this.previousActFloors + this.completedIds.size;
    const finalScore = Math.round(this.runScore * rankObj.scoreMult);
    const meta = this.loadMeta();
    let unlockNote = "";

    if (victory) {
      meta.wins += 1;
      if (this.selectedRank === meta.maxUnlockedRank && meta.maxUnlockedRank < NINJA_RANKS.length - 1) {
        meta.maxUnlockedRank += 1;
        unlockNote = ` · 🎖️ Nouveau rang débloqué : ${NINJA_RANKS[meta.maxUnlockedRank].title} !`;
      }
    }
    if (finalScore > meta.bestScore) {
      meta.bestScore = finalScore;
    }
    const hId = this.selectedHeroId || "naruto";
    if (!meta.heroStats) meta.heroStats = {};
    const curH = meta.heroStats[hId] || { wins: 0, bestRank: -1, bestScore: 0 };
    if (victory) {
      curH.wins = (curH.wins || 0) + 1;
      if (this.selectedRank > (curH.bestRank ?? -1)) {
        curH.bestRank = this.selectedRank;
      }
    }
    if (finalScore > (curH.bestScore || 0)) {
      curH.bestScore = finalScore;
    }
    meta.heroStats[hId] = curH;
    this.saveMeta(meta);

    const overlay = document.getElementById("overlay");
    if (!overlay) return;
    overlay.style.display = "flex";
    document.getElementById("overlay-title").innerText = victory
      ? `RUN ROGUELIKE REMPORTÉ · RANG ${rankObj.title.toUpperCase()} !`
      : "FIN DU RUN ROGUELIKE";
    document.getElementById("overlay-title").style.color = victory ? "#22c55e" : "#ef4444";
    document.getElementById("overlay-sub").innerText =
      `Score final : ${finalScore} pts (×${rankObj.scoreMult}) · Étapes : ${floorsCleared} · Élites : ${this.elitesDefeated}${unlockNote}`;
    const meritCalc = (typeof ShinobiMetaXP !== "undefined" && ShinobiMetaXP.calculateRunMerit)
      ? ShinobiMetaXP.calculateRunMerit({
          floorsCleared,
          elitesDefeated: this.elitesDefeated,
          victory,
          scoreMult: rankObj.scoreMult
        })
      : { floorsCleared, elitesDefeated: this.elitesDefeated, floorsPts: floorsCleared * 12, elitesPts: this.elitesDefeated * 25, bossPts: victory ? 80 : 0, mult: rankObj.scoreMult, earned: 25 };

    const meritRes = (typeof ShinobiMetaXP !== "undefined" && ShinobiMetaXP.addRunMerit)
      ? ShinobiMetaXP.addRunMerit(meritCalc.earned, meritCalc)
      : null;

    let meritBannerHtml = "";
    let shopBtnHtml = "";
    if (meritRes) {
      const canAfford = meritRes.affordableItems ? meritRes.affordableItems.length : 0;
      const affordHtml = canAfford > 0
        ? `<div class="run-xp-unlock-pill">✨ ${canAfford} déblocage${canAfford > 1 ? "s" : ""} disponible${canAfford > 1 ? "s" : ""} à la Boutique du Village !</div>`
        : "";
      meritBannerHtml = `
        <div class="run-xp-summary-box">
          <div class="run-xp-header">
            <span>🏅 Points de Mérite du Village · Solde : ${meritRes.afterPts} pts</span>
            <span class="run-xp-gain">+${meritRes.earnedMerit} pts</span>
          </div>
          <div class="merit-breakdown-row">
            <span>Étages (${meritCalc.floorsCleared}×12) : +${meritCalc.floorsPts}</span>
            <span>Élites (${meritCalc.elitesDefeated}×25) : +${meritCalc.elitesPts}</span>
            <span>Boss : +${meritCalc.bossPts}</span>
            <span>Rang ${rankObj.title} : ×${meritCalc.mult}</span>
          </div>
          <div class="meta-xp-bar-bg">
            <div class="meta-xp-bar-fill" style="width: ${meritRes.after.pct}%;"></div>
          </div>
          <div class="meta-xp-bar-txt">Boutique du Village : ${meritRes.after.ownedCount} / ${meritRes.after.totalCount} déblocages (${meritRes.after.pct}%)</div>
          ${affordHtml}
        </div>
      `;
      shopBtnHtml = `<button class="menu-btn" style="padding:12px 22px;border-color:#f59e0b;color:#fde68a;" onclick="ShinobiMetaXP.openModal()">🏯 Boutique du Village (${meritRes.afterPts} pts)</button>`;
    }

    if (typeof ShinobiAchievements !== "undefined") {
      if (this.isDailyRun) ShinobiAchievements.unlock("ach_daily_done");
      if (victory) {
        ShinobiAchievements.unlock("ach_win_genin");
        if (this.selectedRank >= 2) ShinobiAchievements.unlock("ach_win_rank2");
      }
    }
    if (this.isDailyRun && this.dailyDateKey) {
      try {
        const curDaily = JSON.parse(localStorage.getItem(this.DAILY_KEY) || "{}");
        if (finalScore > (curDaily[this.dailyDateKey] || 0)) {
          curDaily[this.dailyDateKey] = finalScore;
          localStorage.setItem(this.DAILY_KEY, JSON.stringify(curDaily));
        }
      } catch (_) {}
    }

    const st = this.runStats || { totalDmgDealt: 0, totalDmgTaken: 0, biggestHit: 0, cardDamageMap: {} };
    let mvpName = "—";
    let mvpDmg = 0;
    Object.entries(st.cardDamageMap || {}).forEach(([cname, dmg]) => {
      if (dmg > mvpDmg) { mvpDmg = dmg; mvpName = cname; }
    });

    const heroObj = this.getSelectedHero ? this.getSelectedHero() : null;
    const historyList = this.saveRunToHistory({
      date: new Date().toLocaleDateString("fr-FR"),
      hero: heroObj ? heroObj.name.split(" ")[0] : "Naruto",
      rank: rankObj.title,
      victory: !!victory,
      daily: !!this.isDailyRun,
      score: finalScore,
      floor: floorsCleared,
      mvp: mvpDmg > 0 ? `${mvpName} (${mvpDmg})` : "—"
    });

    const statsCardHtml = `
      <div class="run-mvp-stats-box">
        <div class="run-mvp-pill">🏆 Carte MVP : <strong>${mvpName}</strong>${mvpDmg > 0 ? ` (${mvpDmg} DMG)` : ""}</div>
        <div class="run-mvp-grid">
          <span>⚔️ Dégâts infligés : <strong>${st.totalDmgDealt}</strong></span>
          <span>💥 Plus gros coup : <strong>${st.biggestHit}</strong></span>
          <span>🩸 Dégâts subis : <strong>${st.totalDmgTaken}</strong></span>
          <span>🎴 Cartes au deck : <strong>${(state && state.deck) ? state.deck.length : 0}</strong></span>
        </div>
        ${historyList.length > 0 ? `<details class="run-history-details"><summary>📜 Historique des ${historyList.length} derniers runs</summary><div class="run-history-list">${historyList.map(h => `<div class="run-hist-row"><span>${h.victory ? "🏆" : "💀"} ${h.daily ? "📅 " : ""}<strong>${h.hero}</strong> · ${h.rank}</span><span>${h.score} pts · MVP : ${h.mvp}</span></div>`).join("")}</div></details>` : ""}
      </div>
    `;

    const picker = document.getElementById("rewards-picker");
    picker.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;">
      ${meritBannerHtml}
      ${statsCardHtml}
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
        ${shopBtnHtml}
        ${this.runSeed ? `<button type="button" class="menu-btn" id="rl-copy-seed-summary" style="padding:12px 18px;"></button>` : ""}
        <button class="menu-btn primary-btn" style="padding:12px 24px;" onclick="RoguelikeMode.startRun()">Nouveau Run</button>
        <button class="menu-btn" style="padding:12px 24px;" onclick="location.reload()">Menu Principal</button>
      </div>
    </div>`;
    const copySeed = picker.querySelector("#rl-copy-seed-summary");
    if (copySeed && this.runSeed) {
      copySeed.innerText = gameText("📋 Copier Seed") + " (" + this.runSeed + ")";
      copySeed.onclick = () => this.copySeedToClipboard(this.runSeed, copySeed);
    }
  },

  abandonRun() {
    const wasActive = this.active;
    this.active = false;
    const mainMenu = document.getElementById("main-menu");
    if (mainMenu) {
      mainMenu.style.display = "flex";
      mainMenu.style.zIndex = "900";
    }
    if (typeof MenuController !== "undefined" && MenuController.backToRoot) {
      MenuController.backToRoot();
    }
    this.closeMapModal();
    const setupModal = document.getElementById("roguelike-setup-modal");
    if (setupModal) setupModal.style.display = "none";
    const merchantModal = document.getElementById("roguelike-merchant-modal");
    if (merchantModal) merchantModal.style.display = "none";
    this.pausedInMenu = false;
    this.clearRunState();
    if (wasActive) {
      location.reload();
    }
  },

  copySeedToClipboard(seed, btnEl) {
    if (!seed) return;
    const done = () => {
      if (btnEl) {
        const prev = btnEl.innerText;
        btnEl.innerText = "✅ Copiée !";
        setTimeout(() => { btnEl.innerText = prev; }, 1600);
      }
    };
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(String(seed)).then(done).catch(() => {
        if (typeof window !== "undefined" && window.prompt) window.prompt("Seed :", String(seed));
      });
    } else if (typeof window !== "undefined" && window.prompt) {
      window.prompt("Seed :", String(seed));
    }
  },

  recordDraftTelemetry(bucket, cardId) {
    if (!cardId || !["offered", "picked", "played"].includes(bucket)) return;
    try {
      const raw = localStorage.getItem(this.TELEMETRY_KEY);
      const data = raw ? JSON.parse(raw) : { offered: {}, picked: {}, played: {} };
      if (!data[bucket]) data[bucket] = {};
      data[bucket][cardId] = (data[bucket][cardId] || 0) + 1;
      localStorage.setItem(this.TELEMETRY_KEY, JSON.stringify(data));
    } catch (_) {}
  },

  getDraftTelemetryReport() {
    try {
      const raw = localStorage.getItem(this.TELEMETRY_KEY);
      const data = raw ? JSON.parse(raw) : { offered: {}, picked: {}, played: {} };
      const allIds = new Set([
        ...Object.keys(data.offered || {}),
        ...Object.keys(data.picked || {}),
        ...Object.keys(data.played || {})
      ]);
      return [...allIds].map(id => {
        const offered = (data.offered && data.offered[id]) || 0;
        const picked = (data.picked && data.picked[id]) || 0;
        const played = (data.played && data.played[id]) || 0;
        return {
          id,
          offered,
          picked,
          played,
          pickRatePct: offered > 0 ? Math.round((picked / offered) * 100) : 0
        };
      }).sort((a, b) => b.picked - a.picked || b.played - a.played);
    } catch (_) {
      return [];
    }
  },

  recordDamageDealt(amt, cardName) {
    if (!this.runStats) this.runStats = { totalDmgDealt: 0, totalDmgTaken: 0, biggestHit: 0, cardDamageMap: {} };
    this.runStats.totalDmgDealt += amt;
    if (amt > this.runStats.biggestHit) this.runStats.biggestHit = amt;
    const key = cardName || "Technique";
    this.runStats.cardDamageMap[key] = (this.runStats.cardDamageMap[key] || 0) + amt;
  },

  recordDamageTaken(amt) {
    this.combatDmgTaken = (this.combatDmgTaken || 0) + amt;
    if (!this.runStats) this.runStats = { totalDmgDealt: 0, totalDmgTaken: 0, biggestHit: 0, cardDamageMap: {} };
    this.runStats.totalDmgTaken += amt;
  },

  saveRunToHistory(entry) {
    try {
      const raw = localStorage.getItem(this.HISTORY_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const next = [entry, ...(Array.isArray(list) ? list : [])].slice(0, 10);
      localStorage.setItem(this.HISTORY_KEY, JSON.stringify(next));
      return next;
    } catch (_) {
      return [entry];
    }
  },

  getDailyChallengeConfig() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const dateKey = `${y}-${m}-${day}`;
    const seedNum = Number(`${y}${m}${day}`);
    const heroes = (typeof HEROES_POOL !== "undefined" && HEROES_POOL.length) ? HEROES_POOL : [{ id: "naruto" }];
    const relics = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).filter(r => !r.blessedCurse);
    const mods = ROGUELIKE_MODIFIERS;
    return {
      dateKey,
      seedStr: `DAILY-${dateKey}`,
      heroId: heroes[seedNum % heroes.length].id,
      relicId: relics.length ? relics[(seedNum >> 2) % relics.length].id : "bandeau",
      modifierId: mods[(seedNum >> 3) % mods.length].id
    };
  },

  launchDailyChallenge() {
    const cfgDaily = this.getDailyChallengeConfig();
    this.selectedHeroId = cfgDaily.heroId;
    this.selectedStarterRelicId = cfgDaily.relicId;
    this.selectedModifierId = cfgDaily.modifierId;
    this.selectedRank = 0;
    this.customSeed = cfgDaily.seedStr;
    this.isDailyRun = true;
    this.dailyDateKey = cfgDaily.dateKey;
    this.launchConfiguredRun();
    this.customSeed = null;
  },

  saveRunState() {
    if (!this.active) return;
    try {
      const payload = {
        v: 1,
        activeMissionId: this.activeMission?.id,
        activeRelicId: activeRelic?.id,
        rng: RunRNG.snapshot(),
        combat: storyPhase === "combat" ? {
          index: currentStageIndex, snapshot: combatSnapshot(), bg: document.body.className,
          pendingNode: this.pendingNode, trialMode: this.trialMode,
          combatStats: this.combatStats, combatDmgTaken: this.combatDmgTaken,
          ambushBonusRyo: this.ambushBonusRyo,
          allyCooldown: typeof SummonAllySystem !== "undefined" ? SummonAllySystem.cooldownRemaining : 0
        } : null,
        savedAt: Date.now(),
        runSeed: this.runSeed,
        isDailyRun: !!this.isDailyRun,
        dailyDateKey: this.dailyDateKey || null,
        selectedHeroId: this.selectedHeroId,
        selectedAllyId: (typeof SummonAllySystem !== "undefined" && SummonAllySystem.activeAllyId) || this.selectedAllyId,
        allyUsesInRun: (typeof SummonAllySystem !== "undefined" && SummonAllySystem.allyUsesInRun) || {},
        selectedRank: this.selectedRank,
        selectedModifierId: this.selectedModifierId,
        selectedStarterRelicId: this.selectedStarterRelicId,
        act: this.act || 1,
        previousActFloors: this.previousActFloors || 0,
        bossRelicHeal: storyPhase === "boss_relic" ? this.bossRelicHeal : null,
        bossRelicIds: Array.isArray(this.bossRelicIds) ? [...this.bossRelicIds] : [],
        floor: this.floor,
        maxFloors: this.maxFloors,
        currentNodeId: this.currentNodeId,
        lastCombatStage: this.lastCombatStage,
        completedIds: [...this.completedIds],
        rows: this.rows,
        runScore: this.runScore,
        elitesDefeated: this.elitesDefeated,
        ryo: this.ryo,
        luck: this.luck,
        maxRelicSlots: this.maxRelicSlots,
        rerollsRemaining: this.rerollsRemaining,
        ownedRelicIds: [...this.ownedRelicIds],
        bannedCardIds: [...(this.bannedCardIds || [])],
        banishesUsedInRun: this.banishesUsedInRun || 0,
        evolvedRelicIds: [...(this.evolvedRelicIds || [])],
        relicProgress: this.relicProgress || {},
        soulChains: [...(this.soulChains || [])],
        abyssPacts: [...(this.abyssPacts || [])],
        tempBuffs: this.tempBuffs || [],
        runTaijutsuBonus: this.runTaijutsuBonus || 0,
        runStats: this.runStats || { totalDmgDealt: 0, totalDmgTaken: 0, biggestHit: 0, cardDamageMap: {} },
        playerHp: state.player.hp,
        playerMaxHp: state.player.maxHp,
        playerMaxChakra: state.player.maxChakra,
        deck: permanentDeck(),
        scrollIds: (typeof TacticalScrollsBag !== "undefined" && TacticalScrollsBag.slots)
          ? TacticalScrollsBag.slots.map(s => s ? s.id : null)
          : []
      };
      localStorage.setItem(this.SAVE_RUN_KEY, JSON.stringify(payload));
      return true;
    } catch (_) { return false; }
  },

  loadRunState() {
    try {
      const raw = localStorage.getItem(this.SAVE_RUN_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return (parsed && parsed.v === 1 && Array.isArray(parsed.rows) && parsed.rows.length > 0) ? parsed : null;
    } catch (_) {
      return null;
    }
  },

  clearRunState() {
    try { localStorage.removeItem(this.SAVE_RUN_KEY); } catch (_) {}
  },

  restoreSavedRun(saved) {
    if (!saved) return false;
    if (typeof TimerManager !== "undefined" && TimerManager.clearAll) TimerManager.clearAll();
    if (typeof AudioEngine !== "undefined" && AudioEngine.init) AudioEngine.init();
    this.active = true;
    this.pausedInMenu = false;
    this.pendingNode = null;
    this.trialMode = false;
    this.runSeed = (typeof RunRNG !== "undefined" && RunRNG.init) ? RunRNG.init(saved.runSeed || null) : saved.runSeed;
    this.isDailyRun = !!saved.isDailyRun;
    this.dailyDateKey = saved.dailyDateKey || null;
    this.selectedHeroId = saved.selectedHeroId || "naruto";
    this.selectedAllyId = saved.selectedAllyId || null;
    this.selectedRank = Number(saved.selectedRank) || 0;
    this.selectedModifierId = saved.selectedModifierId || "standard";
    this.selectedStarterRelicId = saved.selectedStarterRelicId || "bandeau";
    this.act = Number(saved.act) || 1;
    this.previousActFloors = saved.previousActFloors ?? (this.act === 2 ? (Number(saved.maxFloors) || 11) : 0);
    this.bossRelicIds = Array.isArray(saved.bossRelicIds) ? [...saved.bossRelicIds] : [];
    this.floor = Number(saved.floor) || 0;
    this.maxFloors = Number(saved.maxFloors) || 11;
    this.currentNodeId = saved.currentNodeId || null;
    this.lastCombatStage = saved.lastCombatStage ?? null;
    this.completedIds = new Set(saved.completedIds || []);
    this.rows = saved.rows;
    this.runScore = Number(saved.runScore) || 0;
    this.elitesDefeated = Number(saved.elitesDefeated) || 0;
    this.ryo = Number(saved.ryo ?? 50);
    this.luck = Number(saved.luck) || 0;
    this.maxRelicSlots = Number(saved.maxRelicSlots) || 2;
    this.rerollsRemaining = Number(saved.rerollsRemaining) || 0;
    this.ownedRelicIds = new Set(saved.ownedRelicIds || []);
    this.bannedCardIds = new Set(saved.bannedCardIds || []);
    this.banishesUsedInRun = Number(saved.banishesUsedInRun) || 0;
    this.evolvedRelicIds = new Set(saved.evolvedRelicIds || []);
    this.relicProgress = saved.relicProgress || {};
    this.soulChains = new Set(saved.soulChains || []);
    this.abyssPacts = new Set(saved.abyssPacts || []);
    this.activeMission = HOKAGE_MISSIONS_POOL.find(m => m.id === saved.activeMissionId) || null;
    activeRelic = RELICS_POOL.find(r => r.id === saved.activeRelicId) || null;
    state.limbo = null;
    state.nextCombatShield = 0;
    state.player.willOfFire = false;
    this.tempBuffs = saved.tempBuffs || [];
    this.runTaijutsuBonus = Number(saved.runTaijutsuBonus) || 0;
    this.runStats = saved.runStats || { totalDmgDealt: 0, totalDmgTaken: 0, biggestHit: 0, cardDamageMap: {} };

    isGameOver = false;
    busy = false;
    state.player.hp = Math.max(1, Number(saved.playerHp) || 60);
    state.player.maxHp = Math.max(20, Number(saved.playerMaxHp) || 60);
    state.player.maxChakra = Math.max(2, Number(saved.playerMaxChakra) || 3);
    state.player.chakra = state.player.maxChakra;
    state.deck = Array.isArray(saved.deck) ? saved.deck : [];
    refreshCardText(state.deck);
    state.hand = [];
    state.discard = [];
    state.exhausted = [];

    if (typeof SummonAllySystem !== "undefined") {
      SummonAllySystem.allyUsesInRun = saved.allyUsesInRun || {};
      SummonAllySystem.setAlly(this.selectedAllyId, false);
    }
    if (typeof TacticalScrollsBag !== "undefined") {
      TacticalScrollsBag.reset();
      (saved.scrollIds || []).forEach(sid => { if (sid) TacticalScrollsBag.addScroll(sid); });
    }
    const hero = this.getSelectedHero ? this.getSelectedHero() : null;
    const narutoImg = document.getElementById("naruto-img");
    if (narutoImg && hero && typeof resolveImgSrc === "function") resolveImgSrc(narutoImg, hero.sprite || "naruto.png", hero.icon);
    const nameEl = document.querySelector("#naruto-box .fighter-name");
    if (nameEl && hero) nameEl.innerText = hero.name;

    const mainMenu = document.getElementById("main-menu");
    if (mainMenu) mainMenu.style.display = "none";
    const combat = saved.combat;
    if (combat?.snapshot?.state && STAGES[combat.index] && combat.pendingNode) {
      this.pendingNode = combat.pendingNode;
      this.trialMode = !!combat.trialMode;
      loadStage(combat.index);
      const reduceMotion = document.body.classList.contains("reduce-motion");
      document.body.className = combat.bg || document.body.className;
      document.body.classList.toggle("reduce-motion", reduceMotion);
      this.combatStats = combat.combatStats;
      this.combatDmgTaken = combat.combatDmgTaken;
      this.ambushBonusRyo = combat.ambushBonusRyo;
      if (typeof SummonAllySystem !== "undefined") SummonAllySystem.cooldownRemaining = combat.allyCooldown;
      restoreCombat(combat.snapshot);
      this.updateRelicsHud();
      RunRNG.restore(saved.rng);
    } else {
      RunRNG.restore(saved.rng);
      if (this.act < this.maxActs && Number.isFinite(saved.bossRelicHeal)) {
        this.openBossRelicModal(saved.bossRelicHeal);
      } else {
        this.openMapModal();
      }
    }
    return true;
  },

  pauseToMainMenu() {
    if (!this.active || !saveFromOptions()) return false;
    this.pausedInMenu = true;
    this._pausedScreen = storyPhase;
    this.closeMapModal();
    const specialModal = document.getElementById("roguelike-event-special-modal");
    if (specialModal) specialModal.style.display = "none";
    const merchantModal = document.getElementById("roguelike-merchant-modal");
    if (merchantModal) merchantModal.style.display = "none";
    const mainMenu = document.getElementById("main-menu");
    if (mainMenu) {
      mainMenu.style.display = "flex";
      mainMenu.style.zIndex = "900";
    }
    if (typeof MenuController !== "undefined" && MenuController.backToRoot) {
      MenuController.backToRoot();
    }
    return true;
  },

  resumePausedRun() {
    if (!this.active) return;
    this.pausedInMenu = false;
    const mainMenu = document.getElementById("main-menu");
    if (mainMenu) mainMenu.style.display = "none";
    if (this._pausedScreen === "boss_relic") {
      this.openBossRelicModal(this.bossRelicHeal);
    } else if (this._pausedScreen === "roguelike_map") {
      this.openMapModal();
    } else {
      if (typeof updateUI === "function") updateUI();
      if (typeof renderHand === "function") renderHand();
    }
  },

  openResumeOrNewModal() {
    let modal = document.getElementById("rl-resume-confirm-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "rl-resume-confirm-modal";
      modal.style.cssText = "position:fixed;inset:0;z-index:1100;display:flex;align-items:center;justify-content:center;background:rgba(4,7,14,0.88);padding:16px;";
      document.body.appendChild(modal);
    }
    const hero = this.getSelectedHero ? this.getSelectedHero() : null;
    const rankObj = NINJA_RANKS[this.selectedRank] || NINJA_RANKS[0];
    modal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:480px;width:100%;border-color:#f59e0b;">
      <div class="event-badge">Expédition en cours</div>
      <h2>Reprendre ton Run Roguelike ?</h2>
      <p style="line-height:1.5;color:#cbd5e1;">
        Une partie est déjà en cours avec <strong>${hero ? hero.name : "Naruto"}</strong>
        (Rang ${rankObj.title} · Étage ${this.floor}/${this.maxFloors} · PV ${state.player.hp}/${state.player.maxHp}).
      </p>
      <div class="rl-map-footer" style="gap:10px;margin-top:16px;flex-wrap:wrap;justify-content:center;">
        <button type="button" class="menu-btn primary-btn" style="padding:11px 20px;" id="rl-resume-yes">▶ Reprendre la partie</button>
        <button type="button" class="menu-btn" style="padding:11px 20px;border-color:#ef4444;color:#fecaca;" id="rl-resume-new">⚔️ Nouvelle expédition</button>
        <button type="button" class="menu-btn menu-btn-back" id="rl-resume-cancel">Annuler</button>
        <button type="button" class="menu-btn mini-run-launch" onclick="MiniRun.start()">Expédition courte · 3 combats</button>
      </div>
    </div>`;

    modal.querySelector("#rl-resume-yes").onclick = () => {
      modal.style.display = "none";
      if (this.active && this.pausedInMenu) {
        this.resumePausedRun();
      } else {
        const saved = this.loadRunState();
        if (saved) this.restoreSavedRun(saved);
        else this.startRun();
      }
    };
    modal.querySelector("#rl-resume-new").onclick = () => {
      modal.style.display = "none";
      this.active = false;
      this.pausedInMenu = false;
      this.clearRunState();
      this.startRun();
    };
    modal.querySelector("#rl-resume-cancel").onclick = () => {
      modal.style.display = "none";
    };
    modal.style.display = "flex";
  }
};

// Active le bouton Roguelike dans le menu principal (avec reprise en mémoire OU depuis localStorage après F5)
if (typeof MenuController !== "undefined") {
  MenuController.selectRoguelike = function() {
    const saved = RoguelikeMode.loadRunState ? RoguelikeMode.loadRunState() : null;
    if ((RoguelikeMode.active && RoguelikeMode.pausedInMenu) || saved) {
      if (!RoguelikeMode.active && saved) {
        RoguelikeMode.selectedHeroId = saved.selectedHeroId || "naruto";
        RoguelikeMode.selectedRank = Number(saved.selectedRank) || 0;
        RoguelikeMode.floor = Number(saved.floor) || 0;
        RoguelikeMode.maxFloors = Number(saved.maxFloors) || 11;
        if (typeof state !== "undefined" && state.player) {
          state.player.hp = saved.playerHp || 60;
          state.player.maxHp = saved.playerMaxHp || 60;
        }
      }
      RoguelikeMode.openResumeOrNewModal();
    } else {
      RoguelikeMode.startRun();
    }
  };
}

// Intercepte les transitions de fin de combat / repos en mode Roguelike
const _baseHandleVictoryForRL = handleStageVictory;
handleStageVictory = function() {
  if (RoguelikeMode.active) {
    if (storyPhase === "reward") return;
    storyPhase = "reward";
    TimerManager.clearAll();
    const overlay = document.getElementById("overlay");
    overlay.style.display = "flex";
    const picker = document.getElementById("rewards-picker");

    collectCombatDeck();
    overlay.classList.add("reward-overlay", "roguelike-reward");

    const renderDraftChoices = () => {
      picker.replaceChildren();
      let resolved = false;
      const options = RoguelikeMode.rollCombatRewards();
      options.forEach(r => RoguelikeMode.recordDraftTelemetry("offered", r.id));
      picker.style.setProperty("--reward-columns", Math.min(4, Math.max(1, options.length)));
      document.getElementById("overlay-title").innerText = gameText(`Victoire · ${STAGES[currentStageIndex].name}`);
      document.getElementById("overlay-title").style.color = "#f59e0b";
      document.getElementById("overlay-sub").innerText = gameText("Choisis une technique ou poursuis avec ton deck.");

      options.forEach(reward => {
        const rMeta = RARITY_META[reward.rarity || "uncommon"] || RARITY_META.uncommon;
        const el = document.createElement("button");
        el.type = "button";
        el.className = `card reward-card card-${reward.type}`;
        el.style.borderColor = rMeta.color;
        el.innerHTML = `<div class="card-top"><span class="card-title">${reward.name}</span><span class="card-cost">${reward.cost}</span></div><div class="card-art"><img class="card-img-el" alt="${reward.name}"><span class="card-art-placeholder" style="display:none;">${reward.icon || "🎴"}</span></div><div class="card-desc">${reward.desc}</div><div class="card-footer-info"><span class="card-tag">${reward.type}</span><span class="badge-tag" style="color:${rMeta.color};border-color:${rMeta.color};">${rMeta.label}</span></div>`;
        resolveImgSrc(el.querySelector(".card-img-el"), reward.img, reward.icon);
        el.onclick = () => {
          if (resolved) return;
          resolved = true;
          RoguelikeMode.recordDraftTelemetry("picked", reward.id);
          const addedCard = typeof ensureCardInstanceId === "function" ? ensureCardInstanceId({ ...reward }) : { ...reward };
          state.deck.push(addedCard);
          overlay.style.display = "none";
          overlay.classList.remove("reward-overlay", "roguelike-reward");
          RoguelikeMode.onNodeCleared();
        };
        picker.appendChild(el);
      });

      if (RoguelikeMode.rerollsRemaining > 0) {
        const rerollBtn = document.createElement("button");
        rerollBtn.className = "menu-btn reward-skip";
        rerollBtn.style.padding = "10px 18px";
        rerollBtn.style.borderColor = "#38bdf8";
        rerollBtn.textContent = `🎲 Relancer le tirage (${RoguelikeMode.rerollsRemaining})`;
        rerollBtn.onclick = () => {
          if (resolved) return;
          resolved = true;
          RoguelikeMode.rerollsRemaining -= 1;
          renderDraftChoices();
        };
        picker.appendChild(rerollBtn);
      }

      const skipBtn = document.createElement("button");
      skipBtn.className = "menu-btn reward-skip";
      skipBtn.style.padding = "10px 20px";
      skipBtn.textContent = gameText("Passer (+5 PV / +15 pts)");
      skipBtn.onclick = () => {
        if (resolved) return;
        resolved = true;
        state.player.hp = Math.min(state.player.maxHp, state.player.hp + 5);
        RoguelikeMode.runScore += 15;
        if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "+5 PV", "heal");
        overlay.style.display = "none";
        overlay.classList.remove("reward-overlay", "roguelike-reward");
        RoguelikeMode.onNodeCleared();
      };
      picker.appendChild(skipBtn);
    };

    renderDraftChoices();
    return;
  }
  _baseHandleVictoryForRL();
};

const _baseTakeRestForRL = takeRest;
takeRest = function() {
  if (RoguelikeMode.active) {
    const baseHeal = RoguelikeMode.selectedRank >= 2 ? 18 : cfg.restHealAmount;
    const heal = typeof healPlayer === "function" ? healPlayer(baseHeal, "Repos") : baseHeal;
    if (typeof healPlayer !== "function") {
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + heal);
      spawnFloatingText("naruto-box", `+${heal}`, "heal");
    }
    AudioEngine.play("kyubi");
    const restScreen = document.getElementById("rest-screen");
    if (restScreen) restScreen.style.display = "none";
    updateUI();
    if (RoguelikeMode.currentNodeId) RoguelikeMode.completedIds.add(RoguelikeMode.currentNodeId);
    RoguelikeMode.runScore += 20;
    RoguelikeMode.openMapModal();
    return;
  }
  _baseTakeRestForRL();
};


const _baseCheckPlayerDeathForRL = checkPlayerDeath;
checkPlayerDeath = function() {
  if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.trialMode && state.player.hp <= 0) {
    state.player.hp = 1;
    isGameOver = false;
    busy = false;
    TimerManager.clearAll();
    RoguelikeMode.trialMode = false;
    if (RoguelikeMode.pendingNode) {
      RoguelikeMode.completedIds.add(RoguelikeMode.pendingNode.id);
      RoguelikeMode.pendingNode = null;
    }
    collectCombatDeck();
    RoguelikeMode.evaluateMissionAndBuffsOnCombatEnd();
    if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "Épreuve Échouée (1 PV)", "miss");
    RoguelikeMode.openMapModal();
    return true;
  }
  if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && !RoguelikeMode.trialMode && state.player.hp <= 0 && !isGameOver) {
    isGameOver = true;
    TimerManager.clearAll();
    state.player.hp = 0;
    updateUI();
    RoguelikeMode.showRunSummary(false);
    return true;
  }
  return _baseCheckPlayerDeathForRL();
};

if (typeof window !== "undefined") window.getDraftTelemetryReport = () => RoguelikeMode.getDraftTelemetryReport();
