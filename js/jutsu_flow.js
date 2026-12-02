// ==========================================
// MÉCANIQUES TACTIQUES FUN : TRIPLE SIGNE & ACTIF SIGNATURE PAR HÉROS
// ==========================================
const JutsuFlow = {
  typesPlayedThisTurn: new Set(),
  sealTriggeredThisTurn: false,
  channelUsedThisTurn: false,
  abilityCooldown: 0,

  normalizeSignFamily(rawType) {
    if (!rawType || rawType === "curse") return null;
    if (rawType === "attaque" || rawType === "taijutsu") return "attaque";
    if (rawType === "defense") return "defense";
    if (rawType === "clone") return "clone";
    return "chakra"; // chakra, kyubi, objet, buff
  },

  resetCombat() {
    this.abilityCooldown = 0;
    this.resetTurn();
  },

  resetTurn() {
    this.typesPlayedThisTurn.clear();
    this.sealTriggeredThisTurn = false;
    this.channelUsedThisTurn = false;
    if (this.abilityCooldown > 0) {
      this.abilityCooldown = Math.max(0, this.abilityCooldown - 1);
    }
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
    if (this.typesPlayedThisTurn.size >= 3) {
      this.sealTriggeredThisTurn = true;
      this.renderSignTracker();
      const tempoSeal = typeof hasAffinitySeal === "function" && hasAffinitySeal("tempo");
      state.player.chakra += 1;
      state.player.shield += (tempoSeal ? 8 : 5);
      if (state.enemy && state.enemy.hp > 0 && !STAGES[currentStageIndex]?.forest) {
        dealDamageToEnemy(typeof hasAffinitySeal === "function" && hasAffinitySeal("tempo") ? 11 : 7);
      } else if (typeof Forest !== "undefined" && Forest.active && Forest.active() && Forest.alive().length > 0) {
        Forest.ensureTarget();
        dealDamageToEnemy(typeof hasAffinitySeal === "function" && hasAffinitySeal("tempo") ? 11 : 7);
      }
      if (typeof triggerRelicHook === "function") triggerRelicHook("onTripleSign", state);
      if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.triggerSoulChain) RoguelikeMode.triggerSoulChain("triple_sign");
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

  getActiveHero() {
    if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && typeof HEROES_POOL !== "undefined") {
      return HEROES_POOL.find(h => h.id === RoguelikeMode.selectedHeroId) || HEROES_POOL[0];
    }
    return typeof HEROES_POOL !== "undefined" ? HEROES_POOL[0] : { id: "naruto", activeAbility: { name: "Flux Forcé de Kyûbi", cost: 0, cooldown: 1 } };
  },

  channelRiskChakra() {
    if (typeof isGameOver !== "undefined" && isGameOver) return;
    if (typeof busy !== "undefined" && busy) return;
    if (typeof storyPhase !== "undefined" && storyPhase !== "combat") return;

    const hero = this.getActiveHero();
    const logEl = document.getElementById("log");

    // 1. Naruto : -5 PV -> +1 Chakra (1x/tour)
    if (hero.id === "naruto") {
      if (this.channelUsedThisTurn) return;
      if (state.player.hp <= 6) {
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
      if (logEl) logEl.innerText = "🔥 Flux forcé : -5 PV pour gagner +1 Chakra supplémentaire ce tour !";
      this.renderChannelButton();
      updateUI();
      checkPlayerDeath();
      return;
    }

    // Héros à cooldown (Lee, Tenten, Sasuke)
    if (this.abilityCooldown > 0) return;
    const cost = hero.activeAbility ? (hero.activeAbility.cost || 0) : 0;
    if (state.player.chakra < cost) {
      if (logEl) logEl.innerText = "Pas assez de Chakra pour l'actif signature !";
      return;
    }

    if (hero.id === "lee") {
      const allDeck = [...state.deck, ...state.hand, ...state.discard];
      const taijutsuCount = allDeck.filter(c => c.type === "taijutsu").length;
      const dmg = 4 + (2 * taijutsuCount);
      this.abilityCooldown = 3;
      triggerRush("naruto-box", true);
      spawnVFX("slash", "enemy-box");
      AudioEngine.play("break");
      dealDamageToEnemy(dmg, false);
      spawnFloatingText("naruto-box", `Portes : ${dmg} DMG`, "heal");
      if (logEl) logEl.innerText = `🥋 Ouverture des Portes ! ${dmg} dégâts Taijutsu (${taijutsuCount} cartes Taijutsu dans le deck) !`;
    } else if (hero.id === "tenten") {
      this.abilityCooldown = 3;
      const objPool = (typeof CARDS_POOL !== "undefined" ? CARDS_POOL : []).filter(c => c.type === "objet" && !c.isCurse);
      const basePick = objPool.length > 0 ? objPool[Math.floor(Math.random() * objPool.length)] : { id: "tenten_temp_tool", name: "Kunai Scellé", dmg: 9, type: "objet", icon: "🗡️" };
      const tempCard = {
        ...basePick,
        cost: 0,
        exhaust: true,
        temporary: true,
        desc: `[Parchemin] Coût 0 · Éphémère. ${basePick.desc || ""}`
      };
      state.hand.push(tempCard);
      AudioEngine.play("clone");
      spawnVFX("smoke", "naruto-box");
      spawnFloatingText("naruto-box", `+${tempCard.name}`, "heal");
      if (logEl) logEl.innerText = `📜 Déploiement de Parchemin : ${tempCard.name} (coût 0) ajouté en main !`;
    } else if (hero.id === "sasuke") {
      const lastDmg = (state.enemy && state.enemy.lastAttackDmg) ? state.enemy.lastAttackDmg : 8;
      state.player.chakra -= cost;
      const hasKakashiDuo = typeof SummonAllySystem !== "undefined" && SummonAllySystem.getActiveDuoSynergy && SummonAllySystem.getActiveDuoSynergy()?.id === "duo_sasuke_kakashi";
      this.abilityCooldown = hasKakashiDuo ? 2 : 3;
      const copiedCard = {
        id: "sharingan_copy",
        owner: "sasuke",
        name: `Copie Sharingan (${lastDmg})`,
        cost: 1,
        dmg: lastDmg,
        exhaust: true,
        temporary: true,
        type: "attaque",
        img: "card_copie_sharingan.png",
        icon: "👁️",
        desc: `[Sharingan] Copie la dernière attaque ennemie : inflige ${lastDmg} dégâts. Éphémère.`
      };
      state.hand.push(copiedCard);
      AudioEngine.play("break");
      spawnFloatingText("naruto-box", `Sharingan (${lastDmg})`, "heal");
      if (logEl) logEl.innerText = `👁️ Anticipation Sharingan : Copie de technique (${lastDmg} dégâts, coût 1) ajoutée en main !`;
    }

    this.renderChannelButton();
    renderHand();
    updateUI();
    if (state.enemy && state.enemy.hp <= 0) handleStageVictory();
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

    const hero = this.getActiveHero();
    const locked = (typeof isGameOver !== "undefined" && isGameOver) || (typeof busy !== "undefined" && busy);

    if (hero.id === "naruto") {
      btn.disabled = this.channelUsedThisTurn || locked;
      btn.innerText = this.channelUsedThisTurn
        ? "Flux forcé utilisé ce tour"
        : "🔥 Forcer le Chakra (+1 Chakra / -5 PV)";
    } else if (hero.id === "lee") {
      const allDeck = typeof state !== "undefined" && state.deck ? [...state.deck, ...state.hand, ...state.discard] : [];
      const dmg = 4 + 2 * allDeck.filter(c => c.type === "taijutsu").length;
      btn.disabled = this.abilityCooldown > 0 || locked;
      btn.innerText = this.abilityCooldown > 0
        ? `🥋 Portes (Recharge : ${this.abilityCooldown} tour${this.abilityCooldown > 1 ? "s" : ""})`
        : `🥋 Ouverture des Portes (${dmg} DMG · Gratuit)`;
    } else if (hero.id === "tenten") {
      btn.disabled = this.abilityCooldown > 0 || locked;
      btn.innerText = this.abilityCooldown > 0
        ? `📜 Parchemin (Recharge : ${this.abilityCooldown} tour${this.abilityCooldown > 1 ? "s" : ""})`
        : `📜 Déploiement de Parchemin (Objet 0 Chakra)`;
    } else if (hero.id === "sasuke") {
      const lastDmg = (typeof state !== "undefined" && state.enemy && state.enemy.lastAttackDmg) ? state.enemy.lastAttackDmg : 8;
      btn.disabled = this.abilityCooldown > 0 || locked;
      btn.innerText = this.abilityCooldown > 0
        ? `👁️ Sharingan (Recharge : ${this.abilityCooldown} tour${this.abilityCooldown > 1 ? "s" : ""})`
        : `👁️ Sharingan : Copier (${lastDmg} DMG · 1 Chakra)`;
    }
  }
};
