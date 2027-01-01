// GROW PLANET (成長星球 · Ver.3) — Hand-Illustrated EYEZMAZE Sprite-Powered 60fps Living Planet Renderer
// Renders all 20 hand-crafted transparent EYEZMAZE-style PNG sprites around the floating miniature globe:
// Lush Green Globe / 1/4 Sliced Molten Magma Core, Smiling Sun / Volcanic Comet, UFO + Space Elevator,
// Silver Robot -> Golden Star-Guardian Mecha, Snow Waterfall Mountain / Erupting Volcano, Storybook Village /
// Fire-Phoenix, Vintage Steam Locomotive on 360° Railroad, White EYEZMAZE Onky Mascots, Windmill, Tornado,
// Rotating Golden Gear, Scanning Satellite Dish, Rocket Screw Thruster, Retro Star TV Dome & Fireworks!

import { PANELS, PANEL_MAP } from './data.js?v=gp4';

// Radial surface anchor angle (radians, 0 = 3 o'clock, -PI/2 = 12 o'clock)
export const PANEL_ANGLES = {
  ladder:    -Math.PI * 0.50, // 12:00 North Pole Space Elevator + UFO
  hill:      -Math.PI * 0.22, // 01:30 Snow Waterfall Mountain / Volcano
  egg:        Math.PI * 0.04, // 03:15 Storybook Village / Fire-Phoenix
  pipe:       Math.PI * 0.22, // 04:30 Water Fountain Pipe / Magma Conduit
  plate:      Math.PI * 0.36, // 05:15 Satellite Radar Dish
  screw:      Math.PI * 0.50, // 06:00 South Pole Rocket Screw Thruster
  screen:     Math.PI * 0.65, // 07:00 Retro Star TV Dome
  gear:       Math.PI * 0.80, // 08:00 Spinning Golden Clockwork Gear
  tornado:    Math.PI * 0.96, // 08:50 Swirling Cyclone Vortex
  propeller: -Math.PI * 0.88, // 09:45 Red-White Windmill Propeller
  cube:      -Math.PI * 0.72, // 10:40 Silver Robot -> Golden Mecha / Steam Train
  ball:      -Math.PI * 0.60, // 11:20 Orbiting Smiling Sun / Volcanic Comet
};

const SPRITE_KEYS = {
  planet_green:  './assets/sprites/spr_planet_green.png?v=gp3',
  planet_sliced: './assets/sprites/spr_planet_sliced.png?v=gp3',
  sun:           './assets/sprites/spr_sun.png?v=gp3',
  ufo:           './assets/sprites/spr_ufo.png?v=gp3',
  mecha_gold:    './assets/sprites/spr_mecha_gold.png?v=gp3',
  mountain_max:  './assets/sprites/spr_mountain_max.png?v=gp3',
  village:       './assets/sprites/spr_village.png?v=gp3',
  mascot:        './assets/sprites/spr_mascot.png?v=gp3',
  robot_silver:  './assets/sprites/spr_robot_silver.png?v=gp3',
  dish:          './assets/sprites/spr_dish.png?v=gp3',
  train:         './assets/sprites/spr_train.png?v=gp3',
  phoenix:       './assets/sprites/spr_phoenix.png?v=gp3',
  volcano:       './assets/sprites/spr_volcano.png?v=gp3',
  comet_sun:     './assets/sprites/spr_comet_sun.png?v=gp3',
  windmill:      './assets/sprites/spr_windmill.png?v=gp3',
  tv_dome:       './assets/sprites/spr_tv_dome.png?v=gp3',
  gear:          './assets/sprites/spr_gear.png?v=gp3',
  tornado:       './assets/sprites/spr_tornado.png?v=gp3',
  pipe:          './assets/sprites/spr_pipe.png?v=gp3',
  screw:         './assets/sprites/spr_screw.png?v=gp3',
};

export class GrowPlanetRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d');
    this.W = 1200;
    this.H = 900;
    this.time = 0;
    this.shake = 0;
    this.sliceAnim = 0;
    this.popAnim = {};
    this.popups = [];
    this.arcs = [];
    this.particles = [];
    this.colonists = Array.from({ length: 6 }, (_, i) => ({
      angle: i * 1.05,
      speed: (i % 2 === 0 ? 1 : -1) * (0.20 + i * 0.035),
      phase: i * 1.7,
    }));

    this.sprites = {};
    this._preloadSprites();
    this.resize();
  }

  _preloadSprites() {
    for (const [k, url] of Object.entries(SPRITE_KEYS)) {
      const img = new Image();
      img.src = url;
      this.sprites[k] = img;
    }
  }

  _img(key) {
    const im = this.sprites[key];
    return im && im.complete && im.naturalWidth > 0 ? im : null;
  }

  // Draw sprite cleanly preserving natural aspect ratio, anchored at bottom-center (0, 0) or center!
  _drawSpr(ctx, key, h, yOff = 0, centered = false) {
    const im = this._img(key);
    if (!im) return false;
    const aspect = im.naturalWidth / im.naturalHeight;
    const dh = h;
    const dw = dh * aspect;
    if (centered) {
      ctx.drawImage(im, -dw * 0.5, yOff - dh * 0.5, dw, dh);
    } else {
      ctx.drawImage(im, -dw * 0.5, yOff - dh, dw, dh);
    }
    return true;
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
  }

  clearPopups() {
    this.popups = [];
    this.arcs = [];
  }

  getPlanetGeom() {
    const minDim = Math.min(this.W, this.H);
    const R = Math.round(minDim * 0.232);
    const cx = this.W * 0.5;
    const cy = this.H * 0.51 + Math.sin(this.time * 1.6) * (minDim * 0.006);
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
      const pos = this.getAnchorPos(evt.target, 38 * s);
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
      this._spawnBurst(cx + R * 0.45, cy - R * 0.45, '#ff7828', 36, s);
      this._spawnBurst(cx + R * 0.30, cy - R * 0.30, '#ffe858', 24, s);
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
    const dist = R * (1.55 + Math.random() * 0.65);
    const fx = cx + Math.cos(ang) * dist;
    const fy = cy + Math.sin(ang) * dist * 0.84;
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

    if ((state.flags.ending === 'normal_max' || state.flags.ending === 'volcano_secret') && Math.random() < dt * 2.2) {
      this._spawnFirework();
    }
  }

  _popScale(id) {
    const p = this.popAnim[id];
    if (!p) return 1;
    const x = p.t / p.dur;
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

    // 1. Living EYEZMAZE Sky Backdrop
    this._drawSky(ctx, W, H, cx, cy, R, s, state);

    // 2. Back Orbital Elements (Rainbow, Orbital Ring, Smiling Sun / Volcanic Comet!)
    this._drawBackOrbit(ctx, cx, cy, R, s, state);

    // 3. Back-mounted radial structures behind the globe rim
    this._drawBackStructures(ctx, cx, cy, R, s, state);

    // 4. Hand-Illustrated Spherical Planet Globe (Lush Green <-> 1/4 Sliced Molten Magma Core!)
    this._drawPlanetSphere(ctx, cx, cy, R, s, state);

    // 5. Front-mounted hand-illustrated structures & living inhabitants (Onky Mascots / Steam Train!)
    this._drawFrontStructures(ctx, cx, cy, R, s, state);
    this._drawMascotsAndTrain(ctx, cx, cy, R, s, state);

    // 6. Combo Energy Arcs, Particles & Zero-Overlap Floating Popups
    this._drawFxOverlay(ctx, s);

    ctx.restore();
  }

  _drawSky(ctx, W, H, cx, cy, R, s, state) {
    const isVolcano = state.flags.volcanoMode;
    const isSliced = state.flags.planetSliced;
    const isMax = state.flags.ending === 'normal_max';

    const sky = ctx.createLinearGradient(0, 0, 0, H);
    if (isSliced) {
      sky.addColorStop(0, '#1e102a');
      sky.addColorStop(0.52, '#5a1e2e');
      sky.addColorStop(1, '#a83c20');
    } else if (isVolcano) {
      sky.addColorStop(0, '#3a4a6e');
      sky.addColorStop(0.6, '#b86858');
      sky.addColorStop(1, '#f4b078');
    } else if (isMax) {
      sky.addColorStop(0, '#225298');
      sky.addColorStop(0.48, '#66b2ea');
      sky.addColorStop(1, '#e6f8ff');
    } else {
      // Classic EYEZMAZE pastel studio sky!
      sky.addColorStop(0, '#78c2ee');
      sky.addColorStop(0.55, '#c2e8fc');
      sky.addColorStop(1, '#f4fbff');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Soft glowing atmosphere halo behind planet
    const aura = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 2.25);
    if (isSliced) {
      aura.addColorStop(0, 'rgba(255, 118, 36, 0.38)');
      aura.addColorStop(1, 'rgba(255, 118, 36, 0)');
    } else {
      aura.addColorStop(0, isMax ? 'rgba(255, 248, 192, 0.48)' : 'rgba(255, 255, 255, 0.42)');
      aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
    }
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, W, H);

    // Twinkling stars
    if (isSliced || isMax || state.levels.ladder >= 5) {
      for (let i = 0; i < 38; i++) {
        const sx = ((i * 197.3 + 43) % 1000) / 1000 * W;
        const sy = ((i * 113.7 + 29) % 1000) / 1000 * H * 0.72;
        const tw = 0.4 + 0.6 * Math.sin(this.time * 3.1 + i * 1.3);
        ctx.fillStyle = `rgba(255, 252, 224, ${(tw * 0.85).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (1.4 + (i % 3) * 0.9) * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Soft floating EYEZMAZE pastel clouds
    if (!isSliced) {
      ctx.fillStyle = isVolcano ? 'rgba(255, 212, 180, 0.42)' : 'rgba(255, 255, 255, 0.72)';
      for (let i = 0; i < 4; i++) {
        const drift = ((this.time * (8 + i * 2) + i * 290) % (W + 240)) - 120;
        const cyCloud = H * (0.14 + i * 0.14);
        const cs = (22 + (i % 2) * 10) * s;
        ctx.beginPath();
        ctx.arc(drift, cyCloud, cs, 0, Math.PI * 2);
        ctx.arc(drift + cs * 0.9, cyCloud - cs * 0.25, cs * 0.82, 0, Math.PI * 2);
        ctx.arc(drift + cs * 1.75, cyCloud, cs * 0.76, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawBackOrbit(ctx, cx, cy, R, s, state) {
    // 1. Radiant Rainbow Arc when Sun + Water flourish!
    if (state.flags.waterFlowing && state.levels.ball >= 3 && !state.flags.volcanoMode) {
      const rbColors = ['#ff5964', '#ff9f1c', '#ffe66d', '#4ce07a', '#3cc6f4', '#8e6cff'];
      ctx.save();
      ctx.globalAlpha = state.flags.ending === 'normal_max' ? 0.68 : 0.42;
      rbColors.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 4.5 * s;
        ctx.beginPath();
        ctx.arc(cx, cy + R * 0.08, R * 1.66 - i * 4.6 * s, -Math.PI * 0.88, -Math.PI * 0.12);
        ctx.stroke();
      });
      ctx.restore();
    }

    // 2. Orbital Star Ring when Gear + Plate link up!
    if (state.levels.gear >= 3 || state.flags.planetSliced) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.22);
      ctx.strokeStyle = state.flags.planetSliced ? 'rgba(255, 160, 56, 0.55)' : 'rgba(255, 232, 130, 0.52)';
      ctx.lineWidth = 3.2 * s;
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 1.82, R * 0.46, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Hand-Illustrated Smiling Sun / Blazing Volcanic Comet Sun!
    const ballLv = state.levels.ball;
    if (ballLv > 0) {
      const sc = this._popScale('ball');
      const orbitR = R * (1.32 + Math.min(ballLv, 4) * 0.16);
      const ang = -Math.PI * 0.725 + Math.sin(this.time * 0.65) * 0.05;
      const bx = cx + Math.cos(ang) * orbitR;
      const by = cy + Math.sin(ang) * orbitR;
      const size = (44 + ballLv * 12) * s * sc;

      ctx.save();
      ctx.translate(bx, by);

      // Soft warm sun glow behind sprite
      const glow = ctx.createRadialGradient(0, 0, size * 0.15, 0, 0, size * 0.85);
      glow.addColorStop(0, state.flags.cometLaunched ? 'rgba(255, 128, 28, 0.65)' : 'rgba(255, 236, 110, 0.6)');
      glow.addColorStop(1, 'rgba(255, 190, 40, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, 0, size * 0.85, 0, Math.PI * 2); ctx.fill();

      if (state.flags.cometLaunched) {
        const pulse = 1 + Math.sin(this.time * 6) * 0.05;
        ctx.scale(pulse, pulse);
        if (!this._drawSpr(ctx, 'comet_sun', size * 1.38, 0, true)) {
          ctx.fillStyle = '#ff6a18'; ctx.beginPath(); ctx.arc(0, 0, size * 0.4, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        const pulse = 1 + Math.sin(this.time * 3.5) * 0.04;
        ctx.scale(pulse, pulse);
        if (!this._drawSpr(ctx, 'sun', size * 1.18, 0, true)) {
          ctx.fillStyle = '#ffad28'; ctx.beginPath(); ctx.arc(0, 0, size * 0.4, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  _drawPlanetSphere(ctx, cx, cy, R, s, state) {
    const slice = this.sliceAnim;
    const isVolcano = state.flags.volcanoMode;
    const water = state.flags.waterFlowing;

    ctx.save();
    ctx.translate(cx, cy);

    // Subtle planet floating drop shadow
    ctx.fillStyle = 'rgba(18, 28, 42, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, R * 1.14, R * 0.66, R * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();

    const diam = R * 2.06;
    const greenImg = this._img('planet_green');
    const slicedImg = this._img('planet_sliced');

    if (slice < 0.99 && greenImg) {
      ctx.save();
      ctx.globalAlpha = 1 - slice;
      ctx.drawImage(greenImg, -diam * 0.5, -diam * 0.5, diam, diam);
      // Warm reddish volcanic warning tint before the planet slices open
      if (isVolcano && slice < 0.1) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = 'rgba(185, 65, 24, 0.25)';
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else if (slice < 0.99) {
      ctx.fillStyle = '#6ec858';
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
    }

    // Sparkling animated river belt across the green planet once Pipe + Hill connect!
    if (water && !isVolcano && slice < 0.2) {
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, R * 0.96, 0, Math.PI * 2); ctx.clip();
      const rw = (9 + state.levels.pipe * 3.5) * s;
      ctx.strokeStyle = 'rgba(54, 188, 246, 0.88)';
      ctx.lineWidth = rw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, R * 0.12, R * 0.84, -Math.PI * 0.22, Math.PI * 0.82);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(225, 250, 255, 0.82)';
      ctx.lineWidth = rw * 0.24;
      ctx.setLineDash([11 * s, 9 * s]);
      ctx.lineDashOffset = -this.time * 28 * s;
      ctx.beginPath();
      ctx.arc(0, R * 0.12, R * 0.84, -Math.PI * 0.22, Math.PI * 0.82);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Hand-Illustrated 1/4 Sliced Molten Magma Planet Globe!
    if (slice > 0.02 && slicedImg) {
      ctx.save();
      ctx.globalAlpha = slice;
      ctx.drawImage(slicedImg, -diam * 0.5, -diam * 0.5, diam, diam);
      // Pulsing molten inner-core glow right over the exposed yellow-orange core!
      const pulse = 0.22 + 0.12 * Math.sin(this.time * 5.2);
      const cg = ctx.createRadialGradient(R * 0.15, -R * 0.15, R * 0.04, R * 0.15, -R * 0.15, R * 0.65);
      cg.addColorStop(0, `rgba(255, 250, 185, ${pulse + 0.22})`);
      cg.addColorStop(0.55, `rgba(255, 118, 24, ${pulse})`);
      cg.addColorStop(1, 'rgba(255, 80, 10, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(R * 0.15, -R * 0.15, R * 0.65, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 360° Equatorial Steel Railroad Track Wrapping the Globe in Volcano Secret Ending!
    if (state.flags.railroadMode) {
      const trR = R + 6.5 * s;
      ctx.strokeStyle = '#3a2416';
      ctx.lineWidth = 8.5 * s;
      ctx.beginPath(); ctx.arc(0, 0, trR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#9c6838';
      ctx.lineWidth = 6.5 * s;
      ctx.setLineDash([4.5 * s, 5.5 * s]);
      ctx.beginPath(); ctx.arc(0, 0, trR, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#e8f0fa';
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath(); ctx.arc(0, 0, trR + 2.2 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, trR - 2.2 * s, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore();
  }

  _atSurface(ctx, cx, cy, r, id, fn) {
    const ang = PANEL_ANGLES[id] ?? -Math.PI * 0.5;
    const sc = this._popScale(id);
    ctx.save();
    ctx.translate(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
    ctx.rotate(ang + Math.PI * 0.5);
    ctx.scale(sc, sc);
    fn();
    ctx.restore();
  }

  _drawBackStructures(ctx, cx, cy, R, s, state) {
    const lv = (id) => state.levels[id] || 0;

    // 1. LADDER -> Iconic Space Elevator Tower + Hand-Illustrated Docked UFO!
    if (lv('ladder') > 0 && !state.flags.railroadMode) {
      this._atSurface(ctx, cx, cy, R - 4 * s, 'ladder', () => {
        const L = lv('ladder');
        const h = (20 + L * 12.5) * s;
        const w = (L >= 5 ? 16 : 14) * s;
        const railCol = L >= 5 ? '#d8ecff' : '#a86c34';
        ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 5.5 * s; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-w * 0.5, 0); ctx.lineTo(-w * 0.5, -h); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, -h); ctx.stroke();
        ctx.strokeStyle = railCol; ctx.lineWidth = 3.2 * s;
        ctx.beginPath(); ctx.moveTo(-w * 0.5, 0); ctx.lineTo(-w * 0.5, -h); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, -h); ctx.stroke();
        const rungs = Math.max(3, Math.floor(h / (12 * s)));
        for (let i = 1; i <= rungs; i++) {
          const ry = -i * (h / (rungs + 0.5));
          ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 3.6 * s;
          ctx.beginPath(); ctx.moveTo(-w * 0.5, ry); ctx.lineTo(w * 0.5, ry); ctx.stroke();
          ctx.strokeStyle = L >= 5 ? '#66e0ff' : '#dfa65e'; ctx.lineWidth = 2.0 * s;
          ctx.beginPath(); ctx.moveTo(-w * 0.5, ry); ctx.lineTo(w * 0.5, ry); ctx.stroke();
        }
        if (L >= 5) {
          // Orbital docking platform
          ctx.fillStyle = '#fff5d8'; ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 2.2 * s;
          ctx.beginPath(); ctx.roundRect(-20 * s, -h - 8 * s, 40 * s, 10 * s, 5 * s); ctx.fill(); ctx.stroke();
          // Hand-Illustrated Retro Flying Saucer UFO hovering at summit!
          if (state.flags.ufoDocked) {
            const bob = Math.sin(this.time * 4.2) * 5 * s;
            // Shimmering cyan UFO tractor beam
            ctx.save();
            ctx.fillStyle = 'rgba(110, 238, 255, 0.25)';
            ctx.beginPath();
            ctx.moveTo(-14 * s, -h - 14 * s + bob);
            ctx.lineTo(14 * s, -h - 14 * s + bob);
            ctx.lineTo(28 * s, -h + 18 * s);
            ctx.lineTo(-28 * s, -h + 18 * s);
            ctx.closePath(); ctx.fill();
            ctx.restore();
            this._drawSpr(ctx, 'ufo', 52 * s, -h - 8 * s + bob, false);
          }
        }
      });
    }

    // 2. PIPE -> Hand-Illustrated Steel Water Fountain / Magma Conduit!
    if (lv('pipe') > 0) {
      this._atSurface(ctx, cx, cy, R - 5 * s, 'pipe', () => {
        const L = lv('pipe');
        const h = (34 + L * 9) * s;
        this._drawSpr(ctx, 'pipe', h, 4 * s, false);
        // Live sparkling animated water / magma droplets spraying out!
        if (state.flags.waterFlowing || state.flags.volcanoMode) {
          const isLava = state.flags.volcanoMode;
          for (let i = 0; i < 4; i++) {
            const ph = (this.time * 2.8 + i * 0.25) % 1;
            const dx = (i - 1.5) * 7 * s * ph;
            const dy = -h * 0.92 - Math.sin(ph * Math.PI) * 18 * s;
            ctx.fillStyle = isLava ? '#ff8828' : '#7ae4ff';
            ctx.beginPath(); ctx.arc(dx, dy, (3.2 * (1 - ph * 0.5)) * s, 0, Math.PI * 2); ctx.fill();
          }
        }
      });
    }

    // 3. PROPELLER -> Hand-Illustrated Red-White Wind Turbine!
    if (lv('propeller') > 0) {
      this._atSurface(ctx, cx, cy, R - 5 * s, 'propeller', () => {
        const L = lv('propeller');
        const dmg = state.status.propeller === 'damaged';
        const h = (38 + L * 10) * s;
        ctx.save();
        if (dmg) ctx.rotate(0.45);
        else ctx.rotate(Math.sin(this.time * (L >= 4 ? 14 : 6)) * 0.04);
        this._drawSpr(ctx, 'windmill', h, 4 * s, false);
        // High-speed translucent wind whirl ring at Lv.4+
        if (!dmg && L >= 4) {
          ctx.strokeStyle = state.flags.fireTornado ? 'rgba(255, 140, 48, 0.55)' : 'rgba(130, 232, 255, 0.52)';
          ctx.lineWidth = 3 * s;
          ctx.setLineDash([12 * s, 8 * s]);
          ctx.lineDashOffset = -this.time * 48 * s;
          ctx.beginPath(); ctx.arc(0, -h * 0.66, h * 0.42, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      });
    }

    // 4. TORNADO -> Hand-Illustrated Swirling Cartoon Cyclone!
    if (lv('tornado') > 0) {
      this._atSurface(ctx, cx, cy, R - 4 * s, 'tornado', () => {
        const L = lv('tornado');
        const h = (40 + L * 11) * s;
        const wob = Math.sin(this.time * 9) * 3.5 * s;
        ctx.save();
        ctx.translate(wob, 0);
        if (state.flags.fireTornado) {
          const fg = ctx.createRadialGradient(0, -h * 0.5, 4 * s, 0, -h * 0.5, h * 0.68);
          fg.addColorStop(0, 'rgba(255, 152, 36, 0.65)');
          fg.addColorStop(1, 'rgba(255, 72, 16, 0)');
          ctx.fillStyle = fg;
          ctx.beginPath(); ctx.arc(0, -h * 0.5, h * 0.68, 0, Math.PI * 2); ctx.fill();
        }
        this._drawSpr(ctx, 'tornado', h, 4 * s, false);
        ctx.restore();
      });
    }

    // 5. GEAR -> Hand-Illustrated Actively Rotating Golden Clockwork Cogwheel!
    if (lv('gear') > 0) {
      this._atSurface(ctx, cx, cy, R + 8 * s, 'gear', () => {
        const L = lv('gear');
        const size = (36 + L * 9) * s;
        const spin = this.time * (L >= 4 ? 2.4 : 1.0);
        ctx.save();
        ctx.translate(0, -size * 0.35);
        ctx.rotate(spin);
        this._drawSpr(ctx, 'gear', size, 0, true);
        ctx.restore();
      });
    }

    // 6. PLATE -> Hand-Illustrated Scanning Parabolic Satellite Dish!
    if (lv('plate') > 0) {
      this._atSurface(ctx, cx, cy, R - 5 * s, 'plate', () => {
        const L = lv('plate');
        const h = (38 + L * 10) * s;
        const scan = Math.sin(this.time * 2.2) * 0.14;
        ctx.save();
        ctx.rotate(scan);
        this._drawSpr(ctx, 'dish', h, 4 * s, false);
        // Live radar transmission waves at Lv.2+
        if (L >= 2) {
          for (let i = 0; i < 2; i++) {
            const ph = (this.time * 1.6 + i * 0.5) % 1;
            ctx.strokeStyle = `rgba(92, 236, 255, ${(0.85 * (1 - ph)).toFixed(2)})`;
            ctx.lineWidth = 2.4 * s;
            ctx.beginPath();
            ctx.arc(4 * s, -h * 0.85, (8 + ph * 24) * s, -Math.PI * 0.78, -Math.PI * 0.22);
            ctx.stroke();
          }
        }
        ctx.restore();
      });
    }

    // 7. SCREW -> Hand-Illustrated South Pole Mechanical Rocket Screw Thruster!
    if (lv('screw') > 0) {
      this._atSurface(ctx, cx, cy, R - 4 * s, 'screw', () => {
        const L = lv('screw');
        const h = (38 + L * 10) * s;
        // Live glowing thruster jet when active at Lv.2+
        if (L >= 2) {
          const fl = (16 + L * 7 + Math.sin(this.time * 24) * 5) * s;
          ctx.fillStyle = state.flags.planetSliced ? 'rgba(255, 118, 28, 0.82)' : 'rgba(84, 234, 255, 0.78)';
          ctx.beginPath();
          ctx.moveTo(-12 * s, -h * 0.75);
          ctx.lineTo(12 * s, -h * 0.75);
          ctx.lineTo(0, -h * 0.75 - fl);
          ctx.closePath(); ctx.fill();
        }
        this._drawSpr(ctx, 'screw', h, 4 * s, false);
      });
    }
  }

  _drawFrontStructures(ctx, cx, cy, R, s, state) {
    const lv = (id) => state.levels[id] || 0;

    // 1. HILL -> Hand-Illustrated Snow-Capped Waterfall Mountain / Erupting Volcano!
    if (lv('hill') > 0) {
      this._atSurface(ctx, cx, cy, R - 8 * s, 'hill', () => {
        const L = lv('hill');
        const h = (44 + L * 12) * s;
        if (state.flags.volcanoMode) {
          this._drawSpr(ctx, 'volcano', h * 1.05, 6 * s, false);
          // Rising volcanic ember sparks from crater
          for (let i = 0; i < 3; i++) {
            const ph = (this.time * 1.9 + i * 0.33) % 1;
            ctx.fillStyle = `rgba(255, 168, 48, ${(1 - ph).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc((Math.sin(this.time * 4 + i * 2) * 8) * s, -h * 0.9 - ph * 22 * s, (3.2 * (1 - ph * 0.4)) * s, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          this._drawSpr(ctx, 'mountain_max', h, 6 * s, false);
        }
      });
    }

    // 2. EGG -> Cute Egg / Baby Chick -> Hand-Illustrated Storybook Village / Radiant Fire-Phoenix!
    if (lv('egg') > 0) {
      this._atSurface(ctx, cx, cy, R - 6 * s, 'egg', () => {
        const L = lv('egg');
        if (state.flags.phoenixMode) {
          const hover = Math.sin(this.time * 3.8) * 7 * s;
          const flap = 1 + Math.sin(this.time * 10) * 0.06;
          ctx.save();
          ctx.translate(0, -18 * s + hover);
          ctx.scale(flap, 2 - flap);
          // Golden flame aura behind Phoenix
          const pg = ctx.createRadialGradient(0, -40 * s, 6 * s, 0, -40 * s, 52 * s);
          pg.addColorStop(0, 'rgba(255, 192, 48, 0.55)');
          pg.addColorStop(1, 'rgba(255, 96, 20, 0)');
          ctx.fillStyle = pg;
          ctx.beginPath(); ctx.arc(0, -40 * s, 52 * s, 0, Math.PI * 2); ctx.fill();
          this._drawSpr(ctx, 'phoenix', 86 * s, 0, false);
          ctx.restore();
        } else if (L === 1) {
          const sh = state.status.egg === 'chilly' ? Math.sin(this.time * 32) * 2.5 * s : 0;
          ctx.fillStyle = '#fff5dc'; ctx.strokeStyle = '#5c3c1e'; ctx.lineWidth = 2.6 * s;
          ctx.beginPath(); ctx.ellipse(sh, -15 * s, 12 * s, 15 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e0b878';
          ctx.beginPath(); ctx.arc(sh - 4 * s, -18 * s, 2.5 * s, 0, Math.PI * 2); ctx.arc(sh + 4 * s, -11 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
        } else if (L === 2) {
          const hop = Math.abs(Math.sin(this.time * 8)) * 5 * s;
          ctx.fillStyle = '#ffe048'; ctx.strokeStyle = '#5c3810'; ctx.lineWidth = 2.4 * s;
          ctx.beginPath(); ctx.arc(0, -13 * s - hop, 11 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#181410'; ctx.beginPath(); ctx.arc(4 * s, -15 * s - hop, 1.8 * s, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ff7e18'; ctx.beginPath(); ctx.moveTo(10 * s, -14 * s - hop); ctx.lineTo(16 * s, -11 * s - hop); ctx.lineTo(10 * s, -9 * s - hop); ctx.closePath(); ctx.fill();
        } else {
          const h = (44 + L * 9) * s;
          this._drawSpr(ctx, 'village', h, 6 * s, false);
        }
      });
    }

    // 3. CUBE -> Hand-Illustrated Chunky Silver Robot -> Golden Star-Guardian Superhero Mecha!
    if (lv('cube') > 0 && !state.flags.trainMode) {
      this._atSurface(ctx, cx, cy, R - 6 * s, 'cube', () => {
        const L = lv('cube');
        const gold = state.flags.mechaCombined;
        const bob = Math.sin(this.time * 4.5) * 3 * s;
        ctx.save();
        ctx.translate(0, bob);
        if (gold) {
          const aura = ctx.createRadialGradient(0, -52 * s, 8 * s, 0, -52 * s, 60 * s);
          aura.addColorStop(0, 'rgba(255, 232, 92, 0.58)');
          aura.addColorStop(1, 'rgba(255, 210, 48, 0)');
          ctx.fillStyle = aura;
          ctx.beginPath(); ctx.arc(0, -52 * s, 60 * s, 0, Math.PI * 2); ctx.fill();
          this._drawSpr(ctx, 'mecha_gold', 98 * s, 5 * s, false);
        } else {
          const h = (38 + L * 10) * s;
          this._drawSpr(ctx, 'robot_silver', h, 5 * s, false);
        }
        ctx.restore();
      });
    }

    // 4. SCREEN -> Hand-Illustrated Retro Star TV Monitor & Holographic Beam!
    if (lv('screen') > 0) {
      this._atSurface(ctx, cx, cy, R - 5 * s, 'screen', () => {
        const L = lv('screen');
        const h = (36 + L * 9) * s;
        const nopow = state.status.screen === 'nopower';
        if (!nopow && L >= 4) {
          ctx.save();
          ctx.fillStyle = state.flags.planetSliced ? 'rgba(255, 148, 48, 0.28)' : 'rgba(96, 238, 255, 0.30)';
          ctx.beginPath();
          ctx.moveTo(-16 * s, -h * 0.72);
          ctx.lineTo(16 * s, -h * 0.72);
          ctx.lineTo(36 * s, -h * 1.45);
          ctx.lineTo(-36 * s, -h * 1.45);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        ctx.save();
        if (nopow) ctx.filter = 'grayscale(0.85) brightness(0.75)';
        this._drawSpr(ctx, 'tv_dome', h, 4 * s, false);
        ctx.restore();
      });
    }
  }

  _drawMascotsAndTrain(ctx, cx, cy, R, s, state) {
    // 1. Hand-Illustrated Classic White EYEZMAZE "Onky" Mascots Marching Around the Globe!
    const eggLv = state.levels.egg;
    if (eggLv >= 2 && !state.flags.phoenixMode) {
      const count = Math.min(5, eggLv);
      const celebrate = state.flags.ending === 'normal_max';
      for (let i = 0; i < count; i++) {
        const c = this.colonists[i];
        const hop = celebrate ? Math.abs(Math.sin(this.time * 9 + i)) * 9 * s : Math.abs(Math.sin(c.phase)) * 3 * s;
        ctx.save();
        ctx.translate(cx + Math.cos(c.angle) * (R - 2 * s + hop), cy + Math.sin(c.angle) * (R - 2 * s + hop));
        ctx.rotate(c.angle + Math.PI * 0.5);
        if (c.speed < 0) ctx.scale(-1, 1);
        this._drawSpr(ctx, 'mascot', (celebrate ? 34 : 28) * s, 2 * s, false);
        ctx.restore();
      }
    }

    // 2. Hand-Illustrated Vintage Red-and-Gold Steam Locomotive Chugging Around the 360° Railroad!
    if (state.flags.trainMode) {
      const trAng = state.flags.railroadMode ? (this.time * 0.68) : (-Math.PI * 0.72);
      const trR = R + 6 * s;

      // Trailing cheerful passenger coaches behind the hand-illustrated Steam Engine!
      if (state.flags.railroadMode) {
        for (let ci = 2; ci >= 1; ci--) {
          const a = trAng - ci * 0.30;
          ctx.save();
          ctx.translate(cx + Math.cos(a) * trR, cy + Math.sin(a) * trR);
          ctx.rotate(a + Math.PI * 0.5);
          ctx.fillStyle = ci === 1 ? '#f0a830' : '#4aa8d8';
          ctx.strokeStyle = '#361f10'; ctx.lineWidth = 2.4 * s;
          ctx.beginPath(); ctx.roundRect(-14 * s, -22 * s, 28 * s, 17 * s, 4 * s); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff8c8';
          ctx.fillRect(-9 * s, -18 * s, 6 * s, 6 * s);
          ctx.fillRect(3 * s, -18 * s, 6 * s, 6 * s);
          ctx.fillStyle = '#3a3430';
          ctx.beginPath(); ctx.arc(-7 * s, -3 * s, 4 * s, 0, Math.PI * 2); ctx.arc(7 * s, -3 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }

      // Lead Hand-Illustrated Steam Engine (`spr_train.png`) + Live Puffing Steam Clouds!
      ctx.save();
      ctx.translate(cx + Math.cos(trAng) * trR, cy + Math.sin(trAng) * trR);
      ctx.rotate(trAng + Math.PI * 0.5);
      for (let sp = 0; sp < 2; sp++) {
        const ph = (this.time * 2.4 + sp * 0.5) % 1;
        ctx.fillStyle = `rgba(255, 255, 255, ${(0.82 * (1 - ph)).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc((10 - ph * 20) * s, (-42 - ph * 18) * s, (4 + ph * 6) * s, 0, Math.PI * 2);
        ctx.fill();
      }
      this._drawSpr(ctx, 'train', 52 * s, 4 * s, false);
      ctx.restore();
    }
  }

  _drawFxOverlay(ctx, s) {
    for (const a of this.arcs) {
      const p1 = this.getAnchorPos(a.fromId, 28 * s);
      const p2 = this.getAnchorPos(a.toId, 28 * s);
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

    for (const pt of this.particles) {
      const r = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = r;
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r * (0.4 + r * 0.6), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = `900 ${Math.round(15 * s)}px "Noto Sans TC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4 * s;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(20, 18, 28, 0.92)';
    for (const pop of this.popups) {
      const pos = this.getAnchorPos(pop.panelId, (42 + pop.rise) * s);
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
