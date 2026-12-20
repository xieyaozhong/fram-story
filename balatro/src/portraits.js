// Avatar squares in the 448 × 560 artwork, specified as [centre X, centre Y, side].
// A tight crop keeps expressions readable at 34–60 px. Relics need their full silhouette.
const FOCUS = {
  red: [236, 217, 360], blue: [231, 209, 330], yellow: [201, 194, 348],
  checkered: [241, 195, 365], abandoned: [234, 205, 350], nebula: [225, 209, 360],
  painted: [224, 184, 350], green: [217, 182, 354], ghost: [226, 191, 366],
  magic: [211, 193, 358], black: [209, 188, 352],
  hook: [236, 193, 370], water: [225, 182, 356], needle: [227, 189, 350],
  wall: [220, 179, 350], club: [214, 166, 330], goad: [236, 173, 344],
  head: [222, 182, 364], window: [222, 175, 348], eye: [224, 205, 384],
  plant: [224, 224, 448], manacle: [221, 166, 330], psychic: [224, 180, 360],
  pillar: [224, 232, 448], curtain: [225, 203, 362], serpent: [224, 201, 402],
  mouth: [217, 178, 350], flint: [218, 180, 360], arm: [192, 173, 346],
  hourglass: [199, 178, 344], mask: [229, 177, 354], taxman: [222, 179, 358],
  tooth: [210, 191, 374], ox: [224, 224, 448], magnet: [218, 184, 368],
  frost: [224, 213, 416], house: [221, 207, 368],
  heart: [224, 236, 448], leaf: [224, 234, 448], vessel: [224, 246, 448],
  acorn: [224, 252, 448], bell: [224, 227, 448],
};

// Reuse one source for the picker, expanded card and scoreboard. Retry failed loads
// on the next visit, without disturbing the vector fallback already on the canvas.
const images = new Map();
function source(id) {
  if (images.has(id)) return images.get(id);
  const img = new Image();
  images.set(id, img);
  img.onerror = () => images.delete(id);
  img.src = new URL(`../portraits/${id}.webp`, import.meta.url);
  return img;
}

// Canvas elements in the sidebar can be reused while an earlier request is in flight.
const pending = new WeakMap();

export function paintPortrait(canvas, id, mode, scale, fallback, fallbackCrop) {
  const full = mode === 'full';
  canvas.width = full ? Math.round(400 * scale) : 256;
  canvas.height = full ? Math.round(500 * scale) : 256;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  function draw(src, crop) {
    if (full) {
      ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
    } else {
      const [x, y, side] = crop;
      ctx.drawImage(src, x - side / 2, y - side / 2, side, side, 0, 0, canvas.width, canvas.height);
    }
  }

  pending.delete(canvas);
  // Locked entries and custom characters use only the local vector renderer.
  if (id && Object.hasOwn(FOCUS, id)) {
    const img = source(id);
    if (img.complete && img.naturalWidth) {
      draw(img, FOCUS[id]);
      return;
    }
    pending.set(canvas, draw);
    img.addEventListener('load', () => {
      if (pending.get(canvas) !== draw) return;
      pending.delete(canvas);
      draw(img, FOCUS[id]);
    }, { once: true });
  }
  // Keep the synchronous canvas API, including when the network is slow or unavailable.
  draw(fallback(), fallbackCrop);
}
