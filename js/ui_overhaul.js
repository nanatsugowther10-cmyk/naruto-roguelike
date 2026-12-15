/* UI OVERHAUL v2 — Présentation Slay the Spire 2, tooltips riches, badges de touches & sécurité HUD */
try {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // 1. Scène 16:9 verrouillée (bandes noires dynamiques) + Pause auto sous 800×450 px
  const MIN_STAGE_W = 800;
  const MIN_STAGE_H = 450;
  let wasMusicPlayingBeforeViewportPause = false;
  let wasVideoPlayingBeforeViewportPause = false;

  const ensureViewportPauseOverlay = () => {
    let ov = $("viewport-pause-overlay");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "viewport-pause-overlay";
      ov.setAttribute("role", "alertdialog");
      ov.setAttribute("aria-modal", "true");
      ov.innerHTML = `
        <div class="vp-pause-card">
          <div class="vp-pause-icon">⏸️</div>
          <h2>Fenêtre trop petite — Jeu en pause</h2>
          <p>Agrandis la fenêtre du navigateur (ou passe en mode paysage) pour reprendre ta partie.</p>
          <div class="vp-pause-dims" id="vp-pause-dims"></div>
        </div>
      `;
      document.body.appendChild(ov);
    }
    return ov;
  };

  const fit = () => {
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    const rawScale = Math.min(vw / 1920, vh / 1080);
    const stageW = Math.max(320, Math.round(1920 * rawScale));
    const stageH = Math.max(180, Math.round(1080 * rawScale));
    const uScale = Math.max(0.4167, rawScale);

    root.style.setProperty("--stage-w", `${stageW}px`);
    root.style.setProperty("--stage-h", `${stageH}px`);
    root.style.setProperty("--u", uScale.toFixed(4));

    const tooSmall = vw < MIN_STAGE_W || vh < MIN_STAGE_H;
    const prevPaused = !!window.__VIEWPORT_PAUSED__;
    window.__VIEWPORT_PAUSED__ = tooSmall;
    root.classList.toggle("viewport-paused", tooSmall);

    const ov = ensureViewportPauseOverlay();
    ov.style.display = tooSmall ? "flex" : "none";
    const dimsEl = $("vp-pause-dims");
    if (dimsEl) {
      dimsEl.textContent = `Taille actuelle : ${vw} × ${vh} px · Minimum requis : ${MIN_STAGE_W} × ${MIN_STAGE_H} px`;
    }

    if (tooSmall && !prevPaused) {
      if (typeof AudioEngine !== "undefined" && AudioEngine.musicAudio && !AudioEngine.musicAudio.paused) {
        wasMusicPlayingBeforeViewportPause = true;
        AudioEngine.musicAudio.pause();
      }
      const vid = $("summon-banner-video");
      if (vid && !vid.paused) {
        wasVideoPlayingBeforeViewportPause = true;
        vid.pause();
      }
    } else if (!tooSmall && prevPaused) {
      if (wasMusicPlayingBeforeViewportPause && !document.hidden && typeof AudioEngine !== "undefined" && AudioEngine.musicAudio) {
        AudioEngine.musicAudio.play().catch(() => {});
      }
      wasMusicPlayingBeforeViewportPause = false;
      if (wasVideoPlayingBeforeViewportPause && !document.hidden) {
        const vid = $("summon-banner-video");
        if (vid && vid.style.display !== "none") vid.play().catch(() => {});
      }
      wasVideoPlayingBeforeViewportPause = false;
    }
  };
  addEventListener("resize", fit);
  addEventListener("orientationchange", () => setTimeout(fit, 80));
  fit();

  // 1B. Curseurs indépendants Taille des Sprites & Taille du HUD (sauvegardés dans localStorage)
  const UI_SCALES_KEY = "naruto_ui_extra_scales_v1";
  const applyExtraUiScales = (spriteVal, hudVal) => {
    const s = Math.min(1.35, Math.max(0.8, Number(spriteVal) || 1));
    const h = Math.min(1.25, Math.max(0.8, Number(hudVal) || 1));
    root.style.setProperty("--sprite-user-scale", s.toFixed(2));
    root.style.setProperty("--hud-user-scale", h.toFixed(2));
    const sSlider = $("sprite-size");
    const hSlider = $("hud-size");
    const sTxt = $("val-sprite-size");
    const hTxt = $("val-hud-size");
    if (sSlider) sSlider.value = String(s);
    if (hSlider) hSlider.value = String(h);
    if (sTxt) sTxt.textContent = `${Math.round(s * 100)}%`;
    if (hTxt) hTxt.textContent = `${Math.round(h * 100)}%`;
  };
  window.updateExtraUiScales = () => {
    const sSlider = $("sprite-size");
    const hSlider = $("hud-size");
    const s = sSlider ? Number(sSlider.value) : 1;
    const h = hSlider ? Number(hSlider.value) : 1;
    applyExtraUiScales(s, h);
    try { localStorage.setItem(UI_SCALES_KEY, JSON.stringify({ sprite: s, hud: h })); } catch (_) {}
  };
  try {
    const saved = JSON.parse(localStorage.getItem(UI_SCALES_KEY) || "{}");
    applyExtraUiScales(saved.sprite || 1, saved.hud || 1);
  } catch (_) {
    applyExtraUiScales(1, 1);
  }

  // 2. Synchronisation d'état Roguelike & visibilité des piles Pioche/Défausse hors combat
  const syncScreenState = () => {
    const isRL = typeof RoguelikeMode !== "undefined" && !!RoguelikeMode.active;
    root.classList.toggle("rl", isRL);
    const menu = $("main-menu");
    const menuOpen = menu && menu.style.display !== "none";
    const inCombat = typeof storyPhase !== "undefined" && storyPhase === "combat" && !menuOpen;
    document.body.classList.toggle("ui-hide-piles", !inCombat);
  };
  setInterval(syncScreenState, 300);
  syncScreenState();

  // 3. Déplacement de Pioche / Défausse dans les coins inférieurs + Icônes Rouleaux Shinobi
  if ($("deck-info")) document.body.appendChild($("deck-info"));
  const upgradePileButtons = () => {
    const drawBtn = $("btn-inspect-draw");
    const drawCount = $("draw-count");
    if (drawBtn && drawCount && !drawBtn.dataset.scrollUpgraded) {
      drawBtn.dataset.scrollUpgraded = "1";
      drawBtn.classList.add("scroll-pile-btn");
      drawBtn.title = "Pioche — Clique pour inspecter les cartes restantes dans ton deck.";
      const curVal = drawCount.textContent || "0";
      drawBtn.innerHTML = `<img class="pile-scroll-img" src="assets/ui/ui_scroll_draw.png" alt="Pioche" onerror="this.style.display='none'"><span class="pile-scroll-label">Pioche</span><span id="draw-count" class="pile-count-badge">${curVal}</span>`;
    }
    const discBtn = $("btn-inspect-discard");
    const discCount = $("discard-count");
    if (discBtn && discCount && !discBtn.dataset.scrollUpgraded) {
      discBtn.dataset.scrollUpgraded = "1";
      discBtn.classList.add("scroll-pile-btn");
      discBtn.title = "Défausse — Clique pour inspecter les cartes jouées.";
      const curVal = discCount.textContent || "0";
      discBtn.innerHTML = `<img class="pile-scroll-img" src="assets/ui/ui_scroll_discard.png" alt="Défausse" onerror="this.style.display='none'"><span class="pile-scroll-label">Défausse</span><span id="discard-count" class="pile-count-badge">${curVal}</span>`;
    }
  };
  upgradePileButtons();

  // 4. Regroupement propre des barres de PV et pilules Bouclier / Clones (style StS2)
  const upgradeFighterPanels = () => {
    [
      { panelSel: "#naruto-box .status-panel", barId: "player-hp-bar", txtId: "player-hp-txt", shieldId: "player-shield", clonesId: "player-clones-txt" },
      { panelSel: "#enemy-box .status-panel", barId: "enemy-hp-bar", txtId: "enemy-hp-txt", shieldId: "enemy-shield", clonesId: null }
    ].forEach(cfg => {
      const panel = document.querySelector(cfg.panelSel);
      const bar = $(cfg.barId);
      const txt = $(cfg.txtId);
      const shield = $(cfg.shieldId);
      const clones = cfg.clonesId ? $(cfg.clonesId) : null;
      if (!panel || !bar || !txt) return;

      const barBg = bar.parentElement;
      if (barBg && !barBg.parentElement.classList.contains("hp-bar-wrap")) {
        const wrap = document.createElement("div");
        wrap.className = "hp-bar-wrap";
        barBg.parentNode.insertBefore(wrap, barBg);
        wrap.appendChild(barBg);
        wrap.appendChild(txt);
      }

      if (shield && !shield.parentElement.classList.contains("status-pills-row")) {
        const row = document.createElement("div");
        row.className = "status-pills-row";
        shield.parentNode.insertBefore(row, shield);
        row.appendChild(shield);
        if (clones) row.appendChild(clones);
      }
    });
  };
  upgradeFighterPanels();

  // 5. Raccourcis clavier lisibles sur cartes & boutons d'action
  const getKeyLabel = (action, idx = 0) => {
    if (typeof KeybindsConfig === "undefined" || !KeybindsConfig.load) {
      if (action === "endTurn") return "ESPACE";
      if (action === "allyAction") return "E";
      if (action === "heroAbility") return "F";
      if (action === "card") return String(idx + 1);
      return "";
    }
    const cfg = KeybindsConfig.load();
    if (action === "endTurn") return KeybindsConfig.formatCode(cfg.endTurn).toUpperCase();
    if (action === "allyAction") return KeybindsConfig.formatCode(cfg.allyAction).toUpperCase();
    if (action === "heroAbility") return KeybindsConfig.formatCode(cfg.heroAbility).toUpperCase();
    if (action === "card") return KeybindsConfig.formatCode(cfg.cardKeys[idx] || "").toUpperCase();
    return "";
  };

  const syncActionKeyHints = () => {
    const endBtn = $("end-turn-btn");
    if (endBtn && !endBtn.querySelector(".kb-btn-chip")) {
      const chip = document.createElement("span");
      chip.className = "kb-btn-chip";
      chip.dataset.kbRole = "endTurn";
      endBtn.appendChild(chip);
    }
    const endChip = endBtn ? endBtn.querySelector(".kb-btn-chip") : null;
    if (endChip) endChip.textContent = getKeyLabel("endTurn");

    const forceBtn = $("force-chakra-btn");
    if (forceBtn && !forceBtn.querySelector(".kb-btn-chip")) {
      const chip = document.createElement("span");
      chip.className = "kb-btn-chip";
      chip.dataset.kbRole = "heroAbility";
      forceBtn.appendChild(chip);
    }
    const forceChip = forceBtn ? forceBtn.querySelector(".kb-btn-chip") : null;
    if (forceChip) forceChip.textContent = getKeyLabel("heroAbility");

    const allyBtn = $("ally-trigger-btn");
    if (allyBtn && !allyBtn.querySelector(".kb-btn-chip")) {
      const chip = document.createElement("span");
      chip.className = "kb-btn-chip";
      chip.dataset.kbRole = "allyAction";
      allyBtn.appendChild(chip);
    }
    const allyChip = allyBtn ? allyBtn.querySelector(".kb-btn-chip") : null;
    if (allyChip) allyChip.textContent = getKeyLabel("allyAction");
  };

  // 6. Main en éventail + état jouable/injouable + badge touche (1..9)
  const hand = $("hand");
  if (hand) {
    const refreshHandVisuals = () => {
      const cards = [...hand.querySelectorAll(".card")];
      const n = cards.length;
      const curChakra = typeof state !== "undefined" && state.player ? (state.player.chakra || 0) : 0;
      const curClones = typeof state !== "undefined" && state.player ? (state.player.clones || 0) : 0;

      cards.forEach((c, i) => {
        const d = i - (n - 1) / 2;
        c.style.setProperty("--fr", (d * 3.1).toFixed(2) + "deg");
        c.style.setProperty("--fy", (d * d * 1.45).toFixed(2) + "%");

        const handCard = typeof state !== "undefined" && Array.isArray(state.hand) ? state.hand[i] : null;
        const costEl = c.querySelector(".card-cost");
        const displayedCost = costEl ? Number(costEl.textContent.trim()) : (handCard ? handCard.cost : 0);
        const cloneReq = handCard && handCard.cloneCost ? handCard.cloneCost : 0;
        const needAnyClone = !!(handCard && handCard.sacrificeAllClones);
        const inSacMode = !!(typeof state !== "undefined" && state.player && state.player.sacrificeMode);
        const canAfford = inSacMode
          ? !!(handCard && !handCard.isCurse)
          : (!Number.isNaN(displayedCost)
            && curChakra >= displayedCost
            && curClones >= cloneReq
            && (!needAnyClone || curClones > 0));

        c.classList.toggle("card-playable", canAfford);
        c.classList.toggle("card-unplayable", !canAfford);

        let badge = c.querySelector(".kb-hint-badge");
        if (!badge && i < 9) {
          badge = document.createElement("span");
          badge.className = "kb-hint-badge";
          c.appendChild(badge);
        }
        if (badge) {
          badge.textContent = getKeyLabel("card", i);
        }
      });

      // Pulse doré sur Fin du tour dès qu'aucune carte en main n'est jouable
      const endBtn = $("end-turn-btn");
      if (endBtn) {
        const anyPlayable = cards.some(c => c.classList.contains("card-playable"));
        const inCombat = typeof storyPhase !== "undefined" && storyPhase === "combat" && !(typeof isGameOver !== "undefined" && isGameOver);
        endBtn.classList.toggle("end-turn-ready", inCombat && !anyPlayable);
      }
    };
    const updateEndTurnHint = () => {
      const endBtn = $("end-turn-btn");
      if (!endBtn) return;
      const playableCount = hand.querySelectorAll(".card.card-playable").length;
      const inCombat = typeof storyPhase !== "undefined" && storyPhase === "combat" && !(typeof isGameOver !== "undefined" && isGameOver);
      endBtn.classList.toggle("turn-complete-hint", inCombat && playableCount === 0);
    };
    const origRefresh = refreshHandVisuals;
    const wrappedRefresh = () => { origRefresh(); updateEndTurnHint(); };
    new MutationObserver(wrappedRefresh).observe(hand, { childList: true });
    wrappedRefresh();

    const chakraEl = $("chakra-display");
    if (chakraEl) {
      new MutationObserver(wrappedRefresh).observe(chakraEl, { childList: true, characterData: true, subtree: true });
    }
    const clonesEl = $("player-clones-txt");
    if (clonesEl) {
      new MutationObserver(wrappedRefresh).observe(clonesEl, { childList: true, characterData: true, subtree: true });
    }
  }

  // 7. Orbe de chakra : « Chakra : 3 / 3 » → 3 /3
  const chakra = $("chakra-display");
  if (chakra) {
    const orb = () => {
      if (chakra.firstElementChild && chakra.firstElementChild.tagName === "B") return;
      const m = chakra.textContent.match(/(\d+)\s*\/\s*(\d+)/);
      if (!m) return;
      chakra.title = chakra.textContent.trim();
      chakra.innerHTML = `<b>${m[1]}</b><small>/${m[2]}</small>`;
    };
    new MutationObserver(orb).observe(chakra, { childList: true, characterData: true, subtree: true });
    orb();
  }

  // 8. Enrichissement de updateUI : intentions colorées StS2 + pilules Bouclier/Clones + raccourcis
  if (typeof updateUI === "function") {
    const _baseUpdateUI = updateUI;
    updateUI = function () {
      _baseUpdateUI.apply(this, arguments);

      const pShield = $("player-shield");
      if (pShield && typeof state !== "undefined" && state.player) {
        const s = state.player.shield || 0;
        pShield.textContent = `🛡️ ${s}`;
        pShield.title = `Bouclier actif (${s}) : absorbe les dégâts ennemis avant tes PV (remis à 0 au début de ton prochain tour).`;
        pShield.classList.toggle("has-shield", s > 0);
      }

      const pClones = $("player-clones-txt");
      if (pClones && typeof state !== "undefined" && state.player) {
        const cl = state.player.clones || 0;
        pClones.textContent = `👥 ${cl} Clone${cl > 1 ? "s" : ""}`;
        pClones.title = `Clones actifs (${cl}) : chaque clone inflige ${typeof cfg !== "undefined" ? cfg.cloneDamagePerClone : 3} dégâts en fin de tour et peut servir de ressource ou de bouclier.`;
        pClones.classList.toggle("has-clones", cl > 0);
      }

      const eShield = $("enemy-shield");
      if (eShield && typeof state !== "undefined" && state.enemy) {
        const es = state.enemy.shield || 0;
        eShield.textContent = `🛡️ ${es}`;
        eShield.title = `Bouclier ennemi (${es}) : absorbe tes dégâts non perçants avant les PV de l’adversaire.`;
        eShield.classList.toggle("has-shield", es > 0);
      }

      const intentEl = $("enemy-intent");
      if (intentEl) {
        const rawTxt = intentEl.textContent || "";
        intentEl.classList.remove("intent-attack", "intent-defend", "intent-buff", "intent-channel");
        if (/canal|rupture|ultime|explosion/i.test(rawTxt)) {
          intentEl.classList.add("intent-channel");
        } else if (/dmg|attaque|frappe|chaîne|coup|assaut|rasengan|chidori|sable|orbe/i.test(rawTxt)) {
          intentEl.classList.add("intent-attack");
        } else if (/shield|défense|garde|repli|bouclier|mur/i.test(rawTxt)) {
          intentEl.classList.add("intent-defend");
        } else {
          intentEl.classList.add("intent-buff");
        }
      }

      const pRow = document.querySelector("#naruto-box .status-pills-row");
      if (pRow && typeof state !== "undefined" && state.player) {
        let stanceEl = $("player-stance-badge");
        if (!stanceEl) {
          stanceEl = document.createElement("span");
          stanceEl.id = "player-stance-badge";
          stanceEl.className = "stance-pill";
          pRow.appendChild(stanceEl);
        }
        const st = state.player.stance || "neutral";
        stanceEl.className = `stance-pill stance-${st}`;
        if (st === "vanguard") {
          stanceEl.textContent = "⚔️ Avant-garde";
          stanceEl.title = "Posture Avant-garde : +25% dégâts sur tes attaques, mais tu subis +2 dégâts sur chaque coup ennemi.";
          stanceEl.style.display = "inline-flex";
        } else if (st === "retreat") {
          stanceEl.textContent = "🛡️ Repli";
          stanceEl.title = "Posture Repli : +3 Bouclier sur tes cartes défensives, mais -2 dégâts sur tes attaques.";
          if (retreatEndsNextTurn()) {
            stanceEl.title = gameText(stanceEl.title) + " " + gameText("Le Repli prend fin à ton prochain tour.");
          }
          stanceEl.style.display = "inline-flex";
        } else {
          stanceEl.style.display = "none";
        }
        let trapEl = $("player-wiretrap-badge");
        if (!trapEl) {
          trapEl = document.createElement("span");
          trapEl.id = "player-wiretrap-badge";
          trapEl.className = "ft-pill has-trap";
          pRow.appendChild(trapEl);
        }
        if (state.player.wireTrapDmg > 0) {
          const remaining = Math.max(0, getWireTrapSafeCards() - state.player.cardsPlayedThisTurn);
          trapEl.textContent = "🕸️ " + gameText("Piège à Fil");
          trapEl.title = gameText(`Piège à Fil · ${remaining} carte(s) sûre(s). Puis ${state.player.wireTrapDmg} dégâts avant chaque carte.`);
          trapEl.style.display = "inline-flex";
        } else {
          trapEl.style.display = "none";
        }
      }

      const eRow = document.querySelector("#enemy-box .status-pills-row");
      if (eRow && typeof state !== "undefined" && state.enemy) {
        let eStatusWrap = $("enemy-status-badges");
        if (!eStatusWrap) {
          eStatusWrap = document.createElement("span");
          eStatusWrap.id = "enemy-status-badges";
          eStatusWrap.style.display = "inline-flex";
          eStatusWrap.style.gap = "6px";
          eRow.appendChild(eStatusWrap);
        }
        const parts = [];
        if (state.enemy.burn > 0) {
          parts.push(`<span class="ft-pill has-burn" title="Brûlure (${state.enemy.burn}) : subit ${state.enemy.burn} dégâts en fin de tour. Joue un Raiton pour déclencher Orage Kirin !">🔥 Brûlure ${state.enemy.burn}</span>`);
        }
        if (state.enemy.marked) {
          parts.push(`<span class="ft-pill has-mark" title="Marque Sharingan : la prochaine attaque contre cette cible inflige +50% dégâts.">👁️ +50%</span>`);
        }
        if (state.enemy.weakened > 0) {
          parts.push(`<span class="ft-pill has-weak" title="Affaibli : attaque ennemie réduite de -${state.enemy.weakened} dégâts ce tour.">⚡ -${state.enemy.weakened} ATK</span>`);
        }
        if (state.enemy.strength > 0) {
          parts.push(`<span class="ft-pill has-str" title="Force permanente (+${state.enemy.strength}) : ajoutée à chaque coup infligé par cet ennemi.">💪 Force +${state.enemy.strength}</span>`);
        }
        if (state.enemy.rage > 0) {
          const cap = state.enemy.rageCapPerTurn || 4;
          parts.push(`<span class="ft-pill has-rage" title="Rage temporaire (+${state.enemy.rage}/${cap}) : ajoutée à chaque coup ce tour puis réinitialisée.">💢 Rage +${state.enemy.rage}/${cap}</span>`);
        }
        if (state.enemy.strengthPerTurn > 0) {
          parts.push(`<span class="ft-pill has-trait" title="Fureur Sanguine : gagne +${state.enemy.strengthPerTurn} Force permanente à chaque fin de tour.">🔥 +${state.enemy.strengthPerTurn} 💪/tour</span>`);
        }
        if (state.enemy.rageOnHit > 0) {
          const cap = state.enemy.rageCapPerTurn || 4;
          parts.push(`<span class="ft-pill has-trait" title="Miroirs Réactifs : gagne +${state.enemy.rageOnHit} Rage jusqu'à la fin de son tour à chaque attaque reçue (plafonné à +${cap} max/tour).">❄️ Rage +${state.enemy.rageOnHit}/coup (max ${cap})</span>`);
        }
        if (state.enemy.stealRyo > 0) {
          const stRyo = state.enemy.stolenRyo || 0;
          parts.push(`<span class="ft-pill has-trait" title="Pillage : vole ${state.enemy.stealRyo} Ryō si son coup perce ton bouclier (restitués à sa défaite ; +5 Ryō si bourse intacte).">💰 ${stRyo > 0 ? `Volé : ${stRyo}` : `Pillage ${state.enemy.stealRyo}`}</span>`);
        }
        eStatusWrap.innerHTML = parts.join("");
      }

      syncActionKeyHints();
      const ts = $('triple-sign-tracker'); if (ts) ts.remove();
    };
  }

  // 9. Reliques : correction des chemins d'images (r.img), étoile d'éveil & infobulle complète + Ryō + Chance
  if (typeof RoguelikeMode !== "undefined" && typeof RELICS_POOL !== "undefined") {
    const original = RoguelikeMode.updateRelicsHud;
    RoguelikeMode.updateRelicsHud = function () {
      original.call(this);
      const bar = $("relics-bar");
      if (!bar) return;
      const evolvedSet = this.evolvedRelicIds instanceof Set ? this.evolvedRelicIds : new Set();

      const relicsHtml = [...this.ownedRelicIds].map(id => {
        const r = RELICS_POOL.find(x => x.id === id) || {};
        const evo = typeof RELIC_EVOLUTIONS !== "undefined" ? RELIC_EVOLUTIONS[id] : null;
        const isEvo = evolvedSet.has(id);
        const isCursed = !!r.blessedCurse;
        const curProg = evo && this.relicProgress ? (this.relicProgress[id] || 0) : 0;
        const progStr = evo && !isEvo ? ` (${curProg}/${evo.target} avant Éveil)` : "";
        const label = isEvo && evo ? evo.evolvedName : (r.name || id);
        const desc = isEvo && evo ? evo.evolvedDesc : (r.desc || "");
        const fullTitle = `${label}${isEvo ? " (Éveillée ⭐)" : ""}${desc ? " — " + desc : ""}${progStr}`;
        const iconHtml = r.img
          ? `<img class="rl-ico ${isCursed ? "cursed" : ""}" src="assets/relics/${esc(r.img)}" alt="${esc(label)}">`
          : `<span class="rl-ico rl-ico-emoji ${isCursed ? "cursed" : ""}">${esc(r.icon || "◈")}</span>`;
        const badgeHtml = isEvo
          ? '<span class="rl-evo-star">⭐</span>'
          : isCursed
            ? '<span class="rl-evo-badge cursed">🩸</span>'
            : evo
              ? `<span class="rl-evo-badge">${curProg}/${evo.target}</span>`
              : "";
        return `<span class="rl-relic-wrap ${isEvo ? "evolved" : ""} ${isCursed ? "cursed" : ""}" title="${esc(fullTitle)}" data-fallback-icon="${esc(r.icon || "◈")}">
          ${iconHtml}
          ${badgeHtml}
        </span>`;
      }).join("");

      bar.innerHTML = `${relicsHtml}<span class="chip" title="Ryō disponibles pour le Marchand et la Forge">💰 ${this.ryo}</span><span class="chip" title="Chance : améliore la rareté des récompenses et événements">🍀 ${this.luck}</span>`;

      bar.querySelectorAll(".rl-relic-wrap img").forEach(img => {
        img.onerror = () => {
          const wrap = img.closest(".rl-relic-wrap");
          const b = document.createElement("b");
          b.textContent = (wrap && wrap.dataset.fallbackIcon) || "◈";
          b.title = wrap ? wrap.title : "";
          img.replaceWith(b);
        };
      });
    };
    RoguelikeMode.updateRelicsHud();
  }
  // 10. Lisibilité Tactique : Prévisualisation PV/Létal + Glossaire Mots-Clés + Total Dégâts Entrants
  const KEYWORD_GLOSSARY = [
    { match: c => c.setStance === "vanguard" || /avant-garde/i.test(c.desc || ""), label: "⚔️ Avant-garde", desc: "+25% dégâts sur tes attaques, mais tu subis +2 dégâts par coup ennemi." },
    { match: c => c.setStance === "retreat" || /repli/i.test(c.desc || ""), label: "🛡️ Repli", desc: "+3 Bouclier sur tes défenses, mais -2 dégâts sur tes attaques." },
    { match: c => c.element === "katon" || c.applyBurn || c.doubleBurn, label: "🔥 Katon / Brûlure", desc: "Inflige des dégâts perçants en fin de tour. Frappe avec un Raiton pour déclencher Orage Kirin !" },
    { match: c => c.element === "raiton", label: "⚡ Raiton / Kirin", desc: "Sur une cible Brûlée : consomme la Brûlure pour +10 dégâts perçants et -4 ATK ennemie." },
    { match: c => c.applySharinganMark, label: "👁️ Marque Sharingan", desc: "Ta prochaine attaque contre cette cible inflige +50% dégâts." },
    { match: c => c.opening, label: "⚡ Ouverture", desc: "Bonus déclenché uniquement si cette carte est la 1ère jouée du tour." },
    { match: c => c.exhaust, label: "🔥 Éphémère", desc: "Retirée du combat après utilisation (revient au combat suivant)." },
    { match: c => c.retain, label: "🔒 Rétention", desc: "Reste dans ta main en fin de tour au lieu d'être défaussée." },
    { match: c => c.innate || (c.seal && c.seal.id === "seal_senpo"), label: "🧭 Inné (T1)", desc: "Démarre toujours dans ta main au Tour 1 de chaque combat." },
    { match: c => c.piercing, label: "🗡️ Perçant", desc: "Ignore complètement le Bouclier ennemi." }
  ];

  const clearCardHoverPreviews = () => {
    document.querySelectorAll(".hp-dmg-preview").forEach(el => el.remove());
    document.querySelectorAll(".lethal-preview-badge").forEach(el => el.remove());
    const kwBox = $("card-keyword-tooltip");
    if (kwBox) kwBox.style.display = "none";
    $("mini-card-preview")?.remove();
  };

  const showHpPreviewOnBar = (barWrap, enemy, totalDmg, piercing) => {
    if (!barWrap || !enemy || enemy.hp <= 0 || totalDmg <= 0) return;
    const hpDmg = piercing ? totalDmg : Math.max(0, totalDmg - (enemy.shield || 0));
    if (hpDmg <= 0) return;
    const hpPct = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
    const dmgPct = Math.min(hpPct, (hpDmg / enemy.maxHp) * 100);
    const barBg = barWrap.querySelector(".hp-bar-bg, .ft-hp-bg");
    if (barBg) {
      const seg = document.createElement("div");
      seg.className = "hp-dmg-preview";
      seg.style.left = `${Math.max(0, hpPct - dmgPct)}%`;
      seg.style.width = `${dmgPct}%`;
      barBg.appendChild(seg);
    }
    if (hpDmg >= enemy.hp) {
      const skull = document.createElement("span");
      skull.className = "lethal-preview-badge";
      skull.textContent = "💀 LÉTAL";
      barWrap.appendChild(skull);
    }
  };

  const showCardHoverPreviews = (card) => {
    clearCardHoverPreviews();
    if (!card || typeof state === "undefined" || !state.player) return;

    // 1. Prévisualisation PV & Létal sur la/les cible(s)
    if (typeof computeCardPreviewStats === "function") {
      const prev = computeCardPreviewStats(card);
      const isMini = typeof MiniRun !== "undefined" && MiniRun.active;
      const isScout = typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && currentStageIndex === 4;
      const isSerpentRL = typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && currentStageIndex === 5 && typeof Forest !== "undefined" && Forest.move && Forest.move(state.enemy)?.constrict;
      const playable = !state.player.sacrificeMode && prev.effectiveCost <= state.player.chakra &&
        (card.cloneCost || 0) <= state.player.clones && (!card.sacrificeAllClones || state.player.clones > 0);
      const fatalTrap = playable && getWireTrapDamage() >= state.player.shield + state.player.hp;
      let totalDmg = prev.effectiveDmg || 0;
      if (card.multiHitBase && totalDmg > 0) {
        const hits = Math.min(card.maxMultiHits || 8, card.multiHitBase + (card.multiHitPerClone || 0) * (state.player.clones || 0));
        totalDmg *= hits;
      }
      const counterWarning = playable ? watchfulCounterWarning() : "";
      if (playable && (isMini || isScout || isSerpentRL || counterWarning)) {
        const serpentWarn = isSerpentRL && prev.effectiveShield > 0
          ? ((state.player.shield + prev.effectiveShield >= (Forest.move(state.enemy)?.dmg || 6))
            ? gameText("Constriction évitée (pioche préservée)")
            : gameText("Bloque 6 pour éviter −1 pioche"))
          : "";
        const warning = isMini ? MiniRun.cardWarning(card, prev) : counterWarning || getWireTrapWarning(card) || serpentWarn;
        if (totalDmg > 0 || warning) {
          const preview = document.createElement("div");
          preview.id = "mini-card-preview";
          const damage = Math.min(state.enemy.hp, Math.max(0, totalDmg - (card.piercing ? 0 : state.enemy.shield || 0)));
          const attack = totalDmg > 0 && !fatalTrap ? gameText(state.enemy.name) + " · −" + damage + " " + gameText("PV") : "";
          const opening = attack && state.enemy.marked && (isMini || state.enemy.guardCounter) ? gameText("Riposte +50 %") : "";
          preview.textContent = [attack, opening, warning].filter(Boolean).join("   |   ");
          document.getElementById("enemy-box").appendChild(preview);
        }
      }
      if (totalDmg > 0 && !fatalTrap) {
        const isForest = typeof Forest !== "undefined" && Forest.active && Forest.active();
        if (isForest && Forest.enemies) {
          const cards = document.querySelectorAll("#forest-targets .forest-target");
          Forest.enemies.forEach((e, idx) => {
            if (!e || e.hp <= 0) return;
            if (!card.aoe && idx !== Forest.target) return;
            const wrap = cards[idx] ? cards[idx].querySelector(".ft-hp-wrap") : null;
            showHpPreviewOnBar(wrap, e, totalDmg, !!card.piercing);
          });
        } else if (state.enemy && state.enemy.hp > 0) {
          const wrap = document.querySelector("#enemy-box .hp-bar-wrap");
          showHpPreviewOnBar(wrap, state.enemy, totalDmg, !!card.piercing);
        }
      }
    }

    // 2. Infobulle Mots-Clés
    const hits = KEYWORD_GLOSSARY.filter(k => k.match(card));
    if (hits.length > 0) {
      let kwBox = $("card-keyword-tooltip");
      if (!kwBox) {
        kwBox = document.createElement("div");
        kwBox.id = "card-keyword-tooltip";
        document.body.appendChild(kwBox);
      }
      kwBox.innerHTML = hits.map(k => `<div class="kw-row"><strong>${k.label}</strong><span>${k.desc}</span></div>`).join("");
      kwBox.style.display = "flex";
    }
  };

  // Délégation d'événements propre sur #hand pour les aperçus au survol
  const handContainer = $("hand");
  if (handContainer) {
    handContainer.addEventListener("mouseover", (e) => {
      const cardEl = e.target.closest(".card");
      if (!cardEl || typeof state === "undefined" || !Array.isArray(state.hand)) return;
      const cards = [...handContainer.querySelectorAll(".card")];
      const idx = cards.indexOf(cardEl);
      if (idx >= 0 && state.hand[idx]) showCardHoverPreviews(state.hand[idx]);
    });
    handContainer.addEventListener("mouseout", (e) => {
      if (!e.relatedTarget || !e.relatedTarget.closest("#hand .card")) {
        clearCardHoverPreviews();
      }
    });
    handContainer.addEventListener("click", clearCardHoverPreviews);
  }

  // 11. Total des dégâts entrants (multi-cibles & solo) + Aura Brûlure (.is-burning)
  const syncThreatAndBurning = () => {
    const narutoBox = $("naruto-box");
    if (!narutoBox || typeof state === "undefined" || !state.player) return;
    let threatEl = $("incoming-threat-badge");
    if (!threatEl) {
      threatEl = document.createElement("div");
      threatEl.id = "incoming-threat-badge";
      narutoBox.insertBefore(threatEl, narutoBox.firstChild);
    }

    const inCombat = typeof storyPhase !== "undefined" && storyPhase === "combat" && !(typeof isGameOver !== "undefined" && isGameOver);
    const hideIntent = typeof hasOwnedRelic === "function" && hasOwnedRelic("relic_masque_anbu");
    if (!inCombat || hideIntent) {
      threatEl.style.display = "none";
      return;
    }

    let totalIncoming = 0;
    const vgExtra = state.player.stance === "vanguard" ? 2 : 0;
    const isForest = typeof Forest !== "undefined" && Forest.active && Forest.active();
    if (isForest && Forest.alive) {
      Forest.alive().forEach(e => {
        const m = Forest.move(e);
        if (!m || (m.interrupt && Forest.turnDamage >= m.interrupt)) return;
        const str = (e.strength || 0) + (e.rage || 0) + (m.interrupt ? e.strengthOnUnbrokenChannel || 0 : 0);
        const wk = e.weakened || 0;
        if (m.multiHit) {
          totalIncoming += m.multiHit * (Math.max(1, (m.hitDmg || 0) + str - wk) + vgExtra);
        } else if (m.dmg) {
          totalIncoming += Math.max(1, m.dmg + str + (e.samehadaCharge || 0) + (state.player.chakraSpentThisTurn >= 4 ? e.samehadaVoracity || 0 : 0) - wk) + vgExtra;
        }
      });
      // Aura de brûlure sur les ennemis en feu
      const cards = document.querySelectorAll("#forest-targets .forest-target");
      Forest.enemies.forEach((e, idx) => {
        if (cards[idx]) cards[idx].classList.toggle("is-burning", !!(e && e.hp > 0 && e.burn > 0));
      });
    } else if (state.enemy && state.enemy.hp > 0 && typeof STAGES !== "undefined") {
      const stage = STAGES[currentStageIndex];
      const pat = (stage && stage.hasPhase2 && state.enemy.inPhase2) ? (state.enemy.phase2Pattern || stage.phase2Pattern) : (state.enemy.pattern || stage?.pattern);
      const m = pat ? pat[(state.enemy.turnCount - 1) % pat.length] : null;
      if (m) {
        const str = (state.enemy.strength || 0) + (state.enemy.rage || 0);
        const wk = state.enemy.weakened || 0;
        if (m.multiHit) totalIncoming = m.multiHit * (Math.max(1, (m.hitDmg || 0) + str - wk) + vgExtra);
        else if (m.dmg) totalIncoming = Math.max(1, m.dmg + tacticalDamageBonus(m) + str - wk) + vgExtra;
        if (state.enemy.isChanneling) totalIncoming += Math.max(1, (state.enemy.channelSpellDmg || 28) + str - wk) + vgExtra;
      }
      const eBox = $("enemy-box");
      if (eBox) eBox.classList.toggle("is-burning", !!(state.enemy.burn > 0));
    }

    if (totalIncoming <= 0) {
      threatEl.style.display = "none";
      return;
    }
    const netLoss = Math.max(0, totalIncoming - (state.player.shield || 0));
    threatEl.style.display = "inline-flex";
    threatEl.className = netLoss === 0 ? "threat-safe" : "threat-danger";
    threatEl.innerHTML = netLoss === 0
      ? `🛡️ ${totalIncoming} entrants · <strong>Bloqué</strong>`
      : `⚠️ ${totalIncoming} entrants · <strong>-${netLoss} PV nets</strong>`;
  };

  if (typeof updateUI === "function") {
    const _uPrev = updateUI;
    updateUI = function () {
      _uPrev.apply(this, arguments);
      syncThreatAndBurning();
    };
  }
  // 12. Drag-and-Drop + Flèche de Ciblage SVG Courbe (Souris & Tactile, sans casser le clic simple)
  (function initCardDragTargeting() {
    const handEl = $("hand");
    if (!handEl || typeof window === "undefined" || !window.addEventListener) return;

    let svg = $("targeting-arrow-svg");
    if (!svg && document.body) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.id = "targeting-arrow-svg";
      svg.setAttribute("aria-hidden", "true");
      svg.innerHTML = `<path id="targeting-arrow-glow" class="ta-glow"></path><path id="targeting-arrow-path" class="ta-path"></path><polygon id="targeting-arrow-head" class="ta-head" points="0,-10 22,0 0,10"></polygon>`;
      document.body.appendChild(svg);
    }

    let dragState = null;

    const cleanupDrag = () => {
      if (dragState && dragState.cardEl) {
        dragState.cardEl.classList.remove("is-dragging-card");
      }
      document.querySelectorAll(".drag-target-hover").forEach(el => el.classList.remove("drag-target-hover"));
      if (svg) svg.classList.remove("active", "ta-attack", "ta-skill");
      dragState = null;
    };

    const drawArrow = (x0, y0, x1, y1, isAttack) => {
      if (!svg) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      const cx = (x0 + x1) / 2;
      const cy = Math.min(y0, y1) - Math.max(70, Math.abs(x1 - x0) * 0.22);
      const d = `M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      const pGlow = svg.querySelector("#targeting-arrow-glow");
      const pMain = svg.querySelector("#targeting-arrow-path");
      const head = svg.querySelector("#targeting-arrow-head");
      if (pGlow) pGlow.setAttribute("d", d);
      if (pMain) pMain.setAttribute("d", d);
      if (head) {
        const ang = Math.atan2(y1 - cy, x1 - cx) * (180 / Math.PI);
        head.setAttribute("transform", `translate(${x1.toFixed(1)},${y1.toFixed(1)}) rotate(${ang.toFixed(1)})`);
      }
      svg.classList.toggle("ta-attack", !!isAttack);
      svg.classList.toggle("ta-skill", !isAttack);
      svg.classList.add("active");
    };

    handEl.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      if (typeof storyPhase === "undefined" || storyPhase !== "combat") return;
      if (typeof state === "undefined" || !Array.isArray(state.hand) || (state.player && state.player.sacrificeMode)) return;
      const cardEl = e.target.closest(".card");
      if (!cardEl) return;
      const cards = [...handEl.querySelectorAll(".card")];
      const idx = cards.indexOf(cardEl);
      if (idx < 0 || !state.hand[idx]) return;
      const rect = cardEl.getBoundingClientRect();
      dragState = {
        idx,
        card: state.hand[idx],
        cardEl,
        startX: e.clientX,
        startY: e.clientY,
        originX: rect.left + rect.width / 2,
        originY: rect.top + 14,
        active: false
      };
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragState) return;
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      if (!dragState.active) {
        if (Math.hypot(dx, dy) < 18) return;
        dragState.active = true;
        dragState.cardEl.classList.add("is-dragging-card");
      }
      const isAtk = (dragState.card.dmg || 0) > 0 || dragState.card.type === "attaque" || dragState.card.type === "taijutsu";
      drawArrow(dragState.originX, dragState.originY, e.clientX, e.clientY, isAtk);

      // Surbrillance & sélection automatique de cible en combat multi-ennemis
      document.querySelectorAll(".drag-target-hover").forEach(el => el.classList.remove("drag-target-hover"));
      const under = document.elementFromPoint(e.clientX, e.clientY);
      const ft = under && under.closest ? under.closest("#forest-targets .forest-target:not(.is-defeated)") : null;
      if (ft && typeof Forest !== "undefined" && Forest.active && Forest.active()) {
        ft.classList.add("drag-target-hover");
        const targets = [...document.querySelectorAll("#forest-targets .forest-target")];
        const tIdx = targets.indexOf(ft);
        if (tIdx >= 0 && Forest.enemies && Forest.enemies[tIdx] && Forest.enemies[tIdx].hp > 0 && Forest.target !== tIdx) {
          Forest.target = tIdx;
          if (typeof Forest.render === "function") Forest.render();
        }
      } else {
        const soloBox = under && under.closest ? under.closest("#enemy-box") : null;
        if (soloBox && isAtk) soloBox.classList.add("drag-target-hover");
      }
    });

    window.addEventListener("pointerup", (e) => {
      if (!dragState) return;
      const wasActive = dragState.active;
      const idx = dragState.idx;
      const handRect = handEl.getBoundingClientRect();
      cleanupDrag();
      if (!wasActive) return;

      // Relâché dans l'arène au-dessus de la main -> joue la carte !
      if (e.clientY < handRect.top - 16 && typeof playCard === "function") {
        // Évite le double déclenchement avec le clic natif du navigateur
        handEl.dataset.suppressClick = "1";
        setTimeout(() => { handEl.dataset.suppressClick = ""; }, 90);
        playCard(idx);
      }
    });

    window.addEventListener("pointercancel", cleanupDrag);
    handEl.addEventListener("click", (e) => {
      if (handEl.dataset.suppressClick === "1") {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  })();
  // 13. Ambiance Menu Principal : Braises / Lucioles de Konoha (pause auto hors menu & reduce-motion)
  (function initMenuEmbers() {
    const menu = $("main-menu");
    if (!menu || typeof window === "undefined" || typeof requestAnimationFrame !== "function") return;
    if ($("menu-embers-canvas")) return;
    const canvas = document.createElement("canvas");
    canvas.id = "menu-embers-canvas";
    canvas.setAttribute("aria-hidden", "true");
    menu.insertBefore(canvas, menu.firstChild);
    const ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return;

    const embers = Array.from({ length: 24 }, (_, i) => ({
      x: ((i * 83) % 100) / 100,
      y: ((i * 47) % 100) / 100,
      r: 1.2 + (i % 4) * 0.7,
      vy: 0.00035 + (i % 5) * 0.00014,
      vx: ((i % 3) - 1) * 0.00012,
      phase: i * 0.9
    }));

    let rafId = null;
    const tick = (now) => {
      rafId = null;
      const hidden = menu.style.display === "none" || document.hidden || (document.body && document.body.classList.contains("reduce-motion"));
      if (hidden) return;
      const w = menu.clientWidth || window.innerWidth;
      const h = menu.clientHeight || window.innerHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      const t = (now || 0) * 0.0014;
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.y -= e.vy;
        e.x += e.vx + Math.sin(t + e.phase) * 0.00018;
        if (e.y < -0.04) { e.y = 1.04; e.x = ((e.x + 0.37) % 1 + 1) % 1; }
        const alpha = 0.22 + 0.42 * (0.5 + 0.5 * Math.sin(t * 1.8 + e.phase));
        const px = e.x * w;
        const py = e.y * h;
        const g = ctx.createRadialGradient(px, py, 0, px, py, e.r * 3.2);
        g.addColorStop(0, `rgba(255, 232, 168, ${alpha.toFixed(2)})`);
        g.addColorStop(0.45, `rgba(240, 138, 36, ${(alpha * 0.55).toFixed(2)})`);
        g.addColorStop(1, "rgba(240, 138, 36, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, e.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    };

    const startIfVisible = () => {
      if (!rafId && menu.style.display !== "none" && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };
    if (typeof MutationObserver !== "undefined") {
      new MutationObserver(startIfVisible).observe(menu, { attributes: true, attributeFilter: ["style"] });
    }
    document.addEventListener("visibilitychange", startIfVisible);
    startIfVisible();
  })();
} catch (e) {
  console.warn("ui_overhaul:", e);
}
