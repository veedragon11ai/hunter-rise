/**
 * Build launcher PNGs from assets/images/monolith-source.jpg
 * Run: node scripts/generate-icons-from-source.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'assets', 'images');
const src = path.join(outDir, 'monolith-source.jpg');

if (!fs.existsSync(src)) {
  console.error('Missing', src);
  process.exit(1);
}

const BG = { r: 10, g: 14, b: 23, alpha: 1 };

async function main() {
  const base = sharp(src).resize(1024, 1024, { fit: 'cover', position: 'centre' });

  await base
    .clone()
    .flatten({ background: BG })
    .png()
    .toFile(path.join(outDir, 'icon.png'));

  await base
    .clone()
    .resize(432, 432, { fit: 'contain', background: { ...BG, alpha: 0 } })
    .extend({
      top: 296,
      bottom: 296,
      left: 296,
      right: 296,
      background: { ...BG, alpha: 0 },
    })
    .png()
    .toFile(path.join(outDir, 'android-icon-foreground.png'));

  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: BG },
  })
    .png()
    .toFile(path.join(outDir, 'android-icon-background.png'));

  await base
    .clone()
    .greyscale()
    .resize(432, 432, { fit: 'contain', background: { ...BG, alpha: 0 } })
    .extend({
      top: 296,
      bottom: 296,
      left: 296,
      right: 296,
      background: { ...BG, alpha: 0 },
    })
    .png()
    .toFile(path.join(outDir, 'android-icon-monochrome.png'));

  await base
    .clone()
    .resize(512, 512, { fit: 'contain', background: BG })
    .png()
    .toFile(path.join(outDir, 'splash-icon.png'));

  await base.clone().resize(48, 48).png().toFile(path.join(outDir, 'favicon.png'));

  console.log('Monolith icons written to', outDir);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});