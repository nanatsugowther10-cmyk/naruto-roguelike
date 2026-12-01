// ==========================================
// SLOT D'INVOCATION / SOUTIEN TACTIQUE (BANDEAU VIDÉO + FALLBACK SPRITE)
// ==========================================
const SummonAllySystem = {
  SKIP_KEY: "naruto_skip_summon_video",
  activeAllyId: null,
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

  setAlly(allyId) {
    this.activeAllyId = allyId || null;
    this.cooldownRemaining = 0;
    this.renderSlot();
  },

  getActiveAlly() {
    if (!this.activeAllyId || typeof SUMMON_ALLIES_POOL === "undefined") return null;
    return SUMMON_ALLIES_POOL.find(a => a.id === this.activeAllyId) || null;
  },

  resetCombat() {
    this.stopBanner(false);
    this.cooldownRemaining = 0;
    this.renderSlot();
  },

  onTurnStart() {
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
      const statusPanel = narutoBox.querySelector(".status-panel");
      if (statusPanel) {
        narutoBox.insertBefore(slot, statusPanel);
      } else {
        narutoBox.appendChild(slot);
      }
    }

    slot.style.display = "flex";
    const ready = this.cooldownRemaining === 0;
    const locked = (typeof isGameOver !== "undefined" && isGameOver) || (typeof busy !== "undefined" && busy) || this.isPlayingBanner;

    slot.classList.toggle("ally-ready", ready && !locked);
    slot.classList.toggle("ally-cooldown", !ready);

    slot.innerHTML = `
      <div class="ally-avatar-wrap" id="ally-avatar-wrap" title="${ally.name} — ${ally.desc}">
        <img id="ally-slot-img" class="ally-slot-img" alt="${ally.name}">
        <span class="ally-slot-emoji" style="display:none;">${ally.icon || "🌀"}</span>
        <span class="ally-cd-badge ${ready ? "ready" : ""}">${ready ? "PRÊT" : `CD ${this.cooldownRemaining}`}</span>
      </div>
      <div class="ally-meta">
        <div class="ally-name">${ally.icon} ${ally.name}</div>
        <button type="button" class="ally-trigger-btn" id="ally-trigger-btn" ${(!ready || locked) ? "disabled" : ""}>
          ${ready ? "⚡ Invoquer" : `Recharge (${this.cooldownRemaining}t)`}
        </button>
      </div>
    `;

    const imgEl = slot.querySelector("#ally-slot-img");
    if (imgEl && typeof resolveImgSrc === "function") {
      resolveImgSrc(imgEl, ally.sprite, ally.icon);
      // resolveImgSrc looks for .card-art-placeholder; wire clean fallback for .ally-slot-emoji
      imgEl.onerror = () => {
        imgEl.style.display = "none";
        const em = slot.querySelector(".ally-slot-emoji");
        if (em) em.style.display = "flex";
      };
      imgEl.onload = () => {
        imgEl.style.display = "block";
        const em = slot.querySelector(".ally-slot-emoji");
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

    this.cooldownRemaining = ally.cooldown || 3;
    this.renderSlot();

    const executeAllyEffect = () => {
      if (typeof isGameOver !== "undefined" && isGameOver) return;
      if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("break");
      if (typeof JuiceFX !== "undefined" && JuiceFX.addTrauma) JuiceFX.addTrauma(0.35);

      if (typeof Forest !== "undefined" && Forest.active && Forest.active()) {
        Forest.ensureTarget();
      }
      if (ally.activate) {
        ally.activate(state);
      }
      const logEl = document.getElementById("log");
      if (logEl) {
        logEl.innerText = `${ally.icon} Soutien de ${ally.name} ! ${ally.desc}`;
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

    // Affiche le placeholder par défaut et bascule sur la <video> uniquement si le fichier existe et charge
    videoEl.style.display = "none";
    phEl.style.display = "flex";
    videoEl.pause();
    videoEl.removeAttribute("src");

    if (ally.videoSrc) {
      videoEl.src = ally.videoSrc;
      videoEl.onloadeddata = () => {
        if (!this.isPlayingBanner) return;
        phEl.style.display = "none";
        videoEl.style.display = "block";
        videoEl.play().catch(() => {
          videoEl.style.display = "none";
          phEl.style.display = "flex";
        });
      };
      videoEl.onended = () => this.stopBanner(true);
      videoEl.onerror = () => {
        videoEl.style.display = "none";
        phEl.style.display = "flex";
      };
    }

    banner.style.display = "flex";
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
