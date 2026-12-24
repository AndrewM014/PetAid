/**
 * Turns the original Quaternius glTF files into the small GLBs the app ships.
 *
 *   node scripts/build-models.mjs <folder with ShibaInu.gltf and Fox.gltf>
 *
 * Source: https://quaternius.com/packs/ultimateanimatedanimals.html (CC0 1.0)
 *
 * The pack has no cat. The cat is made here from the fox, which shares the same
 * skeleton: shorter muzzle, rounder skull, slim tail and a grey tabby coat.
 */
import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, quantize, resample, weld } from '@gltf-transform/functions';
import path from 'node:path';

const sourceDir = process.argv[2];
if (!sourceDir) {
  console.error('Usage: node scripts/build-models.mjs <source folder>');
  process.exit(1);
}

const KEEP_CLIPS = new Set(['Idle', 'Death']);
const io = new NodeIO().registerExtensions(KHRONOS_EXTENSIONS);

const linear = (hex) =>
  [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;

function recolour(doc, colours) {
  for (const material of doc.getRoot().listMaterials()) {
    const hex = colours[material.getName()];
    if (hex) material.setBaseColorFactor([...linear(hex), 1]);
  }
}

/** Mesh space is y up, z towards the nose, x across the body. */
function catShape([x, y, z]) {
  // Tail: keep the centre line, take away the brush.
  if (z < -0.95 && y > 1.6) {
    const slim = mix(1, 0.4, smooth(-0.95, -1.35, z));
    return [x * slim, 2.05 + (y - 2.05) * slim, z];
  }
  const head = smooth(1.6, 1.9, z);
  if (head === 0) return [x, y, z];

  let [nx, ny, nz] = [x, y, z];
  // Short muzzle that is wider than the fox's.
  if (nz > 2.2) {
    const along = (nz - 2.2) / 0.5;
    nz = 2.2 + (nz - 2.2) * 0.4;
    nx *= 1 + 0.5 * along;
    ny = mix(ny, 1.98 + (ny - 1.98) * 1.15, along);
  }
  // Ears: closer together, shorter.
  if (ny > 2.4) {
    const up = smooth(2.4, 2.65, ny);
    nx *= mix(1, 0.78, up);
    nz = mix(nz, nz - 0.05, up);
  }
  // Rounder, slightly larger skull.
  const scale = mix(1, 1.14, head);
  return [nx * scale, 2.1 + (ny - 2.1) * scale, 2.0 + (nz - 2.0) * scale];
}

function makeCat(doc) {
  const mesh = doc.getRoot().listMeshes()[0];
  const buffer = doc.getRoot().listBuffers()[0];
  recolour(doc, {
    Main: '#9a948c',
    Main_Light: '#efe9df',
    Grey: '#efe9df',
    Black: '#c98a86',
    Eyes: '#a9b83c',
  });

  for (const prim of mesh.listPrimitives()) {
    const position = prim.getAttribute('POSITION').clone();
    const isEye = prim.getMaterial().getName() === 'Eyes';
    for (let i = 0; i < position.getCount(); i++) {
      let p = position.getElement(i, []);
      if (isEye) {
        const side = Math.sign(p[0]);
        p = [side * 0.25 + (p[0] - side * 0.25) * 1.5, 2.155 + (p[1] - 2.155) * 1.9, 2.2 + (p[2] - 2.2) * 1.5];
        p[0] += side * 0.012;
      }
      position.setElement(i, catShape(p));
    }
    prim.setAttribute('POSITION', position);
  }

  // Tabby stripes: move some coat triangles to a darker material.
  const coat = mesh.listPrimitives().find((p) => p.getMaterial().getName() === 'Main');
  const position = coat.getAttribute('POSITION');
  const indices = coat.getIndices().getArray();
  const plain = [];
  const stripe = [];
  for (let t = 0; t < indices.length; t += 3) {
    const tri = [indices[t], indices[t + 1], indices[t + 2]];
    const mid = [0, 1, 2].map((a) => tri.reduce((sum, i) => sum + position.getElement(i, [])[a], 0) / 3);
    const onHead = mid[2] > 1.7;
    const band = Math.sin((mid[2] - Math.abs(mid[0]) * 0.35) * (onHead ? 22 : 12.5));
    const striped = onHead ? band > 0.55 && mid[1] > 2.3 : band > 0.25 && mid[1] > 1.35;
    (striped ? stripe : plain).push(...tri);
  }
  const dark = coat.getMaterial().clone().setName('Stripe').setBaseColorFactor([...linear('#5f5a55'), 1]);
  const toIndices = (list) =>
    doc.createAccessor().setType('SCALAR').setArray(new Uint16Array(list)).setBuffer(buffer);
  mesh.addPrimitive(coat.clone().setMaterial(dark).setIndices(toIndices(stripe)));
  coat.setIndices(toIndices(plain));
}

async function build(source, target, edit) {
  const doc = await io.read(path.join(sourceDir, source));
  for (const clip of doc.getRoot().listAnimations()) {
    if (KEEP_CLIPS.has(clip.getName())) continue;
    clip.listChannels().forEach((channel) => channel.dispose());
    clip.listSamplers().forEach((sampler) => sampler.dispose());
    clip.dispose();
  }
  // The viewer shades every face flat, so stored normals are dead weight.
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) prim.setAttribute('NORMAL', null);
  }
  edit(doc);
  await doc.transform(weld(), resample(), dedup(), prune(), quantize());
  await io.write(path.join('assets/models', target), doc);
  console.log('wrote', target);
}

await build('ShibaInu.gltf', 'dog.glb', (doc) =>
  recolour(doc, { Main: '#c98443', Main_Light: '#f3ece0' }),
);
await build('Fox.gltf', 'cat.glb', makeCat);
