import * as THREE from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { COLOURS, material, mesh } from './props.js';

const FINGERS = ['index', 'middle', 'ring', 'pinky'];
const JOINTS = ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'];
/** Metres to the stage's units: about one unit from wrist to fingertip. */
const SCALE = 5.7;
const X = new THREE.Vector3(1, 0, 0);

let model = null;

/**
 * Turns the file into the hand every effect uses: palm facing -y, fingers to
 * +z, thumb on +x. In the file all joints are loose, so each finger is chained here.
 */
export function prepareHand(gltf) {
  const root = new THREE.Group();
  root.add(gltf.scene);
  gltf.scene.applyMatrix4(new THREE.Matrix4().makeBasis(
    new THREE.Vector3(0, SCALE, 0),
    new THREE.Vector3(0, 0, -SCALE),
    new THREE.Vector3(-SCALE, 0, 0),
  ));
  root.updateMatrixWorld(true);
  const joint = (name) => gltf.scene.getObjectByName(name);
  for (const finger of [...FINGERS.map((f) => `${f}-finger`), 'thumb']) {
    const chain = JOINTS.map((j) => joint(`${finger}-${j}`)).filter(Boolean);
    joint('wrist').attach(chain[0]);
    for (let i = 1; i < chain.length; i++) chain[i - 1].attach(chain[i]);
  }
  root.updateMatrixWorld(true);
  // Centre the palm, where the old hands had their middle.
  const middle = joint('middle-finger-metacarpal').getWorldPosition(new THREE.Vector3())
    .lerp(joint('middle-finger-phalanx-proximal').getWorldPosition(new THREE.Vector3()), 0.55);
  gltf.scene.position.sub(middle);
  root.updateMatrixWorld(true);
  const wrist = joint('wrist').getWorldPosition(new THREE.Vector3());
  root.traverse((node) => {
    // The hand's own axes, seen from each joint.
    if (node.isBone) node.userData.across = X.clone().applyQuaternion(node.getWorldQuaternion(new THREE.Quaternion()).invert()).toArray();
    if (node.isMesh) {
      node.material = material(COLOURS.glove, { roughness: 0.42 });
      node.castShadow = node.receiveShadow = true;
      node.frustumCulled = false;
    }
  });
  model = { root, wrist };
}

/** Rolled glove edge and a sleeve, from the wrist back along -z. The sleeve fades out, so no arm ends in mid-air. */
function cuff(length) {
  const group = new THREE.Group();
  const lathe = (points, colour, fade) => {
    const geometry = new THREE.LatheGeometry(points.map(([r, z]) => new THREE.Vector2(r, z)), 20);
    if (fade) {
      const { position } = geometry.attributes;
      const tint = new Float32Array(position.count * 4).fill(1);
      for (let i = 0; i < position.count; i++) tint[i * 4 + 3] = 1 - THREE.MathUtils.smoothstep(position.getY(i), fade[0], fade[1]);
      geometry.setAttribute('color', new THREE.BufferAttribute(tint, 4));
    }
    const part = mesh(geometry, colour, { roughness: fade ? 0.9 : 0.42, transparent: Boolean(fade), vertexColors: Boolean(fade) });
    part.rotation.x = -Math.PI / 2;
    part.scale.x = 1.2;
    part.castShadow = !fade;
    group.add(part);
  };
  lathe([[0.125, -0.12], [0.135, 0], [0.15, 0.16], [0.168, 0.24], [0.182, 0.25], [0.18, 0.28], [0.15, 0.27]], COLOURS.glove);
  const steps = 8;
  const end = 0.24 + length;
  const sleeve = [[0.15, 0.2]];
  for (let i = 0; i <= steps; i++) sleeve.push([0.165 + 0.04 * (i / steps), 0.28 + (end - 0.28) * (i / steps)]);
  lathe(sleeve, '#dfe7ec', [0.28 + (end - 0.28) * 0.35, end]);
  return group;
}

/**
 * A gloved hand. The palm faces -y, the fingers point to +z, the arm leaves
 * from the wrist at -z. `curl` bends the fingers down; `bend(curl)` changes it later.
 * `wrist` bends the arm up from the back of the hand, in radians.
 */
export function hand({ curl = 0.15, thumb = 0.7, mirror = false, arm = 0.75, wrist: flex = 0 } = {}) {
  const group = new THREE.Group();
  const skin = clone(model.root);
  const joints = [];
  skin.traverse((node) => {
    const [, finger, part] = /^(index|middle|ring|pinky|thumb)(?:-finger)?-phalanx-(\w+)$/.exec(node.name) ?? [];
    if (!finger) return;
    const order = FINGERS.indexOf(finger);
    const share = finger === 'thumb'
      ? { proximal: 0.28, distal: 0.4 }[part]
      : { proximal: 0.85, intermediate: 1, distal: 0.55 }[part] * (0.92 + order * 0.05);
    joints.push({ node, share, rest: node.quaternion.clone(), across: new THREE.Vector3(...node.userData.across), thumb: finger === 'thumb' });
  });
  const wrist = cuff(arm);
  wrist.position.copy(model.wrist);
  wrist.rotation.x = flex;
  if (flex) wrist.add(mesh(new THREE.SphereGeometry(0.14, 16, 12), COLOURS.glove, { roughness: 0.42 }));
  group.add(skin, wrist);
  const turn = new THREE.Quaternion();
  group.bend = (amount) => {
    for (const { node, share, rest, across, thumb: isThumb } of joints) {
      const angle = share * (isThumb ? amount * 0.8 + (thumb - 0.7) * 0.5 : amount - 0.12);
      node.quaternion.copy(rest).multiply(turn.setFromAxisAngle(across, angle));
    }
  };
  group.bend(curl);
  if (mirror) group.scale.x = -1;
  return group;
}
