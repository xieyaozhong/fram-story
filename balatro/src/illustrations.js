// The pictures of both games, painted once they are there (kept.js fetches them and keeps them on the device).
// Requests are shared across views. Repainting a canvas (even as a locked silhouette or a number card)
// cancels its previous pending draw.
import { href, within, checked, first, saveFirst, note, kept, keep, same, download, next, hurry, queueAhead, dropAhead } from './kept.js';
const images = new Map(); // path -> its entry
const pending = new WeakMap(); // canvas -> the draw it is waiting for

// ===== Loading =====
function decoded(buf) {
  const img = new Image(), url = URL.createObjectURL(new Blob([buf], { type: 'image/webp' }));
  // WebKit can fire load before the WebP is drawable, so wait for decode() too.
  // decode() itself can reject on some WebKit builds even though the image is
  // fine; that must not count as a failure, or the card would stay on the
  // old vector art for the rest of the session.
  return new Promise((resolve, reject) => {
    img.onload = () => Promise.resolve(img.decode?.()).catch(() => {}).then(resolve);
    img.onerror = reject;
    img.decoding = 'async';
    img.src = url;
  }).then(() => {
    if (!img.naturalWidth) throw new Error('empty image');
    return img;
  }).finally(() => URL.revokeObjectURL(url));
}
async function fresh(entry) {
  const buf = await download(entry);
  entry.img = await decoded(buf);
  keep(entry.path, buf);
  note(entry.path);
}
async function load(entry) {
  const buf = await within(1500, kept(entry.path));
  if (!buf) return fresh(entry);
  const answer = checked.has(entry.path) || same(entry.path, buf);
  const [old, now] = await Promise.all([decoded(buf).catch(() => null), within(1200, answer)]);
  if (!old || now === false) { // redrawn: the old one is shown only if the new one cannot be had
    try { return await fresh(entry); } catch (err) { if (!old) throw err; }
  }
  entry.img = old;
  if (now) note(entry.path);
  else if (now === null) recheck(entry, answer);
}
// No answer in time, so the kept picture is on the screen. Should the server have another one after all,
// that is painted over it.
function recheck(entry, answer) {
  entry.shown = new Map(); // canvas -> how it was drawn
  answer.then(async (now) => {
    if (now) note(entry.path);
    if (now !== false) return;
    await fresh(entry);
    for (const [canvas, draw] of entry.shown) if (canvas.isConnected && pending.get(canvas) === draw) draw(entry.img);
  }).catch(() => {}).then(() => { entry.shown = null; });
}

function entryFor(path) {
  let entry = images.get(path);
  if (!entry) {
    entry = { path, img: null, ready: false, begun: false, wanted: 0, shown: null, begin: () => begin(entry) };
    entry.loading = new Promise((done) => { entry.done = done; });
    images.set(path, entry);
  }
  return entry;
}
function begin(entry) {
  entry.begun = true;
  load(entry).then(() => { entry.ready = true; }, () => { images.delete(entry.path); /* retry on the next visit */ }).then(entry.done);
}
// A canvas asks for this one now: those of the latest screen come before the others
let screen = 0, sameScreen = false;
function want(entry) {
  if (!sameScreen) { screen++; sameScreen = true; setTimeout(() => { sameScreen = false; }); }
  if (!entry.wanted) hurry(entry);
  entry.wanted = screen;
  if (entry.begun) { next(); return; } // it may have been waiting its turn with the ones fetched ahead
  dropAhead(entry);
  begin(entry);
}

// The page runs this module before all others (see its head), so the pictures of the first screen are on
// their way while the game itself is still being loaded.
for (const path of first) want(entryFor(path));
let opening = new Set(); // what the first screen turns out to show this time
function opens(path) {
  if (!opening?.size) setTimeout(() => { saveFirst([...opening].slice(0, 20)); opening = null; });
  opening.add(path);
}

// Start downloading images ahead of time (shared with later paints), in this order and before those already queued.
export function preloadImages(paths) {
  queueAhead([...new Set(paths)].filter(Boolean).map(entryFor).filter((entry) => !entry.begun));
}

// Paint `draw(img)` as soon as the illustration is ready.
// - ready: draws now and returns true.
// - still loading: with `opts.placeholder`, paints that now (in the new card
//   style, so the old vector art never flashes) and returns true; without it,
//   returns false so the caller paints its synchronous fallback.
// - the download fails: `opts.fallback` (the old vector art) is painted instead.
export function paintWhenReady(canvas, path, draw, opts = {}) {
  pending.delete(canvas);
  if (!path) return false;
  if (opening) opens(path);
  const entry = entryFor(path);
  const show = () => {
    draw(entry.img);
    if (entry.shown) { pending.set(canvas, draw); entry.shown.set(canvas, draw); }
  };
  if (entry.ready) {
    show();
    return true;
  }
  want(entry);
  pending.set(canvas, draw);
  entry.loading.then(() => {
    if (pending.get(canvas) !== draw) return;
    pending.delete(canvas);
    if (entry.ready) show();
    else if (opts.fallback) opts.fallback();
  });
  if (opts.placeholder) {
    opts.placeholder();
    return true;
  }
  return false; // paint the synchronous vector fallback while loading
}
