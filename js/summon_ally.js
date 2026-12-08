
const DUO_SYNERGIES = [
  {
    id: "duo_naruto_gamakichi",
    heroId: "naruto",
    allyId: "gamakichi",
    name: "Lien des Crapauds (Naruto × Gamakichi)",
    shortLabel: "🐸 Lien des Crapauds",
    desc: "+1 Bouclier par Clone actif à la fin de chaque tour."
  },
  {
    id: "duo_sasuke_kakashi",
    heroId: "sasuke",
    allyId: "kakashi",
    name: "Héritage du Sharingan (Sasuke × Kakashi)",
    shortLabel: "⚡ Héritage Sharingan",
    desc: "Recharge d'Anticipation Sharingan réduite à 2 tours et +2 dégâts sur tes cartes Attaque."
  },
  {
    id: "duo_lee_sakura",
    heroId: "lee",
    allyId: "sakura",
    name: "Soutien de la Jeunesse (Lee × Sakura)",
    shortLabel: "🌸 Soutien Jeunesse",
    desc: "+4 PV soignés automatiquement après chaque victoire de combat."
  },
  {
    id: "duo_tenten_shikamaru",
    heroId: "tenten",
    allyId: "shikamaru",
    name: "Stratégie & Arsenal (Tenten × Shikamaru)",
    shortLabel: "🦌 Stratégie Arsenal",
    desc: "La 1re carte Objet jouée chaque tour octroie +4 Bouclier."
  }
];

// ==========================================
// OBJETS CONSOMMABLES À USAGE UNIQUE (PARCHEMINS TACTIQUES — INSPIRÉ DES POTIONS STS)
// ==========================================
const TACTICAL_SCROLLS_POOL = [
  {
    id: "scroll_elixir_soldat",
    name: "Pilule du Soldat Concentrée",
    icon: "💊",
    price: 35,
    desc: "[Usage unique · 0 Chakra] Restaure +2 Chakra immédiatement ce tour et pioche 1 carte.",
    use() {
      state.player.chakra += 2;
      if (typeof drawCards === "function") drawCards(1);
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "+2 Chakra · +1 Carte", "heal");
    }
  },
  {
    id: "scroll_invocation_gamabunta",
    name: "Parchemin : Écrasement de Gamabunta",
    icon: "🐸",
    price: 45,
    desc: "[Usage unique · 0 Chakra] Soutien temporaire : inflige 20 dégâts perçants à la cible.",
    use() {
      if (typeof Forest !== "undefined" && Forest.active && Forest.active()) Forest.ensureTarget();
      if (typeof dealDamageToEnemy === "function") dealDamageToEnemy(20, true);
      if (typeof spawnFloatingText === "function") spawnFloatingText("enemy-box", "Gamabunta : 20 DMG !", "damage");
    }
  },
  {
    id: "scroll_baume_tsunade",
    name: "Onguent Médical de Tsunade",
    icon: "🧪",
    price: 40,
    desc: "[Usage unique · 0 Chakra] Soigne +15 PV et dissipe tous les Fléaux de ta main.",
    use() {
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + 15);
      state.hand = state.hand.filter(c => !c.isCurse);
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "+15 PV · Purifié", "heal");
    }
  },
  {
    id: "scroll_sceau_fer",
    name: "Parchemin d'Armure de Sable",
    icon: "🏜️",
    price: 35,
    desc: "[Usage unique · 0 Chakra] Octroie +16 Bouclier instantanément.",
    use() {
      state.player.shield += 16;
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "+16 🛡️", "shield");
    }
  },
  {
    id: "scroll_kage_bunshin_massif",
    name: "Rouleau Interdit : Multiclonage",
    icon: "📜",
    price: 40,
    desc: "[Usage unique · 0 Chakra] Invoque immédiatement +3 Clones actifs.",
    use() {
      state.player.clones += 3;
      if (typeof renderClones === "function") renderClones();
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "+3 Clones", "heal");
    }
  }
];

const TacticalScrollsBag = {
  maxSlots: 2,
  slots: [null, null],

  getMaxSlots() {
    if (typeof ShinobiMetaXP !== "undefined" && ShinobiMetaXP.getMaxScrollSlots) {
      return ShinobiMetaXP.getMaxScrollSlots();
    }
    return this.maxSlots || 2;
  },

  syncSlotCapacity() {
    const cap = this.getMaxSlots();
    this.maxSlots = cap;
    while (this.slots.length < cap) this.slots.push(null);
    if (this.slots.length > cap) this.slots = this.slots.slice(0, cap);
    this.render();
  },

  reset() {
    const cap = this.getMaxSlots();
    this.maxSlots = cap;
    this.slots = Array(cap).fill(null);
    this.render();
  },

  addScroll(scrollId) {
    const item = TACTICAL_SCROLLS_POOL.find(s => s.id === scrollId);
    if (!item) return false;
    const emptyIdx = this.slots.findIndex(s => s === null);
    if (emptyIdx === -1) return false;
    this.slots[emptyIdx] = { ...item };
    this.render();
    return true;
  },

  hasFreeSlot() {
    return this.slots.some(s => s === null);
  },

  useSlot(idx) {
    if (typeof isGameOver !== "undefined" && isGameOver) return;
    if (typeof busy !== "undefined" && busy) return;
    if (typeof storyPhase !== "undefined" && storyPhase !== "combat") return;
    const item = this.slots[idx];
    if (!item) return;

    this.slots[idx] = null;
    if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("kyubi");
    if (typeof JuiceFX !== "undefined" && JuiceFX.addTrauma) JuiceFX.addTrauma(0.3);
    item.use();
    const logEl = document.getElementById("log");
    if (logEl) logEl.innerText = `${item.icon} Objet utilisé : ${item.name} !`;
    this.render();
    if (typeof renderHand === "function") renderHand();
    if (typeof updateUI === "function") updateUI();
    if (typeof Forest !== "undefined" && Forest.active && Forest.active() && Forest.afterCard) {
      Forest.afterCard();
    } else if (state.enemy && state.enemy.hp <= 0 && typeof handleStageVictory === "function") {
      handleStageVictory();
    }
  },

  render() {
    const topCenter = document.getElementById("top-bar-center");
    if (!topCenter) return;
    let bar = document.getElementById("tactical-scrolls-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "tactical-scrolls-bar";
      topCenter.appendChild(bar);
    }
    const isRL = typeof RoguelikeMode !== "undefined" && RoguelikeMode.active;
    bar.style.display = isRL ? "inline-flex" : "none";
    if (!isRL) return;

    const inCombat = typeof storyPhase !== "undefined" && storyPhase === "combat" && !isGameOver && !busy;
    bar.innerHTML = this.slots.map((item, i) => {
      if (!item) {
        return `<span class="tactical-scroll-slot empty" title="Emplacement de Parchemin Tactique vide (${this.getMaxSlots()} max)">📜 Vide</span>`;
      }
      return `<button type="button" class="tactical-scroll-slot filled" data-slot="${i}" ${inCombat ? "" : "disabled"} title="${item.name} : ${item.desc}">${item.icon} ${item.name.split(" ")[0]}</button>`;
    }).join("");

    bar.querySelectorAll(".tactical-scroll-slot.filled").forEach(btn => {
      btn.onclick = () => this.useSlot(Number(btn.dataset.slot));
    });
  }
};

// ==========================================
// SLOT D'INVOCATION / SOUTIEN TACTIQUE (BANDEAU VIDÉO + FALLBACK SPRITE)
// ==========================================
const SummonAllySystem = {
  SKIP_KEY: "naruto_skip_summon_video",
  EVOLVE_THRESHOLD: 3,
  activeAllyId: null,
  allyUsesInRun: {},
  cooldownRemaining: 0,
  isPlayingBanner: false,
  _bannerTimer: null,
  _keyHandler: null,
  _finishCallback: null,

  getSkipVideoSetting() {
    try {
      return localStorage.getItem(this.SKIP_KEY) === "1";
    } catch (_) {
      return false;
    }
  },

  setSkipVideoSetting(val) {
    try {
      localStorage.setItem(this.SKIP_KEY, val ? "1" : "0");
    } catch (_) {}
  },

  getActiveDuoSynergy() {
    if (!this.activeAllyId) return null;
    const heroId = (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.selectedHeroId)
      ? RoguelikeMode.selectedHeroId
      : "naruto";
    return DUO_SYNERGIES.find(d => d.heroId === heroId && d.allyId === this.activeAllyId) || null;
  },

  showDuoDiscoveryBanner(duo) {
    if (!duo) return;
    if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("break");
    let toast = document.getElementById("duo-discovery-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "duo-discovery-toast";
      document.body.appendChild(toast);
    }
    toast.innerHTML = `
      <div class="duo-toast-badge">✨ SYNERGIE DUO SECRÈTE ACTIVÉE !</div>
      <div class="duo-toast-title">${duo.name}</div>
      <div class="duo-toast-desc">${duo.desc}</div>
    `;
    toast.classList.add("visible");
    clearTimeout(this._duoToastTimer);
    this._duoToastTimer = setTimeout(() => {
      toast.classList.remove("visible");
    }, 5500);
  },

  resetRun() {
    this.allyUsesInRun = {};
    this.setAlly(null, false);
  },

  getAllyUses(allyId = null) {
    const id = allyId || this.activeAllyId;
    if (!id) return 0;
    return this.allyUsesInRun[id] || 0;
  },

  getAllyRank(allyId = null) {
    return this.getAllyUses(allyId) >= this.EVOLVE_THRESHOLD ? 2 : 1;
  },

  showAllyAwakeningBanner(ally) {
    if (!ally) return;
    if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("break");
    if (typeof JuiceFX !== "undefined" && JuiceFX.addTrauma) JuiceFX.addTrauma(0.45);
    let toast = document.getElementById("duo-discovery-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "duo-discovery-toast";
      document.body.appendChild(toast);
    }
    toast.innerHTML = `
      <div class="duo-toast-badge">★ ÉVEIL DE COMPAGNON · RANG II !</div>
      <div class="duo-toast-title">${ally.icon} ${ally.evolvedName || `${ally.name} II`}</div>
      <div class="duo-toast-desc">${ally.evolvedDesc || ally.desc}</div>
    `;
    toast.classList.add("visible");
    clearTimeout(this._duoToastTimer);
    this._duoToastTimer = setTimeout(() => {
      toast.classList.remove("visible");
    }, 5500);
  },

  setAlly(allyId, notifyDuo = true) {
    const prevId = this.activeAllyId;
    this.activeAllyId = allyId || null;
    this.cooldownRemaining = 0;
    this._lastTurnTick = null;
    this.renderSlot();
    if (notifyDuo && this.activeAllyId && this.activeAllyId !== prevId) {
      const duo = this.getActiveDuoSynergy();
      if (duo) this.showDuoDiscoveryBanner(duo);
    }
  },

  recruitWithConfirm(newAllyId, onConfirmed) {
    const newAlly = (typeof SUMMON_ALLIES_POOL !== "undefined" ? SUMMON_ALLIES_POOL : []).find(a => a.id === newAllyId);
    if (!newAlly) return;
    const curAlly = this.getActiveAlly();

    const applyRecruit = () => {
      this.setAlly(newAllyId, true);
      if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active) {
        RoguelikeMode.selectedAllyId = newAllyId;
      }
      if (typeof onConfirmed === "function") onConfirmed(newAlly);
    };

    if (!curAlly || curAlly.id === newAllyId) {
      applyRecruit();
      return;
    }

    let modal = document.getElementById("ally-replace-confirm-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "ally-replace-confirm-modal";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:520px;width:100%;border-color:#f59e0b;">
      <div class="event-badge" style="color:#fbbf24;border-color:rgba(251,191,36,0.45);">⚠️ Emplacement de Soutien Occupé</div>
      <h2>Remplacer ton compagnon actif ?</h2>
      <p style="line-height:1.55;">
        Tu es déjà accompagné par <strong>${curAlly.icon} ${curAlly.name}</strong>.<br>
        Si tu recrutes <strong>${newAlly.icon} ${newAlly.name}</strong>, tu vas <strong>perdre ${curAlly.name}</strong> (ainsi que son bonus de Duo éventuel) pour le reste du run.
      </p>
      <div class="rl-map-footer" style="gap:10px;margin-top:16px;">
        <button type="button" class="menu-btn menu-btn-back" id="ally-replace-cancel">Garder ${curAlly.name}</button>
        <button type="button" class="menu-btn primary-btn" style="padding:10px 20px;" id="ally-replace-ok">Remplacer par ${newAlly.name}</button>
      </div>
    </div>`;

    modal.querySelector("#ally-replace-cancel").onclick = () => {
      modal.style.display = "none";
    };
    modal.querySelector("#ally-replace-ok").onclick = () => {
      modal.style.display = "none";
      applyRecruit();
    };
    modal.style.display = "flex";
  },

  getActiveAlly() {
    if (!this.activeAllyId || typeof SUMMON_ALLIES_POOL === "undefined") return null;
    return SUMMON_ALLIES_POOL.find(a => a.id === this.activeAllyId) || null;
  },

  resetCombat() {
    this.stopBanner(false);
    this.cooldownRemaining = 0;
    this._lastTurnTick = null;
    this.renderSlot();
  },

  onTurnStart() {
    const turnMarker = (typeof state !== "undefined" && state.enemy) ? `${currentStageIndex}_${state.enemy.turnCount}` : null;
    if (turnMarker && this._lastTurnTick === turnMarker) {
      this.renderSlot();
      return;
    }
    if (turnMarker) this._lastTurnTick = turnMarker;
    if (this.cooldownRemaining > 0) {
      this.cooldownRemaining = Math.max(0, this.cooldownRemaining - 1);
    }
    this.renderSlot();
  },

  renderSlot() {
    const narutoBox = document.getElementById("naruto-box");
    if (!narutoBox) return;

    let slot = document.getElementById("ally-support-slot");
    const ally = this.getActiveAlly();

    if (!ally) {
      if (slot) slot.style.display = "none";
      return;
    }

    if (!slot) {
      slot = document.createElement("div");
      slot.id = "ally-support-slot";
      const spriteContainer = narutoBox.querySelector(".sprite-container");
      if (spriteContainer) {
        spriteContainer.appendChild(slot);
      } else {
        narutoBox.appendChild(slot);
      }
    }

    slot.style.display = "flex";
    const ready = this.cooldownRemaining === 0;
    const locked = (typeof isGameOver !== "undefined" && isGameOver) || (typeof busy !== "undefined" && busy) || this.isPlayingBanner;

    const rank = this.getAllyRank(ally.id);
    const uses = this.getAllyUses(ally.id);
    const displayName = rank === 2 ? (ally.evolvedName || `${ally.name} II`) : ally.name;
    const displayDesc = rank === 2 ? (ally.evolvedDesc || ally.desc) : `${ally.desc} (Éveil Rang II après ${this.EVOLVE_THRESHOLD} invocations : ${uses}/${this.EVOLVE_THRESHOLD})`;

    slot.classList.toggle("ally-ready", ready && !locked);
    slot.classList.toggle("ally-cooldown", !ready);
    slot.classList.toggle("ally-rank2", rank === 2);

    slot.innerHTML = `
      <div class="ally-sidekick-stage" title="${displayName} — ${displayDesc}">
        <img id="ally-slot-img" class="ally-sidekick-sprite" alt="${displayName}">
        <span class="ally-sidekick-emoji" style="display:none;">${ally.icon || "🌀"}</span>
        <span class="ally-rank-badge ${rank === 2 ? "rank2" : ""}" title="${rank === 2 ? "Compagnon Éveillé (Rang II)" : `Invocations : ${uses}/${this.EVOLVE_THRESHOLD} avant Éveil Rang II`}">${rank === 2 ? "★ II" : `${uses}/${this.EVOLVE_THRESHOLD}`}</span>
        <span class="ally-cd-badge ${ready ? "ready" : ""}">${ready ? "PRÊT" : `CD ${this.cooldownRemaining}`}</span>
      </div>
      <button type="button" class="ally-trigger-btn" id="ally-trigger-btn" title="${displayDesc}" ${(!ready || locked) ? "disabled" : ""}>
        ${ready ? `${rank === 2 ? "★" : "⚡"} ${ally.name.split(" ")[0]}` : `⏳ ${this.cooldownRemaining}t`}
      </button>
      ${this.getActiveDuoSynergy() ? `<div class="ally-duo-badge" title="${this.getActiveDuoSynergy().name} : ${this.getActiveDuoSynergy().desc}">${this.getActiveDuoSynergy().shortLabel}</div>` : ""}
    `;

    const imgEl = slot.querySelector("#ally-slot-img");
    if (imgEl && typeof resolveImgSrc === "function") {
      resolveImgSrc(imgEl, ally.sprite, ally.icon);
      imgEl.onerror = () => {
        imgEl.style.display = "none";
        const em = slot.querySelector(".ally-sidekick-emoji");
        if (em) em.style.display = "flex";
      };
      imgEl.onload = () => {
        imgEl.style.display = "block";
        const em = slot.querySelector(".ally-sidekick-emoji");
        if (em) em.style.display = "none";
      };
    }

    const btn = slot.querySelector("#ally-trigger-btn");
    if (btn) {
      btn.onclick = () => this.triggerAlly();
    }
  },

  triggerAlly() {
    if (typeof isGameOver !== "undefined" && isGameOver) return;
    if (typeof busy !== "undefined" && busy) return;
    if (typeof storyPhase !== "undefined" && storyPhase !== "combat") return;
    if (this.isPlayingBanner) return;

    const ally = this.getActiveAlly();
    if (!ally || this.cooldownRemaining > 0) return;

    const rankBefore = this.getAllyRank(ally.id);
    const activeCd = (rankBefore === 2 && ally.evolvedCooldown) ? ally.evolvedCooldown : (ally.cooldown || 3);
    this.cooldownRemaining = activeCd;
    this.renderSlot();

    const executeAllyEffect = () => {
      if (typeof isGameOver !== "undefined" && isGameOver) return;
      if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("break");
      if (typeof JuiceFX !== "undefined" && JuiceFX.addTrauma) JuiceFX.addTrauma(0.35);

      if (typeof Forest !== "undefined" && Forest.active && Forest.active()) {
        Forest.ensureTarget();
      }
      if (rankBefore === 2 && ally.activateEvolved) {
        ally.activateEvolved(state);
      } else if (ally.activate) {
        ally.activate(state);
      }

      const prevUses = this.allyUsesInRun[ally.id] || 0;
      this.allyUsesInRun[ally.id] = prevUses + 1;
      const justAwakened = prevUses < this.EVOLVE_THRESHOLD && this.allyUsesInRun[ally.id] >= this.EVOLVE_THRESHOLD;
      if (justAwakened) {
        if (ally.evolvedCooldown && this.cooldownRemaining > ally.evolvedCooldown) {
          this.cooldownRemaining = ally.evolvedCooldown;
        }
        this.showAllyAwakeningBanner(ally);
      }

      if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.triggerSoulChain) {
        RoguelikeMode.triggerSoulChain("ally_summon");
      }
      const logEl = document.getElementById("log");
      if (logEl) {
        const labelName = rankBefore === 2 ? (ally.evolvedName || `${ally.name} II`) : ally.name;
        const labelDesc = rankBefore === 2 ? (ally.evolvedDesc || ally.desc) : ally.desc;
        logEl.innerText = `${ally.icon} Soutien de ${labelName} ! ${labelDesc}`;
      }
      this.renderSlot();
      if (typeof renderHand === "function") renderHand();
      if (typeof updateUI === "function") updateUI();
      if (typeof Forest !== "undefined" && Forest.active && Forest.active() && Forest.afterCard) {
        Forest.afterCard();
      } else if (state.enemy && state.enemy.hp <= 0 && typeof handleStageVictory === "function") {
        handleStageVictory();
      }
    };

    if (this.getSkipVideoSetting()) {
      this.playSpriteFallback(ally, executeAllyEffect);
    } else {
      this.playVideoBanner(ally, () => {
        this.playSpriteFallback(ally, executeAllyEffect);
      });
    }
  },

  playVideoBanner(ally, onDone) {
    const banner = document.getElementById("summon-video-banner");
    const videoEl = document.getElementById("summon-banner-video");
    const phEl = document.getElementById("summon-banner-placeholder");
    if (!banner || !videoEl || !phEl) {
      if (onDone) onDone();
      return;
    }

    this.isPlayingBanner = true;
    this._finishCallback = onDone;
    this.renderSlot();

    const phIcon = document.getElementById("summon-ph-icon");
    const phName = document.getElementById("summon-ph-name");
    const phSub = document.getElementById("summon-ph-sub");
    if (phIcon) phIcon.innerText = ally.icon || "🌀";
    if (phName) phName.innerText = `${ally.name} · ${ally.role}`;
    if (phSub) phSub.innerText = `Placeholder vidéo (${ally.videoSrc}) · Prêt pour ton rendu IA`;

    // Affiche le placeholder par défaut et bascule sur la <video> dès que les images sont prêtes
    videoEl.style.display = "none";
    phEl.style.display = "flex";
    videoEl.pause();
    videoEl.muted = true;
    videoEl.defaultMuted = true;
    videoEl.playsInline = true;
    videoEl.preload = "auto";
    videoEl.currentTime = 0;

    banner.style.display = "flex";

    if (ally.videoSrc) {
      let started = false;
      const startVideoPlayback = () => {
        if (!this.isPlayingBanner || started) return;
        started = true;
        if (this._bannerTimer) {
          clearTimeout(this._bannerTimer);
          this._bannerTimer = null;
        }
        phEl.style.display = "none";
        videoEl.style.display = "block";
        const sfxGain = (typeof AudioEngine !== "undefined" && AudioEngine.perceptualGain)
          ? AudioEngine.perceptualGain(AudioEngine.settings.master) * AudioEngine.perceptualGain(AudioEngine.settings.sfx)
          : 0.7;
        videoEl.muted = sfxGain <= 0.01;
        videoEl.volume = Math.min(1, Math.max(0, sfxGain));
        if (typeof AudioEngine !== "undefined" && AudioEngine.duckMusic) {
          AudioEngine.duckMusic(6500, 0.2);
        }
        videoEl.playbackRate = (typeof isFastCombatEnabled === "function" && isFastCombatEnabled()) ? 1.9 : 1.45;
        const p = videoEl.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            videoEl.muted = true;
            videoEl.play().catch(() => {
              started = false;
              videoEl.style.display = "none";
              phEl.style.display = "flex";
            });
          });
        }
        this._bannerTimer = setTimeout(() => {
          this.stopBanner(true);
        }, 9000);
      };

      videoEl.onloadeddata = startVideoPlayback;
      videoEl.oncanplay = startVideoPlayback;
      videoEl.onended = () => this.stopBanner(true);
      videoEl.onerror = () => {
        videoEl.style.display = "none";
        phEl.style.display = "flex";
      };
      videoEl.src = ally.videoSrc;
      videoEl.load();
    }
    banner.onclick = () => this.stopBanner(true);

    this._keyHandler = (e) => {
      if (e.code === "Space" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        this.stopBanner(true);
      }
    };
    window.addEventListener("keydown", this._keyHandler, true);

    // Fin automatique du placeholder après 2.4s si aucune vidéo longue n'est en cours
    this._bannerTimer = setTimeout(() => {
      this.stopBanner(true);
    }, 2400);
  },

  stopBanner(runCallback = true) {
    if (this._bannerTimer) {
      clearTimeout(this._bannerTimer);
      this._bannerTimer = null;
    }
    if (this._keyHandler) {
      window.removeEventListener("keydown", this._keyHandler, true);
      this._keyHandler = null;
    }
    const banner = document.getElementById("summon-video-banner");
    const videoEl = document.getElementById("summon-banner-video");
    if (videoEl) {
      videoEl.pause();
      videoEl.onloadeddata = null;
      videoEl.onended = null;
      videoEl.onerror = null;
    }
    if (banner) {
      banner.style.display = "none";
      banner.onclick = null;
    }

    const wasPlaying = this.isPlayingBanner;
    this.isPlayingBanner = false;
    this.renderSlot();

    const cb = this._finishCallback;
    this._finishCallback = null;
    if (wasPlaying && runCallback && typeof cb === "function") {
      cb();
    }
  },

  playSpriteFallback(ally, onImpact) {
    const combatZone = document.getElementById("combat-zone");
    const narutoBox = document.getElementById("naruto-box");
    const enemyBox = document.getElementById("enemy-box");

    if (!combatZone || !narutoBox || !enemyBox) {
      if (onImpact) onImpact();
      return;
    }

    // Crée un sprite/jeton transitoire de l'allié qui fonce vers l'ennemi
    const runner = document.createElement("div");
    runner.className = "ally-rush-phantom";
    runner.innerHTML = `<img src="assets/characters/${ally.sprite}" alt="${ally.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"><span class="ally-rush-emoji" style="display:none;">${ally.icon}</span>`;
    combatZone.appendChild(runner);

    if (typeof spawnVFX === "function") spawnVFX("smoke", "naruto-box");
    if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("clone");

    requestAnimationFrame(() => {
      runner.classList.add("lunge");
    });

    setTimeout(() => {
      if (typeof spawnVFX === "function") spawnVFX("slash", "enemy-box");
      if (onImpact) onImpact();
    }, 240);

    setTimeout(() => {
      if (runner.parentNode) runner.remove();
    }, 520);
  }
};
