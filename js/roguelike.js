// ==========================================
// MODE ROGUELIKE (RANGS NINJA, CHANCE, ÉLITES & MARCHAND SHINOBI)
// ==========================================
const ROGUELIKE_META_KEY = "naruto_roguelike_meta_v1";

const NINJA_RANKS = [
  { rank: 0, title: "Genin", desc: "Règles standard du Roguelike.", scoreMult: 1.0 },
  { rank: 1, title: "Chūnin", desc: "Élites et Boss gagnent +15% PV.", scoreMult: 1.15 },
  { rank: 2, title: "Tokubetsu Jōnin", desc: "Soins au campement réduits (18 PV au lieu de 25).", scoreMult: 1.3 },
  { rank: 3, title: "Jōnin", desc: "Débute le run avec 1 fléau Pression Meurtrière dans le deck.", scoreMult: 1.5 },
  { rank: 4, title: "ANBU", desc: "Les ennemis infligent +2 dégâts sur leurs attaques simples.", scoreMult: 1.75 },
  { rank: 5, title: "Kage", desc: "Les Boss canalisent plus vite (-4 dégâts requis pour interrompre).", scoreMult: 2.0 }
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

const ROGUELIKE_EXCLUSIVE_EVENTS = [
  {
    id: "rl_pacte_kyubi",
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
          if (Math.random() * 100 < pct) {
            const unowned = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).filter(r => !RoguelikeMode.ownedRelicIds.has(r.id));
            if (unowned.length > 0 && RoguelikeMode.ownedRelicIds.size < RoguelikeMode.maxRelicSlots) {
              const pick = unowned[Math.floor(Math.random() * unowned.length)];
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
    arc: "Caverne d'Entraînement · Événement Roguelike",
    icon: "⚡",
    title: "Entraînement Sous Haute Pression",
    desc: "Un parchemin d'entraînement secret te permet de perfectionner tes techniques de base d'un seul coup.",
    choices: [
      {
        title: "Forcer l'entraînement (Améliore 2 cartes, ajoute 1 Fléau Peur)",
        sub: "Booste fortement la puissance du deck au prix d'un fléau à gérer.",
        apply() {
          const upgradable = state.deck.filter(c => !c.upgraded && ["Coup de Poing", "Kawarimi", "Kage Bunshin"].includes(c.name));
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
  }
];

const RoguelikeMode = {
  active: false,
  act: 1,
  floor: 0,
  maxFloors: 6,
  rows: [],
  currentNodeId: null,
  completedIds: new Set(),
  runScore: 0,
  elitesDefeated: 0,
  ryo: 50,
  luck: 0,
  maxRelicSlots: 2,
  rerollsRemaining: 0,
  selectedModifierId: "standard",
  selectedStarterRelicId: "bandeau",
  selectedRank: 0,
  ownedRelicIds: new Set(),

  nodeTypes: {
    combat:   { img: "assets/map/node_combat.png",   icon: "⚔️", label: "Combat", color: "#f59e0b" },
    elite:    { img: "assets/map/node_elite.png",    icon: "👹", label: "Élite", color: "#ef4444" },
    merchant: { img: "assets/map/node_merchant.png", icon: "💰", label: "Marchand", color: "#eab308" },
    event:    { img: "assets/map/node_event.png",    icon: "📜", label: "Événement", color: "#38bdf8" },
    rest:     { img: "assets/map/node_rest.png",     icon: "🔥", label: "Campement", color: "#22c55e" },
    boss:     { img: "assets/map/node_boss.png",     icon: "👑", label: "Boss", color: "#a855f7" }
  },

  loadMeta() {
    try {
      const raw = localStorage.getItem(ROGUELIKE_META_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        maxUnlockedRank: Math.min(NINJA_RANKS.length - 1, Math.max(0, Number(parsed.maxUnlockedRank) || 0)),
        bestScore: Math.max(0, Number(parsed.bestScore) || 0),
        wins: Math.max(0, Number(parsed.wins) || 0)
      };
    } catch (_) {
      return { maxUnlockedRank: 0, bestScore: 0, wins: 0 };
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
    let roll = Math.random() * total;
    for (const key of ["common", "uncommon", "rare", "epic", "legendary"]) {
      roll -= w[key];
      if (roll <= 0) return key;
    }
    return "uncommon";
  },

  rollCardFromPool(pool, forceArchetype = null) {
    const candidates = forceArchetype
      ? pool.filter(c => this.isCardInArchetype(c, forceArchetype))
      : pool;
    const activePool = candidates.length > 0 ? candidates : pool;
    const targetRarity = this.rollRarityByLuck();
    const rarityMatches = activePool.filter(c => (c.rarity || "uncommon") === targetRarity);
    const pickPool = rarityMatches.length > 0 ? rarityMatches : activePool;
    const chosen = { ...pickPool[Math.floor(Math.random() * pickPool.length)] };

    const tier = this.getLuckTier();
    if (!chosen.upgraded && Math.random() < tier.plusChance && typeof upgradeCard === "function") {
      if (["Coup de Poing", "Kawarimi", "Kage Bunshin"].includes(chosen.name)) {
        upgradeCard(chosen);
      } else {
        chosen.upgraded = true;
        chosen.name = `${chosen.name}+`;
        if (chosen.dmg) chosen.dmg += 3;
        if (chosen.shield) chosen.shield += 3;
      }
    }
    return chosen;
  },

  getCardDraftCount() {
    return this.elitesDefeated >= 1 ? 4 : 3;
  },

  detectDeckArchetype() {
    const counts = { clones: 0, tempo: 0, kyubi: 0 };
    state.deck.forEach(c => {
      if (c.clones || c.cloneCost || c.sacrificeAllClones || c.fumaBonus || c.cloneDiscount || c.id === "rendan") counts.clones++;
      if (c.opening || c.finisher || c.retain || c.scaleCardsPlayed || c.scaleShieldCardsPlayed) counts.tempo++;
      if (c.selfDmg || c.lowHpDouble || c.lowHpExtraChakra || c.buffWill) counts.kyubi++;
    });
    const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return best && best[1] > 0 ? best[0] : "tempo";
  },

  isCardInArchetype(card, archetype) {
    if (!card) return false;
    if (archetype === "clones") return !!(card.clones || card.cloneCost || card.sacrificeAllClones || card.fumaBonus || card.cloneDiscount || card.id === "rendan");
    if (archetype === "kyubi") return !!(card.selfDmg || card.lowHpDouble || card.lowHpExtraChakra || card.buffWill);
    return !!(card.opening || card.finisher || card.retain || card.scaleCardsPlayed || card.scaleShieldCardsPlayed || card.drawBonus);
  },

  generateMap() {
    this.rows = [];
    this.completedIds.clear();
    this.floor = 0;

    // Rangée 0 : départ unique
    this.rows.push([
      { id: "r0_n0", row: 0, col: 0, type: "combat", stagePool: [0, 1, 4, 5], bg: "bg-port", next: ["r1_n0", "r1_n1"] }
    ]);

    // Rangée 1 : choix tactique (Élite ou Événement)
    this.rows.push([
      { id: "r1_n0", row: 1, col: 0, type: "elite", stagePool: [2, 7, 8], bg: "bg-ruins", next: ["r2_n0", "r2_n1"] },
      { id: "r1_n1", row: 1, col: 1, type: "event", eventSource: "exclusive", eventIdx: 0, bg: "bg-waterfalls", next: ["r2_n0", "r2_n1"] }
    ]);

    // Rangée 2 : Marchand Shinobi ou Campement
    this.rows.push([
      { id: "r2_n0", row: 2, col: 0, type: "merchant", bg: "bg-exam", next: ["r3_n0", "r3_n1"] },
      { id: "r2_n1", row: 2, col: 1, type: "rest", bg: "bg-camp", next: ["r3_n0", "r3_n1"] }
    ]);

    // Rangée 3 : double embranchement (Événement ou Élite)
    this.rows.push([
      { id: "r3_n0", row: 3, col: 0, type: "event", eventSource: "exclusive", eventIdx: 1, bg: "bg-cavern", next: ["r4_n0", "r4_n1"] },
      { id: "r3_n1", row: 3, col: 1, type: "elite", stagePool: [10, 11, 15, 16, 17], bg: "bg-crimson-dusk", next: ["r4_n0", "r4_n1"] }
    ]);

    // Rangée 4 : dernier Campement ou Marchand avant le Boss
    this.rows.push([
      { id: "r4_n0", row: 4, col: 0, type: "rest", bg: "bg-camp", next: ["r5_n0"] },
      { id: "r4_n1", row: 4, col: 1, type: "merchant", bg: "bg-exam", next: ["r5_n0"] }
    ]);

    // Rangée 5 : Boss final du run
    this.rows.push([
      { id: "r5_n0", row: 5, col: 0, type: "boss", stagePool: [3, 9, 14, 18], bg: "bg-valley", next: [] }
    ]);

    this.currentNodeId = null;
  },

  startRun() {
    if (typeof assetsReady !== "undefined" && !assetsReady) return;
    if (typeof AudioEngine !== "undefined" && AudioEngine.init) AudioEngine.init();
    const mainMenu = document.getElementById("main-menu");
    if (mainMenu) mainMenu.style.display = "none";
    document.body.className = "bg-ruins";
    const meta = this.loadMeta();
    if (this.selectedRank > meta.maxUnlockedRank) {
      this.selectedRank = meta.maxUnlockedRank;
    }
    this.openRunSetupModal();
  },

  openRunSetupModal() {
    const meta = this.loadMeta();
    let modal = document.getElementById("roguelike-setup-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "roguelike-setup-modal";
      modal.style.cssText = "position:fixed;inset:0;z-index:210;display:flex;align-items:center;justify-content:center;background:rgba(4,7,12,0.86);padding:16px;overflow-y:auto;";
      modal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:780px;width:100%;">
        <div class="event-badge" id="rl-meta-badge">Mode Roguelike · Records</div>
        <h2>Configure ton Run Shinobi</h2>
        <p>Choisis ton Rang Ninja (Ascension), ta relique de départ et ton modificateur de run.</p>
        <div class="rl-setup-section">
          <div class="rl-setup-label">1. Rang Ninja · Ascension (<span id="rl-rank-unlocked-txt"></span>)</div>
          <div class="rl-setup-grid" id="rl-ninja-ranks"></div>
        </div>
        <div class="rl-setup-section">
          <div class="rl-setup-label">2. Relique de départ</div>
          <div class="rl-setup-grid" id="rl-starter-relics"></div>
        </div>
        <div class="rl-setup-section">
          <div class="rl-setup-label">3. Modificateur de Run</div>
          <div class="rl-setup-grid" id="rl-run-modifiers"></div>
        </div>
        <div class="rl-map-footer" style="gap:10px;margin-top:14px;">
          <button type="button" class="menu-btn menu-btn-back" onclick="RoguelikeMode.abandonRun()">← Menu</button>
          <button type="button" class="menu-btn primary-btn" style="padding:12px 26px;" onclick="RoguelikeMode.launchConfiguredRun()">Lancer le Run →</button>
        </div>
      </div>`;
      document.body.appendChild(modal);
    }

    const badge = modal.querySelector("#rl-meta-badge");
    if (badge) {
      badge.innerText = `Roguelike · Victoires : ${meta.wins} · Meilleur score : ${meta.bestScore} pts`;
    }
    const unlockedTxt = modal.querySelector("#rl-rank-unlocked-txt");
    if (unlockedTxt) {
      unlockedTxt.innerText = `${meta.maxUnlockedRank + 1}/${NINJA_RANKS.length} débloqués`;
    }

    const renderChoices = () => {
      const ranksBox = modal.querySelector("#rl-ninja-ranks");
      ranksBox.replaceChildren();
      NINJA_RANKS.forEach(r => {
        const unlocked = r.rank <= meta.maxUnlockedRank;
        const card = document.createElement("button");
        card.type = "button";
        card.disabled = !unlocked;
        card.className = "rl-choice-card" + (this.selectedRank === r.rank ? " selected" : "");
        if (!unlocked) card.style.opacity = "0.42";
        card.innerHTML = `<span class="rl-choice-title">${unlocked ? "🎖️" : "🔒"} Rang ${r.rank} · ${r.title} (×${r.scoreMult})</span><span class="rl-choice-desc">${unlocked ? r.desc : "Remporte le rang précédent pour débloquer."}</span>`;
        if (unlocked) {
          card.onclick = () => {
            this.selectedRank = r.rank;
            renderChoices();
          };
        }
        ranksBox.appendChild(card);
      });

      const relicsBox = modal.querySelector("#rl-starter-relics");
      relicsBox.replaceChildren();
      (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).forEach(relic => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "rl-choice-card" + (this.selectedStarterRelicId === relic.id ? " selected" : "");
        const iconHtml = relic.img ? `<img src="assets/relics/${relic.img}" class="relic-inline-icon" alt="${relic.name}">` : `<span>${relic.icon || "🏺"}</span>`;
        card.innerHTML = `<span class="rl-choice-title" style="display:flex;align-items:center;gap:8px;">${iconHtml}<span>${relic.name}</span></span><span class="rl-choice-desc">${relic.desc}</span>`;
        card.onclick = () => {
          this.selectedStarterRelicId = relic.id;
          renderChoices();
        };
        relicsBox.appendChild(card);
      });

      const modsBox = modal.querySelector("#rl-run-modifiers");
      modsBox.replaceChildren();
      ROGUELIKE_MODIFIERS.forEach(mod => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "rl-choice-card" + (this.selectedModifierId === mod.id ? " selected" : "");
        card.innerHTML = `<span class="rl-choice-title">${mod.name}</span><span class="rl-choice-desc">${mod.desc}</span>`;
        card.onclick = () => {
          this.selectedModifierId = mod.id;
          renderChoices();
        };
        modsBox.appendChild(card);
      });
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
    this.runScore = 0;
    this.elitesDefeated = 0;
    this.ryo = 55;
    this.luck = 0;
    this.maxRelicSlots = 2;
    this.rerollsRemaining = 0;
    this.ownedRelicIds.clear();

    isGameOver = false;
    busy = false;
    storyPhase = "roguelike_map";
    activeRelic = null;
    state.player.hp = cfg.startingHp;
    state.player.maxHp = cfg.startingHp;
    state.player.shield = 0;
    state.player.chakra = cfg.startingChakra;
    state.player.maxChakra = cfg.startingChakra;
    state.player.clones = 0;
    state.player.willOfFire = false;
    state.player.cardsPlayedThisTurn = 0;
    state.player.nextAttackFree = false;

    state.deck = [
      { ...CARDS_POOL[0] }, { ...CARDS_POOL[0] }, { ...CARDS_POOL[0] },
      { ...CARDS_POOL[1] }, { ...CARDS_POOL[1] }, { ...CARDS_POOL[1] },
      { ...CARDS_POOL[2] }, { ...CARDS_POOL[2] },
      { ...CARDS_POOL[3] },
      { ...CARDS_POOL[4] }
    ];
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
    if (narutoImg) resolveImgSrc(narutoImg, "naruto.png");

    this.generateMap();
    this.openMapModal();
  },

  updateRelicsHud() {
    const relicsBar = document.getElementById("relics-bar");
    if (!relicsBar) return;
    const names = [...this.ownedRelicIds]
      .map(id => (RELICS_POOL.find(r => r.id === id) || {}).name)
      .filter(Boolean);
    const listStr = names.length ? names.join(" · ") : "Aucune";
    relicsBar.innerText = `Reliques (${this.ownedRelicIds.size}/${this.maxRelicSlots}) : ${listStr} | 💰 ${this.ryo} Ryō | 🍀 Chance ${this.luck}`;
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

  getSelectableNodes() {
    if (!this.currentNodeId) return this.rows[0] || [];
    const curr = this.rows.flat().find(n => n.id === this.currentNodeId);
    if (!curr || !curr.next) return [];
    return this.rows.flat().filter(n => curr.next.includes(n.id));
  },

  openMapModal() {
    if (!this.active) return;
    storyPhase = "roguelike_map";
    document.body.className = "bg-ruins";
    this.updateRelicsHud();
    let modal = document.getElementById("roguelike-map-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "roguelike-map-modal";
      modal.innerHTML = `<div class="modal-box roguelike-map-box">
        <div class="event-badge">Mode Roguelike · Run Shinobi</div>
        <h2 id="rl-map-title">Carte d'Embranchements</h2>
        <p id="rl-map-sub">Choisis la prochaine étape de ton run.</p>
        <div id="rl-map-grid"></div>
        <div class="rl-map-footer">
          <button type="button" class="menu-btn menu-btn-back" onclick="RoguelikeMode.abandonRun()">Abandonner le run</button>
        </div>
      </div>`;
      document.body.appendChild(modal);
    }

    const selectableIds = new Set(this.getSelectableNodes().map(n => n.id));
    const grid = modal.querySelector("#rl-map-grid");
    grid.replaceChildren();

    const rankObj = NINJA_RANKS[this.selectedRank] || NINJA_RANKS[0];
    const luckTier = this.getLuckTier();
    document.getElementById("rl-map-title").innerText =
      `Rang ${rankObj.title} · PV ${state.player.hp}/${state.player.maxHp} · 💰 ${this.ryo} Ryō · 🍀 ${this.luck} (${luckTier.label})`;
    document.getElementById("rl-map-sub").innerText =
      `Élites vaincus : ${this.elitesDefeated}/3 · Emplacements Reliques : ${this.ownedRelicIds.size}/${this.maxRelicSlots} · Relances : ${this.rerollsRemaining}`;

    [...this.rows].reverse().forEach(rowNodes => {
      const rowEl = document.createElement("div");
      rowEl.className = "rl-map-row";

      rowNodes.forEach(node => {
        const meta = this.nodeTypes[node.type] || this.nodeTypes.combat;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rl-node-btn";
        const isDone = this.completedIds.has(node.id);
        const isAvailable = selectableIds.has(node.id) && !isDone;

        if (isDone) btn.classList.add("rl-node-done");
        else if (isAvailable) btn.classList.add("rl-node-available");
        else btn.classList.add("rl-node-locked");

        btn.disabled = !isAvailable;
        btn.title = meta.label;
        btn.innerHTML = `<div class="rl-node-token"><img src="${meta.img}" alt="${meta.label}" onerror="this.style.display='none';this.nextElementSibling.style.display='inline';"><span class="rl-node-icon" style="display:none;">${meta.icon}</span></div><span class="rl-node-caption">${meta.label}</span>`;
        btn.onclick = () => this.selectNode(node);
        rowEl.appendChild(btn);
      });

      grid.appendChild(rowEl);
    });

    modal.style.display = "flex";
  },

  closeMapModal() {
    const modal = document.getElementById("roguelike-map-modal");
    if (modal) modal.style.display = "none";
  },

  selectNode(node) {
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

    if (node.type === "event" && typeof EventEngine !== "undefined") {
      document.body.className = node.bg || "bg-cavern";
      const pool = node.eventSource === "exclusive" ? ROGUELIKE_EXCLUSIVE_EVENTS : STORY_EVENTS_POOL;
      const baseEv = pool[node.eventIdx % pool.length];
      const hydratedEv = {
        ...baseEv,
        choices: baseEv.choices.map(ch => {
          if (typeof ch.baseChance === "number") {
            const pct = this.calcEventSuccessPct(ch.baseChance, ch.difficultyK || 40);
            return { ...ch, title: `${ch.title} [${pct}% de réussite]` };
          }
          return ch;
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
    const stageIdx = pool[Math.floor(Math.random() * pool.length)];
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

    if (node.bg) document.body.className = node.bg;
    this.applyRankAndModifierScaling(node);
  },

  openMerchantModal(node) {
    document.body.className = node.bg || "bg-exam";
    let modal = document.getElementById("roguelike-merchant-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "roguelike-merchant-modal";
      modal.style.cssText = "position:fixed;inset:0;z-index:215;display:flex;align-items:center;justify-content:center;background:rgba(4,7,12,0.88);padding:16px;overflow-y:auto;";
      document.body.appendChild(modal);
    }

    const fullCardPool = [...REWARD_OPTIONS, ...(typeof ARC4_REWARDS !== "undefined" ? ARC4_REWARDS : [])];
    const shopCards = Array.from({ length: 4 }, () => {
      const c = this.rollCardFromPool(fullCardPool);
      const rMeta = RARITY_META[c.rarity || "uncommon"] || RARITY_META.uncommon;
      const price = rMeta.shopPrice + (c.upgraded ? 20 : 0);
      return { card: c, price, rarityMeta: rMeta, bought: false };
    });

    const unownedRelics = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : [])
      .filter(r => !this.ownedRelicIds.has(r.id))
      .sort(() => 0.5 - Math.random())
      .slice(0, 2)
      .map(r => {
        const rMeta = RARITY_META[r.rarity || "uncommon"] || RARITY_META.uncommon;
        return { relic: r, price: rMeta.shopPrice + 35, rarityMeta: rMeta };
      });

    let relicBoughtThisVisit = false;
    let purgeUsedThisVisit = false;
    const purgePrice = 50;

    const renderShop = () => {
      const luckTier = this.getLuckTier();
      const canEquipMoreRelics = this.ownedRelicIds.size < this.maxRelicSlots;

      modal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:860px;width:100%;">
        <div class="event-badge">Échoppe Itinérante · Chance ${this.luck} (${luckTier.label})</div>
        <h2>💰 Marchand Shinobi</h2>
        <p id="rl-shop-wallet" style="font-weight:700;color:#fde047;">Bourse : ${this.ryo} Ryō · Reliques portées : ${this.ownedRelicIds.size}/${this.maxRelicSlots}</p>

        <div class="rl-setup-section">
          <div class="rl-setup-label">Techniques à vendre (achats illimités tant que tu as des Ryō)</div>
          <div class="shop-cards-grid" id="rl-shop-cards"></div>
        </div>

        <div class="rl-shop-bottom-row">
          <div class="rl-setup-section" style="flex:2;">
            <div class="rl-setup-label">Relique Passive <span class="shop-limit-badge">${relicBoughtThisVisit ? "Quota atteint (1/1)" : "1 seule relique max par visite"}</span></div>
            <div class="rl-setup-grid" id="rl-shop-relics"></div>
          </div>

          <div class="rl-setup-section" style="flex:1;">
            <div class="rl-setup-label">Service d'Épuration <span class="shop-limit-badge">${purgeUsedThisVisit ? "Utilisé (1/1)" : "1 seul retrait max par visite"}</span></div>
            <div id="rl-shop-purge-box"></div>
          </div>
        </div>

        <div class="rl-map-footer" style="margin-top:14px;">
          <button type="button" class="menu-btn primary-btn" style="padding:11px 26px;" id="rl-shop-leave-btn">Quitter le Marchand →</button>
        </div>
      </div>`;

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
      const purgeBtn = document.createElement("button");
      purgeBtn.type = "button";
      purgeBtn.className = "rl-choice-card";
      const purgeDisabled = purgeUsedThisVisit || this.ryo < purgePrice || state.deck.length <= 5;
      purgeBtn.disabled = purgeDisabled;
      if (purgeDisabled) purgeBtn.style.opacity = "0.45";
      purgeBtn.innerHTML = `
        <span class="rl-choice-title">🔥 Sceller / Retirer 1 Carte ou Fléau</span>
        <span class="rl-choice-desc">Supprime définitivement une carte faible ou un fléau (ex. Sceau Instable) de ton deck.</span>
        <span class="shop-price-pill" style="align-self:flex-start;margin-top:4px;">${purgeUsedThisVisit ? "Retrait déjà utilisé" : `${purgePrice} Ryō (1 max)`}</span>
      `;
      if (!purgeDisabled) {
        purgeBtn.onclick = () => {
          this.openShopPurgePicker(modal, () => {
            this.ryo -= purgePrice;
            purgeUsedThisVisit = true;
            this.updateRelicsHud();
            renderShop();
          }, renderShop);
        };
      }
      purgeBox.appendChild(purgeBtn);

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

  openShopPurgePicker(modal, onConfirmRemove, onCancel) {
    modal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:780px;width:100%;">
      <div class="event-badge">Marchand Shinobi · Épuration Unique</div>
      <h2>Choisis la carte ou le fléau à retirer</h2>
      <p>Ce service ne peut être utilisé qu'une seule fois lors de cette visite.</p>
      <div class="shop-cards-grid" id="rl-purge-grid" style="margin:12px 0;"></div>
      <div class="rl-map-footer">
        <button type="button" class="menu-btn menu-btn-back" id="rl-purge-cancel">← Retour à l'échoppe</button>
      </div>
    </div>`;
    const grid = modal.querySelector("#rl-purge-grid");
    state.deck.forEach((card, idx) => {
      const el = document.createElement("div");
      el.className = `card card-${card.type} ${card.isCurse ? "card-curse" : ""}`;
      el.style.cursor = "pointer";
      el.innerHTML = `
        <div class="card-top"><span class="card-title">${card.name}</span><span class="card-cost">${card.cost}</span></div>
        <div class="card-desc">${card.desc}</div>
        <div class="card-tag">${card.isCurse ? "Fléau" : card.type}</div>
      `;
      el.onclick = () => {
        state.deck.splice(idx, 1);
        if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("clone");
        onConfirmRemove();
      };
      grid.appendChild(el);
    });
    modal.querySelector("#rl-purge-cancel").onclick = () => onCancel();
  },

  applyRankAndModifierScaling(node) {
    const mod = ROGUELIKE_MODIFIERS.find(m => m.id === this.selectedModifierId) || ROGUELIKE_MODIFIERS[0];
    let hpMult = mod ? mod.enemyHpMult : 1.0;
    if (this.selectedRank >= 1 && (node.type === "elite" || node.type === "boss")) {
      hpMult *= 1.15;
    }

    if (hpMult > 1 && state.enemy) {
      state.enemy.maxHp = Math.round(state.enemy.maxHp * hpMult);
      state.enemy.hp = state.enemy.maxHp;
      if (typeof Forest !== "undefined" && Forest.enemies) {
        Forest.enemies.forEach(e => {
          e.maxHp = Math.round(e.maxHp * hpMult);
          e.hp = e.maxHp;
        });
      }
    }

    const stage = typeof STAGES !== "undefined" ? STAGES[currentStageIndex] : null;
    if (stage) {
      const tunePattern = (pat) => {
        if (!Array.isArray(pat)) return;
        pat.forEach(m => {
          if (this.selectedRank >= 4 && typeof m.dmg === "number" && m.dmg > 0) {
            m.dmg += 2;
          }
          if (this.selectedRank >= 5 && node.type === "boss") {
            if (typeof m.breakThreshold === "number") m.breakThreshold = Math.max(10, m.breakThreshold - 4);
            if (typeof m.interrupt === "number") m.interrupt = Math.max(10, m.interrupt - 4);
          }
        });
      };
      tunePattern(stage.pattern);
      tunePattern(stage.phase2Pattern);
      tunePattern(stage.secondPattern);
    }

    if (typeof updateUI === "function") updateUI();
  },

  onNodeCleared() {
    if (!this.active || !this.pendingNode) return;
    const node = this.pendingNode;
    this.pendingNode = null;
    this.completedIds.add(node.id);
    this.runScore += node.type === "boss" ? 150 : node.type === "elite" ? 80 : 40;

    // Gains de Ryō selon la difficulté du combat
    const ryoGain = node.type === "boss" ? 50 : node.type === "elite" ? 30 : 15;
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
        this.maxRelicSlots = Math.min(3, this.maxRelicSlots + 1);
      } else if (this.elitesDefeated === 3) {
        this.rerollsRemaining += 1;
        this.addLuck(10);
      }
      this.updateRelicsHud();

      const unowned = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).filter(r => !this.ownedRelicIds.has(r.id));
      if (unowned.length > 0 && this.ownedRelicIds.size < this.maxRelicSlots) {
        this.openEliteRelicReward(unowned);
        return;
      }
    }

    if (node.type === "boss") {
      this.showRunSummary(true);
      return;
    }

    this.openMapModal();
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

  showRunSummary(victory) {
    this.active = false;
    this.closeMapModal();

    const rankObj = NINJA_RANKS[this.selectedRank] || NINJA_RANKS[0];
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
    this.saveMeta(meta);

    const overlay = document.getElementById("overlay");
    if (!overlay) return;
    overlay.style.display = "flex";
    document.getElementById("overlay-title").innerText = victory
      ? `RUN ROGUELIKE REMPORTÉ · RANG ${rankObj.title.toUpperCase()} !`
      : "FIN DU RUN ROGUELIKE";
    document.getElementById("overlay-title").style.color = victory ? "#22c55e" : "#ef4444";
    document.getElementById("overlay-sub").innerText =
      `Score final : ${finalScore} pts (×${rankObj.scoreMult}) · Étapes : ${this.completedIds.size} · Élites : ${this.elitesDefeated}${unlockNote}`;
    const picker = document.getElementById("rewards-picker");
    picker.innerHTML = `<button class="menu-btn primary-btn" style="padding:12px 24px;" onclick="RoguelikeMode.startRun()">Nouveau Run</button>
      <button class="menu-btn" style="padding:12px 24px;" onclick="location.reload()">Menu Principal</button>`;
  },

  abandonRun() {
    this.active = false;
    this.closeMapModal();
    const setupModal = document.getElementById("roguelike-setup-modal");
    if (setupModal) setupModal.style.display = "none";
    const merchantModal = document.getElementById("roguelike-merchant-modal");
    if (merchantModal) merchantModal.style.display = "none";
    location.reload();
  }
};

// Active le bouton Roguelike dans le menu principal
if (typeof MenuController !== "undefined") {
  MenuController.selectRoguelike = function() {
    RoguelikeMode.startRun();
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

    const arch = RoguelikeMode.detectDeckArchetype();
    const archLabels = { clones: "Clones", tempo: "Triple Signe", kyubi: "Kyūbi" };
    const draftCount = RoguelikeMode.getCardDraftCount();
    const fullPool = [...REWARD_OPTIONS, ...(typeof ARC4_REWARDS !== "undefined" ? ARC4_REWARDS : [])];

    const renderDraftChoices = () => {
      picker.innerHTML = "";
      document.getElementById("overlay-title").innerText = `Victoire · ${STAGES[currentStageIndex].name}`;
      document.getElementById("overlay-title").style.color = "#f59e0b";
      document.getElementById("overlay-sub").innerText =
        `Draft (${archLabels[arch] || "Shinobi"} · Chance ${RoguelikeMode.luck}) : choisis 1 technique parmi ${draftCount} ou passe (+5 PV).`;

      const options = [];
      const usedIds = new Set();
      for (let i = 0; i < draftCount; i++) {
        const card = RoguelikeMode.rollCardFromPool(fullPool, i === 0 ? arch : null);
        if (!usedIds.has(card.id)) {
          usedIds.add(card.id);
          options.push(card);
        } else {
          const fallback = fullPool.find(c => !usedIds.has(c.id)) || card;
          usedIds.add(fallback.id);
          options.push({ ...fallback });
        }
      }

      options.forEach(reward => {
        const rMeta = RARITY_META[reward.rarity || "uncommon"] || RARITY_META.uncommon;
        const el = document.createElement("div");
        el.className = `card card-${reward.type}`;
        el.style.transform = "scale(1.04)";
        el.style.borderColor = rMeta.color;
        el.innerHTML = `<div class="card-top"><span class="card-title">${reward.name}</span><span class="card-cost">${reward.cost}</span></div><div class="card-art"><img class="card-img-el" alt="${reward.name}"><span class="card-art-placeholder" style="display:none;">${reward.icon || "🎴"}</span></div><div class="card-desc">${reward.desc}</div><div class="card-footer-info"><span class="card-tag">${reward.type}</span><span class="badge-tag" style="color:${rMeta.color};border-color:${rMeta.color};">${rMeta.label}</span></div>`;
        resolveImgSrc(el.querySelector(".card-img-el"), reward.img, reward.icon);
        el.onclick = () => {
          state.deck.push({ ...reward });
          overlay.style.display = "none";
          RoguelikeMode.onNodeCleared();
        };
        picker.appendChild(el);
      });

      if (RoguelikeMode.rerollsRemaining > 0) {
        const rerollBtn = document.createElement("button");
        rerollBtn.className = "menu-btn";
        rerollBtn.style.padding = "10px 18px";
        rerollBtn.style.borderColor = "#38bdf8";
        rerollBtn.textContent = `🎲 Relancer le tirage (${RoguelikeMode.rerollsRemaining})`;
        rerollBtn.onclick = () => {
          RoguelikeMode.rerollsRemaining -= 1;
          renderDraftChoices();
        };
        picker.appendChild(rerollBtn);
      }

      const skipBtn = document.createElement("button");
      skipBtn.className = "menu-btn";
      skipBtn.style.padding = "10px 20px";
      skipBtn.textContent = "Passer (+5 PV / +15 pts)";
      skipBtn.onclick = () => {
        state.player.hp = Math.min(state.player.maxHp, state.player.hp + 5);
        RoguelikeMode.runScore += 15;
        if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "+5 PV", "heal");
        overlay.style.display = "none";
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
    const heal = RoguelikeMode.selectedRank >= 2 ? 18 : cfg.restHealAmount;
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + heal);
    AudioEngine.play("kyubi");
    spawnFloatingText("naruto-box", `+${heal}`, "heal");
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
