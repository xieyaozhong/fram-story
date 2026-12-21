// Share image requests across views. Repainting a canvas (even as a locked
// silhouette or a number card) cancels its previous pending draw.
const images = new Map();
const pending = new WeakMap();

export function paintWhenReady(canvas, path, draw) {
  pending.delete(canvas);
  if (!path) return false;
  let img = images.get(path);
  if (!img) {
    img = new Image();
    images.set(path, img);
    img.onerror = () => images.delete(path); // retry on the next visit
    img.src = new URL(path, import.meta.url);
  }
  if (img.complete && img.naturalWidth) {
    draw(img);
    return true;
  }
  img.addEventListener('load', () => {
    if (pending.get(canvas) !== draw) return;
    pending.delete(canvas);
    draw(img);
  }, { once: true });
  pending.set(canvas, draw);
  return false; // paint the synchronous vector fallback while loading
}
