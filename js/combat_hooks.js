// ==========================================
// COORDINATEUR CENTRAL DES HOOKS DE COMBAT & TOUR
// ==========================================
const CombatHooks = {
  _cardPlayedListeners: [],
  _endTurnListeners: [],
  _loadStageListeners: [],

  onCardPlayed(fn) {
    this._cardPlayedListeners.push(fn);
  },
  onEndTurn(fn) {
    this._endTurnListeners.push(fn);
  },
  onLoadStage(fn) {
    this._loadStageListeners.push(fn);
  },

  emitCardPlayed(ctx) {
    for (const fn of this._cardPlayedListeners) {
      fn(ctx);
    }
  },
  emitEndTurn(ctx) {
    for (const fn of this._endTurnListeners) {
      fn(ctx);
    }
  },
  emitLoadStage(index) {
    for (const fn of this._loadStageListeners) {
      fn(index);
    }
  }
};

// Synchronisation unique sur loadStage
const _coreLoadStage = typeof loadStage === "function" ? loadStage : null;
if (_coreLoadStage) {
  loadStage = function(index) {
    if (typeof FunEngine !== "undefined" && FunEngine.onTurnReset) FunEngine.onTurnReset();
    if (typeof JutsuFlow !== "undefined" && JutsuFlow.resetTurn) JutsuFlow.resetTurn();
    if (typeof SecondWind !== "undefined" && SecondWind.resetCombat) SecondWind.resetCombat();
    _coreLoadStage(index);
    CombatHooks.emitLoadStage(index);
  };
}

// Synchronisation unique sur playCard (gère la remise de Sasuke Vallée de la Fin sur assets/characters/sasuke.png,
// les réductions/bonus de cartes, le combo, le Triple Signe et Second Souffle)
const _corePlayCard = typeof playCard === "function" ? playCard : null;
if (_corePlayCard) {
  playCard = function(idx) {
    const card = state && state.hand ? state.hand[idx] : null;
    if (!card) {
      _corePlayCard(idx);
      return;
    }

    const beforePlayedCount = state.player ? (state.player.cardsPlayedThisTurn || 0) : 0;
    const beforeEnemyHp = state.enemy ? state.enemy.hp : 0;

    let appliedDiscount = 0;
    if (card.cloneDiscount && state.player.clones >= 1 && card.cost >= card.cloneDiscount) {
      appliedDiscount = card.cloneDiscount;
      card.cost -= appliedDiscount;
    }

    _corePlayCard(idx);

    if (appliedDiscount > 0) {
      card.cost += appliedDiscount;
    }

    const played = state.player && (state.player.cardsPlayedThisTurn || 0) > beforePlayedCount;
    if (played) {
      if (card.lowHpExtraChakra && state.player.hp <= Math.floor(state.player.maxHp / 2)) {
        state.player.chakra += card.lowHpExtraChakra;
        if (typeof JuiceFX !== "undefined" && JuiceFX.popStat) JuiceFX.popStat("chakra-display");
        if (typeof updateUI === "function") updateUI();
      }

      const playedCard = state._lastPlayedCard || card;
      if (typeof FunEngine !== "undefined" && FunEngine.onCardPlayed) {
        FunEngine.onCardPlayed(playedCard);
        if (state.enemy && state.enemy.hp < beforeEnemyHp && (beforeEnemyHp - state.enemy.hp) >= 16 && typeof spawnFloatingText === "function") {
          spawnFloatingText("enemy-box", "FRAPPE LOURDE !", "damage");
        }
      }
      if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.triggerSoulChain && ((playedCard.cost || 0) === 0 || playedCard.opening)) {
        RoguelikeMode.triggerSoulChain("triple_sign");
      }
    }

    // Les bonus déclenchés par les hooks ci-dessus (ex. Triple Signe) peuvent achever l'ennemi APRÈS le
    // contrôle de victoire du moteur : on revérifie ici pour ne jamais laisser un ennemi à 0 PV sans victoire.
    if (typeof isGameOver !== "undefined" && !isGameOver && typeof storyPhase !== "undefined" && storyPhase === "combat" && state.enemy) {
      const forestOn = typeof Forest !== "undefined" && Forest.active && Forest.active();
      if (forestOn) {
        if (Forest.alive && !Forest.alive().length) Forest.afterCard();
      } else if (state.enemy.hp <= 0) {
        handleStageVictory();
      }
    }

    if (typeof SecondWind !== "undefined" && SecondWind.checkTrigger) {
      SecondWind.checkTrigger();
    }
    CombatHooks.emitCardPlayed({ card, played, beforeEnemyHp });
  };
}

// Synchronisation unique sur endTurn (tactique d'abord, puis fin de tour moteur, puis reset des compteurs de tour)
const _coreEndTurn = typeof endTurn === "function" ? endTurn : null;
if (_coreEndTurn) {
  endTurn = function() {
    if (typeof isGameOver !== "undefined" && isGameOver) {
      _coreEndTurn();
      return;
    }
    if (typeof busy !== "undefined" && busy) {
      _coreEndTurn();
      return;
    }

    const isForestActive = typeof Forest !== "undefined" && Forest.active && Forest.active();
    const stage = typeof STAGES !== "undefined" ? STAGES[currentStageIndex] : null;
    const activePattern = (stage && stage.hasPhase2 && state.enemy && state.enemy.inPhase2) ? stage.phase2Pattern : stage?.pattern;
    const move = activePattern && state.enemy && state.enemy.turnCount ? activePattern[(state.enemy.turnCount - 1) % activePattern.length] : null;

    let extraTacticalDmg = 0;
    let tacticalReason = "";
    if (!isForestActive && state.enemy && state.enemy.hp > 0 && move) {
      if (move.noCloneBonus && state.player.clones === 0) {
        extraTacticalDmg += move.noCloneBonus;
        tacticalReason = ` (+${move.noCloneBonus} sans clone)`;
      }
      if (move.busyTurnBonus && state.player.cardsPlayedThisTurn >= 3) {
        extraTacticalDmg += move.busyTurnBonus;
        tacticalReason = ` (+${move.busyTurnBonus} pour ≥3 cartes jouées)`;
      }
    }

    if (extraTacticalDmg > 0 && move) {
      const origDmg = move.dmg || 0;
      const origIntent = move.intent;
      move.dmg = origDmg + extraTacticalDmg;
      move.intent = `${origIntent}${tacticalReason}`;
      const logEl = document.getElementById("log");
      if (logEl) {
        logEl.innerText = `⚠️ Contre-attaque tactique : ${stage.name}${tacticalReason} !`;
      }
      _coreEndTurn();
      move.dmg = origDmg;
      move.intent = origIntent;
    } else {
      _coreEndTurn();
    }

    if (typeof FunEngine !== "undefined" && FunEngine.onTurnReset) FunEngine.onTurnReset();
    if (typeof JutsuFlow !== "undefined" && JutsuFlow.resetTurn) JutsuFlow.resetTurn();
    CombatHooks.emitEndTurn({ stageIndex: currentStageIndex });
  };
}
