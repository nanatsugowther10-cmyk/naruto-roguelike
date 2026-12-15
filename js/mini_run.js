const MiniRun = {
  active: false,
  seed: null,
  stages: [4, 5, 11],
  encounter: 0,
  rewards: [],
  turns: 0,
  openingCardId: null,
  guardThreshold: 18,

  rewardCard(id) {
    const card = CARDS_POOL.find(candidate => candidate.id === id);
    if (id !== 'garde_concentree') return card;
    return {
      ...card,
      channelBonus: 0,
      desc: gameText('Gagne 9 Bouclier. Reste en main. +2 Bouclier par tour gardé (max. +4).')
    };
  },

  isChargingGuard(card) {
    return this.active && card.id === 'garde_concentree';
  },

  showOpening() {
    AudioEngine.play('break', { pitchMult: 0.8 });
    spawnFloatingText('enemy-box', gameText('Ouverture · prochaine frappe +50 %'), 'heal');
  },

  start(seed = null) {
    if (!assetsReady || window.__VIEWPORT_PAUSED__) return;
    this.active = true;
    this.seed = RunRNG.init(seed);
    this.encounter = 0;
    this.rewards = [];
    this.turns = 0;
    this.openingCardId = null;
    Forest.practice = false;
    for (const id of ['main-menu', 'roguelike-setup-modal', 'rl-resume-confirm-modal', 'overlay']) {
      const element = document.getElementById(id);
      if (element) element.style.display = 'none';
    }
    AudioEngine.init();
    initNewGame(this.stages[0]);
  },

  prepare(enemy) {
    const english = document.documentElement.lang === 'en';
    const intent = (fr, en) => english ? en : fr;
    if (this.encounter === 0) {
      enemy.maxHp = enemy.hp = 48;
      enemy.pattern = [
        { intent: intent('Piège à Fil · 8 bouclier', 'Wire Trap · 8 Block'), shield: 8, wireTrap: 4 },
        { intent: intent('Embuscade · 14 dégâts', 'Ambush · 14 damage'), dmg: 14 },
        { intent: intent('Kunai · 9 dégâts', 'Kunai · 9 damage'), dmg: 9 }
      ];
    } else if (this.encounter === 1) {
      enemy.pattern = [
        { intent: intent('Morsure · 12 dégâts', 'Bite · 12 damage'), dmg: 12 },
        { intent: intent('Constriction · 8 dégâts, prochaine pioche −1', 'Constriction · 8 damage, next draw −1'), dmg: 8, constrict: true },
        { intent: intent('Repli · 6 bouclier', 'Withdraw · 6 Block'), shield: 6 }
      ];
    } else {
      enemy.maxHp = enemy.hp = 86;
      enemy.strengthOnZeroCost = 0;
      enemy.pattern = [
        { intent: intent('Jūken · 10 dégâts', 'Gentle Fist · 10 damage'), dmg: 10 },
        { intent: intent('Byakugan · 8 bouclier', 'Byakugan · 8 Block'), shield: 8 },
        { intent: intent('64 Paumes · 4 × 8 dégâts', '64 Palms · 4 × 8 damage'), multiHit: 4, hitDmg: 8, interrupt: 20, guardOpening: true }
      ];
    }
  },

  prioritizeReward() {
    if (!this.openingCardId) return;
    const index = state.deck.findIndex(card => card.id === this.openingCardId);
    if (index >= 0) state.deck.push(state.deck.splice(index, 1)[0]);
    this.openingCardId = null;
  },

  finishCombat(won) {
    this.turns += Forest.turns + 1;
    const overlay = document.getElementById('overlay');
    const picker = document.getElementById('rewards-picker');
    const title = document.getElementById('overlay-title');
    const sub = document.getElementById('overlay-sub');
    const finished = !won || this.encounter === this.stages.length - 1;
    overlay.classList.add('reward-overlay', 'mini-run-overlay');
    overlay.style.display = 'flex';
    picker.replaceChildren();
    title.style.color = won ? '#ffd486' : '#fca5a5';

    if (finished) {
      title.textContent = gameText(won ? 'Expédition courte réussie' : 'Expédition courte terminée');
      const cards = this.rewards.map(id => CARDS_POOL.find(card => card.id === id)?.name).filter(Boolean);
      sub.textContent = [
        gameText('Combats gagnés') + ' ' + (this.encounter + Number(won)) + '/' + this.stages.length,
        gameText('Tours joués') + ' ' + this.turns,
        gameText('PV restants') + ' ' + state.player.hp + '/' + state.player.maxHp,
        ...cards
      ].join(' · ');
      this.addButton(picker, 'Rejouer les mêmes tirages', () => this.start(this.seed));
      this.addButton(picker, 'Nouvelle expédition courte', () => this.start(), 'primary-btn');
      this.addButton(picker, 'Retour au menu principal', () => returnToMainMenu(), 'reward-skip');
      return;
    }

    title.textContent = gameText('Victoire');
    sub.textContent = gameText('Ajoute une technique ou garde ton deck. Tes PV sont conservés.');
    const next = card => {
      if (storyPhase !== 'reward') return;
      storyPhase = 'transition';
      if (card) {
        state.deck.push({ ...card });
        this.rewards.push(card.id);
        this.openingCardId = card.id;
      }
      this.encounter++;
      overlay.style.display = 'none';
      loadStage(this.stages[this.encounter]);
    };

    for (const id of ['rafale_clones', 'garde_concentree']) {
      const card = this.rewardCard(id);
      Forest.addRewardCard(picker, card, next);
    }
    this.addButton(picker, 'Continuer sans ajouter de carte', () => next(null), 'reward-skip');
  },

  addButton(container, label, action, className = '') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'menu-btn ' + className;
    button.textContent = gameText(label);
    button.onclick = action;
    container.appendChild(button);
  },

  breakEffect() {
    AudioEngine.play('break');
    spawnVFX('taijutsu', 'enemy-box');
    spawnFloatingText('enemy-box', gameText('64 Paumes interrompues'), 'heal');
  },

  cardWarning(card, preview) {
    const damage = preview.effectiveDmg;
    const player = state.player;
    const enemy = state.enemy;
    if (player.sacrificeMode) return '';
    if (getEffectiveCost(card) > player.chakra) return '';
    const trap = getWireTrapDamage();
    if (trap) {
      const hp = Math.max(0, trap - player.shield);
      const block = Math.min(trap, player.shield);
      const costs = [];
      if (hp > 0) costs.push('−' + hp + ' ' + gameText('PV'));
      if (block > 0) costs.push('−' + block + ' ' + gameText('Bouclier'));
      if (hp >= player.hp) costs.push(gameText('Coup fatal pour Naruto'));
      return gameText('Piège à Fil') + ' · ' + costs.join(' / ');
    }
    const move = Forest.move(enemy);
    if (damage > 0 && damage - (card.piercing ? 0 : enemy.shield || 0) < enemy.hp && move.interrupt && Forest.turnDamage < move.interrupt &&
        Forest.turnDamage + damage >= move.interrupt && !(enemy.decoys > 0)) {
      return gameText('64 Paumes interrompues');
    }
    if (move.guardOpening && Forest.turnDamage < move.interrupt && preview.effectiveShield > 0) {
      const currentBlock = player.shield;
      const afterBlock = currentBlock + preview.effectiveShield;
      if (currentBlock < this.guardThreshold && afterBlock >= this.guardThreshold) return gameText('Garde suffisante pour exposer Neji');
      return gameText('Bouclier') + ' · ' + afterBlock + '/' + this.guardThreshold;
    }
    return '';
  }
};
