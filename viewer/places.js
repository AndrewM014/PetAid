import * as THREE from 'three';
import homeFile from '../assets/viewer/places/home.jpg';
import gardenFile from '../assets/viewer/places/garden.jpg';
import meadowFile from '../assets/viewer/places/meadow.jpg';
import woodsFile from '../assets/viewer/places/woods.jpg';
import desertFile from '../assets/viewer/places/desert.jpg';
import { grainTexture } from './coat.js';

/**
 * Where each pet is seen. A photo taken all the way round is the view behind the pet, colours the light
 * on it, and is laid out flat as the floor. The photo is soft, so the floor gets its own fine detail.
 *
 * `floor`: 0 boards, 1 grass, 2 earth and leaves, 3 sand.
 */
const PLACES = {
  home: { file: homeFile, floor: 0, sun: '#fff0da', light: 0.62, dim: 1 },
  garden: { file: gardenFile, floor: 1, sun: '#fff4dc', light: 0.62, dim: 0.9 },
  meadow: { file: meadowFile, floor: 1, sun: '#ffe9c4', light: 0.62, dim: 0.9 },
  woods: { file: woodsFile, floor: 2, sun: '#fff3d6', light: 0.62, dim: 0.72 },
  desert: { file: desertFile, floor: 3, sun: '#ffe8cc', light: 0.62, dim: 0.95 },
};
const KINDS = {
  dog: 'garden', cat: 'home', small: 'home', bird: 'home', poultry: 'meadow', reptile: 'desert',
  amphibian: 'woods', fish: 'home', invertebrate: 'woods', hoofed: 'meadow',
};
const PETS = {
  axolotl: 'home', hedgehog: 'garden', tortoise: 'garden', turtle: 'garden', iguana: 'woods', anole: 'woods', 'tokay-gecko': 'woods',
  boa: 'woods', 'corn-snake': 'woods', tarantula: 'desert', 'hermit-crab': 'desert', pigeon: 'garden',
};
export const placeOf = (pet) => PETS[pet.id] ?? KINDS[pet.kind];

const RADIUS = 7;
const BLADES = 5200;

export class Places {
  constructor(renderer, scene, sun) {
    Object.assign(this, { scene, sun, ready: {}, dim: 1, night: false });
    this.light = new THREE.PMREMGenerator(renderer);
    this.uniforms = { uPhoto: { value: null }, uFloor: { value: 0 }, uGrain: { value: grainTexture() }, uDim: { value: 1 } };
    this.floor = this.makeFloor();
    this.grass = this.makeGrass();
    scene.add(this.floor, this.grass);
  }

  load(name) {
    this.ready[name] ??= createImageBitmap(new Blob([PLACES[name].file], { type: 'image/jpeg' }), { imageOrientation: 'flipY' }).then((image) => {
      const photo = new THREE.Texture(image);
      Object.assign(photo, { mapping: THREE.EquirectangularReflectionMapping, colorSpace: THREE.SRGBColorSpace, flipY: false, wrapS: THREE.RepeatWrapping, needsUpdate: true });
      return { photo, glow: this.light.fromEquirectangular(photo).texture };
    });
    return this.ready[name];
  }

  async go(name) {
    const { photo, glow } = await this.load(name);
    return () => {
      const place = PLACES[name];
      this.scene.background = photo;
      this.scene.environment = glow;
      this.scene.environmentIntensity = place.light;
      this.sun.color.set(place.sun);
      this.uniforms.uPhoto.value = photo;
      this.uniforms.uFloor.value = place.floor;
      this.dim = place.dim;
      this.dark(this.night);
      this.grass.visible = place.floor === 1;
    };
  }

  /** The view is turned down with the phone's dark theme, and the pet stays as bright. */
  dark(night) {
    this.night = night;
    this.scene.backgroundIntensity = this.uniforms.uDim.value = this.dim * (night ? 0.55 : 1);
  }

  /** Nothing but the pet, for pictures that are cut out. */
  hide() {
    this.scene.background = null;
    this.floor.visible = this.grass.visible = false;
  }

  makeFloor() {
    const material = new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.vertexShader = `varying vec3 vFlat;\n${shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFlat = vec3(position.x, 0.0, -position.y);')}`;
      shader.fragmentShader = `varying vec3 vFlat;\n${FLOOR}\n${shader.fragmentShader
        .replace('#include <map_fragment>', `
          diffuseColor.rgb = floorColour(vFlat);
          diffuseColor.a = 1.0 - smoothstep(${(RADIUS * 0.35).toFixed(2)}, ${RADIUS.toFixed(2)}, length(vFlat));`)
        // The photo is lit already. Only the pet's shadow is added.
        .replace('#include <opaque_fragment>', `
          float shade = 1.0;
          #if NUM_DIR_LIGHT_SHADOWS > 0
            shade = receiveShadow ? getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowIntensity, directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]) : 1.0;
          #endif
          outgoingLight = diffuseColor.rgb * mix(vec3(0.34, 0.36, 0.42), vec3(1.0), shade) * uDim;
          #include <opaque_fragment>`)}`;
    };
    const floor = new THREE.Mesh(new THREE.CircleGeometry(RADIUS, 48), material);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.09;
    floor.receiveShadow = true;
    floor.renderOrder = -2;
    return floor;
  }

  /** Real blades, short under the pet so its feet are never hidden. */
  makeGrass() {
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, 1, 0], 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    let seed = 11;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const root = new Float32Array(BLADES * 4);
    const lean = new Float32Array(BLADES * 3);
    for (let i = 0; i < BLADES; i++) {
      const angle = random() * Math.PI * 2;
      const far = Math.sqrt(random()) * 4.6;
      const tall = (0.05 + 0.13 * THREE.MathUtils.smoothstep(far, 1, 3.4)) * (0.6 + random() * 0.8);
      root.set([Math.cos(angle) * far, Math.sin(angle) * far, random() * Math.PI, tall], i * 4);
      lean.set([(random() - 0.5) * 0.9, (random() - 0.5) * 0.9, random()], i * 3);
    }
    geometry.setAttribute('aRoot', new THREE.InstancedBufferAttribute(root, 4));
    geometry.setAttribute('aLean', new THREE.InstancedBufferAttribute(lean, 3));
    geometry.instanceCount = BLADES;
    const material = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.vertexShader = `attribute vec4 aRoot; attribute vec3 aLean; varying vec3 vFlat; varying vec2 vBlade;\n${shader.vertexShader.replace('#include <begin_vertex>', `
        vec3 transformed = vec3(aRoot.x, -0.09, aRoot.y);
        vFlat = vec3(aRoot.x, 0.0, aRoot.y);
        vBlade = vec2(position.y, aLean.z);
        transformed.xz += vec2(cos(aRoot.z), sin(aRoot.z)) * position.x * 0.022;
        transformed += vec3(aLean.x, 1.0, aLean.y) * position.y * aRoot.w;`)}`;
      shader.fragmentShader = `varying vec3 vFlat; varying vec2 vBlade;\n${FLOOR}\n${shader.fragmentShader
        .replace('#include <map_fragment>', 'diffuseColor.rgb = photoAt(vFlat) * (0.62 + 0.75 * vBlade.x) * (0.8 + 0.45 * vBlade.y);')
        .replace('#include <opaque_fragment>', `
          float shade = 1.0;
          #if NUM_DIR_LIGHT_SHADOWS > 0
            shade = receiveShadow ? getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowIntensity, directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]) : 1.0;
          #endif
          outgoingLight = diffuseColor.rgb * mix(vec3(0.34, 0.36, 0.42), vec3(1.0), shade) * uDim;
          #include <opaque_fragment>`)}`;
    };
    const grass = new THREE.Mesh(geometry, material);
    grass.frustumCulled = false;
    grass.receiveShadow = true;
    return grass;
  }
}

const FLOOR = /* glsl */ `
uniform sampler2D uPhoto; uniform highp sampler3D uGrain; uniform float uFloor; uniform float uDim;
/** The photo as seen from the height it was taken at, laid on the floor. */
vec3 photoAt(vec3 p) {
  vec3 d = normalize(p - vec3(0.0, 1.9, 0.0));
  vec2 at = vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(d.y) * 0.31830989 + 0.5);
  // Straight down the photo is one smeared point, so blend to the floor's plain colour there.
  vec3 plain = mix(textureLod(uPhoto, vec2(0.12, 0.3), 6.0).rgb, textureLod(uPhoto, vec2(0.62, 0.3), 6.0).rgb, 0.4);
  return mix(plain, textureLod(uPhoto, at, 1.5).rgb, smoothstep(0.6, 4.2, length(p)) * 0.85 + 0.05);
}
float speck(vec3 p, float size) { return texture(uGrain, p / (size * 12.0)).r; }
vec3 floorColour(vec3 p) {
  vec3 c = photoAt(p);
  if (uFloor < 0.5) {
    float row = floor(p.x / 0.62);
    float along = p.z / 3.4 + fract(row * 0.37) * 1.7;
    vec2 at = vec2(fract(p.x / 0.62), fract(along));
    vec2 soft = fwidth(vec2(p.x / 0.62, along)) + vec2(0.012, 0.002);
    float gap = smoothstep(0.0, soft.x, at.x) * smoothstep(0.0, soft.x, 1.0 - at.x) * smoothstep(0.0, soft.y, at.y);
    float tone = fract(sin(row * 12.9 + floor(along) * 78.2) * 43758.5);
    float veins = texture(uGrain, vec3(p.x * 2.6, row * 0.3, p.z * 0.16)).r;
    return c * (0.86 + 0.16 * tone) * (0.88 + 0.2 * veins) * mix(0.55, 1.0, gap);
  }
  if (uFloor < 1.5) return c * (0.55 + 0.5 * speck(p, 0.03)) * (0.75 + 0.4 * speck(p, 0.3));
  if (uFloor < 2.5) return c * (0.6 + 0.6 * speck(p, 0.09)) * (0.75 + 0.4 * speck(p.zxy * 1.7, 0.028));
  return c * (0.86 + 0.2 * speck(p, 0.02)) * (0.82 + 0.3 * speck(p, 0.4));
}
`;
