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

function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

export class RaidenGame {
  constructor(canvas, sprites, audio, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    if (this.ctx) this.ctx.imageSmoothingEnabled = false;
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
        w: 20, h: 20,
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
      w: 34, h: 28,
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
      w: 36, h: 30,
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
      x, y: -44,
      w: 64, h: 48,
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
      y: kind === 'frigate' ? -42 : -20,
      w: kind === 'frigate' ? 30 : 24,
      h: kind === 'frigate' ? 58 : 24,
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
    const sizes = [[116, 72], [132, 80], [128, 84], [142, 88]];
    const [bw, bh] = sizes[this.stageIdx] || sizes[0];
    this.boss = {
      stageIdx: this.stageIdx,
      name: st.bossName,
      x: W / 2,
      y: -bh / 2 - 12,
      targetY: 88,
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
    this.scrollY = (this.scrollY + bgSpd * step) % 480;
    for (const s of this.stars) {
      s.y += s.spd * step;
      if (s.y > H) { s.y = -2; s.x = Math.random() * W; }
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
          this.shakeTimer = 0.55;
          this.flashAlpha = 0.72;
          // Erase all enemy bullets on screen!
          this.eBullets = [];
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
        if (Math.random() < 0.45) {
          this.particles.push({ x: b.x, y: b.y + 6, vx: (Math.random() - 0.5) * 14, vy: 30, col: '#dce6f5', sz: 2, t: 0.22 });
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
        if (Math.random() < 0.5) {
          this.particles.push({ x: b.x, y: b.y, vx: 0, vy: 15, col: '#a8ffbb', sz: 2, t: 0.18 });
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
    this.particles.push({ x: hx, y: hy, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90, col: '#fff2a6', sz: 2, t: 0.14 });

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

  _spawnExplosion(x, y, maxR) {
    this.explosions.push({ x, y, t: 0, dur: 0.34, maxR });
    for (let k = 0; k < 8; k++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 120;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        col: ['#ffffff', '#ffe066', '#ff6b2b'][k % 3],
        sz: Math.random() < 0.5 ? 3 : 2,
        t: 0.25 + Math.random() * 0.22,
      });
    }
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
      pt.t -= step;
      if (pt.t <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.y -= 28 * step;
      f.t -= step;
      if (f.t <= 0) this.floats.splice(i, 1);
    }
  }

  // ===== RENDERER =====
  render() {
    const ctx = this.ctx;
    if (!ctx || this.sprites.headless) return;

    ctx.save();
    if (this.shakeTimer > 0) {
      const amp = Math.min(6, this.shakeTimer * 12);
      ctx.translate((Math.random() - 0.5) * amp * 2, (Math.random() - 0.5) * amp * 2);
    }

    // 1. Rich Stage Scrolling Battlefield!
    this._renderTerrain(ctx);

    // 2. Ground Craters
    for (const cr of this.craters) {
      ctx.drawImage(this.sprites.crater, Math.round(cr.x - 12), Math.round(cr.y - 12));
    }

    // 3. Ground Enemies first (below clouds/airborne layer)
    for (const e of this.enemies) {
      if (e.ground) this._renderEnemy(ctx, e);
    }

    // 4. Pickups (pulsing weapon crystals, missile pods, bombs, medals)
    for (const pk of this.pickups) {
      this._renderPickup(ctx, pk);
    }

    // 5. Airborne Enemies & Boss
    for (const e of this.enemies) {
      if (!e.ground) this._renderEnemy(ctx, e);
    }
    if (this.boss) this._renderBoss(ctx, this.boss);

    // 6. Plasma Lightning Whips & Player Bullets
    this._renderPlasmaBeams(ctx);
    this._renderPlayerBullets(ctx);

    // 7. Player Fighting Thunder Fighter
    if (this.player && this.player.alive) {
      this._renderPlayer(ctx);
    }

    // 8. Nuclear Bomb Shockwaves
    this._renderBombs(ctx);

    // 9. Explosions & Particles
    for (const ex of this.explosions) {
      const u = ex.t / ex.dur;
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
    for (const pt of this.particles) {
      ctx.fillStyle = pt.col;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.sz, pt.sz);
    }

    // 10. High-Contrast Glowing Enemy Bullets (always drawn ON TOP for crisp readability!)
    this._renderEnemyBullets(ctx);

    // 11. Floating Score Popups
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
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();

    // 12. Boss WARNING Banner, Stage Clear Overlay & Arcade HUD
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

  _renderTerrain(ctx) {
    const sy = Math.floor(this.scrollY);
    if (this.stageIdx === 0) {
      // Stage 1: Classic Raiden Emerald Plains + dirt road + river bridge + pine forests!
      ctx.fillStyle = '#336e36';
      ctx.fillRect(0, 0, W, H);
      for (let tileY = -480; tileY <= 480; tileY += 480) {
        const y0 = tileY + sy;
        // Patchwork farm fields
        ctx.fillStyle = '#3f803c';
        ctx.fillRect(14, y0 + 20, 108, 130);
        ctx.fillRect(236, y0 + 210, 110, 150);
        ctx.fillStyle = '#2b5e2e';
        ctx.fillRect(220, y0 + 30, 120, 110);
        ctx.fillRect(18, y0 + 260, 118, 130);
        // Winding highway road
        ctx.fillStyle = '#7c7668';
        ctx.fillRect(156, y0, 48, 480);
        ctx.fillStyle = '#a89f8c';
        ctx.fillRect(160, y0, 4, 480);
        ctx.fillRect(196, y0, 4, 480);
        ctx.fillStyle = '#e8d898';
        for (let dy = 8; dy < 480; dy += 28) ctx.fillRect(179, y0 + dy, 2, 14);
        // Sparkling blue river crossing with steel bridge!
        ctx.fillStyle = '#1b5fa8';
        ctx.fillRect(0, y0 + 160, W, 42);
        ctx.fillStyle = '#3ca0e8';
        for (let rx = 8; rx < W; rx += 32) ctx.fillRect(rx, y0 + 174 + (rx % 10), 16, 3);
        ctx.fillStyle = '#586274';
        ctx.fillRect(150, y0 + 156, 60, 50);
        ctx.fillStyle = '#9aa6ba';
        ctx.fillRect(152, y0 + 158, 4, 46);
        ctx.fillRect(204, y0 + 158, 4, 46);
        // Scattered pine tree clumps
        ctx.fillStyle = '#1e4a22';
        for (const [tx, ty] of [[42,84],[82,110],[290,82],[318,108],[66,310],[92,340],[268,388],[310,414]]) {
          ctx.beginPath(); ctx.arc(tx, y0 + ty, 13, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#2d6e30';
          ctx.beginPath(); ctx.arc(tx - 2, y0 + ty - 2, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#1e4a22';
        }
      }
    } else if (this.stageIdx === 1) {
      // Stage 2: Deep Azure Ocean & Naval Islands!
      ctx.fillStyle = '#124682';
      ctx.fillRect(0, 0, W, H);
      for (let tileY = -480; tileY <= 480; tileY += 480) {
        const y0 = tileY + sy;
        ctx.fillStyle = '#1e63ad';
        for (let dy = 0; dy < 480; dy += 30) {
          ctx.fillRect((dy * 7) % 290, y0 + dy, 54, 4);
        }
        ctx.fillStyle = 'rgba(180, 232, 255, 0.35)';
        for (let dy = 12; dy < 480; dy += 44) {
          ctx.fillRect((dy * 13) % 310, y0 + dy, 24, 2);
        }
        // Naval island outcrops
        ctx.fillStyle = '#d6be86';
        ctx.beginPath(); ctx.ellipse(48, y0 + 120, 44, 64, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(314, y0 + 340, 48, 70, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#387a42';
        ctx.beginPath(); ctx.ellipse(46, y0 + 118, 34, 52, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(316, y0 + 338, 36, 56, 0, 0, Math.PI * 2); ctx.fill();
      }
    } else if (this.stageIdx === 2) {
      // Stage 3: Sunset Industrial Fortress Decking!
      ctx.fillStyle = '#3a242c';
      ctx.fillRect(0, 0, W, H);
      for (let tileY = -480; tileY <= 480; tileY += 480) {
        const y0 = tileY + sy;
        ctx.fillStyle = '#4e333c';
        for (let dy = 0; dy < 480; dy += 60) {
          ctx.fillRect(16, y0 + dy + 6, W - 32, 48);
          ctx.strokeStyle = '#24141a';
          ctx.strokeRect(16, y0 + dy + 6, W - 32, 48);
        }
        // Twin armored rail lines
        ctx.fillStyle = '#807078';
        ctx.fillRect(88, y0, 4, 480); ctx.fillRect(116, y0, 4, 480);
        ctx.fillRect(240, y0, 4, 480); ctx.fillRect(268, y0, 4, 480);
        // Amber caution runway stripes
        ctx.fillStyle = '#d98826';
        for (let dy = 0; dy < 480; dy += 32) {
          ctx.fillRect(174, y0 + dy, 12, 16);
        }
      }
    } else {
      // Stage 4: Deep Orbital Starfield + Metallic Carrier Deck!
      ctx.fillStyle = '#070a16';
      ctx.fillRect(0, 0, W, H);
      for (const s of this.stars) {
        ctx.fillStyle = s.col;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.sz, s.sz);
      }
      for (let tileY = -480; tileY <= 480; tileY += 480) {
        const y0 = tileY + sy;
        ctx.fillStyle = 'rgba(38, 48, 76, 0.72)';
        ctx.fillRect(46, y0, W - 92, 480);
        ctx.strokeStyle = '#5e74a8';
        for (let dy = 0; dy < 480; dy += 64) ctx.strokeRect(52, y0 + dy + 4, W - 104, 56);
        // Glowing cyan energy conduits
        ctx.fillStyle = 'rgba(72, 224, 255, 0.55)';
        ctx.fillRect(62, y0, 4, 480);
        ctx.fillRect(W - 66, y0, 4, 480);
      }
    }
  }

  _renderPlayer(ctx) {
    const p = this.player;
    if (p.invuln > 0 && Math.floor(this.time * 22) % 2 === 0) return;

    // Flickering jet afterburner flames!
    const flLen = 7 + (Math.floor(this.time * 36) % 5);
    ctx.fillStyle = '#ff6b22';
    ctx.fillRect(Math.round(p.x - 5), Math.round(p.y + 16), 3, flLen);
    ctx.fillRect(Math.round(p.x + 2), Math.round(p.y + 16), 3, flLen);
    ctx.fillStyle = '#7ee8ff';
    ctx.fillRect(Math.round(p.x - 4), Math.round(p.y + 16), 1, Math.max(3, flLen - 3));
    ctx.fillRect(Math.round(p.x + 3), Math.round(p.y + 16), 1, Math.max(3, flLen - 3));

    const bIdx = clamp(Math.round(p.bank) + 2, 0, 4);
    const spr = this.sprites.player[bIdx];
    ctx.drawImage(spr, Math.round(p.x - spr.width / 2), Math.round(p.y - spr.height / 2));

    // Crisp subtle inner cockpit core marker for tight bullet dodging!
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fillRect(Math.round(p.x - 1), Math.round(p.y - 1), 2, 2);
  }

  _renderEnemy(ctx, e) {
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

    // Rotatable tracking turret barrel on ground tanks & AA bunkers!
    if (e.type === 'tank' || e.type === 'bunker') {
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);
      ctx.fillStyle = '#202824';
      ctx.fillRect(-4, -4, 9, 8);
      ctx.fillStyle = '#a8b89e';
      ctx.fillRect(2, -2, 11, 4);
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(11, -1, 2, 2);
    }
    ctx.restore();
  }

  _renderBoss(ctx, b) {
    const spr = this.sprites.bosses[b.stageIdx] || this.sprites.bosses[0];
    ctx.save();
    if (b.flash > 0) ctx.filter = 'brightness(2.2)';
    ctx.drawImage(spr, Math.round(b.x - spr.width / 2), Math.round(b.y - spr.height / 2));
    ctx.restore();

    // Top Boss HP Bar!
    if (!b.dying) {
      const bw = W - 64;
      const bx = 32, by = 36;
      const ratio = clamp(b.hp / b.maxHp, 0, 1);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(bx - 2, by - 2, bw + 4, 10);
      ctx.fillStyle = ratio > 0.5 ? '#ff5238' : '#ffe047';
      ctx.fillRect(bx, by, Math.round(bw * ratio), 6);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx - 1, by - 1, bw + 2, 8);
    }
  }

  _renderPlasmaBeams(ctx) {
    for (const bm of this.plasmaBeams) {
      const segs = 14;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Outer violet aura + crisp white lightning core!
      for (const [col, w] of [['rgba(180, 60, 255, 0.75)', bm.width + 4], ['#e89cff', bm.width + 1], ['#ffffff', Math.max(1, bm.width - 1)]]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.beginPath();
        for (let s = 0; s <= segs; s++) {
          const u = s / segs;
          const bx = bm.sx + (bm.ex - bm.sx) * u;
          const by = bm.sy + (bm.ey - bm.sy) * u;
          const wave = Math.sin(u * Math.PI) * Math.sin(u * 14 - this.time * 38 + bm.phase) * 14;
          const px = bx + wave;
          if (s === 0) ctx.moveTo(px, by);
          else ctx.lineTo(px, by);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _renderPlayerBullets(ctx) {
    for (const b of this.pBullets) {
      if (b.kind === 'vulcan') {
        ctx.fillStyle = '#ff441c';
        ctx.fillRect(Math.round(b.x - b.r), Math.round(b.y - 6), b.r * 2, 12);
        ctx.fillStyle = '#ffe866';
        ctx.fillRect(Math.round(b.x - b.r + 1), Math.round(b.y - 5), Math.max(2, b.r * 2 - 2), 9);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 4), 2, 6);
      } else if (b.kind === 'laser') {
        const hw = b.w / 2;
        ctx.fillStyle = 'rgba(28, 152, 255, 0.85)';
        ctx.fillRect(Math.round(b.x - hw), Math.round(b.y - 14), Math.round(b.w), 28);
        ctx.fillStyle = '#7eeeff';
        ctx.fillRect(Math.round(b.x - hw * 0.65), Math.round(b.y - 14), Math.max(2, Math.round(b.w * 0.65 * 2)), 28);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(b.x - hw * 0.28), Math.round(b.y - 14), Math.max(2, Math.round(b.w * 0.28 * 2)), 28);
      } else if (b.kind === 'nuclear') {
        ctx.fillStyle = '#d84014';
        ctx.fillRect(Math.round(b.x - 3), Math.round(b.y - 7), 6, 14);
        ctx.fillStyle = '#ffe278';
        ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 6), 2, 10);
      } else if (b.kind === 'homing') {
        ctx.fillStyle = '#20d85c';
        ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 1), 2, 2);
      }
    }
  }

  _renderEnemyBullets(ctx) {
    const pulse = Math.floor(this.time * 16) % 2 === 0;
    for (const b of this.eBullets) {
      if (b.style === 'diamond') {
        ctx.fillStyle = pulse ? '#ff3878' : '#ff94c2';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y - 5); ctx.lineTo(b.x + 4, b.y);
        ctx.lineTo(b.x, b.y + 5); ctx.lineTo(b.x - 4, b.y);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 1), 2, 2);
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
    for (const b of this.bombs) {
      if (b.phase === 'fly') {
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(Math.round(b.x - 4), Math.round(b.y - 10), 8, 18);
        ctx.fillStyle = '#ff3824';
        ctx.fillRect(Math.round(b.x - 2), Math.round(b.y - 12), 4, 8);
      } else {
        const u = clamp(b.t / 0.85, 0, 1);
        ctx.save();
        ctx.globalAlpha = 1 - u * 0.72;
        ctx.strokeStyle = '#ff5222';
        ctx.lineWidth = 10 * (1 - u * 0.6);
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 198, 66, 0.36)';
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.88, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  }

  _renderPickup(ctx, pk) {
    let spr = null;
    if (pk.kind === 'weapon') spr = this.sprites.orbs[WEAPON_CYCLE[pk.colorIdx]];
    else if (pk.kind === 'missile') spr = pk.subIdx === 0 ? this.sprites.pods.nuclear : this.sprites.pods.homing;
    else if (pk.kind === 'bomb') spr = this.sprites.pods.bomb;
    else if (pk.kind === 'medal') spr = this.sprites.medal;
    if (!spr) return;
    const pulse = 1 + Math.sin(this.time * 10) * 0.08;
    const w = Math.round(spr.width * pulse), h = Math.round(spr.height * pulse);
    ctx.drawImage(spr, Math.round(pk.x - w / 2), Math.round(pk.y - h / 2), w, h);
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
    const miniShip = this.sprites.player[2];
    for (let i = 0; i < Math.min(5, Math.max(0, p.lives)); i++) {
      ctx.drawImage(miniShip, 8 + i * 16, H - 20, 14, 15);
    }

    // Bottom Right: Nuclear Bomb stock icons!
    const bPod = this.sprites.pods.bomb;
    for (let i = 0; i < Math.min(6, Math.max(0, p.bombs)); i++) {
      ctx.drawImage(bPod, W - 22 - i * 16, H - 20, 14, 14);
    }
  }
}
