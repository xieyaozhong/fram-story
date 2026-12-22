import { paintWhenReady } from './illustrations.js';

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
  craps: [198, 168, 334], tide: [222, 181, 360], puppet: [226, 166, 330],
  domino: [185, 166, 322], metronome: [224, 158, 312], spider: [231, 164, 320],
  heart: [224, 236, 448], leaf: [224, 234, 448], vessel: [224, 246, 448],
  acorn: [224, 252, 448], bell: [224, 227, 448],
  crown: [224, 224, 448], looking_glass: [224, 224, 448],
};

const DUEL_FOCUS = {
  red: [232, 225, 380], blue: [204, 184, 340], yellow: [193, 194, 362],
  checkered: [210, 169, 338], abandoned: [157, 156, 300], nebula: [215, 157, 310],
  painted: [217, 181, 346], green: [211, 163, 320], ghost: [245, 166, 332],
  magic: [292, 180, 304], black: [190, 156, 310], house: [235, 193, 370],
  hook: [241, 195, 374], water: [265, 162, 320], needle: [214, 157, 312],
  wall: [268, 170, 335], club: [192, 150, 298], goad: [188, 178, 352],
  head: [222, 158, 315], window: [246, 148, 295], eye: [227, 179, 357],
  plant: [218, 207, 414], manacle: [218, 141, 282], psychic: [216, 166, 332],
  pillar: [172, 220, 344], curtain: [197, 173, 346], serpent: [169, 190, 334],
  mouth: [199, 145, 290], flint: [218, 126, 252], arm: [190, 134, 268],
  hourglass: [156, 149, 294], mask: [224, 134, 268], taxman: [268, 149, 298],
  tooth: [244, 174, 344], ox: [227, 205, 410], magnet: [199, 153, 306],
  frost: [208, 172, 344],
  craps: [259, 159, 295], tide: [169, 178, 316], puppet: [285, 157, 302],
  domino: [253, 137, 270], metronome: [234, 150, 284], spider: [278, 159, 298],
  crown: [224, 224, 448], looking_glass: [224, 224, 448],
};

export function paintPortrait(canvas, id, mode, scale, fallback, fallbackCrop, duel = false) {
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

  // Locked entries and custom characters use only the local vector renderer.
  const path = id && Object.hasOwn(FOCUS, id) && `../portraits/${duel ? 'duel/' : ''}${id}.webp`;
  const crop = duel ? DUEL_FOCUS[id] || [224, 230, 448] : FOCUS[id];
  // While the painting downloads, show a dim stage light instead of the old vector portrait;
  // the vector one is only used if the painting can't be loaded at all.
  const placeholder = () => {
    const w = canvas.width, h = canvas.height;
    const g = ctx.createRadialGradient(w / 2, h * 0.42, 4, w / 2, h * 0.42, Math.max(w, h) * 0.7);
    g.addColorStop(0, '#2b2f55'); g.addColorStop(1, '#0b0d1c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  };
  if (!paintWhenReady(canvas, path, img => draw(img, crop), { placeholder, fallback: () => draw(fallback(), fallbackCrop) })) draw(fallback(), fallbackCrop);
}
