// ==========================================
// MÉTA-PROGRESSION SHINOBI (BARRE D'XP DE COMPTE & DÉBLOCAGES)
// ==========================================
const ShinobiMetaXP = {
  STORAGE_KEY: "naruto_shinobi_meta_xp_v1",

  MILESTONES: [
    {
      level: 1,
      xpRequired: 0,
      title: "Genin de Konoha",
      rewardLabel: "Naruto Uzumaki (Kit de base) & Soutien Gamakichi",
      unlockHeroes: ["naruto"],
      unlockAllies: ["gamakichi"],
      unlockCardIds: []
    },
    {
      level: 2,
      xpRequired: 120,
      title: "Maîtrise du Multiclonage",
      rewardLabel: "Cartes Clones avancées (Naruto) & Soutien Shikamaru",
      unlockHeroes: [],
      unlockAllies: ["shikamaru"],
      unlockCardIds: ["assaut", "clone_explosif", "transfert_ombre"]
    },
    {
      level: 3,
      xpRequired: 280,
      title: "Flamme de la Jeunesse",
      rewardLabel: "Nouveau Héros : Rock Lee & Soutien Sakura Haruno",
      unlockHeroes: ["lee"],
      unlockAllies: ["sakura"],
      unlockCardIds: []
    },
    {
      level: 4,
      xpRequired: 500,
      title: "Arsenal & Sceau Écarlate",
      rewardLabel: "Nouveau Héros : Tenten & Cartes Kyūbi avancées (Naruto)",
      unlockHeroes: ["tenten"],
      unlockAllies: [],
      unlockCardIds: ["volonte", "manteau_renard"]
    },
    {
      level: 5,
      xpRequired: 800,
      title: "Éveil du Sharingan",
      rewardLabel: "Nouveau Héros : Sasuke Uchiwa & Soutien Kakashi Hatake",
      unlockHeroes: ["sasuke"],
      unlockAllies: ["kakashi"],
      unlockCardIds: []
    }
  ],

  loadState() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        xp: Math.max(0, Number(parsed.xp) || 0),
        // Mode test actif par défaut pour permettre de tout essayer tant que la phase de test est ouverte
        unlockAllTest: parsed.unlockAllTest !== undefined ? !!parsed.unlockAllTest : true
      };
    } catch (_) {
      return { xp: 0, unlockAllTest: true };
    }
  },

  saveState(data) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
    this.updateMenuPill();
  },

  isTestUnlockAll() {
    return this.loadState().unlockAllTest;
  },

  setTestUnlockAll(val) {
    const st = this.loadState();
    st.unlockAllTest = !!val;
    this.saveState(st);
  },

  getProgressInfo(xpOverride = null) {
    const st = this.loadState();
    const xp = xpOverride !== null ? xpOverride : st.xp;
    let current = this.MILESTONES[0];
    let next = null;

    for (let i = 0; i < this.MILESTONES.length; i++) {
      if (xp >= this.MILESTONES[i].xpRequired) {
        current = this.MILESTONES[i];
        next = this.MILESTONES[i + 1] || null;
      }
    }

    const prevReq = current.xpRequired;
    const nextReq = next ? next.xpRequired : current.xpRequired;
    const pct = next
      ? Math.min(100, Math.max(0, Math.round(((xp - prevReq) / Math.max(1, nextReq - prevReq)) * 100)))
      : 100;

    return { xp, current, next, prevReq, nextReq, pct, unlockAllTest: st.unlockAllTest };
  },

  addRunXp(earnedXp) {
    const st = this.loadState();
    const before = this.getProgressInfo(st.xp);
    st.xp += Math.max(0, Math.round(earnedXp));
    this.saveState(st);
    const after = this.getProgressInfo(st.xp);

    const newlyUnlocked = this.MILESTONES.filter(
      m => m.xpRequired > before.xp && m.xpRequired <= after.xp
    );

    return {
      earnedXp: Math.max(0, Math.round(earnedXp)),
      before,
      after,
      newlyUnlocked
    };
  },

  isHeroUnlocked(heroId) {
    const info = this.getProgressInfo();
    if (info.unlockAllTest || heroId === "naruto") return true;
    return this.MILESTONES.some(m => info.xp >= m.xpRequired && m.unlockHeroes.includes(heroId));
  },

  isAllyUnlocked(allyId) {
    const info = this.getProgressInfo();
    if (info.unlockAllTest || allyId === "gamakichi") return true;
    return this.MILESTONES.some(m => info.xp >= m.xpRequired && m.unlockAllies.includes(allyId));
  },

  isCardUnlocked(cardId) {
    const info = this.getProgressInfo();
    if (info.unlockAllTest) return true;
    const gatedMilestone = this.MILESTONES.find(m => m.unlockCardIds.includes(cardId));
    if (!gatedMilestone) return true;
    return info.xp >= gatedMilestone.xpRequired;
  },

  updateMenuPill() {
    const pill = document.getElementById("menu-meta-lvl-pill");
    if (!pill) return;
    const info = this.getProgressInfo();
    pill.innerText = `Niv. ${info.current.level}`;
  },

  openModal() {
    const modal = document.getElementById("shinobi-reputation-modal");
    if (!modal) return;
    const info = this.getProgressInfo();

    const titleEl = document.getElementById("meta-modal-title");
    const subEl = document.getElementById("meta-modal-sub");
    const fillEl = document.getElementById("meta-modal-xp-fill");
    const txtEl = document.getElementById("meta-modal-xp-txt");
    const listEl = document.getElementById("meta-milestones-list");

    if (titleEl) titleEl.innerText = `Niveau ${info.current.level} · ${info.current.title}`;
    if (subEl) {
      subEl.innerText = info.unlockAllTest
        ? "Mode Test actif : tous les héros, alliés et cartes sont temporairement débloqués (désactivable dans Options)."
        : "Termine des runs Roguelike pour faire grimper ta Réputation et débloquer de nouveaux kits.";
    }
    if (fillEl) fillEl.style.width = `${info.pct}%`;
    if (txtEl) {
      txtEl.innerText = info.next
        ? `${info.xp} / ${info.nextReq} XP (Prochain palier : Niveau ${info.next.level})`
        : `${info.xp} XP · Niveau Maximum atteint !`;
    }

    if (listEl) {
      listEl.replaceChildren();
      this.MILESTONES.forEach(m => {
        const reached = info.xp >= m.xpRequired;
        const row = document.createElement("div");
        row.className = `meta-milestone-row ${reached ? "unlocked" : "locked"}`;
        row.innerHTML = `
          <div class="meta-ms-left">
            <span class="meta-ms-lvl">${reached ? "✅" : "🔒"} Niv. ${m.level} (${m.xpRequired} XP)</span>
            <strong class="meta-ms-title">${m.title}</strong>
          </div>
          <div class="meta-ms-reward">${m.rewardLabel}</div>
        `;
        listEl.appendChild(row);
      });
    }

    modal.style.display = "flex";
  },

  closeModal() {
    const modal = document.getElementById("shinobi-reputation-modal");
    if (modal) modal.style.display = "none";
  }
};


// ==========================================
// MENU DÉVELOPPEUR CACHÉ (RACCOURCI ALT + S)
// ==========================================
const DevConsole = {
  isOpen: false,

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  },

  close() {
    this.isOpen = false;
    const modal = document.getElementById("dev-console-modal");
    if (modal) modal.style.display = "none";
  },

  open() {
    this.isOpen = true;
    let modal = document.getElementById("dev-console-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "dev-console-modal";
      modal.onclick = (e) => { if (e.target === modal) this.close(); };
      document.body.appendChild(modal);
    }

    const st = ShinobiMetaXP.loadState();
    const info = ShinobiMetaXP.getProgressInfo();
    const rlMeta = (typeof RoguelikeMode !== "undefined" && RoguelikeMode.loadMeta) ? RoguelikeMode.loadMeta() : { maxUnlockedRank: 0, bestScore: 0 };
    const inRun = typeof RoguelikeMode !== "undefined" && RoguelikeMode.active;

    modal.innerHTML = `<div class="modal-box roguelike-map-box" style="max-width:640px;width:100%;border-color:#22c55e;">
      <div class="event-badge" style="color:#4ade80;border-color:rgba(74,222,128,0.4);">Console Développeur · Raccourci Alt + S</div>
      <h2 style="color:#4ade80;">🛠️ Menu Dev &amp; Debug</h2>
      <p style="font-size:12.5px;color:#cbd5e1;">
        XP Réputation : <strong>${info.xp} XP</strong> (Niv. ${info.current.level}) ·
        Rang Max Débloqué : <strong>Rang ${rlMeta.maxUnlockedRank}</strong> ·
        Mode Test : <strong>${st.unlockAllTest ? "ON" : "OFF"}</strong>
      </p>

      <div class="rl-setup-section">
        <div class="rl-setup-label">Méta-Progression &amp; Sauvegardes</div>
        <div class="rl-setup-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));">
          <button type="button" class="rl-choice-card" id="dev-reset-all" style="border-color:#ef4444;">
            <span class="rl-choice-title" style="color:#f87171;">🗑️ Reset Progression Complète</span>
            <span class="rl-choice-desc">Remet l'XP à 0, reverrouille héros/alliés/rangs et efface la sauvegarde.</span>
          </button>
          <button type="button" class="rl-choice-card" id="dev-unlock-all" style="border-color:#22c55e;">
            <span class="rl-choice-title" style="color:#4ade80;">🔓 Tout Débloquer</span>
            <span class="rl-choice-desc">Passe à 1 000 XP (Niv. 5), débloque les 6 Rangs Ninja et active tout.</span>
          </button>
          <button type="button" class="rl-choice-card" id="dev-add-xp">
            <span class="rl-choice-title">⭐ +250 XP Réputation</span>
            <span class="rl-choice-desc">Ajoute 250 XP pour tester les paliers intermédiaires.</span>
          </button>
          <button type="button" class="rl-choice-card" id="dev-toggle-test">
            <span class="rl-choice-title">🧪 Basculer Mode Test (${st.unlockAllTest ? "Désactiver" : "Activer"})</span>
            <span class="rl-choice-desc">Active/désactive le déblocage temporaire sans toucher à l'XP.</span>
          </button>
        </div>
      </div>

      <div class="rl-setup-section">
        <div class="rl-setup-label">Outils de Run Actif ${inRun ? "(Run Roguelike en cours)" : "(Hors run)"}</div>
        <div class="rl-setup-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));">
          <button type="button" class="rl-choice-card" id="dev-add-ryo" ${inRun ? "" : "disabled"}>
            <span class="rl-choice-title">💰 +500 Ryō &amp; +50 Chance</span>
            <span class="rl-choice-desc">Teste la boutique, le bannissement et les drops rares.</span>
          </button>
          <button type="button" class="rl-choice-card" id="dev-heal-chakra" ${inRun ? "" : "disabled"}>
            <span class="rl-choice-title">💚 Soin Max &amp; +5 Chakra</span>
            <span class="rl-choice-desc">Restaure 100 % des PV et ajoute +5 Chakra ce tour.</span>
          </button>
          <button type="button" class="rl-choice-card" id="dev-win-combat" ${inRun ? "" : "disabled"}>
            <span class="rl-choice-title">⚡ Gagner le combat en cours</span>
            <span class="rl-choice-desc">Met les PV ennemis à 0 immédiatement.</span>
          </button>
          <button type="button" class="rl-choice-card" id="dev-reload">
            <span class="rl-choice-title">🔄 Recharger la page</span>
            <span class="rl-choice-desc">Applique immédiatement les changements sur le menu.</span>
          </button>
        </div>
      </div>

      <div class="rl-map-footer" style="margin-top:12px;">
        <button type="button" class="menu-btn primary-btn" style="padding:9px 22px;" id="dev-close-btn">Fermer (Alt + S)</button>
      </div>
    </div>`;

    modal.querySelector("#dev-reset-all").onclick = () => {
      try {
        localStorage.removeItem(ShinobiMetaXP.STORAGE_KEY);
        localStorage.removeItem("naruto_roguelike_meta_v1");
        localStorage.removeItem("naruto_roguelike_meta");
        if (typeof clearSave === "function") clearSave();
      } catch (_) {}
      ShinobiMetaXP.saveState({ xp: 0, unlockAllTest: false });
      if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.saveMeta) {
        RoguelikeMode.saveMeta({ maxUnlockedRank: 0, bestScore: 0 });
      }
      this.open();
    };

    modal.querySelector("#dev-unlock-all").onclick = () => {
      ShinobiMetaXP.saveState({ xp: 1000, unlockAllTest: true });
      if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.saveMeta) {
        const cur = RoguelikeMode.loadMeta();
        RoguelikeMode.saveMeta({ ...cur, maxUnlockedRank: 5 });
      }
      this.open();
    };

    modal.querySelector("#dev-add-xp").onclick = () => {
      ShinobiMetaXP.addRunXp(250);
      this.open();
    };

    modal.querySelector("#dev-toggle-test").onclick = () => {
      ShinobiMetaXP.setTestUnlockAll(!st.unlockAllTest);
      this.open();
    };

    if (inRun) {
      modal.querySelector("#dev-add-ryo").onclick = () => {
        RoguelikeMode.addRyo(500);
        RoguelikeMode.addLuck(50);
        this.open();
      };
      modal.querySelector("#dev-heal-chakra").onclick = () => {
        state.player.hp = state.player.maxHp;
        state.player.chakra += 5;
        if (typeof updateUI === "function") updateUI();
        this.open();
      };
      modal.querySelector("#dev-win-combat").onclick = () => {
        this.close();
        if (typeof Forest !== "undefined" && Forest.active && Forest.active()) {
          Forest.enemies.forEach(e => { e.hp = 0; });
          Forest.afterCard();
        } else if (state.enemy && typeof handleStageVictory === "function") {
          state.enemy.hp = 0;
          handleStageVictory();
        }
      };
    }

    modal.querySelector("#dev-reload").onclick = () => location.reload();
    modal.querySelector("#dev-close-btn").onclick = () => this.close();
    modal.style.display = "flex";
  }
};

document.addEventListener("keydown", (e) => {
  if (e.altKey && (e.key === "s" || e.key === "S" || e.code === "KeyS")) {
    e.preventDefault();
    DevConsole.toggle();
  }
});
