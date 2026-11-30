/**
 * Rasterize brand SVGs to Expo / Android launcher PNGs.
 * Run: node scripts/generate-brand-assets.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const outDir = path.join(root, 'assets', 'images');

const iconSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0c1222"/>
      <stop offset="55%" stop-color="#0a0e17"/>
      <stop offset="100%" stop-color="#121a2e"/>
    </linearGradient>
    <linearGradient id="glow" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="#9d7bff"/>
      <stop offset="45%" stop-color="#5b8def"/>
      <stop offset="100%" stop-color="#2d5af5"/>
    </linearGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffe566"/>
      <stop offset="100%" stop-color="#c9a227"/>
    </linearGradient>
    <filter id="bloom" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <pattern id="grid" width="64" height="64" patternUnits="userSpaceOnUse">
      <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#1e3a5f" stroke-width="1" opacity="0.35"/>
    </pattern>
  </defs>
  <rect width="1024" height="1024" rx="224" fill="url(#bg)"/>
  <rect width="1024" height="1024" rx="224" fill="url(#grid)"/>
  <circle cx="512" cy="512" r="380" fill="none" stroke="#1e3a5f" stroke-width="2" opacity="0.5"/>
  <circle cx="512" cy="512" r="300" fill="none" stroke="#5b8def" stroke-width="1.5" opacity="0.25"/>
  <!-- Rank chevrons -->
  <g filter="url(#bloom)" fill="url(#glow)">
    <path d="M512 180 L720 420 L640 420 L512 260 L384 420 L304 420 Z" opacity="0.95"/>
    <path d="M512 320 L660 520 L592 520 L512 440 L432 520 L364 520 Z" opacity="0.85"/>
  </g>
  <!-- Hunter crest / H dumbbell bar -->
  <g filter="url(#bloom)">
    <rect x="312" y="548" width="400" height="56" rx="28" fill="url(#glow)"/>
    <rect x="312" y="548" width="56" height="200" rx="28" fill="url(#glow)"/>
    <rect x="656" y="548" width="56" height="200" rx="28" fill="url(#glow)"/>
    <rect x="356" y="692" width="312" height="56" rx="28" fill="#7c4dff"/>
    <circle cx="340" cy="560" r="52" fill="#121a2e" stroke="url(#glow)" stroke-width="14"/>
    <circle cx="684" cy="560" r="52" fill="#121a2e" stroke="url(#glow)" stroke-width="14"/>
  </g>
  <!-- S-rank shard -->
  <path d="M512 120 L540 200 L620 208 L560 262 L576 342 L512 302 L448 342 L464 262 L404 208 L484 200 Z" fill="url(#gold)" filter="url(#bloom)"/>
  <circle cx="512" cy="512" r="420" fill="none" stroke="url(#glow)" stroke-width="3" opacity="0.15"/>
</svg>`;

const foregroundSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="glow" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="#9d7bff"/>
      <stop offset="50%" stop-color="#5b8def"/>
      <stop offset="100%" stop-color="#2d5af5"/>
    </linearGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffe566"/>
      <stop offset="100%" stop-color="#c9a227"/>
    </linearGradient>
    <filter id="bloom" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <g transform="translate(0,40)" filter="url(#bloom)">
    <path d="M512 140 L700 360 L626 360 L512 228 L398 360 L324 360 Z" fill="url(#glow)"/>
    <path d="M512 280 L648 460 L586 460 L512 400 L438 460 L376 460 Z" fill="url(#glow)" opacity="0.9"/>
    <rect x="330" y="500" width="364" height="50" rx="25" fill="url(#glow)"/>
    <rect x="330" y="500" width="50" height="180" rx="25" fill="url(#glow)"/>
    <rect x="644" y="500" width="50" height="180" rx="25" fill="url(#glow)"/>
    <rect x="374" y="630" width="276" height="50" rx="25" fill="#7c4dff"/>
    <circle cx="355" cy="512" r="46" fill="#0a0e17" stroke="url(#glow)" stroke-width="12"/>
    <circle cx="669" cy="512" r="46" fill="#0a0e17" stroke="url(#glow)" stroke-width="12"/>
    <path d="M512 88 L536 158 L604 165 L552 212 L566 282 L512 248 L458 282 L472 212 L420 165 L488 158 Z" fill="url(#gold)"/>
  </g>
</svg>`;

const backgroundSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#141d33"/>
      <stop offset="100%" stop-color="#0a0e17"/>
    </linearGradient>
    <radialGradient id="vignette" cx="50%" cy="45%" r="60%">
      <stop offset="0%" stop-color="#5b8def" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#0a0e17" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#1e3a5f" stroke-width="1" opacity="0.4"/>
    </pattern>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <rect width="1024" height="1024" fill="url(#grid)"/>
  <rect width="1024" height="1024" fill="url(#vignette)"/>
</svg>`;

const monochromeSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <g fill="#ffffff" transform="translate(0,40)">
    <path d="M512 140 L700 360 L626 360 L512 228 L398 360 L324 360 Z"/>
    <path d="M512 280 L648 460 L586 460 L512 400 L438 460 L376 460 Z" opacity="0.85"/>
    <rect x="330" y="500" width="364" height="50" rx="25"/>
    <rect x="330" y="500" width="50" height="180" rx="25"/>
    <rect x="644" y="500" width="50" height="180" rx="25"/>
    <rect x="374" y="630" width="276" height="50" rx="25"/>
    <circle cx="355" cy="512" r="46" fill="none" stroke="#fff" stroke-width="12"/>
    <circle cx="669" cy="512" r="46" fill="none" stroke="#fff" stroke-width="12"/>
    <path d="M512 88 L536 158 L604 165 L552 212 L566 282 L512 248 L458 282 L472 212 L420 165 L488 158 Z"/>
  </g>
</svg>`;

const splashSvg = iconSvg.replace('rx="224"', 'rx="0"');

async function writePng(svg, filename, size) {
  const buf = Buffer.from(svg);
  await sharp(buf, { density: 300 })
    .resize(size, size)
    .png()
    .toFile(path.join(outDir, filename));
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  await writePng(iconSvg, 'icon.png', 1024);
  await writePng(foregroundSvg, 'android-icon-foreground.png', 1024);
  await writePng(backgroundSvg, 'android-icon-background.png', 1024);
  await writePng(monochromeSvg, 'android-icon-monochrome.png', 1024);
  await writePng(splashSvg, 'splash-icon.png', 512);
  await writePng(iconSvg, 'favicon.png', 48);
  console.log('Brand assets written to', outDir);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});