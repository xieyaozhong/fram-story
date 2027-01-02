// TEMPLE RUN (神廟逃亡) — run rules and physics. No DOM, no WebGL: everything visible or audible happens through `emit`,
// which also lets the rules be played by test bots.

import { ZONES, MISSIONS, getMultiplier } from './data.js?v=tr8';
import {
  TempleTrack, LANE_X, TURN_SIZE, BASE_SPEED,
  speedAt, jumpProfile, segToWorld, worldToSeg,
} from './track.js?v=tr8';

const MAX_TICK = 1 / 90;      // physics never advances further than this at once, so nothing can be tunnelled through
const BOOST_SPEED = 48;
const SLIDE_TIME = 0.72;
const JUMP_BUFFER = 0.24;
const DANGER_TIME = 6.2;
const TRAIL_STEP = 0.4;
const TRAIL_MAX = 48;
const SIDE = LANE_X[2];      // how far off the middle the runner can get
const PILLAR_ROOM = 0.22;    // shoulder width to spare beside a pillar
const HOLE_EDGE = 0.66;      // where the floor ends on the broken side of a narrow stretch
const TAKE_BACK = 0.5;       // how far the phone must move, after a lane swipe, before tilting steers again

const damp = (k, dt) => 1 - Math.exp(-k * dt);

export function freshState() {
  return {
    phase: 'title', // 'title' | 'playing' | 'paused' | 'dead'
    segIndex: 0,
    along: 2.0,
    lat: 0,
    targetLane: 0, // -1, 0, +1
    targetLat: 0,  // where the runner is heading sideways: the middle of that lane, or wherever the phone is leaning
    byTilt: true,  // leaning the phone steers sideways; false after a swipe to another lane
    heldTilt: 0,   // how the phone was leaning at that swipe
    tiltFor: 0,    // seconds it has been held clearly over
    leans: 0,      // 0-3: leaning on purpose adds to it, swiping to another lane takes off; above 0 this player steers by leaning
    lean: 0,
    dir: 0,
    wx: 0,
    wz: -2.0,
    y: 0,
    vy: 0,
    g: jumpProfile(BASE_SPEED).g,
    grounded: true,
    slideTimer: 0,
    jumpBuffer: 0,
    turnBuffer: 0, // -1 / +1 once the next corner has been called, 0 otherwise
    speed: BASE_SPEED,
    runTime: 0,
    distance: 0,
    score: 0,
    runCoins: 0,
    turns: 0,
    powerupsPicked: 0,
    coinMeter: 0,
    shieldReady: false,
    monkeyDist: 2.65,
    chase: 2.4,    // opening chase: the pack is close for show, a stumble is still forgiven
    danger: 0,     // > 0 after a stumble: a second one ends the run
    magnetTimer: 0,
    shieldTimer: 0,
    boostTimer: 0,
    shake: 0,
    stepAccum: 0,
    deathReason: '',
    deathKind: '',
    brink: 0,      // where the floor ended, for the pack to stop at
    deathTimer: 0,
    completedThisRun: [],
  };
}

export class RunnerGame {
  constructor({ save, emit = () => {}, rng = Math.random }) {
    this.save = save;
    this.emit = emit;
    this.rng = rng;
    this.track = new TempleTrack(rng);
    this.state = freshState();
    this.trail = [];
    this.zoneId = 'temple';
    this.missionClock = 0;
    this.tilt = null; // -1 (left) … 1 (right), set from outside every frame; null without a sensor
  }

  get novice() {
    const l = this.save.learn;
    return Math.min(l.jump, l.slide, l.dodge, l.turn) < 1;
  }

  // `tiltLesson` opens with a clear stretch and coins on either side, to try out leaning the phone.
  prepare(tiltLesson = false) {
    this.track.reset(this.save.upgrades.coinval || 0, this.novice, tiltLesson);
    this.state = freshState();
    this.trail.length = 0;
    for (let i = 10; i >= 0; i--) this.trail.push({ x: 0, z: this.state.wz + i * TRAIL_STEP, y: 0 });
    this.trailAccum = 0;
    this.zoneId = 'temple';
    this.missionClock = 0;
  }

  start(tiltLesson = false) {
    this.prepare(tiltLesson);
    this.state.leans = this.save.learn.tilt ? 1 : 0;
    this.state.phase = 'playing';
  }

  // ---------------------------------------------------------------- input

  // The next corner within a few segments, with its distance from the runner (negative once inside it).
  nextTurn() {
    const s = this.state;
    const segs = this.track.segments;
    let dist = -s.along;
    for (let i = s.segIndex; i < Math.min(segs.length, s.segIndex + 5); i++) {
      if (segs[i].kind.startsWith('turn_')) return { seg: segs[i], dist };
      dist += segs[i].len;
    }
    return null;
  }

  // The next thing the player has to react to: { mode, dist, time, obstacle? , seg }.
  nextEvent() {
    const s = this.state;
    const segs = this.track.segments;
    let dist = -s.along;
    for (let i = s.segIndex; i < Math.min(segs.length, s.segIndex + 5); i++) {
      const seg = segs[i];
      if (seg.kind.startsWith('turn_')) return { mode: 'turn', dist, time: dist / s.speed, seg };
      const o = seg.obstacle;
      if (o && !o.hit && !o.passed) {
        const d = dist + o.along - o.halfLen;
        return { mode: o.mode, dist: d, time: d / s.speed, seg, obstacle: o };
      }
      dist += seg.len;
    }
    return null;
  }

  // Left / right. Close to a corner that opens that way it calls the turn, otherwise it changes lane.
  // Somebody who leans to move sideways only swipes sideways to turn, so for them the call counts from further away.
  steer(side) {
    const s = this.state;
    if (s.phase !== 'playing') return null;
    const up = this.nextTurn();
    const early = s.byTilt && this.tilt !== null && this.nextEvent()?.mode === 'turn';
    if (up && up.dist <= Math.max(11.2, s.speed * (early ? 1 : 0.62)) && up.seg.allowedTurns.includes(side)) {
      s.turnBuffer = side; // kept until the corner, however early it was called
      return 'turn';
    }
    const at = s.targetLat / SIDE; // leaning may have put the runner between two lanes: go to the next one that way
    const lane = Math.max(-1, Math.min(1, side > 0 ? Math.floor(at + 0.2) + 1 : Math.ceil(at - 0.2) - 1));
    if (Math.abs(LANE_X[lane + 1] - s.targetLat) < 0.05) return null;
    s.targetLane = lane;
    s.targetLat = LANE_X[lane + 1];
    s.byTilt = false;
    s.leans = Math.max(0, s.leans - 1);
    s.heldTilt = this.tilt || 0;
    s.tiltFor = 0;
    s.lean = side * 1.1;
    this.emit('lane', side);
    return 'lane';
  }

  // Who steers sideways. A swipe to another lane takes over at once, and leaning the phone takes it back. But a hand that
  // merely slips is not a lean, so somebody who has only swiped so far has to lean over and back again first: a slipped
  // hand stays where it is. Jolts from swiping are too short to count at all.
  _heedTilt(x, dt) {
    const s = this.state;
    const by = Math.abs(x - (s.byTilt ? 0 : s.heldTilt));
    if (by > TAKE_BACK) {
      s.tiltFor += dt;
      if (s.leans && s.tiltFor > 0.18) s.byTilt = true;
      if (s.tiltFor > 8) s.heldTilt = x;
    } else if (by < 0.2) { // really back, not just trembling around the limit
      if (s.tiltFor > 0.18 && s.tiltFor < 7) {
        if (!s.leans) this._learn('tilt');
        s.leans = Math.min(3, s.leans + 1);
        s.byTilt = true;
      }
      s.tiltFor = 0;
    }
  }

  // Where to head sideways: the lane last swiped to, or the side the phone is leaning to.
  _aim(dt) {
    const s = this.state;
    const x = this.tilt;
    if (x !== null) this._heedTilt(x, dt);
    if (x === null || !s.byTilt) { s.targetLat = LANE_X[s.targetLane + 1]; return; }
    s.targetLat = this._stepClear(x * SIDE);
    s.targetLane = Math.abs(x) < 0.5 ? 0 : Math.sign(x);
  }

  // Leaning is less exact than a lane, so a lean that is clearly meant to clear the next pillar or hole is taken the rest
  // of the way.
  _stepClear(lat) {
    const s = this.state;
    const segs = this.track.segments;
    const reach = s.speed * 0.5;
    let dist = -s.along;
    for (let i = s.segIndex; i < segs.length && dist < reach; i++) {
      const o = segs[i].obstacle;
      if (o && !o.hit && !o.passed) {
        if (dist + o.along - o.halfLen > reach) return lat;
        if (o.mode === 'narrow') {
          const into = -lat * o.safeSide; // how far over the broken side
          return into > HOLE_EDGE - 0.14 && into < 1.15 ? -o.safeSide * (HOLE_EDGE - 0.14) : lat;
        }
        if (o.mode === 'pillar') {
          const off = lat - o.lat, room = o.halfW + PILLAR_ROOM + 0.08;
          return Math.abs(off) > 0.35 && Math.abs(off) < room ? o.lat + Math.sign(off) * room : lat;
        }
        return lat;
      }
      dist += segs[i].len;
    }
    return lat;
  }

  // Whether the runner, heading where he is heading, gets past this pillar or hole.
  clears(o) {
    const lat = this.state.targetLat;
    if (o.mode === 'pillar') return Math.abs(lat - o.lat) >= o.halfW + PILLAR_ROOM;
    return o.mode !== 'narrow' || lat * o.safeSide > -HOLE_EDGE;
  }

  jump() {
    const s = this.state;
    if (s.phase !== 'playing') return;
    if (!s.grounded) { s.jumpBuffer = JUMP_BUFFER; return; }
    const p = jumpProfile(s.speed);
    s.vy = p.vy;
    s.g = p.g;
    s.grounded = false;
    s.slideTimer = 0;
    s.jumpBuffer = 0;
    this.emit('jump');
  }

  slide() {
    const s = this.state;
    if (s.phase !== 'playing') return;
    if (!s.grounded) s.vy = Math.min(s.vy, -26); // dive straight into the slide
    s.jumpBuffer = 0;
    s.slideTimer = SLIDE_TIME;
    this.emit('slide');
  }

  useShield() {
    const s = this.state;
    if (s.phase !== 'playing' || !s.shieldReady) return false;
    s.shieldReady = false;
    s.coinMeter = 0;
    s.shieldTimer = Math.max(s.shieldTimer, 7.5 + (this.save.upgrades.shield || 0) * 2.5);
    this.emit('shieldUse');
    return true;
  }

  // ---------------------------------------------------------------- simulation

  step(dt) {
    const s = this.state;
    if (s.phase === 'title' || s.phase === 'paused') return;
    const n = Math.max(1, Math.ceil(dt / MAX_TICK));
    for (let i = 0; i < n; i++) this._tick(dt / n);
    if (s.phase === 'playing') {
      this.track.ensureAhead(s.segIndex, 12);
      s.segIndex -= this.track.pruneBehind(s.segIndex, 3);
    }
  }

  _tick(dt) {
    const s = this.state;
    if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 1.9);
    if (s.phase === 'dead') { this._tickDead(dt); return; }
    if (s.phase !== 'playing') return;
    s.runTime += dt;

    // 1. Speed and timers
    if (s.boostTimer > 0) {
      s.boostTimer = Math.max(0, s.boostTimer - dt);
      s.speed += (BOOST_SPEED - s.speed) * damp(8, dt);
      if (s.boostTimer === 0) this.emit('boostEnd');
    } else {
      s.speed += (speedAt(s.distance) - s.speed) * damp(2.2, dt);
    }
    s.magnetTimer = Math.max(0, s.magnetTimer - dt);
    s.shieldTimer = Math.max(0, s.shieldTimer - dt);
    s.slideTimer = Math.max(0, s.slideTimer - dt);
    s.jumpBuffer = Math.max(0, s.jumpBuffer - dt);
    s.danger = Math.max(0, s.danger - dt);
    s.chase = Math.max(0, s.chase - dt);
    const close = s.danger > 0 || s.chase > 0;
    s.monkeyDist += ((close ? 2.65 : 13.2) - s.monkeyDist) * damp(close ? 4 : 1.1, dt);

    // 2. Forward, sideways, up and down
    const move = s.speed * dt;
    s.along += move;
    s.distance += move;
    s.score += move * 10 * getMultiplier(this.save);

    this._aim(dt);
    const leaning = s.byTilt ? this.tilt || 0 : 0;
    const off = s.targetLat - s.lat;
    s.lat += off * damp(s.byTilt ? 18 : 14, dt);
    s.lean += (Math.max(-1, Math.min(1, off * 1.2 + leaning * 0.55)) - s.lean) * damp(10, dt);

    if (!s.grounded) {
      s.vy -= s.g * dt;
      s.y += s.vy * dt;
      if (s.y <= 0) {
        s.y = 0;
        s.vy = 0;
        s.grounded = true;
        if (s.jumpBuffer > 0) this.jump();
        else this.emit('land');
      }
    }

    // 3. Corners and segment changes
    let seg = this._advance();
    if (!seg) return;
    const wp = segToWorld(seg, s.along, s.lat);
    s.wx = wp.x;
    s.wz = wp.z;
    if (s.phase !== 'playing') return;
    this._leaveTrail(move);

    if (s.grounded && s.slideTimer <= 0) {
      s.stepAccum += move;
      const stride = 2.1 + s.speed * 0.03;
      if (s.stepAccum >= stride) {
        s.stepAccum -= stride;
        this.emit('step', seg.zone === 'bridge' && !seg.kind.startsWith('turn_') ? 'wood' : 'stone');
      }
    }
    if (seg.zone !== this.zoneId) {
      this.zoneId = seg.zone;
      this.emit('zone', ZONES.find((z) => z.id === seg.zone));
    }

    // 4. Pick-ups, obstacles, missions
    this._collect(dt);
    this._obstacle(seg);
    if (s.phase !== 'playing') return;
    this.missionClock += dt;
    if (this.missionClock > 0.25) { this.missionClock = 0; this._missions(); }
  }

  _tickDead(dt) {
    const s = this.state;
    s.deathTimer += dt;
    // the pack piles onto a fallen runner, but stops at the lip of a chasm
    s.monkeyDist += ((s.deathKind === 'fall' ? s.along - s.brink + 1.5 : 0.9) - s.monkeyDist) * damp(s.deathKind === 'fall' ? 7 : 3.2, dt);
    if (s.deathKind === 'fall') {
      s.vy -= 36 * dt;
      s.y = Math.max(-24, s.y + s.vy * dt);
      const glide = Math.max(0, 1 - s.deathTimer * 1.3) * s.speed * 0.5 * dt;
      s.along += glide;
      const seg = this.track.segments[s.segIndex];
      const wp = segToWorld(seg, s.along, s.lat);
      s.wx = wp.x;
      s.wz = wp.z;
    } else if (s.y > 0) {
      s.vy -= s.g * dt;
      s.y = Math.max(0, s.y + s.vy * dt);
    }
  }

  _advance() {
    const s = this.state;
    const segs = this.track.segments;
    let seg = segs[s.segIndex];
    while (seg && !seg.kind.startsWith('turn_') && s.along >= seg.len) {
      s.along -= seg.len;
      seg = segs[++s.segIndex];
    }
    if (!seg || !seg.kind.startsWith('turn_')) return seg;

    let side = seg.allowedTurns.includes(s.turnBuffer) ? s.turnBuffer : 0;
    if (!side && s.boostTimer > 0) {
      side = s.turnBuffer = seg.allowedTurns[Math.floor(this.rng() * seg.allowedTurns.length)];
    }
    // Turning at this point of the corner keeps the runner on the side of the road he is already on.
    if (side && s.along >= TURN_SIZE * 0.5 + (side < 0 ? 1 : -1) * s.targetLat) {
      return this._turn(seg, side);
    }
    if (s.along >= TURN_SIZE - 0.3) {
      if (side) return this._turn(seg, side);
      if (s.shieldTimer > 0) {
        s.shieldTimer = Math.max(0, s.shieldTimer - 3.5);
        this.emit('shieldTurn');
        return this._turn(seg, seg.allowedTurns[0]);
      }
      this._die('轉彎太慢，一頭撞上神廟轉角石牆！', 'wall');
    }
    return seg;
  }

  _turn(seg, side) {
    const s = this.state;
    const here = segToWorld(seg, s.along, s.lat);
    if (seg.kind === 'turn_t') this.track.commitTJunction(seg, side);
    const next = this.track.segments[++s.segIndex];
    const p = worldToSeg(next, here.x, here.z);
    s.dir = next.dir;
    s.along = Math.min(0.6, p.along);
    s.lat = p.lat;
    let best = 0;
    for (let l = -1; l <= 1; l++) if (Math.abs(p.lat - LANE_X[l + 1]) < Math.abs(p.lat - LANE_X[best + 1])) best = l;
    s.targetLane = best;
    s.turnBuffer = 0;
    s.turns++;
    s.lean = side * 1.35;
    if (s.boostTimer <= 0) this._learn('turn');
    this.emit('turn', side);
    return next;
  }

  // A breadcrumb path, so the pack runs where the runner ran (round corners, over gaps).
  _leaveTrail(move) {
    const s = this.state;
    this.trailAccum = (this.trailAccum || 0) + move;
    if (this.trailAccum < TRAIL_STEP) return;
    this.trailAccum = 0;
    const t = this.trail.length >= TRAIL_MAX ? this.trail.shift() : {};
    t.x = s.wx;
    t.z = s.wz;
    t.y = s.y;
    this.trail.push(t);
  }

  trailAt(back, out) {
    const s = this.state;
    let px = s.wx, pz = s.wz, py = s.y, left = back;
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const t = this.trail[i];
      const d = Math.hypot(t.x - px, t.z - pz);
      if (d >= left && d > 0) {
        const k = left / d;
        out.x = px + (t.x - px) * k;
        out.z = pz + (t.z - pz) * k;
        out.y = py + (t.y - py) * k;
        return out;
      }
      left -= d;
      px = t.x; pz = t.z; py = t.y;
    }
    out.x = px; out.z = pz; out.y = py;
    return out;
  }

  _collect(dt) {
    const s = this.state;
    const segs = this.track.segments;
    const magnet = s.magnetTimer > 0;
    const reach = 9 + (this.save.upgrades.magnet || 0) * 0.6;
    const last = Math.min(segs.length - 1, s.segIndex + (magnet ? 2 : 1));
    for (let i = Math.max(0, s.segIndex - 1); i <= last; i++) {
      const seg = segs[i];
      for (const c of seg.coins) {
        if (c.collected) continue;
        if (c.pull >= 0) { // on its way to the magnet
          c.pull = Math.min(1, c.pull + dt / 0.26);
          const e = c.pull * c.pull;
          c.wx = c.px + (s.wx - c.px) * e;
          c.wz = c.pz + (s.wz - c.pz) * e;
          c.y = c.py + (s.y + 1 - c.py) * e;
          if (c.pull >= 1) this._takeCoin(c);
          continue;
        }
        const dx = c.wx - s.wx;
        const dz = c.wz - s.wz;
        const d2 = dx * dx + dz * dz;
        if (magnet && d2 < reach * reach) {
          c.pull = 0; c.px = c.wx; c.pz = c.wz; c.py = c.y;
        } else if (d2 < 1.3225 && Math.abs(c.y - (s.y + 0.95)) < 1.35) {
          this._takeCoin(c);
        }
      }
      const p = seg.powerup;
      if (p && !p.collected && Math.hypot(p.wx - s.wx, p.wz - s.wz) < 1.65 && Math.abs(p.y - (s.y + 1)) < 1.65) {
        p.collected = true;
        this._powerUp(p);
      }
    }
  }

  _takeCoin(c) {
    const s = this.state;
    c.collected = true;
    s.runCoins += c.tier;
    s.score += c.tier * 30 * getMultiplier(this.save);
    if (!s.shieldReady) {
      s.coinMeter = Math.min(100, s.coinMeter + c.tier * 2.2);
      if (s.coinMeter >= 100) { s.shieldReady = true; this.emit('shieldReady'); }
    }
    this.emit('coin', c);
  }

  _powerUp(p) {
    const s = this.state;
    const up = this.save.upgrades;
    s.powerupsPicked++;
    let amount = 0;
    if (p.type === 'magnet') {
      s.magnetTimer = 8 + (up.magnet || 0) * 2.5;
    } else if (p.type === 'shield') {
      s.shieldTimer = Math.max(s.shieldTimer, 7 + (up.shield || 0) * 2.5);
    } else if (p.type === 'boost') {
      s.boostTimer = (200 + (up.boost || 0) * 90) / BOOST_SPEED;
      s.shieldTimer = Math.max(s.shieldTimer, s.boostTimer + 1.5);
    } else {
      amount = 40 + (up.megacoin || 0) * 25;
      s.runCoins += amount;
      s.score += amount * 25 * getMultiplier(this.save);
    }
    this.emit('powerup', { type: p.type, amount, p });
  }

  _obstacle(seg) {
    const s = this.state;
    const o = seg.obstacle;
    if (!o || o.hit || o.passed) return;
    const rel = s.along - o.along;
    if (rel > o.halfLen) {
      o.passed = true;
      if (s.boostTimer <= 0 && s.shieldTimer <= 0) {
        this._learn(o.mode === 'gap' ? 'jump' : (o.mode === 'jump' || o.mode === 'slide' ? o.mode : 'dodge'));
      }
      this.emit('cleared', o);
      return;
    }
    if (rel < -o.halfLen) return;
    const ghost = s.boostTimer > 0 || s.shieldTimer > 0;

    if (o.mode === 'jump') {
      if (s.y >= 0.66) return;
      o.hit = true;
      if (ghost) { this.emit('smash', o); return; }
      this._stumble(o.type === 'root' ? '被古樹根絆倒，遭惡魔猴群撲倒！' : '踩進炙熱噴火地磚被火焰吞噬！');
    } else if (o.mode === 'slide') {
      if (o.ducked) return;
      if (s.slideTimer > 0) { o.ducked = true; return; } // a slide that has begun always carries through
      o.hit = true;
      if (ghost) { this.emit('smash', o); return; }
      this._die(o.type === 'arch' ? '忘記滑行，額頭狠狠撞上神廟石拱門！' : '未低頭滑行，被聖殿懸空火龍燒傷！', 'wall');
    } else if (o.mode === 'gap') {
      if (Math.abs(rel) > o.halfLen - 0.6 || s.y > 0.05 || s.boostTimer > 0) return;
      if (s.shieldTimer > 0) this._shieldHop();
      else this._die('未及時起跳，墜入深不見底的神廟峽谷！', 'fall');
    } else if (o.mode === 'narrow') {
      if (Math.abs(rel) > o.halfLen - 0.6 || s.y > 0.1 || s.boostTimer > 0) return;
      if (s.lat * o.safeSide > -HOLE_EDGE) return;
      if (s.shieldTimer > 0) { s.targetLane = 0; this._shieldHop(); } else this._die('踩空崩塌的斷崖缺口，跌落萬丈深淵！', 'fall');
    } else if (o.mode === 'pillar') {
      const d = Math.abs(s.lat - o.lat);
      if (d >= o.halfW + PILLAR_ROOM || s.y >= 3) return;
      o.hit = true;
      if (ghost) this.emit('smash', o);
      else if (d > 0.6) this._stumble('擦撞神廟石柱踉蹌，被惡魔猴群撲倒！');
      else this._die('迎面撞上神廟火焰石柱！', 'wall');
    }
  }

  _shieldHop() {
    const s = this.state;
    const p = jumpProfile(s.speed);
    s.vy = p.vy;
    s.g = p.g;
    s.grounded = false;
    s.shieldTimer = Math.max(0, s.shieldTimer - 2);
    this.emit('shieldHop');
  }

  _stumble(reasonIfCaught) {
    const s = this.state;
    s.shake = 0.42;
    if (s.danger > 0.2) { this._die(reasonIfCaught, 'caught'); return; }
    s.danger = DANGER_TIME;
    s.monkeyDist = Math.min(s.monkeyDist, 4.2);
    s.speed = Math.max(BASE_SPEED, s.speed * 0.88);
    this.emit('stumble');
  }

  _die(reason, kind) {
    const s = this.state;
    if (s.phase === 'dead') return;
    this._missions();
    s.phase = 'dead';
    s.deathReason = reason;
    s.deathKind = kind;
    s.deathTimer = 0;
    s.shake = 0.65;
    s.monkeyDist = Math.min(s.monkeyDist, kind === 'caught' ? 2.4 : 6.5);
    if (kind === 'fall') {
      const o = this.track.segments[s.segIndex].obstacle;
      s.brink = o.mode === 'gap' ? o.along - o.halfLen : Math.max(o.along - o.halfLen, s.along - 1.2);
      s.grounded = false;
      s.vy = -4;
    }
    this.emit('die', { reason, kind, ...this.settle() });
  }

  // Books coins and records. Called once per run, whether it ended in a fall or was broken off from the pause menu.
  settle() {
    const s = this.state;
    const save = this.save;
    const score = Math.floor(s.score);
    const dist = Math.floor(s.distance);
    const prevBest = save.bestScore || 0;
    save.coins += s.runCoins;
    save.totalRuns = (save.totalRuns || 0) + 1;
    save.bestScore = Math.max(prevBest, score);
    save.bestDist = Math.max(save.bestDist || 0, dist);
    return { score, dist, coins: s.runCoins, prevBest, isNewBest: score > prevBest };
  }

  _learn(skill) {
    const l = this.save.learn;
    if (l[skill] < 2) { l[skill]++; this.emit('learned', skill); }
  }

  runStats() {
    const s = this.state;
    return { distance: s.distance, coins: s.runCoins, turns: s.turns, score: s.score, powerups: s.powerupsPicked };
  }

  _missions() {
    const s = this.state;
    const save = this.save;
    const stats = this.runStats();
    for (const m of MISSIONS) {
      if (save.completedMissions.includes(m.id) || !m.check(stats)) continue;
      save.completedMissions.push(m.id);
      save.coins += m.reward;
      s.completedThisRun.push(`${m.title}(+${m.reward}金幣)`);
      this.emit('mission', m);
    }
  }
}
