import * as THREE from 'three';

/**
 * Small natural movement for the pets that have no skeleton: they look round,
 * swish or bob the tail, shift their weight, and fish swim.
 *
 * The same sums run twice. The graphics card bends the skin, and `follow`
 * works out where one point went, so labels and props stay on the skin.
 *
 * `neck` is how far from the middle of the body to the eye the neck bends.
 * `hold` is how long the pet looks one way and `turn` how fast it looks away,
 * in seconds. Angles are in radians, and other sizes in the model's own space (about 2 long).
 */
const KINDS = {
  dog: { yaw: 0.3, pitch: 0.12, roll: 0.1, hold: 2.8, turn: 0.55, tail: 0.3, tailRate: 3.4 },
  cat: { yaw: 0.34, pitch: 0.12, roll: 0.05, hold: 3.2, turn: 0.45, tail: 0.32, tailRate: 1.5 },
  small: { neck: 0.5, yaw: 0.34, pitch: 0.13, roll: 0.06, hold: 2, turn: 0.28, tail: 0.05, tailRate: 1.3, sniff: 0.022, ears: 0.05 },
  bird: { neck: 0.55, yaw: 0.55, pitch: 0.16, roll: 0.26, hold: 1.3, turn: 0.13, tail: 0.015, tailRate: 2, tailBob: 0.05, lean: 0.02 },
  poultry: { neck: 0.45, yaw: 0.5, pitch: 0.2, roll: 0.16, hold: 1.2, turn: 0.15, tail: 0.02, tailRate: 2, tailBob: 0.02, lean: 0.015 },
  reptile: { neck: 0.6, yaw: 0.26, pitch: 0.12, roll: 0.03, hold: 4.2, turn: 0.8, tail: 0.07, tailRate: 0.8 },
  amphibian: { neck: 0.6, yaw: 0.16, pitch: 0.07, roll: 0, hold: 4.6, turn: 0.6, tail: 0.06, tailRate: 0.9, throat: 0.05 },
  fish: { swim: 0.13, swimRate: 5 },
  invertebrate: { neck: 0.6, yaw: 0.1, pitch: 0.06, roll: 0, hold: 3.4, turn: 0.9, tail: 0, tailRate: 1, bob: 0.02 },
  hoofed: { neck: 0.35, yaw: 0.26, pitch: 0.12, roll: 0.05, hold: 3.2, turn: 0.75, tail: 0.13, tailRate: 1.9, lean: 0.012, ears: 0.05 },
};

const PETS = {
  hedgehog: { neck: 0.7, sniff: 0.035, yaw: 0.2 },
  'guinea-pig': { neck: 0.65, yaw: 0.16, tail: 0 },
  hamster: { neck: 0.6, yaw: 0.24, tail: 0 },
  chinchilla: { tail: 0.08 },
  goose: { neck: 0.35 },
  duck: { neck: 0.5 },
  tortoise: { neck: 0.76, yaw: 0.2, tail: 0 },
  turtle: { neck: 0.66, yaw: 0.24, tail: 0 },
  'corn-snake': { neck: 0.72, yaw: 0.12, pitch: 0.05, tail: 0 },
  'ball-python': { neck: 0.72, yaw: 0.3, tail: 0 },
  boa: { neck: 0.72, yaw: 0.3, tail: 0 },
  axolotl: { tail: 0.12, tailRate: 1.4 },
  toad: { tail: 0 },
  'tree-frog': { tail: 0 },
  tarantula: { yaw: 0, pitch: 0, bob: 0.035 },
  'hermit-crab': { yaw: 0.06, bob: 0.02 },
  'land-snail': { yaw: 0.24, pitch: 0.1, turn: 1.6, bob: 0 },
  mantis: { neck: 0.85, yaw: 0.6, turn: 0.3, lean: 0.05 },
  angelfish: { swim: 0.07, swimRate: 3.4 },
  discus: { swim: 0.07, swimRate: 3.4 },
  betta: { swim: 0.2, swimRate: 4 },
  'neon-tetra': { swim: 0.1, swimRate: 9 },
  guppy: { swim: 0.13, swimRate: 8 },
  sheep: { neck: 0.5, tail: 0.04 },
  pig: { neck: 0.6, yaw: 0.16, tail: 0.07, tailRate: 5 },
};

export const habits = (pet) => ({ ...KINDS[pet.kind], ...PETS[pet.id] });

const smooth = (a, b, x) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
/** The same random number each time for the same step, from -1 to 1. */
const chance = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
};

/** Where the head points now. It holds still, then looks somewhere else. */
export function look(habit, time) {
  const step = Math.floor(time / habit.hold);
  const t = smooth(0, habit.turn, time - step * habit.hold);
  const aim = (n, seed) => (n < 1 ? 0 : chance(n * 3 + seed));
  const now = (seed) => THREE.MathUtils.lerp(aim(step - 1, seed), aim(step, seed), t);
  const sniffing = habit.sniff && chance(step + 50) > -0.2 ? Math.sin(time * 34) * habit.sniff * smooth(0.6, 0.9, time % habit.hold) : 0;
  return { yaw: now(1) * habit.yaw, pitch: now(2) * habit.pitch + sniffing, roll: now(3) * habit.roll };
}

const GLSL = /* glsl */ `
uniform mat4 uToPet; uniform mat4 uFromPet;
uniform vec4 uNeck; uniform vec2 uNeckDir; uniform vec3 uLook; uniform vec2 uFeet;
uniform vec4 uTail; uniform float uTailLift; uniform vec4 uSwim; uniform vec3 uLean; uniform vec3 uEars;
vec2 petTurn(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
float petHead(vec3 p) {
  return smoothstep(0.0, uNeck.w, dot(p.yz - uNeck.yz, uNeckDir)) * smoothstep(uFeet.x, uFeet.y, p.y);
}
vec3 petRotate(vec3 v, float w) {
  v.zx = petTurn(v.zx, uLook.x * w);
  v.yz = petTurn(v.yz, uLook.y * w);
  v.xy = petTurn(v.xy, uLook.z * w);
  return v;
}
vec3 petMove(vec3 p) {
  float w = petHead(p);
  float planted = smoothstep(uFeet.x, uFeet.y, p.y);
  float s = clamp((uTail.x - p.z) / uTail.y, 0.0, 1.0);
  p.x += uTail.z * s * s * sin(uTail.w - s * 2.0);
  p.y += uTailLift * s * s;
  float b = uSwim.w - p.z;
  p.x += uSwim.x * (0.1 + 0.28 * b * b) * sin(uSwim.y * b - uSwim.z);
  p.z += uEars.y * smoothstep(uEars.x, uEars.x + 0.3, p.y) * (p.x > 0.0 ? 1.0 : 0.25) * w;
  p = uNeck.xyz + petRotate(p - uNeck.xyz, w);
  return p + uLean * planted;
}
`;

/** Moves one still pet. Uniforms are shared by its skin and its shadow. */
export class Life {
  constructor(animal) {
    const { pet, meshes, root } = animal;
    this.habit = habits(pet);
    this.kind = pet.kind;
    const vec2 = (x, y) => ({ value: new THREE.Vector2(x, y) });
    const vec4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });

    // Read the skin once, in the pet's own space.
    root.updateMatrixWorld(true);
    const toPet = root.matrixWorld.clone().invert().multiply(meshes[0].matrixWorld);
    const points = [];
    const position = meshes[0].geometry.attributes.position;
    for (let i = 0; i < position.count; i += 2) points.push(new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(toPet));
    const box = new THREE.Box3().setFromPoints(points);
    const base = tailBase(points, box);

    const [ey, ez] = pet.eye;
    const [by, bz] = pet.body;
    const t = this.habit.neck ?? 0.5;
    const ny = by + (ey - by) * t;
    const nz = bz + (ez - bz) * t;
    const far = Math.hypot(ey - ny, ez - nz) || 1;
    const foot = pet.foot?.[0] ?? box.min.y;
    this.uniforms = {
      uToPet: { value: toPet },
      uFromPet: { value: toPet.clone().invert() },
      uNeck: vec4(0, ny, nz, far * 0.95),
      uNeckDir: vec2((ey - ny) / far, (ez - nz) / far),
      uLook: { value: new THREE.Vector3() },
      uFeet: vec2(foot, foot + Math.max(0.12, (ny - foot) * 0.6)),
      uTail: vec4(base, Math.max(0.05, base - box.min.z), 0, 0),
      uTailLift: { value: 0 },
      uSwim: vec4(0, 3.1, 0, box.max.z),
      uLean: { value: new THREE.Vector3() },
      uEars: { value: new THREE.Vector3(ey + 0.14, 0, 0) },
    };
  }

  /** `amount` is 1 for a pet at ease and 0 for one that must not move. */
  update(time, amount, shake = 0) {
    const { uLook, uTail, uTailLift, uSwim, uLean, uEars } = this.uniforms;
    const habit = this.habit;
    if (this.kind === 'fish') {
      // The phase never depends on `amount`, so the tail does not jump between steps.
      uSwim.value.x = habit.swim * (0.35 + 0.65 * amount) * (amount > 0 ? 1 : 0);
      uSwim.value.z = time * habit.swimRate;
    } else {
      const aim = look(habit, time);
      uLook.value.set(aim.yaw, aim.pitch, aim.roll).multiplyScalar(amount);
      uTail.value.z = habit.tail * amount * (0.65 + 0.35 * Math.sin(time * 0.43));
      uTail.value.w = time * habit.tailRate;
      uTailLift.value = (habit.tailBob ?? 0) * amount * Math.max(0, Math.sin(time * 2.4)) ** 3;
      const flick = Math.max(0, Math.sin(time * 1.1 + 2)) ** 24;
      uEars.value.y = (habit.ears ?? 0) * amount * flick * Math.sin(time * 26);
    }
    const lean = (habit.lean ?? 0.006) * amount;
    uLean.value.set(
      Math.sin(time * 0.7) * lean + Math.sin(time * 41) * shake,
      Math.sin(time * 1.3) * (habit.bob ?? 0) * amount + Math.sin(time * 53) * shake * 0.4,
      Math.sin(time * 0.47 + 1) * lean + Math.sin(time * 37) * shake * 0.5,
    );
  }

  /** Where a point of the resting pet is now, and how far it has turned. Same sums as petMove. */
  follow(point, position, quaternion) {
    const u = Object.fromEntries(Object.entries(this.uniforms).map(([name, { value }]) => [name, value]));
    const p = position.copy(point);
    const planted = smooth(u.uFeet.x, u.uFeet.y, p.y);
    const w = smooth(0, u.uNeck.w, (p.y - u.uNeck.y) * u.uNeckDir.x + (p.z - u.uNeck.z) * u.uNeckDir.y) * planted;
    const s = THREE.MathUtils.clamp((u.uTail.x - p.z) / u.uTail.y, 0, 1);
    p.x += u.uTail.z * s * s * Math.sin(u.uTail.w - s * 2);
    p.y += u.uTailLift * s * s;
    const b = u.uSwim.w - p.z;
    p.x += u.uSwim.x * (0.1 + 0.28 * b * b) * Math.sin(u.uSwim.y * b - u.uSwim.z);
    const about = (x, y, z, angle) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(x, y, z), angle);
    quaternion.copy(about(0, 0, 1, u.uLook.z * w)).multiply(about(1, 0, 0, u.uLook.y * w)).multiply(about(0, 1, 0, u.uLook.x * w));
    const neck = new THREE.Vector3(0, u.uNeck.y, u.uNeck.z);
    p.sub(neck).applyQuaternion(quaternion).add(neck).addScaledVector(u.uLean, planted);
  }

  /** Adds the movement to a material's shader. */
  install(shader) {
    Object.assign(shader.uniforms, this.uniforms);
    shader.vertexShader = GLSL + shader.vertexShader
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        { vec3 at = (uToPet * vec4(position, 1.0)).xyz;
          objectNormal = mat3(uFromPet) * petRotate(mat3(uToPet) * objectNormal, petHead(at)); }`)
      .replace('#include <project_vertex>', `transformed = (uFromPet * vec4(petMove((uToPet * vec4(transformed, 1.0)).xyz), 1.0)).xyz;
        #include <project_vertex>`);
  }
}

/** Where the tail starts: the first slice from the back that is as wide as a body. */
function tailBase(points, box) {
  const count = 40;
  const long = box.max.z - box.min.z;
  const wide = new Array(count).fill(0);
  for (const p of points) {
    const i = Math.min(count - 1, Math.floor(((p.z - box.min.z) / long) * count));
    wide[i] = Math.max(wide[i], Math.abs(p.x));
  }
  const most = Math.max(...wide);
  const body = wide.findIndex((w) => w > most * 0.45);
  return box.min.z + (body / count) * long + long * 0.04;
}
