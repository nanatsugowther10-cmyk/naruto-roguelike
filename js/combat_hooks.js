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
    if (typeof JutsuFlow !== "undefined" && JutsuFlow.resetCombat) JutsuFlow.resetCombat();
    if (typeof SecondWind !== "undefined" && SecondWind.resetCombat) SecondWind.resetCombat();
    _coreLoadStage(index);
    CombatHooks.emitLoadStage(index);
  };
}

// Synchronisation unique sur playCard (gère la remise de Sasuke Vallée de la Fin sur assets/characters/sasuke.png,
// les réductions/bonus de cartes, le combo, le Triple Signe et Second Souffle)
const _corePlayCard = typeof playCard === "function" ? playCard : null;
if (_corePlayCard) {
  playCard = function(idx, opts) {
    if (opts?._isMinatoEcho) return _corePlayCard(idx, opts);
    const card = state && state.hand ? state.hand[idx] : null;
    if (!card) {
      _corePlayCard(idx);
      return;
    }

    const beforePlayedCount = state.player ? (state.player.cardsPlayedThisTurn || 0) : 0;
    const beforeEnemyHp = state.enemy ? state.enemy.hp : 0;

    _corePlayCard(idx, opts);

    const played = state.player && (state.player.cardsPlayedThisTurn || 0) > beforePlayedCount;
    if (played) {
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

// Laisse le moteur résoudre la fin de tour avant de réinitialiser les effets annexes.
const _coreEndTurn = typeof endTurn === "function" ? endTurn : null;
if (_coreEndTurn) {
  endTurn = function() {
    if (storyPhase !== "combat" || window.__VIEWPORT_PAUSED__) return;
    if (isGameOver || busy) return;

    _coreEndTurn();
    if (typeof FunEngine !== "undefined" && FunEngine.onTurnReset) FunEngine.onTurnReset();
    if (typeof JutsuFlow !== "undefined" && JutsuFlow.resetTurn) JutsuFlow.resetTurn();
    CombatHooks.emitEndTurn({ stageIndex: currentStageIndex });
  };
}
