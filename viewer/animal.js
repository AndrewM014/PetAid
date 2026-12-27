import * as THREE from 'three';
import { Coat } from './coat.js';
import { habits, Life, look } from './life.js';

/** 0 presses, 1 breathes, 2 swells, 3 is the throat of a frog. */
const PRESS_SLOTS = 4;
const offset = new THREE.Vector3();
const moved = new THREE.Vector3();
const turned = new THREE.Quaternion();
const spinBy = new THREE.Quaternion();

/** The bone under each place that moves with the head. The trunk stays where it is. */
const BONE_AT = { nose: 'Head', mouth: 'Head', muzzle: 'Head', eye: 'Head', neck: 'Neck3', tail: 'Tail2' };

/** Longest side of every pet on the stage, so one set of props fits them all. */
const SIZE = 3.4;
/** The dog and cat have longer models than most, and lie down. */
const RIGGED_SCALE = 1.95;

/**
 * Wraps one animal model: poses it, finds places on its surface, and lets
 * effects push the skin in or out (compressions, breathing, swelling).
 *
 * The dog and cat have a skeleton (scripts/rig-models.py) and can lie down.
 * Every other pet is a still model with a few places marked in pets.json.
 */
export class Animal {
  constructor(gltf, pet) {
    this.pet = pet;
    this.species = pet.id;
    this.hand = pet.hand;
    this.root = new THREE.Group();
    this.model = gltf.scene;
    this.root.add(this.model);
    this.meshes = [];
    this.bones = {};
    this.slots = Array.from({ length: PRESS_SLOTS }, () => ({
      point: { value: new THREE.Vector3() },
      push: { value: new THREE.Vector3() },
      radius: { value: 1 },
    }));

    this.model.traverse((node) => {
      if (node.isBone) this.bones[node.name] = node;
      if (!node.isMesh) return;
      node.castShadow = true;
      node.receiveShadow = true;
      node.frustumCulled = false;
      this.meshes.push(node);
    });
    this.rigged = Boolean(this.bones.Head);
    this.life = this.rigged ? null : new Life(this);
    this.habit = habits(pet);
    for (const mesh of this.meshes) {
      this.prepareMaterial(mesh.material);
      // Without this the shadow would not move with the skin.
      mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
      this.bendSkin(mesh.customDepthMaterial);
    }
    this.loadedPose = Object.fromEntries(Object.entries(this.bones).map(([name, bone]) => [name, bone.quaternion.clone()]));
    this.raycaster = new THREE.Raycaster();
    this.raycaster.far = 30;
    this.pose('stand');
    this.coat = new Coat(this);
  }

  prepareMaterial(material) {
    material.metalness = 0;
    material.roughness = 0.85;
    material.side = THREE.DoubleSide;
    if (material.map) material.map.anisotropy = 4;
    this.bendSkin(material, (shader) => this.coat.skin(shader), 'skin');
  }

  /** Lets the vertex shader push the skin around a few points, and move a still pet. */
  bendSkin(material, also, name = '') {
    // three.js shares programs by the text of this function, which is the same for skin, fur and shadow.
    material.customProgramCacheKey = () => name + (this.rigged ? 'bones' : 'still');
    material.onBeforeCompile = (shader) => {
      also?.(shader);
      let uniforms = '';
      let body = '';
      this.slots.forEach((slot, i) => {
        shader.uniforms[`uPoint${i}`] = slot.point;
        shader.uniforms[`uPush${i}`] = slot.push;
        shader.uniforms[`uRadius${i}`] = slot.radius;
        uniforms += `uniform vec3 uPoint${i}; uniform vec3 uPush${i}; uniform float uRadius${i};\n`;
        body += `{ vec3 away = transformed - uPoint${i};
          transformed += uPush${i} * exp(-dot(away, away) / (uRadius${i} * uRadius${i})); }\n`;
      });
      shader.vertexShader = uniforms + shader.vertexShader.replace(
        '#include <skinning_vertex>',
        `#include <skinning_vertex>\n${body}`,
      );
      this.life?.install(shader);
    };
  }

  /** 'stand', or 'side' for lying with the right side down (dog and cat only). */
  pose(name) {
    this.poseName = name;
    for (const [key, bone] of Object.entries(this.bones)) bone.quaternion.copy(this.loadedPose[key]);
    this.root.position.set(0, 0, 0);
    this.root.rotation.set(0, 0, 0);
    this.root.scale.setScalar(1);
    const lying = name === 'side';
    if (this.rigged) {
      this.root.scale.setScalar(RIGGED_SCALE);
      this.root.updateMatrixWorld(true);
      if (lying) this.lieDown();
    } else {
      if (lying) throw new Error(`${this.species} cannot lie down`);
      const size = this.bounds().getSize(new THREE.Vector3());
      this.root.scale.setScalar(SIZE / Math.max(size.y, size.z, size.x * 0.8));
    }
    const box = this.bounds();
    this.root.position.y = -box.min.y - (lying ? 0.05 : 0);
    if (this.pet.kind === 'fish') this.root.position.y += 0.55;
    this.root.updateMatrixWorld(true);
    this.box = this.bounds();
    this.rest = {};
    for (const [key, bone] of Object.entries(this.bones)) this.rest[key] = bone.quaternion.clone();
    this.restInverse = {};
    for (const [key, bone] of Object.entries(this.bones)) this.restInverse[key] = bone.matrixWorld.clone().invert();
    this.findAxes();
    this.shake = 0;
    this.jolt = 0;
    this.joy = 1;
    this.clearPush();
    this.solidify();
    this.anchors = this.rigged ? this.findAnchors(lying) : this.markedAnchors();
  }

  /**
   * A copy of the skin as it is posed now, in the world, to measure against.
   * Asking the skinned model itself works out every corner again for every question, which took seconds on a phone.
   */
  solidify() {
    this.solid?.geometry.dispose();
    const points = [];
    const index = [];
    const vertex = new THREE.Vector3();
    for (const mesh of this.meshes) {
      const start = points.length / 3;
      const { position } = mesh.geometry.attributes;
      for (let i = 0; i < position.count; i++) points.push(...mesh.getVertexPosition(i, vertex).applyMatrix4(mesh.matrixWorld));
      for (const i of mesh.geometry.index.array) index.push(start + i);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    geometry.setIndex(index);
    this.solid = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  }

  /** The highest point of the skin above each place of a grid, or undefined where there is none. */
  heights(xs, zs) {
    const { position } = this.solid.geometry.attributes;
    const index = this.solid.geometry.index.array;
    const found = new Array(xs.length * zs.length);
    const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const first = (list, from) => { const i = list.findIndex((v) => v >= from); return i < 0 ? list.length : i; };
    for (let t = 0; t < index.length; t += 3) {
      a.fromBufferAttribute(position, index[t]);
      b.fromBufferAttribute(position, index[t + 1]);
      c.fromBufferAttribute(position, index[t + 2]);
      const area = (b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z);
      if (Math.abs(area) < 1e-10) continue;
      const right = Math.max(a.x, b.x, c.x);
      const front = Math.max(a.z, b.z, c.z);
      for (let i = first(xs, Math.min(a.x, b.x, c.x)); i < xs.length && xs[i] <= right; i++) {
        for (let k = first(zs, Math.min(a.z, b.z, c.z)); k < zs.length && zs[k] <= front; k++) {
          const u = ((xs[i] - a.x) * (c.z - a.z) - (c.x - a.x) * (zs[k] - a.z)) / area;
          const v = ((b.x - a.x) * (zs[k] - a.z) - (xs[i] - a.x) * (b.z - a.z)) / area;
          if (u < 0 || v < 0 || u + v > 1) continue;
          const y = a.y + u * (b.y - a.y) + v * (c.y - a.y);
          const at = k * xs.length + i;
          if (found[at] === undefined || y > found[at]) found[at] = y;
        }
      }
    }
    return found;
  }

  /** Real bounds of the skin as it is posed now. */
  bounds() {
    this.root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    const vertex = new THREE.Vector3();
    for (const mesh of this.meshes) {
      mesh.skeleton?.update();
      for (let i = 0; i < mesh.geometry.attributes.position.count; i += 3) {
        box.expandByPoint(mesh.getVertexPosition(i, vertex).applyMatrix4(mesh.matrixWorld));
      }
    }
    return box;
  }

  /** Turn a bone about an axis of the world, taking everything below it along. */
  turn(name, axis, degrees) {
    const bone = this.bones[name];
    if (!bone) return;
    const parent = bone.parent.getWorldQuaternion(new THREE.Quaternion());
    const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...axis), THREE.MathUtils.degToRad(degrees));
    bone.quaternion.premultiply(parent.clone().invert().multiply(turn).multiply(parent));
    bone.updateMatrixWorld(true);
  }

  /** Right side on the floor, spine towards -x, legs towards +x. */
  lieDown() {
    this.root.rotation.z = Math.PI / 2;
    this.root.updateMatrixWorld(true);
    const cat = this.species === 'cat';
    const across = [0, 0, 1];
    const level = [1, 0, 0];
    const upright = [0, 1, 0];
    // The upper legs drop towards the floor, a little apart from the lower ones.
    this.turn('FrontUpperLegL', across, -20);
    this.turn('FrontUpperLegL', upright, -10);
    this.turn('FrontUpperLegR', upright, 12);
    this.turn('BackUpperLegL', across, -18);
    this.turn('BackUpperLegL', upright, 8);
    this.turn('BackUpperLegR', upright, -10);
    // The neck lets the head rest on the floor, and reaches forward for an open airway.
    this.turn('Neck1', level, cat ? 10 : 16);
    this.turn('Neck1', upright, cat ? -4 : 14);
    this.turn('Head', level, cat ? -4 : -8);
    this.turn('Tail1', level, -14);
  }

  bone(name) {
    return this.bones[name].getWorldPosition(new THREE.Vector3());
  }

  between(a, b, t) {
    return this.bone(a).lerp(this.bone(b), t);
  }

  /** The point where a line from outside, aimed at `centre`, meets the skin. */
  surface(centre, direction) {
    const dir = new THREE.Vector3(...direction).normalize();
    this.raycaster.set(centre.clone().addScaledVector(dir, 8), dir.clone().negate());
    const hit = this.raycaster.intersectObject(this.solid, false)[0];
    return { point: hit ? hit.point : centre.clone(), normal: dir };
  }

  /** The outside of the left front leg at this height. Legs are rarely exactly where they were marked. */
  onLeg(near) {
    const { position } = this.solid.geometry.attributes;
    const v = new THREE.Vector3();
    const band = [];
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i);
      if (Math.abs(v.y - near.y) < 0.1 && v.x > 0.04 && Math.abs(v.z - near.z) < 0.8) band.push(v.clone());
    }
    const score = (p) => p.x - 1.4 * Math.abs(p.z - near.z);
    const best = band.reduce((a, b) => (a && score(a) >= score(b) ? a : b), null);
    if (!best) return this.surface(near, [1, 0, 0]);
    const limb = band.filter((p) => p.distanceTo(best) < 0.2);
    const z = limb.reduce((sum, p) => sum + p.z, 0) / limb.length;
    const spot = this.surface(new THREE.Vector3(0, near.y, z), [1, 0, 0]);
    // A ray can slip past the leg and land on the far one.
    return spot.point.x > best.x - 0.25 ? spot : { point: best, normal: spot.normal };
  }

  /** How far the skin reaches either side of a place, to wrap something round it. */
  girth({ point }) {
    const { position } = this.solid.geometry.attributes;
    let low = 0;
    let high = 0;
    for (let i = 0; i < position.count; i++) {
      if (Math.abs(position.getY(i) - point.y) > 0.12 || Math.abs(position.getX(i) - point.x) > 0.5) continue;
      const z = position.getZ(i) - point.z;
      if (Math.abs(z) > 0.45) continue;
      low = Math.min(low, z);
      high = Math.max(high, z);
    }
    return high - low;
  }

  /** Places on a still pet, from the marks in pets.json. */
  markedAnchors() {
    const { eye, nose, body, foot } = this.pet;
    const scale = this.root.scale.y;
    const place = ([y, z], dy = 0, dz = 0) =>
      new THREE.Vector3(0, (y + dy) * scale + this.root.position.y, (z + dz) * scale);
    const left = [1, 0, 0];
    const half = (this.box.max.y - this.box.min.y) / scale / 2;
    const eyeSpot = this.surface(place(eye), left);
    const noseTip = this.surface(place(nose, 0, -0.02), [0, 0, 1]);
    // Heads that look aside are off the middle, so follow the eye instead.
    const mouth = this.surface(place(nose, 0, -0.05), left);
    const middle = this.surface(place(body), left);
    const leg = foot ? this.onLeg(place(foot, half * 0.14)) : middle;
    const back = this.surface(place(body), [0.12, 1, half > 0.75 ? -0.7 : -0.1]);
    return {
      chest: this.surface(place(body, 0, Math.min(0.12, (nose[1] - body[1]) * 0.25)), left),
      heart: middle,
      flank: middle,
      belly: this.surface(place(body), [0.25, -1, 0]),
      bellySide: this.surface(place(body, -half * 0.25), left),
      shoulders: this.surface(place([(body[0] + eye[0]) / 2, body[1] + (eye[1] - body[1]) * 0.35]), [0, 1, 0]),
      underRibs: this.surface(place(body, 0, 0.1), [0.15, -1, 0.1]),
      neck: this.surface(place([(body[0] + eye[0]) / 2, (body[1] + eye[1]) / 2]), left),
      throat: this.surface(place([nose[0] - 0.05, nose[1] - 0.16]), [0.2, -1, 0.35]),
      back,
      nose: noseTip,
      mouth,
      muzzle: mouth,
      eye: { point: eyeSpot.point, normal: new THREE.Vector3(1, 0.1, 0.4).normalize() },
      leg,
      paw: foot ? this.onLeg(place(foot)) : middle,
      hindLeg: this.surface(place(body, -half * 0.35, -0.3), left),
      thigh: this.surface(place(body, -half * 0.2, -0.3), left),
      tail: this.surface(new THREE.Vector3(0, (this.box.min.y + this.box.max.y) / 2, this.box.min.z + 0.35), left),
    };
  }

  findAnchors(lying) {
    for (const mesh of this.meshes) {
      mesh.skeleton.update();
      mesh.computeBoundingSphere();
      mesh.computeBoundingBox();
    }
    const up = [0, 1, 0];
    // The left side faces the camera while standing, and faces up while lying.
    const side = lying ? up : [1, 0, 0];
    const under = lying ? [1, 0.25, 0] : [0.25, -1, 0];
    const spine = lying ? [-1, 0.4, 0] : up;
    // `down` is towards the belly and legs, in either pose.
    const down = lying ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, -1, 0);
    const at = (point, amount, forward = 0) => point.clone().addScaledVector(down, amount).add(new THREE.Vector3(0, 0, forward));
    const chest = this.between('Torso2', 'Torso3', 0.55);
    const head = this.bone('Head');
    const nose = this.noseTip();
    const toNose = nose.point.clone().sub(head);
    const eyeAt = head.clone().addScaledVector(toNose, this.species === 'cat' ? 0.55 : 0.42)
      .addScaledVector(down, this.species === 'cat' ? -0.12 : -0.2);
    const eye = this.surface(eyeAt, lying ? up : [1, 0, 0.15]);
    return {
      chest: this.surface(at(chest, 0.15), side),
      heart: this.surface(at(chest, 0.35, 0.1), side),
      flank: this.surface(this.between('Back', 'Torso', 0.7), side),
      belly: this.surface(this.between('Back', 'Torso', 0.75), under),
      bellySide: this.surface(at(this.between('Torso', 'Torso2', 0.35), 0.25), side),
      shoulders: this.surface(this.between('Torso2', 'Torso3', 0.8), spine),
      back: this.surface(this.between('Torso', 'Torso2', 0.5), spine),
      underRibs: this.surface(this.between('Torso', 'Torso2', 0.6), under),
      neck: this.surface(this.between('Neck1', 'Neck3', 0.5), side),
      nose,
      mouth: this.surface(head.clone().addScaledVector(toNose, 0.8).addScaledVector(down, 0.12), side),
      muzzle: this.surface(head.clone().addScaledVector(toNose, 0.72), side),
      eye: { point: eye.point, normal: new THREE.Vector3(...(lying ? [0, 1, 0.3] : [1, 0.1, 0.5])).normalize() },
      leg: this.surface(this.between('FrontLowerLegL', 'IKFrontLegL', 0.45), side),
      paw: this.surface(this.bone('FFL'), lying ? up : [0.6, 0.3, 1]),
      hindLeg: this.surface(this.between('BackUpperLegL', 'BackLowerLegL', 0.6), side),
      thigh: this.surface(this.bone('BackUpperLegL'), lying ? [1, 0.6, 0.2] : [0.5, 0, 1]),
      tail: this.surface(this.bone('Tail2'), side),
    };
  }

  /** The most forward point of the head. */
  noseTip() {
    const point = new THREE.Vector3(0, 0, -Infinity);
    const vertex = new THREE.Vector3();
    const head = this.bone('Head');
    for (const mesh of this.meshes) {
      for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
        mesh.getVertexPosition(i, vertex).applyMatrix4(mesh.matrixWorld);
        if (vertex.z > point.z && vertex.distanceTo(head) < 1.4) point.copy(vertex);
      }
    }
    return { point, normal: new THREE.Vector3(0, 0, 1) };
  }

  /** Push the skin around a world point along a world direction. */
  push(slot, point, direction, radius) {
    const mesh = this.meshes[0];
    const inverse = new THREE.Matrix4().copy(mesh.matrixWorld).invert();
    this.slots[slot].point.value.copy(point).applyMatrix4(inverse);
    const origin = new THREE.Vector3().applyMatrix4(inverse);
    this.slots[slot].push.value.copy(direction).applyMatrix4(inverse).sub(origin);
    const scale = new THREE.Vector3().setFromMatrixScale(mesh.matrixWorld);
    this.slots[slot].radius.value = radius / Math.abs(scale.y);
  }

  clearPush() {
    for (const slot of this.slots) slot.push.value.set(0, 0, 0);
  }

  /** How hard the pet shakes, from an effect. Kept until the next pose. */
  tremble(amount) {
    this.shake = amount;
  }

  /**
   * One moment of natural movement. `time` never restarts between steps.
   * `ease` is 1 for a pet at ease, lower while it is being treated, and 0 when it must lie still.
   */
  live(time, ease) {
    if (!this.rigged) {
      this.life.update(time, ease, this.shake * 0.35);
      if (this.habit.throat) {
        const { point, normal } = this.anchors.throat;
        this.push(3, point, offset.copy(normal).multiplyScalar((0.5 + 0.5 * Math.sin(time * 15)) * this.habit.throat * Math.min(1, ease * 3)), 0.35);
      }
      return;
    }
    for (const [name, bone] of Object.entries(this.bones)) bone.quaternion.copy(this.rest[name]);
    const { habit } = this;
    if (ease > 0 && this.poseName === 'stand') {
      const aim = look(habit, time);
      ['Neck1', 'Neck3', 'Head'].forEach((name, i) => {
        const share = [0.25, 0.3, 0.45][i] * ease;
        this.spin(name, 'up', aim.yaw * share);
        this.spin(name, 'across', aim.pitch * share);
        this.spin(name, 'along', aim.roll * share);
      });
      const swish = Math.sin(time * 0.31) * 0.3 + 0.7;
      ['Tail1', 'Tail2', 'Tail3'].forEach((name, i) => {
        this.spin(name, 'up', Math.sin(time * habit.tailRate * this.joy - i * 0.8) * habit.tail * ease * swish * (0.4 + i * 0.3) * this.joy);
      });
    }
    if (this.jolt) {
      // The whole body gives a little under each compression.
      this.spin('Neck1', 'across', this.jolt * 0.05);
      this.spin('Head', 'across', -this.jolt * 0.07);
      for (const leg of ['FrontUpperLegL', 'FrontUpperLegR']) this.spin(leg, 'across', this.jolt * 0.06);
      this.spin('BackUpperLegL', 'across', -this.jolt * 0.03);
    }
    if (this.shake) this.fit(time);
  }

  /** A seizure: stiff jerks through the neck and paddling legs. */
  fit(time) {
    const { shake } = this;
    const jerk = (rate, phase) => Math.sin(time * rate + phase) * (0.65 + 0.35 * Math.sin(time * 2.1 + phase));
    const lying = this.poseName === 'side';
    for (const [i, name] of ['Neck1', 'Neck3', 'Head', 'Tail2'].entries()) this.spin(name, 'across', jerk(26 + i * 2, i * 1.7) * shake * 0.7);
    [['Front', 'L', 0], ['Front', 'R', 2.4], ['Back', 'L', 3.4], ['Back', 'R', 0.9]].forEach(([end, side, phase]) => {
      const paddle = lying ? jerk(13, phase) * shake * 3.6 : jerk(29, phase) * shake * 0.5;
      this.spin(`${end}UpperLeg${side}`, 'across', paddle);
      this.spin(`${end}LowerLeg${side}`, 'across', Math.max(0, jerk(13, phase - 0.9)) * shake * (lying ? 3.4 : 0.4) * (end === 'Front' ? 1 : -1));
    });
  }

  /** Turn a bone about the pet's own up, across or along line, on top of its pose. */
  spin(name, axis, angle) {
    const bone = this.bones[name];
    if (bone) bone.quaternion.multiply(spinBy.setFromAxisAngle(this.axes[name][axis], angle));
  }

  /** The pet's own directions as each bone sees them in this pose. */
  findAxes() {
    const pet = this.root.getWorldQuaternion(new THREE.Quaternion());
    this.axes = Object.fromEntries(Object.entries(this.bones).map(([name, bone]) => {
      const toBone = bone.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(pet);
      const axis = (x, y, z) => new THREE.Vector3(x, y, z).applyQuaternion(toBone);
      return [name, { up: axis(0, 1, 0), across: axis(1, 0, 0), along: axis(0, 0, 1) }];
    }));
  }

  /** How far a place on the skin has moved from rest, as a matrix for whatever is fixed there. */
  carry(place, matrix) {
    if (this.rigged) {
      const bone = this.bones[BONE_AT[place]];
      if (!bone) return matrix.identity();
      return matrix.multiplyMatrices(bone.matrixWorld, this.restInverse[bone.name]);
    }
    const at = this.anchors[place].point;
    const local = this.root.worldToLocal(offset.copy(at));
    this.life.follow(local, moved, turned);
    this.root.localToWorld(moved);
    return matrix.makeRotationFromQuaternion(turned).setPosition(moved.sub(offset.copy(at).applyQuaternion(turned)));
  }

  /** Remember this pose, so the next one can be reached smoothly. */
  snapshot() {
    return {
      bones: Object.fromEntries(Object.entries(this.bones).map(([name, bone]) => [name, bone.quaternion.clone()])),
      position: this.root.position.clone(),
      quaternion: this.root.quaternion.clone(),
    };
  }

  /** Roll from one pose to the other. `t` runs from 0 to 1. */
  blend(from, to, t) {
    for (const [name, bone] of Object.entries(this.bones)) bone.quaternion.slerpQuaternions(from.bones[name], to.bones[name], t);
    this.root.quaternion.slerpQuaternions(from.quaternion, to.quaternion, t);
    this.root.position.lerpVectors(from.position, to.position, t);
  }
}
