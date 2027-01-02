// ============================================================================
// GROW RPG DX — Authentic EYEZMAZE Inter-Block Interactive Skit Engine
// Physical villagers, woodcutters, knights, rolling mythril minecarts, water
// waves, arcane orbs, flying Excalibur, bouncing slimes, dragon flames, siege
// volleys, healing leaves, bread-gift hearts & comic mishap skits!
// ============================================================================

import { PANELS } from './data.js?v=rpg3';

function lerpAngle(a, b, t) {
  const diff = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + diff * t;
}

export class RpgSkitDirector {
  constructor(renderer) {
    this.r = renderer;
    this.skits = [];
    this.ambientTimer = 0.7;
  }

  reset() {
    this.skits = [];
    this.ambientTimer = 0.7;
  }

  spawn(kind, fromId, toId, opts = {}) {
    if (this.skits.length > 26) this.skits.shift();
    this.skits.push({
      kind,
      fromId,
      toId: toId || fromId,
      t: 0,
      dur: opts.dur || 1.25,
      color: opts.color || '#ffe868',
      arcH: opts.arcH ?? 62,
      ambient: Boolean(opts.ambient),
      impacted: false,
      seed: Math.random() * 100,
    });
  }

  onEvent(evt, state) {
    if (!evt || !state) return;
    const tgt = evt.target;
    const src = evt.from;
    const has = (id) => (state.levels[id] || 0) > 0;

    // 1. Comic EYEZMAZE Mishap Skit!
    if (evt.type === 'mishap' && tgt) {
      this.spawn('mishap_comic', tgt, tgt, { dur: 1.35 });
      if (tgt === 'stairs' || state.rpg.slimeAlive) {
        if (has('house')) this.spawn('slime_raid', 'stairs', 'house', { dur: 1.35 });
      }
      return;
    }

    // 2. Explicit Source -> Target Inter-Block Story Skits!
    if (src && tgt && src !== tgt) {
      if (src === 'water') {
        this.spawn('water_wave', 'water', tgt, { dur: 1.15, color: '#58e8ff' });
      } else if (src === 'tree') {
        this.spawn('world_tree_leaves', 'tree', tgt, { dur: 1.3, color: '#8eff96', arcH: 72 });
      } else if (src === 'chest') {
        this.spawn('excalibur_flight', 'chest', tgt, { dur: 1.35, color: '#ffe458', arcH: 92 });
      } else if (src === 'tower') {
        this.spawn('arcane_orb', 'tower', tgt, { dur: 1.15, color: '#88f0ff', arcH: 82 });
      } else if (src === 'castle' && tgt === 'stairs') {
        this.spawn('siege_volley', 'castle', 'stairs', { dur: 1.15, color: '#ffe058', arcH: 88 });
        this.spawn('knight_march', 'castle', 'stairs', { dur: 1.35 });
      } else if (src === 'house' && tgt === 'stairs') {
        this.spawn('bread_gift', 'house', 'stairs', { dur: 1.5, color: '#ff82b8' });
      } else if (src === 'rock') {
        if (state.rpg.dragonState === 'tamed') {
          this.spawn('dragon_swoop', 'rock', tgt, { dur: 1.25, color: '#ffd048', arcH: 90 });
        } else {
          this.spawn('minecart_roll', 'rock', tgt, { dur: 1.25, color: '#78eaff' });
        }
      } else if (src === 'house') {
        this.spawn('woodcutter_trip', 'house', tgt, { dur: 1.35 });
      } else {
        this.spawn('arcane_orb', src, tgt, { dur: 1.1, color: '#ffe878', arcH: 68 });
      }
    }

    // 3. Contextual Place / LevelUp / Boss Clash Inter-Block Reactions!
    if (evt.type === 'place' && tgt) {
      if (tgt === 'tree' && has('house')) {
        this.spawn('woodcutter_trip', 'house', 'tree', { dur: 1.45 });
      } else if (tgt === 'castle') {
        if (has('tree')) this.spawn('woodcutter_trip', 'tree', 'castle', { dur: 1.35 });
        if (has('house')) this.spawn('knight_march', 'castle', 'house', { dur: 1.35 });
      } else if (tgt === 'water') {
        if (has('tree')) this.spawn('water_wave', 'water', 'tree', { dur: 1.2, color: '#58e8ff' });
        if (has('castle')) this.spawn('water_wave', 'water', 'castle', { dur: 1.3, color: '#58e8ff' });
        if (has('rock')) this.spawn('water_wave', 'water', 'rock', { dur: 1.25, color: '#88f4ff' });
      } else if (tgt === 'tower') {
        if (has('water')) this.spawn('arcane_orb', 'tower', 'water', { dur: 1.15, color: '#7cf4ff', arcH: 74 });
        if (has('castle')) this.spawn('arcane_orb', 'tower', 'castle', { dur: 1.25, color: '#b488ff', arcH: 78 });
      } else if (tgt === 'rock') {
        if (has('house')) this.spawn('minecart_roll', 'rock', 'house', { dur: 1.35, color: '#78eaff' });
        if (has('castle')) this.spawn('knight_march', 'castle', 'rock', { dur: 1.35 });
      } else if (tgt === 'chest') {
        if (has('rock')) this.spawn('minecart_roll', 'rock', 'chest', { dur: 1.25, color: '#ffe058' });
        if (has('house')) this.spawn('excalibur_flight', 'chest', 'house', { dur: 1.4, color: '#ffe868', arcH: 88 });
      } else if (tgt === 'stairs') {
        if (has('house')) this.spawn('slime_raid', 'stairs', 'house', { dur: 1.35 });
        if (has('castle')) this.spawn('siege_volley', 'castle', 'stairs', { dur: 1.2, color: '#ffe058', arcH: 86 });
        if (has('tower')) this.spawn('arcane_orb', 'tower', 'stairs', { dur: 1.2, color: '#80f4ff', arcH: 84 });
      } else if (tgt === 'house' && has('stairs')) {
        this.spawn('bread_gift', 'house', 'stairs', { dur: 1.5, color: '#ff82b8' });
      }
    }

    if (evt.type === 'boss_clash' && tgt) {
      if (has('castle')) this.spawn('siege_volley', 'castle', tgt, { dur: 1.05, color: '#ffe058', arcH: 88 });
      if (has('tower')) this.spawn('arcane_orb', 'tower', tgt, { dur: 1.05, color: '#78f4ff', arcH: 82 });
      if (has('tree')) this.spawn('world_tree_leaves', 'tree', 'house', { dur: 1.15, color: '#94ff9e', arcH: 66 });
      if (tgt === 'rock' && has('water')) this.spawn('water_wave', 'water', 'rock', { dur: 1.1, color: '#68eeff' });
    }
  }

  // Continuous Living EYEZMAZE RPG Diorama: actors & magic travel between blocks all the time!
  tickAmbient(dt, state) {
    this.ambientTimer -= dt;
    if (this.ambientTimer > 0) return;
    this.ambientTimer = 1.05 + Math.random() * 0.72;

    const has = (id) => (state.levels[id] || 0) > 0;
    const active = PANELS.filter((p) => has(p.id));
    if (active.length < 2) return;

    const pool = [];
    if (has('house') && has('tree')) {
      pool.push(() => this.spawn('woodcutter_trip', 'house', 'tree', { dur: 1.65, ambient: true }));
    }
    if (has('water') && has('tree')) {
      pool.push(() => this.spawn('water_wave', 'water', 'tree', { dur: 1.3, color: '#58e8ff', ambient: true }));
    }
    if (has('water') && has('castle')) {
      pool.push(() => this.spawn('water_wave', 'water', 'castle', { dur: 1.35, color: '#58e8ff', ambient: true }));
    }
    if (has('castle') && has('house')) {
      pool.push(() => this.spawn('knight_march', 'castle', 'house', { dur: 1.55, ambient: true }));
    }
    if (has('rock') && (has('house') || has('castle'))) {
      const dst = has('castle') && Math.random() < 0.5 ? 'castle' : 'house';
      pool.push(() => this.spawn('minecart_roll', 'rock', dst, { dur: 1.5, color: '#78eaff', ambient: true }));
    }
    if (has('tower') && (has('chest') || has('castle') || has('stairs'))) {
      const dsts = ['chest', 'castle', 'stairs'].filter(has);
      const dst = dsts[Math.floor(Math.random() * dsts.length)];
      pool.push(() => this.spawn('arcane_orb', 'tower', dst, { dur: 1.3, color: state.flags.theme === 'arcane' ? '#b88aff' : '#74f2ff', arcH: 80, ambient: true }));
    }
    if (has('tree') && (has('house') || has('castle')) && state.levels.tree >= 3) {
      const dst = has('castle') && Math.random() < 0.5 ? 'castle' : 'house';
      pool.push(() => this.spawn('world_tree_leaves', 'tree', dst, { dur: 1.45, color: '#94ffa0', arcH: 70, ambient: true }));
    }
    if (has('chest') && has('castle') && state.flags.excaliburDrawn) {
      pool.push(() => this.spawn('excalibur_flight', 'chest', 'castle', { dur: 1.5, color: '#ffe868', arcH: 86, ambient: true }));
    }
    if (state.rpg.demonState === 'befriended' && has('house') && has('stairs')) {
      pool.push(() => this.spawn('bread_gift', 'house', 'stairs', { dur: 1.75, color: '#ff82b8', ambient: true }));
    }
    if (state.rpg.dragonState === 'tamed' && has('rock') && has('castle')) {
      pool.push(() => this.spawn('dragon_swoop', 'rock', 'castle', { dur: 1.45, color: '#ffd048', arcH: 88, ambient: true }));
    }
    if (state.rpg.slimeAlive && has('stairs') && has('house')) {
      pool.push(() => this.spawn('slime_raid', 'stairs', 'house', { dur: 1.55, ambient: true }));
    }

    if (pool.length > 0) pool[Math.floor(Math.random() * pool.length)]();
  }

  update(dt, state) {
    const { s } = this.r.getPlanetGeom();
    for (const sk of this.skits) {
      sk.t += dt;
      const p = Math.min(1, sk.t / sk.dur);
      if (p >= 0.86 && !sk.impacted) {
        sk.impacted = true;
        if (sk.kind !== 'mishap_comic') {
          const dst = this.r.getAnchorPos(sk.toId, 28 * s);
          if (!this.r.popAnim[sk.toId]) {
            this.r.popAnim[sk.toId] = { t: 0, dur: 0.36 };
          }
          this.r._spawnVfxParticle({
            x: dst.x, y: dst.y, size: (sk.ambient ? 34 : 52) * s,
            vfx: sk.kind === 'water_wave' ? 'magic' : (sk.kind === 'siege_volley' || sk.kind === 'dragon_swoop' ? 'fire' : 'star'),
            color: sk.color, alpha: 0.84, life: 0.4,
          });
        }
      }
    }
    this.skits = this.skits.filter((sk) => sk.t < sk.dur);
    this.tickAmbient(dt, state);
  }

  _arcPt(fromId, toId, p, arcH, s) {
    const p1 = this.r.getAnchorPos(fromId, 28 * s);
    const p2 = this.r.getAnchorPos(toId, 28 * s);
    const mx = (p1.x + p2.x) * 0.5;
    const my = (p1.y + p2.y) * 0.5;
    const { cx, cy } = this.r.getPlanetGeom();
    const dx = mx - cx, dy = my - cy;
    const len = Math.hypot(dx, dy) || 1;
    const ctrlX = mx + (dx / len) * arcH * s;
    const ctrlY = my + (dy / len) * arcH * s;
    const u = 1 - p;
    return {
      x: u * u * p1.x + 2 * u * p * ctrlX + p * p * p2.x,
      y: u * u * p1.y + 2 * u * p * ctrlY + p * p * p2.y,
    };
  }

  render(ctx, s) {
    const { cx, cy, R } = this.r.getPlanetGeom();

    for (const sk of this.skits) {
      const p = Math.max(0, Math.min(1, sk.t / sk.dur));
      const fade = Math.min(1, p * 6) * Math.min(1, (1 - p) * 5.5);

      if (sk.kind === 'woodcutter_trip') {
        // Outbound to Tree -> Chop -> Carry Timber Log back!
        const a1 = this.r.getAnchorPos(sk.fromId).ang;
        const a2 = this.r.getAnchorPos(sk.toId).ang;
        let ang, carrying = false, chopping = false, dir = 1;
        if (p < 0.42) {
          ang = lerpAngle(a1, a2, p / 0.42);
          dir = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1)) >= 0 ? 1 : -1;
        } else if (p < 0.58) {
          ang = a2; chopping = true;
        } else {
          ang = lerpAngle(a2, a1, (p - 0.58) / 0.42);
          carrying = true;
          dir = Math.atan2(Math.sin(a1 - a2), Math.cos(a1 - a2)) >= 0 ? 1 : -1;
        }
        const hop = Math.abs(Math.sin(p * 30)) * 4.5 * s;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(cx + Math.cos(ang) * (R + 2 * s + hop), cy + Math.sin(ang) * (R + 2 * s + hop));
        ctx.rotate(ang + Math.PI * 0.5);
        ctx.scale(dir, 1);

        // Cute white EYEZMAZE Villager
        ctx.fillStyle = '#fffdf6'; ctx.strokeStyle = '#3a2618'; ctx.lineWidth = 2 * s;
        ctx.beginPath(); ctx.ellipse(0, -10 * s, 7 * s, 8.5 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3a9858';
        ctx.beginPath(); ctx.roundRect(-6 * s, -11 * s, 12 * s, 6 * s, 3 * s); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1e1612';
        ctx.beginPath(); ctx.arc(2.5 * s, -14 * s, 1.3 * s, 0, Math.PI * 2); ctx.fill();

        if (carrying) {
          // Timber log balanced on head!
          ctx.fillStyle = '#a46432'; ctx.strokeStyle = '#42240e'; ctx.lineWidth = 1.8 * s;
          ctx.beginPath(); ctx.roundRect(-11 * s, -24 * s, 22 * s, 6.5 * s, 3 * s); ctx.fill(); ctx.stroke();
        } else {
          // Swinging woodcutter axe!
          ctx.save();
          ctx.translate(6 * s, -12 * s);
          ctx.rotate(chopping ? Math.sin(p * 65) * 0.95 : -0.3);
          ctx.strokeStyle = '#78481c'; ctx.lineWidth = 2.2 * s;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -12 * s); ctx.stroke();
          ctx.fillStyle = '#dce8f4'; ctx.strokeStyle = '#3a2618'; ctx.lineWidth = 1.4 * s;
          ctx.beginPath(); ctx.moveTo(0, -12 * s); ctx.lineTo(6 * s, -10 * s); ctx.lineTo(4 * s, -6 * s); ctx.lineTo(0, -8 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
          if (chopping) this.r._drawVfx(ctx, 'spark', 10 * s, -14 * s, 24 * s, '#ffe478', 0.9, p * 12, true);
        }
        ctx.restore();
      } else if (sk.kind === 'water_wave') {
        // Curling blue water splash crests racing along globe surface!
        const a1 = this.r.getAnchorPos(sk.fromId).ang;
        const a2 = this.r.getAnchorPos(sk.toId).ang;
        for (let i = 0; i < 6; i++) {
          const wp = p * 1.25 - i * 0.06;
          if (wp <= 0 || wp >= 1) continue;
          const ang = lerpAngle(a1, a2, wp);
          const lift = Math.sin(wp * Math.PI) * 16 * s + (i % 2) * 5 * s;
          const x = cx + Math.cos(ang) * (R + 6 * s + lift);
          const y = cy + Math.sin(ang) * (R + 6 * s + lift);
          this.r._drawVfx(ctx, 'magic', x, y, (24 - i * 2) * s, sk.color, 0.78, wp * 6, true);
          ctx.save();
          ctx.fillStyle = '#b4f4ff'; ctx.strokeStyle = '#1474c4'; ctx.lineWidth = 1.6 * s;
          ctx.beginPath(); ctx.arc(x, y, (5.5 - i * 0.45) * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      } else if (sk.kind === 'knight_march') {
        // 2 Silver Armored Royal Knights with waving red pennants marching along globe!
        const a1 = this.r.getAnchorPos(sk.fromId).ang;
        const a2 = this.r.getAnchorPos(sk.toId).ang;
        const dir = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1)) >= 0 ? 1 : -1;
        for (let i = 0; i < 2; i++) {
          const kp = Math.max(0, Math.min(1, p * 1.12 - i * 0.10));
          const ang = lerpAngle(a1, a2, kp);
          const hop = Math.abs(Math.sin(kp * 28 + i)) * 4 * s;
          ctx.save();
          ctx.globalAlpha = fade;
          ctx.translate(cx + Math.cos(ang) * (R + 2 * s + hop), cy + Math.sin(ang) * (R + 2 * s + hop));
          ctx.rotate(ang + Math.PI * 0.5);
          ctx.scale(dir, 1);
          // Silver Armor & Helm
          ctx.fillStyle = '#d8e6f6'; ctx.strokeStyle = '#2c3448'; ctx.lineWidth = 1.9 * s;
          ctx.beginPath(); ctx.ellipse(0, -10 * s, 6.8 * s, 8.2 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Lance + fluttering crimson pennant!
          ctx.strokeStyle = '#6c7a8e'; ctx.lineWidth = 2 * s;
          ctx.beginPath(); ctx.moveTo(6 * s, -4 * s); ctx.lineTo(6 * s, -26 * s); ctx.stroke();
          ctx.fillStyle = '#e83444';
          ctx.beginPath(); ctx.moveTo(6 * s, -26 * s); ctx.lineTo(-4 * s, -23 * s + Math.sin(this.r.time * 16 + i) * 2 * s); ctx.lineTo(6 * s, -19 * s); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
      } else if (sk.kind === 'minecart_roll') {
        // Rolling Wooden Minecart heaped with glittering cyan Mythril & Gold!
        const a1 = this.r.getAnchorPos(sk.fromId).ang;
        const a2 = this.r.getAnchorPos(sk.toId).ang;
        const ang = lerpAngle(a1, a2, p);
        const dir = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1)) >= 0 ? 1 : -1;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(cx + Math.cos(ang) * (R + 3 * s), cy + Math.sin(ang) * (R + 3 * s));
        ctx.rotate(ang + Math.PI * 0.5);
        ctx.scale(dir, 1);
        // Sparkling Mythril & Gold Ore Mound
        ctx.fillStyle = '#5eeeff'; ctx.strokeStyle = '#185478'; ctx.lineWidth = 1.6 * s;
        ctx.beginPath(); ctx.moveTo(-8 * s, -12 * s); ctx.lineTo(-2 * s, -21 * s); ctx.lineTo(4 * s, -18 * s); ctx.lineTo(9 * s, -12 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffd848'; ctx.beginPath(); ctx.arc(3 * s, -14 * s, 3.2 * s, 0, Math.PI * 2); ctx.fill();
        // Wooden Cart Body
        ctx.fillStyle = '#9c6230'; ctx.strokeStyle = '#3a2210'; ctx.lineWidth = 2 * s;
        ctx.beginPath(); ctx.moveTo(-11 * s, -12 * s); ctx.lineTo(11 * s, -12 * s); ctx.lineTo(8 * s, -3 * s); ctx.lineTo(-8 * s, -3 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Spinning Iron Wheels
        ctx.fillStyle = '#4a5260';
        ctx.beginPath(); ctx.arc(-6 * s, -2.5 * s, 3.2 * s, 0, Math.PI * 2); ctx.arc(6 * s, -2.5 * s, 3.2 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        this.r._drawVfx(ctx, 'star4', 0, -20 * s, 24 * s, '#9ef6ff', 0.85, p * 8, true);
        ctx.restore();
      } else if (sk.kind === 'arcane_orb') {
        const pt = this._arcPt(sk.fromId, sk.toId, p, sk.arcH, s);
        this.r._drawVfx(ctx, 'light', pt.x, pt.y, 44 * s, sk.color, 0.85 * fade, p * 8, true);
        this.r._drawVfx(ctx, 'star', pt.x, pt.y, 32 * s, '#ffffff', 0.92 * fade, -p * 10, true);
        // Glowing trail beads
        for (let i = 1; i <= 4; i++) {
          const tp = Math.max(0, p - i * 0.055);
          const q = this._arcPt(sk.fromId, sk.toId, tp, sk.arcH, s);
          this.r._drawVfx(ctx, 'magic', q.x, q.y, (26 - i * 4) * s, sk.color, (0.72 - i * 0.14) * fade, tp * 8, true);
        }
      } else if (sk.kind === 'excalibur_flight') {
        // Radiant Spinning Golden Holy Excalibur soaring out of the Chest!
        const pt = this._arcPt(sk.fromId, sk.toId, p, sk.arcH, s);
        this.r._drawVfx(ctx, 'flare', pt.x, pt.y, 62 * s, '#ffe878', 0.88 * fade, 0, true);
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(pt.x, pt.y);
        ctx.rotate(p * Math.PI * 4 - 0.5);
        ctx.fillStyle = '#fff9d0'; ctx.strokeStyle = '#6c4208'; ctx.lineWidth = 2 * s;
        ctx.beginPath();
        ctx.moveTo(-3 * s, 10 * s); ctx.lineTo(3 * s, 10 * s); ctx.lineTo(3.5 * s, -16 * s); ctx.lineTo(0, -23 * s); ctx.lineTo(-3.5 * s, -16 * s);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(-8 * s, 6 * s, 16 * s, 4 * s);
        ctx.restore();
      } else if (sk.kind === 'slime_raid') {
        // 3 Bouncy Sky-Blue Slimes hopping along the globe from Dungeon Stairs!
        const a1 = this.r.getAnchorPos(sk.fromId).ang;
        const a2 = this.r.getAnchorPos(sk.toId).ang;
        for (let i = 0; i < 3; i++) {
          const sp = p * 1.18 - i * 0.08;
          if (sp <= 0 || sp >= 1) continue;
          const ang = lerpAngle(a1, a2, sp);
          const hop = Math.abs(Math.sin(sp * 22 + i)) * 9 * s;
          ctx.save();
          ctx.globalAlpha = fade;
          ctx.translate(cx + Math.cos(ang) * (R + 2 * s + hop), cy + Math.sin(ang) * (R + 2 * s + hop));
          ctx.rotate(ang + Math.PI * 0.5);
          ctx.scale(0.68, 0.68);
          this.r._drawSlime(ctx, s);
          ctx.restore();
        }
      } else if (sk.kind === 'siege_volley' || sk.kind === 'dragon_swoop') {
        // Volley of blazing golden siege bolts or Dragon fireballs arcing across the sky!
        const count = sk.kind === 'siege_volley' ? 4 : 5;
        for (let i = 0; i < count; i++) {
          const vp = p * 1.28 - i * 0.075;
          if (vp <= 0 || vp >= 1) continue;
          const pt = this._arcPt(sk.fromId, sk.toId, vp, sk.arcH + (i % 2) * 18, s);
          this.r._drawVfx(ctx, 'fire', pt.x, pt.y, 34 * s, sk.color, 0.9, vp * 8, true);
          this.r._drawVfx(ctx, 'flare', pt.x, pt.y, 44 * s, '#fff4a8', 0.72, 0, true);
        }
      } else if (sk.kind === 'world_tree_leaves') {
        for (let i = 0; i < 5; i++) {
          const lp = p * 1.25 - i * 0.07;
          if (lp <= 0 || lp >= 1) continue;
          const pt = this._arcPt(sk.fromId, sk.toId, lp, sk.arcH + Math.sin(i * 2) * 16, s);
          this.r._drawVfx(ctx, 'magic', pt.x, pt.y, 26 * s, sk.color, 0.85, lp * 6, true);
          ctx.save();
          ctx.translate(pt.x, pt.y); ctx.rotate(lp * 7 + i);
          ctx.fillStyle = '#9eff88'; ctx.strokeStyle = '#2a7838'; ctx.lineWidth = 1.4 * s;
          ctx.beginPath(); ctx.ellipse(0, 0, 6.5 * s, 3.2 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      } else if (sk.kind === 'bread_gift') {
        // Adorable Demon-Pact Skit: Hero carries steaming bread loaf to Demon Stairs -> floating Hearts!
        const a1 = this.r.getAnchorPos(sk.fromId).ang;
        const a2 = this.r.getAnchorPos(sk.toId).ang;
        const runP = Math.min(1, p / 0.65);
        const ang = lerpAngle(a1, a2, runP);
        const x = cx + Math.cos(ang) * (R + 14 * s);
        const y = cy + Math.sin(ang) * (R + 14 * s);
        ctx.save();
        ctx.globalAlpha = fade;
        if (p < 0.7) {
          // Cute warm golden bread loaf!
          ctx.translate(x, y);
          ctx.fillStyle = '#f4a838'; ctx.strokeStyle = '#683810'; ctx.lineWidth = 1.8 * s;
          ctx.beginPath(); ctx.ellipse(0, 0, 10 * s, 6.5 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#ffe8a8'; ctx.lineWidth = 1.5 * s;
          ctx.beginPath(); ctx.moveTo(-4 * s, -3 * s); ctx.lineTo(-1 * s, 2 * s); ctx.moveTo(2 * s, -3 * s); ctx.lineTo(5 * s, 2 * s); ctx.stroke();
        } else {
          // Floating Pink-Gold Hearts popping above Demon Citadel!
          const dst = this.r.getAnchorPos(sk.toId, 52 * s);
          const hp = (p - 0.7) / 0.3;
          for (let i = 0; i < 3; i++) {
            const hx = dst.x + (i - 1) * 18 * s;
            const hy = dst.y - hp * 36 * s - (i % 2) * 8 * s;
            this._drawHeart(ctx, hx, hy, 8.5 * s, '#ff64a8');
          }
          this.r._drawVfx(ctx, 'star', dst.x, dst.y - hp * 24 * s, 44 * s, '#ffd878', 0.85 * (1 - hp), hp * 4, true);
        }
        ctx.restore();
      } else if (sk.kind === 'mishap_comic') {
        // Authentic EYEZMAZE Comic Sweat-Drops & Dizzy Stars!
        const pos = this.r.getAnchorPos(sk.fromId, 46 * s);
        ctx.save();
        ctx.globalAlpha = fade;
        for (let i = 0; i < 3; i++) {
          const ang = -Math.PI * 0.8 + i * 0.8 + p * 0.9;
          const dist = (14 + p * 34) * s;
          const sx = pos.x + Math.cos(ang) * dist;
          const sy = pos.y + Math.sin(ang) * dist - Math.sin(p * Math.PI) * 18 * s;
          ctx.fillStyle = '#68d8ff'; ctx.strokeStyle = '#185898'; ctx.lineWidth = 1.6 * s;
          ctx.beginPath();
          ctx.moveTo(sx, sy - 6 * s);
          ctx.quadraticCurveTo(sx + 5 * s, sy + 2 * s, sx, sy + 5 * s);
          ctx.quadraticCurveTo(sx - 5 * s, sy + 2 * s, sx, sy - 6 * s);
          ctx.fill(); ctx.stroke();
        }
        for (let i = 0; i < 2; i++) {
          const da = this.r.time * 9 + i * Math.PI;
          this.r._drawVfx(ctx, 'star4', pos.x + Math.cos(da) * 18 * s, pos.y - 12 * s + Math.sin(da) * 6 * s, 22 * s, '#ffe858', 0.9 * fade, da, true);
        }
        ctx.restore();
      }
    }
  }

  _drawHeart(ctx, x, y, sz, col) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = col; ctx.strokeStyle = '#6e1438'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, sz * 0.45);
    ctx.bezierCurveTo(-sz, -sz * 0.1, -sz * 0.9, -sz * 0.9, 0, -sz * 0.35);
    ctx.bezierCurveTo(sz * 0.9, -sz * 0.9, sz, -sz * 0.1, 0, sz * 0.45);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}
