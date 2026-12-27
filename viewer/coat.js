import * as THREE from 'three';

/**
 * What each pet is covered in. Fur and down stand up from the skin as a stack of thin see-through
 * layers, and scales, feathers and wet skin are a fine relief on the skin itself.
 *
 * `length` and `size` (how far apart hairs or scales are) are on the stage, where every pet is
 * about 3.4 long. `lie` is how flat the coat lies: 0 stands straight up.
 * `rough` runs from 0, a mirror, to 1. `eye` is how far the eyeball reaches from its middle.
 */
const KINDS = {
  dog: { fur: { length: 0.15, size: 0.015, lie: 1.5 }, rough: 0.9 },
  cat: { fur: { length: 0.08, size: 0.013, lie: 1.3 }, rough: 0.9 },
  small: { fur: { length: 0.12, size: 0.015, lie: 1 }, rough: 0.9 },
  hoofed: { fur: { length: 0.035, size: 0.013, lie: 1.6 }, rough: 0.8 },
  bird: { fur: { length: 0.045, size: 0.022, lie: 1.8 }, rough: 0.7, nose: 0.42 },
  poultry: { fur: { length: 0.045, size: 0.022, lie: 1.8 }, rough: 0.7, nose: 0.42 },
  reptile: { relief: { size: 0.035, depth: 0.22 }, rough: 0.55 },
  amphibian: { relief: { size: 0.03, depth: 0.07 }, rough: 0.2 },
  fish: { relief: { size: 0.06, depth: 0.08 }, rough: 0.28 },
  invertebrate: { relief: { size: 0.03, depth: 0.2 }, rough: 0.5 },
};

const PETS = {
  budgie: { eye: 0.095, eyeColour: '#120d0c' },
};

export function coatOf(pet) {
  return { eye: 0.15, ...KINDS[pet.kind], ...PETS[pet.id] };
}

/** Layers of fur for a fast phone. Slower ones get fewer (see `thin`). */
export const LAYERS = 14;
const SIDE = 48;
const CELLS = 12;

let grain;
/**
 * A block of scattered points that repeats in every direction. Red is how near the closest point is,
 * green is a random number for that point. Cutting it with the skin gives one spot per hair or scale,
 * with no seams, whatever the model's own texture layout.
 */
export function grainTexture() {
  if (grain) return grain;
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const points = Float32Array.from({ length: CELLS ** 3 * 4 }, random);
  const data = new Uint8Array(SIDE ** 3 * 2);
  const wrap = (i) => (i + CELLS) % CELLS;
  let at = 0;
  for (let z = 0; z < SIDE; z++) for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
    const [px, py, pz] = [((x + 0.5) * CELLS) / SIDE, ((y + 0.5) * CELLS) / SIDE, ((z + 0.5) * CELLS) / SIDE];
    const [cx, cy, cz] = [Math.floor(px), Math.floor(py), Math.floor(pz)];
    let best = 9;
    let who = 0;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const p = ((wrap(cz + k) * CELLS + wrap(cy + j)) * CELLS + wrap(cx + i)) * 4;
      const dx = cx + i + points[p] - px;
      const dy = cy + j + points[p + 1] - py;
      const dz = cz + k + points[p + 2] - pz;
      const d = dx * dx + dy * dy + dz * dz;
      if (d < best) { best = d; who = points[p + 3]; }
    }
    data[at++] = 255 * Math.max(0, 1 - Math.sqrt(best));
    data[at++] = 255 * who;
  }
  grain = new THREE.Data3DTexture(data, SIDE, SIDE, SIDE);
  Object.assign(grain, {
    format: THREE.RGFormat,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    wrapR: THREE.RepeatWrapping,
    generateMipmaps: true,
    unpackAlignment: 1,
    needsUpdate: true,
  });
  return grain;
}

/** Hairs are drawn out along the way the coat lies, so they read as strokes even seen from straight above. */
const COMBED = /* glsl */ `
const vec3 LIE = vec3(0.0, -0.54, -0.84);
vec3 combed(vec3 p) { return p - LIE * dot(p, LIE) * 0.8; }
`;

const PLACE = /* glsl */ `
uniform mat4 uStage; uniform mat4 uUnstage;
uniform vec4 uEye; uniform vec4 uNose; uniform float uFloor; uniform vec4 uPart;
varying vec3 vRest;
/** How long the fur is here, from 0 to 1. Short round the eyes and on ears and feet, none on the eyes and nose. */
float furAt(vec3 p) {
  float away = length(vec3(abs(p.x) - uEye.x, p.yz - uEye.yz)) / uEye.w;
  return smoothstep(0.9, 2.4, away) * mix(0.3, 1.0, smoothstep(3.0, 8.0, away))
    * mix(1.0, 0.4, smoothstep(0.25, 0.6, p.y - uEye.y))
    * smoothstep(0.7, 3.2, distance(p, uNose.xyz) / uNose.w)
    * (0.15 + 0.85 * smoothstep(0.02, 1.2, p.y - uFloor))
    * smoothstep(uPart.w * 0.75, uPart.w * 1.25 + 0.01, distance(p, uPart.xyz));
}
`;

const EYES = /* glsl */ `
varying vec3 vRest;
uniform vec4 uEye; uniform vec4 uEyeColour; uniform highp sampler3D uGrain;
float eyeNear() { return length(vec3(abs(vRest.x) - uEye.x, vRest.yz - uEye.yz)) / uEye.w; }
`;

/** Covers one animal. It must be standing. */
export class Coat {
  constructor(animal) {
    const coat = coatOf(animal.pet);
    this.coat = coat;
    this.animal = animal;
    const [mesh] = animal.meshes;
    const { eye, nose } = animal.anchors;
    const toStage = fit(mesh);
    this.uniforms = {
      uStage: { value: toStage },
      uUnstage: { value: toStage.clone().invert() },
      uEye: { value: new THREE.Vector4(Math.abs(eye.point.x), eye.point.y, eye.point.z, coat.eye) },
      uNose: { value: new THREE.Vector4(nose.point.x, nose.point.y, nose.point.z, coat.nose ?? 0.32) },
      uEyeColour: { value: new THREE.Vector4(...new THREE.Color(coat.eyeColour ?? '#000'), coat.eyeColour ? 1 : 0) },
      uFloor: { value: animal.box.min.y },
      uPart: { value: new THREE.Vector4(0, -99, 0, 0) },
      uBurn: { value: 0 },
      uGrain: { value: grainTexture() },
      uRough: { value: coat.rough },
      uRelief: { value: new THREE.Vector2(1 / ((coat.relief?.size ?? 1) * CELLS), (coat.relief?.depth ?? 0) * (coat.relief?.size ?? 0)) },
      uFur: { value: new THREE.Vector4(coat.fur?.length ?? 0, 1 / ((coat.fur?.size ?? 1) * CELLS), coat.fur?.lie ?? 0, LAYERS) },
    };
    if (coat.fur) this.grow(mesh);
  }

  /** The stack of layers. One draw call, however many there are. */
  grow(mesh) {
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.index = mesh.geometry.index;
    for (const [name, attribute] of Object.entries(mesh.geometry.attributes)) geometry.setAttribute(name, attribute);
    geometry.instanceCount = LAYERS;
    const material = new THREE.MeshLambertMaterial({ map: mesh.material.map, reflectivity: 0, transparent: true, depthWrite: false });
    // Where the hair is very short the layers would flicker against the skin.
    Object.assign(material, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    this.animal.bendSkin(material, (shader) => this.fur(shader), 'fur');
    this.layers = mesh.isSkinnedMesh ? new THREE.SkinnedMesh(geometry, material) : new THREE.Mesh(geometry, material);
    if (mesh.isSkinnedMesh) this.layers.bind(mesh.skeleton, mesh.bindMatrix);
    this.layers.position.copy(mesh.position);
    this.layers.quaternion.copy(mesh.quaternion);
    this.layers.scale.copy(mesh.scale);
    this.layers.frustumCulled = false;
    this.layers.receiveShadow = true;
    // The first thing drawn after everything solid, so water and glass still go over it.
    this.layers.renderOrder = -1;
    mesh.parent.add(this.layers);
  }

  /** Part the fur round a wound, so it can be seen, and redden the skin where it is `burnt` (how far, on the stage). `at` is on the skin in the pose the pet has now. */
  part(at, radius = 0, burnt = 0) {
    const { uPart, uStage, uBurn } = this.uniforms;
    uPart.value.set(0, -99, 0, 0);
    uBurn.value = burnt;
    if (!at) return;
    const now = this.animal.solid.geometry.attributes.position;
    const point = new THREE.Vector3();
    let nearest = 0;
    let best = Infinity;
    for (let i = 0; i < now.count; i++) {
      const d = point.fromBufferAttribute(now, i).distanceToSquared(at);
      if (d < best) [best, nearest] = [d, i];
    }
    point.fromBufferAttribute(this.animal.meshes[0].geometry.attributes.position, nearest).applyMatrix4(uStage.value);
    // Hair that grows beside the wound lies over it, so long coats need more room.
    uPart.value.set(point.x, point.y, point.z, radius + (this.coat.fur?.length ?? 0) * 1.4);
  }

  /** Fewer layers for a phone that cannot keep up. Says whether there was anything to take away. */
  thin(count) {
    if (!this.layers || this.layers.geometry.instanceCount <= count) return false;
    this.layers.geometry.instanceCount = count;
    this.uniforms.uFur.value.w = count;
    return true;
  }

  fur(shader) {
    Object.assign(shader.uniforms, this.uniforms);
    shader.vertexShader = `${PLACE}${COMBED} uniform vec4 uFur; varying float vHigh; varying float vThick;\n` + shader.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vRest = (uStage * vec4(position, 1.0)).xyz;
        vHigh = (float(gl_InstanceID) + 1.0) / uFur.w;
        vec3 out_ = normalize(mat3(uStage) * normal);
        vec3 lie = LIE;
        lie -= out_ * dot(lie, out_);
        float grown = furAt(vRest);
        float long_ = uFur.x * grown;
        transformed += mat3(uUnstage) * ((out_ + lie * uFur.z * vHigh) * vHigh * long_);
        vThick = smoothstep(0.02, 0.2, grown);`);
    shader.fragmentShader = `${EYES}${COMBED} uniform vec4 uFur; varying float vHigh; varying float vThick;\n` + shader.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 hair = texture(uGrain, combed(vRest) * uFur.y).rg;
        float tuft = texture(uGrain, combed(vRest) * uFur.y * 0.16).r;
        float reach = (0.55 + 0.45 * hair.g) * (0.5 + 0.75 * tuft);
        float edge = mix(0.38, 0.92, vHigh / reach);
        float show = smoothstep(edge - 0.12, edge + 0.12, hair.r) * (1.0 - smoothstep(0.85, 1.0, vHigh / reach)) * vThick;
        if (show < 0.03) discard;
        diffuseColor.a = show;
        diffuseColor.rgb *= mix(0.74, 0.97, vHigh) * (0.94 + 0.12 * hair.g) * (0.92 + 0.16 * tuft);`);
  }

  /** The skin itself: shine, relief, and wet eyes. */
  skin(shader) {
    Object.assign(shader.uniforms, this.uniforms);
    shader.vertexShader = `${PLACE} uniform vec4 uFur; varying float vThick;\n` + shader.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = (uStage * vec4(position, 1.0)).xyz;\nvThick = uFur.x > 0.0 ? smoothstep(0.02, 0.2, furAt(vRest)) : 0.0;');
    shader.fragmentShader = `${EYES} uniform vec4 uPart; uniform float uBurn; uniform float uRough; uniform vec2 uRelief; varying float vThick;\n` + shader.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        // Skin seen between hairs is in their shade.
        diffuseColor.rgb *= 1.0 - 0.3 * vThick;
        if (uBurn > 0.0) {
          float raw = distance(vRest, uPart.xyz) / uBurn + 0.35 * (texture(uGrain, vRest * 0.4).r - 0.5);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.62, 0.09, 0.05), vec3(0.78, 0.22, 0.13), texture(uGrain, vRest * 1.6).r), 1.0 - smoothstep(0.8, 1.0, raw));
        }
        float near_ = eyeNear();
        float inEye = 1.0 - smoothstep(0.85, 1.1, near_);
        diffuseColor.rgb = mix(diffuseColor.rgb, uEyeColour.rgb, inEye * uEyeColour.a);
        float dark = 1.0 - smoothstep(0.06, 0.2, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)));
        float wet = (1.0 - smoothstep(1.0, 1.5, near_)) * max(dark, inEye * uEyeColour.a);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(uRough, 0.06, wet);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (uRelief.y > 0.0) {
          vec3 cell = vRest * uRelief.x;
          float bump = smoothstep(0.25, 0.75, texture(uGrain, cell).r) * uRelief.y * (1.0 - wet);
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
          vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
          float det = dot(sx, r1) * faceDirection;
          vec3 slope = sign(det) * (dFdx(bump) * r1 + dFdy(bump) * r2);
          normal = normalize(abs(det) * normal - slope);
        }`);
  }
}

/**
 * From the model file's own numbers to the pet standing on the stage. For a model with bones no single
 * matrix is exact, so this is the closest one.
 */
function fit(mesh) {
  if (!mesh.isSkinnedMesh) return mesh.matrixWorld.clone();
  const { position } = mesh.geometry.attributes;
  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  const sums = Array.from({ length: 4 }, () => new Array(4).fill(0));
  const rows = Array.from({ length: 3 }, () => new Array(4).fill(0));
  for (let i = 0; i < position.count; i += 5) {
    from.fromBufferAttribute(position, i);
    mesh.getVertexPosition(i, to).applyMatrix4(mesh.matrixWorld);
    const a = [from.x, from.y, from.z, 1];
    const b = [to.x, to.y, to.z];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) sums[r][c] += a[r] * a[c];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) rows[r][c] += b[r] * a[c];
  }
  const inverse = new THREE.Matrix4().set(...sums.flat()).invert();
  const fitted = new THREE.Matrix4().set(...rows.flat(), 0, 0, 0, 0).multiply(inverse);
  fitted.elements[15] = 1;
  return fitted;
}
