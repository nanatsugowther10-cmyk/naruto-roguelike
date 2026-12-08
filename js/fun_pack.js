// ==========================================
// GAMEPLAY FUN PACK (RYTHME, RACCOURCIS & STYLE COMBO)
// ==========================================
const FunEngine = {
  comboChain: 0,
  lastTurnDamage: 0,

  onCardPlayed(card) {
    this.comboChain++;
    const logEl = document.getElementById("log");
    if (this.comboChain >= 3 && logEl && !logEl.innerText.includes("Finisher") && !logEl.innerText.includes("Combo")) {
      logEl.innerText = `⚡ Enchaînement x${this.comboChain} ! ${logEl.innerText}`;
    }
    this.updateStyleBadge();
  },

  onTurnReset() {
    this.comboChain = 0;
    this.updateStyleBadge();
  },

  updateStyleBadge() {
    let badge = document.getElementById("combo-style-badge");
    if (!badge) {
      const footer = document.querySelector("footer");
      if (!footer) return;
      badge = document.createElement("div");
      badge.id = "combo-style-badge";
      footer.insertBefore(badge, document.getElementById("hand"));
    }
    if (this.comboChain <= 1) {
      badge.style.display = "none";
      return;
    }
    badge.style.display = "inline-flex";
    const tier = this.comboChain >= 5 ? "🔥 SHINOBI FURIE" : this.comboChain >= 3 ? "⚡ RYTHME SOUTENU" : "✨ ENCHAÎNEMENT";
    badge.innerText = `${tier} · ${this.comboChain} cartes jouées ce tour`;
  }
};

// Note : Les raccourcis clavier configurables (1-9, Espace/E, F, A) sont gérés de façon unique dans js/game.js (KeybindsConfig).
