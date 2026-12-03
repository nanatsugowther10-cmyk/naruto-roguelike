/* UI OVERHAUL v1 — aucune logique de jeu modifiée, uniquement de la présentation. */
try {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;

  // 1 unité de design = 1 px d'une scène 1920×1080, mise à l'échelle de la fenêtre
  const fit = () => root.style.setProperty("--u", Math.min(innerWidth / 1920, innerHeight / 1080).toFixed(4));
  addEventListener("resize", fit); fit();

  // Marqueur « run roguelike » (le body voit sa classe réécrite par le jeu, on utilise <html>)
  setInterval(() => root.classList.toggle("rl", typeof RoguelikeMode !== "undefined" && !!RoguelikeMode.active), 400);

  // Pioche / défausse déplacées dans les coins du bas
  if ($("deck-info")) document.body.appendChild($("deck-info"));

  // Main en éventail
  const hand = $("hand");
  if (hand) {
    const fan = () => {
      const cards = [...hand.querySelectorAll(".card")], n = cards.length;
      cards.forEach((c, i) => {
        const d = i - (n - 1) / 2;
        c.style.setProperty("--fr", (d * 3.5).toFixed(2) + "deg");
        c.style.setProperty("--fy", (d * d * 1.6).toFixed(2) + "%");
      });
    };
    new MutationObserver(fan).observe(hand, { childList: true });
    fan();
  }

  // Orbe de chakra : « Chakra : 3 / 3 » → 3 /3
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

  // Reliques : icônes + Ryō + Chance (au lieu d'une ligne de texte)
  if (typeof RoguelikeMode !== "undefined" && typeof RELICS_POOL !== "undefined") {
    const original = RoguelikeMode.updateRelicsHud;
    RoguelikeMode.updateRelicsHud = function () {
      original.call(this);
      const bar = $("relics-bar");
      if (!bar) return;
      const esc = s => String(s).replace(/"/g, "&quot;");
      bar.innerHTML = [...this.ownedRelicIds].map(id => {
        const r = RELICS_POOL.find(x => x.id === id) || {};
        return `<img class="rl-ico" src="assets/relics/relic_${id}.png" title="${esc(r.name || id)}" alt="">`;
      }).join("") + `<span class="chip">💰 ${this.ryo}</span><span class="chip">🍀 ${this.luck}</span>`;
      bar.querySelectorAll("img").forEach(img => {
        img.onerror = () => { const b = document.createElement("b"); b.textContent = "◈"; b.title = img.title; img.replaceWith(b); };
      });
    };
    RoguelikeMode.updateRelicsHud();
  }
} catch (e) { console.warn("ui_overhaul:", e); }
