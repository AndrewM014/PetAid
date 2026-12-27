/**
 * Checks that the 3D was really drawn in the pictures from .maestro/tour.yaml.
 * An empty stage has none of these colours.
 *
 *   node scripts/check-screens.mjs <folder with the pictures>
 */
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const golden = ([h, s, l]) => h > 18 && h < 45 && s > 0.45 && l > 0.25 && l < 0.85;
const glove = ([h, s, l]) => h > 180 && h < 198 && s > 0.45 && l > 0.2 && l < 0.6;
const orange = ([h, s, l]) => (h < 30 || h > 350) && s > 0.4 && l > 0.3 && l < 0.85;
const green = ([h, s, l]) => h > 135 && h < 165 && s > 0.3 && l > 0.1 && l < 0.55;

/** Picture, what must be there, the part of the screen the stage fills (top, bottom), and the least share of it. */
const CHECKS = [
  ['1-home', 'a dog', golden, 0.3, 0.8, 0.05],
  ['2-guide', 'a dog', golden, 0.1, 0.5, 0.05],
  ['3-guide-step-3', 'a dog', golden, 0.1, 0.5, 0.05],
  ['3-guide-step-3', 'gloved hands', glove, 0.1, 0.42, 0.008],
  ['4-guide-step-4', 'a gloved hand', glove, 0.1, 0.42, 0.001],
  ['5-kit', 'the green kit', green, 0.1, 0.5, 0.03],
  ['8-goldfish', 'a goldfish', orange, 0.3, 0.8, 0.03],
];

function hsl(r, g, b) {
  const [x, y, z] = [r / 255, g / 255, b / 255];
  const max = Math.max(x, y, z);
  const d = max - Math.min(x, y, z);
  const l = max - d / 2;
  if (!d) return [0, 0, l];
  const h = max === x ? ((y - z) / d + 6) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
}

const folder = process.argv[2];
const files = (await readdir(folder, { recursive: true })).filter((f) => f.endsWith('.png'));
let failed = false;
for (const [name, what, is, top, bottom, least] of CHECKS) {
  const file = files.find((f) => path.basename(f) === `${name}.png`);
  if (!file) {
    console.log(`MISSING ${name}`);
    failed = true;
    continue;
  }
  const { data, info } = await sharp(path.join(folder, file)).removeAlpha().resize(240).raw().toBuffer({ resolveWithObject: true });
  let seen = 0;
  let all = 0;
  for (let y = Math.floor(info.height * top); y < info.height * bottom; y++) {
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 3;
      all += 1;
      if (is(hsl(data[i], data[i + 1], data[i + 2]))) seen += 1;
    }
  }
  const good = seen / all >= least;
  failed ||= !good;
  console.log(`${good ? 'ok     ' : 'NOT SEEN'} ${name}: ${what}, ${((seen / all) * 100).toFixed(1)}% of the stage (at least ${least * 100}%)`);
  // So the picture can be seen from the log alone: paste this into a browser's address bar.
  if (!good) console.log(`data:image/webp;base64,${(await sharp(path.join(folder, file)).resize(270).webp({ quality: 45 }).toBuffer()).toString('base64')}`);
}
if (failed) process.exit(1);
