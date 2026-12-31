// 反向小丑牌 — the page: naming three leaders, getting ready for each guest, the duel, and the sheets in between.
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
  JOKER_MAP, HANDS, SUITS, SUIT_INFO, RANK_LABEL, RANK_CHIPS, DECKS, RARITY_INFO, EDITIONS, SEALS, PLANET_MAP, TAROT_MAP, VOUCHER_MAP, BOSS_MAP, BOSS_FORMS,
} from '../data.js';
import {
  FACTIONS, FACTION_OF, MASTERS, MASTER_MAP, LEADERS, leaderColor, leadBoss, leadOf, leadKey, formsOf, ruleText, VENUE_MAP, TRAP_MAP, TRICK_MAP, RULE_MAP, LURES,
  CHALLENGERS, CHALLENGER_MAP, TRICK_CAP, HOME_BONUS, PACT, PROMOTE, FULL_ROUND, FORM_WINS, SHE,
} from './data.js';
import { DICE } from './leaders.js';
import { House, loadMeta, saveMeta, credit, leaderOpen, leaderNeeds, formOpen } from './game.js';
import { loadMeta as loadMainMeta } from '../engine.js';
import { Book } from '../achievements.js';
import { announce, renderAchievements } from '../achievementsView.js';

const $ = (id) => document.getElementById(id);
const main = $('rv-main'), sheet = $('rv-sheet'), sheetCard = $('rv-sheet-card');
const bg = new SwirlBG($('bg-canvas'));
const audio = new AudioEngine();
const OPT_KEY = 'jester_reverse_opts_v1';

let game = null;
const ui = { team: [{ id: 'house' }, { id: 'wall' }, { id: 'hook' }], sel: null, speed: 1, sort: 'rank', auto: false, trick: null, token: 0, busy: false, sheetAct: null, picked: [], tab: 'top', said: '' };
try {
  const o = JSON.parse(localStorage.getItem(OPT_KEY) || '{}');
  if (Array.isArray(o.team) && o.team.length === 3 && o.team.every((l) => LEADERS.includes(l?.id))) ui.team = o.team.map((l) => ({ id: l.id, form: l.form || 'a' }));
  for (const k of ['speed', 'sort', 'auto']) if (o[k]) ui[k] = o[k];
} catch {}
const saveOpts = () => { try { localStorage.setItem(OPT_KEY, JSON.stringify({ team: ui.team, speed: ui.speed, sort: ui.sort, auto: ui.auto })); } catch {} };

// ===== Achievements =====
const feats = new Book('rev', { onUnlock: (list, quiet) => announce(list, quiet, { play: () => audio.play('legend'), open: featsSheet }) });
function featOpen(before) {
  const p = game.plan;
  if (p.venue) feats.put('r_venues', p.venue.id);
  if (p.trap) {
    feats.put('r_traps', p.trap.id);
    if (game.trapResult?.bit && !TRAP_MAP[p.trap.id].forced) feats.add('r_bait');
    const left = new Set(game.run.jokers.map((j) => j.uid));
    feats.fire('r_trap', { game, lost: before.find((j) => !left.has(j.uid))?.id });
  } else feats.scan();
}
function featSettle(out) {
  const id = out.leader.id, f = FACTION_OF[id];
  let pact = 0;
  if (out.won) {
    feats.add('r_falls'); feats.best('r_night', game.sent); feats.put('r_beaten', out.who);
    feats.put(f ? 'r_staff' : 'r_masters', id);
    if (f) pact = game.standing().filter((l) => FACTION_OF[l.id] === f).length;
    if (f && out.venue && VENUE_MAP[out.venue].home === f) feats.add('r_home');
    if (out.hot) feats.add('r_counter');
  }
  feats.fire('r_fight', { game, out, pact });
  if (out.end) feats.fire('r_end', { game });
}
function featsSheet() {
  openSheet(`<h2>成就</h2><div id="rv-feats"></div>${btn('關上', 'close', 'b-dark b-md')}`, null, true);
  renderAchievements($('rv-feats'), { main: new Book('main', { meta: loadMainMeta }), rev: feats }, 'rev');
}

// ===== Small helpers =====
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const foeSays = (s) => String(s).replace(/你/g, '他'); // the engine talks to whoever is climbing; that is not you
const sleep = (ms) => new Promise((r) => setTimeout(r, ui.skip ? 0 : Math.max(16, ms / ui.speed)));
const frame = () => new Promise((r) => requestAnimationFrame(r));
function fmt(n) {
  n = Math.round(n);
  if (n >= 1e9) return n.toExponential(2).replace('+', '');
  if (n >= 1e7) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  return n.toLocaleString();
}
const times = (k) => `×${k >= 1000 ? fmt(k) : k >= 100 ? Math.round(k) : k >= 10 ? +k.toFixed(1) : +k.toFixed(2)}`;
const deckColor = (id) => (DECKS.find((d) => d.id === id) || DECKS[0]).color;
const foeName = (id) => CHARACTERS[id].name;
const pct = (v) => `${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)}%`;
const pickLine = (a) => a[Math.floor(Math.random() * a.length)];
const cardLabel = (c) => `${SUIT_INFO[c.suit].name} ${RANK_LABEL[c.rank]}`;

// The page says 他 for whoever is climbing; for five of them that should be 她. What the leaders say
// or do is about somebody else, so aside() keeps their pronouns out of it.
const aside = (s) => String(s).replace(/他/g, '\uE001');
const voice = (s) => (game?.challenger && SHE.includes(game.challenger) ? String(s).replace(/他/g, '她') : String(s)).replace(/\uE001/g, '他');

// Leaders: who they are, how they raise your multiplier, what they do to the challenger
const mark = (x) => em(x.icon, x.color);
const deptOf = (id) => (FACTION_OF[id] ? FACTIONS[FACTION_OF[id]] : null);
const leadName = (l) => leadBoss(l).name;
const dept = (id) => { const f = deptOf(id); return f ? `${mark(f)}${f.name}` : `${em('pride', MASTER_MAP[id].color)}塔頂`; };
const abilityOf = (l) => { const b = leadBoss(l); return b.his ? b.desc : aside(b.desc); };
const formName = (id, f) => (f === 'a' ? '原招' : (BOSS_FORMS[id] || []).find((x) => x.id === f)?.tag || f);
const auraOf = (id) => MASTER_MAP[id]?.perkDesc || '';
const bornWith = (l) => `<b class="bw">×${leadOf(l).m}</b>`;

// Canvases carry what they show in data-art, so markup can stay plain strings.
const art = (spec, cls = '') => `<canvas ${cls ? `class="${cls}"` : ''} data-art="${spec}" aria-hidden="true"></canvas>`;
const bossArt = (l, how = 'avatar', mood = '') => art(`boss|${l.id}|${how}|${mood}|${l.form && l.form !== 'a' ? l.form : ''}`);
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
window.addEventListener('resize', () => { bg.resize(); lay($('rv-cards')); lay($('rv-mine')); });
const MOOD = { c1: [0.42, 0.10, 0.24], c2: [0.24, 0.10, 0.36], c3: [0.07, 0.03, 0.08] };
const dim = (t) => ({ c1: t.c1.map((x) => x * 0.72), c2: t.c2.map((x) => x * 0.7), c3: t.c3.map((x) => x * 0.7) });
const hour = () => chapterFor(Math.min(8, Math.ceil((game?.wave || 1) * 8 / FULL_ROUND))).tint; // the night gets later as they keep coming
function scene(track, pal = MOOD, speed = 0.3) { audio.setMode(track); bg.setPalette(pal, speed); }

// ===== Sheets =====
function openSheet(html, act = null, dismiss = false) {
  const same = !sheet.classList.contains('hidden') && ui.sheetAct === act && act, top = sheetCard.scrollTop;
  put(sheetCard, html);
  ui.sheetAct = act; ui.sheetDismiss = dismiss;
  sheet.classList.remove('hidden');
  if (same) { sheetCard.scrollTop = top; return; }
  sheetCard.scrollTop = 0;
  sheetCard.style.animation = 'none'; void sheetCard.offsetWidth; sheetCard.style.animation = '';
  sheetCard.querySelector('button')?.focus({ preventScroll: true });
}
function closeSheet() { sheet.classList.add('hidden'); drop(sheetCard); sheetCard.innerHTML = ''; ui.sheetAct = null; }
sheet.addEventListener('click', (e) => {
  if (e.target === sheet) { if (ui.sheetDismiss) closeSheet(); return; }
  const b = e.target.closest('[data-do]');
  if (!b || b.disabled) return;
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
  const m = loadMeta(); if (!m.helped) { m.helped = true; saveMeta(m); }
  const li = (icon, t) => `<li>${art(`ev|${icon}`)}<span>${t}</span></li>`;
  openSheet(`<h2><small>換你坐莊</small>怎麼玩</h2><ul class="rv-help">
    ${li('joker_union', '你是莊家。先<b>指定三名首領</b>，挑戰者會隨機排隊，一個接一個自動上樓。')}
    ${li('cardsharp', '每位挑戰者和你對決一場：你出一手，他出一手。<b>你累積的分數就是他的目標</b>，手都打完還沒追上，他就下樓。')}
    ${li('high_roller', '莊家沒有小丑牌，只有<b>自身倍率</b>：得分 = 籌碼 × 牌型倍率 × 自身倍率。坐鎮的首領不同，加成的方法也不同。')}
    ${li('meteor_shower', '再來就靠<b>干擾</b>：首領自己的能力、開場前用黑籌碼放的場地和奇遇，還有每一輪可以使 1 張的<b>暗手</b>。他出牌時點一下牌桌可以快轉。')}
    ${li('rockslide', '他追上了，坐鎮的首領就<b>倒下</b>，他會接著挑戰下一位。<b>三名首領都倒下</b>，這一晚就結束。')}
    ${li('twin_dealers', '<b>同部門</b>的首領一起站著有默契加成。<b>塔頂</b>的首領沒有部門，但只要還站著就一直有「在場」效果。')}
    ${li('stray_cat', '連續上場會<b>累</b>，每多一場倍率 −8%，休息一場就恢復。黑籌碼也能<b>提拔</b>首領，倍率永久 +12%。')}
    ${li('professor', '每趕走 2 位，就能立一條<b>家規</b>。越晚上樓的越強，看你一晚能趕走幾位。')}
  </ul>${btn('知道了', 'close')}`, null, true);
}

// ===== Title: name your three leaders =====
function leadRow(l, i) {
  const m = MASTER_MAP[l.id];
  return `<button class="rv-lead" style="--c:${leaderColor(l.id)}" data-act="choose" data-i="${i}" aria-label="第 ${i + 1} 位首領：${leadName(l)}，點一下換人">
    <span class="pic">${bossArt(l)}</span>
    <span class="tx"><b>${leadName(l)}<small>${dept(l.id)}</small></b>
      <span class="r"><i class="tg m">倍率</i>${bornWith(l)}${ruleText(l.id)}</span>
      <span class="r"><i class="tg x">干擾</i>${abilityOf(l)}</span>
      ${m ? `<span class="r"><i class="tg a">在場</i>${m.perkDesc}</span>` : ''}</span>
    <span class="sw">換人</span></button>`;
}
function teamNote(team) {
  const n = {};
  for (const l of team) if (FACTION_OF[l.id]) n[FACTION_OF[l.id]] = (n[FACTION_OF[l.id]] || 0) + 1;
  const pact = Object.entries(n).filter(([, k]) => k >= 2).map(([f, k]) => `${mark(FACTIONS[f])}${FACTIONS[f].name}默契 ×${k}：倍率 ${pct(PACT[k])}`);
  return pact.length ? pact.join('　') : '選同部門的首領有默契加成：2 位 +20%、3 位 +50%。';
}
function tidyTeam(m) { // whoever is not here yet gives way to someone who is
  const ok = (l) => leaderOpen(l.id, m);
  ui.team = ui.team.map((l) => ({ id: l.id, form: formOpen(l.id, l.form || 'a', m) && formsOf(l.id).includes(l.form || 'a') ? l.form || 'a' : 'a' }));
  const used = new Set();
  ui.team = ui.team.map((l) => {
    const keep = ok(l) && !used.has(l.id) ? l : { id: ['house', 'wall', 'hook', 'crown'].find((x) => !used.has(x) && !ui.team.some((y) => y !== l && y.id === x)) || LEADERS.find((x) => !used.has(x) && leaderOpen(x, m)), form: 'a' };
    used.add(keep.id); return keep;
  });
}
function renderTitle() {
  ui.token++; ui.move = null;
  game = null;
  const m = loadMeta(), saved = House.load();
  feats.scan();
  tidyTeam(m);
  const open = LEADERS.filter((id) => leaderOpen(id, m)).length;
  scene('title');
  const top = main.querySelector('.rv-scroll')?.scrollTop || 0;
  put(main, `
    <div class="rv-scroll rv-title">
      <header class="rv-head">
        <h1 class="rv-logo"><b>反向</b><span>小丑牌</span><img src="./icons/icon-192.png" width="64" height="64" alt="" /></h1>
        <div class="rv-tag">這一次，你坐在牌桌的另一邊。</div>
      </header>
      <div class="rv-h">指定三名首領 <span><small>${open} / ${LEADERS.length} 位</small><button class="b-btn b-dark b-xs" data-act="shuffle">隨機</button></span></div>
      <div class="rv-team">${ui.team.map(leadRow).join('')}</div>
      <div class="rv-pact">${teamNote(ui.team)}</div>
      <div class="rv-h">會上樓的挑戰者 <small>累計趕走 ${m.total} 位${m.best ? `・最多一晚 ${m.best} 位` : ''}</small></div>
      <div class="rv-guests">${CHALLENGERS.map((c) => {
        const n = m.sent[c.id] || 0;
        return `<button data-act="guest" data-id="${c.id}" aria-label="${foeName(c.id)}，趕走過 ${n} 次" style="--c:${deckColor(c.id)}">${art(`char|${c.id}|avatar`)}${n ? `<i>${n}</i>` : ''}</button>`;
      }).join('')}</div>
    </div>
    <div class="rv-go">
      ${saved ? `<div class="pair"><button class="b-btn b-orange b-md" data-act="resume">繼續<small>已趕走 ${saved.sent} 位</small></button><button class="b-btn b-red b-md" data-act="start">重新開門</button></div>`
    : '<button class="b-btn b-red b-lg" data-act="start">開門坐莊</button>'}
      <div class="two"><button class="b-btn b-dark b-md" data-act="help">玩法</button><button class="b-btn b-gold b-md" data-act="feats">成就 ${feats.done()}/${feats.total()}</button><a class="b-btn b-blue b-md" href="../">小丑牌</a></div>
    </div>`);
  main.querySelector('.rv-scroll').scrollTop = top;
  if (!m.helped && !ui.helped) { ui.helped = true; helpSheet(); }
}
const TABS = () => [['top', '塔頂', 'pride', '#eab308'], ...Object.entries(FACTIONS).map(([k, f]) => [k, f.name, f.icon, f.color])];
function chooseSheet(i, keepTab = false) {
  const cur = ui.team[i], m = loadMeta();
  if (!keepTab) ui.tab = FACTION_OF[cur.id] || 'top';
  const act = (k, v) => {
    if (k === 'tab') { ui.tab = v; chooseSheet(i, true); sheetCard.scrollTop = 0; return; }
    if (k === 'take') {
      const [id, form] = v.split('|'), j = ui.team.findIndex((l) => l.id === id);
      if (j >= 0 && j !== i) ui.team[j] = ui.team[i];
      ui.team[i] = { id, form: form || 'a' };
      audio.play('card'); saveOpts();
      closeSheet(); renderTitle();
    }
  };
  ui.chooseAct = act;
  const ids = ui.tab === 'top' ? MASTERS.map((x) => x.id) : FACTIONS[ui.tab].ids;
  openSheet(`<h2><small>第 ${i + 1} 位首領</small>誰來坐鎮？</h2>
    <div class="rv-tabs" role="tablist">${TABS().map(([k, n, icon, c]) => `<button role="tab" aria-selected="${k === ui.tab}" class="${k === ui.tab ? 'on' : ''}" style="--c:${c}" data-do="tab" data-v="${k}">${em(icon)}<span>${n}</span></button>`).join('')}</div>
    ${ui.tab === 'top' ? '<p class="c sm">塔頂的首領沒有部門默契，但只要還站著，「在場」效果就一直有效。</p>' : ''}
    <div class="rv-pool">${ids.map((id) => {
      const open = leaderOpen(id, m), at = ui.team.findIndex((l) => l.id === id), here = at === i, form = at >= 0 ? ui.team[at].form : 'a', l = { id, form }, wins = m.leads[id] || 0;
      if (!open) return `<div class="rv-lead off" style="--c:#6a4d72"><span class="pic">${bossArt({ id })}<span class="lk">${em('lock')}</span></span><span class="tx"><b>${leadName({ id })}</b><span class="r">再趕走 ${leaderNeeds(id, m)} 位挑戰者，就會來報到。</span></span></div>`;
      const forms = formsOf(id);
      return `<div class="rv-lead ${here ? 'on' : ''}" style="--c:${leaderColor(id)}"><span class="pic">${bossArt(l)}</span>
        <span class="tx"><b>${leadName(l)}${wins ? `<small>趕走過 ${wins} 位</small>` : ''}</b>
          <span class="r"><i class="tg m">倍率</i>${bornWith(l)}${ruleText(id)}</span><span class="r"><i class="tg x">干擾</i>${abilityOf(l)}</span>
          ${auraOf(id) ? `<span class="r"><i class="tg a">在場</i>${auraOf(id)}</span>` : ''}
          <span class="pk">${(forms.length > 1 && formOpen(id, 'b', m) ? forms : ['a']).map((f) => `<button class="b-btn ${here && form === f ? 'b-gold' : 'b-dark'} b-xs" data-do="take" data-v="${id}|${f}">${forms.length > 1 && formOpen(id, 'b', m) ? formName(id, f) : here ? '已指定' : at >= 0 ? '換到這一位' : '指定'}</button>`).join('')}
          ${forms.length > 1 && !formOpen(id, 'b', m) ? `<em>再趕走 ${FORM_WINS - wins} 位，練出 ${forms.length - 1} 種新招</em>` : ''}</span></span></div>`;
    }).join('')}</div>${btn('回去', 'close', 'b-dark b-md')}`, act, true);
}
function guestSheet(id) {
  const c = CHALLENGER_MAP[id], ch = CHARACTERS[id], n = loadMeta().sent[id] || 0;
  const say = (s) => (SHE.includes(id) ? s.replace(/他/g, '她') : s);
  openSheet(`<h2><small>${ch.title}</small>${ch.name}</h2><div class="rv-pic">${art(`char|${id}|full`)}</div><p class="c">${say(c.read)}</p>
    <div class="rv-stats c">${Object.entries(LURES).map(([k, l]) => `<span>${mark(l)}${l.name} ${'●'.repeat(c.traits[k]) || '—'}</span>`).join('')}</div>
    <p class="c">${n ? `趕走過 ${n} 次。` : '還沒有被你趕走過。'}</p>${btn('知道了', 'close', 'b-dark b-md')}`, null, true);
}

function begin() {
  if (House.load() && !ui.sure) {
    openSheet(`<h2>放棄上一晚？</h2><p class="c">上一晚還沒結束。重新開門，那一晚就不見了。</p>${btn('重新開門', 'yes', 'b-red b-lg')}${btn('回去', 'close', 'b-dark b-md')}`, (k) => { if (k === 'yes') { ui.sure = true; closeSheet(); begin(); } }, true);
    return;
  }
  ui.sure = false;
  House.clear();
  game = new House(ui.team);
  arrive();
}
async function loading(text) {
  openSheet(`<h2>${text}</h2><div class="rv-think busy"><i></i></div>`);
  await frame(); await frame();
}
// The next one is on the stairs. He plays his whole climb before he knocks, so give the page a moment.
async function arrive() {
  const who = game.queue[0], again = game.stats.sent.includes(who);
  audio.play('story');
  await loading(game.wave ? (again ? '這個腳步聲，你認得…' : '又有人推開一樓的門…') : '有人推開了一樓的門…');
  const token = ui.token, g = game; let t = performance.now();
  await g.callSoftly(async () => { if (performance.now() - t > 22) { await frame(); t = performance.now(); } });
  if (token !== ui.token || game !== g) return;
  ui.sel = null;
  closeSheet(); renderPlan();
}
function resume() {
  game = House.load();
  if (!game) { renderTitle(); return; }
  ui.sel = null;
  goOn();
}
function goOn() {
  const p = game.phase;
  if (p === 'call') arrive();
  else if (p === 'plan') renderPlan();
  else if (p === 'trap') { renderPlan(); trapSheet(); }
  else if (p === 'ready' || p === 'duel') duel();
  else if (p === 'settled') { game.advance(); goOn(); }
  else if (p === 'rule') { renderPlan(true); ruleSheet(); }
  else renderTitle();
}

// ===== Getting ready for a guest =====
function topBar() {
  return `<div class="rv-bar"><div class="rv-floor">第 ${game.wave} 位挑戰者<small>已趕走 ${game.sent} 位</small></div>
    <span class="rv-chip rv-num" id="rv-chips" aria-label="黑籌碼">${game.chips}</span>
    <button class="rv-ico" data-act="menu" aria-label="選單">☰</button></div>`;
}
const jokerMini = (j) => `<div class="g-card rv-mini ${j.ed ? `ed-${j.ed}` : ''} ${game.run.isJokerDisabled(j) ? 'dead' : ''}" data-uid="${j.uid}"><div class="card-face">${art(`joker|${j.id}`, 'card-canvas')}</div></div>`;
function jokerRow() {
  const run = game.run, max = run.getMaxJokers();
  return run.jokers.map(jokerMini).join('') + Array.from({ length: Math.max(0, max - run.jokers.length) }, () => '<div class="g-card rv-mini void"></div>').join('');
}
const levelOf = () => ([[0.7, '偏弱'], [1.35, '普通'], [1.9, '有點強']].find(([k]) => game.level < k) || [0, '很強'])[1];
function foePanel() {
  const d = game.def(), i = game.intel(), run = game.run;
  const suits = SUITS.map((s) => `${SUIT_INFO[s].symbol}${i.suits[s]}`).join(' ');
  const wait = game.queue.slice(0, 3).reverse();
  return `<div class="rv-stairs" aria-label="樓梯間，後面還有 ${wait.map(foeName).join('、')}">${wait.map((id, k) => `<span class="st s${k}">${art(`char|${id}|avatar`)}</span>`).join('')}<span class="st now" style="--c:${deckColor(d.id)}"><span><b>${foeName(d.id)}</b>${game.again ? '又上樓了' : '上樓了'}</span></span></div>
    <button class="rv-card rv-foe" data-act="intel" aria-label="查看${foeName(d.id)}的情報">
    <div class="rv-face" style="--c:${deckColor(d.id)}">${art(`char|${d.id}|avatar`)}</div>
    <div><div class="l1">一場約 ${fmt(game.weight)} 分<small>${levelOf()}</small><span class="money rv-num">$${run.money}</span></div>
      <div class="rv-jokers">${jokerRow()}</div></div>
    <div class="l2"><span>${i.hands[0] ? `最常打${i.hands[0].name} Lv.${i.hands[0].lv}` : '還沒出過牌'}</span><span>${suits}</span><span class="more">情報 ›</span></div></button>`;
}
function cardColor(c) { return c.type === 'venue' ? FACTIONS[VENUE_MAP[c.id].home].color : LURES[TRAP_MAP[c.id].lure]?.color || '#64748b'; }
function cardHtml(c) {
  const poor = game.costOf(c) > game.chips + (game.plan[c.type] ? game.costOf(game.plan[c.type]) : 0);
  const hot = game.counter(c), dud = hot ? null : game.dud(c), d = (c.type === 'venue' ? VENUE_MAP : TRAP_MAP)[c.id];
  const dep = c.type === 'venue' ? em(FACTIONS[d.home].icon) : d.forced ? '！' : em(LURES[d.lure].icon);
  const sub = c.type === 'venue' ? '場地' : d.forced ? '奇遇・躲不掉' : `奇遇・${Math.round(game.baitOdds(c.id) * 100)}%`;
  return `<button class="rc ${c.type} ${ui.sel === c.uid ? 'sel' : ''} ${poor ? 'poor' : ''}" style="--c:${cardColor(c)}" data-act="card" data-uid="${c.uid}" aria-label="${esc(d.name)}">
    ${art(`ev|${d.icon}`)}<span class="cost">${game.costOf(c)}</span><span class="dep">${dep}</span>${hot ? '<span class="hot">剋</span>' : dud ? '<span class="dud">沒用</span>' : ''}
    <span class="nm">${d.name}<small>${sub}</small></span></button>`;
}
const findCard = (uid) => game.cards.find((c) => c.uid === uid) || [game.plan.venue, game.plan.trap].find((c) => c?.uid === uid);
const inPlan = (uid) => (game.plan.venue?.uid === uid ? 'venue' : game.plan.trap?.uid === uid ? 'trap' : null);

function infoHtml() {
  const g = game, c = ui.sel ? findCard(ui.sel) : null;
  if (c) {
    const at = inPlan(c.uid), hot = g.counter(c);
    const move = at ? '<button class="b-btn b-dark b-xs" data-act="back">收回</button>' : `<button class="b-btn b-dark b-xs" data-act="redraw" ${g.canRedraw() ? '' : 'disabled'} aria-label="花 1 枚黑籌碼換一張">換掉 1 枚</button><button class="b-btn b-gold b-xs" data-act="put">放上去</button>`;
    let html;
    if (c.type === 'venue') {
      const v = VENUE_MAP[c.id], f = FACTIONS[v.home];
      html = `<h4>${v.name}<small>場地・${mark(f)}${f.name}主場</small><span class="mv">${move}</span></h4><p>${v.desc}</p><p class="w">${f.name}的首領在這裡，倍率 ${pct(g.has('home') ? 0.5 : HOME_BONUS)}。</p>`;
    } else {
      const t = TRAP_MAP[c.id];
      html = `<h4>${t.name}<small>奇遇・${t.forced ? '躲不掉' : `${mark(LURES[t.lure])}${LURES[t.lure].name}・上鉤率 ${Math.round(g.baitOdds(c.id) * 100)}%`}</small><span class="mv">${move}</span></h4><p>${t.desc}</p>`;
    }
    if (hot) html += `<p class="h">剋：${hot}</p>`;
    else if (g.dud(c)) html += `<p class="n">放了也沒用：${g.dud(c)}。</p>`;
    return html;
  }
  const l = g.lead(), hot = g.counter({ type: 'lead', ...l }), dud = g.dud({ type: 'lead', ...l }), b = leadBoss(l), cost = g.promoteCost();
  return `<h4>${b.name}<small>${dept(l.id)}</small><button class="b-btn b-gold b-xs" data-act="promote" ${g.chips >= cost ? '' : 'disabled'}>提拔 ${pct(PROMOTE)}・${cost} 枚</button></h4>
    <p><i class="tg m">倍率</i>${ruleText(l.id)}</p><p><i class="tg x">干擾</i>${abilityOf(l)}</p>
    ${auraOf(l.id) ? `<p><i class="tg a">在場</i>${auraOf(l.id)}</p>` : ''}
    ${hot ? `<p class="h">剋：${hot}</p>` : dud ? `<p class="n">干擾沒用：${dud}。</p>` : ''}${g.news?.length ? `<p class="h">${g.news.join('；')}</p>` : ''}`;
}
function leadCard(i) {
  const g = game, l = g.leaders[i], on = i === g.duty, hot = !l.down && g.counter({ type: 'lead', ...l }), dud = !l.down && !hot && g.dud({ type: 'lead', ...l });
  const f = deptOf(l.id), nm = leadName(l).split('・');
  const bon = l.down ? [] : g.bonuses(i).list.filter((x) => !['加高門檻', '趁勝追擊'].includes(x.label));
  return `<div class="rv-slot ${on ? 'on' : ''}"><button class="rc lead ${on ? 'duty' : ''} ${l.down ? 'down' : ''}" style="--c:${leaderColor(l.id)}" data-act="lead" data-i="${i}" ${l.down ? 'disabled' : ''} aria-label="${esc(leadName(l))}${l.down ? '，倒下了' : on ? '，正在坐鎮' : '，點一下換上場'}">
      ${bossArt(l, 'card', on ? 'duel' : '')}<span class="dep">${em(f ? f.icon : 'pride')}</span>${hot ? '<span class="hot">剋</span>' : dud ? '<span class="dud">沒用</span>' : ''}${l.lv ? `<span class="lv">${'★'.repeat(Math.min(5, l.lv))}</span>` : ''}
      <span class="nm">${nm[0]}${nm[1] ? `<small>${nm[1]}</small>` : ''}</span>${l.down ? '<span class="ko">倒下</span>' : on ? '<span class="du">坐鎮</span>' : ''}</button>
    ${l.down ? '<span class="goal">—</span>' : `<span class="goal rv-num">${times(g.power(i))}</span><span class="bon">約 ${fmt(g.expect(i))} 分</span>${bon.map((x) => `<span class="bon ${x.v < 0 ? 'neg' : 'pos'}">${x.label} ${pct(x.v)}</span>`).join('')}`}</div>`;
}
function renderPlan(quiet = false) {
  const g = game, c = ui.sel ? findCard(ui.sel) : null, inHand = c && !inPlan(c.uid);
  scene(g.wave >= 6 ? 'bazaar' : 'midnight', dim(hour()), 0.26);
  const spot = (type) => {
    const card = g.plan[type], want = inHand && c.type === type, on = c && inPlan(c.uid) === type;
    if (!card) return `<button class="rv-spot ${want ? 'want' : ''}" data-act="spot" data-at="${type}"><span><b>${type === 'venue' ? '場地' : '奇遇'}</b><span class="d">${type === 'venue' ? '整場有效，放一張' : '開場前的誘餌，放一張'}</span></span></button>`;
    const d = (type === 'venue' ? VENUE_MAP : TRAP_MAP)[card.id];
    return `<button class="rv-spot full ${want ? 'want' : ''} ${on ? 'on' : ''}" data-act="spot" data-at="${type}" style="border-color:${on ? '' : cardColor(card)}">${art(`ev|${d.icon}`)}<span><b>${d.name}</b><span class="d">${d.desc}</span></span></button>`;
  };
  const scroll = main.querySelector('.rv-hand')?.scrollLeft || 0, sTop = main.querySelector('.rv-scroll')?.scrollTop || 0;
  put(main, `${topBar()}
    <div class="rv-scroll">${foePanel()}
      <div class="rv-slots">${[0, 1, 2].map(leadCard).join('')}</div>
      <div class="rv-card rv-info" aria-live="polite">${infoHtml()}</div></div>
    <div class="rv-venue">${spot('venue')}${spot('trap')}</div>
    <div class="rv-hand">${g.cards.length ? g.cards.map(cardHtml).join('') : '<span class="empty">手上沒有場地和奇遇了，直接開門吧。</span>'}</div>
    <div class="rv-foot"><button class="b-btn b-blue b-md" data-act="crystal" ${g.crystal > 0 ? '' : 'disabled'}>${g.peek ? `勝算 ${Math.round(g.peek.win * 100)}%<small>水晶球 ×${g.crystal}</small>` : `${em('crystal')}水晶球 ×${g.crystal}`}</button>
      <button class="b-btn b-red b-lg" data-act="open">開門迎客</button></div>`);
  if (!quiet) feats.fire('r_state', { game });
  main.querySelector('.rv-hand').scrollLeft = scroll;
  main.querySelector('.rv-scroll').scrollTop = sTop;
}
function intelSheet() {
  const g = game, d = g.def(), i = g.intel(), run = g.run, ch = CHARACTERS[d.id];
  openSheet(`<h2><small>${ch.title}</small>${ch.name}的情報</h2><p>${d.read}</p>
    <div class="rv-stats"><span>一場約 ${fmt(g.weight)} 分</span><span>身上 $${run.money}</span>${Object.entries(LURES).map(([k, l]) => `<span>${mark(l)}${l.name} ${'●'.repeat(d.traits[k]) || '—'}</span>`).join('')}</div>
    <h3>小丑牌 ${run.jokers.length} / ${run.getMaxJokers()}</h3>
    ${run.jokers.length ? `<div class="rv-list">${run.jokers.map((j) => `<div>${art(`joker|${j.id}`)}<span><b>${JOKER_MAP[j.id].name}</b>（${RARITY_INFO[JOKER_MAP[j.id].rarity].name}${j.ed ? `・${EDITIONS[j.ed].name}` : ''}）<br>${foeSays(JOKER_MAP[j.id].desc(j, run))}</span></div>`).join('')}</div>` : '<p class="c">一張都沒有。</p>'}
    <h3>牌組 ${i.size} 張</h3><div class="rv-suits">${SUITS.map((s) => `<div style="color:var(--suit-${s})">${SUIT_INFO[s].symbol} ${i.suits[s]}</div>`).join('')}</div>
    <div class="rv-stats"><span>人頭牌 ${i.faces}</span><span>增強牌 ${i.enh}</span><span>石頭牌 ${i.stones}</span></div>
    ${i.hands.length ? `<h3>常打的牌型</h3><ul class="rv-lines">${i.hands.map((h) => `<li><span>${h.name}　Lv.${h.lv}</span><b>${Math.round(h.pct * 100)}%</b></li>`).join('')}</ul>` : ''}
    ${run.vouchers.length ? `<h3>優惠券</h3><p>${run.vouchers.map((v) => VOUCHER_MAP[v].name).join('、')}</p>` : ''}
    ${g.rules.length ? `<h3>你的家規</h3><p>${[...new Set(g.rules)].map((r) => `${RULE_MAP[r].name}${g.has(r) > 1 ? ` ×${g.has(r)}` : ''}`).join('、')}</p>` : ''}
    ${btn('關上', 'close', 'b-dark b-md')}`, null, true);
}
function menuSheet() {
  const label = () => `<h2>選單</h2>
    ${btn(audio.muted ? `${em('mute')}聲音：關` : `${em('sound')}聲音：開`, 'mute', 'b-dark b-md')}
    ${btn(`音樂音量：${audio.getBgmLabel()}`, 'bgm', 'b-dark b-md')}
    ${btn(`讓首領自己出牌：${ui.auto ? '開' : '關'}`, 'auto', 'b-dark b-md')}
    ${btn('玩法', 'help', 'b-blue b-md')}${btn('成就', 'feats', 'b-blue b-md')}
    ${btn('先離開（保留這一晚）', 'leave', 'b-orange b-md')}
    ${btn('提早打烊', 'quit', 'b-red b-md')}
    ${btn('回到牌桌', 'close', 'b-gold b-md')}`;
  const act = (k) => {
    if (k === 'mute') { audio.toggleMute(); openSheet(label(), act, true); }
    else if (k === 'bgm') { audio.cycleBgmLevel(); openSheet(label(), act, true); }
    else if (k === 'auto') { ui.auto = !ui.auto; saveOpts(); openSheet(label(), act, true); if (ui.auto) ui.move?.(null); }
    else if (k === 'help') helpSheet();
    else if (k === 'feats') featsSheet();
    else if (k === 'leave') { closeSheet(); renderTitle(); }
    else if (k === 'quit') openSheet(`<h2>提早打烊？</h2><p class="c">今晚趕走了 ${game.sent} 位。現在關門，就算到這裡。</p>${btn('關門', 'really', 'b-red b-lg')}${btn('再撐一下', 'close', 'b-dark b-md')}`, (q) => { if (q === 'really') { ui.token++; ui.move = null; game.finish(); endSheet(); } }, true);
  };
  openSheet(label(), act, true);
}

async function useCrystal() {
  if (ui.busy || game.crystal <= 0) return;
  ui.busy = true;
  game.crystal--; game.stats.peeks++;
  audio.play('planet');
  openSheet('<h2>水晶球亮了…</h2><div class="rv-pic">' + art('ev|fortune_machine') + '</div><div class="rv-think"><i id="rv-cb"></i></div>');
  const bar = $('rv-cb');
  let t = performance.now();
  const r = await game.foresee(30, (p) => { if (bar) bar.style.width = `${p * 100}%`; }, async () => { if (performance.now() - t > 24) { await frame(); t = performance.now(); } });
  game.peek = r; game.save();
  ui.busy = false;
  openSheet(`<h2><small>${leadName(game.lead())} 對 ${foeName(game.challenger)}</small>勝算 ${Math.round(r.win * 100)}%</h2>
    <ul class="rv-lines"><li><span>你大約能拿</span><b>${fmt(r.me)} 分</b></li><li><span>他大約能拿</span><b>${fmt(r.foe)} 分</b></li></ul>
    <p class="c sm">在紙上打了 ${r.n} 場的結果，沒算你的暗手。換首領、換佈置，數字就會變。</p>${btn('知道了', 'close', 'b-dark b-md')}`, null, true);
  renderPlan();
}

function trapSheet() {
  const r = game.trapResult, d = TRAP_MAP[r.id], c = game.def();
  audio.play(r.bit ? 'debuff' : 'btn');
  openSheet(`<h2><small>奇遇</small>${d.name}</h2><div class="rv-pic">${art(`ev|${d.icon}`)}</div><p class="c">${d.text}</p>
    <p class="q">${r.bit ? (d.forced ? d.took : c.bait) : c.wise}</p>${r.bit && !d.forced ? `<p class="c">${d.took}</p>` : ''}
    <ul class="rv-lines">${r.lines.map((x) => `<li><span>${x}</span></li>`).join('')}</ul>
    ${btn(r.bit ? '上鉤了！開打' : '算他聰明，開打', 'go', r.bit ? 'b-red b-lg' : 'b-orange b-lg')}`, (k) => { if (k === 'go') { game.trapDone(); closeSheet(); duel(); } });
}
function openDoors() {
  if (ui.busy || game.phase !== 'plan') return;
  ui.sel = null;
  audio.play('boss_in');
  const had = game.run.jokers.map((j) => ({ uid: j.uid, id: j.id }));
  const r = game.open();
  featOpen(had);
  if (r) { renderPlan(); trapSheet(); } else duel();
}

// ===== The duel =====
function say(text, me = false) {
  ui.said = voice(text); ui.saidMe = me;
  const el = $('rv-say'); if (!el || ui.trick !== null) return;
  el.textContent = ui.said; el.className = `rv-say ${me ? 'me' : ''}`;
}
function drawDuel() {
  const g = game, d = g.def(), l = g.lead();
  put(main, `<div class="rv-bar"><div class="rv-floor">第 ${g.wave} 位<small>已趕走 ${g.sent} 位</small></div>
      <span class="rv-chip rv-num" id="rv-chips" aria-label="黑籌碼">${g.chips}</span>
      <button class="rv-ico" data-act="speed" id="rv-speed" aria-label="他出牌的速度">×${ui.speed}</button><button class="rv-ico" data-act="menu" aria-label="選單">☰</button></div>
    <div class="rv-him" id="side-r"><button class="rv-face" style="--c:${deckColor(d.id)}" data-act="intel" aria-label="看${foeName(d.id)}的情報">${art(`char|${d.id}|avatar|duel`)}</button>
      <div><div class="l1"><b>${foeName(d.id)}</b><span id="rv-pips"></span></div><div class="rv-fj" id="rv-fj"></div></div></div>
    <div class="rv-cards" id="rv-cards" data-act="skip"></div>
    <div class="rv-race rv-num"><div class="ln foe"><span>他</span><div class="rv-track"><i id="rv-fbar"></i></div><b id="rv-fsum">0</b></div>
      <div class="ln me"><span>你<small>他的目標</small></span><div class="rv-track"><i id="rv-mbar"></i></div><b id="rv-msum">0</b></div></div>
    <div class="rv-table" id="rv-table" data-act="skip"><div class="rv-played" id="rv-played"></div><div class="rv-math rv-num" id="rv-math"></div><div class="rv-parts" id="rv-parts"></div></div>
    <div class="rv-say" id="rv-say" aria-live="polite"></div>
    <div class="rv-think" aria-hidden="true"><i id="rv-think"></i></div>
    <div class="rv-tlist" id="rv-tricks"></div>
    <button class="rv-us" id="side-l" data-act="guard" style="--c:${leaderColor(l.id)}" aria-label="看${leadName(l)}的能力"></button>
    <div class="rv-mine" id="rv-mine"></div>
    <div class="rv-act"><button class="b-btn b-blue b-md" data-act="toss" id="rv-toss"></button><button class="b-btn b-dark b-md" data-act="sort" id="rv-sort"></button><button class="b-btn b-dark b-md" data-act="hint" id="rv-hint">建議</button><button class="b-btn b-red b-md" data-act="play" id="rv-play"></button></div>`);
  updFoe(); updMe(); updTricks(); updRace(); updAct();
}
function pcEl(card, { open = false, mine = false } = {}) {
  const run = game.run, el = document.createElement('div');
  const down = !mine && !open && run.isFaceDown(card);
  const cls = ['g-card', 'rv-pc'];
  if (down) cls.push('face-down');
  else if (!mine) { if (card.enh) cls.push(`enh-${card.enh}`); if (card.ed) cls.push(`ed-${card.ed}`); if (run.isCardDebuffed(card)) cls.push('debuffed'); }
  el.className = cls.join(' '); el.dataset.uid = card.uid;
  const face = document.createElement('div'); face.className = 'card-face';
  const cv = document.createElement('canvas'); cv.className = 'card-canvas'; face.appendChild(cv); el.appendChild(face);
  if (down) paintCardBack(cv, deckColor(game.challenger));
  else {
    paintPlayingCard(cv, card, true);
    if (card.seal) { const s = document.createElement('div'); s.className = `card-seal seal-${card.seal}`; s.textContent = SEALS[card.seal].sym; face.appendChild(s); }
  }
  const tag = mine ? (game.table.bell === card.uid ? '🔔' : null) : run.phase === 'play' && !open ? run.bossMarkFor(card) : null;
  if (tag) { const m = document.createElement('div'); m.className = 'card-boss-mark'; m.textContent = tag; face.appendChild(m); }
  return el;
}
function lay(box) { // squeeze a row of cards into the width there is
  if (!box || !box.children.length) return;
  const n = box.children.length, w = box.firstElementChild.offsetWidth, avail = box.clientWidth - 8;
  const step = Math.min(w + 5, (avail - w) / Math.max(1, n - 1));
  box.style.setProperty('--lap', `${((step - w) / 2).toFixed(1)}px`);
}
function updFoe() {
  const run = game.run;
  if (!$('rv-pips')) return;
  $('rv-pips').innerHTML = `出牌 <b>${run.handsLeft}</b>　棄牌 <b>${run.discardsLeft}</b>　<b>$${run.money}</b>`;
  put($('rv-fj'), jokerRow());
  const box = $('rv-cards');
  drop(box); box.replaceChildren(...run.hand.map((c) => pcEl(c))); lay(box);
}
function updRace(me = game.table.total, foe = game.run.roundScore) {
  if (!$('rv-fsum')) return;
  const top = Math.max(me, foe, game.hoped * 1.1, 1);
  $('rv-fsum').textContent = fmt(foe); $('rv-msum').textContent = fmt(me);
  $('rv-fbar').style.width = `${foe / top * 100}%`; $('rv-mbar').style.width = `${me / top * 100}%`;
  main.querySelector('.rv-race').classList.toggle('behind', foe >= me && foe > 0);
}
function ruleNow() { // the part of the rule that changes from hand to hand, in a word or two
  const t = game.table, k = (x) => times(x);
  switch (t.leader) {
    case 'craps': return `骰子 ${t.die} 點：${k(DICE[t.die])}`;
    case 'water': return `剩 ${t.discardsLeft} 次棄牌：${k(1 + 0.2 * t.discardsLeft)}`;
    case 'plant': return `餵了 ${t.fed} 張：${k(1 + 0.1 * t.fed)}`;
    case 'serpent': return `蛻了 ${t.shed} 張：${k(1 + 0.04 * t.shed)}`;
    case 'house': return `用了 ${t.tricks} 張暗手：${k(1 + 0.2 * t.tricks)}`;
    case 'heart': return `他停了 ${t.down} 張小丑：${k(1 + 0.12 * t.down)}`;
    case 'ox': return `${t.purse} 枚黑籌碼：${k(1 + Math.min(0.5, 0.05 * Math.floor(t.purse / 2)))}`;
    case 'vessel': return `第 ${t.n} 手：${k(1 + 0.2 * (t.n - 1))}`;
    case 'tide': return t.n % 2 ? '漲潮 ×1.6' : '退潮 ×0.75';
    case 'curtain': return t.n === 1 ? '第一手 ×1.8' : '第一手過了';
    case 'needle': return t.handsLeft === 1 ? '最後一手 ×2.2' : `還有 ${t.handsLeft - 1} 手才到最後`;
    case 'frost': return t.total < t.foe ? '落後中 ×1.6' : '沒有落後';
    case 'hourglass': return t.fresh ? '還沒棄牌 ×1.35' : '棄過牌了';
    case 'looking_glass': return t.foeType ? `他上一手：${HANDS[t.foeType].name}` : '他還沒出手';
    case 'arm': case 'pillar': return t.last ? `上一手：${HANDS[t.last.type].name}` : '';
    case 'mouth': return t.types.length ? `第一手：${HANDS[t.types[0]].name}` : '';
    case 'metronome': return t.last ? `上一手打了 ${t.last.count} 張` : '';
    case 'eye': return t.types.length ? `打過：${[...new Set(t.types)].map((x) => HANDS[x].name).join('、')}` : '';
    default: return '';
  }
}
function updMe() {
  const g = game, t = g.table, l = g.lead();
  if (!$('side-l')) return;
  const now = ruleNow(), boost = t.boosts.map((b) => `${b.label} ${times(b.k)}`).join('・');
  put($('side-l'), `<span class="rv-face">${bossArt(l, 'avatar', 'duel')}</span><span class="tx"><b>${leadName(l)}</b><span>${ruleText(l.id)}</span>${now || boost ? `<em>${[now, boost].filter(Boolean).join('・')}</em>` : ''}</span><span class="pw rv-num"><small>自身倍率</small>${times(t.power)}</span>`);
  drawMine();
}
function drawMine() {
  const box = $('rv-mine'); if (!box) return;
  const t = game.table;
  ui.picked = ui.picked.filter((u) => t.hand.some((c) => c.uid === u));
  drop(box);
  box.replaceChildren(...t.hand.map((c) => {
    const el = pcEl(c, { mine: true }), on = ui.picked.includes(c.uid);
    el.setAttribute('role', 'button'); el.tabIndex = 0; el.dataset.act = 'pick'; el.setAttribute('aria-label', cardLabel(c)); el.setAttribute('aria-pressed', on);
    if (on) el.classList.add('go');
    return el;
  }));
  lay(box);
  showPick();
}
// What the picked cards would bring in, before anything is decided
function showPick() {
  const g = game, t = g.table, math = $('rv-math'); if (!math) return;
  const mine = g.turn === 'me' && !ui.acting, p = mine && ui.picked.length ? t.preview(ui.picked) : null;
  for (const el of $('rv-mine').children) { const on = ui.picked.includes(el.dataset.uid); el.classList.toggle('go', on); el.setAttribute('aria-pressed', on); }
  if (mine) {
    if (p) mathOf(HANDS[p.x.type].name, p.chips, p.mult, t.power * p.parts.reduce((k, x) => k * x.k, 1), p.total, true);
    else math.innerHTML = '';
    $('rv-parts').innerHTML = p ? partsOf(p.parts) : '';
    $('rv-table').classList.toggle('peek', !!p);
  }
  updAct();
}
const mathOf = (name, c, m, k, total, soft = false, cut = false) => { $('rv-math').innerHTML = `<span class="hn">${name}</span><span class="row"><span class="c" id="rv-c">${fmt(c)}</span>×<span class="m" id="rv-m">${+m.toFixed(m < 100 ? 1 : 0)}</span>${k !== null ? `×<span class="k ${cut ? 'cut' : ''}" id="rv-k">${times(k).slice(1)}</span>` : ''}<span class="t ${soft ? 'soft' : ''}" id="rv-t">${total === null ? '' : `= ${fmt(total)}`}</span></span>`; };
const partsOf = (parts) => parts.map((x) => `<span class="${x.k < 1 ? 'neg' : ''}">${x.label === 'rule' ? leadName(game.lead()).split('・')[0] : x.label} ${times(x.k)}</span>`).join('');
function updAct() {
  const g = game, t = g.table; if (!$('rv-play')) return;
  const mine = g.turn === 'me' && !ui.acting && !!ui.move, n = ui.picked.length;
  $('rv-play').innerHTML = `出牌<small>剩 ${t.handsLeft} 手</small>`; $('rv-play').disabled = !mine || !n;
  $('rv-toss').innerHTML = `棄牌<small>剩 ${t.discardsLeft} 次</small>`; $('rv-toss').disabled = !mine || !n || !t.discardsLeft;
  $('rv-sort').innerHTML = `排序<small>${t.sort === 'suit' ? '花色' : '點數'}</small>`; $('rv-sort').disabled = false;
  $('rv-hint').disabled = !mine;
  main.querySelector('.rv-mine').classList.toggle('wait', !mine);
}
function updTricks() {
  const box = $('rv-tricks'); if (!box) return;
  const g = game, t = ui.trick !== null ? TRICK_MAP[g.tricks[ui.trick]] : null, el = $('rv-say');
  put(box, Array.from({ length: TRICK_CAP }, (_, i) => {
    const id = g.tricks[i];
    return id ? `<button class="rv-trick ${ui.trick === i ? 'sel' : ''}" data-act="trick" data-i="${i}" ${g.canTrick(id) && !ui.showing ? '' : 'disabled'} aria-label="${TRICK_MAP[id].name}：${TRICK_MAP[id].desc}">${art(`ev|${TRICK_MAP[id].icon}`)}${TRICK_MAP[id].name}</button>` : '<div class="rv-trick none">空</div>';
  }).join(''));
  if (t) { el.className = 'rv-say trick'; el.innerHTML = voice(`<span><b>${t.name}</b>　${t.desc}</span><button class="b-btn b-red b-xs" data-act="usetrick" ${g.canTrick(t.id) ? '' : 'disabled'}>使出</button>`); }
  else { el.textContent = ui.said; el.className = `rv-say ${ui.saidMe ? 'me' : ''}`; }
}
// The last moment to slip something in before he plays; stops while a trick is being considered.
async function lastCall(ms, token) {
  const bar = $('rv-think');
  let t = 0, prev = performance.now();
  while (t < ms) {
    await frame();
    if (token !== ui.token || ui.skip) break;
    const now = performance.now();
    if (ui.trick === null && sheet.classList.contains('hidden')) t += (now - prev) * Math.min(2, ui.speed);
    prev = now;
    if (bar) bar.style.width = `${Math.min(100, (t / ms) * 100)}%`;
    if (!game.trickReady) break;
  }
  if (bar) bar.style.width = '0';
}

async function duel() {
  const token = ++ui.token, g = game;
  Object.assign(ui, { skip: false, trick: null, picked: [], acting: true, showing: false, move: null, said: '', saidMe: false });
  const s = g.phase === 'ready' ? g.startDuel() : { notes: [], used: [], back: true };
  if (!s) { renderPlan(); return; }
  g.table.arrange(ui.sort);
  const l = g.lead(), top = !!MASTER_MAP[l.id], alone = g.standing().length === 1;
  scene(alone ? 'finisher' : top ? (g.wave % 2 ? 'gaze' : 'undertow') : g.wave >= 7 ? 'highroll' : g.wave >= 4 ? 'velvet' : 'lounge',
    alone ? { c1: [0.55, 0.10, 0.22], c2: [0.28, 0.08, 0.40], c3: [0.05, 0.02, 0.08] } : dim(hour()), alone ? 0.5 : 0.34);
  drawDuel();
  audio.play(alone ? 'boss_in' : 'story');
  if (!s.back) {
    say(`${leadName(l)}：${aside(BOSS_LORE[l.id].intro)}`, true);
    await sleep(1500); if (token !== ui.token) return;
    for (const n of [...s.notes, ...s.used.map((u) => `他用了${TAROT_MAP[u.id].name}`)]) { say(n); audio.play('debuff'); updFoe(); await sleep(1100); if (token !== ui.token) return; }
  }
  while (g.phase === 'duel' && g.turn !== 'over') {
    if (g.turn === 'me') await myTurn(token); else await hisTurn(token);
    if (token !== ui.token) return;
  }
  ui.trick = null; ui.acting = true;
  await sleep(500); if (token !== ui.token) return;
  finishDuel();
}
function finishDuel() {
  const out = game.settle();
  if (!out) return;
  if (out.end) endSheet(out); else settledSheet(out);
  featSettle(out);
}

async function myTurn(token) {
  const g = game, t = g.table;
  ui.acting = false; ui.skip = false;
  if (t.log.length === 0 && t.shed === 0) say('你先。選最多 5 張牌，出牌或棄牌。', true);
  else if (t.handsLeft === 1 && !ui.toldLast) say(g.run.roundScore > t.total ? `最後一手。你落後 ${fmt(g.run.roundScore - t.total)} 分。` : '這是你的最後一手。', true);
  else if (!ui.said) say('輪到你。選最多 5 張牌，出牌或棄牌。', true);
  ui.toldLast = t.handsLeft === 1;
  const wait = new Promise((r) => { ui.move = r; });
  updAct(); updTricks(); showPick();
  if (ui.auto) setTimeout(() => ui.move?.(null), 420 / ui.speed);
  let mv = await wait;
  ui.move = null;
  if (token !== ui.token) return;
  if (!mv) { // the leader plays their own hand
    const a = g.hint(); mv = { type: a.type === 'discard' ? 'toss' : 'play', uids: a.cards.map((c) => c.uid) };
    ui.picked = mv.uids; showPick(); await sleep(520); if (token !== ui.token) return;
  }
  ui.acting = true; ui.trick = null; updAct();
  if (mv.type === 'toss') {
    const box = $('rv-mine'); say(`你丟掉 ${mv.uids.length} 張牌。`, true);
    for (const el of box.children) if (mv.uids.includes(el.dataset.uid)) el.classList.add('toss');
    audio.play('card'); await sleep(200); if (token !== ui.token) return;
    g.toss(mv.uids); ui.picked = []; updMe(); updTricks();
    return;
  }
  await showMine(mv.uids, token);
}
async function showMine(uids, token) {
  const g = game, t = g.table, before = t.total, pa = $('rv-played'), foe = g.run.roundScore;
  g.behind = t.handsLeft === 1 && foe > t.total;
  const p = g.play(uids);
  if (!p) return;
  feats.best('r_hand', p.total); feats.fire('r_play', { game: g, play: p });
  ui.picked = []; ui.showing = true;
  say(`你打出${HANDS[p.x.type].name}。`, true);
  audio.resetPitch(); audio.play('card');
  drop(pa); pa.className = 'rv-played mine';
  pa.replaceChildren(...p.cards.map((c) => { const el = pcEl(c, { mine: true }); if (!p.scoring.includes(c.uid)) el.classList.add('non-scoring'); return el; }));
  $('rv-table').classList.remove('peek');
  updMe(); updTricks();
  let c = p.base; mathOf(HANDS[p.x.type].name, c, p.mult, null, null); $('rv-parts').innerHTML = '';
  await sleep(240); if (token !== ui.token) return;
  for (const u of p.scoring) {
    const card = p.cards.find((x) => x.uid === u), el = pa.querySelector(`[data-uid="${u}"]`);
    c += RANK_CHIPS[card.rank]; $('rv-c').textContent = fmt(c);
    hit(el); audio.play('chip'); pop(el, `+${RANK_CHIPS[card.rank]}`, 'pop-chip');
    await sleep(120); if (token !== ui.token) return;
  }
  let k = t.power; mathOf(HANDS[p.x.type].name, c, p.mult, k, null); audio.play('mult'); await sleep(240); if (token !== ui.token) return;
  for (const [i, x] of p.parts.entries()) {
    k *= x.k; mathOf(HANDS[p.x.type].name, c, p.mult, k, null); $('rv-parts').innerHTML = partsOf(p.parts.slice(0, i + 1)); audio.play('xmult'); hit($('side-l')); await sleep(260); if (token !== ui.token) return;
  }
  mathOf(HANDS[p.x.type].name, c, p.mult, k, p.total); audio.play('score_total');
  if (p.paid) { say(`利齒咬走 ${p.paid} 枚黑籌碼`, true); } $('rv-chips').textContent = g.chips;
  updRace(before + p.total, foe);
  if (p.total >= g.hoped * 0.4) hit($('side-r'));
  await sleep(520); if (token !== ui.token) return;
  ui.showing = false;
  if (g.turn === 'me') { say('他先按著不動，等你出完。'); await sleep(500); }
}
function hit(el) { if (!el) return; el.classList.remove('scoring-hit', 'hit'); void el.offsetWidth; el.classList.add(el.classList.contains('g-card') ? 'scoring-hit' : 'hit'); setTimeout(() => el.classList.remove('scoring-hit', 'hit'), 420); }

async function hisTurn(token) {
  const g = game, run = g.run, t = g.table;
  ui.acting = true; ui.skip = false; ui.showing = false; ui.trick = null;
  const need = t.total - run.roundScore, done = t.done();
  const can = g.tricks.some((id) => g.canTrick(id));
  if (done) say(run.handsLeft === 1 ? `最後一手：他還差 ${fmt(need)} 分。` : `他還差 ${fmt(need)} 分，剩 ${run.handsLeft} 手。`);
  else say(can ? '輪到他。要使暗手，趁現在。' : '輪到他。');
  updTricks(); updAct();
  await lastCall(can ? (done ? 2600 : 1500) : 260, token);
  if (token !== ui.token) return;
  let stall = 40;
  while (g.turn === 'foe' && run.phase === 'play' && stall-- > 0) {
    ui.trick = null; ui.showing = true; updTricks();
    const a = g.think();
    if (a.type === 'sell') { const r = g.act(a); say(`他忍痛賣掉【${r.name}】`); audio.play('coin'); updFoe(); await sleep(700); }
    else if (a.type === 'discard') await showDiscard(a, token);
    else { await showPlay(a, token); break; }
    if (token !== ui.token) return;
    if (run.phase !== 'play') g._next();
  }
  ui.skip = false; ui.showing = false;
}
const inHand = (uid) => $('rv-cards').querySelector(`[data-uid="${uid}"]`), anyEl = (uid) => uid && main.querySelector(`[data-uid="${uid}"]`);
async function showDiscard(a, token) {
  for (const c of a.cards) inHand(c.uid)?.classList.add('go');
  say(`他丟掉 ${a.cards.length} 張牌`);
  await sleep(340); if (token !== ui.token) return;
  for (const c of a.cards) inHand(c.uid)?.classList.add('toss');
  audio.play('card');
  await sleep(220); if (token !== ui.token) return;
  const r = game.act(a);
  updFoe(); updRace();
  for (const e of r.res?.events || []) if (e.text) { const el = anyEl(e.uid); if (el) pop(el, e.text, 'pop-info'); else say(foeSays(e.text)); }
  await sleep(180);
}
async function showPlay(a, token) {
  const g = game, run = g.run, t = g.table;
  for (const c of a.cards) inHand(c.uid)?.classList.add('go');
  audio.play('select');
  await sleep(360); if (token !== ui.token) return;
  const before = run.roundScore, r = g.act(a), plan = r.plan;
  if (!plan) { g._next(); return; }
  audio.resetPitch(); audio.play('card');
  const pa = $('rv-played');
  drop(pa); pa.className = 'rv-played his'; $('rv-table').classList.remove('peek');
  pa.replaceChildren(...r.cards.map((c) => { const el = pcEl(plan.looksBefore?.[c.uid] ? { ...c, ...plan.looksBefore[c.uid] } : c, { open: true }); if (!plan.evalResult.scoringIds.has(c.uid)) el.classList.add('non-scoring'); return el; }));
  { const box = $('rv-cards'); drop(box); box.replaceChildren(...run.hand.map((c) => pcEl(c))); lay(box); }
  $('rv-parts').innerHTML = '';
  say(`他打出${plan.evalResult.info.name}。`);
  mathOf(plan.evalResult.info.name, plan.startChips, plan.startMult, null, null);
  await sleep(240); if (token !== ui.token) return;
  const evs = plan.events, gap = Math.max(36, Math.min(150, 1500 / Math.max(1, evs.length)));
  for (const e of evs) {
    if (ui.skip) break;
    const el = anyEl(e.uid);
    if (e.kind === 'banner') { say(foeSays(e.text)); audio.play('debuff'); await sleep(480); }
    else {
      if (el) hit(el);
      const [snd, cls] = { chip: ['chip', 'pop-chip'], mult: ['mult', 'pop-mult'], xmult: ['xmult', 'pop-xmult'], gold: ['coin', 'pop-gold'], retrigger: ['retrigger', 'pop-info'], debuff: ['debuff', 'pop-mult'], shatter: ['shatter', 'pop-mult'] }[e.kind] || ['btn', 'pop-info'];
      audio.play(snd); if (el) pop(el, e.text, cls);
      await sleep(e.kind === 'xmult' ? gap * 1.4 : gap);
    }
    if (token !== ui.token) return;
    if (typeof e.chips === 'number') $('rv-c').textContent = fmt(e.chips);
    if (typeof e.mult === 'number') $('rv-m').textContent = +e.mult.toFixed(e.mult < 100 ? 1 : 0);
  }
  const raw = plan.finalChips * plan.finalMult, cut = raw > 0 ? plan.handTotal / raw : 1; // a venue or a trick may have taken its share
  mathOf(plan.evalResult.info.name, plan.finalChips, plan.finalMult, Math.abs(cut - 1) > 0.02 ? cut : null, plan.handTotal, false, cut < 1);
  audio.play('score_total');
  updRace(t.total, before + plan.handTotal);
  if (plan.handTotal >= g.hoped * 0.4) hit($('side-l'));
  await sleep(ui.skip ? 0 : 640); if (token !== ui.token) return;
  const res = g.finishHand(plan);
  updFoe(); updMe(); updRace();
  const got = (res.got || []).map((x) => `${x.label}：你多拿 ${fmt(x.n)} 分`);
  if (res.notes?.length || got.length) { say([...got, ...(res.notes || []).map(foeSays)].join('；')); if (res.notes?.length) audio.play('debuff'); await sleep(Math.min(1300, 500 + 20 * [...got, ...(res.notes || [])].join('').length)); }
}
function castTrick() {
  const id = game.tricks[ui.trick], r = game.useTrick(id);
  if (!r) return;
  ui.trick = null;
  feats.add('r_tricks'); feats.put('r_trickset', id); feats.scan();
  audio.play('spectral');
  updFoe(); updMe(); updRace(); updTricks();
  say(`${TRICK_MAP[id].name}：${r.msg}${r.back ? '（倒影：這張回到你手上）' : ''}`, true);
  $('rv-chips').textContent = game.chips;
}

// ===== After the cards are down =====
const scoreLines = (o) => `<li><span>你</span><b>${fmt(o.me)}</b></li><li><span>${foeName(o.who)}</span><b class="${o.won ? '' : 'bad'}">${fmt(o.foe)}</b></li>`;
function settledSheet(o) {
  const g = game, d = CHALLENGER_MAP[o.who], round = !!o.round;
  audio.play(o.won ? (round ? 'legend' : 'win') : 'lose');
  if (round) scene('victory', { c1: [0.62, 0.42, 0.10], c2: [0.42, 0.10, 0.28], c3: [0.08, 0.04, 0.08] }, 0.5);
  const rows = o.rows.map((r) => `<li><span>${r.label}</span><b>+${r.n} 枚黑籌碼</b></li>`).join('');
  const html = o.won
    ? `<h2><small>${round ? '十一位都下樓了' : `今晚第 ${g.sent} 位`}</small>${round ? '霓虹塔守住了！' : `${foeName(o.who)}下樓了`}</h2>
      <div class="rv-pic sad">${art(`char|${o.who}|full|duel`)}</div><p class="q">${pickLine(d.lose)}</p><p class="c sm">${d.out}</p>
      <ul class="rv-lines">${scoreLines(o)}${rows}</ul>
      ${round ? '<p class="c">天還沒亮。樓下又排起了隊，這次他們認得路了。</p>' : ''}
      ${o.learnt ? `<p class="q gold">${leadName({ id: o.leader.id })}練出了新招，下一晚可以指定。</p>` : ''}
      ${(o.report || []).map((id) => `<p class="q gold">${leadName({ id })}來報到了，下一晚可以指定。</p>`).join('')}`
    : `<h2><small>他追上了</small>${o.name}倒下了</h2><div class="rv-pic sad">${bossArt(o.leader, 'full', 'duel')}</div>
      <p class="q">${pickLine(d.win)}</p><p class="c sm">${o.name}：${aside(BOSS_LORE[o.leader.id].defeat)}</p>
      <ul class="rv-lines">${scoreLines(o)}${rows}${o.card ? `<li><span>多抽 1 張牌</span><b>${o.card}</b></li>` : ''}</ul><p class="c">他逛了一趟商店，又往上走了一層。你還有 ${g.standing().length} 位首領。</p>`;
  openSheet(`${html}${btn(o.won ? (g.next === 'rule' ? '立一條家規' : '下一位') : '換人坐鎮', 'next')}`, (k) => { if (k === 'next') { closeSheet(); g.advance(); goOn(); } });
}
function ruleSheet() {
  audio.play('story');
  const who = (v) => openSheet(`<h2>扶起哪一位？</h2><div class="rv-rules">${game.leaders.map((l, i) => (l.down ? `<button class="rv-rule" data-do="who" data-v="${i}">${bossArt(l)}<span><b>${leadName(l)}</b><span>${ruleText(l.id)}</span></span></button>` : '')).join('')}</div>`, (k, i) => { if (k === 'who') take(v, +i); });
  const take = (v, i = null) => { audio.play('buy'); game.takeRule(v, i); feats.fire('r_rule', { game, id: v }); closeSheet(); goOn(); };
  openSheet(`<h2><small>趕走 ${game.sent} 位了</small>立一條家規</h2><p class="c">挑一條，從下一位開始一直有效。</p><div class="rv-rules">${game.offer.map((id) => {
    const r = RULE_MAP[id];
    return `<button class="rv-rule" data-do="rule" data-v="${id}">${art(`ev|${r.icon}`)}<span><b>${r.name}${id !== 'medic' && game.has(id) ? `（第 ${game.has(id) + 1} 條）` : ''}</b><span>${r.desc}</span></span></button>`;
  }).join('')}</div>`, (k, v) => { if (k === 'rule') { if (v === 'medic' && game.leaders.filter((l) => l.down).length > 1) who(v); else take(v); } });
}
function endSheet(o = null) {
  const g = game, best = [...g.leaders].sort((a, b) => b.wins - a.wins)[0], n = {};
  for (const id of g.stats.sent) n[id] = (n[id] || 0) + 1;
  scene(g.sent >= FULL_ROUND ? 'victory' : 'gameover', g.sent >= FULL_ROUND ? { c1: [0.62, 0.42, 0.10], c2: [0.42, 0.10, 0.28], c3: [0.08, 0.04, 0.08] } : MOOD, 0.24);
  audio.play(g.record ? 'legend' : 'lose');
  openSheet(`<h2><small>${o ? '三名首領都倒下了' : '提早打烊'}</small>今晚趕走 ${g.sent} 位</h2>
    <div class="rv-rank" aria-label="評價 ${g.rank}">${g.rank}</div>${g.record ? '<p class="q gold">新紀錄！</p>' : ''}
    ${o ? `<p class="q">${pickLine(CHALLENGER_MAP[o.who].win)}</p><p class="c">${foeName(o.who)}坐上了你的椅子。你 ${fmt(o.me)} 分，他 ${fmt(o.foe)} 分。</p>` : ''}
    ${g.stats.sent.length ? `<div class="rv-guests end">${Object.entries(n).map(([id, k]) => `<span style="--c:${deckColor(id)}">${art(`char|${id}|avatar`)}${k > 1 ? `<i>${k}</i>` : ''}</span>`).join('')}</div>` : ''}
    <ul class="rv-lines">${best.wins ? `<li><span>最佳首領</span><b>${leadName(best)}（${best.wins} 位）</b></li>` : ''}<li><span>你的最高一手</span><b>${fmt(g.stats.best)}</b></li><li><span>大勝</span><b>${g.stats.routs} 場</b></li><li><span>上鉤的奇遇</span><b>${g.stats.baited}</b></li><li><span>用掉的暗手</span><b>${g.stats.tricks}</b></li></ul>
    ${btn('再來一晚', 'again')}${btn('回到門口', 'title', 'b-dark b-md')}`, (k) => {
    if (k === 'again') { closeSheet(); begin(); }
    if (k === 'title') { closeSheet(); renderTitle(); }
  });
}

// ===== Taps =====
function act(b) {
  const a = b.dataset.act, uid = b.dataset.uid, i = +b.dataset.i;
  switch (a) {
    case 'choose': audio.play('btn'); chooseSheet(i); break;
    case 'shuffle': {
      const m = loadMeta(), pool = LEADERS.filter((id) => leaderOpen(id, m)).sort(() => Math.random() - 0.5).slice(0, 3);
      ui.team = pool.map((id) => ({ id, form: 'a' })); saveOpts(); audio.play('reroll'); renderTitle(); break;
    }
    case 'guest': audio.play('btn'); guestSheet(b.dataset.id); break;
    case 'start': audio.play('btn'); saveOpts(); begin(); break;
    case 'resume': audio.play('btn'); resume(); break;
    case 'help': audio.play('btn'); helpSheet(); break;
    case 'feats': audio.play('btn'); featsSheet(); break;
    case 'menu': audio.play('btn'); menuSheet(); break;
    case 'intel': audio.play('btn'); intelSheet(); break;
    case 'guard': audio.play('btn'); guardSheet(); break;
    case 'lead': if (game.setDuty(i)) { audio.play('select'); ui.sel = null; renderPlan(); } break;
    case 'promote': if (game.promote()) { audio.play('buy'); renderPlan(); pop(main.querySelector('.rc.duty'), `倍率 ${pct(PROMOTE)}`, 'pop-gold'); } else { audio.play('debuff'); poor(); } break;
    case 'card': audio.play(ui.sel === uid ? 'deselect' : 'select'); ui.sel = ui.sel === uid ? null : uid; renderPlan(); break;
    case 'put': place(); break;
    case 'spot': {
      const c = ui.sel ? findCard(ui.sel) : null, cur = game.plan[b.dataset.at];
      if (c && !inPlan(c.uid) && c.type === b.dataset.at) place();
      else if (cur) { ui.sel = ui.sel === cur.uid ? null : cur.uid; audio.play('select'); renderPlan(); }
      break;
    }
    case 'back': { const w = inPlan(ui.sel); if (w) { game.unplace(w); audio.play('deselect'); renderPlan(); } break; }
    case 'redraw': { const c = game.redraw(ui.sel); if (c) { ui.sel = c.uid; audio.play('reroll'); renderPlan(); } break; }
    case 'crystal': useCrystal(); break;
    case 'open': openDoors(); break;
    // at the table
    case 'speed': ui.speed = ui.speed === 1 ? 2 : ui.speed === 2 ? 4 : 1; audio.play('btn'); saveOpts(); b.textContent = `×${ui.speed}`; break;
    case 'skip': if (game?.turn === 'foe' && ui.showing) ui.skip = true; break;
    case 'pick': {
      if (!ui.move || ui.acting) break;
      const on = ui.picked.includes(uid);
      if (!on && ui.picked.length >= 5) { audio.play('debuff'); pop(b, '最多 5 張', 'pop-mult'); break; }
      ui.picked = on ? ui.picked.filter((u) => u !== uid) : [...ui.picked, uid];
      audio.play(on ? 'deselect' : 'select'); showPick(); break;
    }
    case 'sort': ui.sort = ui.sort === 'rank' ? 'suit' : 'rank'; game.table.arrange(ui.sort); saveOpts(); audio.play('btn'); drawMine(); break;
    case 'hint': { if (!ui.move) break; const h = game.hint(); ui.picked = h.cards.map((c) => c.uid); audio.play('planet'); say(h.type === 'discard' ? `建議：丟掉這 ${h.cards.length} 張，再等等。` : `建議：就打這一手。`, true); showPick(); break; }
    case 'play': case 'toss': if (ui.move && ui.picked.length) { audio.play('btn'); ui.move({ type: a, uids: [...ui.picked] }); } break;
    case 'trick': ui.trick = ui.trick === i ? null : i; audio.play('select'); updTricks(); break;
    case 'usetrick': castTrick(); break;
  }
}
main.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  audio.unlock(); act(b);
});
main.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.rv-pc[data-act]')) { e.preventDefault(); act(e.target); }
});
function poor() { const chip = $('rv-chips'); if (chip) { chip.classList.remove('no'); void chip.offsetWidth; chip.classList.add('no'); } }
function place() {
  const c = findCard(ui.sel); if (!c) return;
  const r = game.place(c.uid);
  if (r.ok) { audio.play('card'); ui.sel = null; renderPlan(); }
  else { audio.play('debuff'); poor(); pop(main.querySelector(`[data-at="${c.type}"]`), r.why || '放不進去', 'pop-mult'); }
}
// During the duel: what the one at the table does, and what else is in force
function guardSheet() {
  const g = game, l = g.lead(), b = leadBoss(l), v = g.plan.venue && VENUE_MAP[g.plan.venue.id], bon = g.bonuses();
  openSheet(`<h2><small>${dept(l.id)}</small>${b.name}</h2><div class="rv-pic">${bossArt(l, 'full')}</div>
    <p><i class="tg m">倍率</i>${ruleText(l.id)}</p><p><i class="tg x">干擾</i>${abilityOf(l)}</p>${b.weak ? `<p class="sm">破綻：${aside(b.weak)}${g.run.bossBroken ? '（已經被他打中，能力失效了）' : ''}</p>` : ''}
    ${auraOf(l.id) ? `<p><i class="tg a">在場</i>${auraOf(l.id)}</p>` : ''}
    <h3>自身倍率 ${times(g.table.power)}</h3><ul class="rv-lines"><li><span>檯面（對手越強越高）</span><b>${times(g.stake)}</b></li><li><span>${b.name}</span><b>${times(leadOf(l).m)}</b></li>${bon.list.map((x) => `<li><span>${x.label}</span><b>${pct(x.v)}</b></li>`).join('')}</ul>
    ${v ? `<h3>場地・${v.name}</h3><p>${v.desc}</p>` : ''}${btn('回到牌桌', 'close', 'b-dark b-md')}`, null, true);
}

// iOS only lets sound start (or start again) from inside a tap
for (const type of ['pointerdown', 'touchend', 'click']) window.addEventListener(type, () => audio.unlock(), { passive: true });
// A mouse wheel moves the rows of cards sideways
main.addEventListener('wheel', (e) => {
  const row = e.target.closest('.rv-hand, .rv-guests');
  if (!row || row.scrollWidth <= row.clientWidth || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  row.scrollLeft += e.deltaY; e.preventDefault();
}, { passive: false });

renderTitle();
