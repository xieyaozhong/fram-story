// Share image requests across views. Repainting a canvas (even as a locked
// silhouette or a number card) cancels its previous pending draw.
const images = new Map();
const pending = new WeakMap();

function loadImage(path) {
  const img = new Image();
  const entry = { img, ready: false, failed: false };
  // WebKit can fire load before the WebP is drawable, so wait for decode() too.
  // decode() itself can reject on some WebKit builds even though the image is
  // fine; that must not count as a failure, or the card would stay on the
  // old vector art for the rest of the session.
  entry.loading = new Promise((resolve, reject) => {
    img.onload = () => Promise.resolve(img.decode?.()).catch(() => {}).then(resolve);
    img.onerror = reject;
    img.decoding = 'async';
    img.src = new URL(path, import.meta.url);
  }).then(() => {
    if (img.naturalWidth > 0) entry.ready = true;
    else throw new Error('empty image');
  }).catch(() => {
    entry.failed = true;
    images.delete(path); // retry on the next visit
  });
  images.set(path, entry);
  return entry;
}

// Start downloading images ahead of time (shared with later paints).
export function preloadImages(paths) {
  for (const path of paths) if (path && !images.has(path)) loadImage(path);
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
  const entry = images.get(path) || loadImage(path);
  if (entry.ready) {
    draw(entry.img);
    return true;
  }
  pending.set(canvas, draw);
  entry.loading.then(() => {
    if (pending.get(canvas) !== draw) return;
    pending.delete(canvas);
    if (entry.ready) draw(entry.img);
    else if (opts.fallback) opts.fallback();
  });
  if (opts.placeholder) {
    opts.placeholder();
    return true;
  }
  return false; // paint the synchronous vector fallback while loading
}
