/**
 * Turns all-round photos into the soft backgrounds behind the pets.
 *
 *   node scripts/build-places.mjs <folder with the photos as png>
 *
 * Source: Poly Haven (CC0 1.0), in the small copies of the npm package @pmndrs/assets 1.7.0 (hdri/*.exr),
 * saved as png with their median brightness brought to the middle.
 */
import path from 'node:path';
import sharp from 'sharp';

const folder = process.argv[2];
/** Photo, the part of it (0 to 1, left to right) that belongs behind the pet, and red, green and blue gain. */
const PLACES = {
  home: ['apartment', 0.52, [1.04, 1.05, 1.06]],
  garden: ['park', 0.34, [1, 1, 1]],
  meadow: ['sunrise', 0.3, [1, 1, 1]],
  woods: ['forest', 0.47, [1, 1, 1]],
  desert: ['dawn', 0.42, [1.35, 1.15, 0.84]],
};
/** The camera's usual line of sight, as a place in the photo. */
const AHEAD = 0.117;
/** The camera looks a little down, so the horizon is brought down to where it can be seen. Radians. */
const LOWER = 0.17;
const [W, H] = [1024, 512];

for (const [name, [file, behind, gain]] of Object.entries(PLACES)) {
  const { data, info } = await sharp(path.join(folder, `${file}.png`)).removeAlpha().median(3).raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(W * H * 3);
  const at = (x, y, c) => data[(Math.min(info.height - 1, Math.max(0, y)) * info.width + ((x % info.width) + info.width) % info.width) * 3 + c];
  for (let y = 0; y < H; y++) {
    const up = (0.5 - (y + 0.5) / H) * Math.PI;
    const from = (0.5 - (up + LOWER * Math.cos(up) ** 2) / Math.PI) * info.height - 0.5;
    for (let x = 0; x < W; x++) {
      const across = ((x + 0.5) / W + behind - AHEAD) * info.width - 0.5;
      const [x0, y0] = [Math.floor(across), Math.floor(from)];
      const [fx, fy] = [across - x0, from - y0];
      for (let c = 0; c < 3; c++) {
        const top = at(x0, y0, c) * (1 - fx) + at(x0 + 1, y0, c) * fx;
        const low = at(x0, y0 + 1, c) * (1 - fx) + at(x0 + 1, y0 + 1, c) * fx;
        out[(y * W + x) * 3 + c] = Math.min(255, (top * (1 - fy) + low * fy) * gain[c]);
      }
    }
  }
  const { size } = await sharp(out, { raw: { width: W, height: H, channels: 3 } }).blur(name === 'home' ? 5 : 2.2).jpeg({ quality: 84, mozjpeg: true }).toFile(`assets/viewer/places/${name}.jpg`);
  console.log(`${name}: ${Math.round(size / 1024)} KB`);
}
