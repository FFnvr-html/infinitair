// Renders brand images from the traced logo mark, using sharp (bundled with Astro):
//   public/og.png              1200x630 share image
//   public/apple-touch-icon.png 180x180 home-screen icon
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const mark = readFileSync(here('../src/assets/brand/infinitair-mark.svg'), 'utf8');
const [body, needle] = [...mark.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
// Mark viewBox is "152 179 720 666"; this draws it at height h with its top-left at (x, y).
const placeMark = (x, y, h) => {
  const s = h / 666;
  return `<g transform="translate(${x} ${y}) scale(${s}) translate(-152 -179)">
    <path fill="#F3F3F1" fill-rule="evenodd" d="${body}"/>
    <path fill="#D7191F" fill-rule="evenodd" d="${needle}"/></g>`;
};

const font = 'Arial, Helvetica, sans-serif';
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#0E0F11"/>
${placeMark(745, 135, 360)}
<rect x="80" y="150" width="40" height="4" fill="#EE4449"/>
<text x="136" y="157" font-family="${font}" font-size="20" font-weight="700" letter-spacing="4" fill="#EE4449">INDUSTRIAL AIR SYSTEMS · CALABARZON</text>
<text x="80" y="265" font-family="${font}" font-size="62" font-weight="800" fill="#F3F3F1">Your plant runs on air.</text>
<text x="80" y="343" font-family="${font}" font-size="62" font-weight="800" fill="#F3F3F1">We keep it running.</text>
<text x="80" y="505" font-family="${font}" font-size="30" font-weight="800" letter-spacing="6" fill="#F3F3F1">INFINITAIR</text>
<text x="80" y="545" font-family="${font}" font-size="20" fill="#8B9098">Compressors, installation, and maintenance</text>
</svg>`;
await sharp(Buffer.from(og)).png().toFile(here('../public/og.png'));

const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
<rect width="180" height="180" fill="#0E0F11"/>${placeMark(23.5, 29, 121)}</svg>`;
await sharp(Buffer.from(icon)).png().toFile(here('../public/apple-touch-icon.png'));

console.log('wrote public/og.png and public/apple-touch-icon.png');
