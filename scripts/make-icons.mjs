// Generates favicons + app icons from src/assets/iatc-logo.jpg (the logo is used as-is, never redrawn).
// Run: node scripts/make-icons.mjs   (outputs are committed)
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

const SRC = 'src/assets/iatc-logo.jpg';
const out = (p) => `public/${p}`;

// Logo already has a white square background: plain resize for regular icons.
for (const [size, name] of [[48, 'favicon-48.png'], [96, 'icons/icon-96.png'], [180, 'icons/apple-touch-icon.png'], [192, 'icons/icon-192.png'], [512, 'icons/icon-512.png']]) {
  await sharp(SRC).resize(size, size, { fit: 'contain', background: '#ffffff' }).flatten({ background: '#ffffff' }).png({ compressionLevel: 9 }).toFile(out(name));
}
// Maskable: keep the logo inside the 80% safe zone on white.
const inner = Math.round(512 * 0.72);
const logo = await sharp(SRC).resize(inner, inner, { fit: 'contain', background: '#ffffff' }).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 3, background: '#ffffff' } })
  .composite([{ input: logo, gravity: 'center' }]).png({ compressionLevel: 9 }).toFile(out('icons/maskable-512.png'));

// favicon.ico containing 32px and 48px PNGs.
const pngs = await Promise.all([32, 48].map((s) => sharp(SRC).resize(s, s).flatten({ background: '#fff' }).png().toBuffer()));
const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(pngs.length, 4);
let offset = 6 + 16 * pngs.length;
const dir = pngs.map((buf, i) => {
  const s = [32, 48][i]; const e = Buffer.alloc(16);
  e.writeUInt8(s, 0); e.writeUInt8(s, 1); e.writeUInt8(0, 2); e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(buf.length, 8); e.writeUInt32LE(offset, 12);
  offset += buf.length; return e;
});
writeFileSync(out('favicon.ico'), Buffer.concat([header, ...dir, ...pngs]));
console.log('icons written');
