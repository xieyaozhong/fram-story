// METAL SLUG (越南大戰) — 60fps Run-and-Gun Core Engine
// 8-Way Aiming, Auto Close-Range Knife Slash, 6 Iconic Weapons, Bouncing Grenades,
// SV-001 Metal Slug Tank (Board/Drive/Cannon/Self-Destruct Slug Attack), P.O.W.s & 3 Multi-Part Bosses!

import {
  HERO_ROSTER, WEAPON_META, preloadMissionAssets, drawProjectileSprite,
  drawMissionBackground, drawBossArena, drawCampfire, drawBridgeScorch, drawSecretGlint, drawCollapsedChute, drawChicken, drawRouteFork, drawGroundTrack, drawMotionTrail, drawPursuer, drawPlatform, drawHero, drawMetalSlug, drawPOW, drawHyakutaro, drawRumi, drawEnemy, drawCorpse, drawDebris, drawProp, drawPickup, drawBoss, drawExplosionSprite,
} from './sprites.js?v=art10';
import { WORLD_W, WORLD_H, GROUND_Y, MISSIONS, POW_CALLSIGNS } from './levels.js?v=art10';

const GRAVITY = 720;

export class MetalSlugGame {
  constructor(canvas, audio, hooks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d');
    this.dprScale = 3; // Dynamic Full-HD backing store (1280x720 .. 1920x1080) over 480x270 world!
    this.resizeCanvas();
    this.audio = audio;
    this.hooks = hooks; // { onHudUpdate, onMissionClear, onGameOver, onAllClear }

    this.state = 'title'; // title | playing | paused | mission_clear | gameover | all_clear
    this.hero = HERO_ROSTER[0];
    this.difficulty = 'normal'; // 'normal' | 'easy' (MS6 Infinite Heavy Machine Gun!)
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
    this.camLockCount = 0;
    this.camLockTargets = [];
    this.camLockIdleTimer = 0;
    this.missionZones = [];
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.goArrowTimer = 0;
    this.banner = null; // { title, sub, timer, color }

    this.player = null;
    this.tank = null;
    this.ally = null;
    this.rumi = null;
    this.rumiSpawned = false;
    this.secrets = [];
    this.bridgeFires = [];
    this.chutes = [];
    this.airdrops = [];
    this.chickens = [];
    this.routeFork = null;
    this.routeTaken = null;
    this.metalishTimer = 0;
    this.metalishMedals = 0;
    this.hurryWarned = false;
    this.bossDropCd = 16;
    this.groundTracks = [];
    this.motionTrails = [];
    this.activeZoneIdx = 0;
    this.zoneTransition = null;
    this.pursuer = null;
    this.chaseCompleted = false;
    this.miniboss = null;
    this.minibossDefeated = false;
    this.boss = null;
    this.missionDeaths = 0;
    this.rescuedPowNames = [];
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
    this.rushGauge = 0;
    this.rushMult = 1;
    this.stepDustCd = 0;

    this._raf = null;
    this._lastTs = 0;
    this._hudAccum = 0;
  }

  resizeCanvas() {
    const rect = this.canvas?.getBoundingClientRect?.();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const desiredW = rect && rect.width > 100 ? Math.round(rect.width * dpr) : 1440;
    const targetW = Math.max(1280, Math.min(1920, desiredW));
    const targetH = Math.round(targetW * (WORLD_H / WORLD_W));
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    this.dprScale = this.canvas.width / WORLD_W;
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

  startCampaign(heroId = 'marco', missionIdx = 0, difficulty = 'normal') {
    this.hero = HERO_ROSTER.find((h) => h.id === heroId) || HERO_ROSTER[0];
    this.difficulty = difficulty === 'easy' ? 'easy' : 'normal';
    this.score = 0;
    this.lives = this.difficulty === 'easy' ? 5 : 3;
    this.totalPowsRescued = 0;
    this.kills = 0;
    this.loadMission(missionIdx);
  }

  continueArcade() {
    this.lives = this.difficulty === 'easy' ? 5 : 3;
    this.score = Math.floor(this.score * 0.5);
    this.state = 'playing';
    this.player.alive = true;
    this.player.invuln = 2.8;
    if (this.mission?.spaceMode && this.tank) {
      this.player.inTank = true;
      this.tank.alive = true;
      this.tank.occupied = true;
      this.tank.hp = this.tank.maxHp;
      this.tank.y = WORLD_H * 0.5;
      this.player.y = WORLD_H * 0.5;
    } else {
      this.player.y = GROUND_Y - 145;
      this.player.vy = 55;
      this.player.onGround = false;
      this.player.parachuting = true;
    }
    this.player.weapon = this.difficulty === 'easy' ? 'H' : this.hero.startWeapon;
    this.player.ammo = this.difficulty === 'easy' ? Infinity : this.hero.startAmmo;
    this.player.bombs = Math.max(this.player.bombs, this.hero.startBombs);
    this.player.toughShield = !!this.hero.toughShield;
    this.showBanner('CONTINUE!', '重返前線！', 1.6, '#ffe45e');
    this.audio.announce('GO!');
    this.audio.playTrack(this.boss ? 'boss' : this.mission.bgm);
  }

  loadMission(idx) {
    this.missionIdx = idx;
    this.mission = MISSIONS[idx] || MISSIONS[0];
    preloadMissionAssets(this.mission);
    this.state = 'playing';
    this.missionTimer = 99;
    this.missionPows = 0;
    this.camX = 0;
    this.camLockX = null;
    this.camLockCount = 0;
    this.camLockTargets = [];
    this.camLockIdleTimer = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.missionZones = (this.mission.zones || []).map((z) => ({ ...z }));
    this.goArrowTimer = 0;
    this.shake = 0;
    this.boss = null;
    this.miniboss = null;
    this.minibossDefeated = false;
    this.ally = null;
    this.rumi = null;
    this.rumiSpawned = false;
    this.bridgeFires = [];
    this.chutes = [];
    this.airdrops = (this.mission.airdrops || []).map((a) => ({ ...a, spawned: false }));
    this.chickens = (this.mission.chickens || []).map((c, i) => ({
      id: `chk_${i}`,
      x: c.x,
      y: GROUND_Y,
      vx: c.stage === 'egg' ? 0 : 18,
      facing: 1,
      stage: c.stage || 'hen',
      age: 0,
      laidEgg: false,
      seed: i * 2.1 + Math.random(),
      alive: true,
    }));
    this.routeFork = this.mission.routeFork ? { ...this.mission.routeFork, chosen: false } : null;
    this.routeTaken = null;
    this.metalishTimer = 0;
    this.metalishMedals = 0;
    this.hurryWarned = false;
    this.bossDropCd = 15;
    this.groundTracks = [];
    this.motionTrails = [];
    this.activeZoneIdx = 0;
    this.zoneTransition = null;
    this.pursuer = null;
    this.chaseCompleted = false;
    this.secrets = (this.mission.secrets || []).map((s, i) => ({
      id: `sec_${i}`,
      x: s.x,
      y: s.y,
      drop: s.drop,
      label: s.label || 'SECRET FOUND!',
      hp: 5,
      glintTimer: 0,
      found: false,
    }));
    this.missionDeaths = 0;
    this.rescuedPowNames = [];
    this.bossDeathSeq = 0;

    const prevWeapon = this.player?.weapon || this.hero.startWeapon;
    const prevAmmo = this.player?.ammo ?? this.hero.startAmmo;
    const prevSubW = this.player?.subWeapon || null;
    const prevSubA = this.player?.subAmmo || 0;
    const prevBombs = Math.max(this.hero.startBombs, this.player?.bombs || this.hero.startBombs);
    const isSpace = !!this.mission.spaceMode;
    const slugKind = this.mission.slugKind || 'sv001';

    const isEasy = this.difficulty === 'easy';
    const initWeapon = isEasy ? 'H' : (idx === 0 ? this.hero.startWeapon : prevWeapon);
    const initAmmo = isEasy ? Infinity : (idx === 0 ? this.hero.startAmmo : prevAmmo);

    this.player = {
      hero: this.hero,
      x: isSpace ? 92 : 74,
      y: isSpace ? WORLD_H * 0.5 : GROUND_Y - 122,
      vx: 0,
      vy: isSpace ? 0 : 46,
      facing: 1,
      onGround: false,
      crouch: false,
      aimAngle: 0,
      weapon: initWeapon,
      ammo: initAmmo,
      subWeapon: idx === 0 ? null : prevSubW,
      subAmmo: idx === 0 ? 0 : prevSubA,
      bombs: idx === 0 ? this.hero.startBombs : prevBombs,
      fireCd: 0,
      fireAnim: 0,
      muzzleSmoke: 0,
      idleTimer: 0,
      celebrating: false,
      knifeTimer: 0,
      vulcanPunchTimer: 0,
      backbreakerTimer: 0,
      toughShield: !!this.hero.toughShield,
      shieldFlash: 0,
      invuln: 2.2,
      alive: true,
      respawnTimer: 0,
      inTank: isSpace,
      parachuting: !isSpace,
      walkPhase: 0,
      trackCd: 0,
      trailCd: 0,
      foodEaten: 0,
      fatTimer: 0,
      mummyTimer: 0,
      zombieTimer: 0,
      bloodBeamTimer: 0,
      slideTimer: 0,
      slideCd: 0,
    };

    const baseHp = isSpace ? 5 : 3;
    this.tank = {
      kind: slugKind,
      x: isSpace ? 92 : this.mission.tankSpawnX,
      y: isSpace ? WORLD_H * 0.5 : GROUND_Y,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: !isSpace,
      doubleJumped: false,
      jetTimer: 0,
      crouch: false,
      hp: baseHp + (this.hero.tankArmorBonus || 0),
      maxHp: baseHp + (this.hero.tankArmorBonus || 0),
      occupied: isSpace,
      alive: true,
      vulcanAngle: 0,
      vulcanCd: 0,
      vulcanFlash: 0,
      cannonCd: 0,
      cannonRecoil: 0,
      wheelPhase: 0,
      walkPhase: 0,
      trackCd: 0,
      selfDestruct: false,
      selfDestructTimer: 0,
      invuln: 0,
      boardGrace: 0,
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
    this.rushGauge = 0;
    this.rushMult = 1;

    this.props = this.mission.props.filter((pr) => !(isSpace && pr.kind === 'tent')).map((pr, i) => ({
      id: i,
      kind: pr.kind,
      x: pr.x,
      y: pr.y ?? GROUND_Y,
      w: pr.kind === 'tower' ? 54 : (pr.kind === 'tent' ? 56 : (pr.kind === 'sandbag' ? 36 : 26)),
      h: pr.kind === 'tower' ? 88 : (pr.kind === 'tent' ? 38 : (pr.kind === 'sandbag' ? 16 : 28)),
      hp: pr.kind === 'tower' ? 28 : (pr.kind === 'tent' ? 16 : (pr.kind === 'barrel' ? 4 : 10)),
      maxHp: pr.kind === 'tower' ? 28 : (pr.kind === 'tent' ? 16 : (pr.kind === 'barrel' ? 4 : 10)),
      drop: pr.drop || null,
      hitFlash: 0,
      alive: true,
    }));

    this.pows = this.mission.pows.map((pw, i) => ({
      id: i,
      x: pw.x,
      y: pw.y ?? GROUND_Y,
      facing: -1,
      state: 'tied', // tied | salute | flee
      timer: 0,
      drop: pw.drop,
      hyakutaro: !!pw.hyakutaro,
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
    if (this.popups.length >= 20) this.popups.shift();
    this.popups.push({ x, y, text, color, life: 0.95, vy: -28 });
  }

  _pushParticle(pt) {
    if (this.particles.length >= 140) this.particles.shift();
    this.particles.push(pt);
  }

  addScore(pts, x = null, y = null, label = null) {
    this.score += pts;
    this._saveHiScore();
    if (x !== null && y !== null) {
      this.addPopup(x, y, label || `+${pts}`, pts >= 1000 ? '#ffe852' : '#ffffff');
    }
  }

  _addRush(amount) {
    const prev = this.rushMult;
    this.rushGauge = Math.min(100, this.rushGauge + amount);
    const next = this.rushGauge >= 82 ? 4 : (this.rushGauge >= 52 ? 3 : (this.rushGauge >= 22 ? 2 : 1));
    this.rushMult = next;
    if (next > prev) {
      this.audio.sfx('rush_up');
      if (this.player?.alive) {
        this.addPopup(this.player.x, this.player.y - 54, next >= 4 ? 'RUSH ×4 MAX!!' : `RUSH ×${next}!`, next >= 4 ? '#ff64e8' : '#ffe852');
      }
    }
  }

  _addGroundTrack(x, y, kind = 'boot') {
    if (this.mission?.spaceMode) return;
    if (this.groundTracks.length >= 88) this.groundTracks.shift();
    const snow = this._getActiveZone()?.weather === 'snow';
    this.groundTracks.push({
      x, y, kind,
      color: snow ? 'rgba(92, 128, 168, 0.7)' : '#221810',
      life: 2.8,
      maxLife: 2.8,
    });
  }

  _addMotionTrail(spec) {
    if (this.motionTrails.length >= 90) this.motionTrails.shift();
    this.motionTrails.push({
      life: spec.life ?? 0.22,
      maxLife: spec.life ?? 0.22,
      ...spec,
    });
  }

  // Authentic NeoGeo Detached / Collapsing / Shot-Off Parachute Canopy!
  _detachChute(x, y, theme = 'hero', radius = 24, cut = false) {
    if (this.chutes.length > 24) this.chutes.shift();
    this.chutes.push({
      x,
      y,
      theme,
      radius,
      cut,
      vx: cut ? ((Math.random() - 0.5) * 32 - 14) : (-16 + (Math.random() - 0.5) * 14),
      vy: cut ? -34 : 38,
      tilt: (Math.random() - 0.5) * 0.28,
      rot: 0,
      vrot: cut ? ((Math.random() < 0.5 ? -1 : 1) * 1.4) : 0,
      life: cut ? 0.95 : 1.05,
      maxLife: cut ? 0.95 : 1.05,
    });
    if (cut) {
      this._spawnDebris(x, y + 12, 'rope', 4);
      this.audio.sfx('chute_cut');
    }
  }

  // Unified Original Metal Slug Item Drop Spawner (2-Bounce Arc OR Red-White Parachute Airdrop!)
  _spawnPickup(spec) {
    const isChute = !!spec.parachuting && !this.mission?.spaceMode;
    this.pickups.push({
      ...spec,
      x: spec.x,
      y: isChute ? (spec.y ?? 28) : (spec.y ?? GROUND_Y - 16),
      vx: isChute ? 0 : (spec.vx ?? ((Math.random() - 0.5) * 62)),
      vy: isChute ? 32 : (spec.vy ?? -165),
      parachuting: isChute,
      bounces: isChute ? 1 : 2,
      onGround: false,
      chuteFlash: 0,
      seed: Math.random() * 10,
      life: 32,
      alive: true,
    });
  }

  _getActiveZone() {
    const zs = this.missionZones;
    if (!zs || !zs.length) return null;
    return zs[Math.min(this.activeZoneIdx, zs.length - 1)] || zs[0];
  }

  _updateZoneTransition(dt) {
    if (this.zoneTransition) {
      this.zoneTransition.alpha = Math.max(0, this.zoneTransition.alpha - dt * 1.15);
      if (this.zoneTransition.alpha <= 0) this.zoneTransition = null;
    }
    const zs = this.missionZones;
    if (!zs || zs.length < 2) return;
    const nextIdx = this.activeZoneIdx + 1;
    if (nextIdx < zs.length) {
      const nextZ = zs[nextIdx];
      if (this.player.x >= nextZ.startX - 40 || this.camX >= nextZ.startX - 60) {
        const prevZ = zs[this.activeZoneIdx];
        this.zoneTransition = {
          fromBgKey: prevZ.bgKey,
          fromWeather: prevZ.weather,
          fromTint: prevZ.tint || null,
          alpha: 1.0,
        };
        this.activeZoneIdx = nextIdx;
        this.audio.sfx('pickup');
        const isBossZone = nextIdx === zs.length - 1;
        this.showBanner(
          isBossZone ? 'ENTERING BOSS ARENA!!' : `AREA ${nextIdx + 1} · MAP CHANGE!`,
          nextZ.name,
          2.0,
          isBossZone ? '#ff5838' : '#78f0ff',
        );
        if (this.player.inTank && this.tank?.alive) {
          this.tank.hp = Math.min(this.tank.maxHp, this.tank.hp + 1);
        }
        this._emitHud();
      }
    }
  }

  _updateChase(dt) {
    const ch = this.mission?.chase;
    if (!ch || this.chaseCompleted) return;
    if (!this.pursuer && this.player.x >= ch.startX) {
      if (this.camLockX !== null && !this.boss && !this.miniboss?.alive) {
        this.camLockX = null;
        this.camLockCount = 0;
        this.camLockIdleTimer = 0;
      }
      this.pursuer = {
        kind: ch.kind,
        x: this.camX - 46,
        y: ch.kind === 'chopper_chase' ? 76 : (this.mission.spaceMode ? WORLD_H * 0.5 : GROUND_Y),
        walkPhase: 0,
        hitFlash: 0,
        pushBack: 0,
        fireCd: 1.35,
        trackCd: 0,
        alive: true,
      };
      this.showBanner(ch.title, ch.sub, 2.3, '#ff4c32');
      this.audio.sfx('warning');
      this.shake = Math.max(this.shake, 6);
      this._emitHud();
      return;
    }
    const pur = this.pursuer;
    if (!pur || !pur.alive) return;
    if (pur.hitFlash > 0) pur.hitFlash = Math.max(0, pur.hitFlash - dt);
    if (pur.pushBack > 0) pur.pushBack = Math.max(0, pur.pushBack - dt * 42);
    pur.walkPhase += dt * 11;

    // Relentless chase auto-scroll tension pushing player rightwards!
    if (this.camLockX === null) {
      const targetCam = Math.min(ch.endX - 120, this.camX + ch.speed * dt);
      if (targetCam > this.camX) this.camX = targetCam;
    }
    const desiredX = this.camX + 46 - pur.pushBack;
    pur.x += (desiredX - pur.x) * Math.min(1, dt * 4.5);
    if (this.mission.spaceMode) {
      pur.y += (this.player.y - pur.y) * Math.min(1, dt * 2.2);
    }

    // Pursuer ground tracks, dust & kinetic trail!
    pur.trackCd -= dt;
    if (pur.trackCd <= 0) {
      pur.trackCd = 0.14;
      if (pur.kind === 'hermit_chase' || pur.kind === 'convoy_chase') {
        this._addGroundTrack(pur.x, GROUND_Y, pur.kind === 'hermit_chase' ? 'mech' : 'tread');
        this._spawnDust(pur.x - 18, GROUND_Y - 2, 2);
        this.shake = Math.max(this.shake, 1.4);
      } else {
        this._addMotionTrail({ kind: 'ring', x: pur.x, y: pur.y - 16, r0: 10, rGrow: 22, color: '#ff6c28', life: 0.28 });
      }
    }

    // Pursuer fires pressure shots / arcing bombs ahead!
    pur.fireCd -= dt;
    if (pur.fireCd <= 0) {
      pur.fireCd = 1.85;
      if (pur.kind === 'hermit_chase') {
        this.audio.sfx('cannon');
        this.eBullets.push({ kind: 'shell', x: pur.x + 42, y: pur.y - 78, vx: 195, vy: -145, gravity: 300, life: 3.2 });
      } else if (pur.kind === 'convoy_chase') {
        this.audio.sfx('cannon');
        this.eBullets.push({ kind: 'roller', x: pur.x + 28, y: pur.y - 20, vx: 165, vy: -95, gravity: 360, life: 3.2 });
      } else if (pur.kind === 'chopper_chase') {
        this.eBullets.push({ kind: 'bomb', x: pur.x + 24, y: pur.y + 8, vx: 115, vy: 20, gravity: 240, life: 3.0 });
      } else {
        this.eBullets.push({ kind: pur.kind === 'alien_chase' ? 'plasma' : 'flame', x: pur.x + 24, y: pur.y - 34, vx: 175, vy: (Math.random() - 0.5) * 28, life: 2.4 });
      }
    }

    // Contact hazard if hero lets pursuer catch up completely!
    if (this.player.alive && Math.abs(this.player.x - pur.x) < 34 && Math.abs(this.player.y - pur.y) < 58) {
      this._hitPlayer();
    }

    // Escape Victory when player reaches chase.endX!
    if (this.player.x >= ch.endX) {
      this.chaseCompleted = true;
      pur.alive = false;
      this.pursuer = null;
      this._spawnExplosion(this.camX + 42, ch.kind === 'chopper_chase' ? 76 : GROUND_Y - 38, 1.8, true);
      this.audio.sfx('big_explosion');
      this.shake = 10;
      this.goArrowTimer = 3.2;
      this.addScore(5000, this.player.x, this.player.y - 52, 'ESCAPE SUCCESS! +5000');
      this.showBanner('CHASE CLEARED!!', '成功擺脫追擊！準備迎戰魔王專屬戰場！', 1.8, '#62f2ff');
      this._emitHud();
    }
  }

  startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.033, Math.max(0, (now - this._lastTs) / 1000));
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

  // Classic MS6 Dual-Weapon Stock Quick Swap (Q / Tab / HUD Button!)
  swapWeapon() {
    const p = this.player;
    if (!p || !p.alive || !p.subWeapon || p.subAmmo <= 0) return;
    const oldW = p.weapon;
    const oldA = p.ammo;
    p.weapon = p.subWeapon;
    p.ammo = p.subAmmo;
    if (oldW && oldW !== 'pistol' && oldA > 0) {
      p.subWeapon = oldW;
      p.subAmmo = oldA;
    } else {
      p.subWeapon = null;
      p.subAmmo = 0;
    }
    this.audio.sfx('swap');
    const wm = WEAPON_META[p.weapon] || WEAPON_META.pistol;
    this.addPopup(p.x, p.y - 44, `SWAP -> [${wm.code}]`, wm.color);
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
    if (this.rushGauge > 0) {
      this.rushGauge = Math.max(0, this.rushGauge - dt * (this.rushMult >= 4 ? 14 : 9.5));
      this.rushMult = this.rushGauge >= 82 ? 4 : (this.rushGauge >= 52 ? 3 : (this.rushGauge >= 22 ? 2 : 1));
    }
    for (const sec of this.secrets) {
      if (sec.glintTimer > 0) sec.glintTimer = Math.max(0, sec.glintTimer - dt);
    }
    for (const bf of this.bridgeFires) bf.life -= dt;
    this.bridgeFires = this.bridgeFires.filter((bf) => bf.life > 0);
    if (this.banner) {
      this.banner.timer -= dt;
      if (this.banner.timer <= 0) this.banner = null;
    }
    if (this.goArrowTimer > 0) this.goArrowTimer -= dt;

    // Arcade countdown timer + classic HURRY UP!! warning under 15 seconds & automatic Overtime Extension!
    this.missionTimer = Math.max(0, this.missionTimer - dt * 0.25);
    if (!this.hurryWarned && this.missionTimer <= 15 && this.missionTimer > 0) {
      this.hurryWarned = true;
      this.audio.sfx('hurry_up');
      this.showBanner('HURRY UP!!', '時間緊迫！全速推進戰線！', 1.6, '#ff3c28');
      this.audio.announce('Hurry up!');
    } else if (this.missionTimer <= 0) {
      this.missionTimer = 60;
      this.hurryWarned = false;
      this.audio.sfx('hurry_up');
      this.showBanner('TIME EXTENDED!', '激戰延長 60 秒！全力突破至魔王戰場！', 1.6, '#ffae38');
    }
    if (this.metalishTimer > 0) {
      this.metalishTimer = Math.max(0, this.metalishTimer - dt);
    }

    this._updatePlayer(dt);
    this._updateTank(dt);
    this._updateZoneTransition(dt);
    this._updateRouteFork();
    this._updateChase(dt);
    this._checkSpawns(dt);
    this._updateChickens(dt);
    for (const pr of this.props) {
      if (pr.hitFlash > 0) pr.hitFlash = Math.max(0, pr.hitFlash - dt);
    }
    this.props = this.props.filter((pr) => pr.alive);
    this._updateEnemies(dt);
    this._updateMiniboss(dt);
    this._updateBoss(dt);
    this._updatePOWs(dt);
    this._updateAlly(dt);
    this._updateRumi(dt);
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
          p.weapon = this.difficulty === 'easy' ? 'H' : this.hero.startWeapon;
          p.ammo = this.difficulty === 'easy' ? Infinity : this.hero.startAmmo;
          p.bombs = Math.max(p.bombs, 10);
          p.toughShield = !!this.hero.toughShield;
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
    if (p.muzzleSmoke > 0) p.muzzleSmoke = Math.max(0, p.muzzleSmoke - dt);
    if (p.knifeTimer > 0) p.knifeTimer = Math.max(0, p.knifeTimer - dt);
    if (p.vulcanPunchTimer > 0) p.vulcanPunchTimer = Math.max(0, p.vulcanPunchTimer - dt);
    if (p.backbreakerTimer > 0) p.backbreakerTimer = Math.max(0, p.backbreakerTimer - dt);
    if (p.shieldFlash > 0) p.shieldFlash = Math.max(0, p.shieldFlash - dt);
    if (p.slideCd > 0) p.slideCd = Math.max(0, p.slideCd - dt);
    if (p.slideTimer > 0) {
      p.slideTimer = Math.max(0, p.slideTimer - dt);
      if (Math.random() < dt * 26) this._spawnDust(p.x - p.facing * 8, p.y - 1, 1);
      p.trailCd -= dt;
      if (p.trailCd <= 0) {
        p.trailCd = 0.045;
        this._addMotionTrail({ kind: 'ghost', spriteKey: this.hero.spriteKey, x: p.x, y: p.y, facing: p.facing, h: 44, life: 0.18 });
      }
    }
    if (p.mummyTimer > 0) {
      p.mummyTimer = Math.max(0, p.mummyTimer - dt);
      if (p.mummyTimer <= 0) { this.audio.sfx('cure'); this._spawnSparks(p.x, p.y - 20, '#8effdf', 8); }
    }
    if (p.zombieTimer > 0) {
      p.zombieTimer = Math.max(0, p.zombieTimer - dt);
      if (p.zombieTimer <= 0) { this.audio.sfx('cure'); this._spawnSparks(p.x, p.y - 20, '#8effdf', 8); }
    }
    if (p.bloodBeamTimer > 0) {
      p.bloodBeamTimer = Math.max(0, p.bloodBeamTimer - dt);
      const beamEnd = p.x + p.facing * 390;
      const xMin = Math.min(p.x, beamEnd), xMax = Math.max(p.x, beamEnd);
      for (const e of this.enemies) {
        if (e.alive && e.x >= xMin && e.x <= xMax && Math.abs(e.y - p.y) < 62) {
          this._damageEnemy(e, 140 * dt, p.facing, true, 'blood');
        }
      }
      for (const pr of this.props) {
        if (pr.alive && pr.x >= xMin && pr.x <= xMax && Math.abs(pr.y - p.y) < 62) this._damageProp(pr, 80 * dt);
      }
      if (this.boss?.alive && this.boss.x >= xMin - 60 && this.boss.x <= xMax + 60) this._damageBoss(110 * dt);
      if (this.miniboss?.alive && this.miniboss.x >= xMin - 24 && this.miniboss.x <= xMax + 24) this._damageMiniboss(110 * dt);
    }
    if (p.fatTimer > 0) {
      p.fatTimer = Math.max(0, p.fatTimer - dt);
      if (p.fatTimer <= 0) {
        p.foodEaten = 0;
        this._spawnDust(p.x, p.y - 18, 6);
      }
    }

    // --- RIDING INSIDE SLUG VEHICLE (SV-001 / CAMEL SLUG / SLUGNOID / ASTRO SLUG SPACE ROCKET!) ---
    if (p.inTank && this.tank && this.tank.alive) {
      const tk = this.tank;
      if (this.mission.spaceMode) {
        const spX = 165, spY = 148;
        tk.vx = inp.left ? -spX : (inp.right ? spX : tk.vx * 0.78);
        tk.vy = inp.up ? -spY : (inp.down ? spY : tk.vy * 0.78);
        if (Math.abs(tk.vx) < 4) tk.vx = 0;
        if (Math.abs(tk.vy) < 4) tk.vy = 0;
        tk.facing = 1;
        const prevTkX = tk.x, prevTkY = tk.y;
        tk.x += tk.vx * dt;
        tk.y += tk.vy * dt;
        const maxRight = this.camLockX !== null ? this.camLockX + WORLD_W - 28 : this.mission.length - 28;
        tk.x = Math.max(this.camX + 26, Math.min(maxRight, tk.x));
        tk.y = Math.max(36, Math.min(WORLD_H - 28, tk.y));
        if (Math.hypot(tk.vx, tk.vy) > 15 && Math.random() < dt * 36) {
          this._addMotionTrail({ kind: 'ribbon', x1: prevTkX - 24, y1: prevTkY, x2: tk.x - 32, y2: tk.y, color: '#68ecff', width: 4.5, life: 0.24 });
        }

        if (inp.fire && tk.vulcanCd <= 0) {
          tk.vulcanCd = 0.085;
          tk.vulcanFlash = 0.06;
          const useW = (p.weapon && p.weapon !== 'pistol' && p.ammo > 0) ? p.weapon : 'vulcan';
          this.audio.sfx(useW === 'vulcan' ? 'H' : useW);
          if (useW === 'L') {
            p.ammo--;
            this._spawnPlayerBullet(tk.x + 28, tk.y, 0, 640, 5.4, 'L', false);
          } else if (useW === 'C') {
            p.ammo--;
            this._spawnPlayerBullet(tk.x + 22, tk.y - 8, -0.25, 260, 12, 'C', false);
            this._spawnPlayerBullet(tk.x + 22, tk.y + 8, 0.25, 260, 12, 'C', false);
            tk.vulcanCd = 0.22;
          } else if (useW === 'G') {
            p.ammo--;
            this._spawnPlayerBullet(tk.x + 26, tk.y, 0, 340, 26, 'G', false);
            tk.vulcanCd = 0.26;
          } else {
            this._spawnPlayerBullet(tk.x + 28, tk.y - 6, 0, 490, 4.4, 'vulcan', false);
            this._spawnPlayerBullet(tk.x + 28, tk.y + 6, 0, 490, 4.4, 'vulcan', false);
          }
          if (useW !== 'vulcan' && p.ammo <= 0) { p.weapon = 'pistol'; p.ammo = Infinity; }
        }
        if (bombPressed && tk.cannonCd <= 0 && p.bombs > 0) {
          p.bombs--;
          tk.cannonCd = 0.36;
          tk.cannonRecoil = 0.2;
          this.audio.sfx('R');
          this._spawnPlayerBullet(tk.x + 28, tk.y - 4, -0.06, 330, 30, 'R', true);
          this._spawnPlayerBullet(tk.x + 28, tk.y + 4, 0.06, 330, 30, 'R', true);
        }
        p.x = tk.x;
        p.y = tk.y;
        p.facing = 1;
        return;
      }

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

      // Eject OR Self-Destruct SLUG ATTACK! (Down + Jump OR Slug Button! Protected by 0.34s boardGrace!)
      if ((tk.boardGrace || 0) <= 0 && ((inp.down && jumpPressed) || slugPressed)) {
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

      // Tank Jump & Slugnoid Mech Mid-Air Double-Jump Jet Boost!!
      if (jumpPressed && tk.onGround && !inp.down) {
        tk.vy = -275;
        tk.onGround = false;
        tk.doubleJumped = false;
        this.audio.sfx('jump');
        this._addMotionTrail({ kind: 'ring', x: tk.x, y: tk.y, r0: 10, rGrow: 22, color: '#ffe898', life: 0.24 });
      } else if (jumpPressed && !tk.onGround && tk.kind === 'slugnoid' && !tk.doubleJumped) {
        tk.vy = -268;
        tk.doubleJumped = true;
        tk.jetTimer = 0.28;
        this.audio.sfx('jet_boost');
        this._spawnSparks(tk.x, tk.y, '#62f2ff', 8);
        this._addMotionTrail({ kind: 'ring', x: tk.x, y: tk.y + 4, r0: 12, rGrow: 26, color: '#58f0ff', life: 0.28 });
        this._addMotionTrail({ kind: 'ghost', spriteKey: 'slug_noid', x: tk.x, y: tk.y, facing: tk.facing, h: 58, life: 0.2 });
      }

      // Vulcan Gatling rapid fire!
      const slugMult = this.hero.slugDmgMult || (this.hero.tankArmorBonus ? 1.3 : 1);
      if (inp.fire && tk.vulcanCd <= 0) {
        tk.vulcanCd = 0.085;
        tk.vulcanFlash = 0.06;
        this.audio.sfx('H');
        const ang = tk.facing > 0 ? tk.vulcanAngle : (Math.PI - tk.vulcanAngle);
        const mx = tk.x + tk.facing * 14 + Math.cos(ang) * 14;
        const my = tk.y - 22 + Math.sin(ang) * 14;
        this._spawnPlayerBullet(mx, my, ang + (Math.random() - 0.5) * 0.07, 460, 4.2 * slugMult, 'vulcan');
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
          dmg: 32 * slugMult,
          radius: 44,
          life: 2.0,
        });
      }

      p.x = tk.x;
      p.y = tk.y;
      p.facing = tk.facing;
      return;
    }

    // --- ON-FOOT MOVEMENT, MS5 SLIDE & 8-WAY AIMING ---
    const isTransformed = p.mummyTimer > 0 || p.zombieTimer > 0;
    p.crouch = inp.down && p.onGround && !isTransformed && p.slideTimer <= 0;
    if (p.slideTimer > 0) {
      p.vx = p.facing * 245;
    } else {
      const speed = isTransformed ? 82 : (p.crouch ? 58 : 138);
      if (inp.left) { p.vx = -speed; p.facing = -1; }
      else if (inp.right) { p.vx = speed; p.facing = 1; }
      else { p.vx = 0; }
    }
    if (p.onGround && Math.abs(p.vx) > 5) {
      p.walkPhase = (p.walkPhase || 0) + Math.abs(p.vx) * dt * (p.crouch ? 0.14 : 0.155);
      p.idleTimer = 0;
    } else if (p.onGround) {
      p.walkPhase = 0;
      if (!p.crouch && p.fireAnim <= 0 && !inp.fire && !inp.jump && !inp.bomb) {
        p.idleTimer = (p.idleTimer || 0) + dt;
      } else {
        p.idleTimer = 0;
      }
    } else {
      p.idleTimer = 0;
    }

    let targetAim = 0;
    if (inp.up && (inp.left || inp.right)) targetAim = -Math.PI / 4;
    else if (inp.up) targetAim = -Math.PI / 2;
    else if (inp.down && !p.onGround) targetAim = Math.PI / 2;
    // Authentic Metal Slug Heavy Machine Gun smooth 12-way diagonal sweeping arc!
    const aimSpeed = p.weapon === 'H' ? 7.6 : 30;
    p.aimAngle += (targetAim - p.aimAngle) * Math.min(1, dt * aimSpeed);

    if (jumpPressed && !inp.down) this.jumpBufferTimer = 0.11;
    else if (this.jumpBufferTimer > 0) this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    if (p.onGround) this.coyoteTimer = 0.09;
    else if (this.coyoteTimer > 0) this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);

    if (jumpPressed || slugPressed || this.jumpBufferTimer > 0) {
      if ((jumpPressed || slugPressed) && this.tank && this.tank.alive && !this.tank.occupied && !this.tank.selfDestruct && !isTransformed && Math.abs(p.x - this.tank.x) < 38 && Math.abs(p.y - this.tank.y) < 36) {
        if (p.parachuting) {
          this._detachChute(p.x, p.y - 54, 'hero', 25, false);
          p.parachuting = false;
        }
        p.inTank = true;
        this.tank.occupied = true;
        this.tank.boardGrace = 0.34;
        this.jumpBufferTimer = 0;
        p.x = this.tank.x;
        p.y = this.tank.y;
        this.audio.sfx('tank_board');
        const sName = this.tank.kind === 'camel' ? 'CAMEL SLUG!' : (this.tank.kind === 'slugnoid' ? 'SLUGNOID MECH!' : 'SV-001 METAL SLUG!');
        this.showBanner(sName, '已搭乘經典戰車！（↓+跳躍 或 E 鍵彈射自爆）', 1.8, '#8be8ff');
        this._emitHud();
        return;
      }
      if (jumpPressed && inp.down && p.onGround && !isTransformed && p.slideCd <= 0) {
        p.slideTimer = 0.34;
        p.slideCd = 0.72;
        p.invuln = Math.max(p.invuln, 0.32);
        this.jumpBufferTimer = 0;
        this.audio.sfx('slide');
        this._spawnDust(p.x, p.y - 1, 6);
      } else if ((jumpPressed || this.jumpBufferTimer > 0) && (p.onGround || this.coyoteTimer > 0) && !inp.down) {
        p.vy = isTransformed ? -245 : -318;
        p.onGround = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.audio.sfx('jump');
      }
    }

    // Physics & jump-through platforms (with authentic NeoGeo parachute detach & collapse on landing!)
    const prevY = p.y;
    const wasOnGround = p.onGround;
    if (p.parachuting && (inp.down || inp.fire)) {
      p.parachuting = false;
      this._detachChute(p.x, p.y - 62, 'hero', 25, true);
    }
    if (p.parachuting) {
      p.vy = Math.min(72, p.vy + GRAVITY * 0.2 * dt);
      p.x += Math.sin(this.time * 4.5) * 14 * dt;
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
          if (p.parachuting) this._detachChute(p.x, p.y - 54, 'hero', 25, false);
          p.y = pl.y;
          p.vy = 0;
          p.onGround = true;
          p.parachuting = false;
          break;
        }
      }
    }
    if (p.y >= GROUND_Y) {
      if (p.parachuting) this._detachChute(p.x, GROUND_Y - 52, 'hero', 25, false);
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
      this._addGroundTrack(p.x - p.facing * 4, p.y, 'boot');
    }
    if (!p.onGround && Math.hypot(p.vx, p.vy) > 120) {
      p.trailCd -= dt;
      if (p.trailCd <= 0) {
        p.trailCd = 0.065;
        this._addMotionTrail({ kind: 'ribbon', x1: p.x, y1: p.y - 18, x2: p.x - p.vx * 0.045, y2: p.y - 18 - p.vy * 0.045, color: 'rgba(255,255,255,0.6)', width: 2.2, life: 0.16 });
      }
    }

    // Clamp to camera & stage bounds
    const maxRight = this.camLockX !== null ? this.camLockX + WORLD_W - 18 : this.mission.length - 16;
    p.x = Math.max(this.camX + 14, Math.min(maxRight, p.x));

    // --- FIRE / AUTO CLOSE-RANGE MELEE (KNIFE / RALF VULCAN PUNCH / CLARK ARGENTINE BACKBREAKER!) ---
    const wantFire = p.weapon === 'pistol' ? (inp.fire && (!this._prevFire || p.fireCd <= 0)) : inp.fire;
    if (wantFire && p.fireCd <= 0) {
      const knifeTarget = this._findKnifeTarget(p);
      if (knifeTarget) {
        if (knifeTarget.type === 'pow') {
          p.knifeTimer = 0.16;
          p.fireCd = 0.2;
          this.audio.sfx('knife');
          this._freePOW(knifeTarget.ref);
        } else if (this.hero.meleeKind === 'vulcan_punch') {
          // RALF JONES MS6 VULCAN PUNCH: Anti-Armor Blazing Multi-Fist Barrage!
          p.vulcanPunchTimer = 0.24;
          p.fireCd = 0.24;
          this.audio.sfx('vulcan_punch');
          this.shake = Math.max(this.shake, 4.5);
          this.hitstop = Math.max(this.hitstop, 0.036);
          const punchX = p.x + p.facing * 28;
          const punchY = p.y - 22;
          this._spawnSparks(punchX, punchY, '#ff9824', 10);
          for (const e of this.enemies) {
            if (!e.alive) continue;
            const dx = (e.x - p.x) * p.facing;
            if (dx >= -6 && dx <= 52 && Math.abs(e.y - p.y) < 44) {
              this._damageEnemy(e, 24 * this.hero.dmgMult, p.facing, true, 'vulcan_punch');
            }
          }
          for (const pr of this.props) {
            if (pr.alive && (pr.x - p.x) * p.facing >= -6 && (pr.x - p.x) * p.facing <= 52 && Math.abs(pr.y - p.y) < 44) {
              this._damageProp(pr, 24);
            }
          }
          if (this.miniboss?.alive && (this.miniboss.x - p.x) * p.facing >= -6 && (this.miniboss.x - p.x) * p.facing <= 56) {
            this._damageMiniboss(24 * this.hero.dmgMult);
          }
          if (this.boss?.alive && Math.abs(this.boss.x - punchX) < 78) {
            this._damageBoss(24 * this.hero.dmgMult);
          }
          this.addPopup(p.x + p.facing * 18, p.y - 46, 'VULCAN PUNCH!', '#ff8828');
        } else if (this.hero.meleeKind === 'backbreaker' && knifeTarget.type === 'enemy' && !knifeTarget.ref.isVehicle) {
          // CLARK STILL MS6 ARGENTINE BACKBREAKER: Invulnerable Grapple + Enemy-Bowling Throw!
          const e = knifeTarget.ref;
          p.backbreakerTimer = 0.28;
          p.invuln = Math.max(p.invuln, 0.9);
          p.fireCd = 0.28;
          this.audio.sfx('backbreaker');
          this.shake = Math.max(this.shake, 5.5);
          this.hitstop = Math.max(this.hitstop, 0.042);
          e.hp = 0;
          this._damageEnemy(e, 99, p.facing, false, 'backbreaker');
          const lastCorpse = this.corpses[this.corpses.length - 1];
          if (lastCorpse) {
            lastCorpse.bowled = true;
            lastCorpse.vx = p.facing * 320;
            lastCorpse.vy = -85;
            lastCorpse.vrot = p.facing * 20;
            lastCorpse.life = 1.05;
            lastCorpse.maxLife = 1.05;
          }
          this._addRush(22);
          this.addPopup(p.x, p.y - 48, 'BACKBREAKER!!', '#62d8ff');
        } else {
          p.knifeTimer = 0.16;
          p.fireCd = 0.2;
          this.audio.sfx('knife');
          if (knifeTarget.type === 'enemy') {
            this._damageEnemy(knifeTarget.ref, 12 * this.hero.dmgMult, p.facing, false, 'knife');
            this._spawnSparks(knifeTarget.ref.x, knifeTarget.ref.y - 20, '#ffffff', 7);
            this.hitstop = Math.max(this.hitstop, 0.028);
          }
        }
      } else {
        this._firePlayerWeapon(p);
      }
    }

    // --- BOUNCING GRENADE THROW (ERI THROWS TWIN GRENADES!) OR LEGENDARY MS3 ZOMBIE BLOOD-VOMIT BEAM!! ---
    if (bombPressed && p.zombieTimer > 0 && p.bloodBeamTimer <= 0) {
      p.bloodBeamTimer = 0.68;
      this.shake = 10;
      this.audio.sfx('blood_vomit');
      this.addPopup(p.x, p.y - 46, 'BLOOD VOMIT BEAM!!', '#ff3848');
    } else if (bombPressed && p.bombs > 0) {
      p.bombs--;
      const fatMult = p.fatTimer > 0 ? 1.35 : 1;
      const count = this.hero.twinGrenade ? 2 : 1;
      this.audio.sfx('grenade_throw');
      for (let gi = 0; gi < count; gi++) {
        this.grenades.push({
          kind: 'grenade',
          fat: p.fatTimer > 0,
          x: p.x + p.facing * (8 + gi * 6),
          y: p.y - (p.crouch ? 16 : 26),
          vx: p.facing * (175 + gi * 46) + p.vx * 0.35,
          vy: -215 - gi * 28,
          bounces: 1,
          dmg: 26 * (this.hero.bombMult || 1) * fatMult,
          radius: 42 * (this.hero.bombMult || 1) * (p.fatTimer > 0 ? 1.25 : 1),
          life: 1.8,
        });
      }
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
    const allowArmor = this.hero.meleeKind === 'vulcan_punch';
    for (const e of this.enemies) {
      if (!e.alive || (e.isVehicle && !allowArmor)) continue;
      const dx = (e.x - p.x) * p.facing;
      if (dx >= -6 && dx <= (allowArmor ? 46 : 34) && Math.abs(e.y - p.y) < (e.isVehicle ? 44 : 34)) {
        return { type: 'enemy', ref: e };
      }
    }
    if (allowArmor) {
      if (this.miniboss?.alive && (this.miniboss.x - p.x) * p.facing >= -6 && (this.miniboss.x - p.x) * p.facing <= 48) {
        return { type: 'miniboss', ref: this.miniboss };
      }
      if (this.boss?.alive && Math.abs(this.boss.x - (p.x + p.facing * 24)) < 74 && Math.abs(this.boss.y - p.y) < 92) {
        return { type: 'boss', ref: this.boss };
      }
    }
    return null;
  }

  _firePlayerWeapon(p) {
    const w = (p.mummyTimer > 0 || p.zombieTimer > 0) ? 'pistol' : p.weapon;
    const isFat = p.fatTimer > 0;
    const dm = (this.hero.dmgMult || 1) * (isFat ? 1.35 : 1);
    const worldAng = p.facing > 0 ? p.aimAngle : (Math.PI - p.aimAngle);
    const originX = p.x + p.facing * 6 + Math.cos(worldAng) * 14;
    const originY = p.y - (p.crouch ? 15 : 22) + Math.sin(worldAng) * 14;

    p.fireAnim = 0.1;
    p.muzzleSmoke = 0.5;
    this.audio.sfx(w);

    if (w === 'pistol') {
      p.fireCd = (p.mummyTimer > 0 || p.zombieTimer > 0) ? 0.28 : (this.hero.id === 'marco' ? 0.11 : 0.15);
      const pistolMult = this.hero.pistolDmgMult || 1;
      this._spawnPlayerBullet(originX, originY, worldAng, 420, 3.0 * dm * pistolMult, 'pistol', isFat);
      this._spawnCasing(p.x, p.y - 22, -p.facing);
    } else if (w === 'H') {
      p.fireCd = 0.068;
      if (p.ammo !== Infinity) p.ammo--;
      const spread = (Math.random() - 0.5) * 0.09;
      this._spawnPlayerBullet(originX, originY, worldAng + spread, 480, 3.6 * dm, 'H', isFat);
      this._spawnCasing(p.x, p.y - 22, -p.facing);
    } else if (w === 'S') {
      p.fireCd = 0.42;
      p.ammo--;
      this.shake = Math.max(this.shake, 4.5);
      this._spawnShotgunBlast(originX, originY, worldAng, 22 * dm);
    } else if (w === 'R') {
      p.fireCd = 0.34;
      p.ammo--;
      this.shake = Math.max(this.shake, 3);
      this._spawnPlayerBullet(originX, originY, worldAng, 290, 18 * dm, 'R', isFat);
    } else if (w === 'F') {
      p.fireCd = 0.16;
      p.ammo--;
      for (let i = 0; i < 2; i++) {
        this._spawnPlayerBullet(originX, originY, worldAng + (Math.random() - 0.5) * 0.14, 210 + i * 35, 6.5 * dm, 'F', isFat);
      }
    } else if (w === 'L') {
      p.fireCd = 0.075;
      p.ammo--;
      this._spawnPlayerBullet(originX, originY, worldAng, 640, 4.6 * dm, 'L', isFat);
    } else if (w === 'C') {
      p.fireCd = 0.28;
      p.ammo--;
      this._spawnPlayerBullet(originX, originY - 3, worldAng - 0.24, 240, 12 * dm, 'C', isFat);
      this._spawnPlayerBullet(originX, originY + 3, worldAng + 0.24, 240, 12 * dm, 'C', isFat);
    } else if (w === 'I') {
      p.fireCd = 0.28;
      p.ammo--;
      this._spawnPlayerBullet(originX, originY + 4, p.facing > 0 ? 0.18 : Math.PI - 0.18, 250, 20 * dm, 'I', isFat);
    } else if (w === 'D') {
      p.fireCd = 0.26;
      p.ammo--;
      this.grenades.push({
        kind: 'dropshot',
        fat: isFat,
        x: originX,
        y: originY,
        vx: p.facing * 165,
        vy: -135,
        bounces: 3,
        dmg: 22 * dm,
        radius: 38 * (isFat ? 1.25 : 1),
        life: 2.2,
      });
    } else if (w === 'G') {
      p.fireCd = 0.3;
      p.ammo--;
      this.shake = Math.max(this.shake, 3.5);
      this._spawnPlayerBullet(originX, originY, worldAng, 340, 26 * dm, 'G', isFat);
    }

    if (w !== 'pistol' && p.ammo !== Infinity && p.ammo <= 0) {
      if (p.subWeapon && p.subAmmo > 0) {
        p.weapon = p.subWeapon;
        p.ammo = p.subAmmo;
        p.subWeapon = null;
        p.subAmmo = 0;
      } else if (this.difficulty === 'easy') {
        p.weapon = 'H';
        p.ammo = Infinity;
      } else {
        p.weapon = 'pistol';
        p.ammo = Infinity;
      }
    }
  }

  _spawnPlayerBullet(x, y, ang, speed, dmg, kind, fat = false) {
    this.pBullets.push({
      x, y,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      speed,
      ang,
      dmg,
      kind,
      fat,
      pierce: kind === 'L' || kind === 'F' || kind === 'hadouken',
      hitIds: new Set(),
      life: kind === 'F' ? 0.55 : (kind === 'C' ? 2.1 : 1.15),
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
    for (let i = 0; i < 16; i++) {
      const a = ang + (Math.random() - 0.5) * 0.58;
      const sp = 140 + Math.random() * 260;
      this._pushParticle({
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
    if (this.miniboss && this.miniboss.alive && Math.hypot(this.miniboss.x - cx, (this.miniboss.y - 28) - cy) < hitR + 24) {
      this._damageMiniboss(dmg);
    }
    for (const sec of this.secrets) {
      if (!sec.found && Math.hypot(sec.x - cx, sec.y - cy) < hitR + 18) this._hitSecret(sec, 2);
    }
  }

  _hitSecret(sec, dmg = 1) {
    if (sec.found) return;
    sec.hp -= dmg;
    sec.glintTimer = 0.48;
    this._spawnSparks(sec.x, sec.y, '#ffe868', 5);
    if (sec.hp <= 0) {
      sec.found = true;
      this.audio.sfx('secret_open');
      this._spawnSparks(sec.x, sec.y, '#fff8c8', 14);
      this.addScore(3000, sec.x, sec.y - 10, `${sec.label} +3000`);
      if (sec.drop) {
        this._spawnPickup({ ...sec.drop, x: sec.x, y: sec.y, vy: -120 });
      }
      this._emitHud();
    } else {
      this.audio.sfx('secret_hit');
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
    if (tk.boardGrace > 0) tk.boardGrace = Math.max(0, tk.boardGrace - dt);
    if (tk.jetTimer > 0) tk.jetTimer = Math.max(0, tk.jetTimer - dt);
    if (this.mission.spaceMode) return;

    tk.vy += GRAVITY * dt;
    const prevX = tk.x, prevY = tk.y;
    tk.x += tk.vx * dt;
    tk.y += tk.vy * dt;
    tk.wheelPhase += tk.vx * dt * 0.08;
    if (tk.onGround && Math.abs(tk.vx) > 6) {
      tk.walkPhase = (tk.walkPhase || 0) + Math.abs(tk.vx) * dt * (tk.kind === 'slugnoid' ? 0.135 : 0.155);
    }
    const wasOnGround = tk.onGround;
    if (tk.y >= GROUND_Y) { tk.y = GROUND_Y; tk.vy = 0; tk.onGround = true; tk.doubleJumped = false; }
    if (tk.onGround && !wasOnGround) {
      this._spawnDust(tk.x, GROUND_Y - 1, 6);
      this._addMotionTrail({ kind: 'ring', x: tk.x, y: GROUND_Y, r0: 14, rGrow: 28, color: '#ffe8b8', life: 0.25 });
      if (tk.kind === 'slugnoid') this.shake = Math.max(this.shake, 3);
    }

    // Clamp occupied tank + Real Vehicle Locomotion Tracks (Mech Footprints / Camel Hooves / Tank Caterpillar Treads!)
    if (tk.occupied) {
      const maxRight = this.camLockX !== null ? this.camLockX + WORLD_W - 26 : this.mission.length - 26;
      tk.x = Math.max(this.camX + 26, Math.min(maxRight, tk.x));
      if (tk.trackCd > 0) tk.trackCd -= dt;
      if (Math.abs(tk.vx) > 12 && tk.onGround && tk.trackCd <= 0) {
        tk.trackCd = tk.kind === 'slugnoid' ? 0.22 : (tk.kind === 'camel' ? 0.14 : 0.085);
        const trKind = tk.kind === 'slugnoid' ? 'mech' : (tk.kind === 'camel' ? 'hoof' : 'tread');
        this._addGroundTrack(tk.x - tk.facing * 12, GROUND_Y, trKind);
        this._spawnDust(tk.x - tk.facing * 18, tk.y - 2, tk.kind === 'slugnoid' ? 3 : 1);
        if (tk.kind === 'slugnoid') {
          this._addMotionTrail({ kind: 'ring', x: tk.x, y: GROUND_Y, r0: 6, rGrow: 12, color: 'rgba(180,210,235,0.65)', life: 0.2 });
        } else if (tk.kind === 'sv001') {
          this._pushParticle({
            x: tk.x - tk.facing * 20, y: tk.y - 36,
            vx: -tk.facing * 18 + (Math.random() - 0.5) * 12, vy: -24 - Math.random() * 16,
            size: 4.5, color: 'rgba(85, 92, 102, 0.58)', life: 0.36, maxLife: 0.36,
          });
        }
      }
      if (!tk.onGround && Math.hypot(tk.x - prevX, tk.y - prevY) > 1.5) {
        this._addMotionTrail({ kind: 'ribbon', x1: prevX, y1: prevY - 18, x2: tk.x, y2: tk.y - 18, color: tk.kind === 'slugnoid' ? '#68ecff' : '#ffd878', width: 3.2, life: 0.18 });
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
      this._pushParticle({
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

  _checkSpawns(dt = 0.016) {
    for (const w of this.spawnWaves) {
      if (!w.spawned && this.player.x >= w.triggerX) {
        // Never allow a regular camera-lock wave to overwrite an active Boss / Mini-Boss / Chase lock!
        if (w.lockX !== undefined && (this.boss || this.miniboss?.alive || this.pursuer?.alive)) {
          continue;
        }
        w.spawned = true;
        if (w.lockX !== undefined) {
          this.camLockX = Math.max(this.camX, w.lockX);
          this.camLockIdleTimer = 0;
        }
        for (const spec of w.enemies) {
          this._spawnEnemy(spec);
        }
      }
    }

    // Release camera lock cleanly (Anti-Softlock: ignore off-screen left / surrendering / fleeing rebels,
    // pull edge-drifting hostiles back inside the arena, and auto-unlock after 2.6s with 0 visible hostiles!)
    if (this.camLockX !== null && !this.boss && !this.miniboss?.alive) {
      const lockL = this.camLockX - 28;
      const lockR = this.camLockX + WORLD_W + 90;
      const remaining = this.enemies.filter((e) => e.alive && !e.surrendering && !e.fleeing && e.x >= lockL && e.x <= lockR);

      let visibleHostiles = 0;
      for (const e of remaining) {
        if (e.relaxing) e.relaxing = false;
        if (!e.parachuting) {
          const minX = this.camLockX + (e.kind === 'rshobu' ? 38 : 18);
          const maxX = this.camLockX + WORLD_W - (e.kind === 'rshobu' ? 38 : 20);
          if (e.x < minX) e.x = Math.min(minX + 6, e.x + 130 * dt);
          else if (e.x > maxX) e.x = Math.max(maxX - 6, e.x - 130 * dt);
          if (e.kind === 'rshobu') {
            e.y = Math.max(82, Math.min(142, e.y));
          }
        }
        if (e.x >= this.camLockX - 10 && e.x <= this.camLockX + WORLD_W + 30) {
          visibleHostiles++;
        }
      }
      this.camLockCount = remaining.length;
      this.camLockTargets = remaining;

      if (visibleHostiles === 0) this.camLockIdleTimer += dt;
      else this.camLockIdleTimer = 0;

      if (remaining.length === 0 || this.camLockIdleTimer > 2.6) {
        this.camLockX = null;
        this.camLockCount = 0;
        this.camLockTargets = [];
        this.camLockIdleTimer = 0;
        this.goArrowTimer = 3.2;
        this.audio.sfx('pickup');
      }
    } else {
      this.camLockCount = 0;
      this.camLockTargets = [];
      this.camLockIdleTimer = 0;
    }

    // Trigger scripted Red-White Parachute Air-Drop Supply Deliveries!
    for (const ad of this.airdrops) {
      if (!ad.spawned && this.player.x >= ad.triggerX) {
        ad.spawned = true;
        this._spawnPickup({ ...ad.drop, x: ad.x, y: 26, parachuting: true });
        this.addPopup(ad.x, 42, 'SUPPLY DROP!', '#ffe878');
      }
    }

    // Trigger wandering supply runner Rumi Aikawa (相川留美)!
    if (this.mission.rumiX && !this.rumiSpawned && this.player.x >= this.mission.rumiX - 240) {
      this.rumiSpawned = true;
      this.rumi = {
        x: this.mission.rumiX + 165,
        y: GROUND_Y,
        vx: -58,
        facing: -1,
        walkPhase: 0,
        bumped: false,
        stumbleTimer: 0,
        shoutTimer: 2.0,
        shoutText: 'SUPPLY!',
        alive: true,
      };
    }

    // Trigger Allen O'Neil Gatekeeper Mini-Boss in Final Mission 6!
    if (this.mission.minibossX && !this.miniboss && !this.minibossDefeated && this.player.x >= this.mission.minibossX - 240) {
      this._spawnMiniboss();
    }

    // Trigger Mission Boss at end of stage!
    if (!this.boss && this.player.x >= this.mission.bossX - 310) {
      this._spawnBoss();
    }
  }

  // ICONIC MS3 BRANCHING ROUTE FORK (ROUTE A Upper Secret Path vs ROUTE B Lower Armored Assault!)
  _updateRouteFork() {
    const fork = this.routeFork;
    if (!fork || fork.chosen || !this.player.alive) return;
    if (this.player.x >= fork.x) {
      fork.chosen = true;
      const tookUpper = this.player.y < GROUND_Y - 22 || this.input.up;
      this.routeTaken = tookUpper ? 'ROUTE A' : 'ROUTE B';
      if (tookUpper) {
        // Switch Zone 2 into alternate secret vista on per-run clone + shower Metalish Emblem, Bear & Laser airdrop!
        if (this.missionZones?.[1] && fork.altBgKey) {
          this.missionZones[1] = {
            ...this.missionZones[1],
            bgKey: fork.altBgKey,
            name: fork.altName || 'ROUTE A · 秘密上層路線',
            tint: 'rgba(42, 118, 178, 0.14)',
          };
        }
        this.addScore(3000, this.player.x, this.player.y - 52, 'ROUTE A 秘道 +3000!');
        this.showBanner('ROUTE A SELECTED!!', '進入上層秘密路線！空投 Metalish 徽章與稀有重武！', 2.0, '#62f2ff');
        this._spawnPickup({ kind: 'emblem', x: fork.x + 120, y: 26, parachuting: true });
        this._spawnPickup({ kind: 'weapon', weapon: 'L', x: fork.x + 220, y: 26, parachuting: true });
        this._spawnPickup({ kind: 'treasure', item: 'bear', x: fork.x + 170, y: 26, parachuting: true });
      } else {
        this.addScore(1500, this.player.x, this.player.y - 52, 'ROUTE B 強攻 +1500!');
        this.showBanner('ROUTE B SELECTED!!', '正面重裝突破路線！空投彈藥箱與戰車油桶！', 1.8, '#ff9c38');
        this._spawnPickup({ kind: 'ammo', x: fork.x + 140, y: 26, parachuting: true });
        this._spawnPickup({ kind: 'gas', x: fork.x + 210, y: 26, parachuting: true });
      }
      this.audio.sfx('secret_open');
      this._emitHud();
    }
  }

  // FAMOUS METAL SLUG VILLAGE CHICKEN LIFE-CYCLE (HEN -> EGG -> CHICK -> GOLDEN HEN -> GOLDEN EGG!)
  _updateChickens(dt) {
    for (const ch of this.chickens) {
      if (!ch.alive) continue;
      ch.age += dt;
      if (ch.stage === 'egg') {
        if (ch.age >= 4.5) {
          ch.stage = 'chick';
          ch.age = 0;
          ch.vx = 24;
          this.audio.sfx('cluck');
          this._spawnSparks(ch.x, ch.y - 8, '#fff6a4', 6);
          this.addPopup(ch.x, ch.y - 22, 'PEEP!', '#ffe858');
        }
      } else if (ch.stage === 'chick') {
        ch.x += ch.vx * dt;
        if (Math.random() < dt * 0.8) { ch.vx = -ch.vx; ch.facing = Math.sign(ch.vx || 1); }
        if (ch.age >= 5.5) {
          ch.stage = 'golden_hen';
          ch.age = 0;
          this.audio.sfx('cluck');
          this._spawnSparks(ch.x, ch.y - 12, '#ffe852', 10);
          this.addPopup(ch.x, ch.y - 26, 'GOLDEN HEN!!', '#ffe852');
        }
      } else {
        ch.x += ch.vx * dt;
        if (Math.random() < dt * 0.7) { ch.vx = -ch.vx; ch.facing = Math.sign(ch.vx || 1); }
        if (ch.stage === 'hen' && !ch.laidEgg && ch.age >= 5.5) {
          ch.laidEgg = true;
          this.audio.sfx('cluck');
          this.chickens.push({
            id: `egg_${Math.random()}`,
            x: ch.x - ch.facing * 10,
            y: GROUND_Y,
            vx: 0,
            facing: 1,
            stage: 'egg',
            age: 0,
            laidEgg: false,
            seed: Math.random() * 6,
            alive: true,
          });
          this.addPopup(ch.x, ch.y - 24, 'CLUCK!', '#ffffff');
        } else if (ch.stage === 'golden_hen' && !ch.laidEgg && ch.age >= 4.0) {
          ch.laidEgg = true;
          this.audio.sfx('secret_open');
          this._spawnPickup({ kind: 'golden_egg', x: ch.x, y: GROUND_Y - 10, vx: 0, vy: -140 });
          this.addPopup(ch.x, ch.y - 28, 'GOLDEN EGG!!', '#ffe852');
        }
      }
    }
    this.chickens = this.chickens.filter((c) => c.alive);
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
      mummy:    { hp: 7, w: 20, h: 36, score: 300 },
      mars:     { hp: 6, w: 22, h: 34, score: 400 },
      zombie:   { hp: 9, w: 20, h: 36, score: 350 },
      invader:  { hp: 11, w: 24, h: 36, score: 550 },
      guntruck: { hp: 30, w: 68, h: 38, score: 1000 },
      sarubia:  { hp: 36, w: 56, h: 42, score: 1500 },
      dicokka:  { hp: 48, w: 66, h: 42, score: 2000 },
      rshobu:   { hp: 30, w: 64, h: 42, score: 2000 },
    }[spec.kind] || { hp: 4, w: 18, h: 36, score: 100 };

    const isPara = !!spec.parachuting && !isVeh && !this.mission?.spaceMode;
    this.enemies.push({
      id: Math.random().toString(36).slice(2),
      kind: spec.kind,
      isVehicle: isVeh,
      parachuting: isPara,
      chuteCut: false,
      x: spec.x,
      y: isPara ? 26 : (spec.y ?? GROUND_Y),
      baseY: spec.y ?? GROUND_Y,
      vx: 0,
      vy: isPara ? 36 : 0,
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
      relaxing: !!spec.relaxing,
      idleRoutine: spec.relaxing ? (['roast', 'newspaper', 'sleep', 'binoculars'][Math.floor(Math.random() * 4)]) : null,
      scoutPose: !!spec.relaxing && Math.random() < 0.58,
      surrendering: false,
      fleeing: false,
      panicBubble: !isVeh && Math.random() < 0.45,
      alertTimer: spec.relaxing ? 0 : 0.65,
      alertJump: (isVeh || spec.relaxing) ? 0 : 0.22,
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
      // Iconic Rebel Paratrooper gentle swaying descent & landing detach (or plummeting when chute shot!)
      if (e.parachuting) {
        e.facing = dx >= 0 ? 1 : -1;
        e.x += Math.sin(this.time * 4.2 + e.seed) * 22 * dt;
        e.y += 52 * dt;
        if (e.y >= GROUND_Y) {
          e.y = GROUND_Y;
          e.vy = 0;
          e.parachuting = false;
          this._detachChute(e.x, GROUND_Y - 52, 'rebel', 23, false);
          this._spawnDust(e.x, GROUND_Y - 1, 4);
        }
        continue;
      }
      if (e.chuteCut && e.y < GROUND_Y) {
        e.vy += GRAVITY * dt;
        e.y += e.vy * dt;
        if (e.y >= GROUND_Y) {
          e.y = GROUND_Y;
          e.vy = 0;
          e.chuteCut = false;
          this._spawnDust(e.x, GROUND_Y - 1, 6);
          this._damageEnemy(e, 99, e.facing, false, 'crush');
        }
        continue;
      }
      // Idle campfire/newspaper/sleeping soldiers stay relaxed until hero enters sightline!
      if (e.relaxing) {
        if (dist < 235 || e.hp < e.maxHp) {
          e.relaxing = false;
          e.alertTimer = 0.72;
          e.alertJump = 0.24;
          e.facing = dx >= 0 ? 1 : -1;
          if (e.idleRoutine === 'newspaper') {
            // Startled rebel throws his newspaper flying into the air!!
            for (let pi = 0; pi < 2; pi++) {
              this.debris.push({
                kind: 'paper', x: e.x, y: e.y - 28,
                vx: (Math.random() - 0.5) * 65, vy: -(95 + Math.random() * 45),
                w: 10, h: 7, rot: Math.random(), vrot: (Math.random() - 0.5) * 8,
                bounces: 0, life: 1.5,
              });
            }
          }
        } else {
          e.vx = 0;
          continue;
        }
      }
      // Comedic Rebel Reaction to Player Riding Metal Slug Tank: Surrender with White Flag OR Sprint Away Screaming!
      if (!e.isVehicle && e.kind === 'rifleman' && !e.surrendering && !e.fleeing && this.player.inTank && dist < 165 && Math.random() < dt * 0.48) {
        if (Math.random() < 0.45) { e.surrendering = true; e.vx = 0; }
        else { e.fleeing = true; }
      }
      if (e.surrendering) {
        e.vx = 0;
        e.facing = dx >= 0 ? 1 : -1;
        e.surrenderTimer = (e.surrenderTimer || 0) + dt;
        if (e.surrenderTimer > 3.2) {
          e.surrendering = false;
          e.fleeing = true;
        }
        continue;
      }
      if (e.fleeing) {
        e.facing = dx >= 0 ? -1 : 1;
        e.vx = e.facing * 126;
        e.x += e.vx * dt;
        e.walkPhase += Math.abs(e.vx) * dt * 0.16;
        if (Math.abs(e.x - this.player.x) > WORLD_W) e.alive = false;
        continue;
      }
      if (e.kind !== 'rshobu' && e.flipTimer <= 0) e.facing = dx >= 0 ? 1 : -1;

      if (e.kind === 'rshobu') {
        const hoverX = this.mission.spaceMode
          ? (this.camX + WORLD_W * 0.72 + Math.sin(this.time * 1.5 + e.seed) * 75)
          : (px + (Math.sin(this.time * 1.35 + e.seed) >= 0 ? 96 : -96) + Math.sin(this.time * 2.1 + e.seed) * 32);
        const minHx = this.mission.spaceMode ? this.camX + 210 : this.camX + 46;
        const targetX = Math.max(minHx, Math.min(this.camX + WORLD_W - 44, hoverX));
        const targetY = this.mission.spaceMode
          ? (115 + Math.sin(this.time * 1.9 + e.seed) * 58)
          : (116 + Math.sin(this.time * 2.0 + e.seed) * 18);
        const prevEx = e.x;
        e.vx = (targetX - e.x) * 1.6;
        e.x += e.vx * dt;
        e.y += (targetY - e.y) * Math.min(1, dt * 2.4);
        if (Math.abs(e.vx) > 18 && Math.random() < dt * 16) {
          this._addMotionTrail({ kind: 'ribbon', x1: prevEx, y1: e.y - 24, x2: e.x, y2: e.y - 24, color: 'rgba(220,238,255,0.45)', width: 3, life: 0.24 });
        }
        e.facing = e.vx <= 0 ? -1 : 1;
        // Authentic nose-down bank angle in flight direction
        const wantBank = Math.max(-0.22, Math.min(0.22, -Math.abs(e.vx) * 0.0018));
        e.bankAngle += (wantBank - e.bankAngle) * Math.min(1, dt * 8);
        if (e.hp < e.maxHp * 0.5 && Math.random() < dt * 10) {
          this._pushParticle({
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
        if (Math.abs(e.vx) > 4) e.walkPhase += Math.abs(e.vx) * dt * 0.14;
        // Diesel exhaust smoke, caterpillar tread tracks & dust!
        if (Math.abs(e.vx) > 10 && e.dustCd <= 0) {
          e.dustCd = 0.14;
          this._spawnDust(e.x - e.facing * 24, e.y - 2, 2);
          this._addGroundTrack(e.x - e.facing * 16, GROUND_Y, 'tread');
          this._pushParticle({
            x: e.x - e.facing * 18, y: e.y - 42,
            vx: -e.facing * 14 + (Math.random() - 0.5) * 10, vy: -26 - Math.random() * 14,
            size: 5, color: 'rgba(72, 76, 84, 0.62)', life: 0.42, maxLife: 0.42,
          });
        }
        if (e.hp < e.maxHp * 0.5 && Math.random() < dt * 9) {
          this._pushParticle({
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

        // Arabian fighter & MS6 Venusian Invader acrobatic flip-lunge!
        if (e.kind === 'arab' || e.kind === 'invader') {
          e.flipCd -= dt;
          if (e.flipCd <= 0 && dist > 68 && dist < 245 && !this.mission.spaceMode) {
            e.flipCd = e.kind === 'invader' ? 2.1 : (2.6 + Math.random() * 1.4);
            e.flipTimer = 0.52;
            e.flipAngle = 0;
            e.vx = e.facing * (e.kind === 'invader' ? 148 : 125);
            this._spawnDust(e.x, GROUND_Y - 1, 4);
            continue;
          }
        }

        if (e.kind === 'mars' && this.mission.spaceMode) {
          e.y = (e.baseY || 120) + Math.sin(this.time * 2.2 + e.seed) * 28;
          // Keep space-stage Martian saucers in the forward firing lane ahead of Astro Slug!
          const minSpaceX = this.camX + 220;
          if (e.x < minSpaceX) e.x = Math.min(minSpaceX + 20, e.x + 140 * dt);
        }

        if (e.crouchTimer > 0) {
          e.crouchTimer -= dt;
          if (e.crouchTimer <= 0) e.crouching = false;
        }

        if (e.crouching) {
          e.vx = 0;
        } else if (dist > 170 && dist < 380) {
          const sp = e.kind === 'mummy' || e.kind === 'zombie' ? 36
            : (e.kind === 'invader' ? 86 : (e.kind === 'arab' ? 74 : (e.kind === 'shield' ? 38 : (e.kind === 'commando' ? 62 : 52))));
          e.vx = e.facing * sp;
        } else if (dist < 58 && !['shield', 'arab', 'mummy', 'zombie', 'invader'].includes(e.kind)) {
          e.vx = -e.facing * 44;
        } else {
          e.vx = 0;
        }
        e.x += e.vx * dt;

        // Distance-driven crisp articulated foot stride + boot dust & footprints!
        if (Math.abs(e.vx) > 6) {
          e.walkPhase += Math.abs(e.vx) * dt * 0.145;
          if (e.dustCd <= 0) {
            e.dustCd = 0.22;
            this._spawnDust(e.x - e.facing * 4, e.y - 1, 1);
            this._addGroundTrack(e.x, GROUND_Y, 'boot');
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
          } else if (e.kind === 'mummy') {
            e.fireCd = 2.1;
            e.fireAnim = 0.2;
            this.eBullets.push({ kind: 'mummy_gas', x: e.x + e.facing * 14, y: e.y - 24, vx: e.facing * 108, vy: -8, life: 2.6 });
          } else if (e.kind === 'zombie') {
            e.fireCd = 2.0;
            e.fireAnim = 0.22;
            this.eBullets.push({ kind: 'zombie_acid', x: e.x + e.facing * 12, y: e.y - 26, vx: e.facing * 125, vy: -115, gravity: 320, life: 2.4 });
          } else if (e.kind === 'mars') {
            e.fireCd = 1.65;
            e.fireAnim = 0.16;
            const ang = Math.atan2((py - 20) - (e.y - 22), px - e.x);
            this.eBullets.push({ kind: 'plasma', x: e.x + e.facing * 14, y: e.y - 22, vx: Math.cos(ang) * 170, vy: Math.sin(ang) * 170, life: 3.0 });
          } else if (e.kind === 'invader') {
            e.fireCd = 1.45;
            e.fireAnim = 0.16;
            const ang = Math.atan2((py - 20) - (e.y - 22), px - e.x);
            this.eBullets.push({ kind: 'plasma', x: e.x + e.facing * 14, y: e.y - 22, vx: Math.cos(ang - 0.1) * 195, vy: Math.sin(ang - 0.1) * 195, life: 2.8 });
            this.eBullets.push({ kind: 'plasma', x: e.x + e.facing * 14, y: e.y - 22, vx: Math.cos(ang + 0.1) * 195, vy: Math.sin(ang + 0.1) * 195, life: 2.8 });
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
    // Prune defeated & far-behind off-screen enemies so entity loops stay tiny across 5,100px stages!
    this.enemies = this.enemies.filter((e) => e.alive && (e.x >= this.camX - 200 || e.parachuting));
  }

  // ==================== ALLEN O'NEIL GATEKEEPER MINI-BOSS (FINAL MISSION 6!) ====================
  _spawnMiniboss() {
    this.camLockX = Math.max(this.camX, this.mission.minibossX - 340);
    this.miniboss = {
      kind: 'allen',
      spriteKey: 'boss_allen',
      name: "SGT. ALLEN O'NEIL · 機關槍狂戰士 艾倫",
      x: this.mission.minibossX + 40,
      y: GROUND_Y,
      vx: 0,
      hp: 260,
      maxHp: 260,
      hitFlash: 0,
      fireCd: 1.0,
      fireAnim: 0,
      burstLeft: 0,
      burstCd: 0,
      grenadeCd: 2.6,
      shoutTimer: 1.6,
      shoutText: "C'MON BOY!",
      shoutCd: 3.4,
      alive: true,
    };
    this.showBanner("ALLEN O'NEIL!!", "C'MON BOY!! 狂戰士艾倫攔路！", 2.2, '#ff8a28');
    this.audio.sfx('allen_laugh');
    this.audio.playTrack('miniboss');
    this.audio.announce("Come on boy!");
    this._emitHud();
  }

  _updateMiniboss(dt) {
    const a = this.miniboss;
    if (!a || !a.alive) return;
    if (a.hitFlash > 0) a.hitFlash -= dt;
    if (a.fireAnim > 0) a.fireAnim = Math.max(0, a.fireAnim - dt);
    if (a.shoutTimer > 0) a.shoutTimer = Math.max(0, a.shoutTimer - dt);
    a.shoutCd -= dt;
    if (a.shoutCd <= 0) {
      a.shoutCd = 3.6;
      a.shoutTimer = 1.3;
      a.shoutText = Math.random() < 0.5 ? "C'MON BOY!" : 'HAHAHA!!';
      this.audio.sfx('allen_laugh');
    }

    const dx = this.player.x - a.x;
    const dist = Math.abs(dx);
    const minX = this.camLockX + 190;
    const maxX = this.camLockX + WORLD_W - 44;
    if (dist < 110) a.vx = 78;
    else if (dist > 220) a.vx = -64;
    else a.vx = Math.sin(this.time * 2.2) * 32;
    a.x = Math.max(minX, Math.min(maxX, a.x + a.vx * dt));
    a.walkPhase = (a.walkPhase || 0) + Math.abs(a.vx) * dt * 0.16;
    if (Math.abs(a.vx) > 20 && Math.random() < dt * 8) this._addGroundTrack(a.x, GROUND_Y, 'boot');

    // Sweeping M60 4-round machine gun burst!
    if (a.burstLeft > 0) {
      a.burstCd -= dt;
      if (a.burstCd <= 0) {
        a.burstLeft--;
        a.burstCd = 0.11;
        a.fireAnim = 0.1;
        this.audio.sfx('H');
        const spread = (Math.random() - 0.5) * 26;
        this.eBullets.push({ kind: 'shot', x: a.x - 24, y: a.y - 30, vx: -205, vy: spread, life: 2.5 });
      }
    } else {
      a.fireCd -= dt;
      if (a.fireCd <= 0) {
        a.fireCd = a.hp < a.maxHp * 0.5 ? 1.25 : 1.75;
        a.burstLeft = 4;
        a.burstCd = 0;
      }
    }

    // Iconic Allen bouncing hand grenade toss!
    a.grenadeCd -= dt;
    if (a.grenadeCd <= 0) {
      a.grenadeCd = 2.8;
      this.audio.sfx('grenade_throw');
      this.eBullets.push({ kind: 'roller', x: a.x - 16, y: a.y - 36, vx: -145, vy: -170, gravity: 380, life: 3.0 });
    }
  }

  _damageMiniboss(dmg) {
    const a = this.miniboss;
    if (!a || !a.alive) return;
    a.hp -= dmg;
    a.hitFlash = 0.06;
    if (a.hp <= 0) {
      a.hp = 0;
      a.alive = false;
      this.minibossDefeated = true;
      this.camLockX = null;
      this.goArrowTimer = 3.6;
      this._spawnExplosion(a.x, a.y - 28, 1.8, true);
      this._spawnDebris(a.x, a.y - 24, 'metal', 10);
      this.addScore(15000, a.x, a.y - 54, 'SEE YOU IN HELL! +15000');
      this.showBanner("SEE YOU IN HELL!!", '擊敗狂戰士艾倫！直衝摩登元帥母艦！', 2.0, '#ffe45e');
      this.audio.sfx('big_explosion');
      this.audio.announce('See you in hell!');
      this.audio.playTrack(this.mission.bgm);
      this.hitstop = 0.055;
      this.screenFlash = 0.7;
      this.shake = 10;
      // Drop generous rewards before General Morden!
      this._spawnPickup({ kind: 'weapon', weapon: 'L', x: a.x - 18, y: a.y - 16, vx: -42, vy: -175 });
      this._spawnPickup({ kind: 'burger', x: a.x + 18, y: a.y - 16, vx: 42, vy: -165 });
      this._emitHud();
    }
  }

  _spawnBoss() {
    this.camLockX = Math.max(this.camX, this.mission.length - WORLD_W);
    const mid = this.mission.id;
    const kind = this.mission.bossKind || 'iron_nokana';
    const isAerial = ['morden_hido', 'riberts', 'ufo_rugname', 'root_mars', 'avatar_evil'].includes(kind);
    this.boss = {
      missionId: mid,
      kind,
      spriteKey: this.mission.bossSprite || 'boss1',
      name: this.mission.bossName,
      x: this.mission.bossX + 120,
      targetX: this.mission.length - 102,
      y: isAerial ? (this.mission.spaceMode ? 136 : 124) : GROUND_Y,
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

    // Periodic Boss-Fight Red-White Parachute Supply Drop so players can resupply mid-boss battle!
    if (!this.mission.spaceMode) {
      this.bossDropCd -= dt;
      if (this.bossDropCd <= 0) {
        this.bossDropCd = 16;
        const dropX = this.camX + 90 + Math.random() * 190;
        const pool = [
          { kind: 'weapon', weapon: 'H' },
          { kind: 'weapon', weapon: 'R' },
          { kind: 'bomb' },
          { kind: 'ammo' },
          { kind: 'gas' },
        ];
        this._spawnPickup({ ...pool[Math.floor(Math.random() * pool.length)], x: dropX, y: 26, parachuting: true });
        this.addPopup(dropX, 42, 'BOSS RESUPPLY!', '#ffe878');
      }
    }

    if (b.hp < b.maxHp * 0.6 && Math.random() < dt * 11) {
      this._pushParticle({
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

    if (b.x > b.targetX) {
      b.x = Math.max(b.targetX, b.x - dt * 65);
      this.shake = Math.max(this.shake, 2);
      return;
    }

    const isAerial = ['morden_hido', 'riberts', 'ufo_rugname', 'root_mars', 'avatar_evil'].includes(b.kind);
    const prevBx = b.x, prevBy = b.y;
    if (isAerial) {
      b.x = (this.mission.length - 145) + Math.sin(b.phaseTimer * (b.kind === 'riberts' ? 1.05 : 0.9)) * 78;
      b.y = (this.mission.spaceMode ? 136 : 146) + Math.cos(b.phaseTimer * 1.45) * 20;
      if (Math.random() < dt * 14) {
        this._addMotionTrail({ kind: 'ribbon', x1: prevBx, y1: prevBy - 36, x2: b.x, y2: b.y - 36, color: 'rgba(130, 232, 255, 0.36)', width: 5, life: 0.28 });
      }
    } else if (b.kind === 'walker' || b.kind === 'huge_hermit') {
      b.x = b.targetX - 10 + Math.sin(b.phaseTimer * 1.1) * 48;
      b.walkPhase = (b.walkPhase || 0) + Math.max(20, Math.abs(b.x - prevBx) / Math.max(0.001, dt)) * dt * (b.kind === 'huge_hermit' ? 0.16 : 0.09);
      if (Math.random() < dt * 6) {
        this._addGroundTrack(b.x + (Math.random() - 0.5) * 36, GROUND_Y, 'mech');
        this._addMotionTrail({ kind: 'ring', x: b.x, y: GROUND_Y, r0: 14, rGrow: 24, color: 'rgba(220,200,165,0.45)', life: 0.26 });
      }
    } else {
      b.x = b.targetX + Math.sin(b.phaseTimer * 0.7) * 26;
      b.walkPhase = (b.walkPhase || 0) + (b.x - prevBx) * 0.14;
      if (Math.abs(b.x - prevBx) > 0.2 && Math.random() < dt * 10) this._addGroundTrack(b.x, GROUND_Y, 'tread');
    }

    // Morden Boss 6 Charging Vertical Mega Plasma Beam!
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
      const bx = b.x - 66;
      if (Math.abs(this.player.x - bx) < 34) this._hitPlayer();
    }

    b.attackCd -= dt;
    const enraged = b.hp < b.maxHp * 0.5;
    if (b.attackCd <= 0.42 && b.attackCd > 0 && b.telegraph <= 0) {
      b.telegraph = 0.45;
      this.audio.sfx('boss_charge');
    }
    if (b.attackCd <= 0) {
      b.attackCd = enraged ? 1.4 : 1.9;
      const roll = Math.random();

      if (b.kind === 'iron_nokana') {
        if (roll < 0.55) {
          this.audio.sfx('cannon');
          for (let i = 0; i < (enraged ? 3 : 2); i++) {
            this.eBullets.push({ kind: 'bomb', x: b.x - 68, y: b.y - 90, vx: -(110 + i * 55 + Math.random() * 25), vy: -195 - i * 22, gravity: 340, life: 3.6 });
          }
        } else {
          this.audio.sfx('F');
          for (let i = 0; i < 4; i++) {
            this.eBullets.push({ kind: 'flame', x: b.x - 94, y: b.y - 38, vx: -(135 + i * 32), vy: (Math.random() - 0.5) * 24, life: 1.8 });
          }
        }
      } else if (b.kind === 'riberts') {
        // Boss 2: Hairbuster Riberts — Carpet Bomb Run OR Twin Guided Air-to-Ground Missiles!
        if (roll < 0.52) {
          this.audio.sfx('cannon');
          for (let i = 0; i < (enraged ? 4 : 3); i++) {
            this.eBullets.push({ kind: 'bomb', x: b.x - 36 + i * 28, y: b.y - 6, vx: -35 + (i - 1) * 26, vy: 28, gravity: 240, life: 3.2 });
          }
        } else {
          this.audio.sfx('R');
          const ang = Math.atan2((this.player.y - 22) - (b.y - 24), this.player.x - (b.x - 42));
          for (let i = -1; i <= 1; i += 2) {
            this.eBullets.push({ kind: 'rocket', x: b.x - 42, y: b.y - 24, vx: Math.cos(ang + i * 0.16) * 185, vy: Math.sin(ang + i * 0.16) * 185, life: 3.0 });
          }
        }
      } else if (b.kind === 'tanioh') {
        // Boss 3: Tani-Oh Mountain Rail Dreadnought — Triple Cyan Rail-Plasma Burst OR High-Arc Mountain Mortars!
        if (roll < 0.55) {
          this.audio.sfx('L');
          for (let i = 0; i < (enraged ? 4 : 3); i++) {
            this.eBullets.push({ kind: 'plasma', x: b.x - 84, y: b.y - 72 + i * 16, vx: -(195 + i * 14), vy: (i - 1) * 18, life: 3.0 });
          }
        } else {
          this.audio.sfx('cannon');
          for (let i = 0; i < 3; i++) {
            this.eBullets.push({ kind: 'shell', x: b.x - 74, y: b.y - 118, vx: -(140 + i * 44), vy: -145, gravity: 280, life: 3.4 });
          }
        }
      } else if (b.kind === 'shoe_karn') {
        // Boss 4: Shoe & Karn — 4-Rocket Salvo OR Sweeping Heavy Artillery!
        if (roll < 0.5) {
          this.audio.sfx('R');
          for (let i = 0; i < (enraged ? 4 : 3); i++) {
            this.eBullets.push({ kind: 'rocket', x: b.x - 68, y: b.y - 96 + i * 10, vx: -(165 + i * 18), vy: 12 + i * 8, life: 3.2 });
          }
        } else {
          this.audio.sfx('cannon');
          for (let i = -1; i <= 1; i++) {
            this.eBullets.push({ kind: 'shell', x: b.x - 86, y: b.y - 118, vx: -185, vy: 32 + i * 26, gravity: 70, life: 3.0 });
          }
        }
      } else if (b.kind === 'walker') {
        // Boss 5: Iron Strider Mech — Bouncing Ground-Pound Rollers OR 5-Way Gatling Fan!
        if (roll < 0.48) {
          this.audio.sfx('cannon');
          this.shake = Math.max(this.shake, 5);
          for (let i = 0; i < (enraged ? 3 : 2); i++) {
            this.eBullets.push({ kind: 'roller', x: b.x - 60, y: b.y - 24, vx: -(135 + i * 48), vy: -120, gravity: 360, life: 3.5 });
          }
        } else {
          this.audio.sfx('H');
          for (let i = -2; i <= 2; i++) {
            this.eBullets.push({ kind: 'shot', x: b.x - 78, y: b.y - 68, vx: -190, vy: i * 28, life: 2.8 });
          }
        }
      } else if (b.kind === 'aeshi') {
        if (roll < 0.45 && b.laserCharge <= 0 && b.laserBeam <= 0) {
          b.laserCharge = 0.85;
          this.audio.sfx('boss_charge');
        } else {
          this.audio.sfx('F');
          for (let i = 0; i < (enraged ? 4 : 3); i++) {
            this.eBullets.push({ kind: 'roller', x: b.x - 76, y: b.y - 98, vx: -(125 + i * 38), vy: -115 + i * 20, gravity: 320, life: 3.4 });
          }
        }
      } else if (b.kind === 'ufo_rugname') {
        if (roll < 0.38 && b.laserCharge <= 0 && b.laserBeam <= 0) {
          b.laserCharge = 0.9;
          this.audio.sfx('boss_charge');
        } else if (roll < 0.75) {
          this.audio.sfx('L');
          for (let i = -2; i <= 2; i++) {
            this.eBullets.push({ kind: 'plasma', x: b.x - 40, y: b.y - 12, vx: -155 + i * 22, vy: 85 + Math.abs(i) * 16, life: 3.2 });
          }
        } else {
          if (this.enemies.filter((e) => e.alive).length < 2) this._spawnEnemy({ kind: 'mars', x: b.x - 20, y: GROUND_Y });
          this.audio.sfx('R');
        }
      } else if (b.kind === 'huge_hermit') {
        if (roll < 0.5) {
          this.audio.sfx('cannon');
          for (let i = 0; i < (enraged ? 4 : 3); i++) {
            this.eBullets.push({ kind: 'shell', x: b.x - 72, y: b.y - 94, vx: -(145 + i * 42), vy: -140, gravity: 290, life: 3.4 });
          }
        } else {
          this.audio.sfx('F');
          for (let i = -1; i <= 1; i++) {
            this.eBullets.push({ kind: 'flame', x: b.x - 84, y: b.y - 44, vx: -175, vy: i * 24, life: 2.2 });
          }
        }
      } else if (b.kind === 'root_mars') {
        if (roll < 0.55) {
          this.audio.sfx('L');
          const ang = Math.atan2(this.player.y - (b.y - 30), this.player.x - (b.x - 45));
          for (let i = -2; i <= 2; i++) {
            this.eBullets.push({ kind: 'plasma', x: b.x - 45, y: b.y - 30, vx: Math.cos(ang + i * 0.22) * 185, vy: Math.sin(ang + i * 0.22) * 185, life: 3.2 });
          }
        } else {
          this.audio.sfx('R');
          for (let i = 0; i < (enraged ? 4 : 3); i++) {
            this.eBullets.push({ kind: 'rocket', x: b.x - 50, y: 50 + i * 56, vx: -195, vy: (Math.random() - 0.5) * 28, life: 3.0 });
          }
        }
      } else if (b.kind === 'avatar_evil') {
        if (roll < 0.52) {
          this.audio.sfx('F');
          for (let i = 0; i < 5; i++) {
            this.eBullets.push({ kind: 'flame', x: b.x - 68, y: b.y - 30 + (i - 2) * 26, vx: -(165 + i * 14), vy: (i - 2) * 16, life: 2.4 });
          }
        } else {
          this.audio.sfx('L');
          const ang = Math.atan2((this.player.y - 20) - (b.y - 36), this.player.x - (b.x - 52));
          for (let i = -1; i <= 1; i++) {
            this.eBullets.push({ kind: 'plasma', x: b.x - 52, y: b.y - 36, vx: Math.cos(ang + i * 0.24) * 190, vy: Math.sin(ang + i * 0.24) * 190, life: 3.0 });
          }
        }
      } else if (b.kind === 'invader_queen') {
        if (roll < 0.34 && b.laserCharge <= 0 && b.laserBeam <= 0) {
          b.laserCharge = 0.85;
          this.audio.sfx('boss_charge');
        } else if (roll < 0.74) {
          this.audio.sfx('L');
          const ang = Math.atan2((this.player.y - 20) - (b.y - 54), this.player.x - (b.x - 64));
          for (let i = -2; i <= 2; i++) {
            this.eBullets.push({ kind: 'plasma', x: b.x - 64, y: b.y - 54, vx: Math.cos(ang + i * 0.18) * 195, vy: Math.sin(ang + i * 0.18) * 195, life: 3.0 });
          }
        } else {
          if (this.enemies.filter((e) => e.alive).length < 2) this._spawnEnemy({ kind: 'invader', x: b.x - 36, y: GROUND_Y });
          for (let i = 0; i < 3; i++) {
            this.eBullets.push({ kind: 'roller', x: b.x - 62, y: b.y - 40, vx: -(140 + i * 44), vy: -120, gravity: 320, life: 3.4 });
          }
        }
      } else {
        // Final Boss 6: General Morden's Hi-Do Gunship — Mega Plasma Beam, 3-Way Plasma, OR Carpet Bombs!
        if (roll < 0.35 && b.laserCharge <= 0 && b.laserBeam <= 0) {
          b.laserCharge = 0.9;
          this.audio.sfx('pickup');
        } else if (roll < 0.7) {
          this.audio.sfx('R');
          const ang = Math.atan2((this.player.y - 20) - (b.y - 20), this.player.x - (b.x - 45));
          for (let i = -1; i <= 1; i++) {
            this.eBullets.push({ kind: 'plasma', x: b.x - 45, y: b.y - 20, vx: Math.cos(ang + i * 0.22) * 185, vy: Math.sin(ang + i * 0.22) * 185, life: 3.0 });
          }
        } else {
          for (let i = 0; i < 3; i++) {
            this.eBullets.push({ kind: 'bomb', x: b.x - 30 + i * 32, y: b.y - 16, vx: -25 + (i - 1) * 35, vy: 30, gravity: 260, life: 3.2 });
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
      } else if (pw.state === 'dig') {
        // Classic Beat 2: Rummaging inside shorts -> pops gift -> transitions to joyful salute!
        pw.timer -= dt;
        if (pw.timer <= 0) {
          pw.state = 'salute';
          pw.timer = 0.65;
          if (pw.drop) {
            this._spawnPickup({
              ...pw.drop,
              x: pw.x + (pw.facing || 1) * 14,
              y: pw.y - 16,
              vx: (pw.facing || 1) * 48,
              vy: -175,
            });
          }
          this.addScore(1000, pw.x, pw.y - 42, 'THANK YOU!');
          this.audio.sfx('pickup');
          this.audio.announce('Thank you!');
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
    this.missionPows++;
    this.totalPowsRescued++;
    this._spawnDebris(pw.x, pw.y - 18, 'rope', 7);
    this.audio.sfx('pickup');

    if (pw.hyakutaro) {
      // LEGENDARY HADOUKEN ALLY HYAKUTARO ICHIMONJI JOINS THE FIGHT!!
      pw.alive = false;
      this.rescuedPowNames.push('HYAKUTARO ICHIMONJI');
      this.ally = {
        x: pw.x,
        y: GROUND_Y,
        vx: 0,
        facing: 1,
        walkPhase: 0,
        castCd: 0.7,
        castAnim: 0,
      };
      if (pw.drop) {
        this._spawnPickup({ ...pw.drop, x: pw.x + 14, y: pw.y - 14, vx: 45, vy: -165 });
      }
      this.addScore(2000, pw.x, pw.y - 44, 'HYAKUTARO! 波動拳支援！');
      this.showBanner('HYAKUTARO JOINS!', '傳說人質「一文字百太郎」發射波動拳助陣！', 2.0, '#62f2ff');
      this.audio.sfx('hadouken');
      this.audio.announce('Thank you!');
    } else {
      // Beat 2: Dig into denim shorts first before tossing gift & saluting!
      pw.state = 'dig';
      pw.timer = 0.32;
      pw.facing = this.player.x >= pw.x ? 1 : -1;
      const callsign = POW_CALLSIGNS[(this.totalPowsRescued - 1) % POW_CALLSIGNS.length];
      this.rescuedPowNames.push(callsign);
    }
    this._emitHud();
  }

  _updateRumi(dt) {
    const rm = this.rumi;
    if (!rm || !rm.alive) return;
    if (rm.shoutTimer > 0) rm.shoutTimer = Math.max(0, rm.shoutTimer - dt);
    if (rm.stumbleTimer > 0) {
      rm.stumbleTimer = Math.max(0, rm.stumbleTimer - dt);
      if (rm.stumbleTimer <= 0) {
        rm.facing = -1;
        rm.vx = -152;
      }
      return;
    }
    rm.x += rm.vx * dt;
    rm.walkPhase += Math.abs(rm.vx) * dt * 0.16;
    if (!rm.bumped && this.player.alive && Math.abs(rm.x - this.player.x) < 30 && Math.abs(rm.y - this.player.y) < 38) {
      rm.bumped = true;
      rm.stumbleTimer = 0.45;
      rm.vx = 0;
      rm.shoutText = 'WHOA! SORRY!';
      rm.shoutTimer = 1.6;
      this.audio.sfx('rumi_bump');
      const pool = ['H', 'S', 'R', 'F', 'L', 'C', 'G'];
      const wPick = pool[Math.floor(Math.random() * pool.length)];
      const foods = ['meat', 'burger', 'canned', 'fish', 'banana'];
      const fPick = foods[Math.floor(Math.random() * foods.length)];
      this._spawnPickup({ kind: 'weapon', weapon: wPick, x: rm.x - 14, y: rm.y - 22, vx: -58, vy: -195 });
      this._spawnPickup({ kind: 'bomb', x: rm.x, y: rm.y - 26, vx: 0, vy: -220 });
      this._spawnPickup({ kind: fPick, x: rm.x + 14, y: rm.y - 22, vx: 58, vy: -185 });
      this._spawnPickup({ kind: 'treasure', item: 'bear', x: rm.x + 4, y: rm.y - 24, vx: 26, vy: -210 });
      this.addScore(2000, rm.x, rm.y - 46, '相川留美補給箱 +2000!');
      this.showBanner('RUMI AIKAWA!!', '撞見迷糊補給兵相川留美！撒出滿滿軍火補給！', 1.7, '#ffe878');
      this._emitHud();
    }
    if (rm.x < this.camX - 64) rm.alive = false;
  }

  _updateAlly(dt) {
    const al = this.ally;
    if (!al) return;
    if (al.castAnim > 0) al.castAnim = Math.max(0, al.castAnim - dt);
    const desiredX = Math.max(this.camX + 20, this.player.x - this.player.facing * 36);
    const dx = desiredX - al.x;
    if (Math.abs(dx) > 10) {
      al.vx = Math.sign(dx) * Math.min(145, Math.abs(dx) * 3.8);
      al.x += al.vx * dt;
      al.walkPhase += Math.abs(al.vx) * dt * 0.16;
      al.facing = al.vx >= 0 ? 1 : -1;
    } else {
      al.vx = 0;
      al.facing = this.player.facing;
    }
    al.castCd -= dt;
    if (al.castCd <= 0) {
      // Find live enemy/miniboss/boss ahead to blast with a blazing blue Hadouken!
      const hasTarget = this.enemies.some((e) => e.alive && Math.abs(e.x - al.x) < 340)
        || this.miniboss?.alive || this.boss?.alive;
      if (hasTarget) {
        al.castCd = 1.65;
        al.castAnim = 0.24;
        al.facing = 1;
        this.audio.sfx('hadouken');
        this._spawnPlayerBullet(al.x + 16, al.y - 22, 0, 290, 14, 'hadouken', false);
      }
    }
  }

  _updateBullets(dt) {
    // --- PLAYER BULLETS ---
    for (const b of this.pBullets) {
      b.life -= dt;
      if (b.kind === 'R') {
        b.vx *= (1 + dt * 1.8);
        b.vy *= (1 + dt * 1.8);
        this._pushParticle({ x: b.x, y: b.y, vx: 0, vy: -8, size: 4, color: 'rgba(220,224,230,0.65)', life: 0.22, maxLife: 0.22 });
      } else if (b.kind === 'C') {
        // [C] ENEMY CHASER smooth homing guidance toward nearest enemy / miniboss / boss!
        let best = null, bestD = 380;
        for (const e of this.enemies) {
          if (!e.alive) continue;
          const d = Math.hypot(e.x - b.x, (e.y - e.h * 0.5) - b.y);
          if (d < bestD) { bestD = d; best = { x: e.x, y: e.y - e.h * 0.5 }; }
        }
        if (this.miniboss?.alive) {
          const d = Math.hypot(this.miniboss.x - b.x, (this.miniboss.y - 28) - b.y);
          if (d < bestD) { bestD = d; best = { x: this.miniboss.x, y: this.miniboss.y - 28 }; }
        }
        if (this.boss?.alive) {
          const d = Math.hypot(this.boss.x - b.x, (this.boss.y - 54) - b.y);
          if (d < bestD) { bestD = d; best = { x: this.boss.x, y: this.boss.y - 54 }; }
        }
        if (best) {
          const want = Math.atan2(best.y - b.y, best.x - b.x);
          let diff = want - b.ang;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          b.ang += Math.max(-7.5 * dt, Math.min(7.5 * dt, diff));
          b.speed = Math.min(360, (b.speed || 250) + dt * 190);
          b.vx = Math.cos(b.ang) * b.speed;
          b.vy = Math.sin(b.ang) * b.speed;
        }
        this._pushParticle({ x: b.x, y: b.y, vx: 0, vy: -6, size: 3.5, color: 'rgba(245,230,255,0.65)', life: 0.22, maxLife: 0.22 });
      } else if (b.kind === 'I') {
        if (b.y < GROUND_Y - 5) { b.vy += 420 * dt; }
        else { b.y = GROUND_Y - 5; b.vy = 0; b.vx = Math.sign(b.vx || 1) * 320; b.ang = b.vx >= 0 ? 0 : Math.PI; }
        this._pushParticle({ x: b.x, y: b.y, vx: 0, vy: -10, size: 3.5, color: '#ffae28', life: 0.16, maxLife: 0.16 });
      }
      const prevBx = b.x, prevBy = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      // Kinetic motion trajectory ribbon behind every player projectile!
      const tCol = b.kind === 'L' ? '#58f4ff'
        : (b.kind === 'C' ? '#ff72e0' : (b.kind === 'hadouken' ? '#62f2ff' : (b.kind === 'R' || b.kind === 'G' ? '#ff9638' : (b.kind === 'I' ? '#b0f058' : '#ffe888'))));
      this._addMotionTrail({
        kind: 'ribbon',
        x1: prevBx, y1: prevBy, x2: b.x, y2: b.y,
        color: tCol,
        width: (b.kind === 'L' || b.kind === 'hadouken' || b.kind === 'R' || b.kind === 'G') ? 4.2 : 2.1,
        alpha: b.kind === 'pistol' ? 0.45 : 0.72,
        life: (b.kind === 'R' || b.kind === 'C' || b.kind === 'G') ? 0.22 : 0.11,
      });

      // Allow shooting backward to push back active Chase Sequence Pursuer!
      if (this.pursuer?.alive && Math.abs(b.x - this.pursuer.x) < 42 && Math.abs(b.y - (this.pursuer.y - 34)) < 56) {
        this.pursuer.hitFlash = 0.08;
        this.pursuer.pushBack = Math.min(72, this.pursuer.pushBack + (b.kind === 'R' || b.kind === 'G' ? 24 : 7));
        this._spawnSparks(b.x, b.y, '#ffe868', 5);
        this.audio.sfx('hit_metal');
        if (Math.random() < 0.22) this.addScore(150, this.pursuer.x + 28, this.pursuer.y - 68, 'PUSH BACK +150');
        if (!b.pierce) { b.life = 0; continue; }
      }
      if (b.y >= GROUND_Y + 4 && b.kind !== 'I' && !this.mission.spaceMode) {
        if (b.kind === 'R' || b.kind === 'C' || b.kind === 'G') this._detonateRocket(b);
        else this._spawnSparks(b.x, GROUND_Y, '#ffe290', 3);
        b.life = 0;
        continue;
      }

      // Hit hidden background secret treasure spots!
      for (const sec of this.secrets) {
        if (!sec.found && !b.hitIds.has(sec.id) && Math.hypot(b.x - sec.x, b.y - sec.y) < 22) {
          b.hitIds.add(sec.id);
          this._hitSecret(sec, 1);
          if (!b.pierce) { b.life = 0; break; }
        }
      }
      if (b.life <= 0) continue;

      // Shootable Mid-Air Supply Parachute Canopies (cuts chute so item drops fast!)
      for (const it of this.pickups) {
        if (it.alive && it.parachuting && Math.abs(b.x - it.x) < 22 && b.y >= it.y - 78 && b.y <= it.y - 26) {
          it.parachuting = false;
          it.vy = 32;
          it.chuteFlash = 0.1;
          this._detachChute(it.x, it.y - 52, 'supply', 23, true);
          this.addPopup(it.x, it.y - 46, 'CHUTE CUT!', '#fff4a8');
          if (!b.pierce) { b.life = 0; break; }
        }
      }
      if (b.life <= 0) continue;

      // Crossfire hitting a village chicken poofs feathers into a roast drumstick!
      for (const ch of this.chickens) {
        if (ch.alive && ch.stage !== 'egg' && Math.abs(b.x - ch.x) < 12 && b.y > ch.y - 20 && b.y < ch.y + 2) {
          ch.alive = false;
          this.audio.sfx('cluck');
          for (let fi = 0; fi < 5; fi++) {
            this.debris.push({
              kind: 'feather', x: ch.x, y: ch.y - 10,
              vx: (Math.random() - 0.5) * 90, vy: -(70 + Math.random() * 65),
              w: 6, h: 3, rot: Math.random(), vrot: (Math.random() - 0.5) * 10,
              bounces: 0, life: 1.2,
            });
          }
          this._spawnPickup({ kind: ch.stage === 'golden_hen' ? 'golden_egg' : 'meat', x: ch.x, y: ch.y - 10, vy: -140 });
          if (!b.pierce) { b.life = 0; break; }
        }
      }
      if (b.life <= 0) continue;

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

      // Hit enemies (AND shootable Rebel Paratrooper canopies!)
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (e.parachuting && Math.abs(b.x - e.x) < 22 && b.y >= e.y - 88 && b.y <= e.y - 36) {
          e.parachuting = false;
          e.chuteCut = true;
          e.vy = 18;
          e.alertTimer = 0.9;
          e.panicBubble = true;
          this._detachChute(e.x, e.y - 62, 'rebel', 23, true);
          this.addScore(300, e.x, e.y - 56, 'CHUTE SHOT! +300');
          if (!b.pierce) { b.life = 0; break; }
          continue;
        }
        if (Math.abs(b.x - e.x) < e.w * 0.58 && b.y > e.y - e.h - 4 && b.y < e.y + 2) {
          if (b.kind === 'R' || b.kind === 'C' || b.kind === 'I' || b.kind === 'G') { this._detonateRocket(b); b.life = 0; break; }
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

      // Hit Allen O'Neil Mini-Boss!
      if (this.miniboss && this.miniboss.alive) {
        const a = this.miniboss;
        if (Math.abs(b.x - a.x) < 22 && b.y > a.y - 54 && b.y < a.y + 2) {
          if (b.kind === 'R' || b.kind === 'C') { this._detonateRocket(b); b.life = 0; }
          else if (!b.hitIds.has('miniboss')) {
            b.hitIds.add('miniboss');
            this._damageMiniboss(b.dmg);
            this._spawnSparks(b.x, b.y, '#ffe878', 4);
            if (!b.pierce) b.life = 0;
          }
        }
      }
      if (b.life <= 0) continue;

      // Hit Mission Boss!
      if (this.boss && this.boss.alive) {
        const bo = this.boss;
        const isAerialBoss = ['morden_hido', 'riberts', 'ufo_rugname', 'root_mars', 'avatar_evil'].includes(bo.kind);
        const hitH = isAerialBoss ? 118 : 138;
        const hitBot = isAerialBoss ? 34 : 18;
        if (Math.abs(b.x - bo.x) < 82 && b.y > bo.y - hitH && b.y < bo.y + hitBot) {
          if (b.kind === 'R' || b.kind === 'C' || b.kind === 'I' || b.kind === 'G') { this._detonateRocket(b); b.life = 0; }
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
      const prevEbx = eb.x, prevEby = eb.y;
      eb.x += eb.vx * dt;
      eb.y += eb.vy * dt;
      if (eb.kind !== 'shot' || Math.random() < 0.55) {
        const ebCol = eb.kind === 'plasma' ? '#58f0ff' : (eb.kind === 'mummy_gas' ? '#d478ff' : (eb.kind === 'zombie_acid' ? '#ff384c' : '#ff9838'));
        this._addMotionTrail({ kind: 'ribbon', x1: prevEbx, y1: prevEby, x2: eb.x, y2: eb.y, color: ebCol, width: eb.kind === 'shot' ? 1.8 : 3.2, alpha: 0.6, life: 0.15 });
      }

      if (!this.mission.spaceMode && eb.y >= GROUND_Y) {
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
      if (p.alive && Math.abs(eb.x - p.x) < hitW + 4 && eb.y > p.y - hitH && eb.y < p.y + (this.mission.spaceMode ? 18 : 2)) {
        eb.life = 0;
        if (eb.kind === 'mummy_gas' && !p.inTank && p.mummyTimer <= 0 && p.zombieTimer <= 0) {
          p.mummyTimer = 14;
          p.invuln = 1.2;
          this.audio.sfx('transform');
          this.showBanner('MUMMY MODE!', '木乃伊詛咒！撿取綠色解藥瓶即可解毒！', 1.8, '#d4b8ff');
          this._emitHud();
        } else if (eb.kind === 'zombie_acid' && !p.inTank && p.zombieTimer <= 0) {
          p.zombieTimer = 16;
          p.mummyTimer = 0;
          p.invuln = 1.4;
          this.audio.sfx('transform');
          this.showBanner('ZOMBIE MODE!', '喪屍化！免疫普通子彈，按 BOMB 鍵噴射全畫面血柱！', 2.0, '#ff5454');
          this._emitHud();
        } else if (p.zombieTimer > 0 && eb.kind === 'shot') {
          this._spawnSparks(eb.x, eb.y, '#82ff98', 4);
        } else {
          this._spawnExplosion(eb.x, eb.y, 0.55, false);
          this._hitPlayer();
        }
      }
    }
    this.eBullets = this.eBullets.filter((b) => b.life > 0 && b.x > this.camX - 60 && b.x < this.camX + WORLD_W + 80);
    if (this.eBullets.length > 75) this.eBullets.splice(0, this.eBullets.length - 75);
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
    if (this.miniboss && this.miniboss.alive && Math.hypot(this.miniboss.x - b.x, (this.miniboss.y - 28) - b.y) < R + 24) {
      this._damageMiniboss(b.dmg);
    }
    for (const sec of this.secrets) {
      if (!sec.found && Math.hypot(sec.x - b.x, sec.y - b.y) < R + 16) this._hitSecret(sec, 3);
    }
  }

  _updateGrenades(dt) {
    for (const g of this.grenades) {
      g.life -= dt;
      g.vy += GRAVITY * (g.kind === 'shell' ? 0.52 : 0.85) * dt;
      const prevGx = g.x, prevGy = g.y;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      this._addMotionTrail({ kind: 'ribbon', x1: prevGx, y1: prevGy, x2: g.x, y2: g.y, color: g.kind === 'shell' ? '#ffe058' : '#d8f0c0', width: g.kind === 'shell' ? 3.5 : 2.2, alpha: 0.65, life: 0.22 });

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
      if (!boom && this.miniboss && this.miniboss.alive && Math.abs(g.x - this.miniboss.x) < 24 && g.y > this.miniboss.y - 52) boom = true;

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
        if (this.miniboss && this.miniboss.alive && Math.hypot(this.miniboss.x - g.x, (this.miniboss.y - 28) - g.y) < g.radius + 26) {
          this._damageMiniboss(g.dmg);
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
      this._addRush(e.isVehicle ? 26 : 15);
      const mult = this.rushMult * (this.hero.comboScoreMult || 1);
      const pts = Math.round(e.score * mult);
      this.addScore(pts, e.x, e.y - e.h - 4, mult > 1 ? `+${pts} ×${mult.toFixed(mult % 1 ? 1 : 0)}` : `+${pts}`);
      if (this.rushMult >= 4 && !e.isVehicle && Math.random() < 0.45) {
        this._spawnPickup({ kind: Math.random() < 0.5 ? 'coin' : 'medal', x: e.x, y: e.y - 16, vy: -155 });
      }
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
        // Dramatic Metal Slug Weapon-Specific Enemy Deaths:
        // [F] Flame-Running Panic Soldier | [L] Cyan X-Ray Skeleton Zap | [S]/Explosive Flying Steel Helmet!
        const spKey = e.kind === 'shield' ? 'enemy_shield'
          : e.kind === 'arab' ? 'enemy_arab'
          : e.kind === 'bazooka' ? 'enemy_bazooka'
          : e.kind === 'commando' ? 'enemy_commando'
          : e.kind === 'officer' ? 'enemy_officer'
          : e.kind === 'mummy' ? 'enemy_mummy'
          : e.kind === 'mars' ? 'enemy_mars'
          : e.kind === 'zombie' ? 'enemy_zombie'
          : e.kind === 'invader' ? 'enemy_invader'
          : 'enemy_rifle';
        const isLaser = srcKind === 'L';
        const isFlame = srcKind === 'F';
        const isCrush = srcKind === 'crush';
        const power = (explosive || srcKind === 'S' || isCrush || srcKind === 'vulcan_punch') ? 1.45 : 1.0;
        if (isCrush) this.audio.sfx('squish');
        this.corpses.push({
          spriteKey: spKey,
          burning: isFlame,
          burningRunTimer: isFlame ? 1.05 : 0,
          runDir: dir || 1,
          skeleton: isLaser,
          pancake: isCrush,
          bowled: false,
          x: e.x,
          y: (isLaser || isCrush) ? GROUND_Y : e.y - 4,
          vx: (isLaser || isCrush) ? 0 : (dir || 1) * (88 + Math.random() * 55) * power,
          vy: (isLaser || isCrush) ? 0 : -(135 + Math.random() * 65) * power,
          rot: 0,
          vrot: (isLaser || isCrush) ? 0 : (dir || 1) * (8 + Math.random() * 5),
          facing: e.facing,
          bounces: 1,
          life: isLaser ? 0.46 : (isCrush ? 1.35 : (isFlame ? 1.55 : 0.85)),
          maxLife: isLaser ? 0.46 : (isCrush ? 1.35 : (isFlame ? 1.55 : 0.85)),
        });
        // MS4 Metalish Fever: every kill drops a shimmering Bronze -> Silver -> Gold Medal!
        if (this.metalishTimer > 0) {
          this.metalishMedals++;
          const tier = this.metalishMedals >= 8 ? 'gold' : (this.metalishMedals >= 4 ? 'silver' : 'bronze');
          this._spawnPickup({ kind: 'medal', tier, x: e.x, y: e.y - 16, vy: -170 });
        }
        // Pop spinning olive military steel helmet off uniformed rebels on heavy/explosive/melee KOs!
        if (['rifleman', 'shield', 'bazooka', 'commando', 'officer'].includes(e.kind) && (explosive || ['S', 'knife', 'vulcan_punch', 'backbreaker', 'crush', 'barrel'].includes(srcKind) || Math.random() < 0.38)) {
          this.debris.push({
            kind: 'helmet',
            x: e.x,
            y: e.y - 34,
            vx: (dir || 1) * (42 + Math.random() * 75),
            vy: -(165 + Math.random() * 75),
            w: 10,
            h: 6,
            rot: 0,
            vrot: (dir || 1) * (14 + Math.random() * 8),
            bounces: 2,
            life: 1.45,
          });
        }
        if (e.kind === 'officer') {
          const drops = [{ kind: 'medal' }, { kind: 'treasure', item: 'gem' }, { kind: 'bomb' }, { kind: 'canned' }];
          this._spawnPickup({ ...drops[Math.floor(Math.random() * drops.length)], x: e.x, y: e.y - 16, vy: -165 });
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
      // Vehicles occasionally drop bonus fuel cans, medals, ammo or bombs!
      if (e.isVehicle && Math.random() < 0.65) {
        const vDrops = [{ kind: 'bomb' }, { kind: 'gas' }, { kind: 'medal' }, { kind: 'ammo' }];
        this._spawnPickup({ ...vDrops[Math.floor(Math.random() * vDrops.length)], x: e.x, y: e.y - 14, vy: -155 });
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
        this._spawnPickup({ ...pr.drop, x: pr.x, y: pr.y - 16, vy: -155 });
      }
    }
  }

  _damageBoss(dmg) {
    const b = this.boss;
    if (!b || !b.alive) return;
    b.hp -= dmg;
    b.hitFlash = 0.06;
    this._addRush(2.2);
    this.audio.sfx('hit_metal');
    // Dramatic Boss Phase-2 Armor Blowout at 50% HP!!
    if (!b.phase2Triggered && b.hp > 0 && b.hp <= b.maxHp * 0.5) {
      b.phase2Triggered = true;
      this._spawnExplosion(b.x - 24, b.y - 68, 1.5, true);
      this._spawnExplosion(b.x + 22, b.y - 48, 1.35, true);
      this._spawnDebris(b.x, b.y - 58, 'metal', 16);
      this.audio.sfx('boss_phase2');
      this.hitstop = Math.max(this.hitstop, 0.055);
      this.screenFlash = Math.max(this.screenFlash, 0.72);
      this.shake = 12;
      this.showBanner('PHASE 2!! ARMOR BREACHED!', '裝甲爆碎！魔王進入狂暴二階段！', 1.8, '#ff5438');
    }
    if (b.hp <= 0) {
      b.hp = 0;
      b.alive = false;
      this.bossDeathSeq = 2.4;
      if (this.player) this.player.celebrating = true;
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
      // Tarma MS6 perk: 30% chance to shrug off Slug hull hits with mechanic armor!
      if (this.hero.id === 'tarma' && Math.random() < 0.3) {
        this.tank.invuln = 0.55;
        this.audio.sfx('shield_block');
        this._spawnSparks(this.tank.x, this.tank.y - 24, '#ffe868', 10);
        this.addPopup(this.tank.x, this.tank.y - 54, 'TARMA ARMOR!', '#ffe868');
        return;
      }
      this.tank.hp--;
      this.tank.invuln = 0.85;
      this.shake = 7;
      this.audio.sfx('explosion');
      this._spawnSparks(this.tank.x, this.tank.y - 24, '#ffe668', 12);
      if (this.tank.hp <= 0) {
        this._spawnExplosion(this.tank.x, this.tank.y - (this.mission.spaceMode ? 0 : 20), 1.8, true);
        this.audio.sfx('big_explosion');
        if (this.mission.spaceMode) {
          // Space stage: Astro Slug destroyed -> deduct 1 life & relaunch fresh Astro Slug!
          this.lives--;
          this.missionDeaths++;
          if (this.lives > 0) {
            this.tank.hp = this.tank.maxHp;
            this.tank.invuln = 2.4;
            p.invuln = 2.4;
            this.showBanner('ASTRO SLUG RELAUNCH!', '備用太空戰機緊急出擊！', 1.4, '#8be8ff');
          } else {
            p.alive = false;
            this.tank.alive = false;
            this.state = 'gameover';
            this.audio.stopTrack();
            this.audio.announce('Game Over!');
            this.hooks.onGameOver?.();
          }
        } else {
          // Ground stage: auto-eject hero safely with invulnerability!
          p.inTank = false;
          this.tank.occupied = false;
          this.tank.alive = false;
          p.vy = -250;
          p.onGround = false;
          p.invuln = 1.8;
        }
      }
      this._emitHud();
      return;
    }

    // Ralf MS6 Perk: 1-Hit Tough Armor Shield absorbs 1 fatal hit per life!
    if (p.toughShield && p.mummyTimer <= 0 && p.zombieTimer <= 0) {
      p.toughShield = false;
      p.shieldFlash = 0.35;
      p.invuln = 1.65;
      this.hitstop = Math.max(this.hitstop, 0.04);
      this.shake = Math.max(this.shake, 5);
      this.audio.sfx('shield_block');
      this._spawnSparks(p.x, p.y - 22, '#78ecff', 14);
      this.addPopup(p.x, p.y - 46, 'NO PROBLEM!!', '#78ecff');
      this._emitHud();
      return;
    }

    // Hero hit on foot
    p.alive = false;
    this.lives--;
    this.missionDeaths++;
    this.ally = null; // Hyakutaro retreats on hero KO, just like original Metal Slug!
    p.fatTimer = 0;
    p.foodEaten = 0;
    p.respawnTimer = 1.4;
    this.shake = 8;
    this.audio.sfx('player_die');
    this._spawnSparks(p.x, p.y - 20, '#ff4848', 12);
    this._emitHud();
  }

  _updatePickups(dt) {
    const p = this.player;
    const FOODS = {
      meat:   { pts: 2000, lbl: 'ROAST MEAT +2000' },
      burger: { pts: 1000, lbl: 'BURGER +1000' },
      canned: { pts: 1000, lbl: 'C-RATION +1000' },
      fish:   { pts: 500,  lbl: 'SALTED FISH +500' },
      banana: { pts: 500,  lbl: 'BANANA +500' },
      apple:  { pts: 500,  lbl: 'APPLE +500' },
    };
    const TREASURES = {
      idol:  { pts: 10000, lbl: 'GOLDEN IDOL +10000!!' },
      piggy: { pts: 5000,  lbl: 'GOLDEN PIG +5000!' },
      bear:  { pts: 5000,  lbl: 'TEDDY BEAR +5000!' },
      ring:  { pts: 3000,  lbl: 'DIAMOND RING +3000!' },
      gem:   { pts: 2000,  lbl: 'JEWEL +2000!' },
    };

    for (const it of this.pickups) {
      if (!it.alive) continue;
      if (it.chuteFlash > 0) it.chuteFlash = Math.max(0, it.chuteFlash - dt);
      if (it.life !== undefined && !it.parachuting) {
        it.life -= dt;
        if (it.life <= 0) { it.alive = false; continue; }
      }

      if (!this.mission.spaceMode) {
        if (it.parachuting) {
          // Authentic NeoGeo gentle swaying parachute glide!
          it.x += Math.sin(this.time * 4.0 + (it.seed || 0)) * 22 * dt;
          it.y += 34 * dt;
          // Land gently on elevated platform OR ground -> detach billowing red-white chute!
          let landedY = null;
          for (const pl of this.mission.platforms) {
            if (it.x >= pl.x + 4 && it.x <= pl.x + pl.w - 4 && it.y >= pl.y && it.y <= pl.y + 8) {
              landedY = pl.y;
              break;
            }
          }
          if (it.y >= GROUND_Y) landedY = GROUND_Y;
          if (landedY !== null) {
            it.y = landedY;
            it.vy = 0;
            it.vx = 0;
            it.parachuting = false;
            it.onGround = true;
            this._detachChute(it.x, landedY - 46, 'supply', 23, false);
            this._spawnDust(it.x, landedY - 1, 4);
            this.audio.sfx('item_bounce');
          }
        } else if (!it.onGround) {
          // Classic Metal Slug 2-Bounce Arcade Drop Arc!
          const prevY = it.y;
          it.vy += GRAVITY * 0.78 * dt;
          it.x += (it.vx || 0) * dt;
          it.y += it.vy * dt;
          if (it.y >= GROUND_Y) {
            it.y = GROUND_Y;
            if ((it.bounces || 0) > 0) {
              it.bounces--;
              it.vy = it.bounces === 1 ? -96 : -44;
              it.vx = (it.vx || 0) * 0.56;
              this._spawnDust(it.x, GROUND_Y - 1, 3);
              this.audio.sfx('item_bounce');
            } else {
              it.vy = 0;
              it.vx = 0;
              it.onGround = true;
            }
          } else if (it.vy > 0) {
            for (const pl of this.mission.platforms) {
              if (it.x >= pl.x && it.x <= pl.x + pl.w && prevY <= pl.y + 4 && it.y >= pl.y) {
                it.y = pl.y;
                if ((it.bounces || 0) > 0) {
                  it.bounces--;
                  it.vy = -78;
                  it.vx = (it.vx || 0) * 0.5;
                  this.audio.sfx('item_bounce');
                } else {
                  it.vy = 0;
                  it.vx = 0;
                  it.onGround = true;
                }
                break;
              }
            }
          }
        }
      }

      if (p.alive && Math.abs(it.x - p.x) < (p.inTank ? 38 : 22) && Math.abs(it.y - p.y) < (this.mission.spaceMode ? 36 : 36)) {
        // If caught mid-air while parachuting -> detach the supply canopy gracefully!
        if (it.parachuting) {
          this._detachChute(it.x, it.y - 48, 'supply', 23, true);
        }
        it.alive = false;
        this._spawnSparks(it.x, it.y - 12, '#fff6a8', 9);
        this._addMotionTrail({ kind: 'ring', x: it.x, y: it.y - 12, r0: 6, rGrow: 18, color: '#ffe868', squash: 1, life: 0.22 });

        if (it.kind === 'weapon') {
          const m = WEAPON_META[it.weapon] || WEAPON_META.H;
          const ammoTable = { H: 200, S: 30, R: 30, F: 40, L: 200, C: 40, I: 30, D: 30, G: 25 };
          const gainAmmo = Math.round((ammoTable[it.weapon] || 50) * (this.hero.ammoBonus || 1));
          if (p.weapon === it.weapon) {
            p.ammo += gainAmmo;
          } else {
            if (p.weapon && p.weapon !== 'pistol' && p.ammo > 0) {
              p.subWeapon = p.weapon;
              p.subAmmo = p.ammo;
            }
            p.weapon = it.weapon;
            p.ammo = gainAmmo;
          }
          this.addScore(1000, it.x, it.y - 24, m.callout);
          this.showBanner(m.callout, `${m.zh} 裝彈完畢！（按 Q 可切換副武器）`, 1.4, m.color);
          this.audio.sfx('pickup');
          this.audio.announce(m.callout);
        } else if (it.kind === 'ammo') {
          if (p.weapon !== 'pistol') {
            const ammoTable = { H: 120, S: 18, R: 18, F: 24, L: 120, C: 24, I: 18, D: 18, G: 15 };
            const add = Math.round((ammoTable[p.weapon] || 40) * (this.hero.ammoBonus || 1));
            p.ammo += add;
            this.addScore(1000, it.x, it.y - 24, `OK! AMMO +${add}`);
          } else {
            p.weapon = 'H';
            p.ammo = Math.round(150 * (this.hero.ammoBonus || 1));
            this.addScore(1000, it.x, it.y - 24, 'OK! [H] +150');
          }
          this.audio.sfx('pickup');
          this.audio.announce('Okay!');
        } else if (it.kind === 'gas') {
          if (this.tank?.alive) {
            this.tank.hp = Math.min(this.tank.maxHp, this.tank.hp + 2);
            this.addScore(1500, it.x, it.y - 24, 'GAS! SLUG REPAIR +2');
          } else {
            this.addScore(1500, it.x, it.y - 24, 'FUEL CAN +1500');
          }
          this.audio.sfx('pickup');
          this.audio.announce('Okay!');
        } else if (it.kind === 'antidote') {
          p.mummyTimer = 0;
          p.zombieTimer = 0;
          this.addScore(1500, it.x, it.y - 24, 'CURED! +1500');
          this.audio.sfx('cure');
        } else if (it.kind === 'bomb') {
          p.bombs += 10;
          this.addScore(500, it.x, it.y - 24, 'BOMB +10');
          this.audio.sfx('pickup');
        } else if (FOODS[it.kind]) {
          const f = FOODS[it.kind];
          if (p.inTank && this.tank) this.tank.hp = Math.min(this.tank.maxHp, this.tank.hp + 1);
          p.foodEaten = (p.foodEaten || 0) + 1;
          this.addScore(f.pts, it.x, it.y - 24, f.lbl);
          if (p.foodEaten >= 2) {
            p.fatTimer = 18;
            this.showBanner('FAT MODE!!', '吃太飽變胖暴走！彈頭巨大化、火力 +35%！', 1.8, '#ffaa38');
            this.audio.sfx('fat');
          } else {
            this.audio.sfx('food_eat');
          }
        } else if (it.kind === 'treasure' && TREASURES[it.item]) {
          const t = TREASURES[it.item];
          this.addScore(t.pts, it.x, it.y - 24, t.lbl);
          this.audio.sfx('coin');
        } else if (it.kind === 'emblem') {
          this.metalishTimer = 12.0;
          this.audio.sfx('metalish');
          this.addScore(2000, it.x, it.y - 26, 'METALISH FEVER!!');
          this.showBanner('METALISH SYSTEM!!', 'MS4 徽章狂潮啟動 12 秒！擊殺敵兵瘋狂掉落軍功勳章！', 1.8, '#ffe048');
        } else if (it.kind === 'golden_egg') {
          this.addScore(5000, it.x, it.y - 26, 'GOLDEN EGG +5000!!');
          this.audio.sfx('secret_open');
        } else if (it.kind === 'medal') {
          const pts = it.tier === 'gold' ? 2000 : (it.tier === 'silver' ? 1500 : 1000);
          this.addScore(pts, it.x, it.y - 24, `MEDAL +${pts}`);
          this.audio.sfx('coin');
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
    if (this.player) this.player.celebrating = true;
    const powBonus = this.missionPows * 10000;
    const metalishBonus = this.metalishMedals * 1500;
    const noMissBonus = this.missionDeaths === 0 ? 30000 : 0;
    const tankBonus = (this.player.inTank && this.tank?.alive) ? 20000 : 0;
    this.addScore(powBonus + metalishBonus + noMissBonus + tankBonus);
    this.audio.playTrack('victory');
    const isFinal = this.missionIdx >= MISSIONS.length - 1;
    this.state = isFinal ? 'all_clear' : 'mission_clear';
    this.audio.announce(isFinal ? 'Mission all over!' : `Mission ${this.mission.id} complete!`);
    const rankScore = (this.missionDeaths === 0 ? 2 : 0) + (this.missionPows >= 5 ? 2 : (this.missionPows >= 3 ? 1 : 0)) + (tankBonus > 0 ? 1 : 0) + (this.metalishMedals >= 3 ? 1 : 0);
    const rank = rankScore >= 4 ? 'S' : (rankScore >= 2 ? 'A' : (rankScore >= 1 ? 'B' : 'C'));
    const summary = {
      mission: this.mission,
      pows: this.missionPows,
      totalPows: this.totalPowsRescued,
      powNames: [...this.rescuedPowNames],
      powBonus,
      metalishMedals: this.metalishMedals,
      metalishBonus,
      routeTaken: this.routeTaken,
      noMissBonus,
      tankBonus,
      rank,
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
    // Explosions detonating on wooden/stone/steel bridges leave flickering charred plank scorch marks & wood splinters!
    if (y >= GROUND_Y - 38 && this.mission?.bridges?.length) {
      for (const [bx1, bx2] of this.mission.bridges) {
        if (x >= bx1 + 8 && x <= bx2 - 8) {
          if (this.bridgeFires.length < 14) {
            this.bridgeFires.push({ x, y: GROUND_Y, life: 6.5 });
          }
          if (this.mission.id === 1) this._spawnDebris(x, GROUND_Y - 4, 'wood', 4);
          break;
        }
      }
    }
    if (this.blasts.length >= 24) this.blasts.shift();
    this.blasts.push({
      x, y,
      size: (big ? 62 : 44) * scale,
      life: big ? 0.44 : 0.34,
      maxLife: big ? 0.44 : 0.34,
    });
    const cnt = Math.min(14, Math.round(9 * scale));
    for (let i = 0; i < cnt; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (25 + Math.random() * 115) * scale;
      this._pushParticle({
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
      for (let s = 0; s < 4; s++) {
        this._pushParticle({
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
      this._pushParticle({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 35,
        size: 2 + Math.random() * 2, color, life: 0.18 + Math.random() * 0.14, maxLife: 0.32,
      });
    }
  }

  _spawnDust(x, y, count = 3) {
    // Sparkling cyan-white water puddle splashes on Jungle River / Canal / Flooded Street!
    const inWater = (this.mission?.waterZones || []).some(([a, b]) => x >= a && x <= b);
    const col = inWater ? 'rgba(148, 240, 255, 0.84)'
      : (this.mission?.id === 3 ? 'rgba(235, 248, 255, 0.72)'
        : (this.mission?.id === 2 ? 'rgba(236, 192, 134, 0.65)' : 'rgba(182, 158, 122, 0.62)'));
    for (let i = 0; i < count; i++) {
      this._pushParticle({
        x: x + (Math.random() - 0.5) * 10,
        y: y - Math.random() * 2,
        vx: (Math.random() - 0.5) * (inWater ? 64 : 44),
        vy: -(inWater ? (28 + Math.random() * 34) : (12 + Math.random() * 24)),
        size: inWater ? (2.2 + Math.random() * 2) : (3 + Math.random() * 2.5),
        color: inWater && i % 2 === 0 ? '#ffffff' : col,
        life: 0.24 + Math.random() * 0.16,
        maxLife: 0.4,
      });
    }
  }

  _spawnDebris(x, y, kind = 'metal', count = 8) {
    const colors = kind === 'metal' ? ['#6e7c8c', '#4c5664', '#9aa8b8', '#d46228']
      : (kind === 'rope' ? ['#cfa056', '#a47234'] : ['#b47438', '#8a5222']);
    for (let i = 0; i < count; i++) {
      if (this.debris.length >= 65) this.debris.shift();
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
    if (this.casings.length >= 45) this.casings.shift();
    this.casings.push({
      x, y, vx: dir * (40 + Math.random() * 45), vy: -(75 + Math.random() * 45), life: 0.7,
    });
  }

  _updateParticles(dt) {
    for (const bl of this.blasts) bl.life -= dt;
    this.blasts = this.blasts.filter((b) => b.life > 0);

    for (const c of this.corpses) {
      c.life -= dt;
      if (c.skeleton || c.pancake) continue;
      if (c.burningRunTimer > 0) {
        // [F] Flame-Shot panic running rebel sprinting wildly left & right in flames!
        c.burningRunTimer -= dt;
        if (c.burningRunTimer < 0.52 && !c.flippedRun) {
          c.flippedRun = true;
          c.runDir = -c.runDir;
        }
        c.facing = c.runDir;
        c.x += c.runDir * 102 * dt;
        c.y = GROUND_Y;
        if (Math.random() < dt * 28) {
          this._pushParticle({
            x: c.x + (Math.random() - 0.5) * 10, y: c.y - 16 - Math.random() * 14,
            vx: (Math.random() - 0.5) * 20, vy: -42,
            size: 5.5, color: Math.random() < 0.5 ? '#ff6a14' : '#ffe858', life: 0.28, maxLife: 0.28,
          });
        }
        continue;
      }
      c.vy += GRAVITY * 0.85 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vrot * dt;
      // Clark Argentine Backbreaker bowling projectile knocks down every enemy & prop in its path!!
      if (c.bowled) {
        for (const e of this.enemies) {
          if (e.alive && Math.abs(e.x - c.x) < 22 && Math.abs(e.y - c.y) < 34) {
            this._damageEnemy(e, 28, Math.sign(c.vx || 1), true, 'backbreaker');
            this._spawnSparks(e.x, e.y - 20, '#62d8ff', 6);
          }
        }
        for (const pr of this.props) {
          if (pr.alive && Math.abs(pr.x - c.x) < 22 && Math.abs(pr.y - c.y) < 34) {
            this._damageProp(pr, 24);
          }
        }
      }
      if (c.burning && Math.random() < dt * 20) {
        this._pushParticle({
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
          c.bowled = false;
        }
      }
    }
    this.corpses = this.corpses.filter((c) => c.life > 0);
    if (this.corpses.length > 24) this.corpses.splice(0, this.corpses.length - 24);

    for (const d of this.debris) {
      d.life -= dt;
      if (d.kind === 'paper' || d.kind === 'feather') {
        // Gentle fluttering paper / feather drift!
        d.vy = Math.min(28, d.vy + 110 * dt);
        d.x += (d.vx + Math.sin(this.time * 9 + d.y * 0.1) * 28) * dt;
        d.y += d.vy * dt;
        d.rot += d.vrot * 0.4 * dt;
        if (d.y >= GROUND_Y) { d.y = GROUND_Y; d.vy = 0; d.vx = 0; d.vrot = 0; }
        continue;
      }
      d.vy += GRAVITY * 0.88 * dt;
      const prevDx = d.x, prevDy = d.y;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.rot += d.vrot * dt;
      if (d.kind === 'helmet' && Math.hypot(d.vx, d.vy) > 40) {
        this._addMotionTrail({ kind: 'ribbon', x1: prevDx, y1: prevDy, x2: d.x, y2: d.y, color: '#cfe0a8', width: 2.0, alpha: 0.52, life: 0.18 });
      }
      if (d.kind === 'metal' && Math.random() < dt * 10) {
        this._pushParticle({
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
        this._pushParticle({
          x: g.x, y: g.y, vx: 0, vy: -6, size: g.kind === 'shell' ? 4 : 2.6,
          color: g.kind === 'shell' ? 'rgba(255, 224, 128, 0.68)' : 'rgba(225, 232, 236, 0.5)',
          life: 0.2, maxLife: 0.2,
        });
      }
    }

    for (const tr of this.groundTracks) tr.life -= dt;
    this.groundTracks = this.groundTracks.filter((tr) => tr.life > 0);
    for (const mt of this.motionTrails) mt.life -= dt;
    this.motionTrails = this.motionTrails.filter((mt) => mt.life > 0);
    for (const ch of this.chutes) {
      ch.life -= dt;
      ch.x += ch.vx * dt;
      if (ch.cut) {
        ch.y += ch.vy * dt;
        ch.vy -= 18 * dt;
        ch.rot += ch.vrot * dt;
      } else {
        ch.y = Math.min(GROUND_Y, ch.y + ch.vy * dt);
        ch.vx *= 0.94;
      }
    }
    this.chutes = this.chutes.filter((ch) => ch.life > 0);

    for (const pt of this.particles) {
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    if (this.particles.length > 150) this.particles.splice(0, this.particles.length - 150);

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
      subWeapon: p?.subWeapon || null,
      subAmmo: p?.subAmmo || 0,
      bombs: p?.bombs ?? 0,
      time: Math.ceil(this.missionTimer),
      mission: this.mission,
      hero: this.hero,
      inTank: !!p?.inTank,
      slugKind: this.tank?.kind || 'sv001',
      spaceMode: !!this.mission?.spaceMode,
      nearTank: !!(p && !p.inTank && this.tank?.alive && !this.tank.occupied && Math.abs(p.x - this.tank.x) < 52),
      tankHp: this.tank?.alive ? this.tank.hp : 0,
      tankMaxHp: this.tank?.maxHp || 3,
      pows: this.missionPows,
      isFat: !!(p && p.fatTimer > 0),
      isMummy: !!(p && p.mummyTimer > 0),
      isZombie: !!(p && p.zombieTimer > 0),
      hasHyakutaro: !!this.ally,
      toughShield: !!(p && p.toughShield),
      rushMult: this.rushMult,
      rushGauge: this.rushGauge,
      zoneName: this._getActiveZone()?.name || '',
      inChase: !!(this.pursuer && this.pursuer.alive),
      hurryUp: this.missionTimer <= 15 && this.missionTimer > 0,
      lowAmmo: !!(p && p.weapon !== 'pistol' && p.ammo !== Infinity && p.ammo <= (['H', 'L'].includes(p.weapon) ? 25 : 6)),
      metalishTimer: this.metalishTimer,
      metalishMedals: this.metalishMedals,
      routeTaken: this.routeTaken,
      ambushRemaining: this.camLockCount || 0,
      difficulty: this.difficulty,
      zone2Progress: this.missionZones?.[1] ? (this.missionZones[1].startX / Math.max(1, this.mission.bossX)) : 0.42,
      progress: this.mission ? Math.max(0, Math.min(1, (p?.x || 0) / Math.max(1, this.mission.bossX))) : 0,
      tankProgress: this.mission ? (this.mission.tankSpawnX / Math.max(1, this.mission.bossX)) : 0.45,
      tankAlive: !!this.tank?.alive,
      boss: this.boss?.alive
        ? { name: this.boss.name, hp: this.boss.hp, maxHp: this.boss.maxHp }
        : (this.miniboss?.alive ? { name: this.miniboss.name, hp: this.miniboss.hp, maxHp: this.miniboss.maxHp } : null),
    });
  }

  // ==================== FULL-HD ARCADE RENDERER (1280x720 ~ 1920x1080 -> 480x270 World) ====================
  render() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#0a0c12';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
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

    // 1. Multi-Zone Parallax Background + Seamless Crossfade Map Transitions!
    const activeZone = this._getActiveZone();
    drawMissionBackground(ctx, this.mission, this.camX, this.time, WORLD_W, WORLD_H, GROUND_Y, activeZone, this.zoneTransition);

    // World Space (with Viewport Culling across 5,100px Stages for Solid 60FPS!)
    const viewL = this.camX - 110;
    const viewR = this.camX + WORLD_W + 110;
    ctx.save();
    ctx.translate(-Math.round(this.camX), 0);

    // 1A. Dedicated Hand-Crafted Boss Arena Architectural Setpiece!
    if (this.mission.bossArena && this.camX + WORLD_W >= (this.mission.bossArenaX || 0) - 40) {
      drawBossArena(ctx, this.mission.bossArena, this.mission.bossArenaX, this.time, WORLD_W, WORLD_H, GROUND_Y);
    }

    // 1B. Persistent Ground Footprints, Camel Hooves, Mech Footprints & Tank Tread Tracks!
    for (const tr of this.groundTracks) {
      if (tr.x >= viewL && tr.x <= viewR) drawGroundTrack(ctx, tr);
    }

    // 1C. Rebel Outpost Campfires (with simmering soup pots!), Bridge Scorch Fires & Hidden Secret Glints
    for (const cx of (this.mission.campfires || [])) {
      if (cx >= viewL && cx <= viewR) drawCampfire(ctx, cx, GROUND_Y, this.time);
    }
    for (const bf of this.bridgeFires) {
      if (bf.x >= viewL && bf.x <= viewR) drawBridgeScorch(ctx, bf, this.time);
    }
    for (const sec of this.secrets) {
      if (sec.x >= viewL && sec.x <= viewR) drawSecretGlint(ctx, sec, this.time);
    }

    // 2. Elevated Jump-Through Platforms (Adapts to Current Zone Map Texture!)
    const platTheme = activeZone?.platKey ? { ...this.mission, platKey: activeZone.platKey } : this.mission;
    for (const pl of this.mission.platforms) {
      if (pl.x + pl.w >= viewL && pl.x <= viewR) drawPlatform(ctx, pl, platTheme);
    }

    // 2B. Global Kinetic Motion Trails, Propulsion Rings & Afterimage Silhouettes!
    for (const mt of this.motionTrails) {
      const mx = mt.x !== undefined ? mt.x : mt.x1;
      if (mx >= viewL && mx <= viewR) drawMotionTrail(ctx, mt);
    }

    // 3. Destructible 16-Bit NeoGeo Props
    for (const pr of this.props) {
      if (pr.alive && pr.x >= viewL && pr.x <= viewR) drawProp(ctx, pr, this.time);
    }

    // 4. Detached Collapsing Parachutes, Route Fork Signpost, Village Chickens, P.O.W.s, Hyakutaro, Rumi & 15 Pickups!
    for (const ch of this.chutes) {
      if (ch.x >= viewL && ch.x <= viewR) drawCollapsedChute(ctx, ch, this.time);
    }
    if (this.routeFork && !this.routeFork.chosen && this.routeFork.x >= viewL && this.routeFork.x <= viewR) {
      drawRouteFork(ctx, this.routeFork, this.time);
    }
    for (const chk of this.chickens) {
      if (chk.alive && chk.x >= viewL && chk.x <= viewR) drawChicken(ctx, chk, this.time);
    }
    for (const pw of this.pows) {
      if (pw.alive && pw.x >= viewL && pw.x <= viewR) drawPOW(ctx, pw, this.time);
    }
    if (this.ally) drawHyakutaro(ctx, this.ally, this.time);
    if (this.rumi && this.rumi.alive && this.rumi.x >= viewL && this.rumi.x <= viewR) drawRumi(ctx, this.rumi, this.time);
    for (const it of this.pickups) {
      if (it.alive && it.x >= viewL && it.x <= viewR) drawPickup(ctx, it, this.time, GROUND_Y);
    }

    // 5. Allen O'Neil Mini-Boss & Mission Boss + Mega Plasma Beam
    if (this.miniboss && this.miniboss.alive) {
      drawBoss(ctx, this.miniboss, this.time);
    }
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

    // 6. Rebel Army Enemies, Active Chase Sequence Pursuer, Corpses & Flying Helmets/Debris!
    for (const c of this.corpses) {
      if (c.x >= viewL && c.x <= viewR) drawCorpse(ctx, c, this.time);
    }
    if (this.pursuer && this.pursuer.alive) drawPursuer(ctx, this.pursuer, this.time);
    for (const e of this.enemies) {
      if (e.alive && e.x >= viewL && e.x <= viewR) drawEnemy(ctx, e, this.time);
    }
    // Crisp pulsing HD target chevrons over remaining locked-ambush enemies so players NEVER feel mysteriously stuck!
    if (this.camLockX !== null && this.camLockTargets.length > 0 && !this.boss && !this.miniboss?.alive) {
      const bob = Math.sin(this.time * 12) * 2.5;
      for (const te of this.camLockTargets) {
        if (!te.alive || te.x < viewL || te.x > viewR) continue;
        const tx = Math.round(te.x);
        const ty = Math.round(te.y - te.h - 14 + bob);
        ctx.save();
        ctx.fillStyle = '#180608';
        ctx.beginPath();
        ctx.moveTo(tx - 6, ty - 6); ctx.lineTo(tx + 6, ty - 6); ctx.lineTo(tx, ty + 2);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ff4430';
        ctx.beginPath();
        ctx.moveTo(tx - 4.5, ty - 5); ctx.lineTo(tx + 4.5, ty - 5); ctx.lineTo(tx, ty + 0.5);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffe868';
        ctx.fillRect(tx - 1, ty - 4.2, 2, 2);
        ctx.restore();
      }
    }
    for (const d of this.debris) {
      if (d.x >= viewL && d.x <= viewR) drawDebris(ctx, d);
    }

    // 7. SV-001 / Camel / Slugnoid / Astro Slug (Real Walking + Night-Stage Headlights!) & Hero!
    if (this.tank && this.tank.alive && this.tank.x >= viewL - 40 && this.tank.x <= viewR + 40) {
      const nearTank = !this.tank.occupied && !this.tank.selfDestruct && this.player.alive && Math.abs(this.player.x - this.tank.x) < 62;
      const isDark = !!(activeZone?.darkStage || this.mission.darkStage);
      drawMetalSlug(ctx, this.tank, this.time, nearTank, isDark);
      if (nearTank) {
        const blink = Math.floor(this.time * 6) % 2 === 0;
        if (blink) {
          ctx.fillStyle = '#141218';
          ctx.fillRect(this.tank.x - 28, this.tank.y - 58, 56, 12);
          ctx.fillStyle = '#ffe862';
          ctx.font = '900 8px "Black Ops One", Impact, sans-serif';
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
      if (c.x < viewL || c.x > viewR) continue;
      ctx.fillStyle = '#52340a';
      ctx.fillRect(Math.round(c.x) - 1, Math.round(c.y) - 1, 4, 3);
      ctx.fillStyle = '#ffe878';
      ctx.fillRect(Math.round(c.x), Math.round(c.y), 2, 1.5);
    }

    // 9. High-Contrast NeoGeo Player & Enemy Projectiles + Grenades (with FAT MODE giant rounds + [C] Chaser + Hadouken!)
    for (const b of this.pBullets) {
      ctx.save();
      ctx.translate(Math.round(b.x), Math.round(b.y));
      ctx.rotate(b.ang);
      if (b.fat) ctx.scale(1.55, 1.55);
      if (b.kind === 'hadouken') {
        // Hyakutaro's blazing blue-white Ki Hadouken Energy Sphere!
        ctx.fillStyle = 'rgba(48, 224, 255, 0.42)';
        ctx.beginPath(); ctx.arc(-4, 0, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3ce8ff';
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(2, 0, 4.5, 0, Math.PI * 2); ctx.fill();
      } else if (b.kind === 'I') {
        // Authentic 16-Bit NeoGeo [I] IRON LIZARD Wheeled Rocket-Car!!
        ctx.fillStyle = '#ff7818'; ctx.beginPath(); ctx.ellipse(-11, 0, 5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        if (!drawProjectileSprite(ctx, 'proj_ironlizard', 14)) {
          ctx.fillStyle = '#9ce64e'; ctx.fillRect(-5, -3, 12, 6);
        }
      } else if (b.kind === 'G') {
        // Authentic 16-Bit NeoGeo [G] SUPER GRENADE Heavy Warhead!
        ctx.fillStyle = '#ff6818'; ctx.beginPath(); ctx.ellipse(-13, 0, 6, 3.2, 0, 0, Math.PI * 2); ctx.fill();
        if (!drawProjectileSprite(ctx, 'proj_rocket', 15)) {
          ctx.fillStyle = '#ff4438'; ctx.fillRect(-6, -3.5, 12, 7);
        }
      } else if (b.kind === 'C') {
        // Authentic 16-Bit NeoGeo [C] ENEMY CHASER Homing Micro-Missile!
        ctx.fillStyle = '#ff9838'; ctx.beginPath(); ctx.ellipse(-10, 0, 4.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
        if (!drawProjectileSprite(ctx, 'proj_chaser', 12)) {
          ctx.fillStyle = '#ff4cd0'; ctx.fillRect(-5, -2.5, 11, 5);
        }
      } else if (b.kind === 'L') {
        ctx.fillStyle = 'rgba(56, 232, 255, 0.35)'; ctx.fillRect(-20, -5, 40, 10);
        ctx.fillStyle = '#3ce6ff'; ctx.fillRect(-18, -3, 36, 6);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-16, -1, 32, 2);
      } else if (b.kind === 'F') {
        const s = 12 + (0.55 - b.life) * 26;
        drawExplosionSprite(ctx, 0, 0, s, 0.92);
      } else if (b.kind === 'R') {
        // Authentic 16-Bit NeoGeo [R] ROCKET LAUNCHER Finned Warhead + Glowing Thruster!
        ctx.fillStyle = '#ff7818'; ctx.beginPath(); ctx.ellipse(-12, 0, 5.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff498'; ctx.beginPath(); ctx.ellipse(-10, 0, 3, 1.5, 0, 0, Math.PI * 2); ctx.fill();
        if (!drawProjectileSprite(ctx, 'proj_rocket', 13)) {
          ctx.fillStyle = '#d4dce6'; ctx.fillRect(-7, -3, 12, 6);
        }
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
      ctx.rotate(this.time * (g.kind === 'shell' ? 4 : 13));
      if (g.fat) ctx.scale(1.4, 1.4);
      if (g.kind === 'shell') {
        if (!drawProjectileSprite(ctx, 'proj_rocket', 12)) {
          ctx.fillStyle = '#ffe048'; ctx.fillRect(-5, -3, 10, 6);
        }
      } else {
        if (!drawProjectileSprite(ctx, 'proj_grenade', 13)) {
          ctx.fillStyle = '#5c8a3c'; ctx.fillRect(-3, -3, 6, 6);
        }
      }
      ctx.restore();
    }

    for (const eb of this.eBullets) {
      const rx = Math.round(eb.x), ry = Math.round(eb.y);
      const pulse = Math.floor(this.time * 24) % 2 === 0;
      if (eb.kind === 'mummy_gas') {
        ctx.fillStyle = 'rgba(176, 72, 236, 0.78)';
        ctx.beginPath(); ctx.arc(rx, ry, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f0b8ff';
        ctx.beginPath(); ctx.arc(rx - 2, ry - 2, 3.2, 0, Math.PI * 2); ctx.fill();
      } else if (eb.kind === 'zombie_acid') {
        ctx.fillStyle = '#38080c';
        ctx.beginPath(); ctx.arc(rx, ry, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pulse ? '#ff2438' : '#b81024';
        ctx.beginPath(); ctx.arc(rx, ry, 4.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffa4ae'; ctx.fillRect(rx - 1.5, ry - 1.5, 3, 3);
      } else if (eb.kind === 'plasma') {
        ctx.fillStyle = '#0e1824';
        ctx.beginPath(); ctx.arc(rx, ry, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pulse ? '#48f0ff' : '#92ffff';
        ctx.beginPath(); ctx.arc(rx, ry, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(rx - 1.5, ry - 1.5, 3, 3);
      } else if (eb.kind === 'flame') {
        drawExplosionSprite(ctx, rx, ry, 18, 0.94);
      } else if (eb.kind === 'rocket') {
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(Math.atan2(eb.vy || 0, eb.vx || -1));
        ctx.fillStyle = '#ff7818'; ctx.beginPath(); ctx.ellipse(-10, 0, 4.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
        if (!drawProjectileSprite(ctx, 'proj_rocket', 11)) {
          ctx.fillStyle = '#ff5818'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      } else if (eb.kind === 'bomb' || eb.kind === 'shell' || eb.kind === 'roller') {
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

    // 10. HD Billowing Fireball Blasts, Soft Glowing Particles & Crisp Outlined Arcade Popups
    for (const bl of this.blasts) {
      const p = 1 - bl.life / bl.maxLife;
      const curSize = bl.size * (0.55 + p * 0.72);
      const alpha = bl.life < 0.14 ? (bl.life / 0.14) : 1;
      drawExplosionSprite(ctx, bl.x, bl.y, curSize, alpha);
    }
    for (const pt of this.particles) {
      if (pt.x < viewL || pt.x > viewR) continue;
      const ratio = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = ratio;
      ctx.fillStyle = pt.color;
      const r = Math.max(1.1, pt.size * (ratio + 0.25) * 0.48);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = '900 9.5px "Black Ops One", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#120b14';
    for (const pop of this.popups) {
      if (pop.x < viewL || pop.x > viewR) continue;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }

    ctx.restore(); // end world space

    // 10B. Pulsing Crimson Left-Edge Danger Vignette during Active Chase Sequences!
    if (this.pursuer && this.pursuer.alive) {
      ctx.save();
      const pulse = 0.24 + Math.sin(this.time * 14) * 0.12;
      const g = ctx.createLinearGradient(0, 0, 56, 0);
      g.addColorStop(0, `rgba(255, 36, 24, ${pulse.toFixed(2)})`);
      g.addColorStop(1, 'rgba(255, 36, 24, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 56, WORLD_H);
      ctx.restore();
    }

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
      ctx.font = '900 15px "Black Ops One", Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '#180804';
      ctx.strokeText('GO!', 16, 5);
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

    // 12. Giant Arcade Announcer Banner (NeoGeo Slam-In Stamp Animation!)
    if (this.banner) {
      ctx.save();
      const elapsed = (this.banner.maxTimer || 2) - this.banner.timer;
      const slamScale = elapsed < 0.14 ? (1.38 - (elapsed / 0.14) * 0.38) : 1;
      const alpha = Math.min(1, this.banner.timer * 3);
      ctx.globalAlpha = alpha;
      const by = Math.round(WORLD_H * 0.22);
      ctx.fillStyle = 'rgba(10, 12, 18, 0.78)';
      ctx.fillRect(0, by, WORLD_W, 44);
      ctx.fillStyle = '#ffe052';
      ctx.fillRect(0, by, WORLD_W, 2);
      ctx.fillRect(0, by + 42, WORLD_W, 2);
      ctx.translate(WORLD_W / 2, by + 22);
      ctx.scale(slamScale, slamScale);
      ctx.textAlign = 'center';
      ctx.font = '900 20px "Black Ops One", Impact, sans-serif';
      ctx.lineWidth = 3.8;
      ctx.strokeStyle = '#140808';
      ctx.strokeText(this.banner.title, 0, 0);
      ctx.fillStyle = this.banner.color;
      ctx.fillText(this.banner.title, 0, 0);
      if (this.banner.sub) {
        ctx.font = '700 9.5px "Noto Sans TC", sans-serif';
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#140808';
        ctx.strokeText(this.banner.sub, 0, 14);
        ctx.fillStyle = '#fff6dc';
        ctx.fillText(this.banner.sub, 0, 14);
      }
      ctx.restore();
    }

    ctx.restore(); // end shake
    ctx.restore(); // end dprScale
  }
}
