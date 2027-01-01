// TEMPLE RUN (神廟逃亡) — Infinite 3D Winding Track Generator, Turn Math & Collision Geometry

import { ZONES } from './data.js?v=tr6';

export const TRACK_W = 5.6;
export const SEG_LEN = 12.0;
export const TURN_SIZE = 5.6;
export const LANE_X = [-1.68, 0, 1.68];

// Cardinal heading lookup matching Three.js rotation.y convention:
// local -Z is forward, local +X is right.
export const DIRS = [
  { id: 0, fx: 0,  fz: -1, rx: 1,  rz: 0,  yaw: 0 },             // North (-Z)
  { id: 1, fx: 1,  fz: 0,  rx: 0,  rz: 1,  yaw: -Math.PI / 2 },  // East  (+X)
  { id: 2, fx: 0,  fz: 1,  rx: -1, rz: 0,  yaw: Math.PI },       // South (+Z)
  { id: 3, fx: -1, fz: 0,  rx: 0,  rz: -1, yaw: Math.PI / 2 },   // West  (-X)
];

export function turnDir(dir, side) {
  // side: -1 = Left, +1 = Right
  return (dir + (side < 0 ? 3 : 1)) % 4;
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

let nextSegId = 1;
let nextEntityId = 1;

export class TempleTrack {
  constructor() {
    this.reset();
  }

  reset(coinValLv = 0) {
    nextSegId = 1;
    nextEntityId = 1;
    this.coinValLv = coinValLv;
    this.segments = [];
    this.totalGeneratedDist = 0;
    this.straightsSinceTurn = 0;
    this.turnsGenerated = 0;
    this.pendingT = null; // T-junction awaiting Left/Right choice

    // 1. Iconic Starting Temple Altar + Safe 48m Opening Runway!
    this._appendStraight(0, 0, 0, 'start', 'temple', null, false);
    this._appendStraight(0, 0, -SEG_LEN, 'straight', 'temple', null, true);
    this._appendStraight(0, 0, -SEG_LEN * 2, 'straight', 'temple', 'root', true);
    this._appendStraight(0, 0, -SEG_LEN * 3, 'straight', 'temple', 'arch', true);
    this.straightsSinceTurn = 4;

    this.ensureAhead(0, 14);
  }

  getZoneForDist(dist) {
    // Seamless zone progression cycling every ~280m just like Temple Run's iconic biome transitions!
    const cycle = Math.floor(dist / 260) % ZONES.length;
    return ZONES[cycle].id;
  }

  _appendStraight(dir, sx, sz, kind, zone, forceObstacle = undefined, spawnCoins = true) {
    const d = DIRS[dir];
    const ex = sx + d.fx * SEG_LEN;
    const ez = sz + d.fz * SEG_LEN;
    const seg = {
      id: nextSegId++,
      kind, // 'start' | 'straight'
      dir,
      zone,
      len: SEG_LEN,
      sx, sz, ex, ez,
      distStart: this.totalGeneratedDist,
      obstacle: null,
      coins: [],
      powerup: null,
      mesh: null,
      removed: false,
    };

    const obsType = forceObstacle !== undefined
      ? forceObstacle
      : this._pickObstacle(zone, this.totalGeneratedDist);
    if (obsType) {
      seg.obstacle = this._buildObstacle(obsType, zone);
    }

    if (spawnCoins) {
      this._populateCoinsAndPowerups(seg);
    }

    this.segments.push(seg);
    this.totalGeneratedDist += SEG_LEN;
    return seg;
  }

  _pickObstacle(zone, dist) {
    // Guaranteed clean approach runway right before turns or at very start
    if (this.straightsSinceTurn === 0) return null; // breath room right after a 90° turn!
    const difficulty = Math.min(1, dist / 1800);
    const emptyChance = Math.max(0.14, 0.30 - difficulty * 0.14);
    if (Math.random() < emptyChance) return null;

    let pool;
    if (zone === 'bridge') {
      pool = ['gap', 'gap', 'narrow_left', 'narrow_right', 'root', 'arch', 'pillar_center'];
    } else if (zone === 'cliff') {
      pool = ['narrow_left', 'narrow_right', 'gap', 'pillar_left', 'pillar_right', 'root', 'arch'];
    } else if (zone === 'inferno') {
      pool = ['fire_low', 'fire_high', 'fire_low', 'gap', 'arch', 'pillar_center', 'narrow_left', 'narrow_right'];
    } else {
      pool = ['root', 'arch', 'gap', 'pillar_center', 'pillar_left', 'pillar_right', 'fire_low', 'fire_high'];
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  _buildObstacle(type, zone) {
    // Obstacle sits centered around along = 6.2m inside the 12m straight segment
    const zPos = 6.2;
    switch (type) {
      case 'root':
        return { type, along: zPos, halfLen: 0.72, topY: 1.05, mode: 'jump', lane: 'all' };
      case 'fire_low':
        return { type, along: zPos, halfLen: 0.78, topY: 1.10, mode: 'jump', lane: 'all' };
      case 'arch':
        return { type, along: zPos, halfLen: 0.85, bottomY: 1.18, mode: 'slide', lane: 'all' };
      case 'fire_high':
        return { type, along: zPos, halfLen: 0.82, bottomY: 1.18, mode: 'slide', lane: 'all' };
      case 'gap':
        return { type, along: zPos, halfLen: 2.15, mode: 'gap', lane: 'all', zone };
      case 'narrow_left':
        // Left side collapsed -> safe side is RIGHT (lat >= -0.25)
        return { type, along: zPos, halfLen: 4.1, safeSide: 1, mode: 'narrow' };
      case 'narrow_right':
        // Right side collapsed -> safe side is LEFT (lat <= +0.25)
        return { type, along: zPos, halfLen: 4.1, safeSide: -1, mode: 'narrow' };
      case 'pillar_left':
        return { type, along: zPos, halfLen: 0.85, laneIdx: 0, lat: LANE_X[0], halfW: 0.82, mode: 'pillar' };
      case 'pillar_center':
        return { type, along: zPos, halfLen: 0.85, laneIdx: 1, lat: LANE_X[1], halfW: 0.82, mode: 'pillar' };
      case 'pillar_right':
        return { type, along: zPos, halfLen: 0.85, laneIdx: 2, lat: LANE_X[2], halfW: 0.82, mode: 'pillar' };
      default:
        return null;
    }
  }

  _coinTierForDist(dist) {
    const redAt = Math.max(150, 750 - this.coinValLv * 120);
    const blueAt = redAt + 650;
    const r = Math.random();
    if (dist >= blueAt && r < 0.35) return 3; // Blue sapphire coin (3x)
    if (dist >= redAt && r < 0.50) return 2;  // Red ruby coin (2x)
    return 1;                                 // Classic Gold coin (1x)
  }

  _populateCoinsAndPowerups(seg) {
    const obs = seg.obstacle;
    const tier = this._coinTierForDist(seg.distStart);

    // Choose safe lane for coins
    let laneIdx = Math.floor(Math.random() * 3);
    if (obs) {
      if (obs.mode === 'narrow') laneIdx = obs.safeSide > 0 ? 2 : 0;
      else if (obs.mode === 'pillar') {
        const free = [0, 1, 2].filter((i) => i !== obs.laneIdx);
        laneIdx = free[Math.floor(Math.random() * free.length)];
      }
    }
    const lat = LANE_X[laneIdx];

    if (Math.random() < 0.78) {
      const count = 5;
      for (let i = 0; i < count; i++) {
        const along = 2.0 + i * 1.95;
        let y = 1.05;
        if (obs && (obs.mode === 'jump' || obs.mode === 'gap')) {
          // Iconic Temple Run parabolic coin arc guiding the player's jump!
          const norm = (along - obs.along) / 3.4;
          const arc = Math.max(0, 1 - norm * norm);
          y = 1.05 + arc * 1.75;
        } else if (obs && obs.mode === 'slide') {
          y = 0.62;
        }
        seg.coins.push({
          id: nextEntityId++,
          along,
          lat,
          y,
          tier,
          collected: false,
          mesh: null,
        });
      }
    }

    // Spawn classic floating Power-Ups (~11% chance per clear/pillar segment after 120m)
    if (seg.distStart >= 96 && (!obs || obs.mode === 'pillar') && Math.random() < 0.13) {
      const types = ['magnet', 'shield', 'boost', 'megacoin'];
      const pType = types[Math.floor(Math.random() * types.length)];
      const pLane = obs && obs.mode === 'pillar'
        ? [0, 1, 2].find((i) => i !== obs.laneIdx)
        : Math.floor(Math.random() * 3);
      seg.powerup = {
        id: nextEntityId++,
        type: pType,
        along: 6.2,
        lat: LANE_X[pLane],
        y: 1.45,
        collected: false,
        mesh: null,
      };
    }
  }

  _appendTurn(dir, sx, sz, kind, zone) {
    const d = DIRS[dir];
    const cx = sx + d.fx * (TURN_SIZE * 0.5);
    const cz = sz + d.fz * (TURN_SIZE * 0.5);
    const ex = sx + d.fx * TURN_SIZE;
    const ez = sz + d.fz * TURN_SIZE;

    const allowed = kind === 'turn_left' ? [-1] : (kind === 'turn_right' ? [1] : [-1, 1]);
    const seg = {
      id: nextSegId++,
      kind, // 'turn_left' | 'turn_right' | 'turn_t'
      dir,
      zone,
      len: TURN_SIZE,
      sx, sz, cx, cz, ex, ez,
      distStart: this.totalGeneratedDist,
      allowedTurns: allowed,
      chosenSide: null, // set when player turns on a turn_t or auto-resolved for single turns
      resolved: kind !== 'turn_t',
      obstacle: null,
      coins: [],
      powerup: null,
      mesh: null,
      removed: false,
    };
    this.segments.push(seg);
    this.totalGeneratedDist += TURN_SIZE;
    this.turnsGenerated++;
    this.straightsSinceTurn = 0;

    if (kind === 'turn_t') {
      this.pendingT = seg;
    } else {
      const side = allowed[0];
      seg.chosenSide = side;
      const newDir = turnDir(dir, side);
      const nd = DIRS[newDir];
      const nsx = cx + nd.fx * (TURN_SIZE * 0.5);
      const nsz = cz + nd.fz * (TURN_SIZE * 0.5);
      // Add safe landing straight immediately after turn!
      this._appendStraight(newDir, nsx, nsz, 'straight', zone, null, true);
      this.straightsSinceTurn = 1;
    }
    return seg;
  }

  commitTJunction(tSeg, side) {
    if (!tSeg || tSeg.kind !== 'turn_t' || tSeg.resolved) return null;
    tSeg.resolved = true;
    tSeg.chosenSide = side;
    if (this.pendingT === tSeg) this.pendingT = null;

    const newDir = turnDir(tSeg.dir, side);
    const nd = DIRS[newDir];
    const nsx = tSeg.cx + nd.fx * (TURN_SIZE * 0.5);
    const nsz = tSeg.cz + nd.fz * (TURN_SIZE * 0.5);
    const first = this._appendStraight(newDir, nsx, nsz, 'straight', tSeg.zone, null, true);
    this.straightsSinceTurn = 1;
    const idx = this.segments.indexOf(first);
    this.ensureAhead(idx, 14);
    return first;
  }

  ensureAhead(currentIdx, targetAhead = 14) {
    // Never generate past an unresolved T-junction (both visual branches are rendered by World3D)
    while (!this.pendingT && (this.segments.length - 1 - currentIdx) < targetAhead) {
      const last = this.segments[this.segments.length - 1];
      const zone = this.getZoneForDist(this.totalGeneratedDist);
      const minStraights = last.dir === 0 ? 4 : 3;
      const maxStraights = last.dir === 0 ? 7 : 5;
      const wantTurn = this.straightsSinceTurn >= maxStraights
        || (this.straightsSinceTurn >= minStraights && Math.random() < 0.36);

      if (wantTurn) {
        // Keep world heading within {West(3), North(0), East(1)} so the track NEVER self-intersects!
        let kind;
        if (last.dir === 0) {
          const r = Math.random();
          kind = r < 0.34 ? 'turn_left' : (r < 0.68 ? 'turn_right' : 'turn_t');
        } else if (last.dir === 3) {
          kind = 'turn_right'; // West -> back to North
        } else {
          kind = 'turn_left';  // East -> back to North
        }
        this._appendTurn(last.dir, last.ex, last.ez, kind, zone);
      } else {
        // If next segment might be a turn, still safe — obstacles are centered at 6.2m with 5.8m exit clearance!
        this._appendStraight(last.dir, last.ex, last.ez, 'straight', zone, undefined, true);
        this.straightsSinceTurn++;
      }
    }
  }

  pruneBehind(currentIdx, keepBehind = 3) {
    const cut = currentIdx - keepBehind;
    if (cut <= 0) return { removed: [], shift: 0 };
    const removed = this.segments.splice(0, cut);
    for (const s of removed) s.removed = true;
    return { removed, shift: cut };
  }

  shiftOrigin(dx, dz) {
    for (const s of this.segments) {
      s.sx -= dx; s.sz -= dz;
      s.ex -= dx; s.ez -= dz;
      if (s.cx !== undefined) { s.cx -= dx; s.cz -= dz; }
    }
  }
}
