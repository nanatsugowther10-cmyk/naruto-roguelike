// ==========================================
// 1. CONFIGURATION & CONSTANTES DU JEU
// ==========================================
const GAME_CONFIG = {
  startingHp: 60,
  startingChakra: 3,
  baseDrawCount: 4,
  maxHandSize: 10,
  maxVisibleClones: 4,
  cloneDamagePerClone: 3,
  restHealAmount: 25,
  willOfFireBonus: 4,
  finisherMinCards: 2,
  finisherBonusDmg: 8,
  finisherBonusShield: 5,
  fumaCloneThreshold: 2,
  fumaBonusDmg: 22,
  rendanCloneBonus: 4,
  rasenganPerCardBonus: 3,
  shadowTransferDrawPerClone: 1,
  kawarimiEchoShieldPerCard: 3,
  mistMissChance: 0.50,
  denseMistMissChance: 0.60,
  denseMistCloneMissChance: 0.15,
  saveKey: "naruto_deckbuilder_save"
};

// ==========================================
// 1B. PRNG DÉTERMINISTE SEEDÉ (SPLITMIX32 & FLUX ISOLÉS PAR SYSTÈME)
// ==========================================
const RunRNG = {
  seedStr: null,
  masterSeed: 0,
  streams: {},

  hashString(str) {
    let h = 2166136261 >>> 0;
    const s = String(str);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  },

  makeSplitMix32(seedUint) {
    let a = seedUint >>> 0;
    const nextFloat = function() {
      a = (a + 0x9e3779b9) >>> 0;
      let t = a ^ (a >>> 16);
      t = Math.imul(t, 0x21f0aaad) >>> 0;
      t = t ^ (t >>> 15);
      t = Math.imul(t, 0x735a2d97) >>> 0;
      t = t ^ (t >>> 15);
      return (t >>> 0) / 4294967296;
    };
    nextFloat.getState = () => a >>> 0;
    return nextFloat;
  },

  snapshot() {
    return Object.fromEntries(Object.entries(this.streams).map(([name, next]) => [name, next.getState()]));
  },

  restore(streams) {
    if (!streams) return;
    this.streams = Object.fromEntries(Object.entries(streams).map(([name, value]) => [name, this.makeSplitMix32(value)]));
  },

  generateSeedCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "SNB-";
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  },

  init(seedInput) {
    const code = seedInput && String(seedInput).trim() ? String(seedInput).trim().toUpperCase() : this.generateSeedCode();
    this.seedStr = code;
    this.masterSeed = this.hashString(code);
    this.streams = {};
    ["map", "deck", "rewards", "events", "combat"].forEach(name => {
      const subSeed = (this.masterSeed ^ this.hashString(`stream:${name}`)) >>> 0;
      this.streams[name] = this.makeSplitMix32(subSeed);
    });
    return code;
  },

  float(streamName = "combat") {
    if (this.seedStr && streamName) {
      if (!this.streams[streamName]) {
        const subSeed = (this.masterSeed ^ this.hashString(`stream:${streamName}`)) >>> 0;
        this.streams[streamName] = this.makeSplitMix32(subSeed);
      }
      return this.streams[streamName]();
    }
    return Math.random();
  },

  int(maxExclusive, streamName = "combat") {
    if (maxExclusive <= 1) return 0;
    return Math.floor(this.float(streamName) * maxExclusive);
  },

  pick(arr, streamName = "combat") {
    if (!Array.isArray(arr) || arr.length === 0) return undefined;
    return arr[this.int(arr.length, streamName)];
  },

  shuffleInPlace(arr, streamName = "deck") {
    if (!Array.isArray(arr)) return arr;
    for (let i = arr.length - 1; i > 0; i--) {
      const j = this.int(i + 1, streamName);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },

  shuffleCopy(arr, streamName = "rewards") {
    return this.shuffleInPlace(Array.isArray(arr) ? arr.slice() : [], streamName);
  }
};


// ==========================================
// 2. POOL DE CARTES DE BASE & TECHNIQUES
// ==========================================
const CARDS_POOL = [
  // --- Cartes de départ ---
  {
    id: "poing", owner: "neutral", rarity: "common", affinity: "tempo",
    name: "Coup de Poing",
    cost: 0,
    dmg: 5,
    shield: 0,
    clones: 0,
    type: "taijutsu",
    desc: "Inflige 5 dégâts de Taijutsu.",
    img: "card_poing.png",
    icon: "👊"
  },
  {
    id: "kawarimi", owner: "neutral", rarity: "common", affinity: "tempo",
    name: "Kawarimi",
    cost: 1,
    dmg: 0,
    shield: 6,
    clones: 0,
    setStance: "retreat",
    type: "defense",
    desc: "Permutation ninja (+6 Bouclier) et passe en Posture Repli.",
    img: "card_kawarimi.png",
    icon: "🪵"
  },
  {
    id: "kage_bunshin", owner: "naruto", rarity: "common", affinity: "clones",
    name: "Kage Bunshin",
    cost: 2,
    dmg: 0,
    shield: 0,
    clones: 2,
    type: "clone",
    desc: "+2 Clones (+3 dégâts chacun en fin de tour).",
    img: "card_clones.png",
    icon: "👥"
  },
  {
    id: "rendan", owner: "naruto", rarity: "common", affinity: "clones",
    name: "Naruto Rendan",
    cost: 1,
    dmg: 8,
    shield: 0,
    clones: 0,
    type: "attaque",
    desc: "8 dégâts + 4 dégâts par clone actif.",
    img: "card_rendan.png",
    icon: "🌪️"
  },
  {
    id: "kyubi", owner: "naruto", rarity: "common", affinity: "kyubi",
    name: "Chakra de Kyûbi",
    cost: 1,
    dmg: 14,
    shield: 0,
    clones: 0,
    selfDmg: 4,
    type: "kyubi",
    desc: "14 dégâts brutaux, mais tu perds 4 PV.",
    img: "card_kyubi.png",
    icon: "🦊"
  },

  // --- Techniques avancées ---
  {
    id: "feinte_kunai", owner: "neutral", rarity: "uncommon", affinity: "tempo",
    name: "Feinte au Kunai",
    cost: 1,
    dmg: 6,
    type: "attaque",
    opening: true,
    setStance: "vanguard",
    desc: "6 dégâts et passe en Avant-garde. [Ouverture] Si jouée en 1er : prochaine attaque gratuite.",
    img: "card_feinte_kunai.jpg",
    icon: "🗡️"
  },
  {
    id: "tornade_konoha", owner: "neutral", rarity: "uncommon", affinity: "tempo",
    name: "Tornade de Konoha",
    cost: 1,
    dmg: 8,
    type: "taijutsu",
    finisher: true,
    desc: "8 dégâts. [Finisher] Si au moins 2 cartes ont été jouées avant : +8 dégâts et +5 Bouclier.",
    img: "card_tornade_konoha.jpg",
    icon: "🌪️"
  },
  {
    id: "bouclier_clone", owner: "naruto", rarity: "uncommon", affinity: "clones",
    name: "Clone Bouclier",
    cost: 0,
    cloneCost: 1,
    shield: 14,
    type: "defense",
    desc: "Détruit 1 Clone actif. Octroie immédiatement 14 de Bouclier.",
    img: "card_bouclier_clone.jpg",
    icon: "🛡️"
  },
  {
    id: "clone_explosif", owner: "naruto", rarity: "rare", affinity: "clones",
    name: "Clone Piégé",
    cost: 1,
    cloneCost: 1,
    dmg: 16,
    clearMist: true,
    type: "attaque",
    desc: "Fait exploser 1 Clone : 16 dégâts et dissipe le brouillard ennemi.",
    img: "card_clone_explosif.jpg",
    icon: "💥"
  },
  {
    id: "mook_mudra", owner: "neutral", rarity: "uncommon", affinity: "tempo",
    name: "Concentration Mudrâ",
    cost: 1,
    retain: true,
    channelBonus: 0,
    type: "chakra",
    desc: "[Rétention] Reste en main en fin de tour. Chaque tour retenue : +1 Chakra rendu lors du jeu.",
    img: "card_mook_mudra.jpg",
    icon: "🧘"
  },
  {
    id: "pilule_militaire", owner: "neutral", rarity: "uncommon", affinity: "tempo",
    name: "Pilule Militaire",
    cost: 0,
    exhaust: true,
    chakraGain: 2,
    drawBonus: 2,
    type: "objet",
    desc: "[Éphémère] Rend 2 Chakra et pioche 2 cartes. Consumée pour le reste du combat.",
    img: "card_pilule_militaire.jpg",
    icon: "💊"
  },
  {
    id: "parchemin_scelle", owner: "neutral", rarity: "rare", affinity: "tempo",
    name: "Parchemin Explosif",
    cost: 1,
    exhaust: true,
    dmg: 16,
    piercing: true,
    type: "objet",
    desc: "[Éphémère] 16 dégâts directs perçant le bouclier. Consumée pour le combat.",
    img: "card_parchemin_scelle.jpg",
    icon: "📜"
  },
  {
    id: "fuma", owner: "neutral", rarity: "uncommon", affinity: "clones",
    name: "Shuriken Fûma",
    cost: 2,
    dmg: 10,
    shield: 0,
    clones: 0,
    fumaBonus: true,
    type: "attaque",
    desc: "10 dégâts. Passe à 22 dégâts si tu as au moins 2 clones.",
    img: "card_fuma.png",
    icon: "⚔️"
  },
  {
    id: "volonte", owner: "neutral", rarity: "rare", affinity: "kyubi",
    name: "Volonté du Feu",
    cost: 1,
    dmg: 0,
    shield: 0,
    clones: 0,
    buffWill: true,
    type: "buff",
    desc: "Éveille ta détermination : +4 dégâts sur toutes tes attaques si tes PV <= 50%.",
    img: "card_volonte.png",
    icon: "🔥"
  },
  {
    id: "assaut", owner: "naruto", rarity: "rare", affinity: "clones",
    name: "Assaut Massif",
    cost: 2,
    dmg: 8,
    clones: 3,
    type: "clone",
    desc: "8 dégâts immédiats et invoque 3 Clones solides.",
    img: "card_assaut.png",
    icon: "👥"
  },
  {
    id: "combo_2000", owner: "naruto", rarity: "epic", affinity: "tempo",
    name: "2000 Poings de Naruto",
    cost: 2,
    dmg: 4,
    multiHitBase: 4,
    multiHitPerClone: 1,
    maxMultiHits: 8,
    type: "taijutsu",
    desc: "Frappe 4 fois pour 4 dégâts (+1 frappe par Clone actif, max 8).",
    img: "card_2000poings.png",
    icon: "👊"
  },

  // --- NOUVELLES CARTES DE SYNERGIE (GAMEPLAY PUR) ---
  {
    id: "rasengan_tourbillon", owner: "naruto", rarity: "rare", affinity: "tempo",
    name: "Orbe Tourbillonnant",
    cost: 2,
    dmg: 12,
    scaleCardsPlayed: true,
    type: "attaque",
    desc: "12 dégâts + 3 dégâts par carte déjà jouée ce tour.",
    img: "card_rasengan_tourbillon.jpg",
    icon: "🌀"
  },
  {
    id: "transfert_ombre", owner: "naruto", rarity: "rare", affinity: "clones",
    name: "Transfert d'Expérience",
    cost: 0,
    sacrificeAllClones: true,
    type: "clone",
    desc: "Sacrifie tous tes Clones actifs : pioche 1 carte et gagne +1 Chakra par clone sacrifié.",
    img: "card_transfert_ombre.jpg",
    icon: "🔄"
  },
  {
    id: "dissipation_chakra", owner: "neutral", rarity: "uncommon", affinity: "konoha",
    name: "Kai ! Dissipation",
    cost: 0,
    purgeHandCurses: true,
    shield: 4,
    type: "chakra",
    desc: "+4 Bouclier. Dissipe tous les Fléaux/Distractions de ta main (+1 Chakra par carte dissipée).",
    img: "card_dissipation_chakra.jpg",
    icon: "✨"
  },
  {
    id: "permutation_reactive", owner: "neutral", rarity: "uncommon", affinity: "tempo",
    name: "Permutation Réactive",
    cost: 1,
    shield: 5,
    scaleShieldCardsPlayed: true,
    type: "defense",
    desc: "5 Bouclier + 3 Bouclier par carte jouée ce tour.",
    img: "card_permutation_reactive.jpg",
    icon: "🪵"
  },
  {
    id: "manteau_renard", owner: "naruto", rarity: "rare", affinity: "kyubi",
    name: "Manteau du Démon",
    cost: 1,
    dmg: 10,
    selfDmg: 3,
    lowHpDouble: true,
    type: "kyubi",
    desc: "Perds 3 PV. Inflige 10 dégâts (20 dégâts si tes PV sont <= 50%).",
    img: "card_manteau_renard.jpg",
    icon: "🔥"
  }
,
  // --- Cartes Générales supplémentaires (Neutres) ---
  {
    id: "kunai_precision", owner: "neutral", rarity: "common", affinity: "tempo",
    name: "Kunai de Précision",
    cost: 1,
    dmg: 7,
    drawBonus: 1,
    type: "attaque",
    desc: "7 dégâts et pioche 1 carte.",
    img: "card_kunai_precision.webp",
    icon: "🗡️"
  },
  {
    id: "garde_shinobi", owner: "neutral", rarity: "common", affinity: "konoha",
    name: "Posture Défensive",
    cost: 1,
    shield: 7,
    setStance: "retreat",
    type: "defense",
    desc: "+7 Bouclier et passe en Posture Repli (+3 🛡️ par défense, -2 DMG).",
    img: "card_garde_shinobi.webp",
    icon: "🛡️"
  },

  // --- Cartes exclusives : Rock Lee (Taijutsu & Portes) ---
  {
    id: "lee_lest", owner: "lee", rarity: "common", affinity: "tempo",
    name: "Entraînement Lesté",
    cost: 0,
    exhaust: true,
    drawBonus: 1,
    nextTurnChakra: 1,
    type: "taijutsu",
    desc: "[Éphémère] Retire les poids : pioche 1 carte et +1 Chakra au prochain tour.",
    img: "card_lee_lest.png",
    icon: "🏋️"
  },
  {
    id: "lee_ouragan", owner: "lee", rarity: "common", affinity: "tempo",
    name: "Ouragan de Konoha",
    cost: 1,
    dmg: 9,
    finisher: true,
    type: "taijutsu",
    desc: "9 dégâts Taijutsu. [Finisher] Si >= 2 cartes jouées avant : +8 dégâts et +5 Bouclier.",
    img: "card_lee_ouragan.png",
    icon: "🌪️"
  },
  {
    id: "lee_lotus_recto", owner: "lee", rarity: "uncommon", affinity: "tempo",
    name: "Lotus Recto (Omote Renge)",
    cost: 1,
    dmg: 11,
    setStance: "vanguard",
    vanguardBonusDmg: 6,
    vanguardShieldPenalty: 3,
    type: "taijutsu",
    desc: "11 dégâts et passe en Avant-garde. Si déjà en Avant-garde : +6 dégâts mais -3 🛡️ sur la prochaine défense.",
    img: "card_lee_lotus_recto.png",
    icon: "🪷"
  },
  {
    id: "lee_porte_vie", owner: "lee", rarity: "rare", affinity: "kyubi",
    name: "Ouverture : Porte de la Vie",
    cost: 1,
    selfDmg: 4,
    exhaust: true,
    taijutsuBuff: 3,
    type: "buff",
    desc: "[Éphémère] Perds 4 PV. Toutes tes cartes Taijutsu infligent +3 dégâts ce combat.",
    img: "card_lee_porte_vie.png",
    icon: "🔥"
  },
  {
    id: "lee_lotus_verso", owner: "lee", rarity: "epic", affinity: "kyubi",
    name: "Lotus Verso (Ura Renge)",
    cost: 2,
    dmg: 24,
    selfDmg: 4,
    piercing: true,
    type: "taijutsu",
    desc: "Perds 4 PV. 24 dégâts Taijutsu directs perçant le bouclier.",
    img: "card_lee_lotus_verso.png",
    icon: "💥"
  },

  // --- Cartes exclusives : Tenten (Outils Ninja & Barrage) ---
  {
    id: "tenten_parchemin_kunai", owner: "tenten", rarity: "common", affinity: "tempo",
    name: "Parchemin de Kunais",
    cost: 1,
    dmg: 10,
    type: "objet",
    desc: "Projette une volée de lames : 10 dégâts.",
    img: "card_tenten_parchemin_kunai.png",
    icon: "📜"
  },
  {
    id: "tenten_arsenal", owner: "tenten", rarity: "common", affinity: "konoha",
    name: "Arsenal Scellé",
    cost: 1,
    shield: 7,
    drawBonus: 1,
    type: "objet",
    desc: "+7 Bouclier et pioche 1 carte.",
    img: "card_tenten_arsenal.png",
    icon: "🎒"
  },
  {
    id: "tenten_chaine_shuriken", owner: "tenten", rarity: "uncommon", affinity: "tempo",
    name: "Chaîne de Shurikens",
    cost: 1,
    dmg: 8,
    scaleExhaustedCount: 4,
    type: "objet",
    desc: "8 dégâts + 4 dégâts par carte Éphémère/Sacrifiée consumée ce combat.",
    img: "card_tenten_chaine_shuriken.png",
    icon: "⚙️"
  },
  {
    id: "tenten_barrage", owner: "tenten", rarity: "rare", affinity: "tempo",
    name: "Pluie des Mille Lames",
    cost: 2,
    dmg: 14,
    aoe: true,
    spawnSenbonsPerTarget: 1,
    exhaust: true,
    type: "objet",
    desc: "[Éphémère] 14 dégâts à TOUS les ennemis et ajoute 1 Senbon (0C) en main par cible touchée.",
    img: "card_tenten_barrage.png",
    icon: "🗡️"
  },
  {
    id: "tenten_dragon_lames", owner: "tenten", rarity: "epic", affinity: "konoha",
    name: "Sōshōryū · Dragons Jumeaux",
    cost: 2,
    dmg: 16,
    shield: 10,
    type: "objet",
    desc: "16 dégâts et +10 Bouclier grâce à la rotation d'armes.",
    img: "card_tenten_dragon_lames.png",
    icon: "🐉"
  },

  // --- Cartes exclusives : Sasuke Uchiwa (Sharingan, Katon & Chidori) ---
  {
    id: "sasuke_katon", owner: "sasuke", rarity: "common", affinity: "kyubi",
    name: "Katon : Boule de Feu",
    cost: 1,
    dmg: 8,
    element: "katon",
    applyBurn: 3,
    clearMist: true,
    type: "attaque",
    desc: "[Katon] 8 dégâts, pose Brûlure (3) et dissipe le brouillard.",
    img: "card_sasuke_katon.png",
    icon: "🔥"
  },
  {
    id: "sasuke_sharingan", owner: "sasuke", rarity: "common", affinity: "tempo",
    name: "Sharingan : Lecture",
    cost: 0,
    shield: 4,
    applySharinganMark: true,
    type: "chakra",
    desc: "+4 Bouclier. Pose Marque Sharingan : ta prochaine attaque inflige +50% dégâts.",
    img: "card_sasuke_sharingan.png",
    icon: "👁️"
  },
  {
    id: "sasuke_lions", owner: "sasuke", rarity: "uncommon", affinity: "tempo",
    name: "Fureur du Lion (Shishi Rendan)",
    cost: 1,
    dmg: 8,
    opening: true,
    setStance: "vanguard",
    type: "taijutsu",
    desc: "8 dégâts et passe en Avant-garde. [Ouverture] Si jouée en 1er : prochaine attaque gratuite.",
    img: "card_sasuke_lions.png",
    icon: "🦁"
  },
  {
    id: "sasuke_chidori", owner: "sasuke", rarity: "rare", affinity: "kyubi",
    name: "Chidori · Mille Oiseaux",
    cost: 2,
    dmg: 18,
    piercing: true,
    element: "raiton",
    type: "attaque",
    desc: "[Raiton] 18 dégâts perçants. Sur cible Brûlée : Orage Kirin (+10 DMG perçants & Affaibli -4).",
    img: "card_sasuke_chidori.png",
    icon: "⚡"
  },
  {
    id: "sasuke_flamme_dragon", owner: "sasuke", rarity: "epic", affinity: "tempo",
    name: "Katon : Feu du Dragon",
    cost: 2,
    dmg: 12,
    element: "katon",
    doubleBurn: true,
    applyBurnFallback: 4,
    type: "attaque",
    desc: "[Katon] 12 dégâts. Double la Brûlure ennemie (ou pose Brûlure 4).",
    img: "card_sasuke_flamme_dragon.png",
    icon: "🐲"
  },

  // --- +5 Cartes exclusives : Rock Lee (10 au total) ---
  {
    id: "lee_balayage", owner: "lee", rarity: "common", affinity: "tempo",
    name: "Balayage Éclair",
    cost: 0,
    dmg: 4,
    openingDraw: 1,
    type: "taijutsu",
    desc: "4 dégâts. [Ouverture] Si jouée en 1er ce tour : pioche 1 carte.",
    img: "card_lee_balayage.png",
    icon: "👟"
  },
  {
    id: "lee_garde_fer", owner: "lee", rarity: "common", affinity: "konoha",
    name: "Garde de Fer",
    cost: 1,
    shield: 8,
    finisherShield: 4,
    type: "defense",
    desc: "+8 Bouclier (+4 Bouclier supplémentaires si >= 2 cartes jouées avant).",
    img: "card_lee_garde_fer.png",
    icon: "🛡️"
  },
  {
    id: "lee_enchainement", owner: "lee", rarity: "uncommon", affinity: "tempo",
    name: "Enchaînement Sans Fin",
    cost: 1,
    dmg: 7,
    returnIfPrevTaijutsu: true,
    type: "taijutsu",
    desc: "7 dégâts Taijutsu. Si la carte précédente ce tour était un Taijutsu : revient en main (1×/tour).",
    img: "card_lee_enchainement.png",
    icon: "⚡"
  },
  {
    id: "lee_porte_douleur", owner: "lee", rarity: "rare", affinity: "kyubi",
    name: "Porte de la Douleur",
    cost: 0,
    selfDmg: 5,
    chakraGain: 2,
    drawBonus: 1,
    exhaust: true,
    type: "chakra",
    desc: "[Éphémère] Perds 5 PV : gagne +2 Chakra et pioche 1 carte.",
    img: "card_lee_porte_douleur.png",
    icon: "💢"
  },
  {
    id: "lee_paon_matinal", owner: "lee", rarity: "epic", affinity: "tempo",
    name: "Paon Matinal (Asakujaku)",
    cost: 2,
    dmg: 16,
    scaleTaijutsuPlayed: 4,
    type: "taijutsu",
    desc: "16 dégâts + 4 dégâts par carte Taijutsu jouée ce tour.",
    img: "card_lee_paon_matinal.png",
    icon: "🦚"
  },

  // --- +5 Cartes exclusives : Tenten (10 au total) ---
  {
    id: "tenten_senbons", owner: "tenten", rarity: "common", affinity: "tempo",
    name: "Lancer de Senbons",
    cost: 0,
    dmg: 4,
    piercing: true,
    type: "objet",
    desc: "4 dégâts directs perçant le bouclier.",
    img: "card_tenten_senbons.png",
    icon: "🪡"
  },
  {
    id: "tenten_dome_boucliers", owner: "tenten", rarity: "common", affinity: "konoha",
    name: "Dôme de Boucliers Scellés",
    cost: 1,
    shield: 8,
    retain: true,
    channelBonus: 0,
    type: "defense",
    desc: "+8 Bouclier. [Rétention] Gagne +2 Bouclier par tour conservé en main.",
    img: "card_tenten_dome_boucliers.png",
    icon: "🔰"
  },
  {
    id: "tenten_fumigene", owner: "tenten", rarity: "uncommon", affinity: "tempo",
    name: "Bombe Fumigène",
    cost: 1,
    shield: 7,
    clearMist: true,
    drawBonus: 1,
    type: "objet",
    desc: "+7 Bouclier, dissipe le brouillard ennemi et pioche 1 carte.",
    img: "card_tenten_fumigene.png",
    icon: "💨"
  },
  {
    id: "tenten_artillerie", owner: "tenten", rarity: "rare", affinity: "tempo",
    name: "Invocation d'Artillerie",
    cost: 1,
    spawnDiscountedObjects: 2,
    exhaust: true,
    type: "chakra",
    desc: "[Éphémère] Ajoute en main 2 cartes Objet aléatoires avec -1 coût.",
    img: "card_tenten_artillerie.png",
    icon: "📦"
  },
  {
    id: "tenten_six_chemins", owner: "tenten", rarity: "epic", affinity: "konoha",
    name: "Trésor des Six Chemins",
    cost: 2,
    dmg: 22,
    objectSynergyShield: 8,
    type: "objet",
    desc: "22 dégâts (+8 Bouclier si tu as déjà joué un Objet ce tour).",
    img: "card_tenten_six_chemins.png",
    icon: "🏺"
  },

  // --- +5 Cartes exclusives : Sasuke (10 au total) ---
  {
    id: "sasuke_shuriken_furtif", owner: "sasuke", rarity: "common", affinity: "tempo",
    name: "Shuriken Furtif",
    cost: 0,
    dmg: 4,
    openingShield: 3,
    type: "attaque",
    desc: "4 dégâts. [Ouverture] Si jouée en 1er ce tour : +3 Bouclier.",
    img: "card_sasuke_shuriken_furtif.png",
    icon: "✴️"
  },
  {
    id: "sasuke_garde_uchiwa", owner: "sasuke", rarity: "common", affinity: "konoha",
    name: "Garde du Clan Uchiwa",
    cost: 1,
    shield: 8,
    clutchShieldBonus: 5,
    type: "defense",
    desc: "+8 Bouclier (+13 au total si tes PV sont <= 75%).",
    img: "card_sasuke_garde_uchiwa.png",
    icon: "🪭"
  },
  {
    id: "sasuke_balsamine", owner: "sasuke", rarity: "uncommon", affinity: "kyubi",
    name: "Katon : Balsamine",
    cost: 1,
    dmg: 9,
    shieldBreakerBonus: 4,
    element: "katon",
    applyBurn: 3,
    type: "attaque",
    desc: "[Katon] 9 dégâts (+4 contre Bouclier) et pose Brûlure (3).",
    img: "card_sasuke_balsamine.png",
    icon: "🔥"
  },
  {
    id: "sasuke_anticipation", owner: "sasuke", rarity: "rare", affinity: "tempo",
    name: "Anticipation Parfaite",
    cost: 1,
    shield: 6,
    chakraGain: 2,
    retain: true,
    exhaust: true,
    type: "chakra",
    desc: "[Rétention · Éphémère] +6 Bouclier et rend +2 Chakra à l'utilisation.",
    img: "card_sasuke_anticipation.png",
    icon: "👁️"
  },
  {
    id: "sasuke_chidori_nagashi", owner: "sasuke", rarity: "epic", affinity: "kyubi",
    name: "Chidori Nagashi",
    cost: 2,
    dmg: 12,
    shield: 8,
    piercing: true,
    element: "raiton",
    type: "attaque",
    desc: "[Raiton] 12 dégâts perçants & +8 🛡️. Sur cible Brûlée : Orage Kirin (+10 DMG & Affaibli -4).",
    img: "card_sasuke_chidori_nagashi.png",
    icon: "🌩️"
  },
  {
    id: "naruto_rasenshuriken_legend", owner: "naruto", rarity: "legendary", affinity: "clones",
    name: "Fūton : Rasen-Shuriken",
    cost: 2,
    dmg: 24,
    piercing: true,
    exhaust: true,
    type: "attaque",
    desc: "[Légendaire · Éphémère] 24 dégâts perçants (+3 par Clone actif).",
    img: "card_rasengan_parfait.webp",
    icon: "🌀"
  },
  {
    id: "lee_huitieme_porte_legend", owner: "lee", rarity: "legendary", affinity: "tempo",
    name: "Éléphant du Soir (Sekizō)",
    cost: 2,
    dmg: 28,
    selfDmg: 6,
    piercing: true,
    exhaust: true,
    setStance: "vanguard",
    type: "taijutsu",
    desc: "[Légendaire · Éphémère] Perds 6 PV. 28 dégâts Taijutsu perçants et passe en Avant-garde.",
    img: "card_lee_lotus_verso.webp",
    icon: "🐘"
  },
  {
    id: "tenten_eventail_bashosen_legend", owner: "tenten", rarity: "legendary", affinity: "konoha",
    name: "Bashōsen · Cinq Éléments",
    cost: 2,
    dmg: 16,
    shield: 10,
    aoe: true,
    applyBurn: 3,
    exhaust: true,
    type: "objet",
    desc: "[Légendaire · Éphémère] 16 dégâts à TOUS les ennemis, +3 Brûlure et +10 Bouclier.",
    img: "card_tenten_six_chemins.webp",
    icon: "🪭"
  },
  {
    id: "sasuke_kirin_legend", owner: "sasuke", rarity: "legendary", affinity: "kyubi",
    name: "Raiton : Kirin Céleste",
    cost: 2,
    dmg: 22,
    piercing: true,
    exhaust: true,
    element: "raiton",
    type: "attaque",
    desc: "[Légendaire · Raiton · Éphémère] 22 dégâts perçants. Sur cible Brûlée : Orage Kirin (+10 DMG & Affaibli -4).",
    img: "card_sasuke_chidori.webp",
    icon: "🐉"
  }
];

// ==========================================
// 3. FLÉAUX DE BOSS
// ==========================================
const CURSE_POOL = {
  senbon: {
    id: "curse_senbon",
    name: "Aiguille Senbon",
    cost: 1,
    isCurse: true,
    endTurnDmg: 3,
    type: "curse",
    desc: "[Fléau d'Haku] Coûte 1 Chakra pour être retirée. Si gardée en main : inflige 3 dégâts directs.",
    img: "card_senbon.jpg",
    icon: "🪡"
  },
  peur: {
    id: "curse_peur",
    name: "Pression Meurtrière",
    cost: 1,
    isCurse: true,
    endTurnDmg: 0,
    type: "curse",
    desc: "[Fléau de Zabuza] Soif de sang glaciale. Coûte 1 Chakra pour être surmontée et défaussée.",
    img: "card_peur.jpg",
    icon: "💀"
  },
  sceau_instable: {
    id: "curse_sceau_instable",
    name: "Sceau Instable",
    cost: 1,
    isCurse: true,
    endTurnDmg: 2,
    type: "curse",
    desc: "[Fléau Fūja Hōin] Marque maudite instable. Coûte 1 Chakra à dissiper ou inflige 2 dégâts en fin de tour.",
    img: "card_sceau_instable.webp",
    icon: "🔯"
  },
  douleur: {
    id: "curse_douleur",
    name: "Douleur Maudite",
    cost: 1,
    isCurse: true,
    nonPurifiable: true,
    endTurnDmg: 2,
    type: "curse",
    desc: "[Non purifiable · Marque Maudite] Ne peut pas être retirée du deck. Coûte 1 Chakra à défausser ou -2 PV en fin de tour.",
    img: "card_douleur.webp",
    icon: "🩸"
  }
};

const FUINJUTSU_SEALS = [
  {
    id: "seal_kogeki",
    name: "Sceau de Puissance (Kōgeki)",
    rarity: "common",
    icon: "🔴",
    desc: "+3 dégâts directs sur cette carte.",
    isCompatible: (c) => !c.isCurse && ["attaque", "taijutsu", "kyubi"].includes(c.type) && (c.dmg || 0) > 0
  },
  {
    id: "seal_bogyo",
    name: "Sceau de Rempart (Bōgyo)",
    rarity: "common",
    icon: "🔵",
    desc: "+3 Bouclier supplémentaires quand cette carte est jouée.",
    isCompatible: (c) => !c.isCurse && (c.type === "defense" || (c.shield || 0) > 0)
  },
  {
    id: "seal_nagare",
    name: "Sceau de Circulation (Nagare)",
    rarity: "uncommon",
    icon: "🟢",
    desc: "Pioche 1 carte lorsque cette technique est jouée.",
    isCompatible: (c) => !c.isCurse && (c.cost || 0) >= 1
  },
  {
    id: "seal_zanzo",
    name: "Sceau de Rémanence (Zanzō)",
    rarity: "uncommon",
    icon: "🟡",
    desc: "Si cette carte est défaussée en fin de tour (non jouée) : +4 Bouclier.",
    isCompatible: (c) => !c.isCurse && ["attaque", "defense", "clone"].includes(c.type)
  },
  {
    id: "seal_bunshin",
    name: "Sceau de Multiplication (Bunshin)",
    rarity: "rare",
    icon: "🟠",
    desc: "Invoque +1 Clone actif supplémentaire à l'utilisation.",
    isCompatible: (c) => !c.isCurse && (c.type === "clone" || (c.clones || 0) > 0)
  },
  {
    id: "seal_hiraishin",
    name: "Sceau de l'Éclair Jaune (Hiraishin)",
    rarity: "epic",
    icon: "⚡",
    desc: "Réduit définitivement le coût de la carte de 1 Chakra.",
    isCompatible: (c) => !c.isCurse && (c.cost || 0) >= 2
  },
  {
    id: "seal_senpo",
    name: "Sceau de l'Initiative (Senpō)",
    rarity: "rare",
    icon: "🧭",
    desc: "[Inné] Cette technique démarre toujours dans ta main au Tour 1 de chaque combat.",
    isCompatible: (c) => !c.isCurse
  }
];

const REWARD_OPTIONS = CARDS_POOL.slice(5);

// ==========================================
// 4. RELIQUES (POOL ÉTENDU + MÉTADONNÉES RARETÉ / AFFINITÉ)
// ==========================================
const RELICS_POOL = [
  {
    id: "bandeau",
    name: "Bandeau Protecteur de Konoha",
    rarity: "common",
    affinity: "konoha",
    img: "relic_bandeau.png",
    icon: "🛡️",
    desc: "Débute chaque combat avec 5 de Bouclier automatique.",
    onCombatStart: (state) => { state.player.shield += 5; }
  },
  {
    id: "rouleau",
    name: "Rouleau du Premier Hokage",
    rarity: "rare",
    affinity: "konoha",
    img: "relic_rouleau.png",
    icon: "📜",
    desc: "Tu gagnes +1 point de Chakra maximum pour tout le run.",
    apply: (state) => { state.player.maxChakra += 1; state.player.chakra += 1; }
  },
  {
    id: "gourde",
    name: "Poche de Shurikens Lestée",
    rarity: "uncommon",
    affinity: "clones",
    img: "relic_gourde.png",
    icon: "🗡️",
    desc: "Chaque fois que tu subis des dégâts, tes Clones gagnent +2 dégâts en fin de tour pour ce combat (max +6).",
    onCombatStart: (state) => {
      state.player.gourdeCloneBonus = 0;
    },
    onDamage: (state) => {
      const cur = state.player.gourdeCloneBonus || 0;
      if (cur < 6) {
        state.player.gourdeCloneBonus = Math.min(6, cur + 2);
        if (typeof renderClones === "function") renderClones();
        if (typeof spawnFloatingText === "function") {
          spawnFloatingText("naruto-box", `Shurikens : Clones +${state.player.gourdeCloneBonus} DMG !`, "heal");
        }
      }
    }
  },
  {
    id: "relic_bandeau_raye",
    name: "Bandeau Rayé d'Itachi",
    rarity: "rare",
    affinity: "clones",
    img: "relic_bandeau_raye.png",
    icon: "👥",
    desc: "Débute chaque combat avec +1 Clone actif et +1 dégât par clone en fin de tour.",
    onCombatStart: (state) => {
      state.player.clones += 1;
      if (typeof renderClones === "function") renderClones();
    }
  },
  {
    id: "relic_fumigene",
    name: "Fumigène Tactique",
    rarity: "uncommon",
    affinity: "clones",
    img: "relic_fumigene.png",
    icon: "💨",
    desc: "La 1re fois par combat qu'un clone est consommé ou dissipé : pioche 1 carte et gagne +4 Bouclier.",
    onCombatStart: (state) => {
      state._smokeBombUsed = false;
    },
    onCloneLost: (state) => {
      if (state._smokeBombUsed) return;
      state._smokeBombUsed = true;
      state.player.shield += 4;
      if (typeof drawCards === "function") drawCards(1);
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "Fumigène : +1 Carte · +4 🛡️", "shield");
    }
  },
  {
    id: "relic_parchemin_elements",
    name: "Parchemin des Cinq Éléments",
    rarity: "rare",
    affinity: "tempo",
    img: "relic_parchemin_elements.png",
    icon: "⚡",
    desc: "Toutes tes techniques coûtant 2 Chakra ou plus infligent +5 dégâts supplémentaires.",
    heavyCostAttackBonus: 5
  },
  {
    id: "relic_clochette",
    name: "Clochette de Concentration",
    rarity: "uncommon",
    affinity: "tempo",
    img: "relic_clochette.png",
    icon: "🔔",
    desc: "Chaque carte gardée en main par Rétention coûte 1 Chakra de moins au tour suivant.",
    onCardRetained: (card) => {
      if (card && card.cost > 0) {
        card.retainedDiscount = 1;
      }
    }
  },
  {
    id: "relic_griffe_kyubi",
    name: "Griffe du Renard à Neuf Queues",
    rarity: "epic",
    affinity: "kyubi",
    img: "relic_griffe_kyubi.png",
    icon: "🦊",
    desc: "Tant que tes PV sont <= 50%, toutes tes attaques infligent +3 dégâts supplémentaires.",
    lowHpAttackBonus: 3
  },
  {
    id: "relic_ramen",
    name: "Bol de Ramen Ichiraku",
    rarity: "common",
    affinity: "konoha",
    img: "relic_ramen.png",
    icon: "🍜",
    desc: "Récupère +6 PV à la fin de chaque combat d'Élite ou de Boss.",
    onEliteOrBossVictory: (state) => {
      const amt = typeof healPlayer === "function" ? healPlayer(6, "Ichiraku") : 6;
      if (typeof healPlayer !== "function") {
        state.player.hp = Math.min(state.player.maxHp, state.player.hp + amt);
        if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", `+${amt} PV (Ichiraku)`, "heal");
      }
    }
  },
  // --- Reliques « Malédiction Bénie » (Lot 3 · Risque / Récompense) ---
  {
    id: "relic_masque_anbu",
    name: "Masque de l'ANBU",
    rarity: "epic",
    affinity: "tempo",
    blessedCurse: true,
    img: "relic_masque_anbu.png",
    icon: "🎭",
    desc: "[Malédiction Bénie] Tu pioches +2 cartes chaque tour, mais les intentions ennemies sont masquées (?).",
    extraDrawPerTurn: 2,
    hidesEnemyIntents: true
  },
  {
    id: "relic_marque_maudite",
    name: "Marque Maudite d'Orochimaru",
    rarity: "epic",
    affinity: "kyubi",
    blessedCurse: true,
    img: "relic_marque_maudite.png",
    icon: "🐍",
    desc: "[Malédiction Bénie] +1 Chakra max permanent, mais ajoute 1 Fléau Douleur (non purifiable) à ton deck.",
    apply: (state) => {
      state.player.maxChakra += 1;
      state.player.chakra += 1;
      if (typeof CURSE_POOL !== "undefined" && CURSE_POOL.douleur && Array.isArray(state.deck)) {
        state.deck.push({ ...CURSE_POOL.douleur });
      }
    }
  },
  {
    id: "relic_kunai_minato",
    name: "Kunai de Minato",
    rarity: "epic",
    affinity: "tempo",
    blessedCurse: true,
    img: "relic_kunai_minato.png",
    icon: "⚡",
    desc: "[Malédiction Bénie] Tes cartes à 0 Chakra se jouent 2 fois, mais tu subis 4 dégâts en fin de tour si tu n'as joué aucune carte à 0.",
    doubleCastZeroCost: true,
    noZeroCostPenalty: 4
  },
  {
    id: "relic_eventail_madara",
    name: "Éventail de Madara",
    rarity: "epic",
    affinity: "konoha",
    blessedCurse: true,
    img: "relic_eventail_madara.png",
    icon: "🪭",
    desc: "[Malédiction Bénie] Renvoie 50% des dégâts bloqués à l'attaquant, mais tous tes soins sont réduits de moitié.",
    reflectBlockedRatio: 0.5,
    halvesHealing: true
  }
];

// ==========================================
// 5. ÉTAPES & BOSS PATTERNS (ARC PAYS DES VAGUES)
// ==========================================
const STAGES = [
  {
    name: "Mercenaires de Gatô",
    title: "Étape 1/4 : Port de Nami no Kuni",
    sprite: "brigand.png",
    maxHp: 38,
    stealRyo: 6,
    bgClass: "bg-port",
    pattern: [
      { intent: "Feinte au Sabre (5 dmg + 4 shield)", dmg: 5, shield: 4 },
      { intent: "Posture Défensive (9 shield)", shield: 9 },
      { intent: "Embuscade Brutale (11 dmg)", dmg: 11 }
    ]
  },
  {
    name: "Frères Démons (Gôzu & Meizu)",
    title: "Étape 2/4 : Embuscade dans les Marais",
    sprite: "freres_demons.png",
    maxHp: 48,
    strengthPerTurn: 1,
    bgClass: "bg-marais",
    pattern: [
      { intent: "Chaîne d'Acier (4x2 dmg)", multiHit: 2, hitDmg: 4 },
      { intent: "Griffes Empoisonnées (7 dmg + Fléau)", dmg: 7, addCurse: { key: "senbon", count: 1, message: "Les Frères Démons entaillent ta garde !" } },
      { intent: "Mur d'Acier (11 shield)", shield: 11 }
    ]
  },
  {
    name: "Haku aux Miroirs de Glace",
    title: "Étape 3/4 : Miroirs Démoniaques (Élite)",
    sprite: "haku.png",
    maxHp: 58,
    rageOnHit: 1,
    rageCapPerTurn: 4,
    bgClass: "bg-pont",
    pattern: [
      { intent: "Aiguilles Senbon (3x3 dmg) + 2 Fléaux", multiHit: 3, hitDmg: 3, addCurse: { key: "senbon", count: 2, message: "Haku crible ta pioche d'Aiguilles Senbon !" } },
      { intent: "Miroir de Glace (13 shield)", shield: 13 },
      { intent: "Vitesse Lumière (15 dmg)", dmg: 15 }
    ]
  },
  {
    name: "Zabuza Momochi",
    title: "Étape Finale : Combat sur le Grand Pont",
    sprite: "zabuza.png",
    maxHp: 82,
    hasPhase2: true,
    isBoss: true,
    bossMusic: "bosst_fight_1.m4a",
    bgClass: "bg-boss-bridge",
    pattern: [
      { intent: "Camouflage dans la Brume + Peur", mist: true, addCurse: { key: "peur", count: 1, message: "Zabuza projette une aura meurtrière dans ton deck !" } },
      { intent: "Entaille Légère (7 dmg) + Garde (8)", dmg: 7, shield: 8 },
      {
        intent: "Canalisation : Exécution Kubikiribôchô (22 dmg) !",
        channeling: true,
        breakThreshold: 14,
        channelDmg: 22,
        message: "Zabuza lève son épée géante ! Inflige 14 dégâts pour briser son Exécution !"
      },
      { intent: "Grande Cataracte (Balaye tous les clones)", clearClones: true, dmg: 8 }
    ],
    phase2Pattern: [
      {
        intent: "Canalisation : Dragon Aqueux (Suiryūdan) !",
        channeling: true,
        breakThreshold: 18,
        channelDmg: 28,
        denseMist: true,
        message: "Zabuza malaxe une énorme quantité de chakra aqueux ! Brise sa canalisation en lui infligeant 18 dégâts !"
      },
      { intent: "Frénésie du Démon (6x3 dmg)", multiHit: 3, hitDmg: 6 },
      { intent: "Brume Meurtrière Absolue + 2 Fléaux", denseMist: true, addCurse: { key: "peur", count: 2, message: "La soif de sang de Zabuza t'étouffe !" } },
      { intent: "Tranchage Brutal (16 dmg) + Garde (10)", dmg: 16, shield: 10 }
    ]
  }
];

// ==========================================
// 6. HÉROS JOUABLES (HEROES_POOL : DECKS & ACTIFS SIGNATURES)
// ==========================================
const HEROES_POOL = [
  {
    id: "naruto",
    name: "Naruto Uzumaki",
    title: "Le Ninja Imprévisible",
    sprite: "naruto.png",
    icon: "🦊",
    maxHp: 60,
    maxChakra: 3,
    startingDeckIds: ["poing", "poing", "poing", "kawarimi", "kawarimi", "kawarimi", "kage_bunshin", "kage_bunshin", "rendan", "kyubi"],
    activeAbility: {
      name: "Flux Forcé de Kyûbi",
      cost: 0,
      cooldown: 1,
      desc: "Sacrifie 5 PV pour gagner +1 Chakra ce tour (1×/tour)."
    }
  },
  {
    id: "lee",
    name: "Rock Lee",
    title: "La Tornade de Taijutsu",
    sprite: "rock_lee.png",
    icon: "🥋",
    maxHp: 68,
    maxChakra: 3,
    startingDeckIds: ["poing", "poing", "poing", "kawarimi", "kawarimi", "lee_lest", "lee_lest", "lee_ouragan", "lee_ouragan", "lee_lotus_recto"],
    activeAbility: {
      name: "Ouverture des Portes",
      cost: 0,
      cooldown: 3,
      desc: "Attaque Taijutsu gratuite (CD 3 tours) : 4 + 2 dégâts par carte Taijutsu dans ton deck."
    }
  },
  {
    id: "tenten",
    name: "Tenten",
    title: "Maîtresse des Armes Scellées",
    sprite: "tenten.png",
    icon: "📜",
    maxHp: 58,
    maxChakra: 3,
    startingDeckIds: ["poing", "poing", "kawarimi", "kawarimi", "tenten_parchemin_kunai", "tenten_parchemin_kunai", "tenten_arsenal", "tenten_arsenal", "tenten_chaine_shuriken", "pilule_militaire"],
    activeAbility: {
      name: "Déploiement de Parchemin",
      cost: 0,
      cooldown: 3,
      desc: "Génère en main 1 carte Objet éphémère à coût 0 (CD 3 tours)."
    }
  },
  {
    id: "sasuke",
    name: "Sasuke Uchiwa",
    title: "Héritier du Sharingan",
    sprite: "sasuke.png",
    icon: "👁️",
    maxHp: 60,
    maxChakra: 3,
    startingDeckIds: ["poing", "poing", "kawarimi", "kawarimi", "sasuke_katon", "sasuke_katon", "sasuke_sharingan", "sasuke_sharingan", "sasuke_lions", "feinte_kunai"],
    activeAbility: {
      name: "Anticipation Sharingan",
      cost: 0,
      cooldown: 3,
      desc: "Actif gratuit (CD 3 tours) : copie en main la dernière attaque ennemie sous forme de technique temporaire (coût 1)."
    }
  }
];


// ==========================================
// 7. SOUTIENS D'ÉQUIPE / INVOCATIONS ACTIVES (SUMMON_ALLIES_POOL)
// ==========================================
const SUMMON_ALLIES_POOL = [
  {
    id: "gamakichi",
    name: "Gamakichi",
    role: "Invocation · Clones",
    icon: "🐸",
    sprite: "ally_gamakichi.png",
    videoSrc: "assets/videos/summon_gamakichi.mp4",
    cooldown: 2,
    evolvedName: "Gamakichi II",
    evolvedCooldown: 2,
    desc: "CD 2 tours : Invoque +2 Clones actifs et octroie +4 Bouclier.",
    evolvedDesc: "RANG II (CD 2t) : Invoque +3 Clones actifs et octroie +6 Bouclier.",
    activate(state) {
      state.player.clones += 2;
      state.player.shield += 4;
      if (typeof renderClones === "function") renderClones();
      if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.onCombatMetric) {
        RoguelikeMode.onCombatMetric("clonesSummoned", 2);
      }
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "Gamakichi : +2 Clones · +4 🛡️", "heal");
    },
    activateEvolved(state) {
      state.player.clones += 3;
      state.player.shield += 6;
      if (typeof renderClones === "function") renderClones();
      if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.onCombatMetric) {
        RoguelikeMode.onCombatMetric("clonesSummoned", 3);
      }
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "★ Gamakichi II : +3 Clones · +6 🛡️", "heal");
    }
  },
  {
    id: "shikamaru",
    name: "Shikamaru Nara",
    role: "Stratège · Contrôle",
    icon: "🦌",
    sprite: "ally_shikamaru.png",
    videoSrc: "assets/videos/summon_shikamaru.mp4",
    cooldown: 3,
    evolvedName: "Shikamaru II",
    evolvedCooldown: 3,
    desc: "CD 3 tours : Manipulation des Ombres (+10 Bouclier, pioche 1 carte et inflige 6 dégâts).",
    evolvedDesc: "RANG II (CD 3t) : +12 Bouclier, pioche 2 cartes et inflige 8 dégâts.",
    activate(state) {
      state.player.shield += 10;
      if (typeof drawCards === "function") drawCards(1);
      if (typeof dealDamageToEnemy === "function" && state.enemy && state.enemy.hp > 0) {
        dealDamageToEnemy(6, false);
      }
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "Ombre : +10 🛡️ · +1 Carte", "shield");
    },
    activateEvolved(state) {
      state.player.shield += 12;
      if (typeof drawCards === "function") drawCards(2);
      if (typeof dealDamageToEnemy === "function" && state.enemy && state.enemy.hp > 0) {
        dealDamageToEnemy(8, false);
      }
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "★ Shikamaru II : +12 🛡️ · +2 Cartes", "shield");
    }
  },
  {
    id: "sakura",
    name: "Sakura Haruno",
    role: "Ninja Médecin · Rupture",
    icon: "🌸",
    sprite: "ally_sakura.png",
    videoSrc: "assets/videos/summon_sakura.mp4",
    cooldown: 3,
    evolvedName: "Sakura II",
    evolvedCooldown: 3,
    desc: "CD 3 tours : Soigne +8 PV, dissipe 1 Fléau de ta main et inflige 8 dégâts.",
    evolvedDesc: "RANG II (CD 3t) : Soigne +12 PV, dissipe TOUS les Fléaux en main, +6 Bouclier et 10 dégâts.",
    activate(state) {
      const healed = typeof healPlayer === "function" ? healPlayer(8, null) : 8;
      if (typeof healPlayer !== "function") state.player.hp = Math.min(state.player.maxHp, state.player.hp + healed);
      const curseIdx = state.hand.findIndex(c => (c.isCurse || c.temporary) && !c.nonPurifiable);
      if (curseIdx !== -1) {
        const removed = state.hand.splice(curseIdx, 1)[0];
        if (!removed.temporary && state.exhausted) state.exhausted.push(removed);
      }
      if (typeof dealDamageToEnemy === "function" && state.enemy && state.enemy.hp > 0) {
        dealDamageToEnemy(8, false);
      }
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", `Sakura : +${healed} PV · Shannarō !`, "heal");
    },
    activateEvolved(state) {
      const healed = typeof healPlayer === "function" ? healPlayer(12, null) : 12;
      if (typeof healPlayer !== "function") state.player.hp = Math.min(state.player.maxHp, state.player.hp + healed);
      state.player.shield += 6;
      for (let i = state.hand.length - 1; i >= 0; i--) {
        if ((state.hand[i].isCurse || state.hand[i].temporary) && !state.hand[i].nonPurifiable) {
          const removed = state.hand.splice(i, 1)[0];
          if (!removed.temporary && state.exhausted) state.exhausted.push(removed);
        }
      }
      if (typeof dealDamageToEnemy === "function" && state.enemy && state.enemy.hp > 0) {
        dealDamageToEnemy(10, false);
      }
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", `★ Sakura II : +${healed} PV · +6 🛡️ · Purifié !`, "heal");
    }
  },
  {
    id: "kakashi",
    name: "Kakashi Hatake",
    role: "Ninja Copieur · Élite",
    icon: "⚡",
    sprite: "ally_kakashi.png",
    videoSrc: "assets/videos/summon_kakashi.mp4",
    cooldown: 4,
    evolvedName: "Kakashi II",
    evolvedCooldown: 3,
    desc: "CD 4 tours : Raikiri (16 dégâts perçants) et rend +1 Chakra ce tour.",
    evolvedDesc: "RANG II (CD 3t) : Raikiri Suprême (20 dégâts perçants) et rend +1 Chakra ce tour.",
    activate(state) {
      state.player.chakra += 1;
      if (typeof dealDamageToEnemy === "function" && state.enemy && state.enemy.hp > 0) {
        dealDamageToEnemy(16, true);
        if (typeof triggerKirinReaction === "function" && state.enemy.hp > 0) {
          triggerKirinReaction(state.enemy);
        }
      }
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "Kakashi : +1 Chakra · Raikiri !", "heal");
    },
    activateEvolved(state) {
      state.player.chakra += 1;
      if (typeof dealDamageToEnemy === "function" && state.enemy && state.enemy.hp > 0) {
        dealDamageToEnemy(20, true);
        if (typeof triggerKirinReaction === "function" && state.enemy.hp > 0) {
          triggerKirinReaction(state.enemy);
        }
      }
      if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "★ Kakashi II : +1 Chakra · Raikiri 20 !", "heal");
    }
  }
];


// ==========================================
// 8. SCEAUX D'AFFINITÉ (BONUS DE SET À 2 RELIQUES DE MÊME AFFINITÉ)
// ==========================================
const AFFINITY_SEALS = [
  {
    id: "konoha",
    name: "Sceau de la Feuille (Konoha)",
    icon: "🍃",
    requiredCount: 2,
    desc: "+4 Bouclier supplémentaire au début de chaque combat."
  },
  {
    id: "clones",
    name: "Sceau des Ombres (Kage)",
    icon: "👥",
    requiredCount: 2,
    desc: "Tes Clones actifs infligent +1 dégât supplémentaire en fin de tour."
  },
  {
    id: "tempo",
    name: "Sceau de Vélocité (Shunshin)",
    icon: "⚡",
    requiredCount: 2,
    desc: "Tu pioches +1 carte supplémentaire au tour 1 de chaque combat et gagnes +3 Bouclier par tour."
  },
  {
    id: "kyubi",
    name: "Sceau Écarlate (Kyūbi)",
    icon: "🦊",
    requiredCount: 2,
    desc: "Tant que tes PV sont <= 50%, tes attaques gagnent +2 dégâts et tu récupères +2 PV après combat."
  }
];


const RELIC_EVOLUTIONS = {
  relic_clochette: {
    target: 10,
    metric: "openingsPlayed",
    evolvedName: "Clochette des Trois Sannin (Éveillée)",
    evolvedDesc: "ÉVEILLÉE : +1 Chakra au tour 1 de chaque combat et pioche +1 carte à ton 1er tour !",
    onCombatStartEvolved: (state) => {
      state.player.chakra += 1;
      if (typeof drawCards === "function") drawCards(1);
    }
  },
  relic_griffe_kyubi: {
    target: 20,
    metric: "selfDmgTaken",
    evolvedName: "Manteau à Quatre Queues (Éveillée)",
    evolvedDesc: "ÉVEILLÉE : +4 dégâts permanents sur toutes tes attaques et +3 PV après chaque combat !",
    evolvedFlatAttackBonus: 4
  },
  bandeau: {
    target: 45,
    metric: "shieldGained",
    evolvedName: "Bandeau du Hokage (Éveillé)",
    evolvedDesc: "ÉVEILLÉ : Débute chaque combat avec +10 Bouclier automatique.",
    onCombatStartEvolved: (state) => {
      state.player.shield += 10;
    }
  }
};
