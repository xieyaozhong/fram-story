// ============================================================================
// GROW PLANET DX — Authentic EYEZMAZE Inter-Block Interactive Skit Engine
// Physical actors, streams, lightning, cogs, UFO shuttles, water jets, gifts &
// comic mishap reactions traveling continuously between blocks on the planet!
// ============================================================================

import { PANELS } from './data.js?v=gp7';

function lerpAngle(a, b, t) {
  const diff = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + diff * t;
}

export class PlanetSkitDirector {
  constructor(renderer) {
    this.r = renderer;
    this.skits = [];
    this.ambientTimer = 0.7;
  }

  reset() {
    this.skits = [];
    this.ambientTimer = 0.7;
  }

  // Spawn a physical inter-block skit between two panels!
  spawn(kind, fromId, toId, opts = {}) {
    if (this.skits.length > 26) this.skits.shift();
    this.skits.push({
      kind,
      fromId,
      toId: toId || fromId,
      t: 0,
      dur: opts.dur || 1.15,
      color: opts.color || '#ffe868',
      payload: opts.payload || 'gear',
      arcH: opts.arcH ?? 54,
      ambient: Boolean(opts.ambient),
      impacted: false,
      seed: Math.random() * 100,
    });
  }

  // React to every turn event with unmistakable EYEZMAZE physical interactions!
  onEvent(evt, state) {
    if (!evt || !state) return;
    const tgt = evt.target;
    const src = evt.from;
    const has = (id) => (state.levels[id] || 0) > 0;
    const th = state.flags.theme || 'green';

    // 1. Comic EYEZMAZE Mishap Skit!
    if (evt.type === 'mishap' && tgt) {
      this.spawn('mishap_comic', tgt, tgt, { dur: 1.35, payload: state.status[tgt] || 'damaged' });
      return;
    }

    // 2. Explicit from -> target interactions!
    if (src && tgt && src !== tgt) {
      if (src === 'pipe') {
        const isLava = state.flags.volcanoMode || th === 'volcano';
        this.spawn('water_jet', 'pipe', tgt, { dur: 1.15, color: isLava ? '#ff7828' : '#4ce6ff', payload: isLava ? 'lava' : 'water', arcH: 68 });
      } else if (src === 'propeller') {
        if (tgt === 'screen' || tgt === 'cube' || tgt === 'plate') {
          this.spawn('electric_bolt', 'propeller', tgt, { dur: 0.95, color: '#ffe848' });
        } else {
          this.spawn('wind_gust', 'propeller', tgt, { dur: 1.1, color: state.flags.fireTornado ? '#ff8830' : '#7ef4ff', arcH: 52 });
        }
      } else if (src === 'tornado') {
        this.spawn('wind_gust', 'tornado', tgt, { dur: 1.15, color: th === 'ice' ? '#c8f8ff' : (state.flags.fireTornado ? '#ff7828' : '#96f2ff'), arcH: 64 });
      } else if (src === 'gear' || src === 'screw') {
        this.spawn('cog_transfer', src, tgt, { dur: 1.1, color: '#ffd848' });
      } else if (src === 'plate' && (tgt === 'ladder' || tgt === 'cube' || tgt === 'screen' || tgt === 'ball')) {
        this.spawn('radar_wave', 'plate', tgt, { dur: 1.05, color: '#5ef4ff', arcH: 76 });
        if (tgt === 'ladder' || state.flags.ufoDocked) {
          this.spawn('ufo_shuttle', 'ladder', tgt === 'ladder' ? 'cube' : tgt, { dur: 1.35, color: '#ffe878', arcH: 86 });
        }
      } else if (src === 'ladder' && tgt === 'cube') {
        this.spawn('ufo_shuttle', 'ladder', 'cube', { dur: 1.45, color: '#ffe458', arcH: 92 });
      } else if (src === 'screen') {
        this.spawn('data_cubes', 'screen', tgt, { dur: 1.05, color: th === 'cyber' ? '#48ffea' : '#78e4ff', arcH: 62 });
      } else if (src === 'egg' || tgt === 'egg') {
        if (state.flags.whaleMode) {
          this.spawn('water_jet', 'egg', tgt === 'egg' ? 'hill' : tgt, { dur: 1.2, color: '#52e8ff', payload: 'water', arcH: 84 });
        } else if (state.flags.phoenixMode) {
          this.spawn('phoenix_swoop', 'egg', tgt === 'egg' ? 'hill' : tgt, { dur: 1.3, color: '#ff9628', arcH: 90 });
        } else {
          this.spawn('onky_builder', src, tgt, { dur: 1.25, payload: 'hammer' });
        }
      } else if (src === 'ball') {
        this.spawn('sunbeam_motes', 'ball', tgt, { dur: 1.1, color: '#ffe868', arcH: 72 });
      } else {
        this.spawn('onky_builder', src, tgt, { dur: 1.2, payload: 'gear' });
      }
    }

    // 3. Contextual Place / LevelUp / Max Block-to-Block Reactions!
    if (evt.type === 'place' && tgt) {
      if (has('egg') && tgt !== 'egg' && !state.flags.whaleMode && !state.flags.phoenixMode) {
        // Cute Onky villager runs over from Egg/Village to help build the new block!
        const tool = tgt === 'ladder' || tgt === 'hill' ? 'plank'
          : (tgt === 'gear' || tgt === 'cube' || tgt === 'screw' ? 'wrench' : 'hammer');
        this.spawn('onky_builder', 'egg', tgt, { dur: 1.3, payload: tool });
      }
      if (tgt === 'pipe' && has('hill')) {
        this.spawn('water_jet', 'pipe', 'hill', { dur: 1.2, color: state.flags.volcanoMode ? '#ff7828' : '#4ce6ff', payload: state.flags.volcanoMode ? 'lava' : 'water', arcH: 64 });
      }
      if (tgt === 'propeller' && has('tornado')) {
        this.spawn('wind_gust', 'propeller', 'tornado', { dur: 1.1, color: '#86f2ff', arcH: 52 });
      }
      if (tgt === 'screen' && has('propeller')) {
        this.spawn('electric_bolt', 'propeller', 'screen', { dur: 0.95, color: '#ffe848' });
      }
      if (tgt === 'gear' && has('cube')) {
        this.spawn('cog_transfer', 'gear', 'cube', { dur: 1.1, color: '#ffd848' });
      }
      if (tgt === 'plate' && has('ladder')) {
        this.spawn('radar_wave', 'plate', 'ladder', { dur: 1.1, color: '#64f2ff', arcH: 74 });
      }
    }

    if (evt.type === 'levelup' && tgt && Math.random() < 0.55) {
      if (tgt === 'cube' && has('gear')) this.spawn('cog_transfer', 'gear', 'cube', { dur: 0.95, color: '#ffd848', ambient: true });
      else if (tgt === 'hill' && has('pipe')) this.spawn('water_jet', 'pipe', 'hill', { dur: 1.0, color: state.flags.volcanoMode ? '#ff7828' : '#52e8ff', payload: state.flags.volcanoMode ? 'lava' : 'water', ambient: true });
      else if (tgt === 'screen' && has('propeller')) this.spawn('electric_bolt', 'propeller', 'screen', { dur: 0.85, color: '#ffe858', ambient: true });
      else if (has('egg') && tgt !== 'egg' && !state.flags.whaleMode) this.spawn('onky_builder', 'egg', tgt, { dur: 1.1, payload: 'hammer', ambient: true });
    }
  }

  // Continuous living clockwork diorama: blocks keep physically interacting even between turns!
  tickAmbient(dt, state) {
    this.ambientTimer -= dt;
    if (this.ambientTimer > 0) return;
    this.ambientTimer = 1.05 + Math.random() * 0.75;

    const has = (id) => (state.levels[id] || 0) > 0;
    const active = PANELS.filter((p) => has(p.id)).map((p) => p.id);
    if (active.length < 2) return;

    const candidates = [];
    const th = state.flags.theme || 'green';

    if (has('egg') && !state.flags.whaleMode && !state.flags.phoenixMode) {
      const dests = active.filter((id) => id !== 'egg' && id !== 'ball');
      if (dests.length) {
        const pick = dests[Math.floor(Math.random() * dests.length)];
        candidates.push(() => this.spawn('onky_builder', 'egg', pick, { dur: 1.55, payload: pick === 'cube' ? 'wrench' : 'plank', ambient: true }));
      }
    }
    if (has('pipe') && has('hill')) {
      const isLava = state.flags.volcanoMode || th === 'volcano';
      candidates.push(() => this.spawn('water_jet', 'pipe', 'hill', { dur: 1.25, color: isLava ? '#ff7828' : '#4ce6ff', payload: isLava ? 'lava' : 'water', arcH: 64, ambient: true }));
    }
    if (has('pipe') && has('egg') && !state.flags.volcanoMode) {
      candidates.push(() => this.spawn('water_jet', 'pipe', 'egg', { dur: 1.25, color: '#58e8ff', payload: 'water', arcH: 58, ambient: true }));
    }
    if (has('propeller') && has('tornado')) {
      candidates.push(() => this.spawn('wind_gust', 'propeller', 'tornado', { dur: 1.15, color: state.flags.fireTornado ? '#ff8830' : '#8ef4ff', arcH: 54, ambient: true }));
    }
    if (has('propeller') && has('screen') && state.status.screen !== 'nopower') {
      candidates.push(() => this.spawn('electric_bolt', 'propeller', 'screen', { dur: 0.9, color: '#ffe852', ambient: true }));
    }
    if (has('gear') && (has('cube') || has('screw'))) {
      const dst = has('cube') && Math.random() < 0.6 ? 'cube' : 'screw';
      candidates.push(() => this.spawn('cog_transfer', 'gear', dst, { dur: 1.2, color: '#ffd848', ambient: true }));
    }
    if (has('plate') && has('ladder')) {
      candidates.push(() => this.spawn('radar_wave', 'plate', 'ladder', { dur: 1.15, color: '#64f4ff', arcH: 76, ambient: true }));
    }
    if (state.flags.ufoDocked && has('cube')) {
      candidates.push(() => this.spawn('ufo_shuttle', 'ladder', 'cube', { dur: 1.65, color: '#ffe878', arcH: 92, ambient: true }));
    }
    if (has('screen') && has('plate')) {
      candidates.push(() => this.spawn('data_cubes', 'screen', 'plate', { dur: 1.15, color: th === 'cyber' ? '#48ffea' : '#7ae8ff', arcH: 60, ambient: true }));
    }
    if (state.flags.sleighMode && has('egg') && has('hill')) {
      const dst = Math.random() < 0.5 ? 'egg' : 'hill';
      candidates.push(() => this.spawn('sleigh_gift', 'cube', dst, { dur: 1.35, color: '#ffe878', arcH: 88, ambient: true }));
    }
    if (state.flags.phoenixMode && has('hill')) {
      candidates.push(() => this.spawn('phoenix_swoop', 'egg', 'hill', { dur: 1.4, color: '#ff9628', arcH: 92, ambient: true }));
    }
    if (state.flags.whaleMode && has('hill')) {
      candidates.push(() => this.spawn('water_jet', 'egg', 'hill', { dur: 1.25, color: '#58ecff', payload: 'water', arcH: 80, ambient: true }));
    }

    if (candidates.length > 0) {
      candidates[Math.floor(Math.random() * candidates.length)]();
    }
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
            vfx: sk.kind === 'water_jet' ? 'magic' : (sk.kind === 'electric_bolt' ? 'spark' : 'star'),
            color: sk.color, alpha: 0.82, life: 0.38,
          });
        }
      }
    }
    this.skits = this.skits.filter((sk) => sk.t < sk.dur);
    this.tickAmbient(dt, state);
  }

  _arcPt(fromId, toId, p, arcH, s) {
    const p1 = this.r.getAnchorPos(fromId, 26 * s);
    const p2 = this.r.getAnchorPos(toId, 26 * s);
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

      if (sk.kind === 'onky_builder') {
        const a1 = this.r.getAnchorPos(sk.fromId).ang;
        const a2 = this.r.getAnchorPos(sk.toId).ang;
        const runP = Math.min(1, p / 0.72);
        const ang = lerpAngle(a1, a2, runP);
        const working = p >= 0.72;
        const hop = working ? Math.abs(Math.sin(p * 34)) * 9 * s : Math.abs(Math.sin(p * 26)) * 5 * s;
        const dir = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1)) >= 0 ? 1 : -1;

        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(cx + Math.cos(ang) * (R + 2 * s + hop), cy + Math.sin(ang) * (R + 2 * s + hop));
        ctx.rotate(ang + Math.PI * 0.5);
        ctx.scale(dir, 1);

        // Cute tiny white EYEZMAZE Onky Builder with hard-hat & tool!
        ctx.fillStyle = '#fffdf8'; ctx.strokeStyle = '#3a281c'; ctx.lineWidth = 2 * s;
        ctx.beginPath(); ctx.ellipse(0, -10 * s, 7.5 * s, 8.8 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Hard-hat
        ctx.fillStyle = '#ffd638';
        ctx.beginPath(); ctx.arc(0, -14 * s, 7.5 * s, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Cute dot eyes
        ctx.fillStyle = '#1e1612';
        ctx.beginPath(); ctx.arc(2.5 * s, -11 * s, 1.3 * s, 0, Math.PI * 2); ctx.arc(-1.5 * s, -11 * s, 1.3 * s, 0, Math.PI * 2); ctx.fill();
        // Carried item or swinging hammer!
        if (working) {
          ctx.save();
          ctx.translate(6 * s, -12 * s);
          ctx.rotate(Math.sin(p * 54) * 0.9 - 0.3);
          ctx.strokeStyle = '#7a4a20'; ctx.lineWidth = 2.4 * s;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -12 * s); ctx.stroke();
          ctx.fillStyle = '#c8d4e0'; ctx.strokeStyle = '#3a281c'; ctx.lineWidth = 1.6 * s;
          ctx.fillRect(-5 * s, -15 * s, 10 * s, 5 * s); ctx.strokeRect(-5 * s, -15 * s, 10 * s, 5 * s);
          ctx.restore();
          this.r._drawVfx(ctx, 'spark', 10 * s, -18 * s, 26 * s, '#ffe858', 0.9, p * 12, true);
        } else if (sk.payload === 'plank') {
          ctx.fillStyle = '#d49248'; ctx.strokeStyle = '#4a2c10'; ctx.lineWidth = 1.8 * s;
          ctx.fillRect(-10 * s, -24 * s, 20 * s, 4.5 * s); ctx.strokeRect(-10 * s, -24 * s, 20 * s, 4.5 * s);
        } else {
          ctx.fillStyle = '#ffd242'; ctx.strokeStyle = '#4a2c10'; ctx.lineWidth = 1.6 * s;
          ctx.beginPath(); ctx.arc(0, -23 * s, 4.5 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      } else if (sk.kind === 'water_jet') {
        // 7 sequential pressurized droplets / magma blobs arcing between blocks!
        for (let i = 0; i < 7; i++) {
          const dp = p * 1.32 - i * 0.055;
          if (dp <= 0 || dp >= 1) continue;
          const pt = this._arcPt(sk.fromId, sk.toId, dp, sk.arcH, s);
          const sz = (12 - i * 0.9) * s;
          this.r._drawVfx(ctx, sk.payload === 'lava' ? 'fire' : 'magic', pt.x, pt.y, sz * 2.2, sk.color, 0.72, dp * 6, true);
          ctx.save();
          ctx.fillStyle = sk.payload === 'lava' ? '#ffae30' : '#b8f6ff';
          ctx.strokeStyle = sk.payload === 'lava' ? '#9e2a0c' : '#1878c8';
          ctx.lineWidth = 1.6 * s;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, sz * 0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      } else if (sk.kind === 'wind_gust') {
        const pt = this._arcPt(sk.fromId, sk.toId, p, sk.arcH, s);
        this.r._drawVfx(ctx, 'twirl', pt.x, pt.y, (44 + Math.sin(p * Math.PI) * 18) * s, sk.color, 0.85 * fade, p * 12, true);
        // Trailing translucent wind ribbon
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = sk.color;
        ctx.globalAlpha = 0.65 * fade;
        ctx.lineWidth = 3.2 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const sp = Math.max(0, p - i * 0.035);
          const q = this._arcPt(sk.fromId, sk.toId, sp, sk.arcH, s);
          const wob = Math.sin(sp * 22 + sk.seed) * 5 * s;
          if (i === 0) ctx.moveTo(q.x + wob, q.y); else ctx.lineTo(q.x + wob, q.y);
        }
        ctx.stroke();
        ctx.restore();
      } else if (sk.kind === 'electric_bolt') {
        const p1 = this.r.getAnchorPos(sk.fromId, 30 * s);
        const p2 = this.r.getAnchorPos(sk.toId, 30 * s);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = fade;
        const segs = 8;
        ctx.strokeStyle = sk.color; ctx.lineWidth = 4.2 * s; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y);
        for (let i = 1; i < segs; i++) {
          const f = i / segs;
          const jit = Math.sin(this.r.time * 48 + i * 2.7 + sk.seed) * 12 * s;
          const bx = p1.x + (p2.x - p1.x) * f + jit;
          const by = p1.y + (p2.y - p1.y) * f + Math.cos(this.r.time * 42 + i * 3.1) * 10 * s;
          ctx.lineTo(bx, by);
        }
        ctx.lineTo(p2.x, p2.y); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8 * s; ctx.stroke();
        ctx.restore();
        const cur = { x: p1.x + (p2.x - p1.x) * p, y: p1.y + (p2.y - p1.y) * p };
        this.r._drawVfx(ctx, 'spark', cur.x, cur.y, 44 * s, '#fff078', 0.9 * fade, p * 10, true);
      } else if (sk.kind === 'cog_transfer') {
        const a1 = this.r.getAnchorPos(sk.fromId).ang;
        const a2 = this.r.getAnchorPos(sk.toId).ang;
        for (let i = 0; i < 3; i++) {
          const cp = p * 1.18 - i * 0.09;
          if (cp <= 0 || cp >= 1) continue;
          const ang = lerpAngle(a1, a2, cp);
          const x = cx + Math.cos(ang) * (R + 18 * s);
          const y = cy + Math.sin(ang) * (R + 18 * s);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(cp * 14 * (i % 2 === 0 ? 1 : -1));
          ctx.fillStyle = '#ffd848'; ctx.strokeStyle = '#5a3a10'; ctx.lineWidth = 1.8 * s;
          ctx.beginPath();
          for (let t = 0; t < 12; t++) {
            const ta = (t / 12) * Math.PI * 2;
            const tr = (t % 2 === 0 ? 9.5 : 6.2) * s;
            if (t === 0) ctx.moveTo(Math.cos(ta) * tr, Math.sin(ta) * tr);
            else ctx.lineTo(Math.cos(ta) * tr, Math.sin(ta) * tr);
          }
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff8dc'; ctx.beginPath(); ctx.arc(0, 0, 2.5 * s, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          this.r._drawVfx(ctx, 'flare', x, y, 26 * s, '#ffe878', 0.55, 0, true);
        }
      } else if (sk.kind === 'radar_wave') {
        for (let i = 0; i < 3; i++) {
          const rp = p * 1.25 - i * 0.12;
          if (rp <= 0 || rp >= 1) continue;
          const pt = this._arcPt(sk.fromId, sk.toId, rp, sk.arcH, s);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = sk.color;
          ctx.globalAlpha = (1 - rp * 0.5) * 0.88;
          ctx.lineWidth = 2.8 * s;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, (8 + rp * 16) * s, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
      } else if (sk.kind === 'ufo_shuttle') {
        // Miniature UFO detaches, arcs over target, and fires a shimmering golden tractor beam!
        const flyP = Math.min(1, p / 0.65);
        const pt = this._arcPt(sk.fromId, sk.toId, flyP, sk.arcH, s);
        const dst = this.r.getAnchorPos(sk.toId, 16 * s);
        ctx.save();
        ctx.globalAlpha = fade;
        if (p >= 0.62) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const bg = ctx.createLinearGradient(pt.x, pt.y, dst.x, dst.y);
          bg.addColorStop(0, 'rgba(255, 236, 110, 0.78)');
          bg.addColorStop(1, 'rgba(110, 245, 255, 0.08)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.moveTo(pt.x - 10 * s, pt.y + 6 * s); ctx.lineTo(pt.x + 10 * s, pt.y + 6 * s);
          ctx.lineTo(dst.x + 28 * s, dst.y); ctx.lineTo(dst.x - 28 * s, dst.y);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        ctx.translate(pt.x, pt.y);
        this.r._drawVfx(ctx, 'flare', 0, 0, 48 * s, '#6ef4ff', 0.7, 0, true);
        if (!this.r._drawSpr(ctx, 'ufo', 34 * s, 0, true)) {
          ctx.fillStyle = '#c8e4ff'; ctx.strokeStyle = '#243a5a'; ctx.lineWidth = 2 * s;
          ctx.beginPath(); ctx.ellipse(0, 0, 16 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      } else if (sk.kind === 'data_cubes') {
        for (let i = 0; i < 5; i++) {
          const dp = p * 1.25 - i * 0.08;
          if (dp <= 0 || dp >= 1) continue;
          const pt = this._arcPt(sk.fromId, sk.toId, dp, sk.arcH, s);
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(dp * 8 + i);
          ctx.fillStyle = i % 2 === 0 ? '#5ef8ff' : '#ff78ea';
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4 * s;
          const sz = 7.5 * s;
          ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz); ctx.strokeRect(-sz * 0.5, -sz * 0.5, sz, sz);
          ctx.restore();
        }
      } else if (sk.kind === 'sleigh_gift') {
        const pt = this._arcPt(sk.fromId, sk.toId, p, sk.arcH, s);
        this.r._drawVfx(ctx, 'star', pt.x, pt.y, 34 * s, '#ffe878', 0.85 * fade, p * 6, true);
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(pt.x, pt.y);
        // Cute little wrapped gift star box!
        ctx.fillStyle = '#ff5c7a'; ctx.strokeStyle = '#4a1824'; ctx.lineWidth = 1.6 * s;
        ctx.fillRect(-7 * s, -7 * s, 14 * s, 14 * s); ctx.strokeRect(-7 * s, -7 * s, 14 * s, 14 * s);
        ctx.fillStyle = '#ffe458';
        ctx.fillRect(-2 * s, -7 * s, 4 * s, 14 * s); ctx.fillRect(-7 * s, -2 * s, 14 * s, 4 * s);
        ctx.restore();
      } else if (sk.kind === 'phoenix_swoop' || sk.kind === 'sunbeam_motes') {
        const pt = this._arcPt(sk.fromId, sk.toId, p, sk.arcH, s);
        this.r._drawVfx(ctx, sk.kind === 'phoenix_swoop' ? 'fire' : 'star', pt.x, pt.y, 44 * s, sk.color, 0.9 * fade, p * 10, true);
        this.r._drawVfx(ctx, 'flare', pt.x, pt.y, 58 * s, '#fff098', 0.72 * fade, 0, true);
      } else if (sk.kind === 'mishap_comic') {
        // Authentic EYEZMAZE Comedy: bouncing blue sweat-drops & dizzy spinning stars!
        const pos = this.r.getAnchorPos(sk.fromId, 44 * s);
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
        // Dizzy stars orbiting above block
        for (let i = 0; i < 2; i++) {
          const da = this.r.time * 9 + i * Math.PI;
          this.r._drawVfx(ctx, 'star4', pos.x + Math.cos(da) * 18 * s, pos.y - 12 * s + Math.sin(da) * 6 * s, 22 * s, '#ffe858', 0.9 * fade, da, true);
        }
        ctx.restore();
      }
    }
  }
}
