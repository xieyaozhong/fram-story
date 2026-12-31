// Everything between two duels: the backroom and its packs, what a special guest leaves behind, what else happens in a
// night, the shoe and the album, and the sun coming up. ui.js hands over its tools and calls these by name.
import { HANDS, SUITS, SUIT_INFO, RANK_LABEL, SEALS } from '../data.js';
import { SCHOOLS, SCHOOL_MAP, SECRET_AT, LV_CAP } from './schools.js';
import { KIT, KIT_MAP, KIT_EDS, RARITY, maxStars, pc } from './kit.js';
import { MARKS, STAMPS, TRAIN, TYPES, marked } from './table.js';
import { TITLES, STAKES, DAWN } from './guests.js';
import { TICKETS, TICKET_MAP, PACK_MAP, STAR_MAP, INTEREST, GIFT_SKIP, sellOf } from './backroom.js';
import { AFFAIRS, AFFAIR_MAP } from './affairs.js';
import { loadMeta, MARK_NAME, SEAL_NAME } from './game.js';

const tile = (h, key) => h.art(`tile|${key}`);
export const cardText = (c) => `${SUIT_INFO[c.suit].symbol}${RANK_LABEL[c.rank]}`;
// A playing card as markup; the picture is painted by put()
export const face = (h, c, cls = '', attr = '') => `<${attr ? 'button' : 'span'} class="g-card rv-pc ${c.enh ? `enh-${c.enh}` : ''} ${cls}" ${attr} aria-label="${SUIT_INFO[c.suit].name} ${RANK_LABEL[c.rank]}${[MARK_NAME[c.enh], SEAL_NAME[c.seal]].filter(Boolean).map((x) => `，${x}`).join('')}"><span class="card-face">${h.art(`pc|${c.suit}|${c.rank}|${c.enh || ''}`, 'card-canvas')}${c.seal ? `<span class="card-seal seal-${c.seal}">${SEALS[c.seal].sym}</span>` : ''}</span></${attr ? 'button' : 'span'}>`;
const markText = (c) => [c.enh && `${MARKS[c.enh].name}：${MARKS[c.enh].desc}。`, c.seal && `${STAMPS[c.seal].name}：${STAMPS[c.seal].desc}。`].filter(Boolean).join('') || '普通的牌。';
const optText = (d) => d.desc || (d.enh ? `最多 ${d.pick[1]} 張牌變成${MARKS[d.enh].name}：${MARKS[d.enh].desc}。`.replace('最多 1 張', '1 張') : d.suit ? `最多 3 張牌變成${SUIT_INFO[d.suit].name} ${SUIT_INFO[d.suit].symbol}。` : d.seal ? `1 張牌蓋上${STAMPS[d.seal].name}：${STAMPS[d.seal].desc}。` : '');

export function makeRooms(h) {
  const { ui, main, sheetCard, audio, feats, featKit, art, em, put, btn, openSheet, closeSheet, aside, pop, hit, goOn, kitEl, kitDesc, kitArt, kitNow, starsOf, schoolTag, rareTag, edTag } = h;
  const $ = (id) => document.getElementById(id);
  const chips = () => $('rv-chips');
  const news = (l) => (l?.length ? l.map((x) => `<p class="h">${x}</p>`).join('') : '');

  // ===== One 莊家牌 in a list to choose from =====
  function kitLine(o, k, on = false) {
    const g = h.game, d = KIT_MAP[o.id], s = SCHOOL_MAP[g.school], have = g.item(o.id), to = d.now ? 1 : Math.min(maxStars(o.id), (have?.lv || 0) + 1), own = !d.now && g.counts(o.id), lv = g.level(), up = own && !have && lv < LV_CAP;
    return `<button class="rv-rule ${own ? 'own' : ''} ${on ? 'on' : ''}" style="${own ? `--c:${s.color}` : ''}" data-do="opt" data-v="${k}"><span class="pc ${o.ed ? `ed-${o.ed}` : ''}">${kitArt(o.id)}</span><span><b>${d.name}${d.v.length > 1 ? `<small class="stars">${starsOf(to, d.v.length)}</small>` : ''}${have && !d.now ? '<small class="up">升星</small>' : ''}</b><span>${kitDesc(o.id, to)}${o.ed ? `${KIT_EDS[o.ed].name}：${KIT_EDS[o.ed].desc}。` : ''}</span>
      <span class="rv-ofs">${rareTag(o.id)}${edTag(o.ed)}${d.of.map(schoolTag).join('')}${up ? `<i>${s.name} → Lv.${lv + 1}${lv + 1 === SECRET_AT ? '，學會奧義' : ''}</i>` : ''}</span></span></button>`;
  }
  // A full row means something has to go; the infirmary asks who gets up.
  function roomSheet(o, done, back) {
    const g = h.game;
    openSheet(`<h2><small>要放進【${KIT_MAP[o.id].name}】</small>位子滿了，賣掉哪一張？</h2><div class="rv-rules">${g.kit.filter((c) => c.ed !== 'neg').map((c) => `<button class="rv-rule" data-do="out" data-v="${c.id}"><span class="pc ${c.ed ? `ed-${c.ed}` : ''}">${kitArt(c.id)}</span><span><b>${KIT_MAP[c.id].name}<small class="stars">${maxStars(c.id) > 1 ? starsOf(c.lv, maxStars(c.id)) : ''}</small></b><span>${kitDesc(c.id, c.lv)}${kitNow(c.id) ? `<em>${kitNow(c.id)}</em>` : ''}<em>拿回 ${sellOf(c)} 枚</em></span></span></button>`).join('')}</div>${btn('回去', 'back', 'b-dark b-md')}`, (k, id) => { if (k === 'out') done(id); else back(); });
  }
  function whoSheet(done, back) {
    const g = h.game;
    openSheet(`<h2>扶起哪一位？</h2><div class="rv-rules">${g.leaders.map((l, i) => (l.down ? `<button class="rv-rule" data-do="who" data-v="${i}">${h.bossArt(l)}<span><b>${h.leadName(l)}</b><span>${l.lv ? `提拔過 ${l.lv} 次` : '還沒被提拔過'}</span></span></button>` : '')).join('')}</div>${btn('回去', 'back', 'b-dark b-md')}`, (k, i) => { if (k === 'who') done(+i); else back(); });
  }

  // ===== What a special guest leaves behind =====
  function gift() {
    const g = h.game;
    h.scene('bazaar'); audio.play('legend');
    const done = (i, o = {}) => { const c = g.offer[i]; if (!g.takeGift(i, o)) return; audio.play('buy'); featKit(c.id); closeSheet(); goOn(); };
    const act = (k, v) => {
      if (k === 'skip') { g.skipGift(); audio.play('coin'); closeSheet(); goOn(); return; }
      const c = g.offer[v];
      if (c.id === 'medic' && g.fallen() > 1) whoSheet((at) => done(v, { at }), show); else if (g.needsRoom(c)) roomSheet(c, (out) => done(v, { out }), show); else done(v);
    };
    const show = () => openSheet(`<h2><small>貴客留下的東西</small>挑一張，免費</h2><div class="rv-rules">${g.offer.map((o, i) => kitLine(o, i)).join('')}</div>${btn(`都不要，拿 ${GIFT_SKIP} 枚黑籌碼`, 'skip', 'b-dark b-md')}`, act);
    shop(true); show();
  }

  // ===== 後場 =====
  function good(c, i) {
    const g = h.game, d = KIT_MAP[c.id], s = SCHOOL_MAP[g.school], cost = g.kitPrice(c);
    if (c.sold) return '<span class="rv-good sold">賣掉了</span>';
    return `<button class="rv-good ${ui.good === `c${i}` ? 'sel' : ''} ${cost > g.chips ? 'poor' : ''} ${c.ed ? `ed-${c.ed}` : ''}" style="--r:${RARITY[d.r].color};--c:${s.color}" data-act="good" data-v="c${i}" aria-label="${d.name}，${cost} 枚"><span class="price">${cost}</span>${kitArt(c.id)}${!d.now && g.counts(c.id) ? `<span class="dep">${em(s.icon)}</span>` : ''}${g.item(c.id) ? '<span class="up">升星</span>' : ''}<span class="nm">${d.name}<small>${c.ed ? KIT_EDS[c.ed].name : RARITY[d.r].name}</small></span></button>`;
  }
  function shop(quiet = false) {
    const g = h.game, S = g.shop || { cards: [], packs: [], rolls: 0 }, open = g.phase === 'shop';
    if (!quiet) h.scene('bazaar', h.dim(h.hour()), 0.26);
    const t = g.ticketOut ? TICKET_MAP[g.ticketOut] : null, marks = g.shoe.filter(marked).length, top = main.querySelector('.rv-scroll')?.scrollTop || 0;
    put(main, `${h.topBar('後場')}
      <div class="rv-scroll rv-shop">${h.kitRow()}
        <div class="rv-shelf"><div class="rv-h">貨架 <button class="b-btn b-green b-xs" data-act="reroll" ${open && g.chips >= g.rerollCost() ? '' : 'disabled'}>換一批　${open ? g.rerollCost() : 0} 枚</button></div>
        <div class="rv-goods" style="--n:${Math.max(3, S.cards.length)}">${S.cards.map(good).join('') || '<span class="rv-good sold"></span>'.repeat(3)}</div></div>
        <div class="rv-shelf"><div class="rv-h">優惠券・補充包 <small>包裝拆了就用掉</small></div>
        <div class="rv-goods low" style="--n:3">${t ? `<button class="rv-good ticket ${ui.good === 't' ? 'sel' : ''} ${g.ticketPrice() > g.chips ? 'poor' : ''}" data-act="good" data-v="t" aria-label="優惠券：${t.name}，${g.ticketPrice()} 枚"><span class="price">${g.ticketPrice()}</span>${tile(h, t.id)}<span class="nm">${t.name}<small>優惠券</small></span></button>` : '<span class="rv-good sold">下一幕再來</span>'}
          ${S.packs.map((p, i) => { const d = PACK_MAP[p.id]; return p.sold ? '<span class="rv-good sold">拆掉了</span>' : `<button class="rv-good pack ${ui.good === `p${i}` ? 'sel' : ''} ${g.packPrice(p) > g.chips ? 'poor' : ''}" data-act="good" data-v="p${i}" aria-label="${d.name}，${g.packPrice(p)} 枚"><span class="price">${g.packPrice(p) || '免費'}</span>${tile(h, d.id)}<span class="nm">${d.name.replace('補充包', '包')}<small>${d.show + (g.has('big_pack') ? 1 : 0)} 選 ${d.take}</small></span></button>`; }).join('')}</div></div>
        <div class="rv-card rv-info" aria-live="polite">${info()}</div>${h.knownRow()}</div>
      <div class="rv-foot"><button class="b-btn b-blue b-md" data-act="pocket">${em('shoe')}牌靴 ${g.shoe.length}<small>${marks ? `${marks} 張動過手腳` : '還是一副新牌'}</small></button><button class="b-btn b-red b-lg" data-act="leave">${g.back ? '回到牌桌' : '離開後場'}</button></div>`);
    main.querySelector('.rv-scroll').scrollTop = top;
    if (!quiet) feats.fire('r_state', { game: g });
  }
  function info() {
    const g = h.game, S = g.shop, k = ui.good, i = +(k || '').slice(1), s = SCHOOL_MAP[g.school];
    const buy = (label, ok, cls = 'b-gold') => `<button class="b-btn ${cls} b-xs" data-act="buy" ${ok ? '' : 'disabled'}>${label}</button>`;
    if (S && k?.[0] === 'c' && S.cards[i] && !S.cards[i].sold) {
      const c = S.cards[i], d = KIT_MAP[c.id], have = g.item(c.id), to = d.now ? 1 : Math.min(maxStars(c.id), (have?.lv || 0) + 1), cost = g.kitPrice(c), full = g.needsRoom(c), lv = g.level(), own = !d.now && g.counts(c.id) && !have && lv < LV_CAP;
      return `<h4>${d.name}${d.v.length > 1 ? `<small class="stars">${starsOf(to, d.v.length)}</small>` : ''}${buy(full ? `換掉一張　${cost} 枚` : `買下　${cost} 枚`, g.chips >= cost || full)}</h4><p>${kitDesc(c.id, to)}</p>${c.ed ? `<p class="w">${KIT_EDS[c.ed].name}：${KIT_EDS[c.ed].desc}。</p>` : ''}
        <div class="rv-ofs l">${rareTag(c.id)}${edTag(c.ed)}${d.of.map(schoolTag).join('')}${own ? `<i>${s.name} → Lv.${lv + 1}${lv + 1 === SECRET_AT ? '，學會奧義' : ''}</i>` : ''}</div>`;
    }
    if (S && k === 't' && g.ticketOut) { const t = TICKET_MAP[g.ticketOut]; return `<h4>${t.name}<small>優惠券・整晚有效</small>${buy(`兌換　${g.ticketPrice()} 枚`, g.chips >= g.ticketPrice())}</h4><p>${aside(t.desc)}</p>`; }
    if (S && k?.[0] === 'p' && S.packs[i] && !S.packs[i].sold) { const p = S.packs[i], d = PACK_MAP[p.id], n = g.packPrice(p); return `<h4>${d.name}<small>馬上拆開</small>${buy(n ? `拆開　${n} 枚` : '免費拆開', g.chips >= n)}</h4><p>${d.desc.replace(/從 \d/, `從 ${d.show + (g.has('big_pack') ? 1 : 0)}`)}</p>`; }
    const n = Math.floor(g.chips / INTEREST), cap = g.has('seed_money') ? 10 : 5;
    return `${news(S?.news)}<p>點一下東西，看它能做什麼。</p><p class="w">手上有 ${g.chips} 枚黑籌碼。照這樣留到下一次結帳，利息是 ${Math.min(cap, n)} 枚（每 ${INTEREST} 枚生 1 枚，最多 ${cap} 枚）。</p>`;
  }
  const done = () => { ui.good = null; shop(); };
  function act(a, b) {
    const g = h.game;
    if (a === 'good') { ui.good = ui.good === b.dataset.v ? null : b.dataset.v; audio.play(ui.good ? 'select' : 'deselect'); shop(true); return; }
    if (a === 'reroll') { if (g.reroll()) { audio.play('reroll'); feats.add('r_rolls'); ui.good = null; shop(); } else { audio.play('debuff'); h.poor(); } return; }
    if (a === 'leave') { audio.play('btn'); ui.good = null; if (g.leave()) goOn(); return; }
    const k = ui.good; if (a !== 'buy' || !k) return;
    const i = +k.slice(1);
    if (k === 't') { const id = g.buyTicket(); if (!id) { audio.play('debuff'); h.poor(); return; } audio.play('buy'); feats.put('r_tickets', id); done(); pop(chips(), TICKET_MAP[id].name, 'pop-gold'); return; }
    if (k[0] === 'p') { if (!g.buyPack(i)) { audio.play('debuff'); h.poor(); return; } audio.play('story'); feats.add('r_packs'); ui.good = null; shop(); pack(); return; }
    const c = g.shop.cards[i], take = (o = {}) => { if (!g.buyCard(i, o)) { audio.play('debuff'); shop(); h.poor(); return; } audio.play('buy'); featKit(c.id); done(); hit(kitEl(c.id)); };
    if (c.id === 'medic' && g.fallen() > 1) whoSheet((at) => { closeSheet(); take({ at }); }, closeSheet);
    else if (g.needsRoom(c)) roomSheet(c, (out) => { const x = g.item(out); if (g.chips + sellOf(x) < g.kitPrice(c)) { audio.play('debuff'); pop(sheetCard.querySelector(`[data-v="${out}"]`), '黑籌碼不夠', 'pop-mult'); return; } g.sellCard(out); closeSheet(); take(); }, closeSheet);
    else take();
  }
  function enter() { ui.good = null; closeSheet(); shop(); if (h.game.pack) pack(); }

  // ===== A pack, wide open =====
  function pack() {
    const g = h.game, P = g.pack, D = PACK_MAP[P.id], st = { sel: null, uids: [], said: null };
    const cards = () => g.onTable(), defs = P.opts.map((o) => g.packDef(o)), aims = defs.some((d) => d?.pick) || D.kind === 'spectral';
    const over = () => { g.closePack(); closeSheet(); done(); };
    const ready = () => { if (st.sel === null) return false; const d = defs[st.sel]; return !d?.pick || (st.uids.length >= d.pick[0] && st.uids.length <= d.pick[1]); };
    function row(o, i) {
      if (o.taken) return '';
      const on = st.sel === i, d = defs[i];
      if (D.kind === 'kit') return kitLine(o, i, on);
      if (D.kind === 'card') return `<button class="rv-rule ${on ? 'on' : ''}" data-do="opt" data-v="${i}">${face(h, o)}<span><b>${SUIT_INFO[o.suit].name} ${RANK_LABEL[o.rank]}</b><span>${markText(o)}</span></span></button>`;
      if (D.kind === 'planet') { const p = STAR_MAP[o.id], lv = g.levels[p.hand] || 1; return `<button class="rv-rule ${on ? 'on' : ''}" data-do="opt" data-v="${i}">${tile(h, o.id)}<span><b>${p.name}<small>${HANDS[p.hand].name}</small></b><span>Lv.${lv} → Lv.${lv + 1}：打出${HANDS[p.hand].name}時，倍率 +${pc(TRAIN[p.hand] * lv)}。</span><em>今晚打過 ${g.count[p.hand] || 0} 次</em></span></button>`; }
      return `<button class="rv-rule ${on ? 'on' : ''}" data-do="opt" data-v="${i}">${tile(h, o.id)}<span><b>${d.name}</b><span>${aside(optText(d))}</span></span></button>`;
    }
    function show() {
      const d = st.sel === null ? null : defs[st.sel], rest = P.left > 0 && P.opts.some((o) => !o.taken);
      const ask = d?.pick ? (d.pick[0] === d.pick[1] ? `選 ${d.pick[1]} 張牌` : `選 1～${d.pick[1]} 張牌`) : '';
      openSheet(`<h2><small>${D.name}</small>${rest ? `挑 ${P.left} 張${aims ? '，用在牌靴上' : ''}` : '收好了'}</h2>${st.said ? st.said.map((x) => `<p class="q gold">${x}</p>`).join('') : ''}
        ${aims && P.table.length ? `<div class="rv-spread">${cards().map((c) => face(h, c, st.uids.includes(c.uid) ? 'go' : '', `data-do="card" data-v="${c.uid}" aria-pressed="${st.uids.includes(c.uid)}"`)).join('')}</div><p class="c sm">${rest ? (ask ? `${ask}${d.id === 'death' ? '：先選要變的，再選要抄的' : ''}` : '從牌靴裡翻出來的 8 張牌') : ''}</p>` : ''}
        ${rest ? `<div class="rv-rules">${P.opts.map(row).join('')}</div><div class="rv-stick"><button class="b-btn b-gold b-md" data-do="use" ${ready() ? '' : 'disabled'}>${st.sel === null ? '先挑一張' : ready() ? (D.kind === 'kit' || D.kind === 'card' ? '拿這張' : '用這張') : ask}</button>${btn(st.said ? '夠了' : '都不要', 'skip', 'b-dark b-md')}</div>` : btn('好', 'skip')}`, act2);
    }
    function use(at = null) {
      const o = P.opts[st.sel], said = g.choose(st.sel, st.uids, at);
      if (!said) { audio.play('debuff'); return; }
      audio.play({ tarot: 'tarot', planet: 'planet', spectral: 'spectral' }[D.kind] || 'buy');
      if (D.kind === 'kit') featKit(o.id);
      for (const c of g.kit) feats.put('r_kit', c.id);
      if (D.kind === 'planet') feats.best('r_level', Math.max(...Object.values(g.levels), 1));
      feats.fire('r_card', { game: g, id: o.id });
      Object.assign(st, { sel: null, uids: [], said });
      shop(true); show();
    }
    function act2(k, v) {
      if (k === 'skip') { over(); return; }
      if (k === 'opt') { st.sel = st.sel === +v ? null : +v; const d = defs[+v]; if (st.sel !== null && d?.pick) st.uids = st.uids.slice(0, d.pick[1]); audio.play('select'); show(); }
      else if (k === 'card') {
        const d = st.sel === null ? null : defs[st.sel], max = d?.pick ? d.pick[1] : Math.max(1, ...defs.map((x) => x?.pick?.[1] || 0));
        st.uids = st.uids.includes(v) ? st.uids.filter((u) => u !== v) : [...st.uids, v].slice(-max); audio.play('select'); show();
      } else if (k === 'use') {
        const o = P.opts[st.sel];
        if (D.kind === 'kit' && o.id === 'medic' && g.fallen() > 1) whoSheet((at) => use(at), show);
        else if (D.kind === 'kit' && g.needsRoom(o)) roomSheet(o, (out) => { const c = g.item(out); g.chips += sellOf(c); g.kit.splice(g.kit.indexOf(c), 1); use(); }, show);
        else use();
      }
    }
    show();
  }

  // ===== 夜裡的事 =====
  function affair() {
    const g = h.game, a = AFFAIR_MAP[g.affair.id];
    h.scene('midnight', h.dim(h.hour()), 0.2);
    const bar = () => put(main, `${h.topBar('夜裡的事')}<div class="rv-scroll">${h.kitRow()}</div>`);
    const act3 = (k, v) => {
      if (k === 'go') { g.affairDone(); closeSheet(); goOn(); return; }
      if (k !== 'do') return;
      const before = g.chips, out = g.decide(+v); if (!out) { audio.play('debuff'); return; }
      feats.put('r_affairs', a.id); for (const c of g.kit) feats.put('r_kit', c.id);
      audio.play(g.chips > before ? 'coin' : 'tarot'); bar(); show();
    };
    const show = () => openSheet(`<h2><small>夜裡的事</small>${a.name}</h2><div class="rv-pic">${art(`ev|${a.art}`)}</div><p class="c">${aside(a.text)}</p>${g.affair.done ? `${g.affair.done.map((x) => `<p class="q gold">${x}</p>`).join('')}${btn('回到樓梯口', 'go')}`
      : `<div class="rv-rules">${a.choices.map((c, i) => `<button class="rv-rule plain" data-do="do" data-v="${i}" ${g.canDecide(i) ? '' : 'disabled'}><span><b>${c.label}${c.cost ? `<small class="cost">${c.cost} 枚</small>` : ''}</b><span>${aside(c.desc)}</span>${g.canDecide(i) ? '' : `<em class="no">${g.chips < (c.cost || 0) ? '黑籌碼不夠' : { room: '莊家牌的位子滿了', kit: '你沒有莊家牌', plain: '沒有可以加的莊家牌', star: '沒有可以升星的莊家牌' }[c.need]}</em>`}</span></button>`).join('')}</div>`}`, act3);
    if (!g.affair.done) audio.play('story');
    bar(); show();
  }

  // ===== The shoe, the hand types, the tickets on the wall =====
  const tabs = (l, cur) => `<div class="rv-tabs" style="--n:${l.length}" role="tablist">${l.map(([k, n]) => `<button role="tab" aria-selected="${k === cur}" class="${k === cur ? 'on' : ''}" style="--c:#8a6018" data-do="tab" data-v="${k}"><span>${n}</span></button>`).join('')}</div>`;
  const pocketAct = (k, v) => { if (k === 'tab') { pocket(v); sheetCard.scrollTop = 0; } };
  function pocket(tab = 'shoe') {
    const g = h.game, left = g.phase === 'duel' ? new Set(g.table.draw.map((c) => c.uid)) : null; let body = '';
    if (tab === 'shoe') {
      const n = (f) => g.shoe.filter(f).length;
      body = `<div class="rv-stats c"><span>${g.shoe.length} 張</span><span>人頭牌 ${n((c) => c.rank >= 11 && c.rank <= 13)}</span><span>動過手腳 ${n(marked)}</span>${left ? `<span>還沒發出來 ${left.size}</span>` : ''}</div>
        ${SUITS.map((s) => { const l = g.shoe.filter((c) => c.suit === s).sort((a, b) => b.rank - a.rank); return l.length ? `<div class="rv-fan" style="--k:${l.length}">${l.map((c) => face(h, c, left && !left.has(c.uid) ? 'used' : '')).join('')}</div>` : ''; }).join('')}
        ${Object.keys(MARKS).filter((k) => n((c) => c.enh === k)).map((k) => `<p class="sm"><b>${MARKS[k].name} ×${n((c) => c.enh === k)}</b>　${MARKS[k].desc}。</p>`).join('')}${Object.keys(STAMPS).filter((k) => n((c) => c.seal === k)).map((k) => `<p class="sm"><b>${STAMPS[k].name} ×${n((c) => c.seal === k)}</b>　${STAMPS[k].desc}。</p>`).join('')}
        ${n(marked) ? '' : '<p class="c sm">在後場拆補充包，可以替牌加上增強和蠟封，也可以把用不到的牌拿掉。</p>'}`;
    } else if (tab === 'types') body = `<ul class="rv-types">${[...TYPES].sort((a, b) => TRAIN[a] - TRAIN[b]).map((t) => { const lv = g.levels[t] || 1; return `<li class="${lv > 1 ? 'up' : ''}"><i>Lv.${lv}</i><span>${HANDS[t].name}<small>${HANDS[t].chips} × ${HANDS[t].mult}</small></span><b>${lv > 1 ? `+${pc(TRAIN[t] * (lv - 1))}` : '—'}</b><em>${g.count[t] || 0} 次</em></li>`; }).join('')}</ul><p class="c sm">星球牌會讓牌型升級。打出升過級的牌型，你的自身倍率就會提高。</p>`;
    else body = g.tickets.length ? `<div class="rv-list">${g.tickets.map((id) => `<div>${tile(h, id)}<span><b>${TICKET_MAP[id].name}</b><br>${aside(TICKET_MAP[id].desc)}${id === 'blank' ? (g.blankDone ? '（已經浮出字了：位子 +1）' : `（已經趕走 ${g.blankN || 0} 位）`) : ''}</span></div>`).join('')}</div>` : '<p class="c">牆上還沒有優惠券。每一幕的後場都有一張可以兌換。</p>';
    openSheet(`<h2>牌靴</h2>${tabs([['shoe', '牌靴'], ['types', '牌型'], ['tickets', '優惠券']], tab)}${body}${btn('收起來', 'close', 'b-dark b-md')}`, pocketAct, true);
  }

  // ===== 圖鑑 =====
  const albumAct = (k, v) => { if (k === 'tab') { ui.page = null; album(v); sheetCard.scrollTop = 0; } else if (k === 'page') { ui.page = ui.page === v ? null : v; album(ui.album); } };
  function album(tab = 'kit') {
    ui.album = tab;
    const m = loadMeta(); let body = '';
    if (tab === 'kit') {
      const got = KIT.filter((c) => m.kit[c.id] || c.now), p = ui.page && KIT_MAP[ui.page], know = p && (m.kit[p.id] || p.now);
      body = `<div class="rv-card rv-page">${p ? `<h4>${know ? p.name : '還沒拿過'}<small>${RARITY[p.r].name}</small></h4><p>${aside(p.desc(p.v[(m.kit[p.id] || 1) - 1]))}</p><div class="rv-ofs l">${p.of.map(schoolTag).join('') || '<small>不屬於任何流派</small>'}</div>` : `<h4>${got.length} / ${KIT.length} 種</h4><p class="w">點一張看它的效果。星星是你拿過的最高星數。</p>`}</div>
        ${[1, 2, 3, 4].map((r) => { const l = KIT.filter((c) => c.r === r); return `<h3>${RARITY[r].name}<small>${l.filter((c) => m.kit[c.id] || c.now).length} / ${l.length}</small></h3><div class="rv-album">${l.map((c) => `<button class="${m.kit[c.id] || c.now ? '' : 'off'} ${ui.page === c.id ? 'on' : ''}" style="--r:${RARITY[r].color}" data-do="page" data-v="${c.id}" aria-label="${m.kit[c.id] || c.now ? c.name : '還沒拿過的莊家牌'}">${kitArt(c.id)}${m.kit[c.id] && c.v.length > 1 ? `<i>${'★'.repeat(m.kit[c.id])}</i>` : ''}<b>${m.kit[c.id] || c.now ? c.name : '？'}</b></button>`).join('')}</div>`; }).join('')}`;
    } else if (tab === 'vip') body = `<p class="c sm">趕走過 ${TITLES.filter((t) => m.titles[t.id]).length} / ${TITLES.length} 種</p><div class="rv-list">${TITLES.map((t) => { const n = m.titles[t.id]; return `<div class="${n ? '' : 'off'}">${art(`ev|${t.art}`)}<span><b>${n ? t.name : '？？？'}</b>${n ? `<em>${n} 次</em>` : ''}${t.final ? `<em>第 ${DAWN} 位</em>` : ''}<br>${n ? aside(t.desc) : '還沒趕走過這種貴客。'}</span></div>`; }).join('')}</div>`;
    else if (tab === 'night') body = `<p class="c sm">遇過 ${AFFAIRS.filter((a) => m.affairs[a.id]).length} / ${AFFAIRS.length} 件</p><div class="rv-list">${AFFAIRS.map((a) => `<div class="${m.affairs[a.id] ? '' : 'off'}">${art(`ev|${a.art}`)}<span><b>${m.affairs[a.id] ? a.name : '？？？'}</b><br>${m.affairs[a.id] ? aside(a.text) : '還沒遇過。'}</span></div>`).join('')}</div>`;
    else body = `<p class="c sm">每種流派撐到天亮過的最高桌檔</p><ul class="rv-lines rv-dawns">${SCHOOLS.map((s) => { const n = m.dawns[s.id] || 0, t = STAKES[n - 1]; return `<li><span style="--c:${s.color}">${em(s.icon, s.color)}${s.name}</span>${t ? `<b class="st" style="--c:${t.color};--i:${t.ink}">${t.name}</b>` : '<b class="none">還沒有</b>'}</li>`; }).join('')}</ul>`;
    openSheet(`<h2>圖鑑</h2>${tabs([['kit', '莊家牌'], ['vip', '貴客'], ['night', '夜裡的事'], ['stake', '桌檔']], tab)}${body}${btn('關上', 'close', 'b-dark b-md')}`, albumAct, true);
  }

  // ===== The sun comes up =====
  function dawn() {
    const g = h.game, o = g.report || {}, t = STAKES[g.tier - 1], next = o.newStake ? STAKES[o.newStake - 1] : null;
    h.scene('victory', { c1: [0.78, 0.48, 0.14], c2: [0.55, 0.16, 0.30], c3: [0.10, 0.05, 0.08] }, 0.5);
    audio.play('legend');
    put(main, `${h.topBar('天亮了')}<div class="rv-scroll">${h.kitRow()}</div>`);
    openSheet(`<h2><small>${t.name}・${SCHOOL_MAP[g.school].name}</small>天亮了</h2><div class="rv-pic big sun">${tile(h, 'sun')}</div><p class="q">${DAWN} 位挑戰者，一位都沒有留下來。</p>
      <p class="c">你把椅子靠好，關掉最後一盞燈。<br>霓虹塔，今晚還是你的。</p>
      <ul class="rv-lines"><li><span>還站著的首領</span><b>${g.standing().length} 位</b></li><li><span>你的最高一手</span><b>${h.fmt(g.stats.best)}</b></li><li><span>大勝</span><b>${g.stats.routs} 場</b></li></ul>
      ${next ? `<p class="q gold">可以坐${next.name}了：${next.desc}</p>` : ''}
      ${btn('打烊', 'close-up')}${btn('加班：看看還能撐幾位', 'more', 'b-orange b-md')}`, (k) => {
      if (k === 'close-up') { g.closeUp(); closeSheet(); h.endSheet(); }
      if (k === 'more') { g.keepOpen(); closeSheet(); goOn(); }
    });
  }
  return { enter, shop, act, gift, affair, dawn, pocket, album };
}
export { TICKETS };
