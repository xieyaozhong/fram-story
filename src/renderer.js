import { TILE, VIEW_W, VIEW_H, INDOOR_MAPS, WEATHER, DIR_VEC, clamp } from './constants.js';
import { CROPS, NPCS } from './data.js';

export class Renderer {
  constructor(canvas, sprites) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.sprites = sprites;
    this.camX = 0;
    this.camY = 0;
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
    const mapW = map.w * TILE;
    const mapH = map.h * TILE;

    // Camera follow centered on player, clamped (or centered if indoor map is smaller than viewport)
    if (mapW <= VIEW_W) {
      this.camX = -Math.floor((VIEW_W - mapW) / 2);
    } else {
      const targetX = s.px - VIEW_W / 2;
      this.camX = Math.round(clamp(targetX, 0, mapW - VIEW_W));
    }
    if (mapH <= VIEW_H) {
      this.camY = -Math.floor((VIEW_H - mapH) / 2);
    } else {
      const targetY = s.py - VIEW_H / 2 - 6;
      this.camY = Math.round(clamp(targetY, 0, mapH - VIEW_H));
    }

    // Background fill for compact interiors
    ctx.fillStyle = s.map === 'mine' ? '#1c1510' : INDOOR_MAPS.has(s.map) ? '#26170c' : '#2d5922';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    ctx.save();
    ctx.translate(-this.camX, -this.camY);

    const waterFrame = Math.floor(Math.max(0, game.time) * 2.2) & 1;

    // 1. Ground tiles
    const x0 = Math.max(0, Math.floor(this.camX / TILE));
    const y0 = Math.max(0, Math.floor(this.camY / TILE));
    const x1 = Math.min(map.w - 1, Math.ceil((this.camX + VIEW_W) / TILE));
    const y1 = Math.min(map.h - 1, Math.ceil((this.camY + VIEW_H) / TILE));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const g = map.ground[y][x];
        let spr;
        if (g === 'grass') {
          const v = (x * 13 + y * 29) & 3;
          spr = this.sprites.tiles[`grass_${s.season}_${v}`];
        } else if (g === 'water') spr = this.sprites.tiles[`water_${waterFrame}`];
        else if (g === 'hotspring') spr = this.sprites.tiles[`hotspring_${waterFrame}`];
        else if (g === 'goddess_water') spr = this.sprites.tiles[`goddess_water_${waterFrame}`];
        else spr = this.sprites.tiles[g] || this.sprites.tiles.dirt;
        if (spr) ctx.drawImage(spr, x * TILE, y * TILE);

        // Subtle stone/earth shore rim around water & ponds for classic GBA depth
        if (g === 'water' || g === 'goddess_water') {
          const isW = (nx, ny) => {
            const t = map.ground[ny]?.[nx];
            return t === 'water' || t === 'goddess_water' || t === 'bridge';
          };
          ctx.fillStyle = '#3b2412';
          if (!isW(x, y - 1)) { ctx.fillStyle = '#8c6943'; ctx.fillRect(x * TILE, y * TILE, TILE, 2); ctx.fillStyle = '#c4e8ff'; ctx.fillRect(x * TILE, y * TILE + 2, TILE, 1); }
          if (!isW(x, y + 1)) { ctx.fillStyle = '#6e4e2e'; ctx.fillRect(x * TILE, y * TILE + TILE - 2, TILE, 2); }
          if (!isW(x - 1, y)) { ctx.fillStyle = '#7d5b38'; ctx.fillRect(x * TILE, y * TILE, 2, TILE); }
          if (!isW(x + 1, y)) { ctx.fillStyle = '#7d5b38'; ctx.fillRect(x * TILE + TILE - 2, y * TILE, 2, TILE); }
        }

        // Farm soil overlay
        if (s.map === 'farm') {
          const cell = s.farmTiles[`${x},${y}`];
          if (cell && cell.tilled) {
            ctx.drawImage(cell.watered ? this.sprites.tiles.watered : this.sprites.tiles.tilled, x * TILE, y * TILE);
          }
        }
        // Mine dug / stairs overlay
        if (s.map === 'mine') {
          const mc = game.mineTiles[`${x},${y}`];
          if (mc) {
            if (mc.stairs) ctx.drawImage(this.sprites.tiles.stairs_down, x * TILE, y * TILE);
            else if (mc.dug) ctx.drawImage(this.sprites.tiles.mine_dug, x * TILE, y * TILE);
          }
        }
      }
    }

    // 2. Target tile & 3x3 seed / charge preview overlays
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
          ctx.fillStyle = ok ? `rgba(140, 255, 110, ${0.28 * pulse})` : `rgba(255, 120, 90, ${0.14})`;
          ctx.fillRect(t.tx * TILE + 1, t.ty * TILE + 1, TILE - 2, TILE - 2);
          ctx.strokeStyle = ok ? `rgba(240, 255, 180, ${0.75 * pulse})` : 'rgba(255,255,255,0.22)';
          ctx.lineWidth = 1;
          ctx.strokeRect(t.tx * TILE + 0.5, t.ty * TILE + 0.5, TILE - 1, TILE - 1);
        }
      } else {
        const targets = game.getToolTargetTiles(s.equippedTool, game.charging ? game.chargeLevel : 0);
        for (const t of targets) {
          if (t.tx < 0 || t.ty < 0 || t.tx >= map.w || t.ty >= map.h) continue;
          ctx.strokeStyle = game.charging ? `rgba(255, 224, 70, ${0.95})` : `rgba(255, 250, 210, ${0.65 * pulse})`;
          ctx.fillStyle = game.charging ? `rgba(255, 200, 50, ${0.26})` : 'rgba(255, 255, 255, 0.08)';
          ctx.fillRect(t.tx * TILE + 1, t.ty * TILE + 1, TILE - 2, TILE - 2);
          ctx.strokeRect(t.tx * TILE + 0.5, t.ty * TILE + 0.5, TILE - 1, TILE - 1);
        }
      }
    }

    // 3. Flat crops (stage 0 & 1) & debris & ground items
    const drawList = [];
    const pushSort = (sortY, fn) => drawList.push({ y: sortY, fn });

    if (s.map === 'farm') {
      for (const [key, cell] of Object.entries(s.farmTiles)) {
        const [tx, ty] = key.split(',').map(Number);
        if (tx < x0 - 1 || tx > x1 + 1 || ty < y0 - 1 || ty > y1 + 1) continue;
        if (cell.debris) {
          const spr = this.sprites.objects[cell.debris];
          pushSort(ty * TILE + 14, () => ctx.drawImage(spr, tx * TILE, ty * TILE));
        }
        if (cell.crop) {
          const def = CROPS[cell.crop.id];
          let spr;
          if (cell.crop.wilted) spr = this.sprites.crops.wilted;
          else if (cell.crop.days >= def.days) spr = this.sprites.crops[`${def.id}_3`];
          else if (cell.crop.days >= Math.ceil(def.days * 0.5)) spr = this.sprites.crops[`${def.id}_2`];
          else if (cell.crop.days >= 1) spr = this.sprites.crops.stage_1;
          else spr = this.sprites.crops.stage_0;
          const sortY = ty * TILE + (cell.crop.days >= def.days ? 14 : 8);
          pushSort(sortY, () => {
            ctx.drawImage(spr, tx * TILE, ty * TILE - 4);
            // Tiny sparkle on ripe crop!
            if (!cell.crop.wilted && cell.crop.days >= def.days && Math.floor(game.time * 4 + tx + ty) % 5 === 0) {
              ctx.fillStyle = '#fff9c4';
              ctx.fillRect(tx * TILE + 11, ty * TILE - 1, 2, 2);
            }
          });
        }
      }
    }

    if (s.map === 'mine') {
      for (const [key, mc] of Object.entries(game.mineTiles)) {
        if (!mc.rock) continue;
        const [tx, ty] = key.split(',').map(Number);
        pushSort(ty * TILE + 14, () => ctx.drawImage(this.sprites.objects.mine_rock, tx * TILE, ty * TILE));
      }
    }

    // Coop eggs
    if (s.map === 'coop') {
      for (const e of s.coopEggs) {
        const ic = this.sprites.getItemIcon(e.id);
        pushSort(e.y * TILE + 12, () => {
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.fillRect(e.x * TILE + 4, e.y * TILE + 11, 8, 3);
          ctx.drawImage(ic, e.x * TILE + 2, e.y * TILE + 2, 12, 12);
        });
      }
    }

    // Hill forage
    if (s.map === 'hill') {
      for (const f of s.forage) {
        const ic = this.sprites.getItemIcon(f.id);
        pushSort(f.y * TILE + 12, () => {
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.fillRect(f.x * TILE + 3, f.y * TILE + 12, 10, 3);
          ctx.drawImage(ic, f.x * TILE + 1, f.y * TILE + 1, 14, 14);
        });
      }
    }

    // Buildings
    for (const b of map.buildings) {
      const spr = this.sprites.buildings[b.sprite];
      pushSort((b.y + b.h) * TILE - 6, () => {
        ctx.fillStyle = 'rgba(20, 14, 8, 0.22)';
        ctx.fillRect(b.x * TILE + 2, (b.y + b.h) * TILE - 4, b.w * TILE - 2, 6);
        ctx.drawImage(spr, b.x * TILE, b.y * TILE);
      });
    }

    // Props
    for (const p of map.props) {
      let spr = null;
      if (p.type === 'tree') spr = this.sprites.objects[`tree_${s.season}`];
      else if (p.type === 'honey_tree') spr = this.sprites.objects[`honey_tree_${s.season}`];
      else if (p.type === 'mailbox') {
        const unread = s.mail.some((m) => !m.read);
        spr = this.sprites.objects[unread ? 'mailbox_new' : 'mailbox'];
      } else if (p.type === 'waterfall') {
        spr = this.sprites.objects[`waterfall_${waterFrame}`];
      } else if (p.type === 'trough') {
        const arr = p.kind === 'coop' ? s.coopTroughs : s.barnTroughs;
        spr = this.sprites.objects[arr[p.index] ? 'trough_full' : 'trough_empty'];
      } else if (p.type === 'incubator') {
        spr = this.sprites.objects[s.incubator ? 'incubator_egg' : 'incubator_empty'];
      } else {
        spr = this.sprites.objects[p.type];
      }
      if (!spr) continue;
      const dx = p.x * TILE + (p.ox || 0);
      const dy = p.y * TILE + (p.oy || 0);
      const sy = p.type === 'calendar' ? 0 : p.y * TILE + 13;
      pushSort(sy, () => {
        if (p.type === 'tree' || p.type === 'honey_tree') {
          ctx.fillStyle = 'rgba(20, 14, 8, 0.22)';
          ctx.fillRect(p.x * TILE - 2, p.y * TILE + 11, 20, 5);
        }
        ctx.drawImage(spr, dx, dy);
      });
    }

    // Festival soup pot / banners on town plaza!
    if (s.map === 'town' && game.getActiveFestival()) {
      const fest = game.getActiveFestival();
      if (fest.id === 'harvest_fest') {
        pushSort(13 * TILE, () => ctx.drawImage(this.sprites.objects.soup_pot, 13.75 * TILE, 12 * TILE));
      }
      pushSort(10 * TILE, () => {
        // Festive colorful pennant line across top of plaza
        const cols = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#ff80ab'];
        for (let i = 0; i < 16; i++) {
          ctx.fillStyle = cols[i % cols.length];
          const px = 10 * TILE + i * 9;
          const py = 9 * TILE - 6 + Math.round(Math.sin(i * 0.4) * 3);
          ctx.fillRect(px, py, 6, 5);
        }
      });
    }

    // Decorative ranch cows/sheep in town
    if (map.decorAnimals) {
      for (const da of map.decorAnimals) {
        const spr = this.sprites.animals[da.type];
        const bob = Math.sin(game.time * 2 + da.x) > 0.7 ? -1 : 0;
        pushSort(da.y * TILE + 12, () => {
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.fillRect(da.x * TILE - 8, da.y * TILE + 8, 18, 4);
          ctx.drawImage(spr, da.x * TILE - spr.width / 2, da.y * TILE - spr.height / 2 + bob);
        });
      }
    }

    // Farm dog
    if (s.map === 'farm') {
      const d = s.dog;
      const hop = (d.vx !== 0 || d.vy !== 0) ? Math.abs(Math.sin(game.time * 10)) * -2 : 0;
      pushSort(d.y + 4, () => {
        ctx.fillStyle = 'rgba(0,0,0,0.24)';
        ctx.fillRect(d.x - 5, d.y + 3, 10, 3);
        ctx.drawImage(this.sprites.animals.dog, Math.round(d.x - 8), Math.round(d.y - 10 + hop));
      });
    }

    // Livestock animals
    for (const a of s.animals) {
      if (a.map !== s.map) continue;
      let key = a.type;
      if (a.type === 'chicken' && a.champion) key = 'chicken_gold';
      if (a.type === 'sheep' && a.woolDays > 0) key = 'sheep_sheared';
      const spr = this.sprites.animals[key];
      const hop = (a.vx !== 0 || a.vy !== 0) ? Math.abs(Math.sin(game.time * 8 + a.x)) * -1.5 : 0;
      pushSort(a.y + 6, () => {
        ctx.fillStyle = 'rgba(0,0,0,0.24)';
        ctx.fillRect(a.x - spr.width * 0.35, a.y + 3, spr.width * 0.7, 3);
        ctx.drawImage(spr, Math.round(a.x - spr.width / 2), Math.round(a.y - spr.height + 7 + hop));
        if (a.sick) {
          ctx.fillStyle = '#9c4ce0';
          ctx.font = 'bold 9px sans-serif';
          ctx.fillText('!', a.x - 2, a.y - spr.height + 4);
        }
      });
    }

    // Harvest Goddess when summoned!
    if (s.map === 'hill' && game.goddessShowTimer > 0) {
      const hover = Math.sin(game.time * 5) * 3;
      const gSpr = this.sprites.npcs.goddess.down[0];
      pushSort(6 * TILE, () => {
        ctx.fillStyle = 'rgba(130, 255, 225, 0.45)';
        ctx.beginPath();
        ctx.ellipse(6.5 * TILE, 5.8 * TILE, 12, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(gSpr, Math.round(6.5 * TILE - 8), Math.round(5 * TILE - 14 + hover));
      });
    }

    // Active NPCs
    for (const n of game.activeNpcs) {
      const spr = this.sprites.npcs[n.id]?.down?.[0];
      if (!spr) continue;
      const def = NPCS[n.id];
      const near = Math.hypot(n.x - s.px, n.y - s.py) < 28;
      pushSort(n.y + 5, () => {
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.fillRect(n.x - 5, n.y + 3, 10, 3);
        ctx.drawImage(spr, Math.round(n.x - 8), Math.round(n.y - 18));
        if (near && game.mode === 'playing') {
          ctx.font = '7px "Noto Sans TC", sans-serif';
          const tw = ctx.measureText(def.name).width;
          ctx.fillStyle = 'rgba(48, 26, 10, 0.78)';
          ctx.fillRect(n.x - tw / 2 - 2, n.y - 28, tw + 4, 9);
          ctx.fillStyle = '#fff8dc';
          ctx.fillText(def.name, n.x - tw / 2, n.y - 21);
        }
      });
    }

    // Player character!
    pushSort(s.py + 5, () => {
      const frame = game.isMoving ? (Math.floor(game.time * 8) % 2 === 0 ? 1 : 2) : 0;
      const spr = this.sprites.player[s.dir][frame];
      const inSpring = s.map === 'hill' &&
        Math.floor(s.px / TILE) >= 18 && Math.floor(s.px / TILE) <= 21 &&
        Math.floor(s.py / TILE) >= 12 && Math.floor(s.py / TILE) <= 14;

      if (!inSpring) {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(s.px - 5, s.py + 3, 10, 3);
      }

      // Charge aura glow!
      if (game.charging && game.chargeLevel > 0) {
        ctx.fillStyle = game.chargeLevel >= 4 ? 'rgba(99,216,232,0.5)' : 'rgba(255,218,74,0.45)';
        ctx.beginPath();
        ctx.arc(s.px, s.py - 6, 9 + Math.sin(game.time * 24) * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (inSpring) {
        // Soaking chest-deep in the hot spring!
        ctx.drawImage(spr, 0, 0, 16, 15, Math.round(s.px - 8), Math.round(s.py - 12), 16, 15);
      } else {
        ctx.drawImage(spr, Math.round(s.px - 8), Math.round(s.py - 18));
      }

      // Classic FoMT held item bobbing above head (when holding non-seed item!)
      const held = game.getHeldItem();
      if (held && !held.id.startsWith('seed_') && game.swingTimer <= 0 && !inSpring) {
        const ic = this.sprites.getItemIcon(held.id);
        if (ic) {
          ctx.drawImage(ic, Math.round(s.px - 6), Math.round(s.py - 29), 12, 12);
        }
      }

      // Tool swing visual
      if (game.swingTimer > 0 && game.swingTool) {
        const dv = DIR_VEC[s.dir];
        const lv = s.tools[game.swingTool]?.level || 0;
        const ic = this.sprites.getToolIcon(game.swingTool, lv);
        const ox = dv.x * 13 - 7;
        const oy = dv.y * 13 - 11 + Math.sin(game.swingTimer * 28) * 3;
        ctx.drawImage(ic, Math.round(s.px + ox), Math.round(s.py + oy), 14, 14);
      }
    });

    // Execute Y-sorted render list
    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.fn();

    // Fishing line & bobber
    if (game.mode === 'fishing' && game.fishing) {
      const f = game.fishing;
      const bob = f.phase === 'bite' ? 3 : Math.sin(game.time * 5) * 1.2;
      ctx.strokeStyle = '#e0f7ff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(s.px, s.py - 10);
      ctx.lineTo(f.bx, f.by + bob);
      ctx.stroke();
      ctx.fillStyle = '#e03c3c';
      ctx.fillRect(f.bx - 2, f.by - 2 + bob, 4, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(f.bx - 2, f.by + 1 + bob, 4, 2);
      if (f.phase === 'bite') {
        ctx.fillStyle = '#ffe047';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('!!', f.bx - 5, f.by - 8);
      }
    }

    // Subtle map exit direction badges
    ctx.font = 'bold 7px "Noto Sans TC", sans-serif';
    const drawBadge = (x, y, label) => {
      const bx = x * TILE + 8 + Math.sin(game.time * 4) * 1.2;
      const by = y * TILE + 8;
      const w = ctx.measureText(label).width + 6;
      ctx.fillStyle = 'rgba(42, 24, 10, 0.72)';
      ctx.fillRect(bx - w / 2, by - 5, w, 10);
      ctx.fillStyle = '#ffe999';
      ctx.fillText(label, bx - w / 2 + 3, by + 2.5);
    };
    if (s.map === 'farm') {
      drawBadge(28, 7.5, '翠石鎮 →');
      drawBadge(12.5, 20.5, '↓ 後山');
    } else if (s.map === 'town') {
      drawBadge(1.4, 11.5, '← 牧場');
    } else if (s.map === 'hill') {
      drawBadge(13, 0.8, '↑ 牧場');
      drawBadge(19.5, 3.6, '礦場');
      drawBadge(20, 13, '♨ 溫泉');
    } else if (s.map === 'mine') {
      drawBadge(5, 0.8, '↑ 出礦場');
    }

    // Particles
    for (const p of game.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    // Floating texts & emotes
    ctx.font = 'bold 8px "Noto Sans TC", sans-serif';
    for (const f of game.floats) {
      ctx.globalAlpha = clamp(f.t * 1.4, 0, 1);
      ctx.fillStyle = '#2b1608';
      ctx.fillText(f.text, Math.round(f.x - 12) + 1, Math.round(f.y) + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, Math.round(f.x - 12), Math.round(f.y));
    }
    ctx.globalAlpha = 1;
    ctx.font = '11px sans-serif';
    for (const e of game.emotes) {
      const yOff = (1.2 - e.t) * 6;
      ctx.fillStyle = 'rgba(255,252,240,0.92)';
      ctx.beginPath();
      ctx.arc(e.x, e.y - yOff, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = e.color;
      ctx.fillText(e.text, e.x - 5, e.y + 4 - yOff);
    }

    ctx.restore();

    // 4. Screen-space ambient weather (petals / leaves / rain / snow)
    if (!INDOOR_MAPS.has(s.map)) {
      this._renderAmbient(game, s.weather, s.season);
      this._renderDayNight(game, map);
    }

    // 5. Fade overlay
    if (game.fade > 0) {
      ctx.fillStyle = `rgba(12, 16, 10, ${game.fade})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }

  _renderAmbient(game, weather, season) {
    const ctx = this.ctx;
    for (const a of game.ambient) {
      if (weather === WEATHER.RAIN || weather === WEATHER.STORM) {
        ctx.strokeStyle = 'rgba(185, 225, 255, 0.65)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(a.x - 4, a.y + 10);
        ctx.stroke();
      } else if (weather === WEATHER.SNOW || season === 3) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.fillRect(Math.round(a.x), Math.round(a.y), 2, 2);
      } else if (season === 0) {
        // Spring cherry blossom petals!
        ctx.fillStyle = '#ffb8d4';
        ctx.fillRect(Math.round(a.x), Math.round(a.y), 2, 2);
        ctx.fillStyle = '#ffe8f0';
        ctx.fillRect(Math.round(a.x), Math.round(a.y), 1, 1);
      } else if (season === 2) {
        // Autumn maple leaves!
        ctx.fillStyle = a.p > 3 ? '#e85828' : '#f5a623';
        ctx.fillRect(Math.round(a.x), Math.round(a.y), 3, 2);
      }
    }
  }

  _renderDayNight(game, map) {
    const ctx = this.ctx;
    const m = game.state.minutes;
    let tint = null;
    let lanternAlpha = 0;

    if (m >= 1020 && m < 1140) {
      // Golden sunset (17:00 - 19:00)
      const t = (m - 1020) / 120;
      tint = `rgba(215, 95, 35, ${(t * 0.28).toFixed(3)})`;
      lanternAlpha = t * 0.5;
    } else if (m >= 1140) {
      // Cozy indigo night (19:00+)
      const t = Math.min(1, (m - 1140) / 120);
      tint = `rgba(18, 28, 72, ${(0.28 + t * 0.28).toFixed(3)})`;
      lanternAlpha = 0.5 + t * 0.45;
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
        const lx = p.x * TILE + 8 - this.camX;
        const ly = p.y * TILE - 4 - this.camY;
        const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
        grad.addColorStop(0, `rgba(255, 220, 120, ${(lanternAlpha * 0.7).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 190, 80, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(lx - 34, ly - 34, 68, 68);
      }
      ctx.restore();
    }
  }

  _renderTitleBackdrop(game) {
    const ctx = this.ctx;
    const map = game.maps.farm;
    const panX = Math.round(28 + Math.sin(game.time * 0.18) * 26);
    const panY = Math.round(16 + Math.cos(game.time * 0.14) * 14);
    const wf = Math.floor(Math.max(0, game.time) * 2) & 1;

    ctx.save();
    ctx.translate(-panX, -panY);
    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const g = map.ground[y][x];
        const spr = g === 'grass'
          ? this.sprites.tiles[`grass_0_${(x * 13 + y * 29) & 3}`]
          : g === 'water' ? this.sprites.tiles[`water_${wf}`]
          : this.sprites.tiles[g] || this.sprites.tiles.dirt;
        if (spr) ctx.drawImage(spr, x * TILE, y * TILE);

        // Subtle stone/earth shore rim around water & ponds for classic GBA depth
        if (g === 'water' || g === 'goddess_water') {
          const isW = (nx, ny) => {
            const t = map.ground[ny]?.[nx];
            return t === 'water' || t === 'goddess_water' || t === 'bridge';
          };
          ctx.fillStyle = '#3b2412';
          if (!isW(x, y - 1)) { ctx.fillStyle = '#8c6943'; ctx.fillRect(x * TILE, y * TILE, TILE, 2); ctx.fillStyle = '#c4e8ff'; ctx.fillRect(x * TILE, y * TILE + 2, TILE, 1); }
          if (!isW(x, y + 1)) { ctx.fillStyle = '#6e4e2e'; ctx.fillRect(x * TILE, y * TILE + TILE - 2, TILE, 2); }
          if (!isW(x - 1, y)) { ctx.fillStyle = '#7d5b38'; ctx.fillRect(x * TILE, y * TILE, 2, TILE); }
          if (!isW(x + 1, y)) { ctx.fillStyle = '#7d5b38'; ctx.fillRect(x * TILE + TILE - 2, y * TILE, 2, TILE); }
        }
      }
    }
    // Showcase a few happy turnips on the title farm!
    for (let y = 11; y <= 13; y++) {
      for (let x = 14; x <= 16; x++) {
        ctx.drawImage(this.sprites.tiles.watered, x * TILE, y * TILE);
        ctx.drawImage(this.sprites.crops.turnip_3, x * TILE, y * TILE - 4);
      }
    }
    for (const b of map.buildings) {
      ctx.drawImage(this.sprites.buildings[b.sprite], b.x * TILE, b.y * TILE);
    }
    for (const p of map.props) {
      const spr = p.type === 'tree' ? this.sprites.objects.tree_0
        : p.type === 'honey_tree' ? this.sprites.objects.honey_tree_0
        : this.sprites.objects[p.type];
      if (spr) ctx.drawImage(spr, p.x * TILE + (p.ox || 0), p.y * TILE + (p.oy || 0));
    }
    // Cute animated farmer & dog greeting!
    const f = Math.floor(Math.max(0, game.time) * 3) % 3;
    ctx.drawImage(this.sprites.player.down[f], 11 * TILE, 7 * TILE - 10);
    ctx.drawImage(this.sprites.animals.dog, 9 * TILE + Math.sin(game.time * 1.5) * 8, 8 * TILE);
    ctx.restore();

    this._renderAmbient(game, WEATHER.SUNNY, 0);
  }
}
