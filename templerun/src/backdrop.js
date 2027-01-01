// TEMPLE RUN (神廟逃亡) — far scenery: sky, sun, drifting cloud, jungle ridges and the pyramids on the horizon.
// It surrounds the camera, lies behind everything else in the depth buffer and is drawn last of the solid things, so
// only the pixels that really show sky are ever shaded.

import * as THREE from '../lib/three.module.min.js';
import { SUN_DIR, SKY_SUN, block, join } from './kit.js?v=tr7';

// Plain sRGB numbers: these colours are shown as they are, without lighting.
const raw = (hex) => new THREE.Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);

const LOOK = ['skyTop', 'skyHorizon', 'fogColor', 'ridgeFar', 'ridgeNear', 'sunColor'];

export class Backdrop {
  constructor(scene, noise, stone) {
    this.group = new THREE.Group();
    scene.add(this.group);
    this.target = {};
    this.uniforms = { uSunDir: { value: SKY_SUN }, uNoise: { value: noise }, uTime: { value: 0 } };
    for (const k of LOOK) this.uniforms[k] = { value: new THREE.Vector3() };

    const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 20, 14), new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      toneMapped: false,
      uniforms: this.uniforms,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = position;
          gl_Position = ( projectionMatrix * viewMatrix * modelMatrix * vec4( position, 1.0 ) ).xyww;
        }`,
      fragmentShader: `
        varying vec3 vDir;
        uniform vec3 uSunDir, skyTop, skyHorizon, fogColor, ridgeFar, ridgeNear, sunColor;
        uniform sampler2D uNoise;
        uniform float uTime;
        void main() {
          vec3 d = normalize( vDir );
          float h = d.y;
          float sd = max( dot( d, uSunDir ), 0.0 );
          float halo = pow( sd, 6.0 );
          vec3 haze = fogColor * ( 1.0 + 0.30 * halo );
          vec3 col = mix( skyHorizon, skyTop, pow( clamp( ( h - 0.03 ) / 0.62, 0.0, 1.0 ), 0.7 ) );

          // high cloud, streaked towards the horizon
          vec2 p = d.xz / max( h + 0.20, 0.06 );
          float n = texture2D( uNoise, p * vec2( 0.050, 0.085 ) + vec2( uTime * 0.0014, 0.0 ) ).r * 0.62
                  + texture2D( uNoise, p * vec2( 0.15, 0.24 ) + vec2( uTime * 0.0026, 0.37 ) ).r * 0.38;
          float cloud = smoothstep( 0.47, 0.74, n ) * smoothstep( 0.06, 0.34, h );
          col = mix( col, mix( skyHorizon, vec3( 1.0 ), 0.38 ), cloud * 0.55 );

          // sun and its bloom in the haze
          col += sunColor * ( halo * 0.16 + pow( sd, 40.0 ) * 0.26 + smoothstep( 0.9988, 0.9994, sd ) * 0.55 );

          // two ranges of jungle hills
          float az = atan( d.x, - d.z ) / 6.2831853;
          float far = 0.050 + 0.105 * texture2D( uNoise, vec2( az * 3.0, 0.137 ) ).r + 0.012 * texture2D( uNoise, vec2( az * 31.0, 0.61 ) ).g;
          float near = 0.008 + 0.090 * texture2D( uNoise, vec2( az * 5.0 + 0.4, 0.723 ) ).r + 0.020 * texture2D( uNoise, vec2( az * 47.0, 0.31 ) ).g;
          col = mix( col, mix( ridgeFar, haze, 0.92 - 0.4 * smoothstep( 0.02, 0.11, h ) ), smoothstep( - 0.003, 0.003, far - h ) );
          col = mix( col, mix( ridgeNear, haze, 0.90 - 0.5 * smoothstep( 0.0, 0.09, h ) ), smoothstep( - 0.003, 0.003, near - h ) );
          col = mix( haze, col, smoothstep( - 0.012, 0.055, h ) );
          gl_FragColor = vec4( col, 1.0 );
        }`,
    }));
    sky.frustumCulled = false;
    sky.renderOrder = 9;
    this.group.add(sky);

    this._pyramids(stone);
  }

  _pyramids(map) {
    const tiers = [];
    for (let i = 0; i < 6; i++) {
      const w = 30 - i * 4.4;
      tiers.push(block(w, 3.3, w, { at: [0, i * 3.3 + 1.65, 0], uv: 9, foot: 0.72 }), block(w + 0.7, 0.55, w + 0.7, { at: [0, i * 3.3 + 3.3, 0], uv: 9, tone: 1.12 }));
    }
    for (const a of [0, 1, 2, 3]) {
      const st = block(6.2, 0.9, 25, { at: [0, 0, 0], rot: [0.98, 0, 0], uv: 6, tone: 1.08 });
      st.translate(0, 9.9, 9.0);
      st.rotateY((a * Math.PI) / 2);
      tiers.push(st);
    }
    tiers.push(block(8.2, 4.6, 8.2, { at: [0, 22, 0], uv: 7 }), block(2.4, 3.1, 8.5, { at: [0, 21.3, 0], uv: 7, tone: 0.28 }), block(9.6, 0.9, 9.6, { at: [0, 24.7, 0], uv: 7, tone: 1.15 }), block(5.4, 1.8, 5.4, { at: [0, 26, 0], uv: 7 }));
    const g = join(tiers);
    // bake the sunlight in: the pyramids never turn
    const n = g.attributes.normal, c = g.attributes.color, v = new THREE.Vector3();
    for (let i = 0; i < n.count; i++) {
      const k = 0.72 + 0.93 * Math.max(0, v.fromBufferAttribute(n, i).dot(SUN_DIR));
      c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k);
    }
    this.pyrMat = new THREE.ShaderMaterial({
      uniforms: { map: { value: map }, fogColor: this.uniforms.fogColor, uSunDir: this.uniforms.uSunDir },
      vertexShader: `
        attribute vec3 color;
        varying vec2 vUv;
        varying vec3 vCol, vPos;
        void main() {
          vUv = uv;
          vCol = color;
          vec4 wp = modelMatrix * instanceMatrix * vec4( position, 1.0 );
          vPos = wp.xyz - cameraPosition;
          gl_Position = projectionMatrix * viewMatrix * wp;
          gl_Position.z = gl_Position.w * ( 0.9990 + 0.0009 * gl_Position.z / gl_Position.w ); // behind the whole track
        }`,
      fragmentShader: `
        uniform sampler2D map;
        uniform vec3 fogColor, uSunDir;
        varying vec2 vUv;
        varying vec3 vCol, vPos;
        void main() {
          gl_FragColor = vec4( texture2D( map, vUv ).rgb * vCol * 1.15, 1.0 );
          #include <colorspace_fragment>
          float d = length( vPos );
          float halo = pow( max( dot( vPos / d, uSunDir ), 0.0 ), 6.0 );
          float haze = 1.0 - exp( - 0.0000846 * d * d ) * smoothstep( - 14.0, 4.0, vPos.y );
          gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor * ( 1.0 + 0.30 * halo ), haze );
        }`,
    });
    const spots = [[-66, -104, 1.0, 0.18], [72, -112, 1.25, -0.25], [4, -142, 1.5, 0.1], [-126, -24, 1.15, 0.35], [124, -40, 1.2, -0.15], [-112, -92, 0.8, 0.6], [118, 34, 1.0, 0.2]];
    const m = new THREE.InstancedMesh(g, this.pyrMat, spots.length);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion();
    spots.forEach(([x, z, s, a], i) => m.setMatrixAt(i, M.compose(new THREE.Vector3(x, -11, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), new THREE.Vector3(s, s, s))));
    m.frustumCulled = false;
    m.renderOrder = 8;
    this.group.add(m);
  }

  setZone(z, instant = false, k = 1) {
    for (const n of LOOK) {
      const t = (this.target[z.id] ||= Object.fromEntries(LOOK.map((q) => [q, raw(z[q])])))[n];
      if (instant) this.uniforms[n].value.copy(t); else this.uniforms[n].value.lerp(t, k);
    }
  }

  update(dt, camera) {
    this.uniforms.uTime.value += dt;
    this.group.position.set(camera.position.x, camera.position.y * 0.25, camera.position.z);
  }
}
