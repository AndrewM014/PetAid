import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const COLOURS = {
  glove: '#1f8a9b',
  cuff: '#12616e',
  water: '#58b6e6',
  air: '#7fb8c9',
  gauze: '#fbfaf6',
  blanket: '#e9b44c',
  alert: '#e0412f',
  wood: '#c99b66',
  ink: '#1c2f3d',
};

export function material(colour, extra = {}) {
  return new THREE.MeshStandardMaterial({ color: colour, roughness: 0.7, ...extra });
}

export function mesh(geometry, colour, extra) {
  const m = new THREE.Mesh(geometry, typeof colour === 'string' ? material(colour, extra) : colour);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function finger(length, radius) {
  return new THREE.CapsuleGeometry(radius, length, 3, 7);
}

/**
 * A gloved hand. The palm faces -y, the fingers point to +z, the arm leaves
 * from the wrist at -z. `curl` bends the fingers down.
 */
export function hand({ curl = 0.15, thumb = 0.7, mirror = false } = {}) {
  const group = new THREE.Group();
  const glove = material(COLOURS.glove);
  const palm = mesh(new RoundedBoxGeometry(0.5, 0.2, 0.54, 2, 0.09), glove);
  group.add(palm);
  [-0.18, -0.06, 0.06, 0.18].forEach((x, i) => {
    const joint = new THREE.Group();
    joint.position.set(x, 0, 0.24);
    joint.rotation.x = curl;
    const length = [0.24, 0.32, 0.3, 0.2][i];
    const base = mesh(finger(length, 0.062), glove);
    base.rotation.x = Math.PI / 2;
    base.position.z = length / 2;
    joint.add(base);
    const tip = new THREE.Group();
    tip.position.z = length + 0.03;
    tip.rotation.x = curl * 1.4;
    const end = mesh(finger(length * 0.55, 0.055), glove);
    end.rotation.x = Math.PI / 2;
    end.position.z = length * 0.3;
    tip.add(end);
    joint.add(tip);
    group.add(joint);
  });
  const thumbJoint = new THREE.Group();
  thumbJoint.position.set(0.24, -0.02, -0.08);
  thumbJoint.rotation.set(curl * 0.8, thumb, 0);
  const thumbMesh = mesh(finger(0.3, 0.07), glove);
  thumbMesh.rotation.x = Math.PI / 2;
  thumbMesh.position.z = 0.2;
  thumbJoint.add(thumbMesh);
  group.add(thumbJoint);
  const cuff = mesh(new THREE.CylinderGeometry(0.155, 0.17, 0.24, 10), COLOURS.cuff);
  cuff.rotation.x = Math.PI / 2;
  cuff.position.z = -0.34;
  group.add(cuff);
  if (mirror) group.scale.x = -1;
  return group;
}

export function forearm(length = 1.5) {
  const arm = mesh(new THREE.CylinderGeometry(0.13, 0.17, length, 9), '#e8ecef');
  arm.position.y = length / 2;
  const holder = new THREE.Group();
  holder.add(arm);
  return holder;
}

export function snake() {
  const group = new THREE.Group();
  const points = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    points.push(new THREE.Vector3(Math.sin(t * 9) * 0.26 * (1 - t * 0.4), 0.1, -t * 2));
  }
  points.unshift(new THREE.Vector3(0, 0.34, 0.3), new THREE.Vector3(0, 0.2, 0.12));
  const curve = new THREE.CatmullRomCurve3(points);
  const tube = new THREE.TubeGeometry(curve, 70, 0.1, 7);
  const position = tube.attributes.position;
  const centre = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    const t = Math.floor(i / 8) / 70;
    curve.getPointAt(Math.min(1, t), centre);
    const thin = t > 0.65 ? 1 - ((t - 0.65) / 0.35) * 0.85 : 1;
    v.fromBufferAttribute(position, i).sub(centre).multiplyScalar(thin).add(centre);
    position.setXYZ(i, v.x, v.y, v.z);
  }
  group.add(mesh(tube, '#7d8f3f'));
  const head = mesh(new THREE.OctahedronGeometry(0.17, 1), '#6d7d33');
  head.scale.set(0.95, 0.6, 1.35);
  head.position.set(0, 0.36, 0.42);
  group.add(head);
  for (const x of [-0.09, 0.09]) {
    const eye = mesh(new THREE.SphereGeometry(0.028, 6, 6), '#111111');
    eye.position.set(x, 0.42, 0.5);
    group.add(eye);
  }
  const tongue = mesh(new THREE.BoxGeometry(0.02, 0.01, 0.2), COLOURS.alert);
  tongue.position.set(0, 0.34, 0.68);
  group.add(tongue);
  return group;
}

export function bee() {
  const group = new THREE.Group();
  ['#f2b632', '#2a2320', '#f2b632', '#2a2320'].forEach((colour, i) => {
    const part = mesh(new THREE.SphereGeometry(0.13 - Math.abs(i - 1.3) * 0.018, 9, 7), colour);
    part.position.z = -i * 0.085;
    part.scale.z = 0.62;
    group.add(part);
  });
  const head = mesh(new THREE.SphereGeometry(0.09, 8, 6), '#2a2320');
  head.position.z = 0.12;
  group.add(head);
  const sting = mesh(new THREE.ConeGeometry(0.02, 0.1, 5), '#2a2320');
  sting.rotation.x = -Math.PI / 2;
  sting.position.z = -0.4;
  group.add(sting);
  group.wings = [-1, 1].map((sideSign) => {
    const wing = mesh(new THREE.SphereGeometry(0.15, 8, 5), '#ffffff', { transparent: true, opacity: 0.7 });
    wing.scale.set(1, 0.08, 0.55);
    wing.position.set(sideSign * 0.15, 0.13, -0.08);
    group.add(wing);
    return wing;
  });
  return group;
}

export function toxins() {
  const group = new THREE.Group();
  // Chocolate bar.
  const bar = new THREE.Group();
  for (let x = 0; x < 3; x++) {
    for (let z = 0; z < 4; z++) {
      const square = mesh(new THREE.BoxGeometry(0.17, 0.09, 0.17), '#5a3322');
      square.position.set(x * 0.185, 0.05, z * 0.185);
      bar.add(square);
    }
  }
  bar.rotation.y = 0.5;
  bar.position.set(-0.15, 0, 0.25);
  group.add(bar);
  // Grapes.
  const grapes = new THREE.Group();
  [[0, 0, 0], [0.17, 0, 0.03], [0.08, 0, 0.16], [0.09, 0.14, 0.07], [-0.1, 0, 0.14], [0, 0, 0.3]].forEach((p) => {
    const grape = mesh(new THREE.IcosahedronGeometry(0.1, 1), '#6d3b78');
    grape.position.set(p[0], 0.1 + p[1], p[2]);
    grapes.add(grape);
  });
  grapes.position.set(0.75, 0, 0.6);
  group.add(grapes);
  // Cleaning bottle.
  const bottle = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.6, 10), '#4d7fd1');
  body.position.y = 0.3;
  const label = mesh(new THREE.CylinderGeometry(0.215, 0.222, 0.26, 10), '#ffffff');
  label.position.y = 0.28;
  const cap = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 8), COLOURS.alert);
  cap.position.y = 0.69;
  bottle.add(body, label, cap);
  bottle.position.set(0.85, 0, -0.15);
  group.add(bottle);
  return group;
}

export function phone() {
  const group = new THREE.Group();
  group.add(mesh(new THREE.BoxGeometry(0.56, 1.05, 0.08), COLOURS.ink));
  const screen = mesh(new THREE.BoxGeometry(0.48, 0.9, 0.02), '#e8f6f7');
  screen.position.z = 0.045;
  group.add(screen);
  const call = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 16), '#2aa562');
  call.rotation.x = Math.PI / 2;
  call.position.set(0, -0.25, 0.06);
  group.add(call);
  // Green, because a red cross on white is a protected emblem.
  const cross = new THREE.Group();
  cross.add(mesh(new THREE.BoxGeometry(0.24, 0.08, 0.02), '#157a4a'));
  cross.add(mesh(new THREE.BoxGeometry(0.08, 0.24, 0.02), '#157a4a'));
  cross.position.set(0, 0.16, 0.06);
  group.add(cross);
  return group;
}

export function bowl() {
  const group = new THREE.Group();
  const profile = [[0, 0], [0.42, 0], [0.5, 0.26], [0.43, 0.26], [0.36, 0.07], [0, 0.07]].map(
    ([x, y]) => new THREE.Vector2(x, y),
  );
  group.add(mesh(new THREE.LatheGeometry(profile, 20), '#d95f43', { side: THREE.DoubleSide }));
  const water = mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.02, 20), COLOURS.water);
  water.position.y = 0.2;
  group.add(water);
  return group;
}

export function cushion(colour) {
  const geometry = new THREE.SphereGeometry(0.6, 10, 8);
  const pillow = mesh(geometry, colour);
  pillow.scale.set(1, 0.42, 0.62);
  return pillow;
}

export function fan() {
  const group = new THREE.Group();
  const post = mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.1, 8), '#dfe5e9');
  post.position.y = 0.55;
  const foot = mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.08, 16), '#dfe5e9');
  foot.position.y = 0.04;
  const cage = mesh(new THREE.TorusGeometry(0.5, 0.035, 6, 24), '#dfe5e9');
  cage.position.y = 1.45;
  group.add(post, foot, cage);
  group.blades = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const blade = mesh(new THREE.BoxGeometry(0.2, 0.42, 0.03), COLOURS.glove);
    blade.position.y = 0.24;
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI * 2) / 3;
    arm.add(blade);
    group.blades.add(arm);
  }
  group.blades.position.y = 1.45;
  group.add(group.blades);
  return group;
}

export function carrier() {
  const group = new THREE.Group();
  const shell = '#3f7f8c';
  const floor = mesh(new THREE.BoxGeometry(3.1, 0.16, 5.6), shell);
  floor.position.y = 0.08;
  group.add(floor);
  const wall = (w, h, d, x, z) => {
    const m = mesh(new THREE.BoxGeometry(w, h, d), shell);
    m.position.set(x, h / 2, z);
    group.add(m);
  };
  wall(0.14, 0.95, 5.6, -1.5, 0);
  wall(0.14, 0.4, 5.6, 1.5, 0);
  wall(3.1, 0.7, 0.14, 0, -2.75);
  wall(3.1, 0.7, 0.14, 0, 2.75);
  return group;
}

/** Glass fish tank, open at the top, sized to the pet inside. */
export function tank(size, water = COLOURS.water) {
  const group = new THREE.Group();
  const clear = { transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.1 };
  const fill = mesh(new THREE.BoxGeometry(size.x, size.y * 0.9, size.z), water, { ...clear, opacity: 0.16 });
  fill.position.y = size.y * 0.45;
  const top = mesh(new THREE.BoxGeometry(size.x, 0.02, size.z), water, { ...clear, opacity: 0.35 });
  top.position.y = size.y * 0.9;
  const gravel = mesh(new THREE.BoxGeometry(size.x, 0.16, size.z), '#cbb894');
  gravel.position.y = 0.08;
  for (const part of [fill, top]) part.castShadow = part.receiveShadow = false;
  group.add(fill, top, gravel);
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(size.x, size.y, size.z)),
    new THREE.LineBasicMaterial({ color: '#5f8790' }),
  );
  edges.position.y = size.y / 2;
  group.add(edges);
  group.surface = size.y * 0.9;
  return group;
}

/** Lamp on a stand, for warmth. */
export function lamp() {
  const group = new THREE.Group();
  const shade = mesh(new THREE.CylinderGeometry(0.12, 0.42, 0.42, 20, 1, true), COLOURS.cuff, { side: THREE.DoubleSide });
  const bulb = mesh(new THREE.SphereGeometry(0.16, 12, 10), '#ffcf7a', { emissive: '#ff9d2e', emissiveIntensity: 1.4 });
  bulb.position.y = -0.08;
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 1.1, 1.9, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: '#ffb14a', transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }),
  );
  beam.position.y = -1.1;
  group.add(shade, bulb, beam);
  group.beam = beam;
  return group;
}

export function thermometer(level = 0.6) {
  const group = new THREE.Group();
  const tube = mesh(new THREE.CapsuleGeometry(0.11, 1.1, 4, 12), '#ffffff');
  const red = mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.1 * level, 8), COLOURS.alert);
  red.position.set(0, -0.55 + 0.55 * level, 0.085);
  const bulb = mesh(new THREE.SphereGeometry(0.15, 12, 10), COLOURS.alert);
  bulb.position.y = -0.62;
  group.add(tube, red, bulb);
  for (let i = 0; i < 6; i++) {
    const mark = mesh(new THREE.BoxGeometry(0.07, 0.015, 0.02), COLOURS.ink);
    mark.position.set(0.06, -0.35 + i * 0.16, 0.1);
    group.add(mark);
  }
  return group;
}

/** Test tubes for tank water. */
export function testKit() {
  const group = new THREE.Group();
  const rack = mesh(new THREE.BoxGeometry(1.0, 0.24, 0.3), COLOURS.wood);
  rack.position.y = 0.12;
  group.add(rack);
  ['#e9d36a', '#8dbd6b', '#c25b8a'].forEach((colour, i) => {
    const tube = mesh(new THREE.CapsuleGeometry(0.09, 0.55, 4, 10), colour, { transparent: true, opacity: 0.85 });
    tube.position.set((i - 1) * 0.3, 0.5, 0);
    group.add(tube);
  });
  return group;
}

export function bucket() {
  const group = new THREE.Group();
  const pail = mesh(new THREE.CylinderGeometry(0.5, 0.38, 0.8, 20, 1, true), '#4d7fd1', { side: THREE.DoubleSide });
  pail.position.y = 0.4;
  const water = mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.02, 20), COLOURS.water);
  water.position.y = 0.66;
  group.add(pail, water);
  return group;
}
