// TEMPLE RUN (神廟逃亡) — rigged CC0 (Quaternius) characters.
//
// Every character is a single skinned mesh: the models carry a material id per vertex and the outfit colours are painted
// in here, so one runner costs one draw call. Poses are procedural and blend into each other.

import * as THREE from '../lib/three.module.min.js';
import { GLTFLoader } from '../lib/GLTFLoader.js';
import { clone as cloneSkinned } from '../lib/SkeletonUtils.js';
import { MeshoptDecoder } from '../lib/meshopt_decoder.module.js';

const MODEL_V = '?v=tr7';
const CHAR_X = new THREE.Vector3(1, 0, 0); // pitch axis in character space (+X = left)
const CHAR_Y = new THREE.Vector3(0, 1, 0); // yaw
const CHAR_Z = new THREE.Vector3(0, 0, 1); // roll (+Z = forward in the bind pose)
const Q1 = new THREE.Quaternion();
const Q2 = new THREE.Quaternion();

const RUNNER_CONFIG = {
  guy: {
    model: 'adventurer_male.glb',
    scale: 1.0,
    colors: {
      Green: 0xd6bc88,      // Classic tan-khaki safari explorer shirt!
      LightGreen: 0xc2a470, // Collar & sleeve cuff tan
      Hair: 0xb8431a,       // Classic bright ginger-red short hair!
      Eyebrows: 0x9c3614,
      Skin: 0xe6b48c,
      Brown: 0x32482c,      // Classic dark olive-green explorer trousers!
      Brown2: 0x452b18,     // Sturdy brown hiking boots & belt
      Black: 0x2c1d12,
      Grey: 0x5c4834,
      Gold: 0xe6b83a,
    },
  },
  scarlett: {
    model: 'adventurer_female.glb',
    scale: 0.98,
    colors: {
      Green: 0x98222e,      // Crimson explorer top
      LightGreen: 0x761822,
      Hair_Brown: 0xa83218, // Vibrant auburn hair
      Skin: 0xf0c4a0,
      Brown: 0x24262e,      // Sleek dark trousers
      Brown_02: 0x2c2e38,
      Brown2: 0x382218,     // Leather boots
      Gold: 0xf0c248,
      White: 0xe8d8c0,
    },
  },
  barry: {
    model: 'swat_male.glb',
    scale: 1.02,
    colors: {
      Swat: 0x244a80,       // Police tactical navy uniform
      Swat_Black: 0x1e2430, // Dark tactical trousers & boots
      Skin: 0x8c5638,
      Visor: 0xe6b83a,      // Golden visor / badge gleam
    },
  },
  karma: {
    model: 'adventurer_female.glb',
    scale: 0.98,
    colors: {
      Green: 0x1b7a58,      // Emerald martial arts tunic
      LightGreen: 0x135a40,
      Hair_Brown: 0x141418, // Jet black hair
      Skin: 0xecc29c,
      Brown: 0x1b2220,      // Dark martial arts pants
      Brown_02: 0x242c2a,
      Brown2: 0x2a2018,
      Gold: 0xf4c842,       // Golden sash trim
      White: 0xe6dec8,
    },
  },
};

const SQUAD_COLORS = { fur: 0x2a2433, dark: 0x17131d, bone: 0xf1e6cc, eye: 0x34ff6a };
const SQUAD = [
  { lat: 0, back: 0, scale: 0.54, phase: 0 },
  { lat: -1.34, back: 0.62, scale: 0.48, phase: 2.1 },
  { lat: 1.34, back: 0.7, scale: 0.48, phase: 4.2 },
];

// ---------------------------------------------------------------- rig

const BONES = ['Hips', 'Abdomen', 'Torso', 'Chest', 'Head', 'UpperArmL', 'LowerArmL', 'UpperArmR', 'LowerArmR',
  'UpperLegL', 'LowerLegL', 'FootL', 'UpperLegR', 'LowerLegR', 'FootR'];
const N = BONES.length * 3 + 3; // three angles per bone, then root height / pitch / roll
const ROOT = BONES.length * 3;

class Rig {
  constructor(model) {
    this.model = model;
    this.target = new Float32Array(N);
    this.pose = new Float32Array(N);
    this.from = new Float32Array(N);
    this.mode = '';
    this.blend = 1;
    this.phase = 0;
    model.updateMatrixWorld(true);
    const inv = new THREE.Quaternion();
    const found = {};
    model.traverse((o) => { if (o.isBone) found[o.name] = o; });
    this.bones = BONES.map((name) => {
      const bone = found[name];
      if (!bone) return null;
      bone.parent.getWorldQuaternion(inv).invert();
      const ax = (v) => v.clone().applyQuaternion(inv).normalize(); // character axes seen from the parent bone
      return { bone, rest: bone.quaternion.clone(), x: ax(CHAR_X), y: ax(CHAR_Y), z: ax(CHAR_Z) };
    });
  }

  begin(mode) {
    if (mode !== this.mode) { this.from.set(this.pose); this.blend = this.mode ? 0 : 1; this.mode = mode; }
    this.target.fill(0);
  }

  set(name, x = 0, y = 0, z = 0) {
    const i = BONES.indexOf(name) * 3;
    this.target[i] = x; this.target[i + 1] = y; this.target[i + 2] = z;
  }

  root(y = 0, pitch = 0, roll = 0) {
    this.target[ROOT] = y; this.target[ROOT + 1] = pitch; this.target[ROOT + 2] = roll;
  }

  apply(dt, fade = 0.14) {
    this.blend = Math.min(1, this.blend + dt / fade);
    const k = this.blend * this.blend * (3 - 2 * this.blend);
    const p = this.pose;
    for (let i = 0; i < N; i++) p[i] = this.from[i] + (this.target[i] - this.from[i]) * k;
    for (let i = 0; i < this.bones.length; i++) {
      const b = this.bones[i];
      if (!b) continue;
      const j = i * 3;
      Q1.setFromAxisAngle(b.z, p[j + 2]);
      Q1.premultiply(Q2.setFromAxisAngle(b.x, p[j]));
      if (p[j + 1]) Q1.premultiply(Q2.setFromAxisAngle(b.y, p[j + 1]));
      b.bone.quaternion.copy(Q1).multiply(b.rest);
    }
    this.model.position.y = p[ROOT];
    this.model.rotation.set(p[ROOT + 1], Math.PI, p[ROOT + 2]); // the models face +Z, the game runs along -Z
  }
}

// ---------------------------------------------------------------- material

// Plain diffuse shading plus a soft rim from the sky, which keeps figures readable against the scenery.
function skinMaterial(rim, strength) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.userData.rim = { value: new THREE.Color(rim).multiplyScalar(strength) };
  m.onBeforeCompile = (s) => {
    s.uniforms.uRim = m.userData.rim;
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uRim;')
      .replace('#include <opaque_fragment>', `
        float rim = pow( 1.0 - saturate( dot( normalize( vViewPosition ), normal ) ), 2.6 );
        rim *= 0.45 + 0.55 * saturate( dot( normal, normalize( ( viewMatrix * vec4( 0.2, 1.0, 0.0, 0.0 ) ).xyz ) ) );
        outgoingLight += uRim * rim;
        #include <opaque_fragment>`);
  };
  return m;
}

function paint(src, names, colors) {
  const g = new THREE.BufferGeometry();
  for (const k of Object.keys(src.attributes)) if (k !== '_matid') g.setAttribute(k, src.attributes[k]);
  g.setIndex(src.index);
  const id = src.attributes._matid;
  const col = new Float32Array(id.count * 3);
  const c = new THREE.Color();
  const table = names.map((n) => c.setHex(colors[n] ?? 0xcccccc).toArray());
  const eye = names.indexOf('eye');
  for (let i = 0; i < id.count; i++) {
    const t = table[id.getX(i)];
    const k = id.getX(i) === eye ? 5 : 1; // eyes outshine any light
    col[i * 3] = t[0] * k; col[i * 3 + 1] = t[1] * k; col[i * 3 + 2] = t[2] * k;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

// ---------------------------------------------------------------- characters

export class TempleCharacterSystem {
  constructor(manager) {
    this.loader = new GLTFLoader(manager);
    this.loader.setMeshoptDecoder(MeshoptDecoder);
    this.files = {};
    this.runners = {};
    this.runnerMat = skinMaterial(0xffe6b8, 0.55);
    this.squadMat = skinMaterial(0xffc98a, 0.42);
  }

  _load(file) {
    return (this.files[file] ||= this.loader.loadAsync(`./assets/models/${file}${MODEL_V}`));
  }

  _instance(gltf, geo, mat, scale) {
    const model = cloneSkinned(gltf.scene);
    model.traverse((o) => {
      if (!o.isSkinnedMesh) return;
      o.geometry = geo;
      o.material = mat;
      o.castShadow = true;
      o.frustumCulled = false;
    });
    const rig = new Rig(model);
    model.scale.setScalar(scale);
    const group = new THREE.Group();
    group.add(model);
    return { group, rig };
  }

  // Each outfit is built once and kept, so switching characters costs nothing the second time.
  async runner(id) {
    const cfg = RUNNER_CONFIG[id] || RUNNER_CONFIG.guy;
    if (this.runners[id]) return this.runners[id];
    let made;
    try {
      const gltf = await this._load(cfg.model);
      const mesh = gltf.scene.getObjectByProperty('isSkinnedMesh', true);
      made = this._instance(gltf, paint(mesh.geometry, mesh.userData.mats || gltf.parser.json.meshes[0].extras.mats, cfg.colors), this.runnerMat, cfg.scale);
    } catch (err) {
      console.warn('runner model unavailable, using a stand-in', err);
      made = standIn();
    }
    return (this.runners[id] ||= made);
  }

  async squad() {
    const group = new THREE.Group();
    const members = [];
    try {
      const gltf = await this._load('imp_demon.glb');
      const mesh = gltf.scene.getObjectByProperty('isSkinnedMesh', true);
      const geo = paint(mesh.geometry, mesh.userData.mats || gltf.parser.json.meshes[0].extras.mats, SQUAD_COLORS);
      for (const o of SQUAD) {
        const m = this._instance(gltf, geo, this.squadMat, o.scale);
        group.add(m.group);
        members.push({ ...m, ...o });
      }
    } catch (err) {
      console.warn('chaser model unavailable', err);
    }
    return { group, members };
  }

  // ---------------------------------------------------------------- poses

  poseRunner(rig, dt, s) {
    if (!rig) return;
    const r = rig;
    r.phase += dt * (10.5 + s.speed * 0.38); // accumulated, so changing speed never makes the legs jump
    const a = Math.sin(r.phase), c = Math.cos(r.phase);

    if (s.phase === 'dead') {
      r.begin(s.deathKind === 'fall' ? 'falling' : 'down');
      if (s.deathKind === 'fall') {
        const f = s.deathTimer * 15;
        r.root(0, -0.5 - s.deathTimer * 0.9, 0.2);
        r.set('Hips', 0.1); r.set('Head', -0.5);
        r.set('UpperArmL', -2.2 + Math.sin(f) * 0.5, 0, -0.5); r.set('LowerArmL', 0, -0.5);
        r.set('UpperArmR', -2.2 - Math.sin(f) * 0.5, 0, 0.5); r.set('LowerArmR', 0, 0.5);
        r.set('UpperLegL', -0.5 + Math.sin(f * 0.8) * 0.6); r.set('LowerLegL', 0.8);
        r.set('UpperLegR', -0.5 - Math.sin(f * 0.8) * 0.6); r.set('LowerLegR', 0.8);
      } else {
        r.root(0.17, s.deathKind === 'caught' ? -1.42 : 1.42, 0.1); // thrown back by a wall, brought down from behind by the pack
        r.set('Head', -0.55, 0.3);
        r.set('UpperArmL', -2.3, 0, -0.9); r.set('LowerArmL', 0, -0.7);
        r.set('UpperArmR', -1.9, 0, 1.0); r.set('LowerArmR', 0, 0.9);
        r.set('UpperLegL', -0.22, 0, 0.18); r.set('LowerLegL', 0.5);
        r.set('UpperLegR', 0.12, 0, -0.16); r.set('LowerLegR', 0.9);
      }
      r.apply(dt, 0.26);
      return;
    }

    if (s.slideTimer > 0) { // feet first along the ground
      r.begin('slide');
      r.root(-0.70, 0, -s.lean * 0.10);
      r.set('Hips', -1.02, 0.18);
      r.set('Abdomen', 0.16); r.set('Torso', 0.2, -0.1); r.set('Chest', 0.16); r.set('Head', 0.42, 0.05);
      r.set('UpperLegL', -0.50, 0, 0.10); r.set('LowerLegL', 0.10 + a * 0.03); r.set('FootL', -0.2);
      r.set('UpperLegR', -0.72, 0, -0.22); r.set('LowerLegR', 1.75);
      r.set('UpperArmL', -0.95, 0, -0.62); r.set('LowerArmL', 0, -0.5);
      r.set('UpperArmR', 0.72, 0, 0.85); r.set('LowerArmR', 0, 0.3);
      r.apply(dt, 0.10);
      return;
    }

    if (!s.grounded) {
      const rise = Math.max(-1, Math.min(1, s.vy / 12)); // tuck on the way up, reach for the ground on the way down
      r.begin('jump');
      r.root(0.02, 0, -s.lean * 0.16);
      r.set('Hips', 0.20 + rise * 0.08); r.set('Torso', 0.14); r.set('Chest', 0.08); r.set('Head', -0.24);
      r.set('UpperLegL', -1.12 - rise * 0.22, 0, 0.05); r.set('LowerLegL', 1.0 + rise * 0.5); r.set('FootL', 0.1);
      r.set('UpperLegR', 0.44 + rise * 0.26, 0, -0.05); r.set('LowerLegR', 0.78 + rise * 0.3); r.set('FootR', 0.3);
      r.set('UpperArmL', 0.55 + rise * 0.3, 0, -1.02); r.set('LowerArmL', 0, -0.85);
      r.set('UpperArmR', -1.35 - rise * 0.25, 0, 0.95); r.set('LowerArmR', 0, 0.8);
      r.apply(dt, 0.12);
      return;
    }

    // sprint
    r.begin('run');
    const boost = s.boostTimer > 0 ? 1 : 0;
    const trip = Math.max(0, s.danger - 5.5) / 0.7; // the first moments after a stumble
    const lean = 0.20 + boost * 0.16 + trip * 0.42;
    r.root(Math.abs(c) * 0.10 - trip * 0.06, 0, -s.lean * 0.22);
    r.set('Hips', lean, -a * 0.14); r.set('Abdomen', 0.08, a * 0.08);
    r.set('Torso', 0.10 + trip * 0.2, a * 0.14); r.set('Chest', 0.06, a * 0.12);
    r.set('Head', -lean * 0.78, -a * 0.12, 0);
    r.set('UpperLegL', -a * 1.02 - 0.16, 0, 0.03); r.set('LowerLegL', Math.max(0.12, a * 1.38 + 0.42)); r.set('FootL', Math.max(-0.25, -a * 0.35));
    r.set('UpperLegR', a * 1.02 - 0.16, 0, -0.03); r.set('LowerLegR', Math.max(0.12, -a * 1.38 + 0.42)); r.set('FootR', Math.max(-0.25, a * 0.35));
    r.set('UpperArmL', a * 0.95 - 0.15 - trip * 1.1, 0, -1.32 + trip * 0.5); r.set('LowerArmL', 0, -1.18 - Math.max(0, -a) * 0.42);
    r.set('UpperArmR', -a * 0.95 - 0.15 - trip * 0.9, 0, 1.32 - trip * 0.5); r.set('LowerArmR', 0, 1.18 + Math.max(0, a) * 0.42);
    r.apply(dt, 0.12);
  }

  poseSquad(members, dt, speed, leaping) {
    for (const m of members) {
      const r = m.rig;
      r.phase += dt * (11.5 + speed * 0.16);
      const p = r.phase + m.phase, a = Math.sin(p), b = Math.sin(p + 0.55);
      r.begin('bound');
      r.root(Math.abs(Math.cos(p)) * 0.40 + leaping * 0.2, 0, Math.sin(p * 0.5) * 0.05);
      r.set('Hips', 0.52 + a * 0.16); r.set('Abdomen', 0.18); r.set('Torso', 0.28 + a * 0.12, a * 0.12);
      r.set('Head', -0.62, Math.sin(p * 0.5) * 0.12);
      r.set('UpperArmL', -0.75 - a * 0.85 - leaping * 0.5, 0, -0.25); r.set('LowerArmL', 0, -0.55 - Math.max(0, a) * 0.45);
      r.set('UpperArmR', -0.75 - b * 0.85 - leaping * 0.5, 0, 0.25); r.set('LowerArmR', 0, 0.55 + Math.max(0, b) * 0.45);
      r.set('UpperLegL', a * 0.85); r.set('LowerLegL', Math.max(0.1, -a * 0.9));
      r.set('UpperLegR', b * 0.85); r.set('LowerLegR', Math.max(0.1, -b * 0.9));
      r.apply(dt);
    }
  }
}

// Only seen if a model file cannot be fetched: a plain figure, so the run can still be played.
function standIn() {
  const group = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: 0xd6be8c });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.9, 4, 10), mat);
  body.position.y = 0.85;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), new THREE.MeshLambertMaterial({ color: 0xe6b48c }));
  head.position.y = 1.68;
  body.castShadow = head.castShadow = true;
  group.add(body, head);
  return { group, rig: null };
}
