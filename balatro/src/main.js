// UI wiring, animated async card-by-card scoring cascade, flames, 3D tilt,
// drag-and-drop Joker ordering, tooltips, and modals for 小丑牌：霓虹賭局.

import {
  DECKS, SKILLS, FUSE, SUITS, SUIT_INFO, RANKS, RANK_LABEL, RANK_CHIPS, HAND_ORDER, HANDS,
  ENHANCEMENTS, EDITIONS, SEALS, SKIP_TAGS, RARITY_INFO, JOKERS, JOKER_MAP,
  PLANET_MAP, TAROT_MAP, VOUCHERS, VOUCHER_MAP, BOSS_BLINDS, BOSS_FORMS, makeBossVariant, SPECTRAL_MAP, BOSS_MAP,
  STAGE_RULES, stageRuleFor, EVENTS, EVENT_MAP, BUILDS, BUILD_MAP, JOKER_BUILDS, SHOP_LEGEND_RATE,
  SIGNS, SIGN_MAP, TRINES, TRINE_MAP, BOSS_DUOS, DUO_MAP, DUO_FLOORS, RELIC_DUO, GIFT_MAP, LAST_FLOOR, JUNK, fmtBig,
} from './data.js';
import { SwirlBG } from './bg.js';
import { AudioEngine, MUSIC_TRACKS, TAPES } from './audio.js';
import { BOSS_TRACKS, themeOf, pairTheme } from './themes.js';
import { PROLOGUE, CHAPTERS, ACT_NAMES, BOSS_LORE, ENDINGS, GIFT_LINES, CHARACTERS, chapterFor, chapterLabel } from './story.js';
import {
  paintPlayingCard, paintJokerCard, paintPlanetCard, paintTarotCard,
  paintVoucherCard, paintPackCard, paintCardBack, paintBossIcon, paintSpectralCard, paintSignCard,
} from './art.js';
import { paintCharacter } from './characters.js';
import { preloadPortraits } from './portraits.js';
import { paintBoss } from './bosses.js';
import './partners.js'; // silhouettes and offline stand-ins of the ten partners who joined later
import { BalatroRun, loadMeta, disableMetaWrites, isDeckUnlocked, deckUnlockedByBoss, decksUnlockedByStage } from './engine.js';
import { preloadCards, preloadCardSheets, tidyCardSheets, paintEventIcon, hasEventIcon, SIGN_GLYPHS } from './cardArt.js';
import { Book, buildsHeld } from './achievements.js';
import { announce, renderAchievements } from './achievementsView.js';

const $ = (id) => document.getElementById(id);
const bg = new SwirlBG($('bg-canvas'));
const audio = new AudioEngine();

let run = null;
let chosenDeck = 'red';
let viewDeck = 'red'; // deck whose partner card is shown on the title (may be a locked one)
let busy = false;
let speedMult = 1; // 1, 2, 4
let highContrast = true;
let crtOn = true;
let activeTrayUid = null; // selected joker/consumable/shop item uid for action drawer
let dragJokerIdx = null;
let bannerTimer = null;

// ===== Achievements =====
const feats = new Book('main', { meta: loadMeta, onUnlock: (list, quiet) => announce(list, quiet, { play: () => audio.play('legend'), open: openFeatsModal }) });
// Looked over after every change of the table (renderAll)
function featState() {
  for (const j of run.jokers) feats.put('jokers', j.id);
  for (const b of buildsHeld(run)) if (b.n >= 4) feats.put('builds', b.id);
  feats.best('topLevel', Math.max(...Object.values(run.handLevels)));
  if (run.phase === 'victory' && run.victoryKind === 'act1') feats.put('deckWins', run.deckId);
  for (const id of run.signsUsed) feats.put('signs', id);
  feats.fire('state', { run });
}
// A blind has just been beaten
function featWin() {
  const b = run.currentBlind;
  if (b?.kind === 'boss') {
    if (run.bossBroken) feats.add('weak', run.bossesGone || 1);
    for (const x of run.bossesOf(b)) if (x.form) feats.put('forms', `${x.id}-${x.form}`);
  }
  feats.fire('win', { run });
}
function openFeatsModal() {
  openModal('成就', (body) => {
    const page = document.createElement('div');
    renderAchievements(page, { main: feats, rev: new Book('rev') }, 'main');
    body.appendChild(page);
  });
}

// Small persisted UI preference: story cut-ins on/off.
const OPTS_KEY = 'jester_deck_opts_v1';
let storyOn = true;
try { const o = JSON.parse(localStorage.getItem(OPTS_KEY) || 'null'); if (o && typeof o.storyOn === 'boolean') storyOn = o.storyOn; } catch {}
function saveOpts() { try { localStorage.setItem(OPTS_KEY, JSON.stringify({ storyOn })); } catch {} }

// Which soundtrack piece fits the current scene.
// Act I floors 1–2 / 3–4 / 5–8, the vault theme for Act II and the endless corridor, and a theme each for the sky and the stars
const floorTrack = (a) => (a > LAST_FLOOR ? 'vault' : a >= 17 ? 'starsea' : a >= 13 ? 'skyline' : a >= 9 ? 'vault' : a >= 5 ? 'highroll' : a >= 3 ? 'velvet' : 'lounge');
const shopTrack = (a) => (a >= 5 ? 'bazaar' : 'midnight');
// Every Boss brings his own theme. A pair has one for the two of them; once one has left the table, the other one's takes over.
function bossTrack(b) {
  const gone = run.bossOut || [], left = run.bossesOf(b).filter((x) => !gone.includes(x.id));
  if (left.length > 1) return pairTheme(b.duo);
  const id = left[0]?.id || gone.at(-1);
  return id === 'house' && run.bossPhase2 ? 'boss/house-2' : themeOf(id);
}
// All that may be heard at this blind
const bossTracks = (b) => [...(b.boss2 ? [pairTheme(b.duo)] : []), ...[b.boss, b.boss2].filter(Boolean).map((x) => themeOf(x.id)), ...(b.boss.id === 'house' ? ['boss/house-2'] : [])];
let entering = null; // the blind whose Boss is making his entrance: his theme starts there and goes on into the fight
function sceneTrack() {
  if (!run) return 'title';
  if (entering) return bossTracks(entering)[0];
  if (run.phase === 'victory' || run.phase === 'gameover') return run.phase;
  if (['shop', 'pack', 'cashout'].includes(run.phase)) return shopTrack(run.ante);
  if (run.phase === 'play' && run.currentBlind?.kind === 'boss') return bossTrack(run.currentBlind);
  return floorTrack(run.ante);
}

// ===== Story cut-ins (prologue, chapter intros, Boss entrances) =====
let storyOpen = false;
function showStory(opts, onDone) {
  const ov = $('story-overlay');
  const card = $('story-card');
  card.className = `story-card ${opts.kind || ''}`;
  card.innerHTML = '';
  if (opts.duo) {
    // Two Bosses sit down together: both portraits, leaning towards each other
    const art = document.createElement('div');
    art.className = 'story-duo-art';
    opts.duo.forEach((x, i) => {
      const cv = document.createElement('canvas');
      cv.className = 'story-portrait duo-' + 'ab'[i];
      paintBoss(cv, x.id, false, 'full', 0.8, !x.phase2, x.form);
      cv.style.borderColor = x.color;
      art.appendChild(cv);
    });
    art.insertAdjacentHTML('beforeend', '<span class="duo-amp">＆</span>');
    card.appendChild(art);
  } else if (opts.boss || opts.portrait) {
    const art = document.createElement(opts.preview ? 'button' : 'div');
    if (opts.boss) art.className = 'story-boss-art';
    const cv = document.createElement('canvas');
    cv.className = 'story-portrait';
    art.appendChild(cv);
    if (opts.boss) {
      const chip = document.createElement('div');
      chip.className = 'blind-chip-icon story-chip';
      setBlindChip(chip, { kind: 'boss', boss: opts.boss });
      art.appendChild(chip);
    }
    // Open on the current form, then cycle through the two original poses.
    const poses = [
      { label: '原立繪', duel: false },
      { label: opts.boss?.phase2 ? '第二階段' : '對戰立繪', duel: true },
    ];
    let pose = opts.duel ? 1 : 0;
    if (opts.boss?.form) {
      pose = poses.length;
      poses.push({ label: opts.boss.formTag + '立繪', form: opts.boss.form });
    }
    function renderPortrait() {
      const { duel, form } = poses[pose];
      if (opts.boss) paintBoss(cv, opts.boss.id, false, 'full', 1, duel, form);
      else paintCharacter(cv, opts.portrait, false, 'full', duel);
      if (opts.preview) {
        const label = '查看' + poses[(pose + 1) % poses.length].label;
        art.dataset.label = label;
        art.setAttribute('aria-label', label);
      }
    }
    if (opts.preview) {
      art.classList.add('stance-toggle');
      art.onclick = () => {
        art.focus({ preventScroll: true });
        pose = (pose + 1) % poses.length;
        renderPortrait();
      };
    }
    renderPortrait();
    card.appendChild(art);
  }
  if (opts.joker || opts.voucher || opts.sign) {
    const cv = document.createElement('canvas');
    cv.className = 'story-portrait';
    if (opts.sign) paintSignCard(cv, opts.sign); else if (opts.voucher) paintVoucherCard(cv, opts.voucher); else paintJokerCard(cv, opts.joker);
    card.appendChild(cv);
  }
  if (opts.icon && hasEventIcon(opts.icon)) {
    // The frame is a wrapper so a sheen can sweep across the picture once
    const frame = document.createElement('div');
    frame.className = 'story-icon';
    const cv = document.createElement('canvas');
    paintEventIcon(cv, opts.icon);
    frame.appendChild(cv);
    card.appendChild(frame);
  }
  if (opts.trine) {
    const sky = document.createElement('div');
    sky.className = 'story-trine';
    sky.innerHTML = wheelSvg(opts.trine);
    const row = document.createElement('div');
    row.className = 'story-signs';
    for (const id of TRINE_MAP[opts.trine].signs) { const { el, cv } = makeCardShell(null, 'mini'); paintSignCard(cv, SIGN_MAP[id]); row.appendChild(el); }
    card.append(sky, row);
  }
  const body = opts.duo || opts.boss || opts.portrait || opts.joker || opts.voucher || opts.sign ? document.createElement('div') : card;
  if (body !== card) {
    body.className = 'story-details';
    card.appendChild(body);
  }
  const add = (cls, text) => { if (!text) return; const d = document.createElement('div'); d.className = cls; d.textContent = text; body.appendChild(d); };
  add('story-kicker', opts.kicker);
  add('story-title', opts.title);
  add('story-sub', opts.sub);
  for (const ln of opts.lines || []) add('story-line', ln);
  add('story-quote', opts.quote);
  add('story-rule', opts.rule);
  for (const x of opts.duo || []) {
    const row = document.createElement('div');
    row.className = 'story-duo-row';
    row.style.setProperty('--dc', bossInk(x));
    row.innerHTML = `<b>${x.name}</b><span class="sd-say">${x.say}</span><div>${x.rule}</div>${x.weakHtml ? `<div class="sd-weak">${x.weakHtml}</div>` : ''}`;
    body.appendChild(row);
  }
  if (opts.weak) { const w = document.createElement('div'); w.className = 'story-weak'; w.innerHTML = opts.weak; body.appendChild(w); }
  add('story-stage', opts.stage);
  const btn = document.createElement('button');
  btn.className = 'b-btn b-orange b-md story-btn';
  btn.textContent = opts.btn || '繼續';
  let finish = null;
  if (opts.choices) {
    // An encounter: the card stays up until one of the choices is taken.
    const list = document.createElement('div');
    list.className = 'story-choices';
    opts.choices.forEach((c, i) => {
      const b = document.createElement('button');
      b.className = 'story-choice' + (c.ok ? '' : ' off');
      b.disabled = !c.ok;
      b.innerHTML = `<span class="sc-label">${c.label}${c.cost ? `<span class="sc-cost">$${c.cost}</span>` : ''}</span><span class="sc-hint">${c.ok ? c.hint : `${c.hint}（${c.why}）`}</span>`;
      b.onclick = (e) => { e.stopPropagation(); finish(() => opts.onChoice(i)); };
      list.appendChild(b);
    });
    body.appendChild(list);
  } else body.appendChild(btn);
  if (opts.song && audio.isBgmPlaying()) add('story-song', `♪ ${opts.song.song} — ${opts.song.by}`);
  if (opts.boss) card.style.setProperty('--story-accent', bossInk(opts.boss));
  else if (opts.accent) card.style.setProperty('--story-accent', opts.accent);
  else card.style.removeProperty('--story-accent');
  ov.classList.remove('hidden');
  storyOpen = true;
  finish = (then) => {
    if (!storyOpen) return;
    storyOpen = false;
    ov.classList.add('hidden');
    ov.onclick = null;
    audio.play('btn');
    if (then) then();
  };
  const close = (e) => { if (e) e.stopPropagation(); finish(onDone); };
  btn.onclick = close;
  ov.onclick = opts.choices ? null : (e) => { if (e.target === ov) close(e); };
  card.onkeydown = opts.preview ? (e) => { if (e.key === 'Escape') close(e); } : null;
  if (opts.preview) btn.focus({ preventScroll: true });
  card.scrollTop = 0;
}

// Shows the prologue (new run) and the chapter intro the first time a floor is reached.
function maybeShowChapterStory() {
  if (!run || run.phase !== 'blinds' || storyOpen || !$('modal-backdrop').classList.contains('hidden')) return;
  if (run.storyAnteSeen === run.ante) return;
  const fresh = run.ante === 1 && run.round === 0 && !run.storyAnteSeen;
  run.storyAnteSeen = run.ante;
  run.save();
  if (!storyOn) return;
  const ante = run.ante;
  const ch = chapterFor(ante);
  const showChapter = () => {
    audio.play('story');
    const rule = stageRuleFor(ante);
    showStory({ kind: 'chapter', kicker: `${ACT_NAMES[ch.act]}　${chapterLabel(ante)}`, title: ch.name, sub: ch.en, lines: [ch.intro], stage: rule ? `場地規則【${rule.name}】${stripTags(rule.desc)}` : null, btn: '入座' }, maybeShowEvent);
  };
  // A run with a partner's deck introduces that partner between the prologue and the first stage.
  const showPartner = () => {
    const deck = deckInfo(run.deckId);
    const pc = CHARACTERS[run.deckId];
    if (!pc || run.deckId === 'red') { showChapter(); return; }
    audio.play('story');
    showStory({ kind: 'partner', portrait: run.deckId, duel: true, accent: deck.color, kicker: '本局搭檔', title: pc.name, sub: pc.title, quote: pc.quote, rule: `${deck.name}：${stripTags(deck.desc)}`, btn: '一起上樓' }, showChapter);
  };
  if (fresh) {
    audio.play('story');
    showStory({ kind: 'prologue', kicker: 'JESTER DECK', title: PROLOGUE.title, lines: PROLOGUE.lines, btn: '走進霓虹塔' }, showPartner);
  } else showChapter();
}

// The floor's encounter: shown once the chapter intro is out of the way, and again after a reload
// until a choice is made (the engine refuses to start a blind while it is pending).
function maybeShowEvent() {
  if (!run || run.phase !== 'blinds' || !run.pendingEvent || storyOpen || !$('modal-backdrop').classList.contains('hidden')) return;
  const e = EVENT_MAP[run.pendingEvent.id];
  if (!e) { run.pendingEvent = null; run.save(); return; }
  audio.play('story');
  showStory({
    kind: 'event', icon: e.id, accent: '#7dd3fc', kicker: `塔內奇遇　${chapterLabel(run.ante)}${e.build ? `　◆ ${BUILD_MAP[e.build].name}` : ''}${run.pendingEvent.fresh ? '　✦ 初次遇見' : ''}`, title: e.name, sub: e.who, lines: [e.text],
    choices: run.eventChoices(),
    onChoice: (i) => {
      const res = run.resolveEvent(i);
      if (!res) { renderAll(); return; }
      audio.play(res.choice.ops.length ? 'coin' : 'btn');
      renderAll();
      showStory({ kind: 'event result', icon: e.id, accent: '#7dd3fc', kicker: e.name, title: res.choice.label, lines: res.lines, btn: '繼續' }, renderAll);
    },
  });
}

// A Boss's colour where it has to be read on a dark card.
function bossInk(boss) { return { '#111827': '#e5e7eb', '#1f2937': '#cbd5e1', '#312e81': '#a5b4fc', '#374151': '#cbd5e1', '#334155': '#cbd5e1', '#475569': '#cbd5e1' }[boss.color] || boss.color; }
const bareRule = (text) => text.replace(/^(終局|最終) Boss：/, '');
const bossQuote = (text) => (text.startsWith('（') ? text : `「${text}」`);
// What the pair at this blind is called, and what each of them has to say on sitting down.
function duoOf(b) { return DUO_MAP[b.duo] || RELIC_DUO; }
// The two of a duo, with what the story card needs to say about each. live: as they stand in the run right now.
function duoRows(b, live = true) {
  const d = duoOf(b);
  return run.bossesOf(b).map((x, i) => ({ ...x, say: bossQuote(d.says[i]), rule: bareRule(live ? run.bossDesc(b, x) : x.desc), weakHtml: weakHtml(x, live ? run.bossWeak(b, x) || false : null) }));
}
function showDuoCard(b, extra = {}, done = null) {
  const d = duoOf(b), [x] = run.bossesOf(b);
  if (!done) audio.play('btn');
  showStory({
    kind: 'boss duo', duo: duoRows(b), accent: bossInk(x), kicker: x.special ? '最終 Boss・兩個' : x.finisher ? '終局 Boss・兩件聖物' : '雙 Boss', title: d.name,
    btn: '關閉', preview: true, ...extra,
  }, done);
}

// Look at a Boss's portrait and lore without starting anything.
function showBossCard(boss, extra = {}) {
  const lore = BOSS_LORE[boss.id] || { title: '', intro: '' };
  audio.play('btn');
  showStory({
    kind: 'boss', boss, kicker: boss.special ? '最終 Boss' : boss.finisher ? '終局 Boss' : 'Boss 盲注',
    title: boss.name, sub: lore.title, quote: bossQuote(lore.intro),
    rule: bareRule(boss.desc), weak: weakHtml(boss), btn: '關閉', preview: true, ...extra,
  });
}

function showPartnerCard(deck, opener) {
  const pc = CHARACTERS[deck.id];
  audio.play('btn');
  showStory({
    kind: 'partner', portrait: deck.id, accent: deck.color, kicker: '搭檔檔案',
    title: pc.name, sub: pc.title, lines: [pc.bio], quote: pc.quote,
    rule: `${deck.name}：${stripTags(deck.desc)}`, btn: '關閉', preview: true,
  }, () => opener.focus({ preventScroll: true }));
}

function deckInfo(id) { return DECKS.find((d) => d.id === id) || DECKS[0]; }
// The weak point (破綻) or second phase of a Boss, as a line of HTML.
// wk: the live state from run.bossWeak() — hits landed on a multi-stage weak point, a timed one that has closed.
function weakHtml(boss, wk = null) {
  if (wk === false) return '';
  if (boss.weak) {
    const kind = boss.weakKind || 'std';
    const need = boss.weakNeed || 1;
    let tag = boss.weakTag || '破綻';
    if (kind === 'multi' && wk && wk.hits > 0) tag += ` ${Math.min(wk.hits, need)}/${need}`;
    if (kind === 'timed' && wk && wk.closed) tag = '破綻已消失';
    return `<span class="weak-tag${kind === 'std' ? '' : ` wk-${kind}`}${wk && wk.closed ? ' wk-closed' : ''}">${tag}</span>${boss.weak}`;
  }
  if (boss.phase2) return `<span class="weak-tag p2">過半</span>${boss.phase2}`;
  return '';
}
// …and for the twins, who have a weak point and a second phase, the second phase on its own
function phaseHtml(boss) { return boss.weak && boss.phase2 ? `<span class="weak-tag p2">過半</span>${boss.phase2}` : ''; }
function weakOf(b) { const w = run ? run.bossWeak(b) : null; return w ? weakHtml(b.boss, w) : ''; }
// Would beating this Boss blind bring a new partner in (by Boss or by clearing the floor)?
// Two partners may wait on the same floor: the Boss that has to fall first, or null when this one is next
function guardBefore(deck, meta) {
  const next = DECKS.find((d) => d.unlock?.boss && d.unlock.ante === deck.unlock.ante && !isDeckUnlocked(d.id, meta));
  return next && next.id !== deck.id ? BOSS_MAP[next.unlock.boss] : null;
}
function unlockAhead(b) { return run.bossesOf(b).some((x) => !!deckUnlockedByBoss(x.id)) || decksUnlockedByStage(run.ante).length > 0; }
function stripTags(html) { return String(html).replace(/<[^>]+>/g, ''); }

// Cut-in for partners unlocked by the Boss that was just beaten.
function maybeShowUnlocks() {
  if (!run || run.phase !== 'cashout' || storyOpen) return;
  const ids = run.takeUnlocks();
  if (!ids.length) return;
  const next = () => {
    const id = ids.shift();
    if (!id) return;
    const deck = deckInfo(id);
    const pc = CHARACTERS[id];
    audio.play('legend');
    showStory({ kind: 'partner', portrait: id, accent: deck.color, kicker: '新搭檔加入！', title: pc.name, sub: pc.title, lines: [pc.bio], quote: pc.quote, rule: `解鎖【${deck.name}】：${stripTags(deck.desc)}`, btn: '歡迎入夥' }, next);
  };
  next();
}

$('app').classList.toggle('hc-suits', highContrast);
$('app').classList.toggle('crt-on', crtOn);

function sleep(ms) { return new Promise((r) => setTimeout(r, Math.max(25, ms / speedMult))); }

function fmtNum(n) {
  if (n >= 1e8) return fmtBig(n);
  if (n >= 1e6) return (n / 1e6).toFixed(2).replace(/\.00$/, '') + 'M';
  return Math.round(n).toLocaleString();
}

function showBanner(msg, ms = 2200) {
  const el = $('play-banner');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => el.classList.add('hidden'), ms);
}

// ===== Animated Roaring Pixel Flames behind Chips & Mult =====
function drawFlame(canvas, colorA, colorB, t) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) {
    const x = (i / 13) * w;
    const fh = 22 + Math.sin(t * 10 + i * 1.3) * 14 + Math.cos(t * 7 - i) * 10;
    const r = 10 + Math.sin(t * 8 + i) * 3;
    const g = ctx.createRadialGradient(x, h - 10, 2, x, h - fh, r + fh * 0.5);
    g.addColorStop(0, '#fff9c4');
    g.addColorStop(0.35, colorA);
    g.addColorStop(0.8, colorB);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, h - fh * 0.55, r + fh * 0.35, 0, Math.PI * 2); ctx.fill();
  }
}

let fireActive = false;
let lastFrame = null;
let flameT = 0;
function animLoop(now) {
  requestAnimationFrame(animLoop);
  if (lastFrame === null) lastFrame = now;
  const dt = Math.max(0, Math.min(0.05, (now - lastFrame) / 1000));
  lastFrame = now;
  flameT += dt;
  bg.step(dt);
  if (fireActive) {
    drawFlame($('flame-chips'), '#38bdf8', '#0055cc', flameT);
    drawFlame($('flame-mult'), '#fb923c', '#dc2626', flameT + 1.1);
  }
}
requestAnimationFrame(animLoop);
window.addEventListener('resize', () => bg.resize());

function setFire(on) {
  fireActive = !!on;
  $('chips-box').classList.toggle('on-fire', fireActive);
  $('mult-box').classList.toggle('on-fire', fireActive);
}

// ===== Floating Popup =====
function spawnPop(el, text, cls = 'pop-chip') {
  const layer = $('fx-layer');
  let x = window.innerWidth * 0.58, y = window.innerHeight * 0.45;
  if (el && el.getBoundingClientRect) {
    const r = el.getBoundingClientRect();
    x = r.left + r.width / 2 + (Math.random() - 0.5) * 18;
    y = r.top + r.height * 0.25 + (Math.random() - 0.5) * 10;
  }
  const d = document.createElement('div');
  d.className = `pop-tag ${cls}`;
  d.textContent = text;
  d.style.left = `${x}px`;
  d.style.top = `${y}px`;
  layer.appendChild(d);
  // keep the whole label on screen (it is centred on x)
  const half = d.offsetWidth / 2 + 6;
  if (half > 6) d.style.left = `${Math.max(half, Math.min(window.innerWidth - half, x))}px`;
  setTimeout(() => d.remove(), 650);
}

function findCardEl(uid) {
  return document.querySelector(`[data-uid="${uid}"]`);
}

// ===== Dynamic Tooltip =====
const tipEl = $('tooltip');
const phonePortrait = () => window.matchMedia('(max-width: 700px) and (orientation: portrait)').matches;
let tipHideTimer = null;
function showTip(ev, title, bodyHtml, badgeText = null, badgeColor = null) {
  // On a phone, never pop a tooltip over the scoring animation, and
  // auto-hide it: iOS fires mouseenter on tap but may never fire
  // mouseleave, so a docked tooltip would otherwise stay forever.
  if (busy && phonePortrait()) return;
  tipEl.innerHTML = `<div class="tt-name">${title}</div><div class="tt-body">${bodyHtml}</div>${badgeText ? `<span class="tt-badge" style="background:${badgeColor}">${badgeText}</span>` : ''}`;
  tipEl.classList.remove('hidden');
  moveTip(ev);
  clearTimeout(tipHideTimer);
  if (phonePortrait()) {
    // Stay long enough to read: 6 s plus 60 ms per character, up to 15 s. A thin bar shows the time
    // left; tapping anywhere else still closes it at once.
    const life = Math.min(15000, 6000 + tipEl.textContent.length * 60);
    tipEl.style.setProperty('--tip-life', `${life}ms`);
    tipEl.classList.remove('timed'); void tipEl.offsetWidth; tipEl.classList.add('timed');
    tipHideTimer = setTimeout(hideTip, life);
  }
}
function moveTip(ev) {
  if (tipEl.classList.contains('hidden')) return;
  const pad = 12;
  const tw = tipEl.offsetWidth || 224, th = tipEl.offsetHeight || 110;
  // Phone portrait: the tooltip NEVER follows the finger. It docks at a
  // fixed spot directly below the joker/consumable trays (the empty
  // stage area), horizontally centred. That band is structurally above
  // the hand and the play/sort/discard controls in every phase, so it
  // cannot overlap them; pointer-events:none means it also never
  // intercepts a tap. (The previous version fell back to finger-relative
  // positioning in shop/blind phases where the hand is hidden, which
  // still covered cards and buttons.)
  if (phonePortrait()) {
    const x = Math.max(pad, (window.innerWidth - tw) / 2);
    let y = pad;
    const trays = document.querySelector('.top-trays');
    const tr = trays ? trays.getBoundingClientRect() : null;
    if (tr && tr.height > 0) y = tr.bottom + 8;
    // Hard guarantee: tooltip bottom stays above the hand (when the
    // hand is on screen) and inside the viewport.
    const hand = document.querySelector('.hand-wrap');
    const hr = hand ? hand.getBoundingClientRect() : null;
    if (hr && hr.height > 0) y = Math.min(y, hr.top - th - 12);
    y = Math.max(pad, Math.min(y, window.innerHeight - th - pad));
    tipEl.style.left = `${x}px`;
    tipEl.style.top = `${y}px`;
    return;
  }
  let x = ev.clientX + 16;
  let y = ev.clientY - 10;
  if (x + tw + pad > window.innerWidth) x = ev.clientX - tw - 16;
  // Clamp inside the viewport: on a narrow phone the flipped position
  // can go negative and push the tooltip off the left edge.
  x = Math.max(pad, Math.min(x, window.innerWidth - tw - pad));
  y = Math.max(pad, Math.min(y, window.innerHeight - th - pad));
  tipEl.style.left = `${x}px`;
  tipEl.style.top = `${y}px`;
}
function hideTip() { clearTimeout(tipHideTimer); tipEl.classList.add('hidden'); }

function attachTilt(cardEl) {
  cardEl.addEventListener('mousemove', (e) => {
    const r = cardEl.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    cardEl.style.setProperty('--rx', `${(-ny * 18).toFixed(1)}deg`);
    cardEl.style.setProperty('--ry', `${(nx * 20).toFixed(1)}deg`);
    moveTip(e);
  });
  cardEl.addEventListener('mouseleave', () => {
    cardEl.style.setProperty('--rx', '0deg');
    cardEl.style.setProperty('--ry', '0deg');
    hideTip();
  });
}

function makeCardShell(uid, extraCls = '') {
  const el = document.createElement('div');
  el.className = `g-card ${extraCls}`.trim();
  if (uid) el.dataset.uid = uid;
  const face = document.createElement('div');
  face.className = 'card-face';
  const cv = document.createElement('canvas');
  cv.className = 'card-canvas';
  face.appendChild(cv);
  el.appendChild(face);
  attachTilt(el);
  return { el, face, cv };
}

// Keep the emblem on portrait corners, and use the face on the live scoreboard.
function setBlindChip(el, b, portrait = false, duel = false) {
  const form = b.boss?.form || '';
  if (portrait && b.boss && el.dataset.portrait === b.boss.id && el.dataset.form === form && el.dataset.duel === String(duel)) return;
  delete el.dataset.form;
  delete el.dataset.portrait;
  delete el.dataset.duel;
  el.innerHTML = '';
  if (b.kind === 'boss' && b.boss) {
    const cv = document.createElement('canvas');
    cv.className = 'boss-icon-canvas';
    if (portrait) {
      el.dataset.portrait = b.boss.id;
      el.dataset.duel = String(duel);
      el.dataset.form = form;
      paintBoss(cv, b.boss.id, false, 'avatar', 1, duel, form);
    } else paintBossIcon(cv, b.boss);
    el.appendChild(cv);
    el.style.background = b.boss.color;
    el.classList.toggle('finisher', !!b.boss.finisher);
  } else {
    el.textContent = b.short;
    el.style.background = '';
    el.classList.remove('finisher');
  }
}

// ===== The star chart (星盤) =====
// A sign is lit once its card has been used; the three signs of an element, all lit, are joined into a grand trine.
const starChart = () => (run ? run.starChart() : TRINES.map((t) => ({ ...t, have: [], done: false })));
// The chart as a wheel. closing: the trine that has just been completed, drawn in while one watches.
function wheelSvg(closing = null) {
  const at = (id, r, off = 0) => { const a = (SIGNS.findIndex((s) => s.id === id) + off) * Math.PI / 6; return [100 + r * Math.sin(a), 100 - r * Math.cos(a)].map((v) => v.toFixed(1)); };
  const chart = starChart();
  const lines = chart.map((t) => {
    const pts = t.signs.map((id) => at(id, 63));
    const edges = t.signs.map((id, i) => { const k = (i + 1) % 3; return `<path class="${t.have.includes(id) && t.have.includes(t.signs[k]) ? 'on' : ''}" d="M${pts[i]}L${pts[k]}"/>`; }).join('');
    return `<g class="wh-trine${t.done ? ' done' : ''}${t.id === closing ? ' closing' : ''}" style="--ec:${t.color}">${t.done ? `<path class="fill" d="M${pts.join('L')}Z"/>` : edges}</g>`;
  }).join('');
  const signs = SIGNS.map((s) => {
    const t = chart.find((x) => x.id === s.el), on = t.have.includes(s.id), [x, y] = at(s.id, 82.5), [dx, dy] = at(s.id, 63), a = at(s.id, 68, 0.5), b = at(s.id, 97, 0.5);
    return `<g class="wh-sign${on ? ' on' : ''}" style="--ec:${t.color}"><path class="bar" d="M${a}L${b}"/><circle cx="${dx}" cy="${dy}" r="3.2"/><path class="gl" transform="translate(${x - 10.8} ${y - 10.8}) scale(0.9)" d="${SIGN_GLYPHS[s.id]}"/></g>`;
  }).join('');
  return `<svg class="star-wheel" viewBox="0 0 200 200" role="img" aria-label="星盤：點亮 ${run?.signsUsed.length || 0} 個星座"><circle class="rim" cx="100" cy="100" r="97"/><circle class="rim" cx="100" cy="100" r="68"/>${lines}${signs}</svg>`;
}
// One line for every element: its three signs, and what the trine pays
function trineRows(only = null) {
  return starChart().filter((t) => !only || t.id === only).map((t) => `<div class="tr-row${t.done ? ' done' : ''}" style="--ec:${t.color};--ed:${t.deep}"><b>${t.name}</b><span class="tr-signs">${t.signs.map((id) => `<i class="${t.have.includes(id) ? 'on' : ''}"><svg viewBox="0 0 24 24"><path d="${SIGN_GLYPHS[id]}"/></svg>${SIGN_MAP[id].name.slice(0, 2)}</i>`).join('')}</span><span class="tr-pay">${t.done ? '已連成大三角' : '連成大三角'}：${t.desc}</span></div>`).join('');
}
const chartHtml = () => `<div class="star-chart">${wheelSvg()}<div class="tr-rows">${trineRows()}</div></div>`;
function openChartModal() {
  openModal(`星盤（點亮 ${run.signsUsed.length} / ${SIGNS.length}）`, (body) => {
    body.innerHTML = `<p class="chart-note">每用過一種星座牌，就點亮星盤上的一格。同一象的三個星座全亮，就連成大三角，拿一份永久獎勵（每象每局一次）。</p>${chartHtml()}`;
  });
}

function buildPlayingCardEl(card, opts = {}) {
  // Face-down cards (Mask / Curtain Boss): show only the back until played.
  if (run && run.phase === 'play' && run.isFaceDown(card)) {
    const fcls = ['face-down'];
    if (run.forcedUid === card.uid) fcls.push('forced');
    const { el, cv } = makeCardShell(card.uid, fcls.join(' '));
    const dInfo = DECKS.find((d) => d.id === run.deckId) || DECKS[0];
    paintCardBack(cv, dInfo.color);
    el.addEventListener('mouseenter', (e) => showTip(e, '蓋牌', '被 Boss 盲注蓋住了，<span class="kw-o">打出後</span> 才會翻開。'));
    return el;
  }
  const cls = [];
  if (run && run.phase === 'play' && run.forcedUid === card.uid) cls.push('forced');
  if (opts.mini) cls.push('mini');
  if (card.enh) cls.push(`enh-${card.enh}`);
  if (card.ed) cls.push(`ed-${card.ed}`);
  if (run && run.isCardDebuffed(card)) cls.push('debuffed');
  const lit = card.lit != null && card.enh === 'bomb' && !opts.mini; // 阿轟 is counting
  if (lit) cls.push('lit', `lit-${card.fuse || 0}`);
  const mark = run && !opts.mini ? (run.bossMarkFor(card) || (card.mirror ? '🪞' : card.egg ? '🥚' : null)) : null;
  if (mark) cls.push('boss-mark');
  const { el, face, cv } = makeCardShell(card.uid, cls.join(' '));
  if (mark) { const m = document.createElement('div'); m.className = 'card-boss-mark'; m.textContent = mark; el.appendChild(m); } // on the card, not in its clipped face
  if (lit) { const m = document.createElement('div'); m.className = 'fuse-mark'; m.textContent = `×${FUSE[card.fuse || 0]}`; el.appendChild(m); }
  paintPlayingCard(cv, card, highContrast);
  if (card.seal) {
    const s = document.createElement('div');
    s.className = `card-seal seal-${card.seal}`;
    s.textContent = SEALS[card.seal].sym;
    face.appendChild(s);
  }
  if (card.enh === 'junk') {
    el.addEventListener('mouseenter', (e) => showTip(e, JUNK.name, JUNK.desc));
    return el;
  }
  const si = SUIT_INFO[card.suit];
  const isStoneCard = card.enh === 'stone';
  const lines = [`<span class="kw-c">+${(isStoneCard ? 50 : (RANK_CHIPS[card.rank] || 0)) + (card.extraChips || 0)} 籌碼</span>`];
  if (card.enh) lines.push(`<b>${ENHANCEMENTS[card.enh].name}</b>：${ENHANCEMENTS[card.enh].desc}`);
  if (card.enh === 'battery') lines.push(`<span class="kw-o">⚡ 目前 ${card.charge || 0} 格電</span>${card.charge ? `（計分時 ×${1 + 0.5 * card.charge}）` : ''}`);
  if (card.ed) lines.push(`<b>${EDITIONS[card.ed].name}</b>：${EDITIONS[card.ed].desc}`);
  if (card.seal) lines.push(`<b>${SEALS[card.seal].name}</b>：${SEALS[card.seal].desc}`);
  if (run && run.isCardDebuffed(card)) lines.push('<span class="kw-m">已受 Boss 盲注削弱，不會計分！</span>');
  if (run && run.phase === 'play' && run.forcedUid === card.uid) lines.push('<span class="kw-c">蒼藍之鐘：此牌被強制選取</span>');
  if (mark === '🪝') lines.push('<span class="kw-m">收帳人盯上了這張：出牌後若還在手上就會被勾走</span>');
  if (mark === '🔑') lines.push('<span class="kw-o">鑰匙藏在這張牌裡：打出它，紅心鎖就開了</span>');
  if (card.egg) lines.push(`<span class="kw-p">${card.mirror ? '鏡子裡的分身' : '布穀鳥的蛋'}：只存在這一回合，回合結束就不見了</span>`);
  if (card.lit != null) lines.push(`<span class="kw-o">阿轟在數了：現在打 ×${FUSE[card.fuse || 0]}${FUSE.slice((card.fuse || 0) + 1).map((x, i) => `，再等${['一', '兩'][i]}手 ×${x}`).join('')}，${(card.fuse || 0) + 1 < FUSE.length ? '然後' : '這手不打'}就在手上炸掉</span>`);
  if (mark === '🧵') lines.push('<span class="kw-m">提線師綁住了這張：這手沒打出它，得分減半；讓它組進牌型就能扯斷絲線</span>');
  if (mark === '🦜') lines.push('<span class="kw-m">剛被鸚鵡學走：這一手不計分（一手打出 2 張以上，牠的舌頭會打結）</span>');
  if (mark === '🕸') lines.push('<span class="kw-m">被蛛網黏住：本回合不能打出也不能棄掉（仍算留在手上）</span>');
  el.addEventListener('mouseenter', (e) => showTip(e, isStoneCard ? '石頭牌' : `${si.name} ${RANK_LABEL[card.rank]}`, lines.join('<br/>')));
  return el;
}

// Builds a Joker belongs to, as coloured pills.
function buildPills(id) {
  return (JOKER_BUILDS[id] || []).map((b) => `<span class="build-pill" style="background:${BUILD_MAP[b].color}">${BUILD_MAP[b].name}</span>`).join('');
}
// How many Jokers you already hold share a build with this one (the Joker itself excluded).
function buildMates(id, selfUid = null) {
  const mine = JOKER_BUILDS[id] || [];
  if (!run || !mine.length) return 0;
  return run.jokers.filter((j) => j.uid !== selfUid && (JOKER_BUILDS[j.id] || []).some((b) => mine.includes(b))).length;
}
function buildLine(id, selfUid = null) {
  const pills = buildPills(id);
  if (!pills) return '';
  const n = buildMates(id, selfUid);
  return `<div class="tt-builds">${pills}${n > 0 ? `<span class="tt-fit">與你的 ${n} 張小丑同流派</span>` : ''}</div>`;
}

function buildJokerEl(jk, opts = {}) {
  const def = JOKER_MAP[jk.id];
  const cls = [opts.mini ? 'mini' : ''];
  if (jk.ed) cls.push(`ed-${jk.ed}`);
  const frozen = !!run && (run.frozenJokerUids || []).includes(jk.uid);
  const why = run && run.phase === 'play' ? run.jokerOffWhy(jk) : null;
  if (frozen) cls.push('frozen');
  else if (why) cls.push('debuffed');
  const { el, cv } = makeCardShell(jk.uid, cls.join(' '));
  paintJokerCard(cv, def);
  const rInfo = RARITY_INFO[def.rarity];
  let html = def.desc(jk, run);
  if (jk.ed) html += `<br/><b>${EDITIONS[jk.ed].name}</b>：${EDITIONS[jk.ed].desc}`;
  if (why) html += `<br/><span class="${frozen ? 'kw-c' : 'kw-m'}">${why}</span>`;
  if (jk.id === 'egg' || jk.state?.sellBonus) html += `<br/>目前售價 <span class="kw-g">$${run ? run.sellValue(jk) : 2}</span>`;
  html += buildLine(jk.id, jk.uid);
  el.addEventListener('mouseenter', (e) => showTip(e, def.name, html, rInfo.name, rInfo.color));
  return el;
}

function buildConsumableEl(it, opts = {}) {
  const { el, cv } = makeCardShell(it.uid, opts.mini ? 'mini' : '');
  if (it.kept) el.insertAdjacentHTML('beforeend', '<div class="kept-tag">續用</div>');
  if (it.kind === 'planet') {
    const def = PLANET_MAP[it.id];
    paintPlanetCard(cv, def);
    const h = HANDS[def.hand];
    const lv = run ? run.handLevels[def.hand] : 1;
    el.addEventListener('mouseenter', (e) => showTip(
      e, `${def.name}（Lv.${lv}）`,
      `升級 <span class="kw-o">${h.name}</span><br/><span class="kw-c">+${h.dChips} 籌碼</span> 與 <span class="kw-m">+${h.dMult} 倍率</span>`,
      '星球牌', '#0284c7'
    ));
  } else if (it.kind === 'sign') {
    const def = SIGN_MAP[it.id], el4 = TRINE_MAP[def.el];
    paintSignCard(cv, def);
    if (run && !run.signsUsed.includes(def.id)) el.insertAdjacentHTML('beforeend', '<div class="sign-new">新</div>'); // not on the star chart yet
    const last = def.copy && run?.lastSign ? `<br/>上一張：<span class="kw-o">${SIGN_MAP[run.lastSign].name}</span>` : '';
    el.addEventListener('mouseenter', (e) => showTip(e, def.name, `${def.desc}${last}<div class="tr-tip">${trineRows(def.el)}</div>`, `星座牌 · ${el4.name}`, el4.deep));
  } else if (it.kind === 'spectral') {
    const def = SPECTRAL_MAP[it.id];
    paintSpectralCard(cv, def);
    el.addEventListener('mouseenter', (e) => showTip(e, def.name, def.desc, '幻靈牌', '#475569'));
  } else {
    const def = TAROT_MAP[it.id];
    paintTarotCard(cv, def);
    el.addEventListener('mouseenter', (e) => showTip(e, def.name, def.desc, '塔羅牌', '#7c3aed'));
  }
  return el;
}

function consumableSfx(res) {
  if (res.kind === 'planet') return 'planet';
  if (res.kind === 'spectral') return /傳說/.test(res.msg || '') ? 'legend' : 'spectral';
  if (res.kind === 'tarot') return 'tarot';
  if (res.kind === 'sign') return /大三角/.test(res.msg || '') ? 'legend' : 'sign';
  return 'buy';
}

// ===== PICTURES AHEAD OF TIME =====
// What this run is about to show comes first, so it is there before its screen opens; then the music of this
// scene and the next ones, then every other card. What fails on a weak signal is asked for again with the next screen.
function lookAhead(r) {
  preloadCardSheets(!!localStorage.getItem('jester_reverse_meta_v1'));
  const last = r?.anteBlinds.find((b) => b.boss);
  audio.ahead([audio.getActiveTrackId(), ...(r ? [floorTrack(r.ante), shopTrack(r.ante), ...(last ? bossTracks(last) : []), floorTrack(r.ante + 1)] : [])]);
  const on = r ? [...r.shopMain.map((s) => s.item), r.shopVoucher, ...r.shopPacks, ...(r.activePack?.items || []), ...r.jokers, ...r.consumables] : [];
  preloadCards([...on.map((x) => x?.id), r?.pendingEvent && `ev_${r.pendingEvent.id}`, 'S13', 'back']);
  if (!r) return;
  const bosses = r.anteBlinds.flatMap((b) => [b.boss, b.boss2]).filter(Boolean);
  preloadPortraits([[r.deckId, true], ...bosses.flatMap((x) => [[x.id, false, x.form], [x.id, true, x.form]]), ...bosses.map((x) => [deckUnlockedByBoss(x.id)?.id])]);
}

// ===== TITLE SCREEN =====
function renderTitle() {
  bg.setMode('menu');
  entering = null;
  audio.setMode('title');
  $('title-screen').classList.remove('hidden');
  $('game-screen').classList.add('hidden');
  hideTip();

  // Hero card on title
  const hero = $('title-hero-card');
  hero.innerHTML = '';
  const { el, cv } = makeCardShell(null, 'ed-poly');
  el.style.width = '100%'; el.style.height = '100%'; el.style.pointerEvents = 'none';
  paintJokerCard(cv, JOKER_MAP.joker);
  hero.appendChild(el);

  // Deck picker
  const dp = $('deck-picker');
  dp.innerHTML = '';
  const profile = loadMeta();
  if (!isDeckUnlocked(chosenDeck, profile)) chosenDeck = 'red';
  if (!DECKS.some((d) => d.id === viewDeck)) viewDeck = chosenDeck;
  for (const d of DECKS) {
    const open = isDeckUnlocked(d.id, profile);
    const pc = CHARACTERS[d.id];
    const btn = document.createElement('button');
    btn.className = 'deck-opt' + (d.id === chosenDeck ? ' active' : '') + (open ? '' : ' locked') + (d.id === viewDeck && d.id !== chosenDeck ? ' viewing' : '');
    const cv = document.createElement('canvas');
    cv.className = 'deck-portrait';
    cv.style.borderColor = open ? d.color : '#4a5562';
    paintCharacter(cv, d.id, !open);
    btn.appendChild(cv);
    btn.insertAdjacentHTML('beforeend', `<div class="deck-opt-name">${open ? pc.name : '？？？'}</div><div class="deck-opt-deck" style="color:${open ? d.color : '#7d8a98'}">${open ? d.name : '🔒 未解鎖'}</div>`);
    btn.onclick = () => {
      audio.unlock(); audio.play(open ? 'btn' : 'debuff');
      viewDeck = d.id;
      if (open) chosenDeck = d.id;
      renderTitle();
    };
    dp.appendChild(btn);
  }
  const cur = deckInfo(viewDeck);
  const curPc = CHARACTERS[cur.id];
  const curOpen = isDeckUnlocked(cur.id, profile);
  if (curOpen) {
    $('deck-desc').innerHTML = `<div class="pc-head"><b>${curPc.name}</b><span class="pc-title">${curPc.title}</span></div><div class="pc-bio">${curPc.bio}</div><div class="pc-quote">${curPc.quote}</div><div class="pc-perk"><span class="pc-deck" style="background:${cur.color}">${cur.name}</span>${cur.desc}</div>`;
  } else {
    const SECOND_ACT = '這一關在第二幕，要先登上塔頂再往下走。';
    const ub = cur.unlock.boss ? BOSS_MAP[cur.unlock.boss] : null, guard = ub && guardBefore(cur, profile);
    const how = ub
      ? `🔒 擊敗 <b>${chapterLabel(cur.unlock.ante)}</b> 的 Boss「<b style="color:#ffd0cc">${ub.name}</b>」（${BOSS_LORE[ub.id]?.title || ''}）即可解鎖。${guard ? `先打敗同一關的${guard.name}，下一局起` : '解鎖之前，'}${ub.name}一定會在${chapterLabel(cur.unlock.ante)}登場。${cur.unlock.ante > 8 ? SECOND_ACT : ''}`
      : `🔒 通過 <b>${chapterLabel(cur.unlock.stage)}「${chapterFor(cur.unlock.stage).name}」</b>（擊敗該關的 Boss 盲注）即可解鎖。${cur.unlock.stage > 8 ? SECOND_ACT : ''}`;
    $('deck-desc').innerHTML = `<div class="pc-head"><b>？？？</b><span class="pc-title">尚未加入的搭檔</span></div><div class="pc-lock">${how}</div><div class="pc-perk"><span class="pc-deck" style="background:#4a5562">${cur.name}</span>${cur.desc}</div>`;
  }
  // wrap the text and put the half-body portrait on its left
  const descEl = $('deck-desc');
  const textWrap = document.createElement('div'); textWrap.className = 'pc-text';
  while (descEl.firstChild) textWrap.appendChild(descEl.firstChild);
  const big = document.createElement('canvas'); big.className = 'pc-portrait';
  big.style.borderColor = curOpen ? cur.color : '#4a5562';
  paintCharacter(big, cur.id, !curOpen, 'full');
  if (curOpen) {
    const zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.className = 'portrait-zoom';
    zoom.title = `放大查看${curPc.name}的立繪`;
    zoom.setAttribute('aria-label', zoom.title);
    zoom.onclick = () => showPartnerCard(cur, zoom);
    zoom.appendChild(big);
    descEl.appendChild(zoom);
  } else descEl.appendChild(big);
  descEl.appendChild(textWrap);
  const unlockedCount = DECKS.filter((d) => isDeckUnlocked(d.id, profile)).length;
  $('deck-picker-label').textContent = `選擇搭檔與牌組（已解鎖 ${unlockedCount} / ${DECKS.length}）`;

  const saved = BalatroRun.load();
  const btnCont = $('btn-play-continue');
  if (saved && saved.phase !== 'gameover') {
    btnCont.classList.remove('hidden');
    btnCont.textContent = `↻ 繼續對局（${chapterLabel(saved.ante)}・${chapterFor(saved.ante).name}）`;
  } else {
    btnCont.classList.add('hidden');
  }

  feats.scan();
  $('btn-title-feats').textContent = `🏅 成就 ${feats.done()} / ${feats.total()}`;

  const meta = loadMeta();
  $('title-best').textContent = `通關：${meta.wins || 0} ｜ 第二幕：${meta.trueWins || 0}${meta.skyWins ? ` ｜ 第三幕：${meta.skyWins}` : ''}${meta.starWins ? ` ｜ 第四幕：${meta.starWins}` : ''} ｜ 最遠：${chapterLabel(meta.bestAnte || 1)}「${chapterFor(meta.bestAnte || 1).name}」｜ 最高單手：${fmtNum(meta.bestHand || 0)}`;
  syncMusicBar();
  lookAhead(saved);
}

function syncMusicBar() {
  const tr = audio.getActiveTrackInfo();
  const playing = audio.isBgmPlaying();
  const autoTag = audio.trackOverride === 'auto' ? '' : '（鎖定）';
  $('btn-title-audio').textContent = playing ? `🎵 音樂盒：${tr.name}` : '🔇 音樂盒（靜音）';
  const tog = $('btn-bgm-toggle');
  if (tog) {
    tog.textContent = playing ? '🎵' : '🔇';
    tog.classList.toggle('muted', !playing);
  }
  const nowEl = $('bgm-now');
  if (nowEl) nowEl.textContent = playing ? `${tr.name}${autoTag}` : '音樂已關閉';
}

// Mult keeps its decimals while it is small; the big ones are written like scores.
function fmtMult(n) { return n >= 1e6 ? fmtNum(n) : String(+n.toFixed(2)); }
// A small sum is a row of dollar signs, a big one a figure.
function dollars(n, most = 8) { return n <= most ? '$'.repeat(n) : `$${n}`; }

// ===== RENDER ALL GAME UI =====
function renderAll() {
  if (!run) return;
  $('title-screen').classList.add('hidden');
  $('game-screen').classList.remove('hidden');

  const chapter = chapterFor(run.ante);
  if (run.phase === 'blinds') bg.setPalette(chapter.tint, 0.36);
  else if (run.phase === 'shop' || run.phase === 'pack' || run.phase === 'cashout') bg.setMode('shop');
  else if (run.phase === 'play' && run.currentBlind?.kind === 'boss') bg.setMode('boss');
  else bg.setPalette(chapter.tint, 0.30);
  audio.setMode(sceneTrack());
  syncMusicBar();

  renderSidebar();
  renderTopTrays();
  renderDeckStack();

  $('phase-blinds').classList.toggle('hidden', run.phase !== 'blinds');
  $('phase-play').classList.toggle('hidden', run.phase !== 'play');
  $('phase-cashout').classList.toggle('hidden', run.phase !== 'cashout');
  $('phase-shop').classList.toggle('hidden', run.phase !== 'shop');
  $('phase-pack').classList.toggle('hidden', run.phase !== 'pack');

  if (run.phase === 'blinds') renderBlinds();
  else if (run.phase === 'play') renderPlay();
  else if (run.phase === 'cashout') renderCashout();
  else if (run.phase === 'shop') renderShop();
  else if (run.phase === 'pack') renderPack();
  else if (run.phase === 'victory') openEndModal(true);
  else if (run.phase === 'gameover') openEndModal(false);
  maybeShowChapterStory();
  maybeShowEvent();
  maybeShowUnlocks();
  maybeShowTrine();
  featState();
  lookAhead(run);
}

// A grand trine has just closed: the star chart draws it in and says what it paid.
function maybeShowTrine() {
  if (!run.newTrine || storyOpen) return;
  const { id, won } = run.takeTrine(), t = TRINE_MAP[id];
  run.save();
  feats.put('trines', id);
  audio.play('legend');
  showStory({ kind: 'trine', trine: id, accent: t.color, kicker: '三顆星連起來了！', title: `${t.name}大三角`, lines: [won], btn: '收下' }, renderAll);
}

// A duo in the side panel: one line for each of them, struck out once it has left the table.
function renderDuoRows(b) {
  const box = $('blind-duo');
  box.classList.toggle('hidden', !b);
  box.innerHTML = '';
  if (!b) return;
  for (const x of run.bossesOf(b)) {
    const out = run.isBossTamed(b, x), wk = run.bossWeak(b, x);
    const row = document.createElement('div');
    row.className = 'duo-row' + (out ? ' out' : '') + (run.bossAlone(b, x) ? ' alone' : '');
    row.style.setProperty('--dc', bossInk(x));
    row.innerHTML = `<b>${x.name}</b>${out ? '（離席）' : bareRule(run.bossDesc(b, x))}${!out && run.bossPhaseOn(b, x) ? `<div class="dr-weak lit">${phaseHtml(x) || weakHtml(x)}</div>` : ''}${!out && wk ? `<div class="dr-weak">${weakHtml(x, wk)}</div>` : ''}`;
    row.onclick = () => { if (!busy) showBossCard(x, { rule: bareRule(run.bossDesc(b, x)) }); };
    box.appendChild(row);
  }
}

function renderSidebar() {
  const upcoming = run.anteBlinds[run.blindIdx] || run.anteBlinds[0];
  const b = run.phase === 'blinds' ? upcoming : (run.currentBlind || upcoming);
  const box = $('blind-box');
  const tamed = b.kind === 'boss' && run.isBossTamed(b);
  box.className = `blind-box ${b.kind}${tamed ? ' tamed' : ''}`;
  const duo = b.kind === 'boss' && !!b.boss2;
  box.classList.toggle('duo', duo);
  $('blind-name').textContent = duo ? `雙 Boss：${b.name}` : b.kind === 'boss' ? `Boss：${b.name}` : b.name;
  $('blind-name').style.background = b.kind === 'boss' ? b.boss.color : '';
  const duel = b.kind === 'boss' && run.phase === 'play' && !tamed && (!b.boss.phase2 || run.bossPhase2);
  setBlindChip($('blind-chip-icon'), b, true, duel);
  $('blind-target').textContent = fmtNum(run.phase === 'play' ? run.targetScore : run.blindTarget(b));
  $('blind-reward').textContent = `獎勵 ${dollars(b.reward)}`;
  renderDuoRows(duo ? b : null);
  const bd = $('blind-boss-desc');
  if (b.kind === 'boss' && !duo) { bd.textContent = run.bossDesc(b); bd.classList.remove('hidden'); }
  else bd.classList.add('hidden');
  const bw = $('blind-boss-weak'), wk = b.kind === 'boss' && !duo ? run.bossWeak(b) : null;
  bw.classList.toggle('hidden', !wk);
  if (wk) { bw.innerHTML = weakHtml(b.boss, wk); bw.classList.toggle('lit', !!wk.on); }
  const chipEl = $('blind-chip-icon');
  chipEl.classList.toggle('awakened', wk?.kind === 'phase2' && wk.on && !tamed);
  chipEl.classList.toggle('clickable', b.kind === 'boss');
  chipEl.onclick = duo ? () => { if (!busy) showDuoCard(b); } : b.kind === 'boss' ? () => { if (!busy) showBossCard(b.boss, { duel, rule: bareRule(run.bossDesc(b)) }); } : null;
  const chip2 = $('blind-chip-icon2');
  chip2.classList.toggle('hidden', !duo);
  if (duo) { setBlindChip(chip2, { kind: 'boss', boss: b.boss2 }, true, duel); chip2.onclick = chipEl.onclick; }
  chipEl.classList.toggle('gone', duo && run.isBossTamed(b, b.boss));
  chip2.classList.toggle('gone', duo && run.isBossTamed(b, b.boss2));
  const rule = stageRuleFor(run.ante);
  const st = $('blind-stage');
  st.classList.toggle('hidden', !rule);
  if (rule) {
    st.className = `blind-stage${rule.good ? '' : ' harsh'}`;
    st.innerHTML = `<span class="bs-tag">場地</span><b>${rule.name}</b><span class="bs-desc">${rule.desc}</span>`;
    st.onmouseenter = (e) => showTip(e, `場地規則：${rule.name}`, `${rule.desc}<br/><span style="color:#9fc0db">${chapterLabel(run.ante)}　${chapterFor(run.ante).name}　整關有效</span>`);
    st.onmousemove = moveTip; st.onmouseleave = hideTip;
  }

  $('round-score').textContent = fmtNum(run.roundScore);
  $('stat-hands').textContent = run.phase === 'play' ? run.handsLeft : run.getMaxHands();
  $('stat-discards').textContent = run.phase === 'play' ? run.discardsLeft : run.getMaxDiscards();
  $('stat-money').textContent = `$${run.money}`;
  // 錢伯 hands back change for what was just spent in the shop
  const change = run.takeChange();
  if (change > 0) { audio.play('coin'); spawnPop($('stat-money'), `錢伯找零 +$${change}`, 'pop-gold'); }
  for (const p of run.takeShopPops()) { audio.play('coin'); spawnPop($(p.at === 'cons' ? 'cons-tray' : 'stat-money'), p.text, 'pop-gold'); }
  $('stat-ante').textContent = run.ante;
  $('stat-ante-of').textContent = run.ante > LAST_FLOOR ? '／∞' : `/${[8, 12, 16, 20].find((n) => run.ante <= n)}`;
  $('stat-round').textContent = Math.max(1, run.round);

  if (!busy) {
    const pv = run.phase === 'play' ? run.previewSelected() : null;
    $('hp-total-pop').classList.add('hidden');
    if (pv && pv.hidden) {
      $('hp-name').textContent = '？？？';
      $('hp-lvl').textContent = '';
      $('hp-chips').textContent = '?';
      $('hp-mult').textContent = '?';
      setFire(false);
    } else if (pv) {
      $('hp-name').textContent = pv.name;
      $('hp-lvl').textContent = `Lv.${pv.level}`;
      $('hp-chips').textContent = fmtNum(pv.chips);
      $('hp-mult').textContent = pv.mult >= 1e6 ? fmtNum(pv.mult) : +pv.mult.toFixed(1);
      setFire(pv.chips * pv.mult >= run.targetScore);
    } else {
      $('hp-name').textContent = run.phase === 'play' ? '請選取手牌' : run.phase === 'shop' ? '商店整備中' : '選擇盲注';
      $('hp-lvl').textContent = '';
      $('hp-chips').textContent = '0';
      $('hp-mult').textContent = '0';
      setFire(false);
    }
  }

  // Partner for this run
  const pBox = $('partner-box');
  if (pBox && pBox.dataset.deck !== run.deckId) {
    const deck = deckInfo(run.deckId);
    const pc = CHARACTERS[deck.id];
    pBox.dataset.deck = run.deckId;
    paintCharacter($('partner-portrait'), deck.id, false, 'avatar', true);
    $('partner-portrait').style.borderColor = deck.color;
    $('partner-name').textContent = pc.name;
    $('partner-deck').textContent = deck.name;
    $('partner-deck').style.color = deck.color;
    pBox.onmouseenter = (e) => showTip(e, `${pc.name}・${pc.title}`, `${pc.quote}<br/><b>${deck.name}</b>：${deck.desc}`, '搭檔', deck.color);
    pBox.onmousemove = moveTip;
    pBox.onmouseleave = hideTip;
  }

  // Pending Skip Tags
  const tagsEl = $('active-tags');
  tagsEl.innerHTML = '';
  for (const tid of run.tags) {
    const t = SKIP_TAGS.find((x) => x.id === tid);
    if (!t) continue;
    const p = document.createElement('div');
    p.className = 'tag-pill';
    p.style.background = t.color;
    p.textContent = t.name;
    p.addEventListener('mouseenter', (e) => showTip(e, t.name, t.desc, '跳過標籤', t.color));
    p.addEventListener('mouseleave', hideTip);
    tagsEl.appendChild(p);
  }
  for (const fx of run.encounterEffects()) {
    const p = document.createElement('div');
    p.className = 'tag-pill fx-pill' + (fx.good ? '' : ' harsh');
    p.textContent = fx.name;
    p.addEventListener('mouseenter', (e) => showTip(e, fx.name, fx.desc, '塔內奇遇', fx.good ? '#0e7490' : '#b82921'));
    p.addEventListener('mouseleave', hideTip);
    tagsEl.appendChild(p);
  }
  for (const fx of run.voucherEffects()) {
    const p = document.createElement('div');
    p.className = 'tag-pill voucher-pill' + (fx.off ? ' off' : '');
    p.style.borderColor = VOUCHER_MAP[fx.id].color;
    p.textContent = fx.name;
    p.addEventListener('mouseenter', (e) => showTip(e, VOUCHER_MAP[fx.id].name, fx.desc, '優惠券', VOUCHER_MAP[fx.id].color));
    p.addEventListener('mouseleave', hideTip);
    tagsEl.appendChild(p);
  }
  // Zodiac cards: what they hold ready for the next hand, and how much of the star chart is lit
  for (const fx of run.signEffects()) {
    const p = document.createElement(fx.chart ? 'button' : 'div');
    p.className = 'tag-pill sign-pill' + (fx.hot ? ' hot' : '') + (fx.chart ? ' chart' : '');
    p.textContent = fx.name;
    if (fx.chart) p.onclick = () => { hideTip(); audio.play('btn'); openChartModal(); };
    p.addEventListener('mouseenter', (e) => showTip(e, fx.chart ? '星盤' : fx.name, fx.chart ? `<div class="tr-tip">${trineRows()}</div>` : fx.desc, '星座牌', '#4338ca'));
    p.addEventListener('mouseleave', hideTip);
    tagsEl.appendChild(p);
  }
  // What the partner is up to right now (阿青's extra cards, 錢伯's change…)
  const deck = deckInfo(run.deckId);
  for (const fx of run.partnerEffects()) {
    const p = document.createElement('div');
    p.className = 'tag-pill partner-pill';
    p.style.borderColor = deck.color;
    p.textContent = fx.name;
    p.addEventListener('mouseenter', (e) => showTip(e, fx.name, fx.desc, CHARACTERS[run.deckId]?.name || deck.name, deck.color));
    p.addEventListener('mouseleave', hideTip);
    tagsEl.appendChild(p);
  }
}

function renderTopTrays() {
  const jt = $('joker-tray');
  jt.innerHTML = '';
  $('joker-count').textContent = `${run.jokers.length} / ${run.getMaxJokers()}`;
  if (run.jokers.length === 0) {
    jt.innerHTML = '<div class="tray-empty">小丑牌區（商店購買）</div>';
  } else {
    run.jokers.forEach((jk, idx) => {
      const el = buildJokerEl(jk, { mini: true });
      el.draggable = !busy;
      el.addEventListener('dragstart', () => { dragJokerIdx = idx; });
      el.addEventListener('dragover', (e) => { e.preventDefault(); el.classList.add('drag-over'); });
      el.addEventListener('dragleave', () => el.classList.remove('drag-over'));
      el.addEventListener('drop', (e) => {
        e.preventDefault(); el.classList.remove('drag-over');
        if (dragJokerIdx !== null && dragJokerIdx !== idx) {
          if (run.moveJoker(dragJokerIdx, idx)) audio.play('card');
          else if (run.jokerOrderLocked) { audio.play('debuff'); spawnPop(el, run.bossOn('gears') ? '齒輪咬住了：順序鎖定！' : '琥珀橡實：順序鎖定！', 'pop-mult'); }
          activeTrayUid = null;
          renderTopTrays();
        }
        dragJokerIdx = null;
      });
      el.onclick = (e) => {
        e.stopPropagation();
        if (busy) return;
        audio.play('btn');
        activeTrayUid = activeTrayUid === jk.uid ? null : jk.uid;
        renderTopTrays();
      };
      if (activeTrayUid === jk.uid) {
        const bar = document.createElement('div');
        bar.className = 'card-act-bar';
        const canMove = !(run.jokerOrderLocked && run.phase === 'play');
        if (idx > 0 && canMove) {
          const ml = document.createElement('button'); ml.className = 'card-act-btn cab-move'; ml.textContent = '◀';
          ml.onclick = (e) => { e.stopPropagation(); audio.play('card'); run.moveJoker(idx, idx - 1); renderTopTrays(); };
          bar.appendChild(ml);
        }
        const sell = document.createElement('button'); sell.className = 'card-act-btn cab-sell'; sell.textContent = `賣 $${run.sellValue(jk)}`;
        sell.onclick = (e) => {
          e.stopPropagation(); hideTip();
          const v = run.sellJoker(jk.uid);
          if (!v && run.jokers.some((x) => x.uid === jk.uid)) { audio.play('debuff'); const n = run.takeNote(); if (n) showBanner(n, 2600); return; }
          audio.play('coin'); spawnPop(el, `+$${v}`, 'pop-gold');
          const note = run.takeNote();
          activeTrayUid = null; renderAll();
          if (note) showBanner(note, 2600);
        };
        bar.appendChild(sell);
        if (idx < run.jokers.length - 1 && canMove) {
          const mr = document.createElement('button'); mr.className = 'card-act-btn cab-move'; mr.textContent = '▶';
          mr.onclick = (e) => { e.stopPropagation(); audio.play('card'); run.moveJoker(idx, idx + 1); renderTopTrays(); };
          bar.appendChild(mr);
        }
        el.appendChild(bar);
      }
      jt.appendChild(el);
    });
  }

  const ct = $('cons-tray');
  ct.innerHTML = '';
  $('cons-count').textContent = `${run.consumables.length} / ${run.maxCons}`;
  if (run.consumables.length === 0) {
    ct.innerHTML = '<div class="tray-empty">消耗牌</div>';
  } else {
    run.consumables.forEach((it) => {
      const el = buildConsumableEl(it, { mini: true });
      el.onclick = (e) => {
        e.stopPropagation();
        if (busy) return;
        audio.play('btn');
        activeTrayUid = activeTrayUid === it.uid ? null : it.uid;
        renderTopTrays();
      };
      if (activeTrayUid === it.uid) {
        const bar = document.createElement('div');
        bar.className = 'card-act-bar';
        const use = document.createElement('button'); use.className = 'card-act-btn cab-use'; use.textContent = '使用';
        use.onclick = (e) => {
          e.stopPropagation(); hideTip();
          const res = run.useConsumable(it.uid);
          if (!res.ok) { spawnPop(el, res.reason || '無法使用', 'pop-mult'); return; }
          audio.play(res.outcome === 'gameover' ? 'lose' : consumableSfx(res));
          spawnPop(el, res.msg, 'pop-info');
          const brk = run.takeNote(); if (brk) showBanner(brk, 2800);
          activeTrayUid = null; renderAll();
        };
        const sell = document.createElement('button'); sell.className = 'card-act-btn cab-sell'; sell.textContent = `賣 $${run.sellValue(it)}`;
        sell.onclick = (e) => {
          e.stopPropagation(); hideTip();
          const v = run.sellConsumable(it.uid);
          audio.play('coin'); spawnPop(el, `+$${v}`, 'pop-gold');
          const brk = run.takeNote(); if (brk) showBanner(brk, 2600);
          activeTrayUid = null; renderAll();
        };
        bar.append(use, sell);
        el.appendChild(bar);
      }
      ct.appendChild(el);
    });
  }
  fitTray(jt); fitTray(ct);
}

function renderDeckStack() {
  const deckBtn = $('btn-deck-stack');
  const dInfo = DECKS.find((d) => d.id === run.deckId) || DECKS[0];
  const back = deckBtn.querySelector('.deck-card-back');
  if (back.dataset.color !== dInfo.color) {
    paintCardBack(back, dInfo.color);
    back.dataset.color = dInfo.color;
  }
  const rem = run.phase === 'play' ? run.drawPile.length : run.deck.length;
  $('deck-count-lbl').textContent = `${rem}/${run.deck.length}`;
}

// The Boss column when two are waiting upstairs
function duoColumnHtml(b) {
  const tag = b.boss.special ? '最終 Boss・兩個' : b.boss.finisher ? '終局 Boss・兩件聖物' : '雙 Boss';
  return `<div class="finisher-tag duo-tag">${tag}</div>` + run.bossesOf(b).map((x) => {
    const wk = run.bossWeak(b, x);
    return `<div class="duo-row" style="--dc:${bossInk(x)}"><b>${x.name}</b>${bareRule(run.bossDesc(b, x))}${wk ? `<div class="dr-weak">${weakHtml(x, wk)}</div>` : ''}</div>`;
  }).join('');
}

function renderBlinds() {
  const wrap = $('blind-cards');
  wrap.innerHTML = '';
  const ch = chapterFor(run.ante);
  $('chapter-banner').innerHTML = `<span class="cb-act">${ACT_NAMES[ch.act]}</span><span class="cb-name">${chapterLabel(run.ante)}　${ch.name}</span><span class="cb-en">${ch.en}</span>`;
  const stageRule = stageRuleFor(run.ante);
  if (stageRule) $('chapter-banner').insertAdjacentHTML('beforeend', `<span class="cb-rule${stageRule.good ? '' : ' harsh'}"><b>場地規則【${stageRule.name}】</b>${stageRule.desc}</span>`);
  if (run.floorNews?.ante === run.ante) $('chapter-banner').insertAdjacentHTML('beforeend', `<span class="cb-rule cb-news"><b>優惠券</b>${run.floorNews.lines.join('　｜　')}</span>`);
  if (run.canRecast()) { // 換角通知: up here, where a phone shows it without scrolling down to the Boss
    const line = document.createElement('span'); line.className = 'cb-rule cb-news cb-recast';
    line.innerHTML = `<b>換角通知</b>這一關的 Boss 是【${run.anteBlinds[2].name}】`;
    const rc = document.createElement('button'); rc.className = 'b-btn b-green b-xs recast-btn'; rc.textContent = '免費換掉';
    rc.onclick = () => { audio.unlock(); hideTip(); const msg = run.recastBoss(); if (msg) { audio.play('boss_in'); renderAll(); spawnPop($('chapter-banner'), msg, 'pop-info'); } };
    line.appendChild(rc);
    $('chapter-banner').appendChild(line);
  }
  run.anteBlinds.forEach((b) => {
    const col = document.createElement('div');
    col.className = `blind-col ${b.status}`;
    const hdrCol = b.kind === 'small' ? 'var(--blue)' : b.kind === 'big' ? 'var(--orange)' : (b.boss?.color || 'var(--red)');
    const btnText = b.status === 'current' ? '選擇' : b.status === 'done' ? '已通過' : '待解鎖';
    col.innerHTML = `
      <button class="b-btn ${b.status === 'current' ? 'b-orange' : 'b-grey'} blind-col-btn" ${b.status !== 'current' ? 'disabled' : ''}>${btnText}</button>
      <div class="blind-col-hdr" style="background:${hdrCol}">${b.name}</div>
      <div class="blind-chip-icon blind-chip-lg" style="background:${hdrCol}"></div>
      <div class="blind-col-desc">
        ${b.boss2 ? duoColumnHtml(b) : b.kind === 'boss' ? `${b.boss.special ? '<div class="finisher-tag">最終 Boss</div>' : b.boss.finisher ? '<div class="finisher-tag">終局 Boss</div>' : ''}<div class="boss-role">${BOSS_LORE[b.boss.id]?.title || ''}</div><div style="color:#ffd0cc;font-weight:900;margin-bottom:4px">${run.bossDesc(b).replace(/^(終局|最終) Boss：/, '')}</div>${weakOf(b) ? `<div class="boss-weak">${weakOf(b)}</div>` : ''}${unlockAhead(b) ? '<div class="unlock-tag">擊敗可解鎖新搭檔</div>' : ''}` : ''}
        <div>至少獲得</div>
        <div class="blind-col-score">${fmtNum(run.blindTarget(b))}</div>
        <div class="blind-col-rew">獎勵：${dollars(b.reward)}</div>
      </div>
    `;
    setBlindChip(col.querySelector('.blind-chip-icon'), b);
    if (b.kind === 'boss') {
      // the Boss column shows who is waiting upstairs; tap the portrait for the full card
      const chipEl = col.querySelector('.blind-chip-icon');
      const art = document.createElement('div');
      if (b.boss2) {
        art.className = 'blind-duo-art';
        for (const x of run.bossesOf(b)) { const cv = document.createElement('canvas'); paintBoss(cv, x.id, false, 'avatar', 1, false, x.form); cv.style.borderColor = x.color; cv.title = x.name; art.appendChild(cv); }
        chipEl.replaceWith(art);
        art.onclick = () => showDuoCard(b);
      } else {
      art.className = 'blind-boss-art';
      const cv = document.createElement('canvas');
      paintBoss(cv, b.boss.id, false, 'avatar', 1, false, b.boss.form);
      chipEl.replaceWith(art);
      art.append(cv, chipEl);
      art.onclick = () => showBossCard(b.boss, { rule: bareRule(run.bossDesc(b)) });
      }
      if (b.targetMod && b.targetMod !== 1) col.querySelector('.blind-col-score').insertAdjacentHTML('afterend', `<div class="target-mod${b.targetMod < 1 ? ' eased' : ''}">奇遇影響 ${b.targetMod < 1 ? '−' : '+'}${Math.abs(Math.round((b.targetMod - 1) * 100))}%</div>`);
    } else if (b.targetMod && b.targetMod !== 1) {
      col.querySelector('.blind-col-score').insertAdjacentHTML('afterend', `<div class="target-mod${b.targetMod < 1 ? ' eased' : ''}">奇遇影響 ${b.targetMod < 1 ? '−' : '+'}${Math.abs(Math.round((b.targetMod - 1) * 100))}%</div>`);
    }
    col.querySelector('.blind-col-btn').onclick = () => {
      audio.unlock();
      const go = () => { entering = null; run.selectBlind(); activeTrayUid = null; renderAll(); const n = run.takeNote(); if (n) showBanner(n, 2600); };
      const lore = b.kind === 'boss' ? BOSS_LORE[b.boss.id] : null;
      if (lore && storyOn) { entering = b; audio.setMode(sceneTrack()); syncMusicBar(); }
      const song = lore && TAPES[audio.getActiveTrackId()];
      if (b.boss2 && storyOn) {
        audio.play('boss_in');
        showDuoCard(b, { btn: '應戰', preview: false, song, rule: unlockAhead(b) ? '擊敗可解鎖新搭檔' : null }, go);
      } else if (lore && storyOn) {
        audio.play('boss_in');
        showStory({
          kind: 'boss', boss: b.boss, duel: !b.boss.phase2 && !run.isBossTamed(b),
          kicker: b.boss.special ? '最終 Boss' : b.boss.finisher ? '終局 Boss' : 'Boss 盲注',
          title: b.name, sub: lore.title, quote: bossQuote(lore.intro),
          rule: bareRule(run.bossDesc(b)) + (unlockAhead(b) ? '　｜　擊敗可解鎖新搭檔' : ''), weak: weakOf(b), btn: '應戰', song,
        }, go);
      } else { audio.play('btn'); go(); }
    };
    if (b.kind !== 'boss') {
      const sk = document.createElement('div');
      sk.className = 'skip-box';
      sk.innerHTML = `
        <button class="b-btn b-red b-xs" ${b.status !== 'current' ? 'disabled' : ''}>跳過盲注</button>
        <div class="tag-pill" style="background:${b.tag.color}">${b.tag.name}</div>
        <div class="skip-tag-desc">${b.tag.desc}${run.hasVoucher('staff_door') ? '<br/><b class="staff-note">員工通道：跳過後照樣進商店</b>' : ''}</div>
      `;
      sk.querySelector('button').onclick = () => {
        audio.unlock(); audio.play('coin');
        const msg = run.skipBlind();
        if (msg) spawnPop(sk, msg, 'pop-info');
        renderAll();
      };
      col.appendChild(sk);
    } else {
      const sk = document.createElement('div');
      sk.className = 'skip-box';
      sk.innerHTML = `<div style="font-size:11px;color:#ffb4ae;font-weight:900;padding:12px 0">Boss 盲注無法跳過</div>`;
      col.appendChild(sk);
    }
    wrap.appendChild(col);
  });
}

// ===== Fitting cards into their row =====
// Cards overlap by a fixed amount in CSS, which is sized for the usual hand of 8 and five Jokers.
// With more than that the row used to grow past its box: cards slid off the left edge of the
// screen and under the deck. These helpers tighten the overlap just enough that every card stays
// inside its container, and split a really big hand into two (or three) tiers so each card still
// shows a strip wide enough to tap.
const HAND_EDGE_ROT = 9.1;    // degrees the outermost card of the fan leans (what 8 cards always had)
const HAND_ARC_SPAN = 3.5;    // the fan's arc stops deepening past 8 cards, so edge cards can't sink onto the buttons
const HAND_MIN_STEP = 0.4;    // each card keeps at least this share of its width uncovered before a new tier is added
const HAND_SLACK = 8;         // px a row may run over its box before it is squeezed
const TIGHT_AT = 0.9;         // below this share of the usual spacing, raised cards stop jumping to the front
const HAND_TIER_LAP = [0.42, 0.55, 0.68]; // share of a card's height the tier in front covers (more on short screens)

function layoutHand(container, cards = [...container.querySelectorAll('.g-card')]) {
  const n = cards.length;
  container.style.removeProperty('--fit-m');
  if (!n) { container.classList.remove('multi-row', 'tight'); delete container.dataset.rows; return; }
  const first = cards[0];
  const w = first.offsetWidth, h = first.offsetHeight;
  const avail = container.clientWidth;
  const cs = getComputedStyle(first);
  const defStep = w + (parseFloat(cs.marginLeft) || 0) + (parseFloat(cs.marginRight) || 0);

  // How far apart cards can sit when `count` of them share one row of this width. The usual
  // spacing is kept whenever the row is no more than a few pixels over (the 8-card hand on a
  // phone always was, by design); anything wider is squeezed to exactly fill the row.
  const stepFor = (count) => {
    if (count < 2 || avail <= 0 || w <= 0) return defStep; // a hidden container is laid out when it is shown
    const fit = (avail - w) / (count - 1);
    return defStep <= fit + HAND_SLACK / (count - 1) ? defStep : Math.max(6, fit);
  };

  // Put the cards in `tiers` rows and fan each one. On a phone the arc is flatter, so edge cards
  // don't sink down over the hand count and the play / sort / discard buttons.
  const arcK = phonePortrait() ? 0.5 : 1.4;
  const arrange = (tiers) => {
    const per = Math.ceil(n / tiers);
    const step = stepFor(per);
    if (step < defStep - 0.01) container.style.setProperty('--fit-m', `${((step - w) / 2).toFixed(2)}px`);
    else container.style.removeProperty('--fit-m');
    // Clearly squeezed cards keep their place in the pile when raised, so each one's index stays in view.
    container.classList.toggle('tight', step < defStep * TIGHT_AT);
    const rows = [];
    for (let k = 0; k < n; k += per) rows.push(cards.slice(k, k + per));
    // Only touch the DOM when the split really changes (a resize must not disturb a tap in progress).
    const shape = rows.map((r) => r.length).join(',');
    if (container.dataset.rows !== shape) {
      container.dataset.rows = shape;
      container.textContent = '';
      if (rows.length === 1) container.append(...cards);
      else for (const r of rows) {
        const line = document.createElement('div');
        line.className = 'hand-row';
        line.append(...r);
        container.appendChild(line);
      }
    }
    container.classList.toggle('multi-row', rows.length > 1);
    // Up to 8 cards this is the fan the game always had; beyond that the spread and the arc stop
    // growing instead of tipping the edge cards over and down.
    for (const r of rows) {
      const mid = (r.length - 1) / 2;
      const maxRot = Math.min(2.6 * mid, HAND_EDGE_ROT);
      const maxArc = Math.min(mid, HAND_ARC_SPAN) ** 2 * arcK;
      r.forEach((el, k) => {
        const t = mid > 0 ? (k - mid) / mid : 0;
        el.style.setProperty('--rot', `${(t * maxRot).toFixed(1)}deg`);
        if (el.classList.contains('selected')) el.style.removeProperty('--ty');
        else el.style.setProperty('--ty', `${(t * t * maxArc).toFixed(1)}px`);
      });
    }
  };
  const setLap = (lap) => container.style.setProperty('--tier-lap', `${(-h * lap).toFixed(1)}px`);

  // As many tiers as it takes for every card to keep a tappable strip…
  let tiers = 1;
  while (tiers < 3 && stepFor(Math.ceil(n / tiers)) < w * HAND_MIN_STEP) tiers++;
  arrange(tiers);
  setLap(HAND_TIER_LAP[0]);
  // …but never at the price of pushing the buttons below off the screen: on a short screen the
  // tiers are tucked closer together first, and if that is not enough the hand goes back to
  // fewer tiers with a tighter squeeze.
  const panel = container.closest('.phase-panel');
  const spills = () => !!panel && panel.scrollHeight - panel.clientHeight > 1;
  fit: while (tiers > 1) {
    for (const lap of HAND_TIER_LAP) { setLap(lap); if (!spills()) break fit; }
    arrange(--tiers);
    setLap(HAND_TIER_LAP[0]);
  }
}

// One row of cards in a tray (Jokers, consumables): squeeze them together when there are more
// than the tray is wide enough for, so the last ones don't spill over the tray next door.
function fitTray(container) {
  container.style.removeProperty('--fit-m');
  container.classList.remove('tight');
  const cards = container.querySelectorAll(':scope > .g-card');
  const n = cards.length;
  if (n < 2) return;
  const box = getComputedStyle(container), c0 = getComputedStyle(cards[0]);
  const w = cards[0].offsetWidth;
  const gap = parseFloat(box.columnGap) || 0;
  const defStep = w + gap + (parseFloat(c0.marginLeft) || 0) + (parseFloat(c0.marginRight) || 0);
  const avail = container.clientWidth - (parseFloat(box.paddingLeft) || 0) - (parseFloat(box.paddingRight) || 0);
  if (avail <= 0 || w <= 0) return;
  const step = Math.max(6, (avail - w) / (n - 1));
  if (step < defStep - 0.01) container.style.setProperty('--fit-m', `${((step - w - gap) / 2).toFixed(2)}px`);
  container.classList.toggle('tight', step < defStep * TIGHT_AT);
}

// The room for cards changes with the window (rotating the phone, resizing the browser).
function refitCards() {
  if (!run) return;
  for (const id of ['hand-area', 'pack-hand']) { const el = $(id); if (el && el.clientWidth > 0) layoutHand(el); }
  for (const id of ['joker-tray', 'cons-tray']) { const el = $(id); if (el) fitTray(el); }
}
let refitTimer = null;
window.addEventListener('resize', () => { clearTimeout(refitTimer); refitTimer = setTimeout(refitCards, 80); });

function renderHandInto(container, cards, onToggle) {
  container.innerHTML = '';
  delete container.dataset.rows;
  const els = cards.map((c) => {
    const el = buildPlayingCardEl(c);
    if (run.selectedUids.includes(c.uid)) el.classList.add('selected');
    el.onclick = () => {
      if (busy) return;
      audio.unlock();
      onToggle(c, el);
    };
    container.appendChild(el); // in the document first, so layoutHand can measure it
    return el;
  });
  layoutHand(container, els);
}

function renderPlay() {
  const pa = $('played-area');
  if (!busy) {
    pa.innerHTML = '';
  }
  renderHandInto($('hand-area'), run.hand, (c, el) => {
    const res = run.toggleSelect(c.uid);
    if (res === null) {
      if (run.forcedUid === c.uid) { audio.play('debuff'); spawnPop(el, '強制選取！', 'pop-mult'); }
      else if (run.isStuck(c.uid)) { audio.play('debuff'); spawnPop(el, '被蛛網黏住了！', 'pop-mult'); }
      return;
    }
    audio.play(res ? 'select' : 'deselect');
    activeTrayUid = null;
    renderPlay();
    renderSidebar();
  });
  $('hand-count').textContent = `${run.hand.length} / ${run.getHandSize()}`;
  $('btn-play-hand').disabled = busy || !run.canPlay();
  $('btn-discard').disabled = busy || !run.canDiscard();
  $('btn-sort-rank').disabled = busy;
  $('btn-sort-suit').disabled = busy;
  if (run.hurl && !busy) for (const c of run.carried()) findCardEl(c.uid)?.classList.add('going'); // the stones 磐爺 will throw in
  renderSkill();
}

// ===== WHAT THE PARTNER DOES WHEN YOU TAP THEM =====
// The button sits above the left end of the hand, out of the way while a hand is being scored.
function renderSkill() {
  const now = busy ? null : run.skillNow(), b = $('btn-skill');
  b.classList.toggle('hidden', !now);
  if (!now) return;
  const deck = deckInfo(run.deckId), who = CHARACTERS[deck.id].name;
  if (b.dataset.deck !== deck.id) {
    b.dataset.deck = deck.id;
    b.style.setProperty('--sc', deck.color);
    paintCharacter($('skill-face'), deck.id);
    b.onmouseenter = (e) => showTip(e, `${who}・${SKILLS[deck.skill].name}`, deck.desc, '搭檔技', deck.color);
    b.onmousemove = moveTip;
    b.onmouseleave = hideTip;
  }
  const state = now.id === 'surge' ? (now.left ? `${now.left} 格　×${run.surgeX(now.left)}` : '沒有電')
    : now.id === 'drive' ? `$${now.left} 換 ${now.next.icon} ${now.next.name}`
    : now.id === 'hurl' ? (run.skillUsed ? '丟過了' : now.on ? `多丟 ${now.left} 顆` : now.left ? `扛著 ${now.left} 顆` : '沒有石頭')
    : now.id === 'fetch' ? (run.skillUsed ? '叼過了' : `剩 ${now.left} 條命`)
    : run.skillUsed ? '用過了' : now.id === 'fuse' ? (now.left ? `火柴 ${now.left} 根` : '火柴用完') : now.ready ? '就這張' : '先選 1 張牌';
  $('skill-name').textContent = now.on ? SKILLS[now.id].on : now.name;
  $('skill-state').textContent = state;
  b.classList.toggle('ready', now.ready);
  b.classList.toggle('on', now.on);
  b.setAttribute('aria-pressed', now.on);
}
const SKILL_SOUND = { mirror: 'tarot', fuse: 'xmult', drive: 'sign', surge: 'planet', hurl: 'card', fetch: 'spectral' };
function askPartner() {
  if (!run || busy) return;
  const now = run.skillNow();
  if (!now) return;
  audio.unlock(); hideTip();
  if (!now.ready) { audio.play('debuff'); spawnPop($('btn-skill'), now.why, 'pop-mult'); return; }
  if (now.need === 'pile') { audio.play('btn'); openFetchModal(); return; }
  skillDone(run.useSkill(), now.id);
}
function skillDone(res, id) {
  if (!res) return;
  audio.play(SKILL_SOUND[id]);
  if (res.won) { // the waning moon took the last bite out of the target
    featWin();
    audio.play('win');
    showBanner([res.text, ...(res.won.notes || [])].join(' ｜ '), 3000);
    return renderAll();
  }
  renderPlay();
  renderSidebar();
  const el = res.uid ? findCardEl(res.uid) : $('btn-skill');
  if (el && res.uid) { el.classList.add('skill-hit'); setTimeout(() => el.classList.remove('skill-hit'), 700); }
  spawnPop(el, res.text, 'pop-xmult');
}
// 小九: which card of the discard pile shall the cat bring back?
function openFetchModal() {
  openModal(`叼哪一張回來？（剩 ${run.lives} 條命）`, (body) => {
    const p = document.createElement('div'); p.className = 'ch-foot'; p.style.margin = '0 0 8px';
    p.textContent = '每回合叼 1 張，花 1 條命。剩 3 條以上，出牌用完時還能押上全部，換最後一手。';
    const row = document.createElement('div'); row.className = 'fetch-row';
    for (const c of [...run.fetchable()].sort((a, b) => (a.enh === 'stone') - (b.enh === 'stone') || b.rank - a.rank || 'SHCD'.indexOf(a.suit) - 'SHCD'.indexOf(b.suit))) {
      const el = buildPlayingCardEl(c);
      el.onclick = () => { closeModal(); skillDone(run.useSkill(c.uid), 'fetch'); };
      row.appendChild(el);
    }
    body.append(p, row);
  });
}

// ===== ANIMATED ASYNC SCORING =====
async function handlePlayHand() {
  if (busy || !run.canPlay()) return;
  audio.unlock();
  hideTip();
  activeTrayUid = null;
  const plan = run.playSelected();
  if (!plan) return;

  busy = true;
  audio.resetPitch();
  audio.play('card');

  // Render played cards in center area & remaining hand below
  const pa = $('played-area');
  pa.innerHTML = '';
  // A card this hand turns to stone or cracks open is laid down as it was; it changes when its moment comes.
  pa.classList.toggle('many', run.played.length > 5);
  const looksBefore = plan.looksBefore || {};
  run.played.forEach((c) => {
    const el = buildPlayingCardEl(looksBefore[c.uid] ? { ...c, ...looksBefore[c.uid] } : c);
    if (!plan.evalResult.scoringIds.has(c.uid)) el.classList.add('non-scoring');
    pa.appendChild(el);
  });
  renderPlay();
  renderTopTrays();
  renderSidebar();

  $('hp-name').textContent = plan.evalResult.info.name;
  $('hp-lvl').textContent = `Lv.${run.handLevels[plan.evalResult.id]}`;
  $('hp-chips').textContent = fmtNum(plan.startChips);
  $('hp-mult').textContent = fmtMult(plan.startMult);
  setFire(plan.startChips * plan.startMult >= run.targetScore);

  const prevRoundScore = run.roundScore - plan.handTotal;
  $('round-score').textContent = fmtNum(prevRoundScore);

  await sleep(280);

  const bump = (id) => {
    const b = $(id);
    b.classList.remove('bump');
    void b.offsetWidth;
    b.classList.add('bump');
    setTimeout(() => b.classList.remove('bump'), 120);
  };

  for (const ev of plan.events) {
    const el = ev.uid ? findCardEl(ev.uid) : null;
    if (ev.kind === 'banner') {
      audio.play('debuff');
      showBanner(ev.text, 2200);
    } else if (ev.kind === 'shatter') {
      audio.play('shatter');
      if (el) { el.classList.add('shattering'); spawnPop(el, ev.text, 'pop-mult'); }
    } else if (ev.kind === 'card_change') {
      // Fossil / Geode: swap in the card as it looks now
      const card = run.played.find((c) => c.uid === ev.uid);
      let now = el;
      if (el && card) {
        now = buildPlayingCardEl(card);
        if (el.classList.contains('non-scoring')) now.classList.add('non-scoring');
        el.replaceWith(now);
        now.classList.add('scoring-hit');
        setTimeout(() => now.classList.remove('scoring-hit'), 220);
      }
      audio.play(card && card.enh === 'stone' && !card.ed ? 'card' : 'retrigger');
      spawnPop(now, ev.text, 'pop-info');
    } else {
      if (el) {
        el.classList.remove('scoring-hit');
        void el.offsetWidth;
        el.classList.add('scoring-hit');
        setTimeout(() => el.classList.remove('scoring-hit'), 220);
      }
      if (ev.kind === 'chip') { audio.play('chip'); spawnPop(el, ev.text, 'pop-chip'); bump('chips-box'); }
      else if (ev.kind === 'mult') { audio.play('mult'); spawnPop(el, ev.text, 'pop-mult'); bump('mult-box'); }
      else if (ev.kind === 'xmult') { audio.play('xmult'); spawnPop(el, ev.text, 'pop-xmult'); bump('mult-box'); }
      else if (ev.kind === 'gold') { audio.play('coin'); spawnPop(el, ev.text, 'pop-gold'); $('stat-money').textContent = `$${run.money}`; }
      else if (ev.kind === 'retrigger') { audio.play('retrigger'); spawnPop(el, ev.text, 'pop-info'); }
      else if (ev.kind === 'debuff') { audio.play('debuff'); spawnPop(el, ev.text, 'pop-mult'); }
      else if (ev.kind === 'joker_info') { audio.play('btn'); spawnPop(el, ev.text, 'pop-info'); }
    }
    if (ev.kind === 'debuff' || ev.kind === 'banner') $('stat-money').textContent = `$${run.money}`;
    if (typeof ev.chips === 'number') $('hp-chips').textContent = fmtNum(ev.chips);
    if (typeof ev.mult === 'number') $('hp-mult').textContent = fmtMult(ev.mult);
    if (typeof ev.chips === 'number' && typeof ev.mult === 'number' && ev.chips * ev.mult >= run.targetScore) setFire(true);
    await sleep(ev.kind === 'xmult' ? 310 : 215);
  }

  // Show hand total & roll round score
  audio.play('score_total');
  const tp = $('hp-total-pop');
  tp.textContent = `+${fmtNum(plan.handTotal)}`;
  tp.classList.remove('hidden');
  $('round-score').textContent = fmtNum(run.roundScore);
  await sleep(580);

  busy = false;
  feats.put('hands', plan.evalResult.id);
  feats.fire('hand', { run, plan });
  const res = run.finishPlayStep();
  if (res.outcome === 'win') featWin();
  else if (res.outcome === 'gameover') feats.fire('over', { run });
  if (res.outcome === 'win') {
    audio.play('win');
    if (res.notes?.length) showBanner(res.notes.join(' ｜ '), 3000);
  } else if (res.outcome === 'gameover') {
    audio.play('lose');
  } else if (res.notes?.length) {
    audio.play('debuff');
    showBanner(res.notes.join(' ｜ '), 2600);
  }
  renderAll();
}

function renderCashout() {
  const co = run.cashout;
  if (!co) return;
  $('btn-cashout').textContent = `領取：$${co.total}`;
  const rows = $('cashout-rows');
  rows.innerHTML = '';
  const beaten = run.currentBlind;
  for (const x of run.bossesOf(beaten)) {
    const lore = BOSS_LORE[x.id];
    if (!lore) continue;
    const q = document.createElement('div');
    q.className = 'co-quote';
    q.innerHTML = `<span class="co-quote-text">${bossQuote(lore.defeat)}</span><span class="co-quote-who">— ${x.name}・${lore.title}</span>`;
    rows.appendChild(q);
  }
  for (const r of co.rows) {
    const d = document.createElement('div');
    d.className = 'co-row';
    const signs = dollars(r.amount, 10);
    d.innerHTML = `<span>${r.label}</span><span class="co-dollars">${signs}</span>`;
    rows.appendChild(d);
  }
  if (co.notes?.length) {
    const n = document.createElement('div');
    n.style.cssText = 'font-size:12px;color:#ffe878;text-align:center;margin-top:4px;font-weight:700';
    n.textContent = co.notes.join(' ｜ ');
    rows.appendChild(n);
  }
}

// ===== Test shop (?test=jokers): pick any Joker for free =====
// Sandbox only: run.testMode blocks save()/meta writes, so the real save and
// profile are never touched. Duplicates allowed; editions selectable.
let testJokerQuery = '';
let testJokerRarity = 'all';
let testJokerBuild = 'all';
let testJokerEdition = '';

function renderTestJokerPicker() {
  document.querySelector('.test-joker-picker')?.remove();
  if (!run?.testMode) return;
  const shell = document.querySelector('.shop-shell');
  if (!shell) return;
  document.querySelector('.shop-sign').textContent = '🧪 測試商店 TEST SHOP';
  document.querySelector('.shop-sign-sub').textContent = '自選小丑牌・免費加入・可重複・不覆蓋正式存檔';

  const wrap = document.createElement('section');
  wrap.className = 'test-joker-picker';
  wrap.innerHTML = `
    <div class="test-joker-head">
      <b>自選小丑牌</b>
      <span class="test-joker-count"></span>
      <button type="button" class="test-joker-clear">清空小丑</button>
      <button type="button" class="test-joker-money">金錢補滿 $999</button>
      <button type="button" class="test-joker-next">選好了，下一關 ▶</button>
    </div>
    <div class="test-joker-controls">
      <input class="test-joker-search" type="search" placeholder="搜尋名稱／效果…" aria-label="搜尋小丑牌" />
      <select class="test-joker-build" aria-label="流派篩選"></select>
      <select class="test-joker-edition" aria-label="版本">
        <option value="">一般版</option>
        <option value="foil">閃卡 +50 籌碼</option>
        <option value="holo">全息 +10 倍率</option>
        <option value="poly">多彩 ×1.5 倍率</option>
        <option value="neg">負片 欄位 +1</option>
      </select>
    </div>
    <div class="test-joker-rarities"></div>
    <div class="test-joker-grid"></div>`;
  // Picker first (right under the sign): on a short landscape phone the
  // normal shop rows would otherwise push it below the fold.
  shell.querySelector('.shop-sign-row').after(wrap);

  const countEl = wrap.querySelector('.test-joker-count');
  const grid = wrap.querySelector('.test-joker-grid');
  const search = wrap.querySelector('.test-joker-search');
  const buildSel = wrap.querySelector('.test-joker-build');
  const editionSel = wrap.querySelector('.test-joker-edition');
  search.value = testJokerQuery;
  editionSel.value = testJokerEdition;
  buildSel.innerHTML = '<option value="all">全部流派</option>' +
    BUILDS.map((b) => `<option value="${b.id}">${b.name}</option>`).join('');
  buildSel.value = testJokerBuild;

  const ownedCount = (id) => run.jokers.filter((j) => j.id === id).length;
  const refreshButtons = () => {
    countEl.textContent = `已選 ${run.jokers.length} / ${run.getMaxJokers()}（共 ${JOKERS.length} 張可選）`;
    const full = run.jokers.length >= run.getMaxJokers();
    grid.querySelectorAll('.test-joker-add').forEach((btn) => {
      const n = ownedCount(btn.dataset.jokerId);
      btn.textContent = n ? `再加入 ×${n}` : '免費加入';
      btn.disabled = full && testJokerEdition !== 'neg';
      btn.title = btn.disabled ? '小丑欄位已滿：賣掉一張、清空，或改選負片版' : '';
    });
  };

  const buildGrid = () => {
    const q = testJokerQuery.trim().toLowerCase();
    grid.innerHTML = '';
    let shown = 0;
    for (const def of JOKERS) {
      if (testJokerRarity !== 'all' && def.rarity !== testJokerRarity) continue;
      if (testJokerBuild !== 'all' && !(JOKER_BUILDS[def.id] || []).includes(testJokerBuild)) continue;
      const desc = def.desc({ state: { ...(def.init || {}) } }, run);
      if (q && !`${def.name} ${def.id} ${stripTags(desc)}`.toLowerCase().includes(q)) continue;
      shown++;
      const item = document.createElement('div');
      item.className = 'test-joker-item';
      const card = buildJokerEl(
        { uid: `test-${def.id}`, kind: 'joker', id: def.id, ed: testJokerEdition || null, state: { ...(def.init || {}) } },
        { mini: true },
      );
      const ri = RARITY_INFO[def.rarity];
      const info = document.createElement('div');
      info.className = 'test-joker-info';
      info.innerHTML = `<b>${def.name}</b>
        <span class="tt-badge" style="background:${ri.color};margin:0">${ri.name} · $${def.cost}</span>
        <div class="coll-desc">${desc}</div>${buildPills(def.id) ? `<div class="coll-builds">${buildPills(def.id)}</div>` : ''}`;
      const add = document.createElement('button');
      add.type = 'button';
      add.className = 'test-joker-add';
      add.dataset.jokerId = def.id;
      add.onclick = (e) => {
        e.stopPropagation(); hideTip();
        const res = run.addTestJoker(def.id, testJokerEdition || null);
        if (!res.ok) { audio.play('debuff'); spawnPop(item, res.reason || '無法加入', 'pop-mult'); return; }
        audio.play('buy');
        spawnPop(item, `已加入【${def.name}】`, 'pop-gold');
        renderTopTrays(); renderSidebar(); refreshButtons();
      };
      item.append(card, info, add);
      grid.appendChild(item);
    }
    if (!shown) grid.innerHTML = '<div class="test-joker-empty">沒有符合的小丑牌，換個關鍵字試試。</div>';
    refreshButtons();
  };

  const rarityBar = wrap.querySelector('.test-joker-rarities');
  for (const [id, name] of [['all', '全部'], ...Object.entries(RARITY_INFO).map(([k, v]) => [k, v.name])]) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'test-joker-rarity' + (testJokerRarity === id ? ' on' : '');
    btn.textContent = name;
    btn.onclick = () => {
      testJokerRarity = id;
      rarityBar.querySelectorAll('.test-joker-rarity').forEach((b) => b.classList.toggle('on', b === btn));
      buildGrid();
    };
    rarityBar.appendChild(btn);
  }
  search.addEventListener('input', () => { testJokerQuery = search.value; buildGrid(); });
  buildSel.addEventListener('change', () => { testJokerBuild = buildSel.value; buildGrid(); });
  editionSel.addEventListener('change', () => { testJokerEdition = editionSel.value; buildGrid(); });
  wrap.querySelector('.test-joker-clear').onclick = () => {
    run.clearTestJokers(); activeTrayUid = null;
    audio.play('card'); renderTopTrays(); renderSidebar(); refreshButtons();
  };
  wrap.querySelector('.test-joker-next').onclick = () => $('btn-next-round').click();
  wrap.querySelector('.test-joker-money').onclick = () => {
    run.money = 999; audio.play('coin'); renderSidebar(); renderShop();
  };
  buildGrid();
}

// Legendary Jokers already announced on a shop shelf (by uid), so re-rendering the shop does not ring the bell again.
const legendSeenUids = new Set();
function renderShop() {
  const rerollPrice = run.rerollPrice();
  $('reroll-cost').textContent = rerollPrice === 0 ? '免費' : `$${rerollPrice}`;
  $('btn-reroll').disabled = rerollPrice > 0 && run.money < rerollPrice;
  document.querySelector('.shop-sub-lbl').textContent = `ANTE ${run.ante} 優惠券`;

  const mt = $('shop-main-tray');
  mt.innerHTML = '';
  run.shopMain.forEach((slot, idx) => {
    if (slot.bought) {
      const emp = document.createElement('div');
      emp.className = 'tray-empty'; emp.style.width = '88px'; emp.style.textAlign = 'center'; emp.textContent = '已售出';
      mt.appendChild(emp);
      return;
    }
    const it = slot.item;
    const el = it.kind === 'joker' ? buildJokerEl(it) : buildConsumableEl(it);
    if (it.kind === 'joker' && buildMates(it.id, it.uid) > 0) {
      const fit = document.createElement('div'); fit.className = 'fit-tag'; fit.textContent = '同流派';
      el.appendChild(fit);
    }
    const legend = it.kind === 'joker' && JOKER_MAP[it.id].rarity === 'legendary';
    if (legend) {
      el.classList.add('legend-shelf');
      const tag = document.createElement('div'); tag.className = 'legend-tag'; tag.textContent = '傳說';
      el.appendChild(tag);
      if (!legendSeenUids.has(it.uid)) {
        legendSeenUids.add(it.uid);
        setTimeout(() => { if (el.isConnected) { audio.play('legend'); spawnPop(el, '傳說小丑牌！', 'pop-gold'); } }, 250);
      }
    }
    const can = run.money >= slot.price;
    const pt = document.createElement('div');
    pt.className = 'price-tag' + (can ? '' : ' cant');
    pt.textContent = `$${slot.price}`;
    el.appendChild(pt);

    const bar = document.createElement('div');
    bar.className = 'card-act-bar';
    const buy = document.createElement('button');
    buy.className = 'card-act-btn cab-buy'; buy.textContent = '購買'; buy.disabled = !can;
    buy.onclick = (e) => {
      e.stopPropagation(); hideTip();
      const res = run.buyShopMain(idx, false);
      if (!res.ok) { spawnPop(el, res.reason || '無法購買', 'pop-mult'); return; }
      audio.play('buy'); spawnPop(el, '已購買！', 'pop-gold');
      renderAll();
    };
    bar.appendChild(buy);
    if (run.canUseNow(it)) {
      const bu = document.createElement('button');
      bu.className = 'card-act-btn cab-use'; bu.textContent = '買並用'; bu.disabled = !can;
      bu.onclick = (e) => {
        e.stopPropagation(); hideTip();
        const res = run.buyShopMain(idx, true);
        if (!res.ok) { spawnPop(el, res.reason || '無法購買', 'pop-mult'); return; }
        audio.play(consumableSfx(res));
        spawnPop(el, res.msg || '已使用！', 'pop-info');
        renderAll();
      };
      bar.appendChild(bu);
    }
    el.appendChild(bar);
    mt.appendChild(el);
  });

  // Voucher
  const vs = $('shop-voucher-slot');
  vs.innerHTML = '';
  if (run.shopVoucher && !run.shopVoucher.bought) {
    const def = VOUCHER_MAP[run.shopVoucher.id];
    const price = run.priceOf(def.cost, false);
    const can = run.money >= price;
    const { el, cv } = makeCardShell(null);
    paintVoucherCard(cv, def);
    el.addEventListener('mouseenter', (e) => showTip(e, def.name, def.desc, '永久優惠券', def.color));
    const pt = document.createElement('div'); pt.className = 'price-tag' + (can ? '' : ' cant'); pt.textContent = `$${price}`;
    el.appendChild(pt);
    const bar = document.createElement('div'); bar.className = 'card-act-bar';
    const buy = document.createElement('button'); buy.className = 'card-act-btn cab-buy'; buy.textContent = '兌換'; buy.disabled = !can;
    buy.onclick = (e) => {
      e.stopPropagation(); hideTip();
      const res = run.buyVoucher();
      if (res.ok) { audio.play('planet'); spawnPop(el, res.msg, 'pop-gold'); renderAll(); }
    };
    bar.appendChild(buy); el.appendChild(bar); vs.appendChild(el);
  } else {
    vs.innerHTML = '<div class="tray-empty">本底注已兌換</div>';
  }

  // Booster packs
  const ptWrap = $('shop-packs-tray');
  ptWrap.innerHTML = '';
  run.shopPacks.forEach((sp, idx) => {
    if (sp.bought) {
      const emp = document.createElement('div'); emp.className = 'tray-empty'; emp.style.width = '88px'; emp.style.textAlign = 'center'; emp.textContent = '已開啟';
      ptWrap.appendChild(emp); return;
    }
    const def = run.packDef(sp.id);
    const can = run.money >= sp.price;
    const { el, cv } = makeCardShell(sp.uid);
    paintPackCard(cv, def);
    el.addEventListener('mouseenter', (e) => showTip(e, def.name, def.desc, '補充包', def.color));
    const pt = document.createElement('div'); pt.className = 'price-tag' + (can ? '' : ' cant') + (sp.price === 0 ? ' free' : ''); pt.textContent = sp.price === 0 ? '免費' : `$${sp.price}`;
    el.appendChild(pt);
    const bar = document.createElement('div'); bar.className = 'card-act-bar';
    const buy = document.createElement('button'); buy.className = 'card-act-btn cab-buy'; buy.textContent = '開啟'; buy.disabled = !can;
    buy.onclick = (e) => {
      e.stopPropagation(); hideTip();
      if (run.buyPack(idx)) { audio.play(def.kind === 'spectral' || def.kind === 'sign' ? def.kind : 'tarot'); renderAll(); }
    };
    bar.appendChild(buy); el.appendChild(bar); ptWrap.appendChild(el);
  });
  renderTestJokerPicker();
}

function renderPack() {
  const pk = run.activePack;
  if (!pk) return;
  $('pack-title').textContent = pk.def.name;
  $('pack-sub').textContent = `請挑選 1 張（剩餘可選 ${pk.left} 次）`;
  const wrap = $('pack-cards');
  wrap.innerHTML = '';
  pk.items.forEach((it, idx) => {
    const el = it.kind === 'joker' ? buildJokerEl(it)
      : it.kind === 'card' ? buildPlayingCardEl(it)
      : buildConsumableEl(it);
    const bar = document.createElement('div'); bar.className = 'card-act-bar';
    const btn = document.createElement('button'); btn.className = 'card-act-btn cab-use';
    btn.textContent = it.kind === 'joker' || it.kind === 'card' ? '選擇' : '使用';
    btn.onclick = (e) => {
      e.stopPropagation(); hideTip();
      const res = run.pickFromPack(idx);
      if (!res.ok) { spawnPop(el, res.reason || '無法選擇', 'pop-mult'); return; }
      audio.play(consumableSfx(res));
      spawnPop(el, res.msg, 'pop-info');
      renderAll();
    };
    bar.appendChild(btn); el.appendChild(bar); wrap.appendChild(el);
  });

  const hw = $('pack-hand-wrap');
  if (pk.def.kind === 'tarot' || pk.def.kind === 'spectral' || pk.def.kind === 'sign') {
    hw.classList.remove('hidden');
    renderHandInto($('pack-hand'), pk.hand, (c) => {
      const res = run.toggleSelect(c.uid);
      if (res !== null) { audio.play(res ? 'select' : 'deselect'); renderPack(); }
    });
  } else {
    hw.classList.add('hidden');
  }
}

// ===== MODALS =====
function openModal(title, buildFn, closable = true) {
  hideTip();
  stopListening();
  $('modal-title').textContent = title;
  $('modal-close').classList.toggle('hidden', !closable);
  const body = $('modal-body');
  body.innerHTML = '';
  buildFn(body);
  $('modal-backdrop').classList.remove('hidden');
}
function closeModal() { $('modal-backdrop').classList.add('hidden'); stopListening(); }
function stopListening() {
  if (!audio.guest) return;
  audio.listen(null);
  syncMusicBar();
}

function openRunInfo() {
  openModal('牌型倍率表與本局資訊', (body) => {
    const tbl = document.createElement('div'); tbl.className = 'hand-table';
    for (const id of HAND_ORDER) {
      const h = HANDS[id];
      if (h.secret && (!run || run.handPlayed[id] === 0)) continue;
      const st = run ? run.getHandStats(id) : { level: 1, chips: h.chips, mult: h.mult };
      const cnt = run ? run.handPlayed[id] : 0;
      const row = document.createElement('div'); row.className = 'ht-row';
      row.innerHTML = `
        <span class="ht-lv">Lv.${st.level}</span>
        <span class="ht-name">${h.name}</span>
        <span class="ht-math"><span class="ht-c">${st.chips}</span><span>×</span><span class="ht-m">${st.mult}</span></span>
        <span class="ht-played">#${cnt} 次</span>
      `;
      tbl.appendChild(row);
    }
    body.appendChild(tbl);
    if (run && run.signsUsed.length) {
      const r = document.createElement('div'); r.className = 'voucher-list';
      r.innerHTML = `<div class="vl-title">星盤（點亮 ${run.signsUsed.length} / ${SIGNS.length} 個星座）</div>${chartHtml()}`;
      body.appendChild(r);
    }
    if (run && run.gifts?.length) {
      const g = document.createElement('div'); g.className = 'voucher-list';
      g.innerHTML = `<div class="vl-title">帶上來的東西</div>${run.gifts.map((id) => `<div class="gift-row"><b>${GIFT_MAP[id].name}</b><span>${GIFT_MAP[id].desc}</span></div>`).join('')}`;
      body.appendChild(g);
    }
    if (run && run.vouchers.length > 0) {
      const v = document.createElement('div'); v.className = 'voucher-list';
      v.innerHTML = `<div class="vl-title">已啟用的優惠券（${run.vouchers.length}）</div>`;
      for (const id of run.vouchers) {
        const def = VOUCHER_MAP[id]; if (!def) continue;
        const row = document.createElement('div'); row.className = 'vl-row'; row.style.setProperty('--vc', def.color);
        const { el, cv } = makeCardShell(null, 'mini'); paintVoucherCard(cv, def);
        row.appendChild(el);
        const st = run.voucherEffects().find((x) => x.id === id);
        const extra = id === 'blank' && !run.blankLeft ? '<br/><span class="vl-state">已經浮出字：小丑牌欄位 +1 格</span>' : st ? `<br/><span class="vl-state">${st.name}</span>` : '';
        row.insertAdjacentHTML('beforeend', `<div class="vl-text"><b>${def.name}</b><div>${def.desc}${extra}</div></div>`);
        v.appendChild(row);
      }
      body.appendChild(v);
    }
  });
}

function openDeckModal() {
  if (!run) return;
  openModal(`剩餘牌組檢視（${run.phase === 'play' ? `${run.drawPile.length} / ` : ''}${run.deck.length} 張）`, (body) => {
    const drawIds = new Set(run.phase === 'play' ? run.drawPile.map((c) => c.uid) : run.deck.map((c) => c.uid));
    const mat = document.createElement('div'); mat.className = 'deck-matrix';
    for (const s of SUITS) {
      const cards = run.deck.filter((c) => c.suit === s).sort((a, b) => b.rank - a.rank);
      const row = document.createElement('div'); row.className = 'dm-suit-row';
      const si = SUIT_INFO[s];
      row.innerHTML = `<span class="dm-suit-lbl" style="color:${si.color}">${si.symbol}</span>`;
      for (const c of cards) {
        const pip = document.createElement('span');
        pip.className = 'dm-pip' + (drawIds.has(c.uid) ? '' : ' used');
        pip.style.color = si.color;
        pip.textContent = c.enh === 'stone' ? '石' : RANK_LABEL[c.rank] + (!c.enh ? '' : { bomb: '●', battery: `⚡${c.charge || ''}`, twin: '²', spirit: '✝' }[c.enh] || '★');
        row.appendChild(pip);
      }
      mat.appendChild(row);
    }
    body.appendChild(mat);
  });
}

const SHELVES = ['voucher', 'sign', 'kind']; // pages of the collection that are not Jokers
function openCollectionModal(startBuild = 'all') {
  openModal(`小丑牌圖鑑（共 ${JOKERS.length} 張）`, (body) => {
    const bar = document.createElement('div'); bar.className = 'build-filter';
    const grid = document.createElement('div'); grid.className = 'coll-grid';
    const apply = (id) => {
      bar.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.build === id));
      let shown = 0;
      grid.querySelectorAll('.coll-item').forEach((it) => { const v = SHELVES.includes(it.dataset.builds); const ok = id === 'all' ? !v : it.dataset.builds.split(',').includes(id); it.classList.toggle('hidden', !ok); if (ok) shown++; });
      count.innerHTML = id === 'voucher' ? `優惠券：${shown} 張 — 每一關的商店會出 1 張，買下後整局有效。` : id === 'sign' ? `星座牌：${shown} 種 — 用掉就點亮星盤上的一格；同一象的三個星座連成大三角，就拿一份永久獎勵（每象每局一次）。${chartHtml()}` : id === 'kind' ? `牌種：撲克牌可以帶 1 種增強、1 種版本和 1 個蠟封，三樣可以疊在同一張牌上。` : id === 'all' ? `全部 ${shown} 張` : `${BUILD_MAP[id].name}：${shown} 張 — ${BUILD_MAP[id].how}`;
    };
    for (const b of [{ id: 'all', name: '全部', color: '#475569' }, ...BUILDS, { id: 'kind', name: '🂠 牌種', color: '#38bdf8' }, { id: 'sign', name: '🌟 星座牌', color: '#a5b4fc' }, { id: 'voucher', name: '🎟 優惠券', color: '#f5c23b' }]) {
      const btn = document.createElement('button'); btn.className = 'build-chip'; btn.dataset.build = b.id; btn.textContent = b.name;
      btn.style.setProperty('--bc', b.color);
      btn.onclick = () => { audio.play('btn'); apply(b.id); };
      bar.appendChild(btn);
    }
    const count = document.createElement('div'); count.className = 'build-count';
    body.append(bar, count);
    for (const def of JOKERS) {
      const item = document.createElement('button'); item.className = 'coll-item';
      item.dataset.builds = (JOKER_BUILDS[def.id] || []).join(',');
      const { el, cv } = makeCardShell(null);
      paintJokerCard(cv, def);
      item.appendChild(el);
      const ri = RARITY_INFO[def.rarity];
      item.insertAdjacentHTML('beforeend', `<b>${def.name}</b><span class="tt-badge" style="background:${ri.color};margin:0">${ri.name} · $${def.cost}</span><div class="coll-desc">${def.desc({ state: def.init || {} }, null)}</div>`);
      const pills = buildPills(def.id);
      if (pills) item.insertAdjacentHTML('beforeend', `<div class="coll-builds">${pills}</div>`);
      if (def.rarity === 'legendary') { item.classList.add('coll-legend'); item.insertAdjacentHTML('beforeend', `<div class="coll-how">商店約 ${Math.round(SHOP_LEGEND_RATE * 100)}% ・ 幻靈牌「靈魂」</div>`); }
      item.onclick = () => {
        audio.play('btn');
        showStory({
          kind: 'joker', joker: def, accent: ri.color, title: def.name,
          kicker: `小丑牌　·　${ri.name}　·　$${def.cost}`,
          lines: [item.querySelector('.coll-desc').textContent], btn: '關閉', preview: true,
        }, () => item.focus({ preventScroll: true }));
      };
      grid.appendChild(item);
    }
    // Card kinds: a sample card for every enhancement, edition and seal
    const sample = (kind, def, card, badge, col) => {
      const item = document.createElement('div'); item.className = 'coll-item'; item.dataset.builds = 'kind';
      const { el, face, cv } = makeCardShell(null, kind === 'enh' ? `enh-${def.id}` : kind === 'ed' ? `ed-${def.id}` : '');
      paintPlayingCard(cv, card, highContrast);
      if (kind === 'seal') { const m = document.createElement('div'); m.className = `card-seal seal-${def.id}`; m.textContent = def.sym; face.appendChild(m); }
      item.appendChild(el);
      const style = BUILDS.find((b) => b.id === { bomb: 'blast', battery: 'charge', twin: 'twins', spirit: 'grave', stone: 'stone' }[def.id]);
      item.insertAdjacentHTML('beforeend', `<b>${def.name}</b><span class="tt-badge" style="background:${col};margin:0">${badge}</span><div class="coll-desc">${def.desc}</div>${kind === 'enh' && style ? `<div class="coll-builds"><span class="build-pill" style="background:${style.color}">${style.name}</span></div>` : ''}`);
      grid.appendChild(item);
    };
    Object.values(ENHANCEMENTS).forEach((d, i) => sample('enh', d, { uid: 'k' + i, suit: SUITS[i % 4], rank: [14, 13, 12, 11, 10, 9][i % 6], enh: d.id, charge: d.id === 'battery' ? 4 : 0 }, '增強', '#0369a1'));
    Object.values(EDITIONS).filter((d) => d.id !== 'neg').forEach((d, i) => sample('ed', d, { uid: 'e' + i, suit: SUITS[i % 4], rank: 7 + i }, '版本', '#9333ea'));
    Object.values(SEALS).forEach((d, i) => sample('seal', d, { uid: 's' + i, suit: SUITS[i % 4], rank: 14 - i }, '蠟封', '#b45309'));
    for (const def of TRINES.flatMap((t) => t.signs).map((id) => SIGN_MAP[id])) {
      const item = document.createElement('button'); item.className = 'coll-item'; item.dataset.builds = 'sign';
      const { el, cv } = makeCardShell(null);
      paintSignCard(cv, def);
      item.appendChild(el);
      const t = TRINE_MAP[def.el];
      const on = !!run && run.signsUsed.includes(def.id);
      item.insertAdjacentHTML('beforeend', `<b>${def.name}</b><span class="tt-badge" style="background:${t.deep};margin:0">星座牌 · ${t.name}</span><div class="coll-desc">${def.desc}</div>${on ? '<div class="coll-how">這一局已經點亮</div>' : ''}`);
      item.onclick = () => {
        audio.play('sign');
        showStory({ kind: 'joker', sign: def, accent: t.color, title: def.name, kicker: `星座牌　·　${t.name}大三角（${t.desc}）`, lines: [item.querySelector('.coll-desc').textContent], btn: '關閉', preview: true }, () => item.focus({ preventScroll: true }));
      };
      grid.appendChild(item);
    }
    for (const def of VOUCHERS) {
      const item = document.createElement('button'); item.className = 'coll-item'; item.dataset.builds = 'voucher';
      const { el, cv } = makeCardShell(null);
      paintVoucherCard(cv, def);
      item.appendChild(el);
      const on = !!run && run.vouchers.includes(def.id);
      item.insertAdjacentHTML('beforeend', `<b>${def.name}</b><span class="tt-badge" style="background:${def.color};margin:0">優惠券 · $${def.cost}</span><div class="coll-desc">${def.desc}</div>${on ? '<div class="coll-how">這一局已啟用</div>' : ''}`);
      item.onclick = () => {
        audio.play('btn');
        showStory({
          kind: 'joker', voucher: def, accent: def.color, title: def.name, kicker: `優惠券　·　$${def.cost}`,
          lines: [item.querySelector('.coll-desc').textContent], btn: '關閉', preview: true,
        }, () => item.focus({ preventScroll: true }));
      };
      grid.appendChild(item);
    }
    body.appendChild(grid);
    apply(SHELVES.includes(startBuild) || BUILD_MAP[startBuild] ? startBuild : 'all');
  });
}

// The build guide: ten ways to shape a run, each with the Jokers that carry it.
function openBuildsModal() {
  openModal(`流派指南（${BUILDS.length} 種打法）`, (body) => {
    const intro = document.createElement('div'); intro.className = 'ch-foot'; intro.style.margin = '0 0 8px';
    intro.innerHTML = `流派不是規定，是方向：商店裡看到同一排的小丑牌，效果會互相疊加。金框是核心牌，其餘是幫手；<b class="kw-p">紫框</b>是這個流派的<b class="kw-p">傳說牌</b>——商店貨架約 ${Math.round(SHOP_LEGEND_RATE * 100)}% 機率出現（你正在玩的流派更容易出），也能從幻靈牌「靈魂」得到。`;
    body.appendChild(intro);
    for (const b of BUILDS) {
      const row = document.createElement('div'); row.className = 'build-row'; row.style.setProperty('--bc', b.color);
      const owned = run ? run.jokers.filter((j) => (JOKER_BUILDS[j.id] || []).includes(b.id)).length : 0;
      row.innerHTML = `<div class="build-head"><span class="build-name">${b.name}</span>${owned ? `<span class="build-owned">你持有 ${owned} 張</span>` : ''}<span class="build-how">${b.how}</span></div>`;
      const cards = document.createElement('div'); cards.className = 'build-cards';
      const add = (id, core) => {
        const def = JOKER_MAP[id];
        if (!def) return;
        const wrap = document.createElement('div'); wrap.className = 'build-card' + (core === 'legend' ? ' legend' : core ? ' core' : '') + (run && run.jokers.some((j) => j.id === id) ? ' have' : '');
        const { el, cv } = makeCardShell(null, 'mini');
        paintJokerCard(cv, def);
        const ri = RARITY_INFO[def.rarity];
        el.addEventListener('mouseenter', (e) => showTip(e, def.name, def.desc({ state: def.init ? { ...def.init } : {} }, null) + `<div class="tt-builds">${buildPills(id)}</div>`, `${ri.name} · $${def.cost}`, ri.color));
        el.addEventListener('mousemove', moveTip); el.addEventListener('mouseleave', hideTip);
        wrap.appendChild(el);
        wrap.insertAdjacentHTML('beforeend', `<span class="bc-name">${def.name}</span>`);
        cards.appendChild(wrap);
      };
      if (b.legend) add(b.legend, 'legend');
      b.core.forEach((id) => add(id, true));
      b.support.forEach((id) => add(id, false));
      row.appendChild(cards);
      row.insertAdjacentHTML('beforeend', `<div class="build-tip">💡 ${b.tip}</div>`);
      const more = document.createElement('button'); more.className = 'b-btn b-grey b-xs build-more'; more.textContent = '在圖鑑看這個流派';
      more.onclick = () => { audio.play('btn'); openCollectionModal(b.id); };
      row.appendChild(more);
      body.appendChild(row);
    }
  });
}

const songHtml = (track) => `<button type="button" class="coll-song" data-song="${track}" aria-pressed="false" aria-label="試聽主題曲：${TAPES[track].song}"><b lang="en">${TAPES[track].song}</b><small>${TAPES[track].by}</small></button>`;
// Which of the songs in the codex is being listened to; it pulses until it has arrived
function showListening(body) {
  syncMusicBar();
  for (const x of body.querySelectorAll('.coll-song')) {
    const on = x.dataset.song === audio.guest;
    x.setAttribute('aria-pressed', on);
    x.classList.toggle('wait', on && !audio.isOn(audio.guest));
  }
  if (audio.guest && !audio.isOn(audio.guest)) setTimeout(() => showListening(body), 200);
}
function openBossModal() {
  const regular = BOSS_BLINDS.filter((b) => !b.finisher && !b.special);
  const finishers = BOSS_BLINDS.filter((b) => b.finisher);
  const finals = BOSS_BLINDS.filter((b) => b.special);
  const codexMeta = loadMeta();
  openModal(`魔王圖鑑（共 ${BOSS_BLINDS.length} 種）`, (body) => {
    const addSection = (title, list) => {
      const h = document.createElement('div'); h.className = 'coll-section'; h.textContent = title;
      body.appendChild(h);
      const grid = document.createElement('div'); grid.className = 'coll-grid';
      for (const boss of list) {
        const met = !!(codexMeta.bossesSeen?.[boss.id] || codexMeta.bossesDefeated?.[boss.id]);
        const item = document.createElement('div'); item.className = 'coll-item boss-item' + (met ? ' met' : '');
        const art = document.createElement('div'); art.className = 'boss-codex-art';
        const cv = document.createElement('canvas');
        paintBoss(cv, boss.id, !met, 'full', 0.7);
        const chip = document.createElement('div'); chip.className = 'blind-chip-icon';
        setBlindChip(chip, { kind: 'boss', boss });
        art.append(cv, chip);
        item.appendChild(art);
        if (met) item.onclick = () => showBossCard(boss, { sub: `${lore.title}　｜　已擊敗 ${codexMeta.bossesDefeated?.[boss.id] || 0} 次` });
        const tag = boss.floor ? `第 ${boss.floor} 關` : boss.finisher ? '第 8 關' : `第 ${boss.minAnte || 1} 關起`;
        const target = boss.mult === 2 ? '' : ` · 目標 ${boss.mult}×`;
        const lore = BOSS_LORE[boss.id] || { title: '', intro: '' };
        const quote = lore.intro.startsWith('（') ? lore.intro : `「${lore.intro}」`;
        const freed = DECKS.find((d) => d.unlock && d.unlock.boss === boss.id), guard = freed && guardBefore(freed, codexMeta);
        const freedHtml = freed ? `<div class="unlock-tag">${isDeckUnlocked(freed.id, codexMeta) ? `已解鎖搭檔：${CHARACTERS[freed.id].name}` : `擊敗可解鎖搭檔（${guard ? `先打敗${guard.name}，下一局起${chapterLabel(freed.unlock.ante)}必定登場` : `${chapterLabel(freed.unlock.ante)}必定登場`}）`}</div>` : '';
        item.insertAdjacentHTML('beforeend', `<b>${boss.name}</b><div class="boss-role">${lore.title}</div><span class="tt-badge" style="background:${boss.color};margin:0">${tag}${target}</span>${met ? songHtml(themeOf(boss.id)) : ''}${weakHtml(boss) ? `<div class="coll-weak">${weakHtml(boss)}</div>` : ''}${phaseHtml(boss) ? `<div class="coll-weak">${phaseHtml(boss)}</div>` : ''}${boss.alone ? `<div class="coll-weak"><span class="weak-tag wk-none">落單</span>${boss.alone.replace(/^落單：/, '')}</div>` : ''}<div class="coll-desc">${boss.desc.replace(/^(終局|最終) Boss：/, '')}</div>${met && BOSS_FORMS[boss.id] ? `<div class="coll-forms"><b>變種立繪</b>${BOSS_FORMS[boss.id].map((f) => `<button type="button" data-form="${f.id}" aria-label="查看${boss.name}・${f.tag}立繪"><i>${f.tag} ↗</i>${f.desc}</button>`).join('')}${boss.weak ? '<span><i>破綻</i>可能要打中兩三次、只在前 2 手有效，或根本沒有</span>' : ''}</div>` : ''}<div class="boss-quote">${quote}</div>${freedHtml}`);
        const song = item.querySelector('.coll-song');
        if (song) song.onclick = (e) => {
          e.stopPropagation();
          audio.unlock();
          audio.listen(audio.guest === song.dataset.song ? null : song.dataset.song);
          showListening(body);
        };
        for (const btn of item.querySelectorAll('.coll-forms button')) {
          btn.onclick = (e) => {
            e.stopPropagation();
            showBossCard(makeBossVariant(boss, btn.dataset.form));
          };
        }
        grid.appendChild(item);
      }
      body.appendChild(grid);
    };
    const metN = BOSS_BLINDS.filter((b) => codexMeta.bossesSeen?.[b.id] || codexMeta.bossesDefeated?.[b.id]).length;
    const note = document.createElement('div'); note.className = 'ch-foot'; note.style.margin = '0 0 4px';
    note.textContent = `已遇見 ${metN} / ${BOSS_BLINDS.length} 位。遇過的 Boss 會顯示立繪，點一下可以放大看；還沒遇過的只有剪影。`;
    body.appendChild(note);
    // Duos: who sits down with whom
    const h = document.createElement('div'); h.className = 'coll-section';
    const beatN = BOSS_DUOS.filter((d) => codexMeta.duosBeaten?.[d.id]).length;
    h.textContent = `雙 Boss（${BOSS_DUOS.length} 組，已擊敗 ${beatN} 組）— 第 ${DUO_FLOORS.join('、')} 關一定是雙 Boss`;
    body.appendChild(h);
    const dn = document.createElement('div'); dn.className = 'ch-foot'; dn.style.margin = '0 0 6px';
    dn.textContent = '兩個 Boss 同桌，兩種能力一起生效；各有各的破綻，打中誰，誰就離席。目標分數比兩個分開打低，賞金多 $3。';
    body.appendChild(dn);
    const dg = document.createElement('div'); dg.className = 'duo-grid';
    for (const d of BOSS_DUOS) {
      const pair = [BOSS_MAP[d.a], BOSS_MAP[d.b]], won = codexMeta.duosBeaten?.[d.id] || 0;
      const known = (x) => !!(codexMeta.bossesSeen?.[x.id] || codexMeta.bossesDefeated?.[x.id]);
      const open = won > 0 || pair.every(known);
      const item = document.createElement('div'); item.className = 'duo-item' + (won ? ' won' : '') + (open ? '' : ' locked');
      const art = document.createElement('div'); art.className = 'blind-duo-art';
      for (const x of pair) { const cv = document.createElement('canvas'); paintBoss(cv, x.id, !known(x), 'avatar', 1); cv.style.borderColor = known(x) ? x.color : '#3b4654'; if (known(x)) cv.onclick = () => showBossCard(x); art.appendChild(cv); }
      item.appendChild(art);
      item.insertAdjacentHTML('beforeend', `<div class="duo-text"><b>${open ? d.name : '？？？'}</b><span>${pair.map((x) => (known(x) ? x.name : '？？？')).join(' ＆ ')}</span><small>${d.floor ? `第 ${d.floor} 關` : `第 ${d.min} 關起`}${won ? `・擊敗 ${won} 次` : ''}</small></div>`);
      dg.appendChild(item);
    }
    body.appendChild(dg);
    addSection(`一般 Boss（${regular.length} 種）— 依底注門檻隨機登場，全部出過才會重複`, regular);
    addSection(`終局 Boss・聖物（${finishers.length} 種）— 第 8 關；第 24、32… 關會一次出現兩件`, finishers);
    addSection('最終 Boss — 第 12、16、20 關', finals);
  });
}

function openChaptersModal() {
  const best = loadMeta().bestAnte || 1;
  openModal('關卡與劇情', (body) => {
    const pro = document.createElement('div'); pro.className = 'chapter-row prologue';
    pro.innerHTML = `<div class="ch-head"><span class="ch-no">序章</span><b>${PROLOGUE.title.replace(/^序章　/, '')}</b></div><div class="ch-text">${PROLOGUE.lines.join('<br/>')}</div>`;
    body.appendChild(pro);
    let act = 0;
    for (const ch of CHAPTERS) {
      if (ch.act !== act) {
        act = ch.act;
        const h = document.createElement('div'); h.className = 'coll-section'; h.textContent = ACT_NAMES[act];
        body.appendChild(h);
      }
      const open = ch.ante <= best;
      const row = document.createElement('div'); row.className = 'chapter-row' + (open ? '' : ' locked');
      const sw = `linear-gradient(135deg, rgb(${ch.tint.c1.map((v) => Math.round(v * 255)).join(',')}), rgb(${ch.tint.c2.map((v) => Math.round(v * 255)).join(',')}))`;
      row.innerHTML = `<div class="ch-head"><span class="ch-swatch" style="background:${open ? sw : '#2a333d'}"></span><span class="ch-no">${chapterLabel(ch.ante)}</span><b>${open ? ch.name : '？？？'}</b><span class="ch-en">${open ? ch.en : 'LOCKED'}</span></div><div class="ch-text">${open ? ch.intro : `抵達第 ${ch.ante} 關後解鎖。`}</div>`;
      const sr = STAGE_RULES[ch.ante];
      const joinHere = DECKS.filter((d) => d.unlock && d.unlock.stage === ch.ante);
      for (const d of joinHere) row.insertAdjacentHTML('beforeend', `<div class="ch-rule"><b>搭檔</b>${isDeckUnlocked(d.id) ? `${CHARACTERS[d.id].name}（${d.name}）已經從這一關加入` : '第一次通過這一關，會有一位新搭檔加入'}</div>`);
      if (sr) row.insertAdjacentHTML('beforeend', `<div class="ch-rule${sr.good ? '' : ' harsh'}"><b>場地規則【${open ? sr.name : '？？？'}】</b>${open ? sr.desc : '抵達這一關後揭曉'}</div>`);
      body.appendChild(row);
    }
    const tail = document.createElement('div'); tail.className = 'ch-foot';
    tail.textContent = `每到新的一關，塔裡還會有一段隨機的「奇遇」等著你做選擇。第 ${DUO_FLOORS.join('、')} 關的 Boss 一定是兩個一起來；第 ${LAST_FLOOR} 關之後是沒有終點、也沒有場地規則的「無盡迴廊」。`;
    body.appendChild(tail);
    // Encounters: which ones this profile has met; the rest stay hidden until they turn up
    const seen = loadMeta().eventsSeen || {};
    const met = EVENTS.filter((e) => e.id in seen);
    const eh = document.createElement('div'); eh.className = 'coll-section';
    eh.textContent = `塔內奇遇（已遇見 ${met.length} / ${EVENTS.length}）`;
    body.appendChild(eh);
    const note = document.createElement('div'); note.className = 'ch-foot ev-note';
    note.textContent = '同一局不會重複遇到；每一局會先輪到你最久沒遇見的那些。點一下名字可以重看內容。標 ◆ 的是流派奇遇：牌組走上那個流派之後，會更常遇到。';
    body.appendChild(note);
    const grid = document.createElement('div'); grid.className = 'ev-grid';
    for (const e of EVENTS) {
      const known = e.id in seen;
      const chip = document.createElement(known ? 'button' : 'div');
      chip.className = 'ev-chip' + (known ? '' : ' locked');
      if (known && hasEventIcon(e.id)) {
        const ico = document.createElement('canvas');
        ico.className = 'ev-ico';
        paintEventIcon(ico, e.id, 72);
        chip.appendChild(ico);
      }
      chip.appendChild(document.createTextNode((e.build ? '◆ ' : '') + (known ? e.name : '？？？')));
      if (e.build) chip.classList.add('build');
      if (known) {
        chip.type = 'button';
        const html = `<i>${e.text}</i><br/>${e.choices.map((c) => `<br/>▸ <b>${c.label}</b>${c.cost ? `（$${c.cost}）` : ''}：${c.hint}`).join('')}`;
        chip.addEventListener('mouseenter', (ev) => showTip(ev, e.name, html, e.build ? `${BUILD_MAP[e.build].name}・${e.who}` : e.who, e.build ? BUILD_MAP[e.build].color : '#0e7490'));
        chip.addEventListener('mouseleave', hideTip);
      }
      grid.appendChild(chip);
    }
    body.appendChild(grid);
  });
}

function openMusicModal() {
  audio.unlock();
  const meta = loadMeta(), scenes = MUSIC_TRACKS.filter((t) => !t.classic), classics = MUSIC_TRACKS.filter((t) => t.classic), themes = BOSS_TRACKS.filter((t) => t.met(meta));
  const shelves = [
    { name: '場景', count: `${scenes.length} 首`, list: scenes },
    { name: 'Boss', count: `${themes.length} / ${BOSS_TRACKS.length}`, list: themes, note: '每位 Boss 都有自己的主題曲，遇過就會收進這裡。' },
    { name: '經典', count: `${classics.length} 首`, list: classics, note: '合成器即時演奏的舊版配樂，不會自動播放，可在這裡點選。' },
  ];
  let shelf = Math.max(0, shelves.findIndex((s) => s.list.some((t) => t.id === audio.getActiveTrackId())));
  openModal(`🎵 音樂盒（共 ${scenes.length + BOSS_TRACKS.length + classics.length} 首）`, (body) => {
    const list = document.createElement('div'); list.className = 'opt-list';
    const addRow = (label, getVal, onClick) => {
      const row = document.createElement('div'); row.className = 'opt-row';
      row.innerHTML = `<span>${label}</span>`;
      const b = document.createElement('button'); b.className = 'b-btn b-blue b-xs';
      const sync = () => { b.textContent = getVal(); syncMusicBar(); };
      sync();
      b.onclick = () => { audio.unlock(); audio.play('btn'); onClick(); sync(); };
      row.appendChild(b); list.appendChild(row);
    };
    addRow('背景音樂音量', () => audio.muted ? '靜音' : audio.getBgmLabel(), () => { audio.cycleBgmLevel(); });
    addRow('卡牌與計分音效', () => (audio.muted || !audio.sfxEnabled) ? '靜音' : '開啟', () => { if (audio.muted) audio.toggleMute(); else audio.toggleSfx(); });
    body.appendChild(list);

    const sub = document.createElement('div');
    sub.style.cssText = 'font-size:12px;color:var(--gold);font-weight:900;margin-top:4px';
    sub.textContent = '點選曲目立即試聽，或切回「自動跟隨場景」：';
    body.appendChild(sub);

    const auto = document.createElement('div'), tabs = document.createElement('div'), grid = document.createElement('div');
    auto.className = grid.className = 'track-grid'; tabs.className = 'ach-tabs three';
    const note = (text) => { const el = document.createElement('div'); el.className = 'track-sep'; el.textContent = text; grid.appendChild(el); };
    const addTrack = (t, into = grid) => {
      const isSel = audio.trackOverride === t.id, tape = TAPES[t.id];
      const isNow = t.id !== 'auto' && audio.getActiveTrackId() === t.id && audio.isBgmPlaying();
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'track-btn' + (isSel ? ' active' : '');
      btn.innerHTML = `<div class="track-btn-name"><span>${t.name}</span><span style="color:var(--gold);font-size:11px">${isSel ? '✓ 已選' : isNow ? '♪ 播放中' : ''}</span></div><div class="track-btn-sub">${[t.boss ? BOSS_LORE[t.boss].title : t.sub, tape && `${tape.song} — ${tape.by}`].filter(Boolean).join('・')}</div>`;
      btn.onclick = () => {
        audio.unlock();
        if (!audio.isBgmPlaying()) { audio.muted = false; if (audio.bgmLevelIdx === 3) audio.bgmLevelIdx = 1; audio._syncGains(); }
        audio.setTrackOverride(t.id);
        audio.play('btn');
        syncMusicBar();
        renderTracks();
      };
      into.appendChild(btn);
    };
    shelves.forEach((s, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `${s.name}<small>${s.count}</small>`;
      b.onclick = () => { shelf = i; audio.play('btn'); renderTracks(); };
      tabs.appendChild(b);
    });
    const renderTracks = () => {
      auto.innerHTML = grid.innerHTML = '';
      addTrack({ id: 'auto', name: '✨ 自動跟隨場景', sub: '隨標題／關卡／Boss／商店／補充包／結算／結局自動切換' }, auto);
      [...tabs.children].forEach((b, i) => { b.classList.toggle('on', i === shelf); b.setAttribute('aria-pressed', i === shelf); });
      const { list, note: words } = shelves[shelf];
      if (words) note(words);
      list.forEach((t) => addTrack(t));
      if (list !== classics) note(`錄音由 ${[...new Set(Object.values(TAPES).flatMap((tape) => tape.by.split(' & ')))].filter((by) => by !== 'FreePD').join('、')} 等音樂人釋出到公眾領域（CC0），感謝他們。`);
    };
    body.append(auto, tabs);
    renderTracks();
    body.appendChild(grid);
  });
}

function openOptionsModal() {
  openModal('設定與選單', (body) => {
    const list = document.createElement('div'); list.className = 'opt-list';
    const addToggle = (label, getVal, onClick) => {
      const row = document.createElement('div'); row.className = 'opt-row';
      row.innerHTML = `<span>${label}</span>`;
      const b = document.createElement('button'); b.className = 'b-btn b-blue b-xs';
      const sync = () => { b.textContent = getVal(); syncMusicBar(); };
      sync();
      b.onclick = () => { audio.unlock(); audio.play('btn'); onClick(); sync(); };
      row.appendChild(b); list.appendChild(row);
    };
    addToggle('結算動畫速度', () => `${speedMult}×`, () => { speedMult = speedMult === 1 ? 2 : speedMult === 2 ? 4 : 1; });
    addToggle('高對比花色（藍♦／綠♣）', () => highContrast ? '開啟' : '關閉', () => {
      highContrast = !highContrast; $('app').classList.toggle('hc-suits', highContrast); if (run) renderAll();
    });
    addToggle('CRT 掃描線濾鏡', () => crtOn ? '開啟' : '關閉', () => { crtOn = !crtOn; $('app').classList.toggle('crt-on', crtOn); });
    addToggle('背景音樂音量', () => audio.muted ? '靜音' : audio.getBgmLabel(), () => { audio.cycleBgmLevel(); });
    addToggle('卡牌音效', () => (audio.muted || !audio.sfxEnabled) ? '靜音' : '開啟', () => { if (audio.muted) audio.toggleMute(); else audio.toggleSfx(); });
    addToggle('劇情演出（章節與 Boss 登場）', () => storyOn ? '開啟' : '關閉', () => { storyOn = !storyOn; saveOpts(); });
    body.appendChild(list);

    const acts = document.createElement('div'); acts.className = 'end-btns';
    const btnMusic = document.createElement('button'); btnMusic.className = 'b-btn b-blue b-md'; btnMusic.textContent = '🎵 音樂盒';
    btnMusic.onclick = () => openMusicModal();
    const btnColl = document.createElement('button'); btnColl.className = 'b-btn b-orange b-md'; btnColl.textContent = '🃏 小丑圖鑑';
    btnColl.onclick = () => openCollectionModal();
    const btnBoss = document.createElement('button'); btnBoss.className = 'b-btn b-blue b-md'; btnBoss.textContent = '魔王圖鑑';
    btnBoss.onclick = () => openBossModal();
    const btnCh = document.createElement('button'); btnCh.className = 'b-btn b-green b-md'; btnCh.textContent = '關卡劇情';
    btnCh.onclick = () => openChaptersModal();
    const btnNew = document.createElement('button'); btnNew.className = 'b-btn b-red b-md'; btnNew.textContent = '重新開局';
    btnNew.onclick = () => { closeModal(); startNewRun(); };
    const btnHome = document.createElement('button'); btnHome.className = 'b-btn b-dark b-md'; btnHome.textContent = '回主標題';
    btnHome.onclick = () => { closeModal(); renderTitle(); };
    const btnBuilds = document.createElement('button'); btnBuilds.className = 'b-btn b-green b-md'; btnBuilds.textContent = '🧭 流派指南';
    btnBuilds.onclick = () => openBuildsModal();
    const btnFeats = document.createElement('button'); btnFeats.className = 'b-btn b-gold b-md'; btnFeats.textContent = '🏅 成就';
    btnFeats.onclick = () => openFeatsModal();
    acts.append(btnMusic, btnColl, btnBuilds, btnBoss, btnCh, btnFeats, btnNew, btnHome);
    body.appendChild(acts);
  });
}

function openEndModal(isWin) {
  const ending = isWin ? (ENDINGS[run.victoryKind] || ENDINGS.act1) : null;
  const ch = chapterFor(run.ante);
  openModal(isWin ? `🏆 ${ending.title}` : '💀 對局結束', (body) => {
    const mostId = Object.entries(run.handPlayed).sort((a, b) => b[1] - a[1])[0]?.[0] || 'high_card';
    body.innerHTML = `
      <div class="end-card">
        <div class="end-big" style="color:${isWin ? 'var(--gold)' : 'var(--red)'}">${isWin ? ending.big : `倒在${chapterLabel(run.ante)}「${ch.name}」`}</div>
        ${isWin ? `<div class="end-story">${ending.lines.map((l) => `<p>${l}</p>`).join('')}</div>` : `<div class="end-story"><p>${ch.act >= 5 ? '迴廊的燈還在一盞一盞往前亮。你停在這裡，已經比誰都遠。' : ch.act === 4 ? '你往下掉了很久，久到看得見整片星海。姊妹倆把你的椅子留著。' : ch.act === 3 ? '雲散開，你掉回千燈城的後巷，懷裡還抱著那副舊牌。纜車還有下一班。' : '霓虹塔的燈沒有為你多亮一秒。牌桌還在，下一個雨夜再來。'}</p></div>`}
        <div class="end-stats">
          <div>最高單手得分：<b>${fmtNum(run.stats.bestHand)}</b></div>
          <div>到達關卡：<b>${chapterLabel(run.ante)}・${ch.name}</b></div>
          <div>總出牌次數：<b>${run.stats.handsPlayed}</b></div>
          <div>最常用牌型：<b>${HANDS[mostId].name}</b></div>
        </div>
        ${isWin && run.giftChoices?.length ? `<div class="end-gifts"><p>${GIFT_LINES[run.victoryKind] || ''}</p>${run.giftChoices.map((id) => `<button class="end-gift" data-gift="${id}"><b>${GIFT_MAP[id].name}</b><span>${GIFT_MAP[id].desc}</span></button>`).join('')}<div class="end-gift-note">選一樣帶著走，${ending.next.replace(/^.*：/, '前往')}</div></div>` : ''}
        <div class="end-btns">
          ${isWin && !run.giftChoices?.length ? `<button id="btn-endless" class="b-btn b-orange b-lg">🔥 ${ending.next}</button>` : ''}
          <button id="btn-end-new" class="b-btn b-blue b-lg">再來一局</button>
          <button id="btn-end-home" class="b-btn b-dark b-md">回主標題</button>
        </div>
      </div>
    `;
    const be = $('btn-endless');
    if (be) be.onclick = () => { closeModal(); run.continueEndless(); renderAll(); };
    body.querySelectorAll('.end-gift').forEach((g) => { g.onclick = () => { audio.play('legend'); closeModal(); run.continueEndless(g.dataset.gift); feats.put('gifts', g.dataset.gift); renderAll(); }; });
    $('btn-end-new').onclick = () => { closeModal(); startNewRun(); };
    $('btn-end-home').onclick = () => { closeModal(); renderTitle(); };
  }, false);
}

function startNewRun() {
  audio.unlock(); audio.play('btn');
  run = new BalatroRun(chosenDeck);
  run.feat = { whole: true, rerolls: 0 }; // what achievements need to know about the run from its first shop on
  run.save();
  activeTrayUid = null;
  busy = false;
  renderAll();
}

// ===== WIRE BUTTONS & SHORTCUTS =====
$('btn-play-new').onclick = startNewRun;
$('btn-play-continue').onclick = () => {
  audio.unlock(); audio.play('btn');
  const saved = BalatroRun.load();
  if (saved) { run = saved; activeTrayUid = null; busy = false; renderAll(); }
};
$('btn-title-collection').onclick = () => { audio.unlock(); audio.play('btn'); openCollectionModal(); };
$('btn-title-bosses').onclick = () => { audio.unlock(); audio.play('btn'); openBossModal(); };
$('btn-title-builds').onclick = () => { audio.unlock(); audio.play('btn'); openBuildsModal(); };
$('btn-title-chapters').onclick = () => { audio.unlock(); audio.play('btn'); openChaptersModal(); };
$('btn-title-feats').onclick = () => { audio.unlock(); audio.play('btn'); openFeatsModal(); };
$('btn-title-audio').onclick = () => { audio.unlock(); audio.play('btn'); openMusicModal(); };
$('btn-bgm-toggle').onclick = () => { audio.unlock(); audio.toggleMute(); syncMusicBar(); };
$('btn-bgm-box').onclick = () => { audio.unlock(); audio.play('btn'); openMusicModal(); };
$('bgm-now').onclick = () => { audio.unlock(); audio.play('btn'); openMusicModal(); };
$('btn-run-info').onclick = () => { audio.play('btn'); openRunInfo(); };
$('btn-options').onclick = () => { audio.play('btn'); openOptionsModal(); };
$('btn-deck-stack').onclick = () => { audio.play('btn'); openDeckModal(); };
$('modal-close').onclick = () => { audio.play('btn'); closeModal(); };
$('modal-backdrop').onclick = (e) => { if (e.target === $('modal-backdrop') && !$('modal-close').classList.contains('hidden')) closeModal(); };

$('btn-play-hand').onclick = handlePlayHand;
$('btn-discard').onclick = () => {
  if (busy || !run.canDiscard()) return;
  audio.unlock(); audio.play('card'); hideTip();
  const { events, outcome } = run.discardSelected();
  for (const ev of events) spawnPop(findCardEl(ev.uid), ev.text, 'pop-info');
  const brk = run.takeNote(); if (brk) { audio.play('legend'); showBanner(brk, 2800); }
  if (outcome === 'gameover') { audio.play('lose'); feats.fire('over', { run }); }
  renderAll();
};
$('btn-skill').onclick = askPartner;
$('btn-sort-rank').onclick = () => { if (busy) return; hideTip(); audio.play('card'); run.sortHand('rank'); renderPlay(); };
$('btn-sort-suit').onclick = () => { if (busy) return; hideTip(); audio.play('card'); run.sortHand('suit'); renderPlay(); };
$('btn-cashout').onclick = () => { audio.play('coin'); run.claimCashout(); renderAll(); };
$('btn-reroll').onclick = () => { if (run.rerollShop()) { if (run.feat) { run.feat.rerolls++; run.save(); } audio.play('reroll'); renderAll(); } };
$('btn-next-round').onclick = () => { audio.play('btn'); run.leaveShop(); activeTrayUid = null; renderAll(); };
$('btn-pack-skip').onclick = () => { audio.play('btn'); run.skipPack(); renderAll(); };

document.addEventListener('click', () => {
  if (activeTrayUid && run) { activeTrayUid = null; renderTopTrays(); }
});

// Every tap re-checks the audio: iOS can pause it at any time (a call, the lock screen, another
// app), and it may only be resumed from inside a tap. unlock() is a no-op while it is running.
for (const type of ['pointerdown', 'touchend', 'click']) window.addEventListener(type, () => audio.unlock(), { passive: true });

setTimeout(tidyCardSheets, 20000); // kept sheets the game no longer has
// Phone: any new tap dismisses the previous tooltip immediately
// (the tapped card's own tooltip re-shows on mouseenter after tap).
window.addEventListener('pointerdown', () => { if (phonePortrait()) hideTip(); });
window.addEventListener('keydown', () => audio.unlock());

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM') {
    audio.unlock();
    audio.toggleMute();
    syncMusicBar();
    return;
  }
  if (!run || busy || storyOpen || !$('modal-backdrop').classList.contains('hidden')) return;
  if (run.phase === 'play') {
    if (e.code === 'Space') { e.preventDefault(); handlePlayHand(); }
    else if (e.code === 'KeyD') $('btn-discard').click();
    else if (e.code === 'KeyF') askPartner();
    else if (e.code === 'KeyS') { run.sortHand(run.sortMode === 'rank' ? 'suit' : 'rank'); renderPlay(); }
  } else if (run.phase === 'shop' && e.code === 'KeyR') {
    $('btn-reroll').click();
  }
});

// Test entry: balatro/test-jokers.html (or ?test=jokers) drops straight into a
// sandbox shop where every Joker can be picked for free. It never writes the
// real save or profile (see BalatroRun.testMode / disableMetaWrites).
const testParam = new URLSearchParams(location.search).get('test');
if (testParam === 'jokers' || testParam === '1') {
  disableMetaWrites();
  feats.off = true; // nor does it hand out achievements
  run = new BalatroRun('red');
  run.testMode = true;
  run.money = 999;
  run.storyAnteSeen = 99; // no story cut-ins in the sandbox
  run._enterShop();
  renderAll();
} else {
  renderTitle();
}
