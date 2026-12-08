// ==========================================
// CHAPITRE 4 · RECHERCHE DE TSUNADE & VALLÉE DE LA FIN
// ==========================================

// 1. Nouvelles cartes de récompense de l'Arc 4
const ARC4_REWARDS = [
  {
    id: "rasengan_parfait", owner: "naruto", rarity: "epic", affinity: "clones",
    name: "Rasengan Parfait",
    cost: 2,
    dmg: 20,
    piercing: true,
    cloneDiscount: 1,
    type: "attaque",
    img: "card_rasengan_parfait.webp",
    icon: "🔵",
    desc: "20 dégâts (perce le bouclier). Coûte 1 Chakra si tu as au moins 1 Clone actif."
  },
  {
    id: "invocation_gamakichi", owner: "naruto", rarity: "rare", affinity: "clones",
    name: "Invocation : Gamakichi",
    cost: 1,
    clones: 2,
    shield: 6,
    type: "clone",
    img: "card_invocation_gamakichi.jpg",
    icon: "🐸",
    desc: "Invoque 2 Clones et octroie +6 Bouclier."
  },
  {
    id: "determination_hokage", owner: "naruto", rarity: "rare", affinity: "kyubi",
    name: "Détermination du Hokage",
    cost: 0,
    exhaust: true,
    drawBonus: 2,
    chakraGain: 1,
    lowHpExtraChakra: 1,
    type: "chakra",
    img: "card_determination_hokage.jpg",
    icon: "🔥",
    desc: "[Éphémère] Pioche 2 cartes et rend +1 Chakra (+2 Chakra si PV <= 50%). Consumée."
  }
];

// Ajout au pool global pour la compatibilité de sauvegarde et d'inspection
if (typeof CARDS_POOL !== "undefined") {
  ARC4_REWARDS.forEach(card => {
    if (!CARDS_POOL.some(c => c.id === card.id)) {
      CARDS_POOL.push(card);
    }
  });
}

// 2. Définition des 4 rencontres du Chapitre 4 (indices 15 à 18 dans STAGES)
const ARC4_STAGES = [
  {
    name: "Kisame Hoshigaki",
    sprite: "kisame.png",
    icon: "🦈",
    round: "Éclaireur Akatsuki",
    maxHp: 115,
    samehadaVoracity: 5,
    bgClass: "bg-arc4",
    objective: "Voracité de Samehada : si tu dépenses 4+ Chakra dans le tour, Kisame gagne +5 dégâts sur son coup suivant.",
    pattern: [
      { intent: "Samehada · 8 dégâts ; prochain tour : −1 chakra", dmg: 8, chakraSeal: 1 },
      { intent: "Prison Aqueuse · 14 bouclier", shield: 14 },
      { intent: "Requin Aqueux · 16 dégâts", dmg: 16 }
    ]
  },
  {
    name: "Itachi Uchiwa",
    sprite: "itachi.png",
    icon: "👁️",
    round: "Élite · Tsukuyomi",
    maxHp: 110,
    bgClass: "bg-arc4",
    objective: "Dissipe les illusions d'Itachi (Distractions) et perce ses nuées de corbeaux protecteurs.",
    pattern: [
      { intent: "Tsukuyomi · 9 dégâts + ajoute une Distraction", dmg: 9, distraction: true },
      { intent: "Nuée de Corbeaux · 2 doubles protecteurs", decoys: 2 },
      { intent: "Amaterasu · 15 dégâts", dmg: 15 }
    ]
  },
  {
    name: "Kabuto Yakushi",
    sprite: "kabuto.png",
    icon: "👓",
    round: "Bras droit d'Orochimaru",
    maxHp: 105,
    shieldToHealRatio: 0.5,
    bgClass: "bg-arc4",
    objective: "Régénération Cellulaire : au tour de Kabuto, 50% de son Bouclier non brisé le soigne en PV ! Brise sa garde.",
    pattern: [
      { intent: "Scalpel de Chakra · 3 × 4 dégâts", multiHit: 3, hitDmg: 4 },
      { intent: "Régénération Cellulaire · 16 bouclier", shield: 16 },
      { intent: "Confusion · ajoute une Distraction + 6 dégâts", dmg: 6, distraction: true }
    ]
  },
  {
    name: "Sasuke Uchiwa (Vallée de la Fin)",
    sprite: "sasuke_sceau_maudit.png",
    icon: "⚡",
    round: "Duel Final · Vallée de la Fin",
    maxHp: 165,
    bgClass: "bg-valley",
    objective: "Brise la canalisation de son Chidori ! À mi-vie, Sasuke active la Marque Maudite Niveau 2.",
    pattern: [
      { intent: "Katon : Boule de Feu · 14 dégâts", dmg: 14 },
      { intent: "Anticipation Sharingan · 14 bouclier", shield: 14 },
      { intent: "Chidori · 22 dégâts ; inflige 20 dégâts ce tour pour interrompre", dmg: 22, interrupt: 20 }
    ],
    secondPattern: [
      { intent: "Ailes Maudites · 18 dégâts et dissipe les clones", dmg: 18, clearClones: true },
      { intent: "Carapace Sombre · 16 bouclier", shield: 16 },
      { intent: "Chidori Noir · 30 dégâts ; inflige 24 dégâts ce tour pour interrompre", dmg: 30, interrupt: 24 }
    ]
  }
];

if (typeof STAGES !== "undefined") {
  ARC4_STAGES.forEach(stage => {
    STAGES.push({
      ...stage,
      forest: true,
      arc4: true,
      title: `Chapitre 4 · ${stage.round} : ${stage.name}`
    });
  });

  // Transitions du Chapitre 4 (indices 15 -> 16/17 -> 18)
  if (STAGES[15]) STAGES[15].nextStage = 16;
  if (STAGES[16]) STAGES[16].nextStage = 18;
  if (STAGES[17]) STAGES[17].nextStage = 18;
}

// 3. Embranchement narratif de l'Arc 4 (après Kisame à l'index 15)
if (typeof STORY_BRANCHES !== "undefined") {
  STORY_BRANCHES[15] = {
    prompt: "Kisame bat en retraite ! Quelle piste suis-tu vers la Vallée de la Fin ?",
    choices: [
      { label: "👁️ Affronter Itachi Uchiwa (Élite · +1 Relique)", action: () => loadStage(16) },
      { label: "👓 Intercepte Kabuto Yakushi (Tactique)", action: () => loadStage(17) }
    ]
  };
}

// 4. Contrôleur dédié au Chapitre 4
const Arc4 = {
  startChapter() {
    if (typeof assetsReady !== "undefined" && !assetsReady) return;
    if (typeof hasSavedGame === "function" && hasSavedGame()) {
      if (!window.confirm("Commencer le Chapitre 4 remplacera ta partie sauvegardée. Continuer ?")) return;
    }
    if (typeof AudioEngine !== "undefined" && AudioEngine.init) AudioEngine.init();
    const mainMenu = document.getElementById("main-menu");
    if (mainMenu) mainMenu.style.display = "none";

    if (typeof EventEngine !== "undefined") EventEngine.skipNextStage0Event = true;
    initNewGame();
    // Kit de départ adapté au Chapitre 4
    state.deck.push(
      { ...CARDS_POOL[5] },
      { ...CARDS_POOL[7] },
      { ...(CARDS_POOL.find(c => c.id === "rasengan_tourbillon") || CARDS_POOL[3]) }
    );
    const kawarimi = [...state.deck, ...state.hand, ...state.discard].find(c => c.id === "kawarimi");
    if (kawarimi && typeof upgradeCard === "function") upgradeCard(kawarimi);

    loadStage(15);
  }
};

// 5. Prise en charge de la réduction de coût avec clone (Rasengan Parfait) et bonus PV bas
const _basePlayCardForArc4 = playCard;
playCard = function(idx) {
  const card = state.hand[idx];
  if (!card) {
    _basePlayCardForArc4(idx);
    return;
  }

  let appliedDiscount = 0;
  if (card.cloneDiscount && state.player.clones >= 1 && card.cost >= card.cloneDiscount) {
    appliedDiscount = card.cloneDiscount;
    card.cost -= appliedDiscount;
  }

  const beforeLen = state.hand.length;
  _basePlayCardForArc4(idx);

  if (appliedDiscount > 0) {
    card.cost += appliedDiscount;
  }

  if (state.hand.length < beforeLen && card.lowHpExtraChakra && state.player.hp <= Math.floor(state.player.maxHp / 2)) {
    state.player.chakra += card.lowHpExtraChakra;
    if (typeof JuiceFX !== "undefined" && JuiceFX.popStat) JuiceFX.popStat("chakra-display");
    if (typeof updateUI === "function") updateUI();
  }
};

// 6. Frise supérieure & Récompenses du Chapitre 4
const _baseUpdateNodeMapForArc4 = updateNodeMap;
updateNodeMap = function(currentIndex) {
  if (currentIndex >= 15 && currentIndex <= 18) {
    const nodeMap = document.getElementById("node-map");
    if (!nodeMap) return;
    const arcNodes = [
      { idx: 15, icon: "🦈", label: "Kisame" },
      { branch: [
        { idx: 16, icon: "👁️", label: "Itachi" },
        { idx: 17, icon: "👓", label: "Kabuto" }
      ]},
      { idx: 18, icon: "⚡", label: "Sasuke" }
    ];
    nodeMap.innerHTML = arcNodes.map((item, pos) => {
      const line = pos > 0 ? `<div class="node-line"></div>` : "";
      if (item.branch) {
        const sub = item.branch.map(b => {
          const cls = b.idx === currentIndex ? "active" : b.idx < currentIndex ? "completed" : "";
          return `<div class="node ${cls}" style="flex-direction:row;gap:4px;">
            <span class="node-icon" style="width:20px;height:20px;font-size:10px;">${b.icon}</span>
            <span class="node-label" style="margin:0;">${b.label}</span>
          </div>`;
        }).join("");
        return `${line}<div class="node-branch-group">${sub}</div>`;
      }
      const cls = item.idx === currentIndex ? "active" : item.idx < currentIndex ? "completed" : "";
      return `${line}<div class="node ${cls}" id="node-${item.idx}">
        <span class="node-icon">${item.icon}</span>
        <span class="node-label">${item.label}</span>
      </div>`;
    }).join("");
    return;
  }
  _baseUpdateNodeMapForArc4(currentIndex);
};

// Transition depuis la victoire sur Gaara (index 14) vers le Chapitre 4 & récompenses Arc 4
if (typeof Forest !== "undefined" && Forest.reward) {
  const _baseForestRewardForArc4 = Forest.reward.bind(Forest);
  Forest.reward = function() {
    if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active) {
      _baseForestRewardForArc4();
      return;
    }

    // Fin du Chapitre 3 (Gaara à l'index 14) -> Proposition de continuer vers l'Arc 4
    if (currentStageIndex === 14) {
      this.completed = true;
      busy = true;
      localStorage.setItem("naruto_chunin_complete", "true");
      localStorage.setItem("naruto_konoha_complete", "true");
      saveGame();
      const overlay = document.getElementById("overlay");
      const picker = document.getElementById("rewards-picker");
      overlay.style.display = "flex";
      overlay.classList.add("reward-overlay");
      picker.replaceChildren();
      document.getElementById("overlay-title").style.color = "#f59e0b";
      document.getElementById("overlay-title").innerText = "Victoire sur Gaara · Konoha protégée !";
      document.getElementById("overlay-sub").innerText = "L'attaque de Konoha est repoussée. Une nouvelle menace approche : l'Akatsuki et la fuite de Sasuke.";

      const nextBtn = document.createElement("button");
      nextBtn.className = "menu-btn primary-btn";
      nextBtn.style.padding = "12px 24px";
      nextBtn.textContent = "Continuer · Chapitre 4 (Vallée de la Fin)";
      nextBtn.onclick = () => {
        if (storyPhase !== "reward") return;
        overlay.style.display = "none";
        state.player.hp = state.player.maxHp;
        loadStage(15);
      };
      picker.appendChild(nextBtn);

      const menuBtn = document.createElement("button");
      menuBtn.className = "menu-btn";
      menuBtn.style.padding = "12px 24px";
      menuBtn.textContent = "Retour au menu";
      menuBtn.onclick = () => location.reload();
      picker.appendChild(menuBtn);
      return;
    }

    // Victoire finale de l'Arc 4 (Sasuke à l'index 18)
    if (currentStageIndex === 18) {
      this.completed = true;
      busy = true;
      localStorage.setItem("naruto_arc4_complete", "true");
      clearSave();
      const overlay = document.getElementById("overlay");
      const picker = document.getElementById("rewards-picker");
      overlay.style.display = "flex";
      overlay.classList.add("reward-overlay");
      picker.replaceChildren();
      document.getElementById("overlay-title").style.color = "#f59e0b";
      document.getElementById("overlay-title").innerText = "DUEL DE LA VALLÉE DE LA FIN TERMINÉ !";
      document.getElementById("overlay-sub").innerText = "Tu as tenu tête à Sasuke au sommet de la Vallée de la Fin. Fin de la partie 1 de Naruto !";

      const menuBtn = document.createElement("button");
      menuBtn.className = "menu-btn primary-btn";
      menuBtn.style.padding = "12px 24px";
      menuBtn.textContent = "Retour au menu principal";
      menuBtn.onclick = () => location.reload();
      picker.appendChild(menuBtn);
      return;
    }

    // Récompenses des combats intermédiaires de l'Arc 4 (15, 16, 17)
    if (currentStageIndex >= 15 && currentStageIndex <= 17) {
      this.completed = true;
      busy = true;
      saveGame();
      const stage = STAGES[currentStageIndex];
      const overlay = document.getElementById("overlay");
      const picker = document.getElementById("rewards-picker");
      overlay.style.display = "flex";
      overlay.classList.add("reward-overlay");
      picker.replaceChildren();
      document.getElementById("overlay-title").style.color = "#f59e0b";
      document.getElementById("overlay-title").innerText = `Victoire · ${stage.name}`;
      document.getElementById("overlay-sub").innerText = "Choisis une technique de l'Arc 4 pour ton deck :";

      const proceed = (reward) => {
        if (storyPhase !== "reward") return;
        storyPhase = "transition";
        if (reward) state.deck.push({ ...reward });
        overlay.style.display = "none";

        if (currentStageIndex === 15 && typeof STORY_BRANCHES !== "undefined" && STORY_BRANCHES[15]) {
          const branch = STORY_BRANCHES[15];
          overlay.style.display = "flex";
          document.getElementById("overlay-title").innerText = "Embranchement Tactique";
          document.getElementById("overlay-sub").innerText = branch.prompt;
          picker.replaceChildren();
          branch.choices.forEach(ch => {
            const btn = document.createElement("button");
            btn.className = "menu-btn node-choice";
            btn.style.padding = "14px 20px";
            btn.style.width = "auto";
            btn.textContent = ch.label;
            btn.onclick = () => {
              overlay.style.display = "none";
              ch.action();
            };
            picker.appendChild(btn);
          });
          return;
        }

        // Campement de préparation avant Sasuke (index 18)
        state.deck.push(...state.hand, ...state.discard, ...state.exhausted);
        state.hand = [];
        state.discard = [];
        state.exhausted = [];
        state.deck = state.deck.filter(c => !c.isCurse && !c.temporary);
        openRestSite(18);
      };

      ARC4_REWARDS.forEach(c => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = `card reward-card card-${c.type}`;
        card.innerHTML = `<div class="card-top"><span class="card-title">${c.name}</span><span class="card-cost">${c.cost}</span></div><div class="card-art"><img class="card-img-el" alt=""><span class="card-art-placeholder">${c.icon || "🎴"}</span></div><div class="card-desc">${c.desc}</div><div class="card-tag">${c.type}</div>`;
        resolveImgSrc(card.querySelector("img"), c.img, c.icon);
        card.onclick = () => proceed(c);
        picker.appendChild(card);
      });

      const skipBtn = document.createElement("button");
      skipBtn.className = "menu-btn reward-skip";
      skipBtn.textContent = "Continuer sans ajouter de carte";
      skipBtn.onclick = () => proceed(null);
      picker.appendChild(skipBtn);
      return;
    }

    _baseForestRewardForArc4();
  };
}

if (typeof loadImageAsset === "function" && typeof imagePath === "function") {
  ["jiraya.png", "gamabunta.png", "gaara.png", "kisame.png", "itachi.png", "kabuto.png", "sasuke.png"].forEach(fn => {
    const p = imagePath(fn);
    if (p) loadImageAsset(p);
  });
}
