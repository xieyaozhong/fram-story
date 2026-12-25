// METAL SLUG (越南大戰) — 60fps Run-and-Gun Core Engine
// 8-Way Aiming, Auto Close-Range Knife Slash, 6 Iconic Weapons, Bouncing Grenades,
// SV-001 Metal Slug Tank (Board/Drive/Cannon/Self-Destruct Slug Attack), P.O.W.s & 3 Multi-Part Bosses!

import {
  HERO_ROSTER, WEAPON_META,
  drawMissionBackground, drawPlatform, drawHero, drawMetalSlug, drawPOW, drawEnemy, drawCorpse, drawDebris, drawProp, drawPickup, drawBoss, drawExplosionSprite,
} from './sprites.js';
import { WORLD_W, WORLD_H, GROUND_Y, MISSIONS } from './levels.js';

const GRAVITY = 720;

export class MetalSlugGame {
  constructor(canvas, audio, hooks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dprScale = 2; // 960x540 HD pixel backing store over 480x270 logical world!
    this.canvas.width = WORLD_W * this.dprScale;
    this.canvas.height = WORLD_H * this.dprScale;
    this.audio = audio;
    this.hooks = hooks; // { onHudUpdate, onMissionClear, onGameOver, onAllClear }

    this.state = 'title'; // title | playing | paused | mission_clear | gameover | all_clear
    this.hero = HERO_ROSTER[0];
    this.missionIdx = 0;
    this.score = 0;
    this.hiScore = this._loadHiScore();
    this.lives = 3;
    this.totalPowsRescued = 0;
    this.missionPows = 0;
    this.kills = 0;

    this.input = {
      left: false, right: false, up: false, down: false,
      fire: false, jump: false, bomb: false, slug: false,
    };
    this._prevJump = false;
    this._prevBomb = false;
    this._prevSlug = false;
    this._prevFire = false;

    this.time = 0;
    this.missionTimer = 60;
    this.shake = 0;
    this.camX = 0;
    this.camLockX = null;
    this.goArrowTimer = 0;
    this.banner = null; // { title, sub, timer, color }

    this.player = null;
    this.tank = null;
    this.boss = null;
    this.enemies = [];
    this.pows = [];
    this.props = [];
    this.pickups = [];
    this.pBullets = [];
    this.eBullets = [];
    this.grenades = [];
    this.particles = [];
    this.blasts = [];
    this.corpses = [];
    this.debris = [];
    this.casings = [];
    this.popups = [];
    this.spawnWaves = [];
    this.bossDeathSeq = 0;
    this.hitstop = 0;
    this.screenFlash = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.stepDustCd = 0;

    this._raf = null;
    this._lastTs = 0;
    this._hudAccum = 0;
  }

  _loadHiScore() {
    try { return Number(localStorage.getItem('metalslug_hiscore_v1') || 50000); } catch { return 50000; }
  }
  _saveHiScore() {
    if (this.score > this.hiScore) {
      this.hiScore = this.score;
      try { localStorage.setItem('metalslug_hiscore_v1', String(this.hiScore)); } catch {}
    }
  }

  startCampaign(heroId = 'marco', missionIdx = 0) {
    this.hero = HERO_ROSTER.find((h) => h.id === heroId) || HERO_ROSTER[0];
    this.score = 0;
    this.lives = 3;
    this.totalPowsRescued = 0;
    this.kills = 0;
    this.loadMission(missionIdx);
  }

  continueArcade() {
    this.lives = 3;
    this.score = Math.floor(this.score * 0.5);
    this.state = 'playing';
    this.player.alive = true;
    this.player.invuln = 2.8;
    this.player.y = GROUND_Y - 145;
    this.player.vy = 55;
    this.player.onGround = false;
    this.player.parachuting = true;
    this.player.weapon = this.hero.startWeapon;
    this.player.ammo = this.hero.startAmmo;
    this.player.bombs = Math.max(this.player.bombs, this.hero.startBombs);
    this.showBanner('CONTINUE!', '重返前線！', 1.6, '#ffe45e');
    this.audio.announce('GO!');
    this.audio.playTrack(this.boss ? 'boss' : this.mission.bgm);
  }

  loadMission(idx) {
    this.missionIdx = idx;
    this.mission = MISSIONS[idx] || MISSIONS[0];
    this.state = 'playing';
    this.missionTimer = 60;
    this.missionPows = 0;
    this.camX = 0;
    this.camLockX = null;
    this.goArrowTimer = 0;
    this.shake = 0;
    this.boss = null;
    this.bossDeathSeq = 0;

    const prevWeapon = this.player?.weapon || this.hero.startWeapon;
    const prevAmmo = this.player?.ammo ?? this.hero.startAmmo;
    const prevBombs = Math.max(this.hero.startBombs, this.player?.bombs || this.hero.startBombs);

    this.player = {
      hero: this.hero,
      x: 74,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      crouch: false,
      aimAngle: 0,
      weapon: idx === 0 ? this.hero.startWeapon : prevWeapon,
      ammo: idx === 0 ? this.hero.startAmmo : prevAmmo,
      bombs: idx === 0 ? this.hero.startBombs : prevBombs,
      fireCd: 0,
      fireAnim: 0,
      knifeTimer: 0,
      invuln: 2.0,
      alive: true,
      respawnTimer: 0,
      inTank: false,
      parachuting: false,
      walkPhase: 0,
    };

    // SV-001 Metal Slug Tank parked mid-mission waiting to be boarded!
    this.tank = {
      x: this.mission.tankSpawnX,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      crouch: false,
      hp: 3 + (this.hero.tankArmorBonus || 0),
      maxHp: 3 + (this.hero.tankArmorBonus || 0),
      occupied: false,
      alive: true,
      vulcanAngle: 0,
      vulcanCd: 0,
      vulcanFlash: 0,
      cannonCd: 0,
      cannonRecoil: 0,
      wheelPhase: 0,
      selfDestruct: false,
      selfDestructTimer: 0,
      invuln: 0,
    };

    this.enemies = [];
    this.pBullets = [];
    this.eBullets = [];
    this.grenades = [];
    this.particles = [];
    this.blasts = [];
    this.corpses = [];
    this.debris = [];
    this.casings = [];
    this.popups = [];
    this.hitstop = 0;
    this.screenFlash = 0;
    this.comboCount = 0;
    this.comboTimer = 0;

    this.props = this.mission.props.map((pr, i) => ({
      id: i,
      kind: pr.kind,
      x: pr.x,
      y: GROUND_Y,
      w: pr.kind === 'tower' ? 54 : (pr.kind === 'sandbag' ? 36 : 26),
      h: pr.kind === 'tower' ? 88 : (pr.kind === 'sandbag' ? 16 : 28),
      hp: pr.kind === 'tower' ? 28 : (pr.kind === 'barrel' ? 4 : 10),
      drop: pr.drop || null,
      hitFlash: 0,
      alive: true,
    }));

    this.pows = this.mission.pows.map((pw, i) => ({
      id: i,
      x: pw.x,
      y: GROUND_Y,
      facing: -1,
      state: 'tied', // tied | salute | flee
      timer: 0,
      drop: pw.drop,
      alive: true,
    }));

    this.pickups = [];
    this.spawnWaves = this.mission.spawns.map((w) => ({ ...w, spawned: false }));

    this.showBanner(`${this.mission.code} START!`, `${this.mission.name} · ${this.mission.enName}`, 1.5, '#ffe45e');
    this.audio.unlock();
    this.audio.playTrack(this.mission.bgm);
    this.audio.announce(`Mission ${this.mission.id}, Start!`);
    this._emitHud();
  }

  showBanner(title, sub = '', dur = 2.0, color = '#ffe45e') {
    this.banner = { title, sub, timer: dur, maxTimer: dur, color };
  }

  addPopup(x, y, text, color = '#ffe868') {
    this.popups.push({ x, y, text, color, life: 0.95, vy: -28 });
  }

  addScore(pts, x = null, y = null, label = null) {
    this.score += pts;
    this._saveHiScore();
    if (x !== null && y !== null) {
      this.addPopup(x, y, label || `+${pts}`, pts >= 1000 ? '#ffe852' : '#ffffff');
    }
  }

  startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - this._lastTs) / 1000);
      this._lastTs = now;
      if (this.state === 'playing') {
        this.update(dt);
      } else if (this.state === 'mission_clear' || this.state === 'all_clear') {
        this.time += dt;
        this._updateParticles(dt);
      }
      this.render();
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  stopLoop() {
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
  }

  togglePause() {
    if (this.state === 'playing') this.state = 'paused';
    else if (this.state === 'paused') this.state = 'playing';
    this._emitHud();
  }

  // ==================== MAIN SIMULATION STEP ====================
  update(dt) {
    this.time += dt;
    if (this.screenFlash > 0) this.screenFlash = Math.max(0, this.screenFlash - dt * 5.2);
    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - dt);
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 14);
      return;
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 22);
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.comboCount = 0;
    }
    if (this.banner) {
      this.banner.timer -= dt;
      if (this.banner.timer <= 0) this.banner = null;
    }
    if (this.goArrowTimer > 0) this.goArrowTimer -= dt;

    // Arcade countdown timer (slow authentic NeoGeo pace)
    this.missionTimer = Math.max(0, this.missionTimer - dt * 0.25);

    this._updatePlayer(dt);
    this._updateTank(dt);
    this._checkSpawns();
    for (const pr of this.props) {
      if (pr.hitFlash > 0) pr.hitFlash = Math.max(0, pr.hitFlash - dt);
    }
    this._updateEnemies(dt);
    this._updateBoss(dt);
    this._updatePOWs(dt);
    this._updateBullets(dt);
    this._updateGrenades(dt);
    this._updatePickups(dt);
    this._updateParticles(dt);
    this._updateCamera(dt);

    // Edge-trigger latch
    this._prevJump = this.input.jump;
    this._prevBomb = this.input.bomb;
    this._prevSlug = this.input.slug;
    this._prevFire = this.input.fire;

    this._hudAccum += dt;
    if (this._hudAccum >= 0.08) {
      this._hudAccum = 0;
      this._emitHud();
    }
  }

  _updatePlayer(dt) {
    const p = this.player;
    const inp = this.input;
    const jumpPressed = inp.jump && !this._prevJump;
    const bombPressed = inp.bomb && !this._prevBomb;
    const slugPressed = inp.slug && !this._prevSlug;

    if (!p.alive) {
      p.respawnTimer -= dt;
      if (p.respawnTimer <= 0) {
        if (this.lives > 0) {
          p.alive = true;
          p.inTank = false;
          p.x = Math.max(this.camX + 64, p.x - 30);
          p.y = GROUND_Y - 145;
          p.vx = 0;
          p.vy = 55;
          p.onGround = false;
          p.parachuting = true;
          p.invuln = 2.8;
          p.weapon = this.hero.startWeapon;
          p.ammo = this.hero.startAmmo;
          p.bombs = Math.max(p.bombs, 10);
        } else {
          this.state = 'gameover';
          this.audio.stopTrack();
          this.audio.announce('Game Over!');
          this.hooks.onGameOver?.();
        }
      }
      return;
    }

    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
    if (p.fireCd > 0) p.fireCd = Math.max(0, p.fireCd - dt);
    if (p.fireAnim > 0) p.fireAnim = Math.max(0, p.fireAnim - dt);
    if (p.knifeTimer > 0) p.knifeTimer = Math.max(0, p.knifeTimer - dt);

    // --- RIDING INSIDE SV-001 METAL SLUG TANK! ---
    if (p.inTank && this.tank && this.tank.alive) {
      const tk = this.tank;
      if (inp.left) { tk.vx = -108; tk.facing = -1; }
      else if (inp.right) { tk.vx = 108; tk.facing = 1; }
      else { tk.vx *= 0.72; if (Math.abs(tk.vx) < 4) tk.vx = 0; }
      tk.crouch = inp.down && tk.onGround;

      // Aim 360-degree Vulcan Gatling!
      let wantAngle = 0;
      if (inp.up && (inp.left || inp.right)) wantAngle = -Math.PI / 4;
      else if (inp.up) wantAngle = -Math.PI / 2;
      else if (inp.down && !tk.onGround) wantAngle = Math.PI / 2;
      tk.vulcanAngle += (wantAngle - tk.vulcanAngle) * Math.min(1, dt * 16);

      // Eject OR Self-Destruct SLUG ATTACK! (Down + Jump OR Slug Button!)
      if ((inp.down && jumpPressed) || slugPressed) {
        p.inTank = false;
        tk.occupied = false;
        p.x = tk.x;
        p.y = tk.y - 34;
        p.vy = -270;
        p.onGround = false;
        p.invuln = 1.6;
        this.audio.sfx('jump');
        // If holding forward or slugPressed while Boss/enemies ahead -> FLAMING SLUG ATTACK!!
        if (slugPressed || inp.right || inp.fire) {
          tk.selfDestruct = true;
          tk.selfDestructTimer = 1.1;
          tk.facing = 1;
          tk.vx = 250;
          this.showBanner('SLUG ATTACK!!', '戰車自爆特攻衝撞！', 1.4, '#ff6a28');
          this.audio.sfx('cannon');
        }
        return;
      }

      // Tank Jump!
      if (jumpPressed && tk.onGround && !inp.down) {
        tk.vy = -275;
        tk.onGround = false;
        this.audio.sfx('jump');
      }

      // Vulcan Gatling rapid fire!
      if (inp.fire && tk.vulcanCd <= 0) {
        tk.vulcanCd = 0.085;
        tk.vulcanFlash = 0.06;
        this.audio.sfx('H');
        const ang = tk.facing > 0 ? tk.vulcanAngle : (Math.PI - tk.vulcanAngle);
        const mx = tk.x + tk.facing * 14 + Math.cos(ang) * 14;
        const my = tk.y - 22 + Math.sin(ang) * 14;
        this._spawnPlayerBullet(mx, my, ang + (Math.random() - 0.5) * 0.07, 460, 4.2 * (this.hero.tankArmorBonus ? 1.25 : 1), 'vulcan');
        this._spawnCasing(tk.x, tk.y - 24, -tk.facing);
      }

      // Heavy Main AP Cannon (Bomb key!)
      if (bombPressed && tk.cannonCd <= 0 && p.bombs > 0) {
        p.bombs--;
        tk.cannonCd = 0.42;
        tk.cannonRecoil = 0.22;
        this.shake = Math.max(this.shake, 5);
        this.audio.sfx('cannon');
        this.grenades.push({
          kind: 'shell',
          x: tk.x + tk.facing * 32,
          y: tk.y - 31,
          vx: tk.facing * 290,
          vy: -75,
          bounces: 0,
          dmg: 32 * (this.hero.tankArmorBonus ? 1.25 : 1),
          radius: 44,
          life: 2.0,
        });
      }

      p.x = tk.x;
      p.y = tk.y;
      p.facing = tk.facing;
      return;
    }

    // --- ON-FOOT MOVEMENT & 8-WAY AIMING ---
    p.crouch = inp.down && p.onGround;
    const speed = p.crouch ? 58 : 138;
    if (inp.left) { p.vx = -speed; p.facing = -1; }
    else if (inp.right) { p.vx = speed; p.facing = 1; }
    else { p.vx = 0; }
    if (p.onGround && Math.abs(p.vx) > 5) {
      p.walkPhase = (p.walkPhase || 0) + Math.abs(p.vx) * dt * (p.crouch ? 0.14 : 0.155);
    } else if (p.onGround) {
      p.walkPhase = 0;
    }

    // Smooth 8-way aim angle (with diagonal sweep for Heavy Machine Gun!)
    let targetAim = 0;
    if (inp.up && (inp.left || inp.right)) targetAim = -Math.PI / 4;
    else if (inp.up) targetAim = -Math.PI / 2;
    else if (inp.down && !p.onGround) targetAim = Math.PI / 2;
    const aimSpeed = p.weapon === 'H' ? 14 : 30;
    p.aimAngle += (targetAim - p.aimAngle) * Math.min(1, dt * aimSpeed);

    // Jump OR Board parked SV-001 Tank!
    if (jumpPressed || slugPressed) {
      if (this.tank && this.tank.alive && !this.tank.occupied && !this.tank.selfDestruct && Math.abs(p.x - this.tank.x) < 38 && Math.abs(p.y - this.tank.y) < 36) {
        // BOARD THE METAL SLUG!
        p.inTank = true;
        this.tank.occupied = true;
        p.x = this.tank.x;
        p.y = this.tank.y;
        this.audio.sfx('tank_board');
        this.showBanner('SV-001 METAL SLUG!', '已駕駛合金彈頭戰車！（↓+跳躍 或 SLUG 鍵彈射自爆）', 1.8, '#8be8ff');
        this._emitHud();
        return;
      }
      if (jumpPressed && p.onGround) {
        p.vy = -318;
        p.onGround = false;
        this.audio.sfx('jump');
      }
    }

    // Physics & jump-through platforms (with iconic gentle parachute glide on respawn!)
    const prevY = p.y;
    const wasOnGround = p.onGround;
    if (p.parachuting && (inp.down || inp.fire)) p.parachuting = false;
    if (p.parachuting) {
      p.vy = Math.min(82, p.vy + GRAVITY * 0.22 * dt);
    } else {
      p.vy += GRAVITY * dt;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    p.onGround = false;
    // Check elevated platforms when falling
    if (p.vy >= 0 && !inp.down) {
      for (const pl of this.mission.platforms) {
        if (p.x >= pl.x - 8 && p.x <= pl.x + pl.w + 8 && prevY <= pl.y + 4 && p.y >= pl.y) {
          p.y = pl.y;
          p.vy = 0;
          p.onGround = true;
          p.parachuting = false;
          break;
        }
      }
    }
    if (p.y >= GROUND_Y) {
      p.y = GROUND_Y;
      p.vy = 0;
      p.onGround = true;
      p.parachuting = false;
    }
    // Landing impact dust burst & running footstep dust puffs!
    if (p.onGround && !wasOnGround) {
      this._spawnDust(p.x, p.y - 1, 5);
    }
    if (this.stepDustCd > 0) this.stepDustCd -= dt;
    if (p.onGround && Math.abs(p.vx) > 65 && this.stepDustCd <= 0) {
      this.stepDustCd = 0.13;
      this._spawnDust(p.x - p.facing * 6, p.y - 1, 2);
    }

    // Clamp to camera & stage bounds
    const maxRight = this.camLockX !== null ? this.camLockX + WORLD_W - 18 : this.mission.length - 16;
    p.x = Math.max(this.camX + 14, Math.min(maxRight, p.x));

    // --- FIRE / AUTO CLOSE-RANGE KNIFE SLASH! ---
    const wantFire = p.weapon === 'pistol' ? (inp.fire && (!this._prevFire || p.fireCd <= 0)) : inp.fire;
    if (wantFire && p.fireCd <= 0) {
      // Check close-range Knife target (enemy soldier or tied P.O.W. right in front!)
      const knifeTarget = this._findKnifeTarget(p);
      if (knifeTarget) {
        p.knifeTimer = 0.16;
        p.fireCd = 0.2;
        this.audio.sfx('knife');
        if (knifeTarget.type === 'pow') {
          this._freePOW(knifeTarget.ref);
        } else {
          this._damageEnemy(knifeTarget.ref, 12 * this.hero.dmgMult, p.facing, false, 'knife');
          this._spawnSparks(knifeTarget.ref.x, knifeTarget.ref.y - 20, '#ffffff', 7);
          this.hitstop = Math.max(this.hitstop, 0.028);
        }
      } else {
        this._firePlayerWeapon(p);
      }
    }

    // --- BOUNCING GRENADE THROW ---
    if (bombPressed && p.bombs > 0) {
      p.bombs--;
      this.audio.sfx('grenade_throw');
      this.grenades.push({
        kind: 'grenade',
        x: p.x + p.facing * 8,
        y: p.y - (p.crouch ? 16 : 26),
        vx: p.facing * 175 + p.vx * 0.35,
        vy: -215,
        bounces: 1,
        dmg: 26 * (this.hero.bombMult || 1),
        radius: 42 * (this.hero.bombMult || 1),
        life: 1.8,
      });
    }
  }

  _findKnifeTarget(p) {
    // Tied POW right in front?
    for (const pw of this.pows) {
      if (pw.alive && pw.state === 'tied') {
        const dx = (pw.x - p.x) * p.facing;
        if (dx >= -6 && dx <= 34 && Math.abs(pw.y - p.y) < 30) return { type: 'pow', ref: pw };
      }
    }
    // Close humanoid rebel soldier?
    for (const e of this.enemies) {
      if (!e.alive || e.isVehicle) continue;
      const dx = (e.x - p.x) * p.facing;
      if (dx >= -6 && dx <= 34 && Math.abs(e.y - p.y) < 34) return { type: 'enemy', ref: e };
    }
    return null;
  }

  _firePlayerWeapon(p) {
    const w = p.weapon;
    const dm = this.hero.dmgMult || 1;
    const worldAng = p.facing > 0 ? p.aimAngle : (Math.PI - p.aimAngle);
    const originX = p.x + p.facing * 6 + Math.cos(worldAng) * 14;
    const originY = p.y - (p.crouch ? 15 : 22) + Math.sin(worldAng) * 14;

    p.fireAnim = 0.1;
    this.audio.sfx(w);

    if (w === 'pistol') {
      p.fireCd = this.hero.id === 'marco' ? 0.12 : 0.15;
      this._spawnPlayerBullet(originX, originY, worldAng, 420, 3.0 * dm, 'pistol');
      this._spawnCasing(p.x, p.y - 22, -p.facing);
    } else if (w === 'H') {
      p.fireCd = 0.068;
      p.ammo--;
      const spread = (Math.random() - 0.5) * 0.11;
      this._spawnPlayerBullet(originX, originY, worldAng + spread, 480, 3.6 * dm, 'H');
      this._spawnCasing(p.x, p.y - 22, -p.facing);
    } else if (w === 'S') {
      p.fireCd = 0.42;
      p.ammo--;
      this.shake = Math.max(this.shake, 4.5);
      // Iconic Metal Slug giant Shotgun blast wave (hits wide cone instantly!)
      this._spawnShotgunBlast(originX, originY, worldAng, 22 * dm);
    } else if (w === 'R') {
      p.fireCd = 0.34;
      p.ammo--;
      this.shake = Math.max(this.shake, 3);
      this._spawnPlayerBullet(originX, originY, worldAng, 290, 18 * dm, 'R');
    } else if (w === 'F') {
      p.fireCd = 0.16;
      p.ammo--;
      for (let i = 0; i < 2; i++) {
        this._spawnPlayerBullet(originX, originY, worldAng + (Math.random() - 0.5) * 0.14, 210 + i * 35, 6.5 * dm, 'F');
      }
    } else if (w === 'L') {
      p.fireCd = 0.075;
      p.ammo--;
      this._spawnPlayerBullet(originX, originY, worldAng, 640, 4.6 * dm, 'L');
    }

    if (w !== 'pistol' && p.ammo <= 0) {
      p.weapon = 'pistol';
      p.ammo = Infinity;
    }
  }

  _spawnPlayerBullet(x, y, ang, speed, dmg, kind) {
    this.pBullets.push({
      x, y,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      ang,
      dmg,
      kind,
      pierce: kind === 'L' || kind === 'F',
      hitIds: new Set(),
      life: kind === 'F' ? 0.55 : 1.1,
    });
  }

  _spawnShotgunBlast(x, y, ang, dmg) {
    // Iconic NeoGeo billowing multi-plume Shotgun cone blast wave!
    this.blasts.push({
      x: x + Math.cos(ang) * 28,
      y: y + Math.sin(ang) * 28,
      size: 46,
      life: 0.24,
      maxLife: 0.24,
    });
    this.blasts.push({
      x: x + Math.cos(ang) * 56,
      y: y + Math.sin(ang) * 56,
      size: 60,
      life: 0.28,
      maxLife: 0.28,
    });
    for (let i = 0; i < 20; i++) {
      const a = ang + (Math.random() - 0.5) * 0.58;
      const sp = 140 + Math.random() * 260;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        size: 5 + Math.random() * 6,
        color: i % 3 === 0 ? '#ffffff' : (i % 2 === 0 ? '#ffe468' : '#ff6818'),
        life: 0.24 + Math.random() * 0.14, maxLife: 0.38,
      });
    }
    const cx = x + Math.cos(ang) * 48;
    const cy = y + Math.sin(ang) * 48;
    const hitR = 56;

    let hitAny = false;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (Math.hypot(e.x - cx, (e.y - e.h * 0.5) - cy) < hitR + e.w * 0.4) {
        this._damageEnemy(e, dmg, Math.cos(ang) >= 0 ? 1 : -1, true, 'S');
        hitAny = true;
      }
    }
    if (hitAny) this.hitstop = Math.max(this.hitstop, 0.032);
    for (const pr of this.props) {
      if (!pr.alive) continue;
      if (Math.hypot(pr.x - cx, (pr.y - pr.h * 0.5) - cy) < hitR + 14) this._damageProp(pr, dmg);
    }
    for (const pw of this.pows) {
      if (pw.alive && pw.state === 'tied' && Math.hypot(pw.x - cx, (pw.y - 16) - cy) < hitR + 12) this._freePOW(pw);
    }
    if (this.boss && this.boss.alive && Math.hypot(this.boss.x - cx, (this.boss.y - 54) - cy) < hitR + 68) {
      this._damageBoss(dmg);
    }
  }

  _updateTank(dt) {
    const tk = this.tank;
    if (!tk || !tk.alive) return;
    if (tk.vulcanCd > 0) tk.vulcanCd -= dt;
    if (tk.vulcanFlash > 0) tk.vulcanFlash -= dt;
    if (tk.cannonCd > 0) tk.cannonCd -= dt;
    if (tk.cannonRecoil > 0) tk.cannonRecoil -= dt;
    if (tk.invuln > 0) tk.invuln -= dt;

    tk.vy += GRAVITY * dt;
    tk.x += tk.vx * dt;
    tk.y += tk.vy * dt;
    tk.wheelPhase += tk.vx * dt * 0.08;
    if (tk.y >= GROUND_Y) { tk.y = GROUND_Y; tk.vy = 0; tk.onGround = true; }

    // Clamp occupied tank + SV-001 diesel exhaust smoke & tread dust!
    if (tk.occupied) {
      const maxRight = this.camLockX !== null ? this.camLockX + WORLD_W - 26 : this.mission.length - 26;
      tk.x = Math.max(this.camX + 26, Math.min(maxRight, tk.x));
      if (Math.abs(tk.vx) > 20 && tk.onGround && Math.random() < dt * 18) {
        this._spawnDust(tk.x - tk.facing * 24, tk.y - 2, 1);
        this.particles.push({
          x: tk.x - tk.facing * 20, y: tk.y - 36,
          vx: -tk.facing * 18 + (Math.random() - 0.5) * 12, vy: -24 - Math.random() * 16,
          size: 4.5, color: 'rgba(85, 92, 102, 0.58)', life: 0.36, maxLife: 0.36,
        });
      }
      // Crush enemy foot soldiers under SV-001 caterpillar treads!!
      if (Math.abs(tk.vx) > 30) {
        for (const e of this.enemies) {
          if (e.alive && !e.isVehicle && Math.abs(e.x - tk.x) < 28 && Math.abs(e.y - tk.y) < 26) {
            this._damageEnemy(e, 99, tk.facing, true, 'crush');
          }
        }
      }
    }

    // FLAMING SELF-DESTRUCT SLUG ATTACK!!
    if (tk.selfDestruct) {
      tk.selfDestructTimer -= dt;
      this.particles.push({
        x: tk.x - 18, y: tk.y - 18 - Math.random() * 14,
        vx: -40, vy: -30 - Math.random() * 40,
        size: 7, color: Math.random() < 0.5 ? '#ff7018' : '#ffe868', life: 0.35, maxLife: 0.35,
      });
      let hitSomething = false;
      for (const e of this.enemies) {
        if (e.alive && Math.abs(e.x - tk.x) < 38 && Math.abs(e.y - tk.y) < 44) {
          hitSomething = true; break;
        }
      }
      if (this.boss && this.boss.alive && Math.abs(this.boss.x - tk.x) < 88) hitSomething = true;
      if (hitSomething || tk.selfDestructTimer <= 0) {
        tk.alive = false;
        this._spawnExplosion(tk.x, tk.y - 24, 2.2, true);
        this._spawnDebris(tk.x, tk.y - 20, 'metal', 14);
        this.audio.sfx('big_explosion');
        this.hitstop = 0.055;
        this.screenFlash = 0.85;
        this.shake = 14;
        // MASSIVE SLUG ATTACK DAMAGE!
        for (const e of this.enemies) {
          if (e.alive && Math.hypot(e.x - tk.x, e.y - tk.y) < 115) {
            this._damageEnemy(e, 120, 1, true);
          }
        }
        if (this.boss && this.boss.alive && Math.abs(this.boss.x - tk.x) < 135) {
          this._damageBoss(140);
          this.addPopup(this.boss.x, this.boss.y - 90, 'SLUG ATTACK -140!!', '#ff7828');
        }
      }
    }
  }

  _checkSpawns() {
    for (const w of this.spawnWaves) {
      if (!w.spawned && this.player.x >= w.triggerX) {
        w.spawned = true;
        if (w.lockX !== undefined) {
          this.camLockX = w.lockX;
        }
        for (const spec of w.enemies) {
          this._spawnEnemy(spec);
        }
      }
    }

    // Release camera lock when all on-screen / ambush enemies are defeated!
    if (this.camLockX !== null && !this.boss) {
      const remaining = this.enemies.filter((e) => e.alive && e.x < this.camLockX + WORLD_W + 140);
      if (remaining.length === 0) {
        this.camLockX = null;
        this.goArrowTimer = 3.2;
        this.audio.sfx('pickup');
      }
    }

    // Trigger Mission Boss at end of stage!
    if (!this.boss && this.player.x >= this.mission.bossX - 310) {
      this._spawnBoss();
    }
  }

  _spawnEnemy(spec) {
    const isVeh = ['sarubia', 'dicokka', 'guntruck', 'rshobu'].includes(spec.kind);
    const stats = {
      rifleman: { hp: 3, w: 18, h: 36, score: 100 },
      arab:     { hp: 4, w: 18, h: 36, score: 150 },
      shield:   { hp: 10, w: 22, h: 36, score: 250 },
      bazooka:  { hp: 5, w: 20, h: 36, score: 200 },
      commando: { hp: 8, w: 20, h: 36, score: 350 },
      officer:  { hp: 8, w: 20, h: 36, score: 500 },
      guntruck: { hp: 30, w: 68, h: 38, score: 1000 },
      sarubia:  { hp: 36, w: 56, h: 42, score: 1500 },
      dicokka:  { hp: 48, w: 66, h: 42, score: 2000 },
      rshobu:   { hp: 34, w: 56, h: 32, score: 2000 },
    }[spec.kind] || { hp: 4, w: 18, h: 36, score: 100 };

    this.enemies.push({
      id: Math.random().toString(36).slice(2),
      kind: spec.kind,
      isVehicle: isVeh,
      x: spec.x,
      y: spec.y ?? GROUND_Y,
      baseY: spec.y ?? GROUND_Y,
      vx: 0,
      vy: 0,
      facing: -1,
      hp: stats.hp,
      maxHp: stats.hp,
      w: stats.w,
      h: stats.h,
      score: stats.score,
      fireCd: 0.75 + Math.random() * 1.0,
      fireAnim: 0,
      aimTelegraph: 0,
      burstLeft: 0,
      burstCd: 0,
      crouching: false,
      crouchTimer: 0,
      hitFlash: 0,
      alertTimer: 0.65,
      alertJump: isVeh ? 0 : 0.22,
      shieldShake: 0,
      flipTimer: 0,
      flipAngle: 0,
      flipCd: 1.6 + Math.random() * 1.8,
      shoutTimer: spec.kind === 'officer' ? 1.1 : 0,
      shoutText: spec.kind === 'officer' ? 'FIRE!' : '',
      shoutCd: 3.0,
      walkPhase: Math.random() * 6,
      bankAngle: 0,
      dustCd: 0,
      seed: Math.random() * 10,
      alive: true,
    });
  }

  _updateEnemies(dt) {
    const px = this.player.x;
    const py = this.player.y;

    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.alertTimer > 0) e.alertTimer -= dt;
      if (e.alertJump > 0) e.alertJump = Math.max(0, e.alertJump - dt);
      if (e.fireAnim > 0) e.fireAnim = Math.max(0, e.fireAnim - dt);
      if (e.aimTelegraph > 0) e.aimTelegraph = Math.max(0, e.aimTelegraph - dt);
      if (e.shieldShake > 0) e.shieldShake = Math.max(0, e.shieldShake - dt);
      if (e.shoutTimer > 0) e.shoutTimer = Math.max(0, e.shoutTimer - dt);
      if (e.dustCd > 0) e.dustCd -= dt;
      e.fireCd -= dt;

      const dx = px - e.x;
      const dist = Math.abs(dx);
      if (e.kind !== 'rshobu' && e.flipTimer <= 0) e.facing = dx >= 0 ? 1 : -1;

      if (e.kind === 'rshobu') {
        const targetX = Math.max(this.camX + 60, Math.min(this.camX + WORLD_W - 60, px + Math.sin(this.time * 1.4 + e.seed) * 110));
        e.vx = (targetX - e.x) * 1.4;
        e.x += e.vx * dt;
        e.facing = e.vx <= 0 ? -1 : 1;
        // Authentic nose-down bank angle in flight direction
        const wantBank = Math.max(-0.22, Math.min(0.22, -Math.abs(e.vx) * 0.0018));
        e.bankAngle += (wantBank - e.bankAngle) * Math.min(1, dt * 8);
        if (e.hp < e.maxHp * 0.5 && Math.random() < dt * 10) {
          this.particles.push({
            x: e.x + 8, y: e.y - 16, vx: -e.vx * 0.15, vy: -22 - Math.random() * 14,
            size: 6, color: 'rgba(42, 42, 50, 0.7)', life: 0.5, maxLife: 0.5,
          });
        }
        if (e.fireCd <= 0 && dist < 300) {
          e.fireCd = 1.65;
          e.fireAnim = 0.16;
          this.eBullets.push({ kind: 'bomb', x: e.x, y: e.y + 4, vx: e.vx * 0.25, vy: 20, gravity: 240, life: 3.0 });
          const ang = Math.atan2((py - 20) - e.y, px - e.x);
          this.eBullets.push({ kind: 'shot', x: e.x, y: e.y, vx: Math.cos(ang) * 155, vy: Math.sin(ang) * 155, life: 3.0 });
        }
      } else if (e.isVehicle) {
        if (dist > 205) e.vx = e.facing * 42;
        else if (dist < 110) e.vx = -e.facing * 24;
        else e.vx = 0;
        e.x += e.vx * dt;
        // Diesel exhaust smoke & caterpillar tread dust!
        if (Math.abs(e.vx) > 10 && e.dustCd <= 0) {
          e.dustCd = 0.14;
          this._spawnDust(e.x - e.facing * 24, e.y - 2, 2);
          this.particles.push({
            x: e.x - e.facing * 18, y: e.y - 42,
            vx: -e.facing * 14 + (Math.random() - 0.5) * 10, vy: -26 - Math.random() * 14,
            size: 5, color: 'rgba(72, 76, 84, 0.62)', life: 0.42, maxLife: 0.42,
          });
        }
        if (e.hp < e.maxHp * 0.5 && Math.random() < dt * 9) {
          this.particles.push({
            x: e.x + (Math.random() - 0.5) * 28, y: e.y - 32,
            vx: (Math.random() - 0.5) * 12, vy: -32,
            size: 6, color: 'rgba(40, 38, 46, 0.72)', life: 0.52, maxLife: 0.52,
          });
        }
        if (e.burstLeft > 0) {
          e.burstCd -= dt;
          if (e.burstCd <= 0) {
            e.burstLeft--;
            e.burstCd = 0.16;
            e.fireAnim = 0.12;
            this.eBullets.push({ kind: 'shot', x: e.x + e.facing * 24, y: e.y - 36, vx: e.facing * 185, vy: (Math.random() - 0.5) * 10, life: 2.8 });
          }
        } else if (e.fireCd <= 0 && dist < 340) {
          if (e.kind === 'sarubia') {
            e.fireCd = 2.05;
            e.fireAnim = 0.2;
            this.audio.sfx('cannon');
            this.eBullets.push({ kind: 'roller', x: e.x + e.facing * 26, y: e.y - 18, vx: e.facing * 125, vy: -95, gravity: 380, life: 3.6 });
          } else if (e.kind === 'dicokka') {
            e.fireCd = 2.1;
            e.fireAnim = 0.22;
            this.audio.sfx('cannon');
            this.eBullets.push({ kind: 'shell', x: e.x + e.facing * 36, y: e.y - 34, vx: e.facing * 195, vy: -22, gravity: 45, life: 3.2 });
            this._spawnDust(e.x + e.facing * 34, e.y - 34, 4);
          } else {
            // Guntruck fires crisp 2-round heavy MG burst!
            e.fireCd = 1.45;
            e.burstLeft = 2;
            e.burstCd = 0;
          }
        }
      } else {
        // --- REBEL INFANTRY AI (Articulated Stride, Crouch-Aim, Arab Front-Flip & Officer Rally!) ---
        if (e.kind === 'arab' && e.flipTimer > 0) {
          e.flipTimer -= dt;
          e.flipAngle += dt * 13.5;
          e.x += e.vx * dt;
          const t = Math.max(0, Math.min(1, 1 - e.flipTimer / 0.52));
          e.y = GROUND_Y - Math.sin(t * Math.PI) * 44;
          if (e.flipTimer <= 0) {
            e.y = GROUND_Y;
            e.flipAngle = 0;
            this._spawnDust(e.x, GROUND_Y - 1, 4);
          }
          continue;
        }

        // Rebel Field Officer periodic squad rally command!
        if (e.kind === 'officer') {
          e.shoutCd -= dt;
          if (e.shoutCd <= 0 && dist < 340) {
            e.shoutCd = 4.2;
            e.shoutTimer = 1.25;
            e.shoutText = Math.random() < 0.5 ? 'FIRE!' : 'CHARGE!';
            for (const ally of this.enemies) {
              if (ally.alive && ally !== e && !ally.isVehicle && Math.abs(ally.x - e.x) < 160) {
                ally.fireCd = Math.min(ally.fireCd, 0.45);
              }
            }
          }
        }

        // Arabian fighter acrobatic flip-lunge!
        if (e.kind === 'arab') {
          e.flipCd -= dt;
          if (e.flipCd <= 0 && dist > 68 && dist < 240) {
            e.flipCd = 2.6 + Math.random() * 1.4;
            e.flipTimer = 0.52;
            e.flipAngle = 0;
            e.vx = e.facing * 125;
            this._spawnDust(e.x, GROUND_Y - 1, 4);
            continue;
          }
        }

        // Periodic crouch-aim stance for Rifleman / Commando / Officer
        if (e.crouchTimer > 0) {
          e.crouchTimer -= dt;
          if (e.crouchTimer <= 0) e.crouching = false;
        }

        if (e.crouching) {
          e.vx = 0;
        } else if (dist > 170 && dist < 380) {
          e.vx = e.facing * (e.kind === 'arab' ? 74 : (e.kind === 'shield' ? 38 : (e.kind === 'commando' ? 62 : 52)));
        } else if (dist < 58 && e.kind !== 'shield' && e.kind !== 'arab') {
          e.vx = -e.facing * 44;
        } else {
          e.vx = 0;
        }
        e.x += e.vx * dt;

        // Distance-driven crisp articulated foot stride + boot dust!
        if (Math.abs(e.vx) > 6) {
          e.walkPhase += Math.abs(e.vx) * dt * 0.145;
          if (e.dustCd <= 0) {
            e.dustCd = 0.22;
            this._spawnDust(e.x - e.facing * 4, e.y - 1, 1);
          }
        }

        // Readable 0.22s gun-barrel glint telegraph before infantry shots!
        if (e.fireCd <= 0.22 && e.fireCd > 0 && dist < 310 && e.aimTelegraph <= 0) {
          e.aimTelegraph = 0.22;
          if ((e.kind === 'rifleman' || e.kind === 'commando') && Math.abs(e.vx) < 8 && Math.random() < 0.45) {
            e.crouching = true;
            e.crouchTimer = 0.95;
          }
        }

        // Multi-round bursts (Officer & Commando!)
        if (e.burstLeft > 0) {
          e.burstCd -= dt;
          if (e.burstCd <= 0) {
            e.burstLeft--;
            e.burstCd = 0.18;
            e.fireAnim = 0.13;
            const sy = e.crouching ? e.y - 16 : e.y - 22;
            const bKind = e.kind === 'commando' ? 'plasma' : 'shot';
            this.eBullets.push({ kind: bKind, x: e.x + e.facing * 16, y: sy, vx: e.facing * (e.kind === 'commando' ? 205 : 178), vy: 0, life: 2.7 });
            this._spawnCasing(e.x, sy, -e.facing);
          }
        } else if (e.fireCd <= 0 && dist < 310) {
          const sy = e.crouching ? e.y - 16 : e.y - 22;
          if (e.kind === 'bazooka') {
            e.fireCd = 2.15;
            e.fireAnim = 0.18;
            this.eBullets.push({ kind: 'rocket', x: e.x + e.facing * 16, y: e.y - 27, vx: e.facing * 165, vy: -6, life: 3.0 });
            // RPG rear backblast smoke puff!
            this._spawnDust(e.x - e.facing * 18, e.y - 26, 4);
          } else if (e.kind === 'arab') {
            e.fireCd = 1.45;
            e.fireAnim = 0.2;
            if (dist < 46) {
              // Close-range curved scimitar slash!
              if (Math.abs(py - e.y) < 34) this._hitPlayer();
            } else {
              this.eBullets.push({ kind: 'bomb', x: e.x + e.facing * 8, y: e.y - 24, vx: e.facing * 125, vy: -165, gravity: 360, life: 2.8 });
            }
          } else if (e.kind === 'commando') {
            e.fireCd = 1.55;
            e.burstLeft = 2;
            e.burstCd = 0;
          } else if (e.kind === 'officer') {
            e.fireCd = 1.7;
            e.burstLeft = 2;
            e.burstCd = 0;
          } else {
            e.fireCd = 1.65 + Math.random() * 0.6;
            e.fireAnim = 0.13;
            this.eBullets.push({ kind: 'shot', x: e.x + e.facing * 16, y: sy, vx: e.facing * 162, vy: 0, life: 2.8 });
            this._spawnCasing(e.x, sy, -e.facing);
          }
        }
      }
    }
  }

  _spawnBoss() {
    this.camLockX = this.mission.length - WORLD_W;
    const mid = this.mission.id;
    this.boss = {
      missionId: mid,
      name: this.mission.bossName,
      x: this.mission.bossX + 120,
      targetX: this.mission.length - 102,
      y: mid === 3 ? 128 : GROUND_Y,
      hp: this.mission.bossHp,
      maxHp: this.mission.bossHp,
      hitFlash: 0,
      attackCd: 1.8,
      telegraph: 0,
      phaseTimer: 0,
      laserCharge: 0,
      laserBeam: 0,
      alive: true,
    };
    this.showBanner('WARNING!!', this.mission.bossName, 2.5, '#ff4838');
    this.audio.sfx('warning');
    this.audio.playTrack('boss');
    this.audio.announce('Warning!');
    this._emitHud();
  }

  _updateBoss(dt) {
    const b = this.boss;
    if (!b) return;
    if (!b.alive) {
      // Dramatic NeoGeo slow chain-explosion finale!
      this.bossDeathSeq -= dt;
      if (Math.random() < dt * 14) {
        this._spawnExplosion(b.x + (Math.random() - 0.5) * 140, b.y - 20 - Math.random() * 90, 1.3, true);
        this.audio.sfx('explosion');
        this.shake = 10;
      }
      if (this.bossDeathSeq <= 0) {
        this._completeMission();
      }
      return;
    }

    if (b.hitFlash > 0) b.hitFlash -= dt;
    if (b.telegraph > 0) b.telegraph = Math.max(0, b.telegraph - dt);
    b.phaseTimer += dt;

    // Damaged boss hull emits rising dark battle smoke!
    if (b.hp < b.maxHp * 0.6 && Math.random() < dt * 11) {
      this.particles.push({
        x: b.x + (Math.random() - 0.5) * 76,
        y: b.y - 45 - Math.random() * 55,
        vx: (Math.random() - 0.5) * 18,
        vy: -36 - Math.random() * 28,
        size: 8 + Math.random() * 6,
        color: 'rgba(42, 40, 48, 0.72)',
        life: 0.65,
        maxLife: 0.65,
      });
    }

    // Dramatic entrance roll-in
    if (b.x > b.targetX) {
      b.x = Math.max(b.targetX, b.x - dt * 65);
      this.shake = Math.max(this.shake, 2);
      return;
    }

    // Gentle boss movement
    if (b.missionId === 3) {
      b.x = (this.mission.length - 140) + Math.sin(b.phaseTimer * 0.9) * 82;
      b.y = 122 + Math.cos(b.phaseTimer * 1.4) * 18;
    } else {
      b.x = b.targetX + Math.sin(b.phaseTimer * 0.7) * 26;
    }

    // Morden Boss 3 Charging Plasma Beam!
    if (b.laserCharge > 0) {
      b.laserCharge -= dt;
      if (b.laserCharge <= 0) {
        b.laserBeam = 0.75;
        this.audio.sfx('L');
        this.shake = 7;
      }
    }
    if (b.laserBeam > 0) {
      b.laserBeam -= dt;
      // Check beam damage directly underneath boss front cannon
      const bx = b.x - 66;
      if (Math.abs(this.player.x - bx) < 34) {
        this._hitPlayer();
      }
    }

    b.attackCd -= dt;
    const enraged = b.hp < b.maxHp * 0.5;
    if (b.attackCd <= 0.42 && b.attackCd > 0 && b.telegraph <= 0) {
      b.telegraph = 0.45;
      this.audio.sfx('boss_charge');
    }
    if (b.attackCd <= 0) {
      b.attackCd = enraged ? 1.45 : 1.95;
      const roll = Math.random();

      if (b.missionId === 1) {
        // Boss 1: Iron Nokana — Mortar salvo OR Front Flamethrower jet!
        if (roll < 0.55) {
          this.audio.sfx('cannon');
          for (let i = 0; i < (enraged ? 3 : 2); i++) {
            this.eBullets.push({
              kind: 'bomb', x: b.x - 68, y: b.y - 90,
              vx: -(110 + i * 55 + Math.random() * 25), vy: -195 - i * 22, gravity: 340, life: 3.6,
            });
          }
        } else {
          this.audio.sfx('F');
          for (let i = 0; i < 4; i++) {
            this.eBullets.push({
              kind: 'flame', x: b.x - 94, y: b.y - 38,
              vx: -(135 + i * 32), vy: (Math.random() - 0.5) * 24, life: 1.8,
            });
          }
        }
      } else if (b.missionId === 2) {
        // Boss 2: Desert Dreadnought — 4-Rocket Salvo OR Sweeping Vulcan Burst!
        if (roll < 0.5) {
          this.audio.sfx('R');
          for (let i = 0; i < (enraged ? 4 : 3); i++) {
            this.eBullets.push({
              kind: 'rocket', x: b.x - 68, y: b.y - 96 + i * 10,
              vx: -(165 + i * 18), vy: 12 + i * 8, life: 3.2,
            });
          }
        } else {
          this.audio.sfx('cannon');
          for (let i = -1; i <= 1; i++) {
            this.eBullets.push({
              kind: 'shell', x: b.x - 86, y: b.y - 118,
              vx: -185, vy: 32 + i * 26, gravity: 70, life: 3.0,
            });
          }
        }
      } else {
        // Boss 3: General Morden's Hi-Do Gunship — Carpet Bombs, Twin Missiles, OR Mega Plasma Beam!
        if (roll < 0.35 && b.laserCharge <= 0 && b.laserBeam <= 0) {
          b.laserCharge = 0.9;
          this.audio.sfx('pickup');
        } else if (roll < 0.7) {
          this.audio.sfx('R');
          const ang = Math.atan2((this.player.y - 20) - (b.y - 20), this.player.x - (b.x - 45));
          for (let i = -1; i <= 1; i++) {
            this.eBullets.push({
              kind: 'plasma', x: b.x - 45, y: b.y - 20,
              vx: Math.cos(ang + i * 0.22) * 185, vy: Math.sin(ang + i * 0.22) * 185, life: 3.0,
            });
          }
        } else {
          for (let i = 0; i < 3; i++) {
            this.eBullets.push({
              kind: 'bomb', x: b.x - 30 + i * 32, y: b.y - 16,
              vx: -25 + (i - 1) * 35, vy: 30, gravity: 260, life: 3.2,
            });
          }
        }
      }
    }
  }

  _updatePOWs(dt) {
    for (const pw of this.pows) {
      if (!pw.alive) continue;
      if (pw.state === 'tied') {
        // Touching a tied POW also frees them automatically (player friendly!)
        if (Math.abs(pw.x - this.player.x) < 22 && Math.abs(pw.y - this.player.y) < 34) {
          this._freePOW(pw);
        }
      } else if (pw.state === 'salute') {
        pw.timer -= dt;
        if (pw.timer <= 0) {
          pw.state = 'flee';
          pw.facing = -1;
        }
      } else if (pw.state === 'flee') {
        pw.x -= 135 * dt;
        if (pw.x < this.camX - 40) pw.alive = false;
      }
    }
  }

  _freePOW(pw) {
    if (pw.state !== 'tied') return;
    pw.state = 'salute';
    pw.timer = 0.75;
    pw.facing = this.player.x >= pw.x ? 1 : -1;
    this.missionPows++;
    this.totalPowsRescued++;
    this.addScore(1000, pw.x, pw.y - 42, 'THANK YOU!');
    this._spawnDebris(pw.x, pw.y - 18, 'rope', 7);
    this.audio.sfx('pickup');
    this.audio.announce('Thank you!');
    // Drop weapon / bomb / treasure item!
    if (pw.drop) {
      this.pickups.push({
        ...pw.drop,
        x: pw.x + pw.facing * 14,
        y: pw.y - 14,
        vy: -155,
        alive: true,
      });
    }
  }

  _updateBullets(dt) {
    // --- PLAYER BULLETS ---
    for (const b of this.pBullets) {
      b.life -= dt;
      if (b.kind === 'R') {
        b.vx *= (1 + dt * 1.8);
        b.vy *= (1 + dt * 1.8);
        this.particles.push({ x: b.x, y: b.y, vx: 0, vy: -8, size: 4, color: 'rgba(220,224,230,0.65)', life: 0.22, maxLife: 0.22 });
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y >= GROUND_Y + 4) {
        if (b.kind === 'R') this._detonateRocket(b);
        else this._spawnSparks(b.x, GROUND_Y, '#ffe290', 3);
        b.life = 0;
        continue;
      }

      // Hit tied P.O.W. ropes!
      for (const pw of this.pows) {
        if (pw.alive && pw.state === 'tied' && Math.abs(b.x - pw.x) < 14 && b.y > pw.y - 38 && b.y < pw.y) {
          this._freePOW(pw);
          if (!b.pierce) b.life = 0;
        }
      }
      if (b.life <= 0) continue;

      // Hit destructible props
      for (const pr of this.props) {
        if (!pr.alive) continue;
        if (Math.abs(b.x - pr.x) < pr.w * 0.55 && b.y > pr.y - pr.h && b.y < pr.y) {
          if (b.kind === 'R') { this._detonateRocket(b); b.life = 0; break; }
          if (!b.hitIds.has(pr.id)) {
            b.hitIds.add(pr.id);
            this._damageProp(pr, b.dmg);
            if (!b.pierce) { b.life = 0; break; }
          }
        }
      }
      if (b.life <= 0) continue;

      // Hit enemies
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (Math.abs(b.x - e.x) < e.w * 0.58 && b.y > e.y - e.h - 4 && b.y < e.y + 2) {
          if (b.kind === 'R') { this._detonateRocket(b); b.life = 0; break; }
          if (!b.hitIds.has(e.id)) {
            b.hitIds.add(e.id);
            // Shield trooper resists frontal pistol shots!
            const frontalShield = e.kind === 'shield' && (b.vx * e.facing < 0) && (b.kind === 'pistol' || b.kind === 'H');
            this._damageEnemy(e, frontalShield ? b.dmg * 0.35 : b.dmg, b.vx >= 0 ? 1 : -1, b.kind === 'F' || b.kind === 'L', b.kind);
            this._spawnSparks(b.x, b.y, frontalShield ? '#8ae6ff' : '#ffe868', frontalShield ? 7 : 4);
            if (frontalShield) {
              e.shieldShake = 0.16;
              this.audio.sfx('hit_metal');
              if (Math.random() < 0.32) this.addPopup(e.x, e.y - 44, 'CLANG!', '#92e8ff');
            }
            if (!b.pierce) { b.life = 0; break; }
          }
        }
      }
      if (b.life <= 0) continue;

      // Hit Mission Boss!
      if (this.boss && this.boss.alive) {
        const bo = this.boss;
        const hitH = bo.missionId === 3 ? 98 : 132;
        if (Math.abs(b.x - bo.x) < 78 && b.y > bo.y - hitH && b.y < bo.y) {
          if (b.kind === 'R') { this._detonateRocket(b); b.life = 0; }
          else if (!b.hitIds.has('boss')) {
            b.hitIds.add('boss');
            this._damageBoss(b.dmg);
            this._spawnSparks(b.x, b.y, '#ffe878', 4);
            if (!b.pierce) b.life = 0;
          }
        }
      }
    }
    this.pBullets = this.pBullets.filter((b) => b.life > 0 && b.x > this.camX - 40 && b.x < this.camX + WORLD_W + 60);

    // --- ENEMY BULLETS ---
    const p = this.player;
    const hitW = p.inTank ? 26 : 9;
    const hitH = p.inTank ? 36 : (p.crouch ? 20 : 32);
    for (const eb of this.eBullets) {
      eb.life -= dt;
      if (eb.gravity) eb.vy += eb.gravity * dt;
      eb.x += eb.vx * dt;
      eb.y += eb.vy * dt;

      if (eb.y >= GROUND_Y) {
        if (eb.kind === 'roller' && eb.life > 1.2) {
          eb.y = GROUND_Y - 1;
          eb.vy = -125;
        } else {
          if (eb.kind === 'bomb' || eb.kind === 'shell' || eb.kind === 'roller' || eb.kind === 'rocket') {
            this._spawnExplosion(eb.x, GROUND_Y - 6, 0.75, false);
            this.audio.sfx('explosion');
            if (Math.abs(eb.x - p.x) < 26 && Math.abs(GROUND_Y - p.y) < 26) this._hitPlayer();
          }
          eb.life = 0;
          continue;
        }
      }
      if (p.alive && Math.abs(eb.x - p.x) < hitW + 4 && eb.y > p.y - hitH && eb.y < p.y) {
        eb.life = 0;
        this._spawnExplosion(eb.x, eb.y, 0.55, false);
        this._hitPlayer();
      }
    }
    this.eBullets = this.eBullets.filter((b) => b.life > 0 && b.x > this.camX - 60 && b.x < this.camX + WORLD_W + 80);
  }

  _detonateRocket(b) {
    this._spawnExplosion(b.x, b.y, 1.35, true);
    this.audio.sfx('explosion');
    this.shake = Math.max(this.shake, 5);
    const R = 48;
    for (const e of this.enemies) {
      if (e.alive && Math.hypot(e.x - b.x, (e.y - e.h * 0.5) - b.y) < R + e.w * 0.4) {
        this._damageEnemy(e, b.dmg, b.vx >= 0 ? 1 : -1, true);
      }
    }
    for (const pr of this.props) {
      if (pr.alive && Math.hypot(pr.x - b.x, (pr.y - pr.h * 0.5) - b.y) < R) this._damageProp(pr, b.dmg);
    }
    if (this.boss && this.boss.alive && Math.hypot(this.boss.x - b.x, (this.boss.y - 54) - b.y) < R + 68) {
      this._damageBoss(b.dmg);
    }
  }

  _updateGrenades(dt) {
    for (const g of this.grenades) {
      g.life -= dt;
      g.vy += GRAVITY * (g.kind === 'shell' ? 0.52 : 0.85) * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;

      let boom = false;
      if (g.y >= GROUND_Y) {
        if (g.bounces > 0) {
          g.bounces--;
          g.y = GROUND_Y - 1;
          g.vy = -135;
          g.vx *= 0.72;
          this.audio.sfx('bounce');
          this._spawnDust(g.x, GROUND_Y - 1, 3);
        } else {
          g.y = GROUND_Y - 4;
          boom = true;
        }
      }
      // Direct hit on enemy / prop / boss detonates immediately!
      for (const e of this.enemies) {
        if (e.alive && Math.abs(g.x - e.x) < e.w * 0.55 && g.y > e.y - e.h && g.y < e.y) { boom = true; break; }
      }
      if (!boom && this.boss && this.boss.alive && Math.abs(g.x - this.boss.x) < 74 && g.y > this.boss.y - 120) boom = true;

      if (boom || g.life <= 0) {
        g.life = 0;
        this._spawnExplosion(g.x, g.y - 8, 1.45, true);
        this.audio.sfx('explosion');
        this.shake = Math.max(this.shake, 6.5);
        for (const e of this.enemies) {
          if (e.alive && Math.hypot(e.x - g.x, (e.y - e.h * 0.5) - g.y) < g.radius + e.w * 0.4) {
            this._damageEnemy(e, g.dmg, 1, true);
          }
        }
        for (const pr of this.props) {
          if (pr.alive && Math.hypot(pr.x - g.x, (pr.y - pr.h * 0.5) - g.y) < g.radius + 14) {
            this._damageProp(pr, g.dmg);
          }
        }
        if (this.boss && this.boss.alive && Math.hypot(this.boss.x - g.x, (this.boss.y - 54) - g.y) < g.radius + 72) {
          this._damageBoss(g.dmg);
        }
      }
    }
    this.grenades = this.grenades.filter((g) => g.life > 0);
  }

  _damageEnemy(e, dmg, dir = 1, explosive = false, srcKind = 'pistol') {
    if (!e.alive) return;
    e.hp -= dmg;
    e.hitFlash = 0.08;
    if (e.hp <= 0) {
      e.alive = false;
      this.kills++;
      this.comboCount++;
      this.comboTimer = 1.65;
      this.addScore(e.score, e.x, e.y - e.h - 4);
      if (this.comboCount === 3 || this.comboCount === 5 || this.comboCount === 8) {
        const tag = this.comboCount >= 8 ? 'UNSTOPPABLE! +1500' : (this.comboCount >= 5 ? 'AWESOME! +1000' : 'GREAT! +500');
        const bonus = this.comboCount >= 8 ? 1500 : (this.comboCount >= 5 ? 1000 : 500);
        this.addScore(bonus, this.player.x, this.player.y - 54, tag);
        this.audio.sfx('combo');
      }
      if (e.isVehicle) {
        this._spawnExplosion(e.x, e.y - e.h * 0.5, 1.55, true);
        this._spawnDebris(e.x, e.y - e.h * 0.5, 'metal', 10);
        this.audio.sfx('explosion');
        this.hitstop = Math.max(this.hitstop, 0.036);
        this.screenFlash = Math.max(this.screenFlash, 0.35);
        this.shake = Math.max(this.shake, 6.5);
      } else {
        // Dramatic Metal Slug tumbling knockback corpse (uses dedicated Commando & Officer sprites!)
        const spKey = e.kind === 'shield' ? 'enemy_shield'
          : e.kind === 'arab' ? 'enemy_arab'
          : e.kind === 'bazooka' ? 'enemy_bazooka'
          : e.kind === 'commando' ? 'enemy_commando'
          : e.kind === 'officer' ? 'enemy_officer'
          : 'enemy_rifle';
        const power = (explosive || srcKind === 'S' || srcKind === 'crush') ? 1.45 : 1.0;
        this.corpses.push({
          spriteKey: spKey,
          burning: srcKind === 'F',
          x: e.x,
          y: e.y - 4,
          vx: (dir || 1) * (88 + Math.random() * 55) * power,
          vy: -(135 + Math.random() * 65) * power,
          rot: 0,
          vrot: (dir || 1) * (8 + Math.random() * 5),
          facing: e.facing,
          bounces: 1,
          life: 0.85,
          maxLife: 0.85,
        });
        if (e.kind === 'officer') {
          this.pickups.push({ kind: Math.random() < 0.65 ? 'coin' : 'bomb', x: e.x, y: e.y - 16, vy: -150, alive: true });
        }
        if (explosive) {
          this._spawnExplosion(e.x, e.y - e.h * 0.5, 0.95, true);
          this.audio.sfx('explosion');
          this.shake = Math.max(this.shake, 3);
        } else {
          this.audio.sfx('enemy_ko');
          this._spawnSparks(e.x, e.y - 18, '#ff7848', 8);
        }
      }
      // Vehicles occasionally drop bonus coins / bombs!
      if (e.isVehicle && Math.random() < 0.65) {
        this.pickups.push({ kind: Math.random() < 0.5 ? 'bomb' : 'coin', x: e.x, y: e.y - 14, vy: -140, alive: true });
      }
    } else if (e.isVehicle) {
      this.audio.sfx('hit_metal');
    }
  }

  _damageProp(pr, dmg) {
    if (!pr.alive) return;
    pr.hp -= dmg;
    pr.hitFlash = 0.08;
    if (pr.hp <= 0) {
      pr.alive = false;
      this.addScore(200, pr.x, pr.y - pr.h);
      if (pr.kind === 'barrel') {
        // Red explosive fuel barrel chain-detonates nearby rebels!!
        this._spawnExplosion(pr.x, pr.y - 16, 1.65, true);
        this._spawnDebris(pr.x, pr.y - 16, 'metal', 9);
        this.audio.sfx('big_explosion');
        this.hitstop = Math.max(this.hitstop, 0.042);
        this.screenFlash = Math.max(this.screenFlash, 0.5);
        this.shake = Math.max(this.shake, 7.5);
        for (const e of this.enemies) {
          if (e.alive && Math.hypot(e.x - pr.x, e.y - pr.y) < 82) this._damageEnemy(e, 38, e.x >= pr.x ? 1 : -1, true, 'barrel');
        }
      } else {
        this._spawnExplosion(pr.x, pr.y - pr.h * 0.5, 0.85, false);
        this._spawnDebris(pr.x, pr.y - pr.h * 0.45, 'wood', pr.kind === 'tower' ? 12 : 7);
        this.audio.sfx('crate_break');
      }
      if (pr.drop) {
        this.pickups.push({ ...pr.drop, x: pr.x, y: pr.y - 16, vy: -140, alive: true });
      }
    }
  }

  _damageBoss(dmg) {
    const b = this.boss;
    if (!b || !b.alive) return;
    b.hp -= dmg;
    b.hitFlash = 0.06;
    this.audio.sfx('hit_metal');
    if (b.hp <= 0) {
      b.hp = 0;
      b.alive = false;
      this.bossDeathSeq = 2.4;
      this.eBullets = [];
      this.enemies.forEach((e) => { if (e.alive) this._damageEnemy(e, 999, 1, true); });
      this._spawnDebris(b.x, b.y - 54, 'metal', 18);
      this.addScore(30000, b.x, b.y - 80, '+30,000 BOSS KO!');
      this.audio.sfx('big_explosion');
      this.hitstop = 0.065;
      this.screenFlash = 0.92;
      this.shake = 14;
      this._emitHud();
    }
  }

  _hitPlayer() {
    const p = this.player;
    if (!p.alive || p.invuln > 0) return;

    if (p.inTank && this.tank && this.tank.alive) {
      if (this.tank.invuln > 0) return;
      this.tank.hp--;
      this.tank.invuln = 0.85;
      this.shake = 7;
      this.audio.sfx('explosion');
      this._spawnSparks(this.tank.x, this.tank.y - 24, '#ffe668', 12);
      if (this.tank.hp <= 0) {
        // Tank destroyed — auto-eject hero safely with invulnerability!
        p.inTank = false;
        this.tank.occupied = false;
        this.tank.alive = false;
        p.vy = -250;
        p.onGround = false;
        p.invuln = 1.8;
        this._spawnExplosion(this.tank.x, this.tank.y - 20, 1.8, true);
        this.audio.sfx('big_explosion');
      }
      this._emitHud();
      return;
    }

    // Hero hit on foot
    p.alive = false;
    this.lives--;
    p.respawnTimer = 1.4;
    this.shake = 8;
    this.audio.sfx('player_die');
    this._spawnSparks(p.x, p.y - 20, '#ff4848', 12);
    this._emitHud();
  }

  _updatePickups(dt) {
    const p = this.player;
    for (const it of this.pickups) {
      if (!it.alive) continue;
      it.vy += GRAVITY * 0.7 * dt;
      it.y += it.vy * dt;
      if (it.y >= GROUND_Y) { it.y = GROUND_Y; it.vy = 0; }

      if (p.alive && Math.abs(it.x - p.x) < (p.inTank ? 36 : 22) && Math.abs(it.y - p.y) < 34) {
        it.alive = false;
        if (it.kind === 'weapon') {
          const m = WEAPON_META[it.weapon] || WEAPON_META.H;
          const ammoTable = { H: 200, S: 30, R: 30, F: 40, L: 200 };
          if (p.weapon === it.weapon) p.ammo += ammoTable[it.weapon] || 50;
          else { p.weapon = it.weapon; p.ammo = ammoTable[it.weapon] || 50; }
          this.addScore(1000, it.x, it.y - 24, m.callout);
          this.showBanner(m.callout, `${m.zh} 裝彈完畢！`, 1.4, m.color);
          this.audio.sfx('pickup');
          this.audio.announce(m.callout);
        } else if (it.kind === 'bomb') {
          p.bombs += 10;
          this.addScore(500, it.x, it.y - 24, 'BOMB +10');
          this.audio.sfx('pickup');
        } else if (it.kind === 'meat') {
          if (p.inTank && this.tank) this.tank.hp = this.tank.maxHp;
          this.addScore(2000, it.x, it.y - 24, 'DELICIOUS +2000');
          this.audio.sfx('pickup');
        } else {
          this.addScore(1000, it.x, it.y - 24, '+1000');
          this.audio.sfx('coin');
        }
        this._emitHud();
      }
    }
    this.pickups = this.pickups.filter((i) => i.alive);
  }

  _completeMission() {
    const powBonus = this.missionPows * 10000;
    const tankBonus = (this.player.inTank && this.tank?.alive) ? 20000 : 0;
    this.addScore(powBonus + tankBonus);
    this.audio.playTrack('victory');
    const isFinal = this.missionIdx >= MISSIONS.length - 1;
    this.state = isFinal ? 'all_clear' : 'mission_clear';
    this.audio.announce(isFinal ? 'Mission all over!' : `Mission ${this.mission.id} complete!`);
    const summary = {
      mission: this.mission,
      pows: this.missionPows,
      powBonus,
      tankBonus,
      score: this.score,
      hiScore: this.hiScore,
      kills: this.kills,
      isFinal,
    };
    if (isFinal) this.hooks.onAllClear?.(summary);
    else this.hooks.onMissionClear?.(summary);
    this._emitHud();
  }

  _spawnExplosion(x, y, scale = 1, big = false) {
    this.blasts.push({
      x, y,
      size: (big ? 62 : 44) * scale,
      life: big ? 0.44 : 0.34,
      maxLife: big ? 0.44 : 0.34,
    });
    const cnt = Math.round(10 * scale);
    for (let i = 0; i < cnt; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (25 + Math.random() * 115) * scale;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 10 * scale,
        y: y + (Math.random() - 0.5) * 10 * scale,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 28,
        size: (5 + Math.random() * 8) * scale,
        color: i % 4 === 0 ? '#ffffff' : (i % 3 === 0 ? '#fff068' : (i % 2 === 0 ? '#ff7a18' : '#d82818')),
        life: 0.28 + Math.random() * 0.26,
        maxLife: 0.54,
      });
    }
    if (big) {
      for (let s = 0; s < 5; s++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y - 4,
          vx: (Math.random() - 0.5) * 35,
          vy: -35 - Math.random() * 45,
          size: 10 * scale,
          color: 'rgba(54,50,58,0.72)',
          life: 0.55 + Math.random() * 0.25,
          maxLife: 0.8,
        });
      }
    }
  }

  _spawnSparks(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 55 + Math.random() * 120;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 35,
        size: 2 + Math.random() * 2, color, life: 0.18 + Math.random() * 0.14, maxLife: 0.32,
      });
    }
  }

  _spawnDust(x, y, count = 3) {
    const col = this.mission?.id === 3 ? 'rgba(235, 248, 255, 0.72)'
      : (this.mission?.id === 2 ? 'rgba(236, 192, 134, 0.65)' : 'rgba(182, 158, 122, 0.62)');
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y - Math.random() * 2,
        vx: (Math.random() - 0.5) * 44,
        vy: -12 - Math.random() * 24,
        size: 3 + Math.random() * 2.5,
        color: col,
        life: 0.24 + Math.random() * 0.16,
        maxLife: 0.4,
      });
    }
  }

  _spawnDebris(x, y, kind = 'metal', count = 8) {
    const colors = kind === 'metal' ? ['#6e7c8c', '#4c5664', '#9aa8b8', '#d46228']
      : (kind === 'rope' ? ['#cfa056', '#a47234'] : ['#b47438', '#8a5222']);
    for (let i = 0; i < count; i++) {
      this.debris.push({
        kind,
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * (kind === 'rope' ? 145 : 210),
        vy: -(kind === 'rope' ? (75 + Math.random() * 95) : (120 + Math.random() * 170)),
        w: kind === 'rope' ? (6 + Math.random() * 5) : (kind === 'wood' ? (7 + Math.random() * 7) : (5 + Math.random() * 6)),
        h: kind === 'rope' ? 2.5 : (kind === 'wood' ? 3 : (4 + Math.random() * 4)),
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 18,
        color: colors[i % colors.length],
        bounces: kind === 'rope' ? 0 : 1,
        life: kind === 'rope' ? (0.55 + Math.random() * 0.25) : (0.9 + Math.random() * 0.45),
      });
    }
  }

  _spawnCasing(x, y, dir) {
    this.casings.push({
      x, y, vx: dir * (40 + Math.random() * 45), vy: -(75 + Math.random() * 45), life: 0.7,
    });
  }

  _updateParticles(dt) {
    for (const bl of this.blasts) bl.life -= dt;
    this.blasts = this.blasts.filter((b) => b.life > 0);

    for (const c of this.corpses) {
      c.life -= dt;
      c.vy += GRAVITY * 0.85 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vrot * dt;
      if (c.burning && Math.random() < dt * 20) {
        this.particles.push({
          x: c.x, y: c.y - 12, vx: (Math.random() - 0.5) * 18, vy: -35,
          size: 5, color: Math.random() < 0.5 ? '#ff7818' : '#ffe858', life: 0.25, maxLife: 0.25,
        });
      }
      if (c.y >= GROUND_Y) {
        c.y = GROUND_Y;
        if (c.bounces > 0) {
          c.bounces--;
          c.vy = -c.vy * 0.36;
          c.vx *= 0.55;
          c.vrot *= 0.5;
          this._spawnDust(c.x, GROUND_Y - 1, 3);
        } else {
          c.vy = 0;
          c.vx *= 0.82;
          c.vrot *= 0.7;
        }
      }
    }
    this.corpses = this.corpses.filter((c) => c.life > 0);

    for (const d of this.debris) {
      d.life -= dt;
      d.vy += GRAVITY * 0.88 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.rot += d.vrot * dt;
      if (d.kind === 'metal' && Math.random() < dt * 10) {
        this.particles.push({
          x: d.x, y: d.y, vx: 0, vy: -14, size: 3.5,
          color: 'rgba(62, 60, 68, 0.55)', life: 0.28, maxLife: 0.28,
        });
      }
      if (d.y >= GROUND_Y) {
        d.y = GROUND_Y;
        if (d.bounces > 0) {
          d.bounces--;
          d.vy = -Math.abs(d.vy) * 0.42;
          d.vx *= 0.65;
        } else {
          d.vy = 0;
          d.vx *= 0.8;
          d.vrot = 0;
        }
      }
    }
    this.debris = this.debris.filter((d) => d.life > 0);

    for (const g of this.grenades) {
      if (Math.random() < dt * 26) {
        this.particles.push({
          x: g.x, y: g.y, vx: 0, vy: -6, size: g.kind === 'shell' ? 4 : 2.6,
          color: g.kind === 'shell' ? 'rgba(255, 224, 128, 0.68)' : 'rgba(225, 232, 236, 0.5)',
          life: 0.2, maxLife: 0.2,
        });
      }
    }

    for (const pt of this.particles) {
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    for (const c of this.casings) {
      c.life -= dt;
      c.vy += 420 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      if (c.y >= GROUND_Y) { c.y = GROUND_Y; c.vy *= -0.45; c.vx *= 0.6; }
    }
    this.casings = this.casings.filter((c) => c.life > 0);

    for (const pop of this.popups) {
      pop.life -= dt;
      pop.y += pop.vy * dt;
    }
    this.popups = this.popups.filter((p) => p.life > 0);
  }

  _updateCamera(dt) {
    if (this.camLockX !== null) {
      this.camX += (this.camLockX - this.camX) * Math.min(1, dt * 6);
    } else {
      const desired = Math.max(this.camX, Math.min(this.mission.length - WORLD_W, this.player.x - WORLD_W * 0.36));
      this.camX += (desired - this.camX) * Math.min(1, dt * 7);
    }
  }

  _emitHud() {
    if (!this.hooks.onHudUpdate) return;
    const p = this.player;
    this.hooks.onHudUpdate({
      state: this.state,
      score: this.score,
      hiScore: this.hiScore,
      lives: this.lives,
      weapon: p?.weapon || 'pistol',
      ammo: p?.ammo ?? Infinity,
      bombs: p?.bombs ?? 0,
      time: Math.ceil(this.missionTimer),
      mission: this.mission,
      hero: this.hero,
      inTank: !!p?.inTank,
      nearTank: !!(p && !p.inTank && this.tank?.alive && !this.tank.occupied && Math.abs(p.x - this.tank.x) < 52),
      tankHp: this.tank?.alive ? this.tank.hp : 0,
      tankMaxHp: this.tank?.maxHp || 3,
      pows: this.missionPows,
      progress: this.mission ? Math.max(0, Math.min(1, (p?.x || 0) / Math.max(1, this.mission.bossX))) : 0,
      tankProgress: this.mission ? (this.mission.tankSpawnX / Math.max(1, this.mission.bossX)) : 0.45,
      tankAlive: !!this.tank?.alive,
      boss: this.boss?.alive ? { name: this.boss.name, hp: this.boss.hp, maxHp: this.boss.maxHp } : null,
    });
  }

  // ==================== 16-BIT HD PIXEL RENDERER (960x540 -> 480x270 World) ====================
  render() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.save();
    ctx.scale(this.dprScale, this.dprScale);

    if (!this.mission) {
      drawMissionBackground(ctx, 1, this.time * 24, this.time, WORLD_W, WORLD_H, GROUND_Y);
      ctx.restore();
      return;
    }

    const sx = this.shake > 0 ? Math.round((Math.random() - 0.5) * this.shake) : 0;
    const sy = this.shake > 0 ? Math.round((Math.random() - 0.5) * this.shake) : 0;

    ctx.save();
    ctx.translate(sx, sy);

    // 1. Parallax Background
    drawMissionBackground(ctx, this.mission.id, this.camX, this.time, WORLD_W, WORLD_H, GROUND_Y);

    // World Space
    ctx.save();
    ctx.translate(-Math.round(this.camX), 0);

    // 2. Elevated Jump-Through Platforms (Mission-Themed Beveled Timber / Sandstone / Icy Girder!)
    for (const pl of this.mission.platforms) {
      drawPlatform(ctx, pl, this.mission.id);
    }

    // 3. Destructible 16-Bit NeoGeo Props
    for (const pr of this.props) if (pr.alive) drawProp(ctx, pr, this.time);

    // 4. P.O.W.s & Item Pickups
    for (const pw of this.pows) if (pw.alive) drawPOW(ctx, pw, this.time);
    for (const it of this.pickups) if (it.alive) drawPickup(ctx, it, this.time);

    // 5. Boss & Boss Mega Plasma Beam
    if (this.boss && (this.boss.alive || this.bossDeathSeq > 0)) {
      drawBoss(ctx, this.boss, this.time);
      if (this.boss.alive && this.boss.laserCharge > 0) {
        const bx = this.boss.x - 66;
        ctx.fillStyle = 'rgba(72,240,255,0.45)';
        ctx.fillRect(bx - 4, this.boss.y - 14, 8, GROUND_Y - (this.boss.y - 14));
      }
      if (this.boss.alive && this.boss.laserBeam > 0) {
        const bx = this.boss.x - 66;
        ctx.fillStyle = 'rgba(56,232,255,0.85)';
        ctx.fillRect(bx - 22, this.boss.y - 14, 44, GROUND_Y - (this.boss.y - 14));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx - 10, this.boss.y - 14, 20, GROUND_Y - (this.boss.y - 14));
      }
    }

    // 6. Rebel Army Enemies + Knocked-Back Corpses & Tumbling Debris!
    for (const c of this.corpses) drawCorpse(ctx, c);
    for (const e of this.enemies) if (e.alive) drawEnemy(ctx, e, this.time);
    for (const d of this.debris) drawDebris(ctx, d);

    // 7. SV-001 Metal Slug Tank & Hero!
    if (this.tank && this.tank.alive) {
      const nearTank = !this.tank.occupied && !this.tank.selfDestruct && this.player.alive && Math.abs(this.player.x - this.tank.x) < 62;
      drawMetalSlug(ctx, this.tank, this.time, nearTank);
      if (nearTank) {
        const blink = Math.floor(this.time * 6) % 2 === 0;
        if (blink) {
          ctx.fillStyle = '#141218';
          ctx.fillRect(this.tank.x - 28, this.tank.y - 58, 56, 12);
          ctx.fillStyle = '#ffe862';
          ctx.font = '900 8px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('IN! SV-001', this.tank.x, this.tank.y - 49);
        }
      }
    }
    if (this.player.alive && !this.player.inTank) {
      drawHero(ctx, this.player, this.time);
    }

    // 8. Spent Brass Shell Casings (with warm metallic glint!)
    for (const c of this.casings) {
      ctx.fillStyle = '#52340a';
      ctx.fillRect(Math.round(c.x) - 1, Math.round(c.y) - 1, 4, 3);
      ctx.fillStyle = '#ffe878';
      ctx.fillRect(Math.round(c.x), Math.round(c.y), 2, 1.5);
    }

    // 9. High-Contrast NeoGeo Player & Enemy Projectiles + Grenades
    for (const b of this.pBullets) {
      ctx.save();
      ctx.translate(Math.round(b.x), Math.round(b.y));
      ctx.rotate(b.ang);
      if (b.kind === 'L') {
        ctx.fillStyle = 'rgba(56, 232, 255, 0.35)'; ctx.fillRect(-20, -5, 40, 10);
        ctx.fillStyle = '#3ce6ff'; ctx.fillRect(-18, -3, 36, 6);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-16, -1, 32, 2);
      } else if (b.kind === 'F') {
        const s = 12 + (0.55 - b.life) * 26;
        drawExplosionSprite(ctx, 0, 0, s, 0.92);
      } else if (b.kind === 'R') {
        // Thruster flame cone + detailed finned rocket warhead
        ctx.fillStyle = '#ff7818'; ctx.fillRect(-14, -2, 6, 4);
        ctx.fillStyle = '#fff082'; ctx.fillRect(-11, -1, 4, 2);
        ctx.fillStyle = '#14161a'; ctx.fillRect(-8, -4, 17, 8);
        ctx.fillStyle = '#d4dce6'; ctx.fillRect(-7, -3, 12, 6);
        ctx.fillStyle = '#e83024'; ctx.fillRect(4, -3, 4, 6);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-5, -2, 8, 1);
      } else if (b.kind === 'H' || b.kind === 'vulcan') {
        // Iconic NeoGeo elongated tapered golden Heavy Machine Gun tracer!
        ctx.fillStyle = 'rgba(255, 112, 24, 0.85)'; ctx.fillRect(-10, -2.5, 17, 5);
        ctx.fillStyle = '#ffe458'; ctx.fillRect(-7, -1.5, 14, 3);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-1, -1, 7, 2);
      } else {
        ctx.fillStyle = '#18100a'; ctx.fillRect(-6, -3, 12, 6);
        ctx.fillStyle = '#ff9820'; ctx.fillRect(-5, -2, 10, 4);
        ctx.fillStyle = '#fff8c8'; ctx.fillRect(-2, -1, 6, 2);
      }
      ctx.restore();
    }

    for (const g of this.grenades) {
      ctx.save();
      ctx.translate(Math.round(g.x), Math.round(g.y));
      ctx.rotate(this.time * (g.kind === 'shell' ? 4 : 14));
      if (g.kind === 'shell') {
        ctx.fillStyle = '#141418'; ctx.fillRect(-6, -4, 12, 8);
        ctx.fillStyle = '#ffe048'; ctx.fillRect(-5, -3, 10, 6);
        ctx.fillStyle = '#fff8c8'; ctx.fillRect(-3, -2, 6, 2);
      } else {
        ctx.fillStyle = '#141c12'; ctx.fillRect(-4, -5, 8, 9);
        ctx.fillStyle = '#5c8a3c'; ctx.fillRect(-3, -3, 6, 6);
        ctx.fillStyle = '#a4d86c'; ctx.fillRect(-2, -2, 2, 3);
        ctx.fillStyle = '#ffe468'; ctx.fillRect(-1, -5, 2, 2); // pin lever
      }
      ctx.restore();
    }

    for (const eb of this.eBullets) {
      const rx = Math.round(eb.x), ry = Math.round(eb.y);
      const pulse = Math.floor(this.time * 24) % 2 === 0;
      if (eb.kind === 'plasma') {
        ctx.fillStyle = '#0e1824';
        ctx.beginPath(); ctx.arc(rx, ry, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pulse ? '#48f0ff' : '#92ffff';
        ctx.beginPath(); ctx.arc(rx, ry, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(rx - 1.5, ry - 1.5, 3, 3);
      } else if (eb.kind === 'flame') {
        drawExplosionSprite(ctx, rx, ry, 18, 0.94);
      } else if (eb.kind === 'bomb' || eb.kind === 'shell' || eb.kind === 'roller' || eb.kind === 'rocket') {
        ctx.fillStyle = '#141418';
        ctx.beginPath(); ctx.arc(rx, ry, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pulse ? '#ff5818' : '#ff9c24';
        ctx.beginPath(); ctx.arc(rx, ry, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff6b0'; ctx.fillRect(rx - 1.5, ry - 1.5, 3, 3);
      } else {
        // High-contrast pulsing NeoGeo enemy bullet orb (impossible to lose against background!)
        ctx.fillStyle = '#1a0608';
        ctx.beginPath(); ctx.arc(rx, ry, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pulse ? '#ff2a24' : '#ff8c28';
        ctx.beginPath(); ctx.arc(rx, ry, 3.0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(rx - 1, ry - 1, 2, 2);
      }
    }

    // 10. High-Detail NeoGeo Billowing Fireball Blasts, Sparks & Floating Score Popups
    for (const bl of this.blasts) {
      const p = 1 - bl.life / bl.maxLife;
      const curSize = bl.size * (0.55 + p * 0.72);
      const alpha = bl.life < 0.14 ? (bl.life / 0.14) : 1;
      drawExplosionSprite(ctx, bl.x, bl.y, curSize, alpha);
    }
    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      const sz = Math.max(2, Math.round(pt.size * (pt.life / pt.maxLife + 0.3)));
      ctx.beginPath();
      ctx.arc(Math.round(pt.x), Math.round(pt.y), sz * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = '900 9px monospace';
    ctx.textAlign = 'center';
    for (const pop of this.popups) {
      ctx.fillStyle = '#141016';
      ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
    }

    ctx.restore(); // end world space

    // 11. Flashing Iconic NeoGeo `GO >>>` Chevron Arrow!
    if (this.goArrowTimer > 0 && Math.floor(this.time * 7) % 2 === 0) {
      ctx.save();
      const nudge = Math.sin(this.time * 16) * 4;
      ctx.translate(WORLD_W - 64 + nudge, 74);
      ctx.fillStyle = '#180c08';
      ctx.beginPath();
      ctx.moveTo(-12, -13); ctx.lineTo(34, -13); ctx.lineTo(34, -20); ctx.lineTo(54, 0); ctx.lineTo(34, 20); ctx.lineTo(34, 13); ctx.lineTo(-12, 13);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e82e24';
      ctx.beginPath();
      ctx.moveTo(-10, -11); ctx.lineTo(35, -11); ctx.lineTo(35, -17); ctx.lineTo(51, 0); ctx.lineTo(35, 17); ctx.lineTo(35, 11); ctx.lineTo(-10, 11);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffe848';
      ctx.font = '900 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GO!', 16, 5);
      ctx.restore();
    }

    // 11B. Subtle Warm Blast Screen Flash Frame
    if (this.screenFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 244, 200, ${(this.screenFlash * 0.28).toFixed(3)})`;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.restore();
    }

    // 12. Giant Arcade Announcer Banner (Sleek Upper Band so Hero & Action Stay Unobstructed!)
    if (this.banner) {
      ctx.save();
      const alpha = Math.min(1, this.banner.timer * 3);
      ctx.globalAlpha = alpha;
      const by = Math.round(WORLD_H * 0.22);
      ctx.fillStyle = 'rgba(12, 10, 16, 0.68)';
      ctx.fillRect(0, by, WORLD_W, 44);
      ctx.fillStyle = '#ffe052';
      ctx.fillRect(0, by, WORLD_W, 2);
      ctx.fillRect(0, by + 42, WORLD_W, 2);
      ctx.textAlign = 'center';
      ctx.font = '900 20px monospace';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#140808';
      ctx.strokeText(this.banner.title, WORLD_W / 2, by + 22);
      ctx.fillStyle = this.banner.color;
      ctx.fillText(this.banner.title, WORLD_W / 2, by + 22);
      if (this.banner.sub) {
        ctx.font = '700 9.5px sans-serif';
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#140808';
        ctx.strokeText(this.banner.sub, WORLD_W / 2, by + 36);
        ctx.fillStyle = '#fff6dc';
        ctx.fillText(this.banner.sub, WORLD_W / 2, by + 36);
      }
      ctx.restore();
    }

    ctx.restore(); // end shake
    ctx.restore(); // end dprScale
  }
}
