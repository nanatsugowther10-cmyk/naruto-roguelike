// ==========================================
// MÉTA-PROGRESSION SHINOBI · BOUTIQUE DU VILLAGE (POINTS DE MÉRITE)
// ==========================================
const ShinobiMetaXP = {
  STORAGE_KEY: "naruto_shinobi_meta_xp_v1",
  activeTab: "all",

  // Catalogue libre (14 déblocages · 2 710 Points de Mérite au total)
  SHOP_ITEMS: [
    // --- HÉROS (Naruto gratuit de base) ---
    {
      id: "hero_lee",
      category: "heroes",
      icon: "🥋",
      title: "Rock Lee",
      cost: 150,
      desc: "Débloque le héros Rock Lee (68 PV · Ouverture des Portes & deck Taijutsu/Postures).",
      unlockHeroes: ["lee"]
    },
    {
      id: "hero_tenten",
      category: "heroes",
      icon: "📜",
      title: "Tenten",
      cost: 250,
      desc: "Débloque l'héroïne Tenten (58 PV · Arsenal d'Objets, AoE & synergie Éphémère).",
      unlockHeroes: ["tenten"]
    },
    {
      id: "hero_sasuke",
      category: "heroes",
      icon: "👁️",
      title: "Sasuke Uchiwa",
      cost: 400,
      desc: "Débloque le héros Sasuke Uchiwa (60 PV · Réaction Katon × Raiton Orage Kirin & Sharingan).",
      unlockHeroes: ["sasuke"]
    },

    // --- COMPAGNONS (Gamakichi gratuit de base) ---
    {
      id: "ally_shikamaru",
      category: "allies",
      icon: "🦌",
      title: "Compagnon : Shikamaru Nara",
      cost: 120,
      desc: "CD 3t : +10 Bouclier, pioche 1 carte, 6 DMG (Rang II : +12 🛡️, +2 Cartes, 8 DMG).",
      unlockAllies: ["shikamaru"]
    },
    {
      id: "ally_sakura",
      category: "allies",
      icon: "🌸",
      title: "Compagnon : Sakura Haruno",
      cost: 180,
      desc: "CD 3t : +8 PV, dissipe 1 Fléau, 8 DMG (Rang II : +12 PV, purifie tout, +6 🛡️, 10 DMG).",
      unlockAllies: ["sakura"]
    },
    {
      id: "ally_kakashi",
      category: "allies",
      icon: "⚡",
      title: "Compagnon : Kakashi Hatake",
      cost: 280,
      desc: "CD 4t : Raikiri 16 DMG perçants + 1 Chakra (Rang II : CD 3t, 20 DMG perçants).",
      unlockAllies: ["kakashi"]
    },

    // --- PACKS DE CARTES AVANCÉES ---
    {
      id: "pack_clones",
      category: "packs",
      icon: "👥",
      title: "Pack Clones Avancés (Naruto)",
      cost: 100,
      desc: "Ajoute aux récompenses : Assaut Massif, Clone Piégé et Transfert d'Expérience.",
      unlockCardIds: ["assaut", "clone_explosif", "transfert_ombre"]
    },
    {
      id: "pack_kyubi",
      category: "packs",
      icon: "🦊",
      title: "Pack Sceau de Kyūbi (Naruto)",
      cost: 160,
      desc: "Ajoute aux récompenses : Volonté du Feu et Manteau du Démon.",
      unlockCardIds: ["volonte", "manteau_renard"]
    },
    {
      id: "pack_lee_gates",
      category: "packs",
      icon: "🔥",
      title: "Pack Portes Célestes (Lee)",
      cost: 160,
      desc: "Ajoute aux récompenses : Porte de la Vie, Porte de la Douleur, Lotus Verso et Paon Matinal.",
      unlockCardIds: ["lee_porte_vie", "lee_porte_douleur", "lee_lotus_verso", "lee_paon_matinal"]
    },
    {
      id: "pack_tenten_arsenal",
      category: "packs",
      icon: "🗡️",
      title: "Pack Arsenal Ultime (Tenten)",
      cost: 160,
      desc: "Ajoute aux récompenses : Pluie des Mille Lames, Invocation d'Artillerie, Dragons Jumeaux et Trésor des Six Chemins.",
      unlockCardIds: ["tenten_barrage", "tenten_artillerie", "tenten_dragon_lames", "tenten_six_chemins"]
    },
    {
      id: "pack_sasuke_raiton",
      category: "packs",
      icon: "🌩️",
      title: "Pack Raiton & Dragon (Sasuke)",
      cost: 200,
      desc: "Ajoute aux récompenses : Chidori, Chidori Nagashi, Katon Feu du Dragon et Anticipation Parfaite.",
      unlockCardIds: ["sasuke_chidori", "sasuke_chidori_nagashi", "sasuke_flamme_dragon", "sasuke_anticipation"]
    },

    // --- RELIQUES DE DÉPART (Bandeau de Konoha gratuit de base) ---
    {
      id: "srelic_rouleau",
      category: "relics",
      icon: "📜",
      title: "Relique : Rouleau du 1er Hokage",
      cost: 70,
      desc: "Débloque en relique de départ : +1 Chakra au Tour 1 de chaque combat.",
      unlockStarterRelicId: "rouleau"
    },
    {
      id: "srelic_gourde",
      category: "relics",
      icon: "🗡️",
      title: "Relique : Poche de Shurikens Lestée",
      cost: 80,
      desc: "Débloque en relique de départ : tes Clones gagnent +2 DMG (max +6) quand tu subis des dégâts.",
      unlockStarterRelicId: "gourde"
    },
    {
      id: "srelic_ramen",
      category: "relics",
      icon: "🍜",
      title: "Relique : Bol de Ramen Ichiraku",
      cost: 60,
      desc: "Débloque en relique de départ : récupère +6 PV après chaque combat d'Élite ou de Boss.",
      unlockStarterRelicId: "relic_ramen"
    },
    {
      id: "srelic_fumigene",
      category: "relics",
      icon: "💨",
      title: "Relique : Fumigène Tactique",
      cost: 90,
      desc: "Débloque en relique de départ : +6 Bouclier au Tour 1 et +1 carte piochée au Tour 1.",
      unlockStarterRelicId: "relic_fumigene"
    },
    {
      id: "srelic_clochette",
      category: "relics",
      icon: "🔔",
      title: "Relique : Clochette de Concentration",
      cost: 100,
      desc: "Débloque en relique de départ : réduit de 1 le coût des cartes retenues en main.",
      unlockStarterRelicId: "relic_clochette"
    },
    {
      id: "srelic_bandeau_raye",
      category: "relics",
      icon: "🩸",
      title: "Relique : Bandeau Rayé d'Itachi",
      cost: 120,
      desc: "Débloque en relique de départ : +1 dégâts sur tous tes Clones en fin de tour.",
      unlockStarterRelicId: "relic_bandeau_raye"
    },
    {
      id: "srelic_parchemin_elements",
      category: "relics",
      icon: "🌀",
      title: "Relique : Parchemin des Cinq Éléments",
      cost: 130,
      desc: "Débloque en relique de départ : +2 dégâts sur tes techniques élémentaires et attaques.",
      unlockStarterRelicId: "relic_parchemin_elements"
    },
    {
      id: "srelic_griffe_kyubi",
      category: "relics",
      icon: "🦊",
      title: "Relique : Griffe du Renard à Neuf Queues",
      cost: 140,
      desc: "Débloque en relique de départ : +3 dégâts lorsque tes PV sont à 50% ou moins.",
      unlockStarterRelicId: "relic_griffe_kyubi"
    },

    // --- CONTENU ROGUELIKE ---
    {
      id: "rl_blessed_curses",
      category: "roguelike",
      icon: "🎭",
      title: "Pack Reliques « Malédiction Bénie »",
      cost: 220,
      desc: "Débloque les 4 reliques à haut risque (Masque ANBU, Marque Maudite, Kunai de Minato, Éventail de Madara).",
      unlockFeature: "blessed_curses"
    },
    {
      id: "rl_seal_senpo",
      category: "roguelike",
      icon: "🧭",
      title: "Sceau de l'Initiative (Senpō · Tour 1)",
      cost: 180,
      desc: "Débloque la gravure Senpō dans l'Atelier de Fūinjutsu (ta technique gravée démarre toujours en main au Tour 1).",
      unlockSealIds: ["seal_senpo"]
    },
    {
      id: "rl_scroll_slot3",
      category: "roguelike",
      icon: "🎒",
      title: "3e Emplacement de Parchemin Tactique",
      cost: 350,
      desc: "Augmente définitivement ta sacoche de Parchemins Tactiques de 2 à 3 emplacements en mode Roguelike.",
      unlockFeature: "scroll_slot_3"
    }
  ],

  // Anciens paliers conservés uniquement pour la migration rétrocompatible des sauvegardes XP v1
  LEGACY_MIGRATION_MAP: [
    { xpRequired: 120, grantIds: ["ally_shikamaru", "pack_clones"] },
    { xpRequired: 280, grantIds: ["hero_lee", "ally_sakura"] },
    { xpRequired: 500, grantIds: ["hero_tenten", "pack_kyubi"] },
    { xpRequired: 800, grantIds: ["hero_sasuke", "ally_kakashi"] }
  ],

  loadState() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      let meritPoints = Math.max(0, Number(parsed.meritPoints) || 0);
      let totalMeritEarned = Math.max(0, Number(parsed.totalMeritEarned) || 0);
      let purchasedIds = Array.isArray(parsed.purchasedIds) ? [...new Set(parsed.purchasedIds)] : [];
      let migrated = !!parsed.migratedToMeritShop;
      const legacyXp = Math.max(0, Number(parsed.xp) || 0);
      const unlockAllTest = parsed.unlockAllTest !== undefined ? !!parsed.unlockAllTest : false;

      // Migration douce d'une ancienne sauvegarde XP -> Points de Mérite sans perdre aucun déblocage acquis
      if (!migrated && legacyXp > 0) {
        this.LEGACY_MIGRATION_MAP.forEach(m => {
          if (legacyXp >= m.xpRequired) {
            m.grantIds.forEach(id => {
              if (!purchasedIds.includes(id)) purchasedIds.push(id);
            });
          }
        });
        // Crédite un pécule de conversion proportionnel à l'ancien XP pour pouvoir tester tout de suite la Boutique
        const convertedPts = Math.min(900, Math.round(legacyXp * 0.45));
        meritPoints += convertedPts;
        totalMeritEarned = Math.max(totalMeritEarned, legacyXp);
        migrated = true;
        const migratedState = {
          xp: totalMeritEarned,
          meritPoints,
          totalMeritEarned,
          purchasedIds,
          migratedToMeritShop: true,
          unlockAllTest
        };
        try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(migratedState)); } catch (_) {}
        return migratedState;
      }

      return {
        xp: totalMeritEarned,
        meritPoints,
        totalMeritEarned,
        purchasedIds,
        migratedToMeritShop: true,
        unlockAllTest
      };
    } catch (_) {
      return {
        xp: 0,
        meritPoints: 0,
        totalMeritEarned: 0,
        purchasedIds: [],
        migratedToMeritShop: true,
        unlockAllTest: false
      };
    }
  },

  saveState(data) {
    const clean = {
      xp: Math.max(0, Number(data.totalMeritEarned ?? data.xp) || 0),
      meritPoints: Math.max(0, Number(data.meritPoints) || 0),
      totalMeritEarned: Math.max(0, Number(data.totalMeritEarned ?? data.xp) || 0),
      purchasedIds: Array.isArray(data.purchasedIds) ? [...new Set(data.purchasedIds)] : [],
      migratedToMeritShop: true,
      unlockAllTest: !!data.unlockAllTest
    };
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(clean));
    } catch (_) {}
    this.updateMenuPill();
    if (typeof TacticalScrollsBag !== "undefined" && TacticalScrollsBag.syncSlotCapacity) {
      TacticalScrollsBag.syncSlotCapacity();
    }
  },

  isTestUnlockAll() {
    return this.loadState().unlockAllTest;
  },

  setTestUnlockAll(val) {
    const st = this.loadState();
    st.unlockAllTest = !!val;
    this.saveState(st);
  },

  hasPurchased(itemId) {
    const st = this.loadState();
    return st.unlockAllTest || st.purchasedIds.includes(itemId);
  },

  getAffordableItems(meritOverride = null) {
    const st = this.loadState();
    const pts = meritOverride !== null ? meritOverride : st.meritPoints;
    return this.SHOP_ITEMS.filter(item => !st.purchasedIds.includes(item.id) && pts >= item.cost);
  },

  getProgressInfo() {
    const st = this.loadState();
    const ownedCount = st.purchasedIds.length;
    const totalCount = this.SHOP_ITEMS.length;
    const pct = totalCount > 0 ? Math.round((ownedCount / totalCount) * 100) : 100;
    const rankLabel = ownedCount >= totalCount
      ? "Hokage Légendaire"
      : ownedCount >= 10
        ? "Maître Sannin"
        : ownedCount >= 6
          ? "Jōnin d'Élite"
          : ownedCount >= 3
            ? "Chūnin Confirmé"
            : "Genin de Konoha";
    return {
      xp: st.totalMeritEarned,
      meritPoints: st.meritPoints,
      totalMeritEarned: st.totalMeritEarned,
      purchasedIds: st.purchasedIds,
      ownedCount,
      totalCount,
      pct,
      rankLabel,
      unlockAllTest: st.unlockAllTest,
      affordableCount: this.getAffordableItems(st.meritPoints).length,
      // Champs rétrocompatibles
      current: { level: Math.min(5, 1 + Math.floor(ownedCount / 3)), title: rankLabel },
      next: ownedCount < totalCount ? { level: Math.min(5, 2 + Math.floor(ownedCount / 3)) } : null
    };
  },

  // Formule transparente de Points de Mérite :
  // (Étages × 12 + Élites × 25 + Boss × 80) × Multiplicateur de Rang Ninja (×1,0 à ×2,0)
  calculateRunMerit({ floorsCleared = 0, elitesDefeated = 0, victory = false, scoreMult = 1.0 } = {}) {
    const fl = Math.max(0, Number(floorsCleared) || 0);
    const el = Math.max(0, Number(elitesDefeated) || 0);
    const mult = Math.max(1.0, Number(scoreMult) || 1.0);
    const floorsPts = fl * 12;
    const elitesPts = el * 25;
    const bossPts = victory ? 80 : 0;
    const baseTotal = floorsPts + elitesPts + bossPts;
    const earned = Math.max(20, Math.round(baseTotal * mult));
    return { floorsCleared: fl, elitesDefeated: el, victory: !!victory, floorsPts, elitesPts, bossPts, baseTotal, mult, earned };
  },

  addRunMerit(earnedMerit, breakdown = null) {
    const st = this.loadState();
    const gain = Math.max(0, Math.round(earnedMerit));
    const beforePts = st.meritPoints;
    st.meritPoints += gain;
    st.totalMeritEarned += gain;
    this.saveState(st);
    const afterInfo = this.getProgressInfo();
    return {
      earnedMerit: gain,
      beforePts,
      afterPts: st.meritPoints,
      breakdown,
      after: afterInfo,
      affordableItems: this.getAffordableItems(st.meritPoints)
    };
  },

  // Alias rétrocompatible (pour anciens appels éventuels)
  addRunXp(earnedXp) {
    const res = this.addRunMerit(earnedXp);
    return {
      earnedXp: res.earnedMerit,
      before: { pct: res.after.pct, current: res.after.current },
      after: res.after,
      newlyUnlocked: []
    };
  },

  purchaseItem(itemId) {
    const item = this.SHOP_ITEMS.find(x => x.id === itemId);
    if (!item) return false;
    const st = this.loadState();
    if (st.purchasedIds.includes(item.id)) return false;
    if (st.meritPoints < item.cost) return false;
    st.meritPoints -= item.cost;
    st.purchasedIds.push(item.id);
    this.saveState(st);
    if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("break");
    return true;
  },

  isHeroUnlocked(heroId) {
    const st = this.loadState();
    if (st.unlockAllTest || heroId === "naruto") return true;
    const item = this.SHOP_ITEMS.find(x => Array.isArray(x.unlockHeroes) && x.unlockHeroes.includes(heroId));
    if (!item) return true;
    return st.purchasedIds.includes(item.id);
  },

  isAllyUnlocked(allyId) {
    const st = this.loadState();
    if (st.unlockAllTest || allyId === "gamakichi") return true;
    const item = this.SHOP_ITEMS.find(x => Array.isArray(x.unlockAllies) && x.unlockAllies.includes(allyId));
    if (!item) return true;
    return st.purchasedIds.includes(item.id);
  },

  isCardUnlocked(cardId) {
    const st = this.loadState();
    if (st.unlockAllTest) return true;
    const item = this.SHOP_ITEMS.find(x => Array.isArray(x.unlockCardIds) && x.unlockCardIds.includes(cardId));
    if (!item) return true;
    return st.purchasedIds.includes(item.id);
  },

  isStarterRelicUnlocked(relicId) {
    const st = this.loadState();
    if (st.unlockAllTest || relicId === "bandeau") return true;
    const item = this.SHOP_ITEMS.find(x => x.unlockStarterRelicId === relicId);
    if (!item) return true;
    return st.purchasedIds.includes(item.id);
  },

  isRelicUnlocked(relicOrId) {
    const st = this.loadState();
    if (st.unlockAllTest) return true;
    const rObj = typeof relicOrId === "string"
      ? (typeof RELICS_POOL !== "undefined" ? RELICS_POOL.find(r => r.id === relicOrId) : null)
      : relicOrId;
    if (rObj && rObj.blessedCurse) {
      return st.purchasedIds.includes("rl_blessed_curses");
    }
    return true;
  },

  isSealUnlocked(sealId) {
    const st = this.loadState();
    if (st.unlockAllTest) return true;
    const item = this.SHOP_ITEMS.find(x => Array.isArray(x.unlockSealIds) && x.unlockSealIds.includes(sealId));
    if (!item) return true;
    return st.purchasedIds.includes(item.id);
  },

  getMaxScrollSlots() {
    return this.hasPurchased("rl_scroll_slot3") ? 3 : 2;
  },

  updateMenuPill() {
    const pill = document.getElementById("menu-meta-lvl-pill");
    if (!pill) return;
    const info = this.getProgressInfo();
    const alertDot = !info.unlockAllTest && info.affordableCount > 0 ? " · ✨" : "";
    pill.innerText = `🏅 ${info.meritPoints} pts${alertDot}`;
  },

  openModal(tabOverride = null) {
    const modal = document.getElementById("shinobi-reputation-modal");
    if (!modal) return;
    if (tabOverride) this.activeTab = tabOverride;
    this.renderShopModal();
    modal.style.display = "flex";
  },

  renderShopModal() {
    const info = this.getProgressInfo();
    const titleEl = document.getElementById("meta-modal-title");
    const subEl = document.getElementById("meta-modal-sub");
    const walletBar = document.getElementById("village-shop-wallet-bar");
    const tabsEl = document.getElementById("village-shop-tabs");
    const listEl = document.getElementById("meta-milestones-list");

    if (titleEl) {
      titleEl.innerText = `🏯 Boutique du Village · ${info.rankLabel}`;
    }
    if (subEl) {
      subEl.innerText = info.unlockAllTest
        ? "Mode Test actif : tout le contenu est temporairement accessible sans achat (désactivable ci-dessous ou dans Options)."
        : "Gagne des Points de Mérite en fin de run selon tes étages, élites, boss et Rang Ninja, puis choisis tes déblocages.";
    }

    if (walletBar) {
      walletBar.innerHTML = `
        <div class="vshop-stat-pill vshop-merit">🏅 Solde : <strong>${info.meritPoints} pts</strong></div>
        <div class="vshop-stat-pill">🔓 Débloqués : <strong>${info.ownedCount} / ${info.totalCount}</strong> (${info.pct}%)</div>
        <button type="button" class="vshop-mode-toggle ${info.unlockAllTest ? "test-on" : ""}" id="vshop-toggle-test-btn" title="Bascule entre la progression normale et le mode test tout-débloqué">
          ${info.unlockAllTest ? "🧪 Mode Test : ON (Tout ouvert)" : "🔒 Progression Normale"}
        </button>
      `;
      const toggleBtn = walletBar.querySelector("#vshop-toggle-test-btn");
      if (toggleBtn) {
        toggleBtn.onclick = () => {
          this.setTestUnlockAll(!info.unlockAllTest);
          this.renderShopModal();
        };
      }
    }

    const achCount = typeof ShinobiAchievements !== "undefined" ? ShinobiAchievements.getUnlockedIds().length : 0;
    const achTotal = typeof ShinobiAchievements !== "undefined" ? ShinobiAchievements.LIST.length : 10;
    const tabs = [
      { id: "all", label: `Tout (${this.SHOP_ITEMS.length})` },
      { id: "heroes", label: "🥷 Héros (3)" },
      { id: "allies", label: "🤝 Compagnons (3)" },
      { id: "relics", label: "🏺 Reliques (8)" },
      { id: "packs", label: "🎴 Packs Cartes (5)" },
      { id: "roguelike", label: "🌀 Roguelike (3)" },
      { id: "achievements", label: `🏅 Hauts Faits (${achCount}/${achTotal})` }
    ];

    if (tabsEl) {
      tabsEl.replaceChildren();
      tabs.forEach(t => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `vshop-tab-btn ${this.activeTab === t.id ? "active" : ""}`;
        btn.innerText = t.label;
        btn.onclick = () => {
          this.activeTab = t.id;
          this.renderShopModal();
        };
        tabsEl.appendChild(btn);
      });
    }

    if (listEl) {
      listEl.replaceChildren();
      if (this.activeTab === "achievements" && typeof ShinobiAchievements !== "undefined") {
        const unlockedSet = new Set(ShinobiAchievements.getUnlockedIds());
        ShinobiAchievements.LIST.forEach(ach => {
          const done = unlockedSet.has(ach.id);
          const card = document.createElement("div");
          card.className = `vshop-item-card ${done ? "owned" : "locked"}`;
          card.innerHTML = `
            <div class="vshop-item-body">
              <div class="vshop-item-art art-emoji">${ach.icon}</div>
              <div class="vshop-item-content">
                <div class="vshop-item-head">
                  <span class="vshop-item-title">${ach.title}</span>
                  <span class="vshop-item-price ${done ? "owned" : "affordable"}">${done ? "✅ Accompli" : `+${ach.merit} pts`}</span>
                </div>
                <p class="vshop-item-desc">${ach.desc}</p>
              </div>
            </div>
          `;
          listEl.appendChild(card);
        });
        return;
      }
      const filtered = this.activeTab === "all"
        ? this.SHOP_ITEMS
        : this.SHOP_ITEMS.filter(x => x.category === this.activeTab);

      const SHOP_ART_MAP = {
        hero_lee:           { src: "assets/characters/rock_lee.png", isSilhouetteType: true },
        hero_tenten:        { src: "assets/characters/tenten.png", isSilhouetteType: true },
        hero_sasuke:        { src: "assets/characters/sasuke.png", isSilhouetteType: true },
        ally_shikamaru:     { src: "assets/characters/ally_shikamaru.png", isSilhouetteType: true },
        ally_sakura:        { src: "assets/characters/ally_sakura.png", isSilhouetteType: true },
        ally_kakashi:       { src: "assets/characters/ally_kakashi.png", isSilhouetteType: true },
        pack_clones:        { src: "assets/cards/card_clone_explosif.jpg", isSilhouetteType: false },
        pack_kyubi:         { src: "assets/cards/card_manteau_renard.jpg", isSilhouetteType: false },
        pack_lee_gates:     { src: "assets/cards/card_lee_lotus_recto.webp", isSilhouetteType: false },
        pack_tenten_arsenal:{ src: "assets/cards/card_tenten_barrage.webp", isSilhouetteType: false },
        pack_sasuke_raiton: { src: "assets/cards/card_sasuke_chidori.webp", isSilhouetteType: false },
        srelic_rouleau:            { src: "assets/relics/relic_rouleau.png", isSilhouetteType: true },
        srelic_gourde:             { src: "assets/relics/relic_gourde.png", isSilhouetteType: true },
        srelic_ramen:              { src: "assets/relics/relic_ramen.png", isSilhouetteType: true },
        srelic_fumigene:           { src: "assets/relics/relic_fumigene.png", isSilhouetteType: true },
        srelic_clochette:          { src: "assets/relics/relic_clochette.png", isSilhouetteType: true },
        srelic_bandeau_raye:       { src: "assets/relics/relic_bandeau_raye.png", isSilhouetteType: true },
        srelic_parchemin_elements: { src: "assets/relics/relic_parchemin_elements.png", isSilhouetteType: true },
        srelic_griffe_kyubi:       { src: "assets/relics/relic_griffe_kyubi.png", isSilhouetteType: true },
        rl_blessed_curses:         { src: "assets/relics/relic_masque_anbu.png", isSilhouetteType: true },
        rl_seal_senpo:      { src: "assets/map/node_fuinjutsu.png", isSilhouetteType: false },
        rl_scroll_slot3:    { src: "assets/ui/ui_scroll_draw.png", isSilhouetteType: false }
      };

      filtered.forEach(item => {
        const owned = info.purchasedIds.includes(item.id);
        const canBuy = !owned && info.meritPoints >= item.cost;
        const artInfo = SHOP_ART_MAP[item.id];
        const isSil = !owned && artInfo && artInfo.isSilhouetteType;
        const isDimCard = !owned && artInfo && !artInfo.isSilhouetteType;
        const artHtml = artInfo
          ? `<div class="vshop-item-art ${artInfo.isSilhouetteType ? "art-sprite" : "art-card"}">
               <img src="${artInfo.src}" alt="${item.title}" class="vshop-art-img ${isSil ? "vshop-silhouette" : ""} ${isDimCard ? "vshop-locked-card" : ""}" onerror="this.style.display='none'">
               ${!owned ? '<span class="vshop-art-lock">🔒</span>' : ''}
             </div>`
          : `<div class="vshop-item-art art-emoji">${item.icon}</div>`;

        const card = document.createElement("div");
        card.className = `vshop-item-card ${owned ? "owned" : canBuy ? "affordable" : "locked"}`;
        card.innerHTML = `
          <div class="vshop-item-body">
            ${artHtml}
            <div class="vshop-item-content">
              <div class="vshop-item-head">
                <span class="vshop-item-title">${item.title}</span>
                <span class="vshop-item-price ${owned ? "owned" : canBuy ? "affordable" : ""}">
                  ${owned ? "✅ Débloqué" : `🏅 ${item.cost} pts`}
                </span>
              </div>
              <p class="vshop-item-desc">${item.desc}</p>
              <div class="vshop-item-actions">
                ${owned
                  ? `<span class="vshop-owned-tag">Actif dans tes runs</span>`
                  : `<button type="button" class="menu-btn ${canBuy ? "primary-btn" : ""} vshop-buy-btn" ${canBuy ? "" : "disabled"}>
                      ${canBuy ? `Débloquer (${item.cost} pts)` : `Manque ${item.cost - info.meritPoints} pts`}
                    </button>`
                }
              </div>
            </div>
          </div>
        `;
        const buyBtn = card.querySelector(".vshop-buy-btn");
        if (buyBtn && canBuy) {
          buyBtn.onclick = () => {
            if (this.purchaseItem(item.id)) {
              this.renderShopModal();
            }
          };
        }
        listEl.appendChild(card);
      });
    }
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
        Points de Mérite : <strong>${info.meritPoints} pts</strong> (Débloqués : ${info.ownedCount}/${info.totalCount}) ·
        Rang Max Débloqué : <strong>Rang ${rlMeta.maxUnlockedRank}</strong> ·
        Mode Test : <strong>${st.unlockAllTest ? "ON" : "OFF"}</strong>
      </p>

      <div class="rl-setup-section">
        <div class="rl-setup-label">Boutique du Village &amp; Sauvegardes</div>
        <div class="rl-setup-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));">
          <button type="button" class="rl-choice-card" id="dev-reset-all" style="border-color:#ef4444;">
            <span class="rl-choice-title" style="color:#f87171;">🗑️ Reset Progression Complète</span>
            <span class="rl-choice-desc">Remet les Points de Mérite à 0, reverrouille la Boutique et les Rangs.</span>
          </button>
          <button type="button" class="rl-choice-card" id="dev-unlock-all" style="border-color:#22c55e;">
            <span class="rl-choice-title" style="color:#4ade80;">🔓 Tout Débloquer</span>
            <span class="rl-choice-desc">Achète toute la Boutique du Village, ajoute 500 pts et ouvre les 6 Rangs Ninja.</span>
          </button>
          <button type="button" class="rl-choice-card" id="dev-add-xp">
            <span class="rl-choice-title">🏅 +300 Points de Mérite</span>
            <span class="rl-choice-desc">Crédite 300 Points de Mérite pour tester les achats en Boutique.</span>
          </button>
          <button type="button" class="rl-choice-card" id="dev-toggle-test">
            <span class="rl-choice-title">🧪 Basculer Mode Test (${st.unlockAllTest ? "Désactiver" : "Activer"})</span>
            <span class="rl-choice-desc">Active/désactive le tout-débloqué sans toucher aux Points de Mérite.</span>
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
      ShinobiMetaXP.saveState({ meritPoints: 0, totalMeritEarned: 0, purchasedIds: [], unlockAllTest: false });
      if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.saveMeta) {
        RoguelikeMode.saveMeta({ maxUnlockedRank: 0, bestScore: 0, wins: 0, heroStats: {} });
      }
      this.open();
    };

    modal.querySelector("#dev-unlock-all").onclick = () => {
      const allIds = ShinobiMetaXP.SHOP_ITEMS.map(x => x.id);
      ShinobiMetaXP.saveState({
        meritPoints: 500,
        totalMeritEarned: 3000,
        purchasedIds: allIds,
        unlockAllTest: true
      });
      if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.saveMeta) {
        const cur = RoguelikeMode.loadMeta();
        RoguelikeMode.saveMeta({ ...cur, maxUnlockedRank: 5 });
      }
      this.open();
    };

    modal.querySelector("#dev-add-xp").onclick = () => {
      ShinobiMetaXP.addRunMerit(300);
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


// ==========================================
// HAUTS FAITS SHINOBI (BONUS POINTS DE MÉRITE EN DIRECT)
// ==========================================
const ShinobiAchievements = {
  STORAGE_KEY: "naruto_shinobi_achievements_v1",

  LIST: [
    { id: "ach_untouchable", icon: "🛡️", title: "Intouchable", desc: "Remporte un combat Roguelike sans subir le moindre dégât aux PV.", merit: 40 },
    { id: "ach_heavy_hit", icon: "💥", title: "Frappe Dévastatrice", desc: "Inflige au moins 25 dégâts directs en un seul coup.", merit: 40 },
    { id: "ach_kirin", icon: "⚡", title: "Maître de la Foudre", desc: "Déclenche une réaction élémentaire Orage Kirin (Katon × Raiton).", merit: 45 },
    { id: "ach_seal_master", icon: "🖋️", title: "Calligraphe Uzumaki", desc: "Grave un Sceau de Fūinjutsu sur une technique.", merit: 35 },
    { id: "ach_rich_shinobi", icon: "💰", title: "Trésorier de Konoha", desc: "Accumule au moins 150 Ryō en même temps durant un run.", merit: 40 },
    { id: "ach_cursed_bearer", icon: "🎭", title: "Pacte Interdit", desc: "Équipe une Relique « Malédiction Bénie » durant un run.", merit: 50 },
    { id: "ach_survivor", icon: "🩸", title: "Volonté Indomptable", desc: "Remporte un combat Roguelike avec 10 PV ou moins restants.", merit: 50 },
    { id: "ach_daily_done", icon: "📅", title: "Shinobi Assidu", desc: "Termine un Défi du Jour (victoire ou défaite).", merit: 45 },
    { id: "ach_win_genin", icon: "🏆", title: "Première Expédition", desc: "Remporte un run Roguelike complet.", merit: 80 },
    { id: "ach_win_rank2", icon: "👑", title: "Élite du Village", desc: "Remporte un run Roguelike au Rang 2 (Tokubetsu Jōnin) ou supérieur.", merit: 120 }
  ],

  getUnlockedIds() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  },

  unlock(achId) {
    const ach = this.LIST.find(x => x.id === achId);
    if (!ach) return false;
    const ids = this.getUnlockedIds();
    if (ids.includes(achId)) return false;
    ids.push(achId);
    try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(ids)); } catch (_) {}
    if (typeof ShinobiMetaXP !== "undefined" && ShinobiMetaXP.addRunMerit) {
      ShinobiMetaXP.addRunMerit(ach.merit);
    }
    this.showToast(ach);
    return true;
  },

  showToast(ach) {
    let toast = document.getElementById("achievement-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "achievement-toast";
      document.body.appendChild(toast);
    }
    toast.innerHTML = `
      <div class="ach-toast-icon">${ach.icon}</div>
      <div class="ach-toast-body">
        <div class="ach-toast-tag">🏅 HAUT FAIT DÉBLOQUÉ · +${ach.merit} PTS MÉRITE</div>
        <div class="ach-toast-title">${ach.title}</div>
      </div>
    `;
    toast.classList.add("visible");
    if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("break");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.remove("visible"), 4500);
  }
};


// ==========================================
// CODEX / ENCYCLOPÉDIE SHINOBI (CARTES, RELIQUES, HISTORIQUE & TÉLÉMÉTRIE)
// ==========================================
const ShinobiCodex = {
  activeTab: "cards",
  heroFilter: "all",

  openModal() {
    let modal = document.getElementById("shinobi-codex-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "shinobi-codex-modal";
      modal.style.cssText = "position:fixed;inset:0;z-index:1260;display:none;align-items:center;justify-content:center;background:rgba(4,7,14,0.9);padding:16px;";
      modal.onclick = (e) => { if (e.target === modal) this.closeModal(); };
      modal.innerHTML = `<div class="modal-box roguelike-map-box village-shop-box codex-box" style="max-width:960px;width:100%;">
        <div class="rl-map-top-header" style="margin-bottom:10px;">
          <div>
            <div class="event-badge">Archives de Konoha · Encyclopédie</div>
            <h2>📖 Codex Shinobi</h2>
            <p id="codex-sub">Consulte toutes les techniques, reliques, sceaux, ton historique de runs et la télémétrie de draft.</p>
          </div>
          <button type="button" class="menu-btn menu-btn-back" onclick="ShinobiCodex.closeModal()">Fermer</button>
        </div>
        <div id="codex-tabs" class="village-shop-tabs"></div>
        <div id="codex-filters" class="codex-filters"></div>
        <div id="codex-body" class="codex-body"></div>
      </div>`;
      document.body.appendChild(modal);
    }
    this.renderModal();
    modal.style.display = "flex";
    if (typeof ShinobiI18N !== "undefined" && ShinobiI18N.lang === "en" && ShinobiI18N.translateSubtree) {
      ShinobiI18N.translateSubtree(modal);
    }
  },

  closeModal() {
    const modal = document.getElementById("shinobi-codex-modal");
    if (modal) modal.style.display = "none";
  },

  renderModal() {
    const modal = document.getElementById("shinobi-codex-modal");
    if (!modal) return;
    const tabsEl = modal.querySelector("#codex-tabs");
    const filtersEl = modal.querySelector("#codex-filters");
    const bodyEl = modal.querySelector("#codex-body");
    if (!tabsEl || !bodyEl) return;

    const tabs = [
      { id: "cards", label: `🎴 Techniques (${typeof CARDS_POOL !== "undefined" ? CARDS_POOL.length : 0})` },
      { id: "relics", label: "🏺 Reliques & Sceaux" },
      { id: "history", label: "📜 Historique Runs" },
      { id: "telemetry", label: "📊 Télémétrie Draft" }
    ];

    tabsEl.replaceChildren();
    tabs.forEach(t => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vshop-tab-btn" + (this.activeTab === t.id ? " active" : "");
      btn.textContent = t.label;
      btn.onclick = () => { this.activeTab = t.id; this.renderModal(); };
      tabsEl.appendChild(btn);
    });

    filtersEl.replaceChildren();
    bodyEl.replaceChildren();

    if (this.activeTab === "cards" && typeof CARDS_POOL !== "undefined") {
      const heroes = [
        { id: "all", label: "Tout" },
        { id: "neutral", label: "Neutre" },
        { id: "naruto", label: "Naruto" },
        { id: "lee", label: "Rock Lee" },
        { id: "tenten", label: "Tenten" },
        { id: "sasuke", label: "Sasuke" },
        { id: "legendary", label: "⭐ Légendaires" }
      ];
      heroes.forEach(h => {
        const fBtn = document.createElement("button");
        fBtn.type = "button";
        fBtn.className = "rl-pill-choice" + (this.heroFilter === h.id ? " selected" : "");
        fBtn.textContent = h.label;
        fBtn.onclick = () => { this.heroFilter = h.id; this.renderModal(); };
        filtersEl.appendChild(fBtn);
      });

      const tel = (typeof RoguelikeMode !== "undefined" && RoguelikeMode.getDraftTelemetryReport)
        ? Object.fromEntries(RoguelikeMode.getDraftTelemetryReport().map(r => [r.id, r]))
        : {};

      const list = CARDS_POOL.filter(c => {
        if (this.heroFilter === "all") return true;
        if (this.heroFilter === "legendary") return c.rarity === "legendary";
        return (c.owner || "neutral") === this.heroFilter;
      });

      const grid = document.createElement("div");
      grid.className = "codex-cards-grid";
      list.forEach(c => {
        const rMeta = (typeof RARITY_META !== "undefined" && RARITY_META[c.rarity]) || { label: c.rarity || "Common", color: "#94a3b8" };
        const played = tel[c.id] ? tel[c.id].played : 0;
        const el = document.createElement("div");
        el.className = `card card-${c.type || "attaque"} codex-card`;
        el.style.borderColor = rMeta.color;
        el.innerHTML = `
          <div class="card-top"><span class="card-title">${c.name}</span><span class="card-cost">${c.cost}</span></div>
          <div class="card-art"><img class="card-img-el" alt=""><span class="card-art-placeholder">${c.icon || "🎴"}</span></div>
          <div class="card-desc">${c.desc || ""}</div>
          <div class="card-footer-info">
            <span class="badge-tag" style="color:${rMeta.color};border-color:${rMeta.color};">${rMeta.label}</span>
            ${played > 0 ? `<span class="badge-tag">▶ ${played}×</span>` : ""}
          </div>
        `;
        const im = el.querySelector("img");
        if (im && typeof resolveImgSrc === "function") resolveImgSrc(im, c.img, c.icon);
        grid.appendChild(el);
      });
      bodyEl.appendChild(grid);
    } else if (this.activeTab === "relics") {
      const wrap = document.createElement("div");
      wrap.className = "village-shop-grid";
      const allRelics = typeof RELICS_POOL !== "undefined" ? RELICS_POOL : [];
      allRelics.forEach(r => {
        const card = document.createElement("div");
        card.className = "vshop-item-card owned";
        card.innerHTML = `<div class="vshop-item-body">
          <div class="vshop-item-art art-sprite">${r.img ? `<img class="vshop-art-img" src="assets/relics/${r.img}" alt="">` : (r.icon || "🏺")}</div>
          <div class="vshop-item-content">
            <div class="vshop-item-head"><span class="vshop-item-title">${r.name}</span><span class="vshop-item-price owned">${r.blessedCurse ? "🩸 Maudite" : "🏺 Relique"}</span></div>
            <p class="vshop-item-desc">${r.desc}</p>
          </div>
        </div>`;
        wrap.appendChild(card);
      });
      const bossRelics = typeof BOSS_RELICS_POOL !== "undefined" ? BOSS_RELICS_POOL : [];
      bossRelics.forEach(br => {
        const card = document.createElement("div");
        card.className = "vshop-item-card affordable";
        card.innerHTML = `<div class="vshop-item-body">
          <div class="vshop-item-art art-emoji">${br.icon}</div>
          <div class="vshop-item-content">
            <div class="vshop-item-head"><span class="vshop-item-title">${br.name}</span><span class="vshop-item-price affordable">🏆 Boss</span></div>
            <p class="vshop-item-desc">${br.desc}</p>
          </div>
        </div>`;
        wrap.appendChild(card);
      });
      const seals = typeof FUINJUTSU_SEALS !== "undefined" ? FUINJUTSU_SEALS : [];
      seals.forEach(s => {
        const card = document.createElement("div");
        card.className = "vshop-item-card";
        card.innerHTML = `<div class="vshop-item-body">
          <div class="vshop-item-art art-emoji">${s.icon || "🖋️"}</div>
          <div class="vshop-item-content">
            <div class="vshop-item-head"><span class="vshop-item-title">${s.name}</span><span class="vshop-item-price">🖋️ Sceau</span></div>
            <p class="vshop-item-desc">${s.desc}</p>
          </div>
        </div>`;
        wrap.appendChild(card);
      });
      bodyEl.appendChild(wrap);
    } else if (this.activeTab === "history") {
      let hist = [];
      try {
        hist = JSON.parse(localStorage.getItem("naruto_roguelike_run_history_v1") || "[]");
      } catch (_) {}
      if (!Array.isArray(hist) || !hist.length) {
        bodyEl.innerHTML = `<p style="color:#94a3b8;text-align:center;padding:24px;">Aucun run terminé pour l'instant. Lance une expédition Roguelike !</p>`;
      } else {
        bodyEl.innerHTML = `<div class="codex-history-list">${hist.map(h => `
          <div class="run-hist-row" style="padding:10px 12px;font-size:13px;">
            <span>${h.victory ? "🏆" : "💀"} ${h.daily ? "📅 " : ""}<strong>${h.hero}</strong> · ${h.rank} (${h.date || ""})</span>
            <span><strong>${h.score} pts</strong> · Étage ${h.floor} · MVP : ${h.mvp}</span>
          </div>
        `).join("")}</div>`;
      }
    } else if (this.activeTab === "telemetry") {
      const rows = (typeof RoguelikeMode !== "undefined" && RoguelikeMode.getDraftTelemetryReport)
        ? RoguelikeMode.getDraftTelemetryReport()
        : [];
      if (!rows.length) {
        bodyEl.innerHTML = `<p style="color:#94a3b8;text-align:center;padding:24px;">Aucune donnée de draft enregistrée. Joue quelques combats Roguelike pour alimenter la télémétrie.</p>`;
      } else {
        const nameById = id => (typeof CARDS_POOL !== "undefined" && CARDS_POOL.find(c => c.id === id)?.name) || id;
        bodyEl.innerHTML = `
          <div style="display:flex;justify-content:flex-end;margin-bottom:8px;">
            <button type="button" class="menu-btn" style="padding:5px 12px;font-size:12px;" id="codex-reset-tel">Réinitialiser</button>
          </div>
          <table class="codex-tel-table">
            <thead><tr><th>Carte</th><th>Proposée</th><th>Choisie</th><th>% Pick</th><th>Jouée</th></tr></thead>
            <tbody>
              ${rows.map(r => `<tr><td>${nameById(r.id)}</td><td>${r.offered}</td><td>${r.picked}</td><td><strong>${r.pickRatePct}%</strong></td><td>${r.played}</td></tr>`).join("")}
            </tbody>
          </table>`;
        const rst = bodyEl.querySelector("#codex-reset-tel");
        if (rst) rst.onclick = () => {
          try { localStorage.removeItem("naruto_draft_telemetry_v1"); } catch (_) {}
          this.renderModal();
        };
      }
    }

    if (typeof ShinobiI18N !== "undefined" && ShinobiI18N.lang === "en" && ShinobiI18N.translateSubtree) {
      ShinobiI18N.translateSubtree(modal);
    }
  }
};
window.ShinobiCodex = ShinobiCodex;
