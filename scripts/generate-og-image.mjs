// Generates public/og-image.png — the preview picture shown when the site link is shared
// (Telegram, LinkedIn, WhatsApp...). Run after changing the photo or the texts: npm run og
import sharp from 'sharp';

const WIDTH = 1200;
const HEIGHT = 630;
const PHOTO = 360;

const accent = '#d7ff3f';
const mono = "Consolas, 'SFMono-Regular', 'DejaVu Sans Mono', monospace";
const sans = "'Segoe UI', Inter, Arial, 'DejaVu Sans', sans-serif";

const grid = [];
for (let x = 0; x <= WIDTH; x += 60) grid.push(`<path d="M${x} 0V${HEIGHT}"/>`);
for (let y = 0; y <= HEIGHT; y += 60) grid.push(`<path d="M0 ${y}H${WIDTH}"/>`);

const background = `
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
  <defs>
    <radialGradient id="glow" cx="0.85" cy="0.1" r="0.6">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.16"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="#050505"/>
  <g stroke="#ffffff" stroke-opacity="0.04">${grid.join('')}</g>
  <rect width="100%" height="100%" fill="url(#glow)"/>

  <rect x="72" y="72" width="54" height="54" fill="none" stroke="${accent}" stroke-width="2"/>
  <text x="99" y="108" text-anchor="middle" font-family="${mono}" font-size="22" font-weight="700" fill="${accent}">YZ</text>

  <circle cx="160" cy="99" r="5" fill="${accent}"/>
  <text x="176" y="106" font-family="${mono}" font-size="20" letter-spacing="2" fill="#8d8d8d">OPEN TO OPPORTUNITIES</text>

  <text x="72" y="270" font-family="${sans}" font-size="92" font-weight="800" fill="#f2f2f2">YESBOL</text>
  <text x="72" y="370" font-family="${sans}" font-size="92" font-weight="800" fill="none" stroke="#f2f2f2" stroke-width="2">ZHOLDASBAY</text>

  <text x="72" y="440" font-family="${sans}" font-size="32" fill="${accent}">System Administrator · DevOps Engineer</text>
  <text x="72" y="490" font-family="${mono}" font-size="19" letter-spacing="1" fill="#8d8d8d">LINUX · KUBERNETES · ANSIBLE · POSTGRESQL · MONITORING</text>

  <path d="M72 540H1128" stroke="#242424" stroke-width="2"/>
  <text x="72" y="582" font-family="${mono}" font-size="20" letter-spacing="2" fill="#5c5c5c">ALMATY / KAZAKHSTAN</text>
  <text x="1128" y="582" text-anchor="end" font-family="${mono}" font-size="20" letter-spacing="2" fill="#5c5c5c">GITHUB.COM/XODND99</text>

  <rect x="767" y="111" width="${PHOTO + 2}" height="${PHOTO + 2}" fill="none" stroke="#242424" stroke-width="2"/>
</svg>`;

const photo = await sharp('src/assets/images/profile.jpg')
  .resize(PHOTO, PHOTO, { fit: 'cover' })
  .modulate({ saturation: 0.74 })
  .linear(1.08, -(128 * 0.08))
  .toBuffer();

await sharp(Buffer.from(background))
  .composite([{ input: photo, left: 768, top: 112 }])
  .png({ compressionLevel: 9, palette: true, quality: 90 })
  .toFile('public/og-image.png');

console.log('public/og-image.png written');
