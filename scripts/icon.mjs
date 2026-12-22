// Generates assets/icon.svg and assets/icon.png from one geometric definition.
// The PNG is rasterized here with supersampling (no image libraries needed),
// so both files are reproducible from source.
//
// Mark: an abstract lowercase "c" — a cream ring on a cacao tile, its opening
// completed by a single peach dot.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const SIZE = 128;
const COLORS = { tile: '#594036', ring: '#F4EFEB', dot: '#E5B49C' };
const TILE_RADIUS = 26;
const C = SIZE / 2; // center
const R = 34; // ring center-line radius
const W = 18; // ring stroke width
const GAP = (42 * Math.PI) / 180; // half-angle of the opening, facing right
const DOT_R = W / 2;
const DOT = { x: C + R, y: C };
const capA = { x: C + R * Math.cos(GAP), y: C - R * Math.sin(GAP) };
const capB = { x: C + R * Math.cos(GAP), y: C + R * Math.sin(GAP) };

// ── SVG ─────────────────────────────────────────────────────────────
const f = (n) => Number(n.toFixed(3));
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
  <title>Cacao Cream</title>
  <rect width="${SIZE}" height="${SIZE}" rx="${TILE_RADIUS}" fill="${COLORS.tile}"/>
  <path d="M ${f(capA.x)} ${f(capA.y)} A ${R} ${R} 0 1 0 ${f(capB.x)} ${f(capB.y)}" fill="none" stroke="${COLORS.ring}" stroke-width="${W}" stroke-linecap="round"/>
  <circle cx="${f(DOT.x)}" cy="${f(DOT.y)}" r="${DOT_R}" fill="${COLORS.dot}"/>
</svg>
`;

// ── Signed distance functions (negative = inside) ───────────────────
function sdRoundedRect(x, y) {
  const h = SIZE / 2 - TILE_RADIUS;
  const qx = Math.abs(x - C) - h;
  const qy = Math.abs(y - C) - h;
  const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  return outside + Math.min(Math.max(qx, qy), 0) - TILE_RADIUS;
}
function sdRing(x, y) {
  const angle = Math.atan2(y - C, x - C);
  if (Math.abs(angle) >= GAP) return Math.abs(Math.hypot(x - C, y - C) - R) - W / 2;
  const toCap = Math.min(Math.hypot(x - capA.x, y - capA.y), Math.hypot(x - capB.x, y - capB.y));
  return toCap - W / 2;
}
const sdDot = (x, y) => Math.hypot(x - DOT.x, y - DOT.y) - DOT_R;

// ── Rasterize with 8×8 supersampling ────────────────────────────────
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const tile = hexRgb(COLORS.tile);
const ring = hexRgb(COLORS.ring);
const dot = hexRgb(COLORS.dot);
const SS = 8;
const rows = [];
for (let py = 0; py < SIZE; py++) {
  const row = Buffer.alloc(1 + SIZE * 4); // filter byte + RGBA
  for (let px = 0; px < SIZE; px++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < SS; sy++) {
      for (let sx = 0; sx < SS; sx++) {
        const x = px + (sx + 0.5) / SS;
        const y = py + (sy + 0.5) / SS;
        if (sdRoundedRect(x, y) > 0) continue;
        const c = sdDot(x, y) <= 0 ? dot : sdRing(x, y) <= 0 ? ring : tile;
        r += c[0]; g += c[1]; b += c[2]; a += 1;
      }
    }
    const o = 1 + px * 4;
    if (a > 0) {
      row[o] = Math.round(r / a);
      row[o + 1] = Math.round(g / a);
      row[o + 2] = Math.round(b / a);
      row[o + 3] = Math.round((a / (SS * SS)) * 255);
    }
  }
  rows.push(row);
}

// ── Minimal PNG encoder ─────────────────────────────────────────────
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(SIZE, 0);
ihdr.writeUInt32BE(SIZE, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // RGBA
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(Buffer.concat(rows), { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);

mkdirSync(join(root, 'assets'), { recursive: true });
writeFileSync(join(root, 'assets/icon.svg'), svg);
writeFileSync(join(root, 'assets/icon.png'), png);
console.log(`✔ assets/icon.svg and assets/icon.png (${SIZE}×${SIZE}, ${png.length} bytes)`);
