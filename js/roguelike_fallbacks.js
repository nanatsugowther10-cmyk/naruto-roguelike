// ==========================================================================
// ROGUELIKE · SALLES NON ÉCRITES (Fusion Jutsu, Autel de l'Abysse)
// --------------------------------------------------------------------------
// La carte du Roguelike peut générer des nœuds « fusion » et « abyss » et roguelike.js appelle
// openFusionModal / openAbyssShrineModal, mais ces méthodes n'ont jamais été écrites (aucun commit
// du dépôt ne les contient). Sans elles : TypeError, carte fermée, run bloqué.
// Ici : une salle « non disponible » avec un bouton Continuer. Chaque méthode n'est définie que si
// elle est absente, donc ta vraie implémentation, quand elle existera, prendra le dessus.
// ==========================================================================
(function () {
  if (typeof RoguelikeMode === "undefined") return;
  const RM = RoguelikeMode;

  const skipNode = function (node, label) {
    const overlay = document.getElementById("overlay");
    const picker = document.getElementById("rewards-picker");
    if (!overlay || !picker) {
      if (node) this.completedIds.add(node.id);
      this.openMapModal();
      return;
    }
    overlay.style.display = "flex";
    document.getElementById("overlay-title").innerText = label;
    document.getElementById("overlay-title").style.color = "#94a3b8";
    document.getElementById("overlay-sub").innerText = "Cette salle n'est pas encore disponible. Tu poursuis ta route.";
    picker.innerHTML = "";
    const btn = document.createElement("button");
    btn.className = "menu-btn primary-btn";
    btn.style.padding = "10px 22px";
    btn.textContent = "Continuer";
    btn.onclick = () => {
      overlay.style.display = "none";
      if (node) this.completedIds.add(node.id);
      this.openMapModal();
    };
    picker.appendChild(btn);
  };

  const rooms = { openFusionModal: "Fusion Jutsu", openAbyssShrineModal: "Autel de l'Abysse" };
  Object.keys(rooms).forEach(name => {
    if (typeof RM[name] !== "function") RM[name] = function (node) { skipNode.call(this, node, rooms[name]); };
  });
})();
