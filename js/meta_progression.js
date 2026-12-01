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
