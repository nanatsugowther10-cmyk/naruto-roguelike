const assert = require("node:assert/strict");
const { context } = require("./forest.cjs");
const storyKey = "naruto_deckbuilder_save";

// All production scripts, in HTML order, including their combat and UI hooks.
for (const language of ["en", "fr"]) {
  const { run, a, document, storage } = context(true, language);
  const picker = document.getElementById("rewards-picker");
  const events = document.getElementById("event-choices");
  run("initNewGame()");
  events.children[2].onclick();
  assert.equal(a.state.player.shield, 5);
  run("loadStage(1);state.hand=[{...CARDS_POOL[3]}];state.player.clones=2");
  const hp = a.state.enemy.hp;
  run("playCard(0)");
  assert.equal(hp - a.state.enemy.hp, 16);

  const win = () => run("Forest.enemies.forEach(e=>e.hp=0);handleStageVictory()");
  const skip = () => picker.children.at(-1).onclick();
  for (const choice of [0, 1]) {
    run("loadStage(6)");
    win();
    picker.children[0].onclick();
    assert.equal(a.getPhase(), "branch");
    run("continueGame()");
    picker.children[choice].onclick();
    assert.equal(a.getStage(), 7 + choice);
    run("continueGame()");
    win();
    skip();
    assert.equal(a.getStage(), 8 - choice);
    win();
    skip();
    assert.equal(a.getPhase(), "rest");
    run("takeRest()");
    assert.equal(a.getStage(), 9);
  }

  const story = storage.get(storyKey);
  assert(story);
  run('RoguelikeMode.customSeed="test";RoguelikeMode.selectedRank=5;RoguelikeMode.launchConfiguredRun();RoguelikeMode.selectNode(RoguelikeMode.rows[0][0])');
  assert.equal(a.getPhase(), "combat");
  run('RoguelikeMode.pendingNode={id:"boss",type:"boss",row:10};loadStage(9);RoguelikeMode.applyRankAndModifierScaling(RoguelikeMode.pendingNode)');
  assert.equal(a.state.enemy.hp, 155);
  assert.equal(a.state.enemy.pattern[0].dmg, 12);
  assert.equal(a.STAGES[9].pattern[0].dmg, 10);
  run("state.player.shield=999;Forest.turns=5;Forest.turnDamage=40;Forest.endTurn()");
  assert.equal(a.getPhase(), "combat");
  run("RoguelikeMode.ryo=0;RoguelikeMode.saveRunState();RoguelikeMode.restoreSavedRun(RoguelikeMode.loadRunState())");
  assert.equal(run("RoguelikeMode.ryo"), 0);
  assert.equal(a.getStage(), 9);
  assert.equal(a.state.enemy.pattern[0].dmg, 12);
  run("state.player.hp=0;checkPlayerDeath()");
  assert.equal(a.getPhase(), "run_summary");
  assert.equal(storage.get(storyKey), story);
  run("continueGame()");
  assert.equal(a.state.enemy.pattern[0].dmg, 10);
}

// Simulate a reload with a different locale, including a card mid-upgrade.
{
  const fr = context(true, "fr");
  fr.run("loadStage(1);state.hand=[{...CARDS_POOL[0]}];upgradeCard(state.hand[0]);JutsuFlow.abilityCooldown=2;saveGame(true)");
  const en = context(true, "en");
  en.storage.set(storyKey, fr.storage.get(storyKey));
  en.run("continueGame()");
  assert.equal(en.a.state.hand.length, 1);
  assert.notEqual(en.a.state.hand[0].name, fr.a.state.hand[0].name);
  assert(en.a.state.hand[0].name.startsWith(en.a.CARDS_POOL[0].name));
  assert.equal(en.a.state.hand[0].dmg, fr.a.state.hand[0].dmg);
  assert.equal(en.run("JutsuFlow.abilityCooldown"), 2);
  assert.equal(en.run("localStorage.setItem=()=>{throw new Error('quota')};saveGame(true)"), false);
}

// MenuController creates this title after initial localization. These tooltips
// and image descriptions must also work when inserted after page load.
{
  const { run, document } = context(true, "en");
  run("MenuController.openStory()");
  const locale = run("ShinobiI18N");
  assert.equal(locale.tStr(document.getElementById("menu-view-subtitle").innerText), "Story Mode");
  const values = {
    alt: "Ennemi",
    title: "Chance : améliore la rareté des récompenses et événements"
  };
  const element = {
    getAttribute: key => values[key],
    setAttribute: (key, value) => { values[key] = value; }
  };
  locale.translateAttributes(element);
  assert.equal(values.alt, "Enemy");
  assert.match(values.title, /^Luck .*rare rewards and events/);
  const once = { ...values };
  locale.translateAttributes(element);
  assert.deepEqual(values, once);
}
console.log("PASS FR/EN integration");
