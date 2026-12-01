// ==========================================
// MODE ROGUELIKE (RANGS NINJA, ARCHÉTYPES & CONTRÔLE RNG)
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
    desc: "Une fissure laisse filtrer le chakra rouge de Kyūbi. Tu peux puiser dans sa puissance au prix de ton endurance.",
    choices: [
      {
        title: "Sceller une relique supplémentaire (-10 PV Max)",
        sub: "Obtiens immédiatement une relique aléatoire non possédée.",
        apply() {
          state.player.maxHp = Math.max(25, state.player.maxHp - 10);
          state.player.hp = Math.min(state.player.hp, state.player.maxHp);
          const unowned = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).filter(r => !RoguelikeMode.ownedRelicIds.has(r.id));
          if (unowned.length > 0) {
            const pick = unowned[Math.floor(Math.random() * unowned.length)];
            RoguelikeMode.grantRelic(pick);
            spawnFloatingText("naruto-box", `+${pick.name}`, "heal");
          } else {
            state.player.maxChakra += 1;
            state.player.chakra += 1;
            spawnFloatingText("naruto-box", "+1 Chakra Max", "heal");
          }
          AudioEngine.play("kyubi");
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
        title: "Refermer l'autel (+15 pts de score)",
        sub: "Reste prudent et poursuis ta route.",
        apply() {
          RoguelikeMode.runScore += 15;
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
        title: "Épurer une technique faible (-1 carte au choix automatique)",
        sub: "Retire un Coup de Poing non amélioré pour fluidifier la pioche.",
        apply() {
          const idx = state.deck.findIndex(c => c.id === "poing" && !c.upgraded);
          if (idx !== -1 && state.deck.length > 5) {
            state.deck.splice(idx, 1);
            spawnFloatingText("naruto-box", "-1 Coup de Poing", "miss");
          } else {
            state.player.hp = Math.min(state.player.maxHp, state.player.hp + 10);
          }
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
  selectedModifierId: "standard",
  selectedStarterRelicId: "bandeau",
  selectedRank: 0,
  ownedRelicIds: new Set(),

  nodeTypes: {
    combat: { icon: "⚔️", label: "Combat", color: "#f59e0b" },
    elite:  { icon: "👹", label: "Élite (+Relique)", color: "#ef4444" },
    event:  { icon: "📜", label: "Événement", color: "#38bdf8" },
    rest:   { icon: "🔥", label: "Campement", color: "#22c55e" },
    boss:   { icon: "👑", label: "Boss Final", color: "#a855f7" }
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

    this.rows.push([
      { id: "r0_n0", row: 0, col: 0, type: "combat", stagePool: [0, 1, 4, 5], bg: "bg-port", next: ["r1_n0", "r1_n1"] }
    ]);

    this.rows.push([
      { id: "r1_n0", row: 1, col: 0, type: "elite", stagePool: [2, 7, 8], bg: "bg-ruins", next: ["r2_n0"] },
      { id: "r1_n1", row: 1, col: 1, type: "event", eventSource: "exclusive", eventIdx: 0, bg: "bg-waterfalls", next: ["r2_n0"] }
    ]);

    this.rows.push([
      { id: "r2_n0", row: 2, col: 0, type: "rest", bg: "bg-camp", next: ["r3_n0", "r3_n1"] }
    ]);

    this.rows.push([
      { id: "r3_n0", row: 3, col: 0, type: "event", eventSource: "exclusive", eventIdx: 1, bg: "bg-cavern", next: ["r4_n0"] },
      { id: "r3_n1", row: 3, col: 1, type: "elite", stagePool: [10, 11, 15, 16, 17], bg: "bg-crimson-dusk", next: ["r4_n0"] }
    ]);

    this.rows.push([
      { id: "r4_n0", row: 4, col: 0, type: "rest", bg: "bg-camp", next: ["r5_n0"] }
    ]);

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

    // Rang 3+ (Jōnin) : ajoute 1 fléau Pression Meurtrière au deck de départ
    if (this.selectedRank >= 3 && typeof CURSE_POOL !== "undefined" && CURSE_POOL.peur) {
      state.deck.push({ ...CURSE_POOL.peur });
    }

    const starterRelic = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).find(r => r.id === this.selectedStarterRelicId);
    if (starterRelic) {
      this.grantRelic(starterRelic);
    } else {
      const relicsBar = document.getElementById("relics-bar");
      if (relicsBar) relicsBar.innerText = "Relique : Aucune";
    }

    const mod = ROGUELIKE_MODIFIERS.find(m => m.id === this.selectedModifierId) || ROGUELIKE_MODIFIERS[0];
    if (mod && mod.apply) mod.apply(state);

    const narutoImg = document.getElementById("naruto-img");
    if (narutoImg) resolveImgSrc(narutoImg, "naruto.png");

    this.generateMap();
    this.openMapModal();
  },

  grantRelic(relic) {
    if (!relic) return;
    this.ownedRelicIds.add(relic.id);
    activeRelic = relic;
    if (relic.apply) relic.apply(state);
    const relicsBar = document.getElementById("relics-bar");
    if (relicsBar) {
      const names = [...this.ownedRelicIds]
        .map(id => (RELICS_POOL.find(r => r.id === id) || {}).name)
        .filter(Boolean);
      relicsBar.innerText = `Reliques : ${names.join(" · ")}`;
    }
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
    const mod = ROGUELIKE_MODIFIERS.find(m => m.id === this.selectedModifierId) || ROGUELIKE_MODIFIERS[0];
    document.getElementById("rl-map-title").innerText =
      `Rang ${rankObj.title} (${mod.name}) · PV ${state.player.hp}/${state.player.maxHp} · Score ${this.runScore}`;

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
        btn.innerHTML = `<span class="rl-node-icon">${meta.icon}</span><span>${meta.label}</span>`;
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

    if (node.type === "event" && typeof EventEngine !== "undefined") {
      document.body.className = node.bg || "bg-cavern";
      const pool = node.eventSource === "exclusive" ? ROGUELIKE_EXCLUSIVE_EVENTS : STORY_EVENTS_POOL;
      const ev = pool[node.eventIdx % pool.length];
      storyPhase = "event_resolved";
      EventEngine.open(ev, () => {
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

  applyRankAndModifierScaling(node) {
    const mod = ROGUELIKE_MODIFIERS.find(m => m.id === this.selectedModifierId) || ROGUELIKE_MODIFIERS[0];
    let hpMult = mod ? mod.enemyHpMult : 1.0;
    // Rang 1+ (Chūnin) : +15% PV sur Élites et Boss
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
          // Rang 4+ (ANBU) : +2 dégâts sur les attaques simples
          if (this.selectedRank >= 4 && typeof m.dmg === "number" && m.dmg > 0) {
            m.dmg += 2;
          }
          // Rang 5 (Kage) : canalisation boss plus rapide (-4 dégâts requis pour interrompre)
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

    if ((node.type === "elite" || node.type === "boss") && typeof triggerRelicHook === "function") {
      triggerRelicHook("onEliteOrBossVictory", state);
    }
    if (node.type === "elite") {
      this.elitesDefeated++;
      const unowned = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).filter(r => !this.ownedRelicIds.has(r.id));
      if (unowned.length > 0) {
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
    document.getElementById("overlay-title").innerText = "Butin d'Élite · Relique Passive";
    document.getElementById("overlay-title").style.color = "#38bdf8";
    document.getElementById("overlay-sub").innerText = "Choisis une relique supplémentaire pour renforcer ton run :";

    relics.forEach(relic => {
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
    picker.innerHTML = "";
    const arch = RoguelikeMode.detectDeckArchetype();
    const archLabels = { clones: "Clones", tempo: "Triple Signe", kyubi: "Kyūbi" };
    document.getElementById("overlay-title").innerText = `Victoire · ${STAGES[currentStageIndex].name}`;
    document.getElementById("overlay-title").style.color = "#f59e0b";
    document.getElementById("overlay-sub").innerText = `Draft orienté (${archLabels[arch] || "Shinobi"}) : choisis 1 technique ou passe pour +5 PV.`;

    const fullPool = [...REWARD_OPTIONS, ...(typeof ARC4_REWARDS !== "undefined" ? ARC4_REWARDS : [])];
    const archMatches = fullPool.filter(c => RoguelikeMode.isCardInArchetype(c, arch)).sort(() => 0.5 - Math.random());
    const others = fullPool.filter(c => !archMatches.includes(c)).sort(() => 0.5 - Math.random());
    const options = [...archMatches.slice(0, 1), ...others.slice(0, 2)].sort(() => 0.5 - Math.random());

    options.forEach(reward => {
      const el = document.createElement("div");
      el.className = `card card-${reward.type}`;
      el.style.transform = "scale(1.05)";
      el.innerHTML = `<div class="card-top"><span class="card-title">${reward.name}</span><span class="card-cost">${reward.cost}</span></div><div class="card-art"><img class="card-img-el" alt="${reward.name}"><span class="card-art-placeholder" style="display:none;">${reward.icon || "🎴"}</span></div><div class="card-desc">${reward.desc}</div><div class="card-tag">${reward.type}</div>`;
      resolveImgSrc(el.querySelector(".card-img-el"), reward.img, reward.icon);
      el.onclick = () => {
        state.deck.push({ ...reward });
        overlay.style.display = "none";
        RoguelikeMode.onNodeCleared();
      };
      picker.appendChild(el);
    });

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
    return;
  }
  _baseHandleVictoryForRL();
};

const _baseTakeRestForRL = takeRest;
takeRest = function() {
  if (RoguelikeMode.active) {
    // Rang 2+ (Tokubetsu Jōnin) : soin au campement réduit à 18 PV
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
