// GROW PLANET (成長星球 · Ver.3 DX) — 30-Sprite EYEZMAZE Cinematic 60fps Renderer
// Supports 5 Full Planet Themes & Endings (Green/Normal, Volcano/Magma, Ocean/Atlantis, Aurora/Ice, Cyber/Mech)
// Plus Rich EYEZMAZE Performances: Panel Fly-In Parabolic Arcs, Transformation Shockwaves, UFO Fusion Beams,
// Ballistic Comet Launches, Flowing Aurora Ribbons, Rising Ocean Bubbles, Underwater Sunbeams, Snowfall & Lasers!

import { PANELS, PANEL_MAP } from './data.js?v=gp5';

export const PANEL_ANGLES = {
  ladder:    -Math.PI * 0.50,
  hill:      -Math.PI * 0.22,
  egg:        Math.PI * 0.04,
  pipe:       Math.PI * 0.22,
  plate:      Math.PI * 0.36,
  screw:      Math.PI * 0.50,
  screen:     Math.PI * 0.65,
  gear:       Math.PI * 0.80,
  tornado:    Math.PI * 0.96,
  propeller: -Math.PI * 0.88,
  cube:      -Math.PI * 0.72,
  ball:      -Math.PI * 0.60,
};

const SPRITE_KEYS = {
  planet_green:  './assets/sprites/spr_planet_green.png?v=gp5',
  planet_sliced: './assets/sprites/spr_planet_sliced.png?v=gp5',
  planet_ocean:  './assets/sprites/spr_planet_ocean.png?v=gp5',
  planet_ice:    './assets/sprites/spr_planet_ice.png?v=gp5',
  planet_cyber:  './assets/sprites/spr_planet_cyber.png?v=gp5',
  sun:           './assets/sprites/spr_sun.png?v=gp5',
  ufo:           './assets/sprites/spr_ufo.png?v=gp5',
  mecha_gold:    './assets/sprites/spr_mecha_gold.png?v=gp5',
  mountain_max:  './assets/sprites/spr_mountain_max.png?v=gp5',
  village:       './assets/sprites/spr_village.png?v=gp5',
  mascot:        './assets/sprites/spr_mascot.png?v=gp5',
  robot_silver:  './assets/sprites/spr_robot_silver.png?v=gp5',
  dish:          './assets/sprites/spr_dish.png?v=gp5',
  train:         './assets/sprites/spr_train.png?v=gp5',
  phoenix:       './assets/sprites/spr_phoenix.png?v=gp5',
  volcano:       './assets/sprites/spr_volcano.png?v=gp5',
  comet_sun:     './assets/sprites/spr_comet_sun.png?v=gp5',
  windmill:      './assets/sprites/spr_windmill.png?v=gp5',
  tv_dome:       './assets/sprites/spr_tv_dome.png?v=gp5',
  gear:          './assets/sprites/spr_gear.png?v=gp5',
  tornado:       './assets/sprites/spr_tornado.png?v=gp5',
  pipe:          './assets/sprites/spr_pipe.png?v=gp5',
  screw:         './assets/sprites/spr_screw.png?v=gp5',
  whale:         './assets/sprites/spr_whale.png?v=gp5',
  submarine:     './assets/sprites/spr_submarine.png?v=gp5',
  atlantis:      './assets/sprites/spr_atlantis.png?v=gp5',
  ice_castle:    './assets/sprites/spr_ice_castle.png?v=gp5',
  ice_sleigh:    './assets/sprites/spr_ice_sleigh.png?v=gp5',
  starship:      './assets/sprites/spr_starship.png?v=gp5',
  biodome:       './assets/sprites/spr_biodome.png?v=gp5',
};

export class GrowPlanetRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d');
    this.W = 1200;
    this.H = 900;
    this.time = 0;
    this.shake = 0;
    this.screenFlash = { alpha: 0, color: '#ffffff' };
    this.themeBlend = { volcano: 0, ocean: 0, ice: 0, cyber: 0 };

    // Expressive EYEZMAZE Cinematic FX queues!
    this.popAnim = {};
    this.popups = [];
    this.arcs = [];
    this.beams = [];        // Thick fusion / transformation energy beams!
    this.shockwaves = [];   // Expanding planet transformation shockwave rings!
    this.flyingIcons = [];  // Panel icon flying from side tray onto the planet!
    this.ballistics = [];   // Dramatic comet ballistic launch arc!
    this.particles = [];

    this.colonists = Array.from({ length: 6 }, (_, i) => ({
      angle: i * 1.05,
      speed: (i % 2 === 0 ? 1 : -1) * (0.20 + i * 0.035),
      phase: i * 1.7,
    }));
    this.ambientDrops = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 0.293) % 1,
      y: (i * 0.617) % 1,
      size: 0.6 + (i % 4) * 0.35,
      speed: 0.05 + (i % 5) * 0.018,
      phase: i * 1.3,
    }));

    this.sprites = {};
    this.panelIcons = {};
    this._preloadSprites();
    this.resize();
  }

  _preloadSprites() {
    for (const [k, url] of Object.entries(SPRITE_KEYS)) {
      const img = new Image();
      img.src = url;
      this.sprites[k] = img;
    }
    for (const p of PANELS) {
      const img = new Image();
      img.src = `${p.icon}?v=gp5`;
      this.panelIcons[p.id] = img;
    }
  }

  _img(key) {
    const im = this.sprites[key];
    return im && im.complete && im.naturalWidth > 0 ? im : null;
  }

  _drawSpr(ctx, key, h, yOff = 0, centered = false) {
    const im = this._img(key);
    if (!im) return false;
    const aspect = im.naturalWidth / im.naturalHeight;
    const dh = h;
    const dw = dh * aspect;
    if (centered) ctx.drawImage(im, -dw * 0.5, yOff - dh * 0.5, dw, dh);
    else ctx.drawImage(im, -dw * 0.5, yOff - dh, dw, dh);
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
    this.themeBlend = { volcano: 0, ocean: 0, ice: 0, cyber: 0 };
    this.shake = 0;
    this.screenFlash = { alpha: 0, color: '#ffffff' };
    this.popAnim = {};
    this.popups = [];
    this.arcs = [];
    this.beams = [];
    this.shockwaves = [];
    this.flyingIcons = [];
    this.ballistics = [];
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

  triggerPanelFlyIn(panelId) {
    const p = PANEL_MAP[panelId];
    if (!p) return;
    const idx = PANELS.filter((x) => x.side === p.side).findIndex((x) => x.id === panelId);
    const startX = p.side === 'left' ? 30 : this.W - 30;
    const startY = this.H * (0.14 + idx * 0.14);
    this.flyingIcons.push({ panelId, sx: startX, sy: startY, t: 0, dur: 0.36 });
  }

  triggerEventFx(evt) {
    const { cx, cy, R, s } = this.getPlanetGeom();
    if (evt.target && PANEL_MAP[evt.target]) {
      this.popAnim[evt.target] = { t: 0, dur: 0.58 };
      const pos = this.getAnchorPos(evt.target, 38 * s);
      const col = evt.type === 'max' ? '#ffe048'
        : (evt.type === 'mishap' ? '#ff6454'
          : (evt.type === 'beam' || evt.type === 'launch' ? '#fff078'
            : (evt.type === 'combo' || evt.type === 'transform' ? '#5ef2ff' : '#ffffff')));
      const tag = evt.type === 'max' ? '★ Lv.MAX! ★'
        : (evt.type === 'levelup' ? 'Lv.UP!'
          : (evt.type === 'mishap' ? '× 哎呀!'
            : (evt.type === 'beam' ? '★ 合體共振! ★'
              : (evt.type === 'launch' ? '★ 彗星昇空! ★'
                : (evt.type === 'transform' ? '★ 星球劇變! ★'
                  : (evt.type === 'combo' ? '✦ 連鎖進化!' : `＋${PANEL_MAP[evt.target].zh}`))))));
      const priority = evt.type === 'max' || evt.type === 'transform' || evt.type === 'beam' || evt.type === 'launch'
        ? 4 : (evt.type === 'mishap' ? 3 : (evt.type === 'combo' ? 2 : 1));
      const prev = this.popups.find((p) => p.panelId === evt.target);
      if (!prev || priority >= prev.priority) {
        this.popups = this.popups.filter((p) => p.panelId !== evt.target);
        this.popups.push({ panelId: evt.target, rise: 0, text: tag, color: col, life: 1.05, maxLife: 1.05, priority });
      }
      this._spawnBurst(pos.x, pos.y, col, evt.type === 'max' ? 18 : 10, s);
      if (evt.type === 'place') {
        this.shockwaves.push({ x: pos.x, y: pos.y, r: 8 * s, maxR: 52 * s, color: '#ffffff', life: 0.4, maxLife: 0.4 });
      }
      if (evt.from && PANEL_MAP[evt.from]) {
        if (evt.type === 'beam') {
          this.beams.push({ fromId: evt.from, toId: evt.target, color: '#ffe868', life: 1.15, maxLife: 1.15 });
          this.screenFlash = { alpha: 0.42, color: '#fff8c8' };
          this.shake = 10 * s;
        } else if (evt.type === 'launch') {
          this.ballistics.push({ fromId: evt.from, t: 0, dur: 0.72 });
          this.shake = 12 * s;
        } else {
          this.arcs.push({ fromId: evt.from, toId: evt.target, color: col, life: 0.85, maxLife: 0.85 });
        }
      }
    }

    if (evt.type === 'slice' || evt.type === 'transform') {
      this.shake = 18 * s;
      const thCol = evt.theme === 'ocean' ? '#3cd8ff'
        : (evt.theme === 'ice' ? '#a8f4ff'
          : (evt.theme === 'cyber' ? '#48ffea' : '#ff7828'));
      this.screenFlash = { alpha: 0.52, color: thCol };
      this.shockwaves.push({ x: cx, y: cy, r: R * 0.35, maxR: R * 2.5, color: thCol, life: 0.85, maxLife: 0.85 });
      this.shockwaves.push({ x: cx, y: cy, r: R * 0.15, maxR: R * 1.9, color: '#ffffff', life: 0.65, maxLife: 0.65 });
      this._spawnBurst(cx, cy, thCol, 38, s);
      this._spawnBurst(cx, cy, '#ffffff', 20, s);
    }

    if (evt.type === 'ending') {
      this.shake = 10 * s;
      this.screenFlash = { alpha: 0.38, color: '#fffce0' };
      this.shockwaves.push({ x: cx, y: cy, r: R * 0.6, maxR: R * 2.6, color: '#ffe458', life: 0.9, maxLife: 0.9 });
      for (let i = 0; i < 7; i++) this._spawnFirework();
    }
  }

  _spawnBurst(x, y, color, count, s = 1) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 180) this.particles.shift();
      const a = Math.random() * Math.PI * 2;
      const sp = (45 + Math.random() * 145) * s;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 18 * s,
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
    if (this.screenFlash.alpha > 0) this.screenFlash.alpha = Math.max(0, this.screenFlash.alpha - vfxDt * 1.4);

    // Smoothly transition between all 5 planet globe themes!
    for (const k of ['volcano', 'ocean', 'ice', 'cyber']) {
      const tgt = state.flags.theme === k ? 1 : 0;
      this.themeBlend[k] += (tgt - this.themeBlend[k]) * Math.min(1, vfxDt * 4.2);
    }

    for (const k of Object.keys(this.popAnim)) {
      this.popAnim[k].t += vfxDt;
      if (this.popAnim[k].t >= this.popAnim[k].dur) delete this.popAnim[k];
    }
    for (const p of this.popups) { p.life -= vfxDt; p.rise += vfxDt * 24; }
    this.popups = this.popups.filter((p) => p.life > 0);
    for (const a of this.arcs) a.life -= vfxDt;
    this.arcs = this.arcs.filter((a) => a.life > 0);
    for (const b of this.beams) b.life -= vfxDt;
    this.beams = this.beams.filter((b) => b.life > 0);
    for (const sw of this.shockwaves) sw.life -= vfxDt;
    this.shockwaves = this.shockwaves.filter((sw) => sw.life > 0);
    for (const fl of this.flyingIcons) fl.t += vfxDt;
    this.flyingIcons = this.flyingIcons.filter((fl) => fl.t < fl.dur);
    for (const bl of this.ballistics) bl.t += vfxDt;
    this.ballistics = this.ballistics.filter((bl) => bl.t < bl.dur);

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

    // Celebratory ending fireworks across ALL 5 endings!
    const end = state.flags.ending;
    if (end && end !== 'good' && end !== 'partial' && Math.random() < dt * 2.1) {
      this._spawnFirework();
    }
  }

  _popScale(id) {
    const p = this.popAnim[id];
    if (!p) return 1;
    const x = p.t / p.dur;
    return 1 + Math.sin(x * Math.PI * 2.5) * 0.25 * (1 - x);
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

    // 1. Dynamic 5-Theme Sky & Atmospheric Performances (Aurora / Underwater Rays / Cyber Lasers / Volcano Embers!)
    this._drawSky(ctx, W, H, cx, cy, R, s, state);

    // 2. Back Orbital Elements (Rainbow, Orbital Ring, Sun / Comet / Ice Moon!)
    this._drawBackOrbit(ctx, cx, cy, R, s, state);

    // 3. Back-mounted radial structures
    this._drawBackStructures(ctx, cx, cy, R, s, state);

    // 4. Hand-Illustrated 5-Theme Spherical Planet Globe!
    this._drawPlanetSphere(ctx, cx, cy, R, s, state);

    // 5. Front-mounted hand-illustrated structures & Orbiting Vehicles/Guardians (Onky / Train / Whale & Sub / Sleigh / Starship!)
    this._drawFrontStructures(ctx, cx, cy, R, s, state);
    this._drawOrbitingGuardians(ctx, cx, cy, R, s, state);

    // 6. Cinematic Overlays (Fly-In Icons, Ballistic Comet, Fusion Beams, Shockwaves, Particles, Popups & Flash!)
    this._drawFxOverlay(ctx, s);

    ctx.restore();
  }

  _drawSky(ctx, W, H, cx, cy, R, s, state) {
    const th = state.flags.theme;
    const isMax = state.flags.ending === 'normal_max';

    const sky = ctx.createLinearGradient(0, 0, 0, H);
    if (th === 'volcano') {
      sky.addColorStop(0, '#1e102a');
      sky.addColorStop(0.52, '#5a1e2e');
      sky.addColorStop(1, '#a83c20');
    } else if (th === 'ocean') {
      sky.addColorStop(0, '#093462');
      sky.addColorStop(0.5, '#1674a8');
      sky.addColorStop(1, '#5cd6e8');
    } else if (th === 'ice') {
      sky.addColorStop(0, '#0c1638');
      sky.addColorStop(0.52, '#1c3a6e');
      sky.addColorStop(1, '#78c4e8');
    } else if (th === 'cyber') {
      sky.addColorStop(0, '#0a0e24');
      sky.addColorStop(0.52, '#14264c');
      sky.addColorStop(1, '#1a4a6e');
    } else if (state.flags.volcanoMode) {
      sky.addColorStop(0, '#3a4a6e');
      sky.addColorStop(0.6, '#b86858');
      sky.addColorStop(1, '#f4b078');
    } else if (isMax) {
      sky.addColorStop(0, '#225298');
      sky.addColorStop(0.48, '#66b2ea');
      sky.addColorStop(1, '#e6f8ff');
    } else {
      sky.addColorStop(0, '#78c2ee');
      sky.addColorStop(0.55, '#c2e8fc');
      sky.addColorStop(1, '#f4fbff');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // THEME-SPECIFIC CINEMATIC BACKGROUND PERFORMANCES!!
    // A. 🌊 OCEAN: Volumetric Underwater God Rays & Rising Translucent Bubbles!
    if (th === 'ocean') {
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const rx = W * (0.12 + i * 0.20) + Math.sin(this.time * 0.7 + i) * 24 * s;
        const grad = ctx.createLinearGradient(rx, 0, rx + 70 * s, H * 0.85);
        grad.addColorStop(0, 'rgba(175, 250, 255, 0.22)');
        grad.addColorStop(1, 'rgba(175, 250, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx - 22 * s, 0); ctx.lineTo(rx + 28 * s, 0);
        ctx.lineTo(rx + 125 * s, H); ctx.lineTo(rx + 22 * s, H);
        ctx.closePath(); ctx.fill();
      }
      for (const b of this.ambientDrops) {
        const by = H - (((b.y + this.time * b.speed) % 1) * (H + 40));
        const bx = b.x * W + Math.sin(this.time * 2.2 + b.phase) * 14 * s;
        const br = (4 + b.size * 5) * s;
        ctx.strokeStyle = 'rgba(210, 252, 255, 0.55)';
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.beginPath(); ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.25, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // B. ❄️ ICE: Flowing Multi-Color Aurora Borealis Ribbons & Drifting Snowflakes!
    if (th === 'ice') {
      ctx.save();
      const auroraColors = ['rgba(68, 255, 198, 0.26)', 'rgba(104, 196, 255, 0.22)', 'rgba(196, 128, 255, 0.20)'];
      auroraColors.forEach((col, band) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(0, H * (0.14 + band * 0.08));
        for (let x = 0; x <= W; x += 48) {
          const wave = Math.sin(x * 0.0055 + this.time * (0.9 + band * 0.3) + band * 1.4) * 34 * s;
          ctx.lineTo(x, H * (0.16 + band * 0.07) + wave);
        }
        ctx.lineTo(W, H * (0.38 + band * 0.08));
        ctx.lineTo(0, H * (0.38 + band * 0.08));
        ctx.closePath();
        ctx.fill();
      });
      ctx.fillStyle = 'rgba(240, 250, 255, 0.85)';
      for (const sf of this.ambientDrops) {
        const sy = ((sf.y + this.time * sf.speed * 1.15) % 1) * H;
        const sx = sf.x * W + Math.sin(this.time * 1.8 + sf.phase) * 20 * s;
        ctx.beginPath(); ctx.arc(sx, sy, (2.2 + sf.size * 2.4) * s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // C. 🤖 CYBER: Holographic Grid & Sweeping Cyan/Magenta Neon Lasers!
    if (th === 'cyber') {
      ctx.save();
      ctx.strokeStyle = 'rgba(64, 240, 255, 0.12)';
      ctx.lineWidth = 1.2 * s;
      const step = 54 * s;
      for (let gx = (this.time * 14) % step; gx < W; gx += step) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (let gy = (this.time * 10) % step; gy < H; gy += step) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }
      // Sweeping holographic scan lasers radiating behind the Cyber Globe
      for (let i = 0; i < 4; i++) {
        const ang = this.time * (0.5 + i * 0.15) * (i % 2 === 0 ? 1 : -1) + i * 1.57;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(64, 244, 255, 0.25)' : 'rgba(255, 96, 224, 0.22)';
        ctx.lineWidth = 3 * s;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * W, cy + Math.sin(ang) * W);
        ctx.stroke();
      }
      ctx.restore();
    }

    // D. 🌋 VOLCANO: Rising Glowing Lava Embers!
    if (th === 'volcano') {
      ctx.save();
      for (const em of this.ambientDrops) {
        const ey = H - (((em.y + this.time * em.speed * 1.4) % 1) * H);
        const ex = em.x * W + Math.sin(this.time * 2.6 + em.phase) * 18 * s;
        ctx.fillStyle = 'rgba(255, 168, 56, 0.72)';
        ctx.beginPath(); ctx.arc(ex, ey, (1.8 + em.size * 2.0) * s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Soft atmosphere halo behind planet
    const aura = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 2.25);
    const auraCol = th === 'volcano' ? 'rgba(255, 118, 36, 0.38)'
      : (th === 'ocean' ? 'rgba(72, 232, 255, 0.36)'
        : (th === 'ice' ? 'rgba(156, 240, 255, 0.38)'
          : (th === 'cyber' ? 'rgba(64, 244, 255, 0.34)'
            : (isMax ? 'rgba(255, 248, 192, 0.48)' : 'rgba(255, 255, 255, 0.42)'))));
    aura.addColorStop(0, auraCol);
    aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, W, H);

    // Twinkling stars in space/night themes
    if (th !== 'green' || isMax || state.levels.ladder >= 5) {
      for (let i = 0; i < 38; i++) {
        const sx = ((i * 197.3 + 43) % 1000) / 1000 * W;
        const sy = ((i * 113.7 + 29) % 1000) / 1000 * H * 0.72;
        const tw = 0.4 + 0.6 * Math.sin(this.time * 3.1 + i * 1.3);
        ctx.fillStyle = `rgba(255, 252, 224, ${(tw * 0.85).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(sx, sy, (1.4 + (i % 3) * 0.9) * s, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Soft pastel clouds on peaceful green sky
    if (th === 'green') {
      ctx.fillStyle = state.flags.volcanoMode ? 'rgba(255, 212, 180, 0.42)' : 'rgba(255, 255, 255, 0.72)';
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
    const th = state.flags.theme;

    // 1. Radiant Rainbow Arc on Peaceful / Ocean worlds!
    if ((state.flags.waterFlowing && state.levels.ball >= 3 && th === 'green') || th === 'ocean') {
      const rbColors = ['#ff5964', '#ff9f1c', '#ffe66d', '#4ce07a', '#3cc6f4', '#8e6cff'];
      ctx.save();
      ctx.globalAlpha = state.flags.ending ? 0.68 : 0.42;
      rbColors.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 4.5 * s;
        ctx.beginPath();
        ctx.arc(cx, cy + R * 0.08, R * 1.66 - i * 4.6 * s, -Math.PI * 0.88, -Math.PI * 0.12);
        ctx.stroke();
      });
      ctx.restore();
    }

    // 2. Orbital Ring / Crystal Ice Ring / Cyber Telemetry Halo!
    if (state.levels.gear >= 3 || th !== 'green') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.22);
      ctx.strokeStyle = th === 'volcano' ? 'rgba(255, 160, 56, 0.58)'
        : (th === 'ocean' ? 'rgba(116, 244, 255, 0.52)'
          : (th === 'ice' ? 'rgba(196, 242, 255, 0.62)'
            : (th === 'cyber' ? 'rgba(64, 248, 255, 0.72)' : 'rgba(255, 232, 130, 0.52)')));
      ctx.lineWidth = (th === 'cyber' ? 4.2 : 3.2) * s;
      if (th === 'cyber') {
        ctx.setLineDash([16 * s, 8 * s]);
        ctx.lineDashOffset = -this.time * 40 * s;
      }
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 1.84, R * 0.48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 3. Orbiting Smiling Sun / Volcanic Comet Sun / Glowing Aurora Ice Moon!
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
      const glow = ctx.createRadialGradient(0, 0, size * 0.15, 0, 0, size * 0.85);
      if (th === 'ice') {
        glow.addColorStop(0, 'rgba(190, 242, 255, 0.78)');
        glow.addColorStop(1, 'rgba(120, 210, 255, 0)');
      } else {
        glow.addColorStop(0, state.flags.cometLaunched ? 'rgba(255, 128, 28, 0.65)' : 'rgba(255, 236, 110, 0.6)');
        glow.addColorStop(1, 'rgba(255, 190, 40, 0)');
      }
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, 0, size * 0.85, 0, Math.PI * 2); ctx.fill();

      if (state.flags.cometLaunched) {
        const pulse = 1 + Math.sin(this.time * 6) * 0.05;
        ctx.scale(pulse, pulse);
        this._drawSpr(ctx, 'comet_sun', size * 1.38, 0, true);
      } else if (th === 'ice') {
        // Luminous Aurora Ice Moon!
        ctx.fillStyle = '#eaf8ff'; ctx.strokeStyle = '#5c9cc8'; ctx.lineWidth = 3 * s;
        ctx.beginPath(); ctx.arc(0, 0, size * 0.42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(168, 224, 252, 0.65)';
        ctx.beginPath(); ctx.arc(-size * 0.12, -size * 0.08, size * 0.09, 0, Math.PI * 2); ctx.arc(size * 0.13, size * 0.11, size * 0.07, 0, Math.PI * 2); ctx.fill();
      } else {
        const pulse = 1 + Math.sin(this.time * 3.5) * 0.04;
        ctx.scale(pulse, pulse);
        this._drawSpr(ctx, 'sun', size * 1.18, 0, true);
      }
      ctx.restore();
    }
  }

  _drawPlanetSphere(ctx, cx, cy, R, s, state) {
    const th = state.flags.theme;
    const water = state.flags.waterFlowing;

    ctx.save();
    ctx.translate(cx, cy);

    // Floating drop shadow
    ctx.fillStyle = 'rgba(12, 22, 38, 0.18)';
    ctx.beginPath(); ctx.ellipse(0, R * 1.14, R * 0.66, R * 0.11, 0, 0, Math.PI * 2); ctx.fill();

    const diam = R * 2.06;
    const greenImg = this._img('planet_green');
    const altTotal = Math.min(1, this.themeBlend.volcano + this.themeBlend.ocean + this.themeBlend.ice + this.themeBlend.cyber);

    // Base lush green globe fading smoothly out when transforming into any of the 4 secret themes!
    if (altTotal < 0.99 && greenImg) {
      ctx.save();
      ctx.globalAlpha = 1 - altTotal;
      ctx.drawImage(greenImg, -diam * 0.5, -diam * 0.5, diam, diam);
      if (state.flags.volcanoMode && this.themeBlend.volcano < 0.1) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = 'rgba(185, 65, 24, 0.25)';
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Animated blue river on peaceful green globe
    if (water && th === 'green' && !state.flags.volcanoMode && altTotal < 0.2) {
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, R * 0.96, 0, Math.PI * 2); ctx.clip();
      const rw = (9 + state.levels.pipe * 3.5) * s;
      ctx.strokeStyle = 'rgba(54, 188, 246, 0.88)';
      ctx.lineWidth = rw; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, R * 0.12, R * 0.84, -Math.PI * 0.22, Math.PI * 0.82); ctx.stroke();
      ctx.strokeStyle = 'rgba(225, 250, 255, 0.82)';
      ctx.lineWidth = rw * 0.24; ctx.setLineDash([11 * s, 9 * s]); ctx.lineDashOffset = -this.time * 28 * s;
      ctx.beginPath(); ctx.arc(0, R * 0.12, R * 0.84, -Math.PI * 0.22, Math.PI * 0.82); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Cross-faded Special Hand-Illustrated Planet Globes (Volcano / Ocean / Ice / Cyber!)
    const specialMap = [
      ['volcano', 'planet_sliced'],
      ['ocean',   'planet_ocean'],
      ['ice',     'planet_ice'],
      ['cyber',   'planet_cyber'],
    ];
    for (const [k, sprKey] of specialMap) {
      const a = this.themeBlend[k];
      const im = this._img(sprKey);
      if (a > 0.02 && im) {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.drawImage(im, -diam * 0.5, -diam * 0.5, diam, diam);
        if (k === 'volcano') {
          const pulse = 0.20 + 0.12 * Math.sin(this.time * 5.2);
          const cg = ctx.createRadialGradient(R * 0.15, -R * 0.15, R * 0.04, R * 0.15, -R * 0.15, R * 0.65);
          cg.addColorStop(0, `rgba(255, 250, 185, ${pulse + 0.2})`);
          cg.addColorStop(0.55, `rgba(255, 118, 24, ${pulse})`);
          cg.addColorStop(1, 'rgba(255, 80, 10, 0)');
          ctx.fillStyle = cg;
          ctx.beginPath(); ctx.arc(R * 0.15, -R * 0.15, R * 0.65, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }

    // 360° Equatorial Track (Steel Railroad in Volcano / Glowing Ice Track in Ice / Maglev Track in Cyber!)
    if (state.flags.railroadMode) {
      const trR = R + 6.5 * s;
      ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 8.5 * s;
      ctx.beginPath(); ctx.arc(0, 0, trR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#9c6838'; ctx.lineWidth = 6.5 * s; ctx.setLineDash([4.5 * s, 5.5 * s]);
      ctx.beginPath(); ctx.arc(0, 0, trR, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#e8f0fa'; ctx.lineWidth = 2.2 * s;
      ctx.beginPath(); ctx.arc(0, 0, trR + 2.2 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, trR - 2.2 * s, 0, Math.PI * 2); ctx.stroke();
    } else if (state.flags.sleighMode) {
      ctx.strokeStyle = 'rgba(180, 245, 255, 0.72)'; ctx.lineWidth = 3.5 * s;
      ctx.setLineDash([10 * s, 6 * s]); ctx.lineDashOffset = -this.time * 32 * s;
      ctx.beginPath(); ctx.arc(0, 0, R + 22 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    } else if (state.flags.starshipMode) {
      ctx.strokeStyle = 'rgba(64, 244, 255, 0.65)'; ctx.lineWidth = 3 * s;
      ctx.setLineDash([14 * s, 8 * s]); ctx.lineDashOffset = -this.time * 48 * s;
      ctx.beginPath(); ctx.arc(0, 0, R + 26 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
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
    const th = state.flags.theme;

    // 1. LADDER -> Space Elevator + Docked UFO!
    if (lv('ladder') > 0 && !state.flags.railroadMode) {
      this._atSurface(ctx, cx, cy, R - 4 * s, 'ladder', () => {
        const L = lv('ladder');
        const h = (20 + L * 12.5) * s;
        const w = (L >= 5 ? 16 : 14) * s;
        const railCol = th === 'ice' ? '#c8f4ff' : (th === 'cyber' ? '#58f2ff' : (L >= 5 ? '#d8ecff' : '#a86c34'));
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
          ctx.fillStyle = '#fff5d8'; ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 2.2 * s;
          ctx.beginPath(); ctx.roundRect(-20 * s, -h - 8 * s, 40 * s, 10 * s, 5 * s); ctx.fill(); ctx.stroke();
          if (state.flags.ufoDocked) {
            const bob = Math.sin(this.time * 4.2) * 5 * s;
            ctx.save();
            ctx.fillStyle = 'rgba(110, 238, 255, 0.25)';
            ctx.beginPath();
            ctx.moveTo(-14 * s, -h - 14 * s + bob); ctx.lineTo(14 * s, -h - 14 * s + bob);
            ctx.lineTo(28 * s, -h + 18 * s); ctx.lineTo(-28 * s, -h + 18 * s);
            ctx.closePath(); ctx.fill();
            ctx.restore();
            this._drawSpr(ctx, 'ufo', 52 * s, -h - 8 * s + bob, false);
          }
        }
      });
    }

    // 2. PIPE
    if (lv('pipe') > 0) {
      this._atSurface(ctx, cx, cy, R - 5 * s, 'pipe', () => {
        const L = lv('pipe');
        const h = (34 + L * 9) * s;
        this._drawSpr(ctx, 'pipe', h, 4 * s, false);
        if (state.flags.waterFlowing || state.flags.volcanoMode || th === 'ocean' || th === 'ice') {
          const dropCol = state.flags.volcanoMode ? '#ff8828' : (th === 'ice' ? '#d8f8ff' : '#7ae4ff');
          for (let i = 0; i < 4; i++) {
            const ph = (this.time * 2.8 + i * 0.25) % 1;
            const dx = (i - 1.5) * 7 * s * ph;
            const dy = -h * 0.92 - Math.sin(ph * Math.PI) * 18 * s;
            ctx.fillStyle = dropCol;
            ctx.beginPath(); ctx.arc(dx, dy, (3.2 * (1 - ph * 0.5)) * s, 0, Math.PI * 2); ctx.fill();
          }
        }
      });
    }

    // 3. PROPELLER
    if (lv('propeller') > 0) {
      this._atSurface(ctx, cx, cy, R - 5 * s, 'propeller', () => {
        const L = lv('propeller');
        const dmg = state.status.propeller === 'damaged';
        const h = (38 + L * 10) * s;
        ctx.save();
        if (dmg) ctx.rotate(0.45);
        else ctx.rotate(Math.sin(this.time * (L >= 4 ? 14 : 6)) * 0.04);
        this._drawSpr(ctx, 'windmill', h, 4 * s, false);
        if (!dmg && L >= 4) {
          ctx.strokeStyle = state.flags.fireTornado ? 'rgba(255, 140, 48, 0.55)' : 'rgba(130, 232, 255, 0.52)';
          ctx.lineWidth = 3 * s; ctx.setLineDash([12 * s, 8 * s]); ctx.lineDashOffset = -this.time * 48 * s;
          ctx.beginPath(); ctx.arc(0, -h * 0.66, h * 0.42, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      });
    }

    // 4. TORNADO
    if (lv('tornado') > 0) {
      this._atSurface(ctx, cx, cy, R - 4 * s, 'tornado', () => {
        const L = lv('tornado');
        const h = (40 + L * 11) * s;
        ctx.save();
        ctx.translate(Math.sin(this.time * 9) * 3.5 * s, 0);
        if (state.flags.fireTornado) {
          const fg = ctx.createRadialGradient(0, -h * 0.5, 4 * s, 0, -h * 0.5, h * 0.68);
          fg.addColorStop(0, 'rgba(255, 152, 36, 0.65)'); fg.addColorStop(1, 'rgba(255, 72, 16, 0)');
          ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, -h * 0.5, h * 0.68, 0, Math.PI * 2); ctx.fill();
        }
        this._drawSpr(ctx, 'tornado', h, 4 * s, false);
        ctx.restore();
      });
    }

    // 5. GEAR (Actively Rotating!)
    if (lv('gear') > 0) {
      this._atSurface(ctx, cx, cy, R + 8 * s, 'gear', () => {
        const L = lv('gear');
        const size = (36 + L * 9) * s;
        ctx.save();
        ctx.translate(0, -size * 0.35);
        ctx.rotate(this.time * (L >= 4 ? 2.4 : 1.0));
        this._drawSpr(ctx, 'gear', size, 0, true);
        ctx.restore();
      });
    }

    // 6. PLATE (Scanning Satellite Radar!)
    if (lv('plate') > 0) {
      this._atSurface(ctx, cx, cy, R - 5 * s, 'plate', () => {
        const L = lv('plate');
        const h = (38 + L * 10) * s;
        ctx.save();
        ctx.rotate(Math.sin(this.time * 2.2) * 0.14);
        this._drawSpr(ctx, 'dish', h, 4 * s, false);
        if (L >= 2) {
          for (let i = 0; i < 2; i++) {
            const ph = (this.time * 1.6 + i * 0.5) % 1;
            ctx.strokeStyle = `rgba(92, 236, 255, ${(0.85 * (1 - ph)).toFixed(2)})`;
            ctx.lineWidth = 2.4 * s;
            ctx.beginPath(); ctx.arc(4 * s, -h * 0.85, (8 + ph * 24) * s, -Math.PI * 0.78, -Math.PI * 0.22); ctx.stroke();
          }
        }
        ctx.restore();
      });
    }

    // 7. SCREW
    if (lv('screw') > 0) {
      this._atSurface(ctx, cx, cy, R - 4 * s, 'screw', () => {
        const L = lv('screw');
        const h = (36 + L * 9.5) * s;
        if (L >= 2) {
          const fl = (14 + L * 6 + Math.sin(this.time * 24) * 4) * s;
          ctx.fillStyle = th === 'volcano' ? 'rgba(255, 118, 28, 0.82)' : 'rgba(84, 234, 255, 0.78)';
          ctx.beginPath(); ctx.moveTo(-11 * s, -h * 0.75); ctx.lineTo(11 * s, -h * 0.75); ctx.lineTo(0, -h * 0.75 - fl); ctx.closePath(); ctx.fill();
        }
        this._drawSpr(ctx, 'screw', h, 4 * s, false);
      });
    }
  }

  _drawFrontStructures(ctx, cx, cy, R, s, state) {
    const lv = (id) => state.levels[id] || 0;

    // 1. HILL -> Snow Mountain / Volcano / Atlantis Crystal Palace / Frosted Ice Castle!
    if (lv('hill') > 0) {
      this._atSurface(ctx, cx, cy, R - 8 * s, 'hill', () => {
        const L = lv('hill');
        const h = (44 + L * 12) * s;
        if (state.flags.atlantisMode) {
          this._drawSpr(ctx, 'atlantis', h * 1.08, 6 * s, false);
        } else if (state.flags.iceCastleMode) {
          this._drawSpr(ctx, 'ice_castle', h * 1.12, 6 * s, false);
        } else if (state.flags.volcanoMode) {
          this._drawSpr(ctx, 'volcano', h * 1.05, 6 * s, false);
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

    // 2. EGG -> Egg / Chick -> Village / Fire-Phoenix / Biodome Tree of Life! (Whale orbits in _drawOrbitingGuardians!)
    if (lv('egg') > 0 && !state.flags.whaleMode) {
      this._atSurface(ctx, cx, cy, R - 6 * s, 'egg', () => {
        const L = lv('egg');
        if (state.flags.biodomeMode) {
          const glow = ctx.createRadialGradient(0, -45 * s, 8 * s, 0, -45 * s, 56 * s);
          glow.addColorStop(0, 'rgba(110, 255, 168, 0.55)'); glow.addColorStop(1, 'rgba(72, 240, 140, 0)');
          ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, -45 * s, 56 * s, 0, Math.PI * 2); ctx.fill();
          this._drawSpr(ctx, 'biodome', 92 * s, 5 * s, false);
        } else if (state.flags.phoenixMode) {
          const hover = Math.sin(this.time * 3.8) * 7 * s;
          const flap = 1 + Math.sin(this.time * 10) * 0.06;
          ctx.save();
          ctx.translate(0, -18 * s + hover);
          ctx.scale(flap, 2 - flap);
          const pg = ctx.createRadialGradient(0, -40 * s, 6 * s, 0, -40 * s, 52 * s);
          pg.addColorStop(0, 'rgba(255, 192, 48, 0.55)'); pg.addColorStop(1, 'rgba(255, 96, 20, 0)');
          ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, -40 * s, 52 * s, 0, Math.PI * 2); ctx.fill();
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

    // 3. CUBE -> Silver Robot / Golden Mecha! (Train / Sub / Sleigh / Starship orbit dynamically!)
    if (lv('cube') > 0 && !state.flags.trainMode && !state.flags.subMode && !state.flags.sleighMode && !state.flags.starshipMode) {
      this._atSurface(ctx, cx, cy, R - 6 * s, 'cube', () => {
        const L = lv('cube');
        const gold = state.flags.mechaCombined;
        const bob = Math.sin(this.time * 4.5) * 3 * s;
        ctx.save();
        ctx.translate(0, bob);
        if (gold) {
          const aura = ctx.createRadialGradient(0, -52 * s, 8 * s, 0, -52 * s, 60 * s);
          aura.addColorStop(0, 'rgba(255, 232, 92, 0.58)'); aura.addColorStop(1, 'rgba(255, 210, 48, 0)');
          ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, -52 * s, 60 * s, 0, Math.PI * 2); ctx.fill();
          this._drawSpr(ctx, 'mecha_gold', 98 * s, 5 * s, false);
        } else {
          const h = (38 + L * 10) * s;
          this._drawSpr(ctx, 'robot_silver', h, 5 * s, false);
        }
        ctx.restore();
      });
    }

    // 4. SCREEN -> Retro Star TV Monitor & Holographic Beam!
    if (lv('screen') > 0) {
      this._atSurface(ctx, cx, cy, R - 5 * s, 'screen', () => {
        const L = lv('screen');
        const h = (36 + L * 9) * s;
        const nopow = state.status.screen === 'nopower';
        if (!nopow && L >= 4) {
          ctx.save();
          ctx.fillStyle = state.flags.theme === 'volcano' ? 'rgba(255, 148, 48, 0.28)' : 'rgba(96, 238, 255, 0.30)';
          ctx.beginPath();
          ctx.moveTo(-16 * s, -h * 0.72); ctx.lineTo(16 * s, -h * 0.72);
          ctx.lineTo(36 * s, -h * 1.45); ctx.lineTo(-36 * s, -h * 1.45);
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

  _drawOrbitingGuardians(ctx, cx, cy, R, s, state) {
    // 1. Classic White EYEZMAZE "Onky" Mascots Marching Around Green / Ice Worlds!
    const eggLv = state.levels.egg;
    if (eggLv >= 2 && (state.flags.theme === 'green' || state.flags.theme === 'ice') && !state.flags.phoenixMode) {
      const count = Math.min(5, eggLv);
      const celebrate = Boolean(state.flags.ending && state.flags.ending !== 'good' && state.flags.ending !== 'partial');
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

    // 2. 🌋 VOLCANO: Chugging Vintage Red-Gold Steam Locomotive on 360° Railroad!
    if (state.flags.trainMode) {
      const trAng = state.flags.railroadMode ? (this.time * 0.68) : (-Math.PI * 0.72);
      const trR = R + 6 * s;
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
          ctx.fillRect(-9 * s, -18 * s, 6 * s, 6 * s); ctx.fillRect(3 * s, -18 * s, 6 * s, 6 * s);
          ctx.fillStyle = '#3a3430';
          ctx.beginPath(); ctx.arc(-7 * s, -3 * s, 4 * s, 0, Math.PI * 2); ctx.arc(7 * s, -3 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }
      ctx.save();
      ctx.translate(cx + Math.cos(trAng) * trR, cy + Math.sin(trAng) * trR);
      ctx.rotate(trAng + Math.PI * 0.5);
      for (let sp = 0; sp < 2; sp++) {
        const ph = (this.time * 2.4 + sp * 0.5) % 1;
        ctx.fillStyle = `rgba(255, 255, 255, ${(0.82 * (1 - ph)).toFixed(2)})`;
        ctx.beginPath(); ctx.arc((10 - ph * 20) * s, (-42 - ph * 18) * s, (4 + ph * 6) * s, 0, Math.PI * 2); ctx.fill();
      }
      this._drawSpr(ctx, 'train', 52 * s, 4 * s, false);
      ctx.restore();
    }

    // 3. 🌊 OCEAN: Swimming Guardian Blue Whale & Patrolling Brass Submarine!
    if (state.flags.whaleMode) {
      const wa = this.time * 0.42 + 0.3;
      const wr = R + 12 * s + Math.sin(this.time * 2.5) * 6 * s;
      ctx.save();
      ctx.translate(cx + Math.cos(wa) * wr, cy + Math.sin(wa) * wr);
      ctx.rotate(wa + Math.PI * 0.5);
      this._drawSpr(ctx, 'whale', 64 * s, 6 * s, false);
      ctx.restore();
    }
    if (state.flags.subMode) {
      const sa = this.time * 0.56 + Math.PI;
      const sr = R + 14 * s;
      ctx.save();
      ctx.translate(cx + Math.cos(sa) * sr, cy + Math.sin(sa) * sr);
      ctx.rotate(sa + Math.PI * 0.5);
      // Glowing submarine headlight beam cone!
      ctx.fillStyle = 'rgba(255, 246, 150, 0.28)';
      ctx.beginPath(); ctx.moveTo(24 * s, -22 * s); ctx.lineTo(76 * s, -40 * s); ctx.lineTo(76 * s, -4 * s); ctx.closePath(); ctx.fill();
      this._drawSpr(ctx, 'submarine', 50 * s, 4 * s, false);
      ctx.restore();
    }

    // 4. ❄️ ICE: Gliding Starlight Sleigh Leaving Sparkling Stardust Trail!
    if (state.flags.sleighMode) {
      const slA = this.time * 0.62 - 0.8;
      const slR = R + 22 * s + Math.sin(this.time * 3.2) * 5 * s;
      ctx.save();
      ctx.translate(cx + Math.cos(slA) * slR, cy + Math.sin(slA) * slR);
      ctx.rotate(slA + Math.PI * 0.5);
      for (let i = 1; i <= 5; i++) {
        ctx.fillStyle = `rgba(255, 242, 148, ${(0.8 - i * 0.14).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(-i * 11 * s, (-14 + Math.sin(this.time * 8 + i) * 4) * s, (4.5 - i * 0.6) * s, 0, Math.PI * 2); ctx.fill();
      }
      this._drawSpr(ctx, 'ice_sleigh', 52 * s, 4 * s, false);
      ctx.restore();
    }

    // 5. 🤖 CYBER: High-Speed Orbiting Retro-Futuristic Starship Cruiser!
    if (state.flags.starshipMode) {
      const stA = this.time * 0.88 - 1.2;
      const stR = R + 26 * s;
      ctx.save();
      ctx.translate(cx + Math.cos(stA) * stR, cy + Math.sin(stA) * stR);
      ctx.rotate(stA + Math.PI * 0.5);
      // Glowing cyan engine ion trail!
      const tg = ctx.createLinearGradient(-16 * s, -22 * s, -72 * s, -22 * s);
      tg.addColorStop(0, 'rgba(72, 246, 255, 0.85)'); tg.addColorStop(1, 'rgba(72, 246, 255, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.moveTo(-14 * s, -30 * s); ctx.lineTo(-72 * s, -22 * s); ctx.lineTo(-14 * s, -14 * s); ctx.closePath(); ctx.fill();
      this._drawSpr(ctx, 'starship', 54 * s, 4 * s, false);
      ctx.restore();
    }
  }

  _drawFxOverlay(ctx, s) {
    const { cx, cy, R } = this.getPlanetGeom();

    // 1. Expanding Planet Transformation Shockwave Rings!
    for (const sw of this.shockwaves) {
      const prog = 1 - Math.max(0, sw.life / sw.maxLife);
      const rad = sw.r + (sw.maxR - sw.r) * (1 - Math.pow(1 - prog, 2));
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - prog);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = (9 * (1 - prog) + 2) * s;
      ctx.beginPath(); ctx.arc(sw.x, sw.y, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // 2. Flying Panel Drop-In Parabolic Arc!
    for (const fl of this.flyingIcons) {
      const p = Math.min(1, fl.t / fl.dur);
      const e = 1 - Math.pow(1 - p, 2);
      const dst = this.getAnchorPos(fl.panelId, 16 * s);
      const x = fl.sx + (dst.x - fl.sx) * e;
      const y = fl.sy + (dst.y - fl.sy) * e - Math.sin(p * Math.PI) * 95 * s;
      const im = this.panelIcons[fl.panelId];
      if (im && im.complete && im.naturalWidth > 0) {
        const sz = (52 - p * 14) * s;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((1 - p) * 0.45);
        ctx.drawImage(im, -sz * 0.5, -sz * 0.5, sz, sz);
        ctx.restore();
      }
    }

    // 3. Ballistic Comet Launch Arc (Magma Pipe -> Orbiting Comet Sun!)
    for (const bl of this.ballistics) {
      const p = Math.min(1, bl.t / bl.dur);
      const st = this.getAnchorPos(bl.fromId, 24 * s);
      const ang = -Math.PI * 0.725;
      const ex = cx + Math.cos(ang) * (R * 1.96);
      const ey = cy + Math.sin(ang) * (R * 1.96);
      const bx = st.x + (ex - st.x) * p;
      const by = st.y + (ey - st.y) * p - Math.sin(p * Math.PI) * 140 * s;
      ctx.save();
      ctx.fillStyle = '#ff9228';
      ctx.beginPath(); ctx.arc(bx, by, (18 + p * 10) * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff5a0';
      ctx.beginPath(); ctx.arc(bx, by, 10 * s, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 4. Blazing Multi-Layer Fusion Beams!
    for (const b of this.beams) {
      const p1 = this.getAnchorPos(b.fromId, 38 * s);
      const p2 = this.getAnchorPos(b.toId, 34 * s);
      const ratio = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.globalAlpha = ratio;
      ctx.lineCap = 'round';
      ctx.strokeStyle = b.color;
      ctx.lineWidth = (18 * ratio + 4) * s;
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = (7 * ratio + 2) * s;
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      ctx.restore();
    }

    // 5. Chain-Reaction Energy Arcs
    for (const a of this.arcs) {
      const p1 = this.getAnchorPos(a.fromId, 28 * s);
      const p2 = this.getAnchorPos(a.toId, 28 * s);
      const ratio = Math.max(0, a.life / a.maxLife);
      ctx.save();
      ctx.globalAlpha = ratio;
      ctx.strokeStyle = a.color;
      ctx.lineWidth = (4.5 * ratio + 1.5) * s;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.quadraticCurveTo(cx, cy, p2.x, p2.y); ctx.stroke();
      ctx.restore();
    }

    // 6. Sparkle & Firework Particles
    for (const pt of this.particles) {
      const r = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = r;
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r * (0.4 + r * 0.6), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 7. Zero-Overlap Radially Anchored Popups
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

    // 8. Soft Transformation Screen Flash
    if (this.screenFlash.alpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = this.screenFlash.alpha;
      ctx.fillStyle = this.screenFlash.color;
      ctx.fillRect(0, 0, this.W, this.H);
      ctx.restore();
    }
  }
}
