import * as THREE from 'three';
import * as P from './props.js';

const UP = new THREE.Vector3(0, 1, 0);
const ease = (t) => t * t * (3 - 2 * t);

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

/** A run of small drops from `from` to `to`, optionally spread out on landing. */
function drops({ from, to, count = 46, colour = P.COLOURS.water, size = 0.055, speed = 1.5, spread = 0.18, fall = 0.5 }) {
  const mesh = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(size, 0),
    P.material(colour, { roughness: 0.3 }),
    count,
  );
  mesh.frustumCulled = false;
  const seeds = Array.from({ length: count }, (_, i) => ({
    t: i / count,
    x: Math.sin(i * 12.9) * spread,
    z: Math.cos(i * 7.3) * spread,
  }));
  const m = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const update = (time) => {
    seeds.forEach((s, i) => {
      const t = (time * speed + s.t) % 1;
      if (t < 0.7) {
        p.lerpVectors(from, to, ease(t / 0.7));
        p.x += s.x * 0.5;
        p.z += s.z * 0.5;
      } else {
        const after = (t - 0.7) / 0.3;
        p.copy(to);
        p.x += s.x * (0.5 + after * 4);
        p.z += s.z * (0.5 + after * 4);
        p.y -= after * after * fall * 2;
      }
      m.makeScale(1, t < 0.7 ? 1.5 : 1, 1).setPosition(p);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { object: mesh, update };
}

const effects = {
  /** Compressions. Two stacked hands for a dog, one wrapped hand for a cat. */
  compress({ animal, anchors, state }) {
    const group = new THREE.Group();
    const { point } = anchors.chest;
    const small = animal.species === 'cat';
    if (small) {
      const over = P.hand({ curl: 1.05, thumb: 1.1 });
      over.rotation.y = -Math.PI / 2;
      over.position.set(-0.05, 0.12, 0);
      group.add(over);
    } else {
      const lower = P.hand({ curl: -0.05, thumb: 0.9 });
      lower.position.set(0, 0.14, 0);
      lower.rotation.y = 0.35;
      const upper = P.hand({ curl: 0.2, mirror: true });
      upper.position.set(0.02, 0.33, -0.02);
      upper.rotation.y = -0.25;
      group.add(lower, upper);
      for (const [x, tilt] of [[-0.05, 0.22], [0.05, -0.22]]) {
        const arm = P.forearm(1.7);
        arm.position.set(x, 0.42, -0.3);
        arm.rotation.set(-0.12, 0, tilt);
        group.add(arm);
      }
    }
    const down = new THREE.Vector3();
    return {
      object: group,
      update(time) {
        const beat = (time * state.bpm) / 60;
        const phase = beat % 1;
        const press = phase < 0.45 ? ease(phase / 0.45) : 1 - ease((phase - 0.45) / 0.55);
        const depth = press * (small ? 0.24 : 0.36);
        group.position.copy(point).setY(point.y - depth);
        animal.push(0, point, down.set(0, -depth, 0), 0.62);
      },
    };
  },

  /** Quick firm pushes on the side of the ribs. */
  ribPush({ animal, anchors }) {
    const group = new THREE.Group();
    const left = P.hand({ curl: 0.2 });
    left.position.set(0, 0.1, 0.26);
    const right = P.hand({ curl: 0.2, mirror: true });
    right.position.set(0, 0.1, -0.36);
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
    const puffs = Array.from({ length: 7 }, () => {
      const puff = P.mesh(new THREE.IcosahedronGeometry(0.1, 1), P.COLOURS.air, { transparent: true, opacity: 0.85 });
      group.add(puff);
      return puff;
    });
    const hold = P.hand({ curl: 1.1, thumb: 1.2 });
    hold.position.copy(anchors.muzzle.point).add(new THREE.Vector3(-0.08, 0.1, 0));
    hold.rotation.y = -Math.PI / 2;
    group.add(hold);
    const rise = new THREE.Vector3();
    return {
      object: group,
      update(time) {
        const t = (time % 2.4) / 2.4;
        const breath = t < 0.45 ? ease(t / 0.45) : Math.max(0, 1 - ease((t - 0.45) / 0.45));
        puffs.forEach((puff, i) => {
          const along = (t / 0.45) * 1.6 - i * 0.16;
          puff.visible = along > 0 && along < 1;
          puff.position.copy(nose).add(new THREE.Vector3(Math.sin(i) * 0.05, 0.02, 0.9 * (1 - along)));
          puff.scale.setScalar(1.3 - along * 0.8);
        });
        animal.push(1, anchors.chest.point, rise.set(0, breath * 0.2, 0), 0.9);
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
    return { update: (time) => animal.tremble(time, 0.07) };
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
    const fist = P.hand({ curl: 1.35, thumb: 1.3 });
    fist.rotation.set(Math.PI, 0, 0);
    const cover = P.hand({ curl: 1.0, thumb: 1.1, mirror: true });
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
    const palm = P.hand({ curl: 0.1 });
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
  pad({ animal, anchors, state }) {
    const spot = anchors[state.at ?? 'leg'];
    const group = new THREE.Group();
    const gauze = P.mesh(new THREE.BoxGeometry(0.62, 0.1, 0.52), P.COLOURS.gauze);
    const palm = P.hand({ curl: 0.5 });
    palm.scale.setScalar(0.72 * animal.hand);
    palm.rotation.y = Math.PI / 2 + 0.5;
    group.add(gauze, palm);
    group.position.copy(spot.point);
    align(group, spot.normal);
    return {
      object: group,
      update(time) {
        palm.position.y = 0.08 + 0.09 * animal.hand + (0.5 + 0.5 * Math.sin(time * 1.8)) * 0.025;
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

  /** Bandage turns that wind around the lower leg. */
  wrap({ animal }) {
    const group = new THREE.Group();
    const top = animal.bone('FrontLowerLegL');
    const ankle = animal.bone('IKFrontLegL');
    const toe = animal.bone('FFL');
    const path = [toe.clone().setY(0.14), ankle, ankle.clone().lerp(top, 0.55)];
    const curve = new THREE.CatmullRomCurve3(path);
    const turns = 9;
    const rings = Array.from({ length: turns }, (_, i) => {
      const t = i / (turns - 1);
      const ring = P.mesh(
        new THREE.CylinderGeometry(0.235 - t * 0.02, 0.24 - t * 0.02, 0.15, 12),
        i % 2 ? '#ffffff' : '#e6eef0',
      );
      ring.position.copy(curve.getPointAt(t));
      ring.quaternion.setFromUnitVectors(UP, curve.getTangentAt(t));
      ring.rotateZ(i % 2 ? 0.12 : -0.12);
      group.add(ring);
      return ring;
    });
    return {
      object: group,
      update(time) {
        const shown = Math.min(turns, ((time % 7) / 4) * turns);
        rings.forEach((ring, i) => (ring.visible = i < shown || time === 0));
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
    const ray = new THREE.Raycaster();
    const down = new THREE.Vector3(0, -1, 0);
    const heights = [];
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i) * (animal.rigged ? (lying ? 0.92 : 0.6) : (size.x + 0.5) / 3.2) + middle.x + (lying ? 0.35 : 0);
      const z = position.getZ(i) * (animal.rigged ? 1 : Math.min(1, (size.z * 0.6) / 2.3)) + middle.z;
      ray.set(new THREE.Vector3(x, 6, z), down);
      const hit = ray.intersectObjects(animal.meshes, false)[0];
      if (hit && upright) hit.point.y = Math.min(hit.point.y, anchors.eye.point.y + 0.15);
      heights.push(hit ? hit.point.y + 0.1 : lying ? 0.05 : animal.rigged ? 0.95 : animal.box.max.y * 0.3);
      position.setXYZ(i, x, 0, z);
    }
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
    return { object: group };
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
    const palm = P.hand({ curl: 0.6 });
    palm.position.set(-0.05, 0.24, -0.06);
    palm.scale.setScalar(0.66 * animal.hand);
    palm.rotation.y = Math.PI / 2 + 0.7;
    group.add(pack, palm);
    group.position.copy(spot.point);
    align(group, spot.normal);
    return { object: group };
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
    const palm = P.hand({ curl: 0.45 });
    palm.position.copy(spot.point).addScaledVector(spot.normal, 0.42 * animal.hand);
    palm.scale.setScalar(animal.hand);
    const target = spot.point.clone();
    palm.lookAt(target);
    palm.rotateX(-0.35);
    return { object: palm };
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
    const size = animal.hand;
    const middle = anchors.heart.point;
    const low = animal.surface(new THREE.Vector3(0, Math.max(0.35, middle.y * 0.7), middle.z), [1, 0, 0]).point;
    for (const side of [1, -1]) {
      const palm = P.hand({ curl: 0.55, thumb: 0.5, mirror: side < 0 });
      palm.scale.multiplyScalar(size);
      const holder = new THREE.Group();
      holder.add(palm);
      palm.rotation.z = side * -1.95;
      holder.position.set(side * (Math.max(low.x, 0.25) + 0.08 * size), low.y, middle.z - 0.1 * size);
      group.add(holder);
    }
    return { object: group };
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
    const palm = P.hand({ curl: 1.2, thumb: 1.1 });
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

/** Build every effect a step asks for. Unknown names are an error, not silence. */
export function createEffects(names, context) {
  const parent = new THREE.Group();
  const updates = [];
  for (const name of names) {
    const make = effects[name];
    if (!make) throw new Error(`Unknown effect: ${name}`);
    const { object, update } = make(context);
    if (object) parent.add(object);
    if (update) updates.push(update);
  }
  return {
    parent,
    update: (time) => updates.forEach((u) => u(time)),
    dispose: () => dispose(parent),
  };
}
