const assert = require("node:assert/strict");
const { context } = require("./forest.cjs");

for (const language of ["fr", "en"]) {
  const { run, a, document, storage } = context(true, language);
  const picker = document.getElementById("rewards-picker");
  run('loadStage(1); saveGame(true)');
  storage.set(run("RoguelikeMode.SAVE_RUN_KEY"), "saved expedition");
  const originalSaves = new Map(storage);
  run('MiniRun.start("TEST-MINI")');
  const opening = Array.from(a.state.hand, card => card.id);
  assert.equal(a.getStage(), 4);
  assert.equal(a.getPhase(), "combat");
  assert.equal(run("canSaveFromOptions()"), false);

  run('state.hand=[{...CARDS_POOL[1]},{...CARDS_POOL[1]}]; playCard(0); playCard(0)');
  assert.equal(a.state.player.stance, "retreat");
  assert.equal(a.state.player.shield, 15, "A second defense benefits from Retreat");
  assert.equal(run("computeCardPreviewStats(CARDS_POOL[0]).effectiveDmg"), 3);
  assert.match(run("formatDynamicCardDesc(CARDS_POOL[1], computeCardPreviewStats(CARDS_POOL[1]))"), /prochain tour|next turn/);
  run("endTurn()");
  assert.equal(a.state.player.stance, "neutral");
  assert.equal(run("computeCardPreviewStats(CARDS_POOL[0]).effectiveDmg"), 5);
  run('MiniRun.start("TEST-MINI")');


  run('state.player.wireTrapDmg=4; state.player.cardsPlayedThisTurn=3; state.player.shield=1');
  assert.match(run('MiniRun.cardWarning(CARDS_POOL[0], {effectiveDmg:5})'), /−3 (PV|HP).*−1/);
  const win = () => run("Forest.enemies[0].hp=0; Forest.afterCard()");
  win();
  assert.equal(picker.children.length, 3);
  assert.doesNotMatch(document.getElementById("overlay-sub").textContent, /Neji|[Ss]erpent/);
  const hp = a.state.player.hp;
  const choose = picker.children[1].onclick;
  choose();
  assert.equal(a.getStage(), 5);
  assert.equal(a.state.player.hp, hp);
  assert.equal(a.state.hand[0].id, "garde_concentree");
  assert.equal(a.state.hand[0].channelBonus, 0);
  run('state.player.shield=50; endTurn(); state.player.shield=50; endTurn(); state.player.shield=50; endTurn()');
  assert.equal(a.state.hand[0].channelBonus, 2);
  assert.equal(run("computeCardPreviewStats(state.hand[0]).effectiveShield"), 13);
  run('playCard(0)');
  assert.equal(a.state.player.shield, 13);
  assert.equal(a.state.discard.find(card => card.id === "garde_concentree").channelBonus, 0);
  run('state.player.hp=state.player.maxHp');

  assert.equal(run("EventEngine.active"), false);
  choose();
  assert.equal(a.getStage(), 5);
  win();
  picker.children[0].onclick();
  assert.equal(a.getStage(), 11);
  assert.equal(a.state.hand[0].id, "rafale_clones");

  run("Forest.turns=2; Forest.turnDamage=10");
  assert.match(run("MiniRun.cardWarning(CARDS_POOL[3], {effectiveDmg:12})"), /interrompues|Interrupted/);
  run("state.player.shield=10");
  assert.match(run("MiniRun.cardWarning(CARDS_POOL[1], {effectiveShield:9})"), /suffisante|Enough/);
  run("Forest.turnDamage=20; state.player.shield=18; endTurn()");
  assert.equal(a.state.player.hp, hp);
  assert.equal(a.state.enemy.marked, false);

  run("Forest.turns=2; Forest.turnDamage=0; state.player.shield=18; endTurn()");
  assert.equal(a.state.player.hp, hp - 14);
  assert.equal(a.state.enemy.marked, true);
  assert.equal(run("computeCardPreviewStats(CARDS_POOL[0]).effectiveDmg"), 8);
  run('state.hand=[{...CARDS_POOL[0]}]; state.enemy.shield=0; playCard(0)');
  assert.equal(a.state.enemy.hp, a.state.enemy.maxHp - 8);
  assert.equal(a.state.enemy.marked, false);

  win();
  assert.match(document.getElementById("overlay-sub").textContent, /3\/3/);
  picker.children[0].onclick();
  assert.deepEqual(Array.from(a.state.hand, card => card.id), opening);
  assert.equal(a.getStage(), 4);
  run("state.player.hp=0; checkPlayerDeath()");
  assert.match(document.getElementById("overlay-sub").textContent, /0\/3/);
  assert.deepEqual(storage, originalSaves);

  run("MiniRun.active=false; loadStage(11)");
  assert.equal(a.state.enemy.maxHp, 96);
  assert.equal(a.state.enemy.strengthOnZeroCost, 1);
}
console.log("PASS FR/EN short expedition, blind rewards, both ways to answer 64 Palms, retry and save isolation");
