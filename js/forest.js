// Chapter 2 uses the existing card engine; each opponent owns independent HP and intentions.
const FOREST_STAGES = [
  { name: 'Éclaireur rival', icon: '🥷', maxHp: 48, pattern: [
    { intent: 'Kunai · 7 dégâts', dmg: 7 }, { intent: 'Piège à Fil · 6 bouclier (4e+ carte = -4 PV)', shield: 6, wireTrap: 4 }, { intent: 'Embuscade · 13 dégâts', dmg: 13 }] },
  { name: 'Serpent géant', icon: '🐍', maxHp: 62, scalyHide: 3, pattern: [
    { intent: 'Morsure · 9 dégâts', dmg: 9 }, { intent: 'Constriction · 6 dégâts, prochaine pioche −1', dmg: 6, constrict: true }, { intent: 'Repli · 8 bouclier', shield: 8 }] },
  { name: 'Équipe rivale', members: [
    { name: 'Assaillant', icon: '🥷', maxHp: 36, pattern: [{ intent: 'Assaut · 8 dégâts', dmg: 8 }, { intent: 'Kunai · 6 dégâts', dmg: 6 }] },
    { name: 'Soutien', icon: '🛡️', maxHp: 28, medicHeal: 5, pattern: [{ intent: 'Protège son allié · 8 bouclier (+5 PV soin)', protect: 8 }, { intent: 'Shuriken · 4 dégâts (+5 PV soin)', dmg: 4 }] }] },
  { name: 'Équipe du Son', scroll: 'Terre', members: [
    { name: 'Zaku', icon: '💨', maxHp: 38, vendettaStrength: 2, pattern: [{ intent: 'Compression · 5 bouclier', shield: 5 }, { intent: 'Souffle · 11 dégâts, détruit les clones', dmg: 11, clearClones: true }] },
    { name: 'Kin', icon: '🔔', maxHp: 26, pattern: [{ intent: 'Clochettes · ajoute une Distraction', distraction: true }, { intent: 'Senbon · 4 dégâts', dmg: 4 }] },
    { name: 'Dosu', icon: '🎵', maxHp: 34, pattern: [{ intent: 'Onde sonore · 5 dégâts', dmg: 5 }, { intent: 'Résonance · prochaine protection −4', resonance: true }] }] },
  { name: 'Équipe de la Pluie', scroll: 'Ciel', members: [
    { name: 'Oboro', icon: '🌧️', maxHp: 32, pattern: [{ intent: 'Genjutsu · 2 doubles protecteurs', decoys: 2 }, { intent: 'Attaque · 6 dégâts', dmg: 6 }] },
    { name: 'Kagari', icon: '🌧️', maxHp: 28, pattern: [{ intent: 'Kunai · 5 dégâts', dmg: 5 }, { intent: 'Attaque · 7 dégâts', dmg: 7 }] },
    { name: 'Mubi', icon: '🌧️', maxHp: 28, pattern: [{ intent: 'Attaque · 5 dégâts', dmg: 5 }, { intent: 'Garde · 7 bouclier', shield: 7 }] }] },
  { name: 'Orochimaru', icon: '🐍', maxHp: 999, survival: 6, strengthEveryNTurns: 2, strengthOnUnbrokenChannel: 2, pattern: [
    { intent: 'Serpents · 10 dégâts', dmg: 10 },
    { intent: 'Étreinte · 14 dégâts', dmg: 14 },
    { intent: 'Assaut · 20 dégâts ; inflige 18 dégâts ce tour pour l’interrompre', dmg: 20, interrupt: 18 },
    { intent: 'Pression meurtrière · Distraction', distraction: true },
    { intent: 'Morsure · 14 dégâts', dmg: 14 },
    { intent: 'Assaut final · 22 dégâts ; inflige 18 dégâts ce tour pour l’interrompre', dmg: 22, interrupt: 18 }] }
];
FOREST_STAGES.forEach((stage, i) => STAGES.push({ ...stage, forest: true, maxHp: stage.maxHp || stage.members.reduce((n, e) => n + e.maxHp, 0), pattern: stage.pattern || stage.members[0].pattern, bgClass: 'bg-forest', title: `Chapitre 2 · Forêt de la Mort · ${i + 1}/6 : ${stage.name}` }));

// The following exam rounds keep the same target and card engine.
const EXAM_STAGES = [
  { name: 'Kiba et Akamaru', round: 'Éliminatoires', members: [
    { name: 'Kiba', icon: '🥷', maxHp: 52, pattern: [
      { intent: 'Griffes', dmg: 7, partnerBonus: 4 },
      { intent: 'Posture bestiale · 6 bouclier', shield: 6 },
      { intent: 'Gatsūga', dmg: 10, partnerBonus: 6 }] },
    { name: 'Akamaru', icon: '🐕', maxHp: 26, pattern: [
      { intent: 'Morsure · 3 dégâts', dmg: 3 },
      { intent: 'Couvre Kiba · 6 bouclier à son allié', protect: 6 },
      { intent: 'Assaut · 4 dégâts', dmg: 4 }] }
  ] },
  { name: 'Neji Hyūga', round: 'Finale', icon: '👁️', maxHp: 96, strengthOnZeroCost: 1, zeroCostCapPerTurn: 2, pattern: [
    { intent: 'Jūken · 8 dégâts ; prochain tour : −1 chakra', dmg: 8, chakraSeal: 1 },
    { intent: 'Byakugan · 12 bouclier', shield: 12 },
    { intent: '64 Paumes · 4 × 4 dégâts ; inflige 16 dégâts ce tour pour interrompre', multiHit: 4, hitDmg: 4, interrupt: 16 }
  ] }
];
EXAM_STAGES.forEach((stage, i) => STAGES.push({ ...stage, forest: true, exam: true,
  maxHp: stage.maxHp || stage.members.reduce((n, e) => n + e.maxHp, 0),
  pattern: stage.pattern || stage.members[0].pattern, bgClass: 'bg-exam',
  title: `Chapitre 3 · Examen Chūnin · ${stage.round} : ${stage.name}` }));
const EXAM_REWARDS = [
  { id: 'reserve_chakra', owner: 'neutral', rarity: 'uncommon', affinity: 'tempo', name: 'Réserve de chakra', cost: 0, chakraGain: 1, exhaust: true, type: 'chakra', icon: '🔵', img: 'card_reserve_chakra.webp', desc: '[Éphémère] +1 Chakra. Consumée pour le reste du combat.' },
  { id: 'rafale_clones', owner: 'naruto', rarity: 'common', affinity: 'clones', name: 'Rafale de clones', cost: 1, dmg: 5, clones: 1, type: 'clone', icon: '👥', img: 'card_rafale_clones.webp', desc: '5 dégâts et invoque 1 clone.' },
  { id: 'garde_concentree', owner: 'neutral', rarity: 'uncommon', affinity: 'tempo', name: 'Garde concentrée', cost: 1, shield: 9, retain: true, type: 'defense', icon: '🛡️', img: 'card_garde_concentree.webp', desc: '+9 Bouclier. [Rétention] Reste en main si elle n’est pas jouée.' }
];

const ENEMY_ART = {
  "Éclaireur rival": "eclaireur_rival",
  "Serpent géant": "serpent_geant",
  "Assaillant": "assaillant_rival",
  "Soutien": "soutien_rival",
  "Zaku": "zaku",
  "Kin": "kin",
  "Dosu": "dosu",
  "Oboro": "oboro",
  "Kagari": "kagari",
  "Mubi": "mubi",
  "Orochimaru": "orochimaru",
  "Kiba": "kiba",
  "Akamaru": "akamaru",
  "Neji Hyūga": "neji"
};
STAGES.filter(stage => stage.forest).forEach(stage => {
  for (const enemy of stage.members || [stage]) enemy.sprite = ENEMY_ART[enemy.name] + ".webp";
});

// Keep existing indices 10 (Kiba) and 11 (Neji) stable for saved games.
const KONOHA_STAGES = [
  { name: 'Jiraiya', sprite: 'jiraya.png', icon: '🥷', round: 'Entraînement', maxHp: 999,
    training: { turns: 4, chakra: 9 },
    objective: 'Dépense au moins 9 chakra avec tes cartes et résiste à 4 tours.',
    pattern: [{ intent: 'Mise à l’épreuve · 4 dégâts', dmg: 4 }, { intent: 'Pression · 6 dégâts', dmg: 6 }, { intent: 'Feinte · 3 dégâts', dmg: 3 }] },
  { name: 'Gamabunta', sprite: 'gamabunta.png', icon: '🐸', round: 'Entraînement à l’invocation', maxHp: 999,
    training: { turns: 4, blocked: 18 },
    objective: 'Absorbe au moins 18 dégâts avec ton bouclier et résiste à 4 tours.',
    pattern: [{ intent: 'Coup de patte · 10 dégâts', dmg: 10 }, { intent: 'Bond · 14 dégâts', dmg: 14 }, { intent: 'Provocation · 6 dégâts', dmg: 6 }, { intent: 'Épreuve finale · 16 dégâts', dmg: 16 }] },
  { name: 'Gaara', sprite: 'gaara.png', icon: '🏜️', round: 'Attaque de Konoha', maxHp: 140,
    objective: 'Traverse sa défense de sable. À mi-vie, Gaara prend une forme de Shukaku plus agressive.',
    pattern: [{ intent: 'Vague de sable · 10 dégâts', dmg: 10 }, { intent: 'Armure de sable · 12 bouclier', shield: 12 }, { intent: 'Tombeau du désert · 16 dégâts ; interruption à 16', dmg: 16, interrupt: 16 }],
    secondPattern: [{ intent: 'Griffe de Shukaku · 16 dégâts', dmg: 16 }, { intent: 'Déferlement · 14 bouclier et dissipe les clones', shield: 14, clearClones: true }, { intent: 'Tempête de sable · 4 × 5 dégâts ; interruption à 20', multiHit: 4, hitDmg: 5, interrupt: 20 }] }
];
KONOHA_STAGES.forEach(stage => STAGES.push({ ...stage, forest: true, exam: true, bgClass: 'bg-exam', title: `Examen Chūnin et attaque de Konoha · ${stage.round} : ${stage.name}` }));
STAGES[10].nextStage = 12;
STAGES[12].nextStage = 13;
STAGES[13].nextStage = 11;
STAGES[11].nextStage = 14;
STAGES[11].objective = 'Surmonte le blocage du chakra et interromps les 64 Paumes.';
const TRAINING_REWARDS = [
  { id: 'controle_chakra', owner: 'neutral', rarity: 'rare', affinity: 'tempo', name: 'Contrôle du chakra', cost: 0, chakraGain: 1, drawBonus: 1, exhaust: true, type: 'chakra', img: 'card_controle_chakra.webp', icon: '🔵', desc: '[Éphémère] +1 Chakra et pioche 1 carte. Consumée pour ce combat.' },
  { id: 'garde_invocateur', owner: 'neutral', rarity: 'uncommon', affinity: 'konoha', name: 'Garde de l’invocateur', cost: 1, shield: 12, exhaust: true, type: 'defense', img: 'card_garde_invocateur.webp', icon: '🛡️', desc: '[Éphémère] +12 Bouclier. Consumée pour ce combat.' },
  { id: 'renfort_clones', owner: 'naruto', rarity: 'uncommon', affinity: 'clones', name: 'Renfort de clones', cost: 1, clones: 2, exhaust: true, type: 'clone', img: 'card_renfort_clones.webp', icon: '👥', desc: '[Éphémère] Invoque 2 clones. Consumée pour ce combat.' }
];

// Injection dans CARDS_POOL pour rendre ces 6 cartes également accessibles en mode Roguelike
if (typeof CARDS_POOL !== 'undefined') {
  [...EXAM_REWARDS, ...TRAINING_REWARDS].forEach(card => {
    if (!CARDS_POOL.some(c => c.id === card.id)) {
      CARDS_POOL.push(card);
    }
  });
}

const Forest = {
  enemies: [], target: 0, turns: 0, turnDamage: 0, trainingChakra: 0, trainingBlocked: 0, completed: false,
  practice: false,
  firstKnockout: null,

  wonFight() {
    return this.practice ? this.enemies[0]?.hp === 0 : this.alive().length === 0;
  },

  inDuoArena() {
    return currentStageIndex === 10 && !(typeof RoguelikeMode !== 'undefined' && RoguelikeMode.active);
  },
  startDuel() {
    if (!assetsReady || window.__VIEWPORT_PAUSED__) return;
    this.practice = true;
    document.getElementById('overlay').style.display = 'none';
    document.getElementById('main-menu').style.display = 'none';
    AudioEngine.init();
    RunRNG.init('KIBA-DUEL');
    initNewGame(10);
  },
  prepareDuelHand() {
    // Draw these four cards first. The remaining draws still use the seeded deck.
    for (const id of ['kawarimi', 'poing', 'rendan', 'kage_bunshin']) {
      const index = state.deck.findIndex(card => card.id === id);
      if (index >= 0) state.deck.push(state.deck.splice(index, 1)[0]);
    }
  },
  finishDuel(won) {
    const overlay = document.getElementById('overlay');
    const picker = document.getElementById('rewards-picker');
    overlay.classList.add('duel-result');
    overlay.classList.toggle('duel-finale', won && !!document.querySelector('#combat-zone .duo-barrage'));
    overlay.style.display = 'flex';
    document.getElementById('overlay-title').style.color = won ? '#ffd486' : '#fca5a5';
    document.getElementById('overlay-title').textContent = gameText(won ? 'Duel remporté' : 'Duel perdu');
    const first = this.firstKnockout;
    const turns = this.turns + 1;
    document.getElementById('overlay-sub').textContent =
      gameText('Tour atteint') + ' · ' + turns + '   |   ' + gameText('PV restants') + ' · ' + state.player.hp + '/' + state.player.maxHp +
      (first ? '   |   ' + gameText('Première cible vaincue') + ' · ' + first : '');
    picker.replaceChildren();
    if (won && this.enemies[1].hp > 0) {
      const note = document.createElement('p');
      note.className = 'duel-result-note';
      note.textContent = gameText('Kiba a cédé. Akamaru quitte l’arène avec lui.');
      picker.appendChild(note);
    }
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'menu-btn primary-btn';
    retry.textContent = gameText('Rejouer le duel');
    retry.onclick = () => this.startDuel();
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'menu-btn';
    back.textContent = gameText('Retour au menu principal');
    back.onclick = () => returnToMainMenu();
    picker.appendChild(retry);
    picker.appendChild(back);
    retry.focus?.();
  },
  paintBarrage(targetIndex, cloneCount, damage, blocked) {
    const arena = document.getElementById('combat-zone');
    const target = document.querySelector('.duo-arena .forest-target[data-duo-index="' + targetIndex + '"] .enemy-portrait')
      || document.querySelector('#forest-targets .forest-target[aria-pressed="true"] .enemy-portrait')
      || document.getElementById('enemy-img');
    const hero = document.getElementById('naruto-img');
    if (!arena || !target || !hero) return;
    arena.querySelector('.duo-barrage')?.remove();
    const bounds = arena.getBoundingClientRect();
    const enemyBounds = target.getBoundingClientRect();
    const heroBounds = hero.getBoundingClientRect();
    if (!enemyBounds.width || !heroBounds.width) return;
    const effect = document.createElement('div');
    effect.className = 'duo-barrage';
    effect.style.left = enemyBounds.left + enemyBounds.width * 0.5 - bounds.left + 'px';
    effect.style.top = enemyBounds.top + enemyBounds.height * 0.52 - bounds.top + 'px';
    effect.style.setProperty('--barrage-distance', heroBounds.left + heroBounds.width * 0.5 - enemyBounds.left - enemyBounds.width * 0.5 + 'px');
    effect.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < Math.min(cloneCount, 3); i++) {
      const trail = document.createElement('img');
      trail.alt = '';
      trail.className = 'duo-barrage-clone';
      trail.style.setProperty('--echo-index', i);
      resolveImgSrc(trail, 'naruto.png');
      effect.appendChild(trail);
    }
    const impact = document.createElement('span');
    impact.className = 'duo-barrage-impact';
    effect.appendChild(impact);
    const caption = document.createElement('div');
    caption.className = 'duo-barrage-caption';
    caption.textContent = (damage > 0 ? '−' + damage + ' ' + gameText('PV') : gameText('Bloqué')) +
      (blocked > 0 && damage > 0 ? '  ·  −' + blocked + ' ' + gameText('Bouclier') : '');
    effect.appendChild(caption);
    arena.appendChild(effect);
    AudioEngine.play('hit', { pitchMult: 0.76 });
    setTimeout(() => effect.remove(), 980);
  },
  active() { return !!STAGES[currentStageIndex]?.forest; },
  alive() { return this.enemies.filter(e => e.hp > 0); },
  move(e) {
    const pattern = e.secondPattern && e.hp <= e.maxHp / 2 ? e.secondPattern : e.pattern;
    const move = { ...pattern[this.turns % pattern.length] };
    if (currentStageIndex === 4 && typeof RoguelikeMode !== "undefined" && RoguelikeMode.active) {
      if (move.wireTrap) {
        move.wireTrapSafeCards = 2;
        move.intent = 'Piège à Fil · 6 bouclier. Dès la 3e carte au prochain tour, 4 dégâts avant son effet.';
      } else if (this.turns % pattern.length === 2) {
        move.fullBlockOpening = true;
        move.intent = 'Embuscade · ' + move.dmg + ' dégâts. Bloque tout pour préparer une riposte.';
      }
    }
    if (move.partnerBonus) {
      const coordinated = this.alive().some(ally => ally.name === 'Akamaru');
      move.dmg += coordinated ? move.partnerBonus : 0;
      move.intent += ` · ${move.dmg} dégâts${coordinated ? ' (coordination avec Akamaru)' : ' (Kiba seul)'}`;
    }
    return move;
  },
  prepare(stage) {
    this.firstKnockout = null;
    document.body.classList.toggle('duo-arena', this.inDuoArena());
    document.body.classList.toggle('duel-practice', this.practice);
    this.enemies = []; this.target = 0; this.turns = 0; this.turnDamage = 0; this.trainingChakra = 0; this.trainingBlocked = 0; this.completed = false;
    state.player.resonance = 0;
    state.player.chakraSeal = 0;
    state.player.wireTrapDmg = 0;
    state.player.wireTrapSafeCards = 3;
    state.player.chakraSpentThisTurn = 0;
    document.body.classList.toggle('forest-combat', !!stage.forest);
    if (!stage.forest) { document.getElementById('forest-targets')?.remove(); return; }
    this.enemies = (stage.members || [stage]).map(e => ({
      ...e,
      hp: e.maxHp,
      shield: 0,
      decoys: 0,
      burn: 0,
      marked: false,
      weakened: 0,
      strength: 0,
      rage: 0,
      _vendettaTriggered: 0,
      _zeroCostGainedThisTurn: 0,
      samehadaCharge: 0,
      turnCount: 1
    }));
    if (this.practice) {
      // The practice duel offers a faster finish at the cost of the duo's opening attack.
      this.enemies[0].maxHp = 44;
      this.enemies[0].hp = 44;
    }
    if (typeof MiniRun !== 'undefined' && MiniRun.active) MiniRun.prepare(this.enemies[0]);
    this.ensureTarget();
  },
  getFrontlineIndex() {
    if (!this.enemies || !this.enemies.length) return 0;
    const idx = this.enemies.findIndex(e => e.hp > 0);
    return idx === -1 ? 0 : idx;
  },
  ensureTarget() {
    if (!this.enemies || !this.enemies.length) return;
    const frontIdx = this.getFrontlineIndex();
    if (!this.enemies[this.target] || this.enemies[this.target].hp <= 0 || (currentStageIndex !== 10 && this.target > frontIdx)) {
      this.target = frontIdx;
    }
    if (this.target >= 0) state.enemy = this.enemies[this.target];
  },
  absorbDecoy(amt) {
    if (!this.active() || amt <= 0) return false;
    this.turnDamage += amt;
    if (state.enemy.decoys > 0) { state.enemy.decoys--; spawnFloatingText('enemy-box', 'Double dissipé', 'miss'); return true; }
    return false;
  },
  recordChakraSpent(amount) { if (STAGES[currentStageIndex].training) this.trainingChakra += amount; },
  recordBlocked(amount) { if (STAGES[currentStageIndex].training) this.trainingBlocked += amount; },
  trainingWon() {
    const goal = STAGES[currentStageIndex].training;
    return goal && this.turns >= goal.turns && this.trainingChakra >= (goal.chakra || 0) && this.trainingBlocked >= (goal.blocked || 0);
  },
  checkVendetta() {
    if (!this.enemies || this.enemies.length < 2) return;
    const deadCount = this.enemies.filter(x => x.hp <= 0).length;
    if (deadCount <= 0) return;
    this.enemies.forEach(e => {
      if (e.hp > 0 && e.vendettaStrength > 0) {
        const prev = e._vendettaTriggered || 0;
        if (deadCount > prev) {
          const gain = (deadCount - prev) * e.vendettaStrength;
          e._vendettaTriggered = deadCount;
          e.strength = (e.strength || 0) + gain;
          if (typeof spawnFloatingText === 'function') {
            spawnFloatingText('enemy-box', `🔥 ${e.name} +${gain} Force (Vendetta) !`, 'damage');
          }
          const logEl = document.getElementById('log');
          if (logEl) logEl.innerText = `🔥 Vendetta ! ${e.name} gagne +${gain} Force permanente après la chute d'un allié !`;
        }
      }
    });
  },
  onZeroCostPlayed() {
    if (!this.active() || !this.enemies) return;
    this.enemies.forEach(e => {
      if (e.hp > 0 && e.strengthOnZeroCost > 0) {
        const cap = e.zeroCostCapPerTurn || 2;
        const cur = e._zeroCostGainedThisTurn || 0;
        if (cur < cap) {
          const gain = Math.min(e.strengthOnZeroCost, cap - cur);
          e._zeroCostGainedThisTurn = cur + gain;
          e.strength = (e.strength || 0) + gain;
          if (typeof spawnFloatingText === 'function') {
            spawnFloatingText('enemy-box', `👁️ ${e.name} +${gain} Force (${e._zeroCostGainedThisTurn}/${cap})`, 'damage');
          }
        }
      }
    });
  },
  afterCard() {
    this.checkVendetta();
    if (this.wonFight()) { this.completed = true; handleStageVictory(); }
    else { this.ensureTarget(); updateUI(); }
  },
  render() {
    if (!this.active()) return;
    let root = document.getElementById('forest-targets');
    if (!root) { root = document.createElement('div'); root.id = 'forest-targets'; document.getElementById('enemy-box').appendChild(root); }
    root.replaceChildren();
    const stage = STAGES[currentStageIndex];
    const isRL = typeof RoguelikeMode !== 'undefined' && RoguelikeMode.active;
    const firstScroll = state.storyRoute?.length === 2;
    const scrolls = currentStageIndex >= 9 ? 'Terre + Ciel'
      : firstScroll ? '—' : currentStageIndex === 8 ? 'Terre'
      : currentStageIndex === 7 && state.storyRoute?.length === 1 ? 'Ciel' : '—';
    const objective = document.createElement('p');
    objective.textContent = stage.training
      ? `${stage.objective} Tours : ${this.turns}/${stage.training.turns} · ${stage.training.chakra ? 'Chakra dépensé : ' + this.trainingChakra + '/' + stage.training.chakra : 'Dégâts absorbés : ' + this.trainingBlocked + '/' + stage.training.blocked}`
      : stage.objective
        ? stage.objective
        : stage.exam
          ? `${stage.round} · ${stage.name}${stage.members ? ' — mettre Akamaru hors combat réduit les attaques de Kiba.' : ' — Jūken réduit le chakra du prochain tour ; interromps les 64 Paumes.'}`
          : stage.survival && !isRL
            ? `Survis 6 tours · ${this.turns}/6 terminés · dégâts d’interruption : ${this.turnDamage}/18`
            : isRL
              ? '' 
              : `Sélectionne une cible · Parchemins : ${scrolls}`;
    if (this.inDuoArena()) {
      objective.className = 'duo-objective';
      const [kiba, akamaru] = this.enemies;
      objective.textContent = kiba.hp <= 0
        ? gameText(this.practice ? 'Kiba a cédé. Akamaru quitte l’arène avec lui.' : 'Kiba est hors combat. Termine le duel contre Akamaru.')
        : akamaru.hp <= 0
          ? gameText('Akamaru est hors combat. Kiba a perdu son bonus de duo.')
          : this.practice
            ? gameText('Bats Kiba pour finir le duel. Vise Akamaru d’abord pour affaiblir leurs attaques.')
            : gameText('Vise Akamaru pour affaiblir Kiba, ou concentre tes attaques sur Kiba.');
    }
    if (typeof MiniRun !== 'undefined' && MiniRun.active) {
      objective.textContent = gameText([
        'Le piège se déclenche à partir de la quatrième carte jouée.',
        'Le Serpent gagne du bouclier après chaque frappe.',
        'Interromps les 64 Paumes, ou bloque au moins 18 dégâts de la rafale pour exposer Neji.'
      ][MiniRun.encounter]);
    }
    if (objective.textContent) root.appendChild(objective);
    if (typeof MiniRun !== 'undefined' && MiniRun.active) {
      const current = document.getElementById('stage-title');
      current.textContent = gameText('Combat') + ' ' + (MiniRun.encounter + 1) + '/3 · ' + stage.name;
    }
    if (state.player.resonance) { const p = document.createElement('p'); p.textContent = 'Résonance : ta prochaine carte de protection donne 4 de bouclier en moins.'; root.appendChild(p); }
    if (state.player.chakraSeal) {
      const p = document.createElement('p'); p.textContent = `Tenketsu bloqués : −${state.player.chakraSeal} chakra pour ce tour. Le maximum permanent ne change pas.`; root.appendChild(p);
    }
    if (state.player.wireTrapDmg > 0) {
      const p = document.createElement('p');
      const remaining = Math.max(0, getWireTrapSafeCards() - state.player.cardsPlayedThisTurn);
      p.textContent = gameText(`Piège à Fil · ${remaining} carte(s) sûre(s). Puis ${state.player.wireTrapDmg} dégâts avant chaque carte.`);
      root.appendChild(p);
    }
    const frontIdx = this.getFrontlineIndex();
    const multiAlive = currentStageIndex !== 10 && this.alive().length > 1;
    this.enemies.forEach((e, i) => {
      const isGuarded = multiAlive && e.hp > 0 && i > frontIdx;
      const isVanguard = multiAlive && e.hp > 0 && i === frontIdx;
      const dead = e.hp <= 0;
      const b = document.createElement('button');
      b.type = 'button';
      if (this.inDuoArena()) b.dataset.duoIndex = String(i);
      b.className = 'forest-target ft-sts2-card' + (isVanguard ? ' vanguard-tank' : '') + (isGuarded ? ' backline-guarded' : '') + (dead ? ' is-defeated' : '');
      b.disabled = dead || isGameOver || isGuarded || busy || storyPhase !== 'combat';
      b.setAttribute('aria-pressed', String(i === this.target && !dead));
      if (this.inDuoArena()) b.setAttribute('aria-label', e.name + ' · ' + (dead
        ? gameText('Hors combat') : e.hp + '/' + e.maxHp + ' ' + gameText('PV')));

      const move = !dead ? this.move(e) : null;
      const rawIntent = move ? move.intent : '';
      let intentCat = 'intent-buff';
      if (move) {
        if (move.interrupt || move.channeling) intentCat = 'intent-channel';
        else if (move.dmg || move.multiHit) intentCat = 'intent-attack';
        else if (move.shield || move.protect || move.decoys) intentCat = 'intent-defend';
      }

      const roleBadge = dead
        ? '<span class="ft-role-badge dead">💀 Vaincu</span>'
        : isVanguard
          ? '<span class="ft-role-badge vanguard">🎯 Cible</span>'
          : isGuarded
            ? '<span class="ft-role-badge guarded">🔒 Arrière</span>'
            : '';

      const hpPct = dead ? 0 : Math.max(0, Math.min(100, Math.round((e.hp / e.maxHp) * 100)));
      const hpLabel = dead ? 'Hors combat' : stage.training ? 'Entraînement' : stage.survival && !isRL ? 'Survie · 6 tours' : `${e.hp} / ${e.maxHp} PV`;
      const formSuffix = e.secondPattern && e.hp <= e.maxHp / 2 ? (currentStageIndex === 14 ? ' · Shukaku' : ' · Phase 2') : '';

      const exposed = e.marked && (e.guardCounter || (typeof MiniRun !== 'undefined' && MiniRun.active && MiniRun.encounter === 2));
      const pillsHtml = !dead ? `
        <div class="ft-pills-row">
          <span class="ft-pill ${e.shield > 0 ? 'has-shield' : ''}" title="Bouclier ennemi : absorbe les prochains dégâts">🛡️ ${e.shield || 0}</span>
          ${e.decoys ? `<span class="ft-pill has-decoys" title="Doubles d'illusion : annulent les prochaines attaques">👥 ${e.decoys}</span>` : ''}
          ${e.burn > 0 ? `<span class="ft-pill has-burn" title="Brûlure (${e.burn}) : subit ${e.burn} dégâts en fin de tour. Frappe avec un Raiton pour déclencher Orage Kirin !">🔥 ${e.burn}</span>` : ''}
          ${exposed ? '<span class="ft-pill has-mark mini-opening">' + gameText('Ouverture · prochaine frappe +50 %') + '</span>' : e.marked ? `<span class="ft-pill has-mark" title="Marque Sharingan : la prochaine attaque contre cette cible inflige +50% dégâts.">👁️ +50%</span>` : ''}
          ${e.weakened > 0 ? `<span class="ft-pill has-weak" title="Affaibli : attaque réduite de -${e.weakened} dégâts ce tour.">⚡ -${e.weakened}</span>` : ''}
          ${e.scalyHide ? `<span class="ft-pill has-trait" title="Mue Écailleuse : gagne +${e.scalyHide} Bouclier après chaque attaque reçue. Privilégie les grosses frappes ou les coups perçants !">🐍 +${e.scalyHide} 🛡️/coup</span>` : ''}
          ${e.medicHeal ? `<span class="ft-pill has-trait" title="Lien Médical : tant qu'il est vivant, soigne son allié de +${e.medicHeal} PV à la fin du tour.">💚 +${e.medicHeal} PV/tour</span>` : ''}
          ${e.samehadaVoracity ? `<span class="ft-pill has-trait" title="Voracité de Samehada : si tu dépenses 4+ Chakra dans le tour (${state.player.chakraSpentThisTurn || 0}/4), Kisame gagne +${e.samehadaVoracity} ATK sur son coup suivant.">🦈 ${e.samehadaCharge > 0 ? `+${e.samehadaCharge} ATK` : `${state.player.chakraSpentThisTurn || 0}/4 C`}</span>` : ''}
          ${e.shieldToHealRatio ? `<span class="ft-pill has-trait" title="Régénération Cellulaire : convertit 50% de son Bouclier non brisé en soin PV au début de son tour.">🧬 50% 🛡️→PV</span>` : ''}
          ${e.strength > 0 ? `<span class="ft-pill has-str" title="Force permanente (+${e.strength}) : ajoutée à chaque coup infligé par cet ennemi.">💪 +${e.strength}</span>` : ''}
          ${e.rage > 0 ? `<span class="ft-pill has-rage" title="Rage temporaire (+${e.rage}) : ajoutée à chaque coup ce tour puis réinitialisée.">💢 +${e.rage}</span>` : ''}
          ${e.vendettaStrength ? `<span class="ft-pill has-trait" title="Vendetta : gagne +${e.vendettaStrength} Force permanente chaque fois qu'un allié tombe.">🔥 Vendetta +${e.vendettaStrength}</span>` : ''}
          ${e.strengthOnZeroCost ? `<span class="ft-pill has-trait" title="Rythme du Byakugan : gagne +${e.strengthOnZeroCost} Force permanente chaque fois que tu joues une carte à 0 Chakra (max +${e.zeroCostCapPerTurn || 2}/tour).">👁️ 0C→+${e.strengthOnZeroCost} 💪 (${e._zeroCostGainedThisTurn || 0}/${e.zeroCostCapPerTurn || 2})</span>` : ''}
          ${e.strengthEveryNTurns ? `<span class="ft-pill has-trait" title="Sceau Maudit Croissant : gagne +1 Force permanente tous les ${e.strengthEveryNTurns} tours et +${e.strengthOnUnbrokenChannel || 2} si une attaque interruptible n'est pas brisée.">🐍 +1 💪/${e.strengthEveryNTurns}t</span>` : ''}
        </div>` : '';

      const atkBoost = !dead ? ((e.strength || 0) + (e.rage || 0)) : 0;
      const chargeBonus = !dead && e.samehadaCharge > 0 ? e.samehadaCharge : 0;
      const hideIntent = typeof hasOwnedRelic === 'function' && hasOwnedRelic('relic_masque_anbu');
      let intentHtml = '';
      if (!dead && move) {
        if (move.interrupt && this.turnDamage >= move.interrupt && typeof MiniRun !== 'undefined' && MiniRun.active) {
          intentHtml = '<div class="ft-intent-sts2 mini-interrupted">' + gameText('64 Paumes interrompues') + '</div>';
        } else if (hideIntent) {
          intentHtml = `<div class="ft-intent-sts2 intent-buff" title="Masque de l'ANBU : intentions masquées contre +2 pioche/tour"><img class="intent-ico-img" src="assets/ui/ui_intent_special.png" alt=""><strong>?</strong></div>`;
        } else {
          const isAtk = !!(move.dmg || move.multiHit);
          const isDef = !!(move.shield || move.protect || move.decoys);
          const isSpec = !!(move.interrupt || move.channeling || move.distraction || move.wireTrap || move.resonance || move.chakraSeal);
          const iconSrc = isAtk
            ? 'assets/ui/ui_intent_attack.png'
            : isDef
              ? 'assets/ui/ui_intent_defend.png'
              : isSpec
                ? 'assets/ui/ui_intent_special.png'
                : 'assets/ui/ui_intent_buff.png';
          const attack = amount => Math.max(1, amount + atkBoost - (e.weakened || 0)) +
            (state.player.stance === "vanguard" ? 2 : 0);
          let shortVal = '';
          if (move.multiHit) {
            shortVal = `${attack(move.hitDmg || 0)}×${move.multiHit}`;
          } else if (move.dmg) {
            shortVal = `${attack(move.dmg + chargeBonus)}`;
          } else if (move.shield) {
            shortVal = `+${move.shield}`;
          } else if (move.protect) {
            shortVal = `+${move.protect}`;
          } else if (move.decoys) {
            shortVal = `×${move.decoys}`;
          } else {
            shortVal = '!';
          }
          const partnerBadge = this.inDuoArena() && move.partnerBonus && this.enemies[1].hp > 0
            ? '<span class="duo-partner-bonus" aria-hidden="true">🐾 +' + move.partnerBonus + '</span>' : '';
          const subTag = move.interrupt ? ` <span class="ft-int-sub">${this.turnDamage}/${move.interrupt}</span>` : '';
          const fullTip = `${rawIntent}${atkBoost > 0 && isAtk ? ` (+${atkBoost}/coup)` : ''}${chargeBonus > 0 && isAtk ? ` (+${chargeBonus} Samehada)` : ''}`;
          intentHtml = `<div class="ft-intent-sts2 ${intentCat}" title="${fullTip}"><img class="intent-ico-img" src="${iconSrc}" alt=""><strong>${shortVal}</strong>${partnerBadge}${subTag}</div>`;
          if (move.constrict && isRL) intentHtml += `<span class="ft-tactical-hint">${gameText("Blocage total → pioche préservée")}</span>`;
          if (move.fullBlockOpening || move.wireTrapSafeCards) intentHtml += `<span class="ft-tactical-hint">${gameText(move.fullBlockOpening ? "Blocage total → Riposte +50 %" : "Piège au tour suivant")}</span>`;
        }
      }

      b.innerHTML = `
        <div class="ft-top-float">
          ${intentHtml}
          <div class="ft-card-head">
            <span class="ft-enemy-name">${e.name}${formSuffix}</span>
            ${roleBadge}
          </div>
        </div>
        <div class="enemy-art-frame">
          ${e.sprite ? `<img class="enemy-portrait ${e.name === 'Akamaru' ? 'enemy-portrait-small' : ''}" alt="${e.name}">` : `<span class="ft-emoji-fallback">${e.icon || '🥷'}</span>`}
        </div>
        <div class="ft-card-foot">
          <div class="ft-hp-wrap">
            <div class="ft-hp-bg"><div class="ft-hp-fill" style="width:${hpPct}%;"></div></div>
            <span class="ft-hp-txt">${hpLabel}</span>
          </div>
          ${pillsHtml}
        </div>
      `;

      if (e.sprite) {
        const portrait = b.querySelector('img.enemy-portrait');
        if (portrait) resolveImgSrc(portrait, e.sprite);
      }

      b.onclick = () => {
        if (busy || isGameOver || storyPhase !== 'combat' || isGuarded || dead) return;
        this.target = i;
        this.ensureTarget();
        updateUI();
      };
      root.appendChild(b);
    });
  },
  endTurn() {
    if (busy || isGameOver || storyPhase !== 'combat') return;
    busy = true;
    // Each clone makes a separate strike: useful for removing illusion doubles.
    const perCloneDmg = ((typeof cfg !== 'undefined' && cfg.cloneDamagePerClone) || 3) + (typeof getRelicCloneEndTurnBonus === 'function' ? getRelicCloneEndTurnBonus() : 0);
    if (state.player.clones > 0 && typeof playCloneProcCascade === 'function') playCloneProcCascade(state.player.clones);
    for (let i = 0; i < state.player.clones && !this.wonFight(); i++) { this.ensureTarget(); dealDamageToEnemy(perCloneDmg); }
    if (state.player.clones > 0 && typeof SummonAllySystem !== "undefined" && SummonAllySystem.getActiveDuoSynergy && SummonAllySystem.getActiveDuoSynergy()?.id === "duo_naruto_gamakichi") {
      state.player.shield += state.player.clones;
      spawnFloatingText("naruto-box", `Duo Crapauds : +${state.player.clones} 🛡️`, "shield");
    }
    for (const e of [...this.alive()]) {
      if (e.hp > 0 && e.burn > 0) {
        const bDmg = e.burn;
        const prevT = state.enemy;
        state.enemy = e;
        dealDamageToEnemy(bDmg, true, { isBurn: true });
        state.enemy = prevT;
        e.burn = Math.max(0, e.burn - 1);
      }
    }
    this.checkVendetta();
    if (this.wonFight()) { busy = false; this.completed = true; handleStageVictory(); return; }
    if (typeof hasOwnedRelic === 'function' && hasOwnedRelic('relic_kunai_minato') && (state.player.zeroCostPlayedThisTurn || 0) === 0) {
      if (typeof spawnFloatingText === 'function') spawnFloatingText('naruto-box', '⚡ Kunai Minato : -4 PV (aucune carte 0C)', 'damage');
      hitPlayer(4);
    }
    const retained = [];
    for (const c of state.hand) {
      if (c.isCurse && c.endTurnDmg) hitPlayer(c.endTurnDmg);
      if (c.retain && !c.isCurse) {
        if (typeof MiniRun !== 'undefined' && MiniRun.isChargingGuard(c)) {
          c.channelBonus = Math.min(2, (c.channelBonus || 0) + 1);
        } else if (c.channelBonus !== undefined) c.channelBonus++;
        triggerRelicHook("onCardRetained", c);
        retained.push(c);
      } else {
        if (c.seal?.id === "seal_zanzo") state.player.shield += 4;
        state.discard.push(c);
      }
    }
    state.hand = retained;
    if (isGameOver) { busy = false; return; }
    let draw = typeof getTurnDrawCount === 'function' ? getTurnDrawCount(false) : 4;
    let nextChakraSeal = 0;
    let nextWireTrap = 0;
    let nextWireTrapSafeCards = 3;
    const spentChakra = state.player.chakraSpentThisTurn || 0;
    for (const e of [...this.alive()]) {
      if (e.hp <= 0) continue;
      // Kabuto : Régénération Cellulaire active (50% du bouclier restant -> PV)
      if (e.shieldToHealRatio && e.shield > 0) {
        const healAmt = Math.ceil(e.shield * e.shieldToHealRatio);
        e.hp = Math.min(e.maxHp, e.hp + healAmt);
        e.shield = 0;
        if (typeof spawnFloatingText === 'function') spawnFloatingText('enemy-box', `🧬 Régén. +${healAmt} PV`, 'heal');
        const logEl = document.getElementById('log');
        if (logEl) logEl.innerText = `🧬 ${e.name} convertit son bouclier non brisé en +${healAmt} PV !`;
      }
      // Kisame : Voracité de Samehada (si 4+ Chakra dépensés dans le tour -> +5 ATK)
      if (e.samehadaVoracity && spentChakra >= 4) {
        e.samehadaCharge = (e.samehadaCharge || 0) + e.samehadaVoracity;
        if (typeof spawnFloatingText === 'function') spawnFloatingText('enemy-box', `🦈 Samehada +${e.samehadaVoracity} ATK !`, 'damage');
      }
      const m = this.move(e);
      if (m.shield) e.shield += m.shield;
      if (m.protect) { const ally = this.alive().find(a => a !== e); if (ally) ally.shield += m.protect; }
      if (m.decoys) this.alive().forEach(a => { a.decoys = m.decoys; });
      if (m.distraction) state.discard.push({ id: 'distraction', name: 'Distraction', cost: 1, isCurse: true, temporary: true, type: 'curse', img: 'card_distraction.jpg', icon: '🔔', desc: 'Coûte 1 chakra. Disparaît lorsque jouée ; retirée après le combat.' });
      if (m.resonance) state.player.resonance = 4;
      if (m.constrict && !(typeof RoguelikeMode !== 'undefined' && RoguelikeMode.active)) draw = Math.max(1, draw - 1);
      if (m.wireTrap) {
        nextWireTrap = Math.max(nextWireTrap, m.wireTrap);
        nextWireTrapSafeCards = Math.min(nextWireTrapSafeCards, m.wireTrapSafeCards ?? 3);
      }
      if (m.clearClones && state.player.clones) {
        state.player.clones = 0;
        triggerRelicHook("onCloneLost", state);
      }
      const interrupted = m.interrupt && this.turnDamage >= m.interrupt;
      if (interrupted) document.getElementById('log').innerText = `${e.name} : technique interrompue !`;
      if (!interrupted) {
        if (m.interrupt && e.strengthOnUnbrokenChannel > 0) {
          e.strength = (e.strength || 0) + e.strengthOnUnbrokenChannel;
          if (typeof spawnFloatingText === 'function') {
            spawnFloatingText('enemy-box', `🐍 Sceau Maudit +${e.strengthOnUnbrokenChannel} Force !`, 'damage');
          }
        }
        if (m.chakraSeal) nextChakraSeal = Math.max(nextChakraSeal, m.chakraSeal);
        const hits = m.multiHit ? Array(m.multiHit).fill(m.hitDmg) : m.dmg ? [m.dmg] : [];
        if (hits.length > 0 && e.samehadaCharge > 0) {
          hits[0] += e.samehadaCharge;
          e.samehadaCharge = 0;
        }
        if (hits.length) e.lastAttackDmg = hits.reduce((a, b) => a + b, 0);
        const shieldBefore = state.player.shield;
        const hpBefore = state.player.hp;
        for (const damage of hits) { hitPlayer(damage, { fromEnemy: true, attacker: e }); if (isGameOver) break; }
        if (m.constrict && typeof RoguelikeMode !== 'undefined' && RoguelikeMode.active && !isGameOver) {
          if (state.player.hp < hpBefore) {
            draw = Math.max(1, draw - 1);
          } else {
            spawnFloatingText('naruto-box', gameText('Constriction évitée !'), 'shield');
          }
        }
        if (m.guardOpening && !isGameOver && shieldBefore - state.player.shield >= MiniRun.guardThreshold) {
          e.marked = true;
          MiniRun.showOpening();
        }
        if (m.fullBlockOpening && !isGameOver && e.hp > 0 &&
            state.player.hp === hpBefore && state.player.shield < shieldBefore) {
          e.marked = true;
          e.guardCounter = true;
          AudioEngine.duckMusic(210, 0.64);
          spawnFloatingText('enemy-box', gameText('Ouverture · prochaine frappe +50 %'), 'heal');
        }
      }
      // Montée en Force périodique (Orochimaru : +1 Force tous les 2 tours ; autres : strengthPerTurn)
      if (e.hp > 0 && !isGameOver) {
        if (e.strengthEveryNTurns > 0 && ((this.turns + 1) % e.strengthEveryNTurns === 0)) {
          e.strength = (e.strength || 0) + 1;
          if (typeof spawnFloatingText === 'function') spawnFloatingText('enemy-box', `🐍 ${e.name} +1 Force !`, 'damage');
        }
        if (e.strengthPerTurn > 0) {
          e.strength = (e.strength || 0) + e.strengthPerTurn;
          if (typeof spawnFloatingText === 'function') spawnFloatingText('enemy-box', `💪 +${e.strengthPerTurn} Force`, 'damage');
        }
      }
      // Soutien : Lien Médical (+5 PV à son allié vivant)
      if (e.medicHeal && e.hp > 0) {
        const ally = this.alive().find(a => a !== e);
        if (ally && ally.hp < ally.maxHp) {
          const healed = Math.min(e.medicHeal, ally.maxHp - ally.hp);
          ally.hp += healed;
          if (typeof spawnFloatingText === 'function') spawnFloatingText('enemy-box', `💚 ${ally.name} +${healed} PV`, 'heal');
        }
      }
      if (isGameOver) { busy = false; renderClones(); return; }
    }
    this.turns++; this.turnDamage = 0;
    this.enemies.forEach(e => { e.turnCount = this.turns + 1; });
    state.player.taijutsuPlayedThisTurn = 0;
    state.player.objectsPlayedThisTurn = 0;
    if (this.trainingWon()) { busy = false; this.completed = true; handleStageVictory(); return; }
    if (this.enemies[0].survival && this.turns >= this.enemies[0].survival) { busy = false; this.completed = true; handleStageVictory(); return; }
    if (this.wonFight()) { busy = false; this.completed = true; handleStageVictory(); return; }
    state.player.shield = 0; state.player.chakraSeal = nextChakraSeal;
    state.player.chakra = Math.max(0, state.player.maxChakra + (state.player.nextTurnChakraBonus || 0) - nextChakraSeal);
    state.player.nextTurnChakraBonus = 0;
    state.player.cardsPlayedThisTurn = 0; state.player.nextAttackFree = false;
    state.player.chakraSpentThisTurn = 0; state.player.zeroCostPlayedThisTurn = 0; state.player.wireTrapDmg = nextWireTrap;
    state.player.wireTrapSafeCards = nextWireTrapSafeCards;
    state.player.lastCardTypeThisTurn = null; state.player.chainReturnUsedThisTurn = false;
    state.player.sacrificeMode = false;
    this.enemies.forEach(e => { e.weakened = 0; e.rage = 0; e._zeroCostGainedThisTurn = 0; });
    if (typeof SummonAllySystem !== "undefined" && SummonAllySystem.onTurnStart) SummonAllySystem.onTurnStart();
    if (state.player.stance === 'retreat' && retreatEndsNextTurn()) {
      setPlayerStance('neutral');
    }
    this.ensureTarget(); renderClones(); drawCards(draw); busy = false; updateUI();
  },
  reward() {
    this.completed = true; busy = true;
    if (typeof MiniRun !== 'undefined' && MiniRun.active) {
      MiniRun.finishCombat(true);
      return;
    }
    if (this.practice) {
      this.finishDuel(true);
      return;
    }
    saveGame();
    const stage = STAGES[currentStageIndex], overlay = document.getElementById('overlay'), picker = document.getElementById('rewards-picker');
    overlay.style.display = 'flex'; overlay.classList.add('reward-overlay'); picker.replaceChildren();
    document.getElementById('overlay-title').style.color = '#f59e0b';
    document.getElementById('overlay-title').innerText = stage.survival ? 'Forêt de la Mort terminée !' : `Victoire · ${stage.name}`;
    document.getElementById('overlay-sub').innerText = stage.survival ? 'Tu as survécu à Orochimaru. Les deux parchemins sont réunis : accès à la tour validé.' : `${stage.scroll ? 'Parchemin du ' + stage.scroll + ' obtenu. ' : ''}Choisis une technique ou poursuis avec ton deck.`;
    const next = reward => {
      if (storyPhase !== 'reward') return;
      storyPhase = 'transition';
      if (reward) state.deck.push({ ...reward });
      overlay.style.display = 'none';
      if (typeof showStoryBranch === "function" && showStoryBranch()) return;
      const nextStage = state.storyRoute?.shift() ?? stage.nextStage ?? currentStageIndex + 1;
      if ([6, 10, 11, 12, 13].includes(currentStageIndex) || nextStage === 9) openRestSite(nextStage);
      else loadStage(nextStage);
    };
    const button = (text, action) => { const b = document.createElement('button'); b.className = 'menu-btn'; b.textContent = text; b.onclick = action; picker.appendChild(b); };
    if (stage.survival) {
      localStorage.setItem('naruto_forest_complete', 'true');
      button('Continuer · Examen Chūnin', () => {
        if (storyPhase !== 'reward') return;
        overlay.style.display = 'none'; state.player.hp = state.player.maxHp; loadStage(10);
      });
      return;
    }
    if (currentStageIndex === 14) {
      localStorage.setItem('naruto_chunin_complete', 'true'); localStorage.setItem('naruto_konoha_complete', 'true'); clearSave();
      document.getElementById('overlay-title').innerText = 'Victoire sur Gaara · Konoha protégée !';
      document.getElementById('overlay-sub').innerText = 'Examen Chūnin et attaque de Konoha terminés. La suite du mode histoire reste à venir.';
      button('Retour au menu', () => location.reload()); return;
    }
    const options = stage.training ? [...TRAINING_REWARDS] : currentStageIndex === 10 ? [...EXAM_REWARDS] : [...REWARD_OPTIONS];
    if (currentStageIndex !== 10 && !stage.training) shuffle(options);
    options.slice(0, 3).forEach(card => this.addRewardCard(picker, card, next));
    button('Continuer sans ajouter de carte', () => next(null));
    picker.children[picker.children.length - 1].classList.add('reward-skip');
  },
  addRewardCard(picker, c, next) {
    const card = document.createElement('button'); card.type = 'button';
    card.className = `card reward-card card-${c.type}`;
    card.setAttribute('aria-label', `${c.name}, ${c.cost} chakra. ${c.desc}`);
    card.innerHTML = `<div class="card-top"><span class="card-title">${c.name}</span><span class="card-cost">${c.cost}</span></div><div class="card-art"><img class="card-img-el" alt=""><span class="card-art-placeholder">${c.icon || '🎴'}</span></div><div class="card-desc">${c.desc}</div><div class="card-tag">${c.type}</div>`;
    resolveImgSrc(card.querySelector('img'), c.img, c.icon);
    card.onclick = () => next(c); picker.appendChild(card);
  },
  enterChapter() {
    document.getElementById('overlay').style.display = 'none';
    state.player.hp = state.player.maxHp;
    loadStage(4);
  },
  startExam() {
    if (!assetsReady) return;
    if (hasSavedGame() && !window.confirm(gameText('Commencer l’examen Chūnin remplacera ta partie sauvegardée. Continuer ?'))) return;
    AudioEngine.init(); document.getElementById('main-menu').style.display = 'none';
    if (typeof EventEngine !== 'undefined') EventEngine.skipNextStage0Event = true;
    initNewGame();
    state.deck.push({ ...CARDS_POOL[5] }, { ...CARDS_POOL[7] });
    upgradeCard([...state.deck, ...state.hand, ...state.discard].find(c => c.id === 'kawarimi'));
    loadStage(10);
  },
  startChapter() {
    if (!assetsReady) return;
    if (hasSavedGame() && !window.confirm(gameText('Commencer le chapitre 2 remplacera ta partie sauvegardée. Continuer ?'))) return;
    // Chapter selection lets existing players enter without replaying chapter 1.
    AudioEngine.init(); document.getElementById('main-menu').style.display = 'none';
    if (typeof EventEngine !== 'undefined') EventEngine.skipNextStage0Event = true;
    initNewGame();
    state.deck.push({ ...CARDS_POOL[5] }, { ...CARDS_POOL[7] });
    this.enterChapter();
  }
};
