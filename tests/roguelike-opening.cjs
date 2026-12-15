const assert = require('node:assert/strict');
const { context } = require('./forest.cjs');

for (const language of ['fr', 'en']) {
  const { run, a, document } = context(true, language);
  run(`
    AudioEngine.duckMusic = () => {};
    RoguelikeMode.customSeed = 'opening-check';
    RoguelikeMode.launchConfiguredRun();
    const first = RoguelikeMode.getSelectableNodes()[0];
    first.stagePool = [4];
    RoguelikeMode.selectNode(first);
    state.hand = [{ ...CARDS_POOL.find(c => c.id === 'kawarimi') }];
    playCard(0);
  `);
  assert.equal(a.state.player.stance, 'retreat');
  run('endTurn()');
  assert.equal(a.state.player.stance, 'neutral');
  run('endTurn()');
  assert.equal(run('getWireTrapSafeCards()'), 2);

  const hpBefore = a.state.player.hp;
  run(`
    state.player.shield = 2;
    state.hand = Array.from({ length: 3 }, () => ({ ...CARDS_POOL[0] }));
    state.player.chakra = 3;
    playCard(0);
    playCard(0);
  `);
  assert.equal(a.state.player.hp, hpBefore);
  assert.match(run('getWireTrapWarning(state.hand[0])'), language === 'en'
    ? /Wire Trap · −2 HP \/ −2 Block/
    : /Piège à Fil · −2 PV \/ −2 Bouclier/);
  run('playCard(0)');
  assert.equal(a.state.player.hp, hpBefore - 2);

  run('state.player.shield = 13; endTurn()');
  assert.equal(a.state.enemy.guardCounter, true);
  assert.equal(a.state.player.hp, hpBefore - 2);
  run('RoguelikeMode.saveRunState(); RoguelikeMode.restoreSavedRun(RoguelikeMode.loadRunState())');
  assert.equal(a.state.enemy.guardCounter, true);
  const enemyHp = a.state.enemy.hp;
  const damage = run(`
    state.enemy.shield = 0;
    state.hand = [{ ...CARDS_POOL[0] }];
    computeCardPreviewStats(state.hand[0]).effectiveDmg;
  `);
  run('playCard(0)');
  assert.equal(a.state.enemy.hp, enemyHp - damage);
  assert.equal(a.state.enemy.guardCounter, false);

  run(`
    state.enemy.hp = 0;
    handleStageVictory();
  `);
  const picker = document.getElementById('rewards-picker');
  const rewards = picker.children.filter(el => el.className.includes('reward-card'));
  assert.equal(rewards.length, 3);
  assert.equal(new Set(rewards.map(el => el.innerHTML.match(/card-title">([^<]+)/)[1])).size, 3);
  const deckSize = a.state.deck.length;
  picker.children.at(-1).onclick();
  assert.equal(a.state.deck.length, deckSize);
  assert.equal(run('RoguelikeMode.loadRunState().lastCombatStage'), 4);
  run(`
    const second = RoguelikeMode.getSelectableNodes().find(n => n.type === 'combat');
    second.stagePool = [4, 5];
    RoguelikeMode.selectNode(second);
  `);
  assert.equal(a.getStage(), 5);
  run('state.enemy.hp = 0; handleStageVictory()');
  picker.children[0].onclick();
  assert.equal(a.state.deck.length, deckSize + 1);

  run(`
    loadStage(1);
    const queue = [];
    TimerManager.set = fn => queue.push(fn);
    const enemyTurn = () => {
      endTurn();
      while (queue.length) queue.shift()();
    };
    const prepareCounter = (count, hp = 40, shield = 0) => {
      loadStage(1);
      state.enemy.turnCount = 2;
      state.player.cardsPlayedThisTurn = count;
      state.player.hp = hp;
      state.player.shield = shield;
      updateUI();
    };
    prepareCounter(2);
  `);
  assert.match(run('watchfulCounterWarning()'), language === 'en' ? /counter deals \+8 damage/ : /riposte gagne \+8 dégâts/);
  assert.match(document.getElementById('enemy-intent').title, /\+8/);
  run('enemyTurn()');
  assert.equal(a.state.player.hp, 32);
  run('prepareCounter(3); enemyTurn()');
  assert.equal(a.state.player.hp, 24);
  run('prepareCounter(3, 40, 16); enemyTurn()');
  assert.equal(a.state.player.hp, 40);
  run('RoguelikeMode.lastCombatStage = null; prepareCounter(3); enemyTurn()');
  assert.equal(a.state.player.hp, 27);
  run('RoguelikeMode.active = false; RoguelikeMode.lastCombatStage = 0; prepareCounter(3); enemyTurn()');
  assert.equal(a.state.player.hp, 27);

}

const { run } = context(true);
assert.equal(run(`
  (() => {
    const starters = CARDS_POOL.slice(0, 5);
    const raffles = [];
    for (let i = 0; i < 120; i++) {
      const seed = 'opening-' + i;
      RunRNG.init(seed);
      state.deck = starters;
      const first = RoguelikeMode.rollCombatRewards().map(c => c.id);
      if (new Set(first).size !== 3) return false;
      RunRNG.init(seed);
      state.deck = [];
      const second = RoguelikeMode.rollCombatRewards().map(c => c.id);
      if (first.join() !== second.join()) return false;
      raffles.push(first.join());
    }
    return new Set(raffles).size > 1;
  })()
`), true);

console.log('PASS FR/EN · scout trap, retreat, saved counter, reward add/skip, distinct hidden opponents, enemy damage bonus, unbiased drafts');
