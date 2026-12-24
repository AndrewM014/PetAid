import * as THREE from 'three';

const PRESS_SLOTS = 3;

/**
 * Wraps one animal model: poses it, finds places on its surface, and lets
 * effects push the skin in or out (compressions, breathing, swelling).
 */
export class Animal {
  constructor(gltf, species) {
    this.species = species;
    this.root = new THREE.Group();
    this.model = gltf.scene;
    this.root.add(this.model);
    this.clips = gltf.animations;
    this.mixer = new THREE.AnimationMixer(this.model);
    this.meshes = [];
    this.bones = {};
    this.slots = Array.from({ length: PRESS_SLOTS }, () => ({
      point: { value: new THREE.Vector3() },
      push: { value: new THREE.Vector3() },
      radius: { value: 1 },
    }));

    this.model.traverse((node) => {
      if (node.isBone) this.bones[node.name] = node;
      if (!node.isSkinnedMesh) return;
      node.castShadow = true;
      node.receiveShadow = true;
      node.frustumCulled = false;
      node.material = this.prepareMaterial(node.material);
      this.meshes.push(node);
    });
    this.raycaster = new THREE.Raycaster();
    this.raycaster.far = 20;
  }

  prepareMaterial(source) {
    const material = new THREE.MeshStandardMaterial({
      color: source.color,
      roughness: 0.92,
      flatShading: true,
      side: THREE.DoubleSide,
    });
    material.name = source.name;
    material.onBeforeCompile = (shader) => {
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
    };
    return material;
  }

  /** 'stand', or 'side' for lying with the right side down. */
  pose(name) {
    this.poseName = name;
    this.mixer.stopAllAction();
    const lying = name === 'side';
    const clip = this.clips.find((c) => c.name === (lying ? 'Death' : 'Idle'));
    const action = this.mixer.clipAction(clip);
    action.reset().setLoop(THREE.LoopOnce).play();
    action.clampWhenFinished = true;
    this.mixer.setTime(lying ? clip.duration - 0.001 : 0);

    // The clip lies on the left side. Mirroring puts the right side down.
    this.root.scale.set(lying ? -1 : 1, 1, 1);
    this.root.position.set(lying ? 1.2 : 0, lying ? 0.12 : 0, 0);
    this.root.updateMatrixWorld(true);
    this.rest = {};
    for (const [key, bone] of Object.entries(this.bones)) this.rest[key] = bone.quaternion.clone();
    this.clearPush();
    this.anchors = this.findAnchors(lying);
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
    this.raycaster.set(centre.clone().addScaledVector(dir, 6), dir.clone().negate());
    const hit = this.raycaster.intersectObjects(this.meshes, false)[0];
    return { point: hit ? hit.point : centre.clone(), normal: dir };
  }

  findAnchors(lying) {
    for (const mesh of this.meshes) {
      mesh.skeleton.update();
      mesh.computeBoundingSphere();
      mesh.computeBoundingBox();
    }
    const up = [0, 1, 0];
    // While standing, the dog's left side faces the camera.
    const side = lying ? up : [1, 0, 0];
    const under = lying ? [1, 0.25, 0] : [0.25, -1, 0];
    const spine = lying ? [-1, 0.4, 0] : up;
    const near = lying ? 'R' : 'L';
    const chest = this.between('Torso2', 'Torso3', 0.55);
    const head = this.bone('Head');
    const nose = this.surface(head.clone().add(new THREE.Vector3(0, lying ? 0 : -0.08, 0)), [0, 0, 1]);
    const eye = this.eye(lying);
    return {
      chest: this.surface(chest.clone().add(new THREE.Vector3(lying ? 0.12 : 0, lying ? 0 : -0.15, 0)), side),
      heart: this.surface(chest.clone().add(new THREE.Vector3(lying ? 0.3 : 0, lying ? 0 : -0.35, 0.1)), side),
      flank: this.surface(this.between('Back', 'Torso', 0.7), side),
      belly: this.surface(this.between('Back', 'Torso', 0.75), under),
      bellySide: this.surface(
        this.between('Torso', 'Torso2', 0.35).add(new THREE.Vector3(lying ? 0.25 : 0, lying ? 0 : -0.3, 0)), side),
      shoulders: this.surface(this.between('Torso2', 'Torso3', 0.8), spine),
      underRibs: this.surface(this.between('Torso', 'Torso2', 0.7), under),
      neck: this.surface(this.bone('Neck2'), side),
      nose,
      mouth: {
        point: nose.point.clone().add(new THREE.Vector3(lying ? 0.1 : 0.1, lying ? 0.06 : -0.12, -0.12)),
        normal: new THREE.Vector3(0, 0, 1),
      },
      muzzle: this.surface(head.clone().lerp(nose.point, 0.6), side),
      eye,
      leg: this.surface(this.between(`FrontLowerLeg${near}`, `IKFrontLeg${near}`, 0.45), side),
      paw: this.surface(this.bone(`FF${near}`), lying ? up : [0.6, 0.3, 1]),
      hindLeg: this.surface(this.between(`BackUpperLeg${near}`, `BackLowerLeg${near}`, 0.6), side),
      thigh: this.surface(this.bone(`BackUpperLeg${near}`), lying ? [1, 0.6, 0.2] : [0.5, 0, 1]),
    };
  }

  /** Middle of the eye that faces the camera, read from the eye mesh itself. */
  eye(lying) {
    const middle = new THREE.Vector3();
    const vertex = new THREE.Vector3();
    let count = 0;
    const head = this.bone('Head');
    for (const mesh of this.meshes) {
      if (!/^Eyes/.test(mesh.material.name)) continue;
      for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
        mesh.getVertexPosition(i, vertex).applyMatrix4(mesh.matrixWorld);
        const near = lying ? vertex.y > head.y : vertex.x > 0;
        if (!near) continue;
        middle.add(vertex);
        count++;
      }
    }
    return {
      point: middle.divideScalar(count || 1),
      normal: new THREE.Vector3(...(lying ? [0, 1, 0.3] : [1, 0.1, 0.5])).normalize(),
    };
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

  /** Small shaking of the legs, neck and tail around the resting pose. */
  tremble(time, amount) {
    const parts = ['Neck1', 'Neck3', 'FrontUpperLegL', 'FrontUpperLegR', 'BackUpperLegL', 'BackUpperLegR', 'Tail2'];
    parts.forEach((name, i) => {
      const bone = this.bones[name];
      if (!bone) return;
      const angle = Math.sin(time * (17 + i * 2.3) + i * 1.7) * amount;
      bone.quaternion.copy(this.rest[name]).multiply(
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), angle),
      );
    });
  }
}
