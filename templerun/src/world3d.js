// TEMPLE RUN (神廟逃亡) — the 3D stage: renderer, light, camera, the runner and the pack behind him.
// The track lives in scenery.js, the horizon in backdrop.js, particles in fx.js, characters in characters3d.js.

import * as THREE from '../lib/three.module.min.js';
import { ZONES } from './data.js?v=tr8';
import { DIRS } from './track.js?v=tr8';
import { SUN_DIR, noiseTexture } from './kit.js?v=tr8';
import { Scenery } from './scenery.js?v=tr8';
import { Backdrop } from './backdrop.js?v=tr8';
import { Effects } from './fx.js?v=tr8';
import { TempleCharacterSystem } from './characters3d.js?v=tr8';

// Picture quality steps. "auto" walks down this list only when the device cannot keep up.
const LEVELS = [
  { dpr: 2, shadow: 1024 },
  { dpr: 1.5, shadow: 1024 },
  { dpr: 1.2, shadow: 1024 },
  { dpr: 1, shadow: 0 },
  { dpr: 0.8, shadow: 0 },
];
const INTRO = 1.3;       // opening sweep round the runner, in seconds
const INTRO_AGAIN = 0.85; // a quicker one when trying again

const damp = (k, dt) => 1 - Math.exp(-k * dt);
const ease = (t) => t * t * (3 - 2 * t);
const turnTowards = (cur, goal, k) => {
  let d = (goal - cur) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return cur + d * k;
};

export class TempleWorld3D {
  constructor(canvas, { onProgress = () => {}, calm = false, skin = 'guy' } = {}) {
    this.canvas = canvas;
    this.calm = calm; // "reduce motion": no shake, no bob, no opening sweep
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: false, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.BasicShadowMap; // softened in kit.js
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.08;

    const manager = new THREE.LoadingManager();
    manager.onProgress = (_, done, total) => onProgress(done / total);
    const loaded = new Promise((ok) => { manager.onLoad = ok; });

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(ZONES[0].fogColor, ZONES[0].fogDensity);
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.25, 260);

    this.noise = noiseTexture();
    this.scenery = new Scenery(this.scene, { manager, noise: this.noise, anisotropy: Math.min(4, r.capabilities.getMaxAnisotropy()) });
    this.backdrop = new Backdrop(this.scene, this.noise, this.scenery.tex.flag);
    this.fx = new Effects(this.scene);
    this.chars = new TempleCharacterSystem(manager);

    this._lights();
    this._runner();
    this.squadGroup = new THREE.Group();
    this.scene.add(this.squadGroup);
    this.squad = [];
    this.trailPoint = { x: 0, y: 0, z: 0 };
    this.trailAhead = { x: 0, y: 0, z: 0 };

    this.level = 0;
    this.time = 0;
    this.zone = ZONES[0];
    this.cam = { yaw: 0, yawSpeed: 0, near: 1, duck: 0, fov: 62, intro: 0, sweep: 1, px: 0, pz: 0 };
    this.visualYaw = 0;
    this._colors();
    this.setZone(ZONES[0], true);

    this.ready = Promise.all([
      loaded,
      this.setRunnerSkin(skin),
      this.chars.squad().then((s) => { this.squad = s.members; this.squadGroup.add(s.group); }),
    ]).then(() => this._warmUp());
    this.resize();
  }

  // ---------------------------------------------------------------- set-up

  _lights() {
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1.6);
    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.bias = -0.0012;
    this.sun.shadow.normalBias = 0.03;
    const c = this.sun.shadow.camera;
    const R = this.shadowReach = 23;
    c.left = c.bottom = -R;
    c.right = c.top = R;
    c.near = 10;
    c.far = 110;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.sunRight = new THREE.Vector3(0, 1, 0).cross(SUN_DIR).normalize();
    this.sunUp = SUN_DIR.clone().cross(this.sunRight);
  }

  _colors() {
    const c = (h) => new THREE.Color(h);
    this.palette = Object.fromEntries(ZONES.map((z) => [z.id, {
      fog: c(z.fogColor), sun: c(z.sunColor), sky: c(z.hemiSky), ground: c(z.hemiGround), leaf: c(z.leaf),
    }]));
    this.leaf = new THREE.Color();
  }

  _runner() {
    this.runnerRoot = new THREE.Group();
    this.scene.add(this.runnerRoot);

    // contact shadow, also what remains of the shadows on the lightest quality step
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), new THREE.MeshBasicMaterial({ color: 0x1a120a, transparent: true, opacity: 0.38, depthWrite: false, fog: false }));
    disc.rotation.x = -Math.PI / 2;
    disc.renderOrder = 1;
    this.disc = disc;
    this.scene.add(disc);

    const aura = (fragment, side = THREE.FrontSide) => new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uAmount: { value: 0 } },
      transparent: true, depthWrite: false, side, blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vN, vV; varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4( position, 1.0 );
          vN = normalize( normalMatrix * normal ); vV = normalize( - mv.xyz );
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `varying vec3 vN, vV; varying vec2 vUv; uniform float uTime, uAmount; void main() { ${fragment} }`,
    });
    this.shield = new THREE.Mesh(new THREE.SphereGeometry(1.2, 22, 16), aura(`
      float f = pow( 1.0 - abs( dot( vN, vV ) ), 2.2 );
      float band = 0.5 + 0.5 * sin( vUv.y * 46.0 - uTime * 7.0 );
      gl_FragColor = vec4( vec3( 0.22, 0.82, 1.0 ) * ( f * 1.25 + band * 0.07 ) * uAmount, 1.0 );`));
    this.shield.position.y = 1;
    this.magnet = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.09, 6, 40), aura('gl_FragColor = vec4( vec3( 1.0, 0.45, 0.20 ) * ( 0.35 + 0.65 * abs( sin( vUv.x * 18.85 + uTime * 9.0 ) ) ) * uAmount, 1.0 );'));
    this.magnet.rotation.x = Math.PI / 2;
    this.magnet.position.y = 0.9;
    this.wake = new THREE.Mesh(new THREE.ConeGeometry(1.0, 4.6, 18, 1, true), aura('gl_FragColor = vec4( vec3( 1.0, 0.62, 0.16 ) * pow( vUv.y, 1.6 ) * ( 0.55 + 0.45 * sin( vUv.x * 37.7 + uTime * 30.0 ) ) * uAmount, 1.0 );', THREE.DoubleSide));
    this.wake.rotation.x = -Math.PI / 2;
    this.wake.position.set(0, 1.0, 1.5);
    this.auras = [this.shield, this.magnet, this.wake];
    for (const a of this.auras) { a.visible = false; a.renderOrder = 6; this.runnerRoot.add(a); }
  }

  async setRunnerSkin(id) {
    this.skin = id;
    const made = await this.chars.runner(id);
    if (this.skin !== id || this.runner === made) return;
    if (this.runner) this.runnerRoot.remove(this.runner.group);
    this.runner = made;
    this.runnerRoot.add(made.group);
  }

  // Compile every shader and upload every picture while the title card is still up, so the first metres do not stutter.
  async _warmUp() {
    for (const t of Object.values(this.scenery.tex)) this.renderer.initTexture(t);
    const r = this.renderer;
    if (r.extensions.has('KHR_parallel_shader_compile')) await r.compileAsync(this.scene, this.camera);
    else r.compile(this.scene, this.camera);
  }

  // ---------------------------------------------------------------- quality

  setLevel(level, { shadows = true } = {}) {
    this.level = Math.max(0, Math.min(LEVELS.length - 1, level));
    const L = LEVELS[this.level];
    if (shadows) this.sun.castShadow = L.shadow > 0; // switching this recompiles shaders, so only between runs
    this.resize();
  }

  get lowestLevel() { return this.level >= LEVELS.length - 1; }

  resize() {
    const box = this.canvas.parentElement.getBoundingClientRect();
    const w = Math.max(1, Math.round(box.width)), h = Math.max(1, Math.round(box.height));
    const dpr = Math.min(LEVELS[this.level || 0].dpr, window.devicePixelRatio || 1);
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    this.w = w; this.h = h; this.dpr = dpr;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  // ---------------------------------------------------------------- run control

  begin(game, again = false) {
    this.scenery.setOrigin(0, 0);
    this.fx.clear();
    this.visualYaw = 0;
    this.time = 0;
    const sweep = this.calm ? 0 : (again ? INTRO_AGAIN : INTRO);
    Object.assign(this.cam, { yaw: 0, yawSpeed: 0, near: 1, duck: 0, px: 0, pz: 0, intro: sweep, sweep });
    this.setZone(ZONES[0], true);
    this.scenery.sync(game.track, game.state.wx, game.state.wz);
  }

  setZone(z, instant = false) {
    this.zone = z;
    this.fx.setZone(z);
    if (instant) this._blendZone(1, true);
  }

  _blendZone(k, instant = false) {
    const z = this.zone, p = this.palette[z.id];
    this.scene.fog.color.lerp(p.fog, k);
    this.scene.fog.density += (z.fogDensity - this.scene.fog.density) * k;
    this.sun.color.lerp(p.sun, k);
    this.sun.intensity += (z.sunPower - this.sun.intensity) * k;
    this.hemi.color.lerp(p.sky, k);
    this.hemi.groundColor.lerp(p.ground, k);
    this.hemi.intensity += (z.hemiPower - this.hemi.intensity) * k;
    this.leaf.lerp(p.leaf, k);
    this.scenery.setLeafTint(this.leaf);
    this.backdrop.setZone(z, instant, k);
  }

  // ---------------------------------------------------------------- per frame

  update(dt, game) {
    const s = game.state;
    const sc = this.scenery;
    this.time += dt;
    if (Math.hypot(s.wx - sc.ox, s.wz - sc.oz) > 1500) { // keep numbers small on very long runs
      const dx = s.wx - sc.ox, dz = s.wz - sc.oz;
      sc.setOrigin(s.wx, s.wz);
      this.fx.shift(dx, dz);
    }
    sc.sync(game.track, s.wx, s.wz);
    this._blendZone(damp(1.3, dt));

    const x = s.wx - sc.ox, z = s.wz - sc.oz;
    sc.animate(dt, s);
    this._poseRunner(dt, s, x, z);
    this._poseSquad(dt, game);
    sc.finish();

    const fwd = DIRS[s.dir];
    this.fx.update(dt, s.boostTimer > 0 && s.phase === 'playing' ? 1 : 0);
    this._aimSun(x + fwd.fx * 13, z + fwd.fz * 13);
    this._aimCamera(dt, s, x, z);
    this.fx.moteMat.uniforms.uShift.value.set(fwd.fx * 13, fwd.fz * 13);
    this.backdrop.update(dt, this.camera);
    this.dirty = true;
  }

  _poseRunner(dt, s, x, z) {
    this.visualYaw = turnTowards(this.visualYaw, DIRS[s.dir].yaw, damp(15, dt));
    const hover = s.boostTimer > 0 ? 0.35 : 0;
    this.hover = (this.hover || 0) + (hover - (this.hover || 0)) * damp(6, dt);
    this.runnerRoot.position.set(x, s.y + this.hover, z);
    this.runnerRoot.rotation.y = this.visualYaw;
    if (this.runner?.rig) this.chars.poseRunner(this.runner.rig, dt, s);

    const gone = s.phase === 'dead' && s.deathKind === 'fall';
    this.disc.visible = !gone && s.y > -0.05;
    this.disc.position.set(x, 0.024, z);
    this.disc.scale.setScalar(Math.max(0.4, 1 - (s.y + this.hover) * 0.2) * (s.slideTimer > 0 ? 1.35 : 1));

    const t = this.time;
    const want = [s.shieldTimer > 0 && s.boostTimer <= 0 ? (s.shieldTimer < 1.6 ? 0.55 + 0.45 * Math.sin(t * 22) : 1) : 0, s.magnetTimer > 0 ? 1 : 0, s.boostTimer > 0 ? 1 : 0];
    this.auras.forEach((a, i) => {
      const u = a.material.uniforms;
      u.uTime.value = t;
      u.uAmount.value += ((s.phase === 'dead' ? 0 : want[i]) - u.uAmount.value) * damp(12, dt);
      a.visible = u.uAmount.value > 0.02;
    });
    if (this.magnet.visible) this.magnet.scale.setScalar(1 + 0.08 * Math.sin(t * 9));
  }

  _poseSquad(dt, game) {
    const s = game.state;
    const show = s.monkeyDist < 8.8 && // further back they are behind the camera
       !(s.phase === 'dead' && s.deathKind === 'fall' && s.deathTimer > 2.5);
    this.squadGroup.visible = show;
    if (!show) return;
    const caught = s.phase === 'dead' && s.deathKind !== 'fall';
    let leaping = 0;
    for (const m of this.squad) {
      const back = s.monkeyDist + m.back;
      const p = game.trailAt(back, this.trailPoint);
      const q = game.trailAt(Math.max(0, back - 1.1), this.trailAhead);
      const dx = q.x - p.x, dz = q.z - p.z;
      const len = Math.hypot(dx, dz);
      const yaw = len > 0.05 ? Math.atan2(-dx, -dz) : DIRS[s.dir].yaw;
      if (m.yaw === undefined || Math.abs(yaw - m.yaw) > 20) m.yaw = yaw;
      m.yaw = turnTowards(m.yaw, yaw, damp(14, dt));
      const lat = m.lat * (caught ? 0.72 : 1);
      const y = Math.max(0, p.y) * 0.75;
      leaping = Math.max(leaping, Math.min(1, y));
      m.group.position.set(p.x - this.scenery.ox + Math.cos(m.yaw) * lat, y, p.z - this.scenery.oz - Math.sin(m.yaw) * lat);
      m.group.rotation.y = m.yaw;
      // green glint where the eyes are
      const hx = m.group.position.x - Math.sin(m.yaw) * 0.62, hz = m.group.position.z - Math.cos(m.yaw) * 0.62;
      this.scenery.glow(hx, y + 1.25 * (m.scale / 0.54), hz, 0.8, 0.03, 0.34, 0.09);
    }
    this.chars.poseSquad(this.squad, dt * (caught && s.deathTimer > 0.5 ? 0.45 : 1), s.speed, leaping);
  }

  // Shadow box follows the runner in whole shadow-map texels, so edges do not crawl.
  _aimSun(x, z) {
    const texel = (this.shadowReach * 2) / this.sun.shadow.mapSize.x;
    const R = this.sunRight, U = this.sunUp, L = SUN_DIR;
    const a = Math.round((x * R.x + z * R.z) / texel) * texel;
    const b = Math.round((x * U.x + z * U.z) / texel) * texel;
    const c = x * L.x + z * L.z;
    const t = this.sun.target.position.set(0, 0, 0).addScaledVector(R, a).addScaledVector(U, b).addScaledVector(L, c);
    this.sun.position.copy(t).addScaledVector(L, 60);
    this.sun.target.updateMatrixWorld();
  }

  // Critically damped turn: eases into the corner as well as out of it.
  _swing(c, goal, time, dt) {
    const off = -(turnTowards(c.yaw, goal, 1) - c.yaw);
    const w = 2 / time, q = w * dt;
    const decay = 1 / (1 + q + 0.48 * q * q + 0.235 * q * q * q);
    const t = (c.yawSpeed + w * off) * dt;
    c.yawSpeed = (c.yawSpeed - w * t) * decay;
    c.yaw += (off + t) * decay - off;
  }

  _aimCamera(dt, s, x, z) {
    const c = this.cam;
    const tall = this.camera.aspect < 0.85;
    const dir = DIRS[s.dir];
    const dead = s.phase === 'dead';
    this._swing(c, dir.yaw, 0.17, dt);
    c.near += ((s.monkeyDist < 5.4 ? 1 : 0) - c.near) * damp(2.6, dt);
    c.duck += ((s.slideTimer > 0 ? 1 : 0) - c.duck) * damp(9, dt);

    // stay a little nearer the middle of the road than the runner does, so lane changes read on screen
    const sx = -dir.rx * s.lat * 0.34, sz = -dir.rz * s.lat * 0.34;
    c.px += (sx - c.px) * damp(10, dt);
    c.pz += (sz - c.pz) * damp(10, dt);

    const fast = Math.min(1, Math.max(0, (s.speed - 16) / 18));
    const fov = (tall ? 69 : 59) + fast * 7 + (s.boostTimer > 0 ? 9 : 0);
    c.fov += (fov - c.fov) * damp(5, dt);

    let back = (tall ? 7.1 : 6.9) + c.near * 1.9 + fast * 0.5;
    let high = (tall ? 5.0 : 4.5) - c.duck * 0.75 + c.near * 0.25;
    let ahead = tall ? 9.2 : 12;
    let aim = (tall ? 0.55 : 1.25) - c.duck * 0.3;
    let yaw = c.yaw;
    let tx = x + c.px, tz = z + c.pz;
    const y = Math.max(-2, s.y);

    if (dead) { // drift in on the scene
      const k = ease(Math.min(1, s.deathTimer / 1.5));
      if (s.deathKind === 'fall') { ahead -= k * (ahead - 1.5); aim += Math.max(-9, s.y) * 0.5 * k; high += k * 1.6; back -= k * 2; } else { yaw += k * 0.5; back -= k * 1.6; high -= k * 1.5; ahead -= k * (ahead - 1.2); aim -= k * 0.2; }
    }
    if (c.intro > 0) { // opening sweep: from in front of the runner, temple door behind him, round to the chase view
      c.intro = Math.max(0, c.intro - dt);
      const k = ease(c.intro / c.sweep);
      yaw += k * 2.5;
      back += (4.6 - back) * k;
      high += (1.7 - high) * k;
      ahead += (-1.2 - ahead) * k;
      aim += (1.3 - aim) * k;
    }
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const shake = this.calm ? 0 : s.shake;
    const jx = (Math.random() - 0.5) * shake, jy = (Math.random() - 0.5) * shake;
    const bob = this.calm || !s.grounded || dead ? 0 : Math.sin(this.time * 9) * 0.02;
    this.camera.position.set(tx - fx * back + jx, Math.max(1, y * 0.5 + high + bob) + jy, tz - fz * back);
    this.camera.lookAt(tx + fx * ahead, y * 0.34 + aim, tz + fz * ahead);
    this.scenery.showHall(c.intro > 0 || this.camera.position.z + this.scenery.oz < 0.4);
    if (Math.abs(this.camera.fov - c.fov) > 0.01) { this.camera.fov = c.fov; this.camera.updateProjectionMatrix(); }
    this.fx.pointScale.value = (this.renderer.domElement.height * 0.5) / Math.tan((this.camera.fov * Math.PI) / 360);
  }

  render() {
    if (!this.dirty) return;
    this.dirty = false;
    this.renderer.render(this.scene, this.camera);
  }
}
