const assert = require('node:assert/strict');
const { context } = require('./forest.cjs');

const { run, storage, document } = context(true, 'en');
run(`
  AudioEngine.duckMusic = () => {};
  const playTechnique = id => {
    state.hand = [{ ...CARDS_POOL.find(card => card.id === id) }];
    state.player.chakra = 3;
    playCard(0);
  };
  loadStage(0);
  state.player.clones = 2;
  state.player.chakra = 3;
  state.enemy.shield = 10;
`);
assert.equal(run("computeCardPreviewStats(CARDS_POOL.find(c => c.id === 'naruto_rasenshuriken_legend')).effectiveDmg"), 30);
const before = run('state.enemy.hp');
run("playTechnique('naruto_rasenshuriken_legend')");
assert.equal(run('state.enemy.hp'), before - 30);
assert.equal(run('state.enemy.shield'), 10);
assert.equal(run("state.exhausted.some(c => c.id === 'naruto_rasenshuriken_legend')"), true);

run("loadStage(6); playTechnique('tenten_eventail_bashosen_legend')");
assert.equal(run('Forest.enemies.every(e => e.burn === 3)'), true);
run("loadStage(6); Forest.enemies[0].decoys = 1; playTechnique('tenten_eventail_bashosen_legend')");
assert.equal(run('Forest.enemies[0].burn'), 0);
assert.equal(run('Forest.enemies[1].burn'), 3);

run(`
  RoguelikeMode.customSeed = 'regression-act';
  RoguelikeMode.launchConfiguredRun();
  const bossNode = RoguelikeMode.rows.at(-1)[0];
  RoguelikeMode.rows.slice(0, -1).forEach(row => RoguelikeMode.completedIds.add(row[0].id));
  RoguelikeMode.pendingNode = bossNode;
  RoguelikeMode.currentNodeId = bossNode.id;
  loadStage(3);
  state.player.hp = 10;
  state.enemy.hp = 0;
  handleStageVictory();
`);
document.getElementById('rewards-picker').children.at(-1).onclick();
assert.equal(run('storyPhase'), 'boss_relic');
assert.equal(run('RoguelikeMode.loadRunState().bossRelicHeal'), 25);
const chest = document.getElementById('roguelike-event-special-modal');
assert.match(chest.innerHTML, /Heal 25 HP before entering Act 2/);
const healed = run('state.player.hp');
const findChoiceBox = chest.querySelector.bind(chest);
const bossChoices = findChoiceBox('#rl-boss-relic-choices');
// The shared VM DOM creates fresh query results. Bind the real choice container for this test.
chest.querySelector = selector => selector === '#rl-boss-relic-choices' ? bossChoices : findChoiceBox(selector);
run('RoguelikeMode.restoreSavedRun(RoguelikeMode.loadRunState())');
assert.equal(run('storyPhase'), 'boss_relic');
assert.equal(run('state.player.hp'), healed);
assert.match(bossChoices.children[0].innerHTML, /Max Chakra 4.*Relic slots 3/);
assert.match(bossChoices.children[1].innerHTML, /HP 50\/70 \(\+10\).*Luck 15.*Rerolls 2/);
assert.match(bossChoices.children[2].innerHTML, /HP 60\/60 \(\+20\).*Random upgrades: 2/);
run('state.player.hp = 57');
assert.equal(run('getBossRelicOutcome(BOSS_RELICS_POOL[2].bonuses, RoguelikeMode).hp'), 60);
assert.equal(run('state.player.hp'), 57);
run('state.player.hp = ' + healed);
const choose = bossChoices.children[0].onclick;
choose();
choose();
assert.equal(run('RoguelikeMode.act'), 2);
assert.equal(run('RoguelikeMode.bossRelicIds.length'), 1);
assert.equal(run('state.player.maxChakra'), 4);
assert.equal(run('RoguelikeMode.loadRunState().previousActFloors'), 11);
assert.match(document.getElementById('rl-map-sub').innerText, /Act 2\/2.*Floor 0\/11.*Elites: 0/);
const act2Rows = run('JSON.stringify(RoguelikeMode.rows)');
assert.equal(run(`
  (() => {
    const opening = RoguelikeMode.rows[0][0];
    const next = RoguelikeMode.rows[1].filter(node => opening.next.includes(node.id));
    return next.map(node => node.type).join(',');
  })()
`), 'merchant,combat,elite');


run(`
  RoguelikeMode.restoreSavedRun(RoguelikeMode.loadRunState());
`);
assert.equal(run('JSON.stringify(RoguelikeMode.rows)'), act2Rows);
run(`
  const last = RoguelikeMode.rows.at(-1)[0];
  RoguelikeMode.rows.slice(0, -1).forEach(row => RoguelikeMode.completedIds.add(row[0].id));
  RoguelikeMode.currentNodeId = last.id;
  RoguelikeMode.pendingNode = last;
  loadStage(14);
  state.enemy.hp = 0;
  handleStageVictory();
`);
document.getElementById('rewards-picker').children.at(-1).onclick();
assert.equal(run('storyPhase'), 'run_summary');
assert.match(document.getElementById('overlay-sub').innerText, /Étapes : 22/);
assert.equal(JSON.parse(storage.get('naruto_roguelike_run_history_v1'))[0].floor, 22);

run('RoguelikeMode.active = true; loadStage(5); Forest.turns = 1; state.player.shield = 6; endTurn()');
assert.equal(run('state.hand.length'), 4);
run("loadStage(5); Forest.turns = 1; state.player.stance = 'vanguard'; state.player.shield = 6; endTurn()");
assert.equal(run('state.hand.length'), 3);
assert.match(run("CARDS_POOL.find(c => c.id === 'sasuke_chidori_nagashi').desc"), /12 piercing damage and gain 8 Block/);
console.log('PASS: Legendary resolution, per-target Burn, boss reward resume, two-act history, Constriction and English card stats');
