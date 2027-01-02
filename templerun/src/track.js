// TEMPLE RUN (神廟逃亡) — endless track planner.
//
// The track is planned one straight run at a time (turn to turn). Obstacles inside a run are spaced by TIME, not by
// metres: every pair of neighbours gets at least the time a person needs to finish one move and start the next one at
// the speed the runner will have there. That is what keeps the late game fast without dealing impossible hands.

import { ZONES } from './data.js?v=tr9';

export const TRACK_W = 5.6;
export const SEG_LEN = 12.0;
export const TURN_SIZE = 5.6;
export const LANE_X = [-1.68, 0, 1.68];
export const ZONE_LEN = 260;

export const BASE_SPEED = 16.2;
export const MAX_SPEED = 33.5;
export const JUMP_H = 2.6;

// Cardinal headings, matching Three.js rotation.y: local -Z is forward, local +X is right.
export const DIRS = [
  { id: 0, fx: 0,  fz: -1, rx: 1,  rz: 0,  yaw: 0 },             // North (-Z)
  { id: 1, fx: 1,  fz: 0,  rx: 0,  rz: 1,  yaw: -Math.PI / 2 },  // East  (+X)
  { id: 2, fx: 0,  fz: 1,  rx: -1, rz: 0,  yaw: Math.PI },       // South (+Z)
  { id: 3, fx: -1, fz: 0,  rx: 0,  rz: -1, yaw: Math.PI / 2 },   // West  (-X)
];

export function turnDir(dir, side) {
  return (dir + (side < 0 ? 3 : 1)) % 4; // side: -1 = left, +1 = right
}

// Natural running speed after `dist` metres: climbs quickly at first, then eases towards the top speed.
export function speedAt(dist) {
  return BASE_SPEED + (MAX_SPEED - BASE_SPEED) * (1 - Math.exp(-Math.max(0, dist) / 1500));
}

// Jumps keep their height but get snappier as the run speeds up, so a leap never carries you over two obstacles.
export function jumpProfile(speed) {
  const T = 0.756 * Math.pow(BASE_SPEED / Math.max(BASE_SPEED, speed), 0.3);
  const g = (8 * JUMP_H) / (T * T);
  return { T, g, vy: (g * T) / 2 };
}

export function segToWorld(seg, along, lat = 0) {
  const d = DIRS[seg.dir];
  return {
    x: seg.sx + d.fx * along + d.rx * lat,
    z: seg.sz + d.fz * along + d.rz * lat,
  };
}

export function worldToSeg(seg, wx, wz) {
  const d = DIRS[seg.dir];
  const dx = wx - seg.sx;
  const dz = wz - seg.sz;
  return {
    along: dx * d.fx + dz * d.fz,
    lat: dx * d.rx + dz * d.rz,
  };
}

const OBSTACLE = {
  root:         { mode: 'jump',   halfLen: 0.72 },
  fire_low:     { mode: 'jump',   halfLen: 0.78 },
  arch:         { mode: 'slide',  halfLen: 0.60 },
  fire_high:    { mode: 'slide',  halfLen: 0.60 },
  gap:          { mode: 'gap',    halfLen: 2.15, fixed: true },
  narrow_left:  { mode: 'narrow', halfLen: 4.10, fixed: true, safeSide: 1 },   // left half gone, keep right
  narrow_right: { mode: 'narrow', halfLen: 4.10, fixed: true, safeSide: -1 },  // right half gone, keep left
  pillar_left:   { mode: 'pillar', halfLen: 0.85, laneIdx: 0 },
  pillar_center: { mode: 'pillar', halfLen: 0.85, laneIdx: 1 },
  pillar_right:  { mode: 'pillar', halfLen: 0.85, laneIdx: 2 },
};

const ZONE_POOL = {
  temple:  ['root', 'arch', 'gap', 'pillar_center', 'pillar_left', 'pillar_right', 'fire_low', 'fire_high'],
  bridge:  ['gap', 'gap', 'narrow_left', 'narrow_right', 'root', 'arch', 'pillar_center'],
  cliff:   ['narrow_left', 'narrow_right', 'gap', 'pillar_left', 'pillar_right', 'root', 'arch'],
  inferno: ['fire_low', 'fire_high', 'fire_low', 'gap', 'arch', 'pillar_center', 'narrow_left', 'narrow_right'],
};

const isLeap = (m) => m === 'jump' || m === 'gap';

// Seconds that must pass between reaching obstacle `a` and reaching obstacle `b`.
function pairTime(a, b, v) {
  const through = (a.halfLen * 2) / v;
  if (isLeap(a.mode) && isLeap(b.mode)) return jumpProfile(v).T + 0.12; // land, then leap again
  if (isLeap(a.mode)) return through + (b.mode === 'slide' ? 0.42 : 0.36);
  if (a.mode === 'slide') return through + (isLeap(b.mode) ? 0.42 : 0.38);
  return through + 0.42;
}

// Extra breathing room that fades out over the first couple of kilometres.
const slackAt = (dist) => 1 + 0.5 * Math.exp(-dist / 900);

let nextSegId = 1;
let nextEntityId = 1;

export class TempleTrack {
  constructor(rng = Math.random) {
    this.rng = rng;
    this.reset();
  }

  reset(coinValLv = 0, novice = false, tiltLesson = false) {
    nextSegId = 1;
    nextEntityId = 1;
    this.version = (this.version || 0) + 1; // bumped whenever the set of live segments changes
    this.coinValLv = coinValLv;
    this.segments = [];
    this.pendingT = null; // T-junction awaiting a left/right choice
    this.lastPowerDist = 20;
    this.lastZone = 'temple';
    this._openingRun(novice, tiltLesson);
    this.ensureAhead(0, 12);
    this.ensureAhead(0, 12);
  }

  getZoneForDist(dist) {
    return ZONES[Math.floor(Math.max(0, dist) / ZONE_LEN) % ZONES.length].id;
  }

  // ---------------------------------------------------------------- planning

  // The first stretch. New players meet jump, slide, dodge and turn one at a time. Players who have not tilted the
  // phone yet get a longer clear stretch first, with coins down the right side and then down the left.
  _openingRun(novice, tiltLesson) {
    const script = novice
      ? ['', '', '', '', 'root', '', 'arch', '', 'pillar_center', '']
      : ['', '', '', null, null, null, ''];
    if (tiltLesson) script.unshift(...(novice ? ['', ''] : ['', '', '']));
    const run = this._planRun({ dir: 0, x: 0, z: 0 }, 0, script.length, script);
    run[0].kind = 'start';
    run[0].coins = [];
    if (tiltLesson) {
      run[1].coins = [];
      for (let i = 2; i < 6; i++) {
        run[i].coins = [];
        for (let k = i === 4 ? 2 : 0; k < 6; k++) run[i].coins.push(this._coin(run[i], 1 + k * 2, LANE_X[i < 4 ? 2 : 0], 1.05, 1));
      }
    }
    this.segments.push(...run);
  }

  // Lay out one straight run of `count` segments. `script` may pin obstacles ('' = keep clear, null = choose).
  _planRun(cur, dist0, count, script = null) {
    const d = DIRS[cur.dir];
    const run = [];
    const runEnd = dist0 + count * SEG_LEN;
    let last = null; // { spec, entry }
    let sameMode = 0;

    for (let i = 0; i < count; i++) {
      const dist = dist0 + i * SEG_LEN;
      const zone = this.getZoneForDist(dist);
      const sx = cur.x + d.fx * SEG_LEN * i;
      const sz = cur.z + d.fz * SEG_LEN * i;
      const seg = {
        id: nextSegId++,
        kind: 'straight',
        dir: cur.dir,
        zone,
        first: i === 0 && dist0 > 0,     // straight after a corner: kept clear of tall things, the camera swings through here
        gate: false,
        len: SEG_LEN,
        sx, sz,
        ex: sx + d.fx * SEG_LEN,
        ez: sz + d.fz * SEG_LEN,
        distStart: dist,
        obstacle: null,
        coins: [],
        powerup: null,
        removed: false,
      };
      if (!seg.first) {
        seg.gate = zone !== this.lastZone;
        this.lastZone = zone;
      }

      const pin = script ? script[i] : null;
      if (pin) {
        seg.obstacle = this._makeObstacle(pin, 6.2);
      } else if (pin === null || pin === undefined) {
        seg.obstacle = this._chooseObstacle(zone, dist, i, run, last, sameMode, runEnd);
      }
      if (seg.obstacle) {
        const entry = dist + seg.obstacle.along - seg.obstacle.halfLen;
        sameMode = last && last.spec.mode === seg.obstacle.mode ? sameMode + 1 : 0;
        last = { spec: seg.obstacle, entry };
      }
      run.push(seg);
    }
    this._layCoins(run);
    this._layPowerups(run);
    return run;
  }

  _chooseObstacle(zone, dist, i, run, last, sameMode, runEnd) {
    const v = speedAt(dist);
    const slack = slackAt(dist);
    if (i === 0) return null;                                       // breathing room after a turn
    if (this.rng() > 0.74 + Math.min(0.18, dist / 9000)) return null; // leave some open road

    const pool = ZONE_POOL[zone];
    const options = [];
    for (const type of pool) {
      const spec = OBSTACLE[type];
      const along = spec.fixed ? 6.2 : 4.7 + this.rng() * 3;
      const entry = dist + along - spec.halfLen;
      const exit = dist + along + spec.halfLen;
      if (entry - run[0].distStart < v * 0.62 * slack) continue;    // time to settle after the corner
      if (runEnd + TURN_SIZE * 0.5 - exit < v * 0.72 * slack) continue; // time to see and take the next corner
      if (last && entry - last.entry < v * pairTime(last.spec, spec, v) * slack) continue;
      if (last && last.spec.mode === spec.mode && sameMode >= 1) continue; // never three of a kind
      options.push([type, along]);
    }
    if (!options.length) return null;
    const [type, along] = options[Math.floor(this.rng() * options.length)];
    return this._makeObstacle(type, along);
  }

  _makeObstacle(type, along) {
    const spec = OBSTACLE[type];
    const obs = { type, along, halfLen: spec.halfLen, mode: spec.mode, hit: false, passed: false };
    if (spec.safeSide) obs.safeSide = spec.safeSide;
    if (spec.laneIdx !== undefined) {
      obs.laneIdx = spec.laneIdx;
      obs.lat = LANE_X[spec.laneIdx];
      obs.halfW = 0.82;
    }
    return obs;
  }

  _coinTierForDist(dist) {
    const redAt = Math.max(150, 750 - this.coinValLv * 120);
    const blueAt = redAt + 650;
    const r = this.rng();
    if (dist >= blueAt && r < 0.35) return 3; // sapphire (3x)
    if (dist >= redAt && r < 0.50) return 2;  // ruby (2x)
    return 1;                                 // gold (1x)
  }

  // Coins form trails that run on for a few segments, lead into the safe lane and follow the real jump curve.
  _layCoins(run) {
    let lane = Math.floor(this.rng() * 3);
    let left = 0;   // segments left in the current trail
    let tier = 1;
    let prevLane = -1;
    for (const seg of run) {
      if (left <= 0) {
        if (this.rng() < 0.42) { prevLane = -1; continue; }
        left = 1 + Math.floor(this.rng() * 3);
        tier = this._coinTierForDist(seg.distStart);
        lane = Math.max(0, Math.min(2, lane + Math.floor(this.rng() * 3) - 1));
      }
      left--;
      const obs = seg.obstacle;
      let open = [0, 1, 2];
      if (obs && obs.mode === 'pillar') open = open.filter((l) => l !== obs.laneIdx);
      if (obs && obs.mode === 'narrow') open = obs.safeSide > 0 ? [1, 2] : [0, 1];
      if (!open.includes(lane)) {
        open.sort((a, b) => Math.abs(a - lane) - Math.abs(b - lane));
        lane = open[0];
      }
      const v = speedAt(seg.distStart);
      const { T } = jumpProfile(v);
      const skip = prevLane >= 0 && prevLane !== lane ? 2 : 0; // leave room to change lanes
      for (let i = skip; i < 6; i++) {
        const along = 1.0 + i * 2.0;
        let y = 1.05;
        if (obs && isLeap(obs.mode)) {
          const t = (along - obs.along - v * 0.05) / v;
          y = 1.05 + Math.max(0, JUMP_H * 0.92 * (1 - (2 * t / T) ** 2));
        } else if (obs && obs.mode === 'slide' && Math.abs(along - obs.along) < 3.2) {
          y = 0.62;
        }
        seg.coins.push(this._coin(seg, along, LANE_X[lane], y, tier));
      }
      prevLane = lane;
    }
  }

  _coin(seg, along, lat, y, tier) {
    const w = segToWorld(seg, along, lat);
    return { id: nextEntityId++, along, lat, y, tier, wx: w.x, wz: w.z, pull: -1, collected: false };
  }

  _layPowerups(run) {
    for (let i = 1; i < run.length; i++) {
      const seg = run[i];
      if (seg.obstacle && seg.obstacle.mode !== 'pillar') continue;
      if (seg.distStart < 96 || seg.distStart - this.lastPowerDist < 96) continue;
      if (this.rng() > 0.24) continue;
      const types = ['magnet', 'shield', 'boost', 'megacoin'];
      const type = types[Math.floor(this.rng() * types.length)];
      const obs = seg.obstacle;
      const lanes = [0, 1, 2].filter((l) => !obs || l !== obs.laneIdx);
      const lat = LANE_X[lanes[Math.floor(this.rng() * lanes.length)]];
      const w = segToWorld(seg, 6.2, lat);
      seg.powerup = { id: nextEntityId++, type, along: 6.2, lat, y: 1.45, wx: w.x, wz: w.z, collected: false };
      seg.coins = seg.coins.filter((c) => c.lat !== lat || Math.abs(c.along - 6.2) > 1.4);
      this.lastPowerDist = seg.distStart;
    }
  }

  _runLength(dir, dist) {
    const min = Math.max(3, Math.ceil((1.9 * speedAt(dist)) / SEG_LEN));
    return min + Math.floor(this.rng() * (dir === 0 ? 4 : 3));
  }

  // ---------------------------------------------------------------- turns

  // A corner and the straight behind it. A T-junction gets both arms at once, each running on past its next corner,
  // so there is real track to see on either side before the player has chosen.
  _leg(last) {
    const dist = last.distStart + last.len;
    // Headings stay within west / north / east, so the track can never cross itself.
    let kind;
    if (last.dir === 0) {
      const r = this.rng();
      kind = r < 0.34 ? 'turn_left' : (r < 0.68 ? 'turn_right' : 'turn_t');
    } else {
      kind = last.dir === 3 ? 'turn_right' : 'turn_left';
    }
    const d = DIRS[last.dir];
    const sx = last.ex;
    const sz = last.ez;
    const turn = {
      id: nextSegId++,
      kind, // 'turn_left' | 'turn_right' | 'turn_t'
      dir: last.dir,
      zone: this.getZoneForDist(dist),
      len: TURN_SIZE,
      sx, sz,
      cx: sx + d.fx * TURN_SIZE * 0.5,
      cz: sz + d.fz * TURN_SIZE * 0.5,
      ex: sx + d.fx * TURN_SIZE,
      ez: sz + d.fz * TURN_SIZE,
      distStart: dist,
      allowedTurns: kind === 'turn_left' ? [-1] : (kind === 'turn_right' ? [1] : [-1, 1]),
      chosenSide: null,
      resolved: kind !== 'turn_t',
      branches: null, // both arms of an open junction
      ghost: null,    // the arm not taken, kept in view until the junction is behind us
      obstacle: null,
      coins: [],
      powerup: null,
      removed: false,
    };
    if (kind !== 'turn_t') {
      turn.chosenSide = turn.allowedTurns[0];
      return [turn, ...this._runAfterTurn(turn, turn.chosenSide)];
    }
    const before = [this.lastZone, this.lastPowerDist];
    const arm = (side) => {
      [this.lastZone, this.lastPowerDist] = before;
      const run = this._runAfterTurn(turn, side);
      const segs = [...run, ...this._leg(run[run.length - 1])]; // an arm heads west or east: a plain corner comes next
      return { segs, runLength: run.length, state: [this.lastZone, this.lastPowerDist] };
    };
    turn.branches = { '-1': arm(-1), 1: arm(1) };
    return [turn];
  }

  _runAfterTurn(turn, side) {
    const dir = turnDir(turn.dir, side);
    const nd = DIRS[dir];
    const cur = { dir, x: turn.cx + nd.fx * TURN_SIZE * 0.5, z: turn.cz + nd.fz * TURN_SIZE * 0.5 };
    const dist = turn.distStart + TURN_SIZE;
    return this._planRun(cur, dist, this._runLength(dir, dist));
  }

  commitTJunction(tSeg, side) {
    if (!tSeg || tSeg.kind !== 'turn_t' || tSeg.resolved) return null;
    const taken = tSeg.branches[side];
    const other = tSeg.branches[-side];
    tSeg.resolved = true;
    tSeg.chosenSide = side;
    tSeg.branches = null;
    tSeg.ghost = other.segs.slice(0, other.runLength);
    for (const s of other.segs) s.removed = true;
    [this.lastZone, this.lastPowerDist] = taken.state;
    if (this.pendingT === tSeg) this.pendingT = null;
    this.segments.push(...taken.segs);
    this.version++;
    return taken.segs[0];
  }

  // Plans at most one turn + run per call, so new track never costs a visible hitch.
  ensureAhead(currentIdx, targetAhead = 12) {
    if (this.pendingT || this.segments.length - 1 - currentIdx >= targetAhead) return false;
    const leg = this._leg(this.segments[this.segments.length - 1]);
    this.segments.push(...leg);
    if (leg[0].kind === 'turn_t') this.pendingT = leg[0];
    this.version++;
    return true;
  }

  pruneBehind(currentIdx, keepBehind = 3) {
    const cut = currentIdx - keepBehind;
    if (cut <= 0) return 0;
    for (const s of this.segments.splice(0, cut)) s.removed = true;
    this.version++;
    return cut;
  }

  // Every segment that may be on screen, including both arms of a T-junction.
  forEachLive(fn) {
    for (const s of this.segments) {
      fn(s);
      if (s.branches) {
        for (const b of s.branches[-1].segs) fn(b);
        for (const b of s.branches[1].segs) fn(b);
      }
      if (s.ghost) for (const b of s.ghost) fn(b);
    }
  }
}
