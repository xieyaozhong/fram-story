// 反向小丑牌 — the page: title, floor plan, the fights as they play out, and the sheets in between.
import { SwirlBG } from '../bg.js';
import { AudioEngine } from '../audio.js';
import { CHARACTERS, BOSS_LORE, chapterFor } from '../story.js';
import { paintPlayingCard, paintJokerCard, paintCardBack } from '../art.js';
import { paintCharacter } from '../characters.js';
import '../partners.js';
import { paintBoss } from '../bosses.js';
import { paintEventIcon } from '../cardArt.js';
import { em } from './emblems.js';
import {
  JOKER_MAP, HANDS, SUITS, SUIT_INFO, DECKS, RARITY_INFO, EDITIONS, SEALS, PLANET_MAP, TAROT_MAP, PACK_MAP, VOUCHER_MAP, SPECTRAL_MAP, BOSS_MAP,
} from '../data.js';
import {
  FLOORS, SLOT_NAMES, SLOT_NERVE, FACTIONS, FACTION_OF, MASTERS, MASTER_MAP, VENUE_MAP, TRAP_MAP, TRICK_MAP, RULE_MAP, LURES,
  CHALLENGERS, CHALLENGER_MAP, TRICK_CAP, HOME_BONUS, fromYourSide, SHE,
} from './data.js';
import { ReverseGame, loadMeta, saveMeta, challengerOpen, masterOpen, masterNeeds } from './game.js';
import { loadMeta as loadMainMeta } from '../engine.js';
import { Book } from '../achievements.js';
import { announce, renderAchievements } from '../achievementsView.js';

const $ = (id) => document.getElementById(id);
const main = $('rv-main'), sheet = $('rv-sheet'), sheetCard = $('rv-sheet-card');
const bg = new SwirlBG($('bg-canvas'));
const audio = new AudioEngine();
const OPT_KEY = 'jester_reverse_opts_v1';

let game = null;
const ui = { master: 'house', challenger: 'red', sel: null, speed: 1, paused: false, trick: null, token: 0, busy: false, sheetAct: null };
try { const o = JSON.parse(localStorage.getItem(OPT_KEY) || '{}'); for (const k of ['master', 'challenger', 'speed']) if (o[k]) ui[k] = o[k]; } catch {}
const saveOpts = () => { try { localStorage.setItem(OPT_KEY, JSON.stringify({ master: ui.master, challenger: ui.challenger, speed: ui.speed })); } catch {} };

// ===== Achievements =====
const feats = new Book('rev', { onUnlock: (list, quiet) => announce(list, quiet, { play: () => audio.play('legend'), open: featsSheet }) });
function featOpen(before) {
  const p = game.plan;
  for (const c of p.slots) if (c?.type === 'staff') feats.put('r_staff', c.id);
  if (p.venue) feats.put('r_venues', p.venue.id);
  if (p.trap) {
    feats.put('r_traps', p.trap.id);
    if (game.trapResult?.bit && !TRAP_MAP[p.trap.id].forced) feats.add('r_bait');
    const left = new Set(game.run.jokers.map((j) => j.uid));
    feats.fire('r_trap', { game, lost: before.find((j) => !left.has(j.uid))?.id });
  } else feats.scan();
}
function featSettle(out) {
  const c = game.plan.slots[out.slot];
  let pact = 0;
  if (!out.won) {
    feats.add('r_falls');
    if (c?.type === 'seat') feats.add('r_seat');
    if (c?.type === 'staff') {
      const f = FACTION_OF[c.id];
      pact = game.plan.slots.filter((x) => x?.type === 'staff' && FACTION_OF[x.id] === f).length;
      if (game.plan.venue && VENUE_MAP[game.plan.venue.id].home === f) feats.add('r_home');
      if (game.hot?.[out.slot]) feats.add('r_counter');
    }
  } else if (out.handsLeft === 0) feats.add('r_last');
  feats.fire('r_fight', { game, out, pact });
  if (!out.end) return;
  const won = game.phase === 'won';
  if (won) {
    feats.put('r_beaten', game.challenger); feats.put('r_masters', game.master);
    if (game.rank === 'S') feats.put('r_srank', game.challenger);
  }
  feats.fire('r_end', { game, won });
}
function featsSheet() {
  openSheet(`<h2>成就</h2><div id="rv-feats"></div>${btn('關上', 'close', 'b-dark b-md')}`, null, true);
  renderAchievements($('rv-feats'), { main: new Book('main', { meta: loadMainMeta }), rev: feats }, 'rev');
}

// ===== Small helpers =====
const mark = (x) => em(x.icon, x.color); // a department's or a weakness's emblem, in its own colour
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const foeSays = (s) => String(s).replace(/你/g, '他'); // the engine talks to whoever is climbing; that is not you
const sleep = (ms) => new Promise((r) => setTimeout(r, Math.max(16, ms / ui.speed)));
const frame = () => new Promise((r) => requestAnimationFrame(r));
function fmt(n) {
  n = Math.round(n);
  if (n >= 1e9) return n.toExponential(2).replace('+', '');
  if (n >= 1e7) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  return n.toLocaleString();
}
const deckColor = (id) => (DECKS.find((d) => d.id === id) || DECKS[0]).color;
const foeName = (id) => CHARACTERS[id].name;
const pct = (v) => `${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)}%`;
const HEART = '\u2665\uFE0E';
const hearts = (n, max) => `<span class="rv-hearts" aria-label="膽量 ${n} / ${max}">${HEART.repeat(Math.max(0, n))}${max > n ? `<i>${HEART.repeat(max - n)}</i>` : ''}</span>`;
const pickLine = (a) => a[Math.floor(Math.random() * a.length)];

// The page says 他 for whoever is climbing; for five of them that should be 她. What the staff say
// or do is about somebody else, so aside() keeps their pronouns out of it.
const aside = (s) => String(s).replace(/他/g, '\uE001');
const voice = (s) => (game && SHE.includes(game.challenger) ? String(s).replace(/他/g, '她') : String(s)).replace(/\uE001/g, '他');

// Canvases carry what they show in data-art, so markup can stay plain strings.
const art = (spec, cls = '') => `<canvas ${cls ? `class="${cls}"` : ''} data-art="${spec}" aria-hidden="true"></canvas>`;
function paintArt(root) {
  for (const cv of root.querySelectorAll('canvas[data-art]')) {
    const [kind, id, a, b, c] = cv.dataset.art.split('|');
    if (kind === 'boss') paintBoss(cv, id, false, a === 'avatar' ? 'avatar' : 'full', a === 'card' ? 0.65 : 1, b === 'duel', c || '');
    else if (kind === 'char') paintCharacter(cv, id, b === 'locked', a || 'avatar', b === 'duel');
    else if (kind === 'ev') paintEventIcon(cv, id, 200);
    else if (kind === 'joker') paintJokerCard(cv, JOKER_MAP[id]);
    cv.removeAttribute('data-art');
  }
}
// iOS has a tight budget for canvas memory and is slow to hand it back, so old pictures are emptied first.
function drop(root) { for (const cv of root.querySelectorAll('canvas')) cv.width = 0; }
function put(root, html) { drop(root); root.innerHTML = voice(html); paintArt(root); }

function pop(el, text, cls = 'pop-chip') {
  const layer = $('fx-layer');
  const r = el?.getBoundingClientRect?.();
  if (!r) return;
  const d = document.createElement('div');
  d.className = `pop-tag ${cls}`; d.textContent = text;
  const x = r.left + r.width / 2 + (Math.random() - 0.5) * 14;
  d.style.top = `${r.top + r.height * 0.25}px`; d.style.left = `${x}px`;
  layer.appendChild(d);
  const half = d.offsetWidth / 2 + 6;
  d.style.left = `${Math.max(half, Math.min(window.innerWidth - half, x))}px`;
  setTimeout(() => d.remove(), 650);
}

// ===== Background loop =====
let last = null;
(function loop(now) {
  requestAnimationFrame(loop);
  if (last === null || !now) { last = now || 0; return; }
  bg.step(Math.min(0.05, (now - last) / 1000)); last = now;
})(0);
window.addEventListener('resize', () => { bg.resize(); if (game?.phase === 'fight') layHand(); });
const MOOD = { c1: [0.42, 0.10, 0.24], c2: [0.24, 0.10, 0.36], c3: [0.07, 0.03, 0.08] };
function scene(track, pal = MOOD, speed = 0.3) { audio.setMode(track); bg.setPalette(pal, speed); }

// ===== Sheets =====
function openSheet(html, act = null, dismiss = false) {
  put(sheetCard, html);
  ui.sheetAct = act; ui.sheetDismiss = dismiss;
  sheet.classList.remove('hidden');
  sheetCard.scrollTop = 0;
  sheetCard.style.animation = 'none'; void sheetCard.offsetWidth; sheetCard.style.animation = '';
  sheetCard.querySelector('button')?.focus({ preventScroll: true });
}
function closeSheet() { sheet.classList.add('hidden'); drop(sheetCard); sheetCard.innerHTML = ''; ui.sheetAct = null; }
sheet.addEventListener('click', (e) => {
  if (e.target === sheet) { if (ui.sheetDismiss) closeSheet(); return; }
  const b = e.target.closest('[data-do]');
  if (!b) return;
  audio.unlock(); audio.play('btn');
  const k = b.dataset.do;
  if (k === 'close') { closeSheet(); return; }
  ui.sheetAct?.(k, b.dataset.v);
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !sheet.classList.contains('hidden') && ui.sheetDismiss) closeSheet();
});
const btn = (label, act, cls = 'b-gold b-lg', v = '') => `<button class="b-btn ${cls}" data-do="${act}" ${v ? `data-v="${v}"` : ''}>${label}</button>`;

function helpSheet() {
  const m = loadMeta(); if (!m.seenHelp) { m.seenHelp = true; saveMeta(m); }
  const li = (icon, t) => `<li>${art(`ev|${icon}`)}<span>${t}</span></li>`;
  openSheet(`<h2><small>換你坐莊</small>怎麼玩</h2><ul class="rv-help">
    ${li('high_roller', '你是<b>魔王</b>。挑戰者會自己出牌、逛商店、越打越強，一路往塔頂走。')}
    ${li('informant', '每一關用<b>黑籌碼</b>佈置：小盲注、大盲注、魔王戰各派一位手下，再加一個場地、一段奇遇。')}
    ${li('ghost_gambler', '他輸一場少 <b>1 顆膽</b>，輸掉魔王戰少 <b>2 顆</b>。膽子掉光，你就贏了；讓他打贏第 8 關，你就輸了。')}
    ${li('stone_lions', '第 4 關和第 8 關的魔王就是<b>你自己</b>，不用花籌碼。')}
    ${li('joker_union', '手下分五個部門。同一關放<b>同部門</b>有默契加成；場地也有自己的主場部門。')}
    ${li('fortune_machine', '牌上有紅色的<b>剋</b>，代表特別克他。拿不準就用<b>水晶球</b>，先看這樣佈置他過不過得了關。')}
    ${li('cardsharp', '對戰時，他每一手之前你可以使 1 張<b>暗手</b>。逼到他只剩最後一手，還能多賺黑籌碼。')}
    ${li('professor', '目標分數會看他的實力調整：每一關開始時量一次。所以<b>先弄弱他</b>，後面也會一直佔便宜。')}
  </ul>${btn('知道了', 'close')}`, null, true);
}

// ===== Title =====
function renderTitle() {
  ui.token++;
  game = null;
  const m = loadMeta(), saved = ReverseGame.load();
  feats.scan();
  if (!masterOpen(ui.master, m)) ui.master = 'house';
  if (!challengerOpen(ui.challenger, m)) ui.challenger = 'red';
  const M = MASTER_MAP[ui.master], C = CHALLENGER_MAP[ui.challenger], ch = CHARACTERS[C.id];
  const beaten = Object.keys(m.beaten).length;
  const stars = (n) => (n ? '●'.repeat(n) : '—');
  scene('title');
  const keep = [...main.querySelectorAll('.rv-row')].map((r) => r.scrollLeft), top = main.querySelector('.rv-scroll')?.scrollTop || 0;
  put(main, `
    <div class="rv-scroll rv-title">
      <header class="rv-head">
        <h1 class="rv-logo"><b>反向</b><span>小丑牌</span><img src="./icons/icon-192.png" width="64" height="64" alt="" /></h1>
        <div class="rv-tag">這一次，你坐在牌桌的另一邊。</div>
      </header>
      <div class="rv-h">你扮演誰 <small>${MASTERS.filter((x) => masterOpen(x.id, m)).length} / ${MASTERS.length} 位</small></div>
      <div class="rv-row">${MASTERS.map((x) => {
        const open = masterOpen(x.id, m);
        return `<button class="rv-pick ${x.id === ui.master ? 'on' : ''} ${open ? '' : 'off'}" data-act="master" data-id="${x.id}" aria-label="${x.name}${open ? '' : '（未解鎖）'}">${art(`boss|${x.id}|card`)}${open ? '' : `<span class="lk">${em('lock')}</span>`}<span class="nm">${x.name}</span></button>`;
      }).join('')}</div>
      <div class="rv-card rv-about"><h3>${M.name}<small>${M.title}</small></h3>
        <p><span class="perk">${M.perk}</span>：${M.perkDesc}</p><p>開局暗手：<span class="perk">${TRICK_MAP[M.signature].name}</span>（${TRICK_MAP[M.signature].desc}）</p></div>
      <div class="rv-h">誰要上樓 <small>已趕走 ${beaten} / ${CHALLENGERS.length} 位</small></div>
      <div class="rv-row">${CHALLENGERS.map((x) => {
        const open = challengerOpen(x.id, m), b = m.beaten[x.id];
        return `<button class="rv-pick ${x.id === ui.challenger ? 'on' : ''} ${open ? '' : 'off'}" data-act="challenger" data-id="${x.id}" aria-label="${open ? foeName(x.id) : '還沒上門的挑戰者'}">${art(`char|${x.id}|full|${open ? '' : 'locked'}`)}${b ? `<span class="medal">${b.rank}</span>` : ''}<span class="nm">${open ? foeName(x.id) : '？？？'}</span></button>`;
      }).join('')}</div>
      <div class="rv-card rv-about"><h3>${ch.name}<small>${ch.title}</small></h3><p>${C.read}</p>
        <div class="rv-stats"><span>膽量 ${hearts(C.nerve, C.nerve)}</span>${Object.entries(LURES).map(([k, l]) => `<span>${mark(l)}${l.name} ${stars(C.traits[k])}</span>`).join('')}</div></div>
    </div>
    <div class="rv-go">
      ${saved ? `<div class="pair"><button class="b-btn b-orange b-md" data-act="resume">繼續<small>第 ${saved.floor} 關・${foeName(saved.challenger)}</small></button><button class="b-btn b-red b-md" data-act="start">開新的一桌</button></div>`
    : '<button class="b-btn b-red b-lg" data-act="start">開門坐莊</button>'}
      <div class="two"><button class="b-btn b-dark b-md" data-act="help">玩法</button><button class="b-btn b-gold b-md" data-act="feats">成就 ${feats.done()}/${feats.total()}</button><a class="b-btn b-blue b-md" href="../">小丑牌</a></div>
    </div>`);
  const rows = [...main.querySelectorAll('.rv-row')];
  if (keep.length === rows.length) rows.forEach((r, i) => { r.scrollLeft = keep[i]; });
  else rows.forEach((r) => { const on = r.querySelector('.on'); if (on) r.scrollLeft = on.offsetLeft - r.clientWidth / 2 + on.clientWidth / 2; });
  main.querySelector('.rv-scroll').scrollTop = top;
  if (!m.seenHelp && !ui.helped) { ui.helped = true; helpSheet(); }
}

async function begin() {
  if (ReverseGame.load() && !ui.sure) {
    openSheet(`<h2>放棄上一局？</h2><p class="c">還有一位挑戰者在樓上等你。重新開門，那一局就不見了。</p>${btn('重新開門', 'yes', 'b-red b-lg')}${btn('回去', 'close', 'b-dark b-md')}`, (k) => { if (k === 'yes') { ui.sure = true; closeSheet(); begin(); } }, true);
    return;
  }
  ui.sure = false;
  await loading('他推開了一樓的門…');
  game = new ReverseGame(ui.master, ui.challenger);
  ui.sel = null;
  closeSheet();
  floorIntro();
}
async function loading(text) {
  openSheet(`<h2>${text}</h2><div class="rv-think"><i style="width:70%"></i></div>`);
  await frame(); await frame();
}
function resume() {
  game = ReverseGame.load();
  if (!game) { renderTitle(); return; }
  ui.master = game.master; ui.challenger = game.challenger; ui.sel = null;
  if (game.phase === 'plan') renderPlan();
  else if (game.phase === 'trap') { renderPlan(); trapSheet(); }
  else if (game.phase === 'settled') { game.advance(); resumeAt(); }
  else resumeAt();
}
function resumeAt() {
  if (game.phase === 'ready') fight();
  else if (game.phase === 'rule') { renderPlan(); ruleSheet(); }
  else renderTitle();
}

// ===== The floor plan =====
function topBar() {
  const ch = chapterFor(game.floor);
  return `<div class="rv-bar"><div class="rv-floor">第 ${game.floor} 關<small>${ch.name}・共 ${FLOORS} 關</small></div>
    <span class="rv-chip rv-num" id="rv-chips" aria-label="黑籌碼">${game.chips}</span>
    <button class="rv-ico" data-act="menu" aria-label="選單">☰</button></div>`;
}
const jokerMini = (j) => `<div class="g-card rv-mini ${j.ed ? `ed-${j.ed}` : ''} ${game.run.isJokerDisabled(j) ? 'dead' : ''}" data-uid="${j.uid}"><div class="card-face">${art(`joker|${j.id}`, 'card-canvas')}</div></div>`;
function jokerRow() {
  const run = game.run, max = run.getMaxJokers();
  return run.jokers.map(jokerMini).join('') + Array.from({ length: Math.max(0, max - run.jokers.length) }, () => '<div class="g-card rv-mini void"></div>').join('');
}
function foePanel() {
  const d = game.def(), i = game.intel(), run = game.run;
  const suits = SUITS.map((s) => `${SUIT_INFO[s].symbol}${i.suits[s]}`).join(' ');
  return `<button class="rv-card rv-foe" data-act="intel" aria-label="查看${foeName(d.id)}的情報">
    <div class="rv-face" style="--c:${deckColor(d.id)}">${art(`char|${d.id}|avatar`)}</div>
    <div><div class="l1">${foeName(d.id)}${hearts(game.nerve, d.nerve)}<span class="money rv-num">$${run.money}</span></div>
      <div class="l2"><span>一場約 ${fmt(game.weight)} 分</span><span>${suits}</span></div>
      <div class="l2"><span>${i.hands[0] ? `最常打${i.hands[0].name} Lv.${i.hands[0].lv}` : '還沒出過牌'}</span><span class="more">看情報 ›</span></div></div>
    <div class="rv-jokers">${jokerRow()}</div></button>`;
}
function cardName(c) {
  if (c.type === 'seat') return MASTER_MAP[game.master].name;
  if (c.type === 'staff') return game.bossFor(c).name;
  return (c.type === 'venue' ? VENUE_MAP : TRAP_MAP)[c.id].name;
}
function cardColor(c) {
  if (c.type === 'seat') return MASTER_MAP[game.master].color;
  if (c.type === 'staff') return FACTIONS[FACTION_OF[c.id]].color;
  if (c.type === 'venue') return FACTIONS[VENUE_MAP[c.id].home].color;
  return LURES[TRAP_MAP[c.id].lure]?.color || '#64748b';
}
function cardHtml(c, { act = 'card', placed = false } = {}) {
  const poor = !placed && c.type !== 'seat' && game.costOf(c) > game.chips;
  const hot = !placed && c.type !== 'seat' ? game.counter(c) : null, dud = !hot && !placed && c.type !== 'seat' ? game.dud(c) : null;
  let pic, dep = '', sub = '';
  if (c.type === 'seat') { pic = art(`boss|${game.master}|card|duel`); sub = '親自坐鎮'; }
  else if (c.type === 'staff') { pic = art(`boss|${c.id}|card||${c.form === 'a' ? '' : c.form}`); dep = em(FACTIONS[FACTION_OF[c.id]].icon); }
  else if (c.type === 'venue') { pic = art(`ev|${VENUE_MAP[c.id].icon}`); dep = em(FACTIONS[VENUE_MAP[c.id].home].icon); sub = '場地'; }
  else { const t = TRAP_MAP[c.id]; pic = art(`ev|${t.icon}`); dep = t.forced ? '！' : em(LURES[t.lure].icon); sub = t.forced ? '奇遇・躲不掉' : `奇遇・${Math.round(game.baitOdds(c.id) * 100)}%`; }
  const nm = cardName(c).split('・');
  return `<button class="rc ${c.type} ${ui.sel === c.uid && c.uid ? 'sel' : ''} ${poor ? 'poor' : ''}" style="--c:${cardColor(c)}" data-act="${act}" data-uid="${c.uid || ''}" aria-label="${esc(cardName(c))}">
    ${pic}${c.type === 'seat' ? '' : `<span class="cost">${game.costOf(c)}</span>`}${dep ? `<span class="dep">${dep}</span>` : ''}${hot ? '<span class="hot">剋</span>' : dud ? '<span class="dud">沒用</span>' : ''}
    <span class="nm">${nm[0]}${nm[1] || sub ? `<small>${nm[1] || sub}</small>` : ''}</span></button>`;
}
const findCard = (uid) => game.cards.find((c) => c.uid === uid) || [...game.plan.slots, game.plan.venue, game.plan.trap].find((c) => c?.uid === uid);
const placeOf = (uid) => { const s = game.plan.slots.findIndex((c) => c?.uid === uid); return s >= 0 ? s : game.plan.venue?.uid === uid ? 'venue' : game.plan.trap?.uid === uid ? 'trap' : null; };
const oddsTag = (p) => (p == null ? '' : `<span class="rv-odds ${p < 0.5 ? 'low' : p < 0.8 ? 'mid' : ''}">過關 ${Math.round(p * 100)}%</span>`);

function infoHtml() {
  const c = ui.sel ? findCard(ui.sel) : null;
  if (!c) {
    const b = game.peek;
    if (b) return `<h4>水晶球：這一關大約打掉 ${b.nerve.toFixed(1)} 顆膽</h4><p class="w">在紙上打了 ${b.n} 場的平均，沒算你的暗手。換一種佈置，結果就會跟著變。</p>`;
    const seat = game.isSeat() ? '這一關的魔王戰由你親自坐鎮。' : '';
    return `<h4>佈置這一關</h4><p class="w">${seat}點一張牌看說明，再點亮起來的位置放上去。用不完的黑籌碼和牌會留到下一關。</p>${game.news?.length ? `<p class="h">${game.news.join('；')}</p>` : ''}`;
  }
  const at = placeOf(c.uid), hot = game.counter(c);
  const move = at !== null ? '<button class="b-btn b-dark b-xs" data-act="back">收回</button>' : `<button class="b-btn b-dark b-xs" data-act="redraw" ${game.canRedraw() ? '' : 'disabled'}>${game.redrawCost() ? '花 1 枚換掉' : '免費換掉'}</button>`;
  let html;
  if (c.type === 'staff') {
    const b = game.bossFor(c), f = FACTIONS[FACTION_OF[c.id]];
    html = `<h4>${b.name}<small>${BOSS_LORE[c.id].title}・${mark(f)}${f.name}</small>${move}</h4><p>${aside(b.desc)}</p>
      <p class="w">${b.weakKind === 'none' ? '沒有破綻。' : `${b.weakTag || '破綻'}：${aside(b.weak || '無')}`}</p>`;
  } else if (c.type === 'venue') {
    const v = VENUE_MAP[c.id], f = FACTIONS[v.home];
    html = `<h4>${v.name}<small>場地・${mark(f)}${f.name}主場</small>${move}</h4><p>${v.desc}</p><p class="w">整關有效。${f.name}的手下在這裡目標 ${pct(game.has('home') ? 0.45 : HOME_BONUS)}。</p>`;
  } else {
    const t = TRAP_MAP[c.id];
    html = `<h4>${t.name}<small>奇遇・${t.forced ? '躲不掉' : `${mark(LURES[t.lure])}${LURES[t.lure].name}・上鉤率 ${Math.round(game.baitOdds(c.id) * 100)}%`}</small>${move}</h4><p>${t.desc}</p>`;
  }
  if (hot) html += `<p class="h">剋：${hot}</p>`;
  else if (game.dud(c)) html += `<p class="n">放了也沒用：${game.dud(c)}。</p>`;
  return html;
}
function previewPlan(c, where) {
  const p = { slots: [...game.plan.slots], venue: game.plan.venue, trap: game.plan.trap };
  if (typeof where === 'number') p.slots[where] = c; else p[where] = c;
  return p;
}
function renderPlan() {
  const g = game, c = ui.sel ? findCard(ui.sel) : null, inHand = c && placeOf(c.uid) === null;
  scene(g.floor >= 5 ? 'bazaar' : 'midnight', dim(chapterFor(g.floor).tint), 0.26);
  const spot = (type) => {
    const card = g.plan[type], want = inHand && c.type === type, on = c && placeOf(c.uid) === type;
    if (!card) return `<button class="rv-spot ${want ? 'want' : ''}" data-act="spot" data-at="${type}"><span><b>${type === 'venue' ? '場地' : '奇遇'}</b><span class="d">${type === 'venue' ? '整關有效，放一張' : '開場前的誘餌，放一張'}</span></span></button>`;
    const d = (type === 'venue' ? VENUE_MAP : TRAP_MAP)[card.id];
    return `<button class="rv-spot full ${want ? 'want' : ''} ${on ? 'on' : ''}" data-act="spot" data-at="${type}" style="border-color:${on ? '' : cardColor(card)}">${art(`ev|${d.icon}`)}<span><b>${d.name}</b><span class="d">${d.desc}</span></span></button>`;
  };
  const slot = (s) => {
    const card = g.plan.slots[s], want = inHand && c.type === 'staff' && card?.type !== 'seat';
    const t = g.targetOf(s, want ? previewPlan(c, s) : g.plan), now = want ? g.targetOf(s).target : null;
    const bon = g.bonuses(s, want ? previewPlan(c, s) : g.plan).list.filter((x) => !['加高門檻', '門房', '夜班', '王座', '滿溢'].includes(x.label));
    return `<div class="rv-slot ${want ? 'want' : ''}"><span class="t">${SLOT_NAMES[s]}<em>−${SLOT_NERVE[s]}${HEART}</em></span>
      ${card ? cardHtml(card, { act: 'slot' }).replace('data-act="slot"', `data-act="slot" data-at="${s}"`) : `<button class="hole" data-act="slot" data-at="${s}"><b>＋</b>沒人看守</button>`}
      <span class="goal rv-num">${fmt(t.target)}${want && now !== t.target ? ` <small>原 ${fmt(now)}</small>` : ' <small>分</small>'}</span>
      ${g.peek ? oddsTag(g.peek.pass[s]) : `<span class="bon">${bon.map((x) => `${x.label} ${pct(x.v)}`).join('<br>')}</span>`}</div>`;
  };
  const scroll = main.querySelector('.rv-hand')?.scrollLeft || 0, sTop = main.querySelector('.rv-scroll')?.scrollTop || 0;
  put(main, `${topBar()}
    <div class="rv-scroll">${foePanel()}
      <div class="rv-board"><div class="rv-venue">${spot('venue')}${spot('trap')}</div><div class="rv-slots">${[0, 1, 2].map(slot).join('')}</div></div>
      <div class="rv-card rv-info" aria-live="polite">${infoHtml()}</div></div>
    <div class="rv-hand">${g.cards.length ? g.cards.map((x) => cardHtml(x)).join('') : '<span class="empty">手上沒有牌了，開門吧。</span>'}</div>
    <div class="rv-foot"><button class="b-btn b-blue b-md" data-act="crystal" ${g.crystal > 0 ? '' : 'disabled'}>${em('crystal')}水晶球 ×${g.crystal}</button>
      <button class="b-btn b-red b-lg" data-act="open">開門迎客</button></div>`);
  feats.fire('r_state', { game });
  main.querySelector('.rv-hand').scrollLeft = scroll;
  main.querySelector('.rv-scroll').scrollTop = sTop;
}
const dim = (t) => ({ c1: t.c1.map((x) => x * 0.72), c2: t.c2.map((x) => x * 0.7), c3: t.c3.map((x) => x * 0.7) });
function floorIntro() {
  renderPlan();
  const ch = chapterFor(game.floor), d = game.def();
  audio.play('story');
  openSheet(`<h2><small>第 ${game.floor} 關</small>${ch.name}</h2>
    <div class="rv-pic">${art(`char|${d.id}|full`)}</div>
    <p class="c">${game.floor === 1 ? `${foeName(d.id)}收起傘，走進後門。你從樓上看著。` : `${foeName(d.id)}上樓了。身上 $${game.run.money}，一場大約能打 ${fmt(game.weight)} 分。`}</p>
    <ul class="rv-lines"><li><span>黑籌碼進帳</span><b>+${game.income()}</b></li><li><span>手上的牌</span><b>${game.cards.length} 張</b></li><li><span>暗手</span><b>${game.tricks.length} 張</b></li>${game.isSeat() ? '<li><span>魔王戰</span><b>你親自坐鎮</b></li>' : ''}</ul>
    ${btn('開始佈置', 'close')}`, null, true);
}
function intelSheet() {
  const g = game, d = g.def(), i = g.intel(), run = g.run, ch = CHARACTERS[d.id];
  openSheet(`<h2><small>${ch.title}</small>${ch.name}的情報</h2><p>${d.read}</p>
    <div class="rv-stats"><span>膽量 ${hearts(g.nerve, d.nerve)}</span><span>身上 $${run.money}</span>${Object.entries(LURES).map(([k, l]) => `<span>${mark(l)}${l.name} ${'●'.repeat(d.traits[k]) || '—'}</span>`).join('')}</div>
    <h3>牌組 ${i.size} 張</h3><div class="rv-suits">${SUITS.map((s) => `<div style="color:var(--suit-${s})">${SUIT_INFO[s].symbol} ${i.suits[s]}</div>`).join('')}</div>
    <div class="rv-stats"><span>人頭牌 ${i.faces}</span><span>增強牌 ${i.enh}</span><span>石頭牌 ${i.stones}</span></div>
    ${i.hands.length ? `<h3>常打的牌型</h3><ul class="rv-lines">${i.hands.map((h) => `<li><span>${h.name}　Lv.${h.lv}</span><b>${Math.round(h.pct * 100)}%</b></li>`).join('')}</ul>` : ''}
    <h3>小丑牌 ${run.jokers.length} / ${run.getMaxJokers()}</h3>
    ${run.jokers.length ? `<div class="rv-list">${run.jokers.map((j) => `<div>${art(`joker|${j.id}`)}<span><b>${JOKER_MAP[j.id].name}</b>（${RARITY_INFO[JOKER_MAP[j.id].rarity].name}${j.ed ? `・${EDITIONS[j.ed].name}` : ''}）<br>${foeSays(JOKER_MAP[j.id].desc(j, run))}</span></div>`).join('')}</div>` : '<p class="c">一張都沒有。</p>'}
    ${run.vouchers.length ? `<h3>優惠券</h3><p>${run.vouchers.map((v) => VOUCHER_MAP[v].name).join('、')}</p>` : ''}
    ${g.rules.length ? `<h3>你的家規</h3><p>${g.rules.map((r) => RULE_MAP[r].name).join('、')}</p>` : ''}
    ${btn('關上', 'close', 'b-dark b-md')}`, null, true);
}
function menuSheet() {
  const label = () => `<h2>選單</h2>
    ${btn(audio.muted ? `${em('mute')}聲音：關` : `${em('sound')}聲音：開（音樂 ${audio.getBgmLabel()}）`, 'mute', 'b-dark b-md')}
    ${btn(`音樂音量：${audio.getBgmLabel()}`, 'bgm', 'b-dark b-md')}
    ${btn('玩法', 'help', 'b-blue b-md')}${btn('成就', 'feats', 'b-blue b-md')}
    ${btn('先離開（保留這一局）', 'leave', 'b-orange b-md')}
    ${btn('認輸，放他上樓', 'quit', 'b-red b-md')}
    ${btn('回到牌桌', 'close', 'b-gold b-md')}`;
  const act = (k) => {
    if (k === 'mute') { audio.toggleMute(); openSheet(label(), act, true); }
    else if (k === 'bgm') { audio.cycleBgmLevel(); openSheet(label(), act, true); }
    else if (k === 'help') helpSheet();
    else if (k === 'feats') featsSheet();
    else if (k === 'leave') { closeSheet(); renderTitle(); }
    else if (k === 'quit') { ReverseGame.clear(); closeSheet(); renderTitle(); }
  };
  openSheet(label(), act, true);
}

async function useCrystal() {
  if (ui.busy || game.crystal <= 0) return;
  ui.busy = true;
  game.crystal--; game.stats.peeks = (game.stats.peeks || 0) + 1;
  audio.play('planet');
  openSheet('<h2>水晶球亮了…</h2><div class="rv-pic">' + art('ev|fortune_machine') + '</div><div class="rv-think"><i id="rv-cb"></i></div>');
  const bar = $('rv-cb');
  let t = performance.now();
  const r = await game.foresee(30, (p) => { if (bar) bar.style.width = `${p * 100}%`; }, async () => { if (performance.now() - t > 24) { await frame(); t = performance.now(); } });
  game.peek = r; game.save();
  ui.sel = null; ui.busy = false;
  closeSheet(); renderPlan();
}

function trapSheet() {
  const r = game.trapResult, d = TRAP_MAP[r.id], c = game.def();
  audio.play(r.bit ? 'debuff' : 'btn');
  openSheet(`<h2><small>奇遇</small>${d.name}</h2><div class="rv-pic">${art(`ev|${d.icon}`)}</div><p class="c">${d.text}</p>
    <p class="q">${r.bit ? (d.forced ? d.took : c.bait) : c.wise}</p>${r.bit && !d.forced ? `<p class="c">${d.took}</p>` : ''}
    <ul class="rv-lines">${r.lines.map((x) => `<li><span>${x}</span></li>`).join('')}</ul>
    ${btn(r.bit ? '上鉤了！開打' : '算他聰明，開打', 'go', r.bit ? 'b-red b-lg' : 'b-orange b-lg')}`, (k) => { if (k === 'go') { game.trapDone(); closeSheet(); fight(); } });
}
function openDoors() {
  if (ui.busy) return;
  ui.sel = null;
  audio.play('boss_in');
  const had = game.run.jokers.map((j) => ({ uid: j.uid, id: j.id }));
  const r = game.open();
  featOpen(had);
  if (r) { renderPlan(); trapSheet(); } else fight();
}

// ===== A fight =====
const guard = () => game.plan.slots[game.slot];
function guardFace() {
  const g = guard();
  if (!g) return { name: '沒人看守', title: '一張空桌', art: art('ev|twin_dealers'), color: '#64748b', line: '（桌上只有一張寫著目標分數的紙條。）', out: '（紙條被風吹走了。）' };
  if (g.type === 'seat') { const m = MASTER_MAP[game.master]; return { name: m.name, title: '你', art: art(`boss|${m.id}|avatar|duel`), color: m.color, line: m.line, out: BOSS_LORE[m.id].defeat }; }
  const b = game.bossFor(g);
  return { name: b.name, title: BOSS_LORE[g.id].title, art: art(`boss|${g.id}|avatar|duel|${g.form === 'a' ? '' : g.form}`), color: b.color, line: aside(BOSS_LORE[g.id].intro), out: aside(BOSS_LORE[g.id].defeat) };
}
function drawFight() {
  const g = game, d = g.def(), f = guardFace();
  put(main, `${topBar()}
    <div class="rv-vs"><button class="rv-side" id="side-l" data-act="guard" aria-label="看${f.name}的能力"><div class="rv-face" style="--c:${f.color}">${f.art}</div><div class="who"><b>${f.name}</b><span>${SLOT_NAMES[g.slot]}・${f.title}</span></div></button>
      <button class="rv-side r" id="side-r" data-act="intel" aria-label="看${foeName(d.id)}的情報"><div class="rv-face" style="--c:${deckColor(d.id)}">${art(`char|${d.id}|avatar|duel`)}</div><div class="who"><b>${foeName(d.id)}</b><span id="rv-hp"></span></div></button></div>
    <div class="rv-say" id="rv-say" aria-live="polite"></div>
    <div class="rv-goal"><div class="nums rv-num"><span class="s" id="rv-score">0</span><span>目標 <span class="g" id="rv-target"></span></span></div>
      <div class="rv-track" id="rv-track"><i></i></div><div class="rv-pips" id="rv-pips"></div></div>
    <div class="rv-fj" id="rv-fj"></div>
    <div class="rv-table"><div class="rv-played" id="rv-played"></div><div class="rv-math rv-num" id="rv-math"></div></div>
    <div class="rv-cards" id="rv-cards"></div>
    <div class="rv-think" aria-hidden="true"><i id="rv-think"></i></div>
    <div class="rv-tricks" id="rv-tricks"></div>
    <div class="rv-ctrl"><button class="b-btn b-dark b-md" data-act="pause" id="rv-pause"></button><button class="b-btn b-dark b-md" data-act="speed" id="rv-speed"></button><button class="b-btn b-orange b-md" data-act="skip">直接看結果</button></div>`);
  updFight(); updTricks(); updCtrl();
}
function pcEl(card, open = false) {
  const run = game.run, el = document.createElement('div');
  const down = !open && run.isFaceDown(card);
  const cls = ['g-card', 'rv-pc'];
  if (down) cls.push('face-down');
  else { if (card.enh) cls.push(`enh-${card.enh}`); if (card.ed) cls.push(`ed-${card.ed}`); if (run.isCardDebuffed(card)) cls.push('debuffed'); }
  el.className = cls.join(' '); el.dataset.uid = card.uid;
  const face = document.createElement('div'); face.className = 'card-face';
  const cv = document.createElement('canvas'); cv.className = 'card-canvas'; face.appendChild(cv); el.appendChild(face);
  if (down) paintCardBack(cv, deckColor(game.challenger));
  else {
    paintPlayingCard(cv, card, true);
    if (card.seal) { const s = document.createElement('div'); s.className = `card-seal seal-${card.seal}`; s.textContent = SEALS[card.seal].sym; face.appendChild(s); }
  }
  const mark = run.phase === 'play' ? run.bossMarkFor(card) : null;
  if (mark && !open) { const m = document.createElement('div'); m.className = 'card-boss-mark'; m.textContent = mark; face.appendChild(m); }
  return el;
}
function layHand() {
  const box = $('rv-cards'); if (!box || !box.children.length) return;
  const n = box.children.length, w = box.firstElementChild.offsetWidth, avail = box.clientWidth - 8;
  const step = Math.min(w + 5, (avail - w) / Math.max(1, n - 1));
  box.style.setProperty('--lap', `${((step - w) / 2).toFixed(1)}px`);
}
function drawHand() {
  const box = $('rv-cards'); if (!box) return;
  drop(box);
  box.replaceChildren(...game.run.hand.map((c) => pcEl(c)));
  layHand();
}
function updFight() {
  const run = game.run;
  if (!$('rv-score')) return;
  $('rv-score').textContent = fmt(run.roundScore);
  $('rv-target').textContent = fmt(run.targetScore);
  const p = Math.min(1, run.roundScore / run.targetScore);
  $('rv-track').classList.toggle('done', p >= 1);
  $('rv-track').firstElementChild.style.width = `${p * 100}%`;
  $('rv-pips').innerHTML = `<span>出牌 <b>${run.handsLeft}</b></span><span>棄牌 <b>${run.discardsLeft}</b></span><span>身上 <b>$${run.money}</b></span>${game.plan.venue ? `<span>場地 <b>${VENUE_MAP[game.plan.venue.id].name}</b></span>` : ''}`;
  $('rv-hp').innerHTML = `膽量 <span class="rv-hearts">${HEART}</span> ${game.nerve} / ${game.def().nerve}`;
  put($('rv-fj'), jokerRow());
  drawHand();
}
function say(text, me = false) { const el = $('rv-say'); if (el) { el.textContent = voice(text); el.classList.toggle('me', me); } }
function updCtrl() {
  if (!$('rv-pause')) return;
  $('rv-pause').innerHTML = ui.paused ? `${em('play')}繼續` : `${em('pause')}暫停`;
  $('rv-speed').textContent = `速度 ×${ui.speed}`;
}
function updTricks() {
  const box = $('rv-tricks'); if (!box) return;
  const g = game, can = g.phase === 'fight' && g.run.phase === 'play' && g.trickReady && !ui.acting, t = ui.trick !== null ? TRICK_MAP[g.tricks[ui.trick]] : null;
  const top = t ? `<span><b>${t.name}</b>　${t.desc}</span>` : `<span><b>暗手</b>　${g.tricks.length ? (g.trickReady ? '他每一手之前可以使 1 張' : '這一手用過了，等他打完') : '用完了，下一關會再拿'}</span>`;
  put(box, `<div class="top">${top}${t ? `<button class="b-btn b-red b-xs use" data-act="usetrick" ${can ? '' : 'disabled'}>使出</button>` : ''}</div>
    <div class="rv-tlist">${Array.from({ length: TRICK_CAP }, (_, i) => {
      const id = g.tricks[i];
      return id ? `<button class="rv-trick ${ui.trick === i ? 'sel' : ''}" data-act="trick" data-i="${i}" ${can || ui.trick === i ? '' : 'disabled'} aria-label="${TRICK_MAP[id].name}：${TRICK_MAP[id].desc}">${art(`ev|${TRICK_MAP[id].icon}`)}${TRICK_MAP[id].name}</button>` : '<div class="rv-trick none">空</div>';
    }).join('')}</div>`);
}

// Let time pass before the next move; stops while paused or while a trick is being considered.
async function windowFor(ms, token) {
  let t = 0, prev = performance.now();
  const bar = $('rv-think');
  while (t < ms) {
    await frame();
    if (token !== ui.token || ui.skip) return;
    const now = performance.now();
    if (!ui.paused && ui.trick === null && sheet.classList.contains('hidden')) t += (now - prev) * ui.speed;
    prev = now;
    if (ui.extend) { t = Math.max(0, t - ui.extend); ui.extend = 0; }
    if (bar) bar.style.width = `${Math.min(100, (t / ms) * 100)}%`;
  }
  if (bar) bar.style.width = '0';
}

async function fight() {
  const token = ++ui.token;
  ui.skip = false; ui.paused = false; ui.trick = null; ui.extend = 0; ui.acting = true;
  const g = game, seat = guard()?.type === 'seat';
  const s = g.startFight();
  if (!s) { renderPlan(); return; }
  const pal = seat ? { c1: [0.55, 0.10, 0.22], c2: [0.28, 0.08, 0.40], c3: [0.05, 0.02, 0.08] } : dim(chapterFor(g.floor).tint);
  scene(seat ? 'finisher' : g.slot === 2 ? (g.floor % 2 ? 'gaze' : 'undertow') : g.floor >= 5 ? 'highroll' : g.floor >= 3 ? 'velvet' : 'lounge', pal, seat ? 0.5 : 0.34);
  drawFight();
  audio.play(g.slot === 2 ? 'boss_in' : 'story');
  say(guardFace().line, seat);
  await windowFor(1500, token);
  if (token !== ui.token) return;
  for (const n of [...s.notes, ...s.used.map((u) => `他用了${TAROT_MAP[u.id].name}`)]) {
    if (ui.skip) break;
    say(n); audio.play('debuff'); updFight();
    await windowFor(1100, token); if (token !== ui.token) return;
  }
  let stall = 80;
  while (g.run.phase === 'play' && stall-- > 0) {
    if (ui.skip) { quick(); break; }
    ui.acting = false; updTricks();
    await windowFor(g.tricks.length && g.trickReady ? 1500 : 650, token);
    if (token !== ui.token) return;
    if (ui.skip) continue;
    ui.acting = true; ui.trick = null; updTricks();
    const a = g.think();
    if (a.type === 'sell') { const r = g.act(a); say(`他忍痛賣掉【${r.name}】`); audio.play('coin'); updFight(); await sleep(700); }
    else if (a.type === 'discard') await showDiscard(a, token);
    else await showPlay(a, token);
    if (token !== ui.token) return;
  }
  ui.trick = null;
  await sleep(ui.skip ? 60 : 420);
  if (token !== ui.token) return;
  const out = g.settle();
  if (out) { settledSheet(out); featSettle(out); }
}
function quick() { // no more showing: play it out
  const g = game; let n = 80;
  while (g.run.phase === 'play' && n-- > 0) { const r = g.act(g.think()); if (r.type === 'play') g.finishHand(); }
  updFight();
}
const cardEl = (uid) => uid && main.querySelector(`[data-uid="${uid}"]`);
async function showDiscard(a, token) {
  for (const c of a.cards) cardEl(c.uid)?.classList.add('go');
  say(`他丟掉 ${a.cards.length} 張牌`);
  await sleep(380); if (token !== ui.token) return;
  for (const c of a.cards) cardEl(c.uid)?.classList.add('toss');
  audio.play('card');
  await sleep(240); if (token !== ui.token) return;
  const r = game.act(a);
  updFight();
  for (const e of r.res?.events || []) if (e.text) { const el = cardEl(e.uid); if (el) pop(el, e.text, 'pop-info'); else say(foeSays(e.text)); }
  await sleep(200);
}
async function showPlay(a, token) {
  const g = game, run = g.run;
  for (const c of a.cards) cardEl(c.uid)?.classList.add('go');
  audio.play('select');
  await sleep(420); if (token !== ui.token) return;
  const before = run.roundScore;
  const r = g.act(a), plan = r.plan;
  if (!plan) return;
  audio.resetPitch(); audio.play('card');
  const pa = $('rv-played');
  drop(pa);
  pa.replaceChildren(...r.cards.map((c) => { const el = pcEl(plan.looksBefore?.[c.uid] ? { ...c, ...plan.looksBefore[c.uid] } : c, true); if (!plan.evalResult.scoringIds.has(c.uid)) el.classList.add('non-scoring'); return el; }));
  drawHand(); $('rv-pips').querySelector('b').textContent = run.handsLeft;
  const math = $('rv-math');
  math.innerHTML = `<span class="hn">${plan.evalResult.info.name}</span><span class="c" id="rv-c">${fmt(plan.startChips)}</span>×<span class="m" id="rv-m">${+plan.startMult.toFixed(1)}</span><span class="t" id="rv-t"></span>`;
  await sleep(260); if (token !== ui.token) return;
  const evs = plan.events, gap = Math.max(40, Math.min(170, 1700 / Math.max(1, evs.length)));
  for (const e of evs) {
    if (ui.skip) break;
    const el = cardEl(e.uid);
    if (e.kind === 'banner') { say(foeSays(e.text)); audio.play('debuff'); await sleep(520); }
    else {
      if (el) { el.classList.remove('scoring-hit'); void el.offsetWidth; el.classList.add('scoring-hit'); setTimeout(() => el.classList.remove('scoring-hit'), 220); }
      const [snd, cls] = { chip: ['chip', 'pop-chip'], mult: ['mult', 'pop-mult'], xmult: ['xmult', 'pop-xmult'], gold: ['coin', 'pop-gold'], retrigger: ['retrigger', 'pop-info'], debuff: ['debuff', 'pop-mult'], shatter: ['shatter', 'pop-mult'] }[e.kind] || ['btn', 'pop-info'];
      audio.play(snd); if (el) pop(el, e.text, cls);
      await sleep(e.kind === 'xmult' ? gap * 1.4 : gap);
    }
    if (token !== ui.token) return;
    if (typeof e.chips === 'number') $('rv-c').textContent = fmt(e.chips);
    if (typeof e.mult === 'number') $('rv-m').textContent = fmt(e.mult) === '0' ? '0' : +e.mult.toFixed(e.mult < 100 ? 1 : 0);
  }
  $('rv-t').textContent = `= ${fmt(plan.handTotal)}`;
  audio.play('score_total');
  $('rv-score').textContent = fmt(before + plan.handTotal);
  const p = Math.min(1, run.roundScore / run.targetScore);
  $('rv-track').firstElementChild.style.width = `${p * 100}%`; $('rv-track').classList.toggle('done', p >= 1);
  if (plan.handTotal >= run.targetScore * 0.5) { const f = $('side-l'); f.classList.add('hit'); setTimeout(() => f.classList.remove('hit'), 450); }
  await sleep(720); if (token !== ui.token) return;
  const res = g.finishHand();
  drop(pa); pa.replaceChildren(); math.innerHTML = '';
  updFight();
  if (run.phase === 'play') {
    if (res.notes?.length) { say(foeSays(res.notes.join('；'))); audio.play('debuff'); await sleep(Math.min(1500, 600 + res.notes.join('').length * 22)); }
    else if (run.handsLeft === 1) say(`${foeName(g.challenger)}只剩最後一手。`);
    else say('');
  }
}
function castTrick() {
  const id = game.tricks[ui.trick];
  const r = game.useTrick(id);
  if (!r) return;
  ui.trick = null; ui.extend = 700;
  feats.add('r_tricks'); feats.put('r_trickset', id); feats.scan();
  audio.play('spectral');
  updFight(); updTricks();
  say(`${TRICK_MAP[id].name}：${r.msg}${r.back ? '（倒影：這張回到你手上）' : ''}`, true);
  $('rv-chips').textContent = game.chips;
}

function shopLine(log) {
  const nm = { joker: (id) => JOKER_MAP[id].name, planet: (id) => PLANET_MAP[id].name, tarot: (id) => TAROT_MAP[id].name, spectral: (id) => SPECTRAL_MAP[id].name, voucher: (id) => VOUCHER_MAP[id].name, pack: (id) => PACK_MAP[id].name };
  const out = [];
  for (const x of log) {
    if (x.t === 'joker') out.push(`<div class="rv-buy">${jokerCard(x.id)}<span>${x.pack ? '開包拿到' : '買了'}<br>${nm.joker(x.id)}</span></div>`);
    else if (x.t === 'swap') out.push(`<div class="rv-buy">${jokerCard(x.id)}<span>賣掉${nm.joker(x.out)}<br>換成${nm.joker(x.id)}</span></div>`);
    else if (x.t === 'voucher') out.push(`<div class="rv-buy"><span>優惠券：${nm.voucher(x.id)}</span></div>`);
    else if (x.t === 'planet') out.push(`<div class="rv-buy"><span>${HANDS[PLANET_MAP[x.id].hand].name} 升級</span></div>`);
  }
  return out.length ? `<div class="rv-buys">${out.slice(0, 8).join('')}</div>` : '<p class="c">他空著手走出商店。</p>';
}
const jokerCard = (id) => `<div class="g-card rv-mini"><div class="card-face">${art(`joker|${id}`, 'card-canvas')}</div></div>`;
function settledSheet(o) {
  const g = game, d = g.def(), f = guardFace();
  if (o.end) { endSheet(o); return; }
  audio.play(o.won ? 'win' : 'lose');
  const next = o.rematch ? '他爬起來了，再打一場' : g.next === 'floor' ? '這一關結束' : `下一場：${SLOT_NAMES[o.slot + 1]}`;
  const lines = [];
  if (o.won) {
    lines.push(`<li><span>得分</span><b>${fmt(o.score)} / ${fmt(o.target)}</b></li>`, `<li><span>他賺到</span><b>$${o.pay}</b></li>`);
    if (o.chips) lines.push(`<li><span>逼到最後一手，你多拿</span><b>${o.chips} 枚黑籌碼</b></li>`);
  } else {
    lines.push(`<li><span>得分</span><b>${fmt(o.score)} / ${fmt(o.target)}</b></li>`, `<li><span>膽量</span><b class="bad">−${o.nerve}　剩 ${g.nerve}</b></li>`, `<li><span>你多拿</span><b>${o.chips} 枚黑籌碼</b></li>`);
    if (o.grit) lines.push(`<li><span>${o.grit}</span></li>`);
  }
  for (const n of (o.notes || []).slice(0, 3)) lines.push(`<li><span>${foeSays(n)}</span></li>`);
  openSheet(`<h2><small>${SLOT_NAMES[o.slot]}・${o.name}</small>${o.won ? '他過關了' : `${foeName(d.id)}倒下了！`}</h2>
    <div class="rv-pic ${o.won ? '' : 'sad'}">${art(`char|${d.id}|full|duel`)}</div>
    <p class="q">${pickLine(o.won ? d.win : d.lose)}</p>${o.won && guard() ? `<p class="c">${f.name}：${f.out}</p>` : ''}
    <ul class="rv-lines">${lines.join('')}</ul><h3>接著他逛了商店</h3>${shopLine(o.shop || [])}${btn(next, 'next')}`, async (k) => {
    if (k !== 'next') return;
    g.advance();
    if (g.phase === 'ready') { closeSheet(); fight(); } else ruleSheet();
  });
}
function ruleSheet() {
  audio.play('story');
  const last5 = game.floor + 1;
  openSheet(`<h2><small>他上到第 ${last5} 關了</small>立一條家規</h2><p class="c">挑一條，從下一關開始一直有效。</p><div class="rv-rules">${game.offer.map((id) => {
    const r = RULE_MAP[id];
    return `<button class="rv-rule" data-do="rule" data-v="${id}">${art(`ev|${r.icon}`)}<span><b>${r.name}${game.has(id) ? `（第 ${game.has(id) + 1} 條）` : ''}</b><span>${r.desc}</span></span></button>`;
  }).join('')}</div>`, async (k, v) => {
    if (k !== 'rule') return;
    audio.play('buy');
    await loading('他正在上樓…');
    game.takeRule(v);
    ui.sel = null;
    floorIntro();
  });
}
function endSheet(o) {
  const g = game, d = g.def(), won = g.phase === 'won', M = g.masterDef();
  scene(won ? 'victory' : 'gameover', won ? { c1: [0.62, 0.42, 0.10], c2: [0.42, 0.10, 0.28], c3: [0.08, 0.04, 0.08] } : MOOD, won ? 0.5 : 0.2);
  audio.play(won ? 'legend' : 'lose');
  const best = Object.entries(g.stats.staff).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1])[0];
  const un = g.unlocked || { challengers: [], masters: [] };
  openSheet(`<h2><small>第 ${g.endFloor} 關・${SLOT_NAMES[g.slot]}</small>${won ? '他下樓了' : '他坐上了你的椅子'}</h2>
    ${won ? `<div class="rv-rank" aria-label="評價 ${g.rank}">${g.rank}</div>` : `<div class="rv-pic big">${art(`char|${d.id}|full|duel`)}</div>`}
    <p class="q">${won ? d.out : `「${foeName(d.id)}」三個字，從此刻在你的桌上。`.replace('三個字，', '')}</p>
    ${won ? '' : `<p class="c">${BOSS_LORE[M.id].defeat}</p>`}
    <ul class="rv-lines"><li><span>擊倒次數</span><b>${g.stats.falls}</b></li><li><span>逼到最後一手</span><b>${g.stats.lastHands}</b></li><li><span>上鉤的奇遇</span><b>${g.stats.baited}</b></li><li><span>用掉的暗手</span><b>${g.stats.tricks}</b></li>
      ${best ? `<li><span>最佳手下</span><b>${BOSS_MAP[best[0]].name}（擊倒 ${best[1]} 次）</b></li>` : ''}<li><span>他的最高一手</span><b>${fmt(g.stats.best)}</b></li></ul>
    ${un.challengers.map((id) => `<p class="q">新的挑戰者上門：${foeName(id)}</p>`).join('')}${un.masters.map((id) => `<p class="q">可以扮演新的魔王：${MASTER_MAP[id].name}</p>`).join('')}
    ${btn(won ? '再開一桌' : '再來一次', 'again')}${btn('回到門口', 'title', 'b-dark b-md')}`, (k) => {
    if (k === 'again') { closeSheet(); if (un.challengers[0]) ui.challenger = un.challengers[0]; if (won && un.challengers[0]) { saveOpts(); renderTitle(); } else begin(); }
    if (k === 'title') { closeSheet(); renderTitle(); }
  });
}

// ===== Taps =====
main.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  audio.unlock();
  const act = b.dataset.act, id = b.dataset.id, uid = b.dataset.uid;
  const at = b.dataset.at === undefined ? null : /^\d$/.test(b.dataset.at) ? +b.dataset.at : b.dataset.at;
  switch (act) {
    case 'master': case 'challenger': {
      const open = act === 'master' ? masterOpen(id) : challengerOpen(id);
      if (!open) {
        audio.play('debuff');
        openSheet(`<h2>${act === 'master' ? MASTER_MAP[id].name : '還沒上門'}</h2><p class="c">${act === 'master' ? `趕走 ${masterNeeds(id)} 位不同的挑戰者之後，就能扮演。` : '每趕走一位新的挑戰者，下一位才會上門。'}</p>${btn('知道了', 'close', 'b-dark b-md')}`, null, true);
        return;
      }
      audio.play('select'); ui[act] = id; saveOpts(); renderTitle(); break;
    }
    case 'start': audio.play('btn'); saveOpts(); begin(); break;
    case 'resume': audio.play('btn'); resume(); break;
    case 'help': audio.play('btn'); helpSheet(); break;
    case 'feats': audio.play('btn'); featsSheet(); break;
    case 'menu': audio.play('btn'); menuSheet(); break;
    case 'intel': audio.play('btn'); intelSheet(); break;
    case 'guard': audio.play('btn'); guardSheet(); break;
    case 'card': audio.play(ui.sel === uid ? 'deselect' : 'select'); ui.sel = ui.sel === uid ? null : uid; renderPlan(); revealSpots(); break;
    case 'slot': case 'spot': tapPlace(at, uid); break;
    case 'back': { const w = placeOf(ui.sel); if (w !== null) { game.unplace(w); audio.play('deselect'); renderPlan(); } break; }
    case 'redraw': { const c = game.redraw(ui.sel); if (c) { ui.sel = c.uid; audio.play('reroll'); renderPlan(); } break; }
    case 'crystal': useCrystal(); break;
    case 'open': askOpen(); break;
    case 'pause': ui.paused = !ui.paused; audio.play('btn'); updCtrl(); break;
    case 'speed': ui.speed = ui.speed === 1 ? 2 : ui.speed === 2 ? 4 : 1; audio.play('btn'); saveOpts(); updCtrl(); break;
    case 'skip': ui.skip = true; ui.paused = false; ui.trick = null; audio.play('btn'); break;
    case 'trick': { const i = +b.dataset.i; ui.trick = ui.trick === i ? null : i; audio.play('select'); updTricks(); break; }
    case 'usetrick': castTrick(); break;
  }
});
// On a short screen the board may be scrolled away when a card is picked from the hand
function revealSpots() {
  if (!ui.sel) return;
  const w = main.querySelector('.want'), box = main.querySelector('.rv-scroll');
  if (!w) return;
  const a = w.getBoundingClientRect(), b = box.getBoundingClientRect();
  const info = main.querySelector('.rv-info').getBoundingClientRect(); // it stays put at the bottom and must not cover them
  const floor = info.top > a.top - 1 && info.left < a.right && info.right > a.left ? info.top : b.bottom;
  if (a.top < b.top || a.bottom > floor) box.scrollTop += a.top - b.top - 6;
}
function tapPlace(at, uid) {
  const c = ui.sel ? findCard(ui.sel) : null, from = c ? placeOf(c.uid) : null;
  const cur = typeof at === 'number' ? game.plan.slots[at] : game.plan[at];
  if (c && from === null) {
    const r = game.place(c.uid, at);
    if (r.ok) { audio.play('card'); ui.sel = null; renderPlan(); }
    else { audio.play('debuff'); const chip = $('rv-chips'); if (/籌碼/.test(r.why || '')) { chip.classList.remove('no'); void chip.offsetWidth; chip.classList.add('no'); } pop(main.querySelector(`[data-at="${at}"]`) || chip, r.why || '放不進去', 'pop-mult'); }
    return;
  }
  if (typeof from === 'number' && typeof at === 'number' && from !== at) { // move a posted guard to another fight
    if (game.swapSlots(from, at)) { audio.play('card'); ui.sel = null; renderPlan(); return; }
  }
  if (cur && cur.type !== 'seat') { ui.sel = ui.sel === cur.uid ? null : cur.uid; audio.play('select'); renderPlan(); return; }
  if (cur?.type === 'seat') seatSheet();
}
function seatSheet() {
  { const M = game.masterDef(), B = BOSS_MAP[M.id]; openSheet(`<h2><small>親自坐鎮</small>${M.name}</h2><div class="rv-pic">${art(`boss|${M.id}|full|duel`)}</div><p>${fromYourSide(B.desc)}。</p>${B.phase2 ? `<p>分數過半之後：${fromYourSide(B.phase2)}。</p>` : ''}<p><b>${M.perk}</b>：${M.perkDesc}</p>${btn('知道了', 'close', 'b-dark b-md')}`, null, true); }
}
// During a fight: what the one at the table does, and what else is in force on this floor
function guardSheet() {
  const c = guard(), v = game.plan.venue && VENUE_MAP[game.plan.venue.id];
  if (c?.type === 'seat') { seatSheet(); return; }
  const b = c && game.bossFor(c), f = c && FACTIONS[FACTION_OF[c.id]];
  openSheet(`<h2><small>${SLOT_NAMES[game.slot]}${f ? `・${mark(f)}${f.name}` : ''}</small>${b ? b.name : '沒人看守'}</h2>
    ${b ? `<div class="rv-pic">${art(`boss|${c.id}|full||${c.form === 'a' ? '' : c.form}`)}</div><p>${aside(b.desc)}。</p><p>${b.weakKind === 'none' ? '沒有破綻。' : `${b.weakTag || '破綻'}：${aside(b.weak || '無')}。`}</p>${game.run.bossBroken ? '<p class="q">破綻已經被他打中，能力失效了。</p>' : ''}` : '<p class="c">這一桌只有目標分數。</p>'}
    ${v ? `<h3>場地・${v.name}</h3><p>${v.desc}</p>` : ''}${btn('回到牌桌', 'close', 'b-dark b-md')}`, null, true);
}
function askOpen() {
  const g = game, affordable = g.cards.some((c) => c.type === 'staff' && g.costOf(c) <= g.chips);
  const hole = g.plan.slots.some((s) => !s);
  if (hole && affordable && !ui.asked) {
    ui.asked = true;
    openSheet(`<h2>有一桌沒人看守</h2><p class="c">你還有 ${g.chips} 枚黑籌碼，手上也有派得出去的人。要這樣開門嗎？</p>${btn('就這樣開門', 'go', 'b-red b-lg')}${btn('回去佈置', 'close', 'b-dark b-md')}`, (k) => { if (k === 'go') { closeSheet(); openDoors(); } }, true);
    return;
  }
  openDoors();
}
document.addEventListener('visibilitychange', () => { if (document.hidden && game?.phase === 'fight') { ui.paused = true; updCtrl(); } });

// iOS only lets sound start (or start again) from inside a tap
for (const type of ['pointerdown', 'touchend', 'click']) window.addEventListener(type, () => audio.unlock(), { passive: true });
// A mouse wheel moves the rows of cards sideways
main.addEventListener('wheel', (e) => {
  const row = e.target.closest('.rv-hand, .rv-row');
  if (!row || row.scrollWidth <= row.clientWidth || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  row.scrollLeft += e.deltaY; e.preventDefault();
}, { passive: false });

renderTitle();
