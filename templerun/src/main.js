// TEMPLE RUN (神廟逃亡) — Core 60fps Runner Physics, Controls, Store, Missions & HUD Controller

import {
  ZONES, RUNNERS, UPGRADES, MISSIONS,
  loadSave, persistSave, getMultiplier, getRunnerById,
} from './data.js?v=tr6';
import { TempleAudio } from './audio.js?v=tr6';
import {
  TempleTrack, DIRS, LANE_X, TURN_SIZE,
  turnDir, segToWorld, worldToSeg,
} from './track.js?v=tr6';
import { TempleWorld3D } from './world3d.js?v=tr6';

const $ = (id) => document.getElementById(id);

const canvas = $('tr-canvas');
const hudLayer = $('hud-layer');
const titleOverlay = $('title-overlay');
const pauseOverlay = $('pause-overlay');
const gameoverOverlay = $('gameover-overlay');
const storeOverlay = $('store-overlay');
const turnPrompt = $('turn-prompt');
const zoneToast = $('zone-toast');
const powerBar = $('power-bar');

const audio = new TempleAudio();
const track = new TempleTrack();
const world = new TempleWorld3D(canvas);
let save = loadSave();

const GRAVITY = -36.5;
const JUMP_VY = 13.8;
const BASE_SPEED = 16.2;
const MAX_SPEED = 33.5;

let state = makeFreshState();
let lastZoneId = 'temple';
let toastTimer = 0;

function makeFreshState() {
  return {
    phase: 'title', // 'title' | 'playing' | 'paused' | 'dead'
    segIndex: 0,
    along: 2.0,
    lat: 0,
    targetLane: 0, // -1, 0, +1
    lean: 0,
    dir: 0,
    wx: 0,
    wz: -2.0,
    y: 0,
    vy: 0,
    grounded: true,
    slideTimer: 0,
    jumpBuffer: 0,
    turnBuffer: null, // { side: -1|1, timer }
    speed: BASE_SPEED,
    distance: 0,
    score: 0,
    runCoins: 0,
    turns: 0,
    powerupsPicked: 0,
    coinMeter: 0, // 0..100 -> fills up to grant Resurrection Shield charge!
    wingsReady: false,
    monkeyDist: 3.4, // < 4.5 = monkeys snapping at your heels!
    stumbleDanger: 0,
    magnetTimer: 0,
    shieldTimer: 0,
    boostTimer: 0,
    visualYaw: 0,
    camYaw: 0,
    shake: 0,
    stepAccum: 0,
    deathReason: '',
    deathTimer: 0,
    completedThisRun: [],
  };
}

function shortestAngleLerp(cur, target, alpha) {
  let diff = ((target - cur + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return cur + diff * alpha;
}

function showToast(text, cls = '') {
  zoneToast.textContent = text;
  zoneToast.className = 'zone-toast show' + (cls ? ` ${cls}` : '');
  toastTimer = 2.6;
}

function initTitleScene() {
  save = loadSave();
  world.setRunnerSkin(save.selectedRunner);
  track.reset(save.upgrades.coinval || 0);
  world.clearTrackMeshes();
  world.syncTrackMeshes(track);
  state = makeFreshState();
  lastZoneId = 'temple';
  syncTitleStats();
  titleOverlay.classList.remove('hidden');
  hudLayer.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  turnPrompt.classList.add('hidden');
  audio.stopBgm();
}

function startRun() {
  audio.unlock();
  save = loadSave();
  world.setRunnerSkin(save.selectedRunner);
  track.reset(save.upgrades.coinval || 0);
  world.clearTrackMeshes();
  world.syncTrackMeshes(track);

  state = makeFreshState();
  state.phase = 'playing';
  state.monkeyDist = 2.65; // Iconic opening chase: all 3 Demon Skullmonkeys full-body in frame right behind Guy!
  state.stumbleDanger = 3.2;
  lastZoneId = 'temple';

  titleOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  storeOverlay.classList.add('hidden');
  hudLayer.classList.remove('hidden');

  // Snatch the Golden Idol burst!
  world.spawnBurst(0, 1.85, -3.8, 0xffd842, 22, 7.5);
  audio.sfx('idol');
  audio.setTempoFromSpeed(state.speed);
  audio.startBgm();
  showToast('🗿 奪取詛咒金像！快逃出古神廟！', 'is-gold');
  syncHud();
}

function togglePause() {
  if (state.phase === 'playing') {
    state.phase = 'paused';
    audio.stopBgm();
    pauseOverlay.classList.remove('hidden');
  } else if (state.phase === 'paused') {
    state.phase = 'playing';
    pauseOverlay.classList.add('hidden');
    audio.startBgm();
  }
}

function findUpcomingTurn() {
  let dist = 0;
  for (let i = state.segIndex; i < Math.min(track.segments.length, state.segIndex + 4); i++) {
    const s = track.segments[i];
    if (s.kind.startsWith('turn_')) {
      const distToStart = i === state.segIndex ? -state.along : dist;
      return { seg: s, idx: i, distToStart };
    }
    dist += (i === state.segIndex ? (s.len - state.along) : s.len);
  }
  return null;
}

function triggerLeftOrRight(side) {
  if (state.phase !== 'playing') return;
  const up = findUpcomingTurn();
  // If approaching or inside a 90° corner turn platform within 11m: queue/execute 90° turn!
  if (up && up.distToStart <= 11.2) {
    if (up.seg.allowedTurns.includes(side)) {
      state.turnBuffer = { side, timer: 0.58 };
      return;
    }
  }
  // Otherwise smoothly strafe 1 lane Left or Right!
  const nextLane = Math.max(-1, Math.min(1, state.targetLane + side));
  if (nextLane !== state.targetLane) {
    state.targetLane = nextLane;
    state.lean = side * 1.1;
  }
}

function triggerJump() {
  if (state.phase === 'title') { startRun(); return; }
  if (state.phase !== 'playing') return;
  if (state.grounded) {
    state.vy = JUMP_VY;
    state.grounded = false;
    state.slideTimer = 0;
    state.jumpBuffer = 0;
    audio.sfx('jump');
    world.spawnBurst(state.wx, 0.25, state.wz, 0xd8c298, 6, 3.2);
  } else {
    state.jumpBuffer = 0.24;
  }
}

function triggerSlide() {
  if (state.phase !== 'playing') return;
  if (!state.grounded) {
    // Classic Temple Run mid-air fast-fall directly into dirt slide!
    state.vy = Math.min(state.vy, -24);
  }
  state.slideTimer = 0.72;
  audio.sfx('slide');
  world.spawnBurst(state.wx, 0.2, state.wz, 0xc4a878, 7, 3.8);
}

function activateWingsShield() {
  if (state.phase !== 'playing' || !state.wingsReady) return;
  state.wingsReady = false;
  state.coinMeter = 0;
  const dur = 7.5 + (save.upgrades.shield || 0) * 2.5;
  state.shieldTimer = Math.max(state.shieldTimer, dur);
  audio.sfx('powerup');
  world.spawnBurst(state.wx, state.y + 1.2, state.wz, 0x52ecff, 18, 6.5);
  showToast('🛡️ 神廟能量滿格！啟動無敵守護護盾！', 'is-power');
}

function executeCornerTurn(turnSeg, side) {
  if (turnSeg.kind === 'turn_t' && !turnSeg.resolved) {
    track.commitTJunction(turnSeg, side);
    world.syncTrackMeshes(track);
  }
  const tIdx = track.segments.indexOf(turnSeg);
  const nextSeg = track.segments[tIdx + 1];
  if (!nextSeg) return false;

  const proj = worldToSeg(nextSeg, state.wx, state.wz);
  state.segIndex = tIdx + 1;
  state.dir = nextSeg.dir;
  state.along = Math.max(-TURN_SIZE * 0.9, Math.min(0.6, proj.along));
  state.lat = Math.max(-1.85, Math.min(1.85, proj.lat));
  // Snap targetLane to nearest lane so you emerge cleanly centered!
  let bestLane = 0, bestD = 99;
  for (let li = -1; li <= 1; li++) {
    const dd = Math.abs(state.lat - LANE_X[li + 1]);
    if (dd < bestD) { bestD = dd; bestLane = li; }
  }
  state.targetLane = bestLane;
  state.turnBuffer = null;
  state.turns++;
  state.lean = side * 1.35;
  audio.sfx('turn');
  world.spawnBurst(state.wx, 0.35, state.wz, 0xffe070, 10, 4.5);
  return true;
}

function triggerStumble(reasonIfCaught) {
  if (state.shieldTimer > 0 || state.boostTimer > 0) {
    world.spawnBurst(state.wx, state.y + 1.0, state.wz, 0x52ecff, 14, 5.5);
    return;
  }
  state.shake = 0.42;
  if (state.stumbleDanger > 0.2) {
    die(reasonIfCaught || '失足絆倒，被惡魔猴群追上撲倒！');
    return;
  }
  state.stumbleDanger = 6.2;
  state.monkeyDist = 2.55;
  state.speed = Math.max(BASE_SPEED, state.speed * 0.88);
  audio.sfx('stumble');
  showToast('⚠️ 絆了一下！惡魔猴群就在身後！', 'is-danger');
}

function die(reason) {
  if (state.phase === 'dead') return;
  state.phase = 'dead';
  state.deathReason = reason;
  state.deathTimer = 0;
  state.shake = 0.65;
  state.monkeyDist = 1.65;
  audio.stopBgm();
  audio.sfx('crash');
  world.spawnBurst(state.wx, state.y + 0.9, state.wz, 0xff5a28, 22, 7);

  // Persist Coins, Records & Completed Missions!
  save.coins += state.runCoins;
  save.totalRuns = (save.totalRuns || 0) + 1;
  const finalScore = Math.floor(state.score);
  const finalDist = Math.floor(state.distance);
  const isNewBest = finalScore > (save.bestScore || 0);
  if (isNewBest) save.bestScore = finalScore;
  if (finalDist > (save.bestDist || 0)) save.bestDist = finalDist;
  persistSave(save);

  setTimeout(() => {
    if (state.phase !== 'dead') return;
    $('go-reason').textContent = state.deathReason;
    $('go-score').textContent = finalScore.toLocaleString();
    $('go-dist').textContent = `${finalDist.toLocaleString()} m`;
    $('go-coins').textContent = `+${state.runCoins}`;
    $('go-best').textContent = isNewBest ? '🏆 刷新最高紀錄！' : `最高紀錄 ${save.bestScore.toLocaleString()}`;
    $('go-missions').textContent = state.completedThisRun.length
      ? `🎉 本場達成任務：${state.completedThisRun.join('、')}`
      : `目前分數倍率 ×${getMultiplier(save)}（總持有金幣 ${save.coins}）`;
    gameoverOverlay.classList.remove('hidden');
  }, 650);
}

function checkMissionsLive() {
  const runStats = {
    distance: state.distance,
    coins: state.runCoins,
    turns: state.turns,
    score: state.score,
    powerups: state.powerupsPicked,
  };
  let changed = false;
  for (const m of MISSIONS) {
    if (save.completedMissions.includes(m.id)) continue;
    if (m.check(runStats)) {
      save.completedMissions.push(m.id);
      save.coins += m.reward;
      state.completedThisRun.push(`${m.title}(+${m.reward}金幣)`);
      changed = true;
      audio.sfx('buy');
      showToast(`🏆 任務達成【${m.title}】倍率 +1 / +${m.reward} 金幣！`, 'is-gold');
    }
  }
  if (changed) persistSave(save);
}

function applyPowerUp(type) {
  state.powerupsPicked++;
  if (type === 'magnet') {
    state.magnetTimer = 8 + (save.upgrades.magnet || 0) * 2.5;
    audio.sfx('powerup');
    showToast('🧲 磁鐵吸金啟動！狂吸四周所有寶幣！', 'is-power');
  } else if (type === 'shield') {
    state.shieldTimer = 7 + (save.upgrades.shield || 0) * 2.5;
    audio.sfx('powerup');
    showToast('🛡️ 幽靈護盾啟動！穿越陷阱無敵！', 'is-power');
  } else if (type === 'boost') {
    const boostDist = 200 + (save.upgrades.boost || 0) * 90;
    state.boostTimer = boostDist / 48; // ~4.2s..13.5s blazing sonic dash!
    state.shieldTimer = Math.max(state.shieldTimer, state.boostTimer + 1.5);
    audio.sfx('boost');
    showToast('⚡ 極速衝刺！！自動過彎粉碎障礙！', 'is-gold');
  } else if (type === 'megacoin') {
    const bonus = 40 + (save.upgrades.megacoin || 0) * 25;
    state.runCoins += bonus;
    state.score += bonus * 25 * getMultiplier(save);
    audio.sfx('buy');
    showToast(`🪙 巨型金幣！瞬間獲得 +${bonus} 枚金幣！`, 'is-gold');
  }
  world.spawnBurst(state.wx, state.y + 1.3, state.wz, 0xffe44d, 18, 6.8);
}

function stepGameplay(dt) {
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) zoneToast.classList.remove('show');
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 1.9);

  if (state.phase === 'dead') {
    state.deathTimer += dt;
    if (!state.grounded || state.deathReason.includes('深谷') || state.deathReason.includes('懸崖')) {
      state.vy += GRAVITY * dt;
      state.y = Math.max(-18, state.y + state.vy * dt);
    }
    return;
  }
  if (state.phase !== 'playing') return;

  // 1. Speed Ramp & Power-Up Timers
  const naturalTargetSpeed = Math.min(MAX_SPEED, BASE_SPEED + state.distance * 0.0082);
  if (state.boostTimer > 0) {
    state.boostTimer = Math.max(0, state.boostTimer - dt);
    state.speed += (48.0 - state.speed) * Math.min(1, dt * 8);
  } else {
    state.speed += (naturalTargetSpeed - state.speed) * Math.min(1, dt * 2.2);
  }
  if (state.magnetTimer > 0) state.magnetTimer = Math.max(0, state.magnetTimer - dt);
  if (state.shieldTimer > 0) state.shieldTimer = Math.max(0, state.shieldTimer - dt);
  if (state.slideTimer > 0) state.slideTimer = Math.max(0, state.slideTimer - dt);
  if (state.jumpBuffer > 0) state.jumpBuffer = Math.max(0, state.jumpBuffer - dt);
  if (state.turnBuffer) {
    state.turnBuffer.timer -= dt;
    if (state.turnBuffer.timer <= 0) state.turnBuffer = null;
  }
  audio.setTempoFromSpeed(state.speed);

  // Demon Monkey recovery distance
  if (state.stumbleDanger > 0) {
    state.stumbleDanger = Math.max(0, state.stumbleDanger - dt);
    state.monkeyDist += (2.65 - state.monkeyDist) * Math.min(1, dt * 4);
  } else {
    state.monkeyDist += (13.2 - state.monkeyDist) * Math.min(1, dt * 1.1);
  }

  // 2. Advance Runner Along Active Segment
  const moveDist = state.speed * dt;
  state.along += moveDist;
  state.distance += moveDist;
  state.score += moveDist * 10 * getMultiplier(save);

  // Lateral Smooth Strafe + Lean
  const desiredLat = LANE_X[state.targetLane + 1];
  const latDiff = desiredLat - state.lat;
  state.lat += latDiff * Math.min(1, dt * 14);
  state.lean += (Math.max(-1, Math.min(1, latDiff * 1.2)) - state.lean) * Math.min(1, dt * 10);

  // Vertical Jump Physics
  if (!state.grounded) {
    state.vy += GRAVITY * dt;
    state.y += state.vy * dt;
    if (state.y <= 0) {
      state.y = 0;
      state.vy = 0;
      state.grounded = true;
      if (state.jumpBuffer > 0) triggerJump();
    }
  }

  // Rhythmic Footsteps
  let seg = track.segments[state.segIndex];
  if (state.grounded && state.slideTimer <= 0 && seg) {
    state.stepAccum += moveDist;
    if (state.stepAccum >= 2.55) {
      state.stepAccum = 0;
      audio.sfx(seg.zone === 'bridge' ? 'step_wood' : 'step_stone');
    }
  }

  // 3. Segment Transition & 90° Corner Turn Execution!
  if (seg && seg.kind.startsWith('turn_')) {
    const wp = segToWorld(seg, state.along, state.lat);
    state.wx = wp.x; state.wz = wp.z;

    // Auto-turn during Mega Boost!
    if (state.boostTimer > 0 && state.along >= TURN_SIZE * 0.42) {
      const side = seg.allowedTurns[Math.floor(Math.random() * seg.allowedTurns.length)];
      executeCornerTurn(seg, side);
      seg = track.segments[state.segIndex];
    } else if (state.turnBuffer && seg.allowedTurns.includes(state.turnBuffer.side) && state.along >= 0.35) {
      executeCornerTurn(seg, state.turnBuffer.side);
      seg = track.segments[state.segIndex];
    } else if (state.along >= TURN_SIZE - 0.32) {
      if (state.shieldTimer > 0) {
        // Heroic Shield Auto-Save Turn!
        state.shieldTimer = Math.max(0, state.shieldTimer - 3.5);
        const side = seg.allowedTurns[0];
        executeCornerTurn(seg, side);
        showToast('🛡️ 護盾發動！緊急輔助轉彎！', 'is-power');
        seg = track.segments[state.segIndex];
      } else {
        die('轉彎太慢，一頭撞上神廟轉角石牆！');
        return;
      }
    }
  } else {
    while (seg && !seg.kind.startsWith('turn_') && state.along >= seg.len) {
      state.along -= seg.len;
      state.segIndex++;
      seg = track.segments[state.segIndex];
    }
  }

  if (!seg) return;

  // World position & smooth camera yaw banking
  const wp = segToWorld(seg, state.along, state.lat);
  state.wx = wp.x;
  state.wz = wp.z;
  const targetYaw = DIRS[state.dir].yaw;
  state.visualYaw = shortestAngleLerp(state.visualYaw, targetYaw, Math.min(1, dt * 15));
  state.camYaw = shortestAngleLerp(state.camYaw, targetYaw, Math.min(1, dt * 9.5));

  // Ensure infinite segments ahead & prune behind!
  track.ensureAhead(state.segIndex, 14);
  const { removed, shift } = track.pruneBehind(state.segIndex, 3);
  if (shift > 0) {
    state.segIndex -= shift;
    for (const rs of removed) world.removeSegmentMesh(rs);
  }
  world.syncTrackMeshes(track);

  // Periodic origin recentering (> 260m from origin) so WebGL floats stay razor sharp forever!
  if (Math.hypot(state.wx, state.wz) > 260) {
    const ox = state.wx, oz = state.wz;
    track.shiftOrigin(ox, oz);
    world.shiftWorldMeshes(ox, oz);
    state.wx -= ox;
    state.wz -= oz;
  }

  // Zone Transition Notification!
  if (seg.zone !== lastZoneId) {
    lastZoneId = seg.zone;
    const zInfo = ZONES.find((z) => z.id === seg.zone);
    if (zInfo) showToast(`🏛️ 進入新區域：${zInfo.name}`, '');
  }

  // 4. Collect Coins & Power-Ups!
  const magnetR = state.magnetTimer > 0 ? 7.8 : 1.15;
  for (let i = Math.max(0, state.segIndex - 1); i <= Math.min(track.segments.length - 1, state.segIndex + 1); i++) {
    const cs = track.segments[i];
    for (const c of cs.coins) {
      if (c.collected) continue;
      const cw = segToWorld(cs, c.along, c.lat);
      const dHoriz = Math.hypot(cw.x - state.wx, cw.z - state.wz);
      const dVert = Math.abs(c.y - (state.y + 0.95));
      if (dHoriz < magnetR && (state.magnetTimer > 0 || dVert < 1.35)) {
        c.collected = true;
        const val = c.tier;
        state.runCoins += val;
        state.score += val * 30 * getMultiplier(save);
        if (!state.wingsReady) {
          state.coinMeter = Math.min(100, state.coinMeter + val * 2.2);
          if (state.coinMeter >= 100) {
            state.wingsReady = true;
            audio.sfx('powerup');
            showToast('✨ 金幣能量槽已滿！按 E 或點左側發光條啟動無敵護盾！', 'is-gold');
          }
        }
        audio.sfx('coin');
        const col = val === 3 ? 0x38d0ff : (val === 2 ? 0xff4848 : 0xffd842);
        world.spawnBurst(cw.x, c.y, cw.z, col, 5, 3.2);
      }
    }
    if (cs.powerup && !cs.powerup.collected) {
      const p = cs.powerup;
      const pw = segToWorld(cs, p.along, p.lat);
      if (Math.hypot(pw.x - state.wx, pw.z - state.wz) < 1.65 && Math.abs(p.y - (state.y + 1.0)) < 1.65) {
        p.collected = true;
        applyPowerUp(p.type);
      }
    }
  }

  // 5. Obstacle Collision Check!
  const obs = seg.obstacle;
  if (obs && !obs.hit && Math.abs(state.along - obs.along) < obs.halfLen) {
    if (obs.mode === 'jump') {
      if (state.y < 0.72) {
        obs.hit = true;
        if (state.boostTimer > 0 || state.shieldTimer > 0) {
          world.spawnBurst(state.wx, 0.8, state.wz, 0xffd848, 12, 5.5);
        } else if (obs.type === 'root') {
          triggerStumble('被古樹根絆倒，遭惡魔猴群撲倒！');
        } else {
          triggerStumble('踩進炙熱噴火地磚被火焰吞噬！');
        }
      }
    } else if (obs.mode === 'slide') {
      if (state.slideTimer <= 0) {
        obs.hit = true;
        if (state.boostTimer > 0 || state.shieldTimer > 0) {
          world.spawnBurst(state.wx, 1.5, state.wz, 0x52ecff, 12, 5.5);
        } else {
          die(obs.type === 'arch' ? '忘記滑行，額頭狠狠撞上神廟石拱門！' : '未低頭滑行，被聖殿懸空火龍燒傷！');
          return;
        }
      }
    } else if (obs.mode === 'gap') {
      if (Math.abs(state.along - obs.along) < obs.halfLen - 0.35 && state.y <= 0.16 && state.boostTimer <= 0) {
        if (state.shieldTimer > 0) {
          state.vy = JUMP_VY;
          state.grounded = false;
          state.shieldTimer = Math.max(0, state.shieldTimer - 2.0);
          world.spawnBurst(state.wx, 0.3, state.wz, 0x52ecff, 12, 5);
        } else {
          state.grounded = false;
          state.vy = -4.0;
          die('未及時起跳，墜入深不見底的神廟峽谷！');
          return;
        }
      }
    } else if (obs.mode === 'narrow') {
      if (Math.abs(state.along - obs.along) < obs.halfLen - 0.45 && state.y <= 0.25 && state.boostTimer <= 0) {
        const fellOff = obs.safeSide > 0 ? state.lat < -0.45 : state.lat > 0.45;
        if (fellOff) {
          if (state.shieldTimer > 0) {
            state.targetLane = obs.safeSide > 0 ? 1 : -1;
            state.lat = LANE_X[state.targetLane + 1];
            state.shieldTimer = Math.max(0, state.shieldTimer - 2.0);
          } else {
            state.grounded = false;
            state.vy = -4.0;
            die('踩空崩塌的斷崖缺口，跌落萬丈深淵！');
            return;
          }
        }
      }
    } else if (obs.mode === 'pillar') {
      const distLat = Math.abs(state.lat - obs.lat);
      if (distLat < obs.halfW + 0.22 && state.y < 3.0) {
        obs.hit = true;
        if (state.boostTimer > 0 || state.shieldTimer > 0) {
          world.spawnBurst(state.wx, 1.4, state.wz, 0xffd848, 14, 6);
        } else if (distLat > obs.halfW - 0.22) {
          triggerStumble('擦撞神廟石柱踉蹌，被惡魔猴群撲倒！');
        } else {
          die('迎面撞上神廟火焰石柱！');
          return;
        }
      }
    }
  }

  checkMissionsLive();
}

function syncHud() {
  if (state.phase === 'title') return;
  $('hud-score').textContent = Math.floor(state.score).toLocaleString();
  $('hud-mult').textContent = `×${getMultiplier(save)}`;
  $('hud-dist').textContent = `${Math.floor(state.distance).toLocaleString()} m`;
  $('hud-coins').textContent = state.runCoins.toLocaleString();

  const meterFill = $('coin-meter-fill');
  meterFill.style.height = `${Math.round(state.coinMeter)}%`;
  $('coin-meter-btn').classList.toggle('is-ready', state.wingsReady);

  // Upcoming 90° Turn Prompt!
  const up = findUpcomingTurn();
  if (state.phase === 'playing' && up && up.distToStart <= 24 && up.distToStart >= -TURN_SIZE) {
    turnPrompt.classList.remove('hidden');
    if (up.seg.kind === 'turn_left') turnPrompt.textContent = '◀ 準備左轉 (A / ←)';
    else if (up.seg.kind === 'turn_right') turnPrompt.textContent = '準備右轉 (D / →) ▶';
    else turnPrompt.textContent = '◀ T 字路口 · 左右皆可轉 ▶';
  } else {
    turnPrompt.classList.add('hidden');
  }

  // Active Power-Up Countdown Pills!
  const pills = [];
  if (state.boostTimer > 0) pills.push(`<span class="pwr-pill pwr-boost">⚡ 極速衝刺 ${state.boostTimer.toFixed(1)}s</span>`);
  if (state.magnetTimer > 0) pills.push(`<span class="pwr-pill pwr-magnet">🧲 磁鐵 ${state.magnetTimer.toFixed(1)}s</span>`);
  if (state.shieldTimer > 0) pills.push(`<span class="pwr-pill pwr-shield">🛡️ 無敵護盾 ${state.shieldTimer.toFixed(1)}s</span>`);
  if (state.stumbleDanger > 0.2 && state.boostTimer <= 0) pills.push(`<span class="pwr-pill pwr-danger">👹 惡魔猴緊追！</span>`);
  powerBar.innerHTML = pills.join('');
}

function syncTitleStats() {
  const runner = getRunnerById(save.selectedRunner);
  $('title-best').textContent = `🏆 最高分 ${save.bestScore.toLocaleString()} ｜ 最遠 ${save.bestDist.toLocaleString()} m ｜ 🪙 ${save.coins.toLocaleString()} 金幣 ｜ 倍率 ×${getMultiplier(save)} ｜ 角色：${runner.name}`;
}

// ==================== STORE / RUNNERS / MISSIONS MODAL ====================
let storeTab = 'upgrades';

function openStore(tab = 'upgrades') {
  storeTab = tab;
  renderStore();
  storeOverlay.classList.remove('hidden');
}

function renderStore() {
  $('store-coins').textContent = `🪙 ${save.coins.toLocaleString()}`;
  document.querySelectorAll('.store-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === storeTab);
  });
  const body = $('store-body');
  if (storeTab === 'upgrades') {
    body.innerHTML = UPGRADES.map((u) => {
      const lv = save.upgrades[u.id] || 0;
      const isMax = lv >= u.maxLv;
      const cost = isMax ? 0 : u.costs[lv];
      const pips = Array.from({ length: u.maxLv }, (_, i) => `<span class="u-pip${i < lv ? ' on' : ''}"></span>`).join('');
      return `
        <div class="store-card">
          <div class="sc-icon">${u.icon}</div>
          <div class="sc-info">
            <div class="sc-title">${u.name} <small>Lv.${lv}/${u.maxLv} · ${u.statLabel(lv)}</small></div>
            <div class="sc-desc">${u.desc}</div>
            <div class="u-pips">${pips}</div>
          </div>
          <button type="button" class="sc-btn" data-buy-up="${u.id}" ${isMax || save.coins < cost ? 'disabled' : ''}>
            ${isMax ? '★ MAX' : `🪙 ${cost}`}
          </button>
        </div>`;
    }).join('');
    body.querySelectorAll('[data-buy-up]').forEach((btn) => {
      btn.onclick = () => {
        const u = UPGRADES.find((x) => x.id === btn.dataset.buyUp);
        const lv = save.upgrades[u.id] || 0;
        if (!u || lv >= u.maxLv) return;
        const cost = u.costs[lv];
        if (save.coins < cost) return;
        save.coins -= cost;
        save.upgrades[u.id] = lv + 1;
        persistSave(save);
        audio.sfx('buy');
        syncTitleStats();
        renderStore();
      };
    });
  } else if (storeTab === 'runners') {
    body.innerHTML = RUNNERS.map((r) => {
      const owned = save.unlockedRunners.includes(r.id);
      const selected = save.selectedRunner === r.id;
      const sw = `#${r.shirt.toString(16).padStart(6, '0')}`;
      return `
        <div class="store-card${selected ? ' is-selected' : ''}">
          <div class="sc-icon sc-swatch" style="background:${sw}">🏃</div>
          <div class="sc-info">
            <div class="sc-title">${r.name} <small>${r.en}</small></div>
            <div class="sc-desc">${r.desc}</div>
          </div>
          <button type="button" class="sc-btn" data-runner="${r.id}" ${!owned && save.coins < r.cost ? 'disabled' : ''}>
            ${selected ? '✅ 使用中' : (owned ? '切換角色' : `🪙 ${r.cost}`)}
          </button>
        </div>`;
    }).join('');
    body.querySelectorAll('[data-runner]').forEach((btn) => {
      btn.onclick = () => {
        const r = getRunnerById(btn.dataset.runner);
        const owned = save.unlockedRunners.includes(r.id);
        if (!owned) {
          if (save.coins < r.cost) return;
          save.coins -= r.cost;
          save.unlockedRunners.push(r.id);
          audio.sfx('buy');
        }
        save.selectedRunner = r.id;
        persistSave(save);
        world.setRunnerSkin(r.id);
        syncTitleStats();
        renderStore();
      };
    });
  } else {
    body.innerHTML = MISSIONS.map((m) => {
      const done = save.completedMissions.includes(m.id);
      return `
        <div class="store-card${done ? ' is-selected' : ''}">
          <div class="sc-icon">${done ? '🏆' : '📜'}</div>
          <div class="sc-info">
            <div class="sc-title">${m.title} <small>獎勵 +${m.reward} 金幣 &amp; 倍率 +1</small></div>
            <div class="sc-desc">${m.desc}</div>
          </div>
          <span class="mission-tag${done ? ' done' : ''}">${done ? '✅ 已完成' : '進行中'}</span>
        </div>`;
    }).join('');
  }
}

// ==================== INPUT BINDINGS (KEYBOARD + MOBILE SWIPE) ====================
window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') triggerLeftOrRight(-1);
  else if (e.code === 'ArrowRight' || e.code === 'KeyD') triggerLeftOrRight(1);
  else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') triggerJump();
  else if (e.code === 'ArrowDown' || e.code === 'KeyS') triggerSlide();
  else if (e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') activateWingsShield();
  else if (e.code === 'KeyP' || e.code === 'Escape') {
    if (!storeOverlay.classList.contains('hidden')) storeOverlay.classList.add('hidden');
    else togglePause();
  } else if (e.code === 'KeyR' && state.phase !== 'title') startRun();
  else if (e.code === 'KeyM') $('btn-mute').click();
});

// Touch Swipe Gestures on 3D Canvas (authentic mobile Temple Run feel!)
let touchStart = null;
canvas.addEventListener('touchstart', (e) => {
  if (e.touches.length === 1) {
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }
}, { passive: true });
canvas.addEventListener('touchend', (e) => {
  if (!touchStart || !e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX - touchStart.x;
  const dy = e.changedTouches[0].clientY - touchStart.y;
  touchStart = null;
  if (Math.hypot(dx, dy) < 26) return;
  if (Math.abs(dx) > Math.abs(dy)) triggerLeftOrRight(dx > 0 ? 1 : -1);
  else if (dy < 0) triggerJump();
  else triggerSlide();
}, { passive: true });

// UI Buttons
$('btn-play').onclick = startRun;
$('btn-store-title').onclick = () => openStore('upgrades');
$('btn-runners-title').onclick = () => openStore('runners');
$('btn-missions-title').onclick = () => openStore('missions');
$('btn-store-close').onclick = () => storeOverlay.classList.add('hidden');
document.querySelectorAll('.store-tab').forEach((b) => {
  b.onclick = () => { storeTab = b.dataset.tab; renderStore(); };
});
$('btn-pause').onclick = togglePause;
$('btn-resume').onclick = togglePause;
$('btn-pause-restart').onclick = startRun;
$('btn-pause-home').onclick = initTitleScene;
$('btn-go-retry').onclick = startRun;
$('btn-go-store').onclick = () => openStore('upgrades');
$('btn-go-home').onclick = initTitleScene;
$('coin-meter-btn').onclick = activateWingsShield;
$('btn-mute').onclick = () => {
  audio.unlock();
  const muted = audio.toggleMute();
  $('btn-mute').textContent = muted ? '🔇 靜音' : '🔊 音效';
  if (!muted && state.phase === 'playing') audio.startBgm();
};

// Mobile Quick Controls
$('m-left').onclick = () => triggerLeftOrRight(-1);
$('m-right').onclick = () => triggerLeftOrRight(1);
$('m-jump').onclick = triggerJump;
$('m-slide').onclick = triggerSlide;

window.addEventListener('resize', () => world.resize());

// Read-only state inspector for QA diagnostics
window.__TR_DEBUG = {
  getState: () => ({
    phase: state.phase,
    distance: Math.round(state.distance),
    score: Math.round(state.score),
    runCoins: state.runCoins,
    totalCoins: save.coins,
    dir: state.dir,
    lane: state.targetLane,
    grounded: state.grounded,
    slideTimer: Number(state.slideTimer.toFixed(2)),
    turns: state.turns,
    nextTurn: findUpcomingTurn()?.seg?.kind || null,
    distToTurn: findUpcomingTurn() ? Number(findUpcomingTurn().distToStart.toFixed(1)) : null,
    zone: lastZoneId,
  }),
};

// Boot & 60fps Main Loop
initTitleScene();
let lastTs = performance.now();
function loop(now) {
  const dt = Math.min(0.04, Math.max(0, (now - lastTs) / 1000));
  lastTs = now;
  stepGameplay(dt);
  world.updateVisuals(dt, state, track);
  world.render();
  syncHud();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
