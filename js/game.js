// ==========================================
// 0. CORE ARCHITECTURE (EVENTBUS & TIMER MANAGER)
// ==========================================
const EventBus = {
  listeners: new Map(),
  on(event, fn) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(fn);
    return () => this.off(event, fn);
  },
  off(event, fn) {
    if (this.listeners.has(event)) this.listeners.get(event).delete(fn);
  },
  emit(event, payload = {}) {
    if (!this.listeners.has(event)) return;
    for (const fn of [...this.listeners.get(event)]) {
      try { fn(payload); } catch (_) { /* isolate listener errors */ }
    }
  }
};

const TimerManager = {
  timers: new Set(),
  set(fn, delay) {
    const fast = typeof isFastCombatEnabled === "function" && isFastCombatEnabled();
    const scaledDelay = fast && delay > 40 ? Math.max(40, Math.round(delay * 0.55)) : delay;
    const id = setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, scaledDelay);
    this.timers.add(id);
    return id;
  },
  clearAll() {
    for (const id of this.timers) clearTimeout(id);
    this.timers.clear();
  }
};

// ==========================================
// 1. CHARGEMENT ET PRÉPARATION DES IMAGES
// ==========================================
const imageAssets = new Map();
let assetsReady = false;
let assetsPromise;

function imagePath(originalPath) {
  if (!originalPath) return null;
  const filename = originalPath.split('/').pop();
  if (filename.startsWith("card_")) {
    return `assets/cards/${filename.replace(/\.png$/, ".webp")}`;
  }
  if (filename.startsWith("relic_")) {
    return `assets/relics/${filename}`;
  }
  return originalPath.includes('/') ? originalPath : `assets/characters/${filename}`;
}

function loadImageAsset(path) {
  if (imageAssets.has(path)) return imageAssets.get(path).ready;
  const img = new Image();
  const entry = { img, ready: null };
  entry.ready = new Promise(resolve => {
    let finished = false;
    const finish = ok => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      img.onload = img.onerror = null;
      resolve(ok ? img : null);
    };
    const timer = setTimeout(() => finish(false), 15000);
    img.onerror = () => finish(false);
    img.onload = async () => {
      try { if (img.decode) await img.decode(); } catch (_) { /* loaded fallback */ }
      finish(true);
    };
    img.src = path;
  });
  imageAssets.set(path, entry);
  return entry.ready;
}

function resolveImgSrc(imgElement, originalPath, fallbackEmoji = null) {
  if (!imgElement) return;
  const path = imagePath(originalPath);
  const placeholder = imgElement.nextElementSibling;
  const showPlaceholder = () => {
    imgElement.style.display = "none";
    if (placeholder && placeholder.classList && placeholder.classList.contains("card-art-placeholder")) {
      placeholder.textContent = fallbackEmoji || "🎴";
      placeholder.style.display = "block";
    }
  };
  showPlaceholder();
  if (imgElement.dataset) imgElement.dataset.assetPath = path || "";
  if (!path) return;

  const tryPaths = [path];
  if (/\.(png|webp|jpg)$/i.test(path)) {
    for (const ext of [".png", ".webp", ".jpg"]) {
      const alt = path.replace(/\.(png|webp|jpg)$/i, ext);
      if (!tryPaths.includes(alt)) tryPaths.push(alt);
    }
  }

  const baseFilename = (originalPath || "").split("/").pop();
  (async () => {
    if (["rock_lee.png", "tenten.png", "sasuke.png", "ally_gamakichi.png", "ally_shikamaru.png", "ally_sakura.png", "ally_kakashi.png"].includes(baseFilename)) {
      tryPaths.push("assets/characters/naruto.png");
    }
    for (const candidate of tryPaths) {
      const img = await loadImageAsset(candidate);
      if (imgElement.dataset && imgElement.dataset.assetPath !== path) return;
      if (img) {
        imgElement.src = img.src;
        imgElement.style.display = "";
        if (placeholder && placeholder.classList && placeholder.classList.contains("card-art-placeholder")) {
          placeholder.style.display = "none";
        }
        return;
      }
    }
  })();
}

function preloadAllAssets() {
  if (assetsPromise) return assetsPromise;
  const names = [
    "naruto.png", "mizuki.webp", "brigand.png", "freres_demons.png", "haku.png", "zabuza.png",
    "assets/backgrounds/bg_port.jpg", "assets/backgrounds/bg_waterfalls.jpg",
    "assets/backgrounds/bg_bridge.jpg", "assets/backgrounds/bg_forest.jpg",
    "assets/backgrounds/bg_exam.jpg", "assets/backgrounds/bg_crimson_dusk.jpg",
    "assets/backgrounds/bg_valley.jpg", "assets/backgrounds/bg_camp.jpg",
    "assets/backgrounds/bg_ruins.jpg", "assets/backgrounds/bg_cavern.jpg",
    "assets/backgrounds/bg_elite_arena.webp", "assets/backgrounds/bg_boss_bridge.webp", "assets/backgrounds/bg_boss_valley.webp",
    ...CARDS_POOL.map(card => card.img),
    ...(typeof RELICS_POOL !== "undefined" ? RELICS_POOL.map(r => r.img).filter(Boolean) : []),
    "assets/map/node_combat.png", "assets/map/node_elite.png", "assets/map/node_merchant.png",
    "assets/map/node_event.png", "assets/map/node_mission.png", "assets/map/node_fuja_hoin.png",
    "assets/map/node_fuinjutsu.png", "assets/map/node_fusion.png", "assets/map/node_abyss.png",
    "assets/map/node_rest.png", "assets/map/node_boss.png",
    "assets/ui/bg_main_menu.webp", "assets/ui/bg_map_parchment.webp", "assets/ui/bg_expedition_desk.webp",
    "assets/ui/ui_btn_lee_gates.png", "assets/ui/ui_btn_tenten_arsenal.png", "assets/ui/ui_btn_sasuke_sharingan.png",
    "assets/ui/ui_chakra_orb.png", "assets/ui/ui_scroll_draw.png", "assets/ui/ui_scroll_discard.png",
    "assets/ui/ui_btn_chakra_force.png", "assets/ui/ui_btn_overheat.png", "assets/ui/ui_btn_end_turn.png",
    "assets/ui/ui_intent_attack.png", "assets/ui/ui_intent_defend.png", "assets/ui/ui_intent_buff.png", "assets/ui/ui_intent_special.png",
    "assets/events/event_ichiraku.webp", "assets/events/event_rouleau_interdit.webp", "assets/events/event_conseil_kakashi.webp",
    "assets/events/event_renfort_allie.webp", "assets/events/event_pacte_kyubi.webp", "assets/events/event_entrainement_intensif.webp",
    "assets/events/event_tsunade_dice.webp", "assets/events/event_orochimaru_market.webp", "assets/events/event_gai_dojo.webp",
    "assets/events/event_scroll_forge.webp", "assets/events/event_deserter_merchant.webp",
    "assets/events/room_merchant.webp", "assets/events/room_hokage_office.webp", "assets/events/room_fuja_hoin.webp",
    "assets/events/room_fusion_jutsu.webp", "assets/events/room_abyss_shrine.webp", "assets/events/fuinjutsu_workshop.webp",
    ...STAGES.flatMap(stage => stage.members ? stage.members.map(enemy => enemy.sprite) : [stage.sprite])
  ];
  const paths = [...new Set(names.map(imagePath).filter(Boolean))];
  const totalAssets = Math.max(1, paths.length);
  let loadedAssets = 0;
  const updateLoadingBar = () => {
    const pct = Math.min(100, Math.round((loadedAssets / totalAssets) * 100));
    const fill = document.getElementById("asset-loading-fill");
    const pctEl = document.getElementById("asset-loading-pct");
    const stEl = document.getElementById("asset-loading-status");
    const wrap = document.getElementById("asset-loading-wrap");
    if (fill) fill.style.width = `${pct}%`;
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (stEl) stEl.textContent = pct >= 100 ? "Cache prêt" : `Mise en cache (${loadedAssets}/${totalAssets})…`;
    if (wrap && pct >= 100) {
      setTimeout(() => wrap.classList.add("is-ready"), 320);
    }
  };
  updateLoadingBar();
  assetsPromise = Promise.all(paths.map(p => loadImageAsset(p).then(res => {
    loadedAssets++;
    updateLoadingBar();
    return res;
  }))).then(results => {
    assetsReady = true;
    document.querySelectorAll("[data-requires-assets]").forEach(btn => { btn.disabled = false; });
    const status = document.getElementById("asset-loading-status");
    if (status) {
      status.textContent = results.some(img => !img)
        ? "Certaines images sont indisponibles. Tu peux quand même jouer."
        : "";
    }
    return results;
  });
  return assetsPromise;
}

// ==========================================
// 2. MOTEUR AUDIO (BUS MIXER, PITCH VARIATION & DUCKING)
// ==========================================
const AudioEngine = {
  ctx: null,
  masterGain: null,
  sfxGain: null,
  musicAudio: null,
  currentTrack: null,
  duckFactor: 1.0,
  duckTimer: null,
  settings: {
    master: 0.8,
    music: 0.4,
    sfx: 0.8
  },

  perceptualGain(sliderVal) {
    const v = Math.max(0, Math.min(1, sliderVal));
    return v <= 0.001 ? 0 : Math.pow(v, 1.6);
  },

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.updateVolumes();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  },

  pitchJitter(baseFreq, spread = 0.06) {
    return baseFreq * (1 + (Math.random() * 2 - 1) * spread);
  },

  duckMusic(durationMs = 650, targetRatio = 0.35) {
    this.duckFactor = targetRatio;
    this.updateVolumes();
    if (this.duckTimer) clearTimeout(this.duckTimer);
    this.duckTimer = setTimeout(() => {
      this.duckFactor = 1.0;
      this.updateVolumes();
      this.duckTimer = null;
    }, durationMs);
  },

  play(type, opts = {}) {
    this.init();
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const sfxVol = this.perceptualGain(this.settings.master) * this.perceptualGain(this.settings.sfx);
    if (sfxVol <= 0.001) return;

    const out = this.sfxGain || ctx.destination;
    const pitchMult = opts.pitchMult || 1.0;

    if (type === "hit") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const startFreq = this.pitchJitter(145 * pitchMult);
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.12);
      gain.gain.setValueAtTime(0.42 * sfxVol, now);
      gain.gain.exponentialRampToValueAtTime(0.008, now + 0.12);
      osc.connect(gain); gain.connect(out);
      osc.start(now); osc.stop(now + 0.12);
    } else if (type === "block") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const startFreq = this.pitchJitter(230 * pitchMult);
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.18);
      gain.gain.setValueAtTime(0.36 * sfxVol, now);
      gain.gain.exponentialRampToValueAtTime(0.008, now + 0.18);
      osc.connect(gain); gain.connect(out);
      osc.start(now); osc.stop(now + 0.18);
    } else if (type === "clone") {
      const bufferSize = Math.floor(ctx.sampleRate * 0.15);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(this.pitchJitter(820), now);
      filter.frequency.linearRampToValueAtTime(240, now + 0.15);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.32 * sfxVol, now);
      gain.gain.exponentialRampToValueAtTime(0.008, now + 0.15);
      noise.connect(filter); filter.connect(gain); gain.connect(out);
      noise.start(now);
    } else if (type === "slash") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      const startFreq = this.pitchJitter(920 * pitchMult);
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(175, now + 0.14);
      gain.gain.setValueAtTime(0.26 * sfxVol, now);
      gain.gain.exponentialRampToValueAtTime(0.008, now + 0.14);
      osc.connect(gain); gain.connect(out);
      osc.start(now); osc.stop(now + 0.14);
    } else if (type === "kyubi") {
      this.duckMusic(550, 0.45);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.linearRampToValueAtTime(42, now + 0.35);
      gain.gain.setValueAtTime(0.5 * sfxVol, now);
      gain.gain.exponentialRampToValueAtTime(0.008, now + 0.35);
      osc.connect(gain); gain.connect(out);
      osc.start(now); osc.stop(now + 0.35);
    } else if (type === "water_dragon") {
      this.duckMusic(850, 0.25);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.55);
      gain.gain.setValueAtTime(0.58 * sfxVol, now);
      gain.gain.exponentialRampToValueAtTime(0.008, now + 0.55);
      osc.connect(gain); gain.connect(out);
      osc.start(now); osc.stop(now + 0.55);
    } else if (type === "break") {
      this.duckMusic(600, 0.35);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(1260, now + 0.25);
      gain.gain.setValueAtTime(0.5 * sfxVol, now);
      gain.gain.exponentialRampToValueAtTime(0.008, now + 0.25);
      osc.connect(gain); gain.connect(out);
      osc.start(now); osc.stop(now + 0.25);
    }
  },

  playMusic(filename) {
    if (this.currentTrack === filename) return;
    this.currentTrack = filename;

    const baseName = filename.replace(/\.(m4a|mp3)$/, "");
    const targetVolume = this.perceptualGain(this.settings.master) * this.perceptualGain(this.settings.music) * this.duckFactor;

    const candidatePaths = [
      `assets/audio/${baseName}.m4a`,
      `assets/${baseName}.m4a`,
      `${baseName}.m4a`,
      `assets/audio/${baseName}.mp3`,
      `assets/${baseName}.mp3`,
      `${baseName}.mp3`
    ];

    if (this.musicAudio) {
      this.musicAudio.pause();
      this.musicAudio = null;
    }

    const audio = new Audio();
    audio.loop = true;
    audio.volume = targetVolume;

    let pathIdx = 0;
    audio.src = candidatePaths[pathIdx];

    audio.onerror = () => {
      pathIdx++;
      if (pathIdx < candidatePaths.length) {
        audio.src = candidatePaths[pathIdx];
        audio.play().catch(() => {});
      }
    };

    if (!document.hidden) {
      audio.play().catch(() => {});
    }
    this.musicAudio = audio;
  },

  updateVolumes() {
    if (this.musicAudio) {
      this.musicAudio.volume = Math.max(0, Math.min(1,
        this.perceptualGain(this.settings.master) * this.perceptualGain(this.settings.music) * this.duckFactor
      ));
    }
  }
};

// ==========================================
// 3. ÉTAT GLOBAL
// ==========================================
const cfg = typeof GAME_CONFIG !== "undefined" ? GAME_CONFIG : {
  startingHp: 60,
  startingChakra: 3,
  baseDrawCount: 4,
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

let currentStageIndex = 0;
let activeRelic = null;
let isGameOver = false;
let busy = false;

const state = {
  player: {
    hp: cfg.startingHp,
    maxHp: cfg.startingHp,
    shield: 0,
    chakra: cfg.startingChakra,
    maxChakra: cfg.startingChakra,
    clones: 0,
    willOfFire: false,
    cardsPlayedThisTurn: 0,
    nextAttackFree: false,
    stance: "neutral",
    nextTurnChakraBonus: 0,
    nextShieldPenalty: 0,
    overheatBonus: 0,
    sacrificeUsedThisCombat: false,
    sacrificeMode: false,
    lastCardTypeThisTurn: null,
    chainReturnUsedThisTurn: false,
    chakraSpentThisTurn: 0,
    wireTrapDmg: 0,
    gourdeCloneBonus: 0,
    zeroCostPlayedThisTurn: 0,
    zeroCostPlayedThisCombat: 0,
    maxShieldThisCombat: 0
  },
  enemy: {
    hp: 38,
    maxHp: 38,
    shield: 0,
    burn: 0,
    marked: false,
    weakened: 0,
    strength: 0,
    rage: 0,
    strengthPerTurn: 0,
    rageOnHit: 0,
    rageCapPerTurn: 0,
    strengthOnZeroCost: 0,
    zeroCostCapPerTurn: 0,
    _zeroCostGainedThisTurn: 0,
    stealRyo: 0,
    stolenRyo: 0,
    mist: false,
    denseMist: false,
    turnCount: 1,
    inPhase2: false,
    isChanneling: false,
    channelDmgRequired: 0,
    channelDmgTaken: 0,
    channelSpellDmg: 0
  },
  deck: [],
  hand: [],
  limbo: null,
  discard: [],
  exhausted: [],
  _lastPlayedCard: null
};

// ==========================================
// 4. ORCHESTRATEUR GAME FEEL & JUICE (TRAUMA SHAKE, HIT-FLASH, BURST)
// ==========================================
const JuiceFX = {
  trauma: 0,
  rafId: null,
  time: 0,

  addTrauma(amount) {
    if (document.body && document.body.classList && document.body.classList.contains("reduce-motion")) return;
    this.trauma = Math.min(1, this.trauma + amount);
    if (!this.rafId && typeof requestAnimationFrame === "function") {
      this.rafId = requestAnimationFrame(() => this.tick());
    }
  },

  tick() {
    this.rafId = null;
    if (this.trauma <= 0.005) {
      this.trauma = 0;
      if (document.documentElement && document.documentElement.style) {
        document.documentElement.style.setProperty("--shake-x", "0px");
        document.documentElement.style.setProperty("--shake-y", "0px");
      }
      return;
    }
    this.trauma = Math.max(0, this.trauma - 0.055);
    const shake = this.trauma * this.trauma;
    this.time += 0.75;
    const ox = (Math.sin(this.time * 1.9) * 11 * shake).toFixed(2);
    const oy = (Math.cos(this.time * 2.5) * 7 * shake).toFixed(2);
    if (document.documentElement && document.documentElement.style) {
      document.documentElement.style.setProperty("--shake-x", `${ox}px`);
      document.documentElement.style.setProperty("--shake-y", `${oy}px`);
    }
    if (typeof requestAnimationFrame === "function") {
      this.rafId = requestAnimationFrame(() => this.tick());
    }
  },

  popStat(elId) {
    const el = document.getElementById(elId);
    if (!el || !el.classList) return;
    el.classList.remove("stat-pop");
    void el.offsetWidth;
    el.classList.add("stat-pop");
  },

  flashBox(boxId) {
    const box = document.getElementById(boxId);
    if (!box) return;
    const target = box.querySelector ? (box.querySelector(".fighter-sprite") || box) : box;
    if (!target || !target.classList) return;
    target.classList.remove("hit-flash");
    void target.offsetWidth;
    target.classList.add("hit-flash");
  },

  spawnBurst(boxId, variant = "hit", count = 6) {
    const box = document.getElementById(boxId);
    if (!box) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = `vfx-burst vfx-burst-${variant}`;
      const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.4);
      const dist = 34 + Math.random() * 34;
      if (p.style && p.style.setProperty) {
        p.style.setProperty("--bx", `${Math.cos(angle) * dist}px`);
        p.style.setProperty("--by", `${Math.sin(angle) * dist}px`);
      }
      box.appendChild(p);
      TimerManager.set(() => p.remove(), 400);
    }
  },

  reset() {
    this.trauma = 0;
    if (document.documentElement && document.documentElement.style) {
      document.documentElement.style.setProperty("--shake-x", "0px");
      document.documentElement.style.setProperty("--shake-y", "0px");
    }
  }
};

// Abonnements découplés aux événements de combat
EventBus.on("combat:hit", ({ targetBoxId, amount }) => {
  JuiceFX.flashBox(targetBoxId);
  JuiceFX.addTrauma(amount >= 14 ? 0.65 : 0.35);
  JuiceFX.spawnBurst(targetBoxId, "hit", amount >= 14 ? 8 : 5);
  JuiceFX.popStat(targetBoxId === "enemy-box" ? "enemy-hp-txt" : "player-hp-txt");
});

EventBus.on("combat:shield", ({ targetBoxId }) => {
  JuiceFX.spawnBurst(targetBoxId, "shield", 5);
  JuiceFX.popStat(targetBoxId === "enemy-box" ? "enemy-shield" : "player-shield");
});

EventBus.on("combat:break", () => {
  JuiceFX.addTrauma(0.85);
  JuiceFX.spawnBurst("enemy-box", "chakra", 10);
});

function spawnFloatingText(targetBoxId, text, type = "damage") {
  const box = document.getElementById(targetBoxId);
  if (!box) return;

  const el = document.createElement("div");
  el.className = `floating-text float-${type}`;
  el.innerText = text;

  const randomX = Math.floor(Math.random() * 30) - 15;
  el.style.left = `calc(50% + ${randomX}px)`;
  el.style.top = "35%";

  box.appendChild(el);
  TimerManager.set(() => el.remove(), 900);
}

function triggerShake(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
  JuiceFX.addTrauma(0.32);
}

function triggerRush(fighterBoxId, isPlayer = true) {
  const box = document.getElementById(fighterBoxId);
  if (!box) return;
  const animClass = isPlayer ? "player-rush" : "enemy-rush";
  box.classList.remove(animClass);
  void box.offsetWidth;
  box.classList.add(animClass);
}

// ==========================================
// MOTEUR VFX CANVAS 60FPS (KATON, RAITON, RASENGAN, TAIJUTSU, SHURIKEN, BOUCLIER)
// ==========================================
const VFXCanvas = {
  canvas: null,
  ctx: null,
  particles: [],
  bolts: [],
  rings: [],
  projectiles: [],
  rafId: null,

  ensureCanvas() {
    const zone = document.getElementById("combat-zone");
    if (!zone) return null;
    if (!this.canvas || !this.canvas.parentNode) {
      this.canvas = document.createElement("canvas");
      this.canvas.id = "vfx-canvas";
      this.canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:45;";
      zone.appendChild(this.canvas);
      this.ctx = this.canvas.getContext("2d");
    }
    const r = zone.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      const w = Math.round(r.width);
      const h = Math.round(r.height);
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
    }
    return this.ctx;
  },

  getBoxCenter(boxId) {
    const zone = document.getElementById("combat-zone");
    if (!zone) return { x: 400, y: 200 };
    const zr = zone.getBoundingClientRect();
    let el = null;
    if (boxId === "enemy-box") {
      el = zone.querySelector("#forest-targets .forest-target[aria-pressed='true'] .enemy-portrait")
        || zone.querySelector("#enemy-img")
        || document.getElementById("enemy-box");
    } else {
      el = document.getElementById("naruto-img") || document.getElementById(boxId);
    }
    if (!el) return { x: zr.width * (boxId === "enemy-box" ? 0.75 : 0.25), y: zr.height * 0.5 };
    const er = el.getBoundingClientRect();
    return {
      x: (er.left - zr.left) + er.width * 0.5,
      y: (er.top - zr.top) + er.height * 0.48
    };
  },

  startLoop() {
    if (this.rafId || typeof requestAnimationFrame !== "function") return;
    const step = () => {
      this.rafId = null;
      const ctx = this.ensureCanvas();
      if (!ctx || !this.canvas) return;
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      // 1. Projectiles (Katon fireball, Rasengan orb, Shuriken/Kunai)
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.t += p.speed;
        const progress = Math.min(1, p.t);
        const cx = p.x0 + (p.x1 - p.x0) * progress;
        const cy = p.y0 + (p.y1 - p.y0) * progress - Math.sin(progress * Math.PI) * (p.arc || 0);

        // Trail particle
        if (p.trailColor) {
          this.particles.push({
            x: cx + (Math.random() - 0.5) * 10,
            y: cy + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2 - (p.kind === "katon" ? 1.2 : 0),
            r: p.radius * (0.4 + Math.random() * 0.45),
            life: 1,
            decay: 0.07,
            color: p.trailColor
          });
        }

        ctx.save();
        ctx.translate(cx, cy);
        if (p.kind === "katon") {
          const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, p.radius * 1.4);
          grad.addColorStop(0, "#fffbeb");
          grad.addColorStop(0.35, "#fb923c");
          grad.addColorStop(0.75, "#dc2626");
          grad.addColorStop(1, "rgba(220,38,38,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 1.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "rasengan") {
          const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, p.radius * 1.35);
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.45, "#38bdf8");
          grad.addColorStop(0.85, "#0284c7");
          grad.addColorStop(1, "rgba(2,132,199,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 1.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(224,242,254,0.85)";
          ctx.lineWidth = 2;
          ctx.rotate(p.t * 18);
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 0.9, 0, Math.PI * 1.35);
          ctx.stroke();
        } else {
          // Shuriken / Kunai steel flash
          ctx.rotate(p.t * 24);
          ctx.strokeStyle = "#f8fafc";
          ctx.fillStyle = "#94a3b8";
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let k = 0; k < 4; k++) {
            const ang = (k * Math.PI) / 2;
            ctx.lineTo(Math.cos(ang) * p.radius, Math.sin(ang) * p.radius);
            ctx.lineTo(Math.cos(ang + 0.45) * (p.radius * 0.35), Math.sin(ang + 0.45) * (p.radius * 0.35));
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();

        if (progress >= 1) {
          if (p.onArrive) p.onArrive(p.x1, p.y1);
          this.projectiles.splice(i, 1);
        }
      }

      // 2. Lightning bolts (Raiton / Chidori / Kirin)
      for (let i = this.bolts.length - 1; i >= 0; i--) {
        const b = this.bolts[i];
        b.life -= b.decay;
        if (b.life <= 0) {
          this.bolts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.life);
        ctx.strokeStyle = b.glow || "#38bdf8";
        ctx.lineWidth = b.width * 2.4;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        b.pts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
        ctx.stroke();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = b.width;
        ctx.stroke();
        ctx.restore();
      }

      // 3. Shockwave rings
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const rg = this.rings[i];
        rg.r += rg.grow;
        rg.life -= rg.decay;
        if (rg.life <= 0) {
          this.rings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, rg.life);
        ctx.strokeStyle = rg.color;
        ctx.lineWidth = rg.width * rg.life;
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Particles (embers, sparks, smoke, chakra)
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vx *= 0.96;
        pt.vy = pt.vy * 0.96 + (pt.gravity || 0);
        pt.life -= pt.decay;
        if (pt.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(1, pt.r * pt.life), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (this.particles.length || this.bolts.length || this.rings.length || this.projectiles.length) {
        this.rafId = requestAnimationFrame(step);
      }
    };
    this.rafId = requestAnimationFrame(step);
  },

  burst(x, y, count, colors, opts = {}) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (opts.minSpd || 1.5) + Math.random() * (opts.maxSpd || 5.5);
      this.particles.push({
        x: x + (Math.random() - 0.5) * (opts.spread || 18),
        y: y + (Math.random() - 0.5) * (opts.spread || 18),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd + (opts.vyBias || 0),
        r: (opts.minR || 3) + Math.random() * (opts.maxR || 6),
        life: 1,
        decay: (opts.decay || 0.032) + Math.random() * 0.02,
        gravity: opts.gravity || 0,
        color: colors[i % colors.length]
      });
    }
  },

  spawnLightning(x0, y0, x1, y1, segments = 7) {
    const pts = [{ x: x0, y: y0 }];
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      pts.push({
        x: x0 + (x1 - x0) * t + (Math.random() - 0.5) * 42,
        y: y0 + (y1 - y0) * t + (Math.random() - 0.5) * 42
      });
    }
    pts.push({ x: x1, y: y1 });
    this.bolts.push({ pts, life: 1, decay: 0.075, width: 3.2, glow: "#38bdf8" });
  },

  play(type, targetBoxId = "enemy-box") {
    if (document.body && document.body.classList && document.body.classList.contains("reduce-motion")) return;
    if (!this.ensureCanvas()) return;
    const from = this.getBoxCenter(targetBoxId === "enemy-box" ? "naruto-box" : "enemy-box");
    const to = this.getBoxCenter(targetBoxId);

    if (type === "katon") {
      this.projectiles.push({
        kind: "katon",
        x0: from.x + 35, y0: from.y - 10,
        x1: to.x, y1: to.y,
        t: 0, speed: 0.11, radius: 22, arc: 26,
        trailColor: "#f97316",
        onArrive: (x, y) => {
          this.rings.push({ x, y, r: 12, grow: 6.5, life: 1, decay: 0.06, width: 5, color: "#fb923c" });
          this.burst(x, y, 26, ["#fffbeb", "#fde047", "#f97316", "#dc2626"], { maxSpd: 7, vyBias: -2.4, minR: 4, maxR: 8 });
        }
      });
    } else if (type === "raiton") {
      this.spawnLightning(from.x + 30, from.y - 15, to.x, to.y, 8);
      this.spawnLightning(to.x, to.y - 170, to.x, to.y + 10, 6);
      this.rings.push({ x: to.x, y: to.y, r: 10, grow: 7.5, life: 1, decay: 0.07, width: 4, color: "#7dd3fc" });
      this.burst(to.x, to.y, 24, ["#ffffff", "#e0f2fe", "#38bdf8", "#0284c7"], { maxSpd: 8.5, minR: 2, maxR: 5 });
    } else if (type === "rasengan") {
      this.projectiles.push({
        kind: "rasengan",
        x0: from.x + 30, y0: from.y,
        x1: to.x, y1: to.y,
        t: 0, speed: 0.13, radius: 20, arc: 8,
        trailColor: "#7dd3fc",
        onArrive: (x, y) => {
          this.rings.push({ x, y, r: 14, grow: 8.5, life: 1, decay: 0.055, width: 6, color: "#38bdf8" });
          this.rings.push({ x, y, r: 6, grow: 5.5, life: 1, decay: 0.06, width: 3, color: "#ffffff" });
          this.burst(x, y, 28, ["#ffffff", "#bae6fd", "#38bdf8"], { maxSpd: 8, minR: 3, maxR: 6 });
        }
      });
    } else if (type === "taijutsu" || type === "slash") {
      this.rings.push({ x: to.x, y: to.y, r: 10, grow: 7, life: 1, decay: 0.075, width: 5, color: "#fbbf24" });
      this.burst(to.x, to.y, 18, ["#fef08a", "#f59e0b", "#ffffff"], { maxSpd: 6.5, minR: 2.5, maxR: 5 });
    } else if (type === "fuma") {
      this.projectiles.push({
        kind: "shuriken",
        x0: from.x + 30, y0: from.y - 12,
        x1: to.x, y1: to.y,
        t: 0, speed: 0.16, radius: 14, arc: 14,
        trailColor: "#cbd5e1",
        onArrive: (x, y) => {
          this.burst(x, y, 14, ["#ffffff", "#e2e8f0", "#fbbf24"], { maxSpd: 6, minR: 2, maxR: 4 });
        }
      });
    } else if (type === "smoke") {
      this.burst(to.x, to.y + 10, 20, ["rgba(241,245,249,0.85)", "rgba(203,213,225,0.75)", "rgba(148,163,184,0.65)"], { minSpd: 0.8, maxSpd: 3.2, vyBias: -1.4, minR: 12, maxR: 22, decay: 0.025, spread: 40 });
    } else if (type === "shield") {
      this.rings.push({ x: to.x, y: to.y, r: 28, grow: 4.5, life: 1, decay: 0.055, width: 5, color: "#38bdf8" });
      this.burst(to.x, to.y, 14, ["#bae6fd", "#38bdf8", "#ffffff"], { minSpd: 1, maxSpd: 3.5, vyBias: -1.2, minR: 3, maxR: 5, spread: 36 });
    } else if (type === "kyubi" || type === "seal") {
      this.rings.push({ x: to.x, y: to.y, r: 22, grow: 5.5, life: 1, decay: 0.055, width: 4, color: "#ef4444" });
      this.burst(to.x, to.y, 22, ["#ef4444", "#f97316", "#fde047"], { minSpd: 1.2, maxSpd: 4.5, vyBias: -2.8, minR: 4, maxR: 8, spread: 38 });
    }
    this.startLoop();
  }
};

function playCloneProcCascade(cloneCount) {
  if (!cloneCount || cloneCount <= 0) return;
  if (typeof document === "undefined" || (document.body && document.body.classList && document.body.classList.contains("reduce-motion"))) return;
  const count = Math.min(cloneCount, 6);
  const stepMs = 95;
  for (let i = 0; i < count; i++) {
    TimerManager.set(() => {
      if (storyPhase !== "combat") return;
      if (typeof AudioEngine !== "undefined" && AudioEngine.play) {
        AudioEngine.play("hit", { pitchMult: 0.92 + i * 0.11 });
      }
      if (typeof VFXCanvas !== "undefined" && VFXCanvas.play) {
        VFXCanvas.play("taijutsu", "enemy-box");
      }
      if (typeof JuiceFX !== "undefined" && JuiceFX.popStat) {
        JuiceFX.popStat("player-clones-txt");
      }
    }, i * stepMs);
  }
}

function triggerSpriteAnim(selector, cls, durationMs = 260) {
  const els = document.querySelectorAll(selector);
  if (!els.length) return;
  els.forEach(el => {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), durationMs);
  });
}

function clearAllSpriteAnimClasses() {
  document.querySelectorAll(".hit-flash, .hit-recoil-right, .hit-recoil-left, .hero-lunge-right, .guard-counter-lunge").forEach(el => {
    el.classList.remove("hit-flash", "hit-recoil-right", "hit-recoil-left", "hero-lunge-right", "guard-counter-lunge");
  });
}

function triggerHitFeedback(targetBoxId, dmg = 0) {
  const spriteSel = targetBoxId === "enemy-box"
    ? "#forest-targets .forest-target[aria-pressed='true'] .enemy-portrait, #enemy-img"
    : "#naruto-img";
  triggerSpriteAnim(spriteSel, "hit-flash", 190);
  triggerSpriteAnim(spriteSel, targetBoxId === "enemy-box" ? "hit-recoil-right" : "hit-recoil-left", 240);
  if (dmg >= 14 && !(document.body && document.body.classList && document.body.classList.contains("reduce-motion"))) {
    const zone = document.getElementById("combat-zone");
    if (zone) {
      zone.classList.add("hitstop-flash");
      setTimeout(() => zone.classList.remove("hitstop-flash"), 70);
    }
    if (typeof JuiceFX !== "undefined" && JuiceFX.addTrauma) JuiceFX.addTrauma(0.45);
  }
}

function spawnVFX(type, targetBoxId = "enemy-box") {
  if (typeof VFXCanvas !== "undefined" && VFXCanvas.play) VFXCanvas.play(type, targetBoxId);
  const targetBox = document.getElementById(targetBoxId);
  const combatZone = document.getElementById("combat-zone");

  if (type === "slash" && targetBox) {
    const el = document.createElement("div");
    el.className = "vfx-slash";
    targetBox.appendChild(el);
    TimerManager.set(() => el.remove(), 260);
  } else if (type === "smoke" && targetBox) {
    const el = document.createElement("div");
    el.className = "vfx-smoke";
    el.innerText = "💨";
    targetBox.appendChild(el);
    TimerManager.set(() => el.remove(), 460);
  } else if (type === "fuma" && combatZone) {
    const el = document.createElement("div");
    el.className = "vfx-projectile";
    el.innerText = "⚔️";
    combatZone.appendChild(el);
    TimerManager.set(() => el.remove(), 310);
  } else if (type === "water_dragon" && combatZone) {
    const el = document.createElement("div");
    el.className = "vfx-dragon";
    el.innerText = "🐉🌊";
    combatZone.appendChild(el);
    TimerManager.set(() => el.remove(), 650);
  } else if ((type === "katon" || type === "raiton" || type === "taijutsu" || type === "seal") && targetBox) {
    const el = document.createElement("div");
    el.className = `vfx-elem vfx-elem-${type}`;
    targetBox.appendChild(el);
    TimerManager.set(() => el.remove(), 420);
  }
}

function updateNodeMap(currentIndex) {
  const nodeMap = document.getElementById("node-map");
  if (!nodeMap) return;
  if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active) {
    const rankObj = (typeof NINJA_RANKS !== "undefined" && NINJA_RANKS[RoguelikeMode.selectedRank]) || { title: "Genin" };
    nodeMap.innerHTML = `<span class="rl-topbar-pill">🌀 Run Roguelike · Étage ${RoguelikeMode.floor}/${RoguelikeMode.maxFloors} · Rang ${rankObj.title}</span>`;
    return;
  }
  if (currentIndex >= 4) {
    nodeMap.innerText = currentIndex >= 10
      ? `Examen et Konoha · ${STAGES[currentIndex].name}`
      : `Forêt de la Mort · Combat ${currentIndex - 3}/6`;
    return;
  }
  if (!document.getElementById("node-0")) {
    nodeMap.innerHTML = ["⚓ Port", "🌲 Marais", "❄️ Haku", "🍜 Tazuna", "🌉 Zabuza"]
      .map((name, i) => `<div class="node" id="node-${i}"><span class="node-label">${name}</span></div>`)
      .join("");
  }
  for (let i = 0; i <= 4; i++) {
    const nodeEl = document.getElementById(`node-${i}`);
    if (!nodeEl) continue;
    nodeEl.classList.remove("active", "completed");

    if (i < currentIndex) {
      nodeEl.classList.add("completed");
    } else if (i === currentIndex) {
      nodeEl.classList.add("active");
    }
  }
}

function renderClones() {
  const container = document.getElementById("clones-container");
  if (!container) return;
  const count = Math.max(0, state.player.clones || 0);
  const clonesTxt = document.getElementById("player-clones-txt");
  if (clonesTxt) clonesTxt.innerText = `Clones actifs : ${count}`;

  if (count <= 0) {
    container.innerHTML = "";
    container.removeAttribute("data-tier");
    return;
  }

  let cloneSprite = "naruto.png";
  if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.getSelectedHero) {
    const h = RoguelikeMode.getSelectedHero();
    if (h && h.sprite) cloneSprite = h.sprite;
  }

  const dmgPerClone = (cfg.cloneDamagePerClone || 3) + (typeof getRelicCloneEndTurnBonus === "function" ? getRelicCloneEndTurnBonus() : 0);
  const totalCloneDmg = count * dmgPerClone;
  const tier = count >= 5 ? "crimson" : count >= 3 ? "amber" : "chakra";
  container.setAttribute("data-tier", tier);

  container.innerHTML = `
    <div class="clone-spectral-unit tier-${tier}" title="${gameText(`${count} clone${count === 1 ? "" : "s"} · ${totalCloneDmg} dégâts en fin de tour`)}">
      <img class="clone-sprite clone-spectral-img" alt="">
      <span class="clone-counter-medallion">×${count}</span>
      <span class="clone-dmg-preview">⚔️ ${totalCloneDmg}</span>
    </div>
  `;
  if (typeof Forest !== "undefined" && Forest.inDuoArena() && count >= 2) {
    const echo = document.createElement("img");
    echo.className = "duo-clone-echo";
    echo.alt = "";
    resolveImgSrc(echo, cloneSprite);
    container.appendChild(echo);
  }
  const img = container.querySelector("img.clone-spectral-img");
  if (img) resolveImgSrc(img, cloneSprite);
}

// ==========================================
// 5. GESTION DU COMBAT & DES NIVEAUX
// ==========================================
function shuffle(arr, streamName = "deck") {
  if (typeof RunRNG !== "undefined" && RunRNG.shuffleInPlace) {
    return RunRNG.shuffleInPlace(arr, streamName);
  }
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function drawCards(n) {
  const maxHand = (cfg && cfg.maxHandSize) || 10;
  let handFullNotified = false;
  for (let i = 0; i < n; i++) {
    if (state.hand.length >= maxHand) {
      if (!handFullNotified) {
        handFullNotified = true;
        if (typeof spawnFloatingText === "function") {
          spawnFloatingText("naruto-box", `Main pleine (${maxHand} max)`, "miss");
        }
      }
      break;
    }
    if (state.deck.length === 0) {
      if (state.discard.length === 0) break;
      state.deck = state.discard.slice();
      state.discard = [];
      shuffle(state.deck, "deck");
    }
    if (state.deck.length > 0) {
      state.hand.push(state.deck.pop());
    }
  }
  renderHand();
  updateCounters();
}

function loadStage(index) {
  if (typeof clearAllSpriteAnimClasses === "function") clearAllSpriteAnimClasses();
  TimerManager.clearAll();
  JuiceFX.reset();

  const overlay = document.getElementById("overlay");
  if (overlay && overlay.classList) overlay.classList.remove("reward-overlay", "roguelike-reward", "duel-result", "duel-finale", "mini-run-overlay");
  document.querySelector(".duo-barrage")?.remove();
  document.getElementById("mini-card-preview")?.remove();

  currentStageIndex = index;
  storyPhase = "combat";
  const stage = STAGES[index];

  busy = false;
  isGameOver = false;

  updateNodeMap(index);
  const reduceMotion = document.body.classList.contains("reduce-motion");
  document.body.className = stage.bgClass;
  document.body.classList.toggle("reduce-motion", reduceMotion);
  document.body.classList.toggle("mini-run", typeof MiniRun !== "undefined" && MiniRun.active);

  const stageTitle = document.getElementById("stage-title");
  if (stageTitle) stageTitle.innerText = stage.title;

  const enemyName = document.getElementById("enemy-name");
  if (enemyName) enemyName.innerText = stage.name;

  const BOSS_MUSIC_MAP = {
    3: "bosst_fight_1.m4a",  // Zabuza Momochi
    9: "boss_fight_2.m4a",   // Orochimaru
    14: "bosst_fight_1.m4a", // Gaara / Shukaku
    18: "boss_fight_2.m4a"   // Sasuke Uchiwa (Vallée de la Fin)
  };
  const ELITE_STAGE_INDICES = new Set([2, 7, 8, 10, 11, 15, 16, 17]);
  const isRLBoss = typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.pendingNode && RoguelikeMode.pendingNode.type === "boss";
  const isRLElite = typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.pendingNode && RoguelikeMode.pendingNode.type === "elite";

  if (stage.bossMusic || BOSS_MUSIC_MAP[index] || isRLBoss) {
    AudioEngine.playMusic(stage.bossMusic || BOSS_MUSIC_MAP[index] || "bosst_fight_1.m4a");
  } else if (stage.isElite || ELITE_STAGE_INDICES.has(index) || isRLElite) {
    AudioEngine.playMusic("elite_fight.m4a");
  } else if (index < 4) {
    AudioEngine.playMusic("first_level.m4a");
  } else {
    AudioEngine.playMusic("second_level.m4a");
  }

  collectCombatDeck();
  state._lastPlayedCard = null;
  shuffle(state.deck);
  state.player.missionAttackBonus = 0;
  state.enemy = {};
  state.enemy.hp = stage.maxHp;
  state.enemy.maxHp = stage.maxHp;
  state.enemy.shield = 0;
  state.enemy.burn = 0;
  state.enemy.marked = false;
  state.enemy.weakened = 0;
  state.enemy.strength = 0;
  state.enemy.rage = 0;
  state.enemy.strengthPerTurn = stage.strengthPerTurn || 0;
  state.enemy.rageOnHit = stage.rageOnHit || 0;
  state.enemy.rageCapPerTurn = stage.rageCapPerTurn || 0;
  state.enemy.strengthOnZeroCost = stage.strengthOnZeroCost || 0;
  state.enemy.zeroCostCapPerTurn = stage.zeroCostCapPerTurn || 0;
  state.enemy._zeroCostGainedThisTurn = 0;
  state.enemy.stealRyo = stage.stealRyo || 0;
  state.enemy.stolenRyo = 0;
  state.enemy.mist = false;
  state.enemy.denseMist = false;
  state.enemy.turnCount = 1;
  state.enemy.inPhase2 = false;
  state.enemy.isChanneling = false;
  state.enemy.channelDmgRequired = 0;
  state.enemy.channelDmgTaken = 0;
  state.enemy.channelSpellDmg = 0;

  const mistOverlay = document.getElementById("dense-mist-overlay");
  if (mistOverlay) mistOverlay.classList.remove("active");
  const enemyBox = document.getElementById("enemy-box");
  if (enemyBox) enemyBox.classList.remove("demon-aura");
  const channelBox = document.getElementById("boss-channel-box");
  if (channelBox) channelBox.style.display = "none";

  // Réinitialisation du joueur
  state.player.shield = state.nextCombatShield || 0;
  state.nextCombatShield = 0;
  state.player.chakra = state.player.maxChakra;
  state.player.clones = 0;
  state.player.cardsPlayedThisTurn = 0;
  state.player.taijutsuPlayedThisTurn = 0;
  state.player.objectsPlayedThisTurn = 0;
  state.player.nextAttackFree = false;
  state.player.taijutsuBonus = 0;
  state.player.stance = "neutral";
  state.player.nextTurnChakraBonus = 0;
  state.player.nextShieldPenalty = 0;
  state.player.overheatBonus = 0;
  state.player.sacrificeUsedThisCombat = false;
  state.player.sacrificeMode = false;
  state.player.lastCardTypeThisTurn = null;
  state.player.chainReturnUsedThisTurn = false;
  state.player.chakraSpentThisTurn = 0;
  state.player.wireTrapDmg = 0;
  state.player.gourdeCloneBonus = 0;
  state.player.zeroCostPlayedThisTurn = 0;
  state.player.zeroCostPlayedThisCombat = 0;
  state.player.maxShieldThisCombat = 0;
  state.enemy.lastAttackDmg = 8;
  renderClones();
  if (typeof JutsuFlow !== "undefined" && JutsuFlow.resetCombat) JutsuFlow.resetCombat();
  if (typeof SummonAllySystem !== "undefined" && SummonAllySystem.resetCombat) SummonAllySystem.resetCombat();

  triggerRelicHook("onCombatStart", state);
  if (hasAffinitySeal("konoha")) {
    state.player.shield += 4;
  }
  if (hasAffinitySeal("tempo")) {
    state.player.shield += 3;
    drawCards(1);
  }
  if (typeof Forest !== "undefined" && Forest.prepare) {
    Forest.prepare(stage);
  }
  if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.onCombatStartHooks) {
    RoguelikeMode.onCombatStartHooks();
  }

  const enemyImg = document.getElementById("enemy-img");
  if (enemyImg && stage.sprite) resolveImgSrc(enemyImg, stage.sprite);

  prioritizeInnateCardsInDeck();
  if (typeof Forest !== "undefined" && Forest.practice) Forest.prepareDuelHand();
  if (typeof MiniRun !== "undefined" && MiniRun.active) MiniRun.prioritizeReward();
  drawCards(getTurnDrawCount(true));
  saveGame(true);
  if (state.player.shield > (state.player.maxShieldThisCombat || 0)) {
    state.player.maxShieldThisCombat = state.player.shield;
  }
  updateUI();

  const logEl = document.getElementById("log");
  if (logEl) {
    const isRL = (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active) || (typeof MiniRun !== "undefined" && MiniRun.active);
    logEl.innerText = isRL ? "" : `Combat : ${stage.name} !`;
  }
}

function checkBossPhaseTransition() {
  const stage = STAGES[currentStageIndex];
  if (!stage.hasPhase2 || state.enemy.inPhase2) return;

  if (state.enemy.hp <= (state.enemy.maxHp / 2) && state.enemy.hp > 0) {
    state.enemy.inPhase2 = true;

    const enemyBox = document.getElementById("enemy-box");
    if (enemyBox) enemyBox.classList.add("demon-aura");

    const mistOverlay = document.getElementById("dense-mist-overlay");
    if (mistOverlay) mistOverlay.classList.add("active");

    AudioEngine.play("kyubi");
    JuiceFX.addTrauma(0.75);
    document.getElementById("log").innerText = "⚠️ ZABUZA ENRAGÉ : L'aura du Démon du Brouillard s'éveille !";
    spawnFloatingText("enemy-box", "PHASE 2 !", "damage");
  }
}

function dealDamageToEnemy(amt, piercing = false, opts = {}) {
  if (typeof Forest !== "undefined" && Forest.absorbDecoy && Forest.absorbDecoy(amt)) return false;
  triggerShake("enemy-box");
  let directHpDmg = amt;

  if (!piercing && state.enemy.shield > 0) {
    if (amt <= state.enemy.shield) {
      state.enemy.shield -= amt;
      spawnFloatingText("enemy-box", `-${amt}`, "shield");
      EventBus.emit("combat:shield", { targetBoxId: "enemy-box" });
      directHpDmg = 0;
    } else {
      const absorbed = state.enemy.shield;
      directHpDmg = amt - absorbed;
      state.enemy.shield = 0;
      spawnFloatingText("enemy-box", `-${absorbed}`, "shield");
    }
  }

  if (directHpDmg > 0) {
    state.enemy.hp = Math.max(0, state.enemy.hp - directHpDmg);
    if (typeof Forest !== "undefined" && Forest.practice && state.enemy.hp === 0 && !Forest.firstKnockout) {
      Forest.firstKnockout = state.enemy.name;
    }
    spawnFloatingText("enemy-box", `-${directHpDmg}`, "damage");
    EventBus.emit("combat:hit", { targetBoxId: "enemy-box", amount: directHpDmg });
    triggerHitFeedback("enemy-box", directHpDmg);
    if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.recordDamageDealt) {
      const srcName = (state && state._lastPlayedCard && state._lastPlayedCard.name) ? state._lastPlayedCard.name : "Technique";
      RoguelikeMode.recordDamageDealt(directHpDmg, srcName);
    }
    if (directHpDmg >= 25 && !(typeof Forest !== "undefined" && Forest.practice) && !(typeof MiniRun !== "undefined" && MiniRun.active) && typeof ShinobiAchievements !== "undefined") {
      ShinobiAchievements.unlock("ach_heavy_hit");
    }
  }

  // Serpent géant : Mue Écailleuse (+3 Bouclier après chaque attaque reçue, hors Brûlure)
  if (!opts.isBurn && !opts.isReflect && amt > 0 && state.enemy && state.enemy.hp > 0 && state.enemy.scalyHide > 0) {
    state.enemy.shield += state.enemy.scalyHide;
    spawnFloatingText("enemy-box", `🐍 +${state.enemy.scalyHide} 🛡️`, "shield");
  }

  // Haku : Miroirs Réactifs (+1 Rage temporaire par coup reçu, plafonné à +4 max/tour)
  if (!opts.isBurn && !opts.isReflect && amt > 0 && state.enemy && state.enemy.hp > 0 && state.enemy.rageOnHit > 0) {
    const cap = state.enemy.rageCapPerTurn || 4;
    const curRage = state.enemy.rage || 0;
    if (curRage < cap) {
      const gain = Math.min(state.enemy.rageOnHit, cap - curRage);
      state.enemy.rage = curRage + gain;
      spawnFloatingText("enemy-box", `💢 +${gain} Rage (${state.enemy.rage}/${cap})`, "damage");
    }
  }

  // Rupture de canalisation
  if (state.enemy.isChanneling && amt > 0) {
    state.enemy.channelDmgTaken += amt;
    updateChannelUI();

    if (state.enemy.channelDmgTaken >= state.enemy.channelDmgRequired) {
      state.enemy.isChanneling = false;
      AudioEngine.play("break");
      EventBus.emit("combat:break");
      spawnFloatingText("enemy-box", "RUPTURE !", "heal");
      document.getElementById("log").innerText = "💥 CANALISATION ROMPUE ! Le Dragon Aqueux s'effondre !";

      const channelBox = document.getElementById("boss-channel-box");
      if (channelBox) channelBox.style.display = "none";
    }
  }

  if (STAGES[currentStageIndex].training) state.enemy.hp = Math.max(1, state.enemy.hp);
  checkBossPhaseTransition();
  return true;
}

function updateChannelUI() {
  const channelBox = document.getElementById("boss-channel-box");
  if (!channelBox) return;

  if (state.enemy.isChanneling) {
    channelBox.style.display = "flex";
    const fill = document.getElementById("channel-bar-fill");
    const txt = document.getElementById("channel-txt");

    const pct = Math.min(100, (state.enemy.channelDmgTaken / state.enemy.channelDmgRequired) * 100);

    if (fill) fill.style.width = `${pct}%`;
    if (txt) txt.innerText = `Dégâts requis : ${state.enemy.channelDmgTaken} / ${state.enemy.channelDmgRequired}`;
  } else {
    channelBox.style.display = "none";
  }
}


// ==========================================
// 5B. POSTURES (AVANT-GARDE / REPLI), SURCHAUFFE & RÉACTION KIRIN (SASUKE)
// ==========================================
function hasOwnedRelic(relicId) {
  if (typeof getOwnedRelicsList === "function") {
    return getOwnedRelicsList().some(r => r && r.id === relicId);
  }
  return activeRelic && activeRelic.id === relicId;
}

function getModifiedHealAmount(rawAmount) {
  if (rawAmount <= 0) return 0;
  return hasOwnedRelic("relic_eventail_madara") ? Math.max(1, Math.floor(rawAmount / 2)) : rawAmount;
}

function healPlayer(rawAmount, sourceLabel = null) {
  if (!state || !state.player || rawAmount <= 0) return 0;
  const finalHeal = getModifiedHealAmount(rawAmount);
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + finalHeal);
  if (sourceLabel && typeof spawnFloatingText === "function") {
    spawnFloatingText("naruto-box", `+${finalHeal} PV (${sourceLabel}${finalHeal < rawAmount ? " · ½" : ""})`, "heal");
  }
  return finalHeal;
}

function getTurnDrawCount(isFirstTurn = false) {
  let count = (cfg && cfg.baseDrawCount) || 4;
  if (hasOwnedRelic("relic_masque_anbu")) count += 2;
  if (isFirstTurn && typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.activeMission && RoguelikeMode.activeMission.turn1DrawPenalty) {
    count = Math.max(1, count - RoguelikeMode.activeMission.turn1DrawPenalty);
  }
  return count;
}

function prioritizeInnateCardsInDeck() {
  if (!state || !Array.isArray(state.deck) || state.deck.length < 2) return;
  const normal = [];
  const innate = [];
  for (const c of state.deck) {
    if (c && (c.innate || (c.seal && c.seal.id === "seal_senpo"))) innate.push(c);
    else normal.push(c);
  }
  if (innate.length > 0) {
    state.deck = [...normal, ...innate];
  }
}

function isSasukeActive() {
  return typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.selectedHeroId === "sasuke";
}

function setPlayerStance(newStance) {
  if (!state || !state.player) return;
  const valid = ["neutral", "vanguard", "retreat"].includes(newStance) ? newStance : "neutral";
  if (state.player.stance === valid) return;
  state.player.stance = valid;
  if (typeof spawnFloatingText === "function") {
    if (valid === "vanguard") spawnFloatingText("naruto-box", "⚔️ Avant-garde (+25% DMG)", "damage");
    else if (valid === "retreat") spawnFloatingText("naruto-box", "🛡️ Repli (+3 🛡️)", "shield");
  }
}

function triggerKirinReaction(targetEnemy) {
  if (!isSasukeActive() || !targetEnemy || targetEnemy.hp <= 0 || !(targetEnemy.burn > 0)) return false;
  const consumedBurn = targetEnemy.burn;
  targetEnemy.burn = 0;
  targetEnemy.weakened = Math.max(targetEnemy.weakened || 0, 4);
  const prevTarget = state.enemy;
  state.enemy = targetEnemy;
  dealDamageToEnemy(10, true);
  state.enemy = prevTarget;

  if (typeof spawnVFX === "function") spawnVFX("raiton", "enemy-box");
  if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("break");
  if (typeof JuiceFX !== "undefined" && JuiceFX.addTrauma) JuiceFX.addTrauma(0.55);
  if (typeof spawnFloatingText === "function") {
    spawnFloatingText("enemy-box", "⚡ ORAGE KIRIN ! (+10 · -4 ATK)", "heal");
  }
  const logEl = document.getElementById("log");
  if (logEl) {
    logEl.innerText = `⚡ RÉACTION KATON × RAITON (Brûlure ${consumedBurn} consumée) : Orage Kirin inflige 10 dégâts perçants et affaiblit l'ennemi (-4 ATK) !`;
  }
  if (typeof ShinobiAchievements !== "undefined") ShinobiAchievements.unlock("ach_kirin");
  return true;
}

function toggleOverheatSacrificeMode() {
  if (isGameOver || busy || storyPhase !== "combat") return;
  if (state.player.sacrificeUsedThisCombat) return;
  const hasSacrificeTarget = state.hand.some(c => !c.isCurse);
  if (!state.player.sacrificeMode && !hasSacrificeTarget) {
    const logEl = document.getElementById("log");
    if (logEl) logEl.innerText = "Aucune carte non-Fléau en main à sacrifier pour la Surchauffe.";
    return;
  }
  state.player.sacrificeMode = !state.player.sacrificeMode;
  const logEl = document.getElementById("log");
  if (logEl) {
    logEl.innerText = state.player.sacrificeMode
      ? "🔥 MODE SURCHAUFFE : Clique sur 1 carte de ta main à brûler (+5 DMG / +5 🛡️ sur ta prochaine carte) — ou reclique pour annuler."
      : "Mode Surchauffe annulé.";
  }
  renderOverheatButton();
  renderHand();
}

function renderOverheatButton() {
  const footer = document.querySelector("footer");
  if (!footer) return;
  let btn = document.getElementById("overheat-sacrifice-btn");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "overheat-sacrifice-btn";
    btn.type = "button";
    btn.className = "menu-btn";
    btn.onclick = () => toggleOverheatSacrificeMode();
    footer.appendChild(btn);
  }
  const inCombat = storyPhase === "combat" && !isGameOver;
  btn.style.display = inCombat ? "inline-flex" : "none";
  if (!inCombat) return;

  const used = !!state.player.sacrificeUsedThisCombat;
  const active = !!state.player.sacrificeMode;
  const charged = (state.player.overheatBonus || 0) > 0;
  btn.disabled = used || busy;
  btn.classList.toggle("overheat-selecting", active);
  btn.classList.toggle("overheat-charged", charged);
  btn.classList.add("hud-medallion-btn");
  let ovBadge = "1×";
  let ovLabel = "Surchauffe";
  if (active) {
    ovBadge = "✖";
    ovLabel = "Choisis";
    btn.title = "Mode Surchauffe actif : clique sur 1 carte non-Fléau de ta main pour la brûler (+5 DMG / +5 🛡️ sur la prochaine carte), ou reclique ici pour annuler.";
  } else if (charged) {
    ovBadge = `+${state.player.overheatBonus}`;
    ovLabel = "Prête";
    btn.title = `Surchauffe prête : ta prochaine carte gagne +${state.player.overheatBonus} dégâts et/ou +${state.player.overheatBonus} Bouclier.`;
  } else if (used) {
    ovBadge = "0/1";
    ovLabel = "Utilisée";
    btn.title = "Surchauffe de Sceau déjà utilisée dans ce combat (1× par combat).";
  } else {
    btn.title = "Surchauffe de Sceau (1×/combat) : brûle 1 carte de ta main pour donner +5 DMG / +5 Bouclier à ta prochaine carte.";
  }
  btn.innerHTML = `<img class="medallion-img" src="assets/ui/ui_btn_overheat.png" alt="Surchauffe" onerror="this.style.display='none'"><span class="medallion-label">${ovLabel}</span><span class="medallion-badge ${used && !charged ? "used" : "ready"}">${ovBadge}</span>`;
}

function getEnemyHitDamage(amount, attacker = state.enemy) {
  return Math.max(1, amount + (attacker?.strength || 0) + (attacker?.rage || 0) - (attacker?.weakened || 0)) +
    (state.player.stance === "vanguard" ? 2 : 0);
}

function hitPlayer(amt, opts = {}) {
  const finalAmt = opts.fromEnemy ? getEnemyHitDamage(amt, opts.attacker || state.enemy) : amt;
  if (typeof Forest !== "undefined" && Forest.active && Forest.active()) {
    Forest.recordBlocked(Math.min(state.player.shield, finalAmt));
  }
  let directHpDmg = finalAmt;

  let blockedAmt = 0;
  if (state.player.shield > 0) {
    if (finalAmt <= state.player.shield) {
      blockedAmt = finalAmt;
      state.player.shield -= finalAmt;
      spawnFloatingText("naruto-box", `-${finalAmt}`, "shield");
      EventBus.emit("combat:shield", { targetBoxId: "naruto-box" });
      directHpDmg = 0;
    } else {
      blockedAmt = state.player.shield;
      directHpDmg = finalAmt - blockedAmt;
      state.player.shield = 0;
      spawnFloatingText("naruto-box", `-${blockedAmt}`, "shield");
    }
  }

  if (opts.fromEnemy && blockedAmt > 0) {
    AudioEngine.play("block", { pitchMult: directHpDmg > 0 ? 0.82 : 1.08 });
    spawnVFX("shield", "naruto-box");
    triggerSpriteAnim("#naruto-img", "guard-impact", 220);
  }

  // Éventail de Madara : renvoie 50% des dégâts bloqués à l'attaquant
  if (opts && opts.fromEnemy && blockedAmt > 0 && hasOwnedRelic("relic_eventail_madara")) {
    const attacker = opts.attacker || state.enemy;
    const reflectDmg = Math.max(1, Math.ceil(blockedAmt * 0.5));
    if (attacker && attacker.hp > 0) {
      const prevEnemy = state.enemy;
      state.enemy = attacker;
      dealDamageToEnemy(reflectDmg, true, { isReflect: true });
      state.enemy = prevEnemy;
      spawnFloatingText("enemy-box", `🪭 Renvoi -${reflectDmg}`, "damage");
    }
  }

  if (directHpDmg > 0) {
    triggerShake("naruto-box");
    state.player.hp = Math.max(0, state.player.hp - directHpDmg);
    spawnFloatingText("naruto-box", `-${directHpDmg}`, "damage");
    EventBus.emit("combat:hit", { targetBoxId: "naruto-box", amount: directHpDmg });
    triggerHitFeedback("naruto-box", directHpDmg);
    if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.recordDamageTaken) {
      RoguelikeMode.recordDamageTaken(directHpDmg);
    }
    triggerRelicHook("onDamage", state);
    // Mercenaires de Gatô : Pillage de Ryō si l'attaque perce le bouclier
    if (opts && opts.fromEnemy && typeof RoguelikeMode !== "undefined" && RoguelikeMode.active) {
      const attacker = opts.attacker || state.enemy;
      if (attacker && attacker.stealRyo > 0 && RoguelikeMode.ryo > 0) {
        const stolen = Math.min(attacker.stealRyo, RoguelikeMode.ryo);
        RoguelikeMode.ryo -= stolen;
        attacker.stolenRyo = (attacker.stolenRyo || 0) + stolen;
        if (RoguelikeMode.updateRelicsHud) RoguelikeMode.updateRelicsHud();
        spawnFloatingText("enemy-box", `💰 -${stolen} Ryō volés !`, "miss");
      }
    }
  }
  checkPlayerDeath();
}

function checkPlayerDeath() {
  if (state.player.hp <= 0 && !isGameOver) {
    isGameOver = true;
    TimerManager.clearAll();
    state.player.hp = 0;
    if (typeof MiniRun !== "undefined" && MiniRun.active) {
      updateUI();
      MiniRun.finishCombat(false);
      return true;
    }
    if (typeof Forest !== "undefined" && Forest.practice) {
      updateUI();
      Forest.finishDuel(false);
      return true;
    }
    clearSave();
    updateUI();

    const overlay = document.getElementById("overlay");
    overlay.style.display = "flex";
    document.getElementById("overlay-title").innerText = "DÉFAITE...";
    document.getElementById("overlay-title").style.color = "#ef4444";
    document.getElementById("overlay-sub").innerText = "Naruto est tombé au combat. La mission a échoué.";
    const picker = document.getElementById("rewards-picker");
    picker.innerHTML = `<button class="menu-btn" style="padding:12px 28px; font-size:15px; background:#b91c1c;" onclick="location.reload()">Retourner au Menu</button>`;
    return true;
  }
  return false;
}

// ==========================================
// 6. GESTION DU JEU DES CARTES
// ==========================================
function getEffectiveCost(card) {
  if ((card.type === "attaque" || card.type === "taijutsu") && state.player.nextAttackFree) return 0;
  return Math.max(0, card.cost - (card.retainedDiscount || 0) - (state.player.clones >= 1 ? card.cloneDiscount || 0 : 0));
}

function retreatEndsNextTurn() {
  return (typeof MiniRun !== "undefined" && MiniRun.active) ||
    (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active);
}

function getWireTrapSafeCards() {
  const base = state.player.wireTrapSafeCards ?? 3;
  const heroBonus = (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.selectedHeroId === "tenten") ? 1 : 0;
  return base + heroBonus;
}

function getWireTrapDamage() {
  return state.player.cardsPlayedThisTurn >= getWireTrapSafeCards() ? state.player.wireTrapDmg || 0 : 0;
}

function getWireTrapWarning(card) {
  const player = state.player;
  const trap = getWireTrapDamage();
  if (!trap || player.sacrificeMode || getEffectiveCost(card) > player.chakra ||
      (card.cloneCost || 0) > player.clones || (card.sacrificeAllClones && !player.clones)) return "";
  const block = Math.min(trap, player.shield);
  const hp = trap - block;
  const costs = [];
  if (hp > 0) costs.push("−" + hp + " " + gameText("PV"));
  if (block > 0) costs.push("−" + block + " " + gameText("Bouclier"));
  if (hp >= player.hp) costs.push(gameText("Coup fatal"));
  return gameText("Piège à Fil") + " · " + costs.join(" / ");
}

function playCard(idx, opts = {}) {
  if (storyPhase !== "combat") return;
  const isEcho = !!(opts && opts._isMinatoEcho);
  if (isGameOver || (busy && !isEcho) || window.__VIEWPORT_PAUSED__) return;
  const card = isEcho ? opts.echoCard : state.hand[idx];
  if (!card) return;

  // Mode Surchauffe (1×/combat) : brûle la carte choisie pour charger +5 DMG / +5 Bouclier
  if (!isEcho && state.player.sacrificeMode) {
    if (card.isCurse) {
      const logEl = document.getElementById("log");
      if (logEl) logEl.innerText = "Impossible de sacrifier un Fléau ! Choisis une technique ou annule la Surchauffe.";
      return;
    }
    const burned = state.hand.splice(idx, 1)[0];
    if (!burned.temporary) state.exhausted.push(burned);
    state.player.sacrificeMode = false;
    state.player.sacrificeUsedThisCombat = true;
    state.player.overheatBonus = 5;
    if (typeof AudioEngine !== "undefined" && AudioEngine.play) AudioEngine.play("kyubi");
    if (typeof spawnVFX === "function") spawnVFX("katon", "naruto-box");
    if (typeof spawnFloatingText === "function") spawnFloatingText("naruto-box", "🔥 Surchauffe (+5 DMG/+5 🛡️)", "heal");
    const logEl = document.getElementById("log");
    if (logEl) logEl.innerText = `🔥 Surchauffe : ${burned.name} brûlée ! Ta prochaine carte gagne +5 dégâts et/ou +5 Bouclier.`;
    renderOverheatButton();
    renderHand();
    updateUI();
    return;
  }

  const effectiveCost = getEffectiveCost(card);
  if (!isEcho) {
    if (state.player.chakra < effectiveCost) {
      document.getElementById("log").innerText = "Pas assez de Chakra !";
      JuiceFX.popStat("chakra-display");
      return;
    }

    if (card.cloneCost && state.player.clones < card.cloneCost) {
      document.getElementById("log").innerText = `Il te faut au moins ${card.cloneCost} clone actif pour cette technique !`;
      return;
    }

    if (card.sacrificeAllClones && state.player.clones <= 0) {
      document.getElementById("log").innerText = "Il te faut au moins 1 Clone actif à dissiper !";
      return;
    }
  } else {
    if (card.cloneCost && state.player.clones < card.cloneCost) return;
    if (card.sacrificeAllClones && state.player.clones <= 0) return;
  }

  const isForestActive = typeof Forest !== "undefined" && Forest.active && Forest.active();
  if (isForestActive) Forest.ensureTarget();
  const shortRun = typeof MiniRun !== "undefined" && MiniRun.active;
  const interruptThreshold = shortRun ? Forest.move(state.enemy).interrupt : 0;
  const challengeWasOpen = interruptThreshold && Forest.turnDamage < interruptThreshold;
  const duoBarrage = card.id === "rendan" && state.player.clones > 0;

  // Zone Limbo (anti-auto-repioche & conservation stricte des cartes pendant la résolution)
  const playedCard = isEcho ? card : state.hand.splice(idx, 1)[0];
  if (!isEcho) {
    state.limbo = playedCard;
    ensureCardInstanceId(playedCard);
    state._lastPlayedCard = playedCard;
    delete playedCard.retainedDiscount;
    state.player.chakra -= effectiveCost;
    state.player.chakraSpentThisTurn = (state.player.chakraSpentThisTurn || 0) + effectiveCost;
    if (effectiveCost === 0 && !card.isCurse) {
      state.player.zeroCostPlayedThisTurn = (state.player.zeroCostPlayedThisTurn || 0) + 1;
      state.player.zeroCostPlayedThisCombat = (state.player.zeroCostPlayedThisCombat || 0) + 1;
    }
    JuiceFX.popStat("chakra-display");
  }

  // Neji Hyūga : Rythme du Byakugan (+1 Force permanente sur carte à 0 Chakra, max +2/tour)
  if (effectiveCost === 0) {
    if (isForestActive && typeof Forest !== "undefined" && Forest.onZeroCostPlayed) {
      Forest.onZeroCostPlayed();
    } else if (state.enemy && state.enemy.hp > 0 && state.enemy.strengthOnZeroCost > 0) {
      const cap = state.enemy.zeroCostCapPerTurn || 2;
      const cur = state.enemy._zeroCostGainedThisTurn || 0;
      if (cur < cap) {
        const gain = Math.min(state.enemy.strengthOnZeroCost, cap - cur);
        state.enemy._zeroCostGainedThisTurn = cur + gain;
        state.enemy.strength = (state.enemy.strength || 0) + gain;
        spawnFloatingText("enemy-box", `👁️ +${gain} Force (${state.enemy._zeroCostGainedThisTurn}/${cap})`, "damage");
      }
    }
  }

  // Le piège se résout avant les effets de la carte.
  const trapDmg = getWireTrapDamage();
  if (trapDmg) {
    const blocked = state.player.shield >= trapDmg;
    spawnFloatingText("naruto-box", gameText("Piège à Fil"), blocked ? "shield" : "damage");
    if (blocked) {
      AudioEngine.play("block");
      triggerSpriteAnim("#naruto-img", "guard-impact", 220);
    }
    hitPlayer(trapDmg);
    if (isGameOver) {
      if (state.limbo && !state.limbo.temporary) state.discard.push(state.limbo);
      state.limbo = null;
      return;
    }
  }

  if (!isEcho && typeof RoguelikeMode !== "undefined" && RoguelikeMode.active) {
    RoguelikeMode.recordDraftTelemetry?.("played", playedCard.id);
  }

  if (isForestActive && !isEcho) Forest.recordChakraSpent(effectiveCost);
  if (effectiveCost === 0 && state.player.nextAttackFree && (card.type === "attaque" || card.type === "taijutsu")) {
    state.player.nextAttackFree = false;
  }

  if (card.cloneCost) {
    state.player.clones -= card.cloneCost;
    renderClones();
    spawnVFX("smoke", "naruto-box");
    triggerRelicHook("onCloneLost", state);
  }

  if (card.sacrificeAllClones) {
    const sacrificed = state.player.clones;
    state.player.clones = 0;
    renderClones();
    if (sacrificed > 0) triggerRelicHook("onCloneLost", state);
    spawnVFX("smoke", "naruto-box");
    state.player.chakra += sacrificed;
    JuiceFX.popStat("chakra-display");
    drawCards(sacrificed * (cfg.shadowTransferDrawPerClone || 1));
    document.getElementById("log").innerText = `Transfert d'ombre : +${sacrificed} Chakra et +${sacrificed} carte(s) !`;
    spawnFloatingText("naruto-box", `+${sacrificed} Chakra`, "heal");
  }

  const cid = (card.id || "").toLowerCase();
  if (card.isCurse) {
    AudioEngine.play("block");
    document.getElementById("log").innerText = `${card.name} a été retirée de ta main.`;
  } else if (duoBarrage) {
    AudioEngine.play("clone");
  } else if (cid.includes("chidori") || cid.includes("sharingan") || cid.includes("raikiri")) {
    AudioEngine.play("break");
    triggerRush("naruto-box", true);
    spawnVFX("raiton", "enemy-box");
  } else if (card.type === "kyubi" || cid.includes("katon") || cid.includes("flamme") || cid.includes("balsamine") || cid.includes("paon")) {
    AudioEngine.play("kyubi");
    triggerRush("naruto-box", true);
    spawnVFX("katon", "enemy-box");
  } else if (card.type === "taijutsu" && (card.dmg || 0) >= 8) {
    AudioEngine.play("hit", { pitchMult: 0.92 });
    triggerRush("naruto-box", true);
    spawnVFX("taijutsu", "enemy-box");
  } else if (card.type === "objet" || card.seal) {
    AudioEngine.play("slash");
    triggerRush("naruto-box", true);
    spawnVFX("seal", "enemy-box");
  } else if (card.id === "kawarimi") {
    AudioEngine.play("clone");
    spawnVFX("smoke", "naruto-box");
    triggerSpriteAnim("#naruto-img", "kawarimi-step", 240);
  } else if (card.shield > 0) {
    AudioEngine.play("block");
    spawnVFX("smoke", "naruto-box");
  } else if (card.clones > 0) {
    AudioEngine.play("clone");
    spawnVFX("smoke", "naruto-box");
  } else if (card.id === "fuma") {
    AudioEngine.play("slash");
    triggerRush("naruto-box", true);
    spawnVFX("fuma");
  } else {
    AudioEngine.play("hit");
    triggerRush("naruto-box", true);
    spawnVFX("slash", "enemy-box");
  }

  if (card.selfDmg) {
    state.player.hp = Math.max(0, state.player.hp - card.selfDmg);
    if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.recordRelicProgress) {
      RoguelikeMode.recordRelicProgress("selfDmgTaken", card.selfDmg);
    }
    triggerShake("naruto-box");
    spawnFloatingText("naruto-box", `-${card.selfDmg}`, "damage");
    EventBus.emit("combat:hit", { targetBoxId: "naruto-box", amount: card.selfDmg });
    triggerRelicHook("onDamage", state);
    if (checkPlayerDeath()) {
      if (state.limbo && !state.limbo.temporary) state.discard.push(state.limbo);
      state.limbo = null;
      return;
    }
  }

  if (card.opening && state.player.cardsPlayedThisTurn === 0) {
    state.player.nextAttackFree = true;
    document.getElementById("log").innerText = "Ouverture réussie ! Prochaine attaque gratuite !";
    spawnFloatingText("naruto-box", "Combo !", "heal");
  }
  if (card.openingDraw && state.player.cardsPlayedThisTurn === 0) {
    drawCards(card.openingDraw);
    spawnFloatingText("naruto-box", `Ouverture : +${card.openingDraw} Carte`, "heal");
  }
  if (card.openingShield && state.player.cardsPlayedThisTurn === 0) {
    state.player.shield += card.openingShield;
    spawnFloatingText("naruto-box", `Ouverture : +${card.openingShield} 🛡️`, "shield");
  }
  if (state.player.cardsPlayedThisTurn === 0 && typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.recordRelicProgress) {
    RoguelikeMode.recordRelicProgress("openingsPlayed", 1);
  }

  let finisherBonusDmg = 0;
  if (card.finisher && state.player.cardsPlayedThisTurn >= cfg.finisherMinCards) {
    finisherBonusDmg = cfg.finisherBonusDmg;
    state.player.shield += cfg.finisherBonusShield;
    EventBus.emit("combat:shield", { targetBoxId: "naruto-box" });
    document.getElementById("log").innerText = `Finisher ! +${cfg.finisherBonusDmg} dégâts et +${cfg.finisherBonusShield} Bouclier !`;
    spawnFloatingText("naruto-box", "Finisher !", "shield");
  }

  if (card.id === "mook_mudra") {
    const chakraGain = 1 + card.channelBonus;
    state.player.chakra = Math.min(state.player.maxChakra + 2, state.player.chakra + chakraGain);
    JuiceFX.popStat("chakra-display");
    document.getElementById("log").innerText = `Mudrâ libéré : +${chakraGain} Chakra !`;
    card.channelBonus = 0;
  }

  if (card.drawBonus) {
    drawCards(card.drawBonus);
  }
  if (card.clearMist) {
    state.enemy.mist = false;
    state.enemy.denseMist = false;
    const mistOverlay = document.getElementById("dense-mist-overlay");
    if (mistOverlay) mistOverlay.classList.remove("active");
    document.getElementById("log").innerText = "Le brouillard ennemi est totalement dissipé !";
  }

  if (card.purgeHandCurses) {
    let purgedCount = 0;
    for (let i = state.hand.length - 1; i >= 0; i--) {
      if (state.hand[i].isCurse && !state.hand[i].nonPurifiable) {
        const removed = state.hand.splice(i, 1)[0];
        if (!removed.temporary) state.exhausted.push(removed);
        purgedCount++;
      }
    }
    if (purgedCount > 0) {
      state.player.chakra += purgedCount;
      JuiceFX.popStat("chakra-display");
      spawnFloatingText("naruto-box", `Kai ! +${purgedCount} Chakra`, "heal");
      document.getElementById("log").innerText = `Kai ! ${purgedCount} fléau(x) dissipé(s) (+${purgedCount} Chakra) !`;
    }
  }

  if (card.chakraGain) {
    state.player.chakra += card.chakraGain + (state.player.hp <= state.player.maxHp / 2 ? card.lowHpExtraChakra || 0 : 0);
    JuiceFX.popStat("chakra-display");
  }
  if (card.nextTurnChakra) {
    state.player.nextTurnChakraBonus = (state.player.nextTurnChakraBonus || 0) + card.nextTurnChakra;
    spawnFloatingText("naruto-box", `+${card.nextTurnChakra} Chakra (Tour suiv.)`, "heal");
  }

  let consumedOverheat = false;
  if (card.shield) {
    const reduction = (state.player.resonance || 0) + (state.player.nextShieldPenalty || 0);
    const comboShieldBonus = card.scaleShieldCardsPlayed
      ? state.player.cardsPlayedThisTurn * (cfg.kawarimiEchoShieldPerCard || 3)
      : 0;
    const sealShield = (card.seal && card.seal.id === "seal_bogyo") ? 3 : 0;
    const stanceShieldBonus = state.player.stance === "retreat" ? 3 : 0;
    const overheatShieldBonus = state.player.overheatBonus || 0;
    if (overheatShieldBonus > 0) consumedOverheat = true;
    const extraCardShield =
      (card.finisherShield && state.player.cardsPlayedThisTurn >= cfg.finisherMinCards ? card.finisherShield : 0) +
      (card.clutchShieldBonus && state.player.hp <= Math.floor(state.player.maxHp * 0.75) ? card.clutchShieldBonus : 0) +
      (card.channelBonus ? card.channelBonus * 2 : 0);
    if (card.channelBonus) card.channelBonus = 0;
    const gained = Math.max(0, card.shield + sealShield + stanceShieldBonus + overheatShieldBonus + comboShieldBonus + extraCardShield - reduction);
    state.player.shield += gained;
    if (gained > 0 && typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.recordRelicProgress) {
      RoguelikeMode.recordRelicProgress("shieldGained", gained);
    }
    state.player.resonance = 0;
    state.player.nextShieldPenalty = 0;
    if (state.player.shield > (state.player.maxShieldThisCombat || 0)) {
      state.player.maxShieldThisCombat = state.player.shield;
    }
    if (gained > 0) {
      EventBus.emit("combat:shield", { targetBoxId: "naruto-box" });
      spawnVFX("shield", "naruto-box");
    }
  }

  if (card.applySharinganMark && state.enemy && state.enemy.hp > 0) {
    state.enemy.marked = true;
    spawnFloatingText("enemy-box", "👁️ Marqué (+50% DMG)", "heal");
  }
  const sealExtraClones = (card.seal && card.seal.id === "seal_bunshin") ? 1 : 0;
  if (card.clones || sealExtraClones) {
    const totalNewClones = (card.clones || 0) + sealExtraClones;
    state.player.clones += totalNewClones;
    if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.onCombatMetric) {
      RoguelikeMode.onCombatMetric("clonesSummoned", totalNewClones);
    }
    renderClones();
    JuiceFX.popStat("player-clones-txt");
  }

  if (card.buffWill) {
    state.player.willOfFire = true;
    document.getElementById("log").innerText = "Volonté du Feu éveillée !";
  }
  if (card.taijutsuBuff) {
    state.player.taijutsuBonus = (state.player.taijutsuBonus || 0) + card.taijutsuBuff;
    document.getElementById("log").innerText = `Porte ouverte ! +${card.taijutsuBuff} dégâts sur tout ton Taijutsu !`;
  }

  let bonusDmg = (state.player.missionAttackBonus || 0) + ((state.player.willOfFire && state.player.hp <= (state.player.maxHp / 2)) ? cfg.willOfFireBonus : 0) + getRelicLowHpAttackBonus() + getRelicHeavyCostAttackBonus(card) + (card.type === "taijutsu" ? (state.player.taijutsuBonus || 0) : 0);
  let baseCardDmg = (card.dmg || 0) + ((card.seal && card.seal.id === "seal_kogeki" && (card.dmg || 0) > 0) ? 3 : 0);
  if (card.lowHpDouble && state.player.hp <= (state.player.maxHp / 2)) {
    baseCardDmg *= 2;
    document.getElementById("log").innerText = "Manteau du Démon déchaîné ! Dégâts doublés !";
  }
  if (card.scaleCardsPlayed) {
    baseCardDmg += state.player.cardsPlayedThisTurn * (cfg.rasenganPerCardBonus || 3);
  }
  if (card.scaleTaijutsuPlayed) {
    baseCardDmg += (state.player.taijutsuPlayedThisTurn || 0) * card.scaleTaijutsuPlayed;
  }
  if (card.shieldBreakerBonus && state.enemy && state.enemy.shield > 0) {
    baseCardDmg += card.shieldBreakerBonus;
  }
  if (card.scaleExhaustedCount) {
    baseCardDmg += (state.exhausted ? state.exhausted.length : 0) * card.scaleExhaustedCount;
  }
  if (card.vanguardBonusDmg && state.player.stance === "vanguard") {
    baseCardDmg += card.vanguardBonusDmg;
    if (card.vanguardShieldPenalty) {
      state.player.nextShieldPenalty = (state.player.nextShieldPenalty || 0) + card.vanguardShieldPenalty;
    }
  }
  if (card.objectSynergyShield && (state.player.objectsPlayedThisTurn || 0) > 0) {
    state.player.shield += card.objectSynergyShield;
    spawnFloatingText("naruto-box", `Synergie : +${card.objectSynergyShield} 🛡️`, "shield");
  }
  if (card.type === "objet" && (state.player.objectsPlayedThisTurn || 0) === 0 && typeof SummonAllySystem !== "undefined" && SummonAllySystem.getActiveDuoSynergy) {
    const duo = SummonAllySystem.getActiveDuoSynergy();
    if (duo && duo.id === "duo_tenten_shikamaru") {
      state.player.shield += 4;
      spawnFloatingText("naruto-box", "Duo Arsenal : +4 🛡️", "shield");
    }
  }
  if (card.type === "attaque" && typeof SummonAllySystem !== "undefined" && SummonAllySystem.getActiveDuoSynergy) {
    const duo = SummonAllySystem.getActiveDuoSynergy();
    if (duo && duo.id === "duo_sasuke_kakashi") {
      bonusDmg += 2;
    }
  }
  if (card.spawnDiscountedObjects) {
    const objPool = (typeof CARDS_POOL !== "undefined" ? CARDS_POOL : []).filter(c => c.type === "objet" && !c.isCurse);
    for (let k = 0; k < card.spawnDiscountedObjects; k++) {
      const pick = objPool[Math.floor(RunRNG.float("combat") * objPool.length)] || CARDS_POOL[0];
      state.hand.push({ ...pick, cost: Math.max(0, (pick.cost || 1) - 1), temporary: true, exhaust: true });
    }
    spawnFloatingText("naruto-box", `+${card.spawnDiscountedObjects} Objets`, "heal");
  }
  if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.getEvolvedRelicAttackBonus) {
    bonusDmg += RoguelikeMode.getEvolvedRelicAttackBonus();
  }
  let dmg = baseCardDmg ? (baseCardDmg + bonusDmg + finisherBonusDmg) : 0;

  if (card.fumaBonus && state.player.clones >= cfg.fumaCloneThreshold) {
    dmg = cfg.fumaBonusDmg + bonusDmg;
    document.getElementById("log").innerText = "Feinte de clone ! Shuriken Fûma dévastateur !";
  }

  dmg += getCloneAttackBonus(card);

  // Précision en fonction de la brume
  if (dmg > 0) {
    let missChance = 0;
    if (state.enemy.denseMist) {
      missChance = state.player.clones >= cfg.fumaCloneThreshold
        ? cfg.denseMistCloneMissChance
        : cfg.denseMistMissChance;
    } else if (state.enemy.mist) {
      missChance = state.player.clones >= cfg.fumaCloneThreshold ? 0 : cfg.mistMissChance;
    }

    // Animation dédiée par type/élément de carte + lunge du héros
    triggerSpriteAnim("#naruto-img", "hero-lunge-right", 240);
    if (card.element === "katon") spawnVFX("katon", "enemy-box");
    else if (card.element === "raiton") spawnVFX("raiton", "enemy-box");
    else if ((card.id || "").includes("rasengan") || (card.id === "rendan" && !duoBarrage)) spawnVFX("rasengan", "enemy-box");
    else if (card.type === "objet" || card.id === "fuma" || card.id === "feinte_kunai") spawnVFX("fuma", "enemy-box");
    else if (card.type === "taijutsu") spawnVFX("taijutsu", "enemy-box");
    else if (!duoBarrage) spawnVFX("slash", "enemy-box");

    const overheatAtkBonus = state.player.overheatBonus || 0;
    if (overheatAtkBonus > 0) {
      dmg += overheatAtkBonus;
      consumedOverheat = true;
    }
    if (state.player.stance === "vanguard") {
      dmg = Math.round(dmg * 1.25);
    } else if (state.player.stance === "retreat") {
      dmg = Math.max(1, dmg - 2);
    }
    let markConsumed = false;
    const guardCounter = state.enemy.guardCounter;
    if (state.enemy && state.enemy.marked) {
      dmg = Math.round(dmg * 1.5);
      state.enemy.marked = false;
      state.enemy.guardCounter = false;
      markConsumed = true;
    }

    const missed = missChance > 0 && RunRNG.float("combat") < missChance;
    if (!missed && guardCounter && markConsumed) {
      AudioEngine.duckMusic(250, 0.55);
      AudioEngine.play("hit", { pitchMult: 0.72 });
      spawnVFX("taijutsu", "enemy-box");
      triggerSpriteAnim("#naruto-img", "guard-counter-lunge", 280);
      spawnFloatingText("enemy-box", gameText("Riposte +50 %"), "heal");
    }

    let landed = false;
    const applyBurn = () => {
      if (!card.applyBurn || state.enemy.hp <= 0) return;
      state.enemy.burn = (state.enemy.burn || 0) + card.applyBurn;
      spawnFloatingText("enemy-box", `🔥 Brûlure (+${card.applyBurn})`, "damage");
    };
    if (missed) {
      document.getElementById("log").innerText = "Attaque perdue dans l'épaisse brume de Zabuza !";
      spawnFloatingText("enemy-box", "RATÉ !", "miss");
    } else if (card.aoe && isForestActive && Forest.alive) {
      const targets = [...Forest.alive()];
      const prevTarget = state.enemy;
      targets.forEach(t => {
        if (t.hp <= 0) return;
        state.enemy = t;
        if (dealDamageToEnemy(dmg, !!card.piercing)) applyBurn();
      });
      state.enemy = prevTarget;
      if (card.spawnSenbonsPerTarget && targets.length > 0) {
        const senbonBase = CARDS_POOL.find(c => c.id === "tenten_senbons") || { id: "tenten_senbons", name: "Lancer de Senbons", cost: 0, dmg: 4, piercing: true, type: "objet", icon: "📍", desc: "4 dégâts directs perçant le bouclier." };
        const maxHand = (cfg && cfg.maxHandSize) || 10;
        let added = 0;
        for (let k = 0; k < targets.length * card.spawnSenbonsPerTarget; k++) {
          if (state.hand.length >= maxHand) break;
          state.hand.push({ ...senbonBase, temporary: true, exhaust: true, desc: "[Éphémère] 4 dégâts directs perçant le bouclier." });
          added++;
        }
        if (added > 0) spawnFloatingText("naruto-box", `+${added} Senbon${added > 1 ? "s" : ""} (0C)`, "heal");
      }
    } else if (card.multiHitBase) {
      const hitCount = Math.min(card.maxMultiHits || 8, card.multiHitBase + (card.multiHitPerClone || 0) * (state.player.clones || 0));
      for (let h = 0; h < hitCount; h++) {
        if (isForestActive && Forest.ensureTarget) Forest.ensureTarget();
        if (!state.enemy || state.enemy.hp <= 0) break;
        landed = dealDamageToEnemy(dmg, !!card.piercing);
      }
      spawnFloatingText("enemy-box", `💥 ${hitCount}×${dmg} !`, "damage");
    } else {
      const hpBefore = state.enemy.hp;
      const shieldBefore = state.enemy.shield || 0;
      landed = dealDamageToEnemy(dmg, !!card.piercing);
      if (duoBarrage && typeof Forest !== "undefined") {
        Forest.paintBarrage(Forest.target, state.player.clones, hpBefore - state.enemy.hp, shieldBefore - (state.enemy.shield || 0));
      }
      if (markConsumed && !guardCounter) spawnFloatingText("enemy-box", shortRun ? gameText("Riposte +50 %") : "👁️ Marque +50% !", "heal");
      if (card.spawnSenbonsPerTarget) {
        const senbonBase = CARDS_POOL.find(c => c.id === "tenten_senbons") || { id: "tenten_senbons", name: "Lancer de Senbons", cost: 0, dmg: 4, piercing: true, type: "objet", icon: "📍", desc: "4 dégâts directs perçant le bouclier." };
        const maxHand = (cfg && cfg.maxHandSize) || 10;
        if (state.hand.length < maxHand) {
          state.hand.push({ ...senbonBase, temporary: true, exhaust: true, desc: "[Éphémère] 4 dégâts directs perçant le bouclier." });
          spawnFloatingText("naruto-box", "+1 Senbon (0C)", "heal");
        }
      }
    }

    // Mécanique exclusive Sasuke : Katon (Brûlure) × Raiton (Orage Kirin)
    if (landed && !card.doubleBurn) applyBurn();
    if (landed && isSasukeActive() && state.enemy.hp > 0) {
      if (card.doubleBurn) {
        if ((state.enemy.burn || 0) > 0) {
          state.enemy.burn = state.enemy.burn * 2;
          spawnFloatingText("enemy-box", `🔥 Brûlure ×2 (${state.enemy.burn})`, "damage");
        } else {
          state.enemy.burn = card.applyBurnFallback || 4;
          spawnFloatingText("enemy-box", `🔥 Brûlure (${state.enemy.burn})`, "damage");
        }
      } else if (!card.applyBurn && card.element === "raiton") {
        triggerKirinReaction(state.enemy);
      }
    }
  }

  if (consumedOverheat) {
    state.player.overheatBonus = 0;
  }

  if (card.setStance) {
    setPlayerStance(card.setStance);
  }

  // Sceau Nagare résolu AVANT la sortie du Limbo : impossible de se repiocher soi-même en boucle
  if (!isEcho && playedCard.seal && playedCard.seal.id === "seal_nagare") {
    drawCards(1);
    spawnFloatingText("naruto-box", "Nagare : +1 Carte", "heal");
  }

  // Kunai de Minato : rejoue automatiquement une 2e fois les cartes à 0 Chakra (sans boucle infinie)
  const shouldMinatoEcho = !isEcho
    && effectiveCost === 0
    && !playedCard.isCurse
    && hasOwnedRelic("relic_kunai_minato")
    && !isGameOver
    && (isForestActive ? (Forest.alive && Forest.alive().length > 0) : (state.enemy && state.enemy.hp > 0));

  if (shouldMinatoEcho) {
    spawnFloatingText("naruto-box", "⚡ Kunai de Minato (×2) !", "heal");
    playCard(-1, { _isMinatoEcho: true, echoCard: playedCard });
  }

  if (isEcho) {
    if (state.player.shield > (state.player.maxShieldThisCombat || 0)) {
      state.player.maxShieldThisCombat = state.player.shield;
    }
    return;
  }

  const returnedToHand = !!(
    playedCard.returnIfPrevTaijutsu &&
    state.player.lastCardTypeThisTurn === "taijutsu" &&
    !state.player.chainReturnUsedThisTurn &&
    state.hand.length < ((cfg && cfg.maxHandSize) || 10)
  );
  state.limbo = null;
  if (returnedToHand) {
    state.player.chainReturnUsedThisTurn = true;
    state.hand.push(playedCard);
    spawnFloatingText("naruto-box", "⚡ Enchaînement (Retour main)", "heal");
  } else if (playedCard.temporary) {
    // Carte temporaire / Distraction dissipée après usage.
  } else if (playedCard.exhaust) {
    state.exhausted.push(playedCard);
    spawnFloatingText("naruto-box", "Consumée", "heal");
  } else {
    state.discard.push(playedCard);
  }
  state.player.lastCardTypeThisTurn = playedCard.type;
  if (playedCard.type === "taijutsu") state.player.taijutsuPlayedThisTurn = (state.player.taijutsuPlayedThisTurn || 0) + 1;
  if (playedCard.type === "objet") state.player.objectsPlayedThisTurn = (state.player.objectsPlayedThisTurn || 0) + 1;
  if ((playedCard.cloneCost || playedCard.sacrificeAllClones) && typeof RoguelikeMode !== "undefined" && RoguelikeMode.triggerSoulChain) {
    RoguelikeMode.triggerSoulChain("clone_sacrifice");
  }
  state.player.cardsPlayedThisTurn++;
  if (state.player.shield > (state.player.maxShieldThisCombat || 0)) {
    state.player.maxShieldThisCombat = state.player.shield;
  }
  updateUI();
  renderHand();

  if (challengeWasOpen && Forest.turnDamage >= interruptThreshold && state.enemy.hp > 0) MiniRun.breakEffect();
  if (isForestActive) Forest.afterCard();
  else if (state.enemy.hp <= 0) handleStageVictory();
}

// ==========================================
// 7. FIN DU TOUR (AVEC BOSS PHASE 2 & SUIRYŪDAN)
// ==========================================
function endTurn() {
  if (storyPhase !== "combat") return;
  if (window.__VIEWPORT_PAUSED__) return;
  if (typeof Forest !== "undefined" && Forest.active && Forest.active()) {
    Forest.endTurn();
    return;
  }
  if (isGameOver || busy) return;
  if (state.enemy.hp <= 0) { handleStageVictory(); return; } // filet de sécurité : ennemi déjà mort sans victoire
  busy = true;

  if (state.player.clones > 0) {
    playCloneProcCascade(state.player.clones);
    const cDmg = state.player.clones * (cfg.cloneDamagePerClone + getRelicCloneEndTurnBonus());
    dealDamageToEnemy(cDmg);
    if (typeof SummonAllySystem !== "undefined" && SummonAllySystem.getActiveDuoSynergy && SummonAllySystem.getActiveDuoSynergy()?.id === "duo_naruto_gamakichi") {
      state.player.shield += state.player.clones;
      spawnFloatingText("naruto-box", `Duo Crapauds : +${state.player.clones} 🛡️`, "shield");
    }
    AudioEngine.play("hit", { pitchMult: 1.08 });
    document.getElementById("log").innerText = `Les clones frappent pour ${cDmg} dégâts !`;
  }

  // Dégâts de Brûlure (Katon) en fin de tour joueur
  if (state.enemy && state.enemy.hp > 0 && state.enemy.burn > 0) {
    const burnDmg = state.enemy.burn;
    dealDamageToEnemy(burnDmg, true, { isBurn: true });
    state.enemy.burn = Math.max(0, state.enemy.burn - 1);
    spawnFloatingText("enemy-box", `🔥 Brûlure -${burnDmg}`, "damage");
  }

  if (hasOwnedRelic("relic_kunai_minato") && (state.player.zeroCostPlayedThisTurn || 0) === 0) {
    spawnFloatingText("naruto-box", "⚡ Kunai Minato : -4 PV (aucune carte 0C)", "damage");
    hitPlayer(4);
  }

  state.hand.forEach(c => {
    if (c.isCurse && c.endTurnDmg) {
      hitPlayer(c.endTurnDmg);
      spawnFloatingText("naruto-box", `-${c.endTurnDmg}`, "damage");
    }
  });

  const retainedHand = [];
  while (state.hand.length > 0) {
    const c = state.hand.pop();
    if (c.retain && !c.isCurse) {
      if (c.channelBonus !== undefined) {
        c.channelBonus = (c.channelBonus || 0) + 1;
      }
      triggerRelicHook("onCardRetained", c);
      retainedHand.push(c);
    } else {
      if (c.seal && c.seal.id === "seal_zanzo") {
        state.player.shield += 4;
        spawnFloatingText("naruto-box", "Zanzō : +4 🛡️", "shield");
      }
      state.discard.push(c);
    }
  }
  state.hand = retainedHand;
  renderHand();

  if (state.enemy.hp <= 0) {
    busy = false;
    updateUI();
    handleStageVictory();
    return;
  }

  const stage = STAGES[currentStageIndex];
  const activePattern = (stage.hasPhase2 && state.enemy.inPhase2) ? (state.enemy.phase2Pattern || stage.phase2Pattern) : (state.enemy.pattern || stage.pattern);
  const move = activePattern[(state.enemy.turnCount - 1) % activePattern.length];

  const resolvingChannel = state.enemy.isChanneling;
  // Résolution de la canalisation si non rompue
  if (state.enemy.isChanneling) {
    state.enemy.isChanneling = false;
    const channelBox = document.getElementById("boss-channel-box");
    if (channelBox) channelBox.style.display = "none";

    spawnVFX("water_dragon");
    AudioEngine.play("water_dragon");
    JuiceFX.addTrauma(0.7);
    document.getElementById("log").innerText = "🌊 SUIRYŪDAN NO JUTSU ! Le Dragon Aqueux percute violemment Naruto !";

    TimerManager.set(() => {
      if (!isGameOver) hitPlayer(state.enemy.channelSpellDmg || 28, { fromEnemy: true, attacker: state.enemy });
    }, 350);
  }

  if (move.shield) {
    state.enemy.shield += move.shield;
    AudioEngine.play("block");
    EventBus.emit("combat:shield", { targetBoxId: "enemy-box" });
  }

  // Démarrage de canalisation pour le prochain tour
  if (move.channeling) {
    state.enemy.isChanneling = true;
    state.enemy.channelDmgRequired = move.breakThreshold;
    state.enemy.channelDmgTaken = 0;
    state.enemy.channelSpellDmg = move.channelDmg;
    updateChannelUI();
    document.getElementById("log").innerText = move.message;
  }

  const tacticalBonus = tacticalDamageBonus(move);
  const hits = move.multiHit ? Array(move.multiHit).fill(move.hitDmg) : (move.dmg ? [move.dmg + tacticalBonus] : []);
  if (tacticalBonus > 0) {
    document.getElementById("log").innerText = gameText(`Contre-attaque tactique · +${tacticalBonus} dégâts`);
  }
  if (hits.length > 0 && state.enemy) {
    state.enemy.lastAttackDmg = hits.reduce((a, b) => a + b, 0);
  }

  if (hits.length > 0) {
    triggerRush("enemy-box", false);
  }

  const totalAnimTime = hits.length * 160;
  hits.forEach((d, i) => {
    TimerManager.set(() => {
      if (isGameOver) return;
      spawnVFX("slash", "naruto-box");
      hitPlayer(d, { fromEnemy: true, attacker: state.enemy });
      AudioEngine.play("slash", { pitchMult: 1 + i * 0.06 });
    }, i * 160);
  });

  TimerManager.set(() => {
    if (isGameOver) {
      busy = false;
      return;
    }

    if (move.addCurse) {
      for (let i = 0; i < move.addCurse.count; i++) {
        state.discard.push({ ...CURSE_POOL[move.addCurse.key], temporary: true });
      }
      document.getElementById("log").innerText = move.addCurse.message;
      spawnFloatingText("naruto-box", "+Fléau", "miss");
    }

    state.enemy.mist = !!move.mist;
    state.enemy.denseMist = !!move.denseMist;

    const mistOverlay = document.getElementById("dense-mist-overlay");
    if (mistOverlay) {
      if (state.enemy.denseMist) mistOverlay.classList.add("active");
      else mistOverlay.classList.remove("active");
    }

    if (move.clearClones) {
      const hadClones = state.player.clones > 0;
      state.player.clones = 0;
      renderClones();
      if (hadClones) triggerRelicHook("onCloneLost", state);
      spawnVFX("smoke", "naruto-box");
      AudioEngine.play("clone");
      document.getElementById("log").innerText = "Grande Cataracte ! Tous tes clones sont balayés !";
    }

    state.player.shield = 0;
    state.player.chakra = state.player.maxChakra + (state.player.nextTurnChakraBonus || 0);
    if (state.player.nextTurnChakraBonus > 0) {
      spawnFloatingText("naruto-box", `+${state.player.nextTurnChakraBonus} Chakra (Poids retirés)`, "heal");
      state.player.nextTurnChakraBonus = 0;
    }
    state.player.cardsPlayedThisTurn = 0;
    state.player.taijutsuPlayedThisTurn = 0;
    state.player.objectsPlayedThisTurn = 0;
    state.player.nextAttackFree = false;
    state.player.lastCardTypeThisTurn = null;
    state.player.chainReturnUsedThisTurn = false;
    state.player.chakraSpentThisTurn = 0;
    state.player.zeroCostPlayedThisTurn = 0;
    state.player.wireTrapDmg = 0;
    state.player.sacrificeMode = false;
    if (state.enemy) {
      state.enemy.weakened = 0;
      state.enemy.rage = 0;
      state.enemy._zeroCostGainedThisTurn = 0;
      if (state.enemy.hp > 0 && state.enemy.strengthPerTurn > 0) {
        state.enemy.strength = (state.enemy.strength || 0) + state.enemy.strengthPerTurn;
        spawnFloatingText("enemy-box", `💪 +${state.enemy.strengthPerTurn} Force`, "damage");
      }
    }
    state.enemy.turnCount++;

    if (typeof SummonAllySystem !== "undefined" && SummonAllySystem.onTurnStart) SummonAllySystem.onTurnStart();
    if (state.player.stance === "retreat" && retreatEndsNextTurn()) setPlayerStance("neutral");
    drawCards(getTurnDrawCount(false));
    busy = false;
    updateUI();
  }, Math.max(totalAnimTime, resolvingChannel ? 400 : 120));
}



function getActiveAffinitySeals() {
  if (typeof AFFINITY_SEALS === "undefined") return [];
  const relics = getOwnedRelicsList();
  const counts = {};
  relics.forEach(r => {
    if (r && r.affinity) counts[r.affinity] = (counts[r.affinity] || 0) + 1;
  });
  return AFFINITY_SEALS.filter(seal => (counts[seal.id] || 0) >= (seal.requiredCount || 2));
}

function hasAffinitySeal(affinityId) {
  return getActiveAffinitySeals().some(s => s.id === affinityId);
}

function getOwnedRelicsList() {
  if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.ownedRelicIds && RoguelikeMode.ownedRelicIds.size > 0) {
    return (typeof RELICS_POOL !== "undefined" ? RELICS_POOL : []).filter(r => RoguelikeMode.ownedRelicIds.has(r.id));
  }
  return activeRelic ? [activeRelic] : [];
}

let _cardInstanceSeq = 1;
function ensureCardInstanceId(card) {
  if (card && !card.instanceId) {
    card.instanceId = `c_${_cardInstanceSeq++}`;
  }
  return card;
}

const MAX_TRIGGER_DEPTH = 32;
let _triggerDepth = 0;
function triggerRelicHook(hookName, arg1, arg2) {
  if (_triggerDepth >= MAX_TRIGGER_DEPTH) {
    console.warn("MAX_TRIGGER_DEPTH reached on hook:", hookName);
    return;
  }
  _triggerDepth++;
  try {
    for (const relic of getOwnedRelicsList()) {
      if (relic && typeof relic[hookName] === "function") {
        relic[hookName](arg1, arg2);
      }
    }
  } finally {
    _triggerDepth--;
  }
}

function getRelicLowHpAttackBonus() {
  if (!state || !state.player || state.player.hp > Math.floor(state.player.maxHp / 2)) return 0;
  const relicBonus = getOwnedRelicsList().reduce((sum, r) => sum + (r.lowHpAttackBonus || 0), 0);
  const sealBonus = hasAffinitySeal("kyubi") ? 2 : 0;
  return relicBonus + sealBonus;
}

function getRelicCloneEndTurnBonus() {
  const bandeau = getOwnedRelicsList().some(r => r.id === "relic_bandeau_raye") ? 1 : 0;
  const seal = hasAffinitySeal("clones") ? 1 : 0;
  const gourde = (state && state.player && state.player.gourdeCloneBonus) ? state.player.gourdeCloneBonus : 0;
  return bandeau + seal + gourde;
}

function getRelicHeavyCostAttackBonus(card) {
  if (!card || (card.cost || 0) < 2) return 0;
  return getOwnedRelicsList().reduce((sum, r) => sum + (r.heavyCostAttackBonus || 0), 0);
}

function getCloneAttackBonus(card) {
  if (card.id === "rendan") return state.player.clones * cfg.rendanCloneBonus;
  if (card.id === "naruto_rasenshuriken_legend") return state.player.clones * 3;
  return 0;
}

function computeCardPreviewStats(card) {
  const baseDmg = card.dmg || 0;
  const baseShield = card.shield || 0;
  let effectiveDmg = baseDmg;
  let effectiveShield = baseShield;
  const effectiveCost = getEffectiveCost(card);
  if (baseDmg > 0) {
    if (card.seal && card.seal.id === "seal_kogeki") {
      effectiveDmg += 3;
    }
    if (card.lowHpDouble && state.player.hp <= Math.floor(state.player.maxHp / 2)) {
      effectiveDmg *= 2;
    }
    if (card.scaleCardsPlayed) {
      effectiveDmg += state.player.cardsPlayedThisTurn * (cfg.rasenganPerCardBonus || 3);
    }
    if (card.finisher && state.player.cardsPlayedThisTurn >= cfg.finisherMinCards) {
      effectiveDmg += cfg.finisherBonusDmg;
    }
    effectiveDmg += getCloneAttackBonus(card);
    if (card.fumaBonus && state.player.clones >= (cfg.fumaCloneThreshold || 2)) {
      effectiveDmg = cfg.fumaBonusDmg || 22;
    }
    effectiveDmg += state.player.missionAttackBonus || 0;
    if (card.scaleTaijutsuPlayed) effectiveDmg += (state.player.taijutsuPlayedThisTurn || 0) * card.scaleTaijutsuPlayed;
    if (card.shieldBreakerBonus && state.enemy.shield > 0) effectiveDmg += card.shieldBreakerBonus;
    if (card.type === "attaque" && typeof SummonAllySystem !== "undefined" &&
        SummonAllySystem.getActiveDuoSynergy()?.id === "duo_sasuke_kakashi") effectiveDmg += 2;
    if (state.player.willOfFire && state.player.hp <= Math.floor(state.player.maxHp / 2)) {
      effectiveDmg += cfg.willOfFireBonus || 4;
    }
    if (card.scaleExhaustedCount) {
      effectiveDmg += (state.exhausted ? state.exhausted.length : 0) * card.scaleExhaustedCount;
    }
    if (card.vanguardBonusDmg && state.player.stance === "vanguard") {
      effectiveDmg += card.vanguardBonusDmg;
    }
    if (card.type === "taijutsu" && state.player.taijutsuBonus) effectiveDmg += state.player.taijutsuBonus;
    effectiveDmg += getRelicLowHpAttackBonus() + getRelicHeavyCostAttackBonus(card);
    if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.getEvolvedRelicAttackBonus) {
      effectiveDmg += RoguelikeMode.getEvolvedRelicAttackBonus();
    }
    if (state.player.overheatBonus > 0) {
      effectiveDmg += state.player.overheatBonus;
    }
    if (state.player.stance === "vanguard") {
      effectiveDmg = Math.round(effectiveDmg * 1.25);
    } else if (state.player.stance === "retreat") {
      effectiveDmg = Math.max(1, effectiveDmg - 2);
    }
    if (state.enemy && state.enemy.marked) {
      effectiveDmg = Math.round(effectiveDmg * 1.5);
    }
  }

  if (baseShield > 0 || (card.finisher && state.player.cardsPlayedThisTurn >= cfg.finisherMinCards)) {
    const sealShieldBonus = (card.seal && card.seal.id === "seal_bogyo") ? 3 : 0;
    const comboShieldBonus = card.scaleShieldCardsPlayed
      ? state.player.cardsPlayedThisTurn * (cfg.kawarimiEchoShieldPerCard || 3)
      : 0;
    const finisherShield = (card.finisher && state.player.cardsPlayedThisTurn >= cfg.finisherMinCards)
      ? (cfg.finisherBonusShield || 5)
      : 0;
    const stanceShieldBonus = baseShield > 0 && state.player.stance === "retreat" ? 3 : 0;
    const overheatShieldBonus = baseShield > 0 ? (state.player.overheatBonus || 0) : 0;
    const reduction = baseShield > 0 ? ((state.player.resonance || 0) + (state.player.nextShieldPenalty || 0)) : 0;
    const cardBonus = (card.channelBonus || 0) * 2 +
      (state.player.cardsPlayedThisTurn >= cfg.finisherMinCards ? card.finisherShield || 0 : 0) +
      (state.player.hp <= state.player.maxHp * 0.75 ? card.clutchShieldBonus || 0 : 0);
    effectiveShield = Math.max(0, baseShield + cardBonus + sealShieldBonus + stanceShieldBonus + overheatShieldBonus + comboShieldBonus + finisherShield - reduction);
  }

  return { baseDmg, effectiveDmg, baseShield, effectiveShield, effectiveCost };
}

function formatDynamicCardDesc(card, stats) {
  // The live damage badge already includes the bonus. Keep Rendan's formula intact.
  if (card.id === "rendan") return card.desc || "";
  let desc = card.desc || "";
  if (stats.baseDmg > 0 && stats.effectiveDmg !== stats.baseDmg) {
    const cls = stats.effectiveDmg > stats.baseDmg ? "stat-buffed" : "stat-nerfed";
    const arrow = stats.effectiveDmg > stats.baseDmg ? "▲" : "▼";
    desc = desc.replace(
      new RegExp(`\\b${stats.baseDmg}(\\s*(?:(?:Piercing |Taijutsu )*(?:damage|dégâts)))`, "i"),
      `<span class="${cls}">${stats.effectiveDmg}${arrow}$1</span>`
    );
  }
  if (stats.baseShield > 0 && stats.effectiveShield !== stats.baseShield) {
    const cls = stats.effectiveShield > stats.baseShield ? "stat-buffed" : "stat-nerfed";
    const arrow = stats.effectiveShield > stats.baseShield ? "▲" : "▼";
    desc = desc.replace(
      new RegExp(`(\\+?)${stats.baseShield}(\\s*(?:de\\s+)?(?:Bouclier|Block))`, "i"),
      `$1<span class="${cls}">${stats.effectiveShield}${arrow}$2</span>`
    );
  }
  if (typeof MiniRun !== "undefined" && MiniRun.isChargingGuard(card) && (card.channelBonus || 0) > 0) {
    desc += " " + gameText("Bonus de rétention") + " +" + (2 * card.channelBonus) + ".";
  }
  if (card.setStance === "retreat" && retreatEndsNextTurn()) {
    desc += " " + gameText("Le Repli prend fin à ton prochain tour.");
  }
  return desc;
}

// ==========================================
// 8. INTERFACE & CARTES
// ==========================================
function renderHand() {
  const h = document.getElementById("hand");
  if (!h) return;
  h.innerHTML = "";
  if (isGameOver) return;

  state.hand.forEach((card, i) => {
    const el = document.createElement("div");
    const rarityKey = card.isCurse ? "curse" : (card.rarity || "common");
    const canSac = !!(state.player.sacrificeMode && !card.isCurse);
    el.className = `card card-${card.type} rarity-${rarityKey} ${card.upgraded ? "card-upgraded" : ""} ${card.isCurse ? "card-curse" : ""} ${canSac ? "sacrifice-selectable" : ""}`;
    el.onclick = () => playCard(i);

    const preview = computeCardPreviewStats(card);
    if (card.id === "rendan" && state.player.clones > 0 && typeof Forest !== "undefined" && Forest.inDuoArena()) {
      el.classList.add("duo-rendan-ready");
    }
    const displayCost = preview.effectiveCost;
    const dynamicDesc = formatDynamicCardDesc(card, preview);

    let extraBadge = "";
    if (card.opening) extraBadge = `<span class="badge-tag">Ouverture</span>`;
    if (card.finisher) extraBadge = `<span class="badge-tag">Finisher</span>`;
    if (card.cloneCost) extraBadge = `<span class="badge-tag">Sacrifice (${card.cloneCost})</span>`;
    if (typeof MiniRun !== "undefined" && MiniRun.isChargingGuard(card)) extraBadge = '<span class="badge-tag">' + gameText("Rétention") + '</span>';
    else if (card.retain) extraBadge = `<span class="badge-tag">Mudrâ (+${card.channelBonus || 0})</span>`;
    if (card.exhaust) extraBadge = `<span class="badge-tag">Éphémère</span>`;
    if (card.scaleCardsPlayed || card.scaleShieldCardsPlayed) extraBadge = `<span class="badge-tag">Combo (+${state.player.cardsPlayedThisTurn})</span>`;
    if (card.sacrificeAllClones) extraBadge = `<span class="badge-tag">Sacrifice Tout</span>`;
    if (card.purgeHandCurses) extraBadge = `<span class="badge-tag">Dissipation</span>`;
    if (card.lowHpDouble) extraBadge = `<span class="badge-tag">Rage &le;50%</span>`;
    if (card.element === "katon") extraBadge = `<span class="badge-tag badge-katon">🔥 Katon</span>`;
    if (card.element === "raiton") extraBadge = `<span class="badge-tag badge-raiton">⚡ Raiton</span>`;
    if (card.setStance === "vanguard") extraBadge = `<span class="badge-tag badge-vanguard">⚔️ Avant-garde</span>`;
    if (card.setStance === "retreat") extraBadge = `<span class="badge-tag badge-retreat">🛡️ Repli</span>`;
    if (card.aoe) extraBadge = `<span class="badge-tag badge-aoe">🌪️ Zone (AoE)</span>`;
    if (card.innate || (card.seal && card.seal.id === "seal_senpo")) extraBadge = `<span class="badge-tag badge-innate">🧭 Inné (T1)</span>`;
    if (card.multiHitBase) {
      const hc = Math.min(card.maxMultiHits || 8, card.multiHitBase + (card.multiHitPerClone || 0) * (state.player.clones || 0));
      extraBadge = `<span class="badge-tag">${hc}×${preview.effectiveDmg}</span>`;
    }
    if (card.isCurse) extraBadge = `<span class="badge-tag badge-curse">Fléau</span>`;
    const sealBadge = card.seal ? `<span class="seal-stamp-badge" title="${card.seal.name} : ${card.seal.desc}">${card.seal.icon} ${card.seal.name.split(" (")[0]}</span>` : "";

    let statPill = "";
    if (preview.baseDmg > 0 && preview.effectiveDmg !== preview.baseDmg) {
      const isUp = preview.effectiveDmg > preview.baseDmg;
      statPill = `<span class="card-live-pill ${isUp ? 'pill-buffed' : 'pill-nerfed'}">${preview.effectiveDmg} DMG</span>`;
    } else if (preview.baseShield > 0 && preview.effectiveShield !== preview.baseShield) {
      const isUp = preview.effectiveShield > preview.baseShield;
      statPill = `<span class="card-live-pill ${isUp ? 'pill-buffed' : 'pill-nerfed'}">${preview.effectiveShield} 🛡️</span>`;
    }

    el.innerHTML = `
      <div class="card-top">
        <span class="rarity-gem rarity-gem-${rarityKey}" title="Rareté : ${rarityKey}"></span>
        <span class="card-title">${card.name}</span>
        <span class="card-cost" style="${displayCost < card.cost ? 'color:#3fb950;' : ''}">${displayCost}</span>
      </div>
      <div class="card-art">
        <img class="card-img-el" alt="${card.name}">
        <span class="card-art-placeholder" style="display:none;">${card.icon || "🎴"}</span>
        ${statPill}
      </div>
      <div class="card-desc">${dynamicDesc}</div>
      <div class="card-footer-info">
        <span class="card-tag">${card.type}</span>
        ${sealBadge}
        ${extraBadge}
      </div>
    `;

    const imgEl = el.querySelector(".card-img-el");
    resolveImgSrc(imgEl, card.img, card.icon);
    h.appendChild(el);
  });
}

function watchfulCounterBonus(move) {
  if (!move?.busyTurnBonus) return 0;
  if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active && RoguelikeMode.lastCombatStage != null) {
    return move.busyTurnBonus + 3;
  }
  return move.busyTurnBonus;
}

function watchfulCounterWarning() {
  if (storyPhase !== "combat" || busy || isGameOver || currentStageIndex !== 1 ||
      state.player.cardsPlayedThisTurn !== 2 || hasOwnedRelic("relic_masque_anbu")) return "";
  const pattern = state.enemy.pattern || STAGES[currentStageIndex].pattern;
  const move = pattern[(state.enemy.turnCount - 1) % pattern.length];
  const bonus = watchfulCounterBonus(move);
  return bonus > 0 ? gameText(`Si l’ennemi survit, sa riposte gagne +${bonus} dégâts.`) : "";
}

function tacticalDamageBonus(move) {
  return (state.player.clones === 0 ? move.noCloneBonus || 0 : 0) +
    (state.player.cardsPlayedThisTurn >= 3 ? watchfulCounterBonus(move) : 0);
}

function updateUI() {
  document.getElementById("player-hp-txt").innerText = `${state.player.hp} / ${state.player.maxHp} PV`;
  document.getElementById("player-hp-bar").style.width = `${Math.max(0, (state.player.hp / state.player.maxHp) * 100)}%`;
  document.getElementById("player-shield").innerText = `Bouclier : ${state.player.shield}`;

  document.getElementById("enemy-hp-txt").innerText = `${state.enemy.hp} / ${state.enemy.maxHp} PV`;
  document.getElementById("enemy-hp-bar").style.width = `${Math.max(0, (state.enemy.hp / state.enemy.maxHp) * 100)}%`;
  document.getElementById("enemy-shield").innerText = `Bouclier : ${state.enemy.shield}`;
  document.getElementById("chakra-display").innerText = `Chakra : ${state.player.chakra} / ${state.player.maxChakra}`;

  const stage = STAGES[currentStageIndex];
  const activePattern = (stage.hasPhase2 && state.enemy.inPhase2) ? (state.enemy.phase2Pattern || stage.phase2Pattern) : (state.enemy.pattern || stage.pattern);
  const nextMove = activePattern[(state.enemy.turnCount - 1) % activePattern.length];
  const intentEl = document.getElementById("enemy-intent");
  if (intentEl) {
    if (hasOwnedRelic("relic_masque_anbu")) {
      intentEl.title = "";
      intentEl.innerHTML = `🎭 Intention masquée <span class="intent-net-tag">(? · Masque ANBU)</span>`;
    } else {
    const hitsCount = nextMove.multiHit ? nextMove.multiHit : (nextMove.dmg ? 1 : 0);
    const counter = tacticalDamageBonus(nextMove);
    const perHitRaw = nextMove.multiHit ? (nextMove.hitDmg || 0) : (nextMove.dmg || 0) + counter;
    const str = (state.enemy && state.enemy.strength) || 0;
    const rage = (state.enemy && state.enemy.rage) || 0;
    const wk = (state.enemy && state.enemy.weakened) || 0;
    const vgExtra = state.player.stance === "vanguard" ? 2 : 0;
    const adjustedPerHit = perHitRaw > 0 ? Math.max(1, perHitRaw + str + rage - wk) + vgExtra : 0;
    const incomingRaw = hitsCount * adjustedPerHit;
    const boostStr = (str + rage) > 0 && perHitRaw > 0 ? ` <span class="intent-boost-tag">+${str + rage}/coup 💪</span>` : "";
    const isSpecial = !!(nextMove.channeling || nextMove.addCurse || nextMove.mist || nextMove.denseMist || nextMove.clearClones);
    const isDef = !!(nextMove.shield && incomingRaw === 0);
    const iconSrc = isSpecial && incomingRaw === 0
      ? "assets/ui/ui_intent_special.png"
      : incomingRaw > 0
        ? "assets/ui/ui_intent_attack.png"
        : isDef
          ? "assets/ui/ui_intent_defend.png"
          : "assets/ui/ui_intent_buff.png";
    const watchfulBonus = watchfulCounterBonus(nextMove);
    const intent = watchfulBonus
      ? gameText(`Riposte Vigilante · ${nextMove.dmg} dégâts, +${watchfulBonus} dès la 3e carte jouée.`)
      : `Intention : ${nextMove.intent}`;
    intentEl.title = intent;
    if (incomingRaw > 0) {
      const netHpLoss = Math.max(0, incomingRaw - (state.player.shield || 0));
      const dmgLabel = nextMove.multiHit ? `${adjustedPerHit}×${hitsCount}` : `${adjustedPerHit}`;
      intentEl.innerHTML = `<span class="intent-badge-sts2"><img class="intent-ico-img" src="${iconSrc}" alt=""><strong class="intent-val">${dmgLabel}</strong>${boostStr} <span class="intent-net-tag ${netHpLoss === 0 ? 'net-blocked' : 'net-danger'}">${netHpLoss === 0 ? 'Bloqué' : `-${netHpLoss}`}</span></span>`;
    } else if (nextMove.shield) {
      intentEl.innerHTML = `<span class="intent-badge-sts2"><img class="intent-ico-img" src="${iconSrc}" alt=""><strong class="intent-val">+${nextMove.shield}</strong></span>`;
    } else {
      const shortTxt = nextMove.channeling ? "Canalisation !" : (nextMove.intent || "Action").split("·")[0].trim();
      intentEl.innerHTML = `<span class="intent-badge-sts2"><img class="intent-ico-img" src="${iconSrc}" alt=""><strong class="intent-val">${shortTxt}</strong></span>`;
    }
    }
  }

  if (typeof Forest !== "undefined" && Forest.render) Forest.render();
  if (typeof renderOverheatButton === "function") renderOverheatButton();
  if (typeof JutsuFlow !== "undefined") JutsuFlow.renderChannelButton();
  if (typeof SummonAllySystem !== "undefined") SummonAllySystem.renderSlot();
  updateCounters();
}

function updateCounters() {
  const drawEl = document.getElementById("draw-count");
  const discardEl = document.getElementById("discard-count");
  if (drawEl) drawEl.innerText = state.deck.length;
  if (discardEl) discardEl.innerText = state.discard.length;
}

// ==========================================
// 9. INSPECTEUR DE PIOCHES
// ==========================================
function openInspector(pileType) {
  const modal = document.getElementById("inspector-modal");
  const title = document.getElementById("inspector-title");
  const grid = document.getElementById("inspector-grid");
  if (!modal || !title || !grid) return;

  const cardsList = pileType === "deck" ? state.deck : state.discard;
  const pileName = pileType === "deck" ? "Pioche" : "Défausse";

  title.innerText = `${pileName} (${cardsList.length} carte${cardsList.length > 1 ? "s" : ""})`;
  grid.innerHTML = "";

  if (cardsList.length === 0) {
    grid.innerHTML = `<p style="color: #8b949e; margin: 40px 0; font-size: 14px;">Cette pile est actuellement vide.</p>`;
  } else {
    const sortedCards = [...cardsList].sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));

    sortedCards.forEach(card => {
      const el = document.createElement("div");
      el.className = `card card-${card.type} ${card.isCurse ? 'card-curse' : ''}`;
      el.innerHTML = `
        <div class="card-top">
          <span class="card-title">${card.name}</span>
          <span class="card-cost">${card.cost}</span>
        </div>
        <div class="card-art">
          <img class="card-img-el" alt="${card.name}">
          <span class="card-art-placeholder" style="display:none;">${card.icon || "🎴"}</span>
        </div>
        <div class="card-desc">${card.desc}</div>
        <div class="card-tag">${card.type}</div>
      `;

      const imgEl = el.querySelector(".card-img-el");
      resolveImgSrc(imgEl, card.img, card.icon);
      grid.appendChild(el);
    });
  }

  modal.style.display = "flex";
}

function closeInspector(event) {
  if (event && event.target && event.target.id !== "inspector-modal" && !event.target.classList.contains("inspector-close-btn")) {
    return;
  }
  const modal = document.getElementById("inspector-modal");
  if (modal) modal.style.display = "none";
}

// ==========================================
// 10. REPOS & AMÉLIORATION
// ==========================================
let restNextStage = 3;
let storyPhase = "combat";

function openRestSite(nextStage = 3) {
  collectCombatDeck();
  TimerManager.clearAll();
  restNextStage = nextStage;
  storyPhase = "rest";
  document.body.className = "bg-camp";
  if (typeof AudioEngine !== "undefined" && AudioEngine.playMusic) {
    AudioEngine.playMusic("camp.m4a");
  }
  const isRL = typeof RoguelikeMode !== "undefined" && RoguelikeMode.active;
  document.querySelector(".rest-box h2").innerText = isRL
    ? "Campement Shinobi · Halte de Run"
    : nextStage >= 15
      ? "Halte avant la Vallée de la Fin"
      : nextStage >= 10
        ? "Préparation de la finale"
        : nextStage >= 4
          ? "Campement dans la forêt"
          : "Maison de Tazuna";
  const heal = isRL && RoguelikeMode.selectedRank >= 2 ? 18 : cfg.restHealAmount;
  document.querySelector("#rest-choices .primary-btn").innerText = `Dormir (+${heal} PV)`;
  document.querySelector(".rest-box p").innerText = `Récupère ${heal} PV, forge une technique (+) ou épure une carte de ton deck.`;
  if (!isRL) {
    updateNodeMap(nextStage >= 4 ? nextStage : 2.5);
    saveGame();
  }

  const restScreen = document.getElementById("rest-screen");
  const restChoices = document.getElementById("rest-choices");
  const upgradePicker = document.getElementById("upgrade-picker");

  if (restScreen) restScreen.style.display = "flex";
  if (restChoices) restChoices.style.display = "flex";
  if (upgradePicker) upgradePicker.style.display = "none";
}

function takeRest() {
  healPlayer(cfg.restHealAmount, "Repos");
  AudioEngine.play("kyubi");

  const restScreen = document.getElementById("rest-screen");
  if (restScreen) restScreen.style.display = "none";

  updateUI();
  loadStage(restNextStage);
}

function openUpgradePicker() {
  const restChoices = document.getElementById("rest-choices");
  const picker = document.getElementById("upgrade-picker");
  if (restChoices) restChoices.style.display = "none";
  if (!picker) return;

  picker.style.display = "flex";
  picker.innerHTML = "";

  const upgradable = state.deck.filter(c => !c.upgraded && (c.id === "poing" || c.id === "kawarimi" || c.id === "kage_bunshin"));

  if (upgradable.length === 0) {
    picker.innerHTML = `<p style="color:#ef4444;">Toutes tes techniques de base sont déjà améliorées !</p>`;
    TimerManager.set(() => { takeRest(); }, 1200);
    return;
  }

  upgradable.forEach(card => {
    const el = document.createElement("div");
    el.className = `card card-${card.type}`;
    el.style.transform = "scale(1.05)";

    let previewDesc = "";
    if (card.id === "poing") previewDesc = "Passe à 8 dégâts.";
    if (card.id === "kawarimi") previewDesc = "Passe à 10 de bouclier.";
    if (card.id === "kage_bunshin") previewDesc = "Coût réduit à 1 Chakra !";

    el.innerHTML = `
      <div class="card-top">
        <span class="card-title">${card.name}+</span>
        <span class="card-cost">${card.id === "kage_bunshin" ? 1 : card.cost}</span>
      </div>
      <div class="card-art">
        <img class="card-img-el" alt="${card.name}">
        <span class="card-art-placeholder" style="display:none;">${card.icon || "🎴"}</span>
      </div>
      <div class="card-desc" style="color:#38bdf8;">${previewDesc}</div>
      <div class="card-tag">Amélioration</div>
    `;

    const imgEl = el.querySelector(".card-img-el");
    resolveImgSrc(imgEl, card.img, card.icon);

    el.onclick = () => {
      upgradeCard(card);
      AudioEngine.play("block");
      const restScreen = document.getElementById("rest-screen");
      if (restScreen) restScreen.style.display = "none";
      if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active) {
        if (RoguelikeMode.currentNodeId) RoguelikeMode.completedIds.add(RoguelikeMode.currentNodeId);
        RoguelikeMode.runScore += 25;
        RoguelikeMode.openMapModal();
        return;
      }
      loadStage(restNextStage);
    };
    picker.appendChild(el);
  });
}

function gameText(text) {
  return typeof ShinobiI18N !== "undefined" ? ShinobiI18N.tStr(text) : text;
}

function upgradeCard(cardRef) {
  if (!cardRef || cardRef.upgraded || cardRef.isCurse) return;
  cardRef.upgraded = true;
  cardRef.name = `${cardRef.name}+`;
  if (cardRef.id === "poing" || cardRef.name.startsWith("Coup de Poing")) {
    cardRef.dmg = 8;
    cardRef.desc = "Inflige 8 dégâts physiques renforcés.";
  } else if (cardRef.id === "kawarimi" || cardRef.name.startsWith("Kawarimi")) {
    cardRef.shield = 10;
    cardRef.desc = "Substitution parfaite (+10 Bouclier) et passe en Posture Repli.";
  } else if (cardRef.id === "kage_bunshin" || cardRef.name.startsWith("Kage Bunshin")) {
    cardRef.cost = 1;
    cardRef.desc = "+2 Clones (+3 dégâts chacun). Coût réduit.";
  } else {
    if ((cardRef.dmg || 0) > 0) {
      const oldDmg = cardRef.dmg;
      cardRef.dmg += 3;
      cardRef.desc = (cardRef.desc || "").replace(new RegExp(`\\b${oldDmg}(\\s*(?:(?:Piercing |Taijutsu )*(?:damage|dégâts)))`, "i"), `${cardRef.dmg}$1`);
    }
    if ((cardRef.shield || 0) > 0) {
      const oldSh = cardRef.shield;
      cardRef.shield += 3;
      cardRef.desc = (cardRef.desc || "").replace(new RegExp(`\\b${oldSh}(\\s*(?:de\\s+)?(?:Bouclier|Block))`, "i"), `${cardRef.shield}$1`);
    }
    if (!(cardRef.dmg > 0) && !(cardRef.shield > 0) && (cardRef.cost || 0) > 0) {
      cardRef.cost = Math.max(0, cardRef.cost - 1);
      cardRef.desc = `${cardRef.desc || ""} [Coût réduit]`.trim();
    }
  }
  cardRef.desc = gameText(cardRef.desc);
}

// ==========================================
// 11. VICTOIRES & RÉCOMPENSES
// ==========================================
function handleStageVictory() {
  if (storyPhase === "reward") return;
  storyPhase = "reward";
  TimerManager.clearAll();
  if (currentStageIndex < 3) saveGame();
  if (currentStageIndex >= 4) {
    if (typeof Forest !== "undefined" && Forest.reward) Forest.reward();
    return;
  }
  const overlay = document.getElementById("overlay");
  overlay.style.display = "flex";
  const picker = document.getElementById("rewards-picker");
  picker.innerHTML = "";

  if (currentStageIndex === 3) {
    localStorage.setItem("naruto_chapter2_unlocked", "true");
    saveGame();
    document.getElementById("overlay-title").innerText = "VICTOIRE TOTALE SUR LE PAYS DES VAGUES !";
    document.getElementById("overlay-title").style.color = "#f59e0b";
    document.getElementById("overlay-sub").innerText = "Le pont Naruto est achevé. Zabuza a été vaincu !";
    picker.innerHTML = `<button class="menu-btn" style="padding:12px 28px; font-size:15px;" onclick="Forest.enterChapter()">Continuer · Forêt de la Mort</button>`;
    return;
  }

  if (currentStageIndex === 2) {
    document.getElementById("overlay-title").innerText = "VICTOIRE ÉLITE SUR HAKU !";
    document.getElementById("overlay-title").style.color = "#f59e0b";
    document.getElementById("overlay-sub").innerText = "Choisis une relique passive :";

    RELICS_POOL.forEach(relic => {
      const el = document.createElement("div");
      el.className = "card";
      el.style.borderColor = "#38bdf8";
      el.style.transform = "scale(1.05)";
      el.innerHTML = `
        <div class="card-top"><span class="card-title" style="color:#38bdf8">${relic.name}</span></div>
        <div class="card-desc" style="color:#f0f6fc; margin:10px 0;">${relic.desc}</div>
        <div class="card-tag">Relique Élite</div>
      `;
      el.onclick = () => {
        if (storyPhase !== "reward") return;
        activeRelic = relic;
        if (relic.apply) relic.apply(state);
        document.getElementById("relics-bar").innerText = `Relique : ${relic.name}`;
        overlay.style.display = "none";
        openRestSite();
      };
      picker.appendChild(el);
    });
    return;
  }

  document.getElementById("overlay-title").innerText = `Victoire sur ${STAGES[currentStageIndex].name} !`;
  document.getElementById("overlay-title").style.color = "#f59e0b";
  document.getElementById("overlay-sub").innerText = "Choisis une technique pour ton deck :";

  const randomOptions = (typeof RunRNG !== "undefined" ? RunRNG.shuffleCopy(REWARD_OPTIONS, "rewards") : shuffle(REWARD_OPTIONS.slice())).slice(0, 3);

  randomOptions.forEach(reward => {
    const el = document.createElement("div");
    el.className = `card card-${reward.type}`;
    el.style.transform = "scale(1.05)";
    el.innerHTML = `
      <div class="card-top"><span class="card-title">${reward.name}</span><span class="card-cost">${reward.cost}</span></div>
      <div class="card-art">
        <img class="card-img-el" alt="${reward.name}">
        <span class="card-art-placeholder" style="display:none;">${reward.icon || "🎴"}</span>
      </div>
      <div class="card-desc">${reward.desc}</div>
      <div class="card-tag">${reward.type}</div>
    `;

    const imgEl = el.querySelector(".card-img-el");
    resolveImgSrc(imgEl, reward.img, reward.icon);

    el.onclick = () => {
      if (storyPhase !== "reward") return;
      state.deck.push({ ...reward });
      if (typeof showStoryBranch === "function" && showStoryBranch()) return;
      overlay.style.display = "none";
      loadStage(currentStageIndex + 1);
    };
    picker.appendChild(el);
  });
}

// ==========================================
// 12. SAUVEGARDE & MENU PRINCIPAL
// ==========================================
const SAVE_KEY = cfg.saveKey;

function permanentDeck() {
  return [...state.deck, ...state.hand, ...state.discard, ...state.exhausted, state.limbo]
    .filter(c => c && !c.temporary)
    .map(c => {
      if (!c.channelBonus && !c.retainedDiscount) return c;
      const clean = { ...c };
      delete clean.retainedDiscount;
      if (clean.channelBonus) clean.channelBonus = 0;
      return clean;
    });
}

function collectCombatDeck() {
  state.deck = permanentDeck();
  state.hand = [];
  state.discard = [];
  state.exhausted = [];
  state.limbo = null;
}

// Keep saved stats, seals and upgrades when switching languages.
function refreshCardText(cards) {
  for (const card of cards) {
    if (!card || card.isFused) continue;
    const base = CARDS_POOL.find(c => c.id === card.id) || Object.values(CURSE_POOL).find(c => c.id === card.id);
    if (!base) continue;
    const localized = { ...base };
    if (card.upgraded) upgradeCard(localized);
    card.name = localized.name;
    card.desc = localized.desc;
  }
}

function combatSnapshot() {
  return {
    state,
    forest: typeof Forest !== "undefined" && Forest.active() ? {
      enemies: Forest.enemies, target: Forest.target, turns: Forest.turns,
      turnDamage: Forest.turnDamage, trainingChakra: Forest.trainingChakra,
      trainingBlocked: Forest.trainingBlocked
    } : null,
    jutsu: typeof JutsuFlow !== "undefined" ? {
      abilityCooldown: JutsuFlow.abilityCooldown, channelUsedThisTurn: JutsuFlow.channelUsedThisTurn
    } : null,
    secondWind: typeof SecondWind !== "undefined" && SecondWind.triggeredThisCombat
  };
}

function refreshMoveText(move, template) {
  move.intent = template.intent;
  if (move.dmg !== template.dmg && move.dmg > 0) {
    move.intent = move.intent.replace(/\b\d+(?= (?:dmg|damage|DMG|dégâts))/, String(move.dmg));
  }
  if (typeof template.interrupt === "number" && move.interrupt !== template.interrupt) {
    move.intent = move.intent.replace(String(template.interrupt), String(move.interrupt));
  }
  if (template.message) {
    move.message = template.message;
    if (typeof template.breakThreshold === "number" && move.breakThreshold !== template.breakThreshold) {
      move.message = move.message.replace(String(template.breakThreshold), String(move.breakThreshold));
    }
  }
}

function restoreCombat(snapshot) {
  Object.assign(state, snapshot.state);
  for (const pile of [state.deck, state.hand, state.discard, state.exhausted]) refreshCardText(pile);
  const group = snapshot.forest && Forest.active();
  if (group) Object.assign(Forest, snapshot.forest);
  const stage = STAGES[currentStageIndex];
  const enemies = group ? Forest.enemies : [state.enemy];
  enemies.forEach((enemy, i) => {
    const template = (stage.members || [stage])[i];
    if (!template) return;
    enemy.name = template.name;
    for (const key of ["pattern", "secondPattern", "phase2Pattern"]) {
      enemy[key]?.forEach((move, j) => {
        if (template[key]?.[j]) refreshMoveText(move, template[key][j]);
      });
    }
  });
  if (group) Forest.ensureTarget();
  if (snapshot.jutsu && typeof JutsuFlow !== "undefined") Object.assign(JutsuFlow, snapshot.jutsu);
  if (typeof SecondWind !== "undefined") SecondWind.triggeredThisCombat = !!snapshot.secondWind;
  renderClones();
  renderHand();
  updateUI();
  updateChannelUI();
  document.getElementById("dense-mist-overlay").classList.toggle("active", !!state.enemy.denseMist);
  document.getElementById("enemy-box").classList.toggle("demon-aura", !!state.enemy.inPhase2);
}

let restoringStory = false;
function saveGame(exact = false) {
  if ((typeof MiniRun !== "undefined" && MiniRun.active) || (typeof Forest !== "undefined" && Forest.practice) || restoringStory || storyPhase === "run_summary" || isGameOver || (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active)) return;
  const saveData = {
    version: 2,
    storyPhase,
    restNextStage,
    currentStageIndex,
    activeRelicId: activeRelic ? activeRelic.id : null,
    playerHp: state.player.hp,
    playerMaxHp: state.player.maxHp,
    playerWillOfFire: state.player.willOfFire,
    deck: permanentDeck(),
    route: state.storyRoute || [],
    seenEvents: typeof EventEngine !== "undefined" ? [...EventEngine.seenEvents] : [],
    rng: RunRNG.snapshot()
  };
  if (exact && storyPhase === "combat") saveData.snapshot = combatSnapshot();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    return true;
  } catch (_) {
    return false;
  }
}

function clearSave() {
  localStorage.removeItem(SAVE_KEY);
}

function readStorySave() {
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!data || !Number.isInteger(data.currentStageIndex) || !STAGES[data.currentStageIndex] ||
        !Number.isFinite(data.playerHp) || !Number.isFinite(data.playerMaxHp) ||
        !Array.isArray(data.deck) || !data.deck.every(c => c && typeof c.id === "string")) return null;
    const snap = data.snapshot?.state;
    if (data.snapshot && (!snap?.player || !snap.enemy ||
        ![snap.deck, snap.hand, snap.discard, snap.exhausted].every(Array.isArray))) return null;
    return data;
  } catch (_) { return null; }
}

function hasSavedGame() {
  return !!readStorySave();
}

function continueGame() {
  const data = readStorySave();
  if (!assetsReady || !data) return;
  if (typeof RoguelikeMode !== "undefined") {
    RoguelikeMode.active = false;
    RoguelikeMode.selectedHeroId = "naruto";
  }
  if (typeof SummonAllySystem !== "undefined" && SummonAllySystem.setAlly) {
    SummonAllySystem.setAlly(null);
  }
  const fighterNameEl = document.querySelector("#naruto-box .fighter-name");
  if (fighterNameEl) fighterNameEl.innerText = "Naruto Uzumaki";
  resolveImgSrc(document.getElementById("naruto-img"), "naruto.png");
  AudioEngine.init();
  state.storyRoute = data.route || [];
  state.nextCombatShield = 0;
  state.limbo = null;
  if (typeof EventEngine !== "undefined") {
    EventEngine.seenEvents = new Set(data.seenEvents || []);
    const event = EventEngine.eventForStage(data.currentStageIndex);
    if (event) EventEngine.seenEvents.add(event.id);
  }
  refreshCardText(data.deck);
  isGameOver = false;
  state.player.hp = data.playerHp;
  state.player.maxHp = data.playerMaxHp;
  state.player.willOfFire = !!data.playerWillOfFire;
  state.player.maxChakra = cfg.startingChakra;
  activeRelic = null;
  state.hand = [];
  state.discard = [];
  state.exhausted = [];
  state.deck = data.deck;

  document.getElementById("relics-bar").innerText = "Relique : Aucune";
  if (data.activeRelicId) {
    activeRelic = RELICS_POOL.find(r => r.id === data.activeRelicId) || null;
    if (activeRelic?.apply) {
      // The curse itself is already part of the persisted deck.
      if (activeRelic.id === "relic_marque_maudite" && state.deck.some(c => c.id === "curse_douleur")) state.player.maxChakra++;
      else activeRelic.apply(state);
    }
    if (activeRelic) document.getElementById("relics-bar").innerText = `Relique : ${activeRelic.name}`;
  }

  document.getElementById("main-menu").style.display = "none";
  restoringStory = true;
  try {
    RunRNG.restore(data.rng);
    loadStage(data.currentStageIndex);
    if (data.snapshot && data.storyPhase === "combat") {
      restoreCombat(data.snapshot);
      RunRNG.restore(data.rng);
    }
  } finally { restoringStory = false; }
  if (data.storyPhase === "branch" && typeof showStoryBranch === "function") showStoryBranch();
  if (data.storyPhase === "rest") openRestSite(data.restNextStage || 3);
  if (data.storyPhase === "reward") handleStageVictory();
}

function startNewGamePrompt() {
  if (!assetsReady) return;
  AudioEngine.init();
  MizukiTutorial.open();
}

function initNewGame(firstStage = 0) {
  state.storyRoute = [];
  state.nextCombatShield = 0;
  state.limbo = null;
  TimerManager.clearAll();
  JuiceFX.reset();
  if (typeof RoguelikeMode !== "undefined") {
    RoguelikeMode.active = false;
    RoguelikeMode.selectedHeroId = "naruto";
  }
  if (typeof SummonAllySystem !== "undefined" && SummonAllySystem.setAlly) {
    SummonAllySystem.setAlly(null);
  }
  const fighterNameEl = document.querySelector("#naruto-box .fighter-name");
  if (fighterNameEl) fighterNameEl.innerText = "Naruto Uzumaki";
  storyPhase = "combat";
  isGameOver = false;
  activeRelic = null;
  state.player.hp = cfg.startingHp;
  state.player.maxHp = cfg.startingHp;
  state.player.maxChakra = cfg.startingChakra;
  state.player.willOfFire = false;
  document.getElementById("relics-bar").innerText = "Relique : Aucune";

  state.deck = [
    { ...CARDS_POOL[0] }, { ...CARDS_POOL[0] }, { ...CARDS_POOL[0] },
    { ...CARDS_POOL[1] }, { ...CARDS_POOL[1] }, { ...CARDS_POOL[1] },
    { ...CARDS_POOL[2] }, { ...CARDS_POOL[2] },
    { ...CARDS_POOL[3] },
    { ...CARDS_POOL[4] }
  ];
  state.hand = [];
  state.discard = [];
  state.exhausted = [];

  const narutoImg = document.getElementById("naruto-img");
  if (narutoImg) resolveImgSrc(narutoImg, "naruto.png");

  loadStage(firstStage);
}

// ==========================================
// 13. PARAMÈTRES / OPTIONS
// ==========================================
function canSaveFromOptions() {
  if ((typeof MiniRun !== "undefined" && MiniRun.active) || (typeof Forest !== "undefined" && Forest.practice)) return false;
  if (["run_summary", "run_setup"].includes(storyPhase) || (typeof EventEngine !== "undefined" && EventEngine.active)) return false;
  if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active &&
      !["combat", "roguelike_map", "boss_relic"].includes(storyPhase)) return false;
  return document.getElementById("main-menu").style.display === "none" &&
    !(typeof MizukiTutorial !== "undefined" && MizukiTutorial.active) &&
    !isGameOver &&
    (!busy || ["reward", "branch", "rest", "roguelike_map"].includes(storyPhase)) &&
    !(currentStageIndex === STAGES.length - 1 && storyPhase === "reward");
}

function saveFromOptions() {
  const status = document.getElementById("save-status");
  if (!canSaveFromOptions()) {
    status.innerText = "Sauvegarde indisponible ici. Termine l’action en cours.";
    return false;
  }
  try {
    if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active) {
      if (!RoguelikeMode.saveRunState()) throw new Error("Run save failed");
    } else if (!saveGame(true)) throw new Error("Story save failed");
    status.innerText = "Partie sauvegardée dans ce navigateur.";
    return true;
  } catch (_) {
    status.innerText = "La sauvegarde a échoué. Vérifie le stockage de ton navigateur.";
    return false;
  }
}

function returnToMainMenu() {
  if ((typeof MiniRun !== "undefined" && MiniRun.active) || (typeof Forest !== "undefined" && Forest.practice)) {
    TimerManager.clearAll();
    location.reload();
    return;
  }
  if (typeof MizukiTutorial !== "undefined" && MizukiTutorial.active) {
    MizukiTutorial.leave(false);
    closeSettingsModal();
    return;
  }
  if (typeof RoguelikeMode !== "undefined" && RoguelikeMode.active) {
    if (RoguelikeMode.pauseToMainMenu()) closeSettingsModal();
    return;
  }
  if (document.getElementById("main-menu").style.display !== "none") {
    closeSettingsModal();
    return;
  }
  if (["run_summary", "run_setup"].includes(storyPhase) || (currentStageIndex === STAGES.length - 1 && storyPhase === "reward")) {
    TimerManager.clearAll();
    location.reload();
    return;
  }
  if (storyPhase === "reward" && !isGameOver) {
    if (!saveGame()) {
      document.getElementById("save-status").innerText = "Sauvegarde impossible : retour annulé.";
      return;
    }
  } else if (!isGameOver && !saveFromOptions()) {
    return;
  }
  TimerManager.clearAll();
  location.reload();
}

function openSettingsModal() {
  document.getElementById("save-status").innerText = "";
  document.getElementById("btn-save-game").disabled = !canSaveFromOptions();
  const skipScrollChk = document.getElementById("skip-scroll-anim-chk");
  if (skipScrollChk && typeof RoguelikeMode !== "undefined" && RoguelikeMode.getSkipScrollAnim) {
    skipScrollChk.checked = RoguelikeMode.getSkipScrollAnim();
  }
  const skipVideoChk = document.getElementById("skip-summon-video-chk");
  if (skipVideoChk && typeof SummonAllySystem !== "undefined" && SummonAllySystem.getSkipVideoSetting) {
    skipVideoChk.checked = SummonAllySystem.getSkipVideoSetting();
  }
  const fastCombatChk = document.getElementById("fast-combat-chk");
  if (fastCombatChk) {
    fastCombatChk.checked = isFastCombatEnabled();
  }
  const unlockAllChk = document.getElementById("meta-unlock-all-chk");
  if (unlockAllChk && typeof ShinobiMetaXP !== "undefined" && ShinobiMetaXP.isTestUnlockAll) {
    unlockAllChk.checked = ShinobiMetaXP.isTestUnlockAll();
  }
  if (typeof KeybindsConfig !== "undefined" && KeybindsConfig.renderSettingsUI) {
    KeybindsConfig.listeningAction = null;
    KeybindsConfig.renderSettingsUI();
  }
  document.getElementById("settings-modal").style.display = "flex";
}

function closeSettingsModal(event) {
  if (event && event.target && event.target.id !== "settings-modal" && !event.target.classList.contains("inspector-close-btn") && event.target.tagName !== "BUTTON") {
    return;
  }
  if (typeof KeybindsConfig !== "undefined") KeybindsConfig.listeningAction = null;
  document.getElementById("settings-modal").style.display = "none";
}

function updateAudioSettings() {
  const master = parseFloat(document.getElementById("vol-master").value);
  const music = parseFloat(document.getElementById("vol-music").value);
  const sfx = parseFloat(document.getElementById("vol-sfx").value);

  document.getElementById("val-vol-master").innerText = `${Math.round(master * 100)}%`;
  document.getElementById("val-vol-music").innerText = `${Math.round(music * 100)}%`;
  document.getElementById("val-vol-sfx").innerText = `${Math.round(sfx * 100)}%`;

  AudioEngine.settings.master = master;
  AudioEngine.settings.music = music;
  AudioEngine.settings.sfx = sfx;
  AudioEngine.updateVolumes();
}

function updateDisplaySettings() {
  const scale = parseFloat(document.getElementById("card-size").value);
  document.getElementById("val-card-size").innerText = `${Math.round(scale * 100)}%`;
  document.documentElement.style.setProperty("--card-scale", scale);

  const fontChoice = document.getElementById("font-size-select").value;
  let fontPx = "14px";
  if (fontChoice === "small") fontPx = "12px";
  if (fontChoice === "large") fontPx = "16px";
  document.documentElement.style.setProperty("--game-font-size", fontPx);
  const skipChk = document.getElementById("skip-scroll-anim-chk");
  if (skipChk && typeof RoguelikeMode !== "undefined") {
    RoguelikeMode.setSkipScrollAnim(!!skipChk.checked);
  }
  const skipVidChk = document.getElementById("skip-summon-video-chk");
  if (skipVidChk && typeof SummonAllySystem !== "undefined") {
    SummonAllySystem.setSkipVideoSetting(!!skipVidChk.checked);
  }
  const fastCombatChk = document.getElementById("fast-combat-chk");
  if (fastCombatChk) {
    try { localStorage.setItem("naruto_fast_combat", fastCombatChk.checked ? "1" : "0"); } catch (_) {}
  }
  const unlockAllChk = document.getElementById("meta-unlock-all-chk");
  if (unlockAllChk && typeof ShinobiMetaXP !== "undefined") {
    ShinobiMetaXP.setTestUnlockAll(!!unlockAllChk.checked);
  }
}

function isFastCombatEnabled() {
  try { return localStorage.getItem("naruto_fast_combat") === "1"; } catch (_) { return false; }
}

// ==========================================
// 14. GESTION VISIBILITÉ D'ONGLET & INITIALISATION
// ==========================================
if (typeof document !== "undefined" && document.addEventListener) {
  document.addEventListener("visibilitychange", () => {
    if (!AudioEngine.musicAudio) return;
    if (document.hidden) {
      AudioEngine.musicAudio.pause();
    } else if (AudioEngine.currentTrack) {
      AudioEngine.musicAudio.play().catch(() => {});
    }
  });
}

window.onload = () => {
  preloadAllAssets();
  if (typeof ShinobiMetaXP !== "undefined" && ShinobiMetaXP.updateMenuPill) ShinobiMetaXP.updateMenuPill();
  AudioEngine.playMusic("main_menu.m4a");

  document.addEventListener("click", () => {
    AudioEngine.init();
    if (AudioEngine.musicAudio && AudioEngine.musicAudio.paused && !document.hidden) {
      AudioEngine.musicAudio.play().catch(() => {});
    }
  }, { once: true });

  if (hasSavedGame()) {
    const btnContinue = document.getElementById("btn-continue");
    if (btnContinue) btnContinue.style.display = "block";
  }
};


// ==========================================
// RACCOURCIS CLAVIER PERSONNALISABLES & CONFORT UX
// ==========================================
const KeybindsConfig = {
  STORAGE_KEY: "naruto_keybinds_v1",
  defaults: {
    endTurn: "Space",
    allyAction: "KeyE",
    heroAbility: "KeyF",
    cardKeys: ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9"]
  },
  current: null,
  listeningAction: null,

  load() {
    if (this.current) return this.current;
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      this.current = {
        endTurn: typeof parsed.endTurn === "string" && parsed.endTurn ? parsed.endTurn : this.defaults.endTurn,
        allyAction: typeof parsed.allyAction === "string" && parsed.allyAction ? parsed.allyAction : this.defaults.allyAction,
        heroAbility: typeof parsed.heroAbility === "string" && parsed.heroAbility ? parsed.heroAbility : this.defaults.heroAbility,
        cardKeys: Array.isArray(parsed.cardKeys) && parsed.cardKeys.length === 9
          ? parsed.cardKeys.map((k, i) => (typeof k === "string" && k ? k : this.defaults.cardKeys[i]))
          : [...this.defaults.cardKeys]
      };
    } catch (_) {
      this.current = {
        endTurn: this.defaults.endTurn,
        allyAction: this.defaults.allyAction,
        heroAbility: this.defaults.heroAbility,
        cardKeys: [...this.defaults.cardKeys]
      };
    }
    return this.current;
  },

  save() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.load()));
    } catch (_) {}
  },

  resetDefaults() {
    this.listeningAction = null;
    this.current = {
      endTurn: this.defaults.endTurn,
      allyAction: this.defaults.allyAction,
      heroAbility: this.defaults.heroAbility,
      cardKeys: [...this.defaults.cardKeys]
    };
    this.save();
    this.renderSettingsUI();
  },

  formatCode(code) {
    if (!code) return "—";
    if (code === "Space") return "Espace";
    if (code.startsWith("Digit")) return code.replace("Digit", "");
    if (code.startsWith("Key")) return code.replace("Key", "");
    if (code.startsWith("Numpad")) return "Pav." + code.replace("Numpad", "");
    return code;
  },

  startListening(actionKey) {
    this.listeningAction = actionKey;
    this.renderSettingsUI();
  },

  assignCapturedKey(e) {
    if (!this.listeningAction) return false;
    e.preventDefault();
    e.stopPropagation();
    const code = e.code || e.key;
    if (!code || code === "Escape") {
      this.listeningAction = null;
      this.renderSettingsUI();
      return true;
    }
    const cfgMap = this.load();
    if (this.listeningAction.startsWith("card_")) {
      const idx = Number(this.listeningAction.split("_")[1]);
      if (idx >= 0 && idx < 9) cfgMap.cardKeys[idx] = code;
    } else {
      cfgMap[this.listeningAction] = code;
    }
    this.listeningAction = null;
    this.save();
    this.renderSettingsUI();
    return true;
  },

  renderSettingsUI() {
    const container = document.getElementById("keybinds-settings-list");
    if (!container) return;
    const cfgMap = this.load();

    const rows = [
      { action: "endTurn", label: "Fin du tour", code: cfgMap.endTurn },
      { action: "allyAction", label: "Activer Allié", code: cfgMap.allyAction },
      { action: "heroAbility", label: "Actif / Chakra", code: cfgMap.heroAbility },
      ...cfgMap.cardKeys.map((c, idx) => ({
        action: `card_${idx}`,
        label: `Carte slot ${idx + 1}`,
        code: c
      }))
    ];

    container.replaceChildren();
    rows.forEach(r => {
      const item = document.createElement("div");
      item.className = "keybind-row";
      const isListening = this.listeningAction === r.action;
      item.innerHTML = `<span class="keybind-label">${r.label}</span>`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "keybind-capture-btn" + (isListening ? " listening" : "");
      btn.textContent = isListening ? "Appuie sur une touche..." : this.formatCode(r.code);
      btn.onclick = () => this.startListening(r.action);
      item.appendChild(btn);
      container.appendChild(item);
    });
  }
};

document.addEventListener("keydown", (e) => {
  if (window.__VIEWPORT_PAUSED__) return;
  if (e.altKey || e.ctrlKey || e.metaKey) return;

  if (KeybindsConfig.listeningAction) {
    KeybindsConfig.assignCapturedKey(e);
    return;
  }

  const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
  if (tag === "input" || tag === "select" || tag === "textarea") return;

  const settingsModal = document.getElementById("settings-modal");
  if (settingsModal && settingsModal.style.display === "flex") {
    if (e.code === "Escape") {
      e.preventDefault();
      closeSettingsModal();
    }
    return;
  }

  const mainMenu = document.getElementById("main-menu");
  if (mainMenu && mainMenu.style.display !== "none") return;

  if (typeof isGameOver !== "undefined" && isGameOver) return;
  if (typeof busy !== "undefined" && busy) return;
  if (typeof storyPhase === "undefined" || storyPhase !== "combat") return;

  const map = KeybindsConfig.load();
  const code = e.code;

  if (code === map.endTurn) {
    if (code === "Space" && tag === "button" && typeof Forest !== "undefined" && Forest.inDuoArena()) return;
    e.preventDefault();
    if (typeof endTurn === "function") endTurn();
    return;
  }

  if (code === map.allyAction) {
    e.preventDefault();
    if (typeof SummonAllySystem !== "undefined" && SummonAllySystem.triggerAlly) {
      SummonAllySystem.triggerAlly();
    }
    return;
  }

  if (code === map.heroAbility) {
    e.preventDefault();
    if (typeof JutsuFlow !== "undefined" && JutsuFlow.channelRiskChakra) {
      JutsuFlow.channelRiskChakra();
    }
    return;
  }

  const cardIdx = map.cardKeys.indexOf(code);
  if (cardIdx !== -1 && state && Array.isArray(state.hand) && cardIdx < state.hand.length) {
    e.preventDefault();
    if (typeof playCard === "function") playCard(cardIdx);
  }
});


// Auto-fade du bandeau #log après 3,8 s pour ne pas gêner la scène ni bloquer l'affichage
(function initAutoFadeLog() {
  const logEl = document.getElementById("log");
  if (!logEl || typeof MutationObserver === "undefined") return;
  let fadeTimer = null;
  const scheduleFade = () => {
    clearTimeout(fadeTimer);
    if (!logEl.textContent || !logEl.textContent.trim()) {
      logEl.classList.remove("log-faded");
      return;
    }
    logEl.classList.remove("log-faded");
    fadeTimer = setTimeout(() => {
      logEl.classList.add("log-faded");
    }, 3800);
  };
  new MutationObserver(scheduleFade).observe(logEl, { childList: true, characterData: true, subtree: true });
})();
