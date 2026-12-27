import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { hand } from './hand.js';
import * as P from './props.js';

const UP = new THREE.Vector3(0, 1, 0);
const ease = (t) => t * t * (3 - 2 * t);
const scaleBy = new THREE.Vector3();

/** A soft slab bent round a cylinder that lies along x, with its middle at the origin. */
function wrapped(long, thick, wide, radius) {
  const geometry = new THREE.BoxGeometry(long, thick, wide, 1, 1, 14);
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const angle = position.getZ(i) / radius;
    const out = radius + thick / 2 + position.getY(i);
    position.setY(i, Math.cos(angle) * out - radius);
    position.setZ(i, Math.sin(angle) * out);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Turn an object so its +y points along `normal`. */
function align(object, normal) {
  object.quaternion.setFromUnitVectors(UP, normal);
}

function dispose(group) {
  group.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose?.();
  });
}

/** A stream of drops from `from` to `to` that splash and run off, optionally spread out. */
function drops({ from, to, count = 60, colour = P.COLOURS.water, size = 0.05, speed = 1.5, spread = 0.18, fall = 0.5 }) {
  const mesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(size, 8, 6),
    P.material(colour, { roughness: 0.08, envMapIntensity: 1.6 }),
    count,
  );
  mesh.frustumCulled = false;
  const seeds = Array.from({ length: count }, (_, i) => ({
    t: (i * 0.618) % 1,
    x: Math.sin(i * 12.9) * spread,
    z: Math.cos(i * 7.3) * spread,
    big: 0.65 + ((i * 0.37) % 1) * 0.6,
  }));
  const m = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const update = (time) => {
    seeds.forEach((s, i) => {
      const t = (time * speed + s.t) % 1;
      if (t < 0.62) {
        // Falling: slow at the lip, faster and longer on the way down.
        const u = t / 0.62;
        p.lerpVectors(from, to, u);
        p.y = THREE.MathUtils.lerp(from.y, to.y, u * u);
        p.x += s.x * (0.25 + u * 0.5);
        p.z += s.z * (0.25 + u * 0.5);
        m.makeScale(s.big * (1 - u * 0.3), s.big * (1 + u * 1.6), s.big * (1 - u * 0.3)).setPosition(p);
      } else {
        const after = (t - 0.62) / 0.38;
        p.copy(to);
        p.x += s.x * (0.75 + after * 3.6);
        p.z += s.z * (0.75 + after * 3.6);
        p.y += Math.sin(Math.min(1, after * 2) * Math.PI) * 0.12 * s.big - after * after * fall * 2;
        m.makeScale(1, 1, 1).scale(scaleBy.setScalar(s.big * 0.75 * (1 - after * 0.8))).setPosition(p);
      }
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { object: mesh, update };
}

/**
 * The outline of the front left leg along a curve. The answer maps (how far up,
 * angle, distance off the skin) to a point in the world.
 */
function legProfile(animal, curve) {
  const rows = 9;
  const sides = 12;
  const lines = Array.from({ length: rows }, (_, r) => {
    const t = r / (rows - 1);
    const up = curve.getTangentAt(t);
    const x = new THREE.Vector3(1, 0, 0).addScaledVector(up, -up.x).normalize();
    return { centre: curve.getPointAt(t), up, x, z: new THREE.Vector3().crossVectors(x, up), far: new Array(sides).fill(0) };
  });
  const v = new THREE.Vector3();
  const { position } = animal.solid.geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i);
    for (const line of lines) {
      const x = v.x - line.centre.x;
      const y = v.y - line.centre.y;
      const z = v.z - line.centre.z;
      if (Math.abs(x) > 0.42 || Math.abs(z) > 0.42 || Math.abs(x * line.up.x + y * line.up.y + z * line.up.z) > 0.07) continue;
      const px = x * line.x.x + y * line.x.y + z * line.x.z;
      const pz = x * line.z.x + y * line.z.y + z * line.z.z;
      const side = Math.round((Math.atan2(pz, px) / (Math.PI * 2) + 1) * sides) % sides;
      const far = Math.hypot(px, pz);
      if (far < 0.4) line.far[side] = Math.max(line.far[side], far);
    }
  }
  for (const line of lines) {
    const known = line.far.filter(Boolean);
    const mean = known.reduce((sum, f) => sum + f, 0) / (known.length || 1) || 0.22;
    line.far = line.far.map((f) => f || mean);
    line.far = line.far.map((f, i) => Math.max(f, (line.far[(i + 1) % sides] + line.far[(i + sides - 1) % sides]) / 2));
  }
  const ends = [new THREE.Vector3(), new THREE.Vector3()];
  return (t, angle, off, target) => {
    const row = Math.min(rows - 2, Math.floor(t * (rows - 1)));
    const part = t * (rows - 1) - row;
    const turn = ((angle / (Math.PI * 2)) % 1) * sides;
    const s = Math.floor(turn);
    for (const k of [0, 1]) {
      const line = lines[row + k];
      const far = THREE.MathUtils.lerp(line.far[s % sides], line.far[(s + 1) % sides], turn - s) + off;
      ends[k].copy(line.centre).addScaledVector(line.x, Math.cos(angle) * far).addScaledVector(line.z, Math.sin(angle) * far);
    }
    return target.lerpVectors(ends[0], ends[1], part);
  };
}

const effects = {
  /** Compressions. Two stacked hands for a dog, one wrapped hand for a cat. */
  compress({ animal, anchors, state }) {
    const group = new THREE.Group();
    const { point } = anchors.chest;
    const small = animal.species === 'cat';
    let over;
    if (small) {
      over = hand({ curl: 1.0, thumb: 1.1, arm: 0.9 });
      over.rotation.y = -Math.PI / 2;
      over.position.set(-0.05, 0.16, 0);
      group.add(over);
    } else {
      // Heel of one hand on the ribs, the other on top with its fingers hooked, arms straight.
      const lower = hand({ curl: 0.02, thumb: 0.9, arm: 1.9, wrist: 1.35 });
      lower.position.set(0, 0.11, 0.12);
      lower.rotation.y = 0.3;
      over = hand({ curl: 0.5, mirror: true, arm: 1.9, wrist: 1.3 });
      over.position.set(0.02, 0.29, 0.08);
      over.rotation.y = -0.3;
      group.add(lower, over);
    }
    const down = new THREE.Vector3();
    const bulge = new THREE.Vector3();
    return {
      object: group,
      update(time) {
        const phase = ((time * state.bpm) / 60) % 1;
        // Down quickly, then all the way back up.
        const press = phase < 0.42 ? ease(phase / 0.42) : 1 - ease((phase - 0.42) / 0.58);
        const depth = press * (small ? 0.24 : 0.36);
        group.position.copy(point).setY(point.y - depth);
        over.bend((small ? 0.95 : 0.45) + press * 0.18);
        animal.jolt = press;
        animal.push(0, point, down.set(0, -depth, 0), 0.62);
        // What is pressed in at the ribs comes out at the belly.
        animal.push(2, anchors.flank.point, bulge.set(0, press * (small ? 0.05 : 0.08), 0), 0.7);
      },
    };
  },

  /** Quick firm pushes on the side of the ribs. */
  ribPush({ animal, anchors }) {
    const group = new THREE.Group();
    const left = hand({ curl: 0.2 });
    left.position.set(0, 0.1, 0.24);
    left.rotation.y = Math.PI / 2;
    const right = hand({ curl: 0.2, mirror: true });
    right.position.set(0, 0.1, -0.3);
    right.rotation.y = Math.PI / 2;
    group.add(left, right);
    const { point } = anchors.bellySide;
    const down = new THREE.Vector3();
    return {
      object: group,
      update(time) {
        const cycle = time % 3.4;
        const n = cycle / 0.6;
        const press = n < 4 ? Math.max(0, Math.sin((n % 1) * Math.PI)) ** 2 : 0;
        group.position.copy(point).setY(point.y + 0.22 * (1 - press) - press * 0.26);
        animal.push(0, point, down.set(0, -press * 0.28, 0), 0.7);
      },
    };
  },

  /** Air going into the nose; the chest rises with it. */
  breaths({ animal, anchors }) {
    const group = new THREE.Group();
    const nose = anchors.nose.point;
    const count = 26;
    const air = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.045, 8, 6),
      new THREE.MeshBasicMaterial({ color: P.COLOURS.air, transparent: true, opacity: 0.6, depthWrite: false }),
      count,
    );
    air.frustumCulled = false;
    group.add(air);
    const hold = hand({ curl: 1.05, thumb: 1.2, arm: 0.7 });
    hold.position.copy(anchors.muzzle.point).add(new THREE.Vector3(-0.08, 0.14, -0.02));
    hold.rotation.y = -Math.PI / 2;
    group.add(hold);
    const rise = new THREE.Vector3();
    const at = new THREE.Vector3();
    const matrix = new THREE.Matrix4();
    return {
      object: group,
      update(time) {
        const t = (time % 2.4) / 2.4;
        const breath = t < 0.45 ? ease(t / 0.45) : Math.max(0, 1 - ease((t - 0.45) / 0.45));
        for (let i = 0; i < count; i++) {
          // A cone of air that narrows into the nostrils.
          const along = (t / 0.45) * 1.7 - (i / count) * 0.7;
          const wide = 0.24 * (1 - along) + 0.03;
          const inside = along > 0 && along < 1;
          const size = inside ? Math.sin(along * Math.PI) ** 0.5 : 0;
          at.set(Math.sin(i * 2.4) * wide, Math.cos(i * 2.4) * wide * 0.7 + 0.02, 1.15 * (1 - along)).add(nose);
          matrix.makeScale(size, size, size * 1.7).setPosition(at);
          air.setMatrixAt(i, matrix);
        }
        air.instanceMatrix.needsUpdate = true;
        hold.bend(1.05 + breath * 0.12);
        animal.push(1, anchors.chest.point, rise.set(0, breath * 0.22, 0), 0.9);
      },
    };
  },

  /** Gentle breathing, for a pet that is alive and resting. */
  breathing({ animal, anchors, pose, state }) {
    const out = new THREE.Vector3();
    const base = anchors.flank.normal;
    return {
      update(time) {
        const rate = state.breathRate ?? 0.4;
        const amount = (0.5 + 0.5 * Math.sin(time * rate * Math.PI * 2)) * (pose === 'side' ? 0.1 : 0.07);
        animal.push(1, anchors.chest.point, out.copy(base).multiplyScalar(amount), 0.9);
      },
    };
  },

  /** Fast shallow panting. */
  panting(context) {
    context.state.breathRate = 1.9;
    return effects.breathing(context);
  },

  tremble({ animal }) {
    animal.tremble(0.07);
    return {};
  },

  /** A swollen belly. */
  bloat({ animal, anchors, pose }) {
    const out = new THREE.Vector3();
    const point = anchors.bellySide.point;
    return {
      update(time) {
        const size = 0.5 + Math.sin(time * 1.6) * 0.03;
        out.copy(anchors.bellySide.normal).multiplyScalar(size);
        if (pose === 'stand') out.y -= 0.16;
        animal.push(0, point, out, 0.66);
      },
    };
  },

  swelling({ animal, anchors, state }) {
    const spot = anchors[state.swellAt ?? 'muzzle'];
    const out = new THREE.Vector3();
    return {
      update(time) {
        animal.push(2, spot.point, out.copy(spot.normal).multiplyScalar(0.12 + Math.sin(time * 2) * 0.015), 0.24);
      },
    };
  },

  /** Hands sliding up and in below the ribs of a standing dog. */
  thrust({ animal, anchors }) {
    const group = new THREE.Group();
    const fist = hand({ curl: 1.35, thumb: 1.3 });
    fist.rotation.set(Math.PI, 0, 0);
    const cover = hand({ curl: 1.0, thumb: 1.1, mirror: true });
    cover.rotation.set(Math.PI, 0.2, 0);
    cover.position.set(0, -0.2, 0.02);
    group.add(fist, cover);
    const { point } = anchors.underRibs;
    const push = new THREE.Vector3();
    return {
      object: group,
      update(time) {
        const n = (time % 4.2) / 0.65;
        const press = n < 5 ? Math.max(0, Math.sin((n % 1) * Math.PI)) ** 2 : 0;
        group.position.copy(point).add(new THREE.Vector3(0, -0.24 + press * 0.32, press * 0.16));
        animal.push(0, point, push.set(0, press * 0.3, press * 0.12), 0.5);
      },
    };
  },

  backBlow({ anchors, pose }) {
    const palm = hand({ curl: 0.1 });
    const { point } = anchors.shoulders;
    palm.rotation.y = -Math.PI / 2;
    return {
      object: palm,
      update(time) {
        const n = (time % 4) / 0.6;
        const hit = n < 5 ? Math.abs(Math.sin((n % 1) * Math.PI)) : 0;
        palm.position.copy(point).add(new THREE.Vector3(pose === 'side' ? -0.2 : 0, 0.65 - hit * 0.55, 0));
      },
    };
  },

  /** A torch shining into the mouth. */
  torch({ anchors }) {
    const group = new THREE.Group();
    const body = P.mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.6, 10), P.COLOURS.ink);
    const headPart = P.mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.18, 10), '#e7c14a');
    headPart.position.y = 0.38;
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(0.34, 0.95, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: '#ffe89a', transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }),
    );
    beam.position.y = 0.95;
    beam.rotation.x = Math.PI;
    group.add(body, headPart, beam);
    const from = anchors.mouth.point.clone().add(new THREE.Vector3(0.75, 0.15, 1.25));
    group.position.copy(from);
    group.quaternion.setFromUnitVectors(UP, anchors.mouth.point.clone().sub(from).normalize());
    return { object: group };
  },

  /** Clean pad with a hand pressing on it. */
  pad({ animal, anchors, pose, state }) {
    const spot = anchors[state.at ?? 'leg'];
    const group = new THREE.Group();
    const gauze = P.mesh(new RoundedBoxGeometry(0.62, 0.1, 0.52, 3, 0.045), P.COLOURS.gauze);
    // Round a leg the pad bends with it. On the trunk it lies flat.
    const across = pose === 'stand' ? animal.girth(spot) : 1;
    if (across < 0.62) {
      const radius = Math.max(0.09, across / 2);
      gauze.geometry = wrapped(0.5, 0.08, Math.min(0.52, radius * 2.6), radius);
    }
    const palm = hand({ curl: 0.5 });
    palm.scale.setScalar(0.72 * animal.hand);
    palm.rotation.y = Math.PI / 2 + 0.5;
    group.add(gauze, palm);
    const press = new THREE.Vector3();
    group.position.copy(spot.point);
    align(group, spot.normal);
    return {
      object: group,
      update(time) {
        const firm = 0.5 - 0.5 * Math.cos(time * 1.8);
        palm.position.y = 0.08 + 0.09 * animal.hand - firm * 0.03;
        palm.bend(0.42 + firm * 0.14);
        gauze.scale.y = 1 - firm * 0.3;
        animal.push(2, spot.point, press.copy(spot.normal).multiplyScalar(-0.035 * firm), 0.3);
      },
    };
  },

  bleeding({ anchors, state }) {
    const spot = anchors[state.at ?? 'leg'];
    const group = new THREE.Group();
    const wound = P.mesh(new THREE.IcosahedronGeometry(0.09, 1), '#b3271c');
    wound.scale.set(0.5, 0.35, 1.5);
    group.add(wound);
    group.position.copy(spot.point);
    align(group, spot.normal);
    return { object: group };
  },

  /** A bandage that winds up the lower leg from the paw, off its roll. */
  wrap({ animal }) {
    const group = new THREE.Group();
    const top = animal.bone('FrontLowerLegL');
    const ankle = animal.bone('IKFrontLegL');
    const toe = animal.bone('FFL');
    const curve = new THREE.CatmullRomCurve3([toe.clone().setY(0.16), ankle, ankle.clone().lerp(top, 0.62)]);
    const around = legProfile(animal, curve);
    const turns = 7;
    const steps = turns * 30;
    const wide = 0.24;
    const at = new THREE.Vector3();
    const next = new THREE.Vector3();
    const positions = [];
    const colours = [];
    const index = [];
    const band = wide / curve.getLength();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      for (let k = 0; k <= 2; k++) {
        // Each turn lies on the last one, so its lower edge sits a little further out.
        around(THREE.MathUtils.clamp(t * (1 - band) + (k / 2) * band, 0, 1), t * turns * Math.PI * 2, 0.045 - k * 0.012, at);
        positions.push(at.x, at.y, at.z);
        colours.push(...(k === 0 ? [0.72, 0.78, 0.8] : [1, 1, 1]));
      }
      if (i < steps) for (const k of [0, 1]) index.push(i * 3 + k, i * 3 + k + 1, i * 3 + k + 3, i * 3 + k + 1, i * 3 + k + 4, i * 3 + k + 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    group.add(P.mesh(geometry, '#ffffff', { side: THREE.DoubleSide, vertexColors: true, roughness: 0.95 }));
    const roll = P.mesh(new THREE.CylinderGeometry(0.1, 0.1, wide, 18), '#ffffff', { roughness: 0.95 });
    group.add(roll);
    return {
      object: group,
      update(time) {
        const t = time === 0 ? 1 : Math.min(1, (time % 9) / 6.5);
        geometry.setDrawRange(0, Math.floor(t * steps) * 12);
        roll.visible = t < 1;
        const mid = t * (1 - band) + band / 2;
        around(mid, t * turns * Math.PI * 2, 0.13, roll.position);
        around(Math.min(1, mid + 0.05), t * turns * Math.PI * 2, 0.13, next);
        roll.quaternion.setFromUnitVectors(UP, next.sub(roll.position).normalize());
        roll.scale.set(1 - t * 0.4, 1, 1 - t * 0.4);
      },
    };
  },

  water({ anchors, state }) {
    const spot = anchors[state.at ?? 'flank'];
    const from = spot.point.clone().addScaledVector(spot.normal, 0.5).add(new THREE.Vector3(0, 1.2, 0));
    if (state.at === 'eye') from.copy(spot.point).add(new THREE.Vector3(0.35, 0.75, 0.35));
    const wide = state.at === 'eye' ? 0.05 : 0.2;
    const stream = drops({ from, to: spot.point, spread: wide, size: state.at === 'eye' ? 0.035 : 0.06 });
    const group = new THREE.Group();
    group.add(stream.object);
    const jug = P.mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.44, 10), '#eef6f8');
    jug.position.copy(from).add(new THREE.Vector3(0.24, 0.12, 0.06));
    jug.rotation.z = 1.15;
    if (state.at === 'eye') jug.scale.setScalar(0.5);
    group.add(jug);
    return { object: group, update: stream.update };
  },

  /** Water poured along the whole body. */
  soak({ anchors }) {
    const group = new THREE.Group();
    const streams = ['shoulders', 'flank', 'chest', 'neck'].map((name, i) => {
      const to = anchors[name].point;
      return drops({ from: to.clone().add(new THREE.Vector3(0.05, 1.5, 0)), to, count: 24, speed: 1.2 + i * 0.13, spread: 0.24, fall: 0.8 });
    });
    streams.forEach((s) => group.add(s.object));
    return { object: group, update: (time) => streams.forEach((s) => s.update(time)) };
  },

  airflow({ animal, anchors }) {
    const group = new THREE.Group();
    const fan = P.fan();
    fan.position.set(Math.max(2.6, animal.box.max.x + 1.6), 0, 0.5);
    fan.rotation.y = -Math.PI / 2;
    group.add(fan);
    const lines = Array.from({ length: 9 }, (_, i) => {
      const line = P.mesh(new THREE.CapsuleGeometry(0.022, 0.5, 2, 5), '#ffffff', { transparent: true, opacity: 0.85 });
      line.rotation.z = Math.PI / 2;
      line.castShadow = false;
      group.add(line);
      return { line, y: 1.05 + (i % 3) * 0.38, z: -0.2 + (i % 4) * 0.42, offset: i / 9 };
    });
    const end = anchors.flank.point.x;
    return {
      object: group,
      update(time) {
        fan.blades.rotation.z = time * 14;
        lines.forEach(({ line, y, z, offset }) => {
          const t = (time * 0.9 + offset) % 1;
          line.position.set(THREE.MathUtils.lerp(2.3, end, t), y, z);
          line.material.opacity = Math.sin(t * Math.PI) * 0.9;
        });
      },
    };
  },

  pool({ animal, pose }) {
    const water = P.mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.06, 40), P.COLOURS.water, {
      transparent: true,
      opacity: 0.6,
      roughness: 0.2,
    });
    water.castShadow = false;
    const base = pose === 'side' ? 0.05 : animal.rigged ? 1.15 : animal.box.max.y * 0.3;
    return {
      object: water,
      update(time) {
        water.position.y = base + Math.sin(time * 1.5) * 0.03;
      },
    };
  },

  bowl({ animal, anchors }) {
    const bowl = P.bowl();
    if (!animal.rigged) bowl.scale.setScalar(0.8);
    bowl.position.set(anchors.nose.point.x + 0.1, 0, anchors.nose.point.z + 0.35);
    return { object: bowl };
  },

  /** A blanket over the back half and trunk. The head stays free. */
  blanket({ animal, anchors, pose }) {
    const group = new THREE.Group();
    const lying = pose === 'side';
    const geometry = new THREE.PlaneGeometry(3.2, 2.3, 26, 18);
    geometry.rotateX(-Math.PI / 2);
    const cloth = P.mesh(geometry, P.COLOURS.blanket, { side: THREE.DoubleSide });
    const middle = animal.rigged ? animal.between('Back', 'Torso3', 0.42) : anchors.heart.point.clone().setX(0);
    const size = animal.box.getSize(new THREE.Vector3());
    if (!animal.rigged) {
      // Never over the eyes.
      const half = Math.min(2.3, size.z * 0.6) / 2;
      middle.z = Math.min(middle.z, anchors.eye.point.z - 0.35 - half);
    }
    const upright = !animal.rigged && size.y > size.z;
    const position = geometry.attributes.position;
    const wideX = animal.rigged ? (lying ? 0.92 : 0.6) : (size.x + 0.5) / 3.2;
    const wideZ = animal.rigged ? 1 : Math.min(1, (size.z * 0.6) / 2.3);
    for (let i = 0; i < position.count; i++) {
      position.setXYZ(i, position.getX(i) * wideX + middle.x + (lying ? 0.35 : 0), 0, position.getZ(i) * wideZ + middle.z);
    }
    const columns = Array.from({ length: 27 }, (_, i) => position.getX(i));
    const rows = Array.from({ length: 19 }, (_, i) => position.getZ(i * 27));
    const skin = animal.heights(columns, rows);
    const edge = lying ? 0.05 : animal.rigged ? 0.95 : animal.box.max.y * 0.3;
    const heights = Array.from({ length: position.count }, (_, i) => {
      if (skin[i] === undefined) return edge;
      return (upright ? Math.min(skin[i], anchors.eye.point.y + 0.15) : skin[i]) + 0.1;
    });
    // Relax the cloth so it hangs instead of shrink-wrapping.
    const w = 27;
    for (let pass = 0; pass < 5; pass++) {
      const before = heights.slice();
      for (let i = 0; i < heights.length; i++) {
        const near = [i - 1, i + 1, i - w, i + w].filter(
          (n) => n >= 0 && n < before.length && Math.abs((n % w) - (i % w)) <= 1,
        );
        const mean = near.reduce((sum, n) => sum + before[n], 0) / near.length;
        // First spread the high points, so skin between two samples stays covered.
        heights[i] = pass === 0 ? Math.max(before[i], ...near.map((n) => before[n])) : Math.max(before[i], mean);
      }
    }
    heights.forEach((y, i) => position.setY(i, y));
    geometry.computeVertexNormals();
    group.add(cloth);
    const highest = Math.max(...heights);
    let settled = false;
    return {
      object: group,
      update(time, age) {
        // It comes down flat, touches the back first, then the edges fall and settle.
        if (settled && age >= 1.6) return;
        settled = age >= 1.6;
        const drop = ease(Math.min(1, age / 0.7));
        const flat = highest + 1.5 * (1 - drop) + 0.06;
        for (let i = 0; i < heights.length; i++) {
          const x = position.getX(i);
          const z = position.getZ(i);
          const hang = (highest - heights[i]) / Math.max(0.1, highest);
          const fall = ease(THREE.MathUtils.clamp((age - 0.4 - hang * 0.25) / 0.7, 0, 1));
          const ripple = Math.sin(x * 5 + z * 4 + age * 9) * 0.05 * (1 - fall);
          position.setY(i, Math.max(heights[i], THREE.MathUtils.lerp(flat + ripple, heights[i], fall)));
        }
        position.needsUpdate = true;
        geometry.computeVertexNormals();
      },
    };
  },

  board({ pose, animal }) {
    const board = P.mesh(new THREE.BoxGeometry(2.9, 0.12, 5.2), P.COLOURS.wood);
    const middle = animal.rigged ? animal.between('Back', 'Torso3', 0.5) : new THREE.Vector3();
    board.position.set(pose === 'side' ? 0 : middle.x, -0.02, 0.3);
    return { object: board };
  },

  carrier({ animal }) {
    const box = P.carrier();
    // Long-tailed birds are modelled high on a perch. In a box they stand on the floor.
    const feet = animal.pet.perch ? animal.pet.perch[0] * animal.root.scale.y + animal.root.position.y : 0;
    if (feet > 0.7) {
      animal.root.position.y -= feet - 0.25;
      animal.root.updateMatrixWorld(true);
    }
    const size = animal.box.getSize(new THREE.Vector3());
    const middle = animal.box.getCenter(new THREE.Vector3());
    if (animal.rigged) box.position.z = 0.1;
    else {
      box.scale.set(Math.max(1.6, size.x + 0.7) / 3.1, 1, (size.z + 0.8) / 5.6);
      box.position.set(middle.x, -0.08, middle.z);
    }
    return { object: box };
  },

  /** Rolled towel tucked beside the sore leg. */
  towel({ anchors, state }) {
    const spot = anchors[state.at ?? 'hindLeg'];
    const group = new THREE.Group();
    for (const [x, z, turn] of [[0.32, 0.05, 0.15], [-0.05, -0.42, 1.4]]) {
      const roll = P.mesh(new THREE.CapsuleGeometry(0.17, 0.75, 4, 10), '#a9d3d8');
      roll.rotation.set(Math.PI / 2, 0, turn);
      roll.position.set(spot.point.x + x, 0.2, spot.point.z + z);
      group.add(roll);
    }
    return { object: group };
  },

  cushions({ animal }) {
    const group = new THREE.Group();
    const head = animal.bone('Head');
    const spots = [
      [head.x - 0.95, head.z + 0.35, 0.9, '#a9d3d8'],
      [head.x + 0.1, head.z + 1.35, 0.1, '#e9b44c'],
      [head.x + 2.3, 0.1, 1.5, '#a9d3d8'],
    ];
    for (const [x, z, turn, colour] of spots) {
      const pillow = P.cushion(colour);
      pillow.position.set(x, 0.26, z);
      pillow.rotation.y = turn;
      group.add(pillow);
    }
    return { object: group };
  },

  /** Recovery cone around the neck. */
  cone({ animal, anchors }) {
    const neck = animal.bone('Neck3');
    const toNose = anchors.nose.point.clone().sub(neck).normalize();
    const cone = P.mesh(new THREE.CylinderGeometry(1.0, 0.44, 1.05, 22, 1, true), '#d7edf2', {
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    cone.castShadow = false;
    cone.quaternion.setFromUnitVectors(UP, toNose);
    cone.position.copy(neck).addScaledVector(toNose, 0.5);
    return { object: cone };
  },

  snake({ anchors }) {
    const snake = P.snake();
    snake.scale.setScalar(0.85);
    snake.position.set(anchors.paw.point.x + 0.35, 0, anchors.paw.point.z + 1.0);
    snake.rotation.y = -2.75;
    return {
      object: snake,
      update(time) {
        snake.rotation.y = -2.75 + Math.sin(time * 1.3) * 0.06;
        snake.slither(time);
      },
    };
  },

  bite({ anchors, state }) {
    const spot = anchors[state.at ?? 'leg'];
    const group = new THREE.Group();
    for (const x of [-0.06, 0.06]) {
      const hole = P.mesh(new THREE.SphereGeometry(0.035, 8, 6), '#8e1c14');
      hole.position.set(0, 0.01, x);
      group.add(hole);
    }
    group.position.copy(spot.point);
    align(group, spot.normal);
    return { object: group };
  },

  bee({ anchors }) {
    const bee = P.bee();
    const base = anchors.muzzle.point.clone().add(new THREE.Vector3(0.45, 0.62, 0.75));
    bee.scale.setScalar(0.62);
    return {
      object: bee,
      update(time) {
        bee.position.copy(base).add(
          new THREE.Vector3(Math.sin(time * 1.7) * 0.16, Math.sin(time * 2.6) * 0.1, Math.cos(time * 1.3) * 0.16),
        );
        bee.rotation.y = -2.2 + Math.sin(time * 1.1) * 0.5;
        bee.wings.forEach((wing, i) => (wing.rotation.z = Math.sin(time * 60) * 0.5 * (i ? 1 : -1)));
      },
    };
  },

  /** A flat card scraping a sting sideways. */
  card({ anchors, state }) {
    const spot = anchors[state.at ?? 'muzzle'];
    const group = new THREE.Group();
    const sting = P.mesh(new THREE.ConeGeometry(0.025, 0.13, 6), '#2a2320');
    sting.position.y = 0.05;
    const card = P.mesh(new THREE.BoxGeometry(0.62, 0.4, 0.025), P.COLOURS.glove);
    const stripe = P.mesh(new THREE.BoxGeometry(0.62, 0.08, 0.03), P.COLOURS.ink);
    stripe.position.y = 0.09;
    card.add(stripe);
    group.add(sting, card);
    group.position.copy(spot.point);
    group.scale.setScalar(0.62);
    align(group, spot.normal);
    return {
      object: group,
      update(time) {
        const t = (time % 2.6) / 2.6;
        const slide = ease(Math.min(1, t / 0.7));
        card.position.set(0, 0.22, -0.32 + slide * 0.7);
        card.rotation.x = 0.35;
        sting.position.set(0, 0.05 + Math.max(0, slide - 0.45) * 0.9, Math.max(0, slide - 0.45) * 0.7);
      },
    };
  },

  coldPack({ animal, anchors, state }) {
    const spot = anchors[state.at ?? 'muzzle'];
    const group = new THREE.Group();
    const pack = P.mesh(new THREE.SphereGeometry(0.3, 10, 8), '#8fc7ea');
    pack.scale.set(1, 0.4, 1.1);
    pack.position.y = 0.08;
    const palm = hand({ curl: 0.6 });
    palm.position.set(-0.05, 0.24, -0.06);
    palm.scale.setScalar(0.66 * animal.hand);
    palm.rotation.y = Math.PI / 2 + 0.7;
    group.add(pack, palm);
    group.position.copy(spot.point);
    align(group, spot.normal);
    return {
      object: group,
      update(time) {
        const firm = 0.5 - 0.5 * Math.cos(time * 1.4);
        pack.scale.y = 0.4 - firm * 0.05;
        palm.position.y = 0.24 - firm * 0.02;
        palm.bend(0.55 + firm * 0.1);
      },
    };
  },

  toxins({ anchors }) {
    const group = P.toxins();
    group.position.set(anchors.nose.point.x + 0.45, 0, anchors.nose.point.z - 0.7);
    return { object: group };
  },

  phone({ animal, pose }) {
    const phone = P.phone();
    const { max, min } = animal.box;
    const base = new THREE.Vector3();
    if (pose === 'side') base.set(-0.6, 2.0, -0.9);
    else if (animal.rigged) base.set(0.2, 3.05, -0.35);
    else {
      // Beside the pet on the right of the picture, so tall pets do not push it out of view.
      const reach = Math.max((max.z - min.z) * 0.42, 0.9) + 0.35;
      base.set(0.62 * reach, Math.max(max.y * 0.86, 1.5), (max.z + min.z) / 2 - 0.78 * reach);
      phone.scale.setScalar(0.85);
    }
    phone.rotation.set(-0.12, 0.75, 0);
    return {
      object: phone,
      update(time) {
        const ring = time % 1.8;
        phone.position.copy(base).add(new THREE.Vector3(0, Math.sin(time * 1.4) * 0.04, 0));
        phone.rotation.z = ring < 0.5 ? Math.sin(ring * 50) * 0.05 : 0;
      },
    };
  },

  /** Two fingers feeling for a pulse or lifting a lip. */
  fingers({ animal, anchors, state }) {
    const spot = anchors[state.at ?? 'thigh'];
    const palm = hand({ curl: 0.45 });
    palm.position.copy(spot.point).addScaledVector(spot.normal, 0.42 * animal.hand);
    palm.scale.setScalar(animal.hand);
    const target = spot.point.clone();
    palm.lookAt(target);
    palm.rotateX(-0.35);
    const rest = palm.position.clone();
    return {
      object: palm,
      update(time) {
        // The fingertips feel, rest, and feel again.
        const feel = Math.max(0, Math.sin(time * 1.5)) ** 2;
        palm.bend(0.4 + feel * 0.16);
        palm.position.copy(rest).addScaledVector(spot.normal, -0.05 * feel * animal.hand);
      },
    };
  },

  /** Moist cover held over the eye without pressing. */
  eyeCover({ anchors }) {
    const spot = anchors.eye;
    const pad = P.mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 16), P.COLOURS.gauze);
    align(pad, spot.normal);
    return {
      object: pad,
      update(time) {
        pad.position.copy(spot.point).addScaledVector(spot.normal, 0.16 + Math.sin(time * 1.6) * 0.02);
      },
    };
  },

  burn({ anchors, state }) {
    const spot = anchors[state.at ?? 'flank'];
    const mark = P.mesh(new THREE.CircleGeometry(0.3, 9), '#d9593f');
    mark.geometry.rotateX(-Math.PI / 2);
    mark.position.copy(spot.point).addScaledVector(spot.normal, 0.045);
    align(mark, spot.normal);
    mark.castShadow = false;
    return { object: mark };
  },

  dressing({ anchors, state }) {
    const spot = anchors[state.at ?? 'flank'];
    const film = P.mesh(new THREE.BoxGeometry(0.85, 0.04, 0.95), '#dff1f5', { transparent: true, opacity: 0.82 });
    film.position.copy(spot.point).addScaledVector(spot.normal, 0.09);
    align(film, spot.normal);
    return { object: film };
  },

  /** Soft pulse that shows where to look. */
  glow({ anchors, state }) {
    const spot = anchors[state.glowAt ?? state.at ?? 'chest'];
    const group = new THREE.Group();
    const rings = [0, 0.5].map((offset) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.3, 0.022, 6, 32),
        new THREE.MeshBasicMaterial({ color: P.COLOURS.alert, transparent: true, depthWrite: false }),
      );
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
      return { ring, offset };
    });
    group.position.copy(spot.point).addScaledVector(spot.normal, state.glowOut ?? 0.09);
    align(group, spot.normal);
    return {
      object: group,
      update(time) {
        rings.forEach(({ ring, offset }) => {
          const t = (time * 0.7 + offset) % 1;
          ring.scale.setScalar(0.4 + t * 1.1);
          ring.material.opacity = (1 - t) * 0.95;
        });
      },
    };
  },

  /** Default surroundings, added for some pets whether or not a step asks. */
  perch({ animal }) {
    const [y, z, radius] = animal.pet.perch;
    const scale = animal.root.scale.y;
    const height = y * scale + animal.root.position.y;
    const group = new THREE.Group();
    const bar = P.mesh(new THREE.CylinderGeometry(radius * scale, radius * scale, 2.6, 14), P.COLOURS.wood);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, height, z * scale);
    group.add(bar);
    for (const x of [-1.3, 1.3]) {
      const post = P.mesh(new THREE.CylinderGeometry(0.09, 0.09, height + 0.3, 10), P.COLOURS.wood);
      post.position.set(x, (height + 0.3) / 2 - 0.08, z * scale);
      group.add(post);
    }
    return { object: group };
  },

  tank({ animal, state }) {
    const size = animal.box.getSize(new THREE.Vector3());
    const tank = P.tank(
      new THREE.Vector3(Math.max(size.x + 1.1, 2.2), animal.box.max.y + 0.9, size.z + 1.3),
      state.cloudy ? '#9a8f4a' : undefined,
    );
    tank.position.set(0, -0.08, (animal.box.min.z + animal.box.max.z) / 2);
    const swims = animal.pet.kind === 'fish';
    const height = animal.root.position.y;
    return {
      object: tank,
      update(time) {
        if (swims) animal.root.position.y = height + Math.sin(time * 1.3) * 0.05;
      },
    };
  },

  /** Air bubbles rising through the water. */
  bubbles({ animal }) {
    const group = new THREE.Group();
    const { min, max } = animal.box;
    const x = 0.5;
    const z = min.z - 0.3;
    const top = max.y + 0.7;
    const stone = P.mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.16, 12), '#5f8790');
    stone.position.set(x, 0.14, z);
    group.add(stone);
    const bubbles = Array.from({ length: 26 }, (_, i) => {
      const bubble = P.mesh(new THREE.SphereGeometry(0.05 + (i % 4) * 0.02, 10, 8), '#ffffff', { transparent: true, opacity: 0.8 });
      bubble.castShadow = false;
      group.add(bubble);
      return bubble;
    });
    return {
      object: group,
      update(time) {
        bubbles.forEach((bubble, i) => {
          const t = (time * 0.35 + i / bubbles.length) % 1;
          bubble.position.set(x + Math.sin(i * 9 + t * 7) * 0.13, 0.25 + t * (top - 0.25), z + Math.cos(i * 5 + t * 6) * 0.13);
        });
      },
    };
  },

  testKit({ animal }) {
    const kit = P.testKit();
    kit.position.set(animal.box.max.x + 1.25, 0, animal.box.max.z - 0.5);
    kit.rotation.y = 0.6;
    return { object: kit };
  },

  /** A bucket of treated water, poured in. */
  freshWater({ animal }) {
    const group = new THREE.Group();
    const { max } = animal.box;
    const bucket = P.bucket();
    const height = max.y + 1.5;
    bucket.position.set(0.95, height, max.z - 0.4);
    bucket.rotation.z = 1.05;
    group.add(bucket);
    const from = new THREE.Vector3(0.2, height + 0.05, max.z - 0.4);
    const stream = drops({ from, to: from.clone().setY(max.y + 0.75), spread: 0.12, count: 40, fall: 0.1 });
    group.add(stream.object);
    return { object: group, update: stream.update };
  },

  /** Warmth from above on one side only, so the pet can move away. */
  lamp({ animal }) {
    const lamp = P.lamp();
    const { min, max } = animal.box;
    lamp.position.set(Math.min(0, min.x) - 0.3, Math.max(max.y + 0.75, 2.4), min.z + 0.5);
    lamp.rotation.z = -0.12;
    return {
      object: lamp,
      update: (time) => (lamp.beam.material.opacity = 0.2 + Math.sin(time * 1.5) * 0.04),
    };
  },

  thermometer({ animal, state }) {
    const gauge = P.thermometer(state.level ?? 0.6);
    const { max } = animal.box;
    gauge.position.set(max.x + 0.75, 0.95, max.z * 0.3);
    gauge.rotation.y = 0.7;
    return { object: gauge };
  },

  /** Fine spray over the whole pet. */
  mist({ animal }) {
    const size = animal.box.getSize(new THREE.Vector3());
    const middle = animal.box.getCenter(new THREE.Vector3());
    const count = 80;
    const cloud = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.03, 0), P.material(P.COLOURS.water, { roughness: 0.3 }), count);
    cloud.frustumCulled = false;
    const matrix = new THREE.Matrix4();
    const update = (time) => {
      for (let i = 0; i < count; i++) {
        const t = (time * 0.4 + i / count) % 1;
        matrix.setPosition(
          middle.x + Math.sin(i * 12.9) * (size.x * 0.5 + 0.25),
          animal.box.max.y + 0.6 - t * (size.y + 0.6),
          middle.z + Math.cos(i * 7.7) * size.z * 0.55,
        );
        cloud.setMatrixAt(i, matrix);
      }
      cloud.instanceMatrix.needsUpdate = true;
    };
    update(0);
    return { object: cloud, update };
  },

  /** Shallow dish of water that the pet stands in. */
  dish({ animal, state }) {
    const size = animal.box.getSize(new THREE.Vector3());
    const middle = animal.box.getCenter(new THREE.Vector3());
    const radius = Math.max(size.x, size.z) * 0.5 + 0.35;
    const deep = state.deep ?? 0.32;
    const group = new THREE.Group();
    const profile = [[0, -0.06], [radius, -0.06], [radius + 0.22, deep + 0.2], [radius + 0.12, deep + 0.2], [radius - 0.05, -0.02], [0, -0.02]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    group.add(P.mesh(new THREE.LatheGeometry(profile, 40), '#eef4f5', { side: THREE.DoubleSide }));
    const water = P.mesh(new THREE.CylinderGeometry(radius + 0.06, radius, 0.02, 40), P.COLOURS.water, { transparent: true, opacity: 0.55, roughness: 0.15 });
    water.castShadow = false;
    group.add(water);
    group.position.set(middle.x, 0, middle.z);
    return { object: group, update: (time) => (water.position.y = deep + Math.sin(time * 1.5) * 0.015) };
  },

  /** Two cupped hands under the body. */
  cupped({ animal, anchors }) {
    const group = new THREE.Group();
    const palms = [];
    const size = animal.hand;
    const middle = anchors.heart.point;
    const low = animal.surface(new THREE.Vector3(0, Math.max(0.35, middle.y * 0.7), middle.z), [1, 0, 0]).point;
    for (const side of [1, -1]) {
      const palm = hand({ curl: 0.55, thumb: 0.5, mirror: side < 0 });
      palm.scale.multiplyScalar(size);
      const holder = new THREE.Group();
      holder.add(palm);
      palms.push(palm);
      palm.rotation.z = side * -1.95;
      holder.position.set(side * (Math.max(low.x, 0.25) + 0.08 * size), low.y, middle.z - 0.1 * size);
      group.add(holder);
    }
    return { object: group, update: (time) => palms.forEach((palm) => palm.bend(0.55 + Math.sin(time * 1.3) * 0.04)) };
  },

  /** Hay, greens and a pellet or two in front of the nose. */
  food({ anchors }) {
    const group = new THREE.Group();
    for (let i = 0; i < 34; i++) {
      const stalk = P.mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.7, 5), ['#cdb35a', '#b7a04a', '#86a04a'][i % 3]);
      stalk.position.set(Math.sin(i * 12.9) * 0.3, 0.06 + (i % 5) * 0.045, Math.cos(i * 7.1) * 0.24);
      stalk.rotation.set(Math.PI / 2 + Math.sin(i) * 0.25, 0, i * 1.7);
      group.add(stalk);
    }
    group.position.set(anchors.nose.point.x + 0.35, 0, anchors.nose.point.z + 0.45);
    return { object: group };
  },

  /** Something taken away, or that must not be used. */
  no({ anchors, state }) {
    const spot = anchors[state.at ?? 'chest'];
    const group = new THREE.Group();
    const paint = () => new THREE.MeshBasicMaterial({ color: P.COLOURS.alert });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.065, 10, 40), paint());
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 0.06), paint());
    bar.rotation.z = -Math.PI / 4;
    group.add(ring, bar);
    group.position.copy(spot.point).addScaledVector(spot.normal, 0.55);
    group.rotation.y = Math.PI / 2 - 0.55;
    return { object: group };
  },

  /** Lead rope from the head, for walking or holding a large animal. */
  rope({ anchors }) {
    const from = anchors.mouth.point.clone();
    const to = new THREE.Vector3(from.x + 0.55, 0.9, from.z + 0.95);
    const sag = from.clone().lerp(to, 0.55).add(new THREE.Vector3(0, -0.45, 0));
    const rope = P.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([from, sag, to]), 30, 0.035, 8), P.COLOURS.alert);
    const group = new THREE.Group();
    group.add(rope);
    const palm = hand({ curl: 1.2, thumb: 1.1 });
    palm.scale.setScalar(0.5);
    palm.position.copy(to);
    palm.rotation.y = Math.PI;
    group.add(palm);
    return { object: group };
  },

  /** Small damp brush. */
  brush({ anchors, state }) {
    const spot = anchors[state.at ?? 'leg'];
    const group = new THREE.Group();
    const handle = P.mesh(new THREE.CylinderGeometry(0.035, 0.055, 1.1, 10), P.COLOURS.wood);
    handle.position.y = 0.85;
    const collar = P.mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.16, 10), '#c4ccd0');
    collar.position.y = 0.27;
    const hair = P.mesh(new THREE.ConeGeometry(0.07, 0.3, 10), '#2a2320');
    hair.rotation.x = Math.PI;
    hair.position.y = 0.08;
    group.add(handle, collar, hair);
    group.quaternion.setFromUnitVectors(UP, spot.normal.clone().add(new THREE.Vector3(0.2, 0.7, 0.3)).normalize());
    return {
      object: group,
      update(time) {
        group.position.copy(spot.point).add(new THREE.Vector3(0, 0, Math.sin(time * 2.4) * 0.12));
      },
    };
  },
};

export const EFFECT_NAMES = Object.keys(effects);

/** The place each prop is fixed to, so it moves with the skin. */
const FIXED_AT = {
  pad: 'leg', bleeding: 'leg', bite: 'leg', brush: 'leg', fingers: 'thigh', burn: 'flank', dressing: 'flank',
  coldPack: 'muzzle', card: 'muzzle', no: 'chest', glow: 'chest', eyeCover: 'eye', cone: 'nose', rope: 'mouth',
};
/** These ignore the step's `at`. */
const ALWAYS_THERE = new Set(['eyeCover', 'cone', 'rope']);
/** Hands and tools come in from outside the body. The rest grows from where it stands. */
const REACH = {
  compress: [0, 1.5, 0], ribPush: [0.2, 1.2, 0], breaths: [-0.3, 0.8, 0], thrust: [1.1, -0.1, 0], backBlow: [0, 0.6, 0], torch: [0.4, 0.2, 0.9],
  pad: [0.8, 0.4, 0.4], coldPack: [0.7, 0.5, 0.3], fingers: [0.7, 0.5, 0.3], eyeCover: [0.5, 0.2, 0.5], cupped: [0, -0.7, 0], card: [0.6, 0.4, 0.3],
  brush: [0.5, 0.7, 0.3], wrap: [0, 0, 0],
};
const GROWS = new Set(['bowl', 'board', 'carrier', 'towel', 'cushions', 'toxins', 'phone', 'testKit', 'lamp', 'thermometer', 'dish', 'food', 'no', 'dressing', 'cone', 'airflow', 'tank', 'snake', 'bee', 'freshWater']);
/** How long a hand takes to arrive. Its own movement starts after that. */
export const REACH_TIME = 0.6;

/** Build every effect a step asks for. Unknown names are an error, not silence. `kept` were already on the stage. */
export function createEffects(names, context, kept = []) {
  const parent = new THREE.Group();
  const { animal, state } = context;
  const parts = names.map((name) => {
    const make = effects[name];
    if (!make) throw new Error(`Unknown effect: ${name}`);
    const { object, update } = make(context);
    const holder = new THREE.Group();
    holder.matrixAutoUpdate = false;
    if (object) holder.add(object);
    parent.add(holder);
    let fixed = FIXED_AT[name];
    if (fixed && !ALWAYS_THERE.has(name)) fixed = (name === 'glow' && state.glowAt) || state.at || fixed;
    return { name, object, update, holder, fixed, stays: kept.includes(name) };
  });
  const enter = new THREE.Matrix4();
  const at = new THREE.Vector3();
  return {
    parent,
    update(time, age = 99) {
      for (const { name, update, stays } of parts) {
        const wait = REACH[name] && !stays && age < 90 ? REACH_TIME : 0;
        update?.(Math.max(0, time - wait), stays ? 99 : age);
      }
    },
    /** Put everything where the pet is now. Call after the pet has moved. */
    place(age = 99) {
      for (const { name, object, holder, fixed, stays } of parts) {
        if (!object) continue;
        if (fixed) animal.carry(fixed, holder.matrix);
        else holder.matrix.identity();
        const t = stays ? 1 : Math.min(1, age / REACH_TIME);
        if (t < 1 && REACH[name]) {
          const left = (1 - t) ** 3;
          holder.matrix.multiply(enter.makeTranslation(...REACH[name].map((v) => v * left)));
        } else if (t < 1 && GROWS.has(name)) {
          // A small overshoot, as if it was set down.
          const u = t - 1;
          const size = Math.max(0.001, 1 + 2.2 * u ** 3 + 1.2 * u ** 2);
          at.copy(object.position);
          holder.matrix.multiply(enter.makeTranslation(at.x, at.y, at.z))
            .multiply(enter.makeScale(size, size, size)).multiply(enter.makeTranslation(-at.x, -at.y, -at.z));
        }
        holder.matrixWorldNeedsUpdate = true;
      }
    },
    dispose: () => dispose(parent),
  };
}
