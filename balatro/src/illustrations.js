// Share image requests across views. Repainting a canvas (even as a locked
// silhouette or a number card) cancels its previous pending draw.
const images = new Map();
const pending = new WeakMap();

function loadImage(path) {
  const img = new Image();
  const entry = { img, ready: false };
  // WebKit can fire load before the WebP is drawable. Share the decode
  // across all canvases so the first paint never gets stuck on the fallback.
  entry.loading = new Promise((resolve, reject) => {
    img.onload = () => resolve(img.decode?.());
    img.onerror = reject;
    img.src = new URL(path, import.meta.url);
  }).then(() => {
    entry.ready = true;
  }, () => {
    images.delete(path); // retry on the next visit
  });
  images.set(path, entry);
  return entry;
}

export function paintWhenReady(canvas, path, draw) {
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
  });
  return false; // paint the synchronous vector fallback while loading
}
