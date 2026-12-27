import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Animal } from './animal.js';
import { LAYERS } from './coat.js';
import { createEffects, FIXED_AT } from './effects.js';
import { prepareHand } from './hand.js';
import { placeOf, Places } from './places.js';
import pets from '../src/data/pets.json';
import kitFile from '../assets/models/first-aid-kit.glb';
import handFile from '../assets/viewer/hand.glb';

/** Where the camera looks (an anchor) and from where, in degrees and metres. */
const VIEWS = {
  stand: {
    full: { at: 'chest', offset: [-0.5, -0.2, -0.3], az: 52, el: 14, dist: 8.9 },
    head: { at: 'muzzle', offset: [0, 0, -0.15], az: 48, el: 12, dist: 4.1 },
    chest: { at: 'chest', offset: [0, 0, 0], az: 62, el: 14, dist: 5.6 },
    leg: { at: 'leg', offset: [0, 0.05, 0], az: 48, el: 14, dist: 4.4 },
    belly: { at: 'bellySide', offset: [0, 0, 0], az: 70, el: 6, dist: 6 },
    hind: { at: 'hindLeg', offset: [0, 0.4, 0.2], az: 78, el: 10, dist: 5.2 },
  },
  side: {
    full: { at: 'chest', offset: [0.3, -0.2, -0.2], az: 58, el: 38, dist: 8.4 },
    head: { at: 'muzzle', offset: [0, 0, 0], az: 34, el: 40, dist: 4.4 },
    chest: { at: 'chest', offset: [0.1, 0, 0.1], az: 58, el: 30, dist: 6.2 },
    leg: { at: 'paw', offset: [0, 0, 0], az: 60, el: 36, dist: 4.6 },
    belly: { at: 'bellySide', offset: [0, 0, 0], az: 72, el: 34, dist: 6 },
    hind: { at: 'hindLeg', offset: [0, 0, 0.2], az: 84, el: 36, dist: 5.4 },
  },
};

const canvas = document.getElementById('stage');
const labels = document.getElementById('labels');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
const controls = new OrbitControls(camera, canvas);
controls.enablePan = false;
controls.enableDamping = true;
controls.minDistance = 2.6;
controls.maxDistance = 12;
controls.maxPolarAngle = Math.PI * 0.52;

renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0.88;
scene.add(new THREE.HemisphereLight('#f4f8ff', '#8d8579', 0.8));
const sun = new THREE.DirectionalLight('#fff1dc', 3.1);
sun.position.set(5.5, 7, 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 });
sun.shadow.radius = 3;
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.06;
scene.add(sun);
const places = new Places(renderer, scene, sun);

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const PETS = Object.fromEntries(pets.map((pet) => [pet.id, pet]));
const files = { kit: kitFile };
const loaded = {};
const handReady = loader.parseAsync(handFile.slice().buffer, '').then(prepareHand);

/** The app sends each pet's file as base64 the first time that pet is shown. */
function addFile(name, base64) {
  const text = atob(base64);
  const bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
  files[name] = bytes;
}

function load(name) {
  if (!files[name]) throw new Error(`No file for ${name}`);
  loaded[name] ??= loader.parseAsync(files[name].slice().buffer, '').then((gltf) => {
    if (name !== 'kit') return new Animal(gltf, PETS[name]);
    gltf.scene.traverse((n) => {
      if (!n.isMesh) return;
      n.castShadow = n.receiveShadow = true;
      n.material.metalness = 0;
      n.material.roughness = 0.8;
    });
    return gltf.scene;
  });
  return loaded[name];
}

/** Camera for a still pet: close-ups are sized from the pet itself. */
function stillView(animal, name) {
  const { box, anchors, pet } = animal;
  const size = box.getSize(new THREE.Vector3());
  const middle = box.getCenter(new THREE.Vector3());
  const whole = Math.max(size.y * 1.05, size.z, size.x) * 2.35;
  const upright = size.y > size.z * 1.05;
  const views = {
    full: { target: middle, az: 48, el: pet.kind === 'invertebrate' ? 22 : 12, dist: whole },
    head: { target: anchors.eye.point.clone().lerp(anchors.nose.point, 0.5), az: 46, el: 10, dist: whole * 0.52 },
    chest: { target: anchors.chest.point.clone().lerp(middle, 0.4), az: 58, el: 12, dist: whole * 0.72 },
    leg: { target: anchors.leg.point, az: 48, el: 12, dist: whole * 0.52 },
    belly: { target: anchors.bellySide.point.clone().lerp(middle, 0.4), az: 68, el: 6, dist: whole * 0.72 },
    hind: { target: anchors.thigh.point, az: 80, el: 10, dist: whole * 0.6 },
    // Room for a carrier, a lamp or water around the pet.
    wide: { target: middle, az: 44, el: 20, dist: whole * (upright ? 1.3 : 1.35) },
  };
  // The whole tank has to fit, so fish are never shown closer than this.
  if (pet.kind === 'fish' && name === 'full') return views.wide;
  return views[name];
}

let current = null;
let request = 0;
let playing = true;
let awake = true;
let clock = 0;
let last = 0;
let flight = null;
let home = null;
/** Never restarts, so a pet's head does not jump back when the step changes. */
let lifeTime = 0;
/** How freely the pet moves now, moving towards what the step allows. */
let ease = 0;
/** Seconds since this scene's props arrived. */
let age = 0;
/** Rolling from standing to lying, or back. */
let rolling = null;
const ROLL_TIME = 0.9;
/** The camera sways a little until someone turns the model. */
let sway = 0;
let swaying = true;

/** Props that hold the pet or cover its head leave it less room to move. */
const HOLDS = { cupped: 0.4, carrier: 0.6, towelWrap: 0.3, blanket: 0.5, rope: 0.45, bloat: 0.5, tremble: 0.15, cone: 0.7 };
const AT_HEAD = ['nose', 'mouth', 'muzzle', 'eye', 'neck'];
const TOUCHES = ['pad', 'fingers', 'coldPack', 'card', 'water', 'brush', 'glow', 'bleeding', 'swelling'];

/** The fur is parted this far round what would be hidden in it. */
const WOUNDS = { bleeding: 0.2, bite: 0.18, burn: 0.3 };

/** 1 for a pet at ease, less while it is treated, 0 when the step is about a pet that does not move. */
function freedom(spec) {
  const names = spec.effects ?? [];
  if (names.includes('still') || spec.pose === 'side') return 0;
  let most = 1;
  for (const name of names) {
    most = Math.min(most, HOLDS[name] ?? 1);
    if (['eyeCover', 'torch', 'backBlow', 'thrust', 'breaths'].includes(name)) most = Math.min(most, 0.15);
    const at = (name === 'glow' && spec.options?.glowAt) || spec.options?.at || (['coldPack', 'card', 'swelling'].includes(name) ? 'muzzle' : 'leg');
    if (TOUCHES.includes(name)) most = Math.min(most, AT_HEAD.includes(at) ? (name === 'glow' ? 0.5 : 0.18) : 0.55);
  }
  return most;
}

/** The phone took the graphics memory back. The page stays blank, so the app replaces it. */
let lost = false;

function send(message) {
  if (lost) return;
  const text = JSON.stringify(message);
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(text);
  else if (window.parent !== window) window.parent.postMessage(text, '*');
}

function place(target, az, el, dist) {
  const a = THREE.MathUtils.degToRad(az);
  const e = THREE.MathUtils.degToRad(el);
  // Keep the whole pet in frame when the stage is narrow.
  const fit = dist * Math.max(1, 1.12 / camera.aspect);
  return new THREE.Vector3(
    target.x + Math.sin(a) * Math.cos(e) * fit,
    target.y + Math.sin(e) * fit,
    target.z + Math.cos(a) * Math.cos(e) * fit,
  );
}

const FLY_TIME = 0.75;
function flyTo(view, instant, seconds = FLY_TIME) {
  home = view;
  const position = place(view.target, view.az, view.el, view.dist);
  if (instant || calm.matches) {
    camera.position.copy(position);
    controls.target.copy(view.target);
    controls.update();
    flight = null;
    return;
  }
  flight = { from: camera.position.clone(), fromTarget: controls.target.clone(), to: position, toTarget: view.target, t: 0, seconds };
}

function clearScene() {
  if (!current) return;
  current.effects?.dispose();
  scene.remove(current.object, ...(current.effects ? [current.effects.parent] : []));
  labels.replaceChildren();
}

async function show(spec) {
  const id = ++request;
  const [model, arrive] = await Promise.all([load(spec.model), places.go(spec.model === 'kit' ? 'home' : placeOf(PETS[spec.model])), handReady]);
  if (id !== request) return;
  const first = current === null;
  const samePet = !first && current.model === spec.model;
  const changedPose = !first && (current.pose !== spec.pose || !samePet);
  const kept = samePet && !changedPose ? current.names ?? [] : [];
  clearScene();
  arrive();
  clock = 0;
  age = 0;
  rolling = null;

  if (spec.model === 'kit') {
    const box = new THREE.Box3().setFromObject(model);
    model.position.y -= box.min.y + 0.08;
    scene.add(model);
    current = { object: model, model: 'kit', marks: [] };
    flyTo({ target: new THREE.Vector3(0, 0.75, 0), az: 28, el: 16, dist: 5.4 }, true);
    send({ type: 'shown' });
    return;
  }

  const before = samePet && changedPose && model.rigged && !calm.matches ? model.snapshot() : null;
  model.pose(spec.pose);
  model.coat.thin(layers);
  const wound = (spec.effects ?? []).find((name) => WOUNDS[name]);
  model.coat.part(wound && model.anchors[spec.options?.at ?? FIXED_AT[wound]]?.point, WOUNDS[wound], wound === 'burn' ? 0.32 : 0);
  model.joy = spec.options?.happy ? 1.8 : 1;
  if (before) rolling = { from: before, to: model.snapshot(), t: 0 };
  if (!samePet) ease = freedom(spec);
  scene.add(model.root);
  const names = [...(spec.effects ?? [])];
  const moves = ['compress', 'breaths', 'panting', 'breathing', 'still'];
  const wanted = [
      ...(model.pet.perch && !names.some((n) => ['carrier', 'dish', 'cupped', 'towelWrap'].includes(n)) ? ['perch'] : []),
      ...(['fish'].includes(model.pet.kind) && !names.includes('tank') ? ['tank'] : []),
      ...(names.some((n) => moves.includes(n)) ? [] : ['breathing']), ...names.filter((n) => n !== 'still'),
  ];
  const effects = createEffects(
    wanted,
    { animal: model, anchors: model.anchors, pose: spec.pose, state: { bpm: 110, ...spec.options } },
    // The perch and the tank belong to the pet, so they are there from the start.
    [...kept, 'perch', ...(names.includes('tank') ? [] : ['tank'])],
  );
  effects.update(0, 0);
  scene.add(effects.parent);

  const marks = (spec.marks ?? []).map((mark) => {
    const anchor = model.anchors[mark.at];
    if (!anchor) throw new Error(`Unknown place: ${mark.at}`);
    const el = document.createElement('div');
    el.className = 'mark';
    // Shown by placeMarks, once its place is known.
    el.style.visibility = 'hidden';
    const line = document.createElement('i');
    const text = document.createElement('span');
    text.textContent = mark.label;
    el.append(line, text);
    if (mark.id) {
      el.classList.add('tap');
      text.addEventListener('click', () => send({ type: 'mark', id: mark.id }));
    }
    labels.append(el);
    return { el, at: mark.at, rest: anchor.point.clone().addScaledVector(anchor.normal, mark.out ?? 0.05), below: mark.below, point: new THREE.Vector3() };
  });
  current = { animal: model, object: model.root, model: spec.model, pose: spec.pose, effects, marks, names: wanted, freedom: freedom(spec) };

  let view;
  if (model.rigged) {
    view = VIEWS[spec.pose][spec.view === 'wide' ? 'full' : spec.view ?? 'full'];
    view = { ...view, target: model.anchors[view.at].point.clone().add(new THREE.Vector3(...view.offset)) };
  } else {
    view = stillView(model, spec.view ?? 'full');
  }
  // The camera travels between steps, but not from one pet to another.
  flyTo({ ...view, az: spec.turn ?? view.az }, first || !samePet, before ? ROLL_TIME : FLY_TIME);
  swaying = true;
  rest = 0;
  send({ type: 'shown' });
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  if (home) flyTo(home, true);
}

/** Shortest line from a place to its label, in pixels. */
const STEM = 30;
const projected = new THREE.Vector3();
function placeMarks() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const placed = [];
  for (const { el, point, below } of current.marks) {
    projected.copy(point).project(camera);
    const x = (projected.x * 0.5 + 0.5) * width;
    const y = (-projected.y * 0.5 + 0.5) * height;
    const wide = el.lastChild.offsetWidth;
    const tall = el.lastChild.offsetHeight;
    const half = wide / 2 + 8;
    const shift = Math.min(Math.max(x, half), width - half) - x;
    el.style.transform = `translate(${x}px, ${y}px)`;
    const under = Boolean(below) || y < 64;
    el.classList.toggle('below', under);
    el.hidden = projected.z > 1;
    el.style.visibility = '';
    if (el.hidden) continue;
    // Where two labels would overlap, slide the later one along its stem, or lengthen the stem.
    let stem = STEM;
    let left = x + shift - wide / 2;
    for (const box of [...placed].sort((a, b) => (under ? a.top - b.top : b.top - a.top))) {
      const top = under ? y + stem : y - stem - tall;
      if (left > box.right + 3 || left + wide < box.left - 3 || top > box.bottom + 3 || top + tall < box.top - 3) continue;
      const slid = x < (box.left + box.right) / 2 ? box.left - 4 - wide : box.right + 4;
      if (slid < x - 8 && slid + wide > x + 8 && slid > 4 && slid + wide < width - 4) left = slid;
      else stem = under ? box.bottom + 6 - y : y - box.top + 6;
    }
    el.lastChild.style.setProperty('--shift', `${left + wide / 2 - x}px`);
    el.style.setProperty('--stem', `${stem}px`);
    const top = under ? y + stem : y - stem - tall;
    placed.push({ left, right: left + wide, top, bottom: top + tall });
  }
}

function draw(dt) {
  if (!current) return;
  const moving = playing && !calm.matches;
  if (rolling) {
    rolling.t = Math.min(1, rolling.t + dt / ROLL_TIME);
  } else {
    if (moving) clock += dt;
    // Props arrive even while paused. With reduced motion they are simply there.
    age = calm.matches ? 99 : age + dt;
  }
  if (moving) lifeTime += dt;
  if (flight) {
    flight.t = Math.min(1, flight.t + dt / flight.seconds);
    const t = flight.t < 0.5 ? 4 * flight.t ** 3 : 1 - (2 - 2 * flight.t) ** 3 / 2;
    camera.position.lerpVectors(flight.from, flight.to, t);
    controls.target.lerpVectors(flight.fromTarget, flight.toTarget, t);
    if (flight.t === 1) flight = null;
  }
  if (current.model === 'kit' && playing && !calm.matches) current.object.rotation.y = Math.sin(clock * 0.5) * 0.5;
  controls.update();
  if (current.animal) movePet(dt);
  // Seen from a slightly different side all the time, the model reads as solid.
  sway = THREE.MathUtils.lerp(sway, swaying && !calm.matches ? 1 : 0, Math.min(1, dt * 3));
  const from = camera.position.clone();
  camera.position.sub(controls.target).applyAxisAngle(UP, Math.sin(lifeTime * 0.32) * 0.07 * sway).add(controls.target);
  camera.lookAt(controls.target);
  camera.updateMatrixWorld();
  renderer.render(scene, camera);
  placeMarks();
  camera.position.copy(from);
}

const UP = new THREE.Vector3(0, 1, 0);
const carried = new THREE.Matrix4();
function movePet(dt) {
  const { animal, effects, marks } = current;
  ease = THREE.MathUtils.lerp(ease, current.freedom, Math.min(1, dt * 2.5));
  if (ease < 0.002 && !current.freedom) ease = 0;
  animal.jolt = 0;
  effects.update(clock, age);
  animal.live(lifeTime, ease);
  if (rolling) {
    const t = rolling.t;
    animal.blend(rolling.from, rolling.to, t * t * (3 - 2 * t));
    if (t === 1) rolling = null;
  }
  animal.root.updateMatrixWorld(true);
  effects.parent.visible = !rolling && !current.bare;
  labels.style.opacity = rolling ? 0 : 1;
  effects.place(age);
  for (const mark of marks) mark.point.copy(mark.rest).applyMatrix4(animal.carry(mark.at, carried));
}

/**
 * How much is drawn, from the least to the most: layers of fur, and pixels for each point of the screen.
 * It opens at the least, so a slow phone never freezes on the first screen, and a quick one is at the most
 * within half a second.
 */
const GRADES = [[0, 1], [4, 1], [7, 1.25], [10, 1.5], [10, 2], [LAYERS, 2]];
const BEST = GRADES.length - 1;
/** Seconds between frames. Some phones never go faster than 30 a second, and that is fine. */
const SLOW = 1 / 26;
const QUICK = 1 / 28;
const STUCK = 0.1;
/** A grade that was too slow twice, or had a lighter one too slow, is not tried again. */
const failed = GRADES.map(() => 0);
let grade = 0;
let layers = GRADES[0][0];
let times = [];
/** No picture is drawn before this time. */
let rest = 0;

function setGrade(to) {
  grade = to;
  const [fur, pixels] = GRADES[to];
  layers = fur;
  current?.animal?.coat.thin(layers);
  const ratio = Math.min(window.devicePixelRatio || 1, pixels);
  if (ratio === renderer.getPixelRatio()) return;
  // This empties the canvas, so it is drawn again at once.
  renderer.setPixelRatio(ratio);
  rest = 0;
}

function keepUp(dt) {
  times.push(dt);
  const total = times.reduce((sum, t) => sum + t, 0);
  const enough = (times.length >= 8 && (grade <= 3 || total > 0.8)) || (times.length >= 3 && total > 1.2);
  if (!enough) return;
  // The middle one, so a single pause while something loads does not count.
  const usual = times.sort((a, b) => a - b)[times.length >> 1];
  times = [];
  if (usual > SLOW && grade > 0) {
    for (let i = grade; i <= BEST; i++) failed[i] += 1;
    setGrade(usual > STUCK ? 0 : grade - 1);
  } else if (usual < QUICK && grade < BEST) {
    let to = Math.min(BEST, grade + 3);
    while (to > grade && failed[to] > 1) to -= 1;
    if (to > grade) setGrade(to);
  }
}

/**
 * Pictures the graphics chip has been sent and not finished. iPhones hand out the next frame without waiting
 * for them, so a slow chip would fall further behind while the frames looked quick.
 */
const gl = renderer.getContext();
let unfinished = [];
function chipReady() {
  unfinished = unfinished.filter((sync) => {
    if (!gl.isContextLost() && gl.getSyncParameter(sync, gl.SYNC_STATUS) !== gl.SIGNALED) return true;
    gl.deleteSync(sync);
    return false;
  });
  return unfinished.length < 2;
}

/** When the last picture was sent, or null once the chip took it. */
let sent = null;
function loop(now) {
  requestAnimationFrame(loop);
  const passed = (now - last) / 1000;
  if (!awake || document.hidden || window.__manual || !current) {
    sent = null;
    last = now;
    return;
  }
  if (!chipReady()) return;
  if (sent !== null) {
    const took = (now - sent) / 1000;
    sent = null;
    // Where even the least is too much, half the time is left for the rest of the app.
    rest = grade === 0 && took > STUCK ? now + Math.min(1, took) * 1000 : 0;
    keepUp(took);
  }
  if (now < rest) return;
  last = now;
  draw(Math.min(0.1, passed));
  unfinished.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0));
  gl.flush();
  sent = now;
}

function receive(event) {
  let message;
  try {
    message = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
  } catch {
    return;
  }
  if (!message || message.app !== 'petaid') return;
  if (message.type === 'model') addFile(message.name, message.data);
  if (message.type === 'show') show(message.scene).catch((e) => send({ type: 'error', message: String(e) }));
  if (message.type === 'theme') {
    places.dark(message.dark);
    document.documentElement.dataset.theme = message.dark ? 'dark' : 'light';
    document.documentElement.style.setProperty('--font', message.font ?? 'system-ui');
  }
  if (message.type === 'play') playing = message.playing;
  if (message.type === 'awake') awake = message.awake;
  if (message.type === 'turnable') {
    controls.enabled = message.turnable;
    canvas.style.touchAction = message.turnable ? 'none' : 'pan-y';
  }
  if (message.type === 'reset' && home) {
    flyTo(home);
    swaying = true;
  }
}

controls.addEventListener('start', () => {
  flight = null;
  swaying = false;
  send({ type: 'touched' });
});
window.addEventListener('resize', resize);
window.addEventListener('message', receive);
document.addEventListener('message', receive);
canvas.addEventListener('webglcontextlost', () => {
  send({ type: 'lost' });
  lost = true;
});

// Used by the render test to step to an exact moment.
window.petaid = {
  addFile,
  /** Only the pet, for the pictures in the pet picker. */
  bare() {
    places.hide();
    current.bare = true;
  },
  current: () => current,
  /** Fewer layers of fur, as a slow phone gets. */
  thin(count) { layers = count; current.animal?.coat.thin(count); },
  grade: () => grade,
  show,
  frame(time, since = 99, roll = 1) {
    // Pictures always get the whole coat.
    if (!window.__manual || grade < BEST) setGrade(BEST);
    window.__manual = true;
    clock = lifeTime = time;
    age = since;
    ease = current.freedom ?? 0;
    sway = 0;
    if (rolling) rolling.t = roll;
    if (home) flyTo(home, true);
    draw(0);
  },
};

resize();
requestAnimationFrame(loop);
send({ type: 'ready' });
