// 成就: the medal, the notice that slides in when one is earned, and the page that lists them all.
// Used by both games; styles are the .ach-* rules in style.css.
import { SETS, TIERS, listOf } from './achievements.js';
import { paintTile } from './cardArt.js';
import { paintBoss } from './bosses.js';
import { paintCharacter } from './characters.js';

export function paintMedal(canvas, art) {
  const [kind, id] = art.split('|');
  if (kind === 'boss') paintBoss(canvas, id, false, 'avatar');
  else if (kind === 'char') paintCharacter(canvas, id, false, 'avatar');
  else paintTile(canvas, art, 160);
}
function medal(a, got) {
  const el = document.createElement('div');
  el.className = `ach-medal t${a.tier}${got ? '' : ' off'}`;
  if (a.secret && !got) { el.textContent = '？'; return el; }
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  paintMedal(cv, a.art);
  el.appendChild(cv);
  return el;
}

// ===== The notice =====
let stack = null;
const waiting = [];
let showing = false;
// list: what was just earned. quiet: handed out for old records, so one line covers them all.
export function announce(list, quiet, { play = () => {}, open = () => {} } = {}) {
  if (!list.length) return;
  if (quiet) waiting.push({ quiet: true, list, play, open });
  else for (const a of list) waiting.push({ a, play, open });
  if (!showing) next();
}
function next() {
  const w = waiting.shift();
  if (!w) { showing = false; return; }
  showing = true;
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'ach-stack';
    stack.setAttribute('role', 'status');
    document.body.appendChild(stack);
  }
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'ach-toast';
  const text = document.createElement('span');
  if (w.quiet) {
    const top = [...w.list].sort((x, y) => y.tier - x.tier)[0];
    el.appendChild(medal(top, true));
    text.innerHTML = `<small>依照過去的紀錄</small><b>補發 ${w.list.length} 項成就</b>`;
  } else {
    el.appendChild(medal(w.a, true));
    text.innerHTML = `<small>成就解鎖・${TIERS[w.a.tier].name}</small><b>${w.a.name}</b><i>${w.a.desc}</i>`;
  }
  el.appendChild(text);
  stack.appendChild(el);
  w.play();
  const stay = waiting.length > 2 ? 1500 : 3400;
  let gone = false;
  const leave = () => {
    if (gone) return;
    gone = true;
    el.classList.add('leave');
    setTimeout(() => { el.remove(); next(); }, 240);
  };
  el.onclick = () => { waiting.length = 0; leave(); w.open(); };
  setTimeout(leave, stay);
}

// ===== The page =====
const TABS = { main: '小丑牌', rev: '反向小丑牌' };
// books: { main, rev }; first: the tab to open with. Fills `root`.
export function renderAchievements(root, books, first = 'main') {
  root.classList.add('ach-page');
  const draw = (tab) => {
    const book = books[tab];
    book.read(); // the other game may have added to it since
    root.replaceChildren();
    const tabs = document.createElement('div');
    tabs.className = 'ach-tabs';
    for (const [k, name] of Object.entries(TABS)) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = k === tab ? 'on' : ''; b.setAttribute('aria-pressed', String(k === tab));
      b.innerHTML = `${name}<small>${books[k].done()} / ${books[k].total()}</small>`;
      b.onclick = () => { draw(k); root.querySelector('.ach-tabs .on')?.focus({ preventScroll: true }); };
      tabs.appendChild(b);
    }
    const done = book.done(), total = book.total(), up = book.nextTitle();
    const head = document.createElement('div');
    head.className = 'ach-head';
    head.innerHTML = `<div><small>稱號</small><b>${book.title()}</b></div><div class="ach-bar"><i style="width:${(done / total) * 100}%"></i></div>
      <small>${up ? `再解鎖 ${up[0] - done} 項，稱號變成「${up[1]}」` : '所有稱號都拿到了'}</small>`;
    root.append(tabs, head);
    for (const g of SETS[tab]) {
      const n = g.list.filter((a) => book.has(a.id)).length;
      const h = document.createElement('h3');
      h.className = 'ach-cat';
      h.innerHTML = `${g.cat}<small>${n} / ${g.list.length}</small>`;
      const box = document.createElement('div');
      box.className = 'ach-list';
      for (const a of g.list) {
        const got = book.has(a.id), hide = a.secret && !got, p = book.progress(a);
        const row = document.createElement('div');
        row.className = `ach-row${got ? ' got' : ''}`;
        const t = document.createElement('div');
        t.className = 'ach-text';
        t.innerHTML = `<b>${hide ? '？？？' : a.name}</b><span>${hide ? '隱藏成就，解鎖之後才看得到。' : a.desc}</span>`
          + (got ? `<em>${new Date(book.store.got[a.id]).toLocaleDateString('zh-TW')} 解鎖</em>`
            : p && p[1] > 1 && !hide ? `<div class="ach-prog"><div class="ach-bar"><i style="width:${(p[0] / p[1]) * 100}%"></i></div><small>${p[0].toLocaleString()} / ${p[1].toLocaleString()}</small></div>` : '');
        row.append(medal(a, got), t);
        box.appendChild(row);
      }
      root.append(h, box);
    }
  };
  draw(first);
}
export { listOf };
