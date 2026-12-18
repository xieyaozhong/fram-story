import {
  WORLD_W, WORLD_H, FLOOR_Y, CEIL_Y, SAVE_KEY, FOOD_DROP_COST,
  FOOD_QUALITY_PRICES, FOOD_LIMIT_PRICES, LASER_PRICES, FOOD_LIMIT_BY_LV,
  FOOD_NUTRITION, LASER_DAMAGE, TANKS, STAGES, PETS, PET_ORDER,
  SHOP_CATALOG, ALIENS, COIN_VALUES,
} from './data.js';
import { drawFish, drawPet, drawAlien, drawCoin, drawFood } from './art.js';

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

export class InsaniGame {
  constructor(canvas, sound, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sound = sound;
    this.cb = callbacks;

    this.mode = 'title'; // title, playing, paused, hatch, gameover, timeresult
    this.playKind = 'adventure'; // adventure, timetrial, zen
    this.stageIndex = 0;
    this.time = 0;

    this.bgs = {};
    if (typeof Image !== 'undefined') {
      for (const t of TANKS) {
        const img = new Image();
        img.src = t.bg;
        this.bgs[t.id] = img;
      }
    }

    this.progress = this._loadProgress();
    this.selectedPets = this.progress.unlockedPets.slice(0, 3);

    this.bubbles = Array.from({ length: 28 }, () => ({
      x: Math.random() * WORLD_W,
      y: Math.random() * WORLD_H,
      r: 2 + Math.random() * 5.5,
      sp: 18 + Math.random() * 34,
      p: Math.random() * Math.PI * 2,
    }));

    this.seaweeds = Array.from({ length: 10 }, (_, i) => ({
      x: i < 5 ? 18 + i * 26 : WORLD_W - 22 - (i - 5) * 26,
      h: 75 + (i % 3) * 38,
      p: i * 0.9,
      col: i % 2 === 0 ? 'rgba(28, 152, 92, 0.45)' : 'rgba(18, 118, 78, 0.42)',
    }));

    this._initDemoTank();
  }

  _loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        return {
          maxStage: d.maxStage || 0,
          unlockedPets: Array.isArray(d.unlockedPets) ? d.unlockedPets : [],
          shells: d.shells || 0,
          bestTimeTrial: d.bestTimeTrial || 0,
        };
      }
    } catch {}
    return { maxStage: 0, unlockedPets: [], shells: 0, bestTimeTrial: 0 };
  }

  _saveProgress() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.progress)); } catch {}
  }

  _initDemoTank() {
    this.tankId = 1;
    this.fish = [];
    this.pets = [];
    this.foods = [];
    this.coins = [];
    this.flyingCoins = [];
    this.aliens = [];
    this.missiles = [];
    this.lasers = [];
    this.ripples = [];
    this.particles = [];
    this.floats = [];
    this.portal = null;
    this.shake = 0;
    for (let i = 0; i < 6; i++) {
      this._spawnFish('guppy', 140 + i * 130, 140 + (i % 3) * 95, i % 3 === 0 ? 3 : i % 2 === 0 ? 2 : 1);
    }
    this._spawnFish('carnivore', 320, 260, 0);
    this._spawnFish('breeder', 640, 210, 0);
  }

  startStage(kind, stageIndex = 0, petIds = []) {
    this.playKind = kind;
    this.stageIndex = clamp(stageIndex, 0, STAGES.length - 1);
    const st = STAGES[this.stageIndex];
    this.stage = kind === 'adventure' ? st : {
      id: kind === 'timetrial' ? 'TIME' : 'ZEN',
      tank: (stageIndex % 4) + 1,
      startMoney: kind === 'zen' ? 5000 : 400,
      startGuppies: kind === 'zen' ? 5 : 3,
      eggPrice: 999999,
      slots: kind === 'zen'
        ? ['guppy', 'food_lv', 'food_cap', 'breeder', 'carnivore', 'star_potion', 'ultravore']
        : ['guppy', 'food_lv', 'food_cap', 'breeder', 'carnivore', 'laser', 'ultravore'],
      alienInterval: kind === 'zen' ? 999999 : 48,
      aliens: ['sylvester', 'balrog', 'gus'],
      unlockPet: null,
      tip: kind === 'timetrial' ? '計時 3 分鐘！盡可能賺取最高總金額！' : '自由養成模式：無外星人威脅，盡情打造夢幻水族館！',
    };

    this.tankId = this.stage.tank;
    this.money = this.stage.startMoney;
    this.earned = 0;
    this.elapsed = 0;
    this.timeLeft = 180;
    this.aliensDefeated = 0;
    this.foodLv = 1;
    this.foodCapLv = 1;
    this.laserLv = 1;
    this.eggPieces = 0;
    this.alienTimer = this.stage.alienInterval;
    this.alienWave = 0;
    this.portal = null;
    this.shake = 0;

    this.fish = [];
    this.pets = [];
    this.foods = [];
    this.coins = [];
    this.flyingCoins = [];
    this.aliens = [];
    this.missiles = [];
    this.lasers = [];
    this.ripples = [];
    this.particles = [];
    this.floats = [];

    for (let i = 0; i < this.stage.startGuppies; i++) {
      this._spawnFish('guppy', 260 + i * 160, 140 + (i % 2) * 80, 0);
    }

    const activePets = petIds.slice(0, 3);
    activePets.forEach((pid, idx) => this._spawnPet(pid, idx));

    this.mode = 'playing';
    this.sound.unlock();
    this.sound.playBGM(TANKS[this.tankId - 1].bgm);
    this.cb.onSyncShop();
    this.cb.onSyncHUD();
    this.cb.onSyncPets(activePets);
    this.cb.onWarning(null);
    if (this.stage.tip) this.cb.onToast(this.stage.tip, 4200);
  }

  _spawnFish(type, x, y, stage = 0) {
    const scaleByStage = type === 'guppy' ? [0.68, 0.94, 1.24, 1.42][stage] : 1;
    const f = {
      type, x, y,
      vx: (Math.random() < 0.5 ? -1 : 1) * 45,
      vy: (Math.random() - 0.5) * 18,
      flip: 1,
      stage,
      scale: scaleByStage,
      isStar: false,
      hunger: 74,
      hungry: false,
      eaten: 0,
      aliveTime: 0,
      coinTimer: 5.5 + Math.random() * 4,
      birthTimer: 13 + Math.random() * 4,
      wanderTimer: 1 + Math.random() * 2,
      chomp: 0,
      dead: false,
      deadAlpha: 1,
      phase: Math.random() * Math.PI * 2,
    };
    this.fish.push(f);
    return f;
  }

  _spawnPet(id, idx) {
    const isFloor = id === 'stinky' || id === 'niko';
    this.pets.push({
      id,
      x: 240 + idx * 240,
      y: id === 'niko' ? FLOOR_Y - 12 : id === 'stinky' ? FLOOR_Y - 14 : 180 + idx * 60,
      vx: 35, vy: 12, flip: 1,
      timer: id === 'niko' ? 14 : id === 'prego' ? 13 : id === 'zorf' ? 5 : id === 'vert' ? 6 : 2,
      hasPearl: false,
      openAmt: 0,
      pearlExpire: 0,
      attackCd: 0,
    });
  }

  getSlotInfo(kind) {
    if (!kind) return null;
    if (kind === 'food_lv') {
      const maxed = this.foodLv >= 3;
      return { kind, name: maxed ? '飼料品質' : '升級飼料', price: maxed ? 0 : FOOD_QUALITY_PRICES[this.foodLv], lv: `Lv.${this.foodLv}`, maxed };
    }
    if (kind === 'food_cap') {
      const maxed = this.foodCapLv >= 10;
      return { kind, name: '同時投放', price: maxed ? 0 : FOOD_LIMIT_PRICES[this.foodCapLv], lv: `${FOOD_LIMIT_BY_LV[this.foodCapLv]}顆`, maxed };
    }
    if (kind === 'laser') {
      const maxed = this.laserLv >= 10;
      return { kind, name: '雷射武器', price: maxed ? 0 : LASER_PRICES[this.laserLv], lv: `Lv.${this.laserLv}`, maxed, cls: 'weapon-slot' };
    }
    if (kind === 'egg') {
      return { kind, name: '神秘蛋殼', price: this.stage.eggPrice, lv: `${this.eggPieces}/3`, pieces: this.eggPieces, cls: 'egg-slot' };
    }
    const cat = SHOP_CATALOG[kind];
    return cat ? { kind, name: cat.name, price: cat.price } : null;
  }

  buySlot(slotIdx) {
    if (this.mode !== 'playing') return;
    const kind = this.stage.slots[slotIdx];
    const info = this.getSlotInfo(kind);
    if (!info || info.maxed) return;
    if (this.money < info.price) {
      this.sound.play('error');
      return;
    }
    this.money -= info.price;
    this.sound.play('buy');

    const sx = 120 + slotIdx * 110 + (Math.random() - 0.5) * 40;
    const sy = 44;

    if (kind === 'food_lv') {
      this.foodLv++;
      this.cb.onToast(`飼料升級至 Lv.${this.foodLv}！（更營養、長得更快）`);
    } else if (kind === 'food_cap') {
      this.foodCapLv++;
      this.cb.onToast(`同時可投放飼料提升至 ${FOOD_LIMIT_BY_LV[this.foodCapLv]} 顆！`);
    } else if (kind === 'laser') {
      this.laserLv++;
      this.cb.onToast(`雷射槍升級至 Lv.${this.laserLv}！（威力 ${LASER_DAMAGE[this.laserLv]}）`);
    } else if (kind === 'star_potion') {
      this.foods.push({ x: sx, y: sy, kind: 'star_potion', lv: 3, vy: 42, phase: Math.random() * 6 });
      this.ripples.push({ x: sx, y: sy, r: 6, maxR: 26, a: 0.9 });
    } else if (kind === 'egg') {
      this.eggPieces++;
      this.spawnBurst(WORLD_W / 2, WORLD_H / 2, '#ffe066', 24);
      if (this.eggPieces >= 3) {
        this._stageClear();
      } else {
        this.cb.onToast(`已收集神秘蛋碎片 ${this.eggPieces} / 3！`);
      }
    } else {
      const f = this._spawnFish(kind, sx, sy, 0);
      f.vy = 110;
      this.ripples.push({ x: sx, y: sy, r: 8, maxR: 34, a: 0.95 });
    }
    this.cb.onSyncShop();
    this.cb.onSyncHUD();
  }

  handleClick(wx, wy, forceFeed = false) {
    this.sound.unlock();
    if (this.mode !== 'playing') return;
    const x = clamp(wx, 10, WORLD_W - 10);
    const y = clamp(wy, CEIL_Y, WORLD_H - 10);

    if (!forceFeed) {
      // 1. Shoot enemy missiles first!
      for (let i = this.missiles.length - 1; i >= 0; i--) {
        const m = this.missiles[i];
        if (Math.hypot(m.x - x, m.y - y) <= 28) {
          this._fireLaser(m.x, m.y);
          this.spawnBurst(m.x, m.y, '#ff8552', 14);
          this.missiles.splice(i, 1);
          return;
        }
      }

      // 2. Shoot aliens (with classic directional knockback steering!)
      for (let i = this.aliens.length - 1; i >= 0; i--) {
        const a = this.aliens[i];
        const bloat = a.feedToKill ? 1 + (1 - a.hp / a.maxHp) * 0.62 : 1;
        if (Math.hypot(a.x - x, a.y - y) <= a.radius * bloat + 12) {
          if (a.feedToKill) {
            // Gus is immune to laser -> drop food instead!
            this.cb.onToast('古斯對雷射免疫！請投放飼料撐爆牠！', 1800);
            break;
          }
          this._fireLaser(x, y);
          const dmg = LASER_DAMAGE[this.laserLv] || 1;
          a.hp -= dmg;
          a.hitFlash = 0.09;
          // Push alien AWAY from click point (classic Insaniquarium steering!)
          const dx = a.x - x;
          const dy = a.y - y;
          const dist = Math.hypot(dx, dy) || 1;
          const push = a.type === 'cyrax' ? 65 : 155;
          a.vx = clamp(a.vx + (dx / dist) * push, -220, 220);
          a.vy = clamp(a.vy + (dy / dist) * push, -220, 220);
          this.spawnBurst(x, y, '#fff08a', 7);
          this.shake = Math.max(this.shake, 0.08);
          if (a.hp <= 0) this._killAlien(i);
          return;
        }
      }

      // 3. Collect Niko's open pearl!
      for (const p of this.pets) {
        if (p.id === 'niko' && p.hasPearl && Math.hypot(p.x - x, p.y - y) <= 36) {
          p.hasPearl = false;
          p.timer = 15;
          this._collectValue(p.x, p.y - 6, 'pearl');
          return;
        }
      }

      // 4. Collect coins / diamonds / pearls / stars / chests!
      for (let i = this.coins.length - 1; i >= 0; i--) {
        const c = this.coins[i];
        if (Math.hypot(c.x - x, c.y - y) <= (c.type === 'chest' ? 30 : 24)) {
          this.coins.splice(i, 1);
          this._collectValue(c.x, c.y, c.type);
          return;
        }
      }
    }

    // 5. Drop fish food ($5)
    const normalFoods = this.foods.filter((f) => f.kind !== 'star_potion').length;
    const cap = FOOD_LIMIT_BY_LV[this.foodCapLv];
    if (normalFoods >= cap) {
      this.ripples.push({ x, y, r: 4, maxR: 16, a: 0.45 });
      return;
    }
    if (this.money < FOOD_DROP_COST) {
      // Allow free food if 0 money and no coins to prevent frustrating soft-lock on Stage 1-1
      if (this.coins.length > 0) {
        this.sound.play('error');
        return;
      }
    } else {
      this.money -= FOOD_DROP_COST;
      this.cb.onSyncHUD(false);
      this.cb.onSyncShop();
    }
    this.foods.push({ x, y, kind: 'food', lv: this.foodLv, vy: 36, phase: Math.random() * 6 });
    this.ripples.push({ x, y, r: 5, maxR: 22, a: 0.85 });
    this.sound.play('drop');
  }

  _fireLaser(tx, ty) {
    this.sound.play('laser');
    const cols = ['#7dff6b', '#5ce1ff', '#ffe047', '#ff5cc8', '#ffffff'];
    const col = cols[Math.min(cols.length - 1, Math.floor((this.laserLv - 1) / 2))];
    this.lasers.push({ x: tx, y: ty, col, w: 3 + this.laserLv * 0.8, t: 0.12 });
  }

  _killAlien(idx) {
    const a = this.aliens[idx];
    this.aliens.splice(idx, 1);
    this.aliensDefeated++;
    this.sound.play('alien_boom');
    this.shake = 0.28;
    this.spawnBurst(a.x, a.y, '#ffe066', 28);
    this.spawnBurst(a.x, a.y, a.color || '#ff5978', 22);
    this._dropCoin(a.x, a.y, a.drop || 'diamond');
    if (a.type === 'cyrax') {
      this._dropCoin(a.x - 36, a.y - 10, 'big_pearl');
      this._dropCoin(a.x + 36, a.y - 10, 'big_pearl');
    }
    if (this.aliens.length === 0 && !this.portal) {
      this.cb.onWarning(null);
      this.sound.playBGM(TANKS[this.tankId - 1].bgm);
    }
  }

  _dropCoin(x, y, type, vy = 32) {
    this.coins.push({
      x: clamp(x, 28, WORLD_W - 28),
      y: clamp(y, CEIL_Y + 10, FLOOR_Y),
      type,
      vy: type === 'beetle' ? -28 : vy,
      floorTime: 0,
      phase: Math.random() * 6,
      fadeAlpha: 1,
    });
  }

  _collectValue(x, y, type) {
    const val = COIN_VALUES[type] || 15;
    this.money += val;
    this.earned += val;
    this.sound.play(val >= 150 ? 'diamond' : 'coin');
    this.flyingCoins.push({ x, y, type, t: 0, dur: 0.36, phase: 0, fadeAlpha: 1 });
    this.floats.push({ x, y: y - 10, text: `+$${val}`, col: val >= 200 ? '#70f3ff' : val >= 35 ? '#ffe866' : '#ffffff', t: 0.9 });
    this.spawnBurst(x, y, val >= 200 ? '#70f3ff' : '#ffe866', 8);
    this.cb.onSyncHUD(true);
    this.cb.onSyncShop();
  }

  spawnBurst(x, y, col, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 35 + Math.random() * 140;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        r: 2 + Math.random() * 3.5, col, t: 0.35 + Math.random() * 0.35,
      });
    }
  }

  _stageClear() {
    this.mode = 'hatch';
    this.sound.play('hatch');
    const st = this.stage;
    let unlocked = null;
    if (st.unlockPet && !this.progress.unlockedPets.includes(st.unlockPet)) {
      this.progress.unlockedPets.push(st.unlockPet);
      unlocked = PETS[st.unlockPet];
      if (this.selectedPets.length < 3) this.selectedPets.push(st.unlockPet);
    }
    if (this.stageIndex + 1 > this.progress.maxStage) {
      this.progress.maxStage = Math.min(STAGES.length - 1, this.stageIndex + 1);
    }
    const reward = 150 + this.stageIndex * 100;
    this.progress.shells += reward;
    this._saveProgress();
    this.cb.onStageClear({ stage: st, unlocked, reward, earned: this.earned, elapsed: this.elapsed, aliens: this.aliensDefeated });
  }

  togglePause() {
    if (this.mode === 'playing') { this.mode = 'paused'; this.cb.onPause(true); }
    else if (this.mode === 'paused') { this.mode = 'playing'; this.cb.onPause(false); }
  }

  returnToTitle() {
    this.mode = 'title';
    this.cb.onWarning(null);
    this._initDemoTank();
    this.sound.playBGM('tank1');
  }

  update(dt) {
    const s = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.05);
    this.time += s;

    // Ambient bubbles
    for (const b of this.bubbles) {
      b.y -= b.sp * s;
      b.x += Math.sin(this.time * 2 + b.p) * 10 * s;
      if (b.y < -10) { b.y = WORLD_H + 8; b.x = Math.random() * WORLD_W; }
    }

    if (this.mode === 'paused') return;

    if (this.shake > 0) this.shake = Math.max(0, this.shake - s);

    if (this.mode === 'title') {
      this._updateFish(s, true);
      return;
    }

    if (this.mode !== 'playing') return;

    this.elapsed += s;

    if (this.playKind === 'timetrial') {
      this.timeLeft -= s;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.mode = 'timeresult';
        const isRecord = this.earned > this.progress.bestTimeTrial;
        if (isRecord) this.progress.bestTimeTrial = this.earned;
        this.progress.shells += Math.floor(this.earned / 25);
        this._saveProgress();
        this.cb.onTimeResult({ earned: this.earned, best: this.progress.bestTimeTrial, isRecord });
        return;
      }
    }

    // Alien wave timer
    if (this.aliens.length === 0 && !this.portal && this.stage.alienInterval < 9999) {
      this.alienTimer -= s;
      if (this.alienTimer <= 0) {
        const pool = this.stage.aliens;
        const type = pool[this.alienWave % pool.length];
        this.alienWave++;
        this.alienTimer = Math.max(30, this.stage.alienInterval - this.alienWave * 2);
        this.portal = {
          x: 180 + Math.random() * (WORLD_W - 360),
          y: 120 + Math.random() * (WORLD_H - 260),
          type,
          t: 2.6,
        };
        this.sound.play('siren');
        this.sound.playBGM('alien');
        this.cb.onWarning(`⚠ 警告！「${ALIENS[type].name}」即將現身！${ALIENS[type].feedToKill ? '（請餵食撐爆牠！）' : '（點擊射擊擊退！）'}`);
      }
    }
    if (this.portal) {
      this.portal.t -= s;
      if (Math.random() < 0.35) this.spawnBurst(this.portal.x, this.portal.y, '#c77dff', 2);
      if (this.portal.t <= 0) {
        const def = ALIENS[this.portal.type];
        this.aliens.push({
          ...def,
          type: this.portal.type,
          maxHp: def.hp,
          x: this.portal.x, y: this.portal.y,
          vx: 0, vy: 0, flip: 1, hitFlash: 0,
          shootCd: 3.2, spawnCd: 5.5, phase: Math.random() * 6,
        });
        this.spawnBurst(this.portal.x, this.portal.y, '#7dff6b', 20);
        this.shake = 0.2;
        this.portal = null;
      }
    }

    this._updateFoods(s);
    this._updateFish(s, false);
    this._updatePets(s);
    this._updateAliens(s);
    this._updateCoins(s);
    this._updateFX(s);

    // Check Game Over (0 alive fish and can't afford $100 guppy and no Prego)
    const aliveFish = this.fish.filter((f) => !f.dead).length;
    const hasPrego = this.pets.some((p) => p.id === 'prego');
    if (aliveFish === 0 && !hasPrego && this.money < 100 && this.coins.length === 0 && this.playKind !== 'zen') {
      this.mode = 'gameover';
      this.sound.play('die');
      this.cb.onGameOver();
    }

    if (Math.floor(this.elapsed * 4) !== Math.floor((this.elapsed - s) * 4)) {
      this.cb.onSyncHUD(false);
    }
  }

  _updateFoods(s) {
    for (let i = this.foods.length - 1; i >= 0; i--) {
      const fd = this.foods[i];
      fd.y += fd.vy * s;
      fd.x += Math.sin(this.time * 3 + fd.phase) * 8 * s;
      if (fd.y >= FLOOR_Y) {
        this.foods.splice(i, 1);
      }
    }
  }

  _updateFish(s, isDemo) {
    const gumbo = this.pets.find((p) => p.id === 'gumbo' && (this.aliens.length > 0 || this.portal));
    for (let i = this.fish.length - 1; i >= 0; i--) {
      const f = this.fish[i];
      if (f.chomp > 0) f.chomp -= s;
      if (f.dead) {
        f.y += 32 * s;
        f.deadAlpha -= s * 0.45;
        if (f.y > FLOOR_Y + 12 || f.deadAlpha <= 0) this.fish.splice(i, 1);
        continue;
      }
      f.aliveTime += s;

      // Hunger (slow & forgiving in zen/demo)
      if (!isDemo) {
        const drain = this.playKind === 'zen' ? 1.0 : (f.type === 'guppy' ? 2.4 : f.type === 'carnivore' ? 2.6 : 2.1);
        f.hunger -= drain * s;
        f.hungry = f.hunger < 45;
        if (f.hunger <= 0 && this.playKind !== 'zen') {
          f.dead = true;
          this.sound.play('die');
          this.spawnBurst(f.x, f.y, '#9be8ff', 6);
          continue;
        }
      }

      // Target selection
      let target = null;
      let speed = f.hungry ? 132 : 58;
      if (f.type === 'ultravore') speed = f.hungry ? 110 : 48;

      const starPotions = (!isDemo && f.type === 'guppy' && f.stage >= 2 && !f.isStar)
        ? this.foods.filter((fd) => fd.kind === 'star_potion')
        : [];
      if (starPotions.length > 0) {
        target = this._nearest(f, starPotions);
        speed = 138;
      } else if (!isDemo && gumbo && f.type === 'guppy' && !f.hungry) {
        target = gumbo;
        speed = 115;
      } else if (!isDemo && ((f.type === 'guppy' || f.type === 'breeder') ? f.hunger < 85 : f.hunger < 76)) {
        if (f.type === 'guppy' || f.type === 'breeder') {
          target = this._nearest(f, this.foods.filter((fd) => fd.kind !== 'star_potion'));
        } else if (f.type === 'carnivore' || f.type === 'cruncher') {
          const babies = this.fish.filter((o) => !o.dead && o.type === 'guppy' && o.stage === 0);
          target = this._nearest(f, babies);
          if (!target && f.hunger < 30) {
            // Also eat medium guppy only when desperate
            target = this._nearest(f, this.fish.filter((o) => !o.dead && o.type === 'guppy' && o.stage === 1));
          }
        } else if (f.type === 'starcatcher') {
          target = this._nearest(f, this.coins.filter((c) => c.type === 'star'));
          if (!target) target = this._nearest(f, this.foods.filter((fd) => fd.kind === 'food'));
        } else if (f.type === 'beetlemuncher') {
          target = this._nearest(f, this.coins.filter((c) => c.type === 'beetle'));
          if (!target) target = this._nearest(f, this.foods.filter((fd) => fd.kind === 'food'));
        } else if (f.type === 'ultravore') {
          target = this._nearest(f, this.fish.filter((o) => !o.dead && (o.type === 'carnivore' || o.type === 'cruncher')));
          if (!target && f.hunger < 30) {
            target = this._nearest(f, this.fish.filter((o) => !o.dead && o.type === 'guppy' && o.stage >= 2));
          }
        }
      }

      if (target) {
        const dx = target.x - f.x;
        const dy = (f.type === 'starcatcher' ? FLOOR_Y - 18 : target.y) - f.y;
        const d = Math.hypot(dx, dy) || 1;
        f.vx += ((dx / d) * speed - f.vx) * Math.min(1, s * 6);
        f.vy += ((dy / d) * speed - f.vy) * Math.min(1, s * 6);

        // Eating check
        if (target !== gumbo && Math.hypot(target.x - f.x, target.y - f.y) < (f.type === 'ultravore' ? 42 : 24)) {
          f.chomp = 0.22;
          this.sound.play('eat');
          if (this.foods.includes(target)) {
            this.foods.splice(this.foods.indexOf(target), 1);
            if (target.kind === 'star_potion' && f.type === 'guppy' && f.stage >= 2) {
              f.isStar = true;
              this.sound.play('king');
              this.spawnBurst(f.x, f.y, '#ff70d9', 16);
              f.hunger = 100;
            } else {
              f.hunger = Math.min(100, f.hunger + FOOD_NUTRITION[target.lv || 1]);
              f.eaten += target.lv || 1;
              if (f.type === 'guppy' && f.stage === 0 && f.eaten >= 3) {
                f.stage = 1; f.scale = 0.94; this.sound.play('grow'); this.spawnBurst(f.x, f.y, '#fff59d', 8);
              } else if (f.type === 'guppy' && f.stage === 1 && f.eaten >= 8) {
                f.stage = 2; f.scale = 1.24; this.sound.play('grow'); this.spawnBurst(f.x, f.y, '#ffe066', 12);
              }
            }
          } else if (this.coins.includes(target)) {
            this.coins.splice(this.coins.indexOf(target), 1);
            f.hunger = 100;
            if (f.type === 'starcatcher') this._dropCoin(f.x, f.y - 16, 'diamond', -80);
            if (f.type === 'beetlemuncher') this._dropCoin(f.x, f.y, 'big_pearl');
          } else if (this.fish.includes(target)) {
            const ti = this.fish.indexOf(target);
            if (ti < i) i--;
            this.fish.splice(ti, 1);
            f.hunger = 100;
            this.spawnBurst(target.x, target.y, '#ff9494', 10);
          }
        }
      } else {
        f.wanderTimer -= s;
        if (f.wanderTimer <= 0) {
          f.wanderTimer = 1.4 + Math.random() * 2.4;
          const ang = Math.random() * Math.PI * 2;
          f.tvx = Math.cos(ang) * speed;
          f.tvy = Math.sin(ang) * speed * 0.48;
        }
        f.vx += ((f.tvx ?? 35) - f.vx) * s * 2;
        f.vy += ((f.tvy ?? 0) - f.vy) * s * 2;
      }

      f.x += f.vx * s;
      f.y += f.vy * s;

      // Keep inside tank bounds
      const minY = f.type === 'starcatcher' ? FLOOR_Y - 22 : CEIL_Y + 18;
      const maxY = f.type === 'starcatcher' ? FLOOR_Y - 14 : FLOOR_Y - 18;
      if (f.x < 34) { f.x = 34; f.vx = Math.abs(f.vx); f.tvx = Math.abs(f.tvx || 35); }
      if (f.x > WORLD_W - 34) { f.x = WORLD_W - 34; f.vx = -Math.abs(f.vx); f.tvx = -Math.abs(f.tvx || 35); }
      if (f.y < minY) { f.y = minY; f.vy = Math.abs(f.vy); }
      if (f.y > maxY) { f.y = maxY; f.vy = -Math.abs(f.vy); }

      // Smooth turn flip!
      if (Math.abs(f.vx) > 6) {
        const want = f.vx >= 0 ? 1 : -1;
        f.flip += (want - f.flip) * Math.min(1, s * 12);
      }

      if (isDemo) continue;

      // King Guppy evolution after surviving happily as Large Guppy!
      if (f.type === 'guppy' && f.stage === 2 && !f.isStar && f.aliveTime >= 62 && f.hunger > 45) {
        f.stage = 3; f.scale = 1.42;
        this.sound.play('king');
        this.spawnBurst(f.x, f.y, '#70f3ff', 22);
        this.cb.onToast('👑 你的大孔雀魚進化成「國王魚」了！（產出 $200 鑽石）');
      }

      // Coin / Drop production
      f.coinTimer -= s;
      if (f.coinTimer <= 0 && !f.hungry) {
        if (f.type === 'guppy') {
          if (f.isStar) { this._dropCoin(f.x, f.y + 8, 'star'); f.coinTimer = 8.5; }
          else if (f.stage === 1) { this._dropCoin(f.x, f.y + 8, 'silver'); f.coinTimer = 7.2; }
          else if (f.stage === 2) { this._dropCoin(f.x, f.y + 8, 'gold'); f.coinTimer = 7.0; }
          else if (f.stage === 3) { this._dropCoin(f.x, f.y + 8, 'diamond'); f.coinTimer = 9.0; }
          else f.coinTimer = 4;
        } else if (f.type === 'carnivore') { this._dropCoin(f.x, f.y + 10, 'diamond'); f.coinTimer = 10.5; }
        else if (f.type === 'cruncher') { this._dropCoin(f.x, f.y - 12, 'beetle'); f.coinTimer = 9.5; }
        else if (f.type === 'beetlemuncher') { this._dropCoin(f.x, f.y + 10, 'big_pearl'); f.coinTimer = 11.5; }
        else if (f.type === 'ultravore') { this._dropCoin(f.x, f.y + 14, 'chest'); f.coinTimer = 15.0; }
        else if (f.type === 'breeder') f.coinTimer = 99;
      }

      // Breeder births baby Guppies!
      if (f.type === 'breeder' && !f.hungry) {
        f.birthTimer -= s;
        if (f.birthTimer <= 0) {
          f.birthTimer = 13.5;
          if (this.fish.length < 48) {
            this._spawnFish('guppy', f.x, f.y + 12, 0);
            this.sound.play('birth');
            this.spawnBurst(f.x, f.y + 12, '#ffb8e6', 8);
          }
        }
      }
    }
  }

  _updatePets(s) {
    const danger = this.aliens.length > 0 || !!this.portal;
    for (const p of this.pets) {
      if (p.id === 'stinky') {
        p.hiding = danger;
        if (!danger) {
          const target = this._nearest(p, this.coins.filter((c) => c.type !== 'star' && c.type !== 'beetle'));
          if (target) {
            const dx = target.x - p.x;
            p.vx = Math.sign(dx) * Math.min(82, Math.abs(dx) * 4);
            if (Math.hypot(target.x - p.x, target.y - p.y) < 32) {
              this.coins.splice(this.coins.indexOf(target), 1);
              this._collectValue(target.x, target.y, target.type);
            }
          } else {
            p.timer -= s;
            if (p.timer <= 0) { p.timer = 2 + Math.random() * 2; p.vx = (Math.random() - 0.5) * 35; }
          }
          p.x = clamp(p.x + p.vx * s, 36, WORLD_W - 36);
          if (Math.abs(p.vx) > 4) p.flip = p.vx >= 0 ? 1 : -1;
        }
      } else if (p.id === 'niko') {
        if (p.hasPearl) {
          p.openAmt = Math.min(1, p.openAmt + s * 3);
          p.pearlExpire -= s;
          if (p.pearlExpire <= 0) { p.hasPearl = false; p.timer = 14; }
        } else {
          p.openAmt = Math.max(0, p.openAmt - s * 3);
          p.timer -= s;
          if (p.timer <= 0) {
            p.hasPearl = true;
            p.pearlExpire = 12;
            this.sound.play('birth');
          }
        }
      } else if (p.id === 'itchy') {
        p.attackCd = Math.max(0, p.attackCd - s);
        const foe = this._nearest(p, this.aliens.filter((a) => !a.feedToKill));
        if (foe) {
          const dx = foe.x - p.x, dy = foe.y - p.y, d = Math.hypot(dx, dy) || 1;
          p.vx += ((dx / d) * 210 - p.vx) * s * 6;
          p.vy += ((dy / d) * 210 - p.vy) * s * 6;
          if (d < foe.radius + 16 && p.attackCd <= 0) {
            p.attackCd = 0.55;
            foe.hp -= 1.8;
            foe.hitFlash = 0.08;
            this.spawnBurst(foe.x, foe.y, '#5ce1ff', 6);
            p.vx = -(dx / d) * 140;
            if (foe.hp <= 0) this._killAlien(this.aliens.indexOf(foe));
          }
        } else {
          p.timer -= s;
          if (p.timer <= 0) { p.timer = 2; p.vx = (Math.random() - 0.5) * 90; p.vy = (Math.random() - 0.5) * 40; }
        }
        this._moveFloatPet(p, s);
      } else if (p.id === 'prego') {
        p.timer -= s;
        if (p.timer <= 0) {
          p.timer = 14.5;
          if (this.fish.length < 48) {
            this._spawnFish('guppy', p.x, p.y + 10, 0);
            this.sound.play('birth');
            this.spawnBurst(p.x, p.y + 10, '#ffd6a5', 8);
          }
        }
        this._wanderPet(p, s, 45);
      } else if (p.id === 'zorf') {
        p.timer -= s;
        if (p.timer <= 0) {
          p.timer = 3.8;
          const hungry = this.fish.find((f) => !f.dead && (f.type === 'guppy' || f.type === 'breeder') && f.hunger < 65);
          if (hungry) {
            this.foods.push({ x: p.x + p.flip * 16, y: p.y - 6, kind: 'food', lv: 2, vy: 36, phase: Math.random() * 6 });
            this.sound.play('drop');
          }
        }
        this._wanderPet(p, s, 50);
      } else if (p.id === 'clyde') {
        const target = this._nearest(p, this.coins.filter((c) => c.type !== 'star' && c.type !== 'beetle'));
        if (target) {
          const dx = target.x - p.x, dy = target.y - p.y, d = Math.hypot(dx, dy) || 1;
          p.vx += ((dx / d) * 105 - p.vx) * s * 4;
          p.vy += ((dy / d) * 105 - p.vy) * s * 4;
          if (d < 28) {
            this.coins.splice(this.coins.indexOf(target), 1);
            this._collectValue(target.x, target.y, target.type);
          }
          this._moveFloatPet(p, s);
        } else {
          this._wanderPet(p, s, 38);
        }
      } else if (p.id === 'vert') {
        p.timer -= s;
        if (p.timer <= 0) {
          p.timer = 6.2;
          this._dropCoin(p.x, p.y + 8, 'gold');
        }
        this._wanderPet(p, s, 48);
      } else if (p.id === 'gumbo') {
        p.glowing = danger;
        if (danger && this.aliens[0]) {
          // Swim opposite corner from nearest alien to protect guppies!
          const safeX = this.aliens[0].x > WORLD_W / 2 ? 120 : WORLD_W - 120;
          const safeY = this.aliens[0].y > WORLD_H / 2 ? 110 : WORLD_H - 120;
          p.vx += (safeX - p.x) * s * 1.4;
          p.vy += (safeY - p.y) * s * 1.4;
          p.vx = clamp(p.vx, -120, 120); p.vy = clamp(p.vy, -120, 120);
          this._moveFloatPet(p, s);
        } else {
          this._wanderPet(p, s, 50);
        }
      }
    }
  }

  _wanderPet(p, s, spd) {
    p.wt = (p.wt || 0) - s;
    if (p.wt <= 0) {
      p.wt = 1.6 + Math.random() * 2;
      const a = Math.random() * Math.PI * 2;
      p.tvx = Math.cos(a) * spd; p.tvy = Math.sin(a) * spd * 0.55;
    }
    p.vx += ((p.tvx ?? spd) - p.vx) * s * 2;
    p.vy += ((p.tvy ?? 0) - p.vy) * s * 2;
    this._moveFloatPet(p, s);
  }

  _moveFloatPet(p, s) {
    p.x += p.vx * s; p.y += p.vy * s;
    if (p.x < 40) { p.x = 40; p.vx = Math.abs(p.vx); }
    if (p.x > WORLD_W - 40) { p.x = WORLD_W - 40; p.vx = -Math.abs(p.vx); }
    if (p.y < CEIL_Y + 24) { p.y = CEIL_Y + 24; p.vy = Math.abs(p.vy); }
    if (p.y > FLOOR_Y - 26) { p.y = FLOOR_Y - 26; p.vy = -Math.abs(p.vy); }
    if (Math.abs(p.vx) > 6) p.flip += ((p.vx >= 0 ? 1 : -1) - p.flip) * Math.min(1, s * 10);
  }

  _updateAliens(s) {
    for (let i = this.aliens.length - 1; i >= 0; i--) {
      const a = this.aliens[i];
      if (a.hitFlash > 0) a.hitFlash -= s;
      const prey = a.feedToKill
        ? (this._nearest(a, this.foods) || this._nearest(a, this.fish.filter((f) => !f.dead)))
        : this._nearest(a, this.fish.filter((f) => !f.dead));

      if (prey) {
        const dx = prey.x - a.x, dy = prey.y - a.y, d = Math.hypot(dx, dy) || 1;
        a.vx += ((dx / d) * a.speed - a.vx) * s * 2.4;
        a.vy += ((dy / d) * a.speed - a.vy) * s * 2.4;
        const bloat = a.feedToKill ? 1 + (1 - a.hp / a.maxHp) * 0.62 : 1;
        if (d < a.radius * bloat * 0.85) {
          if (this.foods.includes(prey)) {
            this.foods.splice(this.foods.indexOf(prey), 1);
            this.sound.play('eat');
            a.hp -= (prey.lv || 1) * 1.4;
            a.hitFlash = 0.08;
            if (a.hp <= 0) { this._killAlien(i); continue; }
          } else if (this.fish.includes(prey)) {
            this.fish.splice(this.fish.indexOf(prey), 1);
            this.sound.play('eat');
            this.spawnBurst(prey.x, prey.y, '#ff595e', 14);
            this.shake = 0.14;
            if (a.feedToKill) {
              a.hp -= 2.5;
              if (a.hp <= 0) { this._killAlien(i); continue; }
            }
          }
        }
      }
      a.x = clamp(a.x + a.vx * s, 46, WORLD_W - 46);
      a.y = clamp(a.y + a.vy * s, CEIL_Y + 34, FLOOR_Y - 34);
      if (Math.abs(a.vx) > 6) a.flip = a.vx >= 0 ? 1 : -1;

      if (a.shoots) {
        a.shootCd -= s;
        if (a.shootCd <= 0 && prey) {
          a.shootCd = 3.0;
          this.missiles.push({ x: a.x, y: a.y + 18, vx: 0, vy: 50, target: prey });
        }
      }
      if (a.spawns) {
        a.spawnCd -= s;
        if (a.spawnCd <= 0 && this.aliens.length < 3) {
          a.spawnCd = 6.5;
          const def = ALIENS.sylvester;
          this.aliens.push({ ...def, type: 'sylvester', hp: 5, maxHp: 5, radius: 28, x: a.x + 30, y: a.y, vx: 40, vy: 0, flip: 1, hitFlash: 0, phase: Math.random() * 6 });
        }
      }
    }

    // Homing missiles
    for (let i = this.missiles.length - 1; i >= 0; i--) {
      const m = this.missiles[i];
      const prey = this._nearest(m, this.fish.filter((f) => !f.dead));
      if (prey) {
        const dx = prey.x - m.x, dy = prey.y - m.y, d = Math.hypot(dx, dy) || 1;
        m.vx += ((dx / d) * 105 - m.vx) * s * 3.5;
        m.vy += ((dy / d) * 105 - m.vy) * s * 3.5;
        if (d < 20) {
          this.fish.splice(this.fish.indexOf(prey), 1);
          this.spawnBurst(prey.x, prey.y, '#ff595e', 14);
          this.missiles.splice(i, 1);
          continue;
        }
      }
      m.x += m.vx * s; m.y += m.vy * s;
      if (m.x < -20 || m.x > WORLD_W + 20 || m.y < -20 || m.y > WORLD_H + 20) this.missiles.splice(i, 1);
    }
  }

  _updateCoins(s) {
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      c.y += c.vy * s;
      if (c.type !== 'beetle' && c.vy < 32) c.vy = Math.min(32, c.vy + 120 * s);
      if (c.type === 'beetle') {
        if (c.y < CEIL_Y) this.coins.splice(i, 1);
        continue;
      }
      if (c.y >= FLOOR_Y - 6) {
        c.y = FLOOR_Y - 6;
        c.floorTime += s;
        if (c.floorTime > 2.2) c.fadeAlpha = 0.45 + Math.sin(this.time * 18) * 0.45;
        if (c.floorTime >= 4.0) this.coins.splice(i, 1);
      }
    }
    for (let i = this.flyingCoins.length - 1; i >= 0; i--) {
      const fc = this.flyingCoins[i];
      fc.t += s;
      fc.x += (WORLD_W - 90 - fc.x) * s * 10;
      fc.y += (8 - fc.y) * s * 10;
      if (fc.t >= fc.dur) this.flyingCoins.splice(i, 1);
    }
  }

  _updateFX(s) {
    for (let i = this.lasers.length - 1; i >= 0; i--) { this.lasers[i].t -= s; if (this.lasers[i].t <= 0) this.lasers.splice(i, 1); }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.r += 68 * s; r.a -= 2.2 * s;
      if (r.a <= 0) this.ripples.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * s; p.y += p.vy * s; p.vx *= 0.94; p.vy *= 0.94; p.t -= s;
      if (p.t <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.y -= 36 * s; f.t -= s;
      if (f.t <= 0) this.floats.splice(i, 1);
    }
  }

  _nearest(ent, list) {
    let best = null, bd = Infinity;
    for (const o of list) {
      const d = Math.hypot(o.x - ent.x, o.y - ent.y);
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake * 28, (Math.random() - 0.5) * this.shake * 28);
    }

    // 1. Lush painted aquarium backdrop (or gradient fallback while loading)
    const tank = TANKS[this.tankId - 1] || TANKS[0];
    const bg = this.bgs[this.tankId];
    if (bg && bg.complete && bg.naturalWidth > 0) {
      ctx.drawImage(bg, -6, -6, WORLD_W + 12, WORLD_H + 12);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, WORLD_H);
      g.addColorStop(0, '#2ec4e6'); g.addColorStop(0.75, '#0b5d8c'); g.addColorStop(1, '#062c47');
      ctx.fillStyle = g; ctx.fillRect(-6, -6, WORLD_W + 12, WORLD_H + 12);
    }
    ctx.fillStyle = tank.tint;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // 2. Animated diagonal sunlit caustic rays
    ctx.save();
    ctx.fillStyle = tank.rayColor;
    for (let i = 0; i < 5; i++) {
      const rx = 120 + i * 210 + Math.sin(this.time * 0.6 + i) * 35;
      ctx.beginPath();
      ctx.moveTo(rx - 40, 0); ctx.lineTo(rx + 45, 0);
      ctx.lineTo(rx - 60, WORLD_H); ctx.lineTo(rx - 175, WORLD_H);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // 3. Gently swaying translucent seaweed along left & right edges
    for (const sw of this.seaweeds) {
      ctx.strokeStyle = sw.col;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sw.x, WORLD_H);
      const sway = Math.sin(this.time * 1.8 + sw.p) * 14;
      ctx.quadraticCurveTo(sw.x + sway, WORLD_H - sw.h * 0.5, sw.x - sway * 0.6, WORLD_H - sw.h);
      ctx.stroke();
    }

    // 4. Water surface shimmer line
    ctx.strokeStyle = 'rgba(220, 252, 255, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= WORLD_W; x += 24) {
      const y = 10 + Math.sin(this.time * 3 + x * 0.04) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // 5. Rising bubbles
    for (const b of this.bubbles) {
      ctx.strokeStyle = 'rgba(220, 250, 255, 0.55)';
      ctx.fillStyle = 'rgba(200, 245, 255, 0.16)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.28, 0, Math.PI * 2); ctx.fill();
    }

    // 6. Alien warp portal!
    if (this.portal) {
      const pt = this.portal;
      const r = 46 + Math.sin(this.time * 18) * 10;
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(this.time * 5);
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, r);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#ff4d6d'); g.addColorStop(0.7, '#9d4edd'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 7. Entities
    for (const fd of this.foods) drawFood(ctx, fd, this.time);
    for (const p of this.pets) {
      ctx.save(); ctx.translate(p.x, p.y);
      drawPet(ctx, p.id, this.time, { flip: p.flip, hiding: p.hiding, hasPearl: p.hasPearl, openAmt: p.openAmt, angry: this.aliens.length > 0, glowing: p.glowing });
      ctx.restore();
    }
    for (const f of this.fish) drawFish(ctx, f, this.time);
    for (const c of this.coins) drawCoin(ctx, c, this.time);
    for (const a of this.aliens) drawAlien(ctx, a, this.time);

    // Homing missiles
    for (const m of this.missiles) {
      ctx.save(); ctx.translate(m.x, m.y);
      ctx.rotate(Math.atan2(m.vy, m.vx));
      ctx.fillStyle = '#ff385c'; ctx.strokeStyle = '#33040e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe047'; ctx.beginPath(); ctx.arc(-11, 0, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Flying collected coins
    for (const fc of this.flyingCoins) drawCoin(ctx, fc, this.time);

    // Laser bolts (burst from bottom corners to clicked point!)
    for (const l of this.lasers) {
      ctx.save();
      ctx.globalAlpha = l.t / 0.12;
      ctx.strokeStyle = l.col;
      ctx.lineWidth = l.w;
      ctx.shadowColor = l.col; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.moveTo(l.x, WORLD_H); ctx.lineTo(l.x, l.y); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(l.x, l.y, 10 + this.laserLv, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Ripples, particles, floating gain texts
    for (const r of this.ripples) {
      ctx.strokeStyle = `rgba(220, 250, 255, ${r.a.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.48, 0, 0, Math.PI * 2); ctx.stroke();
    }
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.t * 2);
      ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.font = '900 17px "Fredoka", "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    for (const f of this.floats) {
      ctx.globalAlpha = Math.min(1, f.t * 1.5);
      ctx.fillStyle = '#071c30';
      ctx.fillText(f.text, f.x + 1.5, f.y + 1.5);
      ctx.fillStyle = f.col;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';

    // Subtle red vignette during alien invasion
    if (this.aliens.length > 0 || this.portal) {
      const a = 0.08 + Math.sin(this.time * 7) * 0.05;
      ctx.fillStyle = `rgba(220, 24, 42, ${a.toFixed(3)})`;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    ctx.restore();
  }
}
