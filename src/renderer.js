import { TILE, SCALE, RT, VIEW_W, VIEW_H, INDOOR_MAPS, WEATHER, DIR_VEC, clamp } from './constants.js';
import { CROPS, NPCS } from './data.js';

const DIR_ROW = { up: 0, left: 1, down: 2, right: 3 };

function drawAutoTile3x6(ctx, sheet, x, y, hasFn, hash = 0, isolatedTile = [0, 1]) {
  if (!sheet || sheet.width < 96 || sheet.height < 192) return;
  const n = hasFn(0, -1);
  const s = hasFn(0, 1);
  const w = hasFn(-1, 0);
  const e = hasFn(1, 0);

  let cx = 1, cy = 3;
  if (!n && !s && !w && !e) {
    cx = isolatedTile[0]; cy = isolatedTile[1];
  } else if (n && s && w && e) {
    const nw = hasFn(-1, -1), ne = hasFn(1, -1), sw = hasFn(-1, 1), se = hasFn(1, 1);
    if (!se) { cx = 1; cy = 0; }
    else if (!sw) { cx = 2; cy = 0; }
    else if (!ne) { cx = 1; cy = 1; }
    else if (!nw) { cx = 2; cy = 1; }
    else {
      // Rich interior variation
      const m = hash & 3;
      if (m === 0) { cx = 1; cy = 3; }
      else if (m === 1) { cx = 0; cy = 5; }
      else if (m === 2) { cx = 1; cy = 5; }
      else { cx = 2; cy = 5; }
    }
  } else {
    cx = !w ? 0 : (!e ? 2 : 1);
    cy = !n ? 2 : (!s ? 4 : 3);
  }
  ctx.drawImage(sheet, cx * 32, cy * 32, 32, 32, x * RT, y * RT, RT, RT);
}

function drawFenceTile(ctx, sheet, x, y, hasFn) {
  if (!sheet) return;
  const n = hasFn(0, -1);
  const s = hasFn(0, 1);
  const w = hasFn(-1, 0);
  const e = hasFn(1, 0);
  let cx = 1, cy = 0;
  if (!n && !s) {
    cx = !w ? 0 : (!e ? 2 : 1);
    cy = 0;
  } else if (!w && !e) {
    cx = 1; cy = 1;
  } else {
    cx = !w ? 0 : (!e ? 2 : 1);
    cy = !n ? 2 : (!s ? 4 : 3);
  }
  ctx.drawImage(sheet, cx * 32, cy * 32, 32, 32, x * RT, y * RT, RT, RT);
}

export function getAnimalSheetInfo(type, champion = false, woolDays = 0) {
  let key = type;
  if (type === 'chicken' && champion) key = 'chicken_gold';
  if (type === 'sheep' && woolDays > 0) key = 'sheep_sheared';
  const size = type === 'chick' ? 24 : type === 'chicken' ? 32 : type === 'dog' ? 48 : 96;
  return { key, size };
}

export class Renderer {
  constructor(canvas, sprites) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.sprites = sprites;
    this.camX = 0;
    this.camY = 0;
  }

  _drawShadow(ctx, cx, cy, rx, ry, alpha = 0.28) {
    ctx.fillStyle = `rgba(18, 12, 6, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawStoneCurb(ctx, map, x, y) {
    const isPaved = (t) => t === 'cobble' || t === 'plaza' || t === 'path';
    const px = x * RT, py = y * RT;
    if (!isPaved(map.ground[y - 1]?.[x])) {
      ctx.fillStyle = 'rgba(72, 56, 38, 0.72)'; ctx.fillRect(px, py, RT, 2);
      ctx.fillStyle = 'rgba(255, 248, 228, 0.45)'; ctx.fillRect(px, py + 2, RT, 1);
    }
    if (!isPaved(map.ground[y + 1]?.[x])) {
      ctx.fillStyle = 'rgba(62, 46, 30, 0.8)'; ctx.fillRect(px, py + RT - 2, RT, 2);
      ctx.fillStyle = 'rgba(22, 34, 14, 0.22)'; ctx.fillRect(px, py + RT, RT, 2);
    }
    if (!isPaved(map.ground[y]?.[x - 1])) {
      ctx.fillStyle = 'rgba(72, 56, 38, 0.65)'; ctx.fillRect(px, py, 2, RT);
    }
    if (!isPaved(map.ground[y]?.[x + 1])) {
      ctx.fillStyle = 'rgba(72, 56, 38, 0.65)'; ctx.fillRect(px + RT - 2, py, 2, RT);
    }
  }

  _renderGround(ctx, map, season, x0, y0, x1, y1, time) {
    const W = this.sprites.world;
    const grass = W[`grass_${season}`];
    const dirt = W.dirt;
    const sand = W.sand;
    const waterSheet = W[`watergrass_${season}`];
    const hsSheet = W.hotspring;
    const godSheet = W.goddess_water;
    const wf = Math.floor(Math.max(0, time) * 2.1);

    const tileAt = (tx, ty) => map.ground[ty]?.[tx];
    const isWaterLike = (t) => t === 'water' || t === 'bridge';
    const isOceanLike = (t) => t === 'ocean' || t === 'pier';
    const isSandLike = (t) => t === 'beach_sand' || t === 'path' || t === 'pier';

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const g = map.ground[y][x];
        const hash = Math.abs(x * 31 + y * 17);

        if (!map.indoor) {
          // 1. Lush seasonal grass base underneath every outdoor tile
          if (grass) {
            const v = hash & 3;
            const gx = v === 0 ? 1 : v - 1;
            const gy = v === 0 ? 3 : 5;
            ctx.drawImage(grass, gx * 32, gy * 32, 32, 32, x * RT, y * RT, RT, RT);
          } else {
            ctx.fillStyle = '#6db84c';
            ctx.fillRect(x * RT, y * RT, RT, RT);
          }
          // Subtle scattered tiny seasonal wildflowers on open grass
          if (g === 'grass' && (hash % 11 === 0 || hash % 19 === 0)) {
            const cols = [
              ['#fff7d6', '#ff9ec4', '#ffe252'],
              ['#ffe247', '#ff7085', '#ffffff'],
              ['#e86428', '#f5c242', '#c4421d'],
              ['#ffffff', '#d6ecff', '#eef7ff'],
            ][season];
            const fx = x * RT + 6 + (hash % 16);
            const fy = y * RT + 6 + ((hash * 7) % 16);
            ctx.fillStyle = cols[hash % 3];
            ctx.fillRect(fx, fy, 4, 4);
            ctx.fillStyle = '#f5b82e';
            ctx.fillRect(fx + 1, fy + 1, 2, 2);
          }

          // 2. Organic autotiled overlays
          if (g === 'dirt') {
            drawAutoTile3x6(ctx, dirt, x, y, (dx, dy) => tileAt(x + dx, y + dy) === 'dirt', hash, [1, 3]);
          } else if (g === 'path') {
            drawAutoTile3x6(ctx, sand, x, y, (dx, dy) => {
              const t = tileAt(x + dx, y + dy);
              return t === 'path' || t === 'cobble' || t === 'plaza' || t === 'beach_sand';
            }, hash, [1, 3]);
          } else if (g === 'cobble' && W.cobble) {
            ctx.drawImage(W.cobble, x * RT, y * RT, RT, RT);
            this._drawStoneCurb(ctx, map, x, y);
          } else if (g === 'plaza' && W.plaza) {
            ctx.drawImage(W.plaza, x * RT, y * RT, RT, RT);
            this._drawStoneCurb(ctx, map, x, y);
          } else if (g === 'water' || g === 'bridge') {
            drawAutoTile3x6(ctx, waterSheet, x, y, (dx, dy) => isWaterLike(tileAt(x + dx, y + dy)), wf + x + y, [0, 1]);
            // Animated wave shimmer on full-water center tiles
            if (waterSheet && isWaterLike(tileAt(x, y - 1)) && isWaterLike(tileAt(x, y + 1)) && isWaterLike(tileAt(x - 1, y)) && isWaterLike(tileAt(x + 1, y))) {
              const wc = (wf + hash) % 3;
              ctx.drawImage(waterSheet, wc * 32, 5 * 32, 32, 32, x * RT, y * RT, RT, RT);
            }
            if (g === 'bridge' && W.bridge) {
              ctx.drawImage(W.bridge, x * RT, y * RT, RT, RT);
            }
          } else if (g === 'ocean' || g === 'pier') {
            if (W.ocean) {
              const oc = (wf + hash) % 3;
              ctx.drawImage(W.ocean, oc * 32, 0, 32, 32, x * RT, y * RT, RT, RT);
            } else {
              ctx.fillStyle = '#1f8ac7'; ctx.fillRect(x * RT, y * RT, RT, RT);
            }
            if (g === 'ocean' && tileAt(x, y - 1) === 'beach_sand') {
              const waveY = y * RT + Math.round(Math.sin(time * 2.6 + x * 0.6) * 2.5) + 3;
              ctx.fillStyle = 'rgba(235, 252, 255, 0.72)';
              ctx.fillRect(x * RT + 2, waveY, RT - 4, 3);
              ctx.fillStyle = 'rgba(180, 240, 255, 0.45)';
              ctx.fillRect(x * RT + 6, waveY + 6, RT - 12, 2);
            }
            if (g === 'pier' && W.pier) {
              ctx.drawImage(W.pier, x * RT, y * RT, RT, RT);
              if (tileAt(x, y + 1) !== 'pier') {
                ctx.fillStyle = '#5c3416';
                ctx.fillRect(x * RT + 4, (y + 1) * RT - 2, 6, 10);
                ctx.fillRect(x * RT + RT - 10, (y + 1) * RT - 2, 6, 10);
                ctx.fillStyle = 'rgba(255,255,255,0.5)';
                ctx.fillRect(x * RT + 2, (y + 1) * RT + 7, 10, 2);
                ctx.fillRect(x * RT + RT - 12, (y + 1) * RT + 7, 10, 2);
              }
            }
          } else if (g === 'beach_sand') {
            if (W.sandwater && isOceanLike(tileAt(x, y + 1))) {
              ctx.drawImage(W.sandwater, 32, 4 * 32, 32, 32, x * RT, y * RT, RT, RT);
            } else if (sand) {
              drawAutoTile3x6(ctx, sand, x, y, (dx, dy) => isSandLike(tileAt(x + dx, y + dy)), hash, [1, 3]);
            }
          } else if (g === 'hotspring') {
            drawAutoTile3x6(ctx, hsSheet || waterSheet, x, y, (dx, dy) => tileAt(x + dx, y + dy) === 'hotspring', wf + x, [0, 1]);
          } else if (g === 'goddess_water') {
            drawAutoTile3x6(ctx, godSheet || waterSheet, x, y, (dx, dy) => tileAt(x + dx, y + dy) === 'goddess_water', wf + x + y, [0, 1]);
            if ((wf + hash) % 5 === 0) {
              ctx.fillStyle = 'rgba(255,255,255,0.85)';
              ctx.fillRect(x * RT + (hash % 22) + 4, y * RT + ((hash * 3) % 20) + 5, 3, 3);
            }
          } else if (g === 'cliff' && W.cliff) {
            ctx.drawImage(W.cliff, x * RT, y * RT, RT, RT);
            // Grass lip at top edge of cliff
            if (y === 0 || tileAt(x, y - 1) !== 'cliff') {
              ctx.fillStyle = season === 3 ? '#e4f1fa' : season === 2 ? '#c48d32' : '#4fa838';
              ctx.fillRect(x * RT, y * RT, RT, 6);
              ctx.fillStyle = season === 3 ? '#b8d4ec' : season === 2 ? '#8f5e1a' : '#2e6e1e';
              ctx.fillRect(x * RT, y * RT + 6, RT, 3);
            }
          }
        } else {
          // Indoor & Mine tiles
          const spr = W[g] || W.wood_floor;
          if (spr) ctx.drawImage(spr, x * RT, y * RT, RT, RT);
        }
      }
    }
  }

  render(game) {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;

    if (game.mode === 'title' || !game.state) {
      this._renderTitleBackdrop(game);
      return;
    }

    const s = game.state;
    const map = game.getCurrentMap();
    const mapW = map.w * RT;
    const mapH = map.h * RT;
    const ppx = s.px * SCALE;
    const ppy = s.py * SCALE;

    if (mapW <= VIEW_W) this.camX = -Math.floor((VIEW_W - mapW) / 2);
    else this.camX = Math.round(clamp(ppx - VIEW_W / 2, 0, mapW - VIEW_W));

    if (mapH <= VIEW_H) this.camY = -Math.floor((VIEW_H - mapH) / 2);
    else this.camY = Math.round(clamp(ppy - VIEW_H / 2 - 10, 0, mapH - VIEW_H));

    ctx.fillStyle = s.map === 'mine' ? '#1c1510' : INDOOR_MAPS.has(s.map) ? '#26170c' : '#223819';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    ctx.save();
    ctx.translate(-this.camX, -this.camY);

    const x0 = Math.max(0, Math.floor(this.camX / RT));
    const y0 = Math.max(0, Math.floor(this.camY / RT));
    const x1 = Math.min(map.w - 1, Math.ceil((this.camX + VIEW_W) / RT));
    const y1 = Math.min(map.h - 1, Math.ceil((this.camY + VIEW_H) / RT));

    // 1. Ground tiles + autotiles
    this._renderGround(ctx, map, s.season, x0, y0, x1, y1, game.time);

    // 2. Farm plowed soil autotile & mine dug/stairs overlay
    const W = this.sprites.world;
    if (s.map === 'farm') {
      const isTilled = (tx, ty) => !!s.farmTiles[`${tx},${ty}`]?.tilled;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const cell = s.farmTiles[`${x},${y}`];
          if (!cell || !cell.tilled) continue;
          const sheet = cell.watered ? W.plowed_wet : W.plowed_dry;
          // Draw crisp rounded mound/autotile patch
          drawAutoTile3x6(ctx, sheet, x, y, (dx, dy) => isTilled(x + dx, y + dy), x * 7 + y * 13, [0, 1]);
          // Subtle inner ridge line clarity for individual watered tiles
          if (cell.watered) {
            ctx.fillStyle = 'rgba(28, 16, 8, 0.22)';
            ctx.fillRect(x * RT + 2, y * RT + 2, RT - 4, RT - 4);
          }
        }
      }
    }
    if (s.map === 'mine') {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const mc = game.mineTiles[`${x},${y}`];
          if (!mc) continue;
          if (mc.stairs && W.stairs_down) ctx.drawImage(W.stairs_down, x * RT, y * RT, RT, RT);
          else if (mc.dug && W.mine_dug) ctx.drawImage(W.mine_dug, x * RT, y * RT, RT, RT);
        }
      }
    }

    // 3. Target tile & 3x3 seed / charge preview overlays
    if (game.mode === 'playing') {
      const pulse = 0.55 + Math.sin(game.time * 7) * 0.25;
      const seedTiles = game.getSeedPreviewTiles();
      const hasSeedSpot = seedTiles.some((t) => {
        const c = s.farmTiles[`${t.tx},${t.ty}`];
        return c && c.tilled && !c.crop && !c.debris;
      });
      if (hasSeedSpot && !game.charging) {
        for (const t of seedTiles) {
          const cell = s.farmTiles[`${t.tx},${t.ty}`];
          const ok = cell && cell.tilled && !cell.crop && !cell.debris;
          ctx.fillStyle = ok ? `rgba(140, 255, 110, ${(0.28 * pulse).toFixed(3)})` : 'rgba(255, 110, 80, 0.14)';
          ctx.fillRect(t.tx * RT + 2, t.ty * RT + 2, RT - 4, RT - 4);
          ctx.strokeStyle = ok ? `rgba(240, 255, 180, ${(0.82 * pulse).toFixed(3)})` : 'rgba(255,255,255,0.22)';
          ctx.lineWidth = 2;
          ctx.strokeRect(t.tx * RT + 1, t.ty * RT + 1, RT - 2, RT - 2);
        }
      } else {
        const targets = game.getToolTargetTiles(s.equippedTool, game.charging ? game.chargeLevel : 0);
        for (const t of targets) {
          if (t.tx < 0 || t.ty < 0 || t.tx >= map.w || t.ty >= map.h) continue;
          ctx.strokeStyle = game.charging ? 'rgba(255, 224, 70, 0.95)' : `rgba(255, 250, 210, ${(0.68 * pulse).toFixed(3)})`;
          ctx.fillStyle = game.charging ? 'rgba(255, 200, 50, 0.28)' : 'rgba(255, 255, 255, 0.08)';
          ctx.lineWidth = 2;
          ctx.fillRect(t.tx * RT + 2, t.ty * RT + 2, RT - 4, RT - 4);
          ctx.strokeRect(t.tx * RT + 1, t.ty * RT + 1, RT - 2, RT - 2);
        }
      }
      ctx.lineWidth = 1;
    }

    // 4. Y-sorted entities, buildings, trees, props, crops, characters, animals
    const drawList = [];
    const pushSort = (sortY, fn) => drawList.push({ y: sortY, fn });

    if (s.map === 'farm') {
      for (const [key, cell] of Object.entries(s.farmTiles)) {
        const [tx, ty] = key.split(',').map(Number);
        if (tx < x0 - 1 || tx > x1 + 1 || ty < y0 - 1 || ty > y1 + 1) continue;
        if (cell.debris) {
          const spr = this.sprites.objects[cell.debris];
          if (spr) pushSort(ty * RT + 26, () => ctx.drawImage(spr, tx * RT, ty * RT, RT, RT));
        }
        if (cell.crop) {
          const def = CROPS[cell.crop.id];
          let spr;
          if (cell.crop.wilted) spr = this.sprites.crops.wilted;
          else if (cell.crop.days >= def.days) spr = this.sprites.crops[`${def.id}_3`];
          else if (cell.crop.days >= Math.ceil(def.days * 0.5)) spr = this.sprites.crops[`${def.id}_2`];
          else if (cell.crop.days >= 1) spr = this.sprites.crops.stage_1;
          else spr = this.sprites.crops.stage_0;
          if (spr) {
            const sortY = ty * RT + (cell.crop.days >= def.days ? 28 : 14);
            pushSort(sortY, () => {
              ctx.drawImage(spr, tx * RT, ty * RT - 32, 32, 64);
              if (!cell.crop.wilted && cell.crop.days >= def.days && Math.floor(game.time * 4 + tx + ty) % 5 === 0) {
                ctx.fillStyle = '#fff9c4';
                ctx.fillRect(tx * RT + 21, ty * RT - 4, 4, 4);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(tx * RT + 22, ty * RT - 3, 2, 2);
              }
            });
          }
        }
      }
    }

    if (s.map === 'mine') {
      for (const [key, mc] of Object.entries(game.mineTiles)) {
        if (!mc.rock) continue;
        const [tx, ty] = key.split(',').map(Number);
        const spr = this.sprites.objects.mine_rock;
        if (spr) pushSort(ty * RT + 26, () => ctx.drawImage(spr, tx * RT, ty * RT, RT, RT));
      }
    }

    // Coop eggs
    if (s.map === 'coop') {
      for (const e of s.coopEggs) {
        const ic = this.sprites.getItemIcon(e.id);
        pushSort(e.y * RT + 24, () => {
          this._drawShadow(ctx, e.x * RT + 16, e.y * RT + 24, 9, 4, 0.25);
          if (ic) ctx.drawImage(ic, e.x * RT + 4, e.y * RT + 4, 24, 24);
        });
      }
    }

    // Hill & Beach forage
    const forageList = s.map === 'hill' ? s.forage : s.map === 'beach' ? (s.beachForage || []) : [];
    for (const f of forageList) {
      const ic = this.sprites.getItemIcon(f.id);
      pushSort(f.y * RT + 24, () => {
        this._drawShadow(ctx, f.x * RT + 16, f.y * RT + 26, 10, 4, 0.25);
        if (ic) ctx.drawImage(ic, f.x * RT + 2, f.y * RT + 2, 28, 28);
      });
    }

    // Buildings
    for (const b of map.buildings) {
      const spr = this.sprites.buildings[b.sprite];
      if (!spr) continue;
      pushSort((b.y + b.h) * RT - 14, () => {
        ctx.fillStyle = 'rgba(18, 12, 6, 0.24)';
        ctx.fillRect(b.x * RT + 4, (b.y + b.h) * RT - 8, b.w * RT - 6, 10);
        ctx.drawImage(spr, b.x * RT, b.y * RT, b.w * RT, b.h * RT);
      });
    }

    // Fence lookup set for autotiling
    const fenceSet = new Set(map.props.filter((p) => p.type === 'fence').map((p) => `${p.x},${p.y}`));

    // Props
    for (const p of map.props) {
      if (p.type === 'fence') {
        pushSort(p.y * RT + 26, () => {
          drawFenceTile(ctx, W.fence, p.x, p.y, (dx, dy) => fenceSet.has(`${p.x + dx},${p.y + dy}`));
        });
        continue;
      }
      if (p.type === 'palm_tree') {
        const spr = this.sprites.objects[(game.state?.season === 3) ? 'palm_tree_winter' : 'palm_tree'];
        if (!spr) continue;
        pushSort(p.y * RT + 26, () => {
          ctx.drawImage(spr, Math.round(p.x * RT + 16 - spr.width / 2), Math.round((p.y + 1) * RT - spr.height + 6));
        });
        continue;
      }
      if (p.type === 'boat') {
        const spr = this.sprites.objects.boat;
        if (!spr) continue;
        const bob = Math.round(Math.sin(game.time * 2.2 + p.x) * 3);
        pushSort(p.y * RT + 26, () => ctx.drawImage(spr, p.x * RT, p.y * RT + bob));
        continue;
      }
      if (p.type === 'tree' || p.type === 'honey_tree') {
        const spr = this.sprites.trees[p.type === 'honey_tree' ? `honey_tree_${s.season}` : `tree_${s.season}`];
        if (!spr) continue;
        pushSort(p.y * RT + 26, () => {
          ctx.drawImage(spr, Math.round(p.x * RT + 16 - spr.width / 2), Math.round((p.y + 1) * RT - spr.height + 6));
        });
        continue;
      }
      if (p.type === 'waterfall') {
        const wfSpr = W.waterfall;
        if (!wfSpr) continue;
        pushSort(p.y * RT + 20, () => {
          const dx = p.x * RT;
          const dy = p.y * RT - 60;
          ctx.drawImage(wfSpr, dx, dy, 96, 148);
          // Animated falling foam streaks
          ctx.fillStyle = 'rgba(255,255,255,0.65)';
          const off = (game.time * 90) % 48;
          for (let i = 0; i < 3; i++) {
            const fy1 = dy + ((off + i * 48) % 126);
            const fy2 = dy + ((off + i * 48 + 20) % 126);
            const fy3 = dy + ((off + i * 48 + 10) % 126);
            ctx.fillRect(dx + 30, fy1, 4, 14);
            ctx.fillRect(dx + 46, fy2, 6, 12);
            ctx.fillRect(dx + 60, fy3, 4, 14);
          }
        });
        continue;
      }
      let spr = null;
      if (p.type === 'mailbox') {
        spr = this.sprites.objects[s.mail.some((m) => !m.read) ? 'mailbox_new' : 'mailbox'];
      } else if (p.type === 'trough') {
        const arr = p.kind === 'coop' ? s.coopTroughs : s.barnTroughs;
        spr = this.sprites.objects[arr[p.index] ? 'trough_full' : 'trough_empty'];
      } else if (p.type === 'incubator') {
        spr = this.sprites.objects[s.incubator ? 'incubator_egg' : 'incubator_empty'];
      } else {
        spr = this.sprites.objects[p.type];
      }
      if (!spr) continue;
      const dx = p.x * RT + (p.ox || 0) * SCALE;
      const dy = p.y * RT + (p.oy || 0) * SCALE;
      const sy = (p.type === 'calendar' || p.type === 'beach_blanket') ? 0 : p.y * RT + 26;
      pushSort(sy, () => ctx.drawImage(spr, dx, dy));
    }

    // Festival bunting & soup pot
    if (s.map === 'town' && game.getActiveFestival()) {
      const fest = game.getActiveFestival();
      if (fest.id === 'harvest_fest' && this.sprites.objects.soup_pot) {
        pushSort(13 * RT, () => ctx.drawImage(this.sprites.objects.soup_pot, 13.75 * RT, 12 * RT));
      }
      pushSort(10 * RT, () => {
        const cols = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#ff80ab'];
        for (let i = 0; i < 16; i++) {
          ctx.fillStyle = cols[i % cols.length];
          const px = 10 * RT + i * 18;
          const py = 9 * RT - 12 + Math.round(Math.sin(i * 0.4) * 5);
          ctx.beginPath();
          ctx.moveTo(px, py); ctx.lineTo(px + 12, py); ctx.lineTo(px + 6, py + 11);
          ctx.fill();
        }
      });
    }

    // Helper to draw 4-dir animated LPC animal
    const drawAnimal = (type, wx, wy, dir, moving, champion = false, woolDays = 0, sick = false) => {
      const { key, size } = getAnimalSheetInfo(type, champion, woolDays);
      const sheet = this.sprites.animals[key];
      if (!sheet) return;
      const row = DIR_ROW[dir || 'down'] ?? 2;
      const col = moving ? (Math.floor(Math.max(0, game.time) * 6) % 4) : 0;
      const drawW = type === 'cow' ? 84 : type === 'sheep' ? 76 : size;
      const drawH = drawW;
      pushSort(wy + 10, () => {
        this._drawShadow(ctx, wx, wy + 8, drawW * 0.28, drawW * 0.11, 0.26);
        ctx.drawImage(sheet, col * size, row * size, size, size, Math.round(wx - drawW / 2), Math.round(wy - drawH * 0.72), drawW, drawH);
        if (sick) {
          ctx.fillStyle = '#9c4ce0';
          ctx.font = 'bold 16px sans-serif';
          ctx.fillText('!', wx - 3, wy - drawH * 0.68);
        }
      });
    };

    // Decorative ranch cows/sheep in town
    if (map.decorAnimals) {
      for (const da of map.decorAnimals) {
        drawAnimal(da.type, da.x * RT, da.y * RT, 'down', false);
      }
    }

    // Farm Shiba dog
    if (s.map === 'farm') {
      const d = s.dog;
      drawAnimal('dog', d.x * SCALE, d.y * SCALE, d.dir || 'down', d.vx !== 0 || d.vy !== 0);
    }

    // Livestock animals
    for (const a of s.animals) {
      if (a.map !== s.map) continue;
      drawAnimal(a.type, a.x * SCALE, a.y * SCALE, a.dir || 'down', a.vx !== 0 || a.vy !== 0, a.champion, a.woolDays, a.sick);
    }

    // Helper to draw 64x64 LPC character
    const drawChar = (charId, wx, wy, dir, frame) => {
      const sheet = this.sprites.chars[charId];
      if (!sheet) return;
      const row = DIR_ROW[dir || 'down'] ?? 2;
      ctx.drawImage(sheet, frame * 64, row * 64, 64, 64, Math.round(wx - 32), Math.round(wy - 54), 64, 64);
    };

    // Harvest Goddess hovering over spring
    if (s.map === 'hill' && game.goddessShowTimer > 0) {
      const hover = Math.sin(game.time * 5) * 6;
      const gx = 6.5 * RT, gy = 5.5 * RT;
      pushSort(6 * RT, () => {
        ctx.fillStyle = 'rgba(130, 255, 225, 0.45)';
        ctx.beginPath(); ctx.ellipse(gx, gy + 10, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
        drawChar('goddess', gx, gy + hover, 'down', 0);
      });
    }

    // Active NPCs (skip cutscenePartner to avoid duplicates)
    for (const n of game.activeNpcs) {
      if (game.cutscenePartner && game.cutscenePartner.id === n.id) continue;
      const nx = n.x * SCALE, ny = n.y * SCALE;
      const def = NPCS[n.id];
      const near = Math.hypot(n.x - s.px, n.y - s.py) < 30;
      pushSort(ny + 8, () => {
        this._drawShadow(ctx, nx, ny + 6, 12, 5, 0.28);
        drawChar(n.id, nx, ny, n.dir || 'down', 0);
        if (near && game.mode === 'playing' && def) {
          ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
          const tw = ctx.measureText(def.name).width;
          ctx.fillStyle = 'rgba(48, 26, 10, 0.84)';
          ctx.fillRect(Math.round(nx - tw / 2 - 6), Math.round(ny - 62), tw + 12, 18);
          ctx.fillStyle = '#fff8dc';
          ctx.fillText(def.name, Math.round(nx - tw / 2), Math.round(ny - 49));
        }
      });
    }

    // Cutscene date/wedding/fireworks partner standing beside player!
    if (game.cutscenePartner) {
      const cp = game.cutscenePartner;
      const cx = cp.x * SCALE, cy = cp.y * SCALE;
      pushSort(cy + 8, () => {
        this._drawShadow(ctx, cx, cy + 6, 12, 5, 0.28);
        drawChar(cp.id, cx, cy, cp.dir || 'left', 0);
      });
    }

    // Player character!
    pushSort(ppy + 8, () => {
      const frame = game.isMoving ? (1 + (Math.floor(Math.max(0, game.time) * 11) % 8)) : 0;
      const inSpring = s.map === 'hill' &&
        Math.floor(s.px / TILE) >= 18 && Math.floor(s.px / TILE) <= 21 &&
        Math.floor(s.py / TILE) >= 12 && Math.floor(s.py / TILE) <= 14;

      if (!inSpring) this._drawShadow(ctx, ppx, ppy + 6, 12, 5, 0.30);

      if (game.charging && game.chargeLevel > 0) {
        ctx.fillStyle = game.chargeLevel >= 4 ? 'rgba(99,216,232,0.52)' : 'rgba(255,218,74,0.48)';
        ctx.beginPath();
        ctx.arc(ppx, ppy - 18, 20 + Math.sin(game.time * 24) * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (inSpring) {
        const sheet = this.sprites.chars.player;
        const row = DIR_ROW[s.dir] ?? 2;
        if (sheet) ctx.drawImage(sheet, 0, row * 64, 64, 38, Math.round(ppx - 32), Math.round(ppy - 30), 64, 38);
      } else {
        drawChar('player', ppx, ppy, s.dir, frame);
      }

      // Held item floating cleanly above farmer's head (classic FoMT!)
      const held = game.getHeldItem();
      if (held && !held.id.startsWith('seed_') && game.swingTimer <= 0 && !inSpring) {
        const ic = this.sprites.getItemIcon(held.id);
        if (ic) ctx.drawImage(ic, Math.round(ppx - 12), Math.round(ppy - 70), 24, 24);
      }

      // Tool swing visual
      if (game.swingTimer > 0 && game.swingTool) {
        const dv = DIR_VEC[s.dir];
        const lv = s.tools[game.swingTool]?.level || 0;
        const ic = this.sprites.getToolIcon(game.swingTool, lv);
        const ox = dv.x * 24 - 14;
        const oy = dv.y * 24 - 24 + Math.sin(game.swingTimer * 28) * 6;
        if (ic) ctx.drawImage(ic, Math.round(ppx + ox), Math.round(ppy + oy), 28, 28);
      }
    });

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.fn();

    // Fishing line & bobber
    if (game.mode === 'fishing' && game.fishing) {
      const f = game.fishing;
      const bx = f.bx * SCALE, by = f.by * SCALE;
      const bob = f.phase === 'bite' ? 6 : Math.sin(game.time * 5) * 2.5;
      ctx.strokeStyle = '#e0f7ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ppx, ppy - 22);
      ctx.lineTo(bx, by + bob);
      ctx.stroke();
      ctx.fillStyle = '#e03c3c';
      ctx.fillRect(bx - 4, by - 4 + bob, 8, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx - 4, by + 2 + bob, 8, 4);
      if (f.phase === 'bite') {
        ctx.fillStyle = '#ffe047';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText('!!', bx - 8, by - 14);
      }
      ctx.lineWidth = 1;
    }

    // Subtle map exit direction badges
    ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
    const drawBadge = (x, y, label) => {
      const bx = x * RT + 16 + Math.sin(game.time * 4) * 2.5;
      const by = y * RT + 16;
      const w = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(42, 24, 10, 0.78)';
      ctx.fillRect(Math.round(bx - w / 2), Math.round(by - 10), w, 20);
      ctx.strokeStyle = 'rgba(255, 224, 140, 0.6)';
      ctx.strokeRect(Math.round(bx - w / 2), Math.round(by - 10), w, 20);
      ctx.fillStyle = '#ffe999';
      ctx.fillText(label, Math.round(bx - w / 2 + 6), Math.round(by + 4));
    };
    if (s.map === 'farm') {
      drawBadge(28, 7.5, '翠石鎮 →');
      drawBadge(12.5, 20.5, '↓ 後山');
    } else if (s.map === 'town') {
      drawBadge(1.3, 10.4, '← 牧場');
      drawBadge(13.5, 19.3, '↓ 海邊');
    } else if (s.map === 'beach') {
      drawBadge(13.5, 0.9, '↑ 翠石鎮');
      drawBadge(21, 1.5, '海之家');
      drawBadge(13, 15.1, '🎣 釣魚碼頭');
    } else if (s.map === 'hill') {
      drawBadge(13, 0.8, '↑ 牧場');
      drawBadge(19.5, 3.8, '礦場');
      drawBadge(20, 13, '♨ 溫泉');
    } else if (s.map === 'mine') {
      drawBadge(5, 0.8, '↑ 出礦場');
    }

    // Particles
    for (const p of game.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x * SCALE), Math.round(p.y * SCALE), p.size * SCALE, p.size * SCALE);
    }

    // Floating texts & emotes
    ctx.font = 'bold 14px "Noto Sans TC", sans-serif';
    for (const f of game.floats) {
      ctx.globalAlpha = clamp(f.t * 1.4, 0, 1);
      const fx = Math.round(f.x * SCALE - 22);
      const fy = Math.round(f.y * SCALE);
      ctx.fillStyle = '#2b1608';
      ctx.fillText(f.text, fx + 2, fy + 2);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, fx, fy);
    }
    ctx.globalAlpha = 1;
    ctx.font = '18px sans-serif';
    for (const e of game.emotes) {
      const yOff = (1.2 - e.t) * 14;
      const ex = e.x * SCALE, ey = e.y * SCALE - 18 - yOff;
      ctx.fillStyle = 'rgba(255,252,240,0.94)';
      ctx.beginPath(); ctx.arc(ex, ey, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4b2b18'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = e.color;
      ctx.fillText(e.text, ex - 8, ey + 6);
    }

    ctx.restore();

    // 5. Screen-space ambient weather, day-night lighting, fireworks & heart rain!
    if (!INDOOR_MAPS.has(s.map)) {
      this._renderAmbient(game, s.weather, s.season);
      this._renderDayNight(game, map);
    } else if (game.sceneTint === 'warm') {
      ctx.fillStyle = 'rgba(255, 145, 55, 0.16)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    if (game.fireworkSparks && game.fireworkSparks.length) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const sp of game.fireworkSparks) {
        ctx.globalAlpha = clamp(sp.t * 1.4, 0, 1);
        ctx.fillStyle = sp.color;
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 4, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(sp.x + 1), Math.round(sp.y + 1), 2, 2);
      }
      ctx.restore();
    }

    if (game.heartRain && game.heartRain.length) {
      for (const h of game.heartRain) {
        ctx.globalAlpha = clamp(h.t * 0.65, 0, 0.92);
        ctx.font = `${Math.round(h.size)}px sans-serif`;
        ctx.fillStyle = '#5c1428';
        ctx.fillText('♥', Math.round(h.x + 1), Math.round(h.y + 1));
        ctx.fillStyle = h.color;
        ctx.fillText('♥', Math.round(h.x), Math.round(h.y));
      }
      ctx.globalAlpha = 1;
    }

    // 6. Fade overlay
    if (game.fade > 0) {
      ctx.fillStyle = `rgba(12, 16, 10, ${game.fade})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }

  _renderAmbient(game, weather, season) {
    const ctx = this.ctx;
    const sx = VIEW_W / 440;
    const sy = VIEW_H / 260;
    for (const a of game.ambient) {
      const ax = a.x * sx, ay = a.y * sy;
      if (weather === WEATHER.RAIN || weather === WEATHER.STORM) {
        ctx.strokeStyle = 'rgba(185, 225, 255, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax - 7, ay + 18);
        ctx.stroke();
      } else if (weather === WEATHER.SNOW || season === 3) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(Math.round(ax), Math.round(ay), 3, 3);
      } else if (season === 0) {
        ctx.fillStyle = '#ffb8d4';
        ctx.fillRect(Math.round(ax), Math.round(ay), 4, 3);
        ctx.fillStyle = '#ffeef5';
        ctx.fillRect(Math.round(ax), Math.round(ay), 2, 2);
      } else if (season === 2) {
        ctx.fillStyle = a.p > 3 ? '#e85828' : '#f5a623';
        ctx.fillRect(Math.round(ax), Math.round(ay), 5, 3);
      }
    }
    ctx.lineWidth = 1;
  }

  _renderDayNight(game, map) {
    const ctx = this.ctx;
    const m = game.state.minutes;
    let tint = null;
    let lanternAlpha = 0;

    if (game.sceneTint === 'sunset') {
      tint = 'rgba(232, 92, 58, 0.30)';
      lanternAlpha = 0.65;
    } else if (game.sceneTint === 'night') {
      tint = 'rgba(14, 22, 66, 0.56)';
      lanternAlpha = 0.95;
    } else if (m >= 1020 && m < 1140) {
      const t = (m - 1020) / 120;
      tint = `rgba(215, 95, 35, ${(t * 0.28).toFixed(3)})`;
      lanternAlpha = t * 0.55;
    } else if (m >= 1140) {
      const t = Math.min(1, (m - 1140) / 120);
      tint = `rgba(18, 28, 72, ${(0.28 + t * 0.30).toFixed(3)})`;
      lanternAlpha = 0.55 + t * 0.45;
    } else if (game.state.weather === WEATHER.RAIN || game.state.weather === WEATHER.STORM) {
      tint = 'rgba(42, 68, 98, 0.22)';
    }

    if (tint) {
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    if (lanternAlpha > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const p of map.props) {
        if (p.type !== 'lantern') continue;
        const lx = p.x * RT + 16 - this.camX;
        const ly = p.y * RT - 8 - this.camY;
        const grad = ctx.createRadialGradient(lx, ly, 4, lx, ly, 72);
        grad.addColorStop(0, `rgba(255, 220, 120, ${(lanternAlpha * 0.72).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 190, 80, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(lx - 72, ly - 72, 144, 144);
      }
      ctx.restore();
    }
  }

  _renderTitleBackdrop(game) {
    const ctx = this.ctx;
    const map = game.maps.farm;
    const panX = Math.round(60 + Math.sin(Math.max(0, game.time) * 0.16) * 48);
    const panY = Math.round(28 + Math.cos(Math.max(0, game.time) * 0.13) * 24);

    ctx.fillStyle = '#4e9134';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    ctx.save();
    ctx.translate(-panX, -panY);
    this._renderGround(ctx, map, 0, 0, 0, map.w - 1, map.h - 1, game.time);

    // Showcase a lush ripe patch of tomatoes, corn & carrots on the title farm!
    const showcase = ['tomato', 'corn', 'carrot'];
    for (let y = 11; y <= 13; y++) {
      for (let x = 14; x <= 16; x++) {
        drawAutoTile3x6(ctx, this.sprites.world.plowed_wet, x, y, (dx, dy) => (x + dx >= 14 && x + dx <= 16 && y + dy >= 11 && y + dy <= 13), x + y);
        const cs = this.sprites.crops[`${showcase[y - 11]}_3`];
        if (cs) ctx.drawImage(cs, x * RT, y * RT - 32, 32, 64);
      }
    }
    for (const b of map.buildings) {
      const spr = this.sprites.buildings[b.sprite];
      if (spr) ctx.drawImage(spr, b.x * RT, b.y * RT, b.w * RT, b.h * RT);
    }
    for (const p of map.props) {
      if (p.type === 'palm_tree') {
        const spr = this.sprites.objects[(game.state?.season === 3) ? 'palm_tree_winter' : 'palm_tree'];
        if (!spr) continue;
        pushSort(p.y * RT + 26, () => {
          ctx.drawImage(spr, Math.round(p.x * RT + 16 - spr.width / 2), Math.round((p.y + 1) * RT - spr.height + 6));
        });
        continue;
      }
      if (p.type === 'boat') {
        const spr = this.sprites.objects.boat;
        if (!spr) continue;
        const bob = Math.round(Math.sin(game.time * 2.2 + p.x) * 3);
        pushSort(p.y * RT + 26, () => ctx.drawImage(spr, p.x * RT, p.y * RT + bob));
        continue;
      }
      if (p.type === 'tree' || p.type === 'honey_tree') {
        const spr = this.sprites.trees[`${p.type}_0`];
        if (spr) ctx.drawImage(spr, Math.round(p.x * RT + 16 - spr.width / 2), Math.round((p.y + 1) * RT - spr.height + 6));
      } else {
        const spr = this.sprites.objects[p.type];
        if (spr) ctx.drawImage(spr, p.x * RT + (p.ox || 0) * SCALE, p.y * RT + (p.oy || 0) * SCALE);
      }
    }
    // Animated farmer & Shiba dog & cute cow greeting!
    const f = 1 + (Math.floor(Math.max(0, game.time) * 6) % 8);
    if (this.sprites.chars.player) {
      this._drawShadow(ctx, 11.5 * RT, 7.6 * RT, 12, 5, 0.28);
      ctx.drawImage(this.sprites.chars.player, f * 64, 2 * 64, 64, 64, 11.5 * RT - 32, 7.6 * RT - 54, 64, 64);
    }
    const dogX = 9 * RT + Math.sin(game.time * 1.4) * 18;
    const dogDir = Math.cos(game.time * 1.4) >= 0 ? 3 : 1;
    if (this.sprites.animals.dog) {
      ctx.drawImage(this.sprites.animals.dog, (Math.floor(Math.max(0, game.time) * 6) % 4) * 48, dogDir * 48, 48, 48, dogX - 24, 8 * RT - 28, 48, 48);
    }
    ctx.restore();

    this._renderAmbient(game, WEATHER.SUNNY, 0);
  }
}
