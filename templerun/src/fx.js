// TEMPLE RUN (神廟逃亡) — particles: bursts, floating motes and wind streaks. Three draw calls, no per-frame garbage.

import * as THREE from '../lib/three.module.min.js';

const CAP = 260;

export class Effects {
  constructor(scene) {
    this._bursts(scene);
    this._motes(scene);
    this._streaks(scene);
    this.next = 0;
  }

  // ---------------------------------------------------------------- bursts
  _bursts(scene) {
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(CAP * 3);
    this.col = new Float32Array(CAP * 4); // rgb premultiplied, a = coverage (0 = pure light)
    this.size = new Float32Array(CAP);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aCol', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
    this.p = Array.from({ length: CAP }, () => ({ life: 0, max: 1, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, size: 0, grow: 0, r: 0, gr: 0, b: 0, a: 0 }));
    this.pointScale = { value: 600 };
    this.burstMat = new THREE.ShaderMaterial({
      uniforms: { uScale: this.pointScale },
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `
        attribute vec4 aCol;
        attribute float aSize;
        uniform float uScale;
        varying vec4 vCol;
        void main() {
          vCol = aCol;
          vec4 mv = viewMatrix * vec4( position, 1.0 );
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize <= 0.0 ? 0.0 : min( 160.0, aSize * uScale / max( 0.3, - mv.z ) );
        }`,
      fragmentShader: `
        varying vec4 vCol;
        void main() {
          float d = length( gl_PointCoord - 0.5 ) * 2.0;
          float k = 1.0 - smoothstep( 0.15, 1.0, d );
          gl_FragColor = vCol * k * k;
        }`,
    });
    this.points = new THREE.Points(g, this.burstMat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 7;
    scene.add(this.points);
  }

  // glow: 1 = light (coins, magic), 0 = solid matter (dust, rubble)
  burst(x, y, z, { color = 0xffffff, count = 10, speed = 4, up = 2.5, size = 0.22, grow = 0, life = 0.55, gravity = 9, drag = 1.5, glow = 1, alpha = 0.9, spread = 0.2, vx = 0, vz = 0 } = {}) {
    const r = ((color >> 16) & 255) / 255, g = ((color >> 8) & 255) / 255, b = (color & 255) / 255;
    for (let i = 0; i < count; i++) {
      const k = this.next;
      this.next = (this.next + 1) % CAP;
      const q = this.p[k];
      const a = Math.random() * Math.PI * 2, e = Math.random();
      q.life = q.max = life * (0.7 + Math.random() * 0.6);
      q.vx = Math.cos(a) * speed * e + vx;
      q.vz = Math.sin(a) * speed * e + vz;
      q.vy = up * (0.4 + Math.random() * 0.9);
      q.g = gravity; q.drag = drag; q.grow = grow;
      q.size = size * (0.6 + Math.random() * 0.8);
      q.r = r * alpha; q.gr = g * alpha; q.b = b * alpha; q.a = alpha * (1 - glow);
      this.pos[k * 3] = x + (Math.random() - 0.5) * spread;
      this.pos[k * 3 + 1] = y + (Math.random() - 0.5) * spread;
      this.pos[k * 3 + 2] = z + (Math.random() - 0.5) * spread;
    }
  }

  // ---------------------------------------------------------------- motes: dust, fireflies, embers
  _motes(scene) {
    const n = 90;
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(n * 3), s = new Float32Array(n);
    for (let i = 0; i < n; i++) { p[i * 3] = Math.random(); p[i * 3 + 1] = Math.random(); p[i * 3 + 2] = Math.random(); s[i] = Math.random(); }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(s, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
    this.moteMat = new THREE.ShaderMaterial({
      uniforms: { uScale: this.pointScale, uTime: { value: 0 }, uRise: { value: 0.1 }, uColor: { value: new THREE.Color(1, 1, 1) }, uShift: { value: new THREE.Vector2() } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aSeed;
        uniform float uScale, uTime, uRise;
        uniform vec2 uShift;
        varying float vA;
        const vec3 BOX = vec3( 34.0, 11.0, 34.0 );
        void main() {
          vec3 q = position * BOX;
          q.y += uTime * uRise * ( 0.6 + aSeed );
          q.x += sin( uTime * 0.7 + aSeed * 40.0 ) * 0.7;
          q.z += cos( uTime * 0.6 + aSeed * 25.0 ) * 0.7;
          vec3 c = vec3( cameraPosition.x + uShift.x, 3.4, cameraPosition.z + uShift.y );
          vec3 rel = mod( q - c + BOX * 0.5, BOX ) - BOX * 0.5;
          vec4 mv = viewMatrix * vec4( c + rel, 1.0 );
          gl_Position = projectionMatrix * mv;
          float d = - mv.z;
          vA = smoothstep( 1.0, 4.0, d ) * ( 1.0 - smoothstep( 12.0, 24.0, d ) ) * ( 0.55 + 0.45 * sin( uTime * ( 1.5 + aSeed * 3.0 ) + aSeed * 60.0 ) );
          gl_PointSize = ( 0.05 + aSeed * 0.07 ) * uScale / max( 0.5, d );
        }`,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vA;
        void main() {
          float k = max( 0.0, 1.0 - length( gl_PointCoord - 0.5 ) * 2.0 );
          gl_FragColor = vec4( uColor * vA * k * k * 1.3, 1.0 );
        }`,
    });
    const m = new THREE.Points(g, this.moteMat);
    m.frustumCulled = false;
    m.renderOrder = 6;
    scene.add(m);
    this.motes = m;
  }

  // ---------------------------------------------------------------- wind streaks while boosting
  _streaks(scene) {
    const n = 46;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const s = new Float32Array(n * 4);
    for (let i = 0; i < s.length; i++) s[i] = Math.random();
    g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(s, 4));
    g.instanceCount = n;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
    this.streakMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uAmount: { value: 0 } },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec4 aSeed;
        uniform float uTime, uAmount;
        varying vec2 vUv;
        varying float vA;
        void main() {
          // laid out in view space: lines rushing past the lens
          float a = aSeed.x * 6.2831853;
          float r = 1.9 + aSeed.y * 3.6;
          float z = - mix( 26.0, 1.0, fract( aSeed.z + uTime * ( 2.2 + aSeed.w ) ) );
          vec3 dir = vec3( cos( a ), sin( a ), 0.0 );
          vec3 side = vec3( - dir.y, dir.x, 0.0 );
          vec3 p = dir * r + side * position.x * 0.035 + vec3( 0.0, 0.0, z - position.y * 5.0 );
          vUv = vec2( position.x + 0.5, position.y );
          vA = uAmount * smoothstep( - 26.0, - 15.0, z );
          gl_Position = projectionMatrix * vec4( p, 1.0 );
        }`,
      fragmentShader: `
        varying vec2 vUv;
        varying float vA;
        void main() {
          float k = ( 1.0 - abs( vUv.x - 0.5 ) * 2.0 ) * sin( vUv.y * 3.14159 );
          gl_FragColor = vec4( vec3( 1.0, 0.94, 0.78 ) * k * vA * 0.5, 1.0 );
        }`,
    });
    this.streaks = new THREE.Mesh(g, this.streakMat);
    this.streaks.frustumCulled = false;
    this.streaks.renderOrder = 8;
    this.streaks.visible = false;
    scene.add(this.streaks);
  }

  // ---------------------------------------------------------------- upkeep
  shift(dx, dz) {
    for (let i = 0; i < CAP; i++) { this.pos[i * 3] -= dx; this.pos[i * 3 + 2] -= dz; }
  }

  clear() {
    for (const q of this.p) q.life = 0;
    this.size.fill(0);
  }

  setZone(z) {
    this.moteMat.uniforms.uColor.value.setHex(z.mote, THREE.LinearSRGBColorSpace);
    this.moteRise = z.moteRise;
  }

  update(dt, boost = 0) {
    let alive = false;
    for (let i = 0; i < CAP; i++) {
      const q = this.p[i];
      if (q.life <= 0) { if (this.size[i]) { this.size[i] = 0; alive = true; } continue; }
      alive = true;
      q.life -= dt;
      const t = Math.max(0, q.life / q.max);
      const k = Math.exp(-q.drag * dt);
      q.vx *= k; q.vz *= k;
      q.vy = q.vy * k - q.g * dt;
      const j = i * 3;
      this.pos[j] += q.vx * dt;
      this.pos[j + 1] += q.vy * dt;
      this.pos[j + 2] += q.vz * dt;
      this.size[i] = q.life > 0 ? q.size * (1 + q.grow * (1 - t)) : 0;
      const f = Math.min(1, t * 2.2);
      const c = i * 4;
      this.col[c] = q.r * f; this.col[c + 1] = q.gr * f; this.col[c + 2] = q.b * f; this.col[c + 3] = q.a * f;
    }
    this.points.visible = alive;
    if (alive) for (const n of ['position', 'aCol', 'aSize']) this.points.geometry.attributes[n].needsUpdate = true;

    const u = this.moteMat.uniforms;
    u.uTime.value += dt;
    u.uRise.value += ((this.moteRise || 0) - u.uRise.value) * Math.min(1, dt);

    const s = this.streakMat.uniforms;
    s.uTime.value += dt;
    s.uAmount.value += (boost - s.uAmount.value) * Math.min(1, dt * 5);
    this.streaks.visible = s.uAmount.value > 0.02;
  }
}
