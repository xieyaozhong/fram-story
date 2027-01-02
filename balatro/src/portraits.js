import { paintWhenReady, preloadImages } from './illustrations.js';

// Avatar squares in the 448 × 560 artwork, specified as [centre X, centre Y, side].
// A tight crop keeps expressions readable at 34–60 px. Relics need their full silhouette.
// The six new schools have revised art. Keep each pair of crops with its
// versioned filename so preloading and drawing always select the same asset.
const PARTNER_V2 = {
  //       normal            duel
  twin:   [[224, 220, 436], [224, 221, 442]],
  powder: [[226, 185, 352], [220, 177, 346]],
  moon:   [[221, 184, 342], [245, 173, 328]],
  volt:   [[206, 170, 336], [214, 165, 324]],
  rock:   [[222, 194, 368], [233, 171, 322]],
  nine:   [[229, 215, 336], [227, 189, 318]],
};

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
  scales: [224, 224, 448], gears: [228, 172, 344], parrot: [225, 153, 306],
  printer: [224, 258, 432], clipper: [224, 174, 348], coinbox: [229, 190, 380],
  turnstile: [224, 218, 436], abyss: [224, 249, 448], gatekeeper: [224, 211, 422],
  sun_orb: [224, 224, 448], moon_orb: [224, 224, 448], fate: [224, 224, 448],
  chance: [224, 213, 426],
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
  scales: [224, 224, 448], gears: [216, 175, 350], parrot: [234, 166, 332],
  printer: [224, 246, 428], clipper: [230, 181, 362], coinbox: [214, 193, 386],
  turnstile: [224, 218, 436], abyss: [224, 249, 448], gatekeeper: [224, 215, 430],
  sun_orb: [224, 227, 448], moon_orb: [224, 224, 448], fate: [224, 224, 448],
  chance: [222, 208, 416],
};

// Keys match the Boss ID and ability form stored in the current blind.
const FORM_FOCUS = {
  'hook-b': [248, 194, 372], 'water-b': [242, 166, 332],
  'needle-b': [220, 169, 338], 'wall-b': [208, 156, 312],
  'club-b': [214, 168, 336], 'goad-b': [224, 179, 358],
  'head-b': [212, 172, 344], 'window-b': [211, 168, 336],
  'eye-b': [238, 196, 392], 'plant-b': [224, 216, 432],
  'manacle-b': [202, 145, 290], 'psychic-b': [231, 176, 352],
  'pillar-b': [204, 193, 380], 'curtain-b': [182, 154, 308],
  'serpent-b': [224, 224, 448], 'mouth-b': [170, 161, 322],
  'flint-b': [235, 158, 316], 'arm-b': [315, 150, 266],
  'hourglass-b': [220, 168, 336], 'mask-b': [203, 170, 340],
  'taxman-b': [252, 211, 384], 'tooth-b': [223, 186, 372],
  'ox-b': [234, 208, 416], 'magnet-b': [224, 184, 368],
  'frost-b': [233, 171, 342], 'craps-b': [202, 169, 338],
  'tide-b': [217, 159, 318], 'puppet-b': [186, 150, 300],
  'domino-b': [178, 142, 284], 'metronome-b': [180, 126, 252],
  'spider-b': [223, 163, 326], 'hook-c': [224, 187, 368],
  'water-c': [262, 151, 302], 'needle-c': [228, 173, 346],
  'wall-c': [276, 142, 284], 'club-c': [179, 147, 294],
  'goad-c': [212, 156, 312], 'head-c': [223, 167, 334],
  'window-c': [186, 156, 312], 'eye-c': [228, 201, 402],
  'plant-c': [224, 192, 384], 'manacle-c': [210, 135, 270],
  'psychic-c': [221, 172, 344], 'curtain-c': [223, 195, 374],
  'flint-c': [236, 150, 300], 'arm-c': [209, 140, 280],
  'hourglass-c': [162, 151, 302], 'mask-c': [224, 192, 384],
  'ox-c': [228, 213, 426], 'magnet-c': [186, 142, 284],
  'frost-c': [162, 193, 324], 'tide-c': [186, 191, 362],
  'puppet-c': [252, 140, 280], 'metronome-c': [204, 136, 272],
  'spider-c': [242, 153, 306],
  'scales-b': [224, 224, 448], 'gears-b': [255, 174, 348], 'parrot-b': [264, 161, 322],
  'printer-b': [224, 245, 438], 'clipper-b': [216, 180, 360], 'coinbox-b': [238, 193, 386],
  'turnstile-b': [224, 220, 440], 'abyss-b': [224, 252, 448],
  'gatekeeper-b': [224, 164, 328],
  'scales-c': [224, 224, 448], 'gears-c': [229, 179, 358], 'parrot-c': [226, 164, 328],
  'printer-c': [224, 246, 436], 'clipper-c': [223, 181, 362], 'coinbox-c': [226, 200, 400],
  'turnstile-c': [224, 222, 444], 'abyss-c': [224, 239, 448],
  'gatekeeper-c': [224, 215, 430],
};

// The file with this portrait in this pose, and how its face is framed. Null: only the vector drawing exists.
function painting(id, duel, form) {
  if (Object.hasOwn(PARTNER_V2, id)) {
    return {
      variant: false, path: `../portraits/${duel ? 'duel/' : ''}${id}-v2.webp`,
      crop: PARTNER_V2[id][duel ? 1 : 0],
    };
  }
  if (!id || !Object.hasOwn(FOCUS, id)) return null;
  const key = form && `${id}-${form}`, variant = !!key && Object.hasOwn(FORM_FOCUS, key);
  return {
    variant, path: `../portraits/${variant ? `forms/${key}` : duel ? `duel/${id}` : id}.webp`,
    crop: variant ? FORM_FOCUS[key] : duel ? DUEL_FOCUS[id] || [224, 230, 448] : FOCUS[id],
  };
}
// Fetch portraits before their screen opens: [[id, duel, form], …]
export function preloadPortraits(list) {
  preloadImages(list.map(([id, duel = false, form = '']) => painting(id, duel, form)?.path));
}

export function paintPortrait(canvas, id, mode, scale, fallback, fallbackCrop, duel = false, form = '') {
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
  const art = painting(id, duel, form);
  // While the painting downloads, show a dim stage light instead of the old vector portrait;
  // the vector one is only used if the painting can't be loaded at all.
  const placeholder = () => {
    const w = canvas.width, h = canvas.height;
    const g = ctx.createRadialGradient(w / 2, h * 0.42, 4, w / 2, h * 0.42, Math.max(w, h) * 0.7);
    g.addColorStop(0, '#2b2f55'); g.addColorStop(1, '#0b0d1c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  };
  // A missing variant can still use the original painting for that pose.
  const recover = art?.variant
    ? () => paintPortrait(canvas, id, mode, scale, fallback, fallbackCrop, duel)
    : () => draw(fallback(), fallbackCrop);
  if (!paintWhenReady(canvas, art?.path, img => draw(img, art.crop), { placeholder, fallback: recover })) recover();
}
