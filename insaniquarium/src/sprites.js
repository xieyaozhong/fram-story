// Sprite sheet registry & local-only custom texture-pack override manager.
// Bundled default art lives in ./assets/sprites/*.png and ./assets/tank*.jpg.
// User-imported overrides stay strictly in the user's browser (IndexedDB) or
// the git-ignored ./custom-assets/ folder and are never uploaded.

export const SPRITE_MANIFEST = [
  // Fish
  { key: 'guppy_small',   label: '小孔雀魚', group: '魚類' },
  { key: 'guppy_large',   label: '大孔雀魚', group: '魚類' },
  { key: 'guppy_king',    label: '國王魚',   group: '魚類' },
  { key: 'guppy_star',    label: '星星魚',   group: '魚類' },
  { key: 'carnivore',     label: '食肉魚',   group: '魚類' },
  { key: 'cruncher',      label: '吞魚獸',   group: '魚類' },
  { key: 'ultravore',     label: '超級巨魚', group: '魚類' },
  { key: 'starcatcher',   label: '捕星魚',   group: '魚類' },
  { key: 'beetlemuncher', label: '食蟲魚',   group: '魚類' },
  { key: 'breeder',       label: '繁殖母魚', group: '魚類' },
  // Pets (all 24 original pets)
  { key: 'stinky',      label: '史丁奇（蝸牛）',     group: '寵物', bundled: true },
  { key: 'stinky_hide', label: '史丁奇（縮殼）',     group: '寵物', bundled: true },
  { key: 'niko_open',   label: '妮可（開殼有珠）',   group: '寵物', bundled: true },
  { key: 'niko_closed', label: '妮可（閉殼）',       group: '寵物', bundled: true },
  { key: 'clyde',       label: '克萊德（水母）',     group: '寵物', bundled: true },
  { key: 'itchy',       label: '阿伊（藍劍魚）',     group: '寵物', bundled: true },
  { key: 'prego',       label: '普萊格（魚媽媽）',   group: '寵物', bundled: true },
  { key: 'zorf',        label: '佐夫（綠海馬）',     group: '寵物', bundled: true },
  { key: 'vert',        label: '維提（骨頭魚）',     group: '寵物', bundled: true },
  { key: 'gumbo',       label: '小乖（燈籠魚）',     group: '寵物', bundled: true },
  { key: 'rufus',       label: '魯夫斯（招潮蟹）',   group: '寵物', bundled: true },
  { key: 'meryl',       label: '梅莉爾（美人魚）',   group: '寵物', bundled: true },
  { key: 'wadsworth',   label: '華茲華斯（藍鯨）',   group: '寵物', bundled: true },
  { key: 'seymour',     label: '西摩（海龜）',       group: '寵物', bundled: true },
  { key: 'shrapnel',    label: '彈片（機械魚）',     group: '寵物', bundled: true },
  { key: 'blip',        label: '布利普（海豚）',     group: '寵物', bundled: true },
  { key: 'rhubarb',     label: '魯巴布（寄居蟹）',   group: '寵物', bundled: true },
  { key: 'nimbus',      label: '尼布斯（魔鬼魚）',   group: '寵物', bundled: true },
  { key: 'amp',         label: '安普（電鰻）',       group: '寵物', bundled: true },
  { key: 'gash',        label: '蓋許（大白鯊）',     group: '寵物', bundled: true },
  { key: 'angie',       label: '安琪（天使魚）',     group: '寵物', bundled: true },
  { key: 'presto',      label: '普雷斯托（變形蝌蚪）', group: '寵物', bundled: true },
  { key: 'brinkley',    label: '布林克利（潛水象）', group: '寵物', bundled: true },
  { key: 'nostradamus', label: '諾查丹瑪斯（大鼻魚）', group: '寵物', bundled: true },
  { key: 'stanley',     label: '史丹利（小海龍）',   group: '寵物', bundled: true },
  { key: 'walter',      label: '華特（拳擊企鵝）',   group: '寵物', bundled: true },
  // Aliens & Missile
  { key: 'sylvester',  label: '希維斯',     group: '外星人' },
  { key: 'balrog',     label: '巴爾羅格',   group: '外星人' },
  { key: 'gus',        label: '大胃王古斯', group: '外星人' },
  { key: 'destructor', label: '毀滅者',     group: '外星人' },
  { key: 'cyrax',      label: '塞克瑞克斯', group: '外星人' },
  { key: 'missile',    label: '追蹤飛彈',   group: '外星人' },
  // Items, Eggs & Laser
  { key: 'coin_silver', label: '銀幣',       group: '道具' },
  { key: 'coin_gold',   label: '金幣',       group: '道具' },
  { key: 'diamond',     label: '鑽石',       group: '道具' },
  { key: 'star',        label: '星星',       group: '道具' },
  { key: 'beetle',      label: '甲蟲',       group: '道具' },
  { key: 'pearl',       label: '珍珠',       group: '道具' },
  { key: 'chest',       label: '寶箱',       group: '道具' },
  { key: 'star_potion', label: '星光藥水',   group: '道具' },
  { key: 'egg_0',       label: '神秘蛋 1/3', group: '道具' },
  { key: 'egg_1',       label: '神秘蛋 2/3', group: '道具' },
  { key: 'egg_2',       label: '神秘蛋 3/3', group: '道具' },
  { key: 'laser_icon',  label: '雷射槍',     group: '道具' },
  { key: 'bomb',        label: '機械炸彈',   group: '道具', bundled: true },
  // Tank Backdrops
  { key: 'tank1', label: '背景 1（珊瑚礁）',   group: '背景', isBg: true },
  { key: 'tank2', label: '背景 2（亞特蘭提斯）', group: '背景', isBg: true },
  { key: 'tank3', label: '背景 3（微光深海）', group: '背景', isBg: true },
  { key: 'tank4', label: '背景 4（古船沉沒）', group: '背景', isBg: true },
];

const VALID_KEYS = new Set([...SPRITE_MANIFEST.map((m) => m.key), 'big_pearl']);
const DB_NAME = 'insaniquarium_custom_textures_v1';
const STORE_NAME = 'blobs';
const ASSET_VER = 'v3';

const defaults = new Map();
const overrides = new Map();
const overrideUrls = new Map();
const variantCache = new WeakMap(); // img -> { hungry, flash }
const listeners = new Set();
let notifyTimer = null;

function scheduleNotify() {
  if (notifyTimer !== null || listeners.size === 0) return;
  notifyTimer = setTimeout(() => {
    notifyTimer = null;
    for (const fn of listeners) {
      try { fn(); } catch {}
    }
  }, 40);
}

export function onSpritesChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function isReady(img) {
  return !!(img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0);
}

function loadDefaultImages() {
  if (typeof Image === 'undefined') return;
  for (const item of SPRITE_MANIFEST) {
    if (item.bundled === false) continue;
    const img = new Image();
    img.decoding = 'async';
    img.onload = scheduleNotify;
    img.src = item.isBg
      ? `./assets/${item.key}.jpg`
      : `./assets/sprites/${item.key}.png?${ASSET_VER}`;
    defaults.set(item.key, img);
  }
}

function getVariant(img, variant) {
  if (variant === 'normal' || typeof document === 'undefined') return img;
  let entry = variantCache.get(img);
  if (!entry) { entry = {}; variantCache.set(img, entry); }
  if (entry[variant]) return entry[variant];
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  if (variant === 'hungry') {
    // Classic sickly pale-green hungry tint while keeping 3D shading
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(116, 178, 52, 0.56)';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(img, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(img, 0, 0);
  } else if (variant === 'flash') {
    // Crisp bright white silhouette hit-flash
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = 'rgba(255, 255, 235, 0.92)';
    ctx.fillRect(0, 0, c.width, c.height);
  }
  entry[variant] = c;
  return c;
}

export function getSprite(key, variant = 'normal') {
  const ov = overrides.get(key);
  if (isReady(ov)) return getVariant(ov, variant);
  const def = defaults.get(key);
  if (isReady(def)) return getVariant(def, variant);
  return null;
}

export function getTankBg(tankId) {
  return getSprite(`tank${tankId}`, 'normal');
}

export function getOverrideKeys() {
  return [...overrides.keys()];
}

export function hasOverride(key) {
  return overrides.has(key);
}

// ===== IndexedDB local-only storage =====
function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { resolve(null); return; }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut(key, blob) {
  try {
    const db = await openDB();
    if (!db) return;
    await new Promise((res, rej) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, key);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
  } catch {}
}

async function idbClear() {
  try {
    const db = await openDB();
    if (!db) return;
    await new Promise((res, rej) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
  } catch {}
}

async function idbDelete(key) {
  try {
    const db = await openDB();
    if (!db) return;
    await new Promise((res, rej) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
  } catch {}
}

function setOverrideBlob(key, blob) {
  if (typeof Image === 'undefined' || typeof URL === 'undefined') return;
  const prevUrl = overrideUrls.get(key);
  if (prevUrl) URL.revokeObjectURL(prevUrl);
  const url = URL.createObjectURL(blob);
  overrideUrls.set(key, url);
  const img = new Image();
  img.decoding = 'async';
  img.onload = scheduleNotify;
  img.src = url;
  overrides.set(key, img);
}

export async function loadSavedOverrides() {
  try {
    const db = await openDB();
    if (!db) return 0;
    const entries = await new Promise((res, rej) => {
      const out = [];
      const tx = db.transaction(STORE_NAME, 'readonly');
      const cur = tx.objectStore(STORE_NAME).openCursor();
      cur.onsuccess = (e) => {
        const c = e.target.result;
        if (c) { out.push([c.key, c.value]); c.continue(); }
        else res(out);
      };
      cur.onerror = () => rej(cur.error);
    });
    for (const [k, blob] of entries) {
      if (VALID_KEYS.has(k) && blob instanceof Blob) setOverrideBlob(k, blob);
    }
    if (entries.length) scheduleNotify();
    return entries.length;
  } catch {
    return 0;
  }
}

export async function importFiles(fileList) {
  const matched = [];
  const ignored = [];
  const files = Array.from(fileList || []);
  for (const file of files) {
    if (!/\.(png|jpe?g|webp|gif)$/i.test(file.name)) continue;
    const stem = file.name.replace(/\.[^.]+$/, '').toLowerCase();
    if (VALID_KEYS.has(stem)) {
      setOverrideBlob(stem, file);
      await idbPut(stem, file);
      matched.push(stem);
    } else {
      ignored.push(file.name);
    }
  }
  if (matched.length) scheduleNotify();
  return { matched, ignored };
}

export async function scanLocalFolder() {
  const matched = [];
  if (typeof fetch === 'undefined') return { matched };
  for (const item of [...SPRITE_MANIFEST, { key: 'big_pearl', isBg: false }]) {
    const exts = item.isBg ? ['jpg', 'png', 'webp'] : ['png', 'webp', 'jpg'];
    for (const ext of exts) {
      try {
        const resp = await fetch(`./custom-assets/${item.key}.${ext}`, { cache: 'no-store' });
        if (resp.ok) {
          const blob = await resp.blob();
          if (blob.type.startsWith('image/')) {
            setOverrideBlob(item.key, blob);
            await idbPut(item.key, blob);
            matched.push(item.key);
            break;
          }
        }
      } catch {}
    }
  }
  if (matched.length) scheduleNotify();
  return { matched };
}

export async function removeOverride(key) {
  const prevUrl = overrideUrls.get(key);
  if (prevUrl) URL.revokeObjectURL(prevUrl);
  overrideUrls.delete(key);
  overrides.delete(key);
  await idbDelete(key);
  scheduleNotify();
}

export async function clearOverrides() {
  for (const url of overrideUrls.values()) URL.revokeObjectURL(url);
  overrideUrls.clear();
  overrides.clear();
  await idbClear();
  scheduleNotify();
}

loadDefaultImages();
