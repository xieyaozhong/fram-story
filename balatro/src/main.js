// UI wiring, animated async card-by-card scoring cascade, flames, 3D tilt,
// drag-and-drop Joker ordering, tooltips, and modals for 小丑牌：霓虹賭局.

import {
  DECKS, SUITS, SUIT_INFO, RANKS, RANK_LABEL, RANK_CHIPS, HAND_ORDER, HANDS,
  ENHANCEMENTS, EDITIONS, SEALS, SKIP_TAGS, RARITY_INFO, JOKERS, JOKER_MAP,
  PLANET_MAP, TAROT_MAP, VOUCHER_MAP, PACK_MAP,
} from './data.js';
import { SwirlBG } from './bg.js';
import { AudioEngine, MUSIC_TRACKS } from './audio.js';
import {
  paintPlayingCard, paintJokerCard, paintPlanetCard, paintTarotCard,
  paintVoucherCard, paintPackCard,
} from './art.js';
import { BalatroRun, loadMeta } from './engine.js';

const $ = (id) => document.getElementById(id);
const bg = new SwirlBG($('bg-canvas'));
const audio = new AudioEngine();

let run = null;
let chosenDeck = 'red';
let busy = false;
let speedMult = 1; // 1, 2, 4
let highContrast = true;
let crtOn = true;
let activeTrayUid = null; // selected joker/consumable/shop item uid for action drawer
let dragJokerIdx = null;
let bannerTimer = null;

$('app').classList.toggle('hc-suits', highContrast);
$('app').classList.toggle('crt-on', crtOn);

function sleep(ms) { return new Promise((r) => setTimeout(r, Math.max(25, ms / speedMult))); }

function fmtNum(n) {
  if (n >= 1e9) return n.toExponential(2).replace('+', '');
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
  setTimeout(() => d.remove(), 650);
}

function findCardEl(uid) {
  return document.querySelector(`[data-uid="${uid}"]`);
}

// ===== Dynamic Tooltip =====
const tipEl = $('tooltip');
function showTip(ev, title, bodyHtml, badgeText = null, badgeColor = null) {
  tipEl.innerHTML = `<div class="tt-name">${title}</div><div class="tt-body">${bodyHtml}</div>${badgeText ? `<span class="tt-badge" style="background:${badgeColor}">${badgeText}</span>` : ''}`;
  tipEl.classList.remove('hidden');
  moveTip(ev);
}
function moveTip(ev) {
  if (tipEl.classList.contains('hidden')) return;
  const pad = 12, tw = 224, th = tipEl.offsetHeight || 110;
  let x = ev.clientX + 16;
  let y = ev.clientY - 10;
  if (x + tw + pad > window.innerWidth) x = ev.clientX - tw - 16;
  if (y + th + pad > window.innerHeight) y = window.innerHeight - th - pad;
  if (y < pad) y = pad;
  tipEl.style.left = `${x}px`;
  tipEl.style.top = `${y}px`;
}
function hideTip() { tipEl.classList.add('hidden'); }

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

function buildPlayingCardEl(card, opts = {}) {
  const cls = [];
  if (opts.mini) cls.push('mini');
  if (card.enh) cls.push(`enh-${card.enh}`);
  if (card.ed) cls.push(`ed-${card.ed}`);
  if (run && run.isCardDebuffed(card)) cls.push('debuffed');
  const { el, face, cv } = makeCardShell(card.uid, cls.join(' '));
  paintPlayingCard(cv, card, highContrast);
  if (card.seal) {
    const s = document.createElement('div');
    s.className = `card-seal seal-${card.seal}`;
    s.textContent = SEALS[card.seal].sym;
    face.appendChild(s);
  }
  const si = SUIT_INFO[card.suit];
  const lines = [`<span class="kw-c">+${(RANK_CHIPS[card.rank] || 0) + (card.extraChips || 0)} 籌碼</span>`];
  if (card.enh) lines.push(`<b>${ENHANCEMENTS[card.enh].name}</b>：${ENHANCEMENTS[card.enh].desc}`);
  if (card.ed) lines.push(`<b>${EDITIONS[card.ed].name}</b>：${EDITIONS[card.ed].desc}`);
  if (card.seal) lines.push(`<b>${SEALS[card.seal].name}</b>：${SEALS[card.seal].desc}`);
  if (run && run.isCardDebuffed(card)) lines.push('<span class="kw-m">已受 Boss 盲注削弱，不會計分！</span>');
  el.addEventListener('mouseenter', (e) => showTip(e, `${si.name} ${RANK_LABEL[card.rank]}`, lines.join('<br/>')));
  return el;
}

function buildJokerEl(jk, opts = {}) {
  const def = JOKER_MAP[jk.id];
  const cls = [opts.mini ? 'mini' : ''];
  if (jk.ed) cls.push(`ed-${jk.ed}`);
  if (run && run.disabledJokerUid === jk.uid) cls.push('debuffed');
  const { el, cv } = makeCardShell(jk.uid, cls.join(' '));
  paintJokerCard(cv, def);
  const rInfo = RARITY_INFO[def.rarity];
  let html = def.desc(jk, run);
  if (jk.ed) html += `<br/><b>${EDITIONS[jk.ed].name}</b>：${EDITIONS[jk.ed].desc}`;
  if (run && run.disabledJokerUid === jk.uid) html += '<br/><span class="kw-m">本手被緋紅之心停用！</span>';
  el.addEventListener('mouseenter', (e) => showTip(e, def.name, html, rInfo.name, rInfo.color));
  return el;
}

function buildConsumableEl(it, opts = {}) {
  const { el, cv } = makeCardShell(it.uid, opts.mini ? 'mini' : '');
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
  } else {
    const def = TAROT_MAP[it.id];
    paintTarotCard(cv, def);
    el.addEventListener('mouseenter', (e) => showTip(e, def.name, def.desc, '塔羅牌', '#7c3aed'));
  }
  return el;
}

// ===== TITLE SCREEN =====
function renderTitle() {
  bg.setMode('menu');
  audio.setMode('main');
  $('title-screen').classList.remove('hidden');
  $('game-screen').classList.add('hidden');
  hideTip();

  // Hero card on title
  const hero = $('title-hero-card');
  hero.innerHTML = '';
  const { el, cv } = makeCardShell(null, 'ed-poly');
  el.style.width = '78px'; el.style.height = '108px'; el.style.pointerEvents = 'none';
  paintJokerCard(cv, JOKER_MAP.joker);
  hero.appendChild(el);

  // Deck picker
  const dp = $('deck-picker');
  dp.innerHTML = '';
  for (const d of DECKS) {
    const btn = document.createElement('button');
    btn.className = 'deck-opt' + (d.id === chosenDeck ? ' active' : '');
    btn.innerHTML = `<div class="deck-swatch" style="background:${d.color}">${d.icon}</div><div class="deck-opt-name">${d.name}</div>`;
    btn.onclick = () => { audio.unlock(); audio.play('btn'); chosenDeck = d.id; renderTitle(); };
    dp.appendChild(btn);
  }
  const cur = DECKS.find((d) => d.id === chosenDeck) || DECKS[0];
  $('deck-desc').innerHTML = cur.desc;

  const saved = BalatroRun.load();
  const btnCont = $('btn-play-continue');
  if (saved && saved.phase !== 'gameover') {
    btnCont.classList.remove('hidden');
    btnCont.textContent = `↻ 繼續對局（Ante ${saved.ante}）`;
  } else {
    btnCont.classList.add('hidden');
  }

  const meta = loadMeta();
  $('title-best').textContent = `通關次數：${meta.wins || 0} ｜ 最高底注：Ante ${meta.bestAnte || 1} ｜ 最高單手：${fmtNum(meta.bestHand || 0)}`;
  syncMusicBar();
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

// ===== RENDER ALL GAME UI =====
function renderAll() {
  if (!run) return;
  $('title-screen').classList.add('hidden');
  $('game-screen').classList.remove('hidden');

  if (run.phase === 'blinds') { bg.setMode('blind'); audio.setMode(run.ante > 8 ? 'endless' : 'main'); }
  else if (run.phase === 'pack') { bg.setMode('shop'); audio.setMode('pack'); }
  else if (run.phase === 'cashout') { bg.setMode('shop'); audio.setMode('cashout'); }
  else if (run.phase === 'shop') { bg.setMode('shop'); audio.setMode('shop'); }
  else if (run.currentBlind?.kind === 'boss') { bg.setMode('boss'); audio.setMode('boss'); }
  else { bg.setMode('play'); audio.setMode(run.ante > 8 ? 'endless' : 'main'); }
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
}

function renderSidebar() {
  const b = run.currentBlind || run.anteBlinds[run.blindIdx] || run.anteBlinds[0];
  const box = $('blind-box');
  box.className = `blind-box ${b.kind}`;
  $('blind-name').textContent = b.kind === 'boss' ? `Boss：${b.name}` : b.name;
  $('blind-chip-icon').textContent = b.short;
  $('blind-target').textContent = fmtNum(b.target);
  $('blind-reward').textContent = `獎勵 ${'$'.repeat(b.reward)}`;
  const bd = $('blind-boss-desc');
  if (b.kind === 'boss') { bd.textContent = b.boss.desc; bd.classList.remove('hidden'); }
  else bd.classList.add('hidden');

  $('round-score').textContent = fmtNum(run.roundScore);
  $('stat-hands').textContent = run.phase === 'play' ? run.handsLeft : run.baseHands;
  $('stat-discards').textContent = run.phase === 'play' ? run.discardsLeft : run.baseDiscards;
  $('stat-money').textContent = `$${run.money}`;
  $('stat-ante').textContent = run.ante;
  $('stat-round').textContent = Math.max(1, run.round);

  if (!busy) {
    const pv = run.phase === 'play' ? run.previewSelected() : null;
    $('hp-total-pop').classList.add('hidden');
    if (pv) {
      $('hp-name').textContent = pv.name;
      $('hp-lvl').textContent = `Lv.${pv.level}`;
      $('hp-chips').textContent = fmtNum(pv.chips);
      $('hp-mult').textContent = +pv.mult.toFixed(1);
      setFire(pv.chips * pv.mult >= run.targetScore);
    } else {
      $('hp-name').textContent = run.phase === 'play' ? '請選取手牌' : run.phase === 'shop' ? '商店整備中' : '選擇盲注';
      $('hp-lvl').textContent = '';
      $('hp-chips').textContent = '0';
      $('hp-mult').textContent = '0';
      setFire(false);
    }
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
}

function renderTopTrays() {
  const jt = $('joker-tray');
  jt.innerHTML = '';
  $('joker-count').textContent = `${run.jokers.length} / ${run.maxJokers}`;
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
          audio.play('card');
          run.moveJoker(dragJokerIdx, idx);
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
        if (idx > 0) {
          const ml = document.createElement('button'); ml.className = 'card-act-btn cab-move'; ml.textContent = '◀';
          ml.onclick = (e) => { e.stopPropagation(); audio.play('card'); run.moveJoker(idx, idx - 1); renderTopTrays(); };
          bar.appendChild(ml);
        }
        const sell = document.createElement('button'); sell.className = 'card-act-btn cab-sell'; sell.textContent = `賣 $${run.sellValue(jk)}`;
        sell.onclick = (e) => {
          e.stopPropagation(); hideTip();
          const v = run.sellJoker(jk.uid);
          audio.play('coin'); spawnPop(el, `+$${v}`, 'pop-gold');
          activeTrayUid = null; renderAll();
        };
        bar.appendChild(sell);
        if (idx < run.jokers.length - 1) {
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
          audio.play(res.kind === 'planet' ? 'planet' : 'tarot');
          spawnPop(el, res.msg, 'pop-info');
          activeTrayUid = null; renderAll();
        };
        const sell = document.createElement('button'); sell.className = 'card-act-btn cab-sell'; sell.textContent = `賣 $${run.sellValue(it)}`;
        sell.onclick = (e) => {
          e.stopPropagation(); hideTip();
          const v = run.sellConsumable(it.uid);
          audio.play('coin'); spawnPop(el, `+$${v}`, 'pop-gold');
          activeTrayUid = null; renderAll();
        };
        bar.append(use, sell);
        el.appendChild(bar);
      }
      ct.appendChild(el);
    });
  }
}

function renderDeckStack() {
  const deckBtn = $('btn-deck-stack');
  const dInfo = DECKS.find((d) => d.id === run.deckId) || DECKS[0];
  deckBtn.querySelector('.deck-card-back').style.background = `repeating-linear-gradient(45deg, ${dInfo.color} 0 6px, rgba(0,0,0,0.35) 6px 12px), ${dInfo.color}`;
  const rem = run.phase === 'play' ? run.drawPile.length : run.deck.length;
  $('deck-count-lbl').textContent = `${rem}/${run.deck.length}`;
}

function renderBlinds() {
  const wrap = $('blind-cards');
  wrap.innerHTML = '';
  run.anteBlinds.forEach((b) => {
    const col = document.createElement('div');
    col.className = `blind-col ${b.status}`;
    const hdrCol = b.kind === 'small' ? 'var(--blue)' : b.kind === 'big' ? 'var(--orange)' : (b.boss?.color || 'var(--red)');
    const btnText = b.status === 'current' ? '選擇' : b.status === 'done' ? '已通過' : '待解鎖';
    col.innerHTML = `
      <button class="b-btn ${b.status === 'current' ? 'b-orange' : 'b-grey'} blind-col-btn" ${b.status !== 'current' ? 'disabled' : ''}>${btnText}</button>
      <div class="blind-col-hdr" style="background:${hdrCol}">${b.kind === 'boss' ? b.name : b.name}</div>
      <div class="blind-chip-icon" style="background:${hdrCol};width:62px;height:62px;font-size:16px">${b.short}</div>
      <div class="blind-col-desc">
        ${b.kind === 'boss' ? `<div style="color:#ffd0cc;font-weight:900;margin-bottom:4px">${b.boss.desc}</div>` : ''}
        <div>至少獲得</div>
        <div class="blind-col-score">${fmtNum(b.target)}</div>
        <div class="blind-col-rew">獎勵：${'$'.repeat(b.reward)}</div>
      </div>
    `;
    col.querySelector('.blind-col-btn').onclick = () => {
      audio.unlock(); audio.play('btn');
      run.selectBlind();
      activeTrayUid = null;
      renderAll();
    };
    if (b.kind !== 'boss') {
      const sk = document.createElement('div');
      sk.className = 'skip-box';
      sk.innerHTML = `
        <button class="b-btn b-red b-xs" ${b.status !== 'current' ? 'disabled' : ''}>跳過盲注</button>
        <div class="tag-pill" style="background:${b.tag.color}">${b.tag.name}</div>
        <div class="skip-tag-desc">${b.tag.desc}</div>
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

function renderHandInto(container, cards, onToggle) {
  container.innerHTML = '';
  const n = cards.length;
  cards.forEach((c, i) => {
    const el = buildPlayingCardEl(c);
    const mid = (n - 1) / 2;
    const rot = (i - mid) * (n > 8 ? 2.0 : 2.6);
    const arc = Math.abs(i - mid) * Math.abs(i - mid) * 1.4;
    el.style.setProperty('--rot', `${rot.toFixed(1)}deg`);
    if (run.selectedUids.includes(c.uid)) el.classList.add('selected');
    else el.style.setProperty('--ty', `${arc.toFixed(1)}px`);
    el.onclick = () => {
      if (busy) return;
      audio.unlock();
      onToggle(c, el);
    };
    container.appendChild(el);
  });
}

function renderPlay() {
  const pa = $('played-area');
  if (!busy) {
    pa.innerHTML = '';
  }
  renderHandInto($('hand-area'), run.hand, (c, el) => {
    const res = run.toggleSelect(c.uid);
    if (res === null) return;
    audio.play(res ? 'select' : 'deselect');
    activeTrayUid = null;
    renderPlay();
    renderSidebar();
  });
  $('hand-count').textContent = `${run.hand.length} / ${run.handSize}`;
  $('btn-play-hand').disabled = busy || !run.canPlay();
  $('btn-discard').disabled = busy || !run.canDiscard();
  $('btn-sort-rank').disabled = busy;
  $('btn-sort-suit').disabled = busy;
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
  run.played.forEach((c) => {
    const el = buildPlayingCardEl(c);
    if (!plan.evalResult.scoringIds.has(c.uid)) el.classList.add('non-scoring');
    pa.appendChild(el);
  });
  renderPlay();
  renderTopTrays();
  renderSidebar();

  $('hp-name').textContent = plan.evalResult.info.name;
  $('hp-lvl').textContent = `Lv.${run.handLevels[plan.evalResult.id]}`;
  $('hp-chips').textContent = fmtNum(plan.startChips);
  $('hp-mult').textContent = +plan.startMult.toFixed(2);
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
    if (typeof ev.chips === 'number') $('hp-chips').textContent = fmtNum(ev.chips);
    if (typeof ev.mult === 'number') $('hp-mult').textContent = +ev.mult.toFixed(2);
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
  const res = run.finishPlayStep();
  if (res.outcome === 'win') {
    audio.play('win');
    if (res.notes?.length) showBanner(res.notes.join(' ｜ '), 3000);
  } else if (res.outcome === 'gameover') {
    audio.play('lose');
  }
  renderAll();
}

function renderCashout() {
  const co = run.cashout;
  if (!co) return;
  $('btn-cashout').textContent = `領取：$${co.total}`;
  const rows = $('cashout-rows');
  rows.innerHTML = '';
  for (const r of co.rows) {
    const d = document.createElement('div');
    d.className = 'co-row';
    const signs = r.amount <= 10 ? '$'.repeat(r.amount) : `$${r.amount}`;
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

function renderShop() {
  $('reroll-cost').textContent = `$${run.rerollCost}`;
  $('btn-reroll').disabled = run.money < run.rerollCost;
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
    if (it.kind === 'planet' || (it.kind === 'tarot' && TAROT_MAP[it.id].minSel === 0)) {
      const bu = document.createElement('button');
      bu.className = 'card-act-btn cab-use'; bu.textContent = '買並用'; bu.disabled = !can;
      bu.onclick = (e) => {
        e.stopPropagation(); hideTip();
        const res = run.buyShopMain(idx, true);
        if (!res.ok) { spawnPop(el, res.reason || '無法購買', 'pop-mult'); return; }
        audio.play(it.kind === 'planet' ? 'planet' : 'tarot');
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
    const def = PACK_MAP[sp.id];
    const can = run.money >= sp.price;
    const { el, cv } = makeCardShell(sp.uid);
    paintPackCard(cv, def);
    el.addEventListener('mouseenter', (e) => showTip(e, def.name, def.desc, '補充包', def.color));
    const pt = document.createElement('div'); pt.className = 'price-tag' + (can ? '' : ' cant'); pt.textContent = `$${sp.price}`;
    el.appendChild(pt);
    const bar = document.createElement('div'); bar.className = 'card-act-bar';
    const buy = document.createElement('button'); buy.className = 'card-act-btn cab-buy'; buy.textContent = '開啟'; buy.disabled = !can;
    buy.onclick = (e) => {
      e.stopPropagation(); hideTip();
      if (run.buyPack(idx)) { audio.play('tarot'); renderAll(); }
    };
    bar.appendChild(buy); el.appendChild(bar); ptWrap.appendChild(el);
  });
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
    btn.textContent = it.kind === 'tarot' || it.kind === 'planet' ? '使用' : '選擇';
    btn.onclick = (e) => {
      e.stopPropagation(); hideTip();
      const res = run.pickFromPack(idx);
      if (!res.ok) { spawnPop(el, res.reason || '無法選擇', 'pop-mult'); return; }
      audio.play(res.kind === 'planet' ? 'planet' : res.kind === 'tarot' ? 'tarot' : 'buy');
      spawnPop(el, res.msg, 'pop-info');
      renderAll();
    };
    bar.appendChild(btn); el.appendChild(bar); wrap.appendChild(el);
  });

  const hw = $('pack-hand-wrap');
  if (pk.def.kind === 'tarot') {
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
  $('modal-title').textContent = title;
  $('modal-close').classList.toggle('hidden', !closable);
  const body = $('modal-body');
  body.innerHTML = '';
  buildFn(body);
  $('modal-backdrop').classList.remove('hidden');
}
function closeModal() { $('modal-backdrop').classList.add('hidden'); }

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
    if (run && run.vouchers.length > 0) {
      const v = document.createElement('div');
      v.style.cssText = 'font-size:12px;color:#fde047;font-weight:700;margin-top:4px';
      v.textContent = '已啟用優惠券：' + run.vouchers.map((id) => VOUCHER_MAP[id]?.name || id).join('、');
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
        pip.textContent = RANK_LABEL[c.rank] + (c.enh ? '★' : '');
        row.appendChild(pip);
      }
      mat.appendChild(row);
    }
    body.appendChild(mat);
  });
}

function openCollectionModal() {
  openModal(`小丑牌圖鑑（共 ${JOKERS.length} 張）`, (body) => {
    const grid = document.createElement('div'); grid.className = 'coll-grid';
    for (const def of JOKERS) {
      const item = document.createElement('div'); item.className = 'coll-item';
      const { el, cv } = makeCardShell(null);
      paintJokerCard(cv, def);
      item.appendChild(el);
      const ri = RARITY_INFO[def.rarity];
      item.insertAdjacentHTML('beforeend', `<b>${def.name}</b><span class="tt-badge" style="background:${ri.color};margin:0">${ri.name} · $${def.cost}</span><div class="coll-desc">${def.desc({ state: def.init || {} }, null)}</div>`);
      grid.appendChild(item);
    }
    body.appendChild(grid);
  });
}

function openMusicModal() {
  audio.unlock();
  openModal('🎵 小丑牌音樂盒（原創七拍霓虹爵士）', (body) => {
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

    const grid = document.createElement('div'); grid.className = 'track-grid';
    const items = [
      { id: 'auto', name: '✨ 自動跟隨場景', sub: '隨標題／商店／補充包／Boss／結算／無盡自動切換' },
      ...MUSIC_TRACKS,
    ];
    const renderTracks = () => {
      grid.innerHTML = '';
      for (const t of items) {
        const isSel = audio.trackOverride === t.id;
        const isNow = t.id !== 'auto' && audio.getActiveTrackId() === t.id && audio.isBgmPlaying();
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'track-btn' + (isSel ? ' active' : '');
        btn.innerHTML = `<div class="track-btn-name"><span>${t.name}</span><span style="color:var(--gold);font-size:11px">${isSel ? '✓ 已選' : isNow ? '♪ 播放中' : ''}</span></div><div class="track-btn-sub">${t.sub}</div>`;
        btn.onclick = () => {
          audio.unlock();
          if (!audio.isBgmPlaying()) { audio.muted = false; if (audio.bgmLevelIdx === 3) audio.bgmLevelIdx = 1; audio._syncGains(); }
          audio.setTrackOverride(t.id);
          audio.play('btn');
          syncMusicBar();
          renderTracks();
        };
        grid.appendChild(btn);
      }
    };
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
    body.appendChild(list);

    const acts = document.createElement('div'); acts.className = 'end-btns';
    const btnMusic = document.createElement('button'); btnMusic.className = 'b-btn b-blue b-md'; btnMusic.textContent = '🎵 音樂盒（6首）';
    btnMusic.onclick = () => openMusicModal();
    const btnColl = document.createElement('button'); btnColl.className = 'b-btn b-orange b-md'; btnColl.textContent = '🃏 小丑圖鑑';
    btnColl.onclick = () => openCollectionModal();
    const btnNew = document.createElement('button'); btnNew.className = 'b-btn b-red b-md'; btnNew.textContent = '重新開局';
    btnNew.onclick = () => { closeModal(); startNewRun(); };
    const btnHome = document.createElement('button'); btnHome.className = 'b-btn b-dark b-md'; btnHome.textContent = '回主標題';
    btnHome.onclick = () => { closeModal(); renderTitle(); };
    acts.append(btnMusic, btnColl, btnNew, btnHome);
    body.appendChild(acts);
  });
}

function openEndModal(isWin) {
  openModal(isWin ? '🏆 恭喜通關！' : '💀 對局結束', (body) => {
    const mostId = Object.entries(run.handPlayed).sort((a, b) => b[1] - a[1])[0]?.[0] || 'high_card';
    body.innerHTML = `
      <div class="end-card">
        <div class="end-big" style="color:${isWin ? 'var(--gold)' : 'var(--red)'}">${isWin ? '擊敗底注 8！' : '未達盲注目標'}</div>
        <div class="end-stats">
          <div>最高單手得分：<b>${fmtNum(run.stats.bestHand)}</b></div>
          <div>到達底注：<b>Ante ${run.ante}</b></div>
          <div>總出牌次數：<b>${run.stats.handsPlayed}</b></div>
          <div>最常用牌型：<b>${HANDS[mostId].name}</b></div>
        </div>
        <div class="end-btns">
          ${isWin ? '<button id="btn-endless" class="b-btn b-orange b-lg">🔥 進入無盡模式</button>' : ''}
          <button id="btn-end-new" class="b-btn b-blue b-lg">再來一局</button>
          <button id="btn-end-home" class="b-btn b-dark b-md">回主標題</button>
        </div>
      </div>
    `;
    const be = $('btn-endless');
    if (be) be.onclick = () => { closeModal(); run.continueEndless(); renderAll(); };
    $('btn-end-new').onclick = () => { closeModal(); startNewRun(); };
    $('btn-end-home').onclick = () => { closeModal(); renderTitle(); };
  }, false);
}

function startNewRun() {
  audio.unlock(); audio.play('btn');
  run = new BalatroRun(chosenDeck);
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
  const { events } = run.discardSelected();
  for (const ev of events) spawnPop(findCardEl(ev.uid), ev.text, 'pop-info');
  renderAll();
};
$('btn-sort-rank').onclick = () => { if (busy) return; audio.play('card'); run.sortHand('rank'); renderPlay(); };
$('btn-sort-suit').onclick = () => { if (busy) return; audio.play('card'); run.sortHand('suit'); renderPlay(); };
$('btn-cashout').onclick = () => { audio.play('coin'); run.claimCashout(); renderAll(); };
$('btn-reroll').onclick = () => { if (run.rerollShop()) { audio.play('reroll'); renderAll(); } };
$('btn-next-round').onclick = () => { audio.play('btn'); run.leaveShop(); activeTrayUid = null; renderAll(); };
$('btn-pack-skip').onclick = () => { audio.play('btn'); run.skipPack(); renderAll(); };

document.addEventListener('click', () => {
  if (activeTrayUid && run) { activeTrayUid = null; renderTopTrays(); }
});

window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
window.addEventListener('keydown', () => audio.unlock(), { once: true });

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM') {
    audio.unlock();
    audio.toggleMute();
    syncMusicBar();
    return;
  }
  if (!run || busy || !$('modal-backdrop').classList.contains('hidden')) return;
  if (run.phase === 'play') {
    if (e.code === 'Space') { e.preventDefault(); handlePlayHand(); }
    else if (e.code === 'KeyD') $('btn-discard').click();
    else if (e.code === 'KeyS') { run.sortHand(run.sortMode === 'rank' ? 'suit' : 'rank'); renderPlay(); }
  } else if (run.phase === 'shop' && e.code === 'KeyR') {
    $('btn-reroll').click();
  }
});

renderTitle();
