// Super Mario Bros. (1985) Authentic Physics, Gameplay Engine & NES 256x240 Renderer

import { TILE, ROWS, T, isSolidTile, isOneWayTile, STAGE_BUILDERS, BONUS_BUILDERS } from './levels.js';

export const VIEW_W = 256;
export const VIEW_H = 240;

const COMBO_SCORES = [100, 200, 400, 500, 800, 1000, 2000, 4000, 5000, 8000, '1UP'];
const SHELL_SCORES = [500, 800, 1000, 2000, 4000, 5000, 8000, '1UP'];
const TOP_SCORE_KEY = 'smb85_top_score_v1';

function clamp(v, a, b) {
  return v < a ? a : (v > b ? b : v);
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class MarioGame {
  constructor(canvas, sprites, audio, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    if (this.ctx) this.ctx.imageSmoothingEnabled = false;
    this.sprites = sprites;
    this.audio = audio;
    this.cb = callbacks;

    this.mode = 'title'; // title, intro, playing, paused, pipe_in, pipe_out, flagpole, castle_walk, axe_collapse, castle_win, dying, gameover, victory
    this.time = 0;

    this.score = 0;
    this.topScore = this._loadTopScore();
    this.coins = 0;
    this.lives = 3;
    this.stageIndex = 0;
    this.checkpointReached = false;

    this.level = null;
    this.savedMainLevel = null;
    this.cameraX = 0;
    this.stageTimer = 400;
    this.timerAccum = 0;
    this.hurryTriggered = false;

    this.input = { left: false, right: false, down: false, jump: false, run: false };
    this.prevJump = false;
    this.prevRun = false;

    this.player = null;
    this.enemies = [];
    this.items = [];
    this.fireballs = [];
    this.bowserFlames = [];
    this.platforms = [];
    this.firebars = [];
    this.shards = [];
    this.popCoins = [];
    this.floats = [];
    this.blockBumps = []; // { tx, ty, t, dur }
    this.fireworks = [];

    // Sequence states
    this.introTimer = 0;
    this.pipeSeq = null;
    this.flagSeq = null;
    this.axeSeq = null;
    this.winSeq = null;
    this.dyingTimer = 0;
    this.freezeTimer = 0;
    this.castleFlagY = 0;

    // Load World 1-1 immediately as live backdrop behind Title Screen!
    this._loadLevelData(STAGE_BUILDERS[0](), false);
  }

  _loadTopScore() {
    try {
      const v = parseInt(localStorage.getItem(TOP_SCORE_KEY) || '0', 10);
      return Number.isFinite(v) && v > 0 ? v : 0;
    } catch { return 0; }
  }

  _saveTopScore() {
    if (this.score > this.topScore) {
      this.topScore = this.score;
      try { localStorage.setItem(TOP_SCORE_KEY, String(this.topScore)); } catch {}
      this.cb.onTopScore?.(this.topScore);
    }
  }

  addScore(pts, fxX = null, fxY = null) {
    if (pts === '1UP') {
      this.lives = Math.min(99, this.lives + 1);
      this.audio.sfx('1up');
      if (fxX !== null) this.floats.push({ x: fxX, y: fxY, text: '1UP', color: '#80F880', t: 1.0 });
      return;
    }
    this.score += pts;
    this._saveTopScore();
    if (fxX !== null) {
      this.floats.push({ x: fxX, y: fxY, text: String(pts), color: '#FFFFFF', t: 0.78 });
    }
  }

  addCoin(count = 1) {
    this.coins += count;
    if (this.coins >= 100) {
      this.coins -= 100;
      this.addScore('1UP', this.player ? this.player.x : null, this.player ? this.player.y - 10 : null);
    }
  }

  startNewGame(stageIdx = 0) {
    this.score = 0;
    this.coins = 0;
    this.lives = 3;
    this.stageIndex = clamp(stageIdx, 0, STAGE_BUILDERS.length - 1);
    this.checkpointReached = false;
    this.savedMainLevel = null;
    this._beginStageIntro(0); // start small Mario
  }

  restartCurrentStage() {
    this.checkpointReached = false;
    this.savedMainLevel = null;
    this._beginStageIntro(this.player ? this.player.power : 0);
  }

  goTitle() {
    this.audio.stopBGM();
    this.mode = 'title';
    this.savedMainLevel = null;
    this._loadLevelData(STAGE_BUILDERS[0](), false);
    this.cb.onModeChange?.('title');
  }

  togglePause() {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.audio.setPaused(true);
      this.audio.sfx('pause');
      this.cb.onModeChange?.('paused');
    } else if (this.mode === 'paused') {
      this.mode = 'playing';
      this.audio.setPaused(false);
      this.cb.onModeChange?.('playing');
    }
  }

  _beginStageIntro(carryPower = 0) {
    this.audio.stopBGM();
    this.audio.setPaused(false);
    const lvl = STAGE_BUILDERS[this.stageIndex]();
    this._loadLevelData(lvl, this.checkpointReached, carryPower);
    this.mode = 'intro';
    this.introTimer = 1.9;
    this.cb.onStageChange?.(lvl.name, lvl.label);
    this.cb.onModeChange?.('intro');
  }

  _loadLevelData(lvl, useCheckpoint = false, power = 0) {
    this.level = lvl;
    this.stageTimer = lvl.time || 400;
    this.timerAccum = 0;
    this.hurryTriggered = false;

    const spawnX = (useCheckpoint && lvl.checkpointX ? lvl.checkpointX : lvl.spawn.x) * TILE;
    const spawnY = (useCheckpoint && lvl.checkpointX ? 11 : lvl.spawn.y) * TILE;
    const h = power > 0 ? 28 : 14;

    this.player = {
      x: spawnX,
      y: spawnY + TILE - h,
      w: 12,
      h,
      vx: 0,
      vy: 0,
      dir: 1,
      power, // 0=small, 1=big, 2=fire
      onGround: false,
      crouching: false,
      skidding: false,
      coyote: 0,
      jumpBuf: 0,
      invuln: 0,
      starTimer: 0,
      fireAnim: 0,
      walkDist: 0,
      stompCombo: 0,
      dead: false,
      growAnim: 0,
    };

    this.cameraX = Math.max(0, Math.min(spawnX - 64, lvl.width * TILE - VIEW_W));
    this.items = [];
    this.fireballs = [];
    this.bowserFlames = [];
    this.shards = [];
    this.popCoins = [];
    this.floats = [];
    this.blockBumps = [];
    this.fireworks = [];
    this.castleFlagY = 0;

    // Instantiate moving platforms
    this.platforms = (lvl.platforms || []).map((p) => ({
      x: p.x * TILE,
      y: p.y * TILE,
      w: p.w * TILE,
      h: 7,
      axis: p.axis,
      min: p.min * TILE,
      max: p.max * TILE,
      speed: p.speed,
      dir: p.dir || 1,
      dx: 0,
      dy: 0,
    }));

    // Instantiate rotating fire bars
    this.firebars = (lvl.firebars || []).map((fb) => ({
      cx: fb.x * TILE,
      cy: fb.y * TILE,
      len: fb.len || 5,
      speed: fb.speed || 1.7,
      angle: fb.angle || 0,
    }));

    // Instantiate enemies
    this.enemies = (lvl.enemies || []).map((e) => this._createEnemy(e));
    this.flagSeq = null;
    this.axeSeq = null;
    this.winSeq = null;
    this.pipeSeq = null;
  }

  _createEnemy(e) {
    if (e.type === 'goomba') {
      return {
        type: 'goomba',
        x: e.x * TILE,
        y: e.y * TILE,
        w: 14, h: 14,
        vx: -32, vy: 0,
        active: false, dead: false, state: 'walk', timer: 0,
      };
    }
    if (e.type === 'koopa' || e.type === 'paratroopa') {
      const winged = e.type === 'paratroopa';
      return {
        type: 'koopa',
        color: e.color || 'green',
        winged,
        hover: winged && e.minY !== undefined,
        minY: (e.minY ?? 4) * TILE,
        maxY: (e.maxY ?? 10) * TILE,
        x: e.x * TILE,
        y: (e.y * TILE) - 8,
        w: 14, h: 22,
        vx: winged && e.minY !== undefined ? 0 : -32,
        vy: winged && e.minY !== undefined ? 28 : 0,
        dir: -1,
        active: false, dead: false,
        state: 'walk', // walk, shell, spin
        timer: 0,
        shellCombo: 0,
        kickGrace: 0,
      };
    }
    if (e.type === 'piranha') {
      const topY = e.pipeTopY * TILE;
      return {
        type: 'piranha',
        x: e.x * TILE - 7,
        y: topY + 2,
        baseY: topY + 2,
        peakY: topY - 22,
        w: 14, h: 22,
        active: true, dead: false,
        phase: 'wait_in',
        timer: 1.0,
      };
    }
    if (e.type === 'podaboo') {
      return {
        type: 'podaboo',
        x: e.x * TILE + 2,
        y: e.baseY * TILE,
        baseY: e.baseY * TILE,
        peakY: e.peakY * TILE,
        w: 12, h: 12,
        active: true, dead: false,
        phase: e.phase || 0,
      };
    }
    if (e.type === 'bowser') {
      return {
        type: 'bowser',
        x: e.x * TILE,
        y: e.y * TILE - 32,
        w: 28, h: 30,
        minX: e.minX * TILE,
        maxX: e.maxX * TILE,
        vx: -24, vy: 0,
        dir: -1,
        hp: 5,
        jumpTimer: 2.2,
        fireTimer: 1.8,
        mouthOpen: 0,
        active: false, dead: false, falling: false,
      };
    }
    return null;
  }

  getTile(tx, ty) {
    if (!this.level) return T.AIR;
    if (tx < 0 || tx >= this.level.width) return T.AIR;
    if (ty < 0) return T.AIR;
    if (ty >= ROWS) return T.AIR;
    return this.level.grid[ty][tx];
  }

  setTile(tx, ty, val) {
    if (!this.level) return;
    if (tx >= 0 && tx < this.level.width && ty >= 0 && ty < ROWS) {
      this.level.grid[ty][tx] = val;
    }
  }

  // ===== MAIN FIXED-STEP UPDATE =====
  update(dt) {
    const step = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.04);
    this.time += step;

    if (this.mode === 'title' || this.mode === 'paused' || this.mode === 'gameover' || this.mode === 'victory') {
      return;
    }

    if (this.mode === 'intro') {
      this.introTimer -= step;
      if (this.introTimer <= 0) {
        this.mode = 'playing';
        this.audio.playBGM(this.level.bgm, false);
        this.cb.onModeChange?.('playing');
      }
      return;
    }

    if (this.mode === 'dying') {
      this._updateDying(step);
      return;
    }

    if (this.mode === 'pipe_in' || this.mode === 'pipe_out') {
      this._updatePipeSeq(step);
      return;
    }

    if (this.mode === 'flagpole' || this.mode === 'castle_walk') {
      this._updateFlagpoleSeq(step);
      this._updateParticles(step);
      return;
    }

    if (this.mode === 'axe_collapse' || this.mode === 'castle_win') {
      this._updateAxeSeq(step);
      this._updateParticles(step);
      return;
    }

    // Brief power-up growth/shrink freeze frame (classic NES feel!)
    if (this.freezeTimer > 0) {
      this.freezeTimer = Math.max(0, this.freezeTimer - step);
      return;
    }

    // Countdown NES stage timer (1 unit per 0.4s, authentic NES rate!)
    if (!this.level.isBonusRoom) {
      this.timerAccum += step;
      if (this.timerAccum >= 0.4) {
        this.timerAccum -= 0.4;
        this.stageTimer = Math.max(0, this.stageTimer - 1);
        if (this.stageTimer === 100 && !this.hurryTriggered) {
          this.hurryTriggered = true;
          this.audio.sfx('hurry');
          this.audio.setHurry(true);
        }
        if (this.stageTimer === 0) {
          this._killPlayer();
          return;
        }
      }
    }

    this._updatePlatforms(step);
    this._updatePlayer(step);
    if (this.mode !== 'playing') return;

    this._updateItems(step);
    this._updateFireballs(step);
    this._updateEnemies(step);
    this._updateFirebars(step);
    this._updateBowserFlames(step);
    this._updateParticles(step);

    // Checkpoint check
    if (this.level.checkpointX && !this.checkpointReached && this.player.x >= this.level.checkpointX * TILE) {
      this.checkpointReached = true;
    }

    // Classic NES one-way scrolling camera!
    if (!this.level.isBonusRoom) {
      const targetCam = this.player.x - 104;
      if (targetCam > this.cameraX) {
        this.cameraX = Math.min(targetCam, this.level.width * TILE - VIEW_W);
      }
    } else {
      this.cameraX = 0;
    }

    // Prevent walking back off left screen edge
    if (this.player.x < this.cameraX) {
      this.player.x = this.cameraX;
      if (this.player.vx < 0) this.player.vx = 0;
    }

    // Flagpole trigger
    if (this.level.flagpoleX && this.player.x + this.player.w >= this.level.flagpoleX * TILE + 6) {
      this._startFlagpole();
      return;
    }

    // Castle Axe trigger (1-4)
    if (this.level.axe && !this.axeSeq) {
      const ax = { x: this.level.axe.x * TILE, y: this.level.axe.y * TILE, w: 16, h: 16 };
      if (rectsOverlap(this.player, ax)) {
        this._startAxeCollapse();
        return;
      }
    }
  }

  // ===== AUTHENTIC NES MARIO PHYSICS =====
  _updatePlayer(step) {
    const p = this.player;
    const inp = this.input;
    const jumpPressed = inp.jump && !this.prevJump;
    const runPressed = inp.run && !this.prevRun;
    this.prevJump = inp.jump;
    this.prevRun = inp.run;

    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - step);
    if (p.fireAnim > 0) p.fireAnim = Math.max(0, p.fireAnim - step);
    if (p.starTimer > 0) {
      p.starTimer = Math.max(0, p.starTimer - step);
      if (p.starTimer === 0) {
        this.audio.playBGM(this.level.bgm, this.hurryTriggered);
      }
    }

    // Crouch handling (Big / Fire Mario only)
    const wantCrouch = inp.down && p.onGround && p.power > 0;
    if (wantCrouch && !p.crouching) {
      p.crouching = true;
      p.y += 14;
      p.h = 14;
    } else if (!wantCrouch && p.crouching) {
      // Only stand up if ceiling is clear!
      if (!this._collidesSolid(p.x, p.y - 14, p.w, 14)) {
        p.crouching = false;
        p.y -= 14;
        p.h = 28;
      }
    }

    // Fireball shooting (Fire Mario pressing B/Run/Shift/X!)
    if (runPressed && p.power === 2 && !p.crouching && this.fireballs.length < 2) {
      this.fireballs.push({
        x: p.dir > 0 ? p.x + p.w : p.x - 6,
        y: p.y + 8,
        w: 6, h: 6,
        vx: p.dir * 215,
        vy: 60,
        bounces: 0,
        boom: 0,
      });
      p.fireAnim = 0.14;
      this.audio.sfx('fireball');
    }

    // Check Warp Pipes BEFORE horizontal move
    if (this._checkWarpPipes(inp)) return;

    // Horizontal inertia & classic NES skid!
    const maxSpd = inp.run ? 152 : 94;
    const moveDir = (p.crouching && p.onGround) ? 0 : ((inp.right ? 1 : 0) - (inp.left ? 1 : 0));
    p.skidding = false;

    if (moveDir !== 0) {
      if (p.onGround && Math.sign(p.vx) !== 0 && Math.sign(p.vx) !== moveDir && Math.abs(p.vx) > 38) {
        // Classic NES skid brake!
        p.skidding = true;
        p.vx += moveDir * 680 * step;
      } else {
        const accel = p.onGround ? (inp.run ? 350 : 255) : 225;
        p.vx += moveDir * accel * step;
        if (Math.abs(p.vx) > maxSpd) {
          // Gently decay toward walk speed if B released
          p.vx += (Math.sign(p.vx) * maxSpd - p.vx) * Math.min(1, step * 10);
        }
      }
      if (p.onGround || !p.skidding) p.dir = moveDir;
    } else if (p.onGround) {
      const decel = 300 * step;
      if (Math.abs(p.vx) <= decel) p.vx = 0;
      else p.vx -= Math.sign(p.vx) * decel;
    }

    // Coyote time & jump input buffer
    if (p.onGround) { p.coyote = 0.065; p.stompCombo = 0; }
    else p.coyote = Math.max(0, p.coyote - step);

    if (jumpPressed) p.jumpBuf = 0.095;
    else p.jumpBuf = Math.max(0, p.jumpBuf - step);

    if (p.jumpBuf > 0 && p.coyote > 0) {
      p.vy = -(272 + Math.min(34, Math.abs(p.vx) * 0.22));
      p.onGround = false;
      p.coyote = 0;
      p.jumpBuf = 0;
      this.audio.sfx(p.power > 0 ? 'jump_big' : 'jump_small');
    }

    // Variable-height NES gravity!
    const grav = (p.vy < 0 && inp.jump) ? 560 : 1320;
    p.vy = Math.min(295, p.vy + grav * step);

    // Move X + tile collision
    p.x += p.vx * step;
    this._resolvePlayerX();

    // Move Y + tile / one-way / moving-platform collision
    const prevBottom = p.y + p.h;
    p.y += p.vy * step;
    p.onGround = false;
    this._resolvePlayerY(prevBottom);

    // Collect floating coins (T.COIN)
    const tx0 = Math.floor(p.x / TILE);
    const tx1 = Math.floor((p.x + p.w - 0.5) / TILE);
    const ty0 = Math.floor(p.y / TILE);
    const ty1 = Math.floor((p.y + p.h - 0.5) / TILE);
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const tid = this.getTile(tx, ty);
        if (tid === T.COIN) {
          this.setTile(tx, ty, T.AIR);
          this.addCoin(1);
          this.addScore(200);
          this.audio.sfx('coin');
        } else if (tid === T.LAVA_TOP || tid === T.LAVA_BODY) {
          this._killPlayer();
          return;
        }
      }
    }

    // Walk animation distance
    if (p.onGround && Math.abs(p.vx) > 6) {
      p.walkDist += Math.abs(p.vx) * step * 0.14;
    }

    // Pit death check
    if (p.y > VIEW_H + 10) {
      this._killPlayer();
    }
  }

  _collidesSolid(x, y, w, h) {
    const tx0 = Math.floor(x / TILE);
    const tx1 = Math.floor((x + w - 0.1) / TILE);
    const ty0 = Math.floor(y / TILE);
    const ty1 = Math.floor((y + h - 0.1) / TILE);
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        if (isSolidTile(this.getTile(tx, ty))) return true;
      }
    }
    return false;
  }

  _resolvePlayerX() {
    const p = this.player;
    const ty0 = Math.floor((p.y + 1) / TILE);
    const ty1 = Math.floor((p.y + p.h - 1) / TILE);
    if (p.vx > 0) {
      const tx = Math.floor((p.x + p.w) / TILE);
      for (let ty = ty0; ty <= ty1; ty++) {
        if (isSolidTile(this.getTile(tx, ty))) {
          p.x = tx * TILE - p.w - 0.01;
          p.vx = 0;
          break;
        }
      }
    } else if (p.vx < 0) {
      const tx = Math.floor(p.x / TILE);
      for (let ty = ty0; ty <= ty1; ty++) {
        if (isSolidTile(this.getTile(tx, ty))) {
          p.x = (tx + 1) * TILE + 0.01;
          p.vx = 0;
          break;
        }
      }
    }
  }

  _resolvePlayerY(prevBottom) {
    const p = this.player;
    const tx0 = Math.floor((p.x + 1) / TILE);
    const tx1 = Math.floor((p.x + p.w - 1) / TILE);

    if (p.vy >= 0) {
      // Falling / standing: check solid tiles AND one-way tree bridges
      const ty = Math.floor((p.y + p.h) / TILE);
      for (let tx = tx0; tx <= tx1; tx++) {
        const tid = this.getTile(tx, ty);
        const topPx = ty * TILE;
        if (isSolidTile(tid) || (isOneWayTile(tid) && prevBottom <= topPx + 3)) {
          p.y = topPx - p.h;
          p.vy = 0;
          p.onGround = true;
          return;
        }
      }
      // Check moving platforms
      for (const pl of this.platforms) {
        if (p.x + p.w > pl.x + 1 && p.x < pl.x + pl.w - 1 && prevBottom <= pl.y + 4 && p.y + p.h >= pl.y) {
          p.y = pl.y - p.h;
          p.vy = 0;
          p.onGround = true;
          p.x += pl.dx;
          return;
        }
      }
    } else {
      // Rising: check solid tiles + hidden invisible blocks!
      const ty = Math.floor(p.y / TILE);
      const hitCols = [];
      for (let tx = tx0; tx <= tx1; tx++) {
        const tid = this.getTile(tx, ty);
        if (isSolidTile(tid) || tid === T.HIDDEN) {
          hitCols.push(tx);
        }
      }
      if (hitCols.length > 0) {
        // Classic NES 4px corner-bonk forgiveness nudge!
        if (hitCols.length === 1) {
          const btx = hitCols[0];
          const overlapL = (btx + 1) * TILE - p.x;
          const overlapR = (p.x + p.w) - btx * TILE;
          const tid = this.getTile(btx, ty);
          if (tid !== T.HIDDEN) {
            if (overlapL > 0 && overlapL <= 4.5 && !isSolidTile(this.getTile(btx + 1, ty))) {
              p.x = (btx + 1) * TILE + 0.1;
              return;
            }
            if (overlapR > 0 && overlapR <= 4.5 && !isSolidTile(this.getTile(btx - 1, ty))) {
              p.x = btx * TILE - p.w - 0.1;
              return;
            }
          }
        }
        // Pick the tile closest to Mario's center to bonk!
        const cx = p.x + p.w / 2;
        let bestTx = hitCols[0];
        let bestDist = Infinity;
        for (const tx of hitCols) {
          const dist = Math.abs(cx - (tx * TILE + 8));
          if (dist < bestDist) { bestDist = dist; bestTx = tx; }
        }
        p.y = (ty + 1) * TILE + 0.05;
        p.vy = 20;
        this._bonkBlock(bestTx, ty);
      }
    }
  }

  _bonkBlock(tx, ty) {
    const tid = this.getTile(tx, ty);
    const key = `${tx},${ty}`;
    const meta = this.level.blocks[key];

    // Knock enemies or power-ups standing right on top of the bonked block!
    const topZone = { x: tx * TILE - 2, y: (ty - 1) * TILE, w: TILE + 4, h: TILE };
    for (const e of this.enemies) {
      if (e.active && !e.dead && e.type !== 'piranha' && e.type !== 'bowser' && e.type !== 'podaboo') {
        if (rectsOverlap(e, topZone)) {
          this._flipKillEnemy(e, 100);
        }
      }
    }
    for (const it of this.items) {
      if (!it.emerging && rectsOverlap(it, topZone)) {
        it.vy = -175;
        it.vx = -it.vx;
      }
    }

    if (tid === T.QBLOCK || tid === T.HIDDEN) {
      this.setTile(tx, ty, T.EMPTY);
      this.blockBumps.push({ tx, ty, t: 0, dur: 0.16 });
      const content = meta?.content || 'coin';
      this._spawnBlockContent(tx, ty, content);
      return;
    }

    if (tid === T.BRICK) {
      if (meta && meta.content === 'coin10') {
        meta.coins = (meta.coins ?? 8) - 1;
        this.blockBumps.push({ tx, ty, t: 0, dur: 0.16 });
        this._spawnBlockContent(tx, ty, 'coin');
        if (meta.coins <= 0) {
          this.setTile(tx, ty, T.EMPTY);
          delete this.level.blocks[key];
        }
        return;
      }
      if (meta && meta.content) {
        this.setTile(tx, ty, T.EMPTY);
        this.blockBumps.push({ tx, ty, t: 0, dur: 0.16 });
        this._spawnBlockContent(tx, ty, meta.content);
        delete this.level.blocks[key];
        return;
      }
      if (this.player.power > 0) {
        // Super/Fire Mario SHATTERS brick!
        this.setTile(tx, ty, T.AIR);
        this.audio.sfx('break_brick');
        this.addScore(50);
        const bx = tx * TILE + 4, by = ty * TILE + 4;
        const dirs = [[-55, -210], [55, -210], [-42, -145], [42, -145]];
        for (const [vx, vy] of dirs) {
          this.shards.push({ x: bx, y: by, vx, vy, rot: 0, t: 1.0 });
        }
      } else {
        this.blockBumps.push({ tx, ty, t: 0, dur: 0.16 });
        this.audio.sfx('bump');
      }
      return;
    }

    this.audio.sfx('bump');
  }

  _spawnBlockContent(tx, ty, content) {
    const x = tx * TILE;
    const y = ty * TILE;
    if (content === 'coin') {
      this.audio.sfx('coin');
      this.addCoin(1);
      this.addScore(200);
      this.popCoins.push({ x, y: y - 14, vy: -195, t: 0.45 });
      return;
    }
    this.audio.sfx('powerup_appear');
    let kind = content;
    if (content === 'powerup') {
      // Classic authentic SMB1 contextual rule: Small -> Mushroom, Big/Fire -> Fire Flower!
      kind = this.player.power === 0 ? 'mushroom' : 'flower';
    }
    this.items.push({
      kind,
      x: x + 1,
      y: y,
      targetY: y - TILE,
      w: 14, h: 14,
      vx: kind === 'flower' ? 0 : 48,
      vy: 0,
      emerging: true,
    });
  }

  // ===== WARP PIPES (1-1 Bonus & 1-2 Warp Zone) =====
  _checkWarpPipes(inp) {
    if (!this.level.warps || !this.level.warps.length) return false;
    const p = this.player;
    const cx = p.x + p.w / 2;
    for (const w of this.level.warps) {
      if (w.type === 'down' && inp.down && p.onGround) {
        const pipeCenter = (w.x + 1) * TILE;
        const pipeTop = w.y * TILE;
        if (Math.abs(cx - pipeCenter) < 10 && Math.abs((p.y + p.h) - pipeTop) < 3) {
          this.audio.sfx('pipe');
          this.mode = 'pipe_in';
          this.pipeSeq = { warp: w, dir: 'down', t: 0, dur: 0.65, startX: p.x, startY: p.y };
          return true;
        }
      } else if (w.type === 'right' && inp.right && p.onGround) {
        if (p.x + p.w >= w.x * TILE && p.y + p.h >= (w.y + 1) * TILE) {
          this.audio.sfx('pipe');
          this.mode = 'pipe_in';
          this.pipeSeq = { warp: w, dir: 'right', t: 0, dur: 0.65, startX: p.x, startY: p.y };
          return true;
        }
      }
    }
    return false;
  }

  _updatePipeSeq(step) {
    const seq = this.pipeSeq;
    const p = this.player;
    seq.t += step;
    const frac = clamp(seq.t / seq.dur, 0, 1);

    if (this.mode === 'pipe_in') {
      if (seq.dir === 'down') p.y = seq.startY + frac * (p.h + 4);
      else p.x = seq.startX + frac * 18;
      if (seq.t >= seq.dur) {
        const w = seq.warp;
        if (w.targetStageIndex !== undefined) {
          // 1-2 Warp Zone pipe!
          this.stageIndex = w.targetStageIndex;
          this.checkpointReached = false;
          this._beginStageIntro(p.power);
          return;
        }
        if (w.target === 'return' && this.savedMainLevel) {
          const power = p.power;
          const star = p.starTimer;
          const saved = this.savedMainLevel;
          this.savedMainLevel = null;
          this.level = saved.level;
          this.enemies = saved.enemies;
          this.platforms = saved.platforms;
          this.firebars = saved.firebars;
          this.items = [];
          this.fireballs = [];
          this.stageTimer = saved.stageTimer;
          p.x = w.spawnX * TILE - p.w / 2;
          p.y = w.spawnY * TILE;
          p.vx = 0; p.vy = 0; p.power = power; p.starTimer = star;
          this.cameraX = clamp(p.x - 96, 0, this.level.width * TILE - VIEW_W);
          this.audio.sfx('pipe');
          this.audio.playBGM(p.starTimer > 0 ? 'starman' : this.level.bgm, this.hurryTriggered);
          this.mode = 'pipe_out';
          this.pipeSeq = { t: 0, dur: 0.62, startY: p.y, endY: w.spawnY * TILE - p.h };
          return;
        }
        if (BONUS_BUILDERS[w.target]) {
          // Enter 1-1 Secret Underground Coin Room!
          this.savedMainLevel = {
            level: this.level,
            enemies: this.enemies,
            platforms: this.platforms,
            firebars: this.firebars,
            stageTimer: this.stageTimer,
          };
          const bonus = BONUS_BUILDERS[w.target]();
          const keepPower = p.power;
          const keepStar = p.starTimer;
          const keepTimer = this.stageTimer;
          this._loadLevelData(bonus, false, keepPower);
          this.player.starTimer = keepStar;
          this.stageTimer = keepTimer;
          this.audio.playBGM(keepStar > 0 ? 'starman' : bonus.bgm, this.hurryTriggered);
          this.mode = 'playing';
          return;
        }
      }
    } else if (this.mode === 'pipe_out') {
      p.y = seq.startY + (seq.endY - seq.startY) * frac;
      if (seq.t >= seq.dur) {
        p.y = seq.endY;
        this.pipeSeq = null;
        this.mode = 'playing';
      }
    }
  }

  // ===== POWER-UP ITEMS =====
  _updateItems(step) {
    const p = this.player;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      if (it.emerging) {
        it.y -= 26 * step;
        if (it.y <= it.targetY) {
          it.y = it.targetY;
          it.emerging = false;
        }
        continue;
      }
      if (it.kind !== 'flower') {
        it.vy = Math.min(260, it.vy + 780 * step);
        it.x += it.vx * step;
        if (this._collidesSolid(it.x, it.y + 1, it.w, it.h - 2)) {
          it.vx = -it.vx;
          it.x += it.vx * step * 2;
        }
        it.y += it.vy * step;
        if (it.vy >= 0) {
          const ty = Math.floor((it.y + it.h) / TILE);
          const tx0 = Math.floor((it.x + 1) / TILE);
          const tx1 = Math.floor((it.x + it.w - 1) / TILE);
          for (let tx = tx0; tx <= tx1; tx++) {
            const tid = this.getTile(tx, ty);
            if (isSolidTile(tid) || isOneWayTile(tid)) {
              it.y = ty * TILE - it.h;
              it.vy = it.kind === 'star' ? -210 : 0;
              break;
            }
          }
        }
      }

      if (it.y > VIEW_H + 32) {
        this.items.splice(i, 1);
        continue;
      }

      // Collect powerup!
      if (rectsOverlap(p, it)) {
        this.items.splice(i, 1);
        if (it.kind === 'mushroom') {
          this.audio.sfx('powerup');
          this.addScore(1000, it.x, it.y);
          if (p.power === 0) {
            p.power = 1;
            p.y -= 14;
            p.h = 28;
            this.freezeTimer = 0.42;
          }
        } else if (it.kind === 'flower') {
          this.audio.sfx('powerup');
          this.addScore(1000, it.x, it.y);
          if (p.power === 0) {
            p.y -= 14;
            p.h = 28;
          }
          p.power = 2;
          this.freezeTimer = 0.42;
        } else if (it.kind === 'star') {
          this.audio.sfx('powerup');
          this.addScore(1000, it.x, it.y);
          p.starTimer = 11.0;
          this.audio.playBGM('starman', false);
        } else if (it.kind === '1up') {
          this.addScore('1UP', it.x, it.y);
        }
      }
    }
  }

  // ===== FIREBALLS =====
  _updateFireballs(step) {
    for (let i = this.fireballs.length - 1; i >= 0; i--) {
      const f = this.fireballs[i];
      if (f.boom > 0) {
        f.boom -= step;
        if (f.boom <= 0) this.fireballs.splice(i, 1);
        continue;
      }
      f.vy = Math.min(260, f.vy + 980 * step);
      f.x += f.vx * step;
      if (this._collidesSolid(f.x, f.y, f.w, f.h)) {
        f.boom = 0.12;
        this.audio.sfx('bump');
        continue;
      }
      f.y += f.vy * step;
      if (f.vy > 0 && this._collidesSolid(f.x, f.y, f.w, f.h)) {
        const ty = Math.floor((f.y + f.h) / TILE);
        f.y = ty * TILE - f.h - 0.1;
        f.vy = -170;
      }

      if (f.x < this.cameraX - 16 || f.x > this.cameraX + VIEW_W + 24 || f.y > VIEW_H + 16) {
        this.fireballs.splice(i, 1);
        continue;
      }

      // Hit enemies!
      for (const e of this.enemies) {
        if (!e.active || e.dead || e.type === 'podaboo') continue;
        if (rectsOverlap(f, e)) {
          f.boom = 0.12;
          if (e.type === 'bowser') {
            e.hp--;
            this.audio.sfx('kick');
            if (e.hp <= 0) {
              e.dead = true;
              e.falling = true;
              e.vy = -120;
              this.addScore(5000, e.x + 8, e.y);
              this.audio.sfx('bridge_collapse');
            }
          } else {
            this._flipKillEnemy(e, e.type === 'piranha' ? 200 : 100);
          }
          break;
        }
      }
    }
  }

  // ===== MOVING PLATFORMS =====
  _updatePlatforms(step) {
    for (const pl of this.platforms) {
      const ox = pl.x, oy = pl.y;
      if (pl.axis === 'x') {
        pl.x += pl.dir * pl.speed * step;
        if (pl.x <= pl.min) { pl.x = pl.min; pl.dir = 1; }
        else if (pl.x >= pl.max) { pl.x = pl.max; pl.dir = -1; }
      } else {
        pl.y += pl.dir * pl.speed * step;
        if (pl.y <= pl.min) { pl.y = pl.min; pl.dir = 1; }
        else if (pl.y >= pl.max) { pl.y = pl.max; pl.dir = -1; }
      }
      pl.dx = pl.x - ox;
      pl.dy = pl.y - oy;
    }
  }

  // ===== ENEMIES, STOMPING, SHELLS & BOWSER =====
  _updateEnemies(step) {
    const p = this.player;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];

      if (!e.active) {
        if (e.x < this.cameraX + VIEW_W + 24) e.active = true;
        else continue;
      }

      // Dead enemy animations
      if (e.dead) {
        if (e.state === 'flat') {
          e.timer -= step;
          if (e.timer <= 0) this.enemies.splice(i, 1);
        } else {
          // Flipped upside down falling off screen
          e.vy = Math.min(300, (e.vy || 0) + 750 * step);
          e.y += e.vy * step;
          e.x += (e.vx || 0) * step;
          if (e.y > VIEW_H + 40) this.enemies.splice(i, 1);
        }
        continue;
      }

      // ---- Piranha Plant ----
      if (e.type === 'piranha') {
        e.timer -= step;
        const playerNear = Math.abs((p.x + p.w / 2) - (e.x + e.w / 2)) < 24;
        if (e.phase === 'wait_in') {
          if (e.timer <= 0 && !playerNear) e.phase = 'rise';
        } else if (e.phase === 'rise') {
          e.y -= 28 * step;
          if (e.y <= e.peakY) { e.y = e.peakY; e.phase = 'wait_out'; e.timer = 1.1; }
        } else if (e.phase === 'wait_out') {
          if (e.timer <= 0) e.phase = 'sink';
        } else if (e.phase === 'sink') {
          e.y += 28 * step;
          if (e.y >= e.baseY) { e.y = e.baseY; e.phase = 'wait_in'; e.timer = 1.4; }
        }
        if (e.y < e.baseY - 4 && rectsOverlap(p, e)) {
          if (p.starTimer > 0) this._flipKillEnemy(e, 200);
          else this._damagePlayer();
        }
        continue;
      }

      // ---- Lava Bubble (Podoboo) ----
      if (e.type === 'podaboo') {
        e.phase += step * 1.45;
        const cycle = e.phase % 3.2;
        if (cycle < 1.5) {
          const u = cycle / 1.5;
          e.y = e.baseY - Math.sin(u * Math.PI) * (e.baseY - e.peakY);
          e.rising = u < 0.5;
        } else {
          e.y = e.baseY + 14;
        }
        if (e.y < e.baseY && rectsOverlap(p, e)) {
          if (p.starTimer <= 0) this._damagePlayer();
        }
        continue;
      }

      // ---- Koopa King Bowser ----
      if (e.type === 'bowser') {
        e.dir = p.x < e.x ? -1 : 1;
        e.x += e.vx * step;
        if (e.x <= e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
        else if (e.x >= e.maxX) { e.x = e.maxX; e.vx = -Math.abs(e.vx); }
        e.vy = Math.min(260, e.vy + 640 * step);
        e.y += e.vy * step;
        const floorY = this.level.bridgeRange.y * TILE;
        const standingTile = this.getTile(Math.floor((e.x + 14) / TILE), this.level.bridgeRange.y);
        if (e.y + e.h >= floorY && isSolidTile(standingTile)) {
          e.y = floorY - e.h;
          e.vy = 0;
          e.jumpTimer -= step;
          if (e.jumpTimer <= 0) {
            e.vy = -195;
            e.jumpTimer = 2.0 + Math.random() * 1.6;
          }
        }
        e.fireTimer -= step;
        if (e.mouthOpen > 0) e.mouthOpen -= step;
        if (e.fireTimer <= 0 && Math.abs(p.x - e.x) < 230) {
          e.fireTimer = 2.3 + Math.random() * 1.1;
          e.mouthOpen = 0.45;
          this.audio.sfx('bowser_fire');
          const targetY = clamp(p.y + 4, floorY - 38, floorY - 12);
          this.bowserFlames.push({
            x: e.x - 10,
            y: e.y + 8,
            targetY,
            w: 18, h: 8,
            vx: -78,
          });
        }
        if (rectsOverlap(p, e)) {
          this._damagePlayer();
        }
        continue;
      }

      // ---- Goomba & Koopa / Paratroopa ----
      if (e.kickGrace > 0) e.kickGrace = Math.max(0, e.kickGrace - step);

      if (e.type === 'koopa' && e.hover) {
        // Red hovering Paratroopa!
        e.y += e.vy * step;
        if (e.y <= e.minY) { e.y = e.minY; e.vy = Math.abs(e.vy); }
        else if (e.y >= e.maxY) { e.y = e.maxY; e.vy = -Math.abs(e.vy); }
      } else {
        e.vy = Math.min(280, e.vy + 820 * step);
        e.x += e.vx * step;

        // Horizontal wall bounce
        const sideColl = this._collidesSolid(e.x, e.y + 2, e.w, e.h - 4);
        if (sideColl) {
          e.vx = -e.vx;
          e.x += e.vx * step * 2;
          if (e.state === 'spin') this.audio.sfx('bump');
        }

        // Red Koopa smart ledge turn-around!
        if (e.type === 'koopa' && e.color === 'red' && e.state === 'walk' && !e.winged && e.vy === 0) {
          const aheadX = e.vx > 0 ? e.x + e.w + 2 : e.x - 2;
          const footY = Math.floor((e.y + e.h + 2) / TILE);
          const aheadTile = this.getTile(Math.floor(aheadX / TILE), footY);
          if (!isSolidTile(aheadTile) && !isOneWayTile(aheadTile)) {
            e.vx = -e.vx;
          }
        }

        // Vertical floor collision
        const prevB = e.y + e.h;
        e.y += e.vy * step;
        if (e.vy >= 0) {
          const ty = Math.floor((e.y + e.h) / TILE);
          const tx0 = Math.floor((e.x + 1) / TILE);
          const tx1 = Math.floor((e.x + e.w - 1) / TILE);
          for (let tx = tx0; tx <= tx1; tx++) {
            const tid = this.getTile(tx, ty);
            if (isSolidTile(tid) || (isOneWayTile(tid) && prevB <= ty * TILE + 4)) {
              e.y = ty * TILE - e.h;
              e.vy = (e.type === 'koopa' && e.winged) ? -215 : 0;
              break;
            }
          }
        }

        // Shell wake-up timer if left stationary
        if (e.type === 'koopa' && e.state === 'shell') {
          e.timer += step;
          if (e.timer >= 5.5) {
            e.state = 'walk';
            e.y -= 8;
            e.h = 22;
            e.vx = -32;
            e.timer = 0;
          }
        }

        // Spinning shell bowls down other enemies!
        if (e.type === 'koopa' && e.state === 'spin') {
          for (const other of this.enemies) {
            if (other === e || !other.active || other.dead || other.type === 'bowser' || other.type === 'podaboo') continue;
            if (rectsOverlap(e, other)) {
              const pts = SHELL_SCORES[Math.min(e.shellCombo, SHELL_SCORES.length - 1)];
              e.shellCombo++;
              this._flipKillEnemy(other, pts);
            }
          }
        }
      }

      if (e.vx !== 0) e.dir = Math.sign(e.vx);
      if (e.y > VIEW_H + 32 || e.x < this.cameraX - 48) {
        this.enemies.splice(i, 1);
        continue;
      }

      // Player <-> Enemy collision!
      if (!rectsOverlap(p, e)) continue;

      if (p.starTimer > 0) {
        this._flipKillEnemy(e, 200);
        continue;
      }

      // Stationary Koopa shell can be kicked from any angle!
      if (e.type === 'koopa' && e.state === 'shell') {
        const kickDir = (p.x + p.w / 2) < (e.x + e.w / 2) ? 1 : -1;
        e.state = 'spin';
        e.vx = kickDir * 198;
        e.shellCombo = 0;
        e.kickGrace = 0.16;
        this.audio.sfx('kick');
        this.addScore(400, e.x, e.y - 6);
        continue;
      }

      // Check stomp from above!
      const isStomp = p.vy > 0 && (p.y + p.h - p.vy * step) <= (e.y + e.h * 0.62);
      if (isStomp) {
        p.vy = this.input.jump ? -235 : -175;
        p.onGround = false;
        const pts = COMBO_SCORES[Math.min(p.stompCombo, COMBO_SCORES.length - 1)];
        p.stompCombo++;
        this.audio.sfx('stomp');

        if (e.type === 'goomba') {
          e.dead = true;
          e.state = 'flat';
          e.timer = 0.42;
          e.vx = 0;
          this.addScore(pts, e.x, e.y - 6);
        } else if (e.type === 'koopa') {
          if (e.winged) {
            e.winged = false;
            e.hover = false;
            e.vx = -32;
            e.vy = 0;
            this.addScore(pts, e.x, e.y - 6);
          } else if (e.state === 'walk' || e.state === 'spin') {
            e.state = 'shell';
            e.vx = 0;
            e.timer = 0;
            if (e.h > 14) { e.y += 8; e.h = 14; }
            this.addScore(pts, e.x, e.y - 6);
          }
        }
      } else if (!(e.type === 'koopa' && e.state === 'spin' && e.kickGrace > 0)) {
        this._damagePlayer();
      }
    }
  }

  _flipKillEnemy(e, pts) {
    e.dead = true;
    e.state = 'flipped';
    e.vy = -175;
    e.vx = (e.x >= this.player.x ? 1 : -1) * 40;
    this.audio.sfx('kick');
    this.addScore(pts, e.x, e.y - 6);
  }

  _updateFirebars(step) {
    const p = this.player;
    for (const fb of this.firebars) {
      fb.angle += fb.speed * step;
      for (let k = 1; k <= fb.len; k++) {
        const fx = fb.cx + Math.cos(fb.angle) * (k * 8) - 3;
        const fy = fb.cy + Math.sin(fb.angle) * (k * 8) - 3;
        if (p.starTimer <= 0 && rectsOverlap(p, { x: fx, y: fy, w: 6, h: 6 })) {
          this._damagePlayer();
          return;
        }
      }
    }
  }

  _updateBowserFlames(step) {
    const p = this.player;
    for (let i = this.bowserFlames.length - 1; i >= 0; i--) {
      const f = this.bowserFlames[i];
      f.x += f.vx * step;
      if (Math.abs(f.y - f.targetY) > 1) {
        f.y += Math.sign(f.targetY - f.y) * 32 * step;
      }
      if (f.x < this.cameraX - 32) {
        this.bowserFlames.splice(i, 1);
        continue;
      }
      if (p.starTimer <= 0 && rectsOverlap(p, f)) {
        this._damagePlayer();
        return;
      }
    }
  }

  _damagePlayer() {
    const p = this.player;
    if (p.invuln > 0 || p.starTimer > 0 || p.dead) return;
    if (p.power > 0) {
      // Classic NES power downgrade: Fire/Big -> Small + invincibility frames!
      p.power = 0;
      p.crouching = false;
      p.y += 14;
      p.h = 14;
      p.invuln = 2.1;
      this.freezeTimer = 0.45;
      this.audio.sfx('shrink');
    } else {
      this._killPlayer();
    }
  }

  _killPlayer() {
    if (this.mode === 'dying') return;
    this.audio.stopBGM();
    this.audio.sfx('die');
    this.mode = 'dying';
    this.player.dead = true;
    this.player.vx = 0;
    this.player.vy = -245;
    this.dyingTimer = 0;
  }

  _updateDying(step) {
    this.dyingTimer += step;
    if (this.dyingTimer > 0.42) {
      this.player.vy = Math.min(310, this.player.vy + 760 * step);
      this.player.y += this.player.vy * step;
    }
    if (this.dyingTimer >= 2.75) {
      this.lives--;
      if (this.lives <= 0) {
        this.mode = 'gameover';
        this.cb.onEnd?.('gameover', this.score);
      } else {
        this.savedMainLevel = null;
        this._beginStageIntro(0);
      }
    }
  }

  // ===== FLAGPOLE + CASTLE + FIREWORKS ENDING =====
  _startFlagpole() {
    this.audio.stopBGM();
    this.audio.sfx('flagpole');
    const p = this.player;
    const poleX = this.level.flagpoleX * TILE;
    const poleTopY = 3 * TILE;
    const poleBotY = 12 * TILE;
    const ratio = 1 - clamp((p.y - poleTopY) / (poleBotY - poleTopY), 0, 1);
    const pts = ratio > 0.85 ? 5000 : ratio > 0.65 ? 2000 : ratio > 0.45 ? 800 : ratio > 0.25 ? 400 : 100;
    this.addScore(pts, poleX + 12, p.y);

    p.x = poleX - 2;
    p.vx = 0;
    p.vy = 0;
    p.dir = 1;
    p.crouching = false;

    const lastDigit = this.stageTimer % 10;
    const fwCount = (lastDigit === 1 || lastDigit === 3 || lastDigit === 6) ? lastDigit : (pts === 5000 ? 3 : 0);

    this.mode = 'flagpole';
    this.flagSeq = {
      flagY: 3 * TILE + 8,
      targetY: 11 * TILE,
      phase: 'slide',
      timer: 0,
      castleDoorX: (this.level.castleX + 2) * TILE,
      fwLeft: fwCount,
      fwCooldown: 0.45,
      hidden: false,
    };
  }

  _updateFlagpoleSeq(step) {
    const p = this.player;
    const f = this.flagSeq;
    const poleBotY = 12 * TILE;

    if (f.phase === 'slide') {
      const slideSpd = 115;
      if (p.y + p.h < poleBotY) p.y = Math.min(poleBotY - p.h, p.y + slideSpd * step);
      if (f.flagY < f.targetY) f.flagY = Math.min(f.targetY, f.flagY + slideSpd * step);
      if (p.y + p.h >= poleBotY && f.flagY >= f.targetY) {
        f.phase = 'pause_off';
        f.timer = 0.35;
        p.x += 12;
        p.dir = -1;
      }
    } else if (f.phase === 'pause_off') {
      f.timer -= step;
      if (f.timer <= 0) {
        f.phase = 'walk';
        p.dir = 1;
        this.audio.sfx('stage_clear');
      }
    } else if (f.phase === 'walk') {
      p.vx = 68;
      p.x += p.vx * step;
      p.walkDist += p.vx * step * 0.14;
      // Drop down to ground row 13
      p.vy = Math.min(240, p.vy + 900 * step);
      p.y += p.vy * step;
      if (p.y + p.h >= 13 * TILE) { p.y = 13 * TILE - p.h; p.vy = 0; }
      if (p.x >= f.castleDoorX) {
        f.hidden = true;
        f.phase = 'tally';
        f.timer = 0;
      }
    } else if (f.phase === 'tally') {
      this.castleFlagY = Math.min(14, this.castleFlagY + 26 * step);
      if (this.stageTimer > 0) {
        const take = Math.min(this.stageTimer, Math.max(1, Math.round(step * 110)));
        this.stageTimer -= take;
        this.addScore(take * 50);
        if (Math.floor(this.time * 24) % 2 === 0) this.audio.sfx('coin');
      } else if (f.fwLeft > 0) {
        f.fwCooldown -= step;
        if (f.fwCooldown <= 0) {
          f.fwCooldown = 0.52;
          f.fwLeft--;
          this.audio.sfx('firework');
          this.addScore(500);
          const fx = this.cameraX + 70 + Math.random() * 140;
          const fy = 46 + Math.random() * 64;
          this.fireworks.push({ x: fx, y: fy, t: 0, dur: 0.45 });
        }
      } else {
        f.timer += step;
        if (f.timer >= 2.2) {
          this.stageIndex = this.level.nextStageIndex;
          this.checkpointReached = false;
          this._beginStageIntro(p.power);
        }
      }
    }
  }

  // ===== CASTLE 1-4 BOWSER AXE COLLAPSE & TOAD RESCUE =====
  _startAxeCollapse() {
    this.audio.stopBGM();
    this.audio.sfx('bridge_collapse');
    this.bowserFlames = [];
    const br = this.level.bridgeRange;
    this.mode = 'axe_collapse';
    this.axeSeq = {
      nextX: br.x2,
      minX: br.x1,
      bridgeY: br.y,
      tick: 0.08,
      phase: 'collapse',
      timer: 0,
      msgStep: 0,
    };
  }

  _updateAxeSeq(step) {
    const a = this.axeSeq;
    const p = this.player;
    const bowser = this.enemies.find((e) => e.type === 'bowser');

    if (a.phase === 'collapse') {
      a.tick -= step;
      if (a.tick <= 0) {
        a.tick = 0.065;
        this.setTile(a.nextX, a.bridgeY, T.AIR);
        this.audio.sfx('bridge_collapse');
        a.nextX--;
        if (a.nextX < a.minX) {
          a.phase = 'bowser_fall';
          if (bowser && !bowser.dead) {
            bowser.dead = true;
            bowser.falling = true;
            bowser.vy = 20;
            this.addScore(5000, bowser.x + 12, bowser.y);
          }
        }
      }
    } else if (a.phase === 'bowser_fall') {
      if (bowser) {
        bowser.vy = Math.min(280, bowser.vy + 520 * step);
        bowser.y += bowser.vy * step;
      }
      a.timer += step;
      if (a.timer >= 1.1) {
        a.phase = 'walk_to_toad';
        this.audio.sfx('world_clear');
      }
    } else if (a.phase === 'walk_to_toad') {
      const targetX = (this.level.toadPos.x - 1.8) * TILE;
      p.dir = 1;
      p.vx = 60;
      p.x = Math.min(targetX, p.x + p.vx * step);
      p.walkDist += p.vx * step * 0.14;
      // Follow Mario smoothly into rescue room
      this.cameraX = Math.min(this.level.width * TILE - VIEW_W, Math.max(this.cameraX, p.x - 104));
      if (p.x >= targetX) {
        p.vx = 0;
        a.phase = 'message';
        a.timer = 0;
        this.mode = 'castle_win';
      }
    } else if (a.phase === 'message') {
      a.timer += step;
      if (a.timer >= 0.4) a.msgStep = 1;
      if (a.timer >= 1.8) a.msgStep = 2;
      if (a.timer >= 5.2) {
        this.mode = 'victory';
        this.cb.onEnd?.('victory', this.score);
      }
    }
  }

  _updateParticles(step) {
    for (let i = this.shards.length - 1; i >= 0; i--) {
      const s = this.shards[i];
      s.vy += 860 * step;
      s.x += s.vx * step;
      s.y += s.vy * step;
      s.rot += step * 14;
      s.t -= step;
      if (s.t <= 0 || s.y > VIEW_H + 20) this.shards.splice(i, 1);
    }
    for (let i = this.popCoins.length - 1; i >= 0; i--) {
      const c = this.popCoins[i];
      c.vy += 860 * step;
      c.y += c.vy * step;
      c.t -= step;
      if (c.t <= 0) {
        this.floats.push({ x: c.x + 2, y: c.y, text: '200', color: '#FFFFFF', t: 0.65 });
        this.popCoins.splice(i, 1);
      }
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.y -= 26 * step;
      f.t -= step;
      if (f.t <= 0) this.floats.splice(i, 1);
    }
    for (let i = this.blockBumps.length - 1; i >= 0; i--) {
      const b = this.blockBumps[i];
      b.t += step;
      if (b.t >= b.dur) this.blockBumps.splice(i, 1);
    }
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      fw.t += step;
      if (fw.t >= fw.dur) this.fireworks.splice(i, 1);
    }
  }

  // ===== AUTHENTIC 256x240 NES RENDERER =====
  render() {
    const ctx = this.ctx;
    if (!ctx || this.sprites.headless || !this.level) return;

    const lvl = this.level;
    const cam = Math.round(this.cameraX);

    // Classic Black NES Stage Intro Intermission Card!
    if (this.mode === 'intro') {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      this._renderHUD(ctx);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(lvl.name, VIEW_W / 2, 92);
      const ms = this.sprites.mario.small.normal.idle.r;
      ctx.drawImage(ms, 98, 114);
      ctx.textAlign = 'left';
      ctx.fillText(`x  ${this.lives}`, 124, 126);
      return;
    }

    // 1. Sky / Underground / Castle background fill
    ctx.fillStyle = lvl.sky;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // 2. Classic Overworld Background Scenery (Hills, Bushes, Smiling Clouds, Castle!)
    if (lvl.theme === 'overworld') {
      this._renderOverworldScenery(ctx, cam);
    }

    // 3. Level Tiles (only visible columns!)
    const startCol = Math.max(0, Math.floor(cam / TILE) - 1);
    const endCol = Math.min(lvl.width - 1, Math.ceil((cam + VIEW_W) / TILE) + 1);
    const themeTiles = this.sprites.tiles[lvl.theme] || this.sprites.tiles.overworld;
    const qFrame = Math.floor(this.time * 6) % 4;
    const coinFrame = Math.floor(this.time * 7) % 4;
    const lavaFrame = Math.floor(this.time * 4) % 2;

    // Draw flagpole behind Mario
    if (lvl.flagpoleX) {
      this._renderFlagpole(ctx, lvl.flagpoleX * TILE - cam);
    }
    // Draw castle facade
    if (lvl.castleX) {
      this._renderCastle(ctx, lvl.castleX * TILE - cam, 13 * TILE);
    }

    // Warp Zone Text Banner in 1-2!
    if (lvl.warpZoneLabel) {
      const wz = lvl.warpZoneLabel;
      const wx = wz.x * TILE - cam;
      if (wx > -180 && wx < VIEW_W + 40) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '6px "Press Start 2P", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(wz.text, wx - 4, wz.y * TILE);
        for (const pInfo of wz.pipes) {
          ctx.fillText(pInfo.label, pInfo.x * TILE - cam + 12, (wz.y + 0.8) * TILE);
        }
      }
    }

    // Piranha plants render BEHIND pipes (so they emerge cleanly out of pipe mouths!)
    for (const e of this.enemies) {
      if (e.type === 'piranha' && !e.dead) {
        const sx = Math.round(e.x - cam);
        if (sx > -24 && sx < VIEW_W + 24) {
          const spr = (Math.floor(this.time * 7) % 2 === 0) ? this.sprites.piranha.open : this.sprites.piranha.closed;
          ctx.drawImage(spr, sx - 1, Math.round(e.y));
        }
      }
    }

    // Rising power-ups render BEHIND their spawning block while emerging
    for (const it of this.items) {
      if (it.emerging) this._renderItem(ctx, it, cam);
    }

    // Player renders behind pipe while sliding in/out!
    if (this.mode === 'pipe_in' || this.mode === 'pipe_out') {
      this._renderPlayer(ctx, cam);
    }

    for (let ty = 0; ty < ROWS; ty++) {
      for (let tx = startCol; tx <= endCol; tx++) {
        const tid = lvl.grid[ty][tx];
        if (tid === T.AIR || tid === T.HIDDEN) continue;
        let bumpY = 0;
        for (const b of this.blockBumps) {
          if (b.tx === tx && b.ty === ty) {
            bumpY = -Math.sin((b.t / b.dur) * Math.PI) * 6;
          }
        }
        const sx = tx * TILE - cam;
        const sy = Math.round(ty * TILE + bumpY);

        if (tid === T.GROUND) ctx.drawImage(themeTiles.ground, sx, sy);
        else if (tid === T.BRICK) ctx.drawImage(themeTiles.brick, sx, sy);
        else if (tid === T.QBLOCK) ctx.drawImage(this.sprites.tiles.qblock[qFrame], sx, sy);
        else if (tid === T.EMPTY) ctx.drawImage(themeTiles.empty, sx, sy);
        else if (tid === T.HARD) ctx.drawImage(themeTiles.hard, sx, sy);
        else if (tid === T.PIPE_TL) ctx.drawImage(themeTiles.pipe.tl, sx, sy);
        else if (tid === T.PIPE_TR) ctx.drawImage(themeTiles.pipe.tr, sx, sy);
        else if (tid === T.PIPE_BL) ctx.drawImage(themeTiles.pipe.bl, sx, sy);
        else if (tid === T.PIPE_BR) ctx.drawImage(themeTiles.pipe.br, sx, sy);
        else if (tid === T.TREE_L) ctx.drawImage(this.sprites.tiles.tree.l, sx, sy);
        else if (tid === T.TREE_M) ctx.drawImage(this.sprites.tiles.tree.m, sx, sy);
        else if (tid === T.TREE_R) ctx.drawImage(this.sprites.tiles.tree.r, sx, sy);
        else if (tid === T.TRUNK) ctx.drawImage(this.sprites.tiles.tree.trunk, sx, sy);
        else if (tid === T.BRIDGE) ctx.drawImage(this.sprites.tiles.bridge, sx, sy);
        else if (tid === T.LAVA_TOP) ctx.drawImage(this.sprites.tiles.lava.top[lavaFrame], sx, sy);
        else if (tid === T.LAVA_BODY) ctx.drawImage(this.sprites.tiles.lava.body, sx, sy);
        else if (tid === T.COIN) ctx.drawImage(this.sprites.items.coin[coinFrame], sx, sy);
      }
    }

    // Castle 1-4 Axe & Chain & Toad Retainer
    if (lvl.axe && (!this.axeSeq || this.axeSeq.phase === 'collapse')) {
      const axX = lvl.axe.x * TILE - cam;
      const axY = lvl.axe.y * TILE;
      ctx.drawImage(this.sprites.axe[Math.floor(this.time * 5) % 2], axX, axY);
      // Iron chain linking bridge to axe
      ctx.fillStyle = '#BCBCBC';
      ctx.fillRect(axX - 10, axY + 12, 10, 2);
      ctx.fillStyle = '#000000';
      ctx.fillRect(axX - 7, axY + 12, 2, 2);
      ctx.fillRect(axX - 3, axY + 12, 2, 2);
    }
    if (lvl.toadPos) {
      const tx = lvl.toadPos.x * TILE - cam;
      const ty = lvl.toadPos.y * TILE - 22;
      if (tx > -24 && tx < VIEW_W + 24) {
        ctx.drawImage(this.sprites.toad, Math.round(tx), Math.round(ty));
      }
    }

    // 4. Moving Platforms
    for (const pl of this.platforms) {
      const sx = Math.round(pl.x - cam);
      const sy = Math.round(pl.y);
      ctx.fillStyle = '#D82800';
      ctx.fillRect(sx, sy, pl.w, pl.h);
      ctx.fillStyle = '#FC9838';
      ctx.fillRect(sx + 1, sy + 1, pl.w - 2, 3);
      ctx.fillStyle = '#000000';
      ctx.fillRect(sx, sy + pl.h - 1, pl.w, 1);
    }

    // 5. Emerged Powerups
    for (const it of this.items) {
      if (!it.emerging) this._renderItem(ctx, it, cam);
    }

    // 6. Enemies (except piranhas already drawn behind pipes)
    for (const e of this.enemies) {
      if (e.type === 'piranha') continue;
      const sx = Math.round(e.x - cam);
      if (sx < -40 || sx > VIEW_W + 40) continue;
      this._renderEnemy(ctx, e, sx);
    }

    // 7. Rotating Fire Bars (1-4)
    const fbFrame = Math.floor(this.time * 14) % 2;
    for (const fb of this.firebars) {
      for (let k = 0; k <= fb.len; k++) {
        const fx = Math.round(fb.cx + Math.cos(fb.angle) * (k * 8) - 4 - cam);
        const fy = Math.round(fb.cy + Math.sin(fb.angle) * (k * 8) - 4);
        if (fx > -10 && fx < VIEW_W + 10) {
          ctx.drawImage(this.sprites.fireball[fbFrame], fx, fy);
        }
      }
    }

    // 8. Bowser Flames & Mario Fireballs
    for (const fl of this.bowserFlames) {
      const fx = Math.round(fl.x - cam);
      const fy = Math.round(fl.y);
      ctx.fillStyle = '#D82800';
      ctx.fillRect(fx, fy + 1, 18, 6);
      ctx.fillStyle = '#FC9838';
      ctx.fillRect(fx + 2, fy + 2, 14, 4);
      ctx.fillStyle = '#FCE0A8';
      ctx.fillRect(fx + 2, fy + 3, 7, 2);
    }
    for (const f of this.fireballs) {
      const fx = Math.round(f.x - cam);
      const fy = Math.round(f.y);
      if (f.boom > 0) {
        ctx.fillStyle = '#FCE0A8';
        ctx.fillRect(fx - 2, fy - 2, 10, 10);
        ctx.fillStyle = '#D82800';
        ctx.fillRect(fx, fy, 6, 6);
      } else {
        ctx.drawImage(this.sprites.fireball[fbFrame], fx - 1, fy - 1);
      }
    }

    // 9. Mario (normal gameplay / flagpole / castle / dying)
    if (this.mode !== 'pipe_in' && this.mode !== 'pipe_out' && !(this.flagSeq && this.flagSeq.hidden)) {
      this._renderPlayer(ctx, cam);
    }

    // 10. Pop coins, brick shards, fireworks, floating score popups
    for (const c of this.popCoins) {
      ctx.drawImage(this.sprites.items.coin[Math.floor(this.time * 18) % 4], Math.round(c.x - cam), Math.round(c.y));
    }
    const shardImg = this.sprites.brickShard[lvl.theme] || this.sprites.brickShard.overworld;
    for (const s of this.shards) {
      ctx.drawImage(shardImg, Math.round(s.x - cam), Math.round(s.y));
    }
    for (const fw of this.fireworks) {
      const r = 4 + (fw.t / fw.dur) * 16;
      const cx = Math.round(fw.x - cam);
      const cy = Math.round(fw.y);
      ctx.fillStyle = (Math.floor(fw.t * 24) % 2 === 0) ? '#FCE0A8' : '#FC9838';
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 3, 3);
      }
    }
    ctx.font = '6px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    for (const f of this.floats) {
      const fx = Math.round(f.x - cam + 6);
      const fy = Math.round(f.y);
      ctx.fillStyle = '#000000';
      ctx.fillText(f.text, fx + 1, fy + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, fx, fy);
    }

    // Castle 1-4 Classic Retainer Message!
    if (this.mode === 'castle_win' && this.axeSeq) {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      if (this.axeSeq.msgStep >= 1) {
        ctx.fillText('THANK YOU MARIO!', VIEW_W / 2, 74);
      }
      if (this.axeSeq.msgStep >= 2) {
        ctx.fillText('BUT OUR PRINCESS IS IN', VIEW_W / 2, 94);
        ctx.fillText('ANOTHER CASTLE!', VIEW_W / 2, 108);
      }
    }

    // 11. Authentic Top NES HUD!
    this._renderHUD(ctx);
  }

  _renderPlayer(ctx, cam) {
    const p = this.player;
    if (!p) return;
    // Blink during damage invulnerability
    if (p.invuln > 0 && Math.floor(this.time * 22) % 2 === 0) return;

    let palName = p.power === 2 ? 'fire' : (p.power === 1 ? 'big' : 'normal');
    if (p.starTimer > 0) {
      palName = `star${Math.floor(this.time * 18) % 3}`;
    }

    const isBig = p.power > 0;
    const set = isBig ? this.sprites.mario.big[palName] : this.sprites.mario.small[palName];
    let pose = 'idle';
    if (p.dead) pose = 'dead';
    else if (this.mode === 'flagpole') pose = isBig ? 'idle' : 'climb';
    else if (isBig && p.crouching) pose = 'crouch';
    else if (!p.onGround) pose = 'jump';
    else if (isBig && p.fireAnim > 0) pose = 'fire';
    else if (p.skidding) pose = 'skid';
    else if (Math.abs(p.vx) > 6) pose = `walk${Math.floor(p.walkDist) % 3}`;

    const entry = set[pose] || set.idle;
    const img = p.dir < 0 ? entry.l : entry.r;
    const drawX = Math.round(p.x - cam - 2);
    const drawY = Math.round(p.y + p.h - img.height);
    ctx.drawImage(img, drawX, drawY);
  }

  _renderItem(ctx, it, cam) {
    const sx = Math.round(it.x - cam - 1);
    const sy = Math.round(it.y - 2);
    const f = Math.floor(this.time * 10) % 4;
    if (it.kind === 'mushroom') ctx.drawImage(this.sprites.items.mushroom, sx, sy);
    else if (it.kind === '1up') ctx.drawImage(this.sprites.items.oneup, sx, sy);
    else if (it.kind === 'flower') ctx.drawImage(this.sprites.items.flower[f], sx, sy);
    else if (it.kind === 'star') ctx.drawImage(this.sprites.items.star[f], sx, sy);
  }

  _renderEnemy(ctx, e, sx) {
    const sy = Math.round(e.y);
    const f2 = Math.floor(this.time * 6) % 2;

    if (e.type === 'goomba') {
      const gSet = this.sprites.goomba[this.level.theme] || this.sprites.goomba.overworld;
      const img = e.state === 'flat' ? gSet.flat : (f2 === 0 ? gSet.w0 : gSet.w1);
      if (e.state === 'flipped') {
        ctx.save();
        ctx.translate(sx + 7, sy + 7);
        ctx.scale(1, -1);
        ctx.drawImage(img, -8, -8);
        ctx.restore();
      } else {
        ctx.drawImage(img, sx - 1, sy - 2);
      }
      return;
    }

    if (e.type === 'koopa') {
      const kSet = this.sprites.koopa[e.color] || this.sprites.koopa.green;
      if (e.state === 'shell' || e.state === 'spin' || e.state === 'flipped') {
        const wake = e.state === 'shell' && e.timer > 3.8 && Math.floor(this.time * 10) % 2 === 0;
        const img = wake ? kSet.wake : kSet.shell;
        if (e.state === 'flipped') {
          ctx.save();
          ctx.translate(sx + 7, sy + 7);
          ctx.scale(1, -1);
          ctx.drawImage(img, -8, -8);
          ctx.restore();
        } else {
          ctx.drawImage(img, sx - 1, sy - 2);
        }
      } else {
        const img = e.dir > 0 ? (f2 === 0 ? kSet.w0r : kSet.w1r) : (f2 === 0 ? kSet.w0l : kSet.w1l);
        ctx.drawImage(img, sx - 1, sy - 2);
        if (e.winged) {
          ctx.drawImage(this.sprites.wing[Math.floor(this.time * 10) % 2], sx + (e.dir > 0 ? 1 : 7), sy + 2);
        }
      }
      return;
    }

    if (e.type === 'podaboo') {
      const img = this.sprites.fireball[Math.floor(this.time * 14) % 2];
      ctx.drawImage(img, sx, sy, 12, 12);
      return;
    }

    if (e.type === 'bowser') {
      const img = e.mouthOpen > 0
        ? (e.dir < 0 ? this.sprites.bowser.fireL : this.sprites.bowser.fireR)
        : (e.dir < 0 ? this.sprites.bowser.walkL : this.sprites.bowser.walkR);
      ctx.drawImage(img, sx - 2, sy - 2);
    }
  }

  _renderOverworldScenery(ctx, cam) {
    // Classic repeating 48-tile NES overworld background pattern (hills, bushes, clouds)!
    const baseSpan = 48 * TILE;
    const firstRep = Math.floor((cam - 120) / baseSpan);
    const lastRep = Math.ceil((cam + VIEW_W + 120) / baseSpan);

    for (let rep = firstRep; rep <= lastRep; rep++) {
      const ox = rep * baseSpan - cam;
      // Big spotted hill & small hill
      this._drawHill(ctx, ox + 0 * TILE, 13 * TILE, 80, 35);
      this._drawHill(ctx, ox + 16 * TILE, 13 * TILE, 48, 20);
      // Smiling bushes
      this._drawBush(ctx, ox + 11.5 * TILE, 13 * TILE, 3);
      this._drawBush(ctx, ox + 23.5 * TILE, 13 * TILE, 1);
      this._drawBush(ctx, ox + 41.5 * TILE, 13 * TILE, 2);
      // Smiling clouds
      this._drawCloud(ctx, ox + 8.5 * TILE, 3.2 * TILE, 1);
      this._drawCloud(ctx, ox + 19.5 * TILE, 2.3 * TILE, 1);
      this._drawCloud(ctx, ox + 27.5 * TILE, 3.2 * TILE, 3);
      this._drawCloud(ctx, ox + 36.5 * TILE, 2.3 * TILE, 2);
    }
  }

  _drawHill(ctx, x, baseY, w, h) {
    if (x + w < 0 || x > VIEW_W) return;
    ctx.fillStyle = '#00A800';
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + w / 2, baseY - h * 1.9, x + w, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.stroke();
    // Classic hill diagonal spots
    ctx.fillStyle = '#005800';
    ctx.fillRect(Math.round(x + w * 0.44), Math.round(baseY - h * 0.55), 4, 6);
    ctx.fillRect(Math.round(x + w * 0.54), Math.round(baseY - h * 0.35), 4, 6);
    ctx.fillStyle = '#80D010';
    ctx.fillRect(Math.round(x + w * 0.42), Math.round(baseY - h * 0.55), 2, 5);
  }

  _drawBush(ctx, x, baseY, puffs) {
    const step = 12;
    const w = 16 + (puffs - 1) * step;
    if (x + w + 8 < 0 || x - 8 > VIEW_W) return;
    // Crisp dark outline silhouette first
    ctx.fillStyle = '#005800';
    for (let i = 0; i < puffs; i++) {
      const r = (puffs > 1 && i > 0 && i < puffs - 1) ? 10 : 8;
      ctx.beginPath();
      ctx.arc(x + 8 + i * step, baseY - 3, r + 1, Math.PI, 0);
      ctx.fill();
    }
    ctx.fillRect(Math.round(x), baseY - 4, w, 4);
    // Bright NES grass-green fill
    ctx.fillStyle = '#80D010';
    for (let i = 0; i < puffs; i++) {
      const r = (puffs > 1 && i > 0 && i < puffs - 1) ? 10 : 8;
      ctx.beginPath();
      ctx.arc(x + 8 + i * step, baseY - 3, r, Math.PI, 0);
      ctx.fill();
    }
    ctx.fillRect(Math.round(x + 1), baseY - 4, w - 2, 4);
    // Classic leaf accent spots
    ctx.fillStyle = '#00A800';
    for (let i = 0; i < puffs; i++) {
      ctx.fillRect(Math.round(x + 6 + i * step), baseY - 6, 3, 2);
      ctx.fillRect(Math.round(x + 4 + i * step), baseY - 3, 5, 2);
    }
  }

  _drawCloud(ctx, x, y, puffs) {
    const step = 12;
    const w = 16 + (puffs - 1) * step;
    if (x + w + 8 < 0 || x - 8 > VIEW_W) return;
    // Classic sky-blue lower outline & black contour
    ctx.fillStyle = '#000000';
    for (let i = 0; i < puffs; i++) {
      const r = (puffs > 1 && i > 0 && i < puffs - 1) ? 10 : 8;
      ctx.beginPath();
      ctx.arc(x + 8 + i * step, y + 8, r + 1, Math.PI, 0);
      ctx.fill();
    }
    ctx.fillRect(Math.round(x), Math.round(y + 7), w, 8);
    // Pure crisp white cloud body
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < puffs; i++) {
      const r = (puffs > 1 && i > 0 && i < puffs - 1) ? 10 : 8;
      ctx.beginPath();
      ctx.arc(x + 8 + i * step, y + 8, r, Math.PI, 0);
      ctx.fill();
    }
    ctx.fillRect(Math.round(x + 1), Math.round(y + 7), w - 2, 6);
    // Soft NES cyan bottom shade & cute classic eyes
    ctx.fillStyle = '#3CBCFC';
    ctx.fillRect(Math.round(x + 2), Math.round(y + 12), w - 4, 2);
    ctx.fillStyle = '#000000';
    for (let i = 0; i < puffs; i++) {
      const cx = Math.round(x + 6 + i * step);
      ctx.fillRect(cx, Math.round(y + 5), 1, 3);
      ctx.fillRect(cx + 3, Math.round(y + 5), 1, 3);
    }
  }

  _renderFlagpole(ctx, sx) {
    if (sx < -24 || sx > VIEW_W + 24) return;
    const topY = 3 * TILE;
    const botY = 12 * TILE;
    // Green flagpole shaft + golden finial ball
    ctx.fillStyle = '#80D010';
    ctx.fillRect(sx + 7, topY, 2, botY - topY);
    ctx.fillStyle = '#00A800';
    ctx.fillRect(sx + 8, topY, 1, botY - topY);
    ctx.fillStyle = '#00A800';
    ctx.beginPath();
    ctx.arc(sx + 8, topY - 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#80D010';
    ctx.fillRect(sx + 6, topY - 4, 2, 2);
    // Iconic green triangle flag!
    const fy = this.flagSeq ? Math.round(this.flagSeq.flagY) : (topY + 6);
    ctx.fillStyle = '#80D010';
    ctx.beginPath();
    ctx.moveTo(sx + 7, fy);
    ctx.lineTo(sx - 9, fy + 7);
    ctx.lineTo(sx + 7, fy + 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx + 1, fy + 5, 4, 4);
  }

  _renderCastle(ctx, sx, baseY) {
    if (sx < -90 || sx > VIEW_W + 20) return;
    const cw = 80, ch = 48;
    const topY = baseY - ch;
    const brick = this.sprites.tiles.overworld.brick;
    // Castle flag rising on clear!
    if (this.castleFlagY > 0) {
      const fx = sx + 38;
      const fy = Math.round(topY - 24 - this.castleFlagY);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(fx, fy, 2, 16);
      ctx.fillStyle = '#D82800';
      ctx.fillRect(fx + 2, fy, 12, 9);
      ctx.fillStyle = '#F8D820';
      ctx.fillRect(fx + 6, fy + 3, 4, 3);
    }
    // Upper tower (3 tiles wide)
    for (let x = 1; x <= 3; x++) {
      ctx.drawImage(brick, sx + x * 16, topY - 24);
      ctx.drawImage(brick, sx + x * 16, topY - 12);
    }
    // Tower battlements
    ctx.fillStyle = '#C84C0C';
    for (let x = 16; x < 64; x += 10) ctx.fillRect(sx + x, topY - 30, 6, 6);
    // Tower windows
    ctx.fillStyle = '#000000';
    ctx.fillRect(sx + 24, topY - 18, 8, 12);
    ctx.fillRect(sx + 48, topY - 18, 8, 12);
    // Main lower castle wall (5 tiles wide x 3 tiles tall)
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 5; x++) {
        ctx.drawImage(brick, sx + x * 16, topY + y * 16);
      }
    }
    // Lower battlements
    ctx.fillStyle = '#C84C0C';
    for (let x = 0; x < cw; x += 10) ctx.fillRect(sx + x, topY - 5, 6, 5);
    // Arched black doorway!
    ctx.fillStyle = '#000000';
    ctx.fillRect(sx + 32, baseY - 26, 16, 26);
    ctx.beginPath();
    ctx.arc(sx + 40, baseY - 26, 8, Math.PI, 0);
    ctx.fill();
  }

  _renderHUD(ctx) {
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.textAlign = 'left';

    const drawTxt = (txt, x, y) => {
      ctx.fillStyle = '#000000';
      ctx.fillText(txt, x + 1, y + 1);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(txt, x, y);
    };

    const scoreStr = String(this.score).padStart(6, '0');
    const coinStr = String(this.coins).padStart(2, '0');
    const timeStr = this.mode === 'title' ? '   ' : String(this.stageTimer).padStart(3, '0');

    drawTxt('MARIO', 18, 14);
    drawTxt(scoreStr, 18, 24);

    // Flashing miniature coin glyph
    const cf = Math.floor(this.time * 5) % 4;
    ctx.fillStyle = cf === 2 ? '#C84C0C' : '#F8D820';
    ctx.fillRect(88, 17, 5, 7);
    ctx.fillStyle = '#FCE0A8';
    ctx.fillRect(89, 18, 2, 5);
    drawTxt(`x${coinStr}`, 96, 24);

    drawTxt('WORLD', 140, 14);
    drawTxt(this.level ? this.level.id : '1-1', 148, 24);

    drawTxt('TIME', 204, 14);
    drawTxt(timeStr, 208, 24);
  }
}
