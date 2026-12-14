// ==========================================
// ACTIF SIGNATURE PAR HÉROS (NARUTO, ROCK LEE, TENTEN, SASUKE)
// ==========================================
const JutsuFlow = {
  channelUsedThisTurn: false,
  abilityCooldown: 0,

  resetCombat() {
    this.abilityCooldown = 0;
    this.resetTurn();
  },

  resetTurn() {
    this.channelUsedThisTurn = false;
    if (this.abilityCooldown > 0) {
      this.abilityCooldown = Math.max(0, this.abilityCooldown - 1);
    }
    const oldTracker = document.getElementById("triple-sign-tracker");
    if (oldTracker) oldTracker.remove();
    this.renderChannelButton();
  },

  onCardPlayed() {
    // Triple Signe retiré : les cartes se jouent directement sans jauge de 3 familles
  },

  renderSignTracker() {
    const oldTracker = document.getElementById("triple-sign-tracker");
    if (oldTracker) oldTracker.remove();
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
      if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.recordRelicProgress) {
        RoguelikeMode.recordRelicProgress("selfDmgTaken", 5);
      }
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
      const basePick = objPool.length > 0 ? objPool[Math.floor(RunRNG.float("combat") * objPool.length)] : { id: "tenten_temp_tool", name: "Kunai Scellé", dmg: 9, type: "objet", img: "card_tenten_temp_tool.webp", icon: "🗡️" };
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
        img: "card_copie_sharingan.webp",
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
    if (typeof Forest !== "undefined" && Forest.active()) Forest.afterCard();
    else if (state.enemy && state.enemy.hp <= 0) handleStageVictory();
  },

  renderChannelButton() {
    const footer = document.querySelector("footer");
    if (!footer) return;
    let btn = document.getElementById("force-chakra-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "force-chakra-btn";
      btn.type = "button";
      btn.className = "menu-btn hud-medallion-btn";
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
    btn.classList.add("hud-medallion-btn");
    btn.dataset.hero = hero.id;

    let isDisabled = locked;
    let badgeTxt = "PRÊT";
    let labelTxt = "Actif";
    let tooltipTxt = "";
    let iconHtml = `<img class="medallion-img" src="assets/ui/ui_btn_chakra_force.png" alt="Actif" onerror="this.style.display='none'">`;

    if (hero.id === "naruto") {
      isDisabled = this.channelUsedThisTurn || locked;
      badgeTxt = this.channelUsedThisTurn ? "0/1" : "+1 C";
      labelTxt = "Flux Kyūbi";
      tooltipTxt = this.channelUsedThisTurn
        ? "Flux Forcé de Kyūbi : déjà utilisé ce tour (1×/tour)."
        : "Flux Forcé de Kyūbi (Naruto) : Sacrifie 5 PV pour gagner +1 Chakra ce tour (1×/tour).";
    } else if (hero.id === "lee") {
      const allDeck = typeof state !== "undefined" && state.deck ? [...state.deck, ...state.hand, ...state.discard] : [];
      const dmg = 4 + 2 * allDeck.filter(c => c.type === "taijutsu").length;
      isDisabled = this.abilityCooldown > 0 || locked;
      badgeTxt = this.abilityCooldown > 0 ? `${this.abilityCooldown}t` : `${dmg}`;
      labelTxt = "Portes";
      tooltipTxt = this.abilityCooldown > 0
        ? `Ouverture des Portes (Rock Lee) : recharge (${this.abilityCooldown} tour${this.abilityCooldown > 1 ? "s" : ""}).`
        : `Ouverture des Portes (Rock Lee) : attaque Taijutsu gratuite infligeant ${dmg} dégâts (CD 3t).`;
      iconHtml = `<img class="medallion-img" src="assets/ui/ui_btn_lee_gates.png" alt="Portes" onerror="this.style.display='none'">`;
    } else if (hero.id === "tenten") {
      isDisabled = this.abilityCooldown > 0 || locked;
      badgeTxt = this.abilityCooldown > 0 ? `${this.abilityCooldown}t` : "+1 Obj";
      labelTxt = "Arsenal";
      tooltipTxt = this.abilityCooldown > 0
        ? `Déploiement de Parchemin (Tenten) : recharge (${this.abilityCooldown} tour${this.abilityCooldown > 1 ? "s" : ""}).`
        : "Déploiement de Parchemin (Tenten) : crée en main 1 carte Objet éphémère à coût 0 (CD 3t).";
      iconHtml = `<img class="medallion-img" src="assets/ui/ui_btn_tenten_arsenal.png" alt="Arsenal" onerror="this.style.display='none'">`;
    } else if (hero.id === "sasuke") {
      isDisabled = this.abilityCooldown > 0 || locked;
      badgeTxt = this.abilityCooldown > 0 ? `${this.abilityCooldown}t` : "Copie";
      labelTxt = "Sharingan";
      tooltipTxt = this.abilityCooldown > 0
        ? `Anticipation Sharingan (Sasuke) : recharge (${this.abilityCooldown} tour${this.abilityCooldown > 1 ? "s" : ""}).`
        : "Anticipation Sharingan (Sasuke) : copie en main la dernière attaque ennemie sous forme de technique temporaire (CD 3t).";
      iconHtml = `<img class="medallion-img" src="assets/ui/ui_btn_sasuke_sharingan.png" alt="Sharingan" onerror="this.style.display='none'">`;
    }

    btn.disabled = isDisabled;
    btn.title = tooltipTxt;
    btn.innerHTML = `${iconHtml}<span class="medallion-label">${labelTxt}</span><span class="medallion-badge ${isDisabled ? "used" : "ready"}">${badgeTxt}</span>`;
  }
};
