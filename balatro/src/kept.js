// Files of the game that stay on the device (pictures and music): fetched in the order they are needed, and
// only once. GitHub Pages lets a browser keep a file for ten minutes only, and every deployment gives every
// file a new tag, so after each update the browser fetched all of them again, changed or not. They are kept in
// Cache Storage instead. The first time one is used after an update, its length and last KB are compared with
// the server's: any change to a WebP or a recording shows there, so a redrawn picture never stays the old one.
export const href = (path) => new URL(path, import.meta.url).href;
const pause = (ms) => new Promise((done) => setTimeout(done, ms, null));
export const within = (ms, promise) => Promise.race([promise, pause(ms)]); // null when it takes longer

// ===== The store =====
const TAIL = 1024;
const shelf = (async () => caches.open('jester-pictures-v1'))().catch(() => null); // null: nothing can be kept here

// What to know at the next visit: which files were already compared since this version of the page went live,
// and which pictures its first screen shows
const NOTE = `jester_pictures_v1:${globalThis.location?.pathname.replace(/[^/]*$/, '')}`;
const live = globalThis.document?.lastModified; // a new one with every deployment
export const checked = new Set();
export let first = [];
let since = Date.now(), noting = 0;
try {
  const old = JSON.parse(localStorage.getItem(NOTE));
  if (Array.isArray(old.first)) first = old.first;
  if (old.live === live && Date.now() - old.since < 6 * 3600e3) { since = old.since; for (const path of old.checked) checked.add(path); }
} catch {}
export function saveFirst(paths) { first = paths; saveNote(); }
function saveNote() {
  noting ||= setTimeout(() => { noting = 0; try { localStorage.setItem(NOTE, JSON.stringify({ live, since, first, checked: [...checked] })); } catch {} }, 300);
}
export function note(path) {
  if (checked.has(path) || Date.now() - Date.parse(live) < 600e3) return; // just deployed: a server may still hand out the files from before, so look again next time
  checked.add(path);
  saveNote();
}

export async function kept(path) {
  try { return await (await (await shelf).match(href(path))).arrayBuffer(); } catch { return null; }
}
export async function keep(path, buf) {
  try { await (await shelf).put(href(path), new Response(buf)); } catch {}
}
// true: the server has the same file. false: it has changed. null: no answer.
export async function same(path, buf) {
  try {
    const res = await fetch(href(path), { cache: 'no-store', headers: { Range: `bytes=-${TAIL}` }, signal: AbortSignal.timeout?.(20e3) });
    if (!res.ok) return null;
    const theirs = new Uint8Array(await res.arrayBuffer());
    const size = res.status === 206 ? Number(res.headers.get('content-range')?.split('/')[1]) : theirs.length;
    if (size !== buf.byteLength) return false;
    const ours = new Uint8Array(buf, size - theirs.length);
    return theirs.every((byte, i) => byte === ours[i]);
  } catch { return null; }
}
// Once the names of a folder's files have changed, the ones it no longer has are thrown out
export async function tidy(folder, paths) {
  try {
    const box = await shelf, known = new Set(paths.map(href));
    for (const { url } of await box.keys()) if (url.startsWith(href(folder)) && !known.has(url)) await box.delete(url);
  } catch {}
}

// ===== Taking turns =====
// Each is an entry { path, wanted, begin, loading }: `wanted` is 0 for what is fetched ahead and higher the more
// urgent it is. What is wanted is downloaded first, and only so many at a time that the first ones are there
// soon: four sheets or sixteen portraits to begin with, more on a fast connection, fewer on a weak one. What is
// fetched ahead waits until no picture on the screen is missing.
const waiting = [], ahead = [];
const weight = (entry) => (/\/(cards|music)\//.test(entry.path) ? 4 : 1);
let room = 16, busy = 0, quiet = 0, early = 0, missing = 0;
export function next() {
  waiting.sort((a, b) => b.entry.wanted - a.entry.wanted);
  while (waiting.length) {
    const { entry, go } = waiting[0], seen = entry.wanted > 0, cost = weight(entry);
    if (seen ? busy + cost > room : missing || quiet >= room / 8) break;
    waiting.shift();
    if (seen) busy += cost; else quiet++;
    go(() => { if (seen) busy -= cost; else quiet--; next(); });
  }
  while (ahead.length && !missing && early < 6) {
    const entry = ahead.shift();
    early++;
    entry.begin();
    entry.loading.then(() => { early--; next(); });
  }
}
export async function download(entry) {
  for (let tries = 1; ; tries++) {
    const done = await new Promise((go) => { waiting.push({ entry, go }); next(); }), from = Date.now();
    try {
      const res = await fetch(href(entry.path), { cache: 'no-cache', priority: entry.wanted ? 'high' : 'low' });
      if (res.status === 404) tries = 3;
      if (!res.ok || /^text\//.test(res.headers.get('content-type'))) throw new Error(`${entry.path}: ${res.status}`);
      const buf = await res.arrayBuffer(), took = Date.now() - from;
      if (took < 500 && waiting.length) room = Math.min(64, room + 4);
      else if (took > 1500) room = Math.max(8, room - 4);
      return buf;
    } catch (err) {
      if (tries >= 3 || !entry.wanted) throw err; // what was fetched ahead is asked for again when it is needed
    } finally { done(); }
    await pause(tries * 800); // a weak signal
  }
}
// A picture the screen is waiting for: until it is there, nothing is fetched ahead
export function hurry(entry) { missing++; entry.loading.then(() => { missing--; next(); }); }
// Fetch these in the background, in this order and before those already queued
export function queueAhead(entries) {
  for (const entry of entries) dropAhead(entry);
  ahead.unshift(...entries);
  next();
}
export function dropAhead(entry) { const i = ahead.indexOf(entry); if (i >= 0) ahead.splice(i, 1); }

// The bytes of a file: the kept ones if the server still has the same, else a new download
export async function bytes(entry) {
  const { path } = entry, old = await within(1500, kept(path));
  if (old) {
    const now = checked.has(path) || await within(1200, same(path, old));
    if (now) note(path);
    if (now !== false) return old;
  }
  try {
    const buf = await download(entry);
    keep(path, buf);
    note(path);
    return buf;
  } catch (err) { if (old) return old; throw err; }
}
