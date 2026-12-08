// ==========================================
// GAMEPLAY FUN PACK (COMPTEUR COMBO INTERNE · SILENCIEUX)
// ==========================================
const FunEngine = {
  comboChain: 0,
  lastTurnDamage: 0,

  onCardPlayed(card) {
    this.comboChain++;
  },

  onTurnReset() {
    this.comboChain = 0;
  },

  updateStyleBadge() {
    const badge = document.getElementById("combo-style-badge");
    if (badge) badge.style.display = "none";
  }
};

// Note : Les raccourcis clavier configurables (1-9, Espace/E, F, A) sont gérés de façon unique dans js/game.js (KeybindsConfig).
