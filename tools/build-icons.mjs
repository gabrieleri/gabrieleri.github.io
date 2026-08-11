#!/usr/bin/env node
/**
 * ICON SET — generated from the canonical vector, never drawn by hand.
 * ─────────────────────────────────────────────────────────────────────────────
 * Usage:  node tools/build-icons.mjs
 *
 * WHY THIS SCRIPT EXISTS
 *
 * The favicon set shipped in `public/` was cut from `src/assets/brand/
 * gar-monogram.png` — an EARLIER mark, in an earlier palette: a serif GAR
 * lockup with a gold triangle on a navy field. The site itself renders
 * `components/GarMark.astro`, the vector that superseded it. So the browser tab
 * and the home-screen icon showed one logo while every surface of the site
 * showed another, and the tab was the one a visitor met first.
 *
 * The artwork is NOT redrawn here. The three path definitions and the group
 * transform are read straight out of `GarMark.astro` at build time, which means
 * the icons cannot drift from the component: correcting the component and
 * re-running this is the whole update procedure. Only three things are decided
 * here, and all three are container decisions rather than artwork ones:
 *
 *   THE GROUND      `--a-dark-surface`. An icon is composited against browser
 *                   chrome we do not control and cannot theme, so it needs an
 *                   opaque field of its own. Dark ground with a light mark is
 *                   also what the superseded set did — this changes which
 *                   palette that ground comes from, not the convention.
 *   THE INK         `--a-light-surface`, the pale end of palette A.
 *   THE MARGIN      the mark occupies 76% of the tile. At 16px a mark drawn
 *                   edge to edge loses its counters to the tile's own boundary.
 *
 * The mark's true proportion (601.8401 x 642.2908, taller than it is wide) is
 * preserved — the icon is padded to a square, never stretched into one. That is
 * the same defect the component exists to correct; reintroducing it here would
 * be worse, because a favicon is the one asset nobody inspects.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Palette A. Keep in step with `src/styles/tokens.css`. */
const GROUND = '#0d0f13';
const INK = '#f4f6fa';

/** Fraction of the tile's edge the artwork spans on its longer axis. */
const COVERAGE = 0.76;

const TARGETS = [
  { file: 'public/favicon.png', size: 32 },
  { file: 'public/favicon-96.png', size: 96 },
  { file: 'public/apple-touch-icon.png', size: 180 },
];

/**
 * Pull the artwork out of the component. Deliberately narrow: the viewBox, the
 * group transform and the `d` of each path, and nothing else. If any of them
 * cannot be found the script fails rather than emitting an icon built from a
 * partial mark.
 */
async function readArtwork() {
  const source = await readFile(join(root, 'src/components/GarMark.astro'), 'utf8');

  /*
   * The viewBox pattern insists on FOUR NUMBERS. A looser `viewBox="([^"]+)"`
   * matches the file's own documentation first — the header comment quotes
   * `viewBox="… 601.8401 642.2908"` while explaining the delivered file's
   * defects — and an ellipsis parses as NaN, which silently produces a tile with
   * the ground colour and no mark on it. Ask for the shape of the real value.
   */
  const viewBox = source.match(
    /viewBox="\s*(-?[\d.]+\s+-?[\d.]+\s+-?[\d.]+\s+-?[\d.]+)\s*"/,
  )?.[1];
  const transform = source.match(/<g transform="([^"]+)"/)?.[1];
  const paths = [...source.matchAll(/\n\s+d="(M [^"]+)"/g)].map((m) => m[1]);

  if (!viewBox) throw new Error('GarMark.astro: no numeric viewBox found');
  if (!transform) throw new Error('GarMark.astro: no group transform found');
  if (paths.length !== 3) {
    throw new Error(`GarMark.astro: expected 3 paths, found ${paths.length}`);
  }

  return { viewBox, transform, paths };
}

/**
 * The placement is written as an explicit transform chain rather than as a
 * nested <svg> with its own viewBox: a nested viewport is the tidier markup, but
 * it is inconsistently honoured by standalone rasterisers, and the failure is
 * silent — an empty tile with the ground colour and no mark on it.
 *
 * Read right to left, which is the order the transforms apply:
 *   translate(-minX, -minY)  bring the ink box's origin to 0,0
 *   scale(k)                 fit it to the coverage square
 *   translate(x, y)          centre it in the tile
 */
function tile({ viewBox, transform, paths }, size) {
  const [minX, minY, vbWidth, vbHeight] = viewBox.split(/\s+/).map(Number);
  if (![minX, minY, vbWidth, vbHeight].every(Number.isFinite)) {
    throw new Error(`GarMark.astro: unparseable viewBox "${viewBox}"`);
  }

  const k = (size * COVERAGE) / Math.max(vbWidth, vbHeight);
  const x = (size - vbWidth * k) / 2;
  const y = (size - vbHeight * k) / 2;

  const place = `translate(${x} ${y}) scale(${k}) translate(${-minX} ${-minY})`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="${GROUND}"/>
  <g transform="${place}">
    <g transform="${transform}" fill="${INK}">
${paths.map((d) => `      <path d="${d}"/>`).join('\n')}
    </g>
  </g>
</svg>`;
}

const artwork = await readArtwork();

for (const { file, size } of TARGETS) {
  const png = await sharp(Buffer.from(tile(artwork, size)), { density: 384 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();
  await writeFile(join(root, file), png);
  console.log(`${file}  ${size}x${size}  ${png.length} bytes`);
}
