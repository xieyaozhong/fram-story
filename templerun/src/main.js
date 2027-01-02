// TEMPLE RUN (神廟逃亡) — wires the rules (game.js) to the stage (world3d.js), the sound and the screen.

import {
  RUNNERS, UPGRADES, MISSIONS, ZONES,
  loadSave, persistSave, getMultiplier, getRunnerById,
} from './data.js?v=tr9';
import { RunnerGame } from './game.js?v=tr9';
import { TempleWorld3D } from './world3d.js?v=tr9';
import { TempleAudio } from './audio.js?v=tr9';
import { Tilt } from './tilt.js?v=tr9';

const $ = (id) => document.getElementById(id);
const el = Object.fromEntries([
  'app', 'stage', 'tr-canvas', 'hud-layer', 'vignette', 'hud-score', 'hud-mult', 'hud-dist', 'hud-coins',
  'coin-meter-btn', 'coin-meter-fill', 'turn-prompt', 'zone-toast', 'coach', 'countdown', 'pads', 'power-bar', 'tilt-dot', 'tilt-note',
  'title-overlay', 'pause-overlay', 'gameover-overlay', 'store-overlay', 'settings-overlay', 'store-body', 'btn-play', 'play-label', 'play-fill',
].map((id) => [id.replace(/-(\w)/g, (_, c) => c.toUpperCase()), $(id)]));

const save = loadSave();
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)');
const touchFirst = () => !mouse.matches;

const audio = new TempleAudio(save.settings);
const game = new RunnerGame({ save, emit: (type, data) => on[type]?.(data) });
const tilt = new Tilt();
tilt.listen();
// Leaning the phone steers on phones and tablets whose sensors we may read, unless it is switched off in the settings.
const tiltWanted = () => save.settings.tilt && touchFirst();
const tilting = () => tiltWanted() && tilt.live;

let world = null;
let ready = false;
let counting = 0;     // seconds left of the 3-2-1 after a pause
let overShown = 0;    // when the summary appeared
let runToken = 0;

// ---------------------------------------------------------------- start-up

try {
  world = new TempleWorld3D(el.trCanvas, { calm, skin: save.selectedRunner, onProgress: (k) => { el.playFill.style.transform = `scaleX(${k})`; if (!ready) el.playLabel.textContent = `載入中 ${Math.round(k * 100)}%`; } });
  applyQuality();
  world.ready.then(() => {
    game.prepare(); // draw the opening once behind the title, so the first real frame has nothing left to set up
    world.begin(game);
    world.update(1 / 60, game);
    world.render();
    ready = true;
    el.btnPlay.disabled = false;
    el.playLabel.textContent = '🏃 奪像逃亡 PLAY';
  });
} catch (err) {
  console.error(err);
  el.playLabel.textContent = '這個瀏覽器無法顯示 3D 畫面';
}

// The same links as the top bar, for screens where the bar has no room for them.
$('portal-row').append(...[...document.querySelectorAll('.portal-nav .p-pill')].map((a) => a.cloneNode(true)));

// ---------------------------------------------------------------- small helpers

const shown = new Map();
function text(node, value) { // touch the page only when something really changed
  if (shown.get(node) === value) return;
  shown.set(node, value);
  node.textContent = value;
}
const toggle = (node, cls, on_) => { if (node.classList.contains(cls) !== on_) node.classList.toggle(cls, on_); };
const open = (node) => node.classList.remove('hidden');
const close = (node) => node.classList.add('hidden');
const isOpen = (node) => !node.classList.contains('hidden');
const num = (v) => Math.floor(v).toLocaleString('en-US');

let toastLeft = 0;
function toast(message, cls = '', seconds = 2.2) {
  el.zoneToast.textContent = message;
  el.zoneToast.className = `zone-toast show ${cls}`;
  toastLeft = seconds;
}

function buzz(pattern) {
  if (save.settings.haptics && navigator.vibrate) { try { navigator.vibrate(pattern); } catch { /* not allowed yet */ } }
}

const at = (x, y, z, o) => world.fx.burst(x - world.scenery.ox, y, z - world.scenery.oz, o);
const here = (y, o) => at(game.state.wx, y, game.state.wz, o);

// ---------------------------------------------------------------- what the game tells us

const SKILL_OF = { jump: 'jump', gap: 'jump', slide: 'slide', pillar: 'dodge', narrow: 'dodge', turn: 'turn' };
const COIN_COLOR = { 1: 0xffd24a, 2: 0xff5a5a, 3: 0x5ad0ff };

const on = {
  jump() { audio.sfx('jump'); here(0.1, { color: 0xcdb58c, count: 6, speed: 2.4, up: 1.2, size: 0.34, grow: 1.4, life: 0.5, gravity: 1, glow: 0, alpha: 0.4 }); },
  land() { audio.sfx('land'); here(0.1, { color: 0xcdb58c, count: 8, speed: 3.2, up: 1, size: 0.38, grow: 1.5, life: 0.5, gravity: 1, glow: 0, alpha: 0.42 }); },
  slide() { audio.sfx('slide'); },
  lane() { audio.sfx('lane'); },
  step(surface) { audio.sfx('step', surface); },
  turn() {
    audio.sfx('turn');
    here(0.1, { color: 0xcdb58c, count: 9, speed: 3.6, up: 1.1, size: 0.4, grow: 1.4, life: 0.5, gravity: 1, glow: 0, alpha: 0.42 });
    buzz(12);
  },
  coin(c) {
    audio.sfx('coin', c.tier);
    at(c.wx, c.y, c.wz, { color: COIN_COLOR[c.tier], count: 6, speed: 2.6, up: 2.2, size: 0.17, life: 0.4, gravity: 5 });
    const chip = el.hudCoins.parentElement;
    chip.classList.remove('bump');
    void chip.offsetWidth;
    chip.classList.add('bump');
  },
  shieldReady() { audio.sfx('ready'); toast(touchFirst() ? '護盾已充滿：點兩下畫面就能開啟' : '護盾已充滿：按 E 開啟', 'is-power', 3); },
  shieldUse() { audio.sfx('powerup'); here(1.2, { color: 0x52ecff, count: 22, speed: 5, up: 3, size: 0.26, life: 0.6, gravity: 2 }); toast('無敵護盾啟動', 'is-power'); },
  shieldTurn() { toast('護盾幫你轉了彎', 'is-power'); },
  shieldHop() { here(0.3, { color: 0x52ecff, count: 14, speed: 4, up: 2, size: 0.24 }); },
  smash(o) {
    audio.sfx('smash');
    here(1, { color: 0xffc456, count: 16, speed: 7, up: 4, size: 0.24, life: 0.5 });
    here(1, { color: o.type === 'root' ? 0x6b5236 : 0x8d8470, count: 14, speed: 6, up: 5, size: 0.3, life: 0.8, gravity: 14, glow: 0, alpha: 0.95 });
  },
  powerup({ type, amount }) {
    audio.sfx(type === 'boost' ? 'boost' : (type === 'megacoin' ? 'buy' : 'powerup'));
    here(1.3, { color: { magnet: 0xff6a5a, shield: 0x52ecff, boost: 0xffd23c, megacoin: 0xffd24a }[type], count: 24, speed: 5.5, up: 3.5, size: 0.27, life: 0.65, gravity: 4 });
    toast({
      magnet: '磁鐵啟動：附近的金幣都會飛過來',
      shield: '護盾啟動：陷阱傷不了你',
      boost: '極速衝刺：自動轉彎，撞碎一切',
      megacoin: `巨型金幣：+${amount} 枚`,
    }[type], type === 'shield' ? 'is-power' : 'is-gold');
    buzz(20);
  },
  stumble() { audio.sfx('stumble'); buzz([40, 40, 40]); toast('絆到了！再失誤一次就會被抓住', 'is-danger'); here(0.6, { color: 0x7a5f40, count: 14, speed: 4, up: 3, size: 0.28, life: 0.6, glow: 0, alpha: 0.85 }); },
  zone(z) { audio.zone = z.id; world.setZone(z); toast(`進入 ${z.name}`); },
  mission(m) { audio.sfx('buy'); persistSave(save); toast(`任務達成「${m.title}」：倍率 +1、金幣 +${m.reward}`, 'is-gold', 3); },
  die(r) { persistSave(save); endRun(r); },
};

// ---------------------------------------------------------------- run control

// On an iPhone the player decides whether a page may feel the phone move, and is only asked right after a tap: so the
// first PLAY brings up that question, and the run starts once it has been answered. Some browsers inside other apps
// never answer: a second tap then starts without tilting, and the question is not put again.
let asking = false;
let unanswered = false;
let teaching = false; // this run opened with the stretch for trying to lean the phone
function play(event) {
  if (!ready) return;
  if (asking) unanswered = true;
  if (unanswered || !tiltWanted() || tilt.status !== 'ask') { asking = false; startRun(event); return; }
  asking = true;
  audio.unlock();
  const token = runToken;
  tilt.ask().then(() => {
    asking = false;
    if (token !== runToken) return;
    startRun(null, tilt.answer === 'granted');
    if (tilt.status === 'blocked') toast('沒有開啟傾斜操控，用滑動也能玩', '', 3);
  });
}

function startRun(event, allowed = false) { // `allowed`: the phone may be felt as of this moment, its first report is on the way
  if (!ready) return;
  const again = game.state.phase !== 'title';
  breakOff();
  runToken++;
  audio.unlock();
  event?.currentTarget?.blur?.();
  document.activeElement?.blur?.();
  for (const o of [el.titleOverlay, el.pauseOverlay, el.gameoverOverlay, el.storeOverlay, el.settingsOverlay]) close(o);
  open(el.hudLayer);
  el.app.classList.add('in-run');
  applyQuality();
  world.resize();
  // the first few runs open with a quiet stretch for trying it out, until the phone has been leaned once
  teaching = tiltWanted() && (tilt.live || allowed) && !save.learn.tilt && save.tiltLessons < 3;
  if (teaching) save.tiltLessons++;
  game.start(teaching);
  tilt.centre();
  world.begin(game, again);
  counting = 0;
  el.countdown.classList.remove('on');
  audio.zone = 'temple';
  audio.stopBgm(0.01);
  audio.sfx('idol');
  audio.setSpeed(game.state.speed);
  audio.startBgm();
  if (teaching) el.zoneToast.classList.remove('show'); else toast('奪取詛咒金像！快逃出古神廟！', 'is-gold'); // one thing at a time
  swipes = 0;
  refreshPads();
  paintHud(true);
}

// Leaving a paused run keeps what was collected in it.
function breakOff() {
  if (game.state.phase !== 'paused') return;
  game.settle();
  persistSave(save);
}

function goHome() {
  breakOff();
  runToken++;
  game.state.phase = 'title';
  audio.stopBgm();
  for (const o of [el.pauseOverlay, el.gameoverOverlay, el.storeOverlay, el.settingsOverlay, el.hudLayer]) close(o);
  el.vignette.classList.remove('on');
  el.app.classList.remove('in-run');
  open(el.titleOverlay);
  paintTitle();
}

function pause(note) {
  if (game.state.phase !== 'playing') return;
  game.state.phase = 'paused';
  counting = 0;
  el.countdown.classList.remove('on');
  audio.stopBgm(0.03);
  $('pause-note').textContent = note || '惡魔猴群正在暗處虎視眈眈…';
  open(el.pauseOverlay);
}

// Back into the run with a short count, so nobody is thrown straight at a wall.
function resume() {
  if (game.state.phase !== 'paused') return;
  audio.unlock();
  document.activeElement?.blur?.();
  close(el.pauseOverlay);
  close(el.settingsOverlay);
  counting = 2.1;
  tilt.centre(2); // the phone may have been put down in between: however it is held now is straight ahead
  game.state.phase = 'playing';
  paintHud(true);
}

function endRun(r) {
  const token = runToken;
  counting = 0;
  audio.stopBgm(0.08);
  audio.sfx(r.kind === 'fall' ? 'fall' : 'crash');
  if (r.kind !== 'fall') setTimeout(() => audio.sfx('pack'), 420);
  buzz([70, 50, 120]);
  here(0.9, { color: 0xffa04a, count: 18, speed: 6, up: 4, size: 0.26, life: 0.6 });
  here(0.3, { color: 0xbfa67c, count: 14, speed: 4, up: 2, size: 0.55, grow: 1.6, life: 0.8, gravity: 1, glow: 0, alpha: 0.45 });
  el.vignette.classList.remove('on');
  setTimeout(() => {
    if (token !== runToken || game.state.phase !== 'dead') return;
    paintSummary(r);
    close(el.hudLayer);
    open(el.gameoverOverlay);
    overShown = performance.now();
  }, r.kind === 'fall' ? 1250 : 1150);
}

// ---------------------------------------------------------------- in-run display

const pills = Object.fromEntries([...el.powerBar.children].map((n) => [n.dataset.p, { node: n, bar: n.querySelector('i'), max: 1 }]));
let hudClock = 0;

function pill(name, left) {
  const p = pills[name];
  const show = left > 0.05;
  toggle(p.node, 'on', show);
  if (!show) { p.max = 0; return; }
  p.max = Math.max(p.max, left);
  p.bar.style.transform = `scaleX(${(left / p.max).toFixed(3)})`;
}

function paintHud(force = false, dt = 0) {
  const s = game.state;
  hudClock += dt;
  if (toastLeft > 0) { toastLeft -= dt; if (toastLeft <= 0) el.zoneToast.classList.remove('show'); }
  if (!force && hudClock < 1 / 20) return; // twenty times a second is plenty for numbers
  hudClock = 0;
  text(el.hudScore, num(s.score));
  text(el.hudMult, `×${getMultiplier(save)}`);
  text(el.hudDist, `${num(s.distance)} m`);
  text(el.hudCoins, num(s.runCoins));
  const fill = `scaleY(${(s.coinMeter / 100).toFixed(2)})`;
  if (shown.get(el.coinMeterFill) !== fill) { shown.set(el.coinMeterFill, fill); el.coinMeterFill.style.transform = fill; }
  toggle(el.coinMeterBtn, 'is-ready', s.shieldReady);
  pill('boost', s.boostTimer);
  pill('magnet', s.magnetTimer);
  pill('shield', s.boostTimer > 0 ? 0 : s.shieldTimer);
  pill('danger', s.danger);
  toggle(el.vignette, 'on', s.danger > 0 && s.phase === 'playing');
  paintCues(s);
}

// What to do next: a big coach mark the first couple of times, then only the corner sign.
function paintCues(s) {
  const e = s.phase === 'playing' && s.boostTimer <= 0 && !counting ? game.nextEvent() : null;
  let cue = '';
  if (e && e.time > 0.02 && e.time < 1.15) {
    const skill = SKILL_OF[e.mode];
    if (save.learn[skill] < 2) cue = coachFor(e, s);
  }
  if (!cue && teaching && s.phase === 'playing' && !counting && game.tilt !== null && !save.learn.tilt && s.runTime > 0.9 && s.distance < 72) cue = 'lean';
  const touch = touchFirst();
  if (cue) {
    const c = COACH[cue];
    if (c.lean) el.coach.dataset.lean = c.lean; else delete el.coach.dataset.lean;
    el.coach.style.setProperty('--a', `${c.angle}deg`);
    text(el.coach.children[1], touch ? c.touch : c.keys);
    text(el.coach.children[2], c.why);
  }
  toggle(el.coach, 'show', !!cue);

  const up = s.phase === 'playing' ? game.nextTurn() : null;
  const near = up && up.dist < Math.max(24, s.speed * 1.1);
  if (near) {
    const a = up.seg.allowedTurns;
    const side = a.length > 1 ? (s.turnBuffer ? (s.turnBuffer < 0 ? 'left' : 'right') : 'both') : (a[0] < 0 ? 'left' : 'right');
    toggle(el.turnPrompt, 'left', side === 'left');
    toggle(el.turnPrompt, 'right', side === 'right');
    toggle(el.turnPrompt, 'both', side === 'both');
    text(el.turnPrompt.children[2], side === 'both' ? '左右皆可' : (side === 'left' ? '左轉' : '右轉'));
  }
  toggle(el.turnPrompt, 'called', !!s.turnBuffer);
  toggle(el.turnPrompt, 'show', !!near && !cue);
}

const COACH = {
  jump:  { angle: -45, touch: '往上滑', keys: '按 ↑ 或空白鍵', why: '跳過去' },
  slide: { angle: 135, touch: '往下滑', keys: '按 ↓', why: '從底下滑過去' },
  left:  { angle: -135, touch: '往左滑', keys: '按 ←', why: '換到左邊的跑道' },
  right: { angle: 45, touch: '往右滑', keys: '按 →', why: '換到右邊的跑道' },
  turnL: { angle: -135, touch: '往左滑', keys: '按 ←', why: '在轉角左轉' },
  turnR: { angle: 45, touch: '往右滑', keys: '按 →', why: '在轉角右轉' },
  lean:  { lean: 'both', touch: '左右傾斜手機', why: '角色就往那邊靠' },
  leanL: { lean: 'left', touch: '手機往左傾', why: '靠到左邊躲開' },
  leanR: { lean: 'right', touch: '手機往右傾', why: '靠到右邊躲開' },
};

function coachFor(e, s) {
  const o = e.obstacle;
  if (e.mode === 'turn') return s.turnBuffer || e.time > 0.75 ? '' : (e.seg.allowedTurns[0] < 0 ? 'turnL' : 'turnR');
  if (e.mode === 'slide') return s.slideTimer > 0 ? '' : 'slide';
  if (e.mode === 'pillar' || e.mode === 'narrow') {
    if (game.clears(o)) return '';
    const right = e.mode === 'narrow' ? o.safeSide > 0 : o.laneIdx === 0 || (o.laneIdx === 1 && s.targetLat > -0.2);
    if (game.tilt !== null && s.byTilt) return right ? 'leanR' : 'leanL';
    return right ? 'right' : 'left';
  }
  return s.grounded ? 'jump' : '';
}

// ---------------------------------------------------------------- title, summary

function paintTitle() {
  $('ts-best').textContent = num(save.bestScore);
  $('ts-dist').textContent = `${num(save.bestDist)} m`;
  $('ts-coins').textContent = num(save.coins);
  $('ts-mult').textContent = `×${getMultiplier(save)}`;
  $('ts-runner').textContent = getRunnerById(save.selectedRunner).name;
}

const PROGRESS = { dist: 'distance', coins: 'coins', turns: 'turns', score: 'score', power: 'powerups' };
const UNIT = { dist: ' m', coins: ' 枚', turns: ' 次', score: ' 分', power: ' 個' };

function missionGoal(m) {
  const [kind, raw] = m.id.split('_');
  const goal = parseFloat(raw) * (raw.endsWith('k') ? 1000 : 1);
  return { kind, goal };
}

function paintSummary(r) {
  $('go-reason').textContent = r.reason;
  $('go-score').textContent = num(r.score);
  const gap = r.prevBest - r.score;
  $('go-best').textContent = r.isNewBest ? (r.prevBest ? `新紀錄！比之前多 ${num(-gap)} 分` : '留下你的第一筆紀錄') : `離最高分還差 ${num(gap)} 分`;
  $('go-score').parentElement.classList.toggle('is-best', r.isNewBest);
  $('go-dist').textContent = `${num(r.dist)} m`;
  $('go-coins').textContent = `+${num(r.coins)}`;
  $('go-bank').textContent = num(save.coins);

  const box = $('go-missions');
  const done = game.state.completedThisRun;
  let html = done.length ? `<p class="done">本場達成：${done.join('、')}</p>` : '';
  // the unfinished mission this run came closest to
  const stats = game.runStats();
  const best = MISSIONS.filter((m) => !save.completedMissions.includes(m.id))
    .map((m) => { const g = missionGoal(m); const v = stats[PROGRESS[g.kind]] || 0; return { m, g, v, k: Math.min(1, v / g.goal) }; })
    .sort((a, b) => b.k - a.k)[0];
  if (best) {
    html += `<div class="goal"><span>下一個任務「${best.m.title}」${num(best.v)} / ${num(best.g.goal)}${UNIT[best.g.kind]}</span><div class="goal-bar"><i style="width:${(best.k * 100).toFixed(1)}%"></i></div></div>`;
  }
  box.innerHTML = html;
  const affordable = UPGRADES.some((u) => { const lv = save.upgrades[u.id] || 0; return lv < u.maxLv && save.coins >= u.costs[lv]; });
  $('go-store-dot').classList.toggle('hidden', !affordable);
}

// ---------------------------------------------------------------- store

let storeTab = 'upgrades';
const COIN = '<img class="hud-coin-img" src="./assets/coin_gold.webp?v=tr7" alt="" />';

function openStore(tab = 'upgrades') {
  storeTab = tab;
  paintStore();
  el.storeBody.scrollTop = 0;
  open(el.storeOverlay);
}

const card = ({ cls = '', icon, iconStyle = '', title, small, desc, extra = '', side }) => `
  <div class="store-card ${cls}">
    <div class="sc-icon" style="${iconStyle}">${icon}</div>
    <div class="sc-info"><div class="sc-title">${title}<small>${small}</small></div><div class="sc-desc">${desc}</div>${extra}</div>
    ${side}
  </div>`;

function paintStore() {
  $('store-coins').textContent = num(save.coins);
  for (const b of document.querySelectorAll('.store-tab')) b.classList.toggle('active', b.dataset.tab === storeTab);
  if (storeTab === 'upgrades') {
    el.storeBody.innerHTML = UPGRADES.map((u) => {
      const lv = save.upgrades[u.id] || 0;
      const max = lv >= u.maxLv;
      const next = max ? '' : ` → ${u.statLabel(lv + 1)}`;
      return card({
        icon: u.icon, title: u.name, small: `${u.statLabel(lv)}${next}`, desc: u.desc,
        extra: `<div class="u-pips" role="img" aria-label="等級 ${lv} / ${u.maxLv}">${Array.from({ length: u.maxLv }, (_, i) => `<span class="u-pip${i < lv ? ' on' : ''}"></span>`).join('')}</div>`,
        side: `<button type="button" class="sc-btn" data-up="${u.id}" ${max || save.coins < u.costs[lv] ? 'disabled' : ''}>${max ? '已滿級' : `${COIN}${u.costs[lv]}`}</button>`,
      });
    }).join('');
  } else if (storeTab === 'runners') {
    el.storeBody.innerHTML = RUNNERS.map((r) => {
      const owned = save.unlockedRunners.includes(r.id);
      const sel = save.selectedRunner === r.id;
      return card({
        cls: sel ? 'is-selected' : '', icon: '🏃', iconStyle: `background:#${r.shirt.toString(16).padStart(6, '0')}`, title: r.name, small: r.en, desc: r.desc,
        side: `<button type="button" class="sc-btn" data-runner="${r.id}" ${sel || (!owned && save.coins < r.cost) ? 'disabled' : ''}>${sel ? '使用中' : (owned ? '換上' : `${COIN}${r.cost}`)}</button>`,
      });
    }).join('');
  } else {
    el.storeBody.innerHTML = MISSIONS.map((m) => {
      const done = save.completedMissions.includes(m.id);
      return card({
        cls: done ? 'is-selected' : '', icon: done ? '🏆' : '📜', title: m.title, small: `倍率 +1、金幣 +${m.reward}`, desc: m.desc,
        side: `<span class="mission-tag${done ? ' done' : ''}">${done ? '已完成' : '進行中'}</span>`,
      });
    }).join('');
  }
}

el.storeBody.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  if (b.dataset.up) {
    const u = UPGRADES.find((x) => x.id === b.dataset.up);
    const lv = save.upgrades[u.id] || 0;
    if (lv >= u.maxLv || save.coins < u.costs[lv]) return;
    save.coins -= u.costs[lv];
    save.upgrades[u.id] = lv + 1;
    audio.unlock();
    audio.sfx('buy');
  } else if (b.dataset.runner) {
    const r = getRunnerById(b.dataset.runner);
    if (!save.unlockedRunners.includes(r.id)) {
      if (save.coins < r.cost) return;
      save.coins -= r.cost;
      save.unlockedRunners.push(r.id);
      audio.unlock();
      audio.sfx('buy');
    }
    save.selectedRunner = r.id;
    world?.setRunnerSkin(r.id).then(() => { world.dirty = true; });
  }
  persistSave(save);
  paintStore();
  paintTitle();
  if (isOpen(el.gameoverOverlay)) $('go-bank').textContent = num(save.coins);
});

// ---------------------------------------------------------------- settings

function paintSettings() {
  for (const seg of document.querySelectorAll('.seg')) {
    const v = String(save.settings[seg.dataset.set]);
    for (const b of seg.children) { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', b.dataset.v === v); }
  }
  $('btn-mute').innerHTML = save.settings.music || save.settings.sfx ? '🔊<span class="bar-word"> 聲音</span>' : '🔇<span class="bar-word"> 靜音</span>';
}

// Says in the title card and in the settings what leaning the phone does, or why it does nothing.
const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let tiltShown = '';
function paintTilt() {
  const now = `${tilt.status} ${tiltWanted()}`;
  if (now === tiltShown) return;
  tiltShown = now;
  el.app.classList.toggle('tilt-on', tiltWanted() && (tilt.status === 'on' || tilt.status === 'ask'));
  el.app.classList.toggle('tilt-ask', tiltWanted() && tilt.status === 'ask');
  el.tiltNote.textContent = {
    on: '左右傾斜手機，角色就往那邊靠',
    ask: '手機跳出詢問時，請選「允許」',
    blocked: ios ? '手機沒有允許動作感測。把瀏覽器整個關掉再打開這一頁，就會再問一次' : '瀏覽器封鎖了動作感測。點網址列左邊的圖示，到「權限」改成允許，再重新整理',
    none: '這台裝置沒有傳來傾斜的角度，請用滑動操控',
  }[tilt.status];
}

function applySettings() {
  audio.setMusic(save.settings.music);
  audio.setSound(save.settings.sfx);
  tilt.sensitivity = save.settings.tiltSense;
  refreshPads();
  paintTilt();
  persistSave(save);
  paintSettings();
}

function applyQuality() {
  if (!world) return;
  const q = save.settings.quality;
  world.setLevel(q === 'high' ? 0 : (q === 'low' ? 3 : save.autoLevel || 0));
}

el.settingsOverlay.addEventListener('click', (e) => {
  const b = e.target.closest('.seg button');
  if (!b) return;
  const key = b.parentElement.dataset.set;
  save.settings[key] = b.dataset.v === 'true' ? true : (b.dataset.v === 'false' ? false : b.dataset.v);
  if (key === 'quality') { if (b.dataset.v === 'auto') save.autoLevel = 0; applyQuality(); world.render(); }
  if (key === 'tilt' && save.settings.tilt && tilt.status === 'ask') tilt.ask();
  audio.unlock();
  applySettings();
  audio.sfx('call');
});
if (!navigator.vibrate) $('set-haptics').remove();

const openSettings = () => { paintSettings(); tilt.centre(0.3); open(el.settingsOverlay); };

function toggleMute() {
  const on_ = !(save.settings.music || save.settings.sfx);
  save.settings.music = save.settings.sfx = on_;
  audio.unlock();
  applySettings();
}

// ---------------------------------------------------------------- input

let swipes = 0;       // swipes this run
let padTaps = 0;
let lastTap = 0;

const ACT = {
  left: () => steer(-1),
  right: () => steer(1),
  jump: () => game.jump(),
  slide: () => game.slide(),
};

function steer(side) {
  const what = game.steer(side);
  if (what === 'turn') { audio.sfx('call'); buzz(8); }
}

function act(name) {
  if (counting > 0) return;
  ACT[name]();
}

// Players who swipe do not need the pads: in "auto" they fade away after a few swipes.
function refreshPads() {
  const mode = save.settings.pads;
  const faded = touchFirst() && (mode === 'hide' || (mode === 'auto' && (save.swiper || 0) >= 6));
  el.pads.classList.toggle('faded', faded);
}

const fingers = new Map();
const SWIPE = 22; // px of travel that count as a swipe; acted on at once, without waiting for the finger to lift

el.stage.addEventListener('pointerdown', (e) => {
  if (game.state.phase !== 'playing' || e.button > 0) return;
  const pad = e.target.closest?.('.mc-btn');
  if (!pad && e.target.closest?.('button, .overlay')) return;
  const f = { x: e.clientX, y: e.clientY, t: performance.now(), last: '', pad: null };
  fingers.set(e.pointerId, f);
  if (!pad) return;
  // A thumb resting on the pads may be starting a swipe: habitual swipers get the swipe, everyone else an instant press.
  if (swipes > 2 && padTaps === 0) { f.pad = pad; return; }
  press(pad);
  f.last = 'pad';
});

function press(pad) {
  padTaps++;
  pad.classList.add('down');
  setTimeout(() => pad.classList.remove('down'), 110);
  act(pad.dataset.act);
}

el.stage.addEventListener('pointermove', (e) => {
  const f = fingers.get(e.pointerId);
  if (!f || f.last === 'pad') return;
  const dx = e.clientX - f.x, dy = e.clientY - f.y;
  const ax = Math.abs(dx), ay = Math.abs(dy);
  if (Math.max(ax, ay) < SWIPE) return;
  const dir = ax > ay ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'slide' : 'jump');
  f.x = e.clientX;
  f.y = e.clientY;
  if (dir === f.last) return;                                   // one long stroke is one move
  if (f.last && Math.max(ax, ay) < Math.min(ax, ay) * 1.6) return; // a curved stroke is not a second move
  f.last = dir;
  f.pad = null;
  swipes++;
  if (swipes <= 6 && (save.swiper || 0) < 6) { save.swiper = (save.swiper || 0) + 1; refreshPads(); }
  act(dir);
}, { passive: true });

function lift(e) {
  const f = fingers.get(e.pointerId);
  if (!f) return;
  fingers.delete(e.pointerId);
  if (e.type === 'pointercancel' || f.last) return;
  const now = performance.now();
  if (now - f.t > 320) return;
  if (f.pad) { press(f.pad); return; }
  if (now - lastTap < 340) { game.useShield(); lastTap = 0; } else lastTap = now; // double tap: shield
}
el.stage.addEventListener('pointerup', lift);
el.stage.addEventListener('pointercancel', lift);
// Keeps the browser from treating a swipe at the screen edge as "go back" while running.
el.stage.addEventListener('touchstart', (e) => {
  if (game.state.phase === 'playing' && !e.target.closest('button')) e.preventDefault();
}, { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => { if (game.state.phase === 'playing') e.preventDefault(); });

const KEYS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', ArrowDown: 'slide', KeyS: 'slide',
};

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const phase = game.state.phase;
  const inRun = phase === 'playing';
  const move = KEYS[e.code];
  if (move && inRun) {
    e.preventDefault();
    if (!e.repeat) act(move);
    return;
  }
  if (e.repeat) return;
  const sheet = [el.settingsOverlay, el.storeOverlay].find(isOpen);
  if (e.code === 'Escape' && sheet) { close(sheet); return; }
  if (e.code === 'KeyM') { toggleMute(); return; }
  if (sheet) return;
  if (e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') game.useShield();
  else if (e.code === 'KeyP' || e.code === 'Escape') { if (inRun) pause(); else resume(); }
  else if (e.code === 'KeyR' && phase !== 'title' && !(phase === 'dead' && !isOpen(el.gameoverOverlay))) startRun();
  else if ((e.code === 'Enter' || e.code === 'Space') && document.activeElement === document.body) {
    e.preventDefault();
    if (phase === 'title') startRun();
    else if (phase === 'paused') resume();
    else if (phase === 'dead' && isOpen(el.gameoverOverlay) && performance.now() - overShown > 450) startRun();
  }
});

el.btnPlay.onclick = play;
$('btn-store-title').onclick = () => openStore('upgrades');
$('btn-runners-title').onclick = () => openStore('runners');
$('btn-missions-title').onclick = () => openStore('missions');
$('btn-store-close').onclick = () => close(el.storeOverlay);
for (const b of document.querySelectorAll('.store-tab')) b.onclick = () => { storeTab = b.dataset.tab; paintStore(); el.storeBody.scrollTop = 0; };
$('btn-pause').onclick = () => pause();
$('btn-resume').onclick = resume;
$('btn-pause-restart').onclick = play;
$('btn-pause-settings').onclick = openSettings;
$('btn-pause-home').onclick = goHome;
$('btn-go-retry').onclick = play;
$('btn-go-store').onclick = () => openStore('upgrades');
$('btn-go-home').onclick = goHome;
$('btn-mute').onclick = toggleMute;
$('btn-settings').onclick = () => { if (game.state.phase === 'playing') pause(); openSettings(); };
$('btn-settings-close').onclick = () => close(el.settingsOverlay);
el.coinMeterBtn.onclick = () => game.useShield();
for (const o of [el.storeOverlay, el.settingsOverlay]) o.addEventListener('click', (e) => { if (e.target === o) close(o); });

// Leaving the page pauses the run and silences it; coming back never drops you into a moving game.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { pause('已自動暫停，準備好再繼續'); audio.suspend(); } else if (audio.ctx) audio.unlock();
});
window.addEventListener('blur', () => pause('已自動暫停，準備好再繼續'));
window.addEventListener('pagehide', () => { pause(); audio.suspend(); });
if (world) new ResizeObserver(() => { world.resize(); world.render(); }).observe(el.stage);

// ---------------------------------------------------------------- keeping the picture smooth

const pace = { sum: 0, n: 0, slow: 0, before: 0, capped: false };
function watchPace(dt) {
  if (save.settings.quality !== 'auto' || pace.capped || dt > 0.25) return;
  pace.sum += dt;
  if (++pace.n < 75) return;
  const avg = pace.sum / pace.n;
  pace.sum = pace.n = 0;
  if (pace.before) { // the stretch right after drawing less: did it help?
    if (avg > pace.before * 0.94) { // no: the phone itself holds the rate down (battery saver), so give the quality back
      pace.capped = true;
      setAutoLevel(world.level - 1);
    }
    pace.before = 0;
    return;
  }
  pace.slow = avg > 1 / 50 ? pace.slow + 1 : 0;
  if (pace.slow < 2 || world.lowestLevel) return; // two slow stretches in a row: draw a little less
  pace.slow = 0;
  pace.before = avg;
  setAutoLevel(world.level + 1);
}

function setAutoLevel(level) {
  save.autoLevel = level;
  world.setLevel(level, { shadows: false });
  persistSave(save);
}

// ---------------------------------------------------------------- main loop

let last = performance.now();
let dustClock = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const raw = Math.max(0, (now - last) / 1000);
  last = now;
  if (!world || document.hidden) return;
  const s = game.state;
  const dt = Math.min(0.1, raw);

  const trying = isOpen(el.settingsOverlay);
  if (s.phase === 'playing' || trying) tilt.update(dt, trying || s.leans > 0); else tilt.rest(dt);
  game.tilt = tilting() ? tilt.x : null;
  if (trying) el.tiltDot.style.setProperty('--x', tilt.x.toFixed(3));
  paintTilt();

  if (s.phase === 'playing' && counting > 0) {
    const before = Math.ceil(counting / 0.7);
    counting -= dt;
    const left = Math.ceil(counting / 0.7);
    if (left !== before || !el.countdown.classList.contains('on')) audio.sfx('tick', left <= 0);
    text(el.countdown, String(Math.max(1, left)));
    toggle(el.countdown, 'on', counting > 0);
    if (counting <= 0) { counting = 0; audio.startBgm(false); }
  } else if (s.phase === 'playing' || (s.phase === 'dead' && s.deathTimer < 4)) {
    // the moment of the fall plays in slow motion
    const scale = s.phase === 'dead' && !calm && s.deathTimer < 0.45 ? 0.45 : 1;
    game.step(dt * scale);
    if (s.phase === 'playing' && s.slideTimer > 0 && s.grounded) {
      dustClock += dt;
      if (dustClock > 0.045) { dustClock = 0; here(0.12, { color: 0xc9b084, count: 2, speed: 1.6, up: 1.3, size: 0.42, grow: 1.6, life: 0.5, gravity: 0.5, glow: 0, alpha: 0.36 }); }
    }
    if (s.boostTimer > 0 && s.phase === 'playing') here(0.9, { color: 0xffb23c, count: 2, speed: 1.2, up: 0.8, size: 0.34, life: 0.35, gravity: 0, spread: 0.7 });
    world.update(dt * scale, game);
    if (s.phase === 'playing') {
      audio.setSpeed(s.speed);
      audio.danger = s.danger > 0 || s.chase > 0;
      audio.boost = s.boostTimer > 0;
      watchPace(raw);
    }
    paintHud(false, dt);
  }
  world.render();
}

paintTitle();
applySettings();
requestAnimationFrame(frame);

// Read-only window for diagnostics
window.__TR_DEBUG = {
  getState: () => {
    const s = game.state;
    const up = game.nextTurn();
    return {
      phase: s.phase, distance: Math.round(s.distance), score: Math.round(s.score), runCoins: s.runCoins, totalCoins: save.coins,
      dir: s.dir, lane: s.targetLane, lat: +s.lat.toFixed(2), grounded: s.grounded, slideTimer: +s.slideTimer.toFixed(2), turns: s.turns,
      nextTurn: up?.seg.kind || null, distToTurn: up ? +up.dist.toFixed(1) : null, zone: game.zoneId, zones: ZONES.length,
      tilt: game.tilt, byTilt: s.byTilt, sensor: tilt.status, quality: world?.level, draws: world?.renderer.info.render.calls, geometries: world?.renderer.info.memory.geometries,
    };
  },
};
