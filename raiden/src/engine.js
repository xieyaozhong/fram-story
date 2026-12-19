// Raiden Arcade Tribute Engine — 3 Iconic Weapons (Vulcan / Laser / Plasma),
// 2 Sub-Missiles (Nuclear / Homing), Screen-Clearing Nuclear Bomb, 4 Stages & Bosses!

export const W = 360;
export const H = 480;

const HI_SCORE_KEY = 'raiden90_hiscore_v1';
const WEAPON_CYCLE = ['vulcan', 'laser', 'plasma'];

export const STAGES = [
  { id: 0, code: 'STAGE 1', name: '翠綠草原防線', bgm: 'stage1', bossName: '雙足重裝步行機甲', bossHp: 420 },
  { id: 1, code: 'STAGE 2', name: '碧藍海岸要塞', bgm: 'stage2', bossName: '雙體空中堡壘戰艦', bossHp: 560 },
  { id: 2, code: 'STAGE 3', name: '黃昏工業基地', bgm: 'stage3', bossName: '六核心重裝要塞',   bossHp: 700 },
  { id: 3, code: 'STAGE 4', name: '軌道宇宙戰艦', bgm: 'stage2', bossName: '終極赤紅核心母艦', bossHp: 880 },
];

// Draw widths (logical px) for the pre-rendered metallic PNG sprites; height follows the image aspect.
const ENEMY_DRAW = { scout: 30, supply: 50, gunship: 54, bomber: 96, tank: 30, bunker: 38, frigate: 27 };
const BOSS_DRAW = [164, 170, 156, 176];
// Reactor core position (normalized within each boss image) + glow tint
const BOSS_CORE = [[0.5, 0.40, '#ff8a1c'], [0.495, 0.42, '#38d8ff'], [0.5, 0.5, '#ffc21c'], [0.505, 0.37, '#c06cff']];

function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

export class RaidenGame {
  constructor(canvas, sprites, audio, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    if (this.ctx) {
      this.ctx.imageSmoothingEnabled = true;
      this.ctx.imageSmoothingQuality = 'high';
    }
    this._glowCache = new Map();
    this._cloudTex = null;
    this.sprites = sprites;
    this.audio = audio;
    this.cb = callbacks;

    this.mode = 'title'; // title, playing, paused, stage_clear, gameover, victory
    this.time = 0;
    this.autoFire = true;

    this.score = 0;
    this.hiScore = this._loadHiScore();
    this.nextExtend = 50000;
    this.medals = 0;
    this.stageIdx = 0;
    this.loopNum = 1;

    this.scrollY = 0;
    this.spaceScrollY = 0;
    this.stageTime = 0;
    this.waveCursor = 0;
    this.stageScript = [];
    this.warningTimer = 0;
    this.clearTimer = 0;
    this.clearSummary = null;
    this.shakeTimer = 0;
    this.flashAlpha = 0;

    this.input = { left: false, right: false, up: false, down: false, fire: false };
    this.pointerTarget = null; // { x, y } when dragging with mouse/touch

    this.player = null;
    this.pBullets = [];
    this.plasmaBeams = []; // visual lightning arcs rendered each frame!
    this.eBullets = [];
    this.enemies = [];
    this.boss = null;
    this.pickups = [];
    this.bombs = []; // active nuclear bomb warheads & shockwaves
    this.explosions = [];
    this.particles = [];
    this.craters = [];
    this.floats = [];
    this.smokes = [];  // drifting smoke puffs, missile trails & mushroom-cloud billows
    this.flares = [];  // additive hit sparks / impact star flares
    this.clouds = Array.from({ length: 5 }, (_, i) => ({
      x: Math.random() * W,
      y: (i / 5) * (H + 160) - 80,
      spd: 84 + Math.random() * 30,
      variant: i % 3,
      scale: 0.9 + Math.random() * 0.7,
    }));
    this.stars = Array.from({ length: 65 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      spd: 28 + Math.random() * 90,
      sz: Math.random() < 0.3 ? 2 : 1,
      col: ['#ffffff', '#a6e4ff', '#ffe299'][Math.floor(Math.random() * 3)],
    }));

    this._initStage(0, true);
  }

  _loadHiScore() {
    try {
      const v = parseInt(localStorage.getItem(HI_SCORE_KEY) || '0', 10);
      return Number.isFinite(v) && v > 0 ? v : 0;
    } catch { return 0; }
  }

  _saveHiScore() {
    if (this.score > this.hiScore) {
      this.hiScore = this.score;
      try { localStorage.setItem(HI_SCORE_KEY, String(this.hiScore)); } catch {}
      this.cb.onHiScore?.(this.hiScore);
    }
  }

  addScore(pts, fxX = null, fxY = null, col = '#ffffff') {
    this.score += pts;
    this._saveHiScore();
    if (this.score >= this.nextExtend) {
      this.nextExtend += 100000;
      if (this.player) {
        this.player.lives = Math.min(9, this.player.lives + 1);
        this.audio.sfx('1up');
        this.floats.push({ x: this.player.x, y: this.player.y - 22, text: '1-UP!!', color: '#7eff9e', t: 1.2 });
      }
    }
    if (fxX !== null) {
      this.floats.push({ x: fxX, y: fxY, text: String(pts), color: col, t: 0.72 });
    }
  }

  startMission(stageIdx = 0) {
    this.score = 0;
    this.medals = 0;
    this.nextExtend = 50000;
    this.loopNum = 1;
    this.stageIdx = clamp(stageIdx, 0, STAGES.length - 1);
    this.player = {
      x: W / 2,
      y: H - 68,
      bank: 0, // -2..+2
      lives: 3,
      bombs: 3,
      weapon: 'vulcan', // vulcan | laser | plasma
      weaponLv: 1,      // 1..8
      subWeapon: null,  // null | nuclear | homing
      subLv: 0,         // 0..4
      fireCd: 0,
      subCd: 0,
      plasmaTickCd: 0,
      invuln: 2.2,
      respawnTimer: 0,
      alive: true,
    };
    this._initStage(this.stageIdx, false);
    this.mode = 'playing';
    this.audio.setPaused(false);
    this.audio.playBGM(STAGES[this.stageIdx].bgm);
    this.cb.onModeChange?.('playing');
  }

  restartStage() {
    if (!this.player) { this.startMission(this.stageIdx); return; }
    this.player.x = W / 2;
    this.player.y = H - 68;
    this.player.alive = true;
    this.player.lives = Math.max(3, this.player.lives);
    this.player.bombs = Math.max(3, this.player.bombs);
    this.player.invuln = 2.2;
    this._initStage(this.stageIdx, false);
    this.mode = 'playing';
    this.audio.setPaused(false);
    this.audio.playBGM(STAGES[this.stageIdx].bgm);
    this.cb.onModeChange?.('playing');
  }

  goTitle() {
    this.audio.stopBGM();
    this.mode = 'title';
    this.pointerTarget = null;
    this._initStage(0, true);
    this.cb.onModeChange?.('title');
  }

  togglePause() {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.audio.setPaused(true);
      this.cb.onModeChange?.('paused');
    } else if (this.mode === 'paused') {
      this.mode = 'playing';
      this.audio.setPaused(false);
      this.cb.onModeChange?.('playing');
    }
  }

  toggleAutoFire() {
    this.autoFire = !this.autoFire;
    return this.autoFire;
  }

  _initStage(idx, isPreview = false) {
    this.stageIdx = idx;
    this.stageTime = 0;
    this.waveCursor = 0;
    this.warningTimer = 0;
    this.clearTimer = 0;
    this.clearSummary = null;
    this.pBullets = [];
    this.plasmaBeams = [];
    this.eBullets = [];
    this.enemies = [];
    this.boss = null;
    this.pickups = [];
    this.bombs = [];
    this.explosions = [];
    this.particles = [];
    this.craters = [];
    this.floats = [];
    this.smokes = [];
    this.flares = [];
    this.stageScript = this._buildStageScript(idx);
    if (!isPreview) {
      const st = STAGES[idx];
      this.cb.onStageChange?.(`${st.code} · ${st.name}`);
      this.floats.push({ x: W / 2, y: H * 0.42, text: `${st.code} ${st.name}`, color: '#ffe478', t: 2.0 });
    }
  }

  _buildStageScript(idx) {
    // Rich 34-second arcade wave choreography -> Boss Warning -> Boss Fight!
    const groundKind = idx === 1 ? 'frigate' : (idx === 3 ? 'bunker' : 'tank');
    return [
      { t: 0.8,  fn: () => this._spawnScoutWave('red', 5, 'left') },
      { t: 3.0,  fn: () => this._spawnGroundUnit(groundKind, 84) },
      { t: 3.4,  fn: () => this._spawnSupply('weapon', 110) },
      { t: 5.2,  fn: () => this._spawnScoutWave('blue', 5, 'right') },
      { t: 7.4,  fn: () => { this._spawnGroundUnit('bunker', 265); this._spawnGunship(180); } },
      { t: 9.8,  fn: () => this._spawnSupply('missile', 250) },
      { t: 11.4, fn: () => { this._spawnScoutWave('gold', 6, 'v'); this._spawnGroundUnit(groundKind, 140); } },
      { t: 14.2, fn: () => { this._spawnGunship(95); this._spawnGunship(265); } },
      { t: 16.5, fn: () => this._spawnSupply('weapon', 180) },
      // Mid-boss heavy airborne bomber!
      { t: 18.2, fn: () => this._spawnBomber(180) },
      { t: 21.5, fn: () => { this._spawnGroundUnit('bunker', 70); this._spawnGroundUnit('bunker', 290); } },
      { t: 23.4, fn: () => this._spawnSupply('bomb', 120) },
      { t: 25.0, fn: () => { this._spawnScoutWave('red', 6, 'left'); this._spawnScoutWave('blue', 6, 'right'); } },
      { t: 28.0, fn: () => { this._spawnGunship(120); this._spawnGunship(240); this._spawnGroundUnit(groundKind, 180); } },
      { t: 30.2, fn: () => this._spawnSupply('weapon', 235) },
      { t: 32.0, fn: () => this._spawnScoutWave('gold', 6, 'v') },
      // Boss arrival!
      { t: 35.0, fn: () => this._triggerBossWarning() },
    ];
  }

  _spawnScoutWave(variant, count, pattern) {
    for (let i = 0; i < count; i++) {
      let x = W / 2, vx = 0;
      if (pattern === 'left') { x = 42 + i * 24; vx = 26; }
      else if (pattern === 'right') { x = W - 42 - i * 24; vx = -26; }
      else { x = 60 + i * ((W - 120) / Math.max(1, count - 1)); vx = 0; }
      this.enemies.push({
        type: 'scout', variant,
        x, y: -22 - i * 24,
        w: 24, h: 24,
        vx, vy: 92 + this.stageIdx * 10,
        hp: 2 + Math.floor(this.stageIdx * 0.6), maxHp: 2,
        fireCd: 0.75 + i * 0.25,
        phase: i * 0.8,
        score: 200,
        ground: false,
        flash: 0,
      });
    }
  }

  _spawnSupply(dropKind, x) {
    this.enemies.push({
      type: 'supply',
      dropKind, // weapon | missile | bomb
      x: clamp(x, 44, W - 44), y: -26,
      w: 40, h: 32,
      vx: x < W / 2 ? 22 : -22, vy: 52,
      hp: 8 + this.stageIdx * 2, maxHp: 8 + this.stageIdx * 2,
      fireCd: 1.5,
      score: 800,
      ground: false,
      flash: 0,
    });
  }

  _spawnGunship(x) {
    const hp = 16 + this.stageIdx * 5;
    this.enemies.push({
      type: 'gunship',
      x, y: -32,
      w: 44, h: 40,
      vx: 0, vy: 46,
      hp, maxHp: hp,
      fireCd: 1.1,
      score: 1200,
      ground: false,
      flash: 0,
    });
  }

  _spawnBomber(x) {
    const hp = 68 + this.stageIdx * 22;
    this.enemies.push({
      type: 'bomber',
      x, y: -48,
      w: 78, h: 60,
      vx: 26, vy: 34,
      targetY: 96,
      hp, maxHp: hp,
      fireCd: 1.2,
      score: 4000,
      dropKind: 'weapon',
      ground: false,
      flash: 0,
    });
  }

  _spawnGroundUnit(kind, x) {
    const hp = kind === 'frigate' ? 28 + this.stageIdx * 8 : 10 + this.stageIdx * 3;
    this.enemies.push({
      type: kind, // tank | bunker | frigate
      x: clamp(x, 32, W - 32),
      y: kind === 'frigate' ? -50 : -22,
      w: kind === 'frigate' ? 24 : kind === 'bunker' ? 32 : 26,
      h: kind === 'frigate' ? 84 : kind === 'bunker' ? 32 : 32,
      vx: kind === 'tank' ? (x < W / 2 ? 14 : -14) : 0,
      vy: 42, // scrolls naturally with ground speed!
      hp, maxHp: hp,
      fireCd: 1.25,
      angle: Math.PI / 2,
      score: kind === 'frigate' ? 2200 : 600,
      dropMedal: true,
      ground: true,
      flash: 0,
    });
  }

  _triggerBossWarning() {
    this.warningTimer = 2.4;
    this.audio.sfx('warning');
    this.audio.playBGM('boss');
  }

  _spawnBoss() {
    const st = STAGES[this.stageIdx];
    const hp = Math.round(st.bossHp * (1 + (this.loopNum - 1) * 0.45));
    const sizes = [[136, 92], [150, 100], [140, 120], [156, 110]];
    const [bw, bh] = sizes[this.stageIdx] || sizes[0];
    this.boss = {
      stageIdx: this.stageIdx,
      name: st.bossName,
      x: W / 2,
      y: -bh / 2 - 30,
      targetY: 100,
      w: bw, h: bh,
      hp, maxHp: hp,
      vx: 46 + this.stageIdx * 8,
      fireCd: 1.1,
      patternIdx: 0,
      spiralAngle: 0,
      entering: true,
      dying: false,
      dieTimer: 0,
      flash: 0,
    };
  }

  // ===== NUCLEAR BOMB TRIGGER =====
  triggerBomb() {
    if (this.mode !== 'playing' || !this.player || !this.player.alive) return false;
    if (this.player.bombs <= 0 || this.bombs.length > 0) return false;
    this.player.bombs--;
    this.audio.sfx('bomb');
    this.bombs.push({
      x: this.player.x,
      y: this.player.y - 14,
      phase: 'fly',
      t: 0,
      r: 8,
      maxR: 185,
      dmgTick: 0,
    });
    return true;
  }

  // ===== MAIN UPDATE LOOP =====
  update(dt) {
    const step = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.04);
    this.time += step;

    // Scroll terrain continuously even behind Title Screen!
    const bgSpd = this.stageIdx === 3 ? 72 : 42;
    this.scrollY = (this.scrollY + bgSpd * step) % H;
    this.spaceScrollY = (this.spaceScrollY + bgSpd * 0.28 * step) % H;
    for (const s of this.stars) {
      s.y += s.spd * step;
      if (s.y > H) { s.y = -2; s.x = Math.random() * W; }
    }
    // High-altitude parallax cloud wisps (drift faster than the ground = depth illusion!)
    for (const c of this.clouds) {
      c.y += c.spd * step;
      if (c.y > H + 90) {
        c.y = -90 - Math.random() * 120;
        c.x = Math.random() * W;
        c.variant = Math.floor(Math.random() * 3);
        c.scale = 0.9 + Math.random() * 0.7;
      }
    }

    if (this.mode === 'title' || this.mode === 'paused' || this.mode === 'gameover' || this.mode === 'victory') {
      return;
    }

    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - step);
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - step * 2.4);

    if (this.mode === 'stage_clear') {
      this._updateParticles(step);
      this.clearTimer -= step;
      if (this.clearTimer <= 0) {
        if (this.stageIdx + 1 < STAGES.length) {
          this.stageIdx++;
          this._initStage(this.stageIdx, false);
          this.mode = 'playing';
          this.audio.playBGM(STAGES[this.stageIdx].bgm);
        } else {
          // Completed all 4 stages -> Victory / Loop 2 option!
          this.mode = 'victory';
          this.audio.stopBGM();
          this.cb.onEnd?.('victory', this.score, this.medals, this.loopNum);
        }
      }
      return;
    }

    // Advance stage wave script
    if (!this.boss && this.warningTimer <= 0) {
      this.stageTime += step;
      while (this.waveCursor < this.stageScript.length && this.stageTime >= this.stageScript[this.waveCursor].t) {
        this.stageScript[this.waveCursor].fn();
        this.waveCursor++;
      }
    }

    if (this.warningTimer > 0) {
      this.warningTimer -= step;
      if (this.warningTimer <= 0) {
        this._spawnBoss();
      }
    }

    // Scroll ground craters
    for (let i = this.craters.length - 1; i >= 0; i--) {
      this.craters[i].y += 42 * step;
      if (this.craters[i].y > H + 20) this.craters.splice(i, 1);
    }

    this._updatePlayer(step);
    this._updateBombs(step);
    this._updatePlayerBullets(step);
    this._updateEnemies(step);
    this._updateBoss(step);
    this._updateEnemyBullets(step);
    this._updatePickups(step);
    this._updateParticles(step);
  }

  _updatePlayer(step) {
    const p = this.player;
    this.plasmaBeams = [];

    if (!p.alive) {
      p.respawnTimer -= step;
      if (p.respawnTimer <= 0) {
        if (p.lives <= 0) {
          this.mode = 'gameover';
          this.audio.stopBGM();
          this.cb.onEnd?.('gameover', this.score, this.medals, this.loopNum);
          return;
        }
        p.alive = true;
        p.x = W / 2;
        p.y = H - 64;
        p.invuln = 2.6;
        p.bombs = Math.max(p.bombs, 3);
      }
      return;
    }

    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - step);
    if (p.muzzleT > 0) p.muzzleT = Math.max(0, p.muzzleT - step);

    // Keyboard + Direct Pointer Flight Steering
    let vx = 0, vy = 0;
    const spd = 215;
    if (this.pointerTarget) {
      const dx = this.pointerTarget.x - p.x;
      const dy = this.pointerTarget.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > 2) {
        const move = Math.min(d, 340 * step);
        vx = (dx / d) * (move / Math.max(step, 0.001));
        vy = (dy / d) * (move / Math.max(step, 0.001));
        p.x += (dx / d) * move;
        p.y += (dy / d) * move;
      }
    } else {
      let mx = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
      let my = (this.input.down ? 1 : 0) - (this.input.up ? 1 : 0);
      if (mx !== 0 && my !== 0) { mx *= 0.7071; my *= 0.7071; }
      vx = mx * spd;
      vy = my * spd;
      p.x += vx * step;
      p.y += vy * step;
    }

    p.x = clamp(p.x, 18, W - 18);
    p.y = clamp(p.y, 38, H - 26);

    // Smooth 5-step wing banking animation!
    const targetBank = vx < -80 ? -2 : vx < -15 ? -1 : vx > 80 ? 2 : vx > 15 ? 1 : 0;
    p.bank += (targetBank - p.bank) * Math.min(1, step * 18);

    // Primary & Sub-weapon firing
    const wantFire = this.autoFire || this.input.fire || !!this.pointerTarget;
    p.fireCd = Math.max(0, p.fireCd - step);
    p.subCd = Math.max(0, p.subCd - step);
    p.plasmaTickCd = Math.max(0, p.plasmaTickCd - step);

    if (wantFire) {
      if (p.weapon === 'plasma') {
        this._firePlasmaWhip(step);
      } else if (p.fireCd <= 0) {
        this._firePrimary();
      }
      if (p.subWeapon && p.subCd <= 0) {
        this._fireSubWeapon();
      }
    }
  }

  _firePrimary() {
    const p = this.player;
    const lv = p.weaponLv;
    p.muzzleT = 0.055;
    if (p.weapon === 'vulcan') {
      // Red Vulcan: scales up to massive 7-way screen-filling spread!
      p.fireCd = Math.max(0.085, 0.125 - lv * 0.004);
      this.audio.sfx('vulcan');
      const dmg = 1.6 + lv * 0.25;
      const addBolt = (ox, oy, angDeg, speed = 470) => {
        const rad = (-90 + angDeg) * Math.PI / 180;
        this.pBullets.push({
          kind: 'vulcan', x: p.x + ox, y: p.y + oy,
          vx: Math.cos(rad) * speed, vy: Math.sin(rad) * speed,
          r: lv >= 5 ? 4 : 3, dmg,
        });
      };
      if (lv === 1) { addBolt(-5, -14, 0); addBolt(5, -14, 0); }
      else if (lv === 2) { addBolt(0, -16, 0); addBolt(-7, -10, -11); addBolt(7, -10, 11); }
      else if (lv === 3) { addBolt(-5, -15, 0); addBolt(5, -15, 0); addBolt(-9, -10, -14); addBolt(9, -10, 14); }
      else if (lv === 4) { for (const a of [-20, -10, 0, 10, 20]) addBolt(a * 0.4, -14, a); }
      else if (lv <= 6) {
        addBolt(-4, -16, 0); addBolt(4, -16, 0);
        for (const a of [-24, -12, 12, 24]) addBolt(a * 0.4, -12, a);
      } else {
        for (const a of [-30, -20, -10, 0, 10, 20, 30]) addBolt(a * 0.35, -14, a, 500);
      }
    } else if (p.weapon === 'laser') {
      // Blue Laser: piercing high-DPS focused electric-blue beam!
      p.fireCd = 0.09;
      this.audio.sfx('laser');
      const bw = 4 + lv * 2.2;
      const dmg = 3.2 + lv * 0.95;
      this.pBullets.push({
        kind: 'laser', x: p.x, y: p.y - 22,
        vx: 0, vy: -640,
        w: bw, h: 28, r: bw / 2, dmg,
      });
    }
  }

  _firePlasmaWhip(step) {
    // Iconic Raiden II Purple Tracking Lightning Whip!
    const p = this.player;
    const lv = p.weaponLv;
    const beamCount = lv >= 6 ? 3 : lv >= 3 ? 2 : 1;
    const allTargets = [];
    for (const e of this.enemies) {
      if (e.y > -10 && e.y < H + 10) allTargets.push(e);
    }
    if (this.boss && !this.boss.dying) allTargets.push(this.boss);
    allTargets.sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y));

    const doDmg = p.plasmaTickCd <= 0;
    if (doDmg) {
      p.plasmaTickCd = 0.065;
      this.audio.sfx('plasma');
    }

    for (let i = 0; i < beamCount; i++) {
      const target = allTargets[i % Math.max(1, allTargets.length)] || null;
      const startX = p.x + (i - (beamCount - 1) / 2) * 8;
      const startY = p.y - 16;
      const endX = target ? target.x : startX + Math.sin(this.time * 12 + i * 2) * 26;
      const endY = target ? target.y : -10;
      this.plasmaBeams.push({ sx: startX, sy: startY, ex: endX, ey: endY, phase: i * 1.9, width: 2 + Math.floor(lv / 3) });

      if (doDmg && target) {
        const dmg = (1.55 + lv * 0.42) / Math.sqrt(beamCount);
        this._hitTarget(target, dmg, target.x, target.y);
      }
    }
    void step;
  }

  _fireSubWeapon() {
    const p = this.player;
    const lv = Math.max(1, p.subLv);
    if (p.subWeapon === 'nuclear') {
      p.subCd = Math.max(0.32, 0.56 - lv * 0.06);
      this.audio.sfx('missile');
      const offsets = lv >= 3 ? [-16, -9, 9, 16] : [-12, 12];
      for (const ox of offsets) {
        this.pBullets.push({
          kind: 'nuclear', x: p.x + ox, y: p.y + 4,
          vx: ox * 0.6, vy: -90, accelY: -540,
          r: 5, dmg: 5 + lv * 1.6, splash: 34,
        });
      }
    } else if (p.subWeapon === 'homing') {
      p.subCd = Math.max(0.28, 0.50 - lv * 0.05);
      this.audio.sfx('missile');
      const pairs = lv >= 4 ? [-18, -11, 11, 18] : lv >= 2 ? [-14, 14, -9, 9] : [-13, 13];
      for (const ox of pairs) {
        this.pBullets.push({
          kind: 'homing', x: p.x + ox, y: p.y + 2,
          vx: ox * 4.5, vy: -140,
          r: 4, dmg: 3.2 + lv * 0.9, life: 2.6,
        });
      }
    }
  }

  _updateBombs(step) {
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i];
      b.t += step;
      if (b.phase === 'fly') {
        b.y -= 280 * step;
        if (b.t >= 0.22) {
          b.phase = 'blast';
          b.t = 0;
          this.shakeTimer = 0.7;
          this.flashAlpha = 0.8;
          // Erase all enemy bullets on screen!
          this.eBullets = [];
          // Staggered ring of volumetric fireballs + rising mushroom-cloud billows!
          for (let k = 0; k < 14; k++) {
            const a = (k / 14) * Math.PI * 2 + Math.random() * 0.4;
            const rr = 30 + Math.random() * 130;
            this._spawnExplosion(b.x + Math.cos(a) * rr, b.y + Math.sin(a) * rr, 26 + Math.random() * 18, -k * 0.035);
          }
          this._spawnExplosion(b.x, b.y, 70);
          for (let k = 0; k < 10; k++) {
            this.smokes.push({
              x: b.x + (Math.random() - 0.5) * 60, y: b.y + (Math.random() - 0.5) * 30,
              vx: (Math.random() - 0.5) * 30, vy: -30 - Math.random() * 40,
              r: 18 + Math.random() * 14, grow: 40 + Math.random() * 30,
              t: 1.4 + Math.random() * 0.6, max: 2.0, warm: true,
            });
          }
        }
      } else {
        b.r = Math.min(b.maxR, 24 + b.t * 250);
        // Continuously clear enemy bullets & deal heavy damage inside nuclear blast!
        this.eBullets = this.eBullets.filter((eb) => dist(eb.x, eb.y, b.x, b.y) > b.r);
        b.dmgTick -= step;
        if (b.dmgTick <= 0) {
          b.dmgTick = 0.08;
          for (let j = this.enemies.length - 1; j >= 0; j--) {
            const e = this.enemies[j];
            if (dist(e.x, e.y, b.x, b.y) <= b.r + 18) {
              this._hitTarget(e, 14, e.x, e.y);
            }
          }
          if (this.boss && !this.boss.dying && dist(this.boss.x, this.boss.y, b.x, b.y) <= b.r + 60) {
            this._hitTarget(this.boss, 11, this.boss.x, this.boss.y);
          }
        }
        if (b.t >= 0.85) this.bombs.splice(i, 1);
      }
    }
  }

  _updatePlayerBullets(step) {
    for (let i = this.pBullets.length - 1; i >= 0; i--) {
      const b = this.pBullets[i];
      if (b.kind === 'nuclear') {
        b.vy = Math.max(-460, b.vy + b.accelY * step);
        if (Math.random() < 0.6) {
          this.smokes.push({ x: b.x, y: b.y + 9, vx: (Math.random() - 0.5) * 16, vy: 24, r: 2.2, grow: 14, t: 0.42, max: 0.42, light: true });
        }
      } else if (b.kind === 'homing') {
        b.life -= step;
        // Find nearest live target
        let best = null, bestD = 9999;
        for (const e of this.enemies) {
          const d = dist(b.x, b.y, e.x, e.y);
          if (d < bestD) { bestD = d; best = e; }
        }
        if (this.boss && !this.boss.dying) {
          const d = dist(b.x, b.y, this.boss.x, this.boss.y);
          if (d < bestD) { best = this.boss; }
        }
        if (best) {
          const desired = Math.atan2(best.y - b.y, best.x - b.x);
          const cur = Math.atan2(b.vy, b.vx);
          let diff = desired - cur;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const nextA = cur + clamp(diff, -7.5 * step, 7.5 * step);
          b.vx = Math.cos(nextA) * 320;
          b.vy = Math.sin(nextA) * 320;
        }
        if (Math.random() < 0.6) {
          this.smokes.push({ x: b.x - b.vx * 0.02, y: b.y - b.vy * 0.02, vx: (Math.random() - 0.5) * 12, vy: 10, r: 2, grow: 12, t: 0.36, max: 0.36, light: true });
        }
        if (b.life <= 0) { this.pBullets.splice(i, 1); continue; }
      }

      b.x += b.vx * step;
      b.y += b.vy * step;
      if (b.x < -20 || b.x > W + 20 || b.y < -36 || b.y > H + 20) {
        this.pBullets.splice(i, 1);
        continue;
      }

      // Check collision vs Enemies & Boss
      let hit = false;
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        if (Math.abs(b.x - e.x) < e.w * 0.52 + b.r && Math.abs(b.y - e.y) < e.h * 0.52 + b.r) {
          this._hitTarget(e, b.dmg, b.x, b.y);
          if (b.splash) this._applySplash(b.x, b.y, b.splash, b.dmg * 0.55, e);
          hit = true;
          break;
        }
      }
      if (!hit && this.boss && !this.boss.dying) {
        const bo = this.boss;
        if (Math.abs(b.x - bo.x) < bo.w * 0.48 + b.r && Math.abs(b.y - bo.y) < bo.h * 0.45 + b.r) {
          this._hitTarget(bo, b.dmg, b.x, b.y);
          if (b.splash) this._spawnExplosion(b.x, b.y, 18);
          hit = true;
        }
      }
      if (hit) this.pBullets.splice(i, 1);
    }
  }

  _applySplash(x, y, rad, dmg, skip) {
    this._spawnExplosion(x, y, 24);
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e !== skip && dist(e.x, e.y, x, y) <= rad) {
        this._hitTarget(e, dmg, e.x, e.y);
      }
    }
  }

  _hitTarget(target, dmg, hx, hy) {
    target.hp -= dmg;
    target.flash = 0.07;
    this.particles.push({ x: hx, y: hy, vx: (Math.random() - 0.5) * 140, vy: (Math.random() - 0.5) * 140, col: '#fff2a6', sz: 2, t: 0.16, spark: true });
    if (this.flares.length < 48) {
      const pw = this.player ? this.player.weapon : 'vulcan';
      const col = pw === 'laser' ? '#5cc8ff' : pw === 'plasma' ? '#d27cff' : '#ffb347';
      this.flares.push({ x: hx + (Math.random() - 0.5) * 6, y: hy + (Math.random() - 0.5) * 6, t: 0, dur: 0.12, size: 14 + Math.random() * 10, col, rot: Math.random() * Math.PI });
    }

    if (target === this.boss) {
      if (target.hp <= 0 && !target.dying) {
        target.hp = 0;
        target.dying = true;
        target.dieTimer = 1.75;
        this.eBullets = [];
        this.shakeTimer = 0.8;
        this.audio.sfx('boom_big');
        this.addScore(15000 + this.stageIdx * 5000, target.x, target.y, '#ffe478');
      } else if (Math.random() < 0.25) {
        this.audio.sfx('hit');
      }
      return;
    }

    if (target.hp <= 0) {
      const idx = this.enemies.indexOf(target);
      if (idx >= 0) this.enemies.splice(idx, 1);
      const big = target.type === 'bomber' || target.type === 'frigate' || target.type === 'gunship';
      this._spawnExplosion(target.x, target.y, big ? 34 : 20);
      this.audio.sfx(big ? 'boom_big' : 'boom_small');
      if (big) this.shakeTimer = Math.max(this.shakeTimer, 0.18);
      if (target.ground) this.craters.push({ x: target.x, y: target.y });
      this.addScore(target.score || 200, target.x, target.y - 6);

      // Drops!
      if (target.dropKind === 'weapon') {
        this.pickups.push({ kind: 'weapon', colorIdx: Math.floor(Math.random() * 3), x: target.x, y: target.y, vx: (Math.random() - 0.5) * 34, vy: 34, cycleT: 2.8 });
      } else if (target.dropKind === 'missile') {
        this.pickups.push({ kind: 'missile', subIdx: Math.random() < 0.5 ? 0 : 1, x: target.x, y: target.y, vx: (Math.random() - 0.5) * 30, vy: 36, cycleT: 3.0 });
      } else if (target.dropKind === 'bomb') {
        this.pickups.push({ kind: 'bomb', x: target.x, y: target.y, vx: 0, vy: 40 });
      } else if (target.dropMedal) {
        this.pickups.push({ kind: 'medal', x: target.x, y: target.y, vx: 0, vy: 42 });
      }
    } else if (Math.random() < 0.35) {
      this.audio.sfx('hit');
    }
  }

  _fireEnemyBullet(x, y, vx, vy, style = 'orb') {
    const loopMul = 1 + (this.loopNum - 1) * 0.22;
    this.eBullets.push({ x, y, vx: vx * loopMul, vy: vy * loopMul, r: style === 'big' ? 5 : 3.5, style });
  }

  _fireAimed(x, y, spd, spreadCount = 1, spreadAngle = 0.22, style = 'orb') {
    const p = this.player;
    const base = p && p.alive ? Math.atan2(p.y - y, p.x - x) : Math.PI / 2;
    for (let i = 0; i < spreadCount; i++) {
      const a = base + (i - (spreadCount - 1) / 2) * spreadAngle;
      this._fireEnemyBullet(x, y, Math.cos(a) * spd, Math.sin(a) * spd, style);
    }
  }

  _updateEnemies(step) {
    const p = this.player;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.flash > 0) e.flash = Math.max(0, e.flash - step);

      if (e.type === 'scout') {
        e.phase += step * 3.8;
        e.x += (e.vx + Math.sin(e.phase) * 44) * step;
        e.y += e.vy * step;
      } else if (e.type === 'bomber') {
        if (e.y < e.targetY) e.y += e.vy * step;
        else {
          e.x += e.vx * step;
          if (e.x < 52 || e.x > W - 52) e.vx = -e.vx;
        }
      } else {
        e.x += e.vx * step;
        e.y += e.vy * step;
      }

      if (e.ground && p && p.alive) {
        e.angle = Math.atan2(p.y - e.y, p.x - e.x);
      }

      // Enemy shooting
      e.fireCd -= step;
      if (e.fireCd <= 0 && e.y > 16 && e.y < H - 100 && p && p.alive) {
        if (e.type === 'scout') {
          e.fireCd = 1.65;
          this._fireAimed(e.x, e.y + 8, 145 + this.stageIdx * 12, 1);
        } else if (e.type === 'tank' || e.type === 'bunker') {
          e.fireCd = 1.75;
          this._fireAimed(e.x, e.y, 130 + this.stageIdx * 10, 1);
        } else if (e.type === 'frigate') {
          e.fireCd = 1.45;
          this._fireAimed(e.x, e.y - 12, 138, 3, 0.28);
        } else if (e.type === 'gunship') {
          e.fireCd = 1.35;
          this._fireAimed(e.x, e.y + 10, 155, 3, 0.24, 'diamond');
        } else if (e.type === 'bomber') {
          e.fireCd = 1.15;
          // Radial burst + aimed twin shot!
          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2 + this.time;
            this._fireEnemyBullet(e.x, e.y + 8, Math.cos(a) * 120, Math.sin(a) * 120, 'big');
          }
        } else {
          e.fireCd = 2.0;
        }
      }

      if (e.y > H + 52 || e.x < -64 || e.x > W + 64) {
        this.enemies.splice(i, 1);
        continue;
      }

      // Air enemy body collision with player
      if (!e.ground && p && p.alive && p.invuln <= 0) {
        if (Math.abs(e.x - p.x) < e.w * 0.4 + 4 && Math.abs(e.y - p.y) < e.h * 0.4 + 4) {
          this._killPlayer();
        }
      }
    }
  }

  _updateBoss(step) {
    const b = this.boss;
    if (!b) return;
    if (b.flash > 0) b.flash = Math.max(0, b.flash - step);

    if (b.dying) {
      b.dieTimer -= step;
      if (Math.random() < 0.42) {
        this._spawnExplosion(b.x + (Math.random() - 0.5) * b.w * 0.85, b.y + (Math.random() - 0.5) * b.h * 0.85, 28);
        this.audio.sfx('boom_small');
      }
      if (b.dieTimer <= 0) {
        this._spawnExplosion(b.x, b.y, 64);
        this.audio.sfx('stage_clear');
        this.boss = null;
        this._beginStageClear();
      }
      return;
    }

    if (b.entering) {
      b.y += 48 * step;
      if (b.y >= b.targetY) { b.y = b.targetY; b.entering = false; }
      return;
    }

    const enraged = b.hp < b.maxHp * 0.5;
    b.x += b.vx * (enraged ? 1.35 : 1.0) * step;
    if (b.x < b.w / 2 + 12) { b.x = b.w / 2 + 12; b.vx = Math.abs(b.vx); }
    else if (b.x > W - b.w / 2 - 12) { b.x = W - b.w / 2 - 12; b.vx = -Math.abs(b.vx); }

    b.fireCd -= step;
    if (b.fireCd <= 0 && this.player && this.player.alive) {
      b.patternIdx = (b.patternIdx + 1) % 3;
      b.fireCd = enraged ? 0.72 : 1.05;

      if (b.patternIdx === 0) {
        // Dual wing aimed 5-way fan!
        this._fireAimed(b.x - b.w * 0.3, b.y + 24, 155, enraged ? 5 : 3, 0.22, 'diamond');
        this._fireAimed(b.x + b.w * 0.3, b.y + 24, 155, enraged ? 5 : 3, 0.22, 'diamond');
      } else if (b.patternIdx === 1) {
        // Central spiral ring curtain!
        const spokes = enraged ? 12 : 8;
        b.spiralAngle += 0.35;
        for (let k = 0; k < spokes; k++) {
          const a = b.spiralAngle + (k / spokes) * Math.PI * 2;
          this._fireEnemyBullet(b.x, b.y + 10, Math.cos(a) * 130, Math.sin(a) * 130, 'big');
        }
      } else {
        // Sweeping frontal plasma barrage!
        const count = enraged ? 7 : 5;
        for (let k = 0; k < count; k++) {
          const a = Math.PI * 0.5 + (k - (count - 1) / 2) * 0.18;
          this._fireEnemyBullet(b.x, b.y + 26, Math.cos(a) * 175, Math.sin(a) * 175, 'orb');
        }
      }
    }
  }

  _beginStageClear() {
    const p = this.player;
    const lifeBonus = p.lives * 2000;
    const bombBonus = p.bombs * 1500;
    const medalBonus = this.medals * 500;
    this.addScore(lifeBonus + bombBonus + medalBonus);
    this.clearSummary = {
      stageCode: STAGES[this.stageIdx].code,
      lifeBonus, bombBonus, medalBonus,
    };
    this.clearTimer = 3.4;
    this.mode = 'stage_clear';
    this.audio.stopBGM();
  }

  _updateEnemyBullets(step) {
    const p = this.player;
    for (let i = this.eBullets.length - 1; i >= 0; i--) {
      const b = this.eBullets[i];
      b.x += b.vx * step;
      b.y += b.vy * step;
      if (b.x < -16 || b.x > W + 16 || b.y < -16 || b.y > H + 16) {
        this.eBullets.splice(i, 1);
        continue;
      }
      // Forgiving arcade 3.5px core cockpit hitbox!
      if (p && p.alive && p.invuln <= 0 && dist(b.x, b.y, p.x, p.y) < b.r + 3.5) {
        this.eBullets.splice(i, 1);
        this._killPlayer();
        return;
      }
    }
  }

  _killPlayer() {
    const p = this.player;
    if (!p.alive || p.invuln > 0) return;
    p.alive = false;
    p.lives--;
    p.respawnTimer = 1.65;
    this.shakeTimer = 0.45;
    this.audio.sfx('player_die');
    this._spawnExplosion(p.x, p.y, 42);
    // Drop a recovery crystal & soften weapon downgrade (classic friendly Raiden!)
    const prevWp = p.weapon;
    p.weaponLv = Math.max(1, Math.floor(p.weaponLv * 0.5));
    p.subLv = Math.max(0, p.subLv - 1);
    if (p.subLv === 0) p.subWeapon = null;
    this.pickups.push({
      kind: 'weapon',
      colorIdx: WEAPON_CYCLE.indexOf(prevWp),
      x: clamp(p.x, 40, W - 40),
      y: clamp(p.y - 24, 60, H - 80),
      vx: 24, vy: -26, cycleT: 2.8,
    });
  }

  _updatePickups(step) {
    const p = this.player;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.x += (pk.vx || 0) * step;
      pk.y += (pk.vy || 38) * step;
      if (pk.x < 18 || pk.x > W - 18) pk.vx = -(pk.vx || 0);
      if (pk.vy < 36 && pk.kind === 'weapon') pk.vy += 45 * step;

      // Iconic Raiden color cycling every 2.8 seconds!
      if (pk.kind === 'weapon') {
        pk.cycleT -= step;
        if (pk.cycleT <= 0) { pk.cycleT = 2.8; pk.colorIdx = (pk.colorIdx + 1) % 3; }
      } else if (pk.kind === 'missile') {
        pk.cycleT -= step;
        if (pk.cycleT <= 0) { pk.cycleT = 3.0; pk.subIdx = 1 - pk.subIdx; }
      }

      if (pk.y > H + 24) {
        this.pickups.splice(i, 1);
        continue;
      }

      if (p && p.alive && dist(pk.x, pk.y, p.x, p.y) < 22) {
        this.pickups.splice(i, 1);
        if (pk.kind === 'weapon') {
          const wName = WEAPON_CYCLE[pk.colorIdx];
          this.audio.sfx('powerup');
          if (p.weapon === wName) {
            if (p.weaponLv < 8) {
              p.weaponLv++;
              this.addScore(1000, pk.x, pk.y, '#ffe478');
              this.floats.push({ x: p.x, y: p.y - 24, text: `LV.${p.weaponLv}!`, color: '#7eff9e', t: 0.9 });
            } else {
              this.addScore(5000, pk.x, pk.y, '#ffe478');
              this.floats.push({ x: p.x, y: p.y - 24, text: 'FULL POWER +5000', color: '#ffe478', t: 1.0 });
            }
          } else {
            p.weapon = wName;
            this.addScore(1000, pk.x, pk.y, '#7ee8ff');
            const label = wName === 'vulcan' ? '火神砲' : wName === 'laser' ? '穿透雷射' : '追蹤閃電';
            this.floats.push({ x: p.x, y: p.y - 24, text: label, color: '#ffffff', t: 0.95 });
          }
        } else if (pk.kind === 'missile') {
          const sName = pk.subIdx === 0 ? 'nuclear' : 'homing';
          this.audio.sfx('powerup');
          if (p.subWeapon === sName) {
            p.subLv = Math.min(4, p.subLv + 1);
          } else {
            p.subWeapon = sName;
            p.subLv = Math.max(1, p.subLv);
          }
          this.addScore(1000, pk.x, pk.y, '#ffe478');
          this.floats.push({ x: p.x, y: p.y - 24, text: sName === 'nuclear' ? 'M 核彈飛彈' : 'H 追蹤飛彈', color: '#98ffaa', t: 0.95 });
        } else if (pk.kind === 'bomb') {
          this.audio.sfx('powerup');
          p.bombs = Math.min(6, p.bombs + 1);
          this.addScore(1000, pk.x, pk.y, '#ff9478');
          this.floats.push({ x: p.x, y: p.y - 24, text: 'BOMB +1', color: '#ff9478', t: 0.95 });
        } else if (pk.kind === 'medal') {
          this.audio.sfx('medal');
          this.medals++;
          const bonus = Math.min(3000, 500 + this.medals * 250);
          this.addScore(bonus, pk.x, pk.y, '#ffe478');
        }
      }
    }
  }

  _spawnExplosion(x, y, maxR, delay = 0) {
    // Multi-frame volumetric fireball + shockwave ring + flying debris sparks + lingering smoke!
    this.explosions.push({ x, y, t: delay, dur: 0.36 + Math.min(0.3, maxR * 0.005), maxR, rot: Math.random() * Math.PI * 2, flip: Math.random() < 0.5 });
    if (this.explosions.length > 70) this.explosions.shift();
    const sparkN = maxR >= 30 ? 14 : 8;
    for (let k = 0; k < sparkN; k++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 70 + Math.random() * (maxR >= 30 ? 220 : 150);
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        col: ['#ffffff', '#ffe066', '#ff8a2b', '#c9d2e0'][k % 4],
        sz: Math.random() < 0.5 ? 3 : 2,
        t: 0.28 + Math.random() * 0.3,
        spark: true,
        debris: k % 4 === 3,
      });
    }
    if (this.particles.length > 360) this.particles.splice(0, this.particles.length - 360);
    const smokeN = maxR >= 30 ? 4 : 2;
    for (let k = 0; k < smokeN; k++) {
      this.smokes.push({
        x: x + (Math.random() - 0.5) * maxR * 0.6, y: y + (Math.random() - 0.5) * maxR * 0.6,
        vx: (Math.random() - 0.5) * 18, vy: 18 + Math.random() * 16,
        r: maxR * 0.28, grow: maxR * 1.1,
        t: 0.7 + Math.random() * 0.4, max: 1.1,
      });
    }
    if (this.smokes.length > 140) this.smokes.splice(0, this.smokes.length - 140);
  }

  _updateParticles(step) {
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      this.explosions[i].t += step;
      if (this.explosions[i].t >= this.explosions[i].dur) this.explosions.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * step;
      pt.y += pt.vy * step;
      if (pt.spark) { pt.vx *= 1 - step * 2.2; pt.vy *= 1 - step * 2.2; }
      pt.t -= step;
      if (pt.t <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.smokes.length - 1; i >= 0; i--) {
      const s = this.smokes[i];
      s.x += s.vx * step;
      s.y += s.vy * step;
      s.r += s.grow * step;
      s.t -= step;
      if (s.t <= 0) this.smokes.splice(i, 1);
    }
    if (this.smokes.length > 220) this.smokes.splice(0, this.smokes.length - 220);
    for (let i = this.flares.length - 1; i >= 0; i--) {
      this.flares[i].t += step;
      if (this.flares[i].t >= this.flares[i].dur) this.flares.splice(i, 1);
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.y -= 28 * step;
      f.t -= step;
      if (f.t <= 0) this.floats.splice(i, 1);
    }
  }

  // ===== RENDERER =====
  // Logical playfield stays 360x480; the backing canvas may be 2x (720x960) for HiDPI-crisp sprites & glow VFX.
  render() {
    const ctx = this.ctx;
    if (!ctx || this.sprites.headless) return;
    const dpr = this.canvas.width / W;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;

    ctx.save();
    if (this.shakeTimer > 0) {
      const amp = Math.min(7, this.shakeTimer * 13);
      ctx.translate((Math.random() - 0.5) * amp * 2, (Math.random() - 0.5) * amp * 2);
    }

    // 1. Rich Stage Scrolling Battlefield!
    this._renderTerrain(ctx);

    // 2. Ground Craters
    for (const cr of this.craters) {
      ctx.drawImage(this.sprites.crater, Math.round(cr.x - 12), Math.round(cr.y - 12));
    }

    // 3. Ground Enemies (tanks, bunkers, frigates) + ground-level boss walker
    for (const e of this.enemies) {
      if (e.ground) this._renderEnemy(ctx, e);
    }

    // 4. Lingering smoke clouds (below aircraft)
    this._renderSmokes(ctx);

    // 5. Cast shadows of every airborne aircraft gliding over the terrain (huge arcade depth!)
    this._renderAirShadows(ctx);

    // 6. Pickups (pulsing weapon crystals, missile pods, bombs, medals)
    for (const pk of this.pickups) {
      this._renderPickup(ctx, pk);
    }

    // 7. Parallax high-altitude cloud wisps ABOVE ground units, BELOW aircraft
    this._renderClouds(ctx);

    // 8. Airborne Enemies & Boss
    for (const e of this.enemies) {
      if (!e.ground) this._renderEnemy(ctx, e);
    }
    if (this.boss) this._renderBoss(ctx, this.boss);

    // 9. Plasma Lightning Whips & Player Bullets (additive glow)
    this._renderPlasmaBeams(ctx);
    this._renderPlayerBullets(ctx);

    // 10. Player Fighting Thunder Fighter
    if (this.player && this.player.alive) {
      this._renderPlayer(ctx);
    }

    // 11. Volumetric explosions, nuclear shockwaves, sparks & impact flares
    this._renderExplosions(ctx);
    this._renderBombs(ctx);
    this._renderSparks(ctx);

    // 12. High-Contrast Glowing Enemy Bullets (always drawn ON TOP for crisp readability!)
    this._renderEnemyBullets(ctx);

    // 13. Floating Score Popups
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    for (const f of this.floats) {
      ctx.fillStyle = '#000000';
      ctx.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y) + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
    }

    // Bomb screen flash
    if (this.flashAlpha > 0) {
      ctx.fillStyle = `rgba(255, 244, 210, ${this.flashAlpha.toFixed(2)})`;
      ctx.fillRect(-10, -10, W + 20, H + 20);
    }

    ctx.restore();

    // 14. Boss WARNING Banner, Stage Clear Overlay & Arcade HUD
    if (this.warningTimer > 0 && Math.floor(this.time * 8) % 2 === 0) {
      ctx.fillStyle = 'rgba(180, 14, 18, 0.78)';
      ctx.fillRect(0, H * 0.38, W, 56);
      ctx.fillStyle = '#ffe066';
      ctx.font = '18px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('WARNING!!', W / 2, H * 0.38 + 26);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
      ctx.fillText(`強大敵機接近：${STAGES[this.stageIdx].bossName}`, W / 2, H * 0.38 + 46);
    }

    if (this.mode === 'stage_clear' && this.clearSummary) {
      const cs = this.clearSummary;
      ctx.fillStyle = 'rgba(8, 14, 30, 0.82)';
      ctx.fillRect(28, 140, W - 56, 152);
      ctx.strokeStyle = '#ffbe38';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 140, W - 56, 152);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe478';
      ctx.font = '14px "Press Start 2P", monospace';
      ctx.fillText(`${cs.stageCode} CLEAR!`, W / 2, 172);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
      ctx.fillText(`殘機獎勵：+${cs.lifeBonus}`, W / 2, 206);
      ctx.fillText(`核彈獎勵：+${cs.bombBonus}`, W / 2, 228);
      ctx.fillText(`勳章獎勵：+${cs.medalBonus}`, W / 2, 250);
      ctx.fillStyle = '#7ee8ff';
      ctx.fillText('準備進入下一戰區…', W / 2, 278);
    }

    if (this.mode !== 'title') {
      this._renderHUD(ctx);
    }
  }

  // ----- Sprite helpers -----
  _png(key) { return this.sprites.png ? this.sprites.png[key] : null; }

  _drawPng(ctx, key, x, y, drawW, opts = {}) {
    const img = this._png(key);
    if (!img) return false;
    const w = drawW;
    const h = drawW * img.naturalHeight / img.naturalWidth;
    ctx.save();
    ctx.translate(x, y);
    if (opts.rot) ctx.rotate(opts.rot);
    if (opts.sx) ctx.scale(opts.sx, 1);
    if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    if (opts.flash > 0) {
      const wh = this.sprites.white && this.sprites.white[key];
      if (wh) {
        ctx.globalAlpha = 0.62;
        ctx.drawImage(wh, -w / 2, -h / 2, w, h);
      }
    }
    ctx.restore();
    return true;
  }

  _drawShadow(ctx, key, x, y, drawW, ox, oy, scale = 0.8, alpha = 0.3, rot = 0, sx = 1) {
    const sh = this.sprites.shadow && this.sprites.shadow[key];
    if (!sh) return;
    const w = drawW * scale;
    const h = w * sh.height / sh.width;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x + ox, y + oy);
    if (rot) ctx.rotate(rot);
    if (sx !== 1) ctx.scale(sx, 1);
    ctx.drawImage(sh, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  // Cached soft radial glow texture for any tint (used additively for bullets, engines, cores)
  _glowTex(color) {
    let c = this._glowCache.get(color);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, color);
    grd.addColorStop(0.35, color);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = 1;
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    // Fade the outer half to transparent via destination-in mask
    g.globalCompositeOperation = 'destination-in';
    const m = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    m.addColorStop(0, 'rgba(0,0,0,1)');
    m.addColorStop(0.45, 'rgba(0,0,0,0.55)');
    m.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = m;
    g.fillRect(0, 0, 64, 64);
    this._glowCache.set(color, c);
    return c;
  }

  _glow(ctx, color, x, y, size, alpha = 1) {
    const t = this._glowTex(color);
    ctx.globalAlpha = alpha;
    ctx.drawImage(t, x - size / 2, y - size / 2, size, size);
    ctx.globalAlpha = 1;
  }

  _cloudTextures() {
    if (this._cloudTex) return this._cloudTex;
    const make = (seed) => {
      const c = document.createElement('canvas');
      c.width = 200; c.height = 120;
      const g = c.getContext('2d');
      let s = seed;
      const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
      for (let i = 0; i < 16; i++) {
        const cx = 40 + rnd() * 120, cy = 36 + rnd() * 48, r = 18 + rnd() * 26;
        const grd = g.createRadialGradient(cx, cy, 0, cx, cy, r);
        grd.addColorStop(0, 'rgba(255,255,255,0.55)');
        grd.addColorStop(0.6, 'rgba(240,246,255,0.28)');
        grd.addColorStop(1, 'rgba(230,240,255,0)');
        g.fillStyle = grd;
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      }
      return c;
    };
    this._cloudTex = [make(11), make(57), make(203)];
    return this._cloudTex;
  }

  _tileBg(ctx, img, scroll) {
    const y0 = scroll;
    ctx.drawImage(img, 0, y0 - H, W, H + 0.6);
    ctx.drawImage(img, 0, y0, W, H + 0.6);
  }

  _renderTerrain(ctx) {
    const bg = this.sprites.bg;
    const sy = this.scrollY;
    if (this.stageIdx === 0) {
      if (bg && bg.stage1) {
        this._tileBg(ctx, bg.stage1, sy);
        // Live animated river sunlight sparkles & airfield/bridge beacons
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const off of [-H, 0]) {
          const y0 = sy + off;
          for (let k = 0; k < 14; k++) {
            const rx = ((k * 29 + this.time * 16) % W);
            const ry = y0 + 197 + Math.sin((rx / W) * Math.PI * 2 + 0.55) * 17 + Math.sin(k * 2.1) * 10;
            const a = 0.25 + 0.35 * Math.sin(this.time * 5 + k * 1.9);
            if (a > 0.32) {
              ctx.fillStyle = `rgba(210, 248, 255, ${(a - 0.25).toFixed(3)})`;
              ctx.fillRect(rx, ry, 7, 1.4);
            }
          }
          // Blinking red/cyan radar & bridge approach beacons
          const blink = Math.sin(this.time * 5.2) > 0.25;
          if (blink) {
            this._glow(ctx, '#ff4a38', 316, y0 + 136, 12, 0.85);
            this._glow(ctx, '#4ef2ff', 51, y0 + 424, 14, 0.55);
          }
        }
        ctx.restore();
        return;
      }
      // Procedural fallback while loading
      ctx.fillStyle = '#336e36';
      ctx.fillRect(0, 0, W, H);
      for (let tileY = -480; tileY <= 480; tileY += 480) {
        const y0 = tileY + Math.floor(sy);
        ctx.fillStyle = '#3f803c';
        ctx.fillRect(14, y0 + 20, 108, 130);
        ctx.fillRect(236, y0 + 210, 110, 150);
        ctx.fillStyle = '#7c7668';
        ctx.fillRect(156, y0, 48, 480);
        ctx.fillStyle = '#1b5fa8';
        ctx.fillRect(0, y0 + 160, W, 42);
      }
    } else if (this.stageIdx === 1) {
      if (bg && bg.stage2) {
        this._tileBg(ctx, bg.stage2, sy);
        // Live animated ocean sun-glints & naval pier beacon strobes
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const off of [-H, 0]) {
          const y0 = sy + off;
          for (let k = 0; k < 28; k++) {
            const sa = 0.5 + 0.5 * Math.sin(this.time * 3.6 + k * 1.7);
            if (sa < 0.62) continue;
            ctx.fillStyle = `rgba(225, 248, 255, ${((sa - 0.62) * 1.9).toFixed(3)})`;
            ctx.fillRect((k * 89 + 19) % W, y0 + ((k * 137) % H), 6, 1.4);
          }
          if (Math.sin(this.time * 4.4) > 0.3) {
            this._glow(ctx, '#ff6838', 124, y0 + 136, 12, 0.8);
            this._glow(ctx, '#4ee8ff', 316, y0 + 344, 12, 0.8);
          }
        }
        ctx.restore();
        return;
      }
      ctx.fillStyle = '#124682';
      ctx.fillRect(0, 0, W, H);
    } else if (this.stageIdx === 2) {
      if (bg && bg.stage3) {
        this._tileBg(ctx, bg.stage3, sy);
        // Pulsing molten furnace under-glow in cooling trenches + runway approach strobes!
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const heat = 0.25 + 0.20 * Math.sin(this.time * 4.2);
        const chase = Math.floor(this.time * 8) % 15;
        for (const off of [-H, 0]) {
          const y0 = sy + off;
          ctx.fillStyle = `rgba(255, 118, 28, ${heat.toFixed(3)})`;
          ctx.fillRect(2, y0, 24, H);
          ctx.fillRect(W - 26, y0, 24, H);
          // Warm vent core glow
          this._glow(ctx, '#ff7822', 148, y0 + 150, 34, heat * 1.4);
          this._glow(ctx, '#ff7822', W - 148, y0 + 150, 34, heat * 1.4);
          this._glow(ctx, '#ff7822', 148, y0 + 390, 34, heat * 1.4);
          this._glow(ctx, '#ff7822', W - 148, y0 + 390, 34, heat * 1.4);
          // Chase-lit amber runway guide beacons
          const cy = y0 + (14 - chase) * 32 + 12;
          this._glow(ctx, '#ffd25a', W / 2, cy, 22, 0.78);
        }
        ctx.restore();
        return;
      }
      ctx.fillStyle = '#3a242c';
      ctx.fillRect(0, 0, W, H);
    } else {
      // Stage 4: Two-layer true parallax — slow cosmic nebula & planet behind orbital carrier superstructure!
      if (bg && bg.stage4Space) {
        this._tileBg(ctx, bg.stage4Space, this.spaceScrollY);
      } else {
        ctx.fillStyle = '#070a16';
        ctx.fillRect(0, 0, W, H);
      }
      // Mid-layer drifting parallax stars visible through the orbital superstructure gaps!
      for (const s of this.stars) {
        ctx.fillStyle = s.col;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.sz, s.sz);
      }
      if (bg && bg.stage4Deck) {
        this._tileBg(ctx, bg.stage4Deck, sy);
        // Animated electric-cyan plasma pulses racing along conduits + breathing fusion cores!
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const pulseY = (H - ((this.time * 185) % H));
        this._glow(ctx, '#68ecff', 88, pulseY, 24, 0.85);
        this._glow(ctx, '#68ecff', W - 88, (pulseY + H * 0.5) % H, 24, 0.85);
        const corePulse = 0.55 + 0.35 * Math.sin(this.time * 5.6);
        for (const off of [-H, 0]) {
          const y0 = sy + off;
          for (const cy of [107.5, 267.5, 427.5]) {
            this._glow(ctx, '#38d8ff', W / 2, y0 + cy, 34 + corePulse * 10, corePulse);
          }
        }
        ctx.restore();
      } else {
        for (let tileY = -480; tileY <= 480; tileY += 480) {
          const y0 = tileY + Math.floor(sy);
          ctx.fillStyle = 'rgba(38, 48, 76, 0.72)';
          ctx.fillRect(46, y0, W - 92, 480);
        }
      }
    }
  }

  _renderPlayer(ctx) {
    const p = this.player;
    if (p.invuln > 0 && Math.floor(this.time * 22) % 2 === 0) return;
    const bank = clamp(p.bank, -2, 2);
    const hasPng = !!this._png('player');

    // Multi-layer additive jet afterburners (outer orange plume + cyan-white plasma core + sparks)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flick = Math.sin(this.time * 63) * 1.6 + Math.random() * 2.4;
    const boost = this.input.up ? 5 : this.input.down ? -3 : 0;
    const len = 11 + flick + boost;
    for (const nx of [-3.6, 3.6]) {
      const ex = p.x + nx * (1 - Math.abs(bank) * 0.08) + bank * 0.6;
      const ey = p.y + 19;
      this._glow(ctx, '#ff7a1c', ex, ey + 4, 16, 0.75);
      const gr = ctx.createLinearGradient(ex, ey, ex, ey + len);
      gr.addColorStop(0, 'rgba(255,220,140,0.95)');
      gr.addColorStop(0.45, 'rgba(255,110,30,0.75)');
      gr.addColorStop(1, 'rgba(255,40,0,0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.moveTo(ex - 2.6, ey);
      ctx.quadraticCurveTo(ex, ey + len * 1.2, ex + 2.6, ey);
      ctx.closePath();
      ctx.fill();
      const gc = ctx.createLinearGradient(ex, ey, ex, ey + len * 0.6);
      gc.addColorStop(0, 'rgba(255,255,255,1)');
      gc.addColorStop(0.5, 'rgba(150,236,255,0.85)');
      gc.addColorStop(1, 'rgba(80,180,255,0)');
      ctx.fillStyle = gc;
      ctx.beginPath();
      ctx.moveTo(ex - 1.2, ey);
      ctx.quadraticCurveTo(ex, ey + len * 0.75, ex + 1.2, ey);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    if (hasPng) {
      // Smooth 3D-like banking: wingspan squeeze + subtle roll + wingtip glint on the raised wing
      const sx = 1 - Math.abs(bank) * 0.085;
      this._drawPng(ctx, 'player', p.x, p.y, 42, { sx, rot: bank * 0.045 });
      if (Math.abs(bank) > 0.4) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const side = bank > 0 ? -1 : 1;
        this._glow(ctx, '#bfe6ff', p.x + side * 15 * sx, p.y + 6, 12, Math.min(0.55, Math.abs(bank) * 0.28));
        ctx.restore();
      }
    } else {
      const bIdx = clamp(Math.round(p.bank) + 2, 0, 4);
      const spr = this.sprites.player[bIdx];
      ctx.drawImage(spr, Math.round(p.x - spr.width / 2), Math.round(p.y - spr.height / 2));
    }

    // Muzzle flash bursts on the nose & wing cannons whenever firing
    if (p.muzzleT > 0 || (p.weapon === 'plasma' && this.plasmaBeams.length)) {
      const star = this._png('muzzle_star');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const col = p.weapon === 'laser' ? '#59c6ff' : p.weapon === 'plasma' ? '#c77dff' : '#ffb03a';
      const pts = p.weapon === 'vulcan' && p.weaponLv >= 2 ? [[0, -24], [-9, -12], [9, -12]] : [[0, -24]];
      for (const [ox, oy] of pts) {
        const sz = (p.weapon === 'plasma' ? 14 : 18) + Math.random() * 6;
        this._glow(ctx, col, p.x + ox, p.y + oy, sz * 1.4, 0.8);
        if (star) {
          ctx.save();
          ctx.translate(p.x + ox, p.y + oy);
          ctx.rotate(Math.random() * 0.5);
          ctx.drawImage(star, -sz / 2, -sz / 2, sz, sz);
          ctx.restore();
        }
      }
      ctx.restore();
    }

    // Crisp subtle inner cockpit core marker for tight bullet dodging!
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2); ctx.fill();
  }

  _enemyKey(e) {
    if (e.type === 'scout') return `scout_${e.variant || 'red'}`;
    if (e.type === 'tank') return 'tank_base';
    if (e.type === 'bunker') return 'bunker_base';
    return e.type; // supply, gunship, bomber, frigate
  }

  _renderAirShadows(ctx) {
    // Offset dark silhouettes = altitude above the terrain
    const dim = this.stageIdx === 3 ? 0.2 : 0.3;
    for (const e of this.enemies) {
      if (e.ground) continue;
      const key = this._enemyKey(e);
      this._drawShadow(ctx, key, e.x, e.y, ENEMY_DRAW[e.type] || 30, 12, 20, 0.72, dim);
    }
    const b = this.boss;
    if (b) {
      const key = `boss${b.stageIdx + 1}`;
      const walker = b.stageIdx === 0;
      this._drawShadow(ctx, key, b.x, b.y, BOSS_DRAW[b.stageIdx] || 160, walker ? 6 : 18, walker ? 8 : 28, walker ? 0.96 : 0.82, dim);
    }
    const p = this.player;
    if (p && p.alive && !(p.invuln > 0 && Math.floor(this.time * 22) % 2 === 0)) {
      const bank = clamp(p.bank, -2, 2);
      this._drawShadow(ctx, 'player', p.x, p.y, 42, 16, 26, 0.66, dim, bank * 0.045, 1 - Math.abs(bank) * 0.085);
    }
  }

  _renderEnemy(ctx, e) {
    const key = this._enemyKey(e);
    const dw = ENEMY_DRAW[e.type] || 30;

    // Engine glow on airborne enemies (engines face up since they fly down the screen)
    if (!e.ground && this._png(key)) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const fl = 0.75 + Math.random() * 0.25;
      if (e.type === 'scout') {
        this._glow(ctx, '#ff8a2a', e.x - 3, e.y - 17, 10 * fl, 0.85);
        this._glow(ctx, '#ff8a2a', e.x + 3, e.y - 17, 10 * fl, 0.85);
      } else if (e.type === 'gunship') {
        this._glow(ctx, '#ff7020', e.x - 7, e.y - 25, 14 * fl, 0.85);
        this._glow(ctx, '#ff7020', e.x + 7, e.y - 25, 14 * fl, 0.85);
      } else if (e.type === 'bomber' || e.type === 'supply') {
        const off = e.type === 'bomber' ? 22 : 12;
        this._glow(ctx, '#ff9a3a', e.x - off, e.y - 6, 12 * fl, 0.55);
        this._glow(ctx, '#ff9a3a', e.x + off, e.y - 6, 12 * fl, 0.55);
      }
      ctx.restore();
    }

    if (this._drawPng(ctx, key, e.x, e.y, dw, { flash: e.flash })) {
      if (e.type === 'tank' || e.type === 'bunker') {
        const tw = e.type === 'tank' ? 24 : 30;
        this._drawShadow(ctx, 'turret', e.x, e.y, tw, 2, 3, 1, 0.35, e.angle - Math.PI / 2);
        this._drawPng(ctx, 'turret', e.x, e.y, tw, { rot: e.angle - Math.PI / 2, flash: e.flash });
      }
      // Damaged heavy units trail smoke
      if (e.maxHp && e.hp < e.maxHp * 0.5 && Math.random() < 0.12 && this.smokes.length < 140) {
        this.smokes.push({ x: e.x + (Math.random() - 0.5) * dw * 0.4, y: e.y, vx: 0, vy: 30, r: 3, grow: 18, t: 0.6, max: 0.6 });
      }
      return;
    }

    // Procedural fallback (assets still loading)
    let spr = null;
    if (e.type === 'scout') spr = this.sprites.scout[e.variant] || this.sprites.scout.red;
    else if (e.type === 'supply') spr = this.sprites.supply;
    else if (e.type === 'gunship') spr = this.sprites.gunship;
    else if (e.type === 'bomber') spr = this.sprites.bomber;
    else if (e.type === 'tank') spr = this.sprites.tankBase;
    else if (e.type === 'bunker') spr = this.sprites.bunkerBase;
    else if (e.type === 'frigate') spr = this.sprites.frigate;
    if (!spr) return;
    ctx.save();
    if (e.flash > 0) ctx.filter = 'brightness(2.4)';
    ctx.drawImage(spr, Math.round(e.x - spr.width / 2), Math.round(e.y - spr.height / 2));
    if (e.type === 'tank' || e.type === 'bunker') {
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);
      ctx.fillStyle = '#202824';
      ctx.fillRect(-4, -4, 9, 8);
      ctx.fillStyle = '#a8b89e';
      ctx.fillRect(2, -2, 11, 4);
    }
    ctx.restore();
  }

  _renderBoss(ctx, b) {
    const key = `boss${b.stageIdx + 1}`;
    const dw = BOSS_DRAW[b.stageIdx] || 160;
    const bob = b.stageIdx === 0 ? Math.abs(Math.sin(this.time * 5)) * 1.5 : Math.sin(this.time * 2.2) * 2;
    if (this._drawPng(ctx, key, b.x, b.y + bob, dw, { flash: b.flash })) {
      // Pulsing reactor core glow (+ faster pulse when enraged)
      const [cx, cy, col] = BOSS_CORE[b.stageIdx] || BOSS_CORE[0];
      const img = this._png(key);
      const dh = dw * img.naturalHeight / img.naturalWidth;
      const enraged = b.hp < b.maxHp * 0.5;
      const pulse = 0.55 + 0.45 * Math.sin(this.time * (enraged ? 14 : 6));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      this._glow(ctx, col, b.x + (cx - 0.5) * dw, b.y + bob + (cy - 0.5) * dh, 34 + pulse * 18, 0.55 + pulse * 0.35);
      ctx.restore();
      // Heavy damage: burning smoke & fire sparks from the hull
      if (enraged && !b.dying && Math.random() < 0.25 && this.smokes.length < 140) {
        const sx = b.x + (Math.random() - 0.5) * dw * 0.6;
        const sy = b.y + (Math.random() - 0.5) * dh * 0.5;
        this.smokes.push({ x: sx, y: sy, vx: (Math.random() - 0.5) * 10, vy: 26, r: 4, grow: 22, t: 0.8, max: 0.8 });
        if (Math.random() < 0.4) this.flares.push({ x: sx, y: sy, t: 0, dur: 0.14, size: 14, col: '#ff8a2a', rot: Math.random() * 3 });
      }
    } else {
      const spr = this.sprites.bosses[b.stageIdx] || this.sprites.bosses[0];
      ctx.save();
      if (b.flash > 0) ctx.filter = 'brightness(2.2)';
      ctx.drawImage(spr, Math.round(b.x - spr.width / 2), Math.round(b.y - spr.height / 2));
      ctx.restore();
    }

    // Top Boss HP Bar!
    if (!b.dying) {
      const bw = W - 64;
      const bx = 32, by = 36;
      const ratio = clamp(b.hp / b.maxHp, 0, 1);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(bx - 2, by - 2, bw + 4, 10);
      const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      g.addColorStop(0, ratio > 0.5 ? '#ff2a1c' : '#ff9a1c');
      g.addColorStop(1, ratio > 0.5 ? '#ff8a4a' : '#ffe66a');
      ctx.fillStyle = g;
      ctx.fillRect(bx, by, bw * ratio, 6);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(bx, by, bw * ratio, 2);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx - 1, by - 1, bw + 2, 8);
    }
  }

  _renderClouds(ctx) {
    const tex = this._cloudTextures();
    const space = this.stageIdx === 3;
    const dusk = this.stageIdx === 2;
    ctx.save();
    for (const c of this.clouds) {
      const t = tex[c.variant % tex.length];
      const w = 200 * c.scale, h = 120 * c.scale;
      ctx.globalAlpha = space ? 0.12 : dusk ? 0.32 : 0.42;
      if (dusk) ctx.filter = 'sepia(0.9) saturate(2.2) hue-rotate(-20deg)';
      else if (space) ctx.filter = 'hue-rotate(200deg) saturate(3)';
      ctx.drawImage(t, c.x - w / 2, c.y - h / 2, w, h);
      ctx.filter = 'none';
    }
    ctx.restore();
  }

  _renderSmokes(ctx) {
    for (const s of this.smokes) {
      const u = 1 - s.t / s.max;
      const a = (1 - u) * (s.light ? 0.5 : 0.42);
      if (a <= 0.01) continue;
      let col;
      if (s.light) col = `rgba(226,232,242,${a.toFixed(3)})`;
      else if (s.warm) col = u < 0.35 ? `rgba(255,${Math.round(150 - u * 200)},50,${(a * 0.9).toFixed(3)})` : `rgba(70,52,48,${a.toFixed(3)})`;
      else col = `rgba(58,52,54,${a.toFixed(3)})`;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _renderExplosions(ctx) {
    const frames = [];
    for (let i = 0; i < 8; i++) frames.push(this._png(`exp_${i}`));
    const haveFrames = frames.every(Boolean);
    const ring = this._png('shockwave');
    for (const ex of this.explosions) {
      if (ex.t < 0) continue;
      const u = clamp(ex.t / ex.dur, 0, 0.999);
      if (haveFrames) {
        const fi = Math.min(7, Math.floor(u * 8));
        const size = ex.maxR * 2.7;
        ctx.save();
        ctx.translate(ex.x, ex.y);
        ctx.rotate(ex.rot);
        if (ex.flip) ctx.scale(-1, 1);
        ctx.drawImage(frames[fi], -size / 2, -size / 2, size, size);
        ctx.restore();
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (u < 0.4) this._glow(ctx, '#ffd27a', ex.x, ex.y, ex.maxR * 3.2 * (1 - u), 0.9 * (1 - u / 0.4));
        if (ring && ex.maxR >= 26) {
          const rs = ex.maxR * (0.8 + u * 3.2);
          ctx.globalAlpha = Math.max(0, 0.75 * (1 - u));
          ctx.drawImage(ring, ex.x - rs, ex.y - rs, rs * 2, rs * 2);
        }
        ctx.restore();
      } else {
        const r = Math.max(2, ex.maxR * Math.sin(u * Math.PI));
        ctx.save();
        ctx.globalAlpha = 1 - u * 0.65;
        ctx.fillStyle = '#ff4a1c';
        ctx.beginPath(); ctx.arc(ex.x, ex.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffbe38';
        ctx.beginPath(); ctx.arc(ex.x, ex.y, r * 0.68, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ex.x, ex.y, r * 0.36, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  }

  _renderSparks(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (const pt of this.particles) {
      if (pt.spark) {
        // Motion-streak sparks / metallic debris
        const len = pt.debris ? 0.012 : 0.03;
        ctx.strokeStyle = pt.col;
        ctx.globalAlpha = clamp(pt.t * 3, 0, 1);
        ctx.lineWidth = pt.sz * 0.8;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x - pt.vx * len, pt.y - pt.vy * len);
        ctx.stroke();
      } else {
        ctx.globalAlpha = 1;
        ctx.fillStyle = pt.col;
        ctx.fillRect(pt.x - pt.sz / 2, pt.y - pt.sz / 2, pt.sz, pt.sz);
      }
    }
    ctx.globalAlpha = 1;
    const star = this._png('muzzle_star');
    for (const f of this.flares) {
      const u = f.t / f.dur;
      const sz = f.size * (0.6 + u * 0.8);
      this._glow(ctx, f.col, f.x, f.y, sz * 1.6, 1 - u);
      if (star) {
        ctx.save();
        ctx.globalAlpha = 1 - u;
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.drawImage(star, -sz / 2, -sz / 2, sz, sz);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  _lightningPath(ctx, pts) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  }

  _renderPlasmaBeams(ctx) {
    if (!this.plasmaBeams.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const bm of this.plasmaBeams) {
      const segs = 16;
      const main = [];
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const bx = bm.sx + (bm.ex - bm.sx) * u;
        const by = bm.sy + (bm.ey - bm.sy) * u;
        const wave = Math.sin(u * Math.PI) * Math.sin(u * 14 - this.time * 38 + bm.phase) * 14;
        const jit = s === 0 || s === segs ? 0 : (Math.random() - 0.5) * 5;
        main.push([bx + wave + jit, by + jit * 0.4]);
      }
      // Wide violet aura -> magenta body -> white-hot core
      for (const [col, w, a] of [['#8a2cff', bm.width + 9, 0.35], ['#c35cff', bm.width + 4, 0.7], ['#f0c8ff', bm.width + 1, 0.9], ['#ffffff', Math.max(1, bm.width - 1), 1]]) {
        ctx.strokeStyle = col;
        ctx.globalAlpha = a;
        ctx.lineWidth = w;
        this._lightningPath(ctx, main);
      }
      // Crackling side branches
      ctx.strokeStyle = '#7fe8ff';
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.85;
      for (let k = 0; k < 3; k++) {
        const si = 2 + Math.floor(Math.random() * (segs - 4));
        let [x, y] = main[si];
        const br = [[x, y]];
        const dir = Math.random() < 0.5 ? -1 : 1;
        for (let j = 0; j < 3; j++) {
          x += dir * (5 + Math.random() * 7);
          y += (Math.random() - 0.5) * 10;
          br.push([x, y]);
        }
        this._lightningPath(ctx, br);
      }
      ctx.globalAlpha = 1;
      // Plasma anchor orb on the locked target + emitter glow
      const pulse = 0.8 + Math.random() * 0.4;
      this._glow(ctx, '#b45cff', bm.ex, bm.ey, 34 * pulse, 0.9);
      this._glow(ctx, '#ffffff', bm.ex, bm.ey, 12 * pulse, 0.9);
      this._glow(ctx, '#d48cff', bm.sx, bm.sy, 16, 0.8);
      if (bm.ey > 0) {
        ctx.strokeStyle = 'rgba(200,140,255,0.7)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(bm.ex, bm.ey, 12 + Math.sin(this.time * 20) * 2, this.time * 6, this.time * 6 + Math.PI * 1.4);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  _renderPlayerBullets(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of this.pBullets) {
      if (b.kind === 'vulcan') {
        // Glowing fireball teardrop with warm motion trail
        const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
        this._glow(ctx, '#ff6a1c', b.x, b.y + 3, b.r * 6, 0.7);
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(ang);
        const g = ctx.createLinearGradient(0, -6, 0, 14);
        g.addColorStop(0, 'rgba(255,255,230,1)');
        g.addColorStop(0.35, 'rgba(255,200,60,0.95)');
        g.addColorStop(1, 'rgba(255,60,10,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(b.r * 1.3, 0, 0, 15);
        ctx.quadraticCurveTo(-b.r * 1.3, 0, 0, -6);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(0, -1.5, b.r * 0.45, b.r * 0.9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (b.kind === 'laser') {
        const hw = b.w / 2;
        const shimmer = 0.85 + Math.sin(this.time * 50 + b.y * 0.2) * 0.15;
        ctx.fillStyle = `rgba(20,90,255,${(0.35 * shimmer).toFixed(3)})`;
        ctx.fillRect(b.x - hw * 2.1, b.y - 15, hw * 4.2, 30);
        ctx.fillStyle = 'rgba(40,150,255,0.85)';
        ctx.fillRect(b.x - hw, b.y - 15, b.w, 30);
        ctx.fillStyle = 'rgba(140,235,255,0.95)';
        ctx.fillRect(b.x - hw * 0.6, b.y - 15, hw * 1.2, 30);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(b.x - Math.max(0.8, hw * 0.25), b.y - 15, Math.max(1.6, hw * 0.5), 30);
        // Pulse rings travelling along the shaft
        if (Math.floor(b.y / 10) % 3 === 0) this._glow(ctx, '#7fd8ff', b.x, b.y, b.w * 2.6, 0.55);
      } else if (b.kind === 'nuclear') {
        this._glow(ctx, '#ff7a1c', b.x, b.y + 10, 16 + Math.random() * 4, 0.9);
        ctx.fillStyle = '#ffe9a8';
        ctx.beginPath(); ctx.moveTo(b.x - 2, b.y + 7); ctx.lineTo(b.x, b.y + 14 + Math.random() * 5); ctx.lineTo(b.x + 2, b.y + 7); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#5a6272';
        ctx.fillRect(b.x - 2.5, b.y - 6, 5, 13);
        ctx.fillStyle = '#e04418';
        ctx.beginPath(); ctx.moveTo(b.x - 2.5, b.y - 6); ctx.lineTo(b.x, b.y - 10); ctx.lineTo(b.x + 2.5, b.y - 6); ctx.fill();
        ctx.fillStyle = '#c8d0de';
        ctx.fillRect(b.x - 4, b.y + 4, 8, 2);
        ctx.globalCompositeOperation = 'lighter';
      } else if (b.kind === 'homing') {
        const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(ang);
        this._glow(ctx, '#38ff7a', 0, 7, 14 + Math.random() * 3, 0.9);
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#d8e2ee';
        ctx.fillRect(-1.8, -5, 3.6, 10);
        ctx.fillStyle = '#1fbf52';
        ctx.beginPath(); ctx.moveTo(-1.8, -5); ctx.lineTo(0, -8.5); ctx.lineTo(1.8, -5); ctx.fill();
        ctx.fillRect(-3.2, 3, 6.4, 1.6);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  _renderEnemyBullets(ctx) {
    const pulse = Math.floor(this.time * 16) % 2 === 0;
    // Additive halos first (keeps bullet cores crisp & readable on top)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of this.eBullets) {
      const col = b.style === 'diamond' ? '#ff2a78' : '#ff5a1c';
      this._glow(ctx, col, b.x, b.y, (b.style === 'big' ? 22 : 16) * (pulse ? 1.08 : 0.94), 0.8);
    }
    ctx.restore();
    for (const b of this.eBullets) {
      if (b.style === 'diamond') {
        ctx.fillStyle = pulse ? '#ff3878' : '#ff94c2';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y - 5); ctx.lineTo(b.x + 4, b.y);
        ctx.lineTo(b.x, b.y + 5); ctx.lineTo(b.x - 4, b.y);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(b.x, b.y, 1.5, 0, Math.PI * 2); ctx.fill();
      } else if (b.style === 'big') {
        ctx.fillStyle = pulse ? '#ff3b22' : '#ffae2b';
        ctx.beginPath(); ctx.arc(b.x, b.y, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(b.x, b.y, 2.6, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = pulse ? '#ff4628' : '#ff9e38';
        ctx.beginPath(); ctx.arc(b.x, b.y, 3.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(b.x, b.y, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  _renderBombs(ctx) {
    const ring = this._png('shockwave');
    for (const b of this.bombs) {
      if (b.phase === 'fly') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        this._glow(ctx, '#ff8a2a', b.x, b.y + 14, 30, 0.9);
        this._glow(ctx, '#ffffff', b.x, b.y + 10, 12, 0.9);
        ctx.restore();
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(b.x - 4, b.y - 10, 8, 18);
        ctx.fillStyle = '#ff3824';
        ctx.beginPath(); ctx.moveTo(b.x - 4, b.y - 10); ctx.lineTo(b.x, b.y - 17); ctx.lineTo(b.x + 4, b.y - 10); ctx.fill();
        ctx.fillStyle = '#2a2a34';
        ctx.fillRect(b.x - 4, b.y - 2, 8, 3);
      } else {
        const u = clamp(b.t / 0.85, 0, 1);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // Blinding plasma core
        this._glow(ctx, '#fff2c0', b.x, b.y, b.r * 1.5, Math.max(0, 1 - u * 1.1));
        this._glow(ctx, '#ff7a1c', b.x, b.y, b.r * 2.3, Math.max(0, 0.85 - u * 0.85));
        // Radiating shock rays
        ctx.lineCap = 'round';
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * Math.PI * 2 + this.time * 0.8;
          const l = b.r * (0.95 + (k % 3) * 0.12);
          const gr = ctx.createLinearGradient(b.x, b.y, b.x + Math.cos(a) * l, b.y + Math.sin(a) * l);
          gr.addColorStop(0, `rgba(255,240,200,${(0.7 * (1 - u)).toFixed(3)})`);
          gr.addColorStop(1, 'rgba(255,120,30,0)');
          ctx.strokeStyle = gr;
          ctx.lineWidth = 4 * (1 - u * 0.6);
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(b.x + Math.cos(a) * l, b.y + Math.sin(a) * l);
          ctx.stroke();
        }
        // Expanding incandescent shockwave rings
        if (ring) {
          ctx.globalAlpha = Math.max(0, 1 - u * 0.9);
          ctx.drawImage(ring, b.x - b.r * 1.1, b.y - b.r * 1.1, b.r * 2.2, b.r * 2.2);
          const r2 = b.r * 0.62;
          ctx.globalAlpha = Math.max(0, 0.7 - u * 0.7);
          ctx.drawImage(ring, b.x - r2, b.y - r2, r2 * 2, r2 * 2);
        } else {
          ctx.globalAlpha = 1 - u * 0.72;
          ctx.strokeStyle = '#ff5222';
          ctx.lineWidth = 10 * (1 - u * 0.6);
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
        // Heat-shimmer distortion band just outside the shock front
        ctx.save();
        ctx.globalAlpha = 0.18 * (1 - u);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 1.12 + Math.sin(this.time * 40) * 2, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
  }

  _renderPickup(ctx, pk) {
    let spr = null;
    let col = '#ffe066';
    if (pk.kind === 'weapon') {
      spr = this.sprites.orbs[WEAPON_CYCLE[pk.colorIdx]];
      col = ['#ff4a2a', '#2aa8ff', '#c45cff'][pk.colorIdx] || col;
    } else if (pk.kind === 'missile') {
      spr = pk.subIdx === 0 ? this.sprites.pods.nuclear : this.sprites.pods.homing;
      col = pk.subIdx === 0 ? '#ff9a2a' : '#38ff7a';
    } else if (pk.kind === 'bomb') { spr = this.sprites.pods.bomb; col = '#ff5a3a'; }
    else if (pk.kind === 'medal') { spr = this.sprites.medal; col = '#ffd23a'; }
    if (!spr) return;
    const pulse = 1 + Math.sin(this.time * 10) * 0.08;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    this._glow(ctx, col, pk.x, pk.y, 34 * pulse, 0.75);
    const star = this._png('muzzle_star');
    if (star) {
      ctx.translate(pk.x, pk.y);
      ctx.rotate(this.time * 2.4);
      ctx.globalAlpha = 0.55 + Math.sin(this.time * 7) * 0.25;
      ctx.drawImage(star, -15, -15, 30, 30);
    }
    ctx.restore();
    const w = spr.width * pulse, h = spr.height * pulse;
    ctx.drawImage(spr, pk.x - w / 2, pk.y - h / 2, w, h);
    // Rotating diamond glint
    const gx = pk.x + Math.cos(this.time * 4) * 7, gy = pk.y - 5 + Math.sin(this.time * 4) * 2;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.moveTo(gx, gy - 2.5); ctx.lineTo(gx + 1.2, gy); ctx.lineTo(gx, gy + 2.5); ctx.lineTo(gx - 1.2, gy); ctx.fill();
  }

  _renderHUD(ctx) {
    const p = this.player;
    ctx.font = '8px "Press Start 2P", monospace';
    // Top bar: 1UP Score & HI-SCORE
    const drawTxt = (txt, x, y, col = '#ffffff', align = 'left') => {
      ctx.textAlign = align;
      ctx.fillStyle = '#000000';
      ctx.fillText(txt, x + 1, y + 1);
      ctx.fillStyle = col;
      ctx.fillText(txt, x, y);
    };
    drawTxt('1UP', 10, 13, '#ff785c', 'left');
    drawTxt(String(this.score).padStart(7, '0'), 10, 24, '#ffffff', 'left');

    drawTxt('HI-SCORE', W / 2, 13, '#ffe066', 'center');
    drawTxt(String(this.hiScore).padStart(7, '0'), W / 2, 24, '#ffffff', 'center');

    const wpCol = p.weapon === 'vulcan' ? '#ff6a4d' : p.weapon === 'laser' ? '#6ce4ff' : '#e08cff';
    const wpTag = p.weapon === 'vulcan' ? 'VUL' : p.weapon === 'laser' ? 'LAS' : 'PLS';
    drawTxt(`${wpTag} LV.${p.weaponLv}`, W - 10, 13, wpCol, 'right');
    const subTag = p.subWeapon === 'nuclear' ? `M-LV.${p.subLv}` : p.subWeapon === 'homing' ? `H-LV.${p.subLv}` : `STG ${this.stageIdx + 1}-${this.loopNum}`;
    drawTxt(subTag, W - 10, 24, '#98ffaa', 'right');

    // Bottom Left: Lives icons
    const miniShip = this._png('player') || this.sprites.player[2];
    for (let i = 0; i < Math.min(5, Math.max(0, p.lives)); i++) {
      ctx.drawImage(miniShip, 8 + i * 16, H - 21, 13, 15);
    }

    // Bottom Right: Nuclear Bomb stock icons!
    const bPod = this.sprites.pods.bomb;
    for (let i = 0; i < Math.min(6, Math.max(0, p.bombs)); i++) {
      ctx.drawImage(bPod, W - 22 - i * 16, H - 20, 14, 14);
    }
  }
}
