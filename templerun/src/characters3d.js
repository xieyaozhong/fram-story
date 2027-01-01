// TEMPLE RUN (神廟逃亡) — Rigged CC0 GLB 3D Character & Evil Demon Skullmonkey Engine
// Loads self-hosted Quaternius CC0 SkinnedMesh GLBs (Adventurer Male/Female, SWAT, Demon Imp + 3D Bone Skull),
// applies authentic 2011 Temple Run character palettes & drives real skinned bone animation at 60fps!

import * as THREE from '../lib/three.module.min.js';
import { GLTFLoader } from '../lib/GLTFLoader.js';
import { clone as cloneSkinned } from '../lib/SkeletonUtils.js';
import { MeshoptDecoder } from '../lib/meshopt_decoder.module.js';

const CHAR_X = new THREE.Vector3(1, 0, 0); // Character-space pitch axis (+X = left)
const CHAR_Y = new THREE.Vector3(0, 1, 0); // Character-space yaw axis (+Y = up)
const CHAR_Z = new THREE.Vector3(0, 0, 1); // Character-space roll axis (+Z = forward in GLB bind pose)
const TMP_Q1 = new THREE.Quaternion();
const TMP_Q2 = new THREE.Quaternion();
const TMP_Q3 = new THREE.Quaternion();

const RUNNER_CONFIG = {
  guy: {
    model: 'adventurer_male.glb',
    hideMeshes: ['Backpack'], // Authentic 2011 Guy Dangerous runs unburdened!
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
    hideMeshes: [],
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
    hideMeshes: [],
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
    hideMeshes: [],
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

function setupRigBones(root) {
  root.updateMatrixWorld(true);
  const bones = {};
  const parentQuatInv = new THREE.Quaternion();
  root.traverse((o) => {
    if (!o.isBone) return;
    bones[o.name] = o;
    o.userData.restQuat = o.quaternion.clone();
    o.userData.restPos = o.position.clone();
    if (o.parent) {
      o.parent.getWorldQuaternion(parentQuatInv).invert();
    } else {
      parentQuatInv.identity();
    }
    // Precompute Character-Space X/Y/Z axes transformed into this bone's parent local space!
    o.userData.axisX = CHAR_X.clone().applyQuaternion(parentQuatInv).normalize();
    o.userData.axisY = CHAR_Y.clone().applyQuaternion(parentQuatInv).normalize();
    o.userData.axisZ = CHAR_Z.clone().applyQuaternion(parentQuatInv).normalize();
  });
  return bones;
}

function poseBone(bone, rx = 0, ry = 0, rz = 0) {
  if (!bone || !bone.userData.restQuat) return;
  TMP_Q1.identity();
  if (rz !== 0) {
    TMP_Q2.setFromAxisAngle(bone.userData.axisZ, rz);
    TMP_Q1.premultiply(TMP_Q2);
  }
  if (rx !== 0) {
    TMP_Q2.setFromAxisAngle(bone.userData.axisX, rx);
    TMP_Q1.premultiply(TMP_Q2);
  }
  if (ry !== 0) {
    TMP_Q2.setFromAxisAngle(bone.userData.axisY, ry);
    TMP_Q1.premultiply(TMP_Q2);
  }
  bone.quaternion.copy(TMP_Q1).multiply(bone.userData.restQuat);
}

export class TempleCharacterSystem {
  constructor(greenGlowTex) {
    this.loader = new GLTFLoader();
    this.loader.setMeshoptDecoder(MeshoptDecoder);
    this.greenGlowTex = greenGlowTex;
    this.cache = {};
    this.loading = false;
    this.ready = false;
    this.onReadyCallbacks = [];
  }

  async preloadAll() {
    if (this.ready || this.loading) return;
    this.loading = true;
    const files = [
      'adventurer_male.glb',
      'adventurer_female.glb',
      'swat_male.glb',
      'imp_demon.glb',
      'skull.glb',
    ];
    await Promise.all(
      files.map(
        (fn) =>
          new Promise((resolve) => {
            this.loader.load(
              `./assets/models/${fn}?v=tr6`,
              (gltf) => {
                this.cache[fn] = gltf;
                resolve();
              },
              undefined,
              (err) => {
                console.warn('Model load failed:', fn, err);
                resolve();
              }
            );
          })
      )
    );
    this.ready = true;
    this.loading = false;
    const cbs = this.onReadyCallbacks.splice(0);
    for (const cb of cbs) cb();
  }

  whenReady(cb) {
    if (this.ready) cb();
    else this.onReadyCallbacks.push(cb);
  }

  buildRunnerModel(runnerId) {
    const cfg = RUNNER_CONFIG[runnerId] || RUNNER_CONFIG.guy;
    const gltf = this.cache[cfg.model];
    if (!gltf) return null;

    const container = new THREE.Group();
    const model = cloneSkinned(gltf.scene);
    // Quaternius models face +Z in bind pose -> rotate PI so runner faces -Z forward down the track!
    model.rotation.y = Math.PI;
    model.scale.setScalar(cfg.scale);

    model.traverse((o) => {
      if (o.isMesh || o.isSkinnedMesh) {
        if (cfg.hideMeshes.some((h) => o.name.includes(h))) {
          o.visible = false;
          return;
        }
        o.castShadow = true;
        o.receiveShadow = true;
        o.frustumCulled = false; // prevents skinned meshes popping during fast jumps/slides!
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        const cloned = mats.map((m) => {
          const nm = m.clone();
          if (cfg.colors[nm.name] !== undefined) {
            nm.color.setHex(cfg.colors[nm.name]);
          }
          nm.roughness = nm.name === 'Gold' || nm.name === 'Visor' ? 0.28 : 0.78;
          nm.metalness = nm.name === 'Gold' || nm.name === 'Visor' ? 0.72 : 0.05;
          return nm;
        });
        o.material = Array.isArray(o.material) ? cloned : cloned[0];
      }
    });

    container.add(model);
    // Capture clean Character-Space bone axes BEFORE applying model.rotation.y!
    model.rotation.y = 0;
    const bones = setupRigBones(model);
    model.rotation.y = Math.PI;

    return { container, model, bones };
  }

  animateRunner(rigObj, time, state) {
    if (!rigObj || !rigObj.bones) return;
    const b = rigObj.bones;
    const m = rigObj.model;

    // Reset hip vertical shift
    if (b.Hips?.userData.restPos) {
      b.Hips.position.copy(b.Hips.userData.restPos);
    }

    if (state.phase === 'title') {
      // Confident explorer idle breathing facing the Golden Cursed Idol!
      const br = Math.sin(time * 2.2) * 0.035;
      m.position.y = 0;
      m.rotation.set(0, Math.PI, 0);
      poseBone(b.Hips, 0, 0, 0);
      poseBone(b.Torso, 0.04 + br, 0, 0);
      poseBone(b.Chest, 0.03 + br, 0, 0);
      poseBone(b.Head, -0.05, Math.sin(time * 0.9) * 0.08, 0);
      poseBone(b.UpperArmL, -0.08, 0, -1.32);
      poseBone(b.LowerArmL, 0, -0.35, 0);
      poseBone(b.UpperArmR, -0.08, 0, 1.32);
      poseBone(b.LowerArmR, 0, 0.35, 0);
      poseBone(b.UpperLegL, 0.04, 0, 0.04);
      poseBone(b.LowerLegL, 0.06, 0, 0);
      poseBone(b.UpperLegR, -0.04, 0, -0.04);
      poseBone(b.LowerLegR, 0.06, 0, 0);
      return;
    }

    if (state.phase === 'dead') {
      // Dramatic stumble/collapse pose!
      m.position.y = 0.16;
      m.rotation.set(1.25, Math.PI, 0.18);
      poseBone(b.UpperArmL, -1.1, 0, -0.65);
      poseBone(b.UpperArmR, -0.9, 0, 0.75);
      poseBone(b.UpperLegL, -0.45, 0, 0.15);
      poseBone(b.LowerLegL, 0.9, 0, 0);
      poseBone(b.UpperLegR, 0.35, 0, -0.15);
      poseBone(b.LowerLegR, 0.55, 0, 0);
      return;
    }

    if (state.slideTimer > 0) {
      // ICONIC TEMPLE RUN LOW DIRT-SKIDDING BASEBALL SLIDE!
      m.position.y = -0.32;
      m.rotation.set(0, Math.PI, 0);
      poseBone(b.Hips, -1.08, 0.12, 0);
      poseBone(b.Torso, -0.18, 0, 0);
      poseBone(b.Chest, 0.15, 0, 0);
      poseBone(b.Head, 0.78, 0, 0); // Eyes looking straight ahead under the archway!
      poseBone(b.UpperLegL, -0.42, 0, 0.1);  // Front sliding leg extended forward!
      poseBone(b.LowerLegL, 0.22, 0, 0);
      poseBone(b.UpperLegR, 0.32, 0, -0.15); // Rear leg tucked cleanly!
      poseBone(b.LowerLegR, 1.48, 0, 0);
      poseBone(b.UpperArmL, 0.35, 0, -0.82); // Arms balancing out to the sides!
      poseBone(b.LowerArmL, 0, -0.55, 0);
      poseBone(b.UpperArmR, -0.55, 0, 0.85);
      poseBone(b.LowerArmR, 0, 0.65, 0);
      return;
    }

    if (!state.grounded) {
      // ATHLETIC TEMPLE RUN HURDLE LEAP POSE!
      m.position.y = 0.04;
      m.rotation.set(0, Math.PI, -state.lean * 0.16);
      poseBone(b.Hips, 0.18, 0, 0);
      poseBone(b.Torso, 0.16, 0, 0);
      poseBone(b.Chest, 0.08, 0, 0);
      poseBone(b.Head, -0.15, 0, 0);
      // Lead knee tucked high, trailing leg swept back!
      poseBone(b.UpperLegL, -1.05, 0, 0.05);
      poseBone(b.LowerLegL, 1.25, 0, 0);
      poseBone(b.UpperLegR, 0.58, 0, -0.05);
      poseBone(b.LowerLegR, 0.82, 0, 0);
      // Arms flung dynamically for balance!
      poseBone(b.UpperArmL, -1.15, 0, -0.95);
      poseBone(b.LowerArmL, 0, -0.85, 0);
      poseBone(b.UpperArmR, -0.85, 0, 0.95);
      poseBone(b.LowerArmR, 0, 0.85, 0);
      return;
    }

    // FULL HIGH-ENERGY ATHLETIC SPRINT CYCLE (Skinned Mesh Skeleton!)
    const stride = time * (10.5 + state.speed * 0.38);
    const s = Math.sin(stride);
    const c = Math.cos(stride);
    const bounce = Math.abs(c) * 0.12;

    m.position.y = bounce;
    m.rotation.set(0, Math.PI, -state.lean * 0.22);

    const leanFwd = state.boostTimer > 0 ? 0.36 : 0.22;
    poseBone(b.Hips, leanFwd, -s * 0.14, 0);
    poseBone(b.Abdomen, 0.08, s * 0.08, 0);
    poseBone(b.Torso, 0.10, s * 0.14, 0);
    poseBone(b.Chest, 0.06, s * 0.12, 0);
    poseBone(b.Head, -leanFwd * 0.72, -s * 0.12, 0); // Head stays steady looking straight ahead!

    // Legs: authentic stride with sharp knee drive & heel kick!
    poseBone(b.UpperLegL, -s * 1.02 - 0.12, 0, 0.03);
    poseBone(b.LowerLegL, Math.max(0.12, s * 1.38 + 0.42), 0, 0);
    poseBone(b.FootL, Math.max(-0.25, -s * 0.35), 0, 0);

    poseBone(b.UpperLegR, s * 1.02 - 0.12, 0, -0.03);
    poseBone(b.LowerLegR, Math.max(0.12, -s * 1.38 + 0.42), 0, 0);
    poseBone(b.FootR, Math.max(-0.25, s * 0.35), 0, 0);

    // Arms: lowered from T-pose and pumping vigorously opposite to legs with anatomically bent elbows!
    poseBone(b.UpperArmL, s * 0.95 - 0.15, 0, -1.32);
    poseBone(b.LowerArmL, 0, -1.18 - Math.max(0, -s) * 0.42, 0);

    poseBone(b.UpperArmR, -s * 0.95 - 0.15, 0, 1.32);
    poseBone(b.LowerArmR, 0, 1.18 + Math.max(0, s) * 0.42, 0);
  }

  buildDemonMonkeySquad() {
    const impGltf = this.cache['imp_demon.glb'];
    const skullGltf = this.cache['skull.glb'];
    if (!impGltf) return null;

    const group = new THREE.Group();
    const monkeys = [];

    const furMat = new THREE.MeshStandardMaterial({ color: 0x17131d, roughness: 0.9, metalness: 0.06 });
    const darkFurMat = new THREE.MeshStandardMaterial({ color: 0x0d0b12, roughness: 0.92 });
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xebe0c8, roughness: 0.55, metalness: 0.08 });
    const greenEyeMat = new THREE.MeshBasicMaterial({ color: 0x34ff6a });
    const eyeGlowMat = new THREE.SpriteMaterial({
      map: this.greenGlowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
    });

    const offsets = [
      { lat: 0,     back: 0.25, scale: 0.54, phase: 0 },
      { lat: -1.28, back: 0.78, scale: 0.48, phase: 2.1 },
      { lat: 1.28,  back: 0.85, scale: 0.48, phase: 4.2 },
    ];

    for (const o of offsets) {
      const slot = new THREE.Group();
      const model = cloneSkinned(impGltf.scene);

      model.traverse((node) => {
        if (node.isMesh || node.isSkinnedMesh) {
          // Hide pitchfork/trident — authentic Temple Run Evil Demon Monkeys chase empty-handed!
          if (node.name.toLowerCase().includes('trident')) {
            node.visible = false;
            return;
          }
          node.castShadow = true;
          node.frustumCulled = false;
          const mats = Array.isArray(node.material) ? node.material : [node.material];
          const nmats = mats.map((m) => {
            if (m.name === 'Eye_White' || m.name === 'Eye_Black') return greenEyeMat;
            if (m.name === 'Black') return darkFurMat;
            return furMat;
          });
          node.material = Array.isArray(node.material) ? nmats : nmats[0];
        }
      });

      const bones = setupRigBones(model);

      // Mount real sculpted CC0 3D Bone Skull (`skull.glb`) directly onto the Demon's Head bone!
      // Normalize out the 100x FBX/glTF armature scale so the skull sits cleanly in 1-meter units!
      if (skullGltf && bones.Head) {
        model.updateMatrixWorld(true);
        const hws = new THREE.Vector3();
        bones.Head.getWorldScale(hws);
        const invS = hws.x > 0.001 ? 1 / hws.x : 1;

        const headSocket = new THREE.Group();
        headSocket.scale.setScalar(invS);

        const sk = skullGltf.scene.clone(true);
        sk.traverse((n) => {
          if (n.isMesh) {
            n.material = boneMat;
            n.castShadow = true;
          }
        });
        sk.scale.setScalar(1.85);
        sk.position.set(0, -0.08, 0.14);

        // Vivid Glowing Emerald-Green Eyes peering from the 3D skull sockets!
        for (const side of [-1, 1]) {
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), greenEyeMat);
          orb.position.set(side * 0.12, 0.23, 0.19);
          const glow = new THREE.Sprite(eyeGlowMat);
          glow.position.set(side * 0.13, 0.23, 0.23);
          glow.scale.set(0.46, 0.46, 1);
          sk.add(orb, glow);
        }
        headSocket.add(sk);
        bones.Head.add(headSocket);
      }

      model.rotation.y = Math.PI; // face -Z chasing forward!
      model.scale.setScalar(o.scale);
      slot.add(model);
      group.add(slot);
      monkeys.push({ slot, model, bones, ...o });
    }

    return { group, monkeys };
  }

  animateMonkeys(squad, time) {
    if (!squad || !squad.monkeys) return;
    for (const mk of squad.monkeys) {
      const lp = time * 14.5 + mk.phase;
      const s = Math.sin(lp);
      const hop = Math.abs(Math.cos(lp)) * 0.44;
      mk.slot.position.set(mk.lat, hop, mk.back);

      const b = mk.bones;
      // Ferocious forward-hunched demon ape bound!
      poseBone(b.Hips, 0.52 + s * 0.16, 0, 0);
      poseBone(b.Abdomen, 0.18, 0, 0);
      poseBone(b.Torso, 0.28 + s * 0.12, s * 0.12, 0);
      poseBone(b.Head, -0.58, Math.sin(lp * 0.5) * 0.12, 0); // Skull glares fiercely straight at explorer!

      // Long clawed demon arms loping wildly forward & pounding down!
      poseBone(b.UpperArmL, -0.75 - s * 0.85, 0, -0.25);
      poseBone(b.LowerArmL, 0, -0.55 - Math.max(0, s) * 0.45, 0);
      poseBone(b.UpperArmR, -0.75 - Math.sin(lp + 0.55) * 0.85, 0, 0.25);
      poseBone(b.LowerArmR, 0, 0.55 + Math.max(0, Math.sin(lp + 0.55)) * 0.45, 0);

      // Powerful hind legs driving off the stone flagstones!
      poseBone(b.UpperLegL, s * 0.85, 0, 0);
      poseBone(b.LowerLegL, Math.max(0.1, -s * 0.9), 0, 0);
      poseBone(b.UpperLegR, Math.sin(lp + 0.55) * 0.85, 0, 0);
      poseBone(b.LowerLegR, Math.max(0.1, -Math.sin(lp + 0.55) * 0.9), 0, 0);
    }
  }
}
