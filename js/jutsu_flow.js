// ==========================================
// MÉCANIQUES TACTIQUES FUN : TRIPLE SIGNE & CANALISATION RISQUÉE
// ==========================================
const JutsuFlow = {
  typesPlayedThisTurn: new Set(),
  sealTriggeredThisTurn: false,
  channelUsedThisTurn: false,

  normalizeSignFamily(rawType) {
    if (!rawType || rawType === "curse") return null;
    if (rawType === "attaque" || rawType === "taijutsu") return "attaque";
    if (rawType === "defense") return "defense";
    if (rawType === "clone") return "clone";
    return "chakra"; // chakra, kyubi, objet, buff
  },

  resetTurn() {
    this.typesPlayedThisTurn.clear();
    this.sealTriggeredThisTurn = false;
    this.channelUsedThisTurn = false;
    this.renderChannelButton();
    this.renderSignTracker();
  },

  onCardPlayed(card) {
    if (!card) return;
    const family = this.normalizeSignFamily(card.type);
    if (family) {
      this.typesPlayedThisTurn.add(family);
    }
    this.renderSignTracker();

    if (this.sealTriggeredThisTurn) return;
    // Synergie de variété : 3 familles de techniques différentes dans le même tour déclenche le Triple Signe !
    if (this.typesPlayedThisTurn.size >= 3) {
      this.sealTriggeredThisTurn = true;
      this.renderSignTracker();
      state.player.chakra += 1;
      state.player.shield += 5;
      if (state.enemy && state.enemy.hp > 0 && !STAGES[currentStageIndex]?.forest) {
        dealDamageToEnemy(7);
      } else if (typeof Forest !== "undefined" && Forest.active && Forest.active() && Forest.alive().length > 0) {
        Forest.ensureTarget();
        dealDamageToEnemy(7);
      }
      if (typeof triggerRelicHook === "function") triggerRelicHook("onTripleSign", state);
      if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("break");
      if (typeof EventBus !== "undefined" && EventBus.emit) EventBus.emit("combat:break");
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "TRIPLE SIGNE !", "heal");
      const logEl = document.getElementById("log");
      if (logEl) {
        logEl.innerText = "⚡ TRIPLE SIGNE NINJA (3 familles de techniques) ! +1 Chakra, +5 Bouclier et 7 dégâts !";
      }
      if (typeof updateUI === "function") updateUI();
    }
  },

  renderSignTracker() {
    const footer = document.querySelector("footer");
    if (!footer) return;
    let strip = document.getElementById("tactical-hud-strip");
    if (!strip) {
      strip = document.createElement("div");
      strip.id = "tactical-hud-strip";
      footer.insertBefore(strip, document.getElementById("hand"));
    }
    let tracker = document.getElementById("triple-sign-tracker");
    if (!tracker) {
      tracker = document.createElement("div");
      tracker.id = "triple-sign-tracker";
      strip.appendChild(tracker);
    }
    const families = [
      { key: "attaque", label: "⚔️ Attaque" },
      { key: "defense", label: "🛡️ Défense" },
      { key: "clone", label: "👥 Clone" },
      { key: "chakra", label: "🔵 Chakra" }
    ];
    const count = Math.min(3, this.typesPlayedThisTurn.size);
    tracker.classList.toggle("triggered", this.sealTriggeredThisTurn);
    const pipsHtml = families.map(t => {
      const on = this.typesPlayedThisTurn.has(t.key) ? "active" : "";
      return `<span class="sign-pip ${on}">${t.label}</span>`;
    }).join("");
    tracker.innerHTML = this.sealTriggeredThisTurn
      ? `<span>⚡ Triple Signe activé !</span>${pipsHtml}`
      : `<span>Triple Signe (${count}/3) :</span>${pipsHtml}`;
  },

  channelRiskChakra() {
    if (typeof isGameOver !== "undefined" && isGameOver) return;
    if (typeof busy !== "undefined" && busy) return;
    if (typeof storyPhase !== "undefined" && storyPhase !== "combat") return;
    if (this.channelUsedThisTurn) return;
    if (state.player.hp <= 6) {
      const logEl = document.getElementById("log");
      if (logEl) logEl.innerText = "PV trop bas pour forcer le flux de Chakra !";
      return;
    }

    this.channelUsedThisTurn = true;
    state.player.hp = Math.max(1, state.player.hp - 5);
    state.player.chakra += 1;
    triggerShake("naruto-box");
    spawnFloatingText("naruto-box", "-5 PV", "damage");
    spawnFloatingText("naruto-box", "+1 Chakra", "heal");
    EventBus.emit("combat:hit", { targetBoxId: "naruto-box", amount: 5 });
    JuiceFX.popStat("chakra-display");
    AudioEngine.play("kyubi");

    const logEl = document.getElementById("log");
    if (logEl) {
      logEl.innerText = "🔥 Flux forcé : -5 PV pour gagner +1 Chakra supplémentaire ce tour !";
    }

    this.renderChannelButton();
    updateUI();
    checkPlayerDeath();
  },

  renderChannelButton() {
    const footer = document.querySelector("footer");
    if (!footer) return;
    let btn = document.getElementById("force-chakra-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "force-chakra-btn";
      btn.type = "button";
      btn.className = "menu-btn";
      btn.onclick = () => this.channelRiskChakra();
      const endBtn = document.getElementById("end-turn-btn");
      if (endBtn && endBtn.parentNode === footer) {
        footer.insertBefore(btn, endBtn);
      } else {
        footer.appendChild(btn);
      }
    }
    btn.disabled = this.channelUsedThisTurn || (typeof isGameOver !== "undefined" && isGameOver) || (typeof busy !== "undefined" && busy);
    btn.innerText = this.channelUsedThisTurn
      ? "Flux forcé utilisé ce tour"
      : "🔥 Forcer le Chakra (+1 Chakra / -5 PV)";
  }
};
