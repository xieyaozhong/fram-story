// GROW PLANET (成長星球 · Ver.3) — Full-HD 60fps Cel-Shaded Living Spherical Planet Renderer
// Renders all 12 multi-level evolving structures radially around a floating miniature globe,
// including 1/4 Magma Core cutaway slice, Chibi Colonists, UFO + Mecha Combine, Steam Train on 360° Railroad,
// Fire-Phoenix, animated combo arcs, popups, and Ending Fireworks!

import { PANELS, PANEL_MAP } from './data.js?v=gp2';

// Radial surface anchor angle (radians, 0 = right / 3 o'clock, -PI/2 = top / 12 o'clock) for each of the 12 panels
export const PANEL_ANGLES = {
  ladder:    -Math.PI * 0.50, // 12:00 North Pole Space Elevator
  hill:      -Math.PI * 0.22, // 01:30 Twin Peaks / Volcano
  egg:        Math.PI * 0.04, // 03:15 Cozy Village / Phoenix Nest
  pipe:       Math.PI * 0.22, // 04:30 Fountain Pipe / Magma Conduit
  plate:      Math.PI * 0.36, // 05:15 Satellite Dish
  screw:      Math.PI * 0.50, // 06:00 South Pole Core Engine
  screen:     Math.PI * 0.65, // 07:00 Holographic TV Dome
  gear:       Math.PI * 0.80, // 08:00 Brass Clockwork Gear
  tornado:    Math.PI * 0.96, // 08:50 Swirling Cyclone
  propeller: -Math.PI * 0.88, // 09:45 Windmill Propeller / Drill
  cube:      -Math.PI * 0.72, // 10:40 Robot / Steam Locomotive
  ball:      -Math.PI * 0.60, // 11:20 Orbiting Sun / Volcanic Comet
};

export class GrowPlanetRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d');
    this.W = 900;
    this.H = 680;
    this.time = 0;
    this.shake = 0;
    this.sliceAnim = 0; // smooth 0 -> 1 animation when planet slices open!
    this.popAnim = {};  // { panelId: { t, scale } } springy pop bounce on place/levelup!
    this.popups = [];   // { x, y, text, color, life, maxLife }
    this.arcs = [];     // { fromId, toId, color, life, maxLife }
    this.particles = [];
    this.fireworks = [];
    this.colonists = Array.from({ length: 6 }, (_, i) => ({
      angle: i * 1.05,
      speed: (i % 2 === 0 ? 1 : -1) * (0.22 + i * 0.04),
      phase: i * 1.7,
    }));
    this.resize();
  }

  resize() {
    const rect = this.canvas?.getBoundingClientRect?.();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = rect && rect.width > 120 ? Math.round(rect.width * dpr) : 1200;
    const ch = rect && rect.height > 120 ? Math.round(rect.height * dpr) : 900;
    const targetW = Math.max(840, Math.min(1800, cw));
    const targetH = Math.max(640, Math.min(1350, ch));
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    this.W = this.canvas.width;
    this.H = this.canvas.height;
  }

  resetFx() {
    this.sliceAnim = 0;
    this.shake = 0;
    this.popAnim = {};
    this.popups = [];
    this.arcs = [];
    this.particles = [];
    this.fireworks = [];
  }

  clearPopups() {
    this.popups = [];
    this.arcs = [];
  }

  getPlanetGeom() {
    const minDim = Math.min(this.W, this.H);
    const R = Math.round(minDim * 0.255);
    const cx = this.W * 0.5;
    const cy = this.H * 0.515 + Math.sin(this.time * 1.6) * (minDim * 0.008);
    return { cx, cy, R, s: R / 155 };
  }

  getAnchorPos(id, extraR = 0) {
    const { cx, cy, R } = this.getPlanetGeom();
    const ang = PANEL_ANGLES[id] ?? -Math.PI * 0.5;
    const r = R + extraR;
    return { x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r, ang };
  }

  triggerEventFx(evt) {
    const { cx, cy, R, s } = this.getPlanetGeom();
    if (evt.target && PANEL_MAP[evt.target]) {
      this.popAnim[evt.target] = { t: 0, dur: 0.55 };
      const pos = this.getAnchorPos(evt.target, 34 * s);
      const col = evt.type === 'max' ? '#ffe048'
        : (evt.type === 'mishap' ? '#ff6454'
          : (evt.type === 'combo' ? '#5ef2ff' : '#ffffff'));
      const tag = evt.type === 'max' ? '★ Lv.MAX! ★'
        : (evt.type === 'levelup' ? 'Lv.UP!'
          : (evt.type === 'mishap' ? '× 哎呀!'
            : (evt.type === 'combo' ? '✦ 連鎖進化!' : `＋${PANEL_MAP[evt.target].zh}`)));
      const priority = evt.type === 'max' ? 4 : (evt.type === 'mishap' ? 3 : (evt.type === 'combo' ? 2 : 1));
      const prev = this.popups.find((p) => p.panelId === evt.target);
      if (!prev || priority >= prev.priority) {
        this.popups = this.popups.filter((p) => p.panelId !== evt.target);
        this.popups.push({ panelId: evt.target, rise: 0, text: tag, color: col, life: 1.0, maxLife: 1.0, priority });
      }
      this._spawnBurst(pos.x, pos.y, col, evt.type === 'max' ? 18 : 10, s);
      if (evt.from && PANEL_MAP[evt.from]) {
        this.arcs.push({ fromId: evt.from, toId: evt.target, color: col, life: 0.85, maxLife: 0.85 });
      }
    }
    if (evt.type === 'slice') {
      this.shake = 18 * s;
      this._spawnBurst(cx + R * 0.5, cy - R * 0.5, '#ff7828', 36, s);
      this._spawnBurst(cx + R * 0.35, cy - R * 0.35, '#ffe858', 24, s);
    }
    if (evt.type === 'ending') {
      this.shake = 8 * s;
      for (let i = 0; i < 6; i++) this._spawnFirework();
    }
  }

  _spawnBurst(x, y, color, count, s = 1) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 160) this.particles.shift();
      const a = Math.random() * Math.PI * 2;
      const sp = (45 + Math.random() * 140) * s;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20 * s,
        r: (3 + Math.random() * 4.5) * s, color, life: 0.55 + Math.random() * 0.4, maxLife: 0.95,
      });
    }
  }

  _spawnFirework() {
    const { cx, cy, R, s } = this.getPlanetGeom();
    const ang = Math.random() * Math.PI * 2;
    const dist = R * (1.45 + Math.random() * 0.65);
    const fx = cx + Math.cos(ang) * dist;
    const fy = cy + Math.sin(ang) * dist * 0.85;
    const palette = ['#ffe44d', '#ff6488', '#5ef2ff', '#78ff8c', '#ff9838', '#d488ff'];
    const col = palette[Math.floor(Math.random() * palette.length)];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const sp = (55 + Math.random() * 85) * s;
      this.particles.push({
        x: fx, y: fy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        r: (3.2 + Math.random() * 2.5) * s, color: col, life: 0.85 + Math.random() * 0.35, maxLife: 1.2,
      });
    }
  }

  update(dt, state, rawDt = dt) {
    const vfxDt = Math.max(dt, Math.min(0.12, rawDt));
    this.time += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - vfxDt * 28);
    const targetSlice = state.flags.planetSliced ? 1 : 0;
    this.sliceAnim += (targetSlice - this.sliceAnim) * Math.min(1, vfxDt * 4.5);

    for (const k of Object.keys(this.popAnim)) {
      this.popAnim[k].t += vfxDt;
      if (this.popAnim[k].t >= this.popAnim[k].dur) delete this.popAnim[k];
    }
    for (const p of this.popups) { p.life -= vfxDt; p.rise += vfxDt * 24; }
    this.popups = this.popups.filter((p) => p.life > 0);
    for (const a of this.arcs) a.life -= vfxDt;
    this.arcs = this.arcs.filter((a) => a.life > 0);
    for (const pt of this.particles) {
      pt.life -= vfxDt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.96;
      pt.vy *= 0.96;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);

    for (const c of this.colonists) {
      c.angle += c.speed * dt;
      c.phase += dt * 10;
    }

    // Celebratory ending fireworks!
    if ((state.flags.ending === 'normal_max' || state.flags.ending === 'volcano_secret') && Math.random() < dt * 2.2) {
      this._spawnFirework();
    }
  }

  _popScale(id) {
    const p = this.popAnim[id];
    if (!p) return 1;
    const x = p.t / p.dur;
    // Elastic EYEZMAZE spring bounce!
    return 1 + Math.sin(x * Math.PI * 2.5) * 0.24 * (1 - x);
  }

  render(state) {
    const ctx = this.ctx;
    const { W, H } = this;
    const { cx, cy, R, s } = this.getPlanetGeom();

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (this.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    // 1. Dynamic Living Sky Backdrop
    this._drawSky(ctx, W, H, cx, cy, R, s, state);

    // 2. Back Orbital Elements (Rainbow Arc, Orbital Clockwork Halo, Sun/Comet!)
    this._drawBackOrbit(ctx, cx, cy, R, s, state);

    // 3. Back-mounted structures behind the sphere edge (Ladder Tower, Pipe, Screw Thruster, Plate, Gear, Tornado, Propeller)
    this._drawSurfaceStructures(ctx, cx, cy, R, s, state, 'back');

    // 4. The Floating Spherical Miniature Planet (with Optional 1/4 Magma Core Slice-Open!)
    this._drawPlanetSphere(ctx, cx, cy, R, s, state);

    // 5. Front-mounted structures & living inhabitants (Hill/Volcano, Egg/Village/Phoenix, Cube/Robot/Train, Screen, Colonists!)
    this._drawSurfaceStructures(ctx, cx, cy, R, s, state, 'front');
    this._drawColonistsAndTrain(ctx, cx, cy, R, s, state);

    // 6. Combo Energy Arcs, Particles & Floating Popups
    this._drawFxOverlay(ctx, s);

    ctx.restore();
  }

  _drawSky(ctx, W, H, cx, cy, R, s, state) {
    const isVolcano = state.flags.volcanoMode;
    const isSliced = state.flags.planetSliced;
    const isMax = state.flags.ending === 'normal_max';
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    if (isSliced) {
      sky.addColorStop(0, '#1e122c');
      sky.addColorStop(0.52, '#5a1e2e');
      sky.addColorStop(1, '#a83c20');
    } else if (isVolcano) {
      sky.addColorStop(0, '#3a4a6e');
      sky.addColorStop(0.6, '#b86858');
      sky.addColorStop(1, '#f4b078');
    } else if (isMax) {
      sky.addColorStop(0, '#1a3870');
      sky.addColorStop(0.45, '#4c94d8');
      sky.addColorStop(1, '#d8f4ff');
    } else {
      sky.addColorStop(0, '#62b2e8');
      sky.addColorStop(0.55, '#aee0fa');
      sky.addColorStop(1, '#eef9ff');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Soft ambient atmosphere aura behind planet
    const aura = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 2.15);
    if (isSliced) {
      aura.addColorStop(0, 'rgba(255, 118, 36, 0.36)');
      aura.addColorStop(1, 'rgba(255, 118, 36, 0)');
    } else {
      aura.addColorStop(0, isMax ? 'rgba(255, 245, 175, 0.42)' : 'rgba(255, 255, 255, 0.34)');
      aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
    }
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, W, H);

    // Twinkling stars in space/ending/volcano twilight
    if (isSliced || isMax || state.levels.ladder >= 5) {
      for (let i = 0; i < 38; i++) {
        const sx = ((i * 197.3) % W);
        const sy = ((i * 113.7) % (H * 0.65));
        const tw = 0.35 + Math.abs(Math.sin(this.time * 2.4 + i * 1.3)) * 0.65;
        ctx.fillStyle = `rgba(255, 250, 215, ${tw.toFixed(2)})`;
        const sr = (1.5 + (i % 3) * 0.9) * s;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Soft drifting pastel clouds (or volcanic ash embers!)
    if (!isSliced) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
      for (let i = 0; i < 5; i++) {
        const clX = ((this.time * (12 + i * 4) + i * 240) % (W + 220)) - 110;
        const clY = H * (0.12 + (i % 3) * 0.16);
        const cs = (22 + (i % 3) * 10) * s;
        ctx.beginPath();
        ctx.arc(clX, clY, cs, 0, Math.PI * 2);
        ctx.arc(clX + cs * 0.9, clY - cs * 0.25, cs * 0.82, 0, Math.PI * 2);
        ctx.arc(clX + cs * 1.7, clY + cs * 0.05, cs * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      for (let i = 0; i < 24; i++) {
        const ex = ((i * 73 + Math.sin(this.time * 1.6 + i) * 30) % W + W) % W;
        const ey = (H - ((this.time * (28 + (i % 4) * 12) + i * 47) % H));
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 168, 56, 0.72)' : 'rgba(255, 92, 42, 0.58)';
        ctx.beginPath(); ctx.arc(ex, ey, (2 + (i % 2)) * s, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  _drawBackOrbit(ctx, cx, cy, R, s, state) {
    // 1. Pastel Rainbow Halo when Normal Sun + Water thrive!
    if (!state.flags.volcanoMode && state.levels.ball >= 4 && state.flags.waterFlowing) {
      const colors = ['rgba(255,96,96,0.35)', 'rgba(255,180,72,0.35)', 'rgba(255,240,96,0.35)', 'rgba(104,232,140,0.35)', 'rgba(92,196,255,0.35)', 'rgba(176,120,255,0.35)'];
      colors.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 5.5 * s;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.62 - i * 5.2 * s, -Math.PI * 0.88, -Math.PI * 0.12);
        ctx.stroke();
      });
    }

    // 2. Golden Orbital Clockwork Ring when Gear >= Lv.3!
    if (state.levels.gear >= 3) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.24);
      ctx.strokeStyle = state.flags.planetSliced ? 'rgba(255, 168, 62, 0.6)' : 'rgba(255, 224, 96, 0.68)';
      ctx.lineWidth = (state.levels.gear >= 4 ? 5 : 2.8) * s;
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 1.72, R * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Orbiting starlight beads
      for (let i = 0; i < 6; i++) {
        const a = this.time * 0.9 + (i / 6) * Math.PI * 2;
        ctx.fillStyle = '#fff8c8';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * R * 1.72, Math.sin(a) * R * 0.42, 3.8 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Orange Ball -> Orbiting Golden Sun / Blazing Volcanic Comet!
    const ballLv = state.levels.ball;
    if (ballLv > 0) {
      const pop = this._popScale('ball');
      const lift = ballLv === 1 ? 0.14 : (ballLv === 2 ? 0.56 : 0.92 + (ballLv - 3) * 0.08);
      const orbitAng = -Math.PI * 0.68 + Math.sin(this.time * 0.55) * 0.06;
      const bx = cx + Math.cos(orbitAng) * R * (1 + lift);
      const by = cy + Math.sin(orbitAng) * R * (1 + lift);
      const rad = (13 + ballLv * 4.5) * s * pop;

      ctx.save();
      ctx.translate(bx, by);

      // Comet fire tail in Volcano Secret Route!
      if (state.flags.cometLaunched) {
        ctx.save();
        ctx.rotate(orbitAng + Math.PI * 0.5);
        const tail = ctx.createLinearGradient(0, 0, -rad * 3.8, 0);
        tail.addColorStop(0, 'rgba(255, 168, 48, 0.85)');
        tail.addColorStop(0.5, 'rgba(255, 68, 28, 0.45)');
        tail.addColorStop(1, 'rgba(255, 48, 20, 0)');
        ctx.fillStyle = tail;
        ctx.beginPath();
        ctx.moveTo(0, -rad * 0.85);
        ctx.lineTo(-rad * 3.8, 0);
        ctx.lineTo(0, rad * 0.85);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // Rotating sun rays at Lv.2+
      if (ballLv >= 2) {
        ctx.save();
        ctx.rotate(this.time * 0.65);
        const rays = ballLv >= 4 ? 12 : 8;
        ctx.fillStyle = state.flags.cometLaunched ? '#ff6a24' : '#ffd848';
        for (let i = 0; i < rays; i++) {
          ctx.rotate((Math.PI * 2) / rays);
          ctx.beginPath();
          ctx.moveTo(-4.5 * s, -rad * 1.05);
          ctx.lineTo(0, -rad * (1.42 + (i % 2) * 0.14));
          ctx.lineTo(4.5 * s, -rad * 1.05);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }

      // Main glossy Sun Ball sphere
      const sg = ctx.createRadialGradient(-rad * 0.3, -rad * 0.3, rad * 0.1, 0, 0, rad);
      if (state.flags.cometLaunched) {
        sg.addColorStop(0, '#fff9c4'); sg.addColorStop(0.45, '#ff9824'); sg.addColorStop(1, '#d82818');
      } else {
        sg.addColorStop(0, '#fffbd0'); sg.addColorStop(0.45, '#ffba38'); sg.addColorStop(1, '#f06818');
      }
      ctx.fillStyle = sg;
      ctx.strokeStyle = '#6c340c';
      ctx.lineWidth = 2.6 * s;
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Cute subtle smiling EYEZMAZE sun face at Lv.4+!
      if (ballLv >= 4 && !state.flags.cometLaunched) {
        ctx.fillStyle = '#7c3808';
        ctx.beginPath(); ctx.arc(-rad * 0.28, -rad * 0.08, 2.2 * s, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(rad * 0.28, -rad * 0.08, 2.2 * s, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#7c3808'; ctx.lineWidth = 2 * s; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, rad * 0.04, rad * 0.22, 0.2, Math.PI - 0.2); ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawPlanetSphere(ctx, cx, cy, R, s, state) {
    const isVolcano = state.flags.volcanoMode;
    const water = state.flags.waterFlowing;
    const slice = this.sliceAnim; // 0 = whole globe, 1 = 1/4 cutaway revealing glowing magma core!

    ctx.save();
    ctx.translate(cx, cy);

    // Subtle soft underside shadow
    ctx.fillStyle = 'rgba(18, 36, 56, 0.14)';
    ctx.beginPath(); ctx.ellipse(0, R * 1.15, R * 0.72, R * 0.12, 0, 0, Math.PI * 2); ctx.fill();

    // Base Planet Globe (with optional 90-degree upper-right slice cutaway!)
    const startCut = -Math.PI * 0.5;
    const endCut = 0;
    const drawSpherePath = () => {
      ctx.beginPath();
      if (slice > 0.03) {
        const openEnd = startCut + (endCut - startCut) * slice;
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, R, openEnd, startCut + Math.PI * 2);
        ctx.closePath();
      } else {
        ctx.arc(0, 0, R, 0, Math.PI * 2);
      }
    };

    // Planet Surface Gradient (Lush pastel emerald -> Warm volcanic basalt)
    const pg = ctx.createRadialGradient(-R * 0.32, -R * 0.32, R * 0.12, 0, 0, R * 1.05);
    if (state.flags.planetSliced) {
      pg.addColorStop(0, '#966858');
      pg.addColorStop(0.55, '#68443c');
      pg.addColorStop(1, '#3c2426');
    } else if (isVolcano) {
      pg.addColorStop(0, '#a8b862');
      pg.addColorStop(0.6, '#7a7e48');
      pg.addColorStop(1, '#4c4632');
    } else {
      pg.addColorStop(0, '#a8e878');
      pg.addColorStop(0.58, '#66c458');
      pg.addColorStop(1, '#3a8646');
    }

    drawSpherePath();
    ctx.fillStyle = pg;
    ctx.fill();

    // Clipped surface details: soil continents, sparkling blue water rivers, or volcanic cracks!
    ctx.save();
    drawSpherePath();
    ctx.clip();

    // Cute EYEZMAZE soft organic surface patches
    ctx.fillStyle = state.flags.planetSliced ? 'rgba(60, 28, 24, 0.4)' : 'rgba(196, 242, 134, 0.35)';
    ctx.beginPath(); ctx.ellipse(-R * 0.38, -R * 0.25, R * 0.38, R * 0.26, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(R * 0.25, R * 0.42, R * 0.45, R * 0.24, 0.3, 0, Math.PI * 2); ctx.fill();

    // Sparkling Blue River Belt when Pipe connects to Hill!
    if (water && !isVolcano) {
      const rw = (10 + state.levels.pipe * 4) * s;
      ctx.strokeStyle = '#3cb8f0';
      ctx.lineWidth = rw;
      ctx.beginPath();
      ctx.arc(0, R * 0.1, R * 0.88, -Math.PI * 0.25, Math.PI * 0.85);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(210, 248, 255, 0.75)';
      ctx.lineWidth = rw * 0.26;
      ctx.setLineDash([12 * s, 10 * s]);
      ctx.lineDashOffset = -this.time * 28 * s;
      ctx.beginPath();
      ctx.arc(0, R * 0.1, R * 0.88, -Math.PI * 0.25, Math.PI * 0.85);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Glowing magma fissures when Volcano Mode active!
    if (isVolcano) {
      ctx.strokeStyle = 'rgba(255, 112, 32, 0.85)';
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(R * 0.1, -R * 0.2); ctx.lineTo(-R * 0.25, R * 0.15); ctx.lineTo(-R * 0.5, R * 0.45);
      ctx.moveTo(R * 0.2, R * 0.25); ctx.lineTo(-R * 0.1, R * 0.55);
      ctx.stroke();
    }

    // Glossy sphere rim highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.arc(0, 0, R - 3 * s, -Math.PI * 0.92, -Math.PI * 0.52); ctx.stroke();
    ctx.restore();

    // Crisp cartoon outer planet outline
    drawSpherePath();
    ctx.strokeStyle = '#2a3c28';
    ctx.lineWidth = 3.2 * s;
    ctx.stroke();

    // 4B. ICONIC 1/4 SLICED-OPEN PLANET MANTLE & MOLTEN MAGMA CORE LAKE!!
    if (slice > 0.05) {
      ctx.save();
      const ang2 = startCut + (endCut - startCut) * slice;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, R * 0.96, startCut, ang2);
      ctx.closePath();
      ctx.clip();

      // Deep layered rock crust -> orange mantle -> blazing yellow-white molten core!
      const coreG = ctx.createRadialGradient(0, 0, R * 0.05, 0, 0, R);
      coreG.addColorStop(0, '#fffce0');
      coreG.addColorStop(0.28, '#ffde38');
      coreG.addColorStop(0.58, '#ff5e18');
      coreG.addColorStop(0.84, '#982218');
      coreG.addColorStop(1, '#4c261e');
      ctx.fillStyle = coreG;
      ctx.fillRect(-4, -R, R + 8, R + 8);

      // Glowing concentric inner-core & mantle strata arcs!
      ctx.strokeStyle = 'rgba(255, 245, 175, 0.55)'; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.arc(0, 0, R * 0.28, startCut, ang2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 148, 36, 0.55)'; ctx.lineWidth = 3.5 * s;
      ctx.beginPath(); ctx.arc(0, 0, R * 0.62, startCut, ang2); ctx.stroke();
      ctx.strokeStyle = 'rgba(72, 24, 18, 0.65)'; ctx.lineWidth = 7 * s;
      ctx.beginPath(); ctx.arc(0, 0, R * 0.89, startCut, ang2); ctx.stroke();

      // Bubbling magma ripples inside the exposed core!
      for (let i = 0; i < 6; i++) {
        const phase = (this.time * 0.9 + i * 0.37) % 1;
        const br = (R * 0.14 + i * R * 0.11);
        const ba = -Math.PI * 0.44 + (i % 3) * 0.16;
        const bx = Math.cos(ba) * br;
        const by = Math.sin(ba) * br;
        ctx.fillStyle = `rgba(255, 244, 156, ${(0.85 * (1 - phase)).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(bx, by, (3 + phase * 6) * s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // Crisp bevel border lines along the two cutaway cross-section walls!
      ctx.strokeStyle = '#3c1810';
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(0, -R); ctx.lineTo(0, 0); ctx.lineTo(Math.cos(ang2) * R, Math.sin(ang2) * R);
      ctx.stroke();
    }

    // 4C. 360-DEGREE EQUATORIAL RAILROAD TRACK when Ladder stretches in Volcano Secret Ending!!
    if (state.flags.railroadMode) {
      ctx.strokeStyle = '#5c3c20';
      ctx.lineWidth = 8.5 * s;
      ctx.setLineDash([4 * s, 6 * s]);
      ctx.beginPath(); ctx.arc(0, 0, R + 4 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#d4dce6';
      ctx.lineWidth = 2.4 * s;
      ctx.beginPath(); ctx.arc(0, 0, R + 6.5 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, R + 2 * s, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore();
  }

  // Helper to place a structure radially outward on the planet's surface
  _atSurface(ctx, cx, cy, R, id, fn) {
    const ang = PANEL_ANGLES[id];
    const pop = this._popScale(id);
    ctx.save();
    ctx.translate(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R);
    ctx.rotate(ang + Math.PI * 0.5); // local -Y points straight UP away from planet center!
    ctx.scale(pop, pop);
    fn();
    ctx.restore();
  }

  _drawSurfaceStructures(ctx, cx, cy, R, s, state, pass) {
    const lv = (id) => state.levels[id] || 0;

    if (pass === 'back') {
      // --- LADDER (Space Elevator Tower in Normal Route) ---
      if (lv('ladder') > 0 && !state.flags.railroadMode) {
        this._atSurface(ctx, cx, cy, R - 4 * s, 'ladder', () => {
          const L = lv('ladder');
          const h = (26 + L * 18) * s;
          if (L <= 3) {
            // Warm wooden ladder climbing skyward!
            ctx.strokeStyle = '#5c3414'; ctx.lineWidth = 4.2 * s; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(-7 * s, 4 * s); ctx.lineTo(-7 * s, -h); ctx.moveTo(7 * s, 4 * s); ctx.lineTo(7 * s, -h); ctx.stroke();
            ctx.strokeStyle = '#d9954c'; ctx.lineWidth = 2.4 * s;
            ctx.beginPath(); ctx.moveTo(-7 * s, 4 * s); ctx.lineTo(-7 * s, -h); ctx.moveTo(7 * s, 4 * s); ctx.lineTo(7 * s, -h); ctx.stroke();
            for (let y = -8 * s; y > -h + 4 * s; y -= 10 * s) {
              ctx.strokeStyle = '#5c3414'; ctx.lineWidth = 3.6 * s;
              ctx.beginPath(); ctx.moveTo(-7 * s, y); ctx.lineTo(7 * s, y); ctx.stroke();
              ctx.strokeStyle = '#f2bc72'; ctx.lineWidth = 1.8 * s;
              ctx.beginPath(); ctx.moveTo(-6 * s, y); ctx.lineTo(6 * s, y); ctx.stroke();
            }
          } else {
            // Sleek Sky-Blue Space Elevator Tower (Lv.4..MAX)!
            const tg = ctx.createLinearGradient(-11 * s, 0, 11 * s, 0);
            tg.addColorStop(0, '#eef7ff'); tg.addColorStop(0.5, '#8bc8f0'); tg.addColorStop(1, '#4c7ca8');
            ctx.fillStyle = tg; ctx.strokeStyle = '#243c56'; ctx.lineWidth = 2.2 * s;
            ctx.beginPath(); ctx.roundRect(-10 * s, -h, 20 * s, h + 6 * s, 4 * s); ctx.fill(); ctx.stroke();
            for (let y = -12 * s; y > -h + 12 * s; y -= 14 * s) {
              ctx.fillStyle = '#fff5a4';
              ctx.fillRect(-5 * s, y, 10 * s, 5 * s);
            }
            // Top Observation Deck + Beacon!
            ctx.fillStyle = '#ffe052';
            ctx.beginPath(); ctx.roundRect(-16 * s, -h - 8 * s, 32 * s, 10 * s, 4 * s); ctx.fill(); ctx.stroke();
            // FRIENDLY SPACE UFO DOCKED AT Lv.MAX!!
            if (state.flags.ufoDocked) {
              const bob = Math.sin(this.time * 4.2) * 5 * s;
              ctx.save();
              ctx.translate(0, -h - 28 * s + bob);
              // Tractor beam down onto tower
              ctx.fillStyle = 'rgba(110, 245, 255, 0.34)';
              ctx.beginPath(); ctx.moveTo(-10 * s, 6 * s); ctx.lineTo(10 * s, 6 * s); ctx.lineTo(22 * s, 26 * s); ctx.lineTo(-22 * s, 26 * s); ctx.closePath(); ctx.fill();
              // Glass cockpit dome + cute alien inside!
              ctx.fillStyle = '#aef8ff'; ctx.strokeStyle = '#244862'; ctx.lineWidth = 2 * s;
              ctx.beginPath(); ctx.arc(0, -4 * s, 13 * s, Math.PI, 0); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#78e868';
              ctx.beginPath(); ctx.arc(0, -6 * s, 5.5 * s, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#142018';
              ctx.beginPath(); ctx.arc(-2 * s, -7 * s, 1.3 * s, 0, Math.PI * 2); ctx.arc(2 * s, -7 * s, 1.3 * s, 0, Math.PI * 2); ctx.fill();
              // Chrome saucer hull + twinkling lights
              ctx.fillStyle = '#dce8f4';
              ctx.beginPath(); ctx.ellipse(0, 2 * s, 24 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              for (let i = -2; i <= 2; i++) {
                ctx.fillStyle = (Math.floor(this.time * 6 + i) % 2 === 0) ? '#ffe448' : '#ff5888';
                ctx.beginPath(); ctx.arc(i * 8 * s, 2 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill();
              }
              ctx.restore();
            }
          }
        });
      }

      // --- PROPELLER (Pinwheel / Hyper Wind Turbine / Mantle Drill!) ---
      if (lv('propeller') > 0) {
        this._atSurface(ctx, cx, cy, R - 3 * s, 'propeller', () => {
          const L = lv('propeller');
          const damaged = state.status.propeller === 'damaged';
          const mastH = (22 + L * 9) * s;
          if (damaged) ctx.rotate(0.45);
          ctx.fillStyle = '#c8d6e4'; ctx.strokeStyle = '#2c3a4a'; ctx.lineWidth = 2.2 * s;
          ctx.beginPath(); ctx.roundRect(-4 * s, -mastH, 8 * s, mastH + 4 * s, 3 * s); ctx.fill(); ctx.stroke();
          // Electric aura when powered to Lv.4+!
          if (L >= 4 && !damaged) {
            ctx.save();
            ctx.strokeStyle = state.flags.planetSliced ? 'rgba(255,140,42,0.75)' : 'rgba(92,238,255,0.72)';
            ctx.lineWidth = 2.4 * s;
            ctx.beginPath(); ctx.arc(0, -mastH, (18 + Math.sin(this.time * 12) * 4) * s, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
          // Spinning blades!
          ctx.save();
          ctx.translate(0, -mastH);
          const spinSpeed = damaged ? 0.6 : (2.6 + L * 2.4);
          ctx.rotate(this.time * spinSpeed);
          const bLen = (15 + L * 4.2) * s;
          for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI * 0.5);
            ctx.fillStyle = i % 2 === 0 ? '#eb4d4b' : '#ffffff';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(bLen * 0.5, -bLen * 0.35, bLen, -3 * s);
            ctx.quadraticCurveTo(bLen * 0.55, bLen * 0.25, 0, 0);
            ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = '#f5c242';
          ctx.beginPath(); ctx.arc(0, 0, 5.2 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
          if (damaged && Math.floor(this.time * 8) % 2 === 0) {
            ctx.fillStyle = '#ff6848';
            ctx.font = `900 ${Math.round(13 * s)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('💢', 12 * s, -mastH - 12 * s);
          }
        });
      }

      // --- TORNADO (Swirling Cyclone / Fire Tornado / Sky Cloud Ring!) ---
      if (lv('tornado') > 0) {
        this._atSurface(ctx, cx, cy, R - 2 * s, 'tornado', () => {
          const L = lv('tornado');
          const isFire = state.flags.fireTornado;
          const h = (30 + L * 13) * s;
          const rings = 5 + L;
          for (let i = 0; i < rings; i++) {
            const p = i / (rings - 1);
            const y = -6 * s - p * h;
            const rw = (5 + p * (14 + L * 3.2)) * s;
            const sway = Math.sin(this.time * 9 + i * 0.9) * (3 + p * 4) * s;
            ctx.strokeStyle = isFire ? (i % 2 === 0 ? '#ff6a18' : '#ffe458') : (i % 2 === 0 ? '#ffffff' : '#86daf8');
            ctx.lineWidth = (3.4 + p * 1.8) * s;
            ctx.beginPath();
            ctx.ellipse(sway, y, rw, rw * 0.34, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        });
      }

      // --- GEAR (Rotating Brass Clockwork Mechanism!) ---
      if (lv('gear') > 0) {
        this._atSurface(ctx, cx, cy, R - 4 * s, 'gear', () => {
          const L = lv('gear');
          const drawCog = (gx, gy, gr, teeth, dir) => {
            ctx.save();
            ctx.translate(gx, gy);
            ctx.rotate(this.time * dir * (1.2 + L * 0.45));
            ctx.fillStyle = '#e8b638'; ctx.strokeStyle = '#5c3c0e'; ctx.lineWidth = 2 * s;
            ctx.beginPath();
            for (let i = 0; i < teeth * 2; i++) {
              const a = (i / (teeth * 2)) * Math.PI * 2;
              const rr = i % 2 === 0 ? gr : gr * 0.76;
              if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
              else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
            }
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#5c3c0e';
            ctx.beginPath(); ctx.arc(0, 0, gr * 0.28, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          };
          drawCog(0, -10 * s, (13 + L * 2.5) * s, 8, 1);
          if (L >= 2) drawCog(18 * s, -16 * s, (9 + L * 1.5) * s, 6, -1.3);
          if (L >= 4) drawCog(-17 * s, -18 * s, 10 * s, 6, -1.3);
        });
      }

      // --- SCREW (South Pole Core Engine / Anti-Gravity Thruster!) ---
      if (lv('screw') > 0) {
        this._atSurface(ctx, cx, cy, R - 4 * s, 'screw', () => {
          const L = lv('screw');
          const h = (18 + L * 7) * s;
          ctx.fillStyle = '#5a6878'; ctx.strokeStyle = '#1e2630'; ctx.lineWidth = 2.2 * s;
          ctx.beginPath(); ctx.roundRect(-9 * s, -h, 18 * s, h + 4 * s, 4 * s); ctx.fill(); ctx.stroke();
          for (let y = -5 * s; y > -h + 4 * s; y -= 6 * s) {
            ctx.strokeStyle = '#b8c8d8'; ctx.lineWidth = 2 * s;
            ctx.beginPath(); ctx.moveTo(-8 * s, y); ctx.lineTo(8 * s, y - 2 * s); ctx.stroke();
          }
          if (L >= 3) {
            // Blazing Anti-Gravity / Magma Core Propulsion Flame!!
            const fl = (18 + Math.sin(this.time * 24) * 5) * s;
            ctx.fillStyle = state.flags.planetSliced ? '#ff6a18' : '#3ce8ff';
            ctx.beginPath();
            ctx.moveTo(-10 * s, -h); ctx.lineTo(0, -h - fl); ctx.lineTo(10 * s, -h); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(-5 * s, -h); ctx.lineTo(0, -h - fl * 0.55); ctx.lineTo(5 * s, -h); ctx.closePath(); ctx.fill();
          }
        });
      }

      // --- PLATE (White Satellite Dish + Musical Signal Waves!) ---
      if (lv('plate') > 0) {
        this._atSurface(ctx, cx, cy, R - 3 * s, 'plate', () => {
          const L = lv('plate');
          const w = (16 + L * 5) * s;
          ctx.fillStyle = '#8fa4b8'; ctx.strokeStyle = '#263646'; ctx.lineWidth = 2 * s;
          ctx.fillRect(-3.5 * s, -12 * s, 7 * s, 14 * s); ctx.strokeRect(-3.5 * s, -12 * s, 7 * s, 14 * s);
          ctx.save();
          ctx.translate(0, -14 * s);
          ctx.rotate(Math.sin(this.time * 1.8) * 0.18);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(0, -4 * s, w * 0.72, 0.15 * Math.PI, 0.85 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#384c60'; ctx.lineWidth = 2 * s;
          ctx.beginPath(); ctx.moveTo(0, -2 * s); ctx.lineTo(0, -16 * s); ctx.stroke();
          ctx.fillStyle = L >= 3 ? '#ff5c88' : '#58d8ff';
          ctx.beginPath(); ctx.arc(0, -16 * s, 3.2 * s, 0, Math.PI * 2); ctx.fill();
          // Pulsing radio waves!
          if (L >= 2) {
            for (let i = 0; i < 2; i++) {
              const ph = (this.time * 1.4 + i * 0.5) % 1;
              ctx.strokeStyle = `rgba(92, 232, 255, ${(1 - ph).toFixed(2)})`;
              ctx.lineWidth = 2 * s;
              ctx.beginPath(); ctx.arc(0, -16 * s, (6 + ph * 22) * s, -Math.PI * 0.82, -Math.PI * 0.18); ctx.stroke();
            }
          }
          ctx.restore();
        });
      }

      // --- PIPE (Fountain Aqueduct or Molten Magma Conduit!) ---
      if (lv('pipe') > 0) {
        this._atSurface(ctx, cx, cy, R - 4 * s, 'pipe', () => {
          const L = lv('pipe');
          const isVolc = state.flags.volcanoMode;
          ctx.strokeStyle = '#2c3a48'; ctx.lineWidth = 11 * s; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(0, 4 * s); ctx.lineTo(0, -18 * s); ctx.lineTo(14 * s, -18 * s); ctx.stroke();
          ctx.strokeStyle = isVolc ? '#9a4638' : '#8ea6bc'; ctx.lineWidth = 7 * s;
          ctx.beginPath(); ctx.moveTo(0, 4 * s); ctx.lineTo(0, -18 * s); ctx.lineTo(14 * s, -18 * s); ctx.stroke();
          // Sparkling water fountain OR magma lava spray!
          if (state.flags.waterFlowing || isVolc) {
            const col = isVolc ? '#ff6a18' : '#52dcff';
            for (let i = 0; i < 4 + L; i++) {
              const ph = (this.time * 2.2 + i * 0.25) % 1;
              const px = 16 * s + ph * 18 * s;
              const py = -18 * s - Math.sin(ph * Math.PI) * (10 + L * 3) * s + ph * 12 * s;
              ctx.fillStyle = col;
              ctx.beginPath(); ctx.arc(px, py, (3.2 - ph * 1.4) * s, 0, Math.PI * 2); ctx.fill();
            }
          }
        });
      }
      return;
    }

    // ==================== PASS: FRONT SURFACE STRUCTURES ====================

    // --- HILL / SNOW MOUNTAIN / ERUPTING VOLCANO ---
    if (lv('hill') > 0) {
      this._atSurface(ctx, cx, cy, R - 6 * s, 'hill', () => {
        const L = lv('hill');
        const isVolc = state.flags.volcanoMode;
        const mw = (26 + L * 6) * s;
        const mh = (22 + L * 8) * s;
        // Main peak
        ctx.fillStyle = isVolc ? '#6e342c' : (L >= 3 ? '#589c78' : '#6eaad4');
        ctx.strokeStyle = '#243440'; ctx.lineWidth = 2.4 * s;
        ctx.beginPath();
        ctx.moveTo(-mw, 6 * s);
        if (isVolc) {
          ctx.lineTo(-mw * 0.26, -mh); ctx.lineTo(mw * 0.26, -mh);
        } else {
          ctx.quadraticCurveTo(0, -mh * 1.35, mw, 6 * s);
        }
        ctx.lineTo(mw, 6 * s);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        if (isVolc) {
          // Glowing lava crater + drifting smoke puffs!
          ctx.fillStyle = '#ff6a18';
          ctx.beginPath(); ctx.ellipse(0, -mh, mw * 0.26, 4.5 * s, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffe858';
          ctx.beginPath(); ctx.ellipse(0, -mh, mw * 0.14, 2.5 * s, 0, 0, Math.PI * 2); ctx.fill();
          for (let i = 0; i < 3; i++) {
            const ph = (this.time * 0.8 + i * 0.33) % 1;
            ctx.fillStyle = `rgba(92, 68, 72, ${(0.65 * (1 - ph)).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(Math.sin(ph * 5 + i) * 7 * s, -mh - 8 * s - ph * 34 * s, (6 + ph * 10) * s, 0, Math.PI * 2); ctx.fill();
          }
        } else {
          // Snow-white peak cap at Lv.2+ & sparkling waterfall at Lv.4+!
          if (L >= 2) {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(-mw * 0.34, -mh * 0.48);
            ctx.quadraticCurveTo(0, -mh * 1.24, mw * 0.34, -mh * 0.48);
            ctx.quadraticCurveTo(0, -mh * 0.32, -mw * 0.34, -mh * 0.48);
            ctx.fill();
          }
          if (L >= 4 && state.flags.waterFlowing) {
            ctx.fillStyle = '#58e2ff';
            ctx.fillRect(-3.5 * s, -mh * 0.42, 7 * s, mh * 0.5 + 4 * s);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(0, 4 * s, (6 + Math.sin(this.time * 12) * 1.5) * s, 0, Math.PI * 2); ctx.fill();
          }
          // Cute miniature pine trees at base!
          if (L >= 3) {
            for (const tx of [-mw * 0.62, mw * 0.58]) {
              ctx.fillStyle = '#388e4c';
              ctx.beginPath(); ctx.moveTo(tx - 6 * s, 4 * s); ctx.lineTo(tx, -12 * s); ctx.lineTo(tx + 6 * s, 4 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
            }
          }
        }
      });
    }

    // --- EGG -> BABY CHICK -> COZY COLONIST VILLAGE -> FIRE-PHOENIX!! ---
    if (lv('egg') > 0) {
      this._atSurface(ctx, cx, cy, R - 4 * s, 'egg', () => {
        const L = lv('egg');
        if (state.flags.phoenixMode) {
          // SOARING RADIANT FIRE-PHOENIX OVER MOLTEN CORE!!
          const fl = Math.sin(this.time * 10);
          const hover = Math.sin(this.time * 3.5) * 8 * s;
          ctx.save();
          ctx.translate(0, -40 * s + hover);
          // Radiant solar fire halo
          ctx.fillStyle = 'rgba(255, 168, 36, 0.28)';
          ctx.beginPath(); ctx.arc(0, 0, 32 * s, 0, Math.PI * 2); ctx.fill();
          // Flowing flame tail plumes
          ctx.fillStyle = '#ff3e14'; ctx.strokeStyle = '#6c1808'; ctx.lineWidth = 1.8 * s;
          ctx.beginPath();
          ctx.moveTo(-5 * s, 8 * s); ctx.quadraticCurveTo(0, 28 * s, 5 * s, 8 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
          // Blazing golden-crimson wings!
          ctx.fillStyle = '#ff6a18'; ctx.strokeStyle = '#6c1808'; ctx.lineWidth = 2.2 * s;
          ctx.beginPath();
          ctx.moveTo(0, 0); ctx.quadraticCurveTo(-28 * s, (-22 + fl * 14) * s, -36 * s, (4 + fl * 9) * s);
          ctx.quadraticCurveTo(-15 * s, 10 * s, 0, 5 * s);
          ctx.moveTo(0, 0); ctx.quadraticCurveTo(28 * s, (-22 + fl * 14) * s, 36 * s, (4 + fl * 9) * s);
          ctx.quadraticCurveTo(15 * s, 10 * s, 0, 5 * s);
          ctx.fill(); ctx.stroke();
          // Glowing body & phoenix crown crest
          ctx.fillStyle = '#ffe858';
          ctx.beginPath(); ctx.ellipse(0, 0, 11 * s, 13 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ff4818';
          ctx.beginPath(); ctx.moveTo(-4 * s, -12 * s); ctx.lineTo(0, -21 * s); ctx.lineTo(4 * s, -12 * s); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#18100c';
          ctx.beginPath(); ctx.arc(-3.5 * s, -3 * s, 1.6 * s, 0, Math.PI * 2); ctx.arc(3.5 * s, -3 * s, 1.6 * s, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (L === 1) {
          // Cute speckled Egg (shivers if chilly!)
          const sh = state.status.egg === 'chilly' ? Math.sin(this.time * 32) * 2.2 * s : 0;
          ctx.fillStyle = '#fff5dc'; ctx.strokeStyle = '#6e4e2a'; ctx.lineWidth = 2.2 * s;
          ctx.beginPath(); ctx.ellipse(sh, -12 * s, 9.5 * s, 12.5 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e0b878';
          ctx.beginPath(); ctx.arc(sh - 3 * s, -15 * s, 2 * s, 0, Math.PI * 2); ctx.arc(sh + 3 * s, -9 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill();
          if (state.status.egg === 'chilly') {
            ctx.fillStyle = '#68d4ff'; ctx.font = `900 ${Math.round(12 * s)}px sans-serif`; ctx.textAlign = 'center';
            ctx.fillText('❄️', 0, -28 * s);
          }
        } else if (L === 2) {
          // Adorable Baby Chick hatched from egg shell!
          const hop = Math.abs(Math.sin(this.time * 8)) * 4 * s;
          ctx.fillStyle = '#ffe048'; ctx.strokeStyle = '#6e4410'; ctx.lineWidth = 2 * s;
          ctx.beginPath(); ctx.arc(0, -10 * s - hop, 9 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#181410'; ctx.beginPath(); ctx.arc(3 * s, -12 * s - hop, 1.5 * s, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ff7e18'; ctx.beginPath(); ctx.moveTo(8 * s, -11 * s - hop); ctx.lineTo(13 * s, -9 * s - hop); ctx.lineTo(8 * s, -7 * s - hop); ctx.closePath(); ctx.fill();
        } else {
          // Cozy Red-Roofed Chibi Village Houses (Lv.3..MAX)!
          const houses = L >= 5 ? [-18, 0, 18] : (L >= 4 ? [-11, 11] : [0]);
          for (const hx of houses) {
            const hh = (hx === 0 && L >= 5 ? 24 : 16) * s;
            const hw = (hx === 0 && L >= 5 ? 16 : 12) * s;
            ctx.fillStyle = '#fff5e4'; ctx.strokeStyle = '#4c3222'; ctx.lineWidth = 2 * s;
            ctx.fillRect(hx * s - hw * 0.5, -hh, hw, hh + 3 * s); ctx.strokeRect(hx * s - hw * 0.5, -hh, hw, hh + 3 * s);
            ctx.fillStyle = hx === 0 ? '#e84c4c' : '#f09438';
            ctx.beginPath(); ctx.moveTo(hx * s - hw * 0.68, -hh); ctx.lineTo(hx * s, -hh - 10 * s); ctx.lineTo(hx * s + hw * 0.68, -hh); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ffe868';
            ctx.fillRect(hx * s - 2.5 * s, -hh * 0.58, 5 * s, 5 * s);
          }
        }
      });
    }

    // --- CUBE -> FRIENDLY ROBOT -> GOLDEN STAR-GUARDIAN MECHA (in Normal Route!) ---
    if (lv('cube') > 0 && !state.flags.trainMode) {
      this._atSurface(ctx, cx, cy, R - 4 * s, 'cube', () => {
        const L = lv('cube');
        const gold = state.flags.mechaCombined;
        const bob = Math.sin(this.time * 4.5) * 2.5 * s;
        const sz = (16 + L * 3.2) * s;
        ctx.save();
        ctx.translate(0, bob);
        if (gold) {
          // Golden Star-Guardian Cosmic Wings!
          ctx.fillStyle = 'rgba(255, 224, 72, 0.45)';
          ctx.beginPath(); ctx.arc(0, -sz * 0.8, sz * 1.15, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffe048'; ctx.strokeStyle = '#6c3e08'; ctx.lineWidth = 2 * s;
          ctx.beginPath(); ctx.moveTo(-sz * 0.5, -sz * 0.9); ctx.lineTo(-sz * 1.35, -sz * 1.35); ctx.lineTo(-sz * 0.95, -sz * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(sz * 0.5, -sz * 0.9); ctx.lineTo(sz * 1.35, -sz * 1.35); ctx.lineTo(sz * 0.95, -sz * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        // Legs at Lv.2+
        if (L >= 2) {
          ctx.fillStyle = gold ? '#d89820' : '#5e768e'; ctx.strokeStyle = '#1e2836'; ctx.lineWidth = 2 * s;
          ctx.fillRect(-sz * 0.38, -8 * s, 6 * s, 10 * s); ctx.strokeRect(-sz * 0.38, -8 * s, 6 * s, 10 * s);
          ctx.fillRect(sz * 0.38 - 6 * s, -8 * s, 6 * s, 10 * s); ctx.strokeRect(sz * 0.38 - 6 * s, -8 * s, 6 * s, 10 * s);
        }
        // Torso Cube
        const bodyY = L >= 2 ? -sz - 6 * s : -sz;
        const cg = ctx.createLinearGradient(-sz * 0.5, bodyY, sz * 0.5, bodyY + sz);
        if (gold) { cg.addColorStop(0, '#fff8b8'); cg.addColorStop(0.5, '#ffd438'); cg.addColorStop(1, '#c87e14'); }
        else { cg.addColorStop(0, '#e8f2fc'); cg.addColorStop(0.5, '#8ea8c4'); cg.addColorStop(1, '#546c84'); }
        ctx.fillStyle = cg; ctx.strokeStyle = '#202e3e'; ctx.lineWidth = 2.4 * s;
        ctx.beginPath(); ctx.roundRect(-sz * 0.5, bodyY, sz, sz, 4 * s); ctx.fill(); ctx.stroke();
        // Cute glowing Robot Visor & Waving Arms at Lv.2+!
        if (L >= 2) {
          ctx.fillStyle = gold ? '#5ef8ff' : '#3ce0ff';
          ctx.beginPath(); ctx.roundRect(-sz * 0.34, bodyY + sz * 0.22, sz * 0.68, sz * 0.26, 3 * s); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(-sz * 0.14, bodyY + sz * 0.35, 2 * s, 0, Math.PI * 2); ctx.arc(sz * 0.14, bodyY + sz * 0.35, 2 * s, 0, Math.PI * 2); ctx.fill();
          const armWave = Math.sin(this.time * 6) * 5 * s;
          ctx.strokeStyle = '#202e3e'; ctx.lineWidth = 4.5 * s; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-sz * 0.52, bodyY + sz * 0.45); ctx.lineTo(-sz * 0.85, bodyY + sz * 0.25 + armWave);
          ctx.moveTo(sz * 0.52, bodyY + sz * 0.45); ctx.lineTo(sz * 0.85, bodyY + sz * 0.25 - armWave);
          ctx.stroke();
        }
        if (gold) {
          // Star Crest on forehead!
          ctx.fillStyle = '#ff4868';
          ctx.beginPath(); ctx.arc(0, bodyY - 5 * s, 5 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      });
    }

    // --- SCREEN (Retro TV -> Holographic Star-Cinema Dome!) ---
    if (lv('screen') > 0) {
      this._atSurface(ctx, cx, cy, R - 4 * s, 'screen', () => {
        const L = lv('screen');
        const nopow = state.status.screen === 'nopower';
        const tw = (22 + L * 4.5) * s;
        const th = (17 + L * 3.5) * s;
        ctx.fillStyle = '#ece6d8'; ctx.strokeStyle = '#38342e'; ctx.lineWidth = 2.2 * s;
        ctx.beginPath(); ctx.roundRect(-tw * 0.5, -th, tw, th + 2 * s, 5 * s); ctx.fill(); ctx.stroke();
        // Antennas
        ctx.beginPath(); ctx.moveTo(-4 * s, -th); ctx.lineTo(-10 * s, -th - 9 * s); ctx.moveTo(4 * s, -th); ctx.lineTo(10 * s, -th - 9 * s); ctx.stroke();
        // Screen Glass
        ctx.fillStyle = nopow ? '#363c46' : (state.flags.planetSliced ? '#381214' : '#18588c');
        ctx.beginPath(); ctx.roundRect(-tw * 0.4, -th + 3.5 * s, tw * 0.8, th - 7 * s, 3 * s); ctx.fill();
        if (nopow) {
          // Static snow noise
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          for (let i = 0; i < 8; i++) {
            ctx.fillRect((-tw * 0.35 + ((i * 7 + this.time * 40) % (tw * 0.65))), -th + 5 * s + (i % 3) * 3 * s, 3 * s, 2 * s);
          }
        } else {
          // Animated happy star / magma telemetry hologram!
          ctx.fillStyle = state.flags.planetSliced ? '#ff8838' : '#ffe858';
          ctx.font = `900 ${Math.round(11 * s)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(L >= 4 ? (state.flags.planetSliced ? '🌋' : '★') : '♪', 0, -th * 0.34);
          if (L >= 4) {
            ctx.save();
            ctx.fillStyle = state.flags.planetSliced ? 'rgba(255,140,48,0.28)' : 'rgba(92,238,255,0.3)';
            ctx.beginPath(); ctx.moveTo(-tw * 0.3, -th); ctx.lineTo(tw * 0.3, -th); ctx.lineTo(tw * 0.72, -th - 28 * s); ctx.lineTo(-tw * 0.72, -th - 28 * s); ctx.closePath(); ctx.fill();
            ctx.restore();
          }
        }
      });
    }
  }

  _drawColonistsAndTrain(ctx, cx, cy, R, s, state) {
    // 1. Cute White EYEZMAZE Chibi Colonists strolling around the planet once Egg hatches (Normal Route)!
    const eggLv = state.levels.egg;
    if (eggLv >= 2 && !state.flags.phoenixMode) {
      const count = Math.min(6, eggLv + 1);
      const celebrate = state.flags.ending === 'normal_max';
      for (let i = 0; i < count; i++) {
        const c = this.colonists[i];
        const hop = celebrate ? Math.abs(Math.sin(this.time * 9 + i)) * 9 * s : Math.abs(Math.sin(c.phase)) * 2.5 * s;
        ctx.save();
        ctx.translate(cx + Math.cos(c.angle) * (R + hop), cy + Math.sin(c.angle) * (R + hop));
        ctx.rotate(c.angle + Math.PI * 0.5);
        // Cute round white body + head + tiny waving arms!
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#383430'; ctx.lineWidth = 1.6 * s;
        ctx.beginPath(); ctx.roundRect(-3.8 * s, -10 * s, 7.6 * s, 8 * s, 3 * s); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -14 * s, 4.6 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#242020';
        ctx.beginPath(); ctx.arc(-1.6 * s, -14.5 * s, 1 * s, 0, Math.PI * 2); ctx.arc(1.6 * s, -14.5 * s, 1 * s, 0, Math.PI * 2); ctx.fill();
        if (celebrate) {
          // Tiny waving golden celebration flag!
          ctx.strokeStyle = '#6c4218'; ctx.lineWidth = 1.4 * s;
          ctx.beginPath(); ctx.moveTo(4 * s, -10 * s); ctx.lineTo(7 * s, -22 * s); ctx.stroke();
          ctx.fillStyle = i % 2 === 0 ? '#ff5868' : '#ffe048';
          ctx.fillRect(7 * s, -22 * s, 7 * s, 5 * s);
        }
        ctx.restore();
      }
    }

    // 2. ICONIC VOLCANO ROUTE STEAM LOCOMOTIVE CHUGGING AROUND THE 360° RAILROAD!!
    if (state.flags.trainMode) {
      const trAng = state.flags.railroadMode ? (this.time * 0.72) : (-Math.PI * 0.72);
      const cars = state.flags.railroadMode ? 3 : 1;
      for (let ci = cars - 1; ci >= 0; ci--) {
        const a = trAng - ci * 0.22;
        ctx.save();
        ctx.translate(cx + Math.cos(a) * (R + 6 * s), cy + Math.sin(a) * (R + 6 * s));
        ctx.rotate(a + Math.PI * 0.5);
        if (ci === 0) {
          // Lead Crimson-Brass Steam Engine!
          ctx.fillStyle = '#d83830'; ctx.strokeStyle = '#281410'; ctx.lineWidth = 2 * s;
          ctx.beginPath(); ctx.roundRect(-12 * s, -14 * s, 24 * s, 12 * s, 3 * s); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#2c343e';
          ctx.fillRect(5 * s, -21 * s, 5 * s, 8 * s); ctx.strokeRect(5 * s, -21 * s, 5 * s, 8 * s); // funnel
          ctx.fillStyle = '#ffe052';
          ctx.beginPath(); ctx.arc(-6 * s, -2 * s, 4 * s, 0, Math.PI * 2); ctx.arc(6 * s, -2 * s, 4 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Cute puffing white steam clouds!
          for (let sp = 0; sp < 2; sp++) {
            const ph = (this.time * 2.2 + sp * 0.5) % 1;
            ctx.fillStyle = `rgba(255, 255, 255, ${(0.85 * (1 - ph)).toFixed(2)})`;
            ctx.beginPath(); ctx.arc((7 - ph * 14) * s, (-23 - ph * 14) * s, (3 + ph * 5) * s, 0, Math.PI * 2); ctx.fill();
          }
        } else {
          // Trailing Passenger Coaches!
          ctx.fillStyle = ci === 1 ? '#f0a830' : '#4aa8d8'; ctx.strokeStyle = '#281c10'; ctx.lineWidth = 2 * s;
          ctx.beginPath(); ctx.roundRect(-10 * s, -12 * s, 20 * s, 10 * s, 3 * s); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff8c8';
          ctx.fillRect(-6 * s, -10 * s, 4 * s, 4 * s); ctx.fillRect(2 * s, -10 * s, 4 * s, 4 * s);
          ctx.fillStyle = '#444c56';
          ctx.beginPath(); ctx.arc(-5 * s, -2 * s, 3.2 * s, 0, Math.PI * 2); ctx.arc(5 * s, -2 * s, 3.2 * s, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  _drawFxOverlay(ctx, s) {
    // Chain-Reaction Energy Arcs between interacting panels!
    for (const a of this.arcs) {
      const p1 = this.getAnchorPos(a.fromId, 24 * s);
      const p2 = this.getAnchorPos(a.toId, 24 * s);
      const { cx, cy } = this.getPlanetGeom();
      const ratio = Math.max(0, a.life / a.maxLife);
      ctx.save();
      ctx.globalAlpha = ratio;
      ctx.strokeStyle = a.color;
      ctx.lineWidth = (4.5 * ratio + 1.5) * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.quadraticCurveTo(cx, cy, p2.x, p2.y);
      ctx.stroke();
      ctx.restore();
    }

    // Sparkle & Firework Particles
    for (const pt of this.particles) {
      const r = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = r;
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r * (0.4 + r * 0.6), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Crisp Floating Popups (dynamically anchored radially so resize can NEVER misalign them!)
    ctx.font = `900 ${Math.round(15 * s)}px "Noto Sans TC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4 * s;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(20, 18, 28, 0.92)';
    for (const pop of this.popups) {
      const pos = this.getAnchorPos(pop.panelId, (36 + pop.rise) * s);
      const px = Math.max(76 * s, Math.min(this.W - 76 * s, pos.x));
      const py = Math.max(36 * s, Math.min(this.H - 72 * s, pos.y));
      ctx.globalAlpha = Math.min(1, pop.life / Math.min(0.45, pop.maxLife));
      ctx.strokeText(pop.text, px, py);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, px, py);
    }
    ctx.globalAlpha = 1;
  }
}
