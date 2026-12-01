// ==========================================
// MODE ROGUELIKE (RUNS REJOUABLES, RELIQUES & MODIFICATEURS)
// ==========================================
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
  ownedRelicIds: new Set(),

  nodeTypes: {
    combat: { icon: "⚔️", label: "Combat", color: "#f59e0b" },
    elite:  { icon: "👹", label: "Élite (+Relique)", color: "#ef4444" },
    event:  { icon: "📜", label: "Événement", color: "#38bdf8" },
    rest:   { icon: "🔥", label: "Campement", color: "#22c55e" },
    boss:   { icon: "👑", label: "Boss Final", color: "#a855f7" }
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
      { id: "r1_n0", row: 1, col: 0, type: "elite", stagePool: [2, 7, 8], bg: "bg-ruins", next: ["r2_n0"] },
      { id: "r1_n1", row: 1, col: 1, type: "event", eventIdx: 0, bg: "bg-waterfalls", next: ["r2_n0"] }
    ]);

    // Rangée 2 : Campement
    this.rows.push([
      { id: "r2_n0", row: 2, col: 0, type: "rest", bg: "bg-camp", next: ["r3_n0", "r3_n1"] }
    ]);

    // Rangée 3 : double embranchement (Événement ou Élite Akatsuki / Examen)
    this.rows.push([
      { id: "r3_n0", row: 3, col: 0, type: "event", eventIdx: 1, bg: "bg-cavern", next: ["r4_n0"] },
      { id: "r3_n1", row: 3, col: 1, type: "elite", stagePool: [10, 11, 15, 16, 17], bg: "bg-crimson-dusk", next: ["r4_n0"] }
    ]);

    // Rangée 4 : dernier campement avant le Boss
    this.rows.push([
      { id: "r4_n0", row: 4, col: 0, type: "rest", bg: "bg-camp", next: ["r5_n0"] }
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
    this.openRunSetupModal();
  },

  openRunSetupModal() {
    let modal = document.getElementById("roguelike-setup-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "roguelike-setup-modal";
      modal.style.cssText = "position:fixed;inset:0;z-index:210;display:flex;align-items:center;justify-content:center;background:rgba(4,7,12,0.86);padding:16px;";
      modal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:740px;width:100%;">
        <div class="event-badge">Mode Roguelike · Préparation du Run</div>
        <h2>Configure ton Run Shinobi</h2>
        <p>Choisis une relique de départ et un modificateur avant d'entrer sur la carte.</p>
        <div class="rl-setup-section">
          <div class="rl-setup-label">1. Relique de départ</div>
          <div class="rl-setup-grid" id="rl-starter-relics"></div>
        </div>
        <div class="rl-setup-section">
          <div class="rl-setup-label">2. Modificateur de Run</div>
          <div class="rl-setup-grid" id="rl-run-modifiers"></div>
        </div>
        <div class="rl-map-footer" style="gap:10px;margin-top:14px;">
          <button type="button" class="menu-btn menu-btn-back" onclick="RoguelikeMode.abandonRun()">← Menu</button>
          <button type="button" class="menu-btn primary-btn" style="padding:12px 26px;" onclick="RoguelikeMode.launchConfiguredRun()">Lancer le Run →</button>
        </div>
      </div>`;
      document.body.appendChild(modal);
    }

    const renderChoices = () => {
      const relicsBox = modal.querySelector("#rl-starter-relics");
      relicsBox.replaceChildren();
      (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).forEach(relic => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "rl-choice-card" + (this.selectedStarterRelicId === relic.id ? " selected" : "");
        card.innerHTML = `<span class="rl-choice-title">🏺 ${relic.name}</span><span class="rl-choice-desc">${relic.desc}</span>`;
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

    // Applique la relique de départ
    const starterRelic = (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).find(r => r.id === this.selectedStarterRelicId);
    if (starterRelic) {
      this.grantRelic(starterRelic);
    } else {
      const relicsBar = document.getElementById("relics-bar");
      if (relicsBar) relicsBar.innerText = "Relique : Aucune";
    }

    // Applique le modificateur de run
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

    const mod = ROGUELIKE_MODIFIERS.find(m => m.id === this.selectedModifierId) || ROGUELIKE_MODIFIERS[0];
    document.getElementById("rl-map-title").innerText =
      `Run Shinobi (${mod.name}) · PV ${state.player.hp}/${state.player.maxHp} · Score ${this.runScore}`;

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

    if (node.type === "event" && typeof EventEngine !== "undefined" && typeof STORY_EVENTS_POOL !== "undefined") {
      document.body.className = node.bg || "bg-cavern";
      const ev = STORY_EVENTS_POOL[node.eventIdx % STORY_EVENTS_POOL.length];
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
    if (prevSeen) {
      STORY_EVENTS_POOL.forEach(e => EventEngine.seenEvents.add(e.id));
    }
    loadStage(stageIdx);
    if (prevSeen) {
      EventEngine.seenEvents = prevSeen;
    }

    // Applique le décor dédié au nœud Roguelike et l'éventuel multiplicateur de PV du modificateur
    if (node.bg) document.body.className = node.bg;
    const mod = ROGUELIKE_MODIFIERS.find(m => m.id === this.selectedModifierId) || ROGUELIKE_MODIFIERS[0];
    if (mod && mod.enemyHpMult > 1 && state.enemy) {
      state.enemy.maxHp = Math.round(state.enemy.maxHp * mod.enemyHpMult);
      state.enemy.hp = state.enemy.maxHp;
      if (typeof Forest !== "undefined" && Forest.enemies) {
        Forest.enemies.forEach(e => {
          e.maxHp = Math.round(e.maxHp * mod.enemyHpMult);
          e.hp = e.maxHp;
        });
      }
      if (typeof updateUI === "function") updateUI();
    }
  },

  onNodeCleared() {
    if (!this.active || !this.pendingNode) return;
    const node = this.pendingNode;
    this.pendingNode = null;
    this.completedIds.add(node.id);
    this.runScore += node.type === "boss" ? 150 : node.type === "elite" ? 80 : 40;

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
      el.innerHTML = `
        <div class="card-top"><span class="card-title" style="color:#38bdf8">${relic.name}</span></div>
        <div class="card-desc" style="color:#f0f6fc; margin:10px 0;">${relic.desc}</div>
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
    const overlay = document.getElementById("overlay");
    if (!overlay) return;
    overlay.style.display = "flex";
    document.getElementById("overlay-title").innerText = victory
      ? "RUN ROGUELIKE REMPORTÉ !"
      : "FIN DU RUN ROGUELIKE";
    document.getElementById("overlay-title").style.color = victory ? "#22c55e" : "#ef4444";
    document.getElementById("overlay-sub").innerText =
      `Score final : ${this.runScore} pts · Étapes franchies : ${this.completedIds.size} · Élites vaincus : ${this.elitesDefeated}`;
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
    document.getElementById("overlay-title").innerText = `Victoire · ${STAGES[currentStageIndex].name}`;
    document.getElementById("overlay-title").style.color = "#f59e0b";
    document.getElementById("overlay-sub").innerText = "Ajoute une technique à ton run ou poursuis :";

    const pool = [...REWARD_OPTIONS, ...(typeof ARC4_REWARDS !== "undefined" ? ARC4_REWARDS : [])];
    const options = pool.sort(() => 0.5 - Math.random()).slice(0, 3);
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
    skipBtn.textContent = "Continuer sans carte";
    skipBtn.onclick = () => {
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
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + cfg.restHealAmount);
    AudioEngine.play("kyubi");
    spawnFloatingText("naruto-box", `+${cfg.restHealAmount}`, "heal");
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
