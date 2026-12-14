const assert = require("node:assert/strict");
const { context } = require("./forest.cjs");

const saveKey = "naruto_deckbuilder_save";
for (const language of ["fr", "en"]) {
  const { run, a, document, storage } = context(true, language);
  run('loadStage(1); saveGame(true)');
  const originalSave = storage.get(saveKey);
  const target = index => document.getElementById("forest-targets").children
    .find(el => el.dataset.duoIndex === String(index)).onclick();
  const play = id => run('playCard(state.hand.findIndex(card => card.id === ' + JSON.stringify(id) + '))');

  const finish = first => {
    run("Forest.startDuel()");
    assert.equal(a.getStage(), 10);
    assert.deepEqual(Array.from(a.state.hand, card => card.id), ["kage_bunshin", "rendan", "poing", "kawarimi"]);
    assert.equal(run("canSaveFromOptions()"), false);

    run("this.barrage = []; Forest.paintBarrage = (...args) => barrage.push(args)");
    target(first);
    play("kage_bunshin");
    assert.equal(run('computeCardPreviewStats(state.hand.find(card => card.id === "rendan")).effectiveDmg'), 16);
    assert.match(run('(() => { const r = state.hand.find(card => card.id === "rendan"); return formatDynamicCardDesc(r, computeCardPreviewStats(r)); })()'), /8.*4/);

    play("rendan");
    assert.deepEqual(Array.from(run("barrage[0]")), [first, 2, 16, 0]);
    play("poing");
    run("endTurn()");
    assert.equal(a.state.player.hp, first === 0 ? 46 : 53);

    while (a.getPhase() === "combat" && a.Forest.turns < 6) {
      target(0);
      for (const id of ["kage_bunshin", "rendan", "poing", "kyubi", "kawarimi", "kawarimi"]) {
        play(id);
        if (a.getPhase() !== "combat") break;
      }
      if (a.getPhase() === "combat") run("endTurn()");
    }
    assert.equal(a.getPhase(), "reward");
    assert.equal(a.Forest.firstKnockout, first === 0 ? "Kiba" : "Akamaru");
    assert.equal(document.getElementById("overlay-title").textContent, language === "fr" ? "Duel remporté" : "Duel Won");
    assert.equal(storage.get(saveKey), originalSave);
    return { turns: a.Forest.turns + 1, hp: a.state.player.hp };
  };

  const fast = finish(0);
  const safe = finish(1);
  assert(fast.turns < safe.turns);
  assert(safe.hp > fast.hp);
  const retryText = language === "fr" ? "Rejouer le duel" : "Retry Duel";
  document.getElementById("rewards-picker").children.find(button => button.textContent === retryText).onclick();
  assert.equal(a.getPhase(), "combat");
  assert.equal(a.Forest.firstKnockout, null);
  run("state.player.hp=0; checkPlayerDeath()");
  assert.equal(document.getElementById("overlay-title").textContent, language === "fr" ? "Duel perdu" : "Duel Lost");
  assert.equal(storage.get(saveKey), originalSave);

  run("Forest.practice=false; loadStage(10); Forest.enemies[0].hp=0; Forest.afterCard()");
  assert.equal(a.getPhase(), "combat", "Story still requires defeating both enemies");
  assert.equal(a.Forest.enemies[0].maxHp, 52);
}
console.log("PASS FR/EN duel, Rendan, both strategies, retry, and Story saves");
